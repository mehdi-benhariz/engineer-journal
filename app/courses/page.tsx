import type { Metadata } from "next";
import { CourseShowcase } from "@/components/course-showcase";
import { EmptyState, JsonLd, PageHeader } from "@/components/ui";
import { getCourses } from "@/lib/content";
import { plural } from "@/lib/format";
import { breadcrumbLd, courseListLd, pageMetadata } from "@/lib/seo";

const lead =
  "Video courses that carry one project from a working prototype to something you can measure, deploy and operate.";

export const metadata: Metadata = pageMetadata({
  title: "Courses",
  description: lead,
  path: "/courses",
  index: getCourses().length > 0,
});

export default function CoursesPage() {
  const courses = getCourses();
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Courses", path: "/courses" }]), ...(courses.length ? [courseListLd(courses)] : [])]} />
      <PageHeader kicker={courses.length ? plural(courses.length, "course").toUpperCase() : undefined} title="Video courses" lead={lead} />
      <div className="shell pb-12">
        {courses.length > 0 ? (
          <CourseShowcase courses={courses} headingLevel="h2" />
        ) : (
          <EmptyState title="No courses yet" />
        )}
      </div>
    </>
  );
}
