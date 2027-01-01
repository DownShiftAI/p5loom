// Asks a running MCP server what an app would: connect, list the tools, draw, and read a sketch.
//   node scripts/check-mcp.mjs https://p5loom.dawnshift.co/mcp
import { readFileSync } from "node:fs";

const url = process.argv[2];
let id = 0;
async function ask(method, params) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status} ${text.slice(0, 200)}`);
  const reply = JSON.parse(text);
  if (reply.error) throw new Error(`${method}: ${reply.error.message}`);
  return reply.result;
}
const call = async (name, args) => {
  const r = await ask("tools/call", { name, arguments: args });
  return { text: r.content[0].text, failed: Boolean(r.isError) };
};
const must = (ok, what) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) process.exitCode = 1;
};

const hello = await ask("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "check", version: "1" } });
must(hello.serverInfo.name === "p5loom", `connects to ${hello.serverInfo.name} ${hello.serverInfo.version}`);
must((await ask("tools/list")).tools.length >= 11, "lists its tools");
const spec = JSON.parse(readFileSync(new URL("../examples/bar-chart.json", import.meta.url), "utf8"));
must((await call("p5loom_render_svg", { spec })).text.startsWith("<svg"), "draws a bar chart");
must((await call("p5loom_get_sketch", { id: "climate-spiral" })).text.includes("createCanvas"), "gives the climate spiral's code");
const dots = { version: 1, seed: 1, canvas: { width: 400, height: 400 }, elements: [{ type: "random-dots", count: 100000, radius: [1, 2], fill: "accent" }] };
must((await call("p5loom_render_svg", { spec: dots })).failed, "refuses a picture that is too big for a shared server");
