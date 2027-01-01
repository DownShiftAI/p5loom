// Theme tokens. A spec never uses raw colours: it names a token, and the theme decides the colour.
// That is what makes light and dark work with no per-sketch changes.

// The ground is cloth: bleached in light, dyed in an indigo vat in dark. The series colours are plant and insect dyes:
// indigo, turmeric, sky, madder, lac, leaf. Their order is fixed and was checked for colour-blind readers: neighbours
// stay apart, and each has 3:1 contrast on its ground. Do not reorder them, or add one, without checking again.
// accent is the first series colour, so a chart with one series needs no choice.
const LIGHT_DYES = ["#2f57b8", "#b87a00", "#1b8fae", "#c23b4a", "#93489f", "#1f8a5b"];
const DARK_DYES = ["#6b8cf0", "#c98a12", "#2a9dbd", "#dd5566", "#b070d6", "#2f9e6c"];
const series = (dyes) => Object.fromEntries(dyes.map((hex, i) => [`series-${i + 1}`, hex]));

export const SERIES_TOKENS = LIGHT_DYES.map((_, i) => `series-${i + 1}`);
export const TOKENS = ["bg", "fg", "accent", "muted", "grid", ...SERIES_TOKENS];

export const THEMES = {
  light: { bg: "#fbfcfd", fg: "#17212f", accent: LIGHT_DYES[0], muted: "#55606f", grid: "#e2e7ec", ...series(LIGHT_DYES) },
  dark: { bg: "#131b30", fg: "#eef1f8", accent: DARK_DYES[0], muted: "#a3aec4", grid: "#29334d", ...series(DARK_DYES) },
};

function channel(c) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function parseHex(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new TypeError(`not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// WCAG relative luminance and contrast ratio.
export function luminance(hex) {
  const [r, g, b] = parseHex(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export function resolveTheme(name = "light") {
  const t = Object.hasOwn(THEMES, name) ? THEMES[name] : null;
  if (!t) throw new RangeError(`unknown theme "${name}"; use one of: ${Object.keys(THEMES).join(", ")}`);
  return { ...t };
}
