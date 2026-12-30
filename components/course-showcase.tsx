import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ThemedImage } from "@/components/themed-image";
import { ButtonLink } from "@/components/ui";
import { itemHref, itemLength, lessonNumber, lessonVideo, moduleHref } from "@/lib/format";
import type { Course } from "@/lib/schema";

export function CourseShowcase({ courses, headingLevel: H = "h3" }: { courses: Course[]; headingLevel?: "h2" | "h3" }) {
  return (
    <div className="divide-y divide-rule-strong">
      {courses.map((course) => (
        <article key={course.id} className="grid gap-8 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
          <div className="lg:col-span-5">
            <Link
              href={itemHref(course)}
              tabIndex={-1}
              aria-hidden
              className="relative block aspect-16/10 overflow-hidden rounded-md border border-rule-strong transition-colors duration-200 hover:border-gold"
            >
              <ThemedImage
                src={course.coverImage}
                alt=""
                fill
                sizes="(min-width: 1024px) 500px, 100vw"
                className="object-cover"
              />
            </Link>
            <p className="meta mt-4 flex flex-wrap gap-x-5 gap-y-1 text-meta">
              <span className="text-gold">No. {course.issueNumber}</span>
              <span>{course.lessonCount} lessons</span>
              <span>{itemLength(course)}</span>
              <span>{course.level}</span>
            </p>
          </div>
          <div className="lg:col-span-7">
            <H className="headline text-3xl sm:text-4xl">
              <Link href={itemHref(course)} className="transition-colors hover:text-gold-bright">
                {course.title}
              </Link>
            </H>
            <p className="mt-3 max-w-[56ch] text-lg leading-normal text-ink-2">{course.excerpt}</p>
            <ol className="mt-7 border-t border-rule-strong">
              {course.modules.map((module, index) => {
                const released = lessonVideo(course, module);
                const row = "flex min-h-11 items-baseline gap-4 py-2.5 text-lg leading-snug text-ink-2";
                const content = (
                  <>
                    <span className="meta w-6 shrink-0 text-gold">
                      {String(lessonNumber(course, index)).padStart(2, "0")}
                    </span>
                    <span className="flex-1">{module.title}</span>
                    <span className="meta shrink-0 text-meta">{released ? module.duration : "Coming soon"}</span>
                  </>
                );
                return (
                  <li key={module.title} className="border-b border-rule">
                    {released ? (
                      <Link href={moduleHref(course, module)} className={`${row} transition-colors hover:text-gold-bright`}>
                        {content}
                      </Link>
                    ) : (
                      <p className={row}>{content}</p>
                    )}
                  </li>
                );
              })}
            </ol>
            <div className="mt-7">
              <ButtonLink href={itemHref(course)}>
                Open the course
                <ArrowRight aria-hidden size={16} strokeWidth={1.5} />
              </ButtonLink>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
