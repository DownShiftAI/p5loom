// Checks that a version tag and the files agree, then prints that version's part of the changelog.
//   node scripts/release-check.mjs v0.2.0
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** What stops this tag from being released. `read` returns a file's text. An empty list means it may go out. */
export function releaseProblems(tag, read) {
  const json = (file) => JSON.parse(read(file));
  const problems = [];
  const version = /^v(\d+\.\d+\.\d+)$/.exec(tag)?.[1];
  if (!version) return [`"${tag}" is not a version tag such as v0.2.0`];
  const pkg = json("package.json"), server = json("server.json");
  const versions = {
    "package.json": pkg.version,
    "package-lock.json": json("package-lock.json").version,
    ".claude-plugin/plugin.json": json(".claude-plugin/plugin.json").version,
    "server.json": server.version,
    "server.json, packages[0]": server.packages[0].version,
  };
  for (const [file, found] of Object.entries(versions)) if (found !== version) problems.push(`${file} says ${found}, the tag says ${version}`);
  if (pkg.mcpName !== server.name) problems.push("mcpName in package.json and name in server.json differ");
  if (pkg.private) problems.push("package.json still says private");
  if (/not on npm yet/.test(read("README.md"))) problems.push('README.md still says "not on npm yet"');
  if (!releaseNotes(version, read("CHANGELOG.md"))) problems.push(`CHANGELOG.md has no text under "## ${version}"`);
  return problems;
}

export function releaseNotes(version, changelog) {
  const part = changelog.split(/^## /m).find((p) => p.split("\n")[0].trim().split(" ")[0] === version);
  return part ? part.slice(part.indexOf("\n")).trim() : "";
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const tag = process.argv[2] ?? "";
  const problems = releaseProblems(tag, read);
  if (problems.length) {
    console.error(problems.map((p) => `- ${p}`).join("\n"));
    process.exit(1);
  }
  console.log(releaseNotes(tag.slice(1), read("CHANGELOG.md")));
}
