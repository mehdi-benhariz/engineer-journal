/**
 * Draws every placeholder cover, diagram and the author monogram as SVG and
 * writes WebP files to public/assets. Run with: npm run assets
 *
 * Existing files are kept, so your own images are never overwritten.
 * Pass --force to redraw everything.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/assets");
const FORCE = process.argv.includes("--force");

// Point fontconfig at the vendored fonts before sharp loads, so labels look the
// same on every machine.
const fontConfig = path.join(os.tmpdir(), "hariz-journal-fonts.conf");
fs.writeFileSync(
  fontConfig,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${path.join(ROOT, "lib/fonts")}</dir><cachedir>${os.tmpdir()}/hariz-fc-cache</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = fontConfig;
process.env.PANGOCAIRO_BACKEND = "fontconfig";
const { default: sharp } = await import("sharp");

const C = {
  void: "#0B0B0D",
  surface: "#121216",
  elevated: "#18181D",
  rule: "#2C2A31",
  ink: "#F4F1EA",
  secondary: "#B5B0A6",
  meta: "#948E83",
  gold: "#C9A85C",
  bright: "#E2C98A",
  deep: "#9B7B38",
};

/* ---------------------------------------------------------------- */
/* Isometric engraving kit                                           */
/* ---------------------------------------------------------------- */

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const iso = (x, y, z) => [(x - y) * COS, (x + y) * SIN - z];
const pt = (p) => p.map((n) => n.toFixed(2)).join(",");
const poly = (points, attrs) => `<polygon points="${points.map(pt).join(" ")}" ${attrs}/>`;
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const STROKE = "#B2955A";

/** Parallel engraving lines across a face, given its four 3D corners. */
function hatch([a, b, c, d], gap, opacity, color = C.gold) {
  const length = Math.hypot(...a.map((v, i) => v - d[i]));
  const count = Math.floor(length / gap);
  let out = "";
  for (let i = 1; i < count; i++) {
    const p = iso(...lerp(a, d, i / count));
    const q = iso(...lerp(b, c, i / count));
    out += `M${pt(p)}L${pt(q)}`;
  }
  return `<path d="${out}" stroke="${color}" stroke-opacity="${opacity}" stroke-width=".7" fill="none"/>`;
}

/** A solid block. Lit from the left; the right face carries the dense hatching. */
function box(x, y, z, w, d, h, { gold = false, open = false } = {}) {
  const X = x + w, Y = y + d, Z = z + h;
  const top = [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]];
  const left = [[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]];
  const right = [[X, y, Z], [X, Y, Z], [X, Y, z], [X, y, z]];
  const p = (face) => face.map((v) => iso(...v));
  const line = `stroke="${gold ? C.bright : STROKE}" stroke-width="${gold ? 1.6 : 1.15}" stroke-linejoin="round"`;
  if (open) {
    return poly(p(top), `fill="none" ${line}`) + poly(p(left), `fill="none" ${line}`) + poly(p(right), `fill="none" ${line}`);
  }
  const fill = gold ? ["#D8BC78", "#A98842", "#7C612B"] : ["#28262C", "#1A191E", "#101013"];
  return [
    poly(p(top), `fill="${fill[0]}" ${line}`),
    poly(p(left), `fill="${fill[1]}" ${line}`),
    hatch(left, 9, gold ? 0.35 : 0.24, gold ? "#3a2c10" : C.gold),
    poly(p(right), `fill="${fill[2]}" ${line}`),
    hatch(right, 4.5, gold ? 0.45 : 0.46, gold ? "#241a08" : C.gold),
  ].join("");
}

/** Four posts and a slab: one open storey. */
function frame(x, y, z, w, d, h, t = 10) {
  return [
    box(x, y, z, t, t, h),
    box(x + w - t, y, z, t, t, h),
    box(x, y + d - t, z, t, t, h),
    { over: box(x + w - t, y + d - t, z, t, t, h) + box(x, y, z + h, w, d, t) },
  ];
}

