// Site behaviour: the light and dark switch, the phone menu, live pictures, and the threads on the home page.
//   data-follow-theme   the picture takes the page's theme (so does any spec that names none)
//   data-fit            the canvas is made as wide as its place on the page, so lines are sharp and words readable
//   data-share          control values are kept in the address bar
// Loaded as a module from the same origin.

import { mount } from "/lib/index.js";

const root = document.documentElement;
const THEME_KEY = "p5loom-theme";
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

function chosenTheme() {
  const attr = root.getAttribute("data-theme"); // set by theme-choice.js or by the button
  return attr === "light" || attr === "dark" ? attr : null;
}

// The theme the page is showing right now: the reader's choice, else the system setting.
const effectiveTheme = () => chosenTheme() ?? (systemDark.matches ? "dark" : "light");

// ---- live pictures ----

const specs = new Map(); // element -> the spec as fetched
const handles = new Map(); // element -> { handle, width }

function say(el, text) {
  const note = document.createElement("p");
  note.className = "msg";
  note.textContent = text;
  el.replaceChildren(note);
}

// The same spec on a canvas as wide as its place on the page. Positions are fractions, so nothing else changes.
function fitted(el, spec) {
  if (!el.hasAttribute("data-fit")) return spec;
  const width = Math.round(el.clientWidth);
  if (width < 16) return spec;
  const ratio = spec.canvas.height / spec.canvas.width;
  return { ...spec, canvas: { width, height: Math.round(Math.max(width * ratio, Math.min(300, spec.canvas.height))) } };
}

function draw(el, values) {
  let spec = fitted(el, specs.get(el));
  if (el.hasAttribute("data-follow-theme") || spec.theme === undefined) spec = { ...spec, theme: effectiveTheme() };
  const old = handles.get(el);
  // The old picture's height is held while it is replaced, so the page does not jump.
  el.style.minHeight = old ? `${el.offsetHeight}px` : "";
  old?.handle.destroy();
  el.replaceChildren();
  const handle = mount(el, spec, { p5: window.p5, shareKey: el.getAttribute("data-share") ?? undefined, values });
  handles.set(el, { handle, width: el.clientWidth });
  el.style.minHeight = "";
  el.dispatchEvent(new Event("drawn"));
  return handle;
}

async function drawDemo(el) {
  const id = el.getAttribute("data-demo");
  if (!/^[a-z0-9-]{1,64}$/.test(id)) return say(el, "This picture's name is not valid.");
  if (typeof window.p5 !== "function") {
    return say(el, "This picture needs p5.js, which did not load. Check your connection, then reload the page.");
  }
  try {
    const res = await fetch(`/examples/${id}.json`, { credentials: "omit" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    specs.set(el, await res.json());
    draw(el);
  } catch (err) {
    say(el, `This picture could not be drawn: ${err.message}`);
  }
}

// Redraws the pictures that a change of theme or width affects, keeping where the reader left the sliders.
function redraw(affected) {
  for (const [el, { handle, width }] of handles) if (affected(el, width)) draw(el, handle.values());
}

const redrawFollowing = () => redraw((el) => el.hasAttribute("data-follow-theme") || specs.get(el).theme === undefined);

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => redraw((el, width) => el.hasAttribute("data-fit") && el.clientWidth !== width), 150);
});

// ---- the light and dark switch ----

document.getElementById("theme-toggle")?.addEventListener("click", () => {
  const next = effectiveTheme() === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  redrawFollowing();
});

// With no saved choice, a change of system setting changes the pictures too.
systemDark.addEventListener?.("change", () => {
  if (!chosenTheme()) redrawFollowing();
});

// ---- the phone menu: Escape, or a press anywhere else, closes it ----

const menu = document.querySelector("details.menu");
if (menu) {
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary").focus();
  });
  document.addEventListener("click", (e) => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
}

// ---- the loom: a thread from each word of the request to the line it became ----

const SVG = "http://www.w3.org/2000/svg";

