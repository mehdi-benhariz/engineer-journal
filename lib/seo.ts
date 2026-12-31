import type { Metadata } from "next";
import type { Collection } from "@/lib/content";
import { collectionHref, courseVideo, isoDuration, itemHref, lessonVideo, moduleHref, releasedLessons } from "@/lib/format";
import type { Article, ContentItem, Course, CourseModule } from "@/lib/schema";
import { absoluteUrl, site, siteUrl } from "@/lib/site";
import { parseVideo } from "@/lib/video";

/** Midnight UTC. Google asks for a time zone in structured data dates. */
const isoDateTime = (date: string) => `${date}T00:00:00Z`;

const personId = `${site.author.website}#person`;

export function pageMetadata({
  title,
  description,
  path,
  index = true,
  ownImage = false,
}: {
  title: string;
  description: string;
  path: string;
  /** false keeps an empty page out of search results until it has content. */
  index?: boolean;
  /** true when the route has its own opengraph-image file. An image set here would win over it. */
  ownImage?: boolean;
}): Metadata {
  return {
    title,
    description,
    ...(!index && { robots: { index: false, follow: true } }),
    alternates: { canonical: path, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      ...(!ownImage && {
        images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.seo.title }],
      }),
      locale: site.locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: site.author.xHandle,
      creator: site.author.xHandle,
    },
  };
}

export function itemMetadata(item: ContentItem): Metadata {
  const meta = pageMetadata({
    title: item.seo?.title ?? item.title,
    description: item.seo?.description ?? item.excerpt,
    path: itemHref(item),
    ownImage: true,
  });
  const shared = {
    ...meta,
    keywords: item.tags,
    authors: [{ name: site.author.name, url: site.author.website }],
  };
  if (item.type === "course") return shared;
  return {
    ...shared,
    openGraph: {
      ...meta.openGraph,
      type: "article",
      publishedTime: item.publishedAt,
      modifiedTime: item.updatedAt ?? item.publishedAt,
      authors: [site.author.website],
      section: item.category,
      tags: item.tags,
    },
  };
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                             */
/* ------------------------------------------------------------------ */

export const personLd = () => ({
  "@type": "Person",
  "@id": personId,
  name: site.author.name,
  url: site.author.website,
  image: absoluteUrl(site.author.portrait),
  jobTitle: site.author.title,
  knowsAbout: site.author.knowsAbout,
  sameAs: [site.author.website, site.author.github, site.author.x],
});

/** The about page: tells search engines that this page is about the author. */
export const profileLd = () => ({
  "@type": "ProfilePage",
  url: absoluteUrl("/about"),
  name: `About ${site.author.name}`,
  inLanguage: "en",
  mainEntity: { ...personLd(), description: site.author.bio[0], mainEntityOfPage: absoluteUrl("/about") },
});

export const websiteLd = () => ({
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: site.name,
  url: absoluteUrl("/"),
  description: site.seo.description,
  inLanguage: "en",
  publisher: { "@id": personId },
});

export const articleLd = (article: Article) => ({
  "@type": "BlogPosting",
  headline: article.title,
  alternativeHeadline: article.subtitle,
  description: article.excerpt,
  image: absoluteUrl(article.coverImage),
  datePublished: isoDateTime(article.publishedAt),
  dateModified: isoDateTime(article.updatedAt ?? article.publishedAt),
  author: { "@id": personId },
  publisher: { "@id": personId },
  mainEntityOfPage: absoluteUrl(itemHref(article)),
  articleSection: article.category,
  keywords: article.tags.join(", "),
  timeRequired: `PT${article.readTimeMinutes}M`,
  inLanguage: "en",
});

/** Empty for an article without its own data file. */
export const datasetLd = ({ dataset, ...article }: Article) =>
  dataset
    ? [
        {
          "@type": "Dataset",
          name: dataset.name,
          description: dataset.description,
          url: absoluteUrl(itemHref(article)),
          creator: { "@id": personId },
          datePublished: isoDateTime(article.publishedAt),
          isAccessibleForFree: true,
          distribution: {
            "@type": "DataDownload",
            encodingFormat: "text/csv",
            contentUrl: absoluteUrl(dataset.file),
          },
        },
      ]
    : [];

export const courseLd = (course: Course) => ({
  "@type": "Course",
  name: course.title,
  description: course.excerpt,
  url: absoluteUrl(itemHref(course)),
  image: absoluteUrl(course.coverImage),
  ...(releasedLessons(course).length > 0 && { datePublished: isoDateTime(course.publishedAt) }),
  isAccessibleForFree: true,
  offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "EUR" },
  educationalLevel: course.level,
  coursePrerequisites: course.prerequisites,
  teaches: course.outcomes,
  inLanguage: "en",
  author: { "@id": personId },
  provider: { "@id": personId },
  hasCourseInstance: {
    "@type": "CourseInstance",
    courseMode: "Online",
    courseWorkload: isoDuration(course.duration),
    instructor: { "@id": personId },
  },
  syllabusSections: course.modules.map((m) => ({
    "@type": "Syllabus",
    name: m.title,
    ...(lessonVideo(course, m) && { description: m.summary, url: absoluteUrl(moduleHref(course, m)) }),
    timeRequired: isoDuration(m.duration),
  })),
});

/** One video on one page. `duration` is left out when it is not known. */
const videoLd = (course: Course, video: { name: string; description: string; url: string; path: string; duration?: string }) => {
  const source = parseVideo(video.url);
  return {
    "@type": "VideoObject",
    name: video.name,
    description: video.description,
    url: absoluteUrl(video.path),
    thumbnailUrl: absoluteUrl(course.coverImage),
    uploadDate: isoDateTime(course.publishedAt),
    ...(video.duration && { duration: isoDuration(video.duration) }),
    ...(source.kind === "file"
      ? { contentUrl: absoluteUrl(source.src) }
      : { embedUrl: source.src }),
    inLanguage: "en",
    author: { "@id": personId },
  };
};

/** Empty until the video is public: search engines reject a video nobody can open. */
export const courseVideoLd = (course: Course) => {
  const url = courseVideo(course);
  return url
    ? [videoLd(course, { name: course.title, description: course.excerpt, url, path: itemHref(course) })]
    : [];
};

export const moduleVideoLd = (course: Course, module: CourseModule, url: string) =>
  videoLd(course, {
    name: `${module.title} (${course.title})`,
    description: module.summary,
    url,
    path: moduleHref(course, module),
    duration: module.duration,
  });

/** Google shows course lists from the summary page, once it has three courses. */
export const courseListLd = (courses: Course[]) => ({
  "@type": "ItemList",
  itemListElement: courses.map((course, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: absoluteUrl(itemHref(course)),
  })),
});

export const collectionLd = (collection: Collection) => ({
  "@type": "CollectionPage",
  name: collection.title,
  description: collection.description,
  url: absoluteUrl(collectionHref(collection)),
  inLanguage: "en",
  author: { "@id": personId },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: collection.items.length,
    itemListElement: collection.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      url: absoluteUrl(itemHref(item)),
    })),
  },
});

export const breadcrumbLd = (trail: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map((entry, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: entry.name,
    item: absoluteUrl(entry.path),
  })),
});
