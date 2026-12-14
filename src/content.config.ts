import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const recensioni = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/recensioni' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(['Serie TV', 'Videogames', 'Film', 'Libri', 'Musica', 'Altro']),
    rating: z.number().min(1).max(5).default(4),
    cover: z.string(),
    excerpt: z.string(),
    accent: z.enum(['coral', 'magenta', 'olive', 'blue']).default('coral'),
    meta: z
      .array(
        z.object({
          label: z.string(),
          value: z.string(),
        })
      )
      .optional(),
  }),
});

const arte = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/arte' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['dipinto', 'sketch', 'fotografia']),
    year: z.string().default('2026'),
    image: z.string(),
    medium: z.string().optional(),
    backNote: z.string().default('Un appunto sul retro di questo foglio...'),
    featured: z.boolean().default(false),
    order: z.number().default(10),
  }),
});

const progetti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/progetti' }),
  schema: z.object({
    title: z.string(),
    course: z.string(),
    year: z.string().default('2026'),
    cover: z.string(),
    summary: z.string(),
    status: z.string().optional(),
  }),
});

const acquario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/acquario' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    entryType: z.enum(['Diario', 'Piante', 'Abitanti', 'Setup']).default('Diario'),
    image: z.string().optional(),
    waterNote: z.string().optional(),
  }),
});

const pensieri = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pensieri' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    paperStyle: z.enum(['postit', 'quadretti', 'strappato', 'cartolina']).default('postit'),
    paperColor: z
      .enum(['auto', 'crema', 'rosa', 'azzurro', 'salvia', 'giallo', 'lavanda', 'pesca'])
      .default('auto'),
    mood: z.string().optional(),
  }),
});

const ricette = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ricette' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(['Dolci', 'Salati', 'Colazione', 'Veloci', 'Altro']).default('Dolci'),
    prepTime: z.string().default('25 min'),
    servings: z.string().optional(),
    image: z.string().optional(),
    summary: z.string(),
    glutenFreeNote: z.string().optional(),
    ingredients: z.array(z.string()).default([]),
  }),
});

const moodboard = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/moodboard' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['colore', 'ritaglio']).default('colore'),
    hex: z.string().default('#5EC4C2'),
    image: z.string().optional(),
    season: z.string().optional(),
    note: z.string(),
    order: z.number().default(10),
  }),
});

const cartoline = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cartoline' }),
  schema: z.object({
    author: z.string(),
    city: z.string().optional(),
    date: z.coerce.date(),
    color: z.enum(['crema', 'rosa', 'azzurro', 'salvia', 'giallo', 'pesca']).default('crema'),
    stamp: z
      .enum(['stella', 'tazzina', 'cuore', 'fiore', 'pesciolino', 'gattino'])
      .default('stella'),
    message: z.string(),
    reply: z.string().optional(),
  }),
});

const gatti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/gatti' }),
  schema: z.object({
    name: z.string(),
    age: z.string(),
    photo: z.string().optional(),
    role: z.string().optional(),
    note: z.string(),
    accent: z.enum(['crema', 'giallo', 'azzurro', 'rosa', 'salvia']).default('crema'),
    order: z.number().default(10),
  }),
});

const posti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posti' }),
  schema: z.object({
    title: z.string(),
    neighborhood: z.string(),
    city: z.string().default('Napoli'),
    category: z
      .enum([
        'Senza Glutine',
        'Belle Arti & Carta',
        'Caffè & Dolci',
        'Vicoli & Passeggiate',
        'Mostre & Librerie',
        'Altro',
      ])
      .default('Vicoli & Passeggiate'),
    photo: z.string().optional(),
    note: z.string(),
    tip: z.string().optional(),
    mapsUrl: z.string().optional(),
    coordinates: z.string().optional(),
    order: z.number().default(10),
  }),
});

export const collections = {
  recensioni,
  arte,
  progetti,
  acquario,
  pensieri,
  ricette,
  moodboard,
  cartoline,
  gatti,
  posti,
};
