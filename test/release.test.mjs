import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { releaseNotes, releaseProblems } from "../scripts/release-check.mjs";

const files = (version = "1.2.3", change = {}) => ({
  "package.json": JSON.stringify({ version, mcpName: "io.github.x/y" }),
  "package-lock.json": JSON.stringify({ version }),
  ".claude-plugin/plugin.json": JSON.stringify({ version }),
  "server.json": JSON.stringify({ name: "io.github.x/y", version, packages: [{ version }] }),
  "README.md": "npm install p5loom",
  "CHANGELOG.md": `# Changelog\n\n## Unreleased\n\n- later\n\n## ${version}\n\n- this one\n\n## 0.0.1\n\n- old\n`,
  ...change,
});
const problems = (tag, f) => releaseProblems(tag, (name) => f[name]);

test("a tag goes out only when every file names its version", () => {
  assert.deepEqual(problems("v1.2.3", files()), []);
  assert.equal(problems("v1.2.4", files()).length, 6);
  assert.match(problems("1.2.3", files())[0], /not a version tag/);
  assert.match(problems("v1.2.3", files("1.2.3", { "README.md": "p5loom is not on npm yet" }))[0], /README/);
  assert.match(problems("v1.2.3", files("1.2.3", { "package.json": JSON.stringify({ version: "1.2.3", mcpName: "io.github.x/y", private: true }) }))[0], /private/);
});

test("release notes are that version's part of the changelog only", () => {
  assert.equal(releaseNotes("1.2.3", files()["CHANGELOG.md"]), "- this one");
  assert.equal(releaseNotes("9.9.9", files()["CHANGELOG.md"]), "");
});

test("server.json fits the MCP registry and names the npm package", () => {
  const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
  const pkg = read("package.json"), server = read("server.json");
  assert.ok(server.description.length <= 100, `${server.description.length} characters, the registry allows 100`);
  assert.equal(server.name, pkg.mcpName);
  assert.equal(server.packages[0].identifier, pkg.name);
  assert.equal(server.version, pkg.version);
});