/** The gold ribbon that runs through every cover. */
function ribbon(points, width = 9) {
  const d = points.map((p, i) => `${i ? "L" : "M"}${pt(iso(...p))}`).join("");
  return (
    `<path d="${d}" fill="none" stroke="#5d4a20" stroke-width="${width + 3}" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${C.gold}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${C.bright}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`
  );
}

/** Contour lines on the ground plane, like a survey drawing. */
function ground(size, step, cx = 0, cy = 0) {
  let d = "";
  for (let i = -size; i <= size; i += step) {
    d += `M${pt(iso(cx + i, cy - size, 0))}L${pt(iso(cx + i, cy + size, 0))}`;
    d += `M${pt(iso(cx - size, cy + i, 0))}L${pt(iso(cx + size, cy + i, 0))}`;
  }
  return `<path d="${d}" stroke="${C.gold}" stroke-opacity=".1" stroke-width="1" fill="none"/>`;
}

/** Fits a drawing into a canvas by measuring its rendered bounds. */
async function plate(drawing, back, width, height, { fill = 0.8, dy = 0 } = {}) {
  const R = 1600;
  const probe = await sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${R}" height="${R}" viewBox="${-R / 2} ${-R / 2} ${R} ${R}">${drawing}</svg>`),
  ).trim().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, trimOffsetLeft, trimOffsetTop } = probe.info;
  const cx = -R / 2 - trimOffsetLeft + w / 2;
  const cy = -R / 2 - trimOffsetTop + h / 2;
  const s = Math.min((width * fill) / w, (height * fill) / h);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><radialGradient id="g" cx="50%" cy="46%" r="75%">
      <stop offset="0" stop-color="#211f25"/><stop offset=".6" stop-color="#141317"/><stop offset="1" stop-color="${C.void}"/>
    </radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <g transform="translate(${width / 2} ${height * (0.5 + dy)}) scale(${s}) translate(${-cx} ${-cy})">${back}${drawing}</g>
  </svg>`;
}

/* ---------------------------------------------------------------- */
/* Cover subjects                                                    */
/* ---------------------------------------------------------------- */

/** Blocks are painted back to front by the caller's order. */
const scenes = {
  // A hub with servers around it.
  mcp(lift = 1) {
    const s = [];
    const satellites = [
      [-230, -230, 70], [0, -270, 110], [230, -230, 50],
      [-270, 0, 95], [270, 0, 80],
      [-230, 230, 60], [0, 270, 40], [230, 230, 90],
    ];
    const block = ([x, y, h]) =>
      box(x - 48, y - 48, 0, 96, 96, 14) + box(x - 34, y - 34, 14, 68, 68, h * lift) + box(x - 20, y - 20, 14 + h * lift, 40, 40, 8, { gold: true });
    s.push(box(-330, -330, -22, 660, 660, 22));
    const back = satellites.filter(([x, y]) => x + y <= 0);
    const front = satellites.filter(([x, y]) => x + y > 0);
    s.push(...satellites.map(([x, y]) => ribbon([[0, 0, 0], [x, y, 0]], 6)));
    s.push(...back.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(block));
    const [low, mid] = [90 * lift, 60 * lift * lift];
    s.push(
      box(-105, -105, 0, 210, 210, 26),
      box(-80, -80, 26, 160, 160, low),
      box(-56, -56, 26 + low, 112, 112, mid),
      box(-34, -34, 26 + low + mid, 68, 68, 46, { gold: true }),
    );
    s.push(...front.sort((a, b) => a[0] + a[1] - b[0] - b[1]).map(block));
    return s.join("");
  },

  // Containers stacked in stepped rows, with the path along the top.
  docker() {
    const s = [box(-330, -200, -20, 660, 400, 20)];
    const heights = [4, 3, 2, 1];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const levels = heights[col] + (row === 0 ? 1 : 0);
        for (let level = 0; level < levels; level++) {
          s.push(box(-300 + col * 152, -165 + row * 172, level * 66, 140, 156, 62, {
            gold: row === 1 && level === levels - 1 && col === 3,
          }));
        }
      }
    }
    const lane = -165 + 78;
    const line = [];
    for (let col = 0; col < 4; col++) {
      const z = (heights[col] + 1) * 66 - 4;
      line.push([-300 + col * 152, lane, z], [-300 + col * 152 + 140, lane, z]);
      if (col < 3) line.push([-300 + col * 152 + 140, lane, z - 66]);
    }
    s.push(ribbon(line, 8));
    return s.join("");
  },

  // Identical requests queue at a gate. One result stands on the far side.
  idempotency() {
    const s = [box(-430, -110, -20, 860, 220, 20)];
    s.push(ribbon([[-410, 0, 0], [410, 0, 0]], 5));
    for (let i = 0; i < 4; i++) s.push(box(-400 + i * 122, -42, 0, 84, 84, 84));
    s.push(box(112, -100, 0, 44, 46, 210));
    s.push(box(112, 54, 0, 44, 46, 210));
    s.push(box(104, -108, 210, 60, 216, 34));
    s.push(box(262, -52, 0, 104, 104, 16), box(272, -42, 16, 84, 84, 84, { gold: true }));
    return s.join("");
  },

  // An archive of tablets with the right one drawn out.
  retrieval() {
    const s = [box(-290, -290, -22, 600, 600, 22)];
    const stacks = [[-250, -250, 11], [10, -250, 8], [-250, 10, 9], [10, 10, 6]];
    for (const [x, y, n] of stacks) {
      for (let i = 0; i < n; i++) {
        const target = x === 10 && y === 10 && i === 3;
        s.push(box(x + (target ? 74 : 0), y, i * 30, 230, 230, 21, { gold: target }));
      }
    }
    return s.join("");
  },

  // A stair with an exit at every landing.
  deadline() {
    const s = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const h = (n - i) * 58;
      const x = -330 + i * 110;
      s.push(box(x, -150, 0, 110, 200, h));
      if (i % 2 === 1) s.push(box(x, 50, 0, 110, 150, h));
    }
    const line = [];
    for (let i = 0; i < n; i++) {
      const h = (n - i) * 58;
      const x = -330 + i * 110;
      line.push([x + (i ? 0 : 20), -50, h], [x + 110, -50, h]);
      if (i < n - 1) line.push([x + 110, -50, h - 58]);
    }
    for (const i of [1, 3, 5]) {
      const x = -330 + i * 110 + 55, h = (n - i) * 58;
      s.push(ribbon([[x, -50, h], [x, 185, h]], 5));
    }
    s.push(ribbon(line, 10));
    for (const i of [1, 3, 5]) {
      const x = -330 + i * 110 + 55, h = (n - i) * 58;
      s.push(box(x - 22, 140, h, 44, 44, 36, { gold: true }));
    }
    return s.join("");
  },

  // A ziggurat with an open archive on top.
  ziggurat() {
    const s = [];
    const n = 6, step = 54;
    for (let i = 0; i < n; i++) {
      const r = 340 - i * 50;
      s.push(box(-r, -r, i * step, r * 2, r * 2, step));
      const width = 74;
      for (let k = 0; k < 4; k++) {
        const depth = 50 - k * 12.5;
        s.push(box(-width / 2, r, i * step, width, depth, ((k + 1) * step) / 4));
      }
    }
    const line = [[0, 400, 0]];
    for (let i = 0; i < n; i++) {
      const r = 340 - i * 50;
      line.push([0, r + 50, i * step], [0, r, (i + 1) * step]);
    }
    s.push(ribbon(line, 11));
    const z = n * step;
    for (const part of frame(-62, -62, z, 124, 124, 96, 14)) {
      if (part.over) s.push(box(-24, -24, z, 48, 48, 48, { gold: true }), part.over);
      else s.push(part);
    }
    return s.join("");
  },

  // Open storeys with a path rising through them.
  tower() {
    const s = [box(-200, -200, -22, 400, 400, 22)];
    const floors = 5;
    for (let i = 0; i < floors; i++) {
      const r = 150 - i * 16;
      const z = i * 118;
      const parts = frame(-r, -r, z, r * 2, r * 2, 104, 14);
      s.push(...parts.filter((p) => !p.over));
      s.push(box(-24, -24, z, 48, 48, 104, { gold: true }));
      s.push(parts.find((p) => p.over).over);
    }
    s.push(box(-34, -34, floors * 118, 68, 68, 40, { gold: true }));
    return s.join("");
  },
};

/* ---------------------------------------------------------------- */
/* Labelled diagrams                                                 */
/* ---------------------------------------------------------------- */

const mono = (x, y, text, { size = 22, fill = C.secondary, anchor = "middle" } = {}) =>
  `<text x="${x}" y="${y}" font-family="JetBrains Mono" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;
