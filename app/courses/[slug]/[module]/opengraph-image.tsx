import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { lessonNumber, moduleSlug, releasedLessons } from "@/lib/format";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Lesson title card";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () =>
  getCourses().flatMap((course) =>
    releasedLessons(course).map((module) => ({ slug: course.slug, module: moduleSlug(module) })),
  );

export default async function Image({ params }: { params: Promise<{ slug: string; module: string }> }) {
  const { slug, module: id } = await params;
  const course = getCourse(slug);
  const found = course && releasedLessons(course).find((m) => moduleSlug(m) === id);
  if (!course || !found) notFound();
  return ogImage({ kicker: `LESSON ${lessonNumber(course, course.modules.indexOf(found))}`, title: found.title, footer: course.title });
}
