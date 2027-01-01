// The spec format (version 1). A spec is plain JSON. validateSpec returns a list of problems, or an empty list.
// Coordinates are normalised: 0 is the left or top edge, 1 is the right or bottom edge. Colours are theme tokens.
// Controls (optional) let a field follow an interactive input: see controls.js.

import { TOKENS } from "./theme.js";
import { assertNoCode, assertSize, MAX_ELEMENTS, MAX_POINTS, MAX_DRAW_OPS } from "./policy.js";
import { BINDABLE, THEME_NAMES, MAX_SEED, isBinding, checkBinding, validateControls } from "./controls.js";
import { CHART_TYPES, TABLE_ELEMENT_TYPES, validateData, checkChart, chartFrames, rowsOf } from "./chart.js";
import { checkFields, isNum, show } from "./check.js";

export const SPEC_VERSION = 1;
export const ELEMENT_TYPES = ["circle", "rect", "line", "scatter", "random-dots"];
const ALL_TYPES = [...ELEMENT_TYPES, ...CHART_TYPES];

// Every field an element may have. The JSON Schema lists the same ones (a test keeps the two in step).
const TABLE_FIELDS = ["type", "when", "table", "x", "y", "xScale", "yScale", "frame", "zero"];
export const ELEMENT_FIELDS = {
  circle: ["type", "when", "x", "y", "r", "fill", "stroke", "weight"],
  rect: ["type", "when", "x", "y", "w", "h", "fill", "stroke", "weight"],
  line: ["type", "when", "points", "stroke", "weight"],
  scatter: ["type", "when", "data", "r", "fill"],
  "random-dots": ["type", "when", "count", "radius", "fill"],
  axes: [...TABLE_FIELDS, "yTicks", "grid", "title", "heading", "stroke"],
  bars: [...TABLE_FIELDS, "fill"],
  points: [...TABLE_FIELDS, "r", "fill"],
  path: [...TABLE_FIELDS, "weight", "stroke", "label"],
  text: ["type", "when", "text", "x", "y", "size", "align", "fill"],
  legend: ["type", "when", "x", "y", "items"],
};
const SPEC_FIELDS = ["version", "seed", "theme", "canvas", "controls", "data", "elements"];

// The most marks one axes element adds besides its data: grid lines and labels.
const AXES_MARKS = 40;

// How much the elements can draw. A field that follows a slider counts at the slider's maximum. Everything that reads a
// table counts its rows, so many elements on one table cannot turn a small spec into a huge picture.
function drawOps(elements, byId, tables) {
  const size = (list) => (Array.isArray(list) ? list.length : 0);
  let total = 0;
  for (const el of elements) {
    if (el?.type === "random-dots") {
      const most = isBinding(el.count) ? byId[el.count.control]?.max : el.count;
      total += isNum(most) ? most : 0;
    } else if (el?.type === "scatter") total += size(el.data);
    else if (el?.type === "legend") total += 2 * size(el.items);
    else if (TABLE_ELEMENT_TYPES.includes(el?.type)) total += size(rowsOf(el, tables)) + (el.type === "axes" ? AXES_MARKS : 0);
    else total += 1;
  }
  return total;
}

function checkColour(problems, value, path, byId) {
  if (value === undefined) return;
  if (isBinding(value)) return checkBinding(problems, value, path, { kind: "token" }, byId);
  if (!TOKENS.includes(value)) problems.push(`${path}: "${show(value)}" is not a theme token (${TOKENS.join(", ")})`);
}

// A number field: either a literal inside the rule's range, or a binding to a slider whose range fits.
function checkNumber(problems, value, path, rule, byId, message) {
  if (isBinding(value)) return checkBinding(problems, value, path, rule, byId);
  const ok = isNum(value) && value >= rule.lo && value <= rule.hi && (!rule.int || Number.isInteger(value));
  if (!ok) problems.push(message ?? `${path}: ${rule.int ? "needs an integer" : "must be"} from ${rule.lo} to ${rule.hi}`);
}

const isUnit = (v) => isNum(v) && v >= 0 && v <= 1;

function checkPoints(problems, points, path, least) {
  if (!Array.isArray(points) || points.length < least || points.length > MAX_POINTS) {
    problems.push(`${path}: needs ${least} to ${MAX_POINTS} points`);
    return;
  }
  points.forEach((p, i) => {
    if (!Array.isArray(p) || p.length !== 2 || !p.every(isUnit)) problems.push(`${path}[${i}]: must be [x, y] from 0 to 1`);
  });
}

