import { CopyButton } from "@/components/article/copy-button";
import { Inline } from "@/components/article/inline";
import { ThemedImage } from "@/components/themed-image";
import type { RenderBlock } from "@/lib/content";
import { highlight } from "@/lib/highlight";

export function ArticleBody({ blocks }: { blocks: RenderBlock[] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: RenderBlock }) {
  switch (block.type) {
    case "heading": {
      const H = block.level === 2 ? "h2" : "h3";
      return <H id={block.id}><Inline text={block.text} /></H>;
    }
    case "paragraph":
      return <p><Inline text={block.text} /></p>;
    case "quote":
      return <blockquote><Inline text={block.text} /></blockquote>;
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List>
          {block.items.map((item) => (
            <li key={item}><Inline text={item} /></li>
          ))}
        </List>
      );
    }
    case "callout":
      return (
        <aside className="border-y border-rule-gold bg-surface px-6 py-5">
          <p className="meta text-gold">{block.tone === "warning" ? "Warning" : "Note"}</p>
          {block.title && (
            <p className="mt-1.5 font-display text-lg font-semibold tracking-tight text-ink">
              <Inline text={block.title} />
            </p>
          )}
          <p className="mt-1.5 text-[1.0625rem] leading-relaxed"><Inline text={block.text} /></p>
        </aside>
      );
    case "image": {
      // Drawings shrink to fit. Diagrams keep a readable width on phones and scroll instead.
      const isArt = block.src.startsWith("/assets/art/");
      return (
        <figure className="wide !my-10">
          <div
            className="no-scrollbar overflow-x-auto rounded-md border border-rule"
            {...(!isArt && { tabIndex: 0, role: "group", "aria-label": "Diagram" })}
          >
            <ThemedImage
              src={block.src}
              alt={block.alt}
              width={1600}
              height={760}
              sizes="(min-width: 1024px) 860px, 640px"
              className={`h-auto w-full ${isArt ? "" : "min-w-[600px]"}`}
            />
          </div>
          {block.caption && (
            <figcaption className="mt-3 max-w-[68ch] text-base leading-snug text-meta italic">
              <Inline text={block.caption} />
            </figcaption>
          )}
        </figure>
      );
    }
    case "table":
      return (
        <div className="wide overflow-x-auto" tabIndex={0} role="group" aria-label="Table">
          <table className="w-full min-w-[540px] border-t border-rule-strong text-left text-[1.0625rem] leading-snug">
            <thead>
              <tr className="border-b border-rule-strong">
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className="meta py-3 pr-6 font-normal text-gold"><Inline text={cell} /></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join()} className="border-b border-rule align-top">
                  {row.map((cell, i) => (
                    <td key={i} className={`py-3 pr-6 ${i === 0 ? "text-ink" : ""}`}><Inline text={cell} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "code":
      return <CodeBlock {...block} />;
  }
}

async function CodeBlock({ code, language, filename }: { code: string; language: string; filename?: string }) {
  const html = await highlight(code, language);
  return (
    <figure className="wide !my-9 overflow-hidden rounded-md border border-rule-strong bg-surface">
      <figcaption className="flex items-center justify-between gap-4 border-b border-rule pl-5">
        <span className="meta min-w-0 truncate text-ink-2">{filename ?? language}</span>
        <CopyButton code={code} />
      </figcaption>
      <div
        className="overflow-x-auto px-5 py-5 font-mono text-[0.8125rem] leading-[1.7] sm:text-sm sm:leading-[1.7] [&_pre]:font-mono"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </figure>
  );
}
