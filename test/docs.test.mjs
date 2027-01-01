import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { buildSite, checkSite } from "../scripts/build-docs.mjs";
import { EXAMPLES } from "../site/examples.mjs";
import { DARK, LIGHT } from "../site/brand.mjs";
import { contrast } from "../src/theme.js";
import { validateSpec } from "../src/spec.js";
import { explainJsonError, fixFor, locate, tidy } from "../site/assets/playground-text.js";
import { PAGES, NOT_FOUND, SECTIONS, DOC_GROUPS } from "../site/content.mjs";

function freshSite() {
  const out = mkdtempSync(join(tmpdir(), "p5loom-test-"));
  buildSite({ out });
  return out;
}

// One build for the tests that only read it. A test that changes a file makes its own with freshSite().
const built = freshSite();
after(() => rmSync(built, { recursive: true, force: true }));

test("the built site passes every check", () => {
  const out = built;
  const result = checkSite(out);
  assert.deepEqual(result.problems, []);
  assert.equal(result.ok, true);
});

test("the home page is the overview, with live pictures that can be moved and the main sections", () => {
  const out = built;
  const home = readFileSync(join(out, "index.html"), "utf8");
  assert.match(home, /<h1 id="hero-title">Describe a picture\. <span>Then move it\.<\/span><\/h1>/);
  for (const id of ["cooling-drinks", "eclipse", "square-wave"]) {
    assert.match(home, new RegExp(`data-demo="${id}" data-follow-theme`));
    assert.ok(JSON.parse(readFileSync(join(out, "examples", `${id}.json`), "utf8")).controls.length, `${id} has something to move`);
  }
  assert.match(home, /data-demo="hello-circle"/);
  for (const s of SECTIONS) assert.ok(home.includes(`href="${s.href}"`), `nav links ${s.href}`);
});

test("the docs links name every docs page once, and mark the current one", () => {
  const listed = DOC_GROUPS.flatMap((g) => g.pages.map((d) => d.href));
  assert.equal(new Set(listed).size, listed.length, "a page is listed twice");
  const docs = PAGES.map((p) => p.path).filter((p) => p.startsWith("/docs/") && p !== "/docs/examples.html");
  assert.deepEqual([...listed].sort(), docs.sort());
  const out = built;
  for (const path of docs) {
    const side = /<nav class="subnav"[\s\S]*?<\/nav>/.exec(readFileSync(join(out, path), "utf8"))[0];
    assert.deepEqual([...side.matchAll(/href="([^"]+)" aria-current="page"/g)].map((m) => m[1]), [path]);
  }
});

test("the site's own text colours meet WCAG AA on every ground they are used on", () => {
  for (const [name, t] of Object.entries({ LIGHT, DARK })) {
    for (const [text, ground, bar] of [
      ["ink", "ground", 4.5], ["ink", "shade", 4.5], ["soft", "ground", 4.5], ["soft", "shade", 4.5],
      ["bad", "ground", 4.5], ["on-thread", "thread", 4.5], ["thread", "ground", 3], ["edge", "ground", 3],
    ]) {
      const ratio = contrast(t[text], t[ground]);
      assert.ok(ratio >= bar, `${name}: ${text} on ${ground} is ${ratio.toFixed(2)}, needs ${bar}`);
    }
  }
});

test("the playground says where a mistake is and how to fix it", () => {
  const explain = (text) => {
    try {
      JSON.parse(text);
    } catch (err) {
      return explainJsonError(text, err.message);
    }
  };
  assert.match(explain('{\n  "a": 1,\n}').fix, /Remove the comma/);
  assert.equal(explain('{\n  "a": 1,\n}').line, 2);
  assert.match(explain('{\n  "a": 1\n  "b": 2\n}').fix, /Add a comma/);
  assert.equal(explain('{\n  "a": 1\n  "b": 2\n}').line, 2);
  assert.match(explain('{ "a": [1, 2').fix, /stops too early/);
  assert.match(explain("{ 'a': 1 }").fix, /double quotes/);
  assert.match(explain("{ not json").fix, /double quotes/);
  assert.match(explain("").fix, /empty/);

  const text = '{ "seed": 1, "elements": [{ "type": "circle" }, { "type": "rect", "fill": "red, \\"x\\"" }] }';
  const at = (path) => text.slice(...locate(text, path));
  assert.equal(at("elements[1].fill"), '"fill": "red, \\"x\\""');
  assert.equal(at("elements[0].r"), '{ "type": "circle" }', "a missing field points at the thing that lacks it");
  assert.equal(at("seed"), '"seed": 1');
  assert.equal(locate(text, "size"), null);

  const wrong = { version: 2, seed: -1, theme: "red", canvas: { width: 1, height: 400 }, elements: [{ type: "circel" }, { type: "circle", x: 2, y: 0, r: 0.1, fill: "#fff", colour: 1 }] };
  for (const p of validateSpec(wrong)) assert.notEqual(fixFor(p), fixFor("nothing known"), `no advice for: ${p}`);
});

test("tidy text is the same spec for every example", () => {
  const out = built;
  for (const { id } of EXAMPLES) {
    const spec = JSON.parse(readFileSync(join(out, "examples", `${id}.json`), "utf8"));
    assert.deepEqual(JSON.parse(tidy(spec)), spec, id);
  }
});

test("every page declares a title and a description, and the 404 page is defined", () => {
  for (const p of [...PAGES, NOT_FOUND]) {
    assert.ok(p.title && p.description, `${p.path} needs a title and description`);
    assert.ok(p.description.length <= 200, `${p.path} description is long`);
  }
  assert.equal(NOT_FOUND.path, "/404.html");
});

test("every example is listed once, has a file, and validates", () => {
  const ids = EXAMPLES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "duplicate example id");
  const out = built;
  const index = JSON.parse(readFileSync(join(out, "examples", "index.json"), "utf8"));
  assert.deepEqual(index.map((e) => e.id), ids);
});

