import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    description: z.string().default(''),
    labels: z.array(z.string()).default([]),
    unlisted: z.boolean().default(false),
    featured: z.boolean().default(false),
    heroImage: z.string().optional(),
    youtubeId: z.string().optional(),
    youtubeIds: z.array(z.string()).default([]),
    kuulaUrls: z.array(z.string()).default([]),
    photoCount: z.number().default(0),
    readingTime: z.number().default(1),
    originalUrl: z.string().optional(),
    rideMeta: z
      .object({
        distance: z.string().optional(),
        elevation: z.string().optional(),
        duration: z.string().optional(),
        routeUrl: z.string().optional(),
        gear: z.string().optional(),
      })
      .optional(),
  }),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string().optional(),
    date: z.coerce.date(),
    mood: z.string().optional(),
    location: z.string().optional(),
    photo: z.string().optional(),
    youtubeId: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, journal };
