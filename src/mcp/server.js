// A Model Context Protocol server for p5loom, with no dependencies.
//
// Transports:
//   stdio  one JSON-RPC message per line on stdin, replies on stdout. The process is trusted as its user; no token.
//   http   POST /mcp with one JSON-RPC message or a batch, JSON replies. Two modes, see auth.js:
//            open   no tokens, loopback address only
//            token  every request needs "Authorization: Bearer <token>"
//          and public, for a server meant for everyone: no token, tighter limits, and any website may call it, because
//          there is nothing private behind it. Run it behind a proxy that adds HTTPS.
//          Every HTTP caller is rate limited (ratelimit.js). Origins that are not local are refused, so a web page
//          cannot use a local server as a relay.
//
// Every tool call is written to the audit log as one JSON line on stderr: which caller, which tool, whether it
// succeeded, and how long it took. Arguments are never logged.

import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createServer } from "node:http";
import { callTool, toolList } from "./tools.js";
import { listResources, readResource, ResourceError } from "./resources.js";
import { listPrompts, getPrompt } from "./prompts.js";
import { createAuth, tokensFromEnv } from "./auth.js";
import { createRateLimiter } from "./ratelimit.js";

export const SERVER_INFO = { name: "p5loom", version: JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version };
const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];
const INSTRUCTIONS =
  "p5loom turns a JSON spec into a p5.js picture. Read p5loom://reference or call p5loom_reference first. " +
  "Validate a spec before drawing it. p5loom_render_svg returns the picture as SVG text; p5loom_describe returns its text " +
  "alternative. For p5.js code to learn from, use p5loom_list_sketches and p5loom_get_sketch. Prompts make-chart, design-controls and review-spec walk through common tasks.";
const MAX_BATCH = 50;
const MAX_BODY = 1024 * 1024;
// A public server draws for strangers, on a small machine: one request may cost about 50 ms and 1 MB, not 300 ms and 14 MB.
const PUBLIC = { maxBatch: 5, maxShapes: 10000, perMinute: 60, burst: 30 };

const error = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

function defaultAudit(entry) {
  console.error(JSON.stringify({ audit: true, ...entry }));
}

