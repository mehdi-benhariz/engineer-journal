import Link from "next/link";
import { CommandMenu } from "@/components/command-menu";
import { PrimaryNav } from "@/components/primary-nav";
import { getOutline } from "@/lib/content";
import { site } from "@/lib/site";

export function Masthead() {
  return (
    <header className="shell pt-4">
      <div className="flex items-center justify-between gap-4 border-b border-rule-strong pb-4">
        <div className="flex items-center gap-5">
          <Link href="/" className="headline text-[1.4rem] leading-none sm:text-[1.95rem]">
            {site.name}
            <span aria-hidden className="ml-1 inline-block size-[0.3em] bg-gold" />
          </Link>
          <p className="meta hidden max-w-[29ch] border-l border-rule-strong py-0.5 pl-5 text-meta lg:block">
            {site.tagline}
          </p>
        </div>
        <CommandMenu outline={getOutline()} pages={site.nav} />
      </div>
      <div className="flex items-center justify-between border-b border-rule">
        <PrimaryNav links={site.nav} />
        <p className="meta hidden text-meta md:block">
          Written by{" "}
          <a
            href={site.author.website}
            className="text-ink transition-colors hover:text-gold-bright"
          >
            {site.author.name}
          </a>
        </p>
      </div>
    </header>
  );
}