function checkElement(problems, el, path, byId, tables, frames) {
  if (!el || typeof el !== "object" || Array.isArray(el)) {
    problems.push(`${path}: must be an object`);
    return;
  }
  if (!ALL_TYPES.includes(el.type)) {
    problems.push(`${path}.type: "${show(el.type)}" is not one of ${ALL_TYPES.join(", ")}`);
    return;
  }
  checkFields(problems, el, ELEMENT_FIELDS[el.type], `${path}.`);
  if (el.when !== undefined) {
    if (typeof el.when !== "string" || !byId[el.when]) problems.push(`${path}.when: must name a toggle control`);
    else if (byId[el.when].type !== "toggle") problems.push(`${path}.when: control "${show(el.when)}" is not a toggle`);
  }
  if (CHART_TYPES.includes(el.type)) {
    checkChart(problems, el, path, tables, frames, {
      token: (v, p) => (v === undefined ? problems.push(`${p}: a theme token is needed`) : checkColour(problems, v, p, byId)),
      number: (v, p, lo, hi, msg, int) => checkNumber(problems, v, p, { kind: "number", lo, hi, int: Boolean(int) }, byId, msg),
    });
    return;
  }
  const rules = BINDABLE[el.type];
  checkColour(problems, el.fill, `${path}.fill`, byId);
  checkColour(problems, el.stroke, `${path}.stroke`, byId);
  if (el.weight !== undefined) checkNumber(problems, el.weight, `${path}.weight`, rules.weight ?? { kind: "number", lo: 0, hi: 64 }, byId, `${path}.weight: must be a number from 0 to 64`);
  switch (el.type) {
    case "circle":
      checkNumber(problems, el.x, `${path}.x`, rules.x, byId);
      checkNumber(problems, el.y, `${path}.y`, rules.y, byId);
      checkNumber(problems, el.r, `${path}.r`, rules.r, byId);
      break;
    case "rect":
      for (const k of ["x", "y", "w", "h"]) checkNumber(problems, el[k], `${path}.${k}`, rules[k], byId);
      break;
    case "line":
      checkPoints(problems, el.points, `${path}.points`, 2);
      break;
    case "scatter":
      checkPoints(problems, el.data, `${path}.data`, 1);
      if (el.r !== undefined) checkNumber(problems, el.r, `${path}.r`, rules.r, byId, `${path}.r: must be from 0 to 100 pixels`);
      break;
    case "random-dots":
      checkNumber(problems, el.count, `${path}.count`, rules.count, byId);
      if (el.radius !== undefined && (!Array.isArray(el.radius) || el.radius.length !== 2 || !el.radius.every((n) => isNum(n) && n > 0 && n <= 100))) {
        problems.push(`${path}.radius: needs [min, max] pixels from 0 to 100`);
      }
      break;
  }
}

// Returns an array of problem strings. An empty array means the spec is valid.
export function validateSpec(spec) {
  const problems = [];
  if (!spec || typeof spec !== "object" || Array.isArray(spec)) return ["spec: must be an object"];
  try {
    assertNoCode(spec);
    assertSize(JSON.stringify(spec));
  } catch (e) {
    return [e.message];
  }
  if (spec.version !== SPEC_VERSION) problems.push(`version: must be ${SPEC_VERSION}`);
  checkFields(problems, spec, SPEC_FIELDS, "");
  const byId = validateControls(spec, problems);
  const tables = validateData(spec, problems);
  if (isBinding(spec.seed)) {
    checkBinding(problems, spec.seed, "seed", { kind: "seed" }, byId);
  } else if (!Number.isInteger(spec.seed) || spec.seed < 0 || spec.seed > MAX_SEED) {
    problems.push(`seed: must be an integer from 0 to ${MAX_SEED}`);
  }
  if (isBinding(spec.theme)) {
    checkBinding(problems, spec.theme, "theme", { kind: "theme" }, byId);
  } else if (spec.theme !== undefined && !THEME_NAMES.includes(spec.theme)) {
    problems.push(`theme: must be one of ${THEME_NAMES.join(", ")}`);
  }
  const c = spec.canvas;
  if (!c || typeof c !== "object" || Array.isArray(c)) {
    problems.push("canvas: required");
  } else {
    checkFields(problems, c, ["width", "height"], "canvas.");
    for (const side of ["width", "height"]) {
      if (!Number.isInteger(c[side]) || c[side] < 16 || c[side] > 4096) problems.push(`canvas.${side}: integer from 16 to 4096`);
    }
  }
  if (!Array.isArray(spec.elements)) {
    problems.push("elements: must be an array");
  } else {
    if (spec.elements.length > MAX_ELEMENTS) problems.push(`elements: at most ${MAX_ELEMENTS}`);
    const elements = spec.elements.slice(0, MAX_ELEMENTS);
    const frames = chartFrames(elements, tables);
    elements.forEach((el, i) => checkElement(problems, el, `elements[${i}]`, byId, tables, frames));
    const total = drawOps(elements, byId, tables);
    if (total > MAX_DRAW_OPS) problems.push(`elements: these draw ${total} shapes; a picture can hold at most ${MAX_DRAW_OPS}`);
  }
  return problems;
}

export function assertValidSpec(spec) {
  const problems = validateSpec(spec);
  if (problems.length) {
    const err = new TypeError(`invalid spec:\n- ${problems.join("\n- ")}`);
    err.problems = problems;
    throw err;
  }
  return spec;
}
