import type { MetadataRoute } from "next";
import { getAllItems, getArticles, getCollections, getCourses } from "@/lib/content";
import { collectionHref, itemHref, moduleHref, ownVideo } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const items = getAllItems();
  const changed = (item: (typeof items)[number]) => item.updatedAt ?? item.publishedAt;
  const newest = items.map(changed).sort().at(-1);

  return [
    // Listing pages join the sitemap once they have something on them.
    ...[
      "/",
      ...(getArticles().length ? ["/articles"] : []),
      ...(getCourses().length ? ["/courses"] : []),
      ...(items.length ? ["/topics"] : []),
      ...(getCollections().length ? ["/collections"] : []),
      "/about",
    ].map((path) => ({
      url: absoluteUrl(path),
      lastModified: newest,
    })),
    ...items.map((item) => ({
      url: absoluteUrl(itemHref(item)),
      lastModified: changed(item),
      images: [absoluteUrl(item.coverImage)],
    })),
    // A lesson that only replays the course video has its canonical on the course page.
    ...getCourses().flatMap((course) =>
      course.modules
        .filter(ownVideo)
        .map((module) => ({
          url: absoluteUrl(moduleHref(course, module)),
          lastModified: changed(course),
        })),
    ),
    ...getCollections().map((collection) => ({
      url: absoluteUrl(collectionHref(collection)),
      lastModified: collection.items.map(changed).sort().at(-1),
      images: [absoluteUrl(collection.coverImage)],
    })),
  ];
}
