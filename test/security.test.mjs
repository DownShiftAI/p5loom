// Attacks on the library and the MCP server. Each test names the OWASP Top 10 (2021) group it belongs to. What the
// scanners in .github/workflows/security.yml cannot know about this project is tested here.
import { test } from "node:test";
import assert from "node:assert/strict";
import { connect } from "node:net";
import { request } from "node:http";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

import { validateSpec } from "../src/spec.js";
import { buildPlan } from "../src/plan.js";
import { renderSvg } from "../src/svg.js";
import { valueOf } from "../src/controls.js";
import { decodeValues, b64url } from "../src/share.js";
import { createRng } from "../src/rng.js";
import { sketchFrameDocument } from "../src/sketch.js";
import { callTool } from "../src/mcp/tools.js";
import { serveHttp } from "../src/mcp/server.js";

const base = (more) => ({ version: 1, seed: 1, canvas: { width: 100, height: 100 }, elements: [], ...more });
const rows = (n) => Array.from({ length: n }, (_, i) => ({ x: i, y: i }));
const chart = (data, element) => base({ data: { t: data }, elements: [{ type: "points", table: "t", x: "x", y: "y", ...element }] });
const TOKEN = "a-test-token-that-is-long-enough";

// ---- A03 Injection ----

test("A03: text in a picture cannot become markup, and never makes the SVG unreadable", () => {
  const evil = `</text><script>alert(1)</script>" onload="x\u0000\u0008\ud800`;
  const s = base({
    data: { t: [{ x: evil.slice(0, 60), y: 1 }] },
    elements: [{ type: "text", text: evil, x: 0, y: 0 }, { type: "axes", table: "t", x: "x", y: "y", heading: evil }, { type: "legend", x: 0, y: 0, items: [{ label: evil.slice(0, 40), fill: "fg" }] }],
  });
  assert.deepEqual(validateSpec(s), []);
  const svg = renderSvg(buildPlan(s));
  assert.doesNotMatch(svg, /<script|<[^>]*\sonload=/i);
  assert.doesNotMatch(svg, /[\u0000-\u0008]/);
  assert.ok(svg.isWellFormed());
});

test("A03: nothing given to a sketch frame can end its page or its policy", () => {
  for (const p5Src of [`x"><script>1</script>`, "https://a.example/p5.js; script-src *", "javascript:alert(1)", "http://a.example/p5.js", "https://a.example/a b"]) {
    assert.throws(() => sketchFrameDocument({ p5Src }), RangeError, p5Src);
  }
  for (const scriptUrl of [`"></script>`, "../x.js", "a b.js"]) assert.throws(() => sketchFrameDocument({ scriptUrl }), RangeError);
  assert.doesNotMatch(sketchFrameDocument({ title: "</title><script>1</script>" }), /<script>1/);
  assert.throws(() => sketchFrameDocument({ theme: "constructor" }), RangeError);
});

test("A03: names that every object inherits are ordinary names", () => {
  assert.deepEqual(validateSpec(base({ controls: [{ id: "constructor", type: "toggle", label: "a", value: true }] })), []);
  assert.match(validateSpec(base({ elements: [{ type: "circle", x: 0, y: 0, r: 0.1, when: "constructor" }] })).join(), /must name a toggle/);
  assert.match(validateSpec(chart(rows(2), { x: "constructor", xScale: "band" })).join(), /has no field/);
  decodeValues(base(), b64url(new TextEncoder().encode('{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}}}')));
  assert.equal({}.polluted, undefined);
});

// ---- A04 Insecure design: a small spec must stay small ----

test("A04: numbers at the edge of what a computer holds are refused, not drawn forever", () => {
  for (const y of [5e-324, 1e-320, 1e308, -1e308]) assert.match(validateSpec(chart([{ x: 1, y }], { yScale: "log" })).join(), /closer to zero/, String(y));
  for (const y of [1e-100, 1e100]) assert.doesNotMatch(renderSvg(buildPlan(chart([{ x: 1, y }, { x: 2, y: 1 }], { yScale: "log" }))), /NaN|Infinity/);
});

