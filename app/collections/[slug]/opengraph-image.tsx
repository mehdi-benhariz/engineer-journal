import { notFound } from "next/navigation";
import { getCollection, getCollections } from "@/lib/content";
import { formatTotal, plural } from "@/lib/format";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Collection title card";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => getCollections().map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();
  return ogImage({
    kicker: "COLLECTION",
    title: collection.title,
    footer: `${plural(collection.items.length, "entry", "entries")} / ${formatTotal(collection.items)}`,
  });
}
