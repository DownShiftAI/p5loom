// The example specs that ship with p5loom. An example is found by its id in the catalogue, never by a path.

import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(`../../examples/${name}.json`, import.meta.url), "utf8");

export const CATALOG = JSON.parse(read("catalog"));

// The JSON text of one example, or null when there is none with that id.
export const exampleText = (id) => (CATALOG.some((e) => e.id === id) ? read(id) : null);
