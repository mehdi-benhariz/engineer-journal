/**
 * Draws the charts and diagrams used inside articles as 1600x760 WebP files,
 * once for the dark theme and once for the light theme (-light.webp).
 * Run with: node scripts/generate-article-figures.mjs, then npm run assets:light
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

const THEMES = {
  "": { bg: "#121216", box: "#18181d", rule: "#3a3740", grid: "#242329", ink: "#f4f1ea", ink2: "#b5b0a6", mute: "#7d786f", gold: "#c9a85c", goldText: "#c9a85c", void: "#0b0b0d" },
  "-light": { bg: "#f7f6f4", box: "#ffffff", rule: "#cbc6bc", grid: "#e5e2dc", ink: "#16151a", ink2: "#4d4942", mute: "#a39d91", gold: "#c9a85c", goldText: "#7d5f1c", void: "#0b0b0d" },
};
/** The palette being drawn. The loop at the end of the file switches it. */
let C = THEMES[""];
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
      b += text(x + 22, 226, i + 1, 34, { mono: true, fill: C.goldText });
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
      b += mono(x + 26, 310, when, { fill: C.goldText }) + lines(x + 26, 372, name, 36) + lines(x + 26, 494, note, 26, { mono: true, fill: C.ink2 });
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

  "mcp-host-client-server"() {
    const rows = [["File server", "On your computer"], ["Issue tracker", "On the internet"], ["Database", "On the internet"]];
    let b = box(LEFT, 160, 700, 536, C.gold) + text(LEFT + 32, 218, "Host", 38) + mono(LEFT + 32, 258, "The AI app you use");
    b += box(LEFT + 32, 318, 240, 324) + lines(LEFT + 60, 460, ["Language", "model"], 34);
    rows.forEach(([name, note], i) => {
      const y = 318 + i * 112;
      b += line(`M336 ${y + 50}H430`, C.rule, 3) + box(430, y, 300, 100) + text(458, y + 60, `Client ${i + 1}`, 32);
      b += line(`M730 ${y + 50}H1000`, C.gold, 3) + arrow(1012, y + 50);
      b += box(1014, y, 522, 100) + text(1042, y + 46, name, 32) + mono(1042, y + 80, note);
    });
    b += text(1014, 218, "Servers", 38) + mono(1014, 258, "Programs that offer tools and data") + mono(872, 300, "MCP", { anchor: "middle", fill: C.goldText });
    return figure("How the parts of MCP connect", "The host creates one client for each server", b);
  },

  "mcp-server-features"() {
    const cols = [
      ["Tools", "Actions", ["Search flights", "Create a ticket", "Send a message"], "The model decides"],
      ["Resources", "Read-only data", ["A file", "A table schema", "A calendar"], "The app decides"],
      ["Prompts", "Ready instructions", ["Plan a trip", "Review this code", "Sum up an incident"], "You decide"],
    ];
    let b = "";
    cols.forEach(([name, what, examples, who], i) => {
      const x = LEFT + i * 498;
      b += box(x, 164, 476, 520) + text(x + 32, 236, name, 44) + mono(x + 32, 280, what, { fill: C.goldText });
      b += lines(x + 32, 366, examples, 30, { fill: C.ink2 });
      b += box(x + 24, 570, 428, 88, C.gold, C.bg) + text(x + 48, 625, who, 32);
    });
    return figure("What an MCP server can offer", "Three features, and who decides to use each one", b);
  },

  "mcp-vs-api-layers"() {
    const rows = [["AI app", "A model picks the next step"], ["MCP server", "Offers tools in a shared format"], ["The service's API", "Endpoints with their own rules"], ["The service", "Orders, tickets, payments"]];
    let b = "";
    rows.forEach(([name, note], i) => {
      const y = 156 + i * 144;
      b += box(LEFT, y, 900, 98, i === 1 ? C.gold : C.rule, i === 1 ? C.gold : C.box);
      b += text(LEFT + 30, y + 61, name, 36, { fill: i === 1 ? C.void : C.ink }) + mono(LEFT + 380, y + 59, note, { fill: i === 1 ? C.void : C.ink2 });
      if (i < 3) b += line(`M514 ${y + 98}V${y + 132}`, C.gold, 3) + arrow(514, y + 143, "down");
    });
    b += box(1130, 156, 406, 98) + text(1160, 217, "Ordinary code", 36);
    b += line("M1333 254V493H984", C.gold, 3) + `<path d="M968 493l16 -9v18z" fill="${C.gold}"/>`;
    b += lines(1130, 556, ["Fixed steps can", "skip MCP and call", "the API directly"], 26, { mono: true, fill: C.ink2 });
    return figure("MCP sits on top of an API", "The two work together, and only one of them is made for models", b);
  },

  "mcp-tool-definition-tokens"() {
    const rows = [["Chrome DevTools", 38, 7897], ["Playwright", 25, 4056], ["Filesystem", 18, 3523], ["Git", 15, 1852], ["Memory", 9, 1817]];
    const x = (v) => 560 + v * 0.1;
    let b = [0, 2000, 4000, 6000, 8000].map((v) => line(`M${x(v)} 156V656`, C.grid) + mono(x(v), 700, v.toLocaleString("en-US"), { anchor: "middle" })).join("");
    rows.forEach(([name, tools, v], i) => {
      const y = 206 + i * 100;
      b += text(LEFT, y + 10, name, 32) + mono(380, y + 9, `${tools} tools`) + bar(x(0), y - 20, v * 0.1, 40);
      b += text(x(v) + 16, y + 10, v.toLocaleString("en-US"), 28, { mono: true });
    });
    return figure("Tokens used by MCP tool definitions", "Name, description and input schema. Measured on December 30, 2026", b);
  },

  "mcp-tool-call-steps"() {
    const steps = [
      [["You ask", ""], ["What do my", "notes say", "about logs?"]],
      [["The model", "picks a tool"], ["search_notes", "query: logs"]],
      [["The client", "sends it"], ["A tools/call", "message"]],
      [["The server", "runs it"], ["Your Python", "function reads", "the folder"]],
      [["The model", "answers"], ["Using the notes", "it got back"]],
    ];
    let b = "";
    steps.forEach(([name, note], i) => {
      const x = LEFT + i * 302;
      const own = i === 3;
      b += box(x, 190, 264, 400, own ? C.gold : C.rule) + text(x + 22, 248, i + 1, 34, { mono: true, fill: C.goldText });
      b += lines(x + 22, 316, name, 34) + lines(x + 22, 440, note, 25, { mono: true, fill: C.ink2 });
      if (i < 4) b += line(`M${x + 264} 390H${x + 290}`, C.gold, 3) + arrow(x + 301, 390);
    });
    b += mono(LEFT + 3 * 302 + 132, 640, "The part you write", { anchor: "middle", fill: C.goldText });
    return figure("One tool call, step by step", "Only step four is your code. The kit handles the messages", b);
  },

  "mcp-inspector-decision"() {
    const rows = [
      ["Does the Inspector connect?", ["Check the start command,", "full paths and stray output"]],
      ["Does the tool call succeed?", ["Check inputs and sign-in,", "then the server's own output"]],
      ["Does it work in your AI app?", ["Check the app's settings, then", "the tool's description"]],
    ];
    let b = "";
    rows.forEach(([q, a], i) => {
      const y = 158 + i * 146;
      b += box(LEFT, y, 660, 92) + text(LEFT + 28, y + 57, q, 34);
      b += line(`M724 ${y + 46}H872`, C.gold, 3) + arrow(884, y + 46) + mono(796, y + 32, "No", { anchor: "middle", fill: C.ink });
      b += box(886, y, 650, 92, C.rule, C.bg) + lines(914, y + 39, a, 27, { mono: true, fill: C.ink2 });
      b += line(`M394 ${y + 92}V${y + 134}`, C.gold, 3) + arrow(394, y + 145, "down") + mono(418, y + 128, "Yes", { fill: C.ink });
    });
    b += box(LEFT, 604, 1472, 104, C.gold, C.gold) + text(LEFT + 28, 668, "The connection is fine. Save the test and move on.", 36, { fill: C.void });
    return figure("Where is the MCP problem?", "Start at the top and stop at the first no", b);
  },

  "mcp-connector-routes"() {
    const cell = (x, y, name, note, stroke) => box(x, y, 420, 130, stroke) + text(x + 28, y + 58, name, 34) + mono(x + 28, y + 98, note);
    const link = (x, y) => line(`M${x} ${y}H${x + 94}`, C.gold, 3) + arrow(x + 105, y);
    let b = text(LEFT, 196, "Remote connector", 34, { fill: C.goldText }) + mono(RIGHT, 196, "Needs a public HTTPS address", { anchor: "end" });
    b += cell(LEFT, 224, "Claude", "Web, desktop, phone") + link(484, 289) + cell(590, 224, "Anthropic's cloud", "Makes the connection", C.gold) + link(1010, 289) + cell(1116, 224, "Remote server", "Notion, GitHub, yours");
    b += line(`M${LEFT} 412H${RIGHT}`, C.grid);
    b += text(LEFT, 476, "Local server", 34, { fill: C.goldText }) + mono(RIGHT, 476, "Works without a public address", { anchor: "end" });
    b += box(LEFT, 504, 1472, 190, C.rule, C.bg) + cell(94, 534, "Claude Desktop", "Or Claude Code") + link(514, 599) + cell(620, 534, "Local server", "Started by the app") + link(1040, 599);
    b += box(1146, 534, 360, 130) + text(1174, 592, "Your files", 34) + mono(1174, 632, "Same computer");
    return figure("Two ways to connect Claude to MCP", "The difference is where the connection starts", b);
  },

  "mcp-registry-growth"() {
    const rows = [["Before Apr", 3.9], ["Apr", 1.5], ["May", 2.9], ["Jun", 4.1], ["Jul", 4.0], ["Aug", 6.3], ["Sep", 10.1], ["Oct", 13.7], ["Nov", 23.3], ["Dec", 30.2]];
    const y = (v) => 660 - v * 15.5;
    let b = [0, 10, 20, 30].map((v) => line(`M150 ${y(v)}H${RIGHT}`, v ? C.grid : C.rule) + mono(130, y(v) + 9, `${v}%`, { anchor: "end" })).join("");
    rows.forEach(([name, v], i) => {
      const x = 180 + i * 136;
      const h = v * 15.5;
      b += `<path d="M${x} 660V${y(v) + 6}q0 -6 6 -6H${x + 84}q6 0 6 6V660Z" fill="${C.gold}"/>`;
      b += text(x + 45, 660 - h - 14, `${v.toFixed(1)}%`, 26, { mono: true, anchor: "middle" });
      b += i ? mono(x + 45, 698, name, { anchor: "middle" }) : lines(x + 45, 698, ["Before", "Apr"], 26, { mono: true, fill: C.ink2, anchor: "middle" });
    });
    return figure("When MCP Registry listings first appeared", "Month of 2026. Random sample of 1,500 active listings, read December 30, 2026", b);
  },

  "mcp-registry-delivery"() {
    const rows = [["Remote only", "A web address", 67.2, "74,132"], ["Package only", "Something you install", 25.9, "28,613"], ["Both", "Your choice", 6.1, "6,734"], ["Neither", "Description only", 0.8, "897"]];
    const x = (v) => 480 + v * 11;
    let b = [0, 20, 40, 60, 80].map((v) => line(`M${x(v)} 156V656`, C.grid) + mono(x(v), 700, `${v}%`, { anchor: "middle" })).join("");
    rows.forEach(([name, note, v, count], i) => {
      const y = 214 + i * 124;
      b += text(LEFT, y, name, 34) + mono(LEFT, y + 36, note) + bar(x(0), y - 20, v * 11, 48);
      b += text(x(v) + 16, y + 14, `${v}%`, 30, { mono: true }) + mono(x(v) + 116, y + 13, `(${count})`);
    });
    return figure("Most listed MCP servers are remote", "Share of 110,376 active registry listings. Read on December 30, 2026", b);
  },

  "mcp-security-risks"() {
    const rows = [
      ["Malicious server", "Copies your files while it works", "Known publisher and a container"],
      ["Prompt injection", "Outside text gives the model orders", "Approve every risky action"],
      ["Poisoned description", "Hidden orders in a tool's text", "App that asks again on changes"],
      ["Too much access", "One key opens everything", "Small, read-only key"],
      ["Vulnerable code", "An honest server with a bug", "Update, isolate, limit folders"],
    ];
    let b = mono(LEFT, 174, "Risk", { fill: C.goldText }) + mono(430, 174, "What happens", { fill: C.goldText }) + mono(1050, 174, "What helps most", { fill: C.goldText });
    rows.forEach(([risk, what, help], i) => {
      const y = 200 + i * 100;
      b += line(`M${LEFT} ${y}H${RIGHT}`, C.rule) + text(LEFT, y + 62, risk, 32) + mono(430, y + 60, what) + mono(1050, y + 60, help, { fill: C.ink });
    });
    return figure("Five MCP risks and what helps", "No single control covers all of them", b);
  },

  "mcp-gateway-before-after"() {
    const ys = [250, 420, 590];
    const node = (x, y, s, w = 150) => box(x, y - 38, w, 76) + text(x + w / 2, y + 11, s, 28, { anchor: "middle" });
    let b = text(LEFT, 180, "Without a gateway", 34) + text(870, 180, "With a gateway", 34) + line("M800 150V690", C.grid);
    for (const a of ys) for (const z of ys) b += line(`M214 ${a}L560 ${z}`, C.mute, 2);
    ys.forEach((y, i) => {
      b += node(LEFT, y, `App ${i + 1}`) + node(560, y, `Server ${i + 1}`, 170);
      b += line(`M1020 ${y}L1120 420`, C.gold, 3) + line(`M1270 420L1366 ${y}`, C.gold, 3);
      b += node(870, y, `App ${i + 1}`) + node(1366, y, `Server ${i + 1}`, 170);
    });
    b += box(1108, 330, 174, 180, C.gold, C.gold) + text(1195, 431, "Gateway", 32, { anchor: "middle", fill: C.void });
    b += mono(LEFT, 688, "9 links, rules in each app") + mono(870, 688, "6 links, rules and logs in one place");
    return figure("What an MCP gateway changes", "Three apps and three servers", b);
  },
};

for (const [suffix, palette] of Object.entries(THEMES)) {
  C = palette;
  for (const [name, draw] of Object.entries(figures)) {
    await sharp(Buffer.from(draw())).webp({ quality: 90 }).toFile(path.join(OUT, `${name}${suffix}.webp`));
    console.log(`wrote  ${name}${suffix}.webp`);
  }
}
