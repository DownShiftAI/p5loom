// The pages added with controls, charts, integrations, code mode and the MCP server. Tool and resource lists are read
// from the server's own registries, so the pages always match what a client sees.

import { esc } from "./html.mjs";
import { TOOLS } from "../src/mcp/tools.js";
import { PROMPTS } from "../src/mcp/prompts.js";
import { listResources } from "../src/mcp/resources.js";
import { SKETCHES } from "./sketches.mjs";
import { CONTROL_TYPES, MAX_CONTROLS } from "../src/controls.js";
import { CHART_TYPES, MAX_TABLES, MAX_ROWS } from "../src/chart.js";
import { SKETCH_MAX_BYTES } from "../src/sketch.js";
import { MAX_PICTURES, blockHtml } from "../src/markdown.js";
import { code } from "./highlight.mjs";
import { conversation, numbersToHeights, sandbox } from "./motion.mjs";
import { APPS, ASK_AI, PLUGIN, RUN, P5_TAG, ONLINE, ONLINE_APPS } from "./setup.mjs";

// A demo with a share key brings its own Theme control, so it does not follow the page.
const demo = (id, caption, share) =>
  `<figure class="demo"><div class="demo-stage" data-demo="${id}" data-fit${share ? ` data-share="${share}"` : " data-follow-theme"} role="group" aria-label="${esc(caption)}"></div><figcaption>${esc(caption)}</figcaption></figure>`;

const controlsSpec = `{
  "version": 1,
  "seed": 7,
  "canvas": { "width": 640, "height": 400 },
  "controls": [
    { "id": "dots", "type": "slider", "label": "Stars", "min": 10, "max": 600, "step": 10, "value": 200 },
    { "id": "horizon", "type": "toggle", "label": "Show the horizon", "value": true },
    { "id": "tint", "type": "select", "label": "Star colour", "options": ["accent", "muted", "fg"], "value": "muted" }
  ],
  "elements": [
    { "type": "random-dots", "count": { "control": "dots" }, "fill": { "control": "tint" }, "radius": [0.6, 1.8] },
    { "type": "line", "points": [[0, 0.8], [1, 0.8]], "stroke": "accent", "weight": 1.5, "when": "horizon" }
  ]
}`;

const barSpec = `{
  "version": 1,
  "seed": 1,
  "canvas": { "width": 640, "height": 400 },
  "data": {
    "sales": [
      { "month": "Jan", "revenue": 120 },
      { "month": "Feb", "revenue": 180 },
      { "month": "Mar", "revenue": 150 }
    ]
  },
  "elements": [
    { "type": "axes", "table": "sales", "x": "month", "y": "revenue" },
    { "type": "bars", "table": "sales", "x": "month", "y": "revenue", "fill": "accent" }
  ]
}`;

const httpOpen = `${RUN} --http 7340
# open: no token, 127.0.0.1 only. Point a local client at http://127.0.0.1:7340/mcp`;

const httpToken = `export P5LOOM_MCP_TOKEN="$(${RUN} --new-token)"
${RUN} --http 7340 --host 0.0.0.0
# every request now needs: Authorization: Bearer <that token>`;

const multiToken = `P5LOOM_MCP_TOKENS="ci=<token-a>,laptop=<token-b>" ${RUN} --http 7340 --host 0.0.0.0 --rate 60 --burst 10`;

const reactSample = `import React from "react";
import { p5LoomComponent } from "p5loom/react";

const P5Loom = p5LoomComponent(React);

export function Revenue({ spec, dots, onChange }) {
  return <P5Loom spec={spec} values={{ dots }} onChange={onChange} />;
}`;

const vueSample = `<script setup>
import { h, defineComponent } from "vue";
import { p5LoomVueComponent } from "p5loom/vue";

const P5Loom = p5LoomVueComponent({ h, defineComponent });
</script>

<template>
  <P5Loom :spec="spec" :values="{ dots: 300 }" @change="save" />
</template>`;

