"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    goatcounter?: { count?: (vars: { path: string; referrer: string }) => void };
  }
}

/**
 * GoatCounter visitor statistics. The script counts the first page by itself and
 * ignores localhost. Links inside the site do not reload the page, so those views
 * are counted here.
 */
export function Analytics() {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    const from = previous.current;
    previous.current = pathname;
    if (from === null || from === pathname) return;
    window.goatcounter?.count?.({ path: pathname, referrer: window.location.origin + from });
  }, [pathname]);

  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter="https://mehdi-bh-journal.goatcounter.com/count"
    />
  );
}