const title = (x, y, text, { size = 30, fill = C.ink, anchor = "middle" } = {}) =>
  `<text x="${x}" y="${y}" font-family="Archivo" font-weight="700" font-size="${size}" letter-spacing="-.6" fill="${fill}" text-anchor="${anchor}">${text}</text>`;

function node(x, y, w, h, heading, caption, { gold = false, dim = false } = {}) {
  const mid = y + h / 2;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${gold ? "#1f1a10" : C.elevated}" stroke="${gold ? C.gold : "#3a3740"}" stroke-width="2"/>` +
    title(x + w / 2, caption ? mid - 2 : mid + 10, heading, { fill: gold ? C.bright : dim ? C.meta : C.ink }) +
    (caption ? mono(x + w / 2, mid + 32, caption, { size: 20, fill: C.meta }) : "")
  );
}

const arrow = (d, { gold = false, dash = false } = {}) =>
  `<path d="${d}" fill="none" stroke="${gold ? C.gold : "#77716a"}" stroke-width="2.5" ${dash ? 'stroke-dasharray="8 8"' : ""} marker-end="url(#${gold ? "ag" : "a"})"/>`;

const diagram = (height, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${height}">
  <defs>${[["a", "#77716a"], ["ag", C.gold]].map(([id, fill]) => `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${fill}"/></marker>`).join("")}</defs>
  <rect width="100%" height="100%" fill="${C.surface}"/>${body}</svg>`;

const diagrams = {
  "articles/mcp-architecture.webp": diagram(
    640,
    `<rect x="70" y="110" width="500" height="420" rx="6" fill="none" stroke="#3a3740" stroke-width="2"/>` +
      mono(94, 152, "HOST APPLICATION", { anchor: "start", size: 20, fill: C.gold }) +
      node(120, 190, 400, 120, "Model", "reads tool definitions") +
      node(120, 370, 400, 120, "MCP client", "one per server") +
      arrow("M320 310V364") +
      arrow("M520 430H714", { gold: true }) +
      mono(645, 404, "transport", { size: 20 }) +
      node(720, 190, 400, 300, "MCP server", "tools / resources / prompts", { gold: true }) +
      arrow("M1120 250H1254") +
      node(1260, 190, 270, 120, "Backend API", "your rules") +
      node(1260, 370, 270, 120, "Database", "your data") +
      arrow("M1395 310V364"),
  ),
  "articles/build-graph.webp": diagram(
    760,
    [
      [90, "BEFORE", ["Base image", "COPY . .", "Install packages", "Start command"], [0, 1, 1, 1]],
      [850, "AFTER", ["Base image", "COPY lockfile", "Install packages", "COPY . ."], [0, 0, 0, 1]],
    ]
      .map(([x, label, steps, rebuilt]) =>
        mono(x, 84, label, { anchor: "start", fill: C.gold }) +
        steps
          .map((step, i) => {
            const y = 120 + i * 146;
            return (
              node(x, y, 440, 96, step, "", { gold: rebuilt[i], dim: !rebuilt[i] }) +
              mono(x + 464, y + 56, rebuilt[i] ? "rebuilt" : "cached", { anchor: "start", fill: rebuilt[i] ? C.bright : C.meta }) +
              (i < 3 ? arrow(`M${x + 220} ${y + 96}V${y + 140}`, { gold: rebuilt[i + 1] }) : "")
            );
          })
          .join(""),
      )
      .join("") + mono(800, 724, "A one-line source change, with each Dockerfile", { size: 20, fill: C.meta }),
  ),
  "articles/hybrid-retrieval.webp": diagram(
    600,
    node(70, 240, 280, 120, "Question", "") +
      arrow("M350 300H430V160H514") +
      arrow("M350 300H430V440H514") +
      node(520, 100, 380, 120, "Vector index", "finds paraphrases") +
      node(520, 380, 380, 120, "Full-text index", "finds exact tokens") +
      arrow("M900 160H1000V300H1074", { gold: true }) +
      arrow("M900 440H1000V300H1074", { gold: true }) +
      node(1080, 240, 200, 120, "Fuse", "by rank", { gold: true }) +
      arrow("M1280 300H1344", { gold: true }) +
      node(1350, 240, 190, 120, "Top 10", ""),
  ),
  "articles/deadline-flow.webp": diagram(
    620,
    node(60, 110, 250, 120, "Request", "") +
      arrow("M310 170H384") +
      node(390, 110, 340, 120, "Concurrency limit", "is there a slot?") +
      arrow("M730 170H804") +
      node(810, 110, 340, 120, "Deadline", "is there time?", { gold: true }) +
      arrow("M1150 170H1224", { gold: true }) +
      node(1230, 110, 310, 120, "Model", "attempt 1 to 3") +
      arrow("M560 230V394", { dash: true }) +
      mono(580, 318, "full", { anchor: "start" }) +
      arrow("M980 230V394", { dash: true }) +
      mono(1000, 318, "exhausted", { anchor: "start" }) +
      arrow("M1385 230V394", { gold: true }) +
      mono(1405, 318, "answered", { anchor: "start", fill: C.bright }) +
      node(390, 400, 340, 120, "Turn away", "fast, retry later") +
      node(810, 400, 340, 120, "Fallback", "smaller, or no model") +
      node(1230, 400, 310, 120, "Answer", "", { gold: true }),
  ),
  "articles/idempotency-sequence.webp": diagram(
    800,
    [["Request A", 260], ["PostgreSQL", 800], ["Request B", 1340]]
      .map(([label, x]) => node(x - 170, 60, 340, 84, label, "", { gold: x === 800 }) + `<path d="M${x} 144V750" stroke="#3a3740" stroke-width="2" stroke-dasharray="4 8"/>`)
      .join("") +
      `<rect x="790" y="210" width="20" height="330" fill="${C.gold}"/>` +
      `<rect x="1330" y="300" width="20" height="270" fill="#3a3740"/>` +
      arrow("M260 220H784", { gold: true }) + mono(522, 204, "INSERT key 7f3a") +
      arrow("M1340 310H816") + mono(1078, 294, "INSERT key 7f3a") +
      mono(1370, 440, "waits", { anchor: "start", fill: C.meta }) +
      arrow("M260 420H784", { gold: true }) + mono(522, 404, "create order") +
      arrow("M260 530H784", { gold: true }) + mono(522, 514, "COMMIT", { fill: C.bright }) +
      arrow("M800 580H1334") + mono(1070, 564, "0 rows inserted") +
      arrow("M1340 650H806") + mono(1070, 634, "SELECT response") +
      arrow("M800 720H1334", { gold: true }) + mono(1070, 704, "the same order", { fill: C.bright }),
  ),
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

const cover = (scene, options) => () => plate(scenes[scene](), ground(1400, 70), 1600, 1000, options);

await Promise.all([
  write("articles/mcp-tools-cover.webp", cover("mcp")),
  write("articles/mcp-tools-poster.webp", () => plate(scenes.mcp(2.1), ground(1400, 70), 1200, 1500, { fill: 0.92, dy: -0.07 })),
  write("articles/docker-cache-cover.webp", cover("docker")),
  write("articles/idempotency-cover.webp", cover("idempotency")),
  write("articles/retrieval-cover.webp", cover("retrieval")),
  write("articles/model-deadline-cover.webp", cover("deadline")),
  write("courses/rag-production-cover.webp", cover("ziggurat")),
  write("courses/mcp-production-cover.webp", cover("tower", { fill: 0.86 })),
  write("author/portrait.webp", portrait),
  ...Object.entries(diagrams).map(([file, svg]) => write(file, () => svg)),
]);
