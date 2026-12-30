import fs from "node:fs";
import path from "node:path";
import collectionsJson from "@/data/collections.json";
import contentJson from "@/data/content.json";
import { durationToMinutes } from "@/lib/duration";
import {
  collectionHref,
  itemHref,
  itemLength,
  lessonNumber,
  lessonVideo,
  moduleHref,
  moduleSlug,
  releasedLessons,
  slugify,
} from "@/lib/format";
import { markdownToBlocks, plainText } from "@/lib/markdown";
import {
  CATEGORIES,
  blockSchema,
  collectionSchema,
  contentSchema,
  type Article,
  type Block,
  type CollectionConfig,
  type ContentItem,
  type Course,
} from "@/lib/schema";
import { site } from "@/lib/site";
import { fail, parseOrThrow } from "@/lib/validate";

const FILE = "data/content.json";
const COLLECTIONS_FILE = "data/collections.json";

/** Names the entry by slug, because "3.modules.0" is hard to find in a long file. */
function describe(pathParts: PropertyKey[]) {
  const [index, ...rest] = pathParts;
  const entry = (contentJson as { slug?: string }[])[Number(index)];
  return `[${String(index)}] ${entry?.slug ?? "(no slug)"} > ${rest.map(String).join(".") || "entry"}`;
}

const items = parseOrThrow(contentSchema, contentJson, FILE, describe).toSorted(
  (a, b) =>
    b.publishedAt.localeCompare(a.publishedAt) || b.issueNumber.localeCompare(a.issueNumber),
);

function readBlocks(article: Article): Block[] {
  if (typeof article.body !== "string") return article.body;
  const source = fs.readFileSync(path.join(process.cwd(), "data", "articles", path.basename(article.body)), "utf8");
  return parseOrThrow(blockSchema.array().min(1), markdownToBlocks(source, article.body), article.body);
}

/** True for a file in public/assets, and for anything that is not a local asset. */
function assetExists(file: string | undefined) {
  if (!file?.startsWith("/assets/")) return true;
  return fs.existsSync(path.join(process.cwd(), "public", "assets", file.slice("/assets/".length)));
}

/** Checks a schema cannot make: uniqueness, files on disk, and cross references. */
function checkReferences() {
  const problems: string[] = [];

  for (const key of ["id", "slug", "issueNumber"] as const) {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item[key])) problems.push(`${key} "${item[key]}" is used more than once`);
      seen.add(item[key]);
    }
  }

  const checkAsset = (owner: string, file: string | undefined) => {
    if (!assetExists(file)) problems.push(`${owner}: public${file} does not exist`);
  };

  checkAsset("site.json", site.author.portrait);

  for (const item of items) {
    checkAsset(item.slug, item.coverImage);
    checkAsset(item.slug, item.posterImage);

    if (item.type === "course") {
      checkAsset(item.slug, item.videoUrl);
      const slugs = item.modules.map(moduleSlug);
      for (const [index, value] of slugs.entries()) {
        if (!value) problems.push(`${item.slug}: module ${index + 1} needs a "slug"`);
        else if (slugs.indexOf(value) !== index) {
          problems.push(`${item.slug}: two modules share the address "${value}". Give one a "slug"`);
        }
      }
      for (const r of item.resources) checkAsset(item.slug, r.url);
      for (const m of item.modules) {
        checkAsset(item.slug, m.videoUrl);
        for (const r of m.resources) checkAsset(item.slug, r.url);
      }
      continue;
    }

    if (typeof item.body === "string" && !fs.existsSync(path.join(process.cwd(), "data", "articles", path.basename(item.body)))) {
      problems.push(`${item.slug}: ${item.body} does not exist`);
      continue;
    }
    for (const block of readBlocks(item)) {
      if (block.type === "image") checkAsset(item.slug, block.src);
      if (block.type === "snippet" && !item.codeSnippets.some((s) => s.id === block.id)) {
        problems.push(`${item.slug}: no codeSnippets entry has the id "${block.id}"`);
      }
    }
  }

  if (problems.length) fail(FILE, problems);
}

