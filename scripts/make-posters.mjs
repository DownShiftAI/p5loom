#!/usr/bin/env node
// Runs every gallery sketch in Chrome and saves the picture the galleries show for it. Fails if a sketch reports an
// error, draws nothing, or loads anything it should not.
//   npm run docs && node scripts/make-posters.mjs [id ...]        write site/assets/posters/<id>.webp
//   node scripts/make-posters.mjs --check [--part 1/3]            run them only, and write nothing

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { startServer } from "./serve-docs.mjs";
import { SKETCHES } from "../site/sketches.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const part = args.includes("--part") ? args[args.indexOf("--part") + 1].split("/").map(Number) : null;
const ids = args.filter((a) => SKETCHES.some((s) => s.id === a));
const PAGES = 4;
// Pictures that need longer to grow into something worth showing (milliseconds, at 60 frames a second).
const SLOW = { "climate-spiral": 9000, springs: 700, "soft-body": 900, "double-pendulum": 4500, "simple-pendulum": 5200, "menger-sponge": 300, "smart-rockets": 33000, "langtons-ant": 9000, "dla-tree": 8000, "chaos-game": 4000, "barnsley-fern": 6000, "brownian-snowflake": 8000, "apollonian-gasket": 6000, "toothpicks": 900, plinko: 20000, "falling-sand": 8000, "space-colonization": 5000, "maze-generator": 5000, "a-star": 3500, "golden-spiral": 8500, "dragon-curve": 9000, spirograph: 6000, "lissajous-table": 6500, "pi-by-chance": 6000, "buffon-needle": 3000, collatz: 7000, "hilbert-curve": 7000, "prime-spiral": 7000, "recaman-sequence": 4500, "sieve-of-eratosthenes": 6000, "random-walker": 5000, "flow-field": 5000, attraction: 4000, "circle-packing": 5000, "wolfram-rules": 2500, kaleidoscope: 8000, "pi-collisions": 2500, "elastic-collisions": 2000, "black-hole": 3500, "epicycles": 4500, "sandpiles": 5000, "reaction-diffusion": 7000, "wave-function-collapse": 5000, "fourier-series": 5000, pythagoras: 1000, "ten-print": 4000, "gift-wrapping": 4500, "heart-curve": 4200, "bubble-sort": 4000, quicksort: 2800, "rose-curve": 5200, "leibniz-pi": 4000, "circle-morphing": 1000, fireworks: 4300, fire: 3000, "cube-projection": 1500, tesseract: 1500, "central-limit": 2500, "matrix-transform": 4700, phyllotaxis: 3500, "poisson-disc": 4000, "self-avoiding-walk": 4000, "lorenz-attractor": 8000 };

const still = (s) => SLOW[s.id] ?? 2000;

const list = SKETCHES.filter((s) => !ids.length || ids.includes(s.id)).filter((_, i) => !part || i % part[1] === part[0] - 1);
// The slowest first, so the last page to finish is not a long one.
const queue = [...list].sort((a, b) => still(b) - still(a));
const problems = [];
const { server, url } = await startServer({ dir: join(root, "dist") });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"],
});

async function worker() {
  for (let s = queue.shift(); s; s = queue.shift()) {
    const page = await browser.newPage();
    const say = (what) => problems.push(`${s.id}: ${what}`);
    try {
      page.on("pageerror", (e) => say(e.message));
      page.on("console", (m) => m.type() === "error" && !/accelerometer|favicon/.test(m.text()) && say(m.text()));
      await page.setViewport({ width: 480, height: 480 });
      await page.goto(`${url}/sketches/${s.id}/`, { waitUntil: "load", timeout: 30000 });
      await page.waitForSelector("canvas", { timeout: 10000 });
      // The frames are stepped by hand, as fast as they can be drawn. Chrome only animates the page in front, and this way
      // every run draws the same number of frames.
      const frames = Math.round((checkOnly ? Math.min(60, still(s) / 16) : still(s) / 16));
      const cost = await page.evaluate((n) => {
        if (window.isLooping && !window.isLooping()) return 0; // drawn once, on request
        window.noLoop();
        window.randomSeed(4);
        const from = performance.now();
        for (let i = 0; i < n; i++) window.redraw();
        return (performance.now() - from) / n;
      }, frames);
      const seen = await page.evaluate(() => {
        const c = document.querySelector("canvas");
        // Every pixel is read: a small copy can miss a thin line or a single dot.
        const copy = Object.assign(document.createElement("canvas"), { width: c.width, height: c.height });
        copy.getContext("2d").drawImage(c, 0, 0);
        const d = copy.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        const tones = new Set();
        for (let i = 0; i < d.length; i += 4) tones.add(`${d[i] >> 3},${d[i + 1] >> 3},${d[i + 2] >> 3}`);
        return { tones: tones.size, wide: c.width, high: c.height, controls: document.querySelectorAll("label input").length };
      });
      if (seen.tones < 2) say(`looks empty (${seen.tones} tones)`);
      if (seen.wide !== 640 || seen.high !== s.height) say(`canvas is ${seen.wide} by ${seen.high}, not 640 by ${s.height}`);
      if (seen.controls !== s.controls) say(`${seen.controls} labelled controls, not ${s.controls}`);
      if (cost > 25) console.log(`  slow ${s.id}: ${cost.toFixed(0)} ms a frame`);
      if (!checkOnly) {
        const picture = await page.evaluate((high) => {
          const small = Object.assign(document.createElement("canvas"), { width: 480, height: (480 * high) / 640 });
          const at = small.getContext("2d");
          at.fillStyle = "#131b30";
          at.fillRect(0, 0, 480, 480);
          at.imageSmoothingQuality = "high";
          at.drawImage(document.querySelector("canvas"), 0, 0, small.width, small.height);
          return small.toDataURL("image/webp", 0.75).split(",")[1];
        }, s.height);
        mkdirSync(join(root, "site/assets/posters"), { recursive: true });
        writeFileSync(join(root, "site/assets/posters", `${s.id}.webp`), Buffer.from(picture, "base64"));
      }
    } catch (err) {
      say(err.message);
    } finally {
      await page.close();
    }
  }
}

try {
  await Promise.all(Array.from({ length: PAGES }, worker));
} finally {
  await browser.close();
  server.close();
}
for (const p of problems) console.log(`  FAIL ${p}`);
console.log(`${list.length} sketches run, ${problems.length} problems`);
process.exitCode = problems.length ? 1 : 0;
