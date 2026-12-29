import Link from "next/link";
import type { ReactNode } from "react";
import { getTopics } from "@/lib/content";
import { site } from "@/lib/site";

const linkClass =
  "inline-flex min-h-10 items-center text-lg text-ink-2 transition-colors hover:text-gold-bright";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="meta text-gold">{title}</h2>
      <ul className="mt-3">{children}</ul>
    </div>
  );
}

export function Footer() {
  const { author } = site;
  const topics = getTopics();
  const reference = [
    { label: "Portfolio", href: author.website },
    { label: "GitHub", href: author.github },
    { label: "X", href: author.x },
    { label: "RSS feed", href: "/feed.xml" },
  ];
  const host = new URL(author.website).host;

  return (
    <footer className="border-t border-rule-strong">
      <div className="shell grid gap-10 pt-12 pb-10 sm:grid-cols-3">
        <Column title="Navigation">
          {site.nav.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={linkClass}>{link.label}</Link>
            </li>
          ))}
        </Column>
        {topics.length > 0 && (
          <Column title="Topics">
            {topics.map((topic) => (
              <li key={topic.id}>
                <Link href={`/topics#${topic.id}`} className={linkClass}>{topic.name}</Link>
              </li>
            ))}
          </Column>
        )}
        <Column title="Reference & author">
          {reference.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={linkClass}>{link.label}</a>
            </li>
          ))}
        </Column>
      </div>
      <div className="shell">
        <p className="meta flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-rule py-6 text-meta">
          <span>
            © {new Date().getFullYear()} {author.name} ·{" "}
            <a href={author.website} className="text-link">{host}</a>
          </span>
          <span>Please credit {author.name} ({host}) when quoting.</span>
        </p>
      </div>
    </footer>
  );
}
