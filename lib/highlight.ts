import { createHighlighter, type ThemeRegistration } from "shiki";

type Palette = Record<
  "background" | "text" | "comment" | "string" | "constant" | "keyword" | "operator" | "name" | "type",
  string
>;

const theme = (name: string, type: "light" | "dark", c: Palette): ThemeRegistration => ({
  name,
  type,
  colors: { "editor.background": c.background, "editor.foreground": c.text },
  settings: [
    { settings: { foreground: c.text, background: c.background } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: c.comment, fontStyle: "italic" } },
    { scope: ["string", "string.quoted", "markup.inline.raw"], settings: { foreground: c.string } },
    { scope: ["constant.numeric", "constant.language", "constant.other"], settings: { foreground: c.constant } },
    { scope: ["keyword", "storage", "storage.type", "keyword.control"], settings: { foreground: c.keyword } },
    { scope: ["keyword.operator", "punctuation"], settings: { foreground: c.operator } },
    { scope: ["entity.name.function", "support.function", "meta.function-call"], settings: { foreground: c.name } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"], settings: { foreground: c.type } },
    { scope: ["entity.name.tag", "support.type.property-name"], settings: { foreground: c.name } },
    { scope: ["variable", "variable.parameter"], settings: { foreground: c.text } },
  ],
});

const dark = theme("obsidian-gold", "dark", {
  background: "#121216",
  text: "#d9d5cc",
  comment: "#8a8478",
  string: "#b9c0a0",
  constant: "#d8a47f",
  keyword: "#c9a85c",
  operator: "#a39d91",
  name: "#e2c98a",
  type: "#f4f1ea",
});

const light = theme("paper-gold", "light", {
  background: "#f7f6f4",
  text: "#2e2b30",
  comment: "#6f695f",
  string: "#4f5f2a",
  constant: "#9a4a1c",
  keyword: "#7d5f1c",
  operator: "#66615a",
  name: "#5a430f",
  type: "#16151a",
});

/** Add a language here when an article needs a new one. */
const LANGUAGES = [
  "bash", "css", "docker", "go", "html", "java", "javascript", "json", "jsx", "markdown", "nginx",
  "powershell", "python", "rust", "sql", "terraform", "toml", "tsx", "typescript", "yaml",
];

let highlighter: ReturnType<typeof createHighlighter> | undefined;

/** Runs at build time only. Unknown languages fall back to plain text. */
export async function highlight(code: string, language: string) {
  highlighter ??= createHighlighter({ themes: [light, dark], langs: LANGUAGES });
  const shiki = await highlighter;
  const lang = shiki.getLoadedLanguages().includes(language) ? language : "text";
  return shiki.codeToHtml(code, {
    lang,
    themes: { light: light.name!, dark: dark.name! },
    // Colours come out as CSS variables. globals.css picks the one for the current theme.
    defaultColor: false,
  });
}
