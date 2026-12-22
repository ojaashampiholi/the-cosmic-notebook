import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.json" }),
  schema: z.object({
    title: z.string(),
    topic: z.string(),
    date: z.coerce.date(),
    freshness: z.string(),
    updates: z.array(z.object({
      date: z.string().date(),
      summary: z.string().trim().min(1),
    })).optional(),
    excerpt: z.string(),
    // Optional search-result copy is editorial metadata, not a replacement for the visible note.
    searchTitle: z.string().trim().min(1).max(110).optional(),
    searchDescription: z.string().trim().min(1).max(300).optional(),
    whyItMatters: z.string(),
    exploreFurther: z.object({
      label: z.string(),
      url: z.string().url(),
    }),
    whatToExploreNext: z.string(),
    sources: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().url(),
        })
      )
      .min(1),
    /**
     * Optional related image. Notes that omit it stay valid.
     * src is a path under public/ (images/notes/...). url is a remote file.
     * One of src or url is required when image is set. thumbSrc is the card file.
     */
    image: z
      .union([
        z.object({
          src: z.string().min(1),
          url: z.string().url().optional(),
          alt: z.string().min(1),
          credit: z.string().min(1),
          license: z.string().min(1),
          sourceUrl: z.string().url().optional(),
          thumbSrc: z.string().min(1).optional(),
        }),
        z.object({
          url: z.string().url(),
          src: z.string().min(1).optional(),
          alt: z.string().min(1),
          credit: z.string().min(1),
          license: z.string().min(1),
          sourceUrl: z.string().url().optional(),
          thumbSrc: z.string().min(1).optional(),
        }),
      ])
      .optional(),
    /**
     * Optional Markdown body for a longer note page.
     * Homepage and archive cards use the excerpt. Search metadata can be authored separately.
     * Short JSON notes without this field remain valid.
     */
    body: z.string().optional(),
  }).superRefine((post, ctx) => {
    const published = post.date.toISOString().slice(0, 10);
    post.updates?.forEach((update, index) => {
      if (update.date < published) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["updates", index, "date"],
          message: "An update cannot be dated before the original publication.",
        });
      }
    });
  }),
});

export const collections = { posts };
