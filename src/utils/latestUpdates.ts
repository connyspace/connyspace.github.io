import { getCollection } from 'astro:content';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export type UpdateTopic =
  | 'arte'
  | 'ricette'
  | 'recensioni'
  | 'progetti'
  | 'acquario'
  | 'pensieri';

export interface UpdateItem {
  uid: string;
  topic: UpdateTopic;
  sectionLabel: string;
  title: string;
  excerpt: string;
  image?: string;
  href: string;
  timestamp: number;
  dateFormatted: string;
}

function getFileTimestamp(relPath: string): number {
  try {
    const out = execFileSync(
      'git',
      ['log', '-1', '--format=%cI', '--', relPath],
      { cwd: process.cwd(), encoding: 'utf8' }
    ).trim();
    if (out) {
      const parsed = Date.parse(out);
      if (!Number.isNaN(parsed)) return parsed;
    }
  } catch {
    // Fallback to file mtime if git is unavailable
  }
  try {
    return fs.statSync(path.join(process.cwd(), relPath)).mtimeMs;
  } catch {
    return 0;
  }
}

function stripMarkdown(raw: string, maxLen = 155): string {
  const clean = raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 60 ? sliced.slice(0, lastSpace) : sliced).trim() + '…';
}

function formatItDate(ts: number): string {
  return new Date(ts).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export async function getLatestUpdates(limit?: number): Promise<UpdateItem[]> {
  const [recensioni, ricette, acquario, progetti, pensieri, arte] =
    await Promise.all([
      getCollection('recensioni', ({ data }) => !data.draft),
      getCollection('ricette', ({ data }) => !data.draft),
      getCollection('acquario', ({ data }) => !data.draft),
      getCollection('progetti', ({ data }) => !data.draft),
      getCollection('pensieri', ({ data }) => !data.draft),
      getCollection('arte', ({ data }) => !data.draft),
    ]);

  const items: UpdateItem[] = [];

  for (const r of recensioni) {
    const ts = r.data.date.getTime();
    items.push({
      uid: `recensioni:${r.id}`,
      topic: 'recensioni',
      sectionLabel: `Recensione · ${r.data.category}`,
      title: r.data.title,
      excerpt: r.data.excerpt,
      image: r.data.cover,
      href: `/recensioni/${r.id}/`,
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  for (const r of ricette) {
    const ts = r.data.date.getTime();
    items.push({
      uid: `ricette:${r.id}`,
      topic: 'ricette',
      sectionLabel: 'Ricetta Senza Glutine',
      title: r.data.title,
      excerpt: r.data.summary,
      image: r.data.image,
      href: `/ricette/${r.id}/`,
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  for (const a of acquario) {
    const ts = a.data.date.getTime();
    items.push({
      uid: `acquario:${a.id}`,
      topic: 'acquario',
      sectionLabel: "Diario dell'Acquario",
      title: a.data.title,
      excerpt: stripMarkdown(a.body || a.data.waterNote || ''),
      image: a.data.image,
      href: '/acquario/',
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  for (const p of progetti) {
    const ts = getFileTimestamp(`src/content/progetti/${p.id}.md`);
    items.push({
      uid: `progetti:${p.id}`,
      topic: 'progetti',
      sectionLabel: 'Progetto Accademico',
      title: p.data.title,
      excerpt: p.data.summary,
      image: p.data.cover,
      href: `/progetti/${p.id}/`,
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  for (const t of pensieri) {
    const ts = t.data.date.getTime();
    items.push({
      uid: `pensieri:${t.id}`,
      topic: 'pensieri',
      sectionLabel: 'Pensiero',
      title: t.data.title,
      excerpt: stripMarkdown(t.body || ''),
      href: '/pensieri/',
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  for (const a of arte) {
    const ts = getFileTimestamp(`src/content/arte/${a.id}.md`);
    const kindLabel =
      a.data.kind === 'dipinto'
        ? 'Dipinto'
        : a.data.kind === 'sketch'
          ? 'Sketch'
          : 'Fotografia';
    items.push({
      uid: `arte:${a.id}`,
      topic: 'arte',
      sectionLabel: `Arte · ${kindLabel}`,
      title: a.data.title,
      excerpt: a.data.backNote,
      image: a.data.image,
      href: '/arte/',
      timestamp: ts,
      dateFormatted: formatItDate(ts),
    });
  }

  items.sort((a, b) => b.timestamp - a.timestamp || a.uid.localeCompare(b.uid));
  return typeof limit === 'number' ? items.slice(0, limit) : items;
}

export async function getAllUpdates(): Promise<UpdateItem[]> {
  return getLatestUpdates();
}
