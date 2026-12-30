import { ArrowRight, ListVideo } from "lucide-react";
import Link from "next/link";
import { ThemedImage } from "@/components/themed-image";
import type { Collection } from "@/lib/content";
import { collectionHref, formatTotal, itemHref, itemLength, plural } from "@/lib/format";
import type { ContentItem } from "@/lib/schema";

const number = (index: number) => String(index + 1).padStart(2, "0");
const kind = (item: ContentItem) => (item.type === "course" ? "Course" : "Article");

export function CollectionGrid({
  collections,
  headingLevel: H = "h3",
}: {
  collections: Collection[];
  headingLevel?: "h2" | "h3";
}) {
  return (
    <ul className="grid gap-x-6 gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection) => (
        <li key={collection.slug}>
          <Link href={collectionHref(collection)} className="group block">
            {/* Two edges behind the cover read as a stack, so it is not mistaken for one article. */}
            <div aria-hidden className="mx-6 h-2 rounded-t-md border border-b-0 border-rule bg-surface" />
            <div aria-hidden className="mx-3 h-2 rounded-t-md border border-b-0 border-rule-strong bg-elevated" />
            <div className="relative aspect-16/10 overflow-hidden rounded-md border border-rule-strong transition-colors duration-200 group-hover:border-gold">
              <ThemedImage
                src={collection.coverImage}
                alt=""
                fill
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
              <p className="meta absolute right-3 bottom-3 flex items-center gap-2 rounded-sm bg-void px-2.5 py-1.5 text-ink">
                <ListVideo aria-hidden size={15} strokeWidth={1.5} className="text-gold" />
                {plural(collection.items.length, "entry", "entries")}
              </p>
            </div>
            <H className="headline mt-5 text-2xl transition-colors group-hover:text-gold-bright">{collection.title}</H>
            <p className="mt-2.5 text-base leading-normal text-ink-2">{collection.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The numbered contents of a collection, like the track list of a playlist. */
export function CollectionItems({ items }: { items: ContentItem[] }) {
  return (
    <ol>
      {items.map((item, index) => (
        <li key={item.id} className="border-b border-rule">
          <Link
            href={itemHref(item)}
            className="group grid grid-cols-[1.75rem_6rem_minmax(0,1fr)] items-start gap-x-3 py-5 transition-colors duration-150 hover:bg-surface sm:grid-cols-[2.5rem_11rem_minmax(0,1fr)] sm:gap-x-6"
          >
            <span className="meta pt-1 text-sm text-gold sm:pl-2">{number(index)}</span>
            <div className="relative aspect-16/10 overflow-hidden rounded-sm border border-rule-strong">
              <ThemedImage src={item.coverImage} alt="" fill sizes="(min-width: 640px) 176px, 96px" className="object-cover" />
            </div>
            <div>
              <h2 className="headline text-xl transition-colors duration-150 group-hover:text-gold-bright sm:text-2xl">
                {item.title}
              </h2>
              <p className="mt-2 text-[1.0625rem] leading-normal text-ink-2 max-sm:hidden">{item.excerpt}</p>
              <p className="meta mt-2 flex flex-wrap gap-x-4 text-meta">
                <span>{kind(item)}</span>
                <span>{itemLength(item)}</span>
                <span>{item.level}</span>
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** On an article or course: its place in each collection, what comes next, and the full list. */
export function CollectionQueue({ collections, currentId }: { collections: Collection[]; currentId: string }) {
  if (collections.length === 0) return null;
  return (
    <div className="shell space-y-4 pb-12">
      {collections.map((collection) => {
        const position = collection.items.findIndex((item) => item.id === currentId);
        const next = collection.items[position + 1];
        return (
          <section key={collection.slug} aria-label={`Collection: ${collection.title}`} className="rounded-md border border-rule-strong bg-surface px-5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-3">
              <p className="flex flex-wrap items-baseline gap-x-4">
                <Link href={collectionHref(collection)} className="headline py-2 text-lg transition-colors hover:text-gold-bright">
                  {collection.title}
                </Link>
                <span className="meta text-meta">
                  {position + 1} of {collection.items.length} in this collection
                </span>
              </p>
              {next && (
                <Link href={itemHref(next)} className="flex min-h-11 items-center gap-2 text-base leading-snug text-ink-2 transition-colors hover:text-gold-bright">
                  <span>
                    <span className="meta mr-2 text-gold">Next</span>
                    {next.title}
                  </span>
                  <ArrowRight aria-hidden size={16} strokeWidth={1.5} className="shrink-0 text-gold" />
                </Link>
              )}
            </div>
            <details className="group border-t border-rule">
              <summary className="meta flex min-h-11 list-none items-center justify-between text-gold">
                <span>
                  All entries <span className="ml-3 text-meta">{formatTotal(collection.items)}</span>
                </span>
                <span aria-hidden className="text-lg leading-none group-open:rotate-45">+</span>
              </summary>
              <ol className="pb-3">
                {collection.items.map((item, index) => {
                  const current = item.id === currentId;
                  return (
                    <li key={item.id} className="border-t border-rule">
                      <Link
                        href={itemHref(item)}
                        aria-current={current ? "page" : undefined}
                        className={`flex min-h-11 items-baseline gap-4 py-2.5 text-lg leading-snug transition-colors hover:text-gold-bright ${
                          current ? "text-ink" : "text-ink-2"
                        }`}
                      >
                        <span className="meta w-6 shrink-0 text-gold">{number(index)}</span>
                        <span className={`flex-1 ${current ? "underline decoration-gold decoration-1 underline-offset-[6px]" : ""}`}>
                          {item.title}
                        </span>
                        <span className="meta shrink-0 text-meta">{itemLength(item)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </details>
          </section>
        );
      })}
    </div>
  );
}