const elementSample = `${P5_TAG}
<script type="module">
  import { defineP5Loom } from "/lib/element.js";
  defineP5Loom();
</script>

<p5-loom src="/examples/bar-chart.json" share-key="revenue"></p5-loom>`;

const sketchSample = `function setup() {
  createCanvas(320, 180);
  noStroke();
}

function draw() {
  background(0);
  fill(255, 176, 32);
  circle(mouseX, height / 2, 60);
}`;

export const CONTROLS_PAGE = {
  path: "/docs/controls.html",
  title: "Controls",
  description: "Sliders, toggles and selects in a p5loom spec, bound to the fields they change. The state can live in the URL.",
  demos: true,
  modules: [],
  body: `
<h1>Controls</h1>
<p class="lede">A spec can declare controls: a slider, a toggle or a select. The library draws the inputs next to the picture and redraws when one changes. Inputs are ordinary labelled form controls, so they work with a keyboard, and every change is announced to a screen reader once the reader stops moving.</p>

<h2>Try it</h2>
<p class="sub">Move the slider, switch the horizon. The link updates.</p>
${demo("controls-demo", "A sunrise with a seed, a star count, a star colour, a theme and a horizon toggle.", "controls-demo")}

<h2>Declare a control</h2>
${code(controlsSpec)}
<table>
  <thead><tr><th>Type</th><th>Fields</th><th>Value</th></tr></thead>
  <tbody>
    <tr><td><code>slider</code></td><td><code>min</code>, <code>max</code>, <code>step</code>, <code>value</code></td><td>A number from min to max, snapped to the step.</td></tr>
    <tr><td><code>toggle</code></td><td><code>value</code></td><td><code>true</code> or <code>false</code>.</td></tr>
    <tr><td><code>select</code></td><td><code>options</code> (2 to 12 strings), <code>value</code></td><td>One of the options.</td></tr>
  </tbody>
</table>
<p>Every control has an <code>id</code> (lowercase letters, digits and hyphens), a <code>label</code> of up to 80 characters, and a type from ${CONTROL_TYPES.map((t) => `<code>${t}</code>`).join(", ")}. A spec can hold up to ${MAX_CONTROLS}.</p>

<h2>Bind a field</h2>
<p>A field follows a control by naming it: <code>{ "control": "id" }</code>. The control's whole range must fit the field, so a coordinate can only follow a slider that runs inside 0 to 1. The validator says so when it does not.</p>
<table>
  <thead><tr><th>Field</th><th>Follows</th></tr></thead>
  <tbody>
    <tr><td><code>x</code>, <code>y</code>, <code>w</code>, <code>h</code>, <code>r</code></td><td>a slider inside 0 to 1 (<code>r</code> on a scatter is pixels, up to 100)</td></tr>
    <tr><td><code>weight</code></td><td>a slider inside 0 to 64</td></tr>
    <tr><td><code>count</code></td><td>a whole-number slider with a minimum of 1</td></tr>
    <tr><td><code>seed</code></td><td>a whole-number slider from 0 to 4294967295</td></tr>
    <tr><td><code>fill</code>, <code>stroke</code></td><td>a select whose options are all theme tokens</td></tr>
    <tr><td><code>theme</code></td><td>a select whose options are <code>light</code> and <code>dark</code></td></tr>
    <tr><td><code>when</code> on an element</td><td>a toggle: the element is hidden while it is off</td></tr>
  </tbody>
</table>

<h2>Share the state</h2>
<p class="sub">A link that reproduces this picture.</p>
<p>Pass a <code>shareKey</code> to <code>mount</code> (or a <code>share-key</code> attribute) and the values that differ from the defaults are written to the address bar as one parameter, <code>p5loom-&lt;key&gt;</code>. Opening that link draws the same picture. A hand-edited value is checked against the control's range and step, so a link can never set a value the spec would refuse.</p>

<h2>From code</h2>
${code(`import { mount } from "p5loom";

const handle = mount(element, spec, {
  p5,
  shareKey: "revenue",                       // optional: put the values in the address bar
  onChange: (values, id) => save(values),    // optional
});
handle.set("dots", 400);                     // moves the slider, redraws, announces, updates the link
handle.values();                             // { dots: 400, horizon: true, tint: "muted" }
handle.plan();                               // the drawing plan for the current values
handle.destroy();`)}
<p>Each change also dispatches a <code>p5loom-change</code> event on the picture, with the values as its detail.</p>

<h2>Keep it reproducible</h2>
<p>The picture is a function of the spec and the control values, and nothing else. Values are snapped to the step and clamped to the range. Two readers with the same spec and values see the same picture, and an AI client can reproduce any state a person left the page in.</p>
`,
};

