import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ThemedImage } from "@/components/themed-image";
import { ButtonLink, Kicker } from "@/components/ui";
import { getArticles, getFeatured, getStats } from "@/lib/content";
import { formatMonth, itemHref, itemLength } from "@/lib/format";
import type { ContentItem } from "@/lib/schema";
import { site } from "@/lib/site";

export function Hero() {
  const featured = getFeatured();
  const latest = getArticles()[0] ?? featured;
  const stats = getStats();

  const figures = [
    { value: stats.articles, label: "Articles" },
    { value: stats.courses, label: "Video courses" },
    { value: stats.topics, label: "Topics" },
    { value: stats.hours, label: "Hours of material" },
  ];

  return (
    <section className="shell grid gap-12 py-12 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-16">
      <div className={`reveal ${featured ? "lg:col-span-7 lg:pr-6" : "lg:col-span-10"}`}>
        <Kicker>
          ISSUE NO. {site.edition} · {site.hero.kicker.toUpperCase()}
        </Kicker>
        <h1 className="headline mt-6 text-[2.6rem] sm:text-6xl xl:text-[4.25rem]">
          {site.hero.headline.map((line) => (
            <span key={line} className="sm:block">
              {line}{" "}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-[54ch] text-xl leading-[1.55] text-ink-2">{site.hero.lead}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          {latest ? (
            <>
              <ButtonLink href={itemHref(latest)} variant="solid">
                Read latest
                <ArrowRight aria-hidden size={16} strokeWidth={1.5} />
              </ButtonLink>
              <ButtonLink href="#index">Browse index</ButtonLink>
            </>
          ) : (
            <ButtonLink href="#about" variant="solid">Meet the author</ButtonLink>
          )}
        </div>
        {latest && (
          <dl className="mt-12 grid grid-cols-2 gap-y-6 border-t border-rule pt-6 sm:grid-cols-4">
            {figures.map((figure) => (
              <div key={figure.label} className="flex flex-col-reverse justify-end">
                <dt className="meta mt-1.5 text-meta">{figure.label}</dt>
                <dd className="headline text-3xl tabular-nums">{figure.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {featured && <FeatureFrame item={featured} />}
    </section>
  );
}

function FeatureFrame({ item }: { item: ContentItem }) {
  return (
    <div className="reveal lg:col-span-5" style={{ animationDelay: "90ms" }}>
      <Link
        href={itemHref(item)}
        className="group relative mx-auto block aspect-4/5 w-full max-w-[500px] overflow-hidden rounded-lg border border-rule-strong transition-colors duration-200 hover:border-gold lg:mr-0"
      >
        <ThemedImage
          src={item.posterImage ?? item.coverImage}
          alt={(item.posterImage && item.posterAlt) || item.coverAlt}
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 480px, (min-width: 560px) 500px, 100vw"
          className="object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg-cover),transparent_42%)]" />
        <p className="meta absolute top-0 right-6 bg-brass px-4 pt-4 pb-2.5 text-center leading-tight font-medium text-on-brass">
          NO. {item.issueNumber}
          <br />
          {formatMonth(item.publishedAt).toUpperCase()}
        </p>
        <div className="absolute inset-x-4 bottom-4 rounded-md border border-rule-strong bg-surface p-5 sm:right-16">
          <p className="meta flex justify-between gap-3">
            <span className="text-gold">{item.category}</span>
            <span className="text-meta">{itemLength(item)}</span>
          </p>
          <h2 className="headline mt-2.5 text-2xl">{item.title}</h2>
          <p className="mt-2 text-base leading-snug text-ink-2">{item.subtitle}</p>
          <p className="label mt-4 inline-flex items-center gap-1.5 text-gold group-hover:text-gold-bright">
            {item.type === "article" ? "Read the article" : "Open the course"}
            <ArrowUpRight
              aria-hidden
              size={15}
              strokeWidth={1.5}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </p>
        </div>
      </Link>
    </div>
  );
}
