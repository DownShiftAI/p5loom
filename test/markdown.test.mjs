import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import MarkdownIt from "markdown-it";
import { remark } from "remark";
import remarkHtml from "remark-html";
import { MAX_PICTURES, blockHtml, drawBlock, markdownItP5Loom, remarkP5Loom, replaceFences } from "../src/markdown.js";

const spec = readFileSync(new URL("../examples/bar-chart.json", import.meta.url), "utf8").replace(/\r\n/g, "\n").trim();
const fence = (body, info = "p5loom") => `\`\`\`${info}\n${body}\n\`\`\``;
const page = `# Report\n\n${fence(spec, "p5loom Sales & costs")}\n\nAfter.\n\n${fence("let x = 1;", "js")}\n`;

const renderers = {
  "markdown-it": (text) => new MarkdownIt().use(markdownItP5Loom).render(text),
  remark: (text) => String(remark().use(remarkP5Loom).use(remarkHtml, { sanitize: false }).processSync(text)),
};

for (const [name, render] of Object.entries(renderers)) {
  test(`${name}: a p5loom block becomes a picture, and the rest is untouched`, () => {
    const html = render(page);
    assert.match(html, /<h1>Report<\/h1>/);
    assert.equal(html.match(/<svg /g).length, 1);
    assert.match(html, /aria-label="Sales &amp; costs\. /, "the caption starts the text for screen readers");
    assert.match(html, /<figcaption>Sales &amp; costs<\/figcaption>/);
    assert.match(html, /<p>After\.<\/p>/);
    assert.match(html, /language-js/, "other languages stay code");
  });

  test(`${name}: a mistake is shown in the picture's place, and nothing from the block becomes HTML`, () => {
    const bad = JSON.stringify({ version: 1, seed: 1, canvas: { width: 100, height: 100 }, elements: [{ type: "<img src=x onerror=alert(1)>" }] });
    const html = render(`${fence(bad, "p5loom <script>alert(1)</script>")}\n\n${fence("{ not json")}\n\nAfter.`);
    assert.equal(html.match(/p5loom-problem/g).length, 2);
    assert.match(html, /not valid JSON/);
    assert.doesNotMatch(html, /<img|<script/);
    assert.match(html, /<p>After\.<\/p>/);
  });

  test(`${name}: a caption or a label cannot become HTML`, () => {
    const label = JSON.stringify({ version: 1, seed: 1, canvas: { width: 100, height: 100 }, elements: [{ type: "text", text: "<b>x</b>", x: 0.5, y: 0.5 }] });
    const html = render(fence(label, "p5loom <b>y</b>"));
    assert.match(html, /<svg /);
    assert.doesNotMatch(html, /<b>/);
  });

  test(`${name}: a document draws at most ${MAX_PICTURES} pictures`, () => {
    const html = render(Array.from({ length: MAX_PICTURES + 2 }, () => fence(spec)).join("\n\n"));
    assert.equal(html.match(/<svg /g).length, MAX_PICTURES);
  });
}

test("replaceFences follows Markdown's rules for code blocks", () => {
  const draw = (source, caption, n) => `[${n}:${caption}:${source.length}]`;
  assert.equal(replaceFences("a\n```p5loom Hi\n{}\n```\nb", draw), "a\n[1:Hi:2]\nb");
  assert.equal(replaceFences("~~~P5LOOM\n{}\n~~~~", draw), "[1::2]");
  const same = ["````md\n```p5loom\n{}\n```\n````", "```p5loomish\n{}\n```", "```p5loom\n{}", "    ```p5loom\n    {}\n    ```", "text `p5loom` text\r\nmore\r\n"];
  for (const text of same) assert.equal(replaceFences(text, draw), text);
  assert.equal(replaceFences("x\r\n```p5loom\r\n{}\r\n```\r\ny", draw).startsWith("x\r\n[1::"), true);
});

test("drawBlock never throws, whatever the block holds", () => {
  for (const text of ["", "null", "[]", "1", '"x"', "{}", "[".repeat(50000), "x".repeat(600 * 1024)]) assert.ok(drawBlock(text).problems.length, text.slice(0, 20));
  assert.doesNotMatch(blockHtml(spec).trim(), /\n/, "one line, so Markdown does not end the HTML early");
});

test("the p5loom-md command writes Markdown that any site can show", () => {
  const dir = mkdtempSync(join(tmpdir(), "p5loom-md-"));
  const bin = new URL("../bin/p5loom-md.mjs", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
  const run = (...args) => spawnSync(process.execPath, [bin, ...args], { cwd: dir, encoding: "utf8" });
  try {
    writeFileSync(join(dir, "in.md"), page);
    execFileSync(process.execPath, [bin, "in.md", "-o", "my guide.md"], { cwd: dir });
    const out = readFileSync(join(dir, "my guide.md"), "utf8");
    assert.match(out, /!\[Sales & costs\. [^\n]*\]\(my%20guide-images\/picture-1\.svg\)/);
    assert.match(out, /```js\nlet x = 1;\n```/);
    assert.match(readFileSync(join(dir, "my guide-images", "picture-1.svg"), "utf8"), /^<svg /);
    assert.equal(readFileSync(join(dir, "in.md"), "utf8"), page);

    assert.match(run("in.md", "-o", "./in.md").stderr, /different file/);
    writeFileSync(join(dir, "bad.md"), fence("{}"));
    const bad = run("bad.md", "-o", "bad-out.md");
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /picture 1/);
    assert.equal(existsSync(join(dir, "bad-out.md")), false);
    assert.equal(run("in.md").status, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("npx p5loom still starts the MCP server, now that there are two commands", () => {
  const { bin } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(bin.p5loom, bin["p5loom-mcp"]);
});