export const CHARTS_PAGE = {
  path: "/docs/charts.html",
  title: "Charts",
  description: "Data tables, bars, points, paths, axes, text and legends in p5loom, with band, linear and log scales computed from the data.",
  demos: true,
  body: `
<h1>Charts</h1>
<p class="lede">A chart is described by its numbers and the names of its fields. The library works out the scales, the ticks and the positions, so a chart is a table and a few elements that read from it, not a list of hand-placed coordinates.</p>

${numbersToHeights}

<h2>Bars from a table</h2>
<p class="sub">Zero baseline by default.</p>
${demo("bar-chart", "Six months of revenue, drawn as bars on a band x axis and a linear y axis from zero.")}
${code(barSpec)}

<h2>Scales</h2>
<table>
  <thead><tr><th>Scale</th><th>For</th><th>What it does</th></tr></thead>
  <tbody>
    <tr><td><code>band</code></td><td>text categories (the default x of bars)</td><td>Each category gets its own slot, in the order it first appears.</td></tr>
    <tr><td><code>linear</code></td><td>numbers (the default y)</td><td>Nice steps (1, 2 or 5 times a power of ten). Starts at zero unless <code>"zero": false</code>.</td></tr>
    <tr><td><code>log</code></td><td>numbers above zero that span powers of ten</td><td>Whole powers of ten. Set with <code>xScale</code> or <code>yScale</code>.</td></tr>
  </tbody>
</table>
${demo("log-scatter", "Visits against time on a log x axis, with points, a path and a legend.")}

<h2>Elements</h2>
<table>
  <thead><tr><th>Element</th><th>Reads</th><th>Draws</th></tr></thead>
  <tbody>
    <tr><td><code>axes</code></td><td><code>table</code>, <code>x</code>, <code>y</code></td><td>Axis lines, ticks, tick labels, field names as titles, optional grid.</td></tr>
    <tr><td><code>bars</code></td><td><code>table</code>, <code>x</code>, <code>y</code></td><td>One bar per row from the baseline.</td></tr>
    <tr><td><code>points</code></td><td><code>table</code>, <code>x</code>, <code>y</code></td><td>One dot per row. <code>r</code> in pixels.</td></tr>
    <tr><td><code>path</code></td><td><code>table</code>, <code>x</code>, <code>y</code></td><td>A polyline through the rows, in x order.</td></tr>
    <tr><td><code>text</code></td><td><code>text</code>, <code>x</code>, <code>y</code></td><td>A label, with <code>size</code>, <code>fill</code> and <code>align</code>.</td></tr>
    <tr><td><code>legend</code></td><td><code>items</code></td><td>Swatches and labels, one per item, up to 8.</td></tr>
  </tbody>
</table>
<p>Optional on every table element: <code>frame</code> (where the plot sits, as four fractions of the canvas), <code>xScale</code>, <code>yScale</code>, <code>zero</code>, and <code>fill</code> or <code>stroke</code> as a theme token.</p>
<p>Elements with the same <code>frame</code> are one chart: they share one x scale and one y scale, so two series can be compared. Give series of very different sizes separate frames. Hiding a series with a toggle leaves the axes where they are.</p>
<p><code>heading</code> on <code>axes</code> draws a title and makes room for it. <code>label</code> on <code>path</code> names a line at its end, so colour is never the only clue.</p>
${demo("multi-line", "Three made-up series on one scale, each named at the end of its line.")}

<h2>Limits</h2>
<p>Up to ${MAX_TABLES} tables, each of up to ${MAX_ROWS} rows, with up to 8 fields per row. A field holds a number or a line of text up to 60 characters. A table that does not match its element (a missing field, text on a log axis, a value of zero on a log axis) is refused with the row that caused it.</p>
`,
};

