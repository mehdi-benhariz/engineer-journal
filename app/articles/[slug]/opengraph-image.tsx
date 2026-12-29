import { notFound } from "next/navigation";
import { getArticle, getArticles } from "@/lib/content";
import { itemLength } from "@/lib/format";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Article title card";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return ogImage({
    kicker: `NO. ${article.issueNumber}`,
    title: article.title,
    footer: `${article.category} / ${itemLength(article)}`,
  });
}
