import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    repo: z.url(),
    stack: z.array(z.string()).min(1),
    highlights: z.array(z.string()).min(1),
    order: z.number().int(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(90),
    description: z.string().max(200),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string().regex(/^[a-z0-9-]+$/, 'tags are lowercase-with-dashes')).default([]),
    project: reference('projects').optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
