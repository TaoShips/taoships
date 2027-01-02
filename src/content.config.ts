import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const apps = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/apps' }),
  schema: z.object({
    name: z.string(),
    shortName: z.string(),
    tagline: z.string(),
    description: z.string(),
    category: z.string().default('Shopify App'),
    featured: z.boolean().default(true),
    featuredOrder: z.number().default(100),
    status: z.enum(['live', 'building', 'beta', 'graduated']),
    version: z.string().optional(),
    shopifyUrl: z.string().url().or(z.literal('')).default(''),
    graduatedUrl: z.string().url().or(z.literal('')).optional(),
    accentColor: z.string().optional(),
    accentColorDark: z.string().optional(),
    ogImage: z.string().optional(),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date(),
    pricingSummary: z.string().optional(),
    highlights: z.array(z.string()).default([]),
    verifiedBenchmarks: z.array(z.string()).default([]),
    features: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
        }),
      )
      .default([]),
    screenshots: z
      .array(
        z.object({
          title: z.string(),
          caption: z.string(),
          src: z.string(),
          alt: z.string(),
          width: z.number().optional(),
          height: z.number().optional(),
        }),
      )
      .default([]),
    plans: z
      .array(
        z.object({
          name: z.string(),
          price: z.string(),
          annualPrice: z.string().optional(),
          summary: z.string(),
          badge: z.string().optional(),
          features: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    demo: z
      .object({
        type: z.enum(['image', 'iframe', 'video']),
        src: z.string(),
        alt: z.string().optional(),
        caption: z.string().optional(),
        width: z.number().optional(),
        height: z.number().optional(),
      })
      .optional(),
    testimonials: z
      .array(
        z.object({
          quote: z.string(),
          author: z.string(),
          store: z.string().optional(),
        }),
      )
      .default([]),
    support: z
      .object({
        email: z.string().email().optional(),
        responseSla: z.string().default('Within 24 business hours'),
        intro: z.string().optional(),
        customNote: z.string().optional(),
        setupSteps: z
          .array(
            z.object({
              title: z.string(),
              description: z.string(),
            }),
          )
          .default([]),
        faqs: z
          .array(
            z.object({
              question: z.string(),
              answer: z.string(),
            }),
          )
          .default([]),
      })
      .default({}),
    privacy: z
      .object({
        effectiveDate: z.coerce.date().optional(),
        lastUpdated: z.coerce.date().optional(),
        summary: z.string().optional(),
        dataCollected: z
          .array(
            z.object({
              category: z.string(),
              purpose: z.string(),
            }),
          )
          .default([]),
        dataRetention: z.string().optional(),
        sections: z
          .array(
            z.object({
              id: z.string(),
              title: z.string(),
              summary: z.string().optional(),
              paragraphs: z.array(z.string()).default([]),
              bullets: z
                .array(
                  z.object({
                    label: z.string().optional(),
                    text: z.string(),
                  }),
                )
                .default([]),
            }),
          )
          .default([]),
        customBody: z.string().optional(),
      })
      .default({}),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z
      .enum(['comparison', 'benchmark', 'guide', 'story'])
      .default('guide'),
    datePublished: z.coerce.date(),
    dateModified: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    ogImage: z.string().optional(),
    disclosure: z.string().optional(),
    methodology: z
      .object({
        verifiedDate: z.coerce.date(),
        theme: z.string().default('Shopify Dawn (OS 2.0)'),
        sources: z.string(),
      })
      .optional(),
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        }),
      )
      .default([]),
    howToSteps: z
      .array(
        z.object({
          name: z.string(),
          text: z.string(),
        }),
      )
      .default([]),
    showAppCta: z.boolean().default(true),
    ctaTitle: z.string().optional(),
    ctaDescription: z.string().optional(),
  }),
});

export const collections = { apps, blog };
