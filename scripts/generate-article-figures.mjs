/**
 * Draws the charts and diagrams used inside articles as 1600x760 WebP files.
 * Run with: node scripts/generate-article-figures.mjs
 *
 * The numbers are copied from the articles. Change both together.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/assets/articles");

// Point fontconfig at the vendored fonts before sharp loads.
const fontConfig = path.join(os.tmpdir(), "engineer-journal-fonts.conf");
fs.writeFileSync(
  fontConfig,
  `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${path.join(ROOT, "lib/fonts")}</dir><cachedir>${os.tmpdir()}/engineer-journal-fc-cache</cachedir></fontconfig>`,
);
process.env.FONTCONFIG_FILE = fontConfig;
process.env.PANGOCAIRO_BACKEND = "fontconfig";
const { default: sharp } = await import("sharp");

const C = { bg: "#121216", box: "#18181d", rule: "#3a3740", grid: "#242329", ink: "#f4f1ea", ink2: "#b5b0a6", mute: "#7d786f", gold: "#c9a85c", void: "#0b0b0d" };
const LEFT = 64;
const RIGHT = 1536;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, size, { fill = C.ink, mono = false, anchor = "start" } = {}) =>
  `<text x="${x}" y="${y}" font-family="${mono ? "JetBrains Mono" : "Archivo"}" font-weight="${mono ? 500 : 700}" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`;
const lines = (x, y, rows, size, opts) => rows.map((row, i) => text(x, y + i * size * 1.35, row, size, opts)).join("");
const mono = (x, y, s, opts) => text(x, y, s, 26, { mono: true, fill: C.ink2, ...opts });
const box = (x, y, w, h, stroke = C.rule, fill = C.box) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line = (d, stroke = C.rule, width = 2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const arrow = (x, y, dir = "right") =>
  `<path d="M0 0L-16 -9V9Z" transform="translate(${x} ${y}) rotate(${{ right: 0, down: 90 }[dir]})" fill="${C.gold}"/>`;
/** Square at the baseline, rounded at the data end. */
const bar = (x, y, w, h, fill = C.gold) =>
  w <= 0 ? "" : `<path d="M${x} ${y}H${x + w - 6}q6 0 6 6V${y + h - 6}q0 6 -6 6H${x}Z" fill="${fill}"/>`;
const span = (x1, x2, y, h, fill = C.gold) => `<rect x="${x1}" y="${y}" width="${x2 - x1}" height="${h}" rx="6" fill="${fill}"/>`;

