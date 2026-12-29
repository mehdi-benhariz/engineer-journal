"use client";

import { CornerDownLeft, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { OutlineEntry } from "@/lib/content";

type Row = { key: string; href: string; label: string; entry?: OutlineEntry; nested?: boolean; context?: boolean };

const TYPE_LABEL = { article: "Article", course: "Course", collection: "Collection" };

function buildRows(outline: OutlineEntry[], pages: { label: string; href: string }[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const rows: Row[] = [];

  for (const entry of outline) {
    const own = matches(`${entry.title} ${entry.category} ${entry.keywords} ${entry.type}`);
    const sections = own ? entry.sections : entry.sections.filter((s) => matches(s.label));
    if (!own && sections.length === 0) continue;
    rows.push({ key: entry.href, href: entry.href, label: entry.title, entry, context: !own });
    for (const s of sections) rows.push({ key: s.href, href: s.href, label: s.label, nested: true });
  }
  for (const page of pages) {
    if (matches(page.label)) rows.push({ key: page.href, href: page.href, label: page.label });
  }
  return rows;
}

export function CommandMenu({
  outline,
  pages,
}: {
  outline: OutlineEntry[];
  pages: { label: string; href: string }[];
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [moved, setMoved] = useState<number | null>(null);
  const rows = buildRows(outline, pages, query);
  // Start on the first real match, not on a parent shown only for context.
  const active = moved ?? Math.max(0, rows.findIndex((row) => !row.context));

  const open = () => {
    setQuery("");
    setMoved(null);
    dialog.current?.showModal();
    list.current?.scrollTo(0, 0);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    dialog.current?.close();
    const url = new URL(href, window.location.href);
    // On the same page a native hash change scrolls and notifies the course player.
    if (url.pathname === window.location.pathname && url.hash) window.location.hash = url.hash;
    else router.push(href);
  };

  const move = (next: number) => {
    const index = Math.max(0, Math.min(rows.length - 1, next));
    setMoved(index);
    list.current?.querySelector(`#outline-${index}`)?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") move(active + 1);
    else if (event.key === "ArrowUp") move(active - 1);
    else if (event.key === "Enter" && rows[active]) go(rows[active].href);
    else return;
    event.preventDefault();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className="meta flex min-h-11 shrink-0 items-center gap-2.5 rounded-md border border-rule-strong border-b-gold bg-surface px-3.5 text-ink transition-colors hover:border-gold"
      >
        <Search aria-hidden size={15} strokeWidth={1.5} className="text-gold" />
        <span className="max-sm:sr-only">Search the outline</span>
        <kbd className="hidden rounded-sm border border-rule-strong px-1.5 font-mono text-[0.6875rem] text-meta sm:block">
          ⌘K
        </kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search the outline"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="mx-auto mt-[8vh] max-h-[80dvh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-lg border border-rule-strong bg-surface p-0 text-ink open:flex open:flex-col"
      >
        <div className="flex items-center gap-3 border-b border-rule-gold pl-5 pr-2">
          <Search aria-hidden size={17} strokeWidth={1.5} className="shrink-0 text-gold" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="outline-list"
            aria-activedescendant={rows[active] ? `outline-${active}` : undefined}
            aria-label="Search articles, courses, collections and sections"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setMoved(null);
            }}
            onKeyDown={onKeyDown}
            placeholder="Articles, courses, collections"
            className="min-h-14 w-full bg-transparent text-lg outline-none placeholder:text-meta"
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close search"
            className="grid size-11 shrink-0 place-items-center text-meta transition-colors hover:text-ink"
          >
            <X aria-hidden size={18} strokeWidth={1.5} />
          </button>
        </div>

        <ul
          ref={list}
          id="outline-list"
          role="listbox"
          aria-label="Outline"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2"
        >
          {rows.map((row, index) => (
            <li
              key={row.key}
              id={`outline-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => go(row.href)}
              onMouseMove={() => index !== active && setMoved(index)}
              className={`flex cursor-pointer items-baseline gap-4 px-5 ${
                row.nested ? "py-1.5" : "pt-3 pb-1.5"
              } ${index === active ? "bg-elevated" : ""}`}
            >
              <span className="meta w-6 shrink-0 text-gold">{row.entry?.issueNumber}</span>
              <span
                className={
                  row.nested
                    ? `flex-1 text-base ${index === active ? "text-ink" : "text-ink-2"}`
                    : "flex-1 font-display text-[0.95rem] font-semibold tracking-[-0.015em]"
                }
              >
                {row.label}
              </span>
              {index === active ? (
                <CornerDownLeft aria-hidden size={14} strokeWidth={1.5} className="shrink-0 self-center text-gold" />
              ) : (
                row.entry && (
                  <span className="meta shrink-0 text-meta max-sm:hidden">
                    {TYPE_LABEL[row.entry.type]}
                  </span>
                )
              )}
            </li>
          ))}
        </ul>
        {rows.length === 0 && (
          <p role="status" className="px-5 pb-8 text-center text-ink-2">
            Nothing matches “{query}”. Try a shorter or different word.
          </p>
        )}
      </dialog>
    </>
  );
}
