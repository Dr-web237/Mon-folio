import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from './lib/project-meta';

/**
 * Case-study collection.
 * Every Markdown file in src/content/projects/ is validated against this schema
 * at build time — a typo in front-matter fails the build instead of shipping.
 * Scaffold a new file with: npm run new-project "My Project Title"
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(5).max(90),
    summary: z.string().min(20).max(220),
    /** One-sentence problem statement shown on cards; falls back to `summary`. */
    problem: z.string().min(20).max(200).optional(),
    category: z.enum(PROJECT_CATEGORIES),
    status: z.enum(PROJECT_STATUSES),
    /** Featured projects appear on the home page (the first 4 by sort order). */
    featured: z.boolean().default(false),
    /** Lower numbers sort first; ties are broken by newest publishDate. */
    order: z.number().int().nonnegative().default(99),
    publishDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).min(1).max(12),
    securityBadges: z.array(z.string()).default([]),
    ciBadges: z.array(z.string()).default([]),
    repoUrl: z.url(),
    liveUrl: z.url().optional(),
  }),
});

export const collections = { projects };