test("A04: many charts on one table count every row they read", () => {
  for (const type of ["path", "axes", "bars", "points"]) {
    const s = base({ data: { t: rows(1000) }, elements: Array.from({ length: 300 }, () => ({ type, table: "t", x: "x", y: "y" })) });
    assert.match(validateSpec(s).join(), /a picture can hold at most/, type);
  }
  const most = base({ data: { t: rows(1000) }, elements: Array.from({ length: 200 }, () => ({ type: "points", table: "t", x: "x", y: "y" })) });
  assert.equal(buildPlan(most).ops.length, 200001, "the largest picture allowed is drawn");
});

test("A04: a reply to a bad spec stays short", () => {
  const s = base({ elements: Array.from({ length: 5000 }, () => ({ type: "circle", a: 1, b: 1, c: 1 })) });
  for (const tool of ["p5loom_validate", "p5loom_render_svg"]) {
    const text = callTool(tool, { spec: s }).content[0].text;
    assert.ok(text.length < 10000, `${tool}: ${text.length}`);
    assert.match(text, /and \d+ more/);
  }
});

test("A04: any broken spec gives a list of problems, and any valid one gives a whole picture (fuzzing)", () => {
  // FUZZ_RUNS and FUZZ_SEED give a longer run, or another one. The same seed always makes the same specs.
  const rng = createRng(Number(process.env.FUZZ_SEED ?? 20270101));
  const runs = Number(process.env.FUZZ_RUNS ?? 4000);
  const pick = (list) => list[rng.int(0, list.length - 1)];
  const HOSTILE = [null, true, "", "constructor", "__proto__", "x".repeat(5000), -1, 0, 1, 0.5, 1e308, 5e-324, 4294967296, [], {}, [[]], { toString: 1 }, { control: "constructor" }, { control: "a" }, "bg", "log", "band", "\u0000", "javascript:1"];
  const specs = readdirSync(new URL("../examples/", import.meta.url)).filter((f) => f.endsWith(".json") && f !== "catalog.json")
    .map((f) => readFileSync(new URL(`../examples/${f}`, import.meta.url), "utf8")).filter((t) => t.length < 8000);
  assert.ok(specs.length > 5);
  let valid = 0;
  for (let i = 0; i < runs; i += 1) {
    const s = JSON.parse(pick(specs));
    for (let n = rng.int(1, 3); n > 0; n -= 1) {
      let at = s;
      for (let depth = rng.int(0, 4); depth > 0; depth -= 1) {
        const inside = Object.values(at).filter((v) => v && typeof v === "object" && Object.keys(v).length);
        if (!inside.length) break;
        at = pick(inside);
      }
      const key = pick(Object.keys(at));
      const change = rng.int(0, 5);
      if (change === 0) delete at[key];
      else if (change === 1 && typeof at[key] === "number") at[key] *= pick([-1, 0.5, 2, 1e50, 1e-50]);
      else if (change === 2 && Array.isArray(at)) at.push(structuredClone(at[key]));
      else at[key] = structuredClone(pick(HOSTILE));
    }
    const text = JSON.stringify({ ...s, data: undefined }).slice(0, 900);
    let problems;
    assert.doesNotThrow(() => (problems = validateSpec(s)), text);
    assert.ok(Array.isArray(problems) && problems.every((p) => typeof p === "string"), text);
    if (problems.length) continue;
    valid += 1;
    for (const end of ["min", "max"]) {
      const values = Object.fromEntries((Array.isArray(s.controls) ? s.controls : []).map((c) => [c.id, c[end] ?? c.value]));
      let svg;
      assert.doesNotThrow(() => (svg = renderSvg(buildPlan(s, values))), text);
      const wrong = /[^<>]*(NaN|Infinity|undefined|<script)[^<>]*/i.exec(svg.replace(/>[^<]*</g, "><").replace(/aria-label="[^"]*"/, ""));
      assert.equal(wrong, null, `${wrong?.[0].slice(0, 200)}\n${text}`);
    }
  }
  assert.ok(valid > runs / 50, `only ${valid} of the changed specs were valid, so the drawing was hardly tested`);
});

test("A04: a slider stops at its last whole step, so every position gives a valid picture", () => {
  const c = { id: "n", type: "slider", label: "n", min: 1, max: 10.5, step: 1, value: 2 };
  assert.equal(valueOf(c, { n: 10.5 }), 10);
  assert.equal(valueOf({ ...c, min: 0, max: 0.3, step: 0.1 }, { n: 0.3 }), 0.3);
  buildPlan(base({ controls: [c], elements: [{ type: "random-dots", count: { control: "n" } }] }), { n: 999 });
});

// ---- A01 Broken access control, A05 Misconfiguration, A07 Authentication: the HTTP server ----

const ping = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "ping" });
const start = (more) => serveHttp({ port: 0, tokens: [], audit: false, rate: { perMinute: 6000, burst: 1000 }, ...more });
// node's own client, because fetch does not allow a Host header.
const post = (url, { headers = {}, body = ping, path = "/mcp", method = "POST" } = {}) =>
  new Promise((resolve, reject) => {
    const { hostname, port } = new URL(url);
    const req = request({ hostname, port, path, method, headers: { "content-type": "application/json", ...headers } }, (res) => {
      let text = "";
      res.on("data", (d) => (text += d)).on("end", () => resolve({ status: res.statusCode, headers: res.headers, text }));
    });
    req.on("error", reject);
    req.end(body);
  });
