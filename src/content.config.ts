import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { subjects } from './config';

const lessons = defineCollection({
  loader: glob({ base: './src/content/lessons', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    level: z.enum(['highschool', 'university']),
    subject: z.string().refine((id) => subjects.some((s) => s.id === id), {
      error: `subject ต้องเป็นหนึ่งใน: ${subjects.map((s) => s.id).join(', ')}`,
    }),
    order: z.number().default(100),
    tags: z.array(z.string()).nullish().transform((tags) => tags ?? []),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { lessons };
