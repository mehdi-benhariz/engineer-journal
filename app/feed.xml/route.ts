import { getReleasedItems } from "@/lib/content";
import { itemHref } from "@/lib/format";
import { absoluteUrl, site } from "@/lib/site";

export const dynamic = "force-static";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const rfc822 = (iso: string) => new Date(iso).toUTCString();

export function GET() {
  const items = getReleasedItems();
  const entries = items.map((item) => {
    const url = absoluteUrl(itemHref(item));
    return `    <item>
      <title>${escape(item.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(item.publishedAt)}</pubDate>
      <dc:creator>${escape(site.author.name)}</dc:creator>
      <category>${escape(item.category)}</category>
      <description>${escape(item.excerpt)}</description>
    </item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escape(site.name)}</title>
    <link>${absoluteUrl("/")}</link>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml"/>
    <description>${escape(site.seo.description)}</description>
    <language>en</language>
    <lastBuildDate>${rfc822(items[0]?.publishedAt ?? new Date().toISOString())}</lastBuildDate>
${entries.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