checkReferences();

/* ------------------------------------------------------------------ */
/* Collections                                                         */
/* ------------------------------------------------------------------ */

export type Collection = {
  slug: string;
  title: string;
  description: string;
  coverImage: string;
  coverAlt: string;
  items: ContentItem[];
};

/** Hand-picked entries first, in the order given, then matching ones from oldest to newest. */
function resolveCollection({ items: picked, match, ...config }: CollectionConfig): Collection | undefined {
  const tags = new Set(match.tags.map((tag) => tag.toLowerCase()));
  const matched = items
    .filter(
      (item) =>
        !picked.includes(item.slug) &&
        (match.topics.includes(item.category) || item.tags.some((tag) => tags.has(tag.toLowerCase()))),
    )
    .toReversed();
  const entries = [...picked.map((entry) => items.find((item) => item.slug === entry)!), ...matched];
  // A topic or tag with nothing published yet stays hidden until it has an entry.
  if (entries.length === 0) return undefined;
  return {
    slug: config.slug,
    title: config.title,
    description: config.description,
    coverImage: config.coverImage ?? entries[0].coverImage,
    coverAlt: config.coverImage ? config.coverAlt! : entries[0].coverAlt,
    items: entries,
  };
}

function loadCollections() {
  const configs = parseOrThrow(collectionSchema.array(), collectionsJson, COLLECTIONS_FILE);
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const { slug, items: picked, coverImage } of configs) {
    if (!assetExists(coverImage)) problems.push(`${slug}: public${coverImage} does not exist`);
    if (seen.has(slug)) problems.push(`slug "${slug}" is used more than once`);
    seen.add(slug);
    for (const [index, entry] of picked.entries()) {
      if (picked.indexOf(entry) !== index) problems.push(`${slug}: "${entry}" is listed more than once`);
      if (!items.some((item) => item.slug === entry)) problems.push(`${slug}: no article or course has the slug "${entry}"`);
    }
  }
  if (problems.length) fail(COLLECTIONS_FILE, problems);

  return configs.map(resolveCollection).filter((collection) => collection !== undefined);
}

const collections = loadCollections();

/** Collections in the order they are written in the file. */
export const getCollections = () => collections;

export const getCollection = (slug: string) => collections.find((c) => c.slug === slug);

/** Every collection an entry belongs to. */
export const getCollectionsOf = (item: ContentItem) =>
  collections.filter((collection) => collection.items.some((other) => other.id === item.id));

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

export const getAllItems = (): ContentItem[] => items;

export const getArticles = () => items.filter((i): i is Article => i.type === "article");
export const getCourses = () => items.filter((i): i is Course => i.type === "course");

export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug);
export const getCourse = (slug: string) => getCourses().find((c) => c.slug === slug);

/** Newest item flagged `featured`, or simply the newest item. */
export const getFeatured = (): ContentItem | undefined => items.find((i) => i.featured) ?? items[0];

/** Categories that have at least one entry, in editorial order. */
export const getTopics = () =>
  CATEGORIES.map((name) => ({
    name,
    id: slugify(name),
    items: items.filter((i) => i.category === name),
  })).filter((topic) => topic.items.length > 0);

/** Entries with something to read or watch today, for the feed. */
export const getReleasedItems = () =>
  items.filter((item) => item.type === "article" || releasedLessons(item).length > 0);

export function getStats() {
  const minutes = items.reduce(
    (sum, item) =>
      sum +
      (item.type === "article"
        ? item.readTimeMinutes
        : releasedLessons(item).reduce((total, m) => total + durationToMinutes(m.duration), 0)),
    0,
  );
  return {
    articles: getArticles().length,
    courses: getCourses().length,
    topics: getTopics().length,
    hours: Math.round((minutes / 60) * 10) / 10,
  };
}

