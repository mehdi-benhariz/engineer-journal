import type { Metadata } from "next";
import type { Collection } from "@/lib/content";
import { collectionHref, isoDuration, itemHref } from "@/lib/format";
import type { Article, ContentItem, Course } from "@/lib/schema";
import { absoluteUrl, site, siteUrl } from "@/lib/site";

const personId = `${site.author.website}#person`;

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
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
    title: item.title,
    description: item.excerpt,
    path: itemHref(item),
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
  datePublished: article.publishedAt,
  dateModified: article.updatedAt ?? article.publishedAt,
  author: { "@id": personId },
  publisher: { "@id": personId },
  mainEntityOfPage: absoluteUrl(itemHref(article)),
  articleSection: article.category,
  keywords: article.tags.join(", "),
  timeRequired: `PT${article.readTimeMinutes}M`,
  inLanguage: "en",
});

export const courseLd = (course: Course) => ({
  "@type": "Course",
  name: course.title,
  description: course.excerpt,
  url: absoluteUrl(itemHref(course)),
  image: absoluteUrl(course.coverImage),
  datePublished: course.publishedAt,
  educationalLevel: course.level,
  coursePrerequisites: course.prerequisites,
  teaches: course.outcomes,
  inLanguage: "en",
  author: { "@id": personId },
  provider: { "@id": personId },
  hasCourseInstance: {
    "@type": "CourseInstance",
    courseMode: "online",
    courseWorkload: isoDuration(course.duration),
    instructor: { "@id": personId },
  },
  syllabusSections: course.modules.map((m) => ({
    "@type": "Syllabus",
    name: m.title,
    description: m.summary,
    timeRequired: isoDuration(m.duration),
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
