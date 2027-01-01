// Playground: pick a picture, move it, and change it with ordinary fields or by editing its spec. Both edit the same
// text, and the picture is always drawn from that text. Runs the library in the page.
// All spec text is read and written with text APIs. Nothing typed here is ever parsed as HTML or executed.

import { validateSpec, buildPlan, describePlan, mount } from "/lib/index.js";
import { buildForm } from "/assets/playground-form.js";
import { b64url, fromB64url } from "/lib/share.js";
import { explainJsonError, fixFor, locate, tidy } from "/assets/playground-text.js";

const $ = (id) => document.getElementById(id);
const editor = $("pg-spec");
const select = $("pg-example");
const status = $("pg-status");
const stage = $("pg-stage");
const form = $("pg-form");

const MAX_BYTES = 512 * 1024;
let handle = null;
let timer = null;
let exampleIndex = [];
let drawnWidth = 0;
let lastGood = null; // the last text that made a picture
let drawnControls = ""; // the controls of the picture on show, to know when slider positions can be kept

function setStatus(text, tone = "") {
  status.textContent = text;
  status.className = `pg-status ${tone}`;
}

function clearStage(message) {
  handle?.destroy();
  handle = null;
  const note = document.createElement("p");
  note.className = "msg";
  note.textContent = message;
  stage.replaceChildren(note);
}

const pageTheme = () =>
  document.documentElement.getAttribute("data-theme") ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const parsed = () => {
  try {
    const spec = JSON.parse(editor.value);
    return spec && typeof spec === "object" && !Array.isArray(spec) ? spec : null;
  } catch {
    return null;
  }
};

// ---- problems ----

// Opens the spec and selects the text a problem is about.
function showInText([from, to]) {
  openTab("json");
  editor.focus();
  editor.setSelectionRange(from, to);
  const line = editor.value.slice(0, from).split("\n").length;
  editor.scrollTop = Math.max(0, (line - 6) * parseFloat(getComputedStyle(editor).lineHeight));
}

const MOST_LISTED = 20;

// items: the problems to show. total: how many there are, when that is more.
function listProblems(items, total = items.length) {
  $("pg-trouble").hidden = items.length === 0;
  $("pg-undo").hidden = lastGood === null;
  $("pg-problems").replaceChildren(
    ...items.map(({ text, fix, range }) => {
      const li = document.createElement("li");
      li.append(text);
      const how = document.createElement("span");
      how.className = "fix";
      how.textContent = fix;
      li.append(how);
      if (range) {
        const go = document.createElement("button");
        go.type = "button";
        go.className = "linkish";
        go.textContent = "Show me where";
        go.addEventListener("click", () => showInText(range));
        li.append(go);
      }
      return li;
    }),
  );
  if (total > items.length) {
    const li = document.createElement("li");
    li.textContent = `And ${total - items.length} more.`;
    $("pg-problems").append(li);
  }
}

function fail(problems, summary, total) {
  listProblems(problems, total);
  setStatus(summary, "bad");
  clearStage("The picture comes back when the problem is fixed.");
  $("pg-desc").textContent = "";
  $("pg-ops").textContent = "–";
  $("pg-dots").textContent = "–";
}

// ---- drawing ----

// A chart's words are set in pixels. On a phone a wide canvas would shrink them until nobody can read them, so the
// picture is shown on a narrower one. The spec itself, and what is shared, stay as written.
function shown(spec) {
  const room = stage.clientWidth - 24;
  if (!spec.data || room < 16 || room > spec.canvas.width * 0.75) return spec;
  return { ...spec, canvas: { width: room, height: Math.max(300, Math.round((room * spec.canvas.height) / spec.canvas.width)) } };
}

