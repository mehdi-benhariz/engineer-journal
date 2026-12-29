import type { MetadataRoute } from "next";
import { getAllItems } from "@/lib/content";
import { itemHref } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const items = getAllItems();
  const changed = (item: (typeof items)[number]) => item.updatedAt ?? item.publishedAt;
  const newest = items.map(changed).sort().at(-1);

  return [
    ...["/", "/articles", "/courses", "/topics"].map((path) => ({
      url: absoluteUrl(path),
      lastModified: newest,
    })),
    ...items.map((item) => ({
      url: absoluteUrl(itemHref(item)),
      lastModified: changed(item),
      images: [absoluteUrl(item.coverImage)],
    })),
  ];
}
