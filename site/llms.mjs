// llms.txt: what an AI app reads to set p5loom up and use it. Written from the same sources as the pages.

import { REFERENCE, TOOLS } from "../src/mcp/tools.js";
import { PAGES } from "./content.mjs";
import { EXAMPLES } from "./examples.mjs";
import { SITE } from "./layout.mjs";
import { APPS, INSTALL, PLUGIN } from "./setup.mjs";
import { SKETCHES } from "./sketches.mjs";

const plain = (html) => html.replace(/<code>(.*?)<\/code>/g, "`$1`").replace(/<[^>]+>/g, "");
const link = (p) => `- [${p.title}](${SITE}${p.path}): ${p.description}`;
const docs = PAGES.filter((p) => p.path.startsWith("/docs/"));

const head = () => `# p5loom

> p5loom draws charts and pictures from a JSON description called a spec. A spec is data, never code: it is checked before anything is drawn. It can have sliders, works in light and dark, and has a text description for screen readers. Open source, MIT licence.

## Two ways to use it

- To make pictures in a chat or an editor: add the MCP server (below). Then call p5loom_reference, write a spec, call p5loom_validate until it is valid, and call p5loom_render_svg.
- To put pictures on a web page: install the library (below), load p5.js 1.11.3, and call mount.

p5loom is not on npm yet. Install it from GitHub exactly as shown. Do not run "npm install p5loom".

## Add the MCP server

It needs Node.js 20 or later and Git. It runs on the user's computer, needs no account or token, and makes no network calls of its own.

${APPS.map((a) => `### ${a.name}\n\n${plain(a.where)}\n\n\`\`\`${a.lang}\n${a.sample}\n\`\`\``).join("\n\n")}

If a settings file already has other servers in it, add p5loom beside them. Do not replace the file.

### Claude Code plugin

The server and a skill that teaches good charts, together. Use this or the command above, not both.

\`\`\`
${PLUGIN}
\`\`\`

## Add the library to a web page

\`\`\`sh
${INSTALL}
\`\`\`

\`\`\`html
<script src="https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.3/p5.min.js"></script>
<div id="chart"></div>
<script type="module">
  import { mount } from "p5loom"; // through a bundler; without one, copy the package's src folder and import its index.js
  mount(document.getElementById("chart"), {
    version: 1,
    seed: 1,
    canvas: { width: 640, height: 400 },
    data: { sales: [{ month: "Jan", revenue: 120 }, { month: "Feb", revenue: 180 }] },
    elements: [
      { type: "axes", table: "sales", x: "month", y: "revenue" },
      { type: "bars", table: "sales", x: "month", y: "revenue", fill: "accent" },
    ],
  }, { p5: window.p5 });
</script>
\`\`\`

## Rules that are often missed

- Colours are theme tokens such as accent and series-1, never hex values.
- Positions run from 0 to 1, from the top left.
- For a chart, put the numbers in data and name the fields. Do not work out coordinates.
- Every problem in a spec is reported at once. Fix those fields and validate again.
`;

export const llmsTxt = () => `${head()}
## Documentation

- [Everything in one file](${SITE}/llms-full.txt): this guide, the whole spec reference, the tools and the lists of examples
- [JSON Schema](${SITE}/schema/p5loom-spec-1.schema.json): for editors and validators
${docs.map(link).join("\n")}
- [Playground](${SITE}/playground.html): open, move and change a picture

## Optional

- [Source code](https://github.com/DownShiftAI/p5loom)
`;

export const llmsFullTxt = () => `${head()}
## Spec reference

\`\`\`text
${REFERENCE.trim()}
\`\`\`

## MCP tools

${TOOLS.map((t) => `- ${t.name}: ${t.description}`).join("\n")}

## Example specs

Each one is JSON to start from.

${EXAMPLES.map((e) => `- [${e.title}](${SITE}/examples/${e.id}.json): ${e.summary}`).join("\n")}

## Example p5.js sketches

These are p5.js programs, not specs. Each address is the source file.

${SKETCHES.map((s) => `- [${s.title}](${SITE}/sketches/${s.id}/sketch.js): ${s.summary}`).join("\n")}

## Documentation pages

${docs.map(link).join("\n")}
`;
