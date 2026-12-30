import { BookOpen, Code2, Download, FileText, ListVideo } from "lucide-react";
import type { CourseResource } from "@/lib/schema";

const RESOURCE = {
  docs: { Icon: BookOpen, label: "Docs" },
  code: { Icon: Code2, label: "Code" },
  paper: { Icon: FileText, label: "Paper" },
  download: { Icon: Download, label: "Download" },
  playlist: { Icon: ListVideo, label: "Playlist" },
};

/** Links under a video. One that is coming soon keeps its row, without a link. */
export function ResourceList({ items }: { items: CourseResource[] }) {
  if (items.length === 0) return null;
  return (
    <ul aria-label="Resources" className="mt-6 border-t border-rule">
      {items.map((resource) => {
        const { Icon, label } = RESOURCE[resource.kind];
        const row = "flex min-h-12 items-center gap-3.5 py-2 text-lg leading-snug";
        const url = resource.comingSoon ? undefined : resource.url;
        const content = (
          <>
            <Icon aria-hidden size={17} strokeWidth={1.5} className="shrink-0 text-gold" />
            <span className="flex-1">{resource.label}</span>
            <span className="meta shrink-0 text-meta">{url ? label : "Coming soon"}</span>
          </>
        );
        return (
          <li key={resource.label} className="border-b border-rule">
            {url ? (
              <a
                href={url}
                download={resource.kind === "download" || undefined}
                {...(url.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className={`${row} transition-colors hover:text-gold-bright`}
              >
                {content}
              </a>
            ) : (
              <p className={`${row} text-ink-2`}>{content}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
