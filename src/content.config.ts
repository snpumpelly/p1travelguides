import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const priceKey = z.enum([
  "leMans",
  "rivieraAddon",
  "bundle",
  "provence",
  "daytona",
  "petitLeMans",
  "italy",
  "maui",
  "phoenix",
]);

const guides = defineCollection({
  loader: glob({ base: "./src/content/guides", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: z.string(),
      description: z.string(),
      summary: z.string(),
      kicker: z.string(),
      updated: z.coerce.date(),
      status: z.enum(["available", "coming-soon"]),
      order: z.number(),
      priceKey: priceKey.optional(),
      sku: z.string().optional(),
      pages: z.number().optional(),
      format: z.string().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      previewVideoId: z
        .string()
        .regex(/^[A-Za-z0-9_-]{11}$/)
        .optional(),
      lookInside: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            caption: z.string(),
          }),
        )
        .default([]),
      secondaryCover: image().optional(),
      secondaryCoverAlt: z.string().optional(),
      audience: z.array(z.string()).default([]),
      includes: z.array(z.string()).default([]),
      samples: z
        .array(
          z.object({
            heading: z.string(),
            text: z.string(),
          }),
        )
        .default([]),
      faq: z
        .array(
          z.object({
            question: z.string(),
            answer: z.string(),
          }),
        )
        .default([]),
      related: z.array(z.string()).default([]),
      doDifferently: z.string().optional(),
    }),
});

const articles = defineCollection({
  loader: glob({ base: "./src/content/articles", pattern: "**/*.mdx" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      seoTitle: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      hero: image(),
      heroAlt: z.string(),
      heroCaption: z.string().optional(),
      relatedGuides: z.array(z.string()).default([]),
      faq: z
        .array(
          z.object({
            question: z.string(),
            answer: z.string(),
          }),
        )
        .default([]),
    }),
});

export const collections = { guides, articles };
