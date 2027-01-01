// The MCP tools. Each one is a thin, pure wrapper over the library: the same validation, the same plan and the same SVG
// that the browser and the docs use. Nothing here touches the network or runs a browser. A spec is data, so a client
// can send one and get back a picture, a description or a list of problems.

import { validateSpec, ELEMENT_TYPES, ELEMENT_FIELDS, SPEC_VERSION } from "../spec.js";
import { buildPlan } from "../plan.js";
import { describePlan } from "../describe.js";
import { renderSvg } from "../svg.js";
import { resolveSpec, controlDefaults, CONTROL_TYPES, MAX_CONTROLS } from "../controls.js";
import { CHART_TYPES, SCALE_KINDS, MAX_TABLES, MAX_ROWS, MAX_FIELDS, MAX_LEGEND_ITEMS } from "../chart.js";
import { MAX_SPEC_BYTES, MAX_ELEMENTS, MAX_POINTS, MAX_DRAW_OPS } from "../policy.js";
import { TOKENS, THEMES } from "../theme.js";
import { CATALOG, exampleText } from "./examples.js";
import { findSketches, sketchText } from "./sketches.js";

// A reply lists this many problems and counts the rest, so a bad spec cannot make a reply many times its own size.
const MAX_PROBLEMS = 50;
const SETUP_PAGE = "https://p5loom.dawnshift.co/docs/mcp.html";
const firstOf = (problems) => (problems.length > MAX_PROBLEMS ? [...problems.slice(0, MAX_PROBLEMS), `and ${problems.length - MAX_PROBLEMS} more`] : problems);

// Raised for anything the caller can fix. The server reports it as a tool error, so the model can read and retry.
export class ToolError extends Error {
  constructor(message, problems = []) {
    super(message);
    this.problems = problems;
  }
}

export const REFERENCE = `p5loom spec, version ${SPEC_VERSION}. A picture is one JSON object.

Top level
  version     must be ${SPEC_VERSION}
  seed        integer 0 to 4294967295. Fixes every random choice. Or a binding to a slider.
  theme       "light" or "dark". Or a binding to a select of light and dark.
  canvas      { width, height }: integers 16 to 4096, in CSS pixels
  elements    array, at most ${MAX_ELEMENTS}; drawn in order, later ones on top
  controls    optional array, at most ${MAX_CONTROLS}; see below
  data        optional named tables for charts; see below

Coordinates are normalised: 0 is the left or top edge, 1 is the right or bottom edge.
Colours are theme tokens only: ${TOKENS.join(", ")}. Raw colours are refused.
One series: accent. Several: series-1, series-2, ... in that order, each named by a path label or a legend. Keep a series' token when others change.

Elements (type: fields)
  circle       x, y, r (r is a fraction of the smaller side), fill, stroke, weight
  rect         x, y, w, h, fill, stroke, weight
  line         points: [[x, y], ...] (2 to ${MAX_POINTS}), stroke, weight
  scatter      data: [[x, y], ...] (1 to ${MAX_POINTS}), r (pixels, default 3), fill
  random-dots  count (1 to ${MAX_POINTS}), radius: [min, max] pixels, fill
  text         text (1 to 80 characters), x, y, size (6 to 72 pixels, default 12), align (left, center, right), fill
  legend       x, y, items: [{ label, fill }, ...] (1 to ${MAX_LEGEND_ITEMS})
  Any element may add "when": "<toggle id>" to hide it while the toggle is off.

Charts: put the numbers in data and name the fields; positions, scales and ticks are computed. Do not work out coordinates.
  data         { "<table>": [{ "<field>": number or text, ... }, ...] }: at most ${MAX_TABLES} tables, ${MAX_ROWS} rows each, ${MAX_FIELDS} fields
               a row. Table and field names are lowercase letters, digits and hyphens. Every row needs the fields a chart uses.
  axes         table, x, y, yTicks (2 to 12), grid (true or false), title (true or false: the field names),
               heading (the chart's title, 1 to 80 characters; the plot makes room for it)
  bars         table, x, y, fill. One bar a row, from zero.
  points       table, x, y, r (pixels), fill
  path         table, x, y, stroke, weight, label (the series' name, drawn at the line's end). A line through the rows, in x order.
  Each also takes xScale and yScale (${SCALE_KINDS.join(", ")}), zero (false lets a linear y axis start above zero) and frame
  ([left, top, right, bottom] as fractions of the canvas).
  Elements with the same frame are one chart and share one x and one y scale. Series of very different sizes need
  separate frames. Bars always use a band x scale.
  Example: "data": { "sales": [{ "month": "Jan", "revenue": 120 }, { "month": "Feb", "revenue": 180 }] },
  "elements": [{ "type": "axes", "table": "sales", "x": "month", "y": "revenue" },
               { "type": "bars", "table": "sales", "x": "month", "y": "revenue", "fill": "accent" }]

Controls
  Each control: { id, type, label, ... }. id is lowercase letters, digits and hyphens.
  slider: min, max, step, value (numeric, min below max)
  toggle: value (true or false)
  select: options (2 to 12 strings), value (one of them)
  A field follows a control with a binding: { "control": "<id>" }.
    Number fields: x, y, r, w, h, weight, count, and the top-level seed (whole-number slider).
    Token fields: fill, stroke (a select whose options are all theme tokens).
    Theme: a select whose options are light and dark.
  The slider's whole range must fit the field: a coordinate's slider runs inside 0 to 1.

Limits: the spec is at most ${MAX_SPEC_BYTES / 1024} KB as JSON and draws at most ${MAX_DRAW_OPS} shapes. Unknown fields are refused. A spec with code, functions or javascript:, data: or
vbscript: strings is refused. It is data, not code.`;