export const INTEGRATIONS_PAGE = {
  path: "/docs/integrations.html",
  title: "Integrations",
  description: "Use p5loom as a web component, or from React or Vue, without changing how the picture is described.",
  demos: true,
  modules: ["/assets/integrations.js"],
  body: `
<h1>Integrations</h1>
<p class="lede">The picture is the same whatever draws it: a spec, mounted. p5loom ships a web component for any page, and small wrappers for React and Vue. Each wrapper takes the framework as an argument, so the library itself has no dependency on any of them.</p>

<h2>Web component</h2>
<p class="sub">Any page, no framework.</p>
<p>Define the element once, then use it like an image. <code>src</code> fetches a spec; <code>spec</code> takes one inline.</p>
${code(elementSample)}
<figure class="demo">
  <div class="demo-stage live-element" role="group" aria-label="A p5-loom element drawing the bar chart from its src attribute.">
    <p5-loom src="/examples/bar-chart.json" share-key="bar"></p5-loom>
  </div>
  <figcaption>The element above, drawing the bar chart from its src attribute.</figcaption>
</figure>

<h2>React</h2>
${code(reactSample)}
<p>The picture is drawn after the component mounts, never during server rendering. A new spec remounts it. New values are applied with <code>set</code>, so a slider drag does not rebuild the picture.</p>

<h2>Vue 3</h2>
${code(vueSample)}
<p>Changing <code>spec</code> remounts the picture. Changing <code>values</code> applies them. <code>@change</code> receives the values after every change.</p>

<h2>Import paths</h2>
${code(`import { mount } from "p5loom";
import { defineP5Loom } from "p5loom/element";
import { p5LoomComponent } from "p5loom/react";
import { p5LoomVueComponent } from "p5loom/vue";`)}
`,
};

const markdownSpec = `{
  "version": 1,
  "seed": 1,
  "canvas": { "width": 640, "height": 360 },
  "data": {
    "visits": [
      { "day": "Mon", "people": 42 },
      { "day": "Tue", "people": 58 },
      { "day": "Wed", "people": 51 },
      { "day": "Thu", "people": 73 },
      { "day": "Fri", "people": 96 }
    ]
  },
  "elements": [
    { "type": "axes", "table": "visits",
      "x": "day", "y": "people", "grid": true },
    { "type": "bars", "table": "visits",
      "x": "day", "y": "people", "fill": "accent" }
  ]
}`;
const markdownCaption = "Friday is the busiest day (made-up numbers)";

export const MARKDOWN_PAGE = {
  path: "/docs/markdown.html",
  title: "Markdown",
  description: "Write a p5loom block in Markdown and get a picture: with markdown-it, remark, in the browser, or as SVG files for GitHub.",
  body: `
<h1>Markdown</h1>
<p class="lede">Put a spec in a code block, and name the block <code>p5loom</code>. Your page shows the picture instead of the code.</p>

<h2>Write a block</h2>
<p class="sub">The words after p5loom are the caption.</p>
${code(`## Visits this week

\`\`\`p5loom ${markdownCaption}
${markdownSpec}
\`\`\``)}
<p>It becomes this:</p>
<div class="demo">${blockHtml(markdownSpec, markdownCaption)}</div>
<p>If the spec has a mistake, the page lists what is wrong in the picture's place. The rest of the page is not affected.</p>

