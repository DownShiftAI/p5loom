// The playground's plain fields: words, colours, sizes and tables, made from whatever the spec holds. A field changes
// the spec through edit(change); it never draws. Built with DOM calls only, so nothing in a spec is read as HTML.

const MAX_PARTS = 24;
const MAX_ROWS = 40;

const COLOURS = [
  ["accent", "Indigo (main colour)"],
  ["series-1", "Indigo"],
  ["series-2", "Turmeric"],
  ["series-3", "Sky"],
  ["series-4", "Madder red"],
  ["series-5", "Lac purple"],
  ["series-6", "Leaf"],
  ["fg", "Ink"],
  ["muted", "Grey"],
  ["grid", "Pale"],
  ["bg", "Same as the background"],
];
const NAMES = {
  circle: "Circle", rect: "Rectangle", line: "Line", scatter: "Dots", "random-dots": "Random dots",
  axes: "Chart", bars: "Bars", points: "Points", path: "Line", text: "Words", legend: "Key",
};
const WORDS = { heading: ["Title", 80], label: ["Name", 24], text: ["Words", 80] };
const across = { x: "Across", y: "Down" };
const SIZES = { circle: { ...across, r: "Size" }, rect: { ...across, w: "Width", h: "Height" }, text: across };
const DEFAULT_COLOUR = { stroke: { line: "fg", path: "accent" }, fill: { bars: "accent", points: "accent", scatter: "accent", "random-dots": "accent", text: "fg" } };

let uid = 0;

