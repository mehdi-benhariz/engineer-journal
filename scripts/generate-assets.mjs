/**
 * Draws the author monogram as SVG and writes it to public/assets as WebP. Run with: npm run assets
 *
 * An existing file is kept, so your own portrait is never overwritten.
 * Pass --force to redraw it.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/assets");
const FORCE = process.argv.includes("--force");

// Point fontconfig at the vendored fonts before sharp loads, so labels look the
// same on every machine.
const fontConfig = path.join(os.tmpdir(), "engineer-journal-fonts.conf");
fs.writeFileSync(
  fontConfig,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${path.join(ROOT, "lib/fonts")}</dir><cachedir>${os.tmpdir()}/engineer-journal-fc-cache</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = fontConfig;
process.env.PANGOCAIRO_BACKEND = "fontconfig";
const { default: sharp } = await import("sharp");

const C = {
  gold: "#C9A85C",
  deep: "#9B7B38",
};

/* ---------------------------------------------------------------- */
/* Author monogram                                                   */
/* ---------------------------------------------------------------- */

function portrait() {
  let lines = "";
  for (let y = 0; y <= 1000; y += 9) lines += `M0 ${y}H800`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000">
    <defs><clipPath id="c"><text x="400" y="610" font-family="Archivo" font-weight="700" font-size="330" letter-spacing="-22" text-anchor="middle">MBH</text></clipPath></defs>
    <rect width="800" height="1000" fill="#101013"/>
    <path d="${lines}" stroke="${C.gold}" stroke-opacity=".12" stroke-width="1"/>
    <text x="400" y="610" font-family="Archivo" font-weight="700" font-size="330" letter-spacing="-22" text-anchor="middle" fill="#0d0d0f" stroke="${C.deep}" stroke-width="2">MBH</text>
    <path d="${lines}" stroke="${C.gold}" stroke-width="3.4" clip-path="url(#c)"/>
    <rect x="620" y="664" width="44" height="44" fill="${C.gold}"/>
    <rect x="40" y="40" width="720" height="920" fill="none" stroke="${C.gold}" stroke-opacity=".35"/>
  </svg>`;
}

/* ---------------------------------------------------------------- */
/* Output                                                            */
/* ---------------------------------------------------------------- */

async function write(file, makeSvg) {
  const target = path.join(OUT, file);
  if (fs.existsSync(target) && !FORCE) return console.log(`kept   ${file}`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  await sharp(Buffer.from(await makeSvg())).webp({ quality: 88 }).toFile(target);
  console.log(`wrote  ${file}`);
}

await write("author/portrait.webp", portrait);
