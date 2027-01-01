// Helpers for the playground's spec text: writing it neatly, finding a field in it, and saying how to fix a mistake.
// Pure, so the tests run them without a browser.

// JSON with short lists and objects kept on one line, so a table reads as a table.
export function tidy(value, indent = "") {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  const list = Array.isArray(value);
  const parts = list ? value.map((v) => ["", v]) : Object.entries(value).map(([k, v]) => [`${JSON.stringify(k)}: `, v]);
  if (!parts.length) return list ? "[]" : "{}";
  // The neat form is never shorter than the plain one. Without this test each level would be written twice, and its own
  // levels twice again.
  if (indent && JSON.stringify(value).length <= 96) {
    const flat = parts.map(([k, v]) => k + tidy(v, " ")).join(", ");
    const line = list ? `[${flat}]` : `{ ${flat} }`;
    if (line.length <= 96 && !line.includes("\n")) return line;
  }
  const inner = `${indent === " " ? "" : indent}  `;
  return `${list ? "[" : "{"}\n${parts.map(([k, v]) => inner + k + tidy(v, inner)).join(",\n")}\n${inner.slice(2)}${list ? "]" : "}"}`;
}

const space = (text, i) => {
  while (/\s/.test(text[i] ?? "")) i += 1;
  return i;
};

function endOfString(text, i) {
  for (i += 1; i < text.length && text[i] !== '"'; i += 1) if (text[i] === "\\") i += 1;
  return i + 1;
}

// Where the value that starts at i ends.
function endOfValue(text, i) {
  if (text[i] === '"') return endOfString(text, i);
  if (text[i] !== "{" && text[i] !== "[") {
    while (i < text.length && !/[\s,\]}]/.test(text[i])) i += 1;
    return i;
  }
  let depth = 0;
  while (i < text.length) {
    if (text[i] === '"') {
      i = endOfString(text, i);
      continue;
    }
    if (text[i] === "{" || text[i] === "[") depth += 1;
    if (text[i] === "}" || text[i] === "]") depth -= 1;
    i += 1;
    if (depth === 0) return i;
  }
  return i;
}

// The [start, end] of a field in valid JSON text, for a path such as elements[2].fill. When the last part is missing,
// the thing it should be in is returned. Null when the path is not one of the text's own.
export function locate(text, path) {
  if (!/^[\w-]+(\[\d+\]|\.[\w-]+)*$/.test(path)) return null;
  const keys = path.match(/[\w-]+/g);
  if (keys[0] === "spec") keys.shift();
  let i = space(text, 0);
  let range = null;
  for (const key of keys) {
    const list = text[i] === "[";
    if (!list && text[i] !== "{") break;
    let at = space(text, i + 1);
    let found = false;
    for (let n = 0; at < text.length && text[at] !== "]" && text[at] !== "}"; n += 1) {
      const from = at;
      let name = String(n);
      if (!list) {
        const end = endOfString(text, at);
        name = JSON.parse(text.slice(at, end));
        at = space(text, space(text, end) + 1); // past the colon
      }
      const end = endOfValue(text, at);
      if (name === key) {
        range = [from, end];
        i = at;
        found = true;
        break;
      }
      at = space(text, end);
      if (text[at] === ",") at = space(text, at + 1);
    }
    if (!found) break;
  }
  return range;
}

// Says in plain words what is wrong with text that is not JSON. message is the browser's own error.
export function explainJsonError(text, message) {
  let at = text.trimEnd().length;
  const position = /position (\d+)/.exec(message);
  const place = /line (\d+) column (\d+)/.exec(message);
  if (position) at = Number(position[1]);
  else if (place) at = text.split("\n").slice(0, place[1] - 1).join("\n").length + Number(place[2]) - (place[1] > 1 ? 0 : 1);
  at = Math.min(at, text.trimEnd().length);

  const before = text.slice(0, at).trimEnd();
  const char = text[at] ?? "";
  let fix = "Compare this line with the lines around it. Look for a missing comma, quote or bracket.";
  let mark = at;
  if (!text.trim()) fix = "The spec is empty. Press Start again to bring the picture back.";
  else if (at >= text.trimEnd().length) fix = "The text stops too early. Every { needs a }, every [ needs a ], and every quote needs a partner.";
  else if ((char === "}" || char === "]") && before.endsWith(",")) {
    fix = `Remove the comma before the ${char}. The last item in a list has no comma after it.`;
    mark = before.length - 1;
  } else if (char === "'") fix = `Use double quotes: "like this", not 'like this'.`;
  else if (char === '"' || char === "{" || char === "[") {
    if (/["}\]\w]$/.test(before)) {
      fix = "Add a comma after the item before this one.";
      mark = before.length - 1;
    }
  } else if (/[A-Za-z_]/.test(char)) fix = 'Put names and words in double quotes, like "circle".';
  return { line: text.slice(0, mark).split("\n").length, fix, range: text.trim() ? [mark, Math.min(mark + 1, text.length)] : null };
}

// What to do about a problem from validateSpec. The problem says what the rule is; this says what to type.
const FIXES = [
  [/did you mean "([^"]+)"/, (m) => `Change the name to "${m[1]}".`],
  [/unknown field/, () => "Remove this field, or use one of the names listed."],
  [/is not a theme token/, () => 'Use a colour name such as "accent" or "series-2". Colour codes such as #ff00ff do not work here.'],
  [/not allowed in a spec/, () => "Remove it. A spec holds numbers and words, never code or links to code."],
  [/^spec is \d+ bytes/, () => "Use fewer rows or points."],
  [/^spec: must be an object/, () => "Start the text with { and end it with }."],
  [/^version/, () => 'Write "version": 1.'],
  [/^seed: must be/, () => 'Use a whole number, such as "seed": 7.'],
  [/^canvas: required/, () => 'Add "canvas": { "width": 640, "height": 400 }.'],
  [/^canvas\./, () => "Use a whole number of pixels, such as 640."],
  [/^theme: must be/, () => 'Use "light" or "dark".'],
  [/^elements: must be an array/, () => 'Add "elements": [ ] and put the shapes inside the brackets.'],
  [/draw \d+ shapes|at most/, () => "Use fewer of them."],
  [/\.type: /, () => "Use one of the names listed, spelled the same way."],
  [/is not a data table/, () => 'Use the name of a table that is inside "data".'],
  [/has no field/, () => "Add that field to the row, or name a field every row has."],
  [/is not defined in controls/, () => 'Add a control with that id to "controls", or use the id of one that is there.'],
  [/must name a toggle|is not a toggle/, () => 'Use the id of a control whose type is "toggle".'],
  [/needs numbers/, () => "Write every value in that column as a number, without quotes."],
  [/above zero/, () => "A log scale cannot show zero or less. Change the value, or remove the log scale."],
  [/the field allows/, () => "Change the slider's min and max so they stay inside that range."],
  [/from 0 to 1$/, () => "Use a number from 0 to 1. 0 is the left or top edge, 0.5 is the middle, and 1 is the right or bottom edge."],
];

export function fixFor(problem) {
  for (const [pattern, say] of FIXES) {
    const m = pattern.exec(problem);
    if (m) return say(m);
  }
  return "Change the value so it follows this rule.";
}
