import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ThemedImage } from "@/components/themed-image";
import type { IndexEntry } from "@/lib/content";

const kind = (entry: IndexEntry) =>
  entry.type === "course" ? `Course, ${entry.lessons} lessons` : "Article";

export function EntryList({ entries, headingLevel: H = "h3" }: { entries: IndexEntry[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.href} className="border-b border-rule">
          <Link
            href={entry.href}
            className="group grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-3 py-6 transition-colors duration-150 hover:bg-surface sm:grid-cols-[4rem_1fr] md:grid-cols-[4rem_minmax(0,1fr)_11rem_6.5rem_1.5rem] md:items-baseline md:gap-x-6 md:py-7"
          >
            <span className="meta text-sm text-gold md:pl-2">{entry.issueNumber}</span>
            <div>
              <H className="headline text-[1.4rem] leading-tight transition-colors duration-150 group-hover:text-gold-bright sm:text-[1.6rem]">
                {entry.title}
              </H>
              <p className="mt-2 max-w-[62ch] text-[1.0625rem] leading-normal text-ink-2">{entry.excerpt}</p>
            </div>
            <p className="meta col-start-2 flex flex-wrap gap-x-4 text-meta md:col-start-auto md:block">
              <span className="text-ink-2 md:block">{entry.category}</span>
              <span className="md:mt-1 md:block">{entry.level}</span>
              <span className="md:hidden">{entry.length}</span>
            </p>
            <p className="meta hidden text-meta md:block">
              <span className="block text-ink-2">{entry.length}</span>
              <span className="mt-1 block">{entry.type === "course" ? `${entry.lessons} lessons` : "Article"}</span>
            </p>
            <ArrowRight
              aria-hidden
              size={18}
              strokeWidth={1.5}
              className="hidden self-center text-muted transition duration-200 group-hover:-translate-x-1 group-hover:text-gold md:block"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function EntryGrid({ entries, headingLevel: H = "h3" }: { entries: IndexEntry[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ul className="grid gap-5 pt-8 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <li key={entry.href}>
          <Link
            href={entry.href}
            className="group flex h-full flex-col overflow-hidden rounded-md border border-rule bg-surface transition-colors duration-200 hover:border-rule-gold"
          >
            <div className="relative aspect-16/10 border-b border-rule">
              <ThemedImage
                src={entry.coverImage}
                alt={entry.coverAlt}
                fill
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="meta flex justify-between gap-3">
                <span className="text-gold">
                  {entry.issueNumber} · {entry.category}
                </span>
                <span className="text-meta">{entry.length}</span>
              </p>
              <H className="headline mt-3 text-[1.4rem] leading-tight transition-colors group-hover:text-gold-bright">
                {entry.title}
              </H>
              <p className="mt-2.5 text-base leading-normal text-ink-2">{entry.excerpt}</p>
              <p className="meta mt-auto pt-5 text-meta">
                {kind(entry)} · {entry.level}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