// Sends raw bytes and gives back the first line of the answer.
const raw = (url, bytes) =>
  new Promise((resolve) => {
    let got = "";
    const c = connect(Number(new URL(url).port), "127.0.0.1", () => c.end(bytes));
    c.on("data", (d) => (got += d)).on("close", () => resolve(got.split("\r\n")[0])).on("error", () => resolve(""));
  });

test("A05: no address or body, however odd, stops the server", async () => {
  const { server, url } = await start({ tokens: [{ name: "a", token: TOKEN }] });
  try {
    for (const path of ["//", "///", "http://", "/%", "/%00", "/../../etc/passwd", "/mcp/../x", "*", "//mcp", "?"]) {
      await raw(url, `GET ${path} HTTP/1.1\r\nHost: 127.0.0.1\r\n\r\n`);
      await raw(url, `POST ${path} HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Length: 2\r\n\r\n{}`);
    }
    const auth = { authorization: `Bearer ${TOKEN}` };
    for (const body of ["", "null", "1", '"x"', "[]", "[null]", "{", "[".repeat(100000), '{"jsonrpc":"2.0","id":{"a":1},"method":"tools/call","params":{"name":"constructor"}}', '{"jsonrpc":"2.0","id":1,"method":"resources/read","params":{"uri":"p5loom://examples/../package"}}']) {
      const { status, text } = await post(url, { headers: auth, body });
      assert.ok(status === 200 || status === 400, `${body.slice(0, 40)}: ${status}`);
      assert.doesNotMatch(text, /node:|\.js:\d|devDependencies/, "no stack trace and no other file");
    }
    assert.equal((await post(url, { headers: auth })).status, 200, "still answering");
  } finally {
    server.close();
  }
});

test("A01: with no token, a page that points its own name at this computer is refused (DNS rebinding)", async () => {
  const { server, url } = await start();
  try {
    assert.equal((await post(url)).status, 200);
    assert.equal((await post(url, { headers: { host: "evil.example" } })).status, 403);
    assert.equal((await post(url, { headers: { host: "127.0.0.1.evil.example" } })).status, 403);
    for (const origin of ["https://evil.example", "null", "http://localhost.evil.example"]) assert.equal((await post(url, { headers: { origin } })).status, 403, origin);
  } finally {
    server.close();
  }
});

