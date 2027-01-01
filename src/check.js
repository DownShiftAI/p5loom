// Small checks shared by the validators in spec.js, controls.js and chart.js.

export const isNum = (v) => typeof v === "number" && Number.isFinite(v);

// A value from a spec, as it may appear in a message: short, and safe for any JSON value. A template string alone would
// throw for an object such as { "toString": 1 }, and would repeat a very long string in full.
export function show(v) {
  const text = typeof v === "string" ? v : (JSON.stringify(v) ?? String(v));
  return text.length > 60 ? `${text.slice(0, 59)}…` : text;
}

// True when b is a with one letter added, removed or changed, or two neighbours swapped.
function nearly(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i += 1;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

// Pushes a problem for every key of obj that is not in allowed. prefix is the path in front of the key.
export function checkFields(problems, obj, allowed, prefix) {
  for (const key of Object.keys(obj)) {
    if (allowed.includes(key)) continue;
    const guess = allowed.find((f) => nearly(key, f));
    problems.push(`${prefix}${show(key)}: unknown field; ${guess ? `did you mean "${guess}"?` : `use ${allowed.join(", ")}`}`);
  }
}
