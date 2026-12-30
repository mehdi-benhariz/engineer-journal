import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  const icon = await readFile(join(process.cwd(), "app/icon.svg"));
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0B0B0D" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img width={180} height={180} src={`data:image/svg+xml;base64,${icon.toString("base64")}`} />
      </div>
    ),
    size,
  );
}