<h2>In a GitHub README</h2>
<p class="sub">Also for GitLab, npm, and any place where you can't add a plugin.</p>
<p>These sites do not know p5loom, so turn the blocks into SVG files first. Write your text in one file and let the command make the other:</p>
${code(`npx -y -p github:DownShiftAI/p5loom p5loom-md README.src.md -o README.md`)}
<p>It writes <code>README.md</code>, and the pictures in <code>README-images</code> beside it. Commit both. The source file is never changed, and if a block has a mistake nothing is written.</p>

<h2>markdown-it</h2>
<p class="sub">Also VitePress and Eleventy, which are built on it.</p>
${code(`import MarkdownIt from "markdown-it";
import { markdownItP5Loom } from "p5loom/markdown";

const html = new MarkdownIt().use(markdownItP5Loom).render(text);`)}

<h2>remark</h2>
${code(`import { remark } from "remark";
import remarkHtml from "remark-html";
import { remarkP5Loom } from "p5loom/markdown";

const html = String(await remark().use(remarkP5Loom).use(remarkHtml, { sanitize: false }).process(text));`)}
<p>The picture is HTML, so later steps must let HTML through. <code>sanitize: false</code> does that, and it lets through any other HTML in the text too. Use it only for text you trust, or clean the text before this step.</p>

<h2>In the browser</h2>
<p class="sub">For Markdown that is already HTML. Here the sliders work too.</p>
${code(`import { drawCodeBlocks } from "p5loom/markdown";

drawCodeBlocks(document.querySelector("article"), { p5: window.p5 });`)}
<p>It looks for <code>&lt;code class="language-p5loom"&gt;</code>, which most Markdown tools write. Leave out <code>p5</code> to get still pictures without loading p5.js.</p>

<h2>Good to know</h2>
<ul>
  <li>Except in the browser with p5.js, pictures are still: a slider shows its starting value.</li>
  <li>A page draws up to ${MAX_PICTURES} pictures. Blocks after that stay as code.</li>
  <li>For <code>p5loom-md</code>, a block inside a list must start at most three spaces in.</li>
  <li>A picture uses the spec's own theme. It does not follow a reader's dark mode.</li>
  <li>Add <code>p5loom/styles.css</code> so wide pictures shrink on phones.</li>
</ul>
`,
};

export const CODE_MODE_PAGE = {
  path: "/docs/code-mode.html",
  title: "Code mode",
  description: "Run a p5.js sketch you wrote, inside a sandboxed frame with no network and a strict content policy.",
  demos: false, // p5.js runs inside the sketch frames, not on this page
  modules: ["/assets/sketch-demo.js"],
  body: `
<h1>Code mode</h1>
<p class="lede">A spec is data. Sometimes a picture needs a program: an animation, a simulation, a sketch you wrote by hand. Code mode runs a p5.js sketch in a sandboxed frame, so the page that hosts it stays in control.</p>

<h2>Try it</h2>
<p class="sub">Move the pointer over the frame.</p>
<figure class="demo">
  <div class="demo-stage" data-sketch="rings" role="group" aria-label="A p5.js sketch running in a sandboxed frame. A circle follows the pointer."></div>
  <figcaption>A sketch in a sandboxed frame. It follows the pointer inside the frame only.</figcaption>
</figure>
${code(sketchSample)}

<p>There are many more in the <a href="/docs/coding-train.html">Coding Train challenges</a> and <a href="/docs/mathematics.html">mathematics</a>.</p>

<h2>What the frame cannot do</h2>
${sandbox}
<ul>
  <li>It has an opaque origin: <code>sandbox="allow-scripts"</code> and nothing else. It cannot read the host page, its cookies or storage.</li>
  <li>It makes no network requests (<code>connect-src 'none'</code>), opens no popups, and submits no forms.</li>
  <li>Scripts come only from the pinned p5.js build and from the sketch's own file.</li>
  <li>The text <code>&lt;/script</code> is refused in the sketch, so the sketch cannot end its own script early.</li>
  <li>The sketch is limited to ${Math.round(SKETCH_MAX_BYTES / 1024)} KB.</li>
</ul>

