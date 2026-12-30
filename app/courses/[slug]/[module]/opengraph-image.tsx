import { notFound } from "next/navigation";
import { getCourse, getCourses } from "@/lib/content";
import { moduleSlug } from "@/lib/format";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "Module title card";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;
export const generateStaticParams = () =>
  getCourses().flatMap((course) =>
    course.modules.map((module) => ({ slug: course.slug, module: moduleSlug(module) })),
  );

export default async function Image({ params }: { params: Promise<{ slug: string; module: string }> }) {
  const { slug, module: id } = await params;
  const course = getCourse(slug);
  const found = course?.modules.find((m) => moduleSlug(m) === id);
  if (!course || !found) notFound();
  return ogImage({ kicker: `MODULE ${course.modules.indexOf(found) + 1}`, title: found.title, footer: course.title });
}
