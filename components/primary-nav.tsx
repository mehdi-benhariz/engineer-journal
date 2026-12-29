"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PrimaryNav({ links }: { links: { label: string; href: string }[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="no-scrollbar -mx-3 flex min-w-0 overflow-x-auto sm:-mx-4">
      {links.map(({ label, href }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`label relative flex min-h-11 shrink-0 items-center px-3 transition-colors sm:px-4 ${
              active ? "text-gold" : "text-ink hover:text-gold-bright"
            }`}
          >
            {label}
            {active && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 bg-gold sm:inset-x-4" />}
          </Link>
        );
      })}
    </nav>
  );
}