function setUpLoom(loom) {
  const stage = loom.querySelector("[data-demo]");
  const spools = [...loom.querySelectorAll(".spool")];
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "threads");
  svg.setAttribute("aria-hidden", "true");
  loom.appendChild(svg);

  function thread() {
    const canvas = stage.querySelector("canvas");
    const entry = handles.get(stage);
    if (!canvas || !entry) return;
    const box = loom.getBoundingClientRect();
    const at = canvas.getBoundingClientRect();
    const plan = entry.handle.plan();
    const scale = at.width / plan.width;
    const starts = plan.ops.filter((o) => o.op === "line" && o.halo).map((o) => o.points[0]);
    const beside = at.top < loom.querySelector(".request").getBoundingClientRect().bottom - 40;
    const paths = spools.map((spool, i) => {
      const word = spool.getBoundingClientRect();
      const [left, right] = [word.left - box.left, word.right - box.left];
      const y = (word.top + word.bottom) / 2 - box.top + parseFloat(getComputedStyle(spool).fontSize) * 0.52;
      const x2 = at.left - box.left + starts[i][0] * scale;
      const y2 = at.top - box.top + starts[i][1] * scale;
      if (beside) {
        // Side by side: along under the word, across the gap, and into the chart.
        const edge = at.left - box.left;
        const bend = Math.max(right + 8, edge - 130);
        const mid = (bend + edge + 24) / 2;
        return `M${left} ${y}H${bend}C${mid} ${y} ${mid} ${y2} ${edge + 24} ${y2}H${x2}`;
      }
      // One above the other: back to the margin, down beside the words, and into the chart. The tracks cross on the way.
      const track = -i * 5;
      const r = 7;
      return `M${right} ${y}H${track + r}Q${track} ${y} ${track} ${y + r}V${y2 - r}Q${track} ${y2} ${track + r} ${y2}H${x2}`;
    });
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    // Each thread lies on a strip of the ground colour, so where two cross one passes over the other.
    svg.replaceChildren(
      ...paths.flatMap((d, i) =>
        ["under", spools[i].className.replace("spool", "over")].map((name) => {
          const p = document.createElementNS(SVG, "path");
          p.setAttribute("d", d);
          p.setAttribute("class", name);
          p.setAttribute("pathLength", "1");
          return p;
        }),
      ),
    );
    loom.classList.add("threaded");
  }

  // The opening, once: the threads run in, then time passes and the lines are woven. Any touch of the slider ends it.
  function open() {
    if (calm.matches || document.hidden) return;
    const { handle } = handles.get(stage);
    const [id, to] = Object.entries(handle.values())[0];
    const live = stage.querySelector('[role="status"]');
    live?.setAttribute("aria-live", "off"); // the opening is not the reader's change, so it is not announced
    handle.set(id, 0.1);
    svg.classList.add("run");
    let began = null;
    let stopped = false;
    const finish = () => {
      stopped = true;
      svg.classList.remove("run");
      setTimeout(() => {
        live?.replaceChildren();
        live?.setAttribute("aria-live", "polite");
      }, 600);
    };
    const slider = stage.querySelector("input");
    for (const type of ["pointerdown", "input"]) slider.addEventListener(type, () => stopped || finish(), { once: true });
    const step = (now) => {
      if (stopped) return;
      const current = handles.get(stage).handle;
      if (current !== handle) {
        current.set(id, to); // redrawn half way, by a change of theme or width: go straight to the end
        return finish();
      }
      began ??= now + 900;
      const p = Math.min(1, Math.max(0, (now - began) / 1500));
      if (p > 0) handle.set(id, 0.1 + (to - 0.1) * (1 - (1 - p) ** 2));
      if (p < 1) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  }

  let first = true;
  stage.addEventListener("drawn", () => {
    // p5 makes its canvas a moment after mount returns.
    const ready = () => {
      if (!stage.querySelector("canvas")) return requestAnimationFrame(ready);
      thread();
      if (first) open();
      first = false;
    };
    ready();
  });
  document.fonts?.ready.then(thread);
  new ResizeObserver(thread).observe(loom);
}

const loom = document.querySelector("[data-loom]");
if (loom) setUpLoom(loom);

// Draw one after another: each one creates a p5 instance, and a burst of them stalls a phone.
for (const el of document.querySelectorAll("[data-demo]")) await drawDemo(el);
