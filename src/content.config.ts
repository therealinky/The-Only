import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  DIFFICULTY_LEVELS,
  DISCIPLINES,
  EVIDENCE_LEVELS,
  FORMATS,
  PATTERN_STRENGTH_LEVELS,
  SENTIMENT_LEVELS,
  SITE,
  STATUSES,
} from './config/site';
import { ART_MOTIFS } from './lib/hypergraphy';

const sourceSchema = z.object({
  title: z.string().min(1, 'Source title is required.'),
  url: z.string().url('Source url must be a valid URL.'),
  accessed: z.coerce.date(),
});

const summarySchema = z.object({
  // Optional per-field: Keystatic saves this whole object as `{}` (no keys
  // at all) when every field is left blank, e.g. on an Update that doesn't
  // need one — this must not fail schema validation on its own. Whether a
  // summary is actually *required* is enforced separately, in superRefine.
  whatChanged: z.string().optional(),
  whyItMatters: z.string().optional(),
  bestFor: z.string().optional(),
  timeToTry: z.string().optional(),
});

const beforeYouUseSchema = z.object({
  clientData: z.string().min(1, '"beforeYouUse.clientData" is required (use "not verified" if unchecked).'),
  usageRights: z.string().min(1, '"beforeYouUse.usageRights" is required (use "not verified" if unchecked).'),
  disclosure: z.string().min(1, '"beforeYouUse.disclosure" is required (use "not verified" if unchecked).'),
  accessibility: z.string().min(1, '"beforeYouUse.accessibility" is required (use "not verified" if unchecked).'),
  cost: z.string().min(1, '"beforeYouUse.cost" is required (use "not verified" if unchecked).'),
});

const articleSchema = z
  .object({
    title: z.string().min(1),
    dek: z.string().min(1, 'dek (one-sentence summary) is required.'),
    format: z.enum(FORMATS),
    evidence: z.enum(EVIDENCE_LEVELS),
    difficulty: z.enum(DIFFICULTY_LEVELS),
    status: z.enum(STATUSES),
    example: z.boolean().default(false),
    // Keeps the article in the home page's carousel, beside the latest one.
    // For our own pieces (opinion, how The Only is made), set by hand.
    featured: z.boolean().default(false),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
    lastVerified: z.coerce.date(),
    author: z.string().min(1).default(SITE.defaultAuthor),
    reviewedBy: z.string().min(1).default(SITE.defaultReviewedBy),
    disciplines: z.array(z.enum(DISCIPLINES)).min(1, 'At least one discipline is required.'),
    tools: z.array(z.string().min(1)).default([]),
    // Pulse-only fields. Keystatic's select field can't represent "unset"
    // directly, so it writes '' for "not applicable"; preprocess that back
    // to undefined before validating. Whether they're actually *required* is
    // enforced in superRefine below, only for format "pulse".
    sentiment: z.preprocess((v) => (v === '' ? undefined : v), z.enum(SENTIMENT_LEVELS).optional()),
    patternStrength: z.preprocess((v) => (v === '' ? undefined : v), z.enum(PATTERN_STRENGTH_LEVELS).optional()),
    communities: z.array(z.string().min(1)).default([]),
    sources: z.array(sourceSchema).default([]),
    summary: summarySchema.optional(),
    beforeYouUse: beforeYouUseSchema,
    withdrawnNote: z.string().min(1).optional(),
    // The hero and card art: one motif chosen for what the article is
    // about. No two articles may share one (checked in getRenderableArticles).
    art: z.enum(ART_MOTIFS),
  })
  // --- Build rules enforced here (not just in documentation) ---
  .superRefine((data, ctx) => {
    const id = `"${data.title}"`;

    // A second status note partway through a field is a new sentence, so it
    // starts with a capital ("... link. Not verified: ...").
    for (const [field, value] of Object.entries(data.beforeYouUse)) {
      if (/[.!?;:,]\s+(not verified|not applicable|known):/.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['beforeYouUse', field],
          message: `${id}: a status note partway through "beforeYouUse.${field}" must start a new, capitalized sentence (e.g. ". Not verified: ...").`,
        });
      }
    }

    if (data.evidence === 'tested' && data.format !== 'test' && data.format !== 'workflow') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['evidence'],
        message: `${id}: evidence "tested" requires format "test" or "workflow", not "${data.format}".`,
      });
    }

    if (data.format === 'pulse' && data.evidence !== 'researched') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['evidence'],
        message: `${id}: format "pulse" is a synthesis of community sources, so evidence must be "researched", not "${data.evidence}".`,
      });
    }

    if (data.format === 'pulse') {
      if (!data.sentiment) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sentiment'],
          message: `${id}: format "pulse" requires a "sentiment" value, it's the sidebar's overall-mood read.`,
        });
      }
      if (!data.patternStrength) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['patternStrength'],
          message: `${id}: format "pulse" requires a "patternStrength" value, it's the sidebar's how-solid-is-this read.`,
        });
      }
      if (data.communities.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['communities'],
          message: `${id}: format "pulse" requires at least one entry in "communities" (where this discussion is happening).`,
        });
      }
    }

    const needsSummary = data.format === 'test' || data.format === 'workflow';
    const summaryComplete =
      !!data.summary &&
      (data.summary.whatChanged ?? '').trim() !== '' &&
      (data.summary.whyItMatters ?? '').trim() !== '' &&
      (data.summary.bestFor ?? '').trim() !== '' &&
      (data.summary.timeToTry ?? '').trim() !== '';

    if (needsSummary && !summaryComplete) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['summary'],
        message: `${id}: format "${data.format}" requires a complete summary (whatChanged, whyItMatters, bestFor, timeToTry).`,
      });
    }

    if (data.status === 'withdrawn' && !data.withdrawnNote) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['withdrawnNote'],
        message: `${id}: status "withdrawn" requires a withdrawnNote explaining the withdrawal.`,
      });
    }

    if (data.status === 'published') {
      if (!data.reviewedBy || data.reviewedBy === SITE.defaultReviewedBy) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['reviewedBy'],
          message: `${id}: status "published" requires a real reviewedBy value, not the "${SITE.defaultReviewedBy}" placeholder.`,
        });
      }
      if (data.sources.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sources'],
          message: `${id}: status "published" requires at least one source.`,
        });
      }
      if (needsSummary && !summaryComplete) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['summary'],
          message: `${id}: status "published" ${data.format} articles require a complete summary.`,
        });
      }
    }
  });

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: articleSchema,
});

export const collections = { articles };