test("A07: every way to miss the token is refused before the body is read, and the reply repeats nothing unsafe", async () => {
  const { server, url } = await start({ tokens: [{ name: "a", token: TOKEN }] });
  try {
    for (const authorization of ["", "Bearer", `Bearer ${TOKEN.slice(1)}`, `Basic ${TOKEN}`, `Bearer ${TOKEN}, Bearer x`]) assert.equal((await post(url, { headers: { authorization } })).status, 401, authorization);
    assert.equal((await post(url, { path: `/mcp?token=${TOKEN}` })).status, 401, "a token in the address does not count");
    assert.equal((await post(url, { headers: { authorization: `bearer ${TOKEN}` } })).status, 200, "the scheme name has no case");
    const r = await post(url, { headers: { host: 'x", realm="y' } });
    assert.doesNotMatch(r.headers["www-authenticate"], /realm="y/);
    assert.equal(r.headers["x-content-type-options"], "nosniff");
    assert.equal(r.headers["access-control-allow-origin"], undefined);
  } finally {
    server.close();
  }
});

test("A04: a batch pays for every message in it, and a body that is too large is refused", async () => {
  let now = 0;
  const { server, url } = await start({ rate: { perMinute: 60, burst: 5 }, now: () => now });
  try {
    const batch = `[${Array(50).fill(ping).join(",")}]`;
    assert.equal((await post(url, { body: batch })).status, 200);
    assert.equal((await post(url)).status, 429);
    now += 40_000;
    assert.equal((await post(url)).status, 429, "still paying");
    now += 10_000;
    assert.equal((await post(url)).status, 200);
    now += 60_000;
    const big = await post(url, { body: " ".repeat(1024 * 1024 + 10) }).catch((e) => ({ status: e.code }));
    assert.ok([413, "ECONNRESET", "EPIPE"].includes(big.status), String(big.status));
    now += 60_000;
    assert.equal((await post(url)).status, 200);
  } finally {
    server.close();
  }
});

test("A05: a refused setting stops the command with one clear line", () => {
  const bin = new URL("../bin/p5loom-mcp.mjs", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
  for (const args of [["--http", "0", "--host", "0.0.0.0"], ["--http", "0", "--rate", "x"]]) {
    const r = spawnSync(process.execPath, [bin, ...args], { encoding: "utf8", timeout: 10000, env: { ...process.env, P5LOOM_MCP_TOKEN: "", P5LOOM_MCP_TOKENS: "" } });
    assert.equal(r.status, 1, args.join(" "));
    assert.match(r.stderr, /^p5loom MCP could not start: .+\n$/);
  }
});

// ---- A09 Logging ----

test("A09: failed calls and unknown tools are in the audit log, without their arguments", async () => {
  const log = [];
  const { server, url } = await start({ audit: (e) => log.push(e) });
  try {
    const call = (name) => post(url, { body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: { secret: "hunter2" } } }) });
    await call("p5loom_validate");
    await call(`nothing${"x".repeat(500)}`);
    assert.deepEqual(log.map((e) => e.ok), [false, false]);
    assert.ok(log[1].tool.length <= 64);
    assert.doesNotMatch(JSON.stringify(log), /hunter2/);
  } finally {
    server.close();
  }
});

// ---- A06 and A08: what the site and the pipeline load ----

test("A08: every outside script is one exact file with its hash, and every GitHub action is one exact commit", () => {
  const frame = sketchFrameDocument();
  assert.match(frame, /<script src="https:\/\/cdnjs[^"]+" integrity="sha512-[^"]+" crossorigin="anonymous">/);
  const dir = new URL("../.github/workflows/", import.meta.url);
  for (const f of readdirSync(dir)) {
    for (const [, use] of readFileSync(new URL(f, dir), "utf8").matchAll(/uses:\s*(\S+)/g)) {
      if (!use.startsWith("./")) assert.match(use, /@[0-9a-f]{40}$/, `${f}: ${use}`);
    }
  }
});
