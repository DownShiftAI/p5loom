// SVG output for a plan. Pure: no p5, no DOM, no browser. The same plan that p5 draws becomes an SVG file, so a picture
// can be saved, embedded in a document, or returned to an AI client without running a browser.

import { describePlan } from "./describe.js";
import { FONT, HALO } from "./chart.js";

// Characters that XML does not allow, even escaped. One of them in a label would make the whole file unreadable.
const NOT_XML = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g;
const esc = (s) => String(s).replace(NOT_XML, "\ufffd").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Two decimals is finer than a pixel at any size the library allows.
const n = (v) => String(Number(v.toFixed(2)));

// Fill and stroke attributes for one op. Colours are theme hex values, never user text.
function paint(op) {
  const fill = op.fill ? `fill="${op.fill}"` : `fill="none"`;
  const stroke = op.stroke && op.weight > 0 ? `stroke="${op.stroke}" stroke-width="${n(op.weight)}"` : `stroke="none"`;
  return `${fill} ${stroke}`;
}

// A bar with its data end rounded and its foot square. round is the radius: positive rounds the top, negative the bottom.
function roundedBar({ x, y, w, h, round }) {
  const r = Math.abs(round);
  return round > 0
    ? `M${n(x)} ${n(y + h)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h)}Z`
    : `M${n(x)} ${n(y)}V${n(y + h - r)}Q${n(x)} ${n(y + h)} ${n(x + r)} ${n(y + h)}H${n(x + w - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w)} ${n(y + h - r)}V${n(y)}Z`;
}

export function renderSvg(plan, description = describePlan(plan)) {
  const { width, height, ops } = plan;
  const parts = [];
  for (const op of ops) {
    if (op.op === "background") {
      parts.push(`<rect x="0" y="0" width="${width}" height="${height}" fill="${op.colour}"/>`);
    } else if (op.op === "circle") {
      parts.push(`<circle cx="${n(op.x)}" cy="${n(op.y)}" r="${n(op.d / 2)}" ${paint(op)}/>`);
    } else if (op.op === "rect") {
      parts.push(op.round ? `<path d="${roundedBar(op)}" ${paint(op)}/>` : `<rect x="${n(op.x)}" y="${n(op.y)}" width="${n(op.w)}" height="${n(op.h)}" ${paint(op)}/>`);
    } else if (op.op === "text") {
      const anchor = op.align === "center" ? "middle" : op.align === "right" ? "end" : "start";
      parts.push(`<text x="${n(op.x)}" y="${n(op.y)}" font-size="${n(op.size)}" fill="${op.fill}" text-anchor="${anchor}" font-family="${FONT}, sans-serif"${op.bold ? ' font-weight="700"' : ""}>${esc(op.text)}</text>`);
    } else if (op.op === "line") {
      const points = op.points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
      const line = (stroke, weight) => parts.push(`<polyline points="${points}" fill="none" stroke="${stroke}" stroke-width="${n(weight)}"${op.halo ? ' stroke-linejoin="round" stroke-linecap="round"' : ""}/>`);
      if (op.halo) line(op.halo, op.weight + HALO);
      line(op.stroke, op.weight);
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(description)}">` +
    `<title>${esc(description)}</title>${parts.join("")}</svg>\n`
  );
}
