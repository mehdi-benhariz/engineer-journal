import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui";
import { site } from "@/lib/site";

/** On the homepage the name is an h2. The about page has nothing above it, so there it is the h1. */
export function AuthorStrip({ headingLevel: H = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const { author, audit } = site;
  const links = [
    { label: new URL(author.website).host, href: author.website },
    { label: "GitHub", href: author.github },
    { label: `X ${author.xHandle}`, href: author.x },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="shell grid gap-10 py-16 lg:grid-cols-12 lg:gap-12 lg:py-24">
      <div className="lg:col-span-3">
        <Image
          src={author.portrait}
          alt={author.portraitAlt}
          width={800}
          height={1000}
          sizes="(min-width: 1024px) 280px, 200px"
          className="w-44 rounded-md border border-rule-strong lg:w-full"
        />
      </div>

      <div className="lg:col-span-5">
        <H id="about-title" className="headline text-4xl">
          {author.name}
        </H>
        <p className="meta mt-3 text-gold">{author.title}</p>
        <div className="mt-5 space-y-4 text-lg leading-[1.6] text-ink-2">
          {author.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-6">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                rel="me noopener noreferrer"
                target="_blank"
                className="meta inline-flex min-h-11 items-center gap-1 text-ink transition-colors hover:text-gold-bright"
              >
                {link.label}
                <ArrowUpRight aria-hidden size={14} strokeWidth={1.5} className="text-gold" />
              </a>
            </li>
          ))}
        </ul>
        <dl className="mt-5 border-t border-rule">
          {author.credentials.map((item) => (
            <div key={item.label} className="grid gap-x-4 border-b border-rule py-3 sm:grid-cols-[7rem_1fr]">
              <dt className="meta pt-0.5 text-meta">{item.label}</dt>
              <dd className="text-base leading-snug text-ink-2">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <aside aria-labelledby="audit-title" className="self-start rounded-md border border-rule-gold bg-surface p-7 lg:col-span-4">
        <h2 id="audit-title" className="headline text-2xl">
          {audit.title}
        </h2>
        <p className="mt-3 text-lg leading-normal text-ink-2">{audit.text}</p>
        <ul className="meta mt-5 border-t border-rule text-ink-2">
          {audit.terms.map((term) => (
            <li key={term} className="border-b border-rule py-2.5">
              {term}
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <ButtonLink href={audit.cta.href}>
            {audit.cta.label}
            <ArrowUpRight aria-hidden size={16} strokeWidth={1.5} />
          </ButtonLink>
        </div>
      </aside>
    </section>
  );
}
