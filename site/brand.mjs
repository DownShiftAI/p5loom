// The site's design tokens. The page is the same cloth the pictures are drawn on, so the ground, the ink and the thread
// colours come from the library's own themes (src/theme.js) and cannot drift from them. Only the few tones a page needs
// and a picture does not are defined here. The build writes them all to assets/tokens.css.

import { THEMES, SERIES_TOKENS } from "../src/theme.js";

const fromTheme = (t) => ({
  ground: t.bg,
  ink: t.fg,
  soft: t.muted,
  line: t.grid,
  thread: t.accent,
  ...Object.fromEntries(SERIES_TOKENS.map((k) => [k, t[k]])),
});

export const LIGHT = {
  ...fromTheme(THEMES.light),
  shade: "#f0f3f7", // a second layer of cloth: code, fields, the open menu
  edge: "#76828f", // borders of things you can use, 3:1 on the ground
  "on-thread": "#ffffff",
  bad: "#a82b3a",
  // Words in code samples. Text, so 4.5:1 on the shade (a test checks it).
  "code-word": "#8b3f97",
  "code-name": "#2f57b8",
  "code-text": "#1a6f48",
  "code-num": "#a33a10",
  "code-key": "#0f6a83",
};

export const DARK = {
  ...fromTheme(THEMES.dark),
  shade: "#1b2541",
  edge: "#75829f",
  "on-thread": "#0e1526",
  bad: "#f08591",
  "code-word": "#cf9bec",
  "code-name": "#93adff",
  "code-text": "#6fcf9f",
  "code-num": "#f0a070",
  "code-key": "#5fc4de",
};