// from says what changed: "form" leaves the form alone, so the field being typed in keeps its focus.
function render(from = "text") {
  const text = editor.value;
  const bytes = new TextEncoder().encode(text).length;
  $("pg-bytes").textContent = `${bytes.toLocaleString("en-GB")} of ${MAX_BYTES.toLocaleString("en-GB")} bytes`;

  let spec;
  try {
    spec = JSON.parse(text);
  } catch (err) {
    const { line, fix, range } = explainJsonError(text, err.message);
    if (from !== "form") buildForm(form, null);
    return fail([{ text: `Not valid JSON: the text cannot be read at line ${line}.`, fix, range }], "The spec has a typing mistake.");
  }

  const found = validateSpec(spec);
  if (found.length) {
    if (from !== "form") buildForm(form, null);
    return fail(
      // Only the ones that are listed: finding the place of thousands in a long text would freeze the page.
      found.slice(0, MOST_LISTED).map((problem) => ({ text: problem, fix: fixFor(problem), range: locate(text, problem.split(": ")[0]) })),
      `${found.length} ${found.length === 1 ? "problem" : "problems"} to fix.`,
      found.length,
    );
  }
  listProblems([]);
  if (from !== "form") buildForm(form, spec, edit);

  // Slider positions are kept while the spec is edited, unless the sliders themselves changed.
  const controls = JSON.stringify(spec.controls ?? []);
  const values = handle && controls === drawnControls ? handle.values() : {};
  drawnControls = controls;

  if (typeof window.p5 !== "function") {
    return clearStage("p5.js did not load, so the picture cannot be drawn. Check your connection, then reload the page.");
  }
  stage.style.minHeight = `${stage.offsetHeight}px`; // hold the space, so the page does not jump
  handle?.destroy();
  handle = null;
  stage.replaceChildren();
  try {
    handle = mount(stage, shown(spec), { p5: window.p5, values, onChange: facts });
    drawnWidth = stage.clientWidth;
    lastGood = text;
    facts();
    setStatus(spec.controls?.length ? "Valid. Move the controls under the picture, or change it." : "Valid. Change anything and the picture follows.");
  } catch (err) {
    clearStage(`The picture could not be drawn: ${err.message}`);
  }
  requestAnimationFrame(() => (stage.style.minHeight = ""));
  nameThemeButton();
}

// The figures for the picture as it is now, with the controls where they are.
function facts() {
  if (!handle) return;
  const plan = buildPlan(JSON.parse(lastGood), handle.values());
  $("pg-desc").textContent = describePlan(plan);
  $("pg-ops").textContent = plan.ops.length.toLocaleString("en-GB");
  const dots = plan.elements.filter((e) => e.type === "random-dots").reduce((n, e) => n + e.count, 0);
  $("pg-dots").textContent = dots.toLocaleString("en-GB");
}

const themeNow = () => handle?.plan().themeName ?? "light";
function nameThemeButton() {
  $("pg-theme").textContent = themeNow() === "dark" ? "Switch to light" : "Switch to dark";
}

function schedule(from) {
  clearTimeout(timer);
  timer = setTimeout(() => render(from), 220);
}

// Called by the form with a function that changes the spec. rebuild: the change adds or removes fields.
function edit(change, { rebuild = false } = {}) {
  const spec = parsed();
  if (!spec) return;
  change(spec);
  editor.value = tidy(spec);
  if (rebuild) {
    clearTimeout(timer);
    render();
  } else schedule("form");
}

window.addEventListener("resize", () => {
  if (handle && stage.clientWidth !== drawnWidth) schedule("form");
});

// ---- tabs ----

const TABS = ["simple", "json"];
function openTab(name, focus = false) {
  for (const t of TABS) {
    const on = t === name;
    $(`tab-${t}`).setAttribute("aria-selected", String(on));
    $(`tab-${t}`).tabIndex = on ? 0 : -1;
    $(`panel-${t}`).hidden = !on;
    if (on && focus) $(`tab-${t}`).focus();
  }
}
for (const t of TABS) {
  $(`tab-${t}`).addEventListener("click", () => openTab(t));
  $(`tab-${t}`).addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") openTab(TABS[(TABS.indexOf(t) + 1) % 2], true);
    if (e.key === "Home") openTab(TABS[0], true);
    if (e.key === "End") openTab(TABS[1], true);
  });
}

