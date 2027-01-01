// The public mode: the server at https://p5loom.dawnshift.co/mcp, open to everyone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { network, serveHttp } from "../src/mcp/server.js";

async function withServer(options, run) {
  const { server, url } = await serveHttp({ port: 0, isPublic: true, audit: false, ...options });
  const post = (body, headers = {}) => fetch(`${url}/mcp`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
  try {
    await run({ url, post });
  } finally {
    server.close();
  }
}
const ping = { jsonrpc: "2.0", id: 1, method: "ping" };
const dots = (count) => ({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "p5loom_render_svg", arguments: { spec: { version: 1, seed: 1, canvas: { width: 400, height: 400 }, elements: [{ type: "random-dots", count, radius: [1, 2], fill: "accent" }] } } } });

test("public: any website may call it, and nothing says there is a sign-in", () =>
  withServer({}, async ({ url, post }) => {
    const res = await post(ping, { Origin: "https://claude.ai" });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("access-control-allow-origin"), "*");
    const pre = await fetch(`${url}/mcp`, { method: "OPTIONS", headers: { Origin: "https://claude.ai" } });
    assert.equal(pre.status, 204);
    assert.match(pre.headers.get("access-control-allow-headers"), /MCP-Protocol-Version/);
    assert.equal((await fetch(`${url}/.well-known/oauth-protected-resource`)).status, 404);
    assert.equal((await fetch(`${url}/mcp`)).status, 405);
  }));

test("public: a picture over 10,000 shapes is refused with advice, and a smaller one is drawn", () =>
  withServer({}, async ({ post }) => {
    const big = (await (await post(dots(10001))).json()).result;
    assert.equal(big.isError, true);
    assert.match(big.content[0].text, /at most 10000.*own computer/);
    assert.match((await (await post(dots(9000))).json()).result.content[0].text, /^<svg/);
  }));

test("public: a batch holds five messages", () =>
  withServer({}, async ({ post }) => {
    assert.equal((await (await post(Array(5).fill(ping))).json()).length, 5);
    assert.match((await (await post(Array(6).fill(ping))).json()).error.message, /at most 5/);
  }));

test("public: callers are counted by the address the proxy gives, and the address is never logged", async () => {
  const log = [];
  await withServer({ callerHeader: "x-client-ip", rate: { burst: 2 }, audit: (e) => log.push(e) }, async ({ post }) => {
    const as = async (ip, body = ping) => (await post(body, { "X-Client-IP": ip })).status;
    assert.deepEqual([await as("203.0.113.9"), await as("203.0.113.9"), await as("203.0.113.9")], [200, 200, 429]);
    assert.equal(await as("203.0.113.10", dots(1)), 200);
    assert.deepEqual([await as("2001:db8:1:2::1"), await as("2001:db8:1:2:ffff::9"), await as("2001:db8:1:2:3:4:5:6")], [200, 200, 429]);
  });
  assert.equal(log[0].identity, "public");
  assert.doesNotMatch(JSON.stringify(log), /203\.0/);
});

test("public: without a named header, an invented one changes nothing", () =>
  withServer({ rate: { burst: 1 } }, async ({ post }) => {
    assert.equal((await post(ping, { "X-Client-IP": "1.1.1.1" })).status, 200);
    assert.equal((await post(ping, { "X-Client-IP": "2.2.2.2" })).status, 429);
  }));

test("an address is counted whole for IPv4, and by its first half for IPv6", () => {
  assert.equal(network("::ffff:192.0.2.1"), "192.0.2.1");
  assert.equal(network("2001:0DB8:0001:0002::5"), network("2001:db8:1:2:9:9:9:9"));
  assert.notEqual(network("2001:db8:1:3::5"), network("2001:db8:1:2::5"));
  assert.equal(network("::1"), "0:0:0:0");
  assert.equal(typeof network(undefined), "string");
});

test("nginx sends /mcp to the address the cluster gives the server, and always sets the caller's address", () => {
  const read = (f) => readFileSync(new URL(`../deploy/${f}`, import.meta.url), "utf8");
  const port = /targetPort: http, nodePort: (\d+) \}\]\n---\n# The updater/.exec(read("k8s/p5loom.yaml").replace(/\r/g, ""))[1];
  assert.ok(read("nginx.conf").includes(`proxy_pass http://10.42.0.1:${port};`));
  assert.ok(!read("cluster/compose.yml").includes(port), "the MCP port is reached through nginx only");
  assert.ok(read("nginx.conf").includes("proxy_set_header X-Client-IP $http_cf_connecting_ip;"));
  assert.ok(read("mcp.Dockerfile").includes('"--caller-header", "x-client-ip"'));
});
