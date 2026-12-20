import fs from 'node:fs';
import path from 'node:path';

interface ImageVariant {
  width: number;
  src: string;
}

interface ManifestEntry {
  width: number;
  height: number;
  variants: ImageVariant[];
}

export interface OptimizedImage {
  width?: number;
  height?: number;
  webpSrcSet?: string;
  defaultWebp?: string;
}

let cachedManifest: Record<string, ManifestEntry> | null = null;

function loadManifest(): Record<string, ManifestEntry> {
  if (cachedManifest) return cachedManifest;
  try {
    const manifestPath = path.join(process.cwd(), 'public', '_opt', 'manifest.json');
    const raw = fs.readFileSync(manifestPath, 'utf8');
    cachedManifest = JSON.parse(raw);
    return cachedManifest || {};
  } catch {
    cachedManifest = {};
    return cachedManifest;
  }
}

export function getOptimizedImage(src?: string): OptimizedImage {
  if (!src) return {};
  const manifest = loadManifest();
  const entry = manifest[src];
  if (!entry || !Array.isArray(entry.variants) || entry.variants.length === 0) {
    return {};
  }

  const webpSrcSet = entry.variants.map((v) => `${v.src} ${v.width}w`).join(', ');
  const defaultWebp = entry.variants[entry.variants.length - 1].src;

  return {
    width: entry.width,
    height: entry.height,
    webpSrcSet,
    defaultWebp,
  };
}
