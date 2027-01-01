#!/usr/bin/env node
// Turns the p5loom blocks in a Markdown file into SVG files, for places that do not know p5loom, such as GitHub.
//
//   p5loom-md guide.src.md -o guide.md
//
// Writes guide.md, and guide-images/picture-1.svg and so on beside it. The source file is never changed.
// Exit code 1 if a block has a mistake; then nothing is written.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { drawBlock, replaceFences } from "../src/markdown.js";

const args = process.argv.slice(2);
const at = args.findIndex((a) => a === "-o" || a === "--out");
const output = at >= 0 ? args[at + 1] : undefined;
const inputs = args.filter((a, i) => at < 0 || (i !== at && i !== at + 1));

if (args.includes("-h") || args.includes("--help") || inputs.length !== 1 || !output) {
  console.log("Usage: p5loom-md <source.md> -o <result.md>\n\nDraws each ```p5loom block as an SVG file, and writes Markdown that shows them.");
  process.exit(args.includes("-h") || args.includes("--help") ? 0 : 2);
}

function run() {
  const [input] = inputs;
  if (resolve(input) === resolve(output)) throw new Error("the result must be a different file, or your specs would be lost");
  const folder = `${basename(output).replace(/\.[^.]+$/, "")}-images`;
  const pictures = [];
  const mistakes = [];
  const text = replaceFences(readFileSync(input, "utf8"), (source, caption, number) => {
    const { svg, description, problems } = drawBlock(source, caption);
    if (problems) {
      mistakes.push(`picture ${number}:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
      return "";
    }
    const name = `picture-${number}.svg`;
    pictures.push([name, `${svg}\n`]);
    const alt = description.replace(/\s+/g, " ").replace(/[\\[\]]/g, "\\$&");
    return `![${alt}](${encodeURI(folder).replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"))}/${name})`;
  });
  if (mistakes.length) throw new Error(`nothing was written.\n${mistakes.join("\n")}`);
  const beside = dirname(resolve(output));
  mkdirSync(pictures.length ? join(beside, folder) : beside, { recursive: true });
  for (const [name, svg] of pictures) writeFileSync(join(beside, folder, name), svg);
  writeFileSync(output, text);
  console.log(`${output}: ${pictures.length} picture${pictures.length === 1 ? "" : "s"}`);
}

try {
  run();
} catch (e) {
  console.error(`p5loom-md: ${e.message}`);
  process.exit(1);
}
