import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const UPLOADS_DIR = path.join(ROOT, 'public', 'uploads');
const OPT_DIR = path.join(ROOT, 'public', '_opt');
const MANIFEST_PATH = path.join(OPT_DIR, 'manifest.json');

const SUPPORTED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const TARGET_WIDTHS = [480, 960, 1400];

async function walk(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTS.has(ext)) {
        files.push(full);
      }
    }
  }
  return files;
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

async function main() {
  await fs.mkdir(OPT_DIR, { recursive: true });
  const files = await walk(UPLOADS_DIR);
  const manifest = {};

  let generatedCount = 0;
  let skippedCount = 0;
  let totalOrigBytes = 0;
  let totalOptBytes = 0;

  for (const absPath of files) {
    const relFromUploads = path.relative(UPLOADS_DIR, absPath);
    const relDir = path.dirname(relFromUploads);
    const ext = path.extname(relFromUploads);
    const baseName = path.basename(relFromUploads, ext);
    const publicSrc = `/uploads/${toPosix(relFromUploads)}`;

    let srcStat;
    let meta;
    try {
      srcStat = await fs.stat(absPath);
      meta = await sharp(absPath).metadata();
    } catch (err) {
      console.warn(`[optimize-images] Skipped unreadable image: ${publicSrc} (${err.message})`);
      continue;
    }

    if (!meta.width || !meta.height) continue;

    // Swap dimensions when EXIF orientation rotates 90/270 degrees
    const needsSwap = meta.orientation && meta.orientation >= 5 && meta.orientation <= 8;
    const displayWidth = needsSwap ? meta.height : meta.width;
    const displayHeight = needsSwap ? meta.width : meta.height;

    const widthsSet = new Set(TARGET_WIDTHS.filter((w) => w < displayWidth));
    widthsSet.add(Math.min(displayWidth, 1400));
    const widths = Array.from(widthsSet).sort((a, b) => a - b);

    const outDir = path.join(OPT_DIR, relDir);
    await fs.mkdir(outDir, { recursive: true });

    const variants = [];
    totalOrigBytes += srcStat.size;

    for (const w of widths) {
      const outFileName = `${baseName}-${w}w.webp`;
      const outAbs = path.join(outDir, outFileName);
      const outRel = relDir === '.' ? outFileName : `${toPosix(relDir)}/${outFileName}`;
      const outPublic = `/_opt/${outRel}`;

      let needsWrite = true;
      try {
        const outStat = await fs.stat(outAbs);
        if (outStat.mtimeMs >= srcStat.mtimeMs && outStat.size > 0) {
          needsWrite = false;
        }
      } catch {
        needsWrite = true;
      }

      if (needsWrite) {
        await sharp(absPath)
          .rotate()
          .resize({ width: w, withoutEnlargement: true })
          .webp({ quality: 80, effort: 4 })
          .toFile(outAbs);
        generatedCount += 1;
      } else {
        skippedCount += 1;
      }

      const finalStat = await fs.stat(outAbs);
      if (w === widths[widths.length - 1]) {
        totalOptBytes += finalStat.size;
      }
      variants.push({ width: w, src: outPublic });
    }

    manifest[publicSrc] = {
      width: displayWidth,
      height: displayHeight,
      variants,
    };
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');

  const origMb = (totalOrigBytes / (1024 * 1024)).toFixed(2);
  const optMb = (totalOptBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[optimize-images] Processed ${files.length} image(s): ${generatedCount} generated, ${skippedCount} cached. Largest-variant WebP total: ${optMb} MB (vs ${origMb} MB originals).`
  );
}

main().catch((err) => {
  console.error('[optimize-images] Error:', err);
  process.exit(1);
});
