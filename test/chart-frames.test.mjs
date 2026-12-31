// Chart elements that share a frame are one chart, so they must share their scales.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateSpec, buildPlan, ELEMENT_TYPES, CHART_TYPES } from "../src/index.js";
import { ELEMENT_FIELDS } from "../src/spec.js";
import { MAX_DRAW_OPS } from "../src/policy.js";
import { callTool } from "../src/mcp/tools.js";

const years = [
  { year: 2020, small: 10, big: 1000 },
  { year: 2021, small: 20, big: 2000 },
  { year: 2022, small: 15, big: 1500 },
];
const el = (type, y, more = {}) => ({ type, table: "t", x: "year", y, ...more });
const spec = (elements, more = {}) => ({ version: 1, seed: 1, canvas: { width: 640, height: 400 }, data: { t: years }, elements, ...more });
const lineY = (plan) => plan.ops.filter((o) => o.op === "line").at(-1).points.map((p) => p[1]);
const xLabels = (plan) => plan.ops.filter((o) => o.op === "text" && o.align === "center");

test("bars over a numeric x field sit exactly above their axis labels", () => {
  const plan = buildPlan(spec([el("axes", "small"), el("bars", "small")]));
  const bars = plan.ops.filter((o) => o.op === "rect").map((o) => Math.round(o.x + o.w / 2));
  assert.deepEqual(xLabels(plan).map((o) => o.text), ["2020", "2021", "2022"]);
  assert.deepEqual(bars, xLabels(plan).map((o) => Math.round(o.x)));
});

test("a path over bars passes through the bar centres", () => {
  const plan = buildPlan(spec([el("bars", "small"), el("path", "small")]));
  const bars = plan.ops.filter((o) => o.op === "rect").map((o) => o.x + o.w / 2);
  assert.deepEqual(plan.ops.at(-1).points.map((p) => p[0]), bars);
});

test("two series in one frame share the y scale, so different sizes look different", () => {
  const plan = buildPlan(spec([el("axes", "small"), el("path", "small"), el("path", "big")]));
  const [small, big] = plan.ops.filter((o) => o.op === "line").slice(-2).map((o) => o.points[1][1]);
  assert.ok(big < small - 200, `2000 (${big}) is drawn far above 20 (${small})`);
  assert.ok(plan.ops.some((o) => o.text === "2000"), "the axis covers the larger series");
});

test("different frames keep their own scales", () => {
  const top = [0.1, 0.05, 0.95, 0.45];
  const bottom = [0.1, 0.55, 0.95, 0.95];
  const plan = buildPlan(spec([el("path", "small", { frame: top }), el("path", "big", { frame: bottom })]));
  const [a, b] = plan.ops.filter((o) => o.op === "line").map((o) => o.points.map((p) => p[1]));
  a.forEach((y, i) => assert.ok(Math.abs(y + 200 - b[i]) < 1e-6));
});

test("an element that names no scale follows the one its frame uses", () => {
  const plan = buildPlan(spec([el("axes", "big", { yScale: "log" }), el("path", "big")]));
  const alone = buildPlan(spec([el("path", "big", { yScale: "log" })]));
  assert.deepEqual(lineY(plan), lineY(alone));
});

test("conflicting scales in one frame are refused", () => {
  const y = validateSpec(spec([el("axes", "big", { yScale: "log" }), el("path", "big", { yScale: "linear" })]));
  assert.match(y.join(" "), /share a frame.*yScale/);
  const x = validateSpec(spec([el("axes", "big", { xScale: "linear" }), el("bars", "big")]));
  assert.match(x.join(" "), /share a frame.*xScale/);
});

test("bars always start at zero, whatever the frame asks", () => {
  const plan = buildPlan(spec([el("axes", "big", { zero: false }), el("bars", "big", { zero: false })]));
  const h = plan.ops.filter((o) => o.op === "rect").map((o) => o.h);
  assert.ok(Math.abs(h[0] / h[1] - 0.5) < 1e-9, "1000 is half as tall as 2000");
});

test("hiding a series with a toggle does not move the axes", () => {
  const s = spec([el("axes", "small"), el("bars", "big", { when: "show" })], { controls: [{ id: "show", type: "toggle", label: "Show", value: true }] });
  const texts = (on) => buildPlan(s, { show: on }).ops.filter((o) => o.op === "text").map((o) => [o.text, o.x, o.y]);
  assert.deepEqual(texts(true), texts(false));
});

test("tables in one frame line up by category, even in a different row order", () => {
  const s = spec([{ type: "axes", table: "a", x: "m", y: "v" }, { type: "path", table: "b", x: "m", y: "v" }]);
  s.data = { a: [{ m: "Jan", v: 1 }, { m: "Feb", v: 2 }], b: [{ m: "Feb", v: 4 }, { m: "Jan", v: 3 }] };
  const plan = buildPlan(s);
  assert.deepEqual(plan.ops.at(-1).points.map((p) => p[0]), xLabels(plan).map((o) => o.x));
});

test("a misspelt field is refused, with the likely one suggested", () => {
  const text = validateSpec(spec([el("bars", "small", { colour: "accent", fil: "muted" })])).join("\n");
  assert.match(text, /elements\[0\]\.colour: unknown field.*fill/);
  assert.match(text, /elements\[0\]\.fil: unknown field; did you mean "fill"\?/);
  assert.match(validateSpec(spec([], { titel: "x" })).join(" "), /titel: unknown field/);
});

test("the validator and the JSON Schema agree on every element's fields", () => {
  const schema = JSON.parse(readFileSync(new URL("../schema/p5loom-spec-1.schema.json", import.meta.url), "utf8"));
  for (const branch of schema.$defs.element.oneOf ?? schema.$defs.element.anyOf) {
    const type = branch.properties.type.const;
    assert.deepEqual([...ELEMENT_FIELDS[type]].sort(), Object.keys(branch.properties).sort(), type);
  }
});

test("a small spec cannot ask for an unbounded amount of drawing", () => {
  const dots = (n) => spec(Array.from({ length: n }, () => ({ type: "random-dots", count: 100000 })));
  assert.deepEqual(validateSpec(dots(1)), []);
  assert.match(validateSpec(dots(10)).join(" "), new RegExp(`at most ${MAX_DRAW_OPS}`));
  const slider = spec([1, 2, 3].map(() => ({ type: "random-dots", count: { control: "n" } })), {
    controls: [{ id: "n", type: "slider", label: "Dots", min: 1, max: 100000, step: 1, value: 1 }],
  });
  assert.match(validateSpec(slider).join(" "), /at most/, "a slider counts at its maximum");
});

test("AI clients are told about every element, field and data tables", () => {
  const ref = callTool("p5loom_reference", {}).content[0].text;
  const types = JSON.parse(callTool("p5loom_element_types", {}).content[0].text);
  for (const type of [...ELEMENT_TYPES, ...CHART_TYPES]) {
    assert.match(ref, new RegExp(`^  ${type}\\b`, "m"), type);
    assert.ok(types.elementTypes.includes(type), type);
    assert.deepEqual(types.fields[type], ELEMENT_FIELDS[type]);
  }
  assert.match(ref, /data\s+optional/);
});