const SPEC_SCHEMA = { type: "object", description: "A p5loom spec (see p5loom_reference)." };
const VALUES_SCHEMA = {
  type: "object",
  description: "Control values by control id, for example {\"radius\": 0.3, \"horizon\": false}. Omit to use the defaults.",
  additionalProperties: true,
};

function requireSpec(args) {
  if (!args || typeof args.spec !== "object" || args.spec === null || Array.isArray(args.spec)) {
    throw new ToolError("spec: send the spec as a JSON object, not a string");
  }
  return args.spec;
}

function valuesFrom(args) {
  const v = args?.values;
  if (v === undefined || v === null) return {};
  if (typeof v !== "object" || Array.isArray(v)) throw new ToolError("values: send control values as a JSON object keyed by control id");
  return v;
}

// A spec that must be valid before anything else happens. Returns the problems as a tool error.
function validSpec(args) {
  const spec = requireSpec(args);
  const problems = validateSpec(spec);
  if (problems.length) throw new ToolError(`invalid spec (${problems.length} ${problems.length === 1 ? "problem" : "problems"})`, firstOf(problems));
  return spec;
}

function planFor(args) {
  const spec = validSpec(args);
  const values = valuesFrom(args);
  let plan;
  try {
    plan = buildPlan(spec, values);
  } catch (e) {
    throw new ToolError(e.message.split("\n")[0], e.message.split("\n").slice(1).map((l) => l.replace(/^- /, "")));
  }
  return { spec, values, plan };
}

