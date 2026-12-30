/**
 * Makes light-theme versions of the flat covers, and lists every image that has one
 * in data/light-images.json. The site reads that list.
 *
 *   npm run assets:light -- public/assets/articles/my-cover.webp   convert these files
 *   npm run assets:light                                           refresh the list only
 *
 * Only for flat artwork on near-black: light lines turn to ink and the gold stays.
 * Not for photos, and not for the engravings in assets/art. Recolouring makes those look
 * like negatives, so each one is drawn twice.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const LIST = path.join(ROOT, "data/light-images.json");

const PAPER = [247, 246, 244]; // --bg-cover in the light theme
const INK = [22, 21, 26];
const GOLD = [201, 168, 92];
const BLACK = 19; // The brightest channel of the dark background.

const clamp = (n) => Math.min(1, Math.max(0, n));
const lightName = (file) => file.replace(/\.\w+$/, "-light.webp");

/** Recolours a flat cover: light lines to ink, black to paper, gold unchanged. */
async function recolour(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let p = 0; p < data.length; p += 3) {
    const [r, g, b] = [data[p], data[p + 1], data[p + 2]];
    const gold = clamp((r - b) / (GOLD[0] - GOLD[2]));
    const ink = clamp((Math.max(r, g, b) - BLACK) / (255 - BLACK)) * (1 - gold);
    for (let k = 0; k < 3; k++) {
      data[p + k] = PAPER[k] + (GOLD[k] - PAPER[k]) * gold + (INK[k] - PAPER[k]) * ink;
    }
  }
  return sharp(data, { raw: info });
}

async function convert(file) {
  if (file.includes(`${path.sep}art${path.sep}`)) {
    return console.warn(`skipped ${path.basename(file)}: engravings need their own light drawing`);
  }
  await (await recolour(file)).webp({ quality: 84 }).toFile(lightName(file));
  console.log(`wrote  ${path.basename(lightName(file))}`);
}

for (const file of process.argv.slice(2)) await convert(path.resolve(file));

const files = fs
  .readdirSync(path.join(PUBLIC, "assets"), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));
const known = new Set(files);
const list = files
  .filter((file) => /\.(webp|png|jpe?g)$/.test(file) && !file.endsWith("-light.webp") && known.has(lightName(file)))
  .map((file) => `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`)
  .sort();
fs.writeFileSync(LIST, `${JSON.stringify(list, null, 2)}\n`);
console.log(`listed ${list.length} images in data/light-images.json`);