const figure = (title, sub, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="760"><rect width="1600" height="760" fill="${C.bg}"/>${text(LEFT, 74, title, 42)}${mono(LEFT, 116, sub)}${body}</svg>`;

const moneyAxis = (scale, ticks, top, bottom) =>
  ticks.map((k) => line(`M${scale(k)} ${top}V${bottom}`, C.grid) + mono(scale(k), bottom + 34, `$${k}K`, { anchor: "middle" })).join("");
const range = (a, b) => `$${a}K to $${b}K`;

const figures = {
  "fde-five-stages"() {
    const stages = [
      [["Find the", "real problem"], ["Watch the", "people who do", "the work"]],
      [["Scope it", ""], ["Agree what to", "build first", "and measure"]],
      [["Build it", ""], ["Write code on", "the customer's", "own data"]],
      [["Get it", "adopted"], ["Fix, train and", "stay until it", "sticks"]],
      [["Bring it", "home"], ["Turn patterns", "into tools"]],
    ];
    const w = 264;
    const step = 302;
    let b = "";
    stages.forEach(([name, note], i) => {
      const x = LEFT + i * step;
      const last = i === 4;
      b += box(x, 170, w, 350, last ? C.gold : C.rule);
      b += text(x + 22, 226, i + 1, 34, { mono: true, fill: C.gold });
      b += lines(x + 22, 288, name, 34);
      b += lines(x + 22, 400, note, 25, { mono: true, fill: C.ink2 });
      if (!last) b += line(`M${x + w} 345H${x + step - 12}`, C.gold, 3) + arrow(x + step - 2, 345);
    });
    b += line(`M${LEFT + 4 * step + w / 2} 520V646H1162`, C.gold, 3);
    b += `<path d="M1150 646l16 -9v18z" fill="${C.gold}"/>`;
    b += box(LEFT, 596, 1082, 100) + text(LEFT + 30, 658, "Product team", 34) + mono(LEFT + 290, 656, "learns what the field needs, and builds it in");
    return figure("What a forward deployed engineer does", "One customer, from a vague problem to software in daily use", b);
  },

  "fde-salary-ranges"() {
    const rows = [
      ["OpenAI, security", 266, 445],
      ["Anthropic, staff life sciences", 320, 405],
      ["OpenAI, physical engineering", 302, 335],
      ["Ramp", 189, 330],
      ["Anthropic", 280, 320],
      ["Databricks, staff", 220, 302],
      ["OpenAI", 185, 300],
      ["Databricks, senior", 182, 250],
      ["Scale AI, frontier agents", 180, 225],
      ["Databricks", 139, 208],
      ["Palantir", 135, 200],
      ["Palantir, new graduate", 135, 145],
    ];
    const x = (k) => 500 + (k - 100) * 2.3;
    let b = moneyAxis(x, [100, 200, 300, 400], 146, 684);
    rows.forEach(([name, lo, hi], i) => {
      const y = 170 + i * 44;
      b += text(LEFT, y + 9, name, 27) + span(x(lo), x(hi), y - 10, 20) + mono(x(hi) + 16, y + 9, range(lo, hi), { fill: C.ink });
    });
    return figure("Forward deployed engineer base pay by role", "Advertised US ranges, sorted by the top figure. Read on December 30, 2026", b);
  },

  "fde-vs-software-engineer-pay"() {
    const groups = [
      ["Palantir", [["FDE", 135, 200], ["Software engineer", 135, 200]]],
      ["OpenAI", [["FDE", 185, 300], ["Software engineer", 266, 445]]],
      ["Anthropic", [["FDE", 280, 320], ["Software engineer", 405, 485]]],
      ["Databricks", [["Senior FDE", 182, 250], ["Senior software eng.", 160, 220]]],
    ];
    const x = (k) => 610 + (k - 100) * 1.8;
    let b = moneyAxis(x, [100, 200, 300, 400, 500], 150, 684);
    groups.forEach(([company, rows], g) => {
      const top = 192 + g * 134;
      if (g) b += line(`M${LEFT} ${top - 43}H${RIGHT}`, C.grid);
      b += text(LEFT, top + 34, company, 32);
      rows.forEach(([name, lo, hi], i) => {
        const y = top + i * 48;
        b += text(290, y + 9, name, 27, { fill: i ? C.ink2 : C.ink }) + span(x(lo), x(hi), y - 11, 22, i ? C.mute : C.gold);
        b += mono(x(hi) + 16, y + 9, range(lo, hi), { fill: i ? C.ink2 : C.ink });
      });
    });
    return figure("FDE and software engineer base pay compared", "Most common advertised US range at each company. Read on December 30, 2026", b);
  },

  "fde-skills-in-job-postings"() {
    const rows = [["Python", 83], ["Communication", 76], ["JavaScript or TypeScript", 71], ["Evaluation or evals", 50], ["Java", 45], ["AWS, Azure, or Google Cloud", 33], ["Security clearance", 33]];
    const x = (v) => 520 + v * 9.4;
    let b = [0, 25, 50, 75, 100].map((v) => line(`M${x(v)} 156V676`, C.grid) + mono(x(v), 712, `${v}%`, { anchor: "middle" })).join("");
    rows.forEach(([name, v], i) => {
      const y = 194 + i * 74;
      b += text(LEFT, y + 10, name, 30) + bar(x(0), y - 15, x(v) - x(0), 30) + text(x(v) + 16, y + 10, `${v}%`, 28, { mono: true });
    });
    return figure("Skills that FDE job postings mention", "Share of 155 engineering postings. Read on December 30, 2026", b);
  },

  "fde-job-postings-by-company"() {
    const rows = [["Palantir", 68, 50], ["Databricks", 57, 41], ["OpenAI", 46, 32], ["Cohere", 12, 11], ["Anthropic", 11, 7], ["Scale AI", 9, 7], ["ElevenLabs", 4, 4], ["Harvey", 3, 0], ["Stripe", 3, 1], ["Ramp", 2, 2]];
    const x = (v) => 280 + v * 15;
    let b = `<rect x="${LEFT}" y="146" width="22" height="22" rx="4" fill="${C.gold}"/>${mono(100, 166, "Engineering roles")}<rect x="420" y="146" width="22" height="22" rx="4" fill="${C.mute}"/>${mono(456, 166, "Other roles")}${mono(RIGHT, 166, "Total, with engineering in brackets", { anchor: "end" })}`;
    b += line("M280 190V730", C.rule);
    rows.forEach(([name, all, eng], i) => {
      const y = 216 + i * 54;
      const rest = all - eng;
      b += text(LEFT, y + 10, name, 29);
      if (eng) b += rest ? `<rect x="${x(0)}" y="${y - 13}" width="${eng * 15}" height="26" fill="${C.gold}"/>` : bar(x(0), y - 13, eng * 15, 26);
      if (rest) b += bar(x(eng) + (eng ? 3 : 0), y - 13, rest * 15 - (eng ? 3 : 0), 26, C.mute);
      b += mono(x(all) + 16, y + 9, `${all} (${eng})`, { fill: C.ink });
    });
    return figure("Who is hiring forward deployed engineers", "215 open postings at ten companies. Read on December 30, 2026", b);
  },

  "fde-12-week-plan"() {
    const parts = [
      ["Weeks 1 to 3", ["Close the", "engineering gap"], ["Deploy a small", "service with login,", "database, logs", "and tests"]],
      ["Weeks 4 to 6", ["Add applied AI", ""], ["Connect a model to", "private documents.", "Write 50 test cases"]],
      ["Weeks 7 to 9", ["Find a real user", ""], ["Watch the task,", "write a one-page", "scope, agree on", "one number"]],
      ["Weeks 10 to 12", ["Ship it and", "write it up"], ["Put it in daily", "use, fix what", "breaks, record", "what changed"]],
    ];
    let b = "";
    parts.forEach(([when, name, note], i) => {
      const x = LEFT + i * 372;
      const last = i === 3;
      for (let k = 0; k < 3; k++) {
        const n = i * 3 + k + 1;
        b += `<rect x="${x + k * 120}" y="176" width="112" height="56" rx="4" fill="${last ? C.gold : C.box}" stroke="${last ? C.gold : C.rule}" stroke-width="2"/>`;
        b += text(x + k * 120 + 56, 214, n, 28, { mono: true, anchor: "middle", fill: last ? C.void : C.ink2 });
      }
      b += box(x, 256, 352, 420, last ? C.gold : C.rule);
      b += mono(x + 26, 310, when, { fill: C.gold }) + lines(x + 26, 372, name, 36) + lines(x + 26, 494, note, 26, { mono: true, fill: C.ink2 });
    });
    return figure("A 12-week plan to become an FDE", "For engineers who already write code at work", b);
  },

  "fde-certification-decision"() {
    const rows = [
      ["Does your employer sell services?", "Look at its partner program"],
      ["Are you targeting one platform?", "Get that platform's certification"],
      ["Do you need deadlines to finish?", "Take a structured course"],
    ];
    let b = "";
    rows.forEach(([q, a], i) => {
      const y = 158 + i * 146;
      b += box(LEFT, y, 660, 92) + text(LEFT + 28, y + 57, q, 32);
      b += line(`M724 ${y + 46}H872`, C.gold, 3) + arrow(884, y + 46) + mono(796, y + 32, "Yes", { anchor: "middle", fill: C.ink });
      b += box(886, y, 650, 92, C.rule, C.bg) + text(914, y + 57, a, 32);
      b += line(`M394 ${y + 92}V${y + 134}`, C.gold, 3) + arrow(394, y + 145, "down") + mono(418, y + 128, "No", { fill: C.ink });
    });
    b += box(LEFT, 604, 1472, 104, C.gold, C.gold) + text(LEFT + 28, 668, "Skip the certificate. Build one project for a real user.", 36, { fill: C.void });
    return figure("Do you need an FDE certification?", "Start at the top and stop at the first yes", b);
  },

  "fde-decomposition-steps"() {
    const rows = [
      ["Clarify the goal", "Call, dispatch or drive? Average or worst case?"],
      ["Find the people", "Who takes calls, sends crews and answers for it?"],
      ["Map the data", "Which timestamps exist? Who controls access?"],
      ["Split the problem", "Which stage has the most avoidable delay?"],
      ["Propose a first version", "One district, tested in weeks, main risk named"],
    ];
    let b = line("M98 200V660", C.gold, 3);
    rows.forEach(([name, note], i) => {
      const y = 196 + i * 116;
      const last = i === 4;
      if (i) b += line(`M176 ${y - 58}H${RIGHT}`, C.grid);
      b += `<rect x="${LEFT}" y="${y - 34}" width="68" height="68" rx="6" fill="${last ? C.gold : C.box}" stroke="${C.gold}" stroke-width="2"/>`;
      b += text(98, y + 12, i + 1, 34, { mono: true, anchor: "middle", fill: last ? C.void : C.ink });
      b += text(176, y + 12, name, 36) + mono(640, y + 10, note);
    });
    return figure("Five steps to answer a decomposition question", "Example: a city wants to reduce 911 emergency response times", b);
  },
};

for (const [name, draw] of Object.entries(figures)) {
  await sharp(Buffer.from(draw())).webp({ quality: 90 }).toFile(path.join(OUT, `${name}.webp`));
  console.log(`wrote  ${name}.webp`);
}
