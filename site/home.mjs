// The home page. The opening shows the whole idea in one picture: the words of a request, and the thread that runs from
// each of them into the line it became. site.js draws the threads (see "loom" there); without it the words stay
// underlined in the colour of their line. Numbers come from the library, never typed in here.

import { ONLINE_CLAUDE_CODE } from "./setup.mjs";
import { esc } from "./html.mjs";
import { readFileSync } from "node:fs";
import { MAX_SPEC_BYTES } from "../src/policy.js";
import { code } from "./highlight.mjs";

const live = (id, label, extra = "") =>
  `<div class="live" data-demo="${id}" data-follow-theme data-fit${extra} role="group" aria-label="${esc(label)}"></div>`;

const circle = JSON.parse(readFileSync(new URL("../examples/hello-circle.json", import.meta.url), "utf8"));
const circleSpec = `{
  "version": ${circle.version},
  "seed": ${circle.seed},
  "canvas": ${JSON.stringify(circle.canvas).replace(/([:,{])/g, "$1 ").replace(/}$/, " }")},
  "elements": [
    ${circle.elements.map((e) => JSON.stringify(e).replace(/([:,{])/g, "$1 ").replace(/}$/, " }").replace(' "r"', '\n      "r"')).join(",\n    ")}
  ]
}`;

export const HOME = {
  path: "/",
  title: "Overview",
  description: "Describe a chart or a drawing in plain words. p5loom draws it, with sliders you can move to see what changes.",
  demos: true,
  body: `
<section class="hero" aria-labelledby="hero-title">
  <h1 id="hero-title">Describe a picture. <span>Then move it.</span></h1>
  <div class="intro">
    <p class="lede">Ask your AI app for a chart or a drawing in plain words. p5loom draws it. Open it in the playground to move its sliders and see what changes.</p>
    <p class="actions"><a class="btn" href="/playground.html">Try the playground</a> <a class="btn line" href="/docs/mcp.html">Connect your AI app</a></p>
  </div>
  <div class="loom" data-loom>
    <blockquote class="request">
      <p>Show how <span class="spool s4">hot chai,</span> <span class="spool s3">warm water</span> <span class="spool s2">and cold lassi</span> reach room temperature.</p>
    </blockquote>
    ${live("cooling-drinks", "A chart of chai, water and lassi reaching room temperature, with a slider for time.")}
  </div>
</section>

<section class="row" aria-labelledby="move-title">
  <div class="words">
    <h2 id="move-title">Move one thing and watch the rest</h2>
    <p>Slide the Moon across the Sun. Then make the Moon a little smaller: it no longer covers the Sun, and a bright ring is left. That is an annular eclipse.</p>
    <p><a href="/playground.html#example=eclipse">Open the eclipse in the playground</a></p>
  </div>
  ${live("eclipse", "The Moon in front of the Sun, with sliders for its place and size.")}
</section>

<section class="row flip" aria-labelledby="compare-title">
  <div class="words">
    <h2 id="compare-title">Compare ideas on one chart</h2>
    <p>Add sine waves together and the curve turns into a square wave. Switch each line on or off to see what the extra waves do. Every line keeps its colour and carries its own name.</p>
    <p><a href="/playground.html#example=square-wave">Open the waves in the playground</a></p>
  </div>
  ${live("square-wave", "One, three and nine sine waves added together, with a switch for each line.")}
</section>

<section class="row top-aligned" aria-labelledby="ai-title">
  <div class="words">
    <h2 id="ai-title">Use it from your AI app</h2>
    <p>p5loom has an MCP server, the standard way to give an AI app a new tool. Use it online with nothing to install, or run it on your own computer. Both are free.</p>
    <p><a href="/docs/mcp.html">Set it up for Claude, Cursor or VS Code</a></p>
  </div>
  <ol class="steps">
    <li><strong>Connect it once.</strong> In Claude Code it is one line:
      ${code(ONLINE_CLAUDE_CODE)}</li>
    <li><strong>Ask for a picture.</strong> The AI app writes a short description called a spec. p5loom checks it and lists any mistakes, so the app can correct them.</li>
    <li><strong>Get it back and move it.</strong> The picture comes back as an SVG image. Put the spec in the <a href="/playground.html">playground</a> to use its sliders.</li>
  </ol>
</section>

<section class="row flip top-aligned" aria-labelledby="spec-title">
  <div class="words">
    <h2 id="spec-title">A picture is a few lines of text</h2>
    <p>This is a whole spec and the picture it makes. You can save it, share it in a link, or change it by hand.</p>
    <ul class="facts">
      <li><strong>It cannot run code.</strong> A spec is checked before anything is drawn. Scripts are refused, and so is anything over ${MAX_SPEC_BYTES / 1024} KB.</li>
      <li><strong>It is the same every time.</strong> Random dots follow a seed number, so a saved spec is a saved picture.</li>
      <li><strong>It can be read aloud.</strong> Every picture has a text description that says what is drawn.</li>
      <li><strong>It works in light and dark.</strong> A spec names colours, and each theme supplies readable ones.</li>
    </ul>
  </div>
  <div class="spec-pair">
    ${code(circleSpec, "json")}
    ${live("hello-circle", "One circle, drawn from the spec beside it.")}
  </div>
</section>

<section class="paths" aria-labelledby="next-title">
  <h2 id="next-title">Where to go next</h2>
  <div>
    <h3>To learn or teach</h3>
    <ul>
      <li><a href="/docs/examples.html">Examples</a> to open and change</li>
      <li><a href="/docs/coding-train.html">Coding Train challenges</a> to run and read</li>
      <li><a href="/docs/mathematics.html">Mathematics</a> that moves</li>
      <li><a href="/playground.html">Playground</a>, where you can edit without writing JSON</li>
      <li><a href="/docs/charts.html">Charts</a> from your own numbers</li>
    </ul>
  </div>
  <div>
    <h3>To build with it</h3>
    <ul>
      <li><a href="/docs/getting-started.html">Getting started</a>: a picture on your page</li>
      <li><a href="/docs/spec.html">Spec reference</a>: every field and its limits</li>
      <li><a href="/docs/integrations.html">Web component, React and Vue</a></li>
      <li><a href="/docs/markdown.html">Markdown, for docs and READMEs</a></li>
      <li><a href="/docs/security.html">Security model</a>, before you accept specs from others</li>
    </ul>
  </div>
</section>
`,
};
