/**
 * Makes light-theme versions of the dark artwork, and lists every image that has one
 * in data/light-images.json. The site reads that list.
 *
 *   npm run assets:light -- public/assets/art/new-drawing.webp   convert these files
 *   npm run assets:light                                         refresh the list only
 *
 * Only for artwork on a near-black background. Do not run it on photos.
 * - Engravings in assets/art keep their own shading. Only the background becomes paper.
 * - Flat covers are recoloured: light lines turn to ink and the gold stays.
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

/**
 * See-through gaps that the background cannot reach from the edge, as [x, y] points
 * inside each gap. Without them, the space between a scale's chains stays black.
 */
const GAPS = {
  "forward-deployed-engineer-collection": [
    [663, 442], [703, 446], [641, 454], [628, 450], [730, 453], [720, 453],
  ],
  "forward-deployed-engineer-courses-certifications": [[1045, 249]],
  "forward-deployed-engineer-interview": [
    [947, 196], [665, 259], [951, 331], [877, 368], [460, 586], [356, 591], [1150, 592], [1250, 607], [361, 652], [1250, 659],
  ],
  "forward-deployed-engineer-salary": [[665, 206], [832, 269], [1191, 291], [1152, 302], [432, 387], [331, 384]],
  "forward-deployed-engineer-vs-software-engineer": [
    [427, 358], [412, 386], [280, 353], [355, 373], [494, 421], [625, 473], [565, 448], [494, 459],
  ],
  "how-to-become-a-forward-deployed-engineer": [[986, 328], [1043, 336]],
  "how-to-build-an-mcp-server": [[534, 165], [515, 256], [412, 391], [430, 469]],
  "mcp-gateway": [[613, 201], [633, 188]],
  "mcp-inspector": [[1142, 324], [553, 295], [1272, 346], [1247, 421], [1301, 441]],
};
/** Loose floor shadows to remove, as [x, y, width, height]. */
const ERASE = { "forward-deployed-engineer-interview": [[594, 662, 68, 44]] };
/** Scenes that fade into the dark get a soft edge, in pixels, instead of a cut one. */
const SOFT_EDGE = { "mcp-registry": 16 };

/** True where the square of radius r around a pixel is all set, or has any set. */
function spread(mask, w, h, r, all) {
  const pass = (from, length, count, step, stride) => {
    const to = new Uint8Array(from.length);
    for (let line = 0; line < count; line++) {
      let sum = 0;
      for (let k = -r; k < length; k++) {
        if (k + r < length) sum += from[line * stride + (k + r) * step];
        if (k - r - 1 >= 0) sum -= from[line * stride + (k - r - 1) * step];
        const size = Math.min(length - 1, k + r) - Math.max(0, k - r) + 1;
        if (k >= 0) to[line * stride + k * step] = all ? sum === size : sum > 0;
      }
    }
    return to;
  };
  return pass(pass(mask, w, h, 1, w), h, w, w, 1);
}

/** The pixels of `mask` connected to `start`. Marks them in `seen`. */
function region(mask, w, seen, start) {
  const found = [start];
  seen[start] = 1;
  for (let k = 0; k < found.length; k++) {
    const i = found[k];
    const x = i % w;
    for (const next of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (next < 0 || next >= mask.length || !mask[next] || seen[next]) continue;
      seen[next] = 1;
      found.push(next);
    }
  }
  return found;
}

/** Swaps the black around an engraving for paper, and leaves the drawing as it is. */
async function cutOut(file) {
  const name = path.basename(file).replace(/\.\w+$/, "");
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;
  const blur = (buffer, sigma) =>
    sharp(buffer, { raw: { width: w, height: h, channels: 1 } }).blur(sigma).toColourspace("b-w").raw().toBuffer();
  const light = await sharp(file).removeAlpha().greyscale().blur(1.6).raw().toBuffer();

  // The background is the wide dark area that touches the edge. Shrinking the dark
  // area first stops it from leaking into the drawing through thin shadows.
  const dark = Uint8Array.from(light, (v) => (v < 26 ? 1 : 0));
  const wide = spread(dark, w, h, 5, true);
  const outside = new Uint8Array(n);
  let seen = new Uint8Array(n);
  for (let x = 0; x < w; x++) for (const i of [x, n - w + x]) if (wide[i] && !seen[i]) for (const p of region(wide, w, seen, i)) outside[p] = 1;
  for (let y = 0; y < h; y++) for (const i of [y * w, y * w + w - 1]) if (wide[i] && !seen[i]) for (const p of region(wide, w, seen, i)) outside[p] = 1;
  const background = spread(outside, w, h, 6, false);
  const shape = Buffer.from(dark.map((d, i) => (d && background[i] ? 0 : 255)));

  // Smooth the outline, then drop loose specks.
  const smooth = await blur(shape, 3);
  const drawing = Uint8Array.from(shape, (v, i) => ((v && light[i] > 60) || smooth[i] > 120 ? 1 : 0));
  seen = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!drawing[i] || seen[i]) continue;
    const part = region(drawing, w, seen, i);
    if (part.length < 1500) for (const p of part) drawing[p] = 0;
  }

  const black = Uint8Array.from(light, (v) => (v < 24 ? 1 : 0));
  const gaps = new Uint8Array(n);
  seen = new Uint8Array(n);
  for (const [gx, gy] of GAPS[name] ?? []) {
    const start = gy * w + gx;
    if (!black[start]) console.warn(`  ${name}: no gap at ${gx}, ${gy}`);
    else if (!seen[start]) for (const p of region(black, w, seen, start)) gaps[p] = 1;
  }
  const open = spread(gaps, w, h, 2, false);

  for (const [x, y, width, height] of ERASE[name] ?? []) {
    for (let row = y; row < y + height; row++) drawing.fill(0, row * w + x, row * w + x + width);
  }

  const soft = SOFT_EDGE[name];
  const mask = Buffer.from(drawing.map((d, i) => (d && !(open[i] && light[i] < 45) ? 255 : 0)));
  const alpha = await blur(mask, soft ?? 1);
  for (let i = 0; i < n; i++) {
    // A soft edge starts inside the outline, so the outline itself is gone.
    const a = soft ? clamp((alpha[i] / 255 - 0.5) * 2) : alpha[i] / 255;
    for (let k = 0; k < 3; k++) {
      const lifted = 255 * (data[i * 3 + k] / 255) ** 0.82;
      data[i * 3 + k] = PAPER[k] + (lifted - PAPER[k]) * a;
    }
  }
  return sharp(data, { raw: info });
}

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
  const image = await (file.includes(`${path.sep}art${path.sep}`) ? cutOut(file) : recolour(file));
  await image.webp({ quality: 84 }).toFile(lightName(file));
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