export function getNeighbours(slug: string) {
  const articles = getArticles();
  const index = articles.findIndex((a) => a.slug === slug);
  return { next: articles[index - 1], previous: articles[index + 1] };
}

/** Ranks other entries by shared category, then shared tags. */
export function getRelated(item: ContentItem, limit = 3): ContentItem[] {
  const score = (other: ContentItem) =>
    (other.category === item.category ? 2 : 0) +
    other.tags.filter((tag) => item.tags.includes(tag)).length;

  return items
    .filter((other) => other.id !== item.id)
    .map((other) => ({ other, score: score(other) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.other);
}

export type Heading = { id: string; text: string; level: 2 | 3 };
export type RenderBlock = Exclude<Block, { type: "snippet" }> & { id?: string };

/** Article blocks with snippets resolved and stable heading ids, plus the outline. */
export function getArticleBody(article: Article) {
  const used = new Map<string, number>();
  const headings: Heading[] = [];

  const blocks = readBlocks(article).map((block): RenderBlock => {
    if (block.type === "snippet") {
      const { language, filename, code } = article.codeSnippets.find((s) => s.id === block.id)!;
      return { type: "code", language, filename, code };
    }
    if (block.type !== "heading") return block;

    const text = plainText(block.text);
    const slug = slugify(text);
    const count = used.get(slug) ?? 0;
    used.set(slug, count + 1);
    const id = count ? `${slug}-${count + 1}` : slug;
    headings.push({ id, text, level: block.level });
    return { ...block, id };
  });

  return { blocks, headings };
}

/** What the Cmd+K outline needs, and nothing more: this is sent to the browser. */
export type OutlineEntry = {
  href: string;
  type: ContentItem["type"] | "collection";
  issueNumber: string;
  title: string;
  category: string;
  keywords: string;
  sections: { label: string; href: string }[];
};

export const getOutline = (): OutlineEntry[] => [
  ...items.map((item): OutlineEntry => ({
    href: itemHref(item),
    type: item.type,
    issueNumber: item.issueNumber,
    title: item.title,
    category: item.category,
    keywords: item.tags.join(" "),
    sections:
      item.type === "article"
        ? getArticleBody(item)
            .headings.filter((h) => h.level === 2)
            .map((h) => ({ label: h.text, href: `${itemHref(item)}#${h.id}` }))
        : releasedLessons(item).map((m) => ({
            label: m.title,
            href: moduleHref(item, m),
          })),
  })),
  ...collections.map((collection): OutlineEntry => ({
    href: collectionHref(collection),
    type: "collection",
    issueNumber: "",
    title: collection.title,
    category: "",
    keywords: "",
    sections: [],
  })),
];

/** The index filters in the browser, so it gets summaries and never article bodies. */
export type IndexEntry = {
  href: string;
  type: ContentItem["type"];
  issueNumber: string;
  title: string;
  excerpt: string;
  category: string;
  level: string;
  length: string;
  lessons?: number;
  coverImage: string;
  coverAlt: string;
};

export const toIndexEntry = (item: ContentItem): IndexEntry => ({
  href: itemHref(item),
  type: item.type,
  issueNumber: item.issueNumber,
  title: item.title,
  excerpt: item.excerpt,
  category: item.category,
  level: item.level,
  length: itemLength(item),
  lessons: item.type === "course" ? item.lessonCount : undefined,
  coverImage: item.coverImage,
  coverAlt: item.coverAlt,
});

export const toSyllabus = (course: Course) =>
  course.modules.map((module, index) => ({
    id: moduleSlug(module),
    number: lessonNumber(course, index),
    /** Left out until the lesson can be watched. */
    href: lessonVideo(course, module) ? moduleHref(course, module) : undefined,
    title: module.title,
    duration: module.duration,
  }));