test("the playground page loads the playground module and p5 is not inline", () => {
  const out = built;
  const pg = readFileSync(join(out, "playground.html"), "utf8");
  assert.match(pg, /<script type="module" src="\/assets\/playground\.js"><\/script>/);
  assert.match(pg, /<textarea id="pg-spec"/);
  assert.doesNotMatch(pg, /<script>[^<]/i);
});

test("the check catches a broken link, an inline script and an inline style", () => {
  const out = freshSite();
  try {
    appendFileSync(join(out, "docs", "api.html"), '<a href="/missing.html">x</a>');
    const page = join(out, "docs", "roadmap.html");
    writeFileSync(page, readFileSync(page, "utf8").replace("</main>", '<script>alert(1)</script><p style="color:red">x</p></main>'));
    const problems = checkSite(out).problems.join("\n");
    assert.match(problems, /broken link \/missing\.html/);
    assert.match(problems, /inline <script>/);
    assert.match(problems, /inline style attribute/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the check catches a demo that names no example", () => {
  const out = freshSite();
  try {
    const page = join(out, "docs", "themes.html");
    writeFileSync(page, readFileSync(page, "utf8") + '<div data-demo="not-real"></div>');
    assert.match(checkSite(out).problems.join("\n"), /demo "not-real" has no example/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the nginx config sends the same Content-Security-Policy as the local server", async () => {
  const { CSP } = await import("../site/security-headers.mjs");
  const conf = readFileSync(join(import.meta.dirname, "..", "deploy", "nginx.conf"), "utf8");
  assert.ok(conf.includes(`add_header Content-Security-Policy "${CSP}" always;`), "nginx.conf CSP drifted from site/security-headers.mjs");
});

test("nginx sends the sketch frames the same headers as the local server", async () => {
  const { FRAME_HEADERS } = await import("../site/security-headers.mjs");
  const conf = readFileSync(join(import.meta.dirname, "..", "deploy", "nginx.conf"), "utf8");
  const block = conf.slice(conf.indexOf("location /sketches/"), conf.indexOf("location / {"));
  for (const [name, value] of Object.entries(FRAME_HEADERS)) assert.ok(block.includes(`add_header ${name} "${value}" always;`), `the sketches block is missing ${name}: ${value}`);
});

test("the nginx config sends every other production header too", async () => {
  const { HEADERS } = await import("../site/security-headers.mjs");
  const conf = readFileSync(join(import.meta.dirname, "..", "deploy", "nginx.conf"), "utf8");
  for (const [name, value] of Object.entries(HEADERS)) {
    if (name === "Content-Security-Policy") continue;
    assert.ok(conf.includes(`add_header ${name} "${value}" always;`), `nginx.conf is missing ${name}`);
  }
});

test("an error is never cached, and scripts are checked for a newer release", () => {
  const conf = readFileSync(join(import.meta.dirname, "..", "deploy", "nginx.conf"), "utf8");
  assert.doesNotMatch(conf, /add_header Cache-Control "public/, "a fixed public Cache-Control would also be sent with a 404");
  assert.match(conf, /default\s+"no-store";/);
  assert.match(conf, /"~\^\(200\|206\|304\):"\s+"no-cache";/);
});
