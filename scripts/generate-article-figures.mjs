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

  "ai-engineer-work-loop"() {
    const steps = [
      [["Pick", "a task"], ["Useful, and", "safe to get", "wrong"]],
      [["Give it", "context"], ["Instructions", "and the right", "documents"]],
      [["Connect", "tools"], ["Search, look", "up, update,", "within limits"]],
      [["Measure", "answers"], ["Run test cases", "on every", "change"]],
      [["Ship and", "watch"], ["Track cost,", "speed, and", "failures"]],
    ];
    let b = "";
    steps.forEach(([name, note], i) => {
      const x = LEFT + i * 302;
      b += box(x, 170, 264, 350, i === 3 ? C.gold : C.rule) + text(x + 22, 226, i + 1, 34, { mono: true, fill: C.goldText });
      b += lines(x + 22, 288, name, 34) + lines(x + 22, 400, note, 25, { mono: true, fill: C.ink2 });
      if (i < 4) b += line(`M${x + 264} 345H${x + 290}`, C.gold, 3) + arrow(x + 300, 345);
    });
    b += line(`M${LEFT + 4 * 302 + 132} 520V640H${LEFT + 3 * 302 + 132}V538`, C.gold, 3);
    b += `<path d="M0 0L-9 16H9Z" transform="translate(${LEFT + 3 * 302 + 132} 522)" fill="${C.gold}"/>`;
    b += text(LEFT, 626, "Real failures become new test cases", 32) + mono(LEFT, 668, "Then the loop runs again");
    return figure("What an AI engineer does", "Five steps, repeated for every change", b);
  },

  "ai-engineer-vs-ml-skills"() {
    const rows = [["Agents", 87, 36], ["Evaluation or evals", 70, 49], ["Python", 69, 77], ["TypeScript or JavaScript", 49, 2], ["Retrieval or RAG", 45, 32], ["Fine-tuning", 14, 16], ["PyTorch, TensorFlow, or JAX", 6, 54]];
    const x = (v) => 560 + v * 9.2;
    let b = [0, 25, 50, 75, 100].map((v) => line(`M${x(v)} 190V690`, C.grid) + mono(x(v), 724, `${v}%`, { anchor: "middle" })).join("");
    b += `<rect x="${LEFT}" y="146" width="24" height="24" rx="4" fill="${C.gold}"/>` + mono(LEFT + 36, 167, "AI engineer");
    b += `<rect x="330" y="146" width="24" height="24" rx="4" fill="${C.mute}"/>` + mono(366, 167, "ML engineer");
    rows.forEach(([name, a, m], i) => {
      const y = 206 + i * 70;
      b += text(LEFT, y + 33, name, 29);
      b += bar(x(0), y, x(a) - x(0), 22) + text(x(a) + 14, y + 19, `${a}%`, 23, { mono: true });
      b += bar(x(0), y + 27, x(m) - x(0), 22, C.mute) + text(x(m) + 14, y + 46, `${m}%`, 23, { mono: true, fill: C.ink2 });
    });
    return figure("What AI and ML engineer postings mention", "111 AI engineer and 179 ML engineer postings. Read on December 31, 2026", b);
  },

  "ai-engineer-salary-ranges"() {
    const rows = [
      ["OpenAI, principal", 385, 425],
      ["Perplexity", 220, 405],
      ["OpenAI, Codex core agent", 230, 385],
      ["Suno, senior or staff", 228, 363],
      ["Ramp", 204, 352],
      ["Anthropic, commercial", 280, 320],
      ["Figma", 153, 296],
      ["Glean, data and evals", 200, 280],
      ["OpenAI, startups", 211, 278],
      ["Databricks, forward deployed", 182, 250],
      ["GitLab, senior", 139, 218],
      ["Palantir, forward deployed", 135, 200],
      ["NICE", 90, 145],
    ];
    const x = (k) => 520 + (k - 50) * 2.05;
    let b = moneyAxis(x, [100, 200, 300, 400], 146, 690);
    rows.forEach(([name, lo, hi], i) => {
      const y = 168 + i * 41;
      b += text(LEFT, y + 9, name, 26) + span(x(lo), x(hi), y - 10, 20) + mono(x(hi) + 14, y + 9, range(lo, hi), { fill: C.ink });
    });
    return figure("AI engineer base pay by role", "Advertised US ranges, sorted by the top figure. Read on December 31, 2026", b);
  },

  "ai-engineer-salary-uk"() {
    const rows = [["10th percentile", 55], ["25th percentile", 65], ["Median", 82], ["75th percentile", 100], ["90th percentile", 120]];
    const x = (v) => 520 + v * 7;
    let b = [0, 25, 50, 75, 100, 125].map((v) => line(`M${x(v)} 156V676`, C.grid) + mono(x(v), 712, `£${v}K`, { anchor: "middle" })).join("");
    rows.forEach(([name, v], i) => {
      const y = 208 + i * 98;
      b += text(LEFT, y + 11, name, 32) + bar(x(0), y - 20, x(v) - x(0), 40, i === 2 ? C.gold : C.mute) + text(x(v) + 16, y + 11, `£${v}K`, 30, { mono: true });
    });
    return figure("Advertised AI engineer salaries in the UK", "494 postings with a salary, six months to December 31, 2026. Source: IT Jobs Watch", b);
  },

  "ai-engineer-skills"() {
    const rows = [["Agents", 87], ["Evaluation or evals", 70], ["Python", 69], ["Communication", 61], ["TypeScript or JavaScript", 49], ["Retrieval or RAG", 45], ["Prompts", 32], ["Cloud platforms", 26], ["Model Context Protocol", 20]];
    const x = (v) => 520 + v * 9.4;
    let b = [0, 25, 50, 75, 100].map((v) => line(`M${x(v)} 150V682`, C.grid) + mono(x(v), 716, `${v}%`, { anchor: "middle" })).join("");
    rows.forEach(([name, v], i) => {
      const y = 180 + i * 59;
      b += text(LEFT, y + 10, name, 29) + bar(x(0), y - 14, x(v) - x(0), 28) + text(x(v) + 16, y + 10, `${v}%`, 27, { mono: true });
    });
    return figure("Skills that AI engineer postings mention", "Share of 111 postings. Read on December 31, 2026", b);
  },

  "ai-engineer-roadmap"() {
    const steps = [
      ["Python and Git", "A small web API", "with tests"],
      ["Model calls", "Structured output,", "timeouts, retries"],
      ["Retrieval", "Answers from your", "own documents"],
      ["Tools and agents", "A three-step task,", "with limits"],
      ["Evals", "50 real cases,", "scored every time"],
      ["Shipping", "Real users, logs,", "a cost limit"],
    ];
    let b = "";
    steps.forEach(([name, ...note], i) => {
      const x = LEFT + (i % 3) * 504;
      const y = 164 + Math.floor(i / 3) * 280;
      b += box(x, y, 464, 220, i === 4 ? C.gold : C.rule) + text(x + 26, y + 58, i + 1, 34, { mono: true, fill: C.goldText });
      b += text(x + 26, y + 116, name, 38) + lines(x + 26, y + 160, note, 26, { mono: true, fill: C.ink2 });
      if (i % 3 < 2) b += line(`M${x + 464} ${y + 110}H${x + 492}`, C.gold, 3) + arrow(x + 502, y + 110);
    });
    b += line(`M${LEFT + 1240} 384V414H${LEFT + 232}V430`, C.gold, 3) + arrow(LEFT + 232, 442, "down");
    return figure("AI engineer roadmap", "Six steps. Each one ends with something that runs", b);
  },

  "ai-engineer-degree-by-role"() {
    const rows = [["AI engineer", 27, 8], ["Data engineer", 33, 20], ["Software engineer", 34, 13], ["ML engineer", 51, 35], ["Data scientist", 61, 48]];
    const x = (v) => 470 + v * 13.6;
    let b = [0, 20, 40, 60].map((v) => line(`M${x(v)} 196V676`, C.grid) + mono(x(v), 712, `${v}%`, { anchor: "middle" })).join("");
    b += `<rect x="${LEFT}" y="146" width="24" height="24" rx="4" fill="${C.gold}"/>` + mono(LEFT + 36, 167, "No alternative offered");
    b += `<rect x="500" y="146" width="24" height="24" rx="4" fill="${C.mute}"/>` + mono(536, 167, "Accepts equivalent experience");
    rows.forEach(([name, all, strict], i) => {
      const y = 246 + i * 92;
      b += text(LEFT, y + 11, name, 32) + bar(x(0), y - 22, x(all) - x(0), 44, C.mute);
      b += `<rect x="${x(0)}" y="${y - 22}" width="${x(strict) - x(0)}" height="44" fill="${C.gold}"/><rect x="${x(strict)}" y="${y - 22}" width="3" height="44" fill="${C.bg}"/>`;
      b += text(x(all) + 16, y + 11, `${all}%`, 30, { mono: true });
    });
    return figure("Job postings that mention a degree", "Share of postings by role. Read on December 31, 2026", b);
  },

  "ai-engineer-certification-decision"() {
    const rows = [
      ["You're new to programming", "Python course", "AI comes after that"],
      ["Your employer or client uses that platform", "Certification", "The exam matches the work"],
      ["You need deadlines and structure", "Course", "Start with a free one"],
      ["You want to prove you can do the job", "Project with evals", "It shows finished work"],
    ];
    let b = mono(LEFT, 178, "If this is true") + mono(870, 178, "Start with");
    rows.forEach(([when, pick, why], i) => {
      const y = 204 + i * 128;
      b += box(LEFT, y, 720, 100) + text(LEFT + 26, y + 61, when, 30) + line(`M784 ${y + 50}H854`, C.gold, 3) + arrow(866, y + 50);
      b += box(870, y, 666, 100, i === 3 ? C.gold : C.rule) + text(896, y + 45, pick, 32) + mono(896, y + 80, why);
    });
    return figure("Course, certification, or project?", "Pick the first line that describes you", b);
  },

  "ai-engineer-books-order"() {
    const node = (x, y, w, title, by, stroke) => box(x, y, w, 120, stroke) + lines(x + 24, y + 48, title, 28) + mono(x + 24, y + 98, by, {});
    let b = node(LEFT, 330, 400, ["AI Engineering"], "Huyen", C.gold) + node(560, 330, 400, ["Evals for AI Engineers"], "Shankar, Husain", C.gold);
    b += line("M464 390H546", C.gold, 3) + arrow(558, 390) + mono(LEFT, 304, "Read first") + mono(560, 304, "Read second");
    b += mono(1080, 158, "Then choose by goal");
    [["Building Applications", "with AI Agents", "to build agents"], ["Build a Large Language", "Model (From Scratch)", "to see how models work"], ["Designing Machine", "Learning Systems", "to run systems for years"]].forEach(([a, c, why], i) => {
      const y = 180 + i * 180;
      b += box(1080, y, 456, 150) + lines(1104, y + 46, [a, c], 28) + mono(1104, y + 126, why);
      b += line(`M960 390H1020V${y + 75}H1066`, C.gold, 3) + arrow(1078, y + 75);
    });
    return figure("Which AI engineering book to read next", "Two books for everyone, then one for your goal", b);
  },

  "python-for-ai-engineers-request"() {
    const steps = [["Limit", ["How many calls", "run at once"], "Semaphore"], ["Timeout", ["When to stop", "waiting"], "wait_for"], ["Model call", ["Slow, and", "sometimes wrong"], "fake_model"], ["Check", ["Is the answer", "valid?"], "parse_ticket"], ["Result", ["Safe for the", "rest of the app"], "Ticket"]];
    let b = "";
    steps.forEach(([name, note, code], i) => {
      const x = LEFT + i * 302;
      b += box(x, 190, 264, 270, i === 2 ? C.gold : C.rule) + text(x + 22, 250, name, 34) + lines(x + 22, 306, note, 25, { mono: true, fill: C.ink2 });
      b += text(x + 22, 426, code, 26, { mono: true, fill: C.goldText });
      if (i < 4) b += line(`M${x + 264} 325H${x + 290}`, C.gold, 3) + arrow(x + 300, 325);
    });
    b += line(`M${LEFT + 906 + 132} 460V600H${LEFT + 132}V478`, C.gold, 3);
    b += `<path d="M0 0L-9 16H9Z" transform="translate(${LEFT + 132} 462)" fill="${C.gold}"/>`;
    b += text(LEFT + 160, 580, "Retry", 32) + mono(LEFT + 160, 642, "On a timeout or a bad answer: wait, then try again. Give up after five attempts");
    return figure("What surrounds one model call", "Four ordinary parts protect the app from the unpredictable one", b);
  },

  "ai-engineer-interview-design"() {
    const steps = [["Task and risk", "What does a wrong answer cost?"], ["Data", "Where is it, and who may read it?"], ["Simplest version", "One search and one model call"], ["Evals", "100 real questions with answers"], ["Limits", "Permissions, refusals, a person"], ["Running it", "Logs, cost, the first week"]];
    let b = "";
    steps.forEach(([name, note], i) => {
      const y = 158 + i * 94;
      b += box(LEFT, y, 1472, 76, i === 3 ? C.gold : C.rule) + text(LEFT + 28, y + 50, i + 1, 32, { mono: true, fill: C.goldText });
      b += text(LEFT + 90, y + 50, name, 32) + mono(560, y + 48, note);
    });
    return figure("How to answer an AI system design question", "Say each step out loud, in this order", b);
  },

  "ai-engineer-events-2027"() {
    const events = [["London", "Feb 17 to 19", 48], ["Miami", "Apr 26 to 27", 116], ["Singapore", "May 20 to 22", 140], ["Melbourne", "Jun 9 to 10", 160], ["San Francisco", "Jun 29 to Jul 1", 180], ["Bengaluru", "Aug 13 to 15", 225]];
    const x = (day) => LEFT + ((day - 31) / 212) * 1420;
    let b = line(`M${LEFT} 430H${RIGHT}`, C.mute, 3);
    [["Feb", 32], ["Mar", 60], ["Apr", 91], ["May", 121], ["Jun", 152], ["Jul", 182], ["Aug", 213]].forEach(([m, d]) => { b += line(`M${x(d)} 420V440`, C.mute, 2) + text(x(d) + 6, 462, m, 21, { mono: true, fill: C.ink2 }); });
    events.forEach(([city, dates, day], i) => {
      const up = i % 2 === 0;
      const deep = i === 2 || i === 3;
      const y = up ? (deep ? 230 : 300) : deep ? 600 : 530;
      const px = x(day);
      const big = i === 4;
      b += line(`M${px} 430V${up ? y + 52 : y - 38}`, C.gold, 3) + `<circle cx="${px}" cy="430" r="${big ? 15 : 10}" fill="${C.gold}"/>`;
      b += text(px, y, city, big ? 38 : 33, { anchor: i ? "middle" : "start" }) + mono(px, y + 38, dates, { anchor: i ? "middle" : "start" });
    });
    return figure("AI Engineer events in 2027", "Events with exact dates on the official site, as of December 31, 2026", b);
  },

  "ai-job-growth-projections"() {
    const rows = [["Data scientists", 35], ["Research scientists", 22], ["Software developers and testers", 10]];
    const x = (v) => 640 + v * 21;
    let b = [0, 10, 20, 30, 40].map((v) => line(`M${x(v)} 170V660`, C.grid) + mono(x(v), 700, `${v}%`, { anchor: "middle" })).join("");
    rows.forEach(([name, v], i) => {
      const y = 250 + i * 160;
      b += text(LEFT, y + 12, name, 34) + bar(x(0), y - 32, x(v) - x(0), 64) + text(x(v) + 18, y + 13, `${v}%`, 36, { mono: true });
    });
    return figure("Projected US job growth, 2025 to 2035", "Source: US Bureau of Labor Statistics", b);
  },

  "claude-code-loop"() {
    const steps = [
      ["Gather context", ["Search the project,", "read files and errors"]],
      ["Take action", ["Edit files,", "run commands"]],
      ["Verify results", ["Run the test, read", "the output"]],
    ];
    const w = 360;
    let b = box(LEFT, 250, 200, 190) + lines(LEFT + 24, 330, ["Your", "request"], 34) + line(`M264 345H318`, C.gold, 3) + arrow(334, 345);
    steps.forEach(([name, note], i) => {
      const x = 336 + i * 424;
      b += box(x, 250, w, 190, i === 2 ? C.gold : C.rule) + text(x + 24, 312, name, 36) + lines(x + 24, 368, note, 25, { mono: true, fill: C.ink2 });
      if (i < 2) b += line(`M${x + w} 345H${x + 410}`, C.gold, 3) + arrow(x + 424, 345);
    });
    b += line("M1364 440V590H516V458", C.gold, 3) + `<path d="M516 442l-9 16h18z" fill="${C.gold}"/>`;
    b += text(940, 574, "Not done yet? Go around again", 30, { anchor: "middle" });
    b += mono(940, 634, "You can stop it or correct it at any point", { anchor: "middle" });
    return figure("How Claude Code works", "One task can go around this loop many times", b);
  },

  "claude-code-releases"() {
    const months = [7, 28, 30, 35, 29, 27, 31, 29, 25, 20, 21, 29, 29, 23, 29, 27, 30, 23, 29, 27, 27, 16, 21];
    const y = (v) => 640 - v * 12;
    let b = [0, 10, 20, 30].map((v) => line(`M120 ${y(v)}H${RIGHT}`, C.grid) + mono(104, y(v) + 9, v, { anchor: "end" })).join("");
    months.forEach((v, i) => {
      const x = 134 + i * 61;
      const h = v * 12;
      b += `<path d="M${x} 640V${640 - h + 6}q0 -6 6 -6H${x + 36}q6 0 6 6V640Z" fill="${C.gold}"/>` + text(x + 21, 640 - h - 12, v, 24, { mono: true, anchor: "middle" });
    });
    [["Feb 2025", 0], ["Jan 2026", 11], ["Dec 2026", 22]].forEach(([m, i]) => (b += mono(155 + i * 61, 690, m, { anchor: i === 22 ? "end" : i ? "middle" : "start" })));
    return figure("Claude Code versions published each month", "592 versions on npm, counted on January 1, 2027", b);
  },

  "claude-code-first-session"() {
    const steps = [
      ["Ask", ["What does this", "project do?"]],
      ["Change", ["One small", "thing"]],
      ["Check", ["Run the tests,", "read the diff"]],
      ["Commit", ["Save it", "with Git"]],
      ["Clear", ["/clear before", "the next task"]],
    ];
    let b = "";
    steps.forEach(([name, note], i) => {
      const x = LEFT + i * 302;
      b += box(x, 230, 264, 270, i === 2 ? C.gold : C.rule) + text(x + 24, 290, i + 1, 34, { mono: true, fill: C.goldText }) + text(x + 24, 358, name, 40) + lines(x + 24, 418, note, 25, { mono: true, fill: C.ink2 });
      if (i < 4) b += line(`M${x + 264} 365H${x + 288}`, C.gold, 3) + arrow(x + 302, 365);
    });
    b += mono(LEFT, 590, "If step 3 fails, say what's wrong and go back to step 2.");
    b += mono(LEFT, 634, "If it fails twice, clear the conversation and write a better request.");
    return figure("Your first Claude Code session", "Five steps, for a small fix or a large feature", b);
  },

  "claude-code-plans"() {
    const rows = [["Pro", 20, 1], ["Max", 100, 5], ["Ultra", 200, 10]];
    let b = text(330, 190, "Price per month", 30) + text(940, 190, "Weekly usage, compared with Pro", 30);
    rows.forEach(([name, price, use], i) => {
      const y = 280 + i * 130;
      b += text(LEFT, y + 12, name, 40);
      b += bar(330, y - 28, price * 2.2, 56, C.mute) + text(330 + price * 2.2 + 16, y + 11, `$${price}`, 32, { mono: true });
      b += bar(940, y - 28, use * 46, 56) + text(940 + use * 46 + 16, y + 11, `${use}x`, 32, { mono: true });
    });
    b += line(`M${LEFT} 612H${RIGHT}`, C.grid) + mono(LEFT, 664, "At monthly prices, all three cost $20 for each Pro-sized week of usage.");
    return figure("What each Claude plan buys", "US prices before tax. Read on January 1, 2027", b);
  },

  "claude-code-two-limits"() {
    const days = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"];
    const x = (d) => LEFT + d * 210;
    let b = text(LEFT, 196, "Weekly limit", 32) + span(x(0), x(7), 216, 44) + mono(x(7), 196, "resets at the same time each week", { anchor: "end" });
    b += text(LEFT, 356, "Five-hour windows", 32) + mono(x(7), 356, "each starts with your first message", { anchor: "end" });
    days.forEach((d, i) => (b += line(`M${x(i)} 376V500`, C.grid) + mono(x(i) + 8, 536, d)));
    b += line(`M${x(7)} 376V500`, C.grid);
    [0.36, 0.64, 1.38, 2.4, 2.66, 3.37, 3.6, 4.42, 6.5].forEach((d) => (b += span(x(d), x(d) + 44, 400, 76, C.mute)));
    b += mono(LEFT, 624, "Every window uses up part of the same week, so a few heavy days");
    b += mono(LEFT, 664, "can reach the weekly limit before the week is over.");
    return figure("Two limits run at the same time", "An example week on Pro or Max", b);
  },

  "claude-code-guidance-or-rule"() {
    const col = (x, title, sub, items, gold) => box(x, 160, 708, 440, gold ? C.gold : C.rule) + text(x + 36, 230, title, 40) + mono(x + 36, 276, sub) + items.map(([a, n], i) => text(x + 36, 352 + i * 78, a, 32) + mono(x + 300, 351 + i * 78, n)).join("");
    let b = col(LEFT, "Guidance", "Claude reads it and decides", [["Your prompt", "what you want now"], ["CLAUDE.md", "facts for every session"], ["Skills", "how to do one job"]], false);
    b += col(828, "Rules", "Claude Code applies them, not Claude", [["Hooks", "run at a set moment"], ["Deny rules", "files and commands"], ["Sandbox", "limits on commands"]], true);
    b += mono(LEFT, 664, "For preferences, which have exceptions") + mono(828, 664, "For the few things that must never happen");
    return figure("Is it guidance or a rule?", "Two places to put an instruction", b);
  },

  "claude-code-extensions"() {
    const rows = [
      ["Skill", "How do we do this job?", "When a task matches, or you type its name"],
      ["Hook", "What must always happen?", "At a fixed moment, every time"],
      ["Agent", "Who can do this on the side?", "When work is handed over"],
      ["Plugin", "How do we share all this?", "When someone installs it"],
    ];
    let b = mono(LEFT, 184, "You add") + mono(330, 184, "It answers") + mono(880, 184, "It works");
    rows.forEach(([a, q, w], i) => {
      const y = 262 + i * 112;
      b += line(`M${LEFT} ${y - 50}H${RIGHT}`, C.rule) + text(LEFT, y + 14, a, 42, { fill: C.goldText }) + text(330, y + 12, q, 32) + mono(880, y + 11, w);
    });
    return figure("Four ways to extend Claude Code", "They work together, and a plugin can hold the other three", b);
  },

  "claude-code-hook-flow"() {
    let b = box(LEFT, 290, 380, 180) + lines(LEFT + 28, 362, ["Claude asks to", "edit a file"], 36);
    b += line("M444 380H552", C.gold, 3) + arrow(568, 380) + mono(506, 350, "JSON", { anchor: "middle" });
    b += box(570, 290, 380, 180, C.gold) + text(598, 362, "Your script", 36) + lines(598, 410, ["checks the", "file name"], 25, { mono: true, fill: C.ink2 });
    b += line("M950 380H1010V250H1078", C.gold, 3) + arrow(1094, 250) + line("M1010 380V530H1078", C.gold, 3) + arrow(1094, 530);
    b += box(1096, 170, 440, 160) + text(1124, 236, "Exit code 0", 36) + mono(1124, 284, "No objection. Continue");
    b += box(1096, 450, 440, 160) + text(1124, 516, "Exit code 2", 36) + mono(1124, 564, "Blocked. Claude sees why");
    b += mono(LEFT, 690, "Any other code means the script failed, and the edit usually goes ahead.");
    return figure("How a hook can block an edit", "A PreToolUse hook runs before the edit happens", b);
  },

  "claude-code-parallel"() {
    const rows = [
      ["Subagents", ["Side jobs inside", "one conversation"], "Claude leads", 3],
      ["Sessions", ["Separate tasks", "you check on"], "You lead", 4],
      ["Team", ["Workers that talk", "to each other"], "A lead agent", 5],
      ["Workflow", ["The same steps,", "many times over"], "A script leads", 24],
    ];
    let b = "";
    rows.forEach(([name, note, who, n], i) => {
      const x = LEFT + i * 377;
      b += box(x, 170, 340, 470, i ? C.rule : C.gold) + text(x + 28, 236, name, 40) + lines(x + 28, 292, note, 25, { mono: true, fill: C.ink2 });
      const per = n > 8 ? 8 : n;
      for (let k = 0; k < n; k++) b += `<circle cx="${x + 46 + (k % per) * 35}" cy="${420 + Math.floor(k / per) * 38}" r="11" fill="${C.gold}"/>`;
      b += text(x + 28, 600, who, 28);
    });
    b += line(`M${LEFT} 690H${RIGHT - 16}`, C.gold, 3) + arrow(RIGHT, 690) + `<rect x="560" y="668" width="480" height="44" fill="${C.bg}"/>` + mono(800, 699, "more at once, more usage", { anchor: "middle" });
    return figure("Four ways to run agents in Claude Code", "The dots show the idea, not exact numbers", b);
  },

  "claude-code-where-it-runs"() {
    let b = "";
    const row = (y, name, end, note, gold) => {
      b += text(LEFT, y - 84, name, 34) + box(LEFT, y - 50, 260, 120) + text(LEFT + 130, y + 21, "Your phone", 34, { anchor: "middle" });
      b += line(`M324 ${y + 10}H504`, C.gold, 3) + arrow(520, y + 10) + box(522, y - 50, 400, 120) + text(722, y + 21, "Anthropic's servers", 34, { anchor: "middle" });
      b += line(`M922 ${y + 10}H1066`, C.gold, 3) + arrow(1082, y + 10) + box(1084, y - 50, 452, 120, gold ? C.gold : C.rule) + text(1310, y + 21, end, 34, { anchor: "middle" });
      b += mono(RIGHT, y + 110, note, { anchor: "end" });
    };
    row(266, "Remote Control", "Your computer", "Must stay on. Uses your own files and tools", false);
    row(560, "Cloud session", "A virtual machine", "Runs with your laptop closed. Uses a copy of your repository", true);
    return figure("Where the work happens", "The phone only shows the conversation", b);
  },

  "claude-code-layers"() {
    const rows = [
      ["Permission mode", "Who checks an action before it runs"],
      ["Deny rules", "Files and commands its tools are refused"],
      ["Sandbox", "Where its shell commands can write and connect"],
      ["Container", "What the whole tool can reach"],
    ];
    let b = "";
    rows.forEach(([name, note], i) => {
      const x = LEFT + i * 60;
      const y = 166 + i * 130;
      b += box(x, y, RIGHT - x, 106, i === 3 ? C.gold : C.rule) + text(x + 30, y + 66, name, 38) + mono(700, y + 64, note);
    });
    b += mono(LEFT, 722, "For code you don't trust, go straight to the container.");
    return figure("Four layers of protection", "Use the first two every day, and add the others as the risk grows", b);
  },

  "claude-code-rival-prices"() {
    const rows = [["Claude Code", [20, 100, 200]], ["Codex", [0, 8, 20, 100, 200, 500]], ["Cursor", [0, 8, 30, 100, 200]], ["GitHub Copilot", [0, 10, 39, 100]]];
    const all = [0, 8, 10, 20, 30, 39, 100, 200, 500];
    const x = (p) => 420 + all.indexOf(p) * 134;
    let b = all.map((p) => line(`M${x(p)} 170V620`, C.grid) + mono(x(p), 664, p ? `$${p}` : "Free", { anchor: "middle" })).join("");
    rows.forEach(([name, ps], i) => {
      const y = 226 + i * 112;
      b += text(LEFT, y + 12, name, 36) + line(`M${x(ps[0])} ${y}H${x(ps.at(-1))}`, C.mute, 4);
      ps.forEach((p) => (b += `<circle cx="${x(p)}" cy="${y}" r="17" fill="${p ? C.gold : C.bg}" stroke="${C.gold}" stroke-width="4"/>`));
    });
    b += mono(LEFT, 722, "Steps are evenly spaced, not to scale. Free levels are limited.");
    return figure("Monthly plans for one person", "US prices before tax. Read on January 1, 2027", b);
  },
};

for (const [suffix, palette] of Object.entries(THEMES)) {
  C = palette;
  for (const [name, draw] of Object.entries(figures)) {
    await sharp(Buffer.from(draw())).webp({ quality: 90 }).toFile(path.join(OUT, `${name}${suffix}.webp`));
    console.log(`wrote  ${name}${suffix}.webp`);
  }
}
