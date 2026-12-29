import type { Metadata } from "next";
import { AuthorStrip } from "@/components/author-strip";
import { ContentIndex } from "@/components/content-index";
import { CourseShowcase } from "@/components/course-showcase";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/ui";
import { getAllItems, getCourses, getTopics, toIndexEntry } from "@/lib/content";
import { pageMetadata, personLd, websiteLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({ title: site.seo.title, description: site.seo.description, path: "/" }),
  title: { absolute: site.seo.title },
};

export default function HomePage() {
  return (
    <>
      <JsonLd graph={[websiteLd(), personLd()]} />
      <Hero />
      <ContentIndex
        entries={getAllItems().map(toIndexEntry)}
        topics={getTopics().map(({ name, id }) => ({ name, id }))}
      />
      <section aria-labelledby="courses-title" className="border-y border-rule-strong bg-surface pt-14 lg:pt-20">
        <div className="shell">
          <h2 id="courses-title" className="headline text-4xl sm:text-5xl">Video courses</h2>
          <p className="mt-4 max-w-[58ch] text-xl leading-[1.55] text-ink-2">
            Longer work, one project per course. Start at any module, and your progress stays in this browser.
          </p>
          <div className="mt-10 border-t border-rule-strong">
            <CourseShowcase courses={getCourses()} />
          </div>
        </div>
      </section>
      <AuthorStrip />
    </>
  );
}