<h2>Use it for code you wrote</h2>
<p class="sub">Not for visitors' code.</p>
<p>The sandbox protects the page that hosts a sketch. It does not protect against a sketch that loops forever, which freezes its own frame and nothing else. Run code mode for sketches the page's author wrote. Do not run code that a visitor typed in, unless you have decided that is a product you want to run.</p>
`,
};

export const MCP_PAGE = {
  path: "/docs/mcp.html",
  title: "Connect an AI app",
  description: "Connect p5loom to Claude, Cursor, VS Code or any MCP client: online with one address and nothing to install, or on your own computer.",
  body: `
<h1>Connect an AI app</h1>
<p class="lede">Add p5loom to Claude, Cursor, VS Code or any other app that supports MCP, the Model Context Protocol. Then ask for a picture in plain words.</p>
${conversation}

<h2>Let your AI app do it</h2>
<p>If your app can read web pages and change files, paste this. The page it reads is <a href="/llms.txt">a short guide written for AI apps</a>.</p>
${code(ASK_AI, "text")}

<h2>Online: nothing to install</h2>
<p>p5loom runs at this address, free and with no account. Give it to any app that takes a remote MCP server:</p>
${code(ONLINE, "text")}
${ONLINE_APPS.map((a) => `<h3 id="${a.id}">${a.name}</h3>
<p>${a.where}</p>
${code(a.sample, a.lang)}`).join("\n")}
<h3 id="online-limits">What to know first</h3>
<ul>
  <li><strong>Your data leaves your computer.</strong> The spec, with the numbers in it, is sent to our server to be drawn. It is not saved. Our log keeps the time, the tool's name, whether it worked and how long it took, never your data. For private numbers, run p5loom on your own computer, as below.</li>
  <li><strong>It is shared.</strong> Each address may ask about 60 times a minute, and a picture may have up to 10,000 shapes. On your own computer the limit is 200,000.</li>
  <li><strong>It comes with no promise of being up.</strong> Do not build something important on it. Run your own copy for that.</li>
</ul>

<h2>On your own computer</h2>
<p>Nothing you draw leaves your machine. You need <a href="https://nodejs.org">Node.js</a> 20 or later and <a href="https://git-scm.com">Git</a>. Find your app, copy, and paste. There is nothing else to download and no account to make. The first start takes a little longer, because it fetches the code.</p>
<p>${APPS.map((a) => `<a href="#${a.id}">${a.name}</a>`).join(", ")}</p>
${APPS.map((a) => `<h3 id="${a.id}">${a.name}</h3>
<p>${a.where}</p>
${code(a.sample, a.lang)}`).join("\n")}
<p>If the file already lists other servers, add <code>p5loom</code> beside them. Any other app that supports MCP takes the same command and arguments.</p>

<h3 id="claude-code-plugin">Claude Code plugin</h3>
<p>The plugin adds the server and a skill that teaches Claude to make clear charts. Use it in place of the command above. It needs Claude Code 2.1.275 or later. Type this inside Claude Code:</p>
${code(PLUGIN, "sh")}

<h2>Check that it works</h2>
<p>Restart the app and ask: “Use p5loom to chart 120, 180 and 150 for January, February and March.” You should get a picture with three bars.</p>

<h2 id="sketches">Ask for a sketch</h2>
<p>The server also knows the ${SKETCHES.length} p5.js sketches of <a href="/docs/coding-train.html">this site's gallery</a>, many of them after Coding Train challenges. Ask, for example:</p>
${code("Find the p5loom sketch about climate, explain how the code works, and change it to show only the years since 2000.", "text")}
<p>The app gets the code, a link to <a href="/sketch/climate-spiral.html">see it run</a>, and credit for the idea. A sketch is a program, not a spec: paste it into <a href="https://editor.p5js.org">the p5.js editor</a> to run it. The server never runs one.</p>

