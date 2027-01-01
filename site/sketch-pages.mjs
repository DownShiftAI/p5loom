// The two sketch galleries, and one page for each sketch: the sketch itself, what it shows, its code, and the credit.

import { code } from "./highlight.mjs";
import { CHALLENGES, SKETCHES } from "./sketches.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SETS = {
  train: { path: "/docs/coding-train.html", label: "Coding Train challenges" },
  maths: { path: "/docs/mathematics.html", label: "Mathematics" },
};
export const pageOf = (s) => `/sketch/${s.id}.html`;
const poster = (s, lazy = true) => `<img src="/assets/posters/${s.id}.webp" width="480" height="${Math.round((480 * s.height) / 640)}" alt=""${lazy ? ' loading="lazy"' : ""}>`;

const gallery = (set) => {
  const groups = [...new Set(SKETCHES.filter((s) => s.set === set).map((s) => s.group))];
  return `<div class="find" hidden>
  <label for="find">Find a sketch</label>
  <input type="text" id="find" autocomplete="off">
  <p role="status" aria-live="polite" id="find-count"></p>
</div>
${groups.map((g) => `<section class="sketch-group">
<h2>${esc(g)}</h2>
<ul class="sketches">
${SKETCHES.filter((s) => s.set === set && s.group === g).map((s) => `  <li data-words="${esc(`${s.title} ${s.summary}`.toLowerCase())}"><a href="${pageOf(s)}">${poster(s)}<strong>${esc(s.title)}</strong></a><p>${esc(s.summary)}</p></li>`).join("\n")}
</ul>
</section>`).join("\n")}`;
};

const count = (set) => SKETCHES.filter((s) => s.set === set).length;

export const GALLERY_PAGES = [
  {
    path: SETS.train.path,
    title: "Coding Train challenges",
    description: `${count("train")} classic coding challenges you can run, play with and read: flocking, fractals, mazes, pendulums, games and more.`,
    modules: ["/assets/gallery.js"],
    wide: true,
    body: `
<h1>Coding Train challenges</h1>
<p class="lede">${count("train")} sketches to run and read. Open one to play with it and see all of its code.</p>
<p>The ideas come from <a href="https://thecodingtrain.com/challenges">The Coding Train</a>, where Daniel Shiffman builds each one on video. The code here was written again for this site, and every page links to the original. Challenges that need a camera, sound, a trained model or another website are left out.</p>
${gallery("train")}
`,
  },
  {
    path: SETS.maths.path,
    title: "Mathematics",
    description: `${count("maths")} ideas from mathematics that move: sine waves, slopes, areas, primes, pi, matrices and complex numbers.`,
    modules: ["/assets/gallery.js"],
    wide: true,
    body: `
<h1>Mathematics</h1>
<p class="lede">${count("maths")} ideas that are easier to see than to read. Open one, move its slider, and watch what changes.</p>
<p>Some pictures here are also specs that you can change without code: <a href="/playground.html#example=sunflower">sunflower seeds</a>, <a href="/playground.html#example=circle-times-tables">times tables</a>, <a href="/playground.html#example=normal-curve">the normal curve</a>, <a href="/playground.html#example=doubling">doubling</a> and <a href="/playground.html#example=pi-dots">pi from dots</a>.</p>
${gallery("maths")}
`,
  },
];

// What a hand can do in this sketch, read from its code.
function toDo(s) {
  const list = [];
  const labels = [...s.source.matchAll(/createElement\("label", "([^"]+)"\)/g)].map((m) => m[1]);
  if (labels.length) list.push(`Move the ${labels.length > 1 ? "sliders" : "slider"} under the picture: ${labels.join(", ")}.`);
  if (/createCheckbox/.test(s.source)) list.push("Use the tick box under the picture.");
  if (/mouseIsPressed|mouseDragged/.test(s.source)) list.push("Press and drag on the picture.");
  else if (/function mousePressed/.test(s.source)) list.push("Click the picture.");
  if (/mouse[XY]/.test(s.source) && !/mouseIsPressed|mouseDragged|function mousePressed/.test(s.source)) list.push("Move the pointer over the picture.");
  if (/function keyPressed|keyIsDown/.test(s.source)) list.push("It uses the keyboard: click the picture first.");
  return list;
}

export const SKETCH_PAGES = SKETCHES.map((s, i) => {
  const set = SETS[s.set];
  const [prev, next] = [SKETCHES[i - 1], SKETCHES[i + 1]].map((o) => (o?.set === s.set ? o : null));
  const ways = toDo(s);
  return {
    path: pageOf(s),
    title: s.title,
    description: s.summary.length > 190 ? `${s.summary.slice(0, 187)}...` : s.summary,
    image: `/assets/posters/${s.id}.webp`,
    modules: ["/assets/gallery.js"],
    body: `
<p class="back"><a href="${set.path}">${esc(set.label)}</a></p>
<h1>${esc(s.title)}</h1>
<div class="sketch-page">
  <div>
    <div class="sketch-stage${s.controls ? ` with-${Math.min(3, s.controls)}` : ""}${s.height === 400 ? "" : " tall"}" data-run="${s.id}" data-title="${esc(s.title)}">${poster(s, false)}</div>
    <p class="sketch-buttons" hidden><button type="button" data-do="toggle">Run</button> <button type="button" data-do="again" class="line">Start again</button></p>
  </div>
  <div class="words">
    <p class="lede">${esc(s.summary)}</p>
${ways.length ? `    <h2>Try it</h2>\n    <ul>${ways.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>\n` : ""}${s.challenge ? `    <p class="credit">After <a href="${CHALLENGES}${s.challenge}">a Coding Train challenge</a> by Daniel Shiffman. Watch the video there to see it built step by step.</p>\n` : ""}  </div>
</div>
<h2 id="code">The code</h2>
<p>This is all of it. Paste it into the <a href="https://editor.p5js.org">p5.js editor</a> to change it, or <a href="/docs/code-mode.html">run it on your own page</a>.</p>
${code(s.source, "js")}
<nav class="turn" aria-label="Next and previous sketch">
  ${prev ? `<a href="${pageOf(prev)}" rel="prev"><span>Previous</span> ${esc(prev.title)}</a>` : ""}
  ${next ? `<a href="${pageOf(next)}" rel="next"><span>Next</span> ${esc(next.title)}</a>` : ""}
</nav>
`,
  };
});
