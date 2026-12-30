import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePlayer } from "@/components/course/course-player";
import { ResourceList } from "@/components/course/resource-list";
import { Breadcrumbs, JsonLd } from "@/components/ui";
import { getCourse, getCourses, toSyllabus } from "@/lib/content";
import { itemHref, lessonNumber, lessonVideo, moduleHref, moduleSlug, ownVideo, releasedLessons } from "@/lib/format";
import { breadcrumbLd, moduleVideoLd, pageMetadata, personLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string; module: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  getCourses().flatMap((course) =>
    releasedLessons(course).map((module) => ({ slug: course.slug, module: moduleSlug(module) })),
  );

async function load({ params }: Props) {
  const { slug, module } = await params;
  const course = getCourse(slug);
  const index = course?.modules.findIndex((m) => moduleSlug(m) === module) ?? -1;
  if (!course || index < 0) return undefined;
  const videoUrl = lessonVideo(course, course.modules[index]);
  return videoUrl ? { course, index, module: course.modules[index], videoUrl } : undefined;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return {};
  const { course, module } = found;
  const title = `${module.title}: ${course.title}`;
  return {
    ...pageMetadata({
      title,
      description: module.summary,
      // Without its own video, this page repeats the course page.
      path: ownVideo(module) ? moduleHref(course, module) : itemHref(course),
      ownImage: true,
    }),
    // Two titles are long enough already, so the site name is left off.
    title: { absolute: title },
  };
}

export default async function ModulePage(props: Props) {
  const found = await load(props);
  if (!found) notFound();

  const { course, index, module, videoUrl } = found;
  const number = lessonNumber(course, index);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Courses", path: "/courses" },
    { name: course.title, path: itemHref(course) },
    { name: module.title, path: moduleHref(course, module) },
  ];

  return (
    <article className="shell pt-8 pb-24 lg:pt-12">
      <JsonLd
        graph={[
          ...(ownVideo(module) ? [moduleVideoLd(course, module, videoUrl)] : []),
          personLd(),
          breadcrumbLd(trail),
        ]}
      />
      <Breadcrumbs trail={trail.slice(1, 3)} />
      <h1 className="headline mt-4 mb-8 text-4xl sm:text-5xl">{module.title}</h1>
      <CoursePlayer
        slug={course.slug}
        videoUrl={videoUrl}
        videoTitle={`${course.title}, lesson ${number}: ${module.title}`}
        cover={course.coverImage}
        modules={toSyllabus(course)}
        current={index}
      >
        <p className="meta mt-7 text-gold">
          Lesson {String(number).padStart(2, "0")} · {module.duration}
        </p>
        <p className="mt-3 max-w-[64ch] text-lg leading-[1.6] text-ink-2">{module.summary}</p>
        <ResourceList items={module.resources} />
      </CoursePlayer>
    </article>
  );
}
