import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionQueue } from "@/components/collections";
import { CoursePlayer } from "@/components/course/course-player";
import { ResourceList } from "@/components/course/resource-list";
import { EntryList } from "@/components/entries";
import { Breadcrumbs, JsonLd } from "@/components/ui";
import { getCollectionsOf, getCourse, getCourses, getRelated, toIndexEntry, toSyllabus } from "@/lib/content";
import { courseVideo, formatDate, itemHref, releasedLessons, slugify } from "@/lib/format";
import { breadcrumbLd, courseLd, courseVideoLd, itemMetadata, personLd } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getCourses().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = getCourse((await params).slug);
  return course ? itemMetadata(course) : {};
}

export default async function CoursePage({ params }: Props) {
  const course = getCourse((await params).slug);
  if (!course) notFound();

  const related = getRelated(course);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Courses", path: "/courses" },
    { name: course.title, path: itemHref(course) },
  ];

  return (
    <article>
      <JsonLd graph={[courseLd(course), ...courseVideoLd(course), personLd(), breadcrumbLd(trail)]} />

      <header className="shell pt-8 pb-10 lg:pt-12">
        <Breadcrumbs
          trail={[trail[1], { name: course.category, path: `/topics#${slugify(course.category)}` }]}
        />
        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <h1 className="headline text-[2.75rem] sm:text-6xl">{course.title}</h1>
            <p className="mt-4 max-w-[52ch] text-xl leading-normal text-ink-2">{course.subtitle}</p>
          </div>
          <dl className="meta grid grid-cols-2 gap-x-6 lg:col-span-4">
            {[
              ["Issue", `No. ${course.issueNumber}`],
              ["Length", course.duration],
              ["Level", course.level],
              releasedLessons(course).length > 0
                ? ["Published", formatDate(course.publishedAt)]
                : ["Status", "Coming soon"],
            ].map(([term, value]) => (
              <div key={term} className="border-t border-rule py-2.5">
                <dt className="text-meta">{term}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="shell pb-16">
        <CoursePlayer
          slug={course.slug}
          videoUrl={courseVideo(course)}
          videoTitle={course.title}
          cover={course.coverImage}
          modules={toSyllabus(course)}
        >
          <ResourceList items={course.resources} />
        </CoursePlayer>
      </div>

      <CollectionQueue collections={getCollectionsOf(course)} currentId={course.id} />

      <div className="border-t border-rule-strong bg-surface">
        <div className="shell grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
          <section aria-labelledby="overview" className="lg:col-span-7">
            <h2 id="overview" className="headline text-3xl">About this course</h2>
            <div className="mt-5 max-w-[64ch] space-y-5 text-lg leading-[1.7] text-ink-2">
              {course.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <p className="meta mt-7 text-meta">
              Taught by{" "}
              <a href={site.author.website} rel="author" className="text-ink transition-colors hover:text-gold-bright">
                {site.author.name}
              </a>
            </p>
          </section>
          <div className="space-y-10 lg:col-span-5">
            <RuledList id="outcomes" title="What you will be able to do" items={course.outcomes} />
            <RuledList id="prerequisites" title="Before you start" items={course.prerequisites} />
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="shell pt-16 pb-24">
          <h2 id="related-title" className="headline border-b border-rule-strong pb-4 text-3xl">Related reading</h2>
          <EntryList entries={related.map(toIndexEntry)} />
        </section>
      )}
    </article>
  );
}

function RuledList({ id, title, items }: { id: string; title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="headline text-xl">{title}</h2>
      <ul className="mt-4 border-t border-rule-strong">
        {items.map((item) => (
          <li key={item} className="border-b border-rule py-3 text-lg leading-snug text-ink-2">{item}</li>
        ))}
      </ul>
    </section>
  );
}
