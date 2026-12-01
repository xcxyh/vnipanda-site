import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

export const collections = {
  blog: defineCollection({
    loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
    schema: z.object({
      title: z.string(),
      date: z.string().datetime({ offset: true }),
      updated: z.string().datetime({ offset: true }).optional(),
      category: z.string(),
      description: z.string(),
      tags: z.array(z.string()),
      legacySlug: z.string(),
      legacyPath: z.string(),
    }),
  }),
};
