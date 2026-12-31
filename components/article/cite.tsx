import Image from "next/image";
import Link from "next/link";
import { formatDate, itemHref } from "@/lib/format";
import type { Article } from "@/lib/schema";
import { absoluteUrl, site } from "@/lib/site";

/** Who wrote the article, and a reference readers can copy. */
export function AuthorAndCitation({ article }: { article: Article }) {
  const { author } = site;
  const url = absoluteUrl(itemHref(article));

  return (
    <section aria-labelledby="author-title" className="mt-16 rounded-md border border-rule-strong bg-surface p-6 sm:p-8">
      <div className="flex items-start gap-5">
        <Image
          src={author.portrait}
          alt=""
          width={64}
          height={64}
          className="size-16 shrink-0 rounded-sm border border-rule-strong object-cover"
        />
        <div>
          <h2 id="author-title" className="headline text-xl">Written by {author.name}</h2>
          <p className="mt-2 text-lg leading-normal text-ink-2">{author.bio[0]}</p>
          <Link href="/about" className="label mt-2 inline-flex min-h-11 items-center text-gold transition-colors hover:text-gold-bright">
            About the author
          </Link>
        </div>
      </div>
      <div className="mt-5 border-t border-rule pt-5">
        <h3 className="meta text-gold">Cite this article</h3>
        <p className="mt-3 text-base leading-normal wrap-anywhere text-ink-2">
          {author.name}. “{article.title}.” <cite>{site.name}</cite>, {formatDate(article.updatedAt ?? article.publishedAt)}. {url}
        </p>
      </div>
    </section>
  );
}
