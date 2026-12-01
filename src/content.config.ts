/**
 * News and articles. One Markdown file per post:
 *   src/content/posts/news/en/<slug>.md      → /en/news/<slug>/
 *   src/content/posts/articles/en/<slug>.md  → /en/articles/<slug>/
 *   src/content/posts/news/es/<slug>.md      → /es/noticias/<slug>/   (Spanish versions)
 *
 * Give a translation the same `translationKey` as the original so the two pages
 * link to each other (hreflang and the EN | ES switch).
 * Posts dated in the future stay hidden on production builds until that date.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const source = z.object({
  title: z.string(),
  publisher: z.string(),
  url: z.url().optional(),
  date: z.string().optional(),
  note: z.string().optional(),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().max(110),
    /** Meta description and listing summary: aim for 140–160 characters. */
    description: z.string().min(70).max(200),
    kind: z.enum(['news', 'article']),
    label: z.enum(['news', 'analysis', 'background', 'guide']).optional(),
    lang: z.enum(['en', 'es']),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    translationKey: z.string().optional(),
    tags: z.array(z.string()).default([]),
    keyPoints: z.array(z.string()).optional(),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    sources: z.array(source).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
