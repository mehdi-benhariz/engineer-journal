import { z } from "zod";
import { durationToMinutes, formatMinutes } from "@/lib/duration";

/* ------------------------------------------------------------------ */
/* Vocabulary                                                          */
/* ------------------------------------------------------------------ */

export const CATEGORIES = [
  "AI & MCP",
  "Backend",
  "DevOps",
  "RAG & LLMs",
  "Architecture",
  "Careers",
] as const;

export const LEVELS = ["Foundations", "Production", "Deep Dive"] as const;

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be lowercase-kebab-case");

const assetPath = z
  .string()
  .regex(/^\/assets\/.+\.\w+$/, 'must be a file path starting with "/assets/"');

const isoDate = z.iso.date("must be an ISO date, e.g. 2026-11-03");

/** "38m", "2h" or "2h 15m" */
const duration = z
  .string()
  .regex(
    /^(?:[1-9]\d*h(?: [1-9]\d?m)?|[1-9]\d*m)$/,
    'must look like "38m", "2h" or "2h 15m"',
  );

/* ------------------------------------------------------------------ */
/* Article body                                                        */
/* ------------------------------------------------------------------ */

/** Every `text` field accepts inline Markdown: **bold**, *italic*, `code`, [links](url). */
export const blockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]).default(2),
    text: z.string().min(1),
  }),
  z.object({ type: z.literal("paragraph"), text: z.string().min(1) }),
  z.object({ type: z.literal("quote"), text: z.string().min(1) }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("callout"),
    tone: z.enum(["note", "warning"]).default("note"),
    title: z.string().optional(),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal("image"),
    src: assetPath,
    alt: z.string().min(1),
    caption: z.string().optional(),
  }),
  z.object({
    type: z.literal("table"),
    head: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).min(1),
  }),
  z.object({
    type: z.literal("code"),
    language: z.string().default("text"),
    filename: z.string().optional(),
    code: z.string().min(1),
  }),
  /** Pulls an entry out of the item's `codeSnippets` by id. */
  z.object({ type: z.literal("snippet"), id: z.string().min(1) }),
]);

const codeSnippetSchema = z.object({
  id: slug,
  language: z.string().min(1),
  filename: z.string().optional(),
  /** A single string, or one array entry per line, which is easier to read in JSON. */
  code: z
    .union([z.string().min(1), z.array(z.string()).min(1)])
    .transform((value) => (Array.isArray(value) ? value.join("\n") : value)),
});

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */

const base = {
  id: z.string().min(1),
  slug,
  issueNumber: z.string().regex(/^\d{2,}$/, 'must be zero-padded, e.g. "08"'),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  excerpt: z.string().min(40).max(260),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().min(1)).min(1),
  coverImage: assetPath,
  coverAlt: z.string().min(1),
  /** Optional 4:5 crop for the homepage feature frame. Falls back to coverImage. */
  posterImage: assetPath.optional(),
  /** Describes posterImage when it shows something else than the cover. */
  posterAlt: z.string().min(1).optional(),
  publishedAt: isoDate,
  updatedAt: isoDate.optional(),
  featured: z.boolean().default(false),
  level: z.enum(LEVELS),
  /** Optional wording for search results. Defaults to the title and excerpt. */
  seo: z
    .strictObject({
      title: z.string().min(1).max(60).optional(),
      description: z.string().min(50).max(160).optional(),
    })
    .optional(),
};

export const articleSchema = z.strictObject({
  ...base,
  type: z.literal("article"),
  readTimeMinutes: z.number().int().positive(),
  body: z.union([
    z.array(blockSchema).min(1),
    z
      .string()
      .regex(/^data\/articles\/[\w-]+\.md$/, "must point to data/articles/<file>.md"),
  ]),
  keyTakeaways: z.array(z.string().min(1)).min(1),
  codeSnippets: z.array(codeSnippetSchema).default([]),
  /** Original data published with the article. Search engines list it as a dataset. */
  dataset: z
    .strictObject({
      name: z.string().min(1),
      /** Google needs at least 50 characters. */
      description: z.string().min(50).max(5000),
      file: assetPath,
    })
    .optional(),
});

const videoUrl = z.union([z.url({ protocol: /^https$/ }), assetPath]);

/** Announces something that visitors cannot open yet. A URL next to it is kept, but never shown. */
const comingSoon = z.boolean().default(false);

const resourceSchema = z
  .object({
    label: z.string().min(1),
    /** An external URL, a page on this site ("/articles/…") or a file in /assets. */
    url: z.union([z.url(), z.string().regex(/^\/[\w./-]+$/, "must be a URL or a path starting with /")]).optional(),
    kind: z.enum(["docs", "code", "paper", "download", "playlist"]),
    comingSoon,
  })
  .refine(({ url, comingSoon }) => url || comingSoon, 'needs a "url", or "comingSoon": true');

