import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

/** Typographic share card, so a new entry gets one without any extra artwork. */
export async function ogImage({
  kicker,
  title,
  footer,
}: {
  kicker: string;
  title: string;
  footer: string;
}) {
  const [archivo, mono] = await Promise.all([
    readFile(join(process.cwd(), "lib/fonts/archivo-700.ttf")),
    readFile(join(process.cwd(), "lib/fonts/jetbrains-mono-500.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B0B0D",
          color: "#F4F1EA",
          padding: "64px 72px",
          fontFamily: "Archivo",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            borderBottom: "1px solid #3A3740",
            paddingBottom: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, letterSpacing: -1.5 }}>
            {site.name}
            <div style={{ width: 12, height: 12, background: "#C9A85C", marginLeft: 6, position: "relative", top: -9 }} />
          </div>
          <div style={{ fontFamily: "JetBrains Mono", fontSize: 24, color: "#C9A85C" }}>{kicker}</div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 38 ? 80 : 98,
            lineHeight: 1.02,
            letterSpacing: -3.6,
            maxWidth: 980,
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "JetBrains Mono",
            fontSize: 24,
            color: "#B5B0A6",
          }}
        >
          <div>{site.author.name}</div>
          <div>{footer}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Archivo", data: archivo, weight: 700 },
        { name: "JetBrains Mono", data: mono, weight: 500 },
      ],
    },
  );
}
