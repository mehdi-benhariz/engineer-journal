"use client";

import { BookOpen, Check, Code2, Download, FileText, Play } from "lucide-react";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { slugify } from "@/lib/format";
import type { CourseModule } from "@/lib/schema";
import { parseVideo } from "@/lib/video";

const RESOURCE = {
  docs: { Icon: BookOpen, label: "Docs" },
  code: { Icon: Code2, label: "Code" },
  paper: { Icon: FileText, label: "Paper" },
  download: { Icon: Download, label: "Download" },
};

const CHANGED = "course-player-changed";

function subscribe(callback: () => void) {
  for (const name of ["storage", "hashchange", CHANGED]) window.addEventListener(name, callback);
  return () => {
    for (const name of ["storage", "hashchange", CHANGED]) window.removeEventListener(name, callback);
  };
}

const notify = () => window.dispatchEvent(new Event(CHANGED));

/** Storage can be blocked or full. Progress is a convenience, so fail quietly. */
function readStorage(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function useWatched(courseSlug: string) {
  const key = `course-progress:${courseSlug}`;
  const raw = useSyncExternalStore(subscribe, () => readStorage(key), () => "");
  const watched = new Set(raw.split(",").filter(Boolean));

  const setWatched = (id: string, value: boolean) => {
    const next = new Set(readStorage(key).split(",").filter(Boolean));
    if (value) next.add(id);
    else next.delete(id);
    try {
      localStorage.setItem(key, [...next].join(","));
    } catch {}
    notify();
  };
  return [watched, setWatched] as const;
}

function useSelectedModule(count: number) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => "");
  const number = Number(hash.match(/^#module-(\d+)$/)?.[1] ?? 1);
  const selected = number >= 1 && number <= count ? number - 1 : 0;

  const select = (index: number) => {
    window.history.replaceState(window.history.state, "", `#module-${index + 1}`);
    notify();
  };
  return [selected, select] as const;
}

export function CoursePlayer({
  slug,
  title,
  cover,
  fallbackVideo,
  modules,
}: {
  slug: string;
  title: string;
  cover: string;
  fallbackVideo: string;
  modules: CourseModule[];
}) {
  const [selected, select] = useSelectedModule(modules.length);
  const [watched, setWatched] = useWatched(slug);

  const ids = modules.map((m) => slugify(m.title));
  const done = ids.filter((id) => watched.has(id)).length;
  const current = modules[selected];
  const isWatched = watched.has(ids[selected]);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-0">
      <div className="lg:col-span-8 lg:pr-8">
        <VideoFrame
          key={selected}
          url={current.videoUrl ?? fallbackVideo}
          title={`${title}, module ${selected + 1}: ${current.title}`}
          cover={cover}
          onEnded={() => setWatched(ids[selected], true)}
        />

        {/* Every module is in the HTML, so summaries and links are crawlable. */}
        {modules.map((module, index) => (
          <section key={ids[index]} hidden={index !== selected} aria-labelledby={`panel-${index + 1}`} className="pt-7">
            <p className="meta text-gold">
              Module {String(index + 1).padStart(2, "0")} · {module.duration}
            </p>
            <h2 id={`panel-${index + 1}`} className="headline mt-2.5 text-3xl">{module.title}</h2>
            <p className="mt-3 max-w-[64ch] text-lg leading-[1.6] text-ink-2">{module.summary}</p>
            {module.resources.length > 0 && (
              <ul aria-label="Resources" className="mt-6 border-t border-rule">
                {module.resources.map((resource) => {
                  const { Icon, label } = RESOURCE[resource.kind];
                  const external = resource.url.startsWith("http");
                  return (
                    <li key={resource.url} className="border-b border-rule">
                      <a
                        href={resource.url}
                        download={resource.kind === "download" || undefined}
                        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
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
            )}
          </section>
        ))}

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setWatched(ids[selected], !isWatched)}
            className={`label inline-flex min-h-12 items-center gap-2.5 rounded-sm px-6 transition-colors ${
              isWatched
                ? "border border-rule-strong text-ink hover:border-gold"
                : "bg-gold text-void hover:bg-gold-bright active:bg-gold-deep"
            }`}
          >
            <Check aria-hidden size={16} strokeWidth={1.5} />
            {isWatched ? "Mark as not watched" : "Mark as watched"}
          </button>
          {selected < modules.length - 1 && (
            <button
              type="button"
              onClick={() => select(selected + 1)}
              className="label min-h-12 rounded-sm border border-rule-strong px-6 transition-colors hover:border-gold hover:text-gold-bright"
            >
              Open module {selected + 2}
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Modules" className="self-start border-rule lg:col-span-4 lg:border-l lg:pl-8">
        <div className="meta flex justify-between pb-3">
          <span className="text-gold">Syllabus</span>
          <span role="status" className="text-meta">{done} of {modules.length} watched</span>
        </div>
        <div aria-hidden className="h-0.5 bg-rule">
          <div
            className="h-full origin-left bg-gold transition-transform duration-300 ease-editorial"
            style={{ transform: `scaleX(${done / modules.length})` }}
          />
        </div>
        <ol>
          {modules.map((module, index) => {
            const active = index === selected;
            const complete = watched.has(ids[index]);
            return (
              <li key={ids[index]} id={`module-${index + 1}`} className="border-b border-rule">
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => select(index)}
                  className="group flex w-full items-baseline gap-3.5 py-4 text-left"
                >
                  <span className={`meta w-6 shrink-0 ${active ? "text-gold" : "text-meta"}`}>
                    {complete ? (
                      <>
                        <Check aria-hidden size={16} strokeWidth={1.5} className="inline text-gold" />
                        <span className="sr-only">Watched</span>
                      </>
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span
                    className={`flex-1 text-lg leading-snug transition-colors group-hover:text-gold-bright ${
                      active ? "text-ink underline decoration-gold decoration-1 underline-offset-[6px]" : "text-ink-2"
                    }`}
                  >
                    {module.title}
                  </span>
                  <span className="meta text-meta">{module.duration}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}

function VideoFrame({
  url,
  title,
  cover,
  onEnded,
}: {
  url: string;
  title: string;
  cover: string;
  onEnded: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const source = parseVideo(url);

  return (
    <div className="relative aspect-video overflow-hidden rounded-md border border-rule-strong bg-surface">
      {!playing && (
        // The host's player loads only after this click, so no third-party request before it.
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
          className="group absolute inset-0 focus-visible:-outline-offset-4"
        >
          <Image src={cover} alt="" fill preload sizes="(min-width: 1024px) 800px, 100vw" className="object-cover opacity-70" />
          <span className="absolute bottom-5 left-5 grid size-16 place-items-center rounded-sm bg-gold text-void transition-colors group-hover:bg-gold-bright">
            <Play aria-hidden size={24} strokeWidth={1.5} />
          </span>
          {source.kind === "embed" && (
            <span className="meta absolute bottom-5 left-25 rounded-sm bg-void px-2.5 py-1 text-ink-2">
              Loads from {source.provider}
            </span>
          )}
        </button>
      )}
      {playing && source.kind === "file" && (
        <video src={source.src} title={title} controls autoPlay playsInline onEnded={onEnded} className="size-full" />
      )}
      {playing && source.kind === "embed" && (
        <iframe
          src={source.src}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="size-full"
        />
      )}
    </div>
  );
}
