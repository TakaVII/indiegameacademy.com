import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Blog posts live at the site root (/{slug}/), exactly where WordPress had
// them. The file name is the slug and the slug is the URL: never rename a
// file without adding a redirect in astro.config.mjs.
const blogSchema = z
    .object({
      title: z.string().min(10).max(110),
      // Card text and editorial summary, written by hand, never an excerpt.
      description: z.string().min(70).max(180),
      metaTitle: z.string().max(65).optional(),
      metaDescription: z.string().min(120).max(165).optional(),
      author: reference("authors"),
      reviewer: reference("authors").optional(),
      category: z.enum(["game-design", "production", "career", "marketing", "community", "industry"]),
      tags: z.array(z.string()).min(1).max(6),
      level: z.enum(["beginner", "intermediate", "advanced", "all"]).default("all"),
      publishedAt: z.coerce.date(),
      updatedAt: z.coerce.date(),
      heroImage: z.string().startsWith("/").optional(),
      heroAlt: z.string().min(10).optional(),
      heroWidth: z.number().int().positive().optional(),
      heroHeight: z.number().int().positive().optional(),
      ogImage: z.string().startsWith("/").optional(),
      featured: z.boolean().default(false),
      status: z.enum(["published", "archived", "draft"]).default("published"),
      noindex: z.boolean().default(false),
      cta: z
        .enum(["level-1", "level-2", "level-3", "free-class", "rds", "discord", "newsletter", "partners"])
        .default("free-class"),
      // Canonical downloadable resource on Ready Dev Start, when the
      // downloadable intent lives there and this post is the editorial layer.
      rdsResource: z
        .object({ label: z.string(), url: z.string().url() })
        .optional(),
      faq: z
        .array(z.object({ question: z.string(), answer: z.string() }))
        .max(8)
        .default([]),
      related: z.array(z.string()).max(4).default([]),
    })
    .refine((d) => d.updatedAt >= d.publishedAt, {
      message: "updatedAt cannot be before publishedAt",
    })
    .refine((d) => !d.heroImage || Boolean(d.heroAlt), {
      message: "heroImage requires heroAlt",
    });

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: blogSchema,
});

// Spanish blog: same schema plus translationOf (the English slug), so
// hreflang pairs are data, not guesswork. Articles live at /es/{slug}/,
// index at /es/blog/.
const blogEs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog-es" }),
  schema: blogSchema.extend({ translationOf: z.string().optional() }),
});

const authors = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/authors" }),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string().min(60).max(320),
    image: z.string().startsWith("/").optional(),
    sameAs: z.array(z.string().url()).default([]),
    isOrganization: z.boolean().default(false),
  }),
});

export const collections = { blog, blogEs, authors };
