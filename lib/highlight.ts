import { createHighlighter, type ThemeRegistration } from "shiki";

const theme: ThemeRegistration = {
  name: "obsidian-gold",
  type: "dark",
  colors: { "editor.background": "#121216", "editor.foreground": "#d9d5cc" },
  settings: [
    { settings: { foreground: "#d9d5cc", background: "#121216" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#8a8478", fontStyle: "italic" } },
    { scope: ["string", "string.quoted", "markup.inline.raw"], settings: { foreground: "#b9c0a0" } },
    { scope: ["constant.numeric", "constant.language", "constant.other"], settings: { foreground: "#d8a47f" } },
    { scope: ["keyword", "storage", "storage.type", "keyword.control"], settings: { foreground: "#c9a85c" } },
    { scope: ["keyword.operator", "punctuation"], settings: { foreground: "#a39d91" } },
    { scope: ["entity.name.function", "support.function", "meta.function-call"], settings: { foreground: "#e2c98a" } },
    { scope: ["entity.name.type", "entity.name.class", "support.type", "support.class"], settings: { foreground: "#f4f1ea" } },
    { scope: ["entity.name.tag", "support.type.property-name"], settings: { foreground: "#e2c98a" } },
    { scope: ["variable", "variable.parameter"], settings: { foreground: "#d9d5cc" } },
  ],
};

/** Add a language here when an article needs a new one. */
const LANGUAGES = [
  "bash", "css", "docker", "go", "html", "java", "javascript", "json", "jsx", "nginx",
  "python", "rust", "sql", "terraform", "toml", "tsx", "typescript", "yaml",
];

let highlighter: ReturnType<typeof createHighlighter> | undefined;

/** Runs at build time only. Unknown languages fall back to plain text. */
export async function highlight(code: string, language: string) {
  highlighter ??= createHighlighter({ themes: [theme], langs: LANGUAGES });
  const shiki = await highlighter;
  const lang = shiki.getLoadedLanguages().includes(language) ? language : "text";
  return shiki.codeToHtml(code, { lang, theme: "obsidian-gold" });
}
