import { z } from 'zod';
import { i18nString, slug } from './shared';

export const newsCategory = z.enum(['corporate', 'product', 'market', 'sustainability', 'press']);

export const newsArticleSchema = z.object({
  slug: slug,
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD'),
  updatedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  category: newsCategory,
  featured: z.boolean(),
  // Opt this article into the home page "From the newsroom" section.
  // When no article sets this, the home section falls back to the most recent.
  homepage: z.boolean().optional(),
  title: i18nString,
  excerpt: i18nString,
  body: z.object({
    en: z.string().min(1),
    ar: z.string().optional(),
    fr: z.string().optional(),
    de: z.string().optional(),
  }),
  /** Display author byline (e.g. "Montana", or a person's name). */
  author: z.string(),
  /** Optional author bio — E-E-A-T signal for March 2026 Core Update. Includes name, title and LinkedIn/profile URL. */
  authorBio: z
    .object({
      name: i18nString.optional(),
      title: i18nString.optional(),
      profileUrl: z.string().url().optional(),
    })
    .optional(),
  coverImage: z.string(),
  tags: z.array(z.string()),
  seo: z
    .object({
      title: i18nString.optional(),
      description: i18nString.optional(),
    })
    .optional(),
});

export type NewsArticle = z.infer<typeof newsArticleSchema>;