export const TOOLS = [
  {
    name: "p5loom_reference",
    description: "The p5loom spec format in one page: fields, element types, coordinates, colours, controls, bindings and limits. Read this before writing a spec.",
    inputSchema: { type: "object", properties: {} },
    run: () => ({ text: REFERENCE }),
  },
  {
    name: "p5loom_element_types",
    description: "The element types a spec can use, with the fields each one takes.",
    inputSchema: { type: "object", properties: {} },
    run: () => ({
      data: {
        elementTypes: [...ELEMENT_TYPES, ...CHART_TYPES],
        fields: ELEMENT_FIELDS,
        controlTypes: CONTROL_TYPES,
        tokens: TOKENS,
        themes: Object.keys(THEMES),
        limits: { maxElements: MAX_ELEMENTS, maxPoints: MAX_POINTS, maxShapes: MAX_DRAW_OPS, maxControls: MAX_CONTROLS, maxSpecBytes: MAX_SPEC_BYTES },
      },
    }),
  },
  {
    name: "p5loom_validate",
    description: "Check a spec without drawing it. Returns valid true, or the list of problems with the field that caused each one.",
    inputSchema: { type: "object", properties: { spec: SPEC_SCHEMA }, required: ["spec"] },
    run: (args) => {
      const spec = requireSpec(args);
      const problems = validateSpec(spec);
      return { data: { valid: problems.length === 0, problems: firstOf(problems) } };
    },
  },
  {
    name: "p5loom_list_controls",
    description: "The controls a spec declares, with their types, ranges, options and default values.",
    inputSchema: { type: "object", properties: { spec: SPEC_SCHEMA }, required: ["spec"] },
    run: (args) => {
      const spec = validSpec(args);
      return {
        data: {
          controls: (spec.controls ?? []).map((c) => ({ ...c })),
          defaults: controlDefaults(spec),
        },
      };
    },
  },
  {
    name: "p5loom_resolve",
    description: "The spec that would actually be drawn for the given control values: bindings replaced, hidden elements removed. Use it to see what a control change does.",
    inputSchema: { type: "object", properties: { spec: SPEC_SCHEMA, values: VALUES_SCHEMA }, required: ["spec"] },
    run: (args) => {
      const spec = validSpec(args);
      return { data: resolveSpec(spec, valuesFrom(args)) };
    },
  },
  {
    name: "p5loom_describe",
    description: "The text description a screen reader would read for this picture, with counts of each element and of the generated dots.",
    inputSchema: { type: "object", properties: { spec: SPEC_SCHEMA, values: VALUES_SCHEMA }, required: ["spec"] },
    run: (args) => {
      const { spec, plan } = planFor(args);
      return { data: { description: describePlan(plan, spec), width: plan.width, height: plan.height, drawingOperations: plan.ops.length } };
    },
  },
  {
    name: "p5loom_render_svg",
    description: "Draw the picture as an SVG document (returned as text). Save it as a .svg file or embed it in a page. Uses the same plan as the browser, so the picture matches.",
    inputSchema: { type: "object", properties: { spec: SPEC_SCHEMA, values: VALUES_SCHEMA }, required: ["spec"] },
    run: (args, { maxShapes = MAX_DRAW_OPS } = {}) => {
      const { plan } = planFor(args);
      if (plan.ops.length > maxShapes) {
        throw new ToolError(`this picture has ${plan.ops.length} shapes and this server draws at most ${maxShapes}: use fewer, or run p5loom on your own computer (${SETUP_PAGE})`);
      }
      return { text: renderSvg(plan) };
    },
  },
  {
    name: "p5loom_list_examples",
    description: "The example pictures that ship with p5loom, with a title and a line on what each one teaches.",
    inputSchema: { type: "object", properties: {} },
    run: () => ({ data: CATALOG.map(({ id, title, summary, teaches }) => ({ id, title, summary, teaches })) }),
  },
  {
    name: "p5loom_get_example",
    description: "A complete example spec by id. Start from one of these when writing a new picture.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "An id from p5loom_list_examples." } }, required: ["id"] },
    run: (args) => {
      const id = String(args?.id ?? "");
      if (!/^[a-z0-9-]{1,64}$/.test(id)) throw new ToolError("id: lowercase letters, digits and hyphens");
      const text = exampleText(id);
      if (!text) throw new ToolError(`no example "${id}"; use one of ${CATALOG.map((e) => e.id).join(", ")}`);
      return { data: JSON.parse(text) };
    },
  },
  {
    name: "p5loom_list_sketches",
    description: "Find p5.js sketches to learn from or start from: physics, fractals, algorithms, mathematics, games and real data, many of them after Coding Train challenges. Returns ids, titles and a line on each.",
    inputSchema: { type: "object", properties: { search: { type: "string", description: "Words to look for, for example \"climate\" or \"sort\". Omit to list every sketch." } } },
    run: (args) => {
      const search = args?.search ?? "";
      if (typeof search !== "string" || search.length > 100) throw new ToolError("search: text of at most 100 characters");
      return { data: findSketches(search) };
    },
  },
  {
    name: "p5loom_get_sketch",
    description: "The whole p5.js code of one sketch, with a link to see it run and credit for the idea. The code is for the user to run; this server does not run it.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "An id from p5loom_list_sketches, for example climate-spiral." } }, required: ["id"] },
    run: (args) => {
      const text = sketchText(args?.id);
      if (!text) throw new ToolError("no sketch with that id; find one with p5loom_list_sketches");
      return { text };
    },
  },
];

const BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

// The MCP result for a tool call. Unknown names are a protocol error (thrown); failures in a known tool are reported
// inside the result with isError, so the model sees what to fix.
// limits: { maxShapes }, for a server that draws for strangers.
export function callTool(name, args, limits) {
  const tool = BY_NAME.get(name);
  if (!tool) throw new RangeError(`unknown tool "${name}"`);
  try {
    const out = tool.run(args ?? {}, limits);
    const text = out.text ?? JSON.stringify(out.data, null, 2);
    return { content: [{ type: "text", text }] };
  } catch (e) {
    if (!(e instanceof ToolError)) throw e;
    const body = e.problems.length ? `${e.message}:\n- ${e.problems.join("\n- ")}` : e.message;
    return { content: [{ type: "text", text: body }], isError: true };
  }
}

export function toolList() {
  // Every tool only reads, so an app need not ask its user before each call.
  return TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema, annotations: { readOnlyHint: true, openWorldHint: false } }));
}
