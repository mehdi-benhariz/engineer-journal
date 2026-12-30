import Link from "next/link";
import type { ReactNode } from "react";

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="meta flex items-center gap-3 text-gold">
      {children}
      <span aria-hidden className="h-px w-8 bg-gold" />
    </p>
  );
}

const buttonStyles = {
  solid: "bg-brass text-on-brass hover:bg-brass-bright active:bg-brass-deep",
  outline: "border border-rule-strong text-ink hover:border-gold hover:text-gold-bright",
};

export function ButtonLink({
  href,
  variant = "outline",
  children,
}: {
  href: string;
  variant?: keyof typeof buttonStyles;
  children: ReactNode;
}) {
  const className = `label inline-flex min-h-12 items-center gap-2.5 rounded-sm px-6 transition-colors duration-150 ${buttonStyles[variant]}`;
  return href.startsWith("http") ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so that content can never close the script element.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}

export function PageHeader({
  kicker,
  title,
  lead,
}: {
  kicker?: string;
  title: string;
  lead: string;
}) {
  return (
    <header className="shell">
      <div className="border-b border-rule pt-14 pb-10 lg:pt-20 lg:pb-14">
      {kicker && <Kicker>{kicker}</Kicker>}
      <h1 className="headline mt-5 text-[2.75rem] sm:text-6xl">{title}</h1>
      <p className="mt-5 max-w-[58ch] text-xl leading-[1.55] text-ink-2">{lead}</p>
      </div>
    </header>
  );
}

/** Shown while a page has nothing published on it. */
export function EmptyState({ title, headingLevel: H = "h2" }: { title: string; headingLevel?: "h2" | "h3" }) {
  return (
    <div className="py-14 lg:py-20">
      <H className="headline text-3xl">{title}</H>
      <p className="mt-4 max-w-[54ch] text-lg leading-normal text-ink-2">
        Follow the <a href="/feed.xml" className="text-link">RSS feed</a> to hear when something is published.
      </p>
    </div>
  );
}

export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="meta flex flex-wrap items-center gap-x-2.5 text-meta">
        {trail.map((entry, index) => (
          <li key={entry.path} className="flex items-center gap-2.5">
            {index > 0 && <span aria-hidden className="text-muted">/</span>}
            <Link href={entry.path} className="py-2 transition-colors hover:text-gold-bright">
              {entry.name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
