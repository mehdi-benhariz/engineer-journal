import { marked, type Token, type Tokens } from "marked";
import type { Block } from "@/lib/schema";

const CALLOUT = /^\[!(NOTE|WARNING)\][ \t]*(.*)\n?/;

/**
 * Turns a Markdown file into the same blocks that can be written by hand in
 * content.json, so there is exactly one article renderer.
 */
export function markdownToBlocks(source: string, file: string): Block[] {
  return marked.lexer(source).flatMap((token) => toBlock(token, file));
}

function toBlock(token: Token, file: string): Block[] {
  switch (token.type) {
    case "space":
    case "hr":
      return [];
    case "heading": {
      const { depth, text } = token as Tokens.Heading;
      if (depth !== 2 && depth !== 3) {
        throw new Error(
          `${file}: "${text}" is a level ${depth} heading. Use ## or ### (the title comes from content.json).`,
        );
      }
      return [{ type: "heading", level: depth, text }];
    }
    case "paragraph": {
      const { tokens, text } = token as Tokens.Paragraph;
      const only = tokens.length === 1 ? tokens[0] : undefined;
      if (only?.type === "image") {
        const image = only as Tokens.Image;
        return [
          { type: "image", src: image.href, alt: image.text, caption: image.title ?? undefined },
        ];
      }
      return [{ type: "paragraph", text }];
    }
    case "list": {
      const { ordered, items } = token as Tokens.List;
      return [{ type: "list", ordered, items: items.map((item) => item.text) }];
    }
    case "blockquote": {
      const { text } = token as Tokens.Blockquote;
      const match = text.match(CALLOUT);
      if (!match) return [{ type: "quote", text }];
      return [
        {
          type: "callout",
          tone: match[1] === "WARNING" ? "warning" : "note",
          title: match[2] || undefined,
          text: text.slice(match[0].length).trim(),
        },
      ];
    }
    case "code": {
      const { lang = "", text } = token as Tokens.Code;
      const [language = "text"] = lang.split(/\s+/);
      const filename = lang.match(/title="([^"]+)"/)?.[1];
      return [{ type: "code", language: language || "text", filename, code: text }];
    }
    case "table": {
      const { header, rows } = token as Tokens.Table;
      return [
        {
          type: "table",
          head: header.map((cell) => cell.text),
          rows: rows.map((row) => row.map((cell) => cell.text)),
        },
      ];
    }
    default:
      throw new Error(`${file}: Markdown "${token.type}" is not supported here:\n${token.raw}`);
  }
}

/** Inline Markdown to plain text, for headings in the outline and search. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*`]/g, "");
}
