import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { code, guess, highlight } from "../site/highlight.mjs";
import { words } from "../site/html.mjs";
import { SKETCHES } from "../site/sketches.mjs";
import { SKETCH_PAGES } from "../site/sketch-pages.mjs";
import { APPS, CLAUDE_CODE, PLUGIN, RUN } from "../site/setup.mjs";
import { llmsTxt, llmsFullTxt } from "../site/llms.mjs";
import { PAGES } from "../site/content.mjs";
import { DARK, LIGHT } from "../site/brand.mjs";
import { contrast } from "../src/theme.js";
import { assertSketch, SKETCH_NAME_RE } from "../src/sketch.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const plain = (html) => words(html).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

test("colouring code never changes, drops or reorders a character", () => {
  for (const s of SKETCHES) assert.equal(plain(highlight(s.source, "js")), s.source, s.id);
  for (const a of APPS) assert.equal(plain(highlight(a.sample, a.lang)), a.sample, a.id);
  const page = '<script type="module">\n  if (1 < 2 && 3 > 2) go(`a${"b"}`); // done\n</script>\n<p title="x > y">&copy;</p>';
  assert.equal(plain(highlight(page, "html")), page);
});

test("code samples are escaped, so a sample cannot become markup", () => {
  for (const lang of ["js", "json", "sh", "html", "toml", "text"]) {
    assert.doesNotMatch(code('<img src=x onerror="1"> "<b>" # <i>', lang).replace(/<\/?(pre|code|span)\b[^>]*>/g, ""), /</, lang);
  }
  assert.throws(() => highlight("x", "cobol"), RangeError);
});

test("the highlighter knows the parts of a sample, and its language", () => {
  assert.match(highlight('{ "a": "b", "c": 1, "d": true }'), /t-key">"a"<.*t-text">"b"<.*t-num">1<.*t-word">true</);
  assert.match(highlight("const x = f(1); // why"), /t-word">const<.*t-name">f<.*t-note">\/\/ why</);
  for (const [text, lang] of [["<p>", "html"], ["[1]", "json"], [CLAUDE_CODE, "sh"], [PLUGIN, "sh"], ["nodes.push(1)", "js"]]) assert.equal(guess(text), lang, text);
});

test("code colours are readable on the shade behind them", () => {
  for (const [name, t] of Object.entries({ LIGHT, DARK })) {
    for (const k of Object.keys(t).filter((key) => key.startsWith("code-"))) {
      const ratio = contrast(t[k], t.shade);
      assert.ok(ratio >= 4.5, `${name} ${k} is ${ratio.toFixed(2)}`);
    }
  }
});

test("every sketch is safe to serve, has its words, its picture and its credit", () => {
  assert.equal(new Set(SKETCHES.map((s) => s.id)).size, SKETCHES.length);
  for (const s of SKETCHES) {
    assert.match(s.id, SKETCH_NAME_RE);
    assertSketch(s.source);
    assert.ok(s.summary.length > 30 && s.summary.length < 200, `${s.id}: summary is ${s.summary.length} long`);
    assert.match(s.source, new RegExp(`createCanvas\\(640, ${s.height}\\)`), `${s.id}: canvas size`);
    assert.ok(existsSync(join(root, "site/assets/posters", `${s.id}.webp`)), `${s.id}: run npm run posters`);
    assert.doesNotMatch(s.source, /\b(fetch|XMLHttpRequest|WebSocket|eval|localStorage)\b|https?:/, `${s.id}: reaches outside`);
    if (s.set === "train") assert.ok(s.challenge, `${s.id}: names no challenge to credit`);
  }
  for (const p of SKETCH_PAGES) {
    assert.ok(p.description.length <= 200);
    const s = SKETCHES.find((k) => p.path === `/sketch/${k.id}.html`);
    if (s.challenge) assert.ok(p.body.includes(`https://thecodingtrain.com/challenges/${s.challenge}"`), `${s.id}: no credit link`);
  }
});

test("the setup samples all run the same command, and the JSON ones are JSON", () => {
  for (const a of APPS) {
    assert.doesNotMatch(a.sample, /github:/, `${a.id}: the package comes from npm`);
    if (a.lang !== "json") continue;
    const server = Object.values(JSON.parse(a.sample))[0].p5loom;
    assert.equal([server.command, ...server.args].join(" "), RUN, a.id);
  }
});

test("llms.txt gives the setup, the rules and every docs page", () => {
  const [short, full] = [llmsTxt(), llmsFullTxt()];
  assert.match(short, /^# p5loom\n\n> /);
  for (const a of APPS) assert.ok(short.includes(a.sample), a.id);
  for (const p of PAGES.filter((x) => x.path.startsWith("/docs/"))) assert.ok(short.includes(p.path) && full.includes(p.path), p.path);
  for (const s of SKETCHES) assert.ok(full.includes(`/sketches/${s.id}/sketch.js`), s.id);
  assert.ok(full.includes("Coordinates are normalised"));
  assert.doesNotMatch(short + full, /undefined|\[object|<\/?code>/);
});

test("the Claude Code plugin names real files and the version of the package", () => {
  const plugin = json(".claude-plugin/plugin.json");
  const market = json(".claude-plugin/marketplace.json");
  assert.equal(plugin.version, json("package.json").version);
  assert.equal(market.plugins[0].name, plugin.name);
  const file = plugin.mcpServers.p5loom.args[0].replace("${CLAUDE_PLUGIN_ROOT}/", "");
  assert.ok(existsSync(join(root, file)), file);
  assert.match(readFileSync(join(root, "skills/p5loom/SKILL.md"), "utf8"), /^---\nname: p5loom\ndescription: .+\n---\n/);
});

test("anime.js is served with its licence", () => {
  assert.match(readFileSync(join(root, "site/assets/vendor/anime-5.1.0.min.js"), "utf8").slice(0, 200), /v5\.1\.0[\s\S]*MIT/);
  assert.match(readFileSync(join(root, "site/assets/vendor/anime-LICENSE.txt"), "utf8"), /MIT License/);
});

test("every sketch has a height its frame has room for, and the same one in its code", () => {
  for (const s of SKETCHES) {
    assert.ok([400, 448].includes(s.height), `${s.id}: ${s.height}`); // .sketch-stage and .sketch-stage.tall in site.css
    const size = /createCanvas\(640, (\d+)/.exec(s.source);
    if (size) assert.equal(Number(size[1]), s.height, s.id);
  }
});
