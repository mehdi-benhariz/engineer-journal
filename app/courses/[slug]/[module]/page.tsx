import { BookOpen, Code2, Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoursePlayer } from "@/components/course/course-player";
import { Breadcrumbs, JsonLd } from "@/components/ui";
import { getCourse, getCourses, toSyllabus } from "@/lib/content";
import { itemHref, moduleHref, moduleSlug } from "@/lib/format";
import type { CourseModule } from "@/lib/schema";
import { breadcrumbLd, moduleVideoLd, pageMetadata, personLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string; module: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  getCourses().flatMap((course) =>
    course.modules.map((module) => ({ slug: course.slug, module: moduleSlug(module) })),
  );

async function load({ params }: Props) {
  const { slug, module } = await params;
  const course = getCourse(slug);
  const index = course?.modules.findIndex((m) => moduleSlug(m) === module) ?? -1;
  return course && index >= 0 ? { course, index, module: course.modules[index] } : undefined;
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
      path: module.videoUrl ? moduleHref(course, module) : itemHref(course),
      ownImage: true,
    }),
    // Two titles are long enough already, so the site name is left off.
    title: { absolute: title },
  };
}

export default async function ModulePage(props: Props) {
  const found = await load(props);
  if (!found) notFound();

  const { course, index, module } = found;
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
          ...(module.videoUrl ? [moduleVideoLd(course, module)] : []),
          personLd(),
          breadcrumbLd(trail),
        ]}
      />
      <Breadcrumbs trail={trail.slice(1, 3)} />
      <h1 className="headline mt-4 mb-8 text-4xl sm:text-5xl">{module.title}</h1>
      <CoursePlayer
        slug={course.slug}
        videoUrl={module.videoUrl ?? course.videoUrl}
        videoTitle={`${course.title}, module ${index + 1}: ${module.title}`}
        cover={course.coverImage}
        modules={toSyllabus(course)}
        current={index}
      >
        <p className="meta mt-7 text-gold">
          Module {String(index + 1).padStart(2, "0")} · {module.duration}
        </p>
        <p className="mt-3 max-w-[64ch] text-lg leading-[1.6] text-ink-2">{module.summary}</p>
        <Resources items={module.resources} />
      </CoursePlayer>
    </article>
  );
}

const RESOURCE = {
  docs: { Icon: BookOpen, label: "Docs" },
  code: { Icon: Code2, label: "Code" },
  paper: { Icon: FileText, label: "Paper" },
  download: { Icon: Download, label: "Download" },
};

function Resources({ items }: { items: CourseModule["resources"] }) {
  if (items.length === 0) return null;
  return (
    <ul aria-label="Resources" className="mt-6 border-t border-rule">
      {items.map((resource) => {
        const { Icon, label } = RESOURCE[resource.kind];
        return (
          <li key={resource.url} className="border-b border-rule">
            <a
              href={resource.url}
              download={resource.kind === "download" || undefined}
              {...(resource.url.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
              className="flex min-h-12 items-center gap-3.5 py-2 text-lg leading-snug transition-colors hover:text-gold-bright"
            >
              <Icon aria-hidden size={17} strokeWidth={1.5} className="shrink-0 text-gold" />
              <span className="flex-1">{resource.label}</span>
              <span className="meta text-meta">{label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
