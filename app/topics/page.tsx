import type { Metadata } from "next";
import { EntryList } from "@/components/entries";
import { EmptyState, JsonLd, PageHeader } from "@/components/ui";
import { getTopics, toIndexEntry } from "@/lib/content";
import { plural } from "@/lib/format";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

const lead =
  "Everything in the journal by subject: AI and MCP, backend, DevOps, retrieval, the architecture around them, and engineering careers.";

export const metadata: Metadata = pageMetadata({
  title: "Topics",
  description: lead,
  path: "/topics",
  index: getTopics().length > 0,
});

export default function TopicsPage() {
  const topics = getTopics();
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Topics", path: "/topics" }])]} />
      <PageHeader kicker={topics.length ? plural(topics.length, "topic").toUpperCase() : undefined} title="Topics" lead={lead} />
      <div className="shell pb-16">
        {topics.length === 0 && <EmptyState title="No topics yet" />}
        {topics.map((topic) => (
          <section key={topic.id} id={topic.id} aria-labelledby={`${topic.id}-title`} className="pt-14">
            <h2 id={`${topic.id}-title`} className="headline border-b border-rule-strong pb-4 text-3xl">
              {topic.name}
            </h2>
            <EntryList entries={topic.items.map(toIndexEntry)} />
          </section>
        ))}
      </div>
    </>
  );
}