// ---- share links ----

function encodeShare(text) {
  return b64url(new TextEncoder().encode(text));
}

function decodeShare(token) {
  return new TextDecoder().decode(fromB64url(token));
}

// ---- examples ----

async function loadExample(id) {
  const res = await fetch(`/examples/${encodeURIComponent(id)}.json`, { credentials: "omit" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const spec = await res.json();
  // An example that names no theme opens in the one the page is showing.
  if (spec.theme === undefined) spec.theme = pageTheme();
  return tidy(spec);
}

// Puts a new spec in the editor. Slider positions belong to the old picture, so they are dropped.
function open(text) {
  clearTimeout(timer);
  editor.value = text;
  drawnControls = "";
  render();
}

async function start() {
  try {
    const res = await fetch("/examples/index.json", { credentials: "omit" });
    exampleIndex = res.ok ? await res.json() : [];
  } catch {
    exampleIndex = [];
  }
  select.replaceChildren(...exampleIndex.map((e) => new Option(e.title, e.id)));

  const hash = location.hash.replace(/^#/, "");
  let loaded = null;
  try {
    if (hash.startsWith("spec=")) {
      loaded = decodeShare(hash.slice(5));
      select.prepend(new Option("Shared with you", ""));
      select.value = "";
    } else if (hash.startsWith("example=")) {
      const id = hash.slice(8);
      loaded = await loadExample(id);
      select.value = id;
    }
  } catch {
    loaded = null;
  }
  if (!loaded) {
    const first = exampleIndex[0]?.id ?? "hello-circle";
    loaded = await loadExample(first);
    select.querySelector('option[value=""]')?.remove();
    select.value = first;
  }
  shared = select.value === "" ? loaded : null;
  open(loaded);
}
let shared = null; // the spec that came in the link, for Start again

editor.addEventListener("input", () => schedule("text"));

async function openSelected(failure) {
  try {
    if (select.value === "" && shared !== null) open(shared);
    else {
      open(await loadExample(select.value));
      history.replaceState(null, "", `#example=${select.value}`);
    }
  } catch (err) {
    setStatus(`${failure} Check your connection and try again (${err.message}).`, "bad");
  }
}
select.addEventListener("change", () => openSelected("That picture could not be loaded."));
$("pg-reset").addEventListener("click", () => openSelected("The picture could not be loaded again."));

$("pg-undo").addEventListener("click", () => {
  open(lastGood);
  (document.querySelector('[role="tab"][aria-selected="true"]')).focus();
});

$("pg-theme").addEventListener("click", () => {
  const spec = parsed();
  if (!spec || !handle) return setStatus("Fix the problem first, then switch the theme.", "bad");
  const next = themeNow() === "dark" ? "light" : "dark";
  if (typeof spec.theme === "object") {
    handle.set(spec.theme.control, next); // the theme follows a control: move the control
    return nameThemeButton();
  }
  spec.theme = next;
  editor.value = tidy(spec);
  render();
});

$("pg-format").addEventListener("click", () => {
  const spec = parsed();
  if (!spec) return setStatus("Fix the typing mistake first, then tidy the text.", "bad");
  editor.value = tidy(spec);
  render();
});

$("pg-share").addEventListener("click", async () => {
  const hash = `#spec=${encodeShare(editor.value)}`;
  history.replaceState(null, "", hash);
  const url = `${location.origin}${location.pathname}${hash}`;
  try {
    await navigator.clipboard.writeText(url);
    setStatus("Share link copied. It holds the whole spec, with the controls at their starting values.");
  } catch {
    setStatus("The browser did not allow copying. The link is in the address bar: copy it from there.");
  }
});

start().catch((err) => setStatus(`The playground could not start. Reload the page to try again (${err.message}).`, "bad"));
