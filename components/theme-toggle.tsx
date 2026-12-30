"use client";

import { Moon, Sun } from "lucide-react";
import { useServerInsertedHTML } from "next/navigation";
import { useEffect, useRef } from "react";

const KEY = "theme";
const DARK_SYSTEM = "(prefers-color-scheme: dark)";

/** Applies a saved choice before the first paint, so the page never flashes the other theme. */
const script = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function ThemeScript() {
  const inserted = useRef(false);
  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: script }} />;
  });
  return null;
}

function apply(theme: string | null) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  else delete root.dataset.theme;
}

function toggle() {
  const system = matchMedia(DARK_SYSTEM).matches ? "dark" : "light";
  const next = (document.documentElement.dataset.theme ?? system) === "dark" ? "light" : "dark";
  // Picking the system's own theme goes back to following the system.
  const saved = next === system ? null : next;
  apply(saved);
  try {
    if (saved) localStorage.setItem(KEY, saved);
    else localStorage.removeItem(KEY);
  } catch {}
}

export function ThemeToggle() {
  // Keeps other open tabs in step.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) apply(event.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const icon = { "aria-hidden": true, size: 17, strokeWidth: 1.5 } as const;
  return (
    <button
      type="button"
      onClick={toggle}
      title="Switch between light and dark"
      aria-label="Switch between light and dark"
      className="grid size-11 shrink-0 place-items-center rounded-md border border-rule-strong bg-surface text-gold transition-colors hover:border-gold"
    >
      {/* CSS picks the icon, because the server does not know the theme. */}
      <Moon {...icon} className="dark:hidden" />
      <Sun {...icon} className="hidden dark:block" />
    </button>
  );
}