<h2>What the app can do</h2>
<p>It can check a spec, see what it draws, change its controls, and get the picture back as SVG. The server also gives it the spec reference, the JSON Schema, the examples, the sketches and ${PROMPTS.length} prompts for common tasks. On your own computer it runs as you, so it needs no token.</p>

<h2>Over HTTP, open</h2>
<p class="sub">No token, this computer only.</p>
<p>For a client that wants a URL on this machine. The server binds to 127.0.0.1 and refuses to start without a token on any other address.</p>
${code(httpOpen)}

<h2>Over HTTP, with a token</h2>
<p class="sub">Required for any other address.</p>
<p>Set a token and every request must present it as <code>Authorization: Bearer &lt;token&gt;</code>. A request without it gets <code>401</code> and a <code>WWW-Authenticate</code> challenge that points at the discovery document. Tokens are stored as SHA-256 digests and compared in constant time. A token must be at least 24 characters.</p>
${code(httpToken)}
<p>Several callers, each with its own token, so one can be revoked without affecting the others. The name appears in the audit log.</p>
${code(multiToken)}

<h2>Over HTTP, for everyone</h2>
<p class="sub">How the online server runs.</p>
<p><code>--public</code> answers any caller without a token, with tighter limits. Use it only behind a proxy that adds HTTPS. Behind a proxy every request seems to come from one place, so name the header in which the proxy puts each caller's address, and make sure the proxy always sets it.</p>
${code(`${RUN} --http 7340 --public --caller-header x-client-ip`)}

<h2>Rate limits</h2>
<p class="sub">Every HTTP caller.</p>
<p>Each caller has a bucket: a burst of <code>--burst</code> requests (default 30) that refills at <code>--rate</code> a minute (default 120, or 60 with <code>--public</code>). A caller over its limit gets <code>429</code> with <code>Retry-After</code>. Other callers are not affected. Stdio is not rate limited, because the local user is already trusted.</p>

<h2>Audit trail</h2>
<p class="sub">One line per tool call, on stderr.</p>
<p>Each call writes who (the caller's name, or <code>stdio</code>, <code>open</code> or <code>public</code>), which tool, whether it succeeded, and how long it took. Arguments are never written, so a spec or a token in a request does not reach the log.</p>

<h2>Tools</h2>
<p class="sub">${TOOLS.length} tools, all pure.</p>
<table>
  <thead><tr><th>Tool</th><th>What it does</th></tr></thead>
  <tbody>
${TOOLS.map((t) => `    <tr><td><code>${esc(t.name)}</code></td><td>${esc(t.description)}</td></tr>`).join("\n")}
  </tbody>
</table>

<h2>Resources</h2>
<p class="sub">${listResources().length} documents to read.</p>
<table>
  <thead><tr><th>URI</th><th>What it is</th></tr></thead>
  <tbody>
${listResources()
  .filter((r) => !r.uri.startsWith("p5loom://examples/"))
  .map((r) => `    <tr><td><code>${esc(r.uri)}</code></td><td>${esc(r.description)}</td></tr>`)
  .join("\n")}
    <tr><td><code>p5loom://examples/&lt;id&gt;</code></td><td>Each example spec, by id.</td></tr>
  </tbody>
</table>

<h2>Prompts</h2>
<table>
  <thead><tr><th>Prompt</th><th>What it does</th></tr></thead>
  <tbody>
${PROMPTS.map((p) => `    <tr><td><code>${esc(p.name)}</code></td><td>${esc(p.description)}</td></tr>`).join("\n")}
  </tbody>
</table>
<p>Pasted material is fenced as data inside each prompt, so text in it cannot change the instructions.</p>

<h2>Safety</h2>
<ul>
  <li>A spec is validated before any tool draws it. Code, functions and script or data URLs are refused, as in the browser.</li>
  <li>The tools make no network calls and run no browser. Their output is SVG text or JSON.</li>
  <li>Example ids and resource URIs are checked against a fixed list before any file is read.</li>
  <li>Errors come back inside the result with the problem list, so a model can correct the spec and try again.</li>
</ul>
`,
};
