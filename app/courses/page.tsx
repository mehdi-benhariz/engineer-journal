import type { Metadata } from "next";
import { CourseShowcase } from "@/components/course-showcase";
import { JsonLd, PageHeader } from "@/components/ui";
import { getCourses } from "@/lib/content";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

const lead =
  "Video courses that carry one project from a working prototype to something you can measure, deploy and operate.";

export const metadata: Metadata = pageMetadata({ title: "Courses", description: lead, path: "/courses" });

export default function CoursesPage() {
  const courses = getCourses();
  return (
    <>
      <JsonLd graph={[breadcrumbLd([{ name: "Home", path: "/" }, { name: "Courses", path: "/courses" }])]} />
      <PageHeader kicker={`${courses.length} COURSES`} title="Video courses" lead={lead} />
      <div className="shell pb-12">
        <CourseShowcase courses={courses} headingLevel="h2" />
      </div>
    </>
  );
}
