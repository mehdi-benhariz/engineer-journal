import type { Metadata } from "next";
import Link from "next/link";
import { AuthorStrip } from "@/components/author-strip";
import { CollectionGrid } from "@/components/collections";
import { EntryList } from "@/components/entries";
import { JsonLd } from "@/components/ui";
import { getArticles, getCollections, toIndexEntry } from "@/lib/content";
import { breadcrumbLd, pageMetadata, profileLd } from "@/lib/seo";
import { site } from "@/lib/site";

const { author } = site;

export const metadata: Metadata = pageMetadata({
  title: `About ${author.name}`,
  description: `${author.name} is a backend and AI engineer and the author of ${site.name}. Background, projects, and every article and guide in one place.`,
  path: "/about",
});

export default function AboutPage() {
  const articles = getArticles();
  const collections = getCollections();

  return (
    <>
      <JsonLd graph={[profileLd(), breadcrumbLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])]} />
      <AuthorStrip headingLevel="h1" />
      {collections.length > 0 && (
        <section aria-labelledby="guides-title" className="shell pb-16">
          <h2 id="guides-title" className="headline text-4xl">Guides by {author.name}</h2>
          <CollectionGrid collections={collections} />
        </section>
      )}
      {articles.length > 0 && (
        <section aria-labelledby="latest-title" className="shell pb-24">
          <h2 id="latest-title" className="headline border-b border-rule-strong pb-4 text-4xl">Latest articles</h2>
          <EntryList entries={articles.slice(0, 6).map(toIndexEntry)} />
          <p className="mt-8">
            <Link href="/articles" className="text-link">Read all {articles.length} articles</Link>
          </p>
        </section>
      )}
    </>
  );
}
