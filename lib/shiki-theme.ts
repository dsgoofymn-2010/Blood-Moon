import type { ThemeRegistrationRaw } from "shiki";

type ThemeSetting = NonNullable<ThemeRegistrationRaw["settings"]>[number];

/**
 * Custom Shiki theme restricted to the site palette: blacks, whites, greys and
 * crimson tints only. This keeps code blocks inside the visual system instead
 * of importing a multicolour editor theme.
 */
const paletteRules: ThemeSetting[] = [
  {
    settings: {
      foreground: "#d4d4d4",
      background: "#070707",
    },
  },
  {
    scope: ["comment", "punctuation.definition.comment", "string.comment"],
    settings: { foreground: "#6e6e6e", fontStyle: "italic" },
  },
  {
    scope: [
      "keyword",
      "keyword.control",
      "keyword.operator.new",
      "keyword.operator.expression",
      "keyword.operator.logical",
      "keyword.operator.word",
      "storage",
      "storage.type",
      "storage.modifier",
    ],
    settings: { foreground: "#ff4d4d" },
  },
  {
    scope: [
      "string",
      "string.quoted",
      "string.template",
      "string.regexp",
      "punctuation.definition.string",
      "markup.inline.raw",
    ],
    settings: { foreground: "#f0dede" },
  },
  {
    scope: [
      "constant.numeric",
      "constant.language",
      "constant.character",
      "constant.other",
      "support.constant",
      "variable.other.constant",
    ],
    settings: { foreground: "#ff8f8f" },
  },
  {
    scope: [
      "entity.name.function",
      "support.function",
      "meta.function-call.generic",
      "variable.function",
    ],
    settings: { foreground: "#ffffff" },
  },
  {
    scope: [
      "entity.name.type",
      "entity.name.class",
      "entity.name.namespace",
      "support.type",
      "support.class",
      "entity.other.inherited-class",
    ],
    settings: { foreground: "#e9b3b3" },
  },
  {
    scope: ["variable", "variable.other", "variable.parameter", "meta.definition.variable.name"],
    settings: { foreground: "#d4d4d4" },
  },
  {
    scope: [
      "variable.other.property",
      "variable.other.object.property",
      "support.type.property-name",
      "meta.object-literal.key",
      "entity.other.attribute-name",
    ],
    settings: { foreground: "#f3c6c6" },
  },
  {
    scope: ["entity.name.tag", "punctuation.definition.tag"],
    settings: { foreground: "#ff6a6a" },
  },
  {
    scope: ["punctuation", "meta.brace"],
    settings: { foreground: "#9c9c9c" },
  },
  {
    scope: [
      "keyword.operator",
      "keyword.operator.assignment",
      "keyword.operator.arithmetic",
      "keyword.operator.comparison",
    ],
    settings: { foreground: "#c9c9c9" },
  },
  {
    scope: ["markup.heading", "entity.name.section"],
    settings: { foreground: "#ffffff", fontStyle: "bold" },
  },
  {
    scope: ["markup.inserted"],
    settings: { foreground: "#f0dede" },
  },
  {
    scope: ["markup.deleted"],
    settings: { foreground: "#ff5a5a" },
  },
  {
    scope: ["invalid", "invalid.illegal"],
    settings: { foreground: "#ff1414", fontStyle: "bold" },
  },
];

export const bloodMoonCodeTheme: ThemeRegistrationRaw = {
  name: "bl0odm0on-ink",
  type: "dark",
  colors: {
    "editor.background": "#070707",
    "editor.foreground": "#d4d4d4",
  },
  // Shiki reads `settings`; rehype-pretty-code detects custom theme objects by `tokenColors`.
  settings: paletteRules,
  tokenColors: paletteRules,
};
