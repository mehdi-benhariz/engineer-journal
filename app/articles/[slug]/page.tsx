import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/article-body";
import { Toc } from "@/components/article/toc";
import { CollectionQueue } from "@/components/collections";
import { EntryList } from "@/components/entries";
import { Breadcrumbs, JsonLd } from "@/components/ui";
import { getArticle, getArticleBody, getArticles, getCollectionsOf, getNeighbours, getRelated, toIndexEntry } from "@/lib/content";
import { formatDate, itemHref, slugify } from "@/lib/format";
import type { Article } from "@/lib/schema";
import { articleLd, breadcrumbLd, itemMetadata, personLd } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  return article ? itemMetadata(article) : {};
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  const { blocks, headings } = getArticleBody(article);
  const { previous, next } = getNeighbours(article.slug);
  const related = getRelated(article);
  const trail = [
    { name: "Home", path: "/" },
    { name: "Journal", path: "/articles" },
    { name: article.title, path: itemHref(article) },
  ];

  return (
    <article>
      <JsonLd graph={[articleLd(article), personLd(), breadcrumbLd(trail)]} />

      <header className="shell grid gap-10 pt-8 pb-12 lg:grid-cols-12 lg:items-end lg:gap-12 lg:pt-12 lg:pb-16">
        <div className="lg:col-span-7">
          <Breadcrumbs
            trail={[trail[1], { name: article.category, path: `/topics#${slugify(article.category)}` }]}
          />
          <h1 className="headline mt-6 text-[2.75rem] sm:text-6xl xl:text-[4.25rem]">{article.title}</h1>
          <p className="mt-5 max-w-[46ch] text-xl leading-normal text-ink-2 sm:text-[1.4rem]">{article.subtitle}</p>
          <div className="mt-8 flex items-center gap-4">
            <Image
              src={site.author.portrait}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-sm border border-rule-strong object-cover"
            />
            <div>
              <a href={site.author.website} rel="author" className="font-display text-base font-semibold tracking-tight transition-colors hover:text-gold-bright">
                {site.author.name}
              </a>
              <p className="meta mt-0.5 flex flex-wrap gap-x-4 text-meta">
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
                {article.updatedAt && (
                  <span>
                    Updated <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </span>
                )}
                <span>{article.readTimeMinutes} min read</span>
                <span>{article.level}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="relative aspect-16/10 overflow-hidden rounded-md border border-rule-strong lg:col-span-5">
          <Image
            src={article.coverImage}
            alt={article.coverAlt}
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1024px) 500px, 100vw"
            className="object-cover"
          />
          <p className="meta absolute top-0 right-5 bg-gold px-3 pt-3 pb-2 font-medium text-void">
            NO. {article.issueNumber}
          </p>
        </div>
      </header>

      <CollectionQueue collections={getCollectionsOf(article)} currentId={article.id} />

      <div className="shell">
        <div className="grid gap-10 border-t border-rule-strong pt-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-20 lg:pt-14">
          <div className="hidden lg:block">
            <Toc headings={headings} />
          </div>
          <div id="article-body" className="min-w-0 max-w-[860px]">
            <details className="group mb-10 border-b border-rule pb-3 lg:hidden">
              <summary className="meta flex min-h-11 list-none items-center justify-between text-gold">
                On this page
                <span aria-hidden className="text-lg leading-none group-open:rotate-45">+</span>
              </summary>
              <ol className="pb-3">
                {headings.filter((h) => h.level === 2).map((heading) => (
                  <li key={heading.id}>
                    <a href={`#${heading.id}`} className="flex min-h-11 items-center text-lg text-ink-2">{heading.text}</a>
                  </li>
                ))}
              </ol>
            </details>
            <Takeaways items={article.keyTakeaways} />
            <ArticleBody blocks={blocks} />
          </div>
        </div>
      </div>

      <footer className="shell mt-20 lg:mt-28">
        <nav aria-label="More articles" className="grid border-y border-rule-strong sm:grid-cols-2 sm:divide-x sm:divide-rule max-sm:divide-y max-sm:divide-rule">
          <Neighbour label="Previous" article={previous} />
          <Neighbour label="Next" article={next} align="right" />
        </nav>
        {related.length > 0 && (
          <section aria-labelledby="related-title" className="pt-16 pb-24">
            <h2 id="related-title" className="headline border-b border-rule-strong pb-4 text-3xl">Related reading</h2>
            <EntryList entries={related.map(toIndexEntry)} />
          </section>
        )}
      </footer>
    </article>
  );
}

function Takeaways({ items }: { items: string[] }) {
  return (
    <aside aria-labelledby="takeaways" className="mb-12 rounded-md border border-rule-gold bg-surface p-6 sm:p-8">
      <h2 id="takeaways" className="headline text-xl">Key takeaways</h2>
      <ol className="mt-4">
        {items.map((item, index) => (
          <li key={item} className="flex gap-4 border-t border-rule py-3 text-lg leading-snug text-ink-2 last:pb-0">
            <span aria-hidden className="meta pt-1 text-gold">{index + 1}</span>
            {item}
          </li>
        ))}
      </ol>
    </aside>
  );
}

function Neighbour({ label, article, align }: { label: string; article?: Article; align?: "right" }) {
  if (!article) return <div className="max-sm:hidden" />;
  return (
    <Link
      href={itemHref(article)}
      className={`group block py-7 sm:px-6 ${align === "right" ? "sm:pr-0 sm:text-right" : "sm:pl-0"}`}
    >
      <span className="meta text-gold">{label} · No. {article.issueNumber}</span>
      <span className="headline mt-2 block text-2xl transition-colors group-hover:text-gold-bright">{article.title}</span>
    </Link>
  );
}
