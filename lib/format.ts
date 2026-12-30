import { durationToMinutes, formatMinutes } from "@/lib/duration";
import type { ContentItem, Course, CourseModule } from "@/lib/schema";

const long = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const formatDate = (iso: string) => long.format(new Date(iso));
export const formatMonth = (iso: string) => month.format(new Date(iso));

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const collectionHref = (collection: { slug: string }) => `/collections/${collection.slug}`;

export const itemHref = (item: Pick<ContentItem, "type" | "slug">) =>
  item.type === "article" ? `/articles/${item.slug}` : `/courses/${item.slug}`;

/** Also the key for saved progress, so an explicit slug keeps both stable when a title changes. */
export const moduleSlug = (module: Pick<CourseModule, "slug" | "title">) => module.slug ?? slugify(module.title);

export const moduleHref = (course: { slug: string }, module: Pick<CourseModule, "slug" | "title">) =>
  `/courses/${course.slug}/${moduleSlug(module)}`;

/** The course video, once visitors can play it. */
export const courseVideo = (course: Course) => (course.comingSoon ? undefined : course.videoUrl);

/** A lesson's own video, once visitors can play it. */
export const ownVideo = (module: CourseModule) => (module.comingSoon ? undefined : module.videoUrl);

/** What a lesson plays: its own video, or else the course's. Undefined while it is coming soon. */
export const lessonVideo = (course: Course, module: CourseModule) =>
  module.comingSoon ? undefined : (module.videoUrl ?? courseVideo(course));

/** The lessons that can be watched today. Only these have a page. */
export const releasedLessons = (course: Course) => course.modules.filter((m) => lessonVideo(course, m));

export const lessonNumber = (course: Pick<Course, "firstLessonNumber">, index: number) => course.firstLessonNumber + index;

/** Counts only what can be read or watched today. */
export const itemMinutes = (item: ContentItem) =>
  item.type === "article"
    ? item.readTimeMinutes
    : releasedLessons(item).reduce((sum, module) => sum + durationToMinutes(module.duration), 0);

export const itemLength = (item: ContentItem) =>
  item.type === "article"
    ? `${item.readTimeMinutes} min read`
    : releasedLessons(item).length > 0
      ? item.duration
      : "Coming soon";

export const formatTotal = (items: ContentItem[]) =>
  formatMinutes(items.reduce((sum, item) => sum + itemMinutes(item), 0));

/** "2h 15m" to ISO 8601 "PT2H15M" for structured data. */
export const isoDuration = (value: string) =>
  `PT${value.replace(/\s/g, "").toUpperCase()}`;
