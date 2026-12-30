"use client";

import { Check, Play } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { ThemedImage } from "@/components/themed-image";
import { ButtonLink } from "@/components/ui";
import { parseVideo } from "@/lib/video";

const CHANGED = "course-player-changed";

function subscribe(callback: () => void) {
  for (const name of ["storage", CHANGED]) window.addEventListener(name, callback);
  return () => {
    for (const name of ["storage", CHANGED]) window.removeEventListener(name, callback);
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

/** An entry without `href` is announced, but cannot be watched yet. */
export type SyllabusEntry = { id: string; number: number; href?: string; title: string; duration: string };

/**
 * Video beside the syllabus. The course page shows the course video, and each
 * lesson page passes `current` and its own text as children.
 */
export function CoursePlayer({
  slug,
  videoUrl,
  videoTitle,
  cover,
  modules,
  current,
  children,
}: {
  slug: string;
  /** Leave out while the video is not public. */
  videoUrl?: string;
  videoTitle: string;
  cover: string;
  modules: SyllabusEntry[];
  current?: number;
  children?: ReactNode;
}) {
  const [watched, setWatched] = useWatched(slug);
  const released = modules.filter((m) => m.href);
  const done = released.filter((m) => watched.has(m.id)).length;
  const active = current === undefined ? undefined : modules[current];
  const next = modules.slice(current === undefined ? 0 : current + 1).find((m) => m.href);
  const isWatched = active !== undefined && watched.has(active.id);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-0">
      <div className="lg:col-span-8 lg:pr-8">
        {videoUrl ? (
          <VideoFrame
            url={videoUrl}
            title={videoTitle}
            cover={cover}
            onEnded={() => active && setWatched(active.id, true)}
          />
        ) : (
          <ComingSoonFrame cover={cover} />
        )}
        {children}
        <div className="mt-7 flex flex-wrap gap-3">
          {active && (
            <button
              type="button"
              onClick={() => setWatched(active.id, !isWatched)}
              className={`label inline-flex min-h-12 items-center gap-2.5 rounded-sm px-6 transition-colors ${
                isWatched
                  ? "border border-rule-strong text-ink hover:border-gold"
                  : "bg-brass text-on-brass hover:bg-brass-bright active:bg-brass-deep"
              }`}
            >
              <Check aria-hidden size={16} strokeWidth={1.5} />
              {isWatched ? "Mark as not watched" : "Mark as watched"}
            </button>
          )}
          {next?.href && (
            <ButtonLink href={next.href} variant={active ? "outline" : "solid"}>
              {active ? `Open lesson ${next.number}` : `Start lesson ${next.number}`}
            </ButtonLink>
          )}
        </div>
      </div>

      <nav aria-label="Lessons" className="self-start border-rule lg:col-span-4 lg:border-l lg:pl-8">
        <div className="meta flex justify-between pb-3">
          <span className="text-gold">Syllabus</span>
          <span role="status" className="text-meta">
            {released.length > 0 ? `${done} of ${released.length} watched` : `${modules.length} lessons`}
          </span>
        </div>
        <div aria-hidden className="h-0.5 bg-rule">
          <div
            className="h-full origin-left bg-gold transition-transform duration-300 ease-editorial"
            style={{ transform: `scaleX(${released.length > 0 ? done / released.length : 0})` }}
          />
        </div>
        <ol>
          {modules.map((module, index) => {
            const number = String(module.number).padStart(2, "0");
            if (!module.href) {
              return (
                <li key={module.id} className="flex items-baseline gap-3.5 border-b border-rule py-4">
                  <span className="meta w-6 shrink-0 text-meta">{number}</span>
                  <span className="flex-1 text-lg leading-snug text-ink-2">{module.title}</span>
                  <span className="meta shrink-0 text-meta">Coming soon</span>
                </li>
              );
            }
            return (
              <li key={module.id} className="border-b border-rule">
                <Link
                  href={module.href}
                  aria-current={index === current ? "page" : undefined}
                  className="group flex items-baseline gap-3.5 py-4"
                >
                  <span className={`meta w-6 shrink-0 ${index === current ? "text-gold" : "text-meta"}`}>
                    {watched.has(module.id) ? (
                      <>
                        <Check aria-hidden size={16} strokeWidth={1.5} className="inline text-gold" />
                        <span className="sr-only">Watched</span>
                      </>
                    ) : (
                      number
                    )}
                  </span>
                  <span
                    className={`flex-1 text-lg leading-snug transition-colors group-hover:text-gold-bright ${
                      index === current
                        ? "text-ink underline decoration-gold decoration-1 underline-offset-[6px]"
                        : "text-ink-2"
                    }`}
                  >
                    {module.title}
                  </span>
                  <span className="meta shrink-0 text-meta">{module.duration}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}

const FRAME = "relative aspect-video overflow-hidden rounded-md border border-rule-strong bg-surface";
const COVER_SIZES = "(min-width: 1024px) 800px, 100vw";

function ComingSoonFrame({ cover }: { cover: string }) {
  return (
    <div className={FRAME}>
      <ThemedImage src={cover} alt="" fill preload fetchPriority="high" sizes={COVER_SIZES} className="object-cover opacity-70" />
      <p className="meta absolute bottom-5 left-5 rounded-sm bg-void px-2.5 py-1 text-ink-2">Video coming soon</p>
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
    <div className={FRAME}>
      {source.kind === "file" && (
        <video src={source.src} title={title} poster={cover} controls playsInline preload="none" onEnded={onEnded} className="size-full object-cover" />
      )}
      {!playing && source.kind === "embed" && (
        // The host's player loads only after this click, so no third-party request before it.
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}. Loads from ${source.provider}`}
          className="group absolute inset-0 focus-visible:-outline-offset-4"
        >
          <ThemedImage src={cover} alt="" fill preload fetchPriority="high" sizes={COVER_SIZES} className="object-cover opacity-70" />
          <span className="absolute bottom-5 left-5 grid size-16 place-items-center rounded-sm bg-brass text-on-brass transition-colors group-hover:bg-brass-bright">
            <Play aria-hidden size={24} strokeWidth={1.5} />
          </span>
          <span className="meta absolute bottom-5 left-25 rounded-sm bg-void px-2.5 py-1 text-ink-2">
            Loads from {source.provider}
          </span>
        </button>
      )}
      {playing && source.kind === "embed" && (
        <iframe
          src={source.playSrc}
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
