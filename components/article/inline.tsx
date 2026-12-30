import Link from "next/link";
import { marked, type Token, type Tokens } from "marked";
import type { ReactNode } from "react";

/** Renders inline Markdown as React nodes. Raw HTML is shown as text, never injected. */
export function Inline({ text }: { text: string }) {
  return <>{render(marked.Lexer.lexInline(text))}</>;
}

/** marked escapes entities in text tokens. React escapes too, so undo it once. */
const decode = (value: string) =>
  value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

function render(tokens: Token[]): ReactNode[] {
  return tokens.map((token, i) => {
    switch (token.type) {
      case "strong":
        return <strong key={i}>{render((token as Tokens.Strong).tokens)}</strong>;
      case "em":
        return <em key={i}>{render((token as Tokens.Em).tokens)}</em>;
      case "codespan":
        return <code key={i} className="inline-code">{decode((token as Tokens.Codespan).text)}</code>;
      case "br":
        return <br key={i} />;
      case "link": {
        const { href, tokens: children } = token as Tokens.Link;
        // Files in /assets are downloads, so they skip the client router.
        if (href.startsWith("/assets/")) return <a key={i} href={href}>{render(children)}</a>;
        return /^https?:/.test(href) ? (
          <a key={i} href={href} target="_blank" rel="noopener noreferrer">{render(children)}</a>
        ) : (
          <Link key={i} href={href}>{render(children)}</Link>
        );
      }
      default:
        return "text" in token ? decode(String(token.text)) : token.raw;
    }
  });
}
