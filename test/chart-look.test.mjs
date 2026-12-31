// How charts look: the parts that can be checked without a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateSpec, buildPlan, renderSvg } from "../src/index.js";
import { THEMES, SERIES_TOKENS, contrast } from "../src/theme.js";

const rows = [{ m: "Jan", v: 5 }, { m: "Feb", v: -3 }, { m: "Mar", v: 9 }];
const el = (type, more = {}) => ({ type, table: "t", x: "m", y: "v", ...more });
const spec = (elements, data = rows) => ({ version: 1, seed: 1, canvas: { width: 640, height: 400 }, data: { t: data }, elements });

test("every series colour stands out from its ground, and accent is the first", () => {
  for (const [name, t] of Object.entries(THEMES)) {
    for (const token of SERIES_TOKENS) assert.ok(contrast(t[token], t.bg) >= 3, `${name} ${token}`);
    assert.equal(t.accent, t["series-1"]);
  }
});

test("a bar is rounded at its data end only: the top when positive, the bottom when negative", () => {
  const bars = buildPlan(spec([el("bars")])).ops.filter((o) => o.op === "rect");
  assert.deepEqual(bars.map((b) => Math.sign(b.round)), [1, -1, 1]);
  assert.match(renderSvg(buildPlan(spec([el("bars")]))), /<path d="M[^"]*Q[^"]*Z"/);
});

test("a bar of zero or tiny height never gets a radius larger than itself", () => {
  const bars = buildPlan(spec([el("bars")], [{ m: "a", v: 0 }, { m: "b", v: 0.01 }, { m: "c", v: 100 }])).ops.filter((o) => o.op === "rect");
  for (const b of bars) assert.ok(Math.abs(b.round) <= b.h);
});

test("a heading, the y title and the plot do not overlap, and the marks move with the axes", () => {
  const plan = buildPlan(spec([el("axes", { heading: "Balance" }), el("points")]));
  const heading = plan.ops.find((o) => o.text === "Balance");
  const title = plan.ops.find((o) => o.text === "v");
  assert.ok(heading.y - heading.size > 0, "inside the canvas");
  assert.ok(title.y - title.size > heading.y, "the y title is below the heading");
  const zero = plan.ops.find((o) => o.text === "0").y - 4;
  const dots = plan.ops.filter((o) => o.op === "circle").map((o) => o.y);
  assert.ok(dots[0] < zero && dots[1] > zero, "a positive dot is above the zero line, a negative one below");
});

test("a line label fits on the canvas, beside the end of its line", () => {
  const plan = buildPlan(spec([el("axes"), el("path", { label: "A rather long series name".slice(0, 24) })]));
  const line = plan.ops.filter((o) => o.op === "line").at(-1).points.at(-1);
  const label = plan.ops.at(-1);
  assert.ok(label.x > line[0]);
  assert.ok(label.x + label.text.length * 7 <= 640);
});

test("category labels thin out before they can touch", () => {
  const many = Array.from({ length: 40 }, (_, i) => ({ m: `category ${i}`, v: i }));
  const xs = buildPlan(spec([el("axes")], many)).ops.filter((o) => o.align === "center").map((o) => o.x);
  for (let i = 1; i < xs.length; i += 1) assert.ok(xs[i] - xs[i - 1] >= 11 * 7);
});

test("heading and label are checked", () => {
  assert.match(validateSpec(spec([el("axes", { heading: "" })])).join(" "), /heading: 1 to 80/);
  assert.match(validateSpec(spec([el("path", { label: "x".repeat(25) })])).join(" "), /label: 1 to 24/);
});

test("an axis that crosses zero always labels zero, and draws its strong line there", () => {
  const data = [14, -6, 9, -11, 18].map((v, i) => ({ m: `Q${i}`, v }));
  for (const yTicks of [undefined, 3, 4, 5]) {
    const plan = buildPlan(spec([el("axes", yTicks ? { yTicks } : {}), el("bars")], data));
    const zero = plan.ops.find((o) => o.op === "text" && o.text === "0");
    assert.ok(zero, `yTicks ${yTicks}`);
    const strong = plan.ops.find((o) => o.op === "line" && o.stroke === plan.theme.muted);
    assert.ok(Math.abs(strong.points[0][1] - (zero.y - 4)) < 1e-6);
    if (yTicks) assert.ok(plan.ops.filter((o) => o.align === "right" && o.text !== "m").length <= yTicks);
  }
});
