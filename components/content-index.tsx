"use client";

import { LayoutGrid, List } from "lucide-react";
import { EntryGrid, EntryList } from "@/components/entries";
import { Kicker } from "@/components/ui";
import type { IndexEntry } from "@/lib/content";
import { useUrlParams } from "@/lib/use-url-params";

const TYPES = [
  { value: null, label: "All" },
  { value: "article", label: "Articles" },
  { value: "course", label: "Video courses" },
] as const;

const VIEWS = [
  { value: null, label: "Editorial list", Icon: List },
  { value: "grid", label: "Card grid", Icon: LayoutGrid },
] as const;

export function ContentIndex({
  entries,
  topics,
}: {
  entries: IndexEntry[];
  topics: { name: string; id: string }[];
}) {
  const [params, update] = useUrlParams();
  // Unknown values in a hand-edited URL behave like no filter at all.
  const type = TYPES.find((t) => t.value === params.get("type"))?.value ?? null;
  const topic = topics.find((t) => t.id === params.get("topic")) ?? null;
  const view = params.get("view") === "grid" ? "grid" : null;

  const ofType = entries.filter((e) => !type || e.type === type);
  const shown = ofType.filter((e) => !topic || e.category === topic.name);
  const Entries = view === "grid" ? EntryGrid : EntryList;

  return (
    <section id="index" aria-labelledby="index-title" className="shell">
      <div className="border-t border-rule-strong pt-14 pb-20 lg:pt-20 lg:pb-28">
      <Kicker>THE INDEX</Kicker>
      <h2 id="index-title" className="headline mt-5 text-4xl sm:text-5xl">
        Every article and course
      </h2>

      <div className="mt-9 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-rule-strong">
        <div role="group" aria-label="Filter by type" className="-ml-3 flex">
          {TYPES.map(({ value, label }) => {
            const active = value === type;
            const count = value ? entries.filter((e) => e.type === value).length : entries.length;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => update({ type: value })}
                className={`label relative flex min-h-11 items-center gap-2 px-3 transition-colors ${
                  active ? "text-gold" : "text-ink hover:text-gold-bright"
                }`}
              >
                {label}
                <span className="meta font-normal tracking-normal text-meta max-sm:hidden">{count}</span>
                {active && <span aria-hidden className="absolute inset-x-3 -bottom-px h-0.5 bg-gold" />}
              </button>
            );
          })}
        </div>
        <div role="group" aria-label="Layout" className="-mr-2 flex">
          {VIEWS.map(({ value, label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-pressed={value === view}
              onClick={() => update({ view: value })}
              className={`meta flex min-h-11 items-center gap-2 px-2.5 transition-colors ${
                value === view ? "text-gold" : "text-meta hover:text-ink"
              }`}
            >
              <Icon aria-hidden size={16} strokeWidth={1.5} />
              <span className="max-sm:sr-only">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-rule py-3">
        <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
          {[null, ...topics].map((option) => {
            const active = option?.id === topic?.id;
            return (
              <button
                key={option?.id ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => update({ topic: option?.id ?? null })}
                className={`meta min-h-10 rounded-sm border px-3 transition-colors ${
                  active
                    ? "border-gold text-gold-bright"
                    : "border-rule text-ink-2 hover:border-rule-strong hover:text-ink"
                }`}
              >
                {option?.name ?? "All topics"}
              </button>
            );
          })}
        </div>
        <p role="status" className="meta text-meta">
          Showing {shown.length} of {entries.length}
        </p>
      </div>

      {shown.length > 0 ? (
        <Entries entries={shown} />
      ) : (
        <div className="py-16">
          <p className="text-xl text-ink-2">
            No {type === "course" ? "video courses" : type === "article" ? "articles" : "entries"}
            {topic && ` on ${topic.name}`} yet.
          </p>
          <button
            type="button"
            onClick={() => update({ type: null, topic: null })}
            className="label mt-5 min-h-12 rounded-sm border border-rule-strong px-6 transition-colors hover:border-gold hover:text-gold-bright"
          >
            Show everything
          </button>
        </div>
      )}
      </div>
    </section>
  );
}
