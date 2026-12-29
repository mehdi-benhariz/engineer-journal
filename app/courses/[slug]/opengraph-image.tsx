import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { itemLength } from "@/lib/format";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Course title card";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () => getCourses().map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const course = getCourse((await params).slug);
  if (!course) notFound();
  return ogImage({
    kicker: `NO. ${course.issueNumber}`,
    title: course.title,
    footer: `${course.category} / ${itemLength(course)}`,
  });
}