function make(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

function field(label, input) {
  uid += 1;
  input.id = `pg-f${uid}`;
  return make("div", { className: "field" }, make("label", { htmlFor: input.id, textContent: label }), input);
}

const group = (title, ...children) => make("fieldset", {}, make("legend", { textContent: title }), ...children);

function partFields(el, i, edit, alone) {
  if (el.fill === "bg") return null; // a cover, there to hide what is under it: changing it alone only looks broken
  const row = make("div", { className: "part-row" });
  const set = (key, value) => edit((spec) => (spec.elements[i][key] = value));

  for (const [key, [label, max]] of Object.entries(WORDS)) {
    if (typeof el[key] !== "string") continue;
    const input = make("input", { type: "text", value: el[key], maxLength: max });
    // An empty name is not allowed, so the last letter stays until something else is typed.
    let last = el[key];
    input.addEventListener("input", () => input.value && set(key, (last = input.value)));
    input.addEventListener("blur", () => (input.value ||= last));
    row.append(field(label, input));
  }
  for (const key of ["fill", "stroke"]) {
    const value = el[key] ?? DEFAULT_COLOUR[key][el.type];
    if (typeof value !== "string") continue;
    const input = make("select", {}, ...COLOURS.map(([token, name]) => new Option(name, token)));
    input.value = value;
    input.addEventListener("change", () => set(key, input.value));
    row.append(field(key === "stroke" && el.fill !== undefined ? "Outline" : "Colour", input));
  }
  for (const [key, label] of Object.entries(SIZES[el.type] ?? {})) {
    if (typeof el[key] !== "number") continue;
    const input = make("input", { type: "range", min: 0, max: 1, step: 0.01, value: el[key] });
    input.addEventListener("input", () => set(key, Number(input.value)));
    row.append(field(label, input));
  }
  if (!row.children.length) return null;
  const name = el.label ?? (alone ? NAMES[el.type] : `${NAMES[el.type]} ${i + 1}`);
  const part = make("div", { className: "part" }, row);
  part.setAttribute("role", "group");
  part.setAttribute("aria-label", name);
  if (typeof el.label !== "string" && el.type !== "axes") part.prepend(make("h3", { textContent: name }));
  return part;
}

function tableFields(name, rows, edit) {
  const title = `Numbers: ${name}`;
  if (rows.length > MAX_ROWS) {
    return group(title, make("p", { textContent: `This table has ${rows.length} rows, too many to show here. Change them under Spec (JSON).` }));
  }
  const columns = Object.keys(rows[0]);
  const body = make("tbody");
  rows.forEach((row, r) => {
    const cells = columns.map((c) => {
      const number = typeof row[c] === "number";
      const input = make("input", { type: number ? "number" : "text", value: row[c] ?? "" });
      if (number) input.step = "any";
      else input.maxLength = 60;
      input.setAttribute("aria-label", `${c}, row ${r + 1}`);
      input.addEventListener("input", () => {
        const value = number ? input.valueAsNumber : input.value;
        // A half-typed number or an empty cell waits for the rest.
        if (value === "" || Number.isNaN(value)) return;
        edit((spec) => (spec.data[name][r][c] = value));
      });
      return make("td", {}, input);
    });
    const drop = make("button", { type: "button", className: "line drop", textContent: "×", disabled: rows.length === 1 });
    drop.setAttribute("aria-label", `Remove row ${r + 1}`);
    drop.addEventListener("click", () => edit((spec) => spec.data[name].splice(r, 1), { rebuild: true }));
    body.append(make("tr", {}, ...cells, make("td", {}, drop)));
  });
  const head = make("tr", {}, ...columns.map((c) => make("th", { scope: "col", textContent: c })), make("th", {}, make("span", { className: "sr-only", textContent: "Remove" })));
  const box = make("div", { className: "grid-edit" }, make("table", {}, make("thead", {}, head), body));
  const add = make("button", { type: "button", className: "line", textContent: "Add a row" });
  add.addEventListener("click", () => {
    // A new row carries on from the last two, so an added year or minute lands in the right place.
    edit((spec) => {
      const list = spec.data[name];
      const [a, b] = [list.at(-2) ?? list.at(-1), list.at(-1)];
      list.push(Object.fromEntries(columns.map((c) => {
        const next = typeof b[c] !== "number" ? `${b[c]} 2`.slice(0, 60) : c === columns[0] ? Number((2 * b[c] - a[c]).toPrecision(12)) : b[c];
        return [c, next];
      })));
    }, { rebuild: true });
  });
  return group(title, box, add);
}

// Fills the form for a spec that has been validated. With no spec, says why there is nothing to change.
export function buildForm(root, spec, edit) {
  if (!spec) {
    root.replaceChildren(make("p", { textContent: "These fields come back when the spec has no problems." }));
    return;
  }
  // Rebuilding must not lose the reader's place in a long table.
  const scroll = root.querySelector(".grid-edit")?.scrollTop ?? 0;
  const parts = [];
  if (typeof spec.seed === "number" && spec.elements.some((e) => e.type === "random-dots")) {
    const shuffle = make("button", { type: "button", className: "line", textContent: "Shuffle the random dots" });
    shuffle.addEventListener("click", () => edit((s) => (s.seed = crypto.getRandomValues(new Uint16Array(1))[0])));
    parts.push(make("fieldset", {}, shuffle));
  }
  const shown = spec.elements.slice(0, MAX_PARTS).map((el, i) => partFields(el, i, edit, spec.elements.filter((e) => e.type === el.type).length === 1)).filter(Boolean);
  if (shown.length) parts.push(group("Words and colours", ...shown));
  if (spec.elements.length > MAX_PARTS) parts.push(make("p", { textContent: `The first ${MAX_PARTS} parts are shown. Change the rest under Spec (JSON).` }));
  // The tables that are drawn come before one that only sets the axes.
  const drawn = (name) => spec.elements.some((e) => e.table === name && e.type !== "axes");
  const tables = Object.entries(spec.data ?? {}).sort(([a], [b]) => drawn(b) - drawn(a));
  for (const [name, rows] of tables) parts.push(tableFields(name, rows, edit));
  if (!parts.length) parts.push(make("p", { textContent: "This picture has nothing to change here. Open Spec (JSON) to edit it." }));
  root.replaceChildren(...parts);
  const box = root.querySelector(".grid-edit");
  if (box) box.scrollTop = scroll;
}
