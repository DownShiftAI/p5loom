// How to add p5loom to each AI app. One place: the setup page, the home page and llms.txt all read it.
// The command runs the server straight from GitHub, so there is nothing to download by hand and no path to fill in.
import { P5_INTEGRITY, P5_SRC } from "../src/sketch.js";

// p5.js for a reader's own page, with its hash, so the browser refuses a changed file.
export const P5_TAG = `<script src="${P5_SRC}"
  integrity="${P5_INTEGRITY}"
  crossorigin="anonymous"></script>`;

const PACKAGE = "github:DownShiftAI/p5loom";
const args = ["-y", PACKAGE];
const json = (v) => JSON.stringify(v, null, 2).replace(/\[\s+("[^\]]*")\s+\]/g, (_, list) => `[${list.replace(/\s+/g, " ")}]`);
const server = { command: "npx", args };

export const RUN = `npx ${args.join(" ")}`;
export const INSTALL = `npm install ${PACKAGE}`;
export const CLAUDE_CODE = `claude mcp add p5loom -- ${RUN}`;
export const PLUGIN = "/plugin install p5loom --marketplace DownShiftAI/p5loom"; // Claude Code 2.1.275 or later

export const APPS = [
  { id: "claude-code", name: "Claude Code", where: "Run this in a terminal. On Windows, outside WSL, put <code>cmd /c</code> before <code>npx</code>.", sample: CLAUDE_CODE, lang: "sh" },
  { id: "claude-desktop", name: "Claude Desktop", where: "Open Settings, then Developer, then Edit Config. Put this in <code>claude_desktop_config.json</code> and restart the app.", sample: json({ mcpServers: { p5loom: server } }), lang: "json" },
  { id: "cursor", name: "Cursor", where: "Put this in <code>.cursor/mcp.json</code> in your project, or <code>~/.cursor/mcp.json</code> for every project.", sample: json({ mcpServers: { p5loom: server } }), lang: "json" },
  { id: "vs-code", name: "VS Code", where: "Put this in <code>.vscode/mcp.json</code> in your project.", sample: json({ servers: { p5loom: { type: "stdio", ...server } } }), lang: "json" },
  { id: "codex", name: "Codex", where: "Put this in <code>~/.codex/config.toml</code>.", sample: `[mcp_servers.p5loom]\ncommand = "npx"\nargs = ["${args.join('", "')}"]`, lang: "toml" },
];

export const ASK_AI = "Read https://p5loom.dawnshift.co/llms.txt and set up p5loom for me. Tell me what you will change before you change it.";

// The same server, run by this site, for apps that take an address. Nothing to install.
export const ONLINE = "https://p5loom.dawnshift.co/mcp";
export const ONLINE_CLAUDE_CODE = `claude mcp add --transport http p5loom ${ONLINE}`;
export const ONLINE_APPS = [
  { id: "online-claude", name: "Claude on the web and Claude Desktop", where: "Open Settings, then Connectors, then Add custom connector. Call it p5loom and paste this address. It needs no sign-in.", sample: ONLINE, lang: "text" },
  { id: "online-claude-code", name: "Claude Code", where: "Run this in a terminal.", sample: ONLINE_CLAUDE_CODE, lang: "sh" },
  { id: "online-cursor", name: "Cursor", where: "Put this in <code>.cursor/mcp.json</code> in your project, or <code>~/.cursor/mcp.json</code> for every project.", sample: json({ mcpServers: { p5loom: { url: ONLINE } } }), lang: "json" },
  { id: "online-vs-code", name: "VS Code", where: "Put this in <code>.vscode/mcp.json</code> in your project.", sample: json({ servers: { p5loom: { type: "http", url: ONLINE } } }), lang: "json" },
  { id: "online-codex", name: "Codex", where: "Put this in <code>~/.codex/config.toml</code>.", sample: `[mcp_servers.p5loom]\nurl = "${ONLINE}"`, lang: "toml" },
];
