import type { Metadata } from "next";
import { CollectionGrid } from "@/components/collections";
import { EmptyState, JsonLd, PageHeader } from "@/components/ui";
import { getCollections } from "@/lib/content";
import { plural } from "@/lib/format";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

const lead = "Articles and courses on one subject, grouped like a playlist and put in the order to read them.";

export const metadata: Metadata = pageMetadata({
  title: "Collections",
  description: lead,
  path: "/collections",
  index: getCollections().length > 0,
});

export default function CollectionsPage() {
  const collections = getCollections();
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Collections", path: "/collections" }])]} />
      <PageHeader
        kicker={collections.length ? plural(collections.length, "collection").toUpperCase() : undefined}
        title="Collections"
        lead={lead}
      />
      <div className="shell pb-24">
        {collections.length > 0 ? (
          <CollectionGrid collections={collections} headingLevel="h2" />
        ) : (
          <EmptyState title="No collections yet" />
        )}
      </div>
    </>
  );
}