const moduleSchema = z.object({
  /** Address of the module page. Defaults to the title. */
  slug: slug.optional(),
  title: z.string().min(1),
  duration,
  /** Leave out to play the course's own videoUrl. */
  videoUrl: videoUrl.optional(),
  comingSoon,
  summary: z.string().min(1),
  resources: z.array(resourceSchema).default([]),
});

export const courseSchema = z
  .strictObject({
    ...base,
    type: z.literal("course"),
    videoUrl: videoUrl.optional(),
    /** The course video is not public yet. Lessons that play it wait as well. */
    comingSoon,
    duration,
    lessonCount: z.number().int().positive(),
    overview: z.array(z.string().min(1)).min(1),
    outcomes: z.array(z.string().min(1)).default([]),
    prerequisites: z.array(z.string().min(1)).default([]),
    /** Links for the whole course, such as the playlist and the code. */
    resources: z.array(resourceSchema).default([]),
    /** 0 when the first lesson is an introduction. */
    firstLessonNumber: z.union([z.literal(0), z.literal(1)]).default(1),
    modules: z.array(moduleSchema).min(1),
  })
  .superRefine((course, ctx) => {
    if (!course.videoUrl && !course.comingSoon) {
      ctx.addIssue({ code: "custom", path: ["videoUrl"], message: 'is missing. Add it, or set "comingSoon": true' });
    }
    if (course.lessonCount !== course.modules.length) {
      ctx.addIssue({
        code: "custom",
        path: ["lessonCount"],
        message: `is ${course.lessonCount}, but there are ${course.modules.length} modules`,
      });
    }
    const total = course.modules.reduce(
      (sum, m) => sum + durationToMinutes(m.duration),
      0,
    );
    if (durationToMinutes(course.duration) !== total) {
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: `is "${course.duration}", but the modules add up to ${formatMinutes(total)}`,
      });
    }
  });

export const contentSchema = z.array(
  z.discriminatedUnion("type", [articleSchema, courseSchema]),
);

/* ------------------------------------------------------------------ */
/* Collections                                                         */
/* ------------------------------------------------------------------ */

/** A playlist of articles and courses: hand-picked, gathered by topic or tag, or both. */
export const collectionSchema = z
  .strictObject({
    slug,
    title: z.string().min(1),
    description: z.string().min(40).max(260),
    /** Optional 16:10 artwork. Falls back to the cover of the first entry. */
    coverImage: assetPath.optional(),
    coverAlt: z.string().min(1).optional(),
    /** Article and course slugs, in reading order. */
    items: z.array(slug).default([]),
    /** Adds every entry that has one of these topics or one of these tags. */
    match: z
      .strictObject({
        topics: z.array(z.enum(CATEGORIES)).default([]),
        tags: z.array(z.string().min(1)).default([]),
      })
      .default({ topics: [], tags: [] }),
  })
  .refine(
    ({ items, match }) => items.length + match.topics.length + match.tags.length > 0,
    'needs "items", "match.topics" or "match.tags"',
  )
  .refine(({ coverImage, coverAlt }) => !coverImage || coverAlt, '"coverImage" needs a "coverAlt"');

/* ------------------------------------------------------------------ */
/* Site                                                                */
/* ------------------------------------------------------------------ */

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });

export const siteSchema = z.strictObject({
  name: z.string().min(1),
  tagline: z.string().min(1),
  edition: z.string().regex(/^\d{2,}$/),
  url: z.url(),
  locale: z.string().min(1),
  seo: z.object({
    title: z.string().min(1),
    description: z.string().min(50).max(170),
  }),
  hero: z.object({
    kicker: z.string().min(1),
    headline: z.array(z.string().min(1)).min(1),
    lead: z.string().min(1),
  }),
  nav: z.array(link).min(1),
  author: z.object({
    name: z.string().min(1),
    title: z.string().min(1),
    bio: z.array(z.string().min(1)).min(1),
    portrait: assetPath,
    portraitAlt: z.string().min(1),
    credentials: z.array(z.object({ label: z.string(), value: z.string() })),
    knowsAbout: z.array(z.string()).min(1),
    website: z.url(),
    github: z.url(),
    x: z.url(),
    xHandle: z.string().startsWith("@"),
  }),
  audit: z.object({
    title: z.string().min(1),
    text: z.string().min(1),
    terms: z.array(z.string()),
    cta: link,
  }),
});

export type Category = (typeof CATEGORIES)[number];
export type Block = z.infer<typeof blockSchema>;
export type Article = z.infer<typeof articleSchema>;
export type Course = z.infer<typeof courseSchema>;
export type CourseModule = Course["modules"][number];
export type CourseResource = Course["resources"][number];
export type ContentItem = Article | Course;
export type CollectionConfig = z.infer<typeof collectionSchema>;
export type Site = z.infer<typeof siteSchema>;
