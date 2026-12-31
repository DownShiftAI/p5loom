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
};

export const DARK = {
  ...fromTheme(THEMES.dark),
  shade: "#1b2541",
  edge: "#75829f",
  "on-thread": "#0e1526",
  bad: "#f08591",
};
