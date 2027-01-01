// The p5.js sketches of the website's gallery, for an AI app to search and read. A sketch is code for the reader to run;
// this server never runs one. A sketch is found by its id in the gallery's list, never by a path.

import { CHALLENGES, SKETCHES } from "../../site/sketches.mjs";

const GALLERY = "https://p5loom.dawnshift.co/sketch/";

// Every word of the search must be in the title, the group or the summary.
export function findSketches(search = "") {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return SKETCHES.filter((s) => {
    const text = `${s.id} ${s.title} ${s.group} ${s.summary}`.toLowerCase();
    return words.every((w) => text.includes(w));
  }).map(({ id, title, group, summary }) => ({ id, title, group, summary }));
}

// One sketch as text: what it is, where it runs, who had the idea, and its code. Null when there is none with that id.
export function sketchText(id) {
  const s = SKETCHES.find((k) => k.id === id);
  if (!s) return null;
  return [
    `${s.title}. ${s.summary}`,
    `See it run: ${GALLERY}${s.id}.html`,
    ...(s.challenge ? [`After a Coding Train challenge by Daniel Shiffman: ${CHALLENGES}${s.challenge}`] : []),
    "This is a p5.js 1.11.3 program, not a p5loom spec. Paste it into https://editor.p5js.org to run or change it.",
    "",
    "```js",
    s.source.trimEnd(),
    "```",
  ].join("\n");
}
