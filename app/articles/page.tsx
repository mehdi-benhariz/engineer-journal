import type { Metadata } from "next";
import { EntryList } from "@/components/entries";
import { EmptyState, JsonLd, PageHeader } from "@/components/ui";
import { getArticles, toIndexEntry } from "@/lib/content";
import { plural } from "@/lib/format";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

const lead =
  "Articles on backend architecture, delivery pipelines and running language models in production, newest first.";

export const metadata: Metadata = pageMetadata({
  title: "Journal",
  description: lead,
  path: "/articles",
  index: getArticles().length > 0,
});

export default function ArticlesPage() {
  const articles = getArticles();
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Journal", path: "/articles" }])]} />
      <PageHeader kicker={articles.length ? plural(articles.length, "article").toUpperCase() : undefined} title="Journal" lead={lead} />
      <div className="shell pb-24">
        {articles.length > 0 ? (
          <EntryList entries={articles.map(toIndexEntry)} headingLevel="h2" />
        ) : (
          <EmptyState title="No articles yet" />
        )}
      </div>
    </>
  );
}
