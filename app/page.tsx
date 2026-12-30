import type { Metadata } from "next";
import { AuthorStrip } from "@/components/author-strip";
import { CollectionGrid } from "@/components/collections";
import { ContentIndex } from "@/components/content-index";
import { CourseShowcase } from "@/components/course-showcase";
import { Hero } from "@/components/hero";
import { EmptyState, JsonLd } from "@/components/ui";
import { getAllItems, getCollections, getCourses, getTopics, toIndexEntry } from "@/lib/content";
import { pageMetadata, personLd, websiteLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ title: site.seo.title, description: site.seo.description, path: "/" }),
  title: { absolute: site.seo.title },
};

export default function HomePage() {
  const items = getAllItems();
  const collections = getCollections();
  const courses = getCourses();

  return (
    <>
      <JsonLd graph={[websiteLd(), personLd()]} />
      <Hero />
      {items.length > 0 ? (
        <ContentIndex
          entries={items.map(toIndexEntry)}
          topics={getTopics().map(({ name, id }) => ({ name, id }))}
        />
      ) : (
        <div id="index" className="shell">
          <div className="border-y border-rule-strong">
            <EmptyState title="Nothing published yet" />
          </div>
        </div>
      )}
      {collections.length > 0 && (
        <section aria-labelledby="collections-title" className="shell pb-20 lg:pb-28">
          <h2 id="collections-title" className="headline text-4xl sm:text-5xl">Collections</h2>
          <p className="mt-4 max-w-[58ch] text-xl leading-[1.55] text-ink-2">
            Articles and courses on one subject, in the order to read them.
          </p>
          <CollectionGrid collections={collections} />
        </section>
      )}
      {courses.length > 0 && (
        <section aria-labelledby="courses-title" className="border-y border-rule-strong bg-surface pt-14 lg:pt-20">
          <div className="shell">
            <h2 id="courses-title" className="headline text-4xl sm:text-5xl">Video courses</h2>
            <p className="mt-4 max-w-[58ch] text-xl leading-[1.55] text-ink-2">
              Longer work, one project per course. Start at any lesson, and your progress stays in this browser.
            </p>
            <div className="mt-10 border-t border-rule-strong">
              <CourseShowcase courses={courses} />
            </div>
          </div>
        </section>
      )}
      <AuthorStrip />
    </>
  );
}
