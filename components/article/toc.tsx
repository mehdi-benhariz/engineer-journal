"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/content";

export function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const body = document.getElementById("article-body");
    if (!body) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      const passed = headings.filter((h) => {
        const element = document.getElementById(h.id);
        return element && element.getBoundingClientRect().top <= line;
      });
      setActive((passed.at(-1) ?? headings[0])?.id);

      const { top, height } = body.getBoundingClientRect();
      const range = height - window.innerHeight;
      setPercent(Math.round(Math.max(0, Math.min(1, range > 0 ? -top / range : 1)) * 100));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  return (
    <nav aria-label="On this page" className="sticky top-10 max-h-[calc(100dvh-5rem)] overflow-y-auto">
      <p className="meta flex justify-between border-b border-rule-strong pb-3">
        <span className="text-gold">On this page</span>
        <span className="text-meta">{percent}%</span>
      </p>
      <ol className="mt-3">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={heading.id === active ? "location" : undefined}
              className={`block border-l py-1.5 text-base leading-snug transition-colors ${
                heading.level === 3 ? "pl-8" : "pl-4"
              } ${
                heading.id === active
                  ? "border-gold text-ink"
                  : "border-rule text-meta hover:text-ink"
              }`}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