// One message in, one reply out. Returns null for notifications, which take no reply.
// ctx: { identity: string, audit: function(entry) | null, maxShapes: number, maxBatch: number }
export function handle(msg, ctx = {}) {
  const identity = ctx.identity ?? "anonymous";
  if (!msg || typeof msg !== "object" || Array.isArray(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return error(msg?.id, -32600, "invalid request: expected a JSON-RPC 2.0 message with a method");
  }
  const notification = msg.id === undefined;
  if (msg.method.startsWith("notifications/")) return null;
  try {
    let result;
    switch (msg.method) {
      case "initialize": {
        const asked = msg.params?.protocolVersion;
        result = {
          protocolVersion: SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
          capabilities: { tools: {}, resources: {}, prompts: {} },
          serverInfo: SERVER_INFO,
          instructions: INSTRUCTIONS,
        };
        break;
      }
      case "ping":
        result = {};
        break;
      case "tools/list":
        result = { tools: toolList() };
        break;
      case "tools/call": {
        const name = msg.params?.name;
        if (typeof name !== "string") return notification ? null : error(msg.id, -32602, "tools/call needs a tool name");
        const started = Date.now();
        // A call that fails is logged too, and so is a tool that does not exist.
        try {
          result = callTool(name, msg.params?.arguments ?? {}, { maxShapes: ctx.maxShapes });
        } finally {
          ctx.audit?.({ t: new Date().toISOString(), identity, tool: name.slice(0, 64), ok: Boolean(result && !result.isError), ms: Date.now() - started });
        }
        break;
      }
      case "resources/list":
        result = { resources: listResources() };
        break;
      case "resources/read": {
        const uri = msg.params?.uri;
        result = { contents: [readResource(uri)] };
        break;
      }
      case "prompts/list":
        result = { prompts: listPrompts() };
        break;
      case "prompts/get":
        result = getPrompt(msg.params?.name, msg.params?.arguments ?? {});
        break;
      default:
        return notification ? null : error(msg.id, -32601, `method not found: ${msg.method}`);
    }
    return notification ? null : { jsonrpc: "2.0", id: msg.id, result };
  } catch (e) {
    const code = e instanceof ResourceError ? e.code : -32602;
    return notification ? null : error(msg.id, code, e.message);
  }
}

// A single message or a batch. A batch answers with an array of the replies that are not notifications.
export function handleAny(input, ctx = {}) {
  if (Array.isArray(input)) {
    if (input.length === 0) return error(null, -32600, "empty batch");
    const most = ctx.maxBatch ?? MAX_BATCH;
    if (input.length > most) return error(null, -32600, `a batch holds at most ${most} messages`);
    const replies = input.map((m) => handle(m, ctx)).filter((r) => r !== null);
    return replies.length ? replies : null;
  }
  return handle(input, ctx);
}

// stdio: newline-delimited JSON. Anything written to stdout must be a protocol message, so logs go to stderr.
export function serveStdio({ input = process.stdin, output = process.stdout, audit = defaultAudit } = {}) {
  const rl = createInterface({ input, crlfDelay: Infinity });
  rl.on("line", (line) => {
    const text = line.trim();
    if (!text) return;
    let reply;
    try {
      reply = handleAny(JSON.parse(text), { identity: "stdio", audit });
    } catch {
      reply = error(null, -32700, "parse error: the line is not JSON");
    }
    if (reply !== null) output.write(`${JSON.stringify(reply)}\n`);
  });
  return rl;
}

// A host name and port as they may be repeated in a reply: nothing that could end a quoted header value.
const PLAIN_HOST = /^[\w.:[\]-]{1,255}$/;
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

function localOrigin(origin) {
  try {
    return LOCAL.test(new URL(origin).host);
  } catch {
    return false;
  }
}

// Who an address belongs to, for counting. One home or server usually has a whole /64 of IPv6 addresses, so they count as one.
export function network(address) {
  const a = String(address ?? "").slice(0, 64).toLowerCase();
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/.exec(a);
  if (v4) return v4[1];
  const [head, tail] = a.split("::");
  const left = head.split(":").filter(Boolean);
  const right = tail === undefined ? [] : tail.split(":").filter(Boolean);
  const all = tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return all.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

class BodyTooLarge extends RangeError {}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        chunks.length = 0;
        reject(new BodyTooLarge("request body is larger than 1 MB"));
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// http: POST /mcp. Options:
//   tokens      [{ name, token }]; none means open mode (loopback only). Default: read from the environment.
//   host        the address to listen on. Default 127.0.0.1.
//   rate        { perMinute, burst } for every caller. Default 120 a minute, bursts of 30.
//   isPublic    answer anyone, with the limits in PUBLIC. Tokens are not used.
//   callerHeader  in public mode, the header in which the proxy in front puts each caller's address, in lower case. Set it
//               only when that proxy always overwrites it, or callers could invent addresses.
//   release     in public mode, the text /mcp/version.txt answers with.
//   audit       a function for audit entries, or false to turn the audit log off.
// Returns { server, url, auth } once listening.
export function serveHttp({ port = 7340, host = "127.0.0.1", tokens = tokensFromEnv(), rate = {}, audit = defaultAudit, now, allowOpen = false, isPublic = false, callerHeader, release = "unknown" } = {}) {
  const auth = isPublic ? createAuth({ host, allowOpen: true }) : createAuth({ tokens, host, allowOpen });
  const limiter = createRateLimiter({ perMinute: rate.perMinute ?? (isPublic ? PUBLIC.perMinute : 120), burst: rate.burst ?? (isPublic ? PUBLIC.burst : 30), now });
  const limits = isPublic ? { maxShapes: PUBLIC.maxShapes, maxBatch: PUBLIC.maxBatch } : {};
  const auditFn = audit === false ? null : audit;

  async function answer(req, res) {
    const named = req.headers.host ?? "";
    const base = `http://${PLAIN_HOST.test(named) ? named : `${host}:${port}`}`;
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin", ...(isPublic && { "Access-Control-Allow-Origin": "*" }), ...headers });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    const origin = req.headers.origin;
    if (origin && !isPublic && !localOrigin(origin)) return send(403, error(null, -32000, "origin not allowed"));
    // With no token, only a request addressed to this computer is answered. A web page that points its own name at
    // 127.0.0.1 (DNS rebinding) sends that name here.
    if (auth.mode === "open" && !allowOpen && !isPublic && !LOCAL.test(named)) return send(403, error(null, -32000, "host not allowed"));
    const path = (req.url ?? "/").split("?")[0]; // not new URL(): it throws for an address such as //

    if (isPublic && path === "/mcp/version.txt" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
      return res.end(`${release}\n`);
    }
    // A public server has no sign-in, so it must not say how to sign in: an app would try.
    if (!isPublic && path === "/.well-known/oauth-protected-resource") {
      if (req.method !== "GET") return send(405, error(null, -32000, "use GET"), { Allow: "GET" });
      return send(200, { resource: `${base}/mcp`, resource_name: "p5loom", bearer_methods_supported: ["header"] });
    }
    if (path !== "/mcp") return send(404, error(null, -32000, "not found: the endpoint is /mcp"));
    if (isPublic && req.method === "OPTIONS") {
      res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, MCP-Protocol-Version, Mcp-Session-Id", "Access-Control-Max-Age": "86400" });
      return res.end();
    }
    if (req.method !== "POST") return send(405, error(null, -32000, "use POST /mcp"), { Allow: "POST" });

    const caller = auth.identify(req.headers.authorization);
    if (!caller) {
      return send(401, error(null, -32001, "unauthorized: send Authorization: Bearer <token>"), {
        "WWW-Authenticate": `Bearer realm="p5loom", resource_metadata="${base}/.well-known/oauth-protected-resource"`,
      });
    }
    // The address is used to count requests and is never logged.
    const who = isPublic ? network((callerHeader && req.headers[callerHeader]) || req.socket.remoteAddress) : caller.name;
    const slot = limiter.take(who);
    if (!slot.allowed) {
      return send(429, error(null, -32002, "too many requests: slow down and try again"), { "Retry-After": String(slot.retryAfter) });
    }

    let reply;
    try {
      const text = await readBody(req);
      const input = JSON.parse(text);
      if (Array.isArray(input)) limiter.charge(who, Math.min(input.length, MAX_BATCH) - 1);
      reply = handleAny(input, { identity: isPublic ? "public" : caller.name, audit: auditFn, ...limits });
    } catch (e) {
      if (e instanceof BodyTooLarge) {
        res.once("finish", () => req.destroy());
        return send(413, error(null, -32600, e.message), { Connection: "close" });
      }
      return send(400, error(null, -32700, e instanceof SyntaxError ? "parse error: the body is not JSON" : e.message));
    }
    if (reply === null) {
      res.writeHead(202);
      return res.end();
    }
    return send(200, reply);
  }

  // One bad request must never stop the server for everyone else.
  const server = createServer((req, res) => {
    answer(req, res).catch((e) => {
      console.error(`p5loom MCP: a request failed: ${e.message}`);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(res.writableEnded ? undefined : JSON.stringify(error(null, -32603, "internal error")));
    });
  });
  // A caller that sends its request very slowly is cut off.
  server.headersTimeout = 10_000;
  server.requestTimeout = 30_000;

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, () => resolve({ server, url: `http://${host.includes(":") && !host.startsWith("[") ? `[${host}]` : host}:${server.address().port}`, auth }));
  });
}
