// Small moving pictures that explain how something works. Each is drawn complete in the page, so it makes sense with no
// script and for readers who asked for less motion. site/assets/motion.js plays it with anime.js.
//   data-step="n"   when a part appears        class="draw"   a line that is drawn      class="pop"   a shape that appears

import { createRng } from "../src/rng.js";

const figure = (name, label, caption, viewBox, body) => `<figure class="explain" data-motion="${name}">
  <svg viewBox="${viewBox}" role="img" aria-label="${label}">${body}</svg>
  <figcaption>${caption} <button type="button" class="linkish" data-play hidden>Play again</button></figcaption>
</figure>`;

// A line that leaves one place level, and arrives level at another.
const thread = (x1, y1, x2, y2, cls, step) => `<path class="draw ${cls}" data-step="${step}" d="M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}"/>`;

export const specToPicture = figure(
  "spec",
  "Three lines of a spec on the left. A line runs from each, through a check, to the shape it becomes on the right.",
  "Each line of a spec is checked first. Then it becomes one thing in the picture.",
  "0 0 480 240",
  `<text class="mono" x="0" y="55">"circle"</text><text class="mono" x="0" y="125">"line"</text><text class="mono" x="0" y="195">"scatter"</text>
  <rect class="paper" x="290" y="14" width="186" height="212"/>
  ${thread(92, 50, 345, 80, "s2", 0)}${thread(70, 120, 300, 140, "s1", 2)}${thread(98, 190, 330, 190, "s4", 4)}
  <path class="gate" d="M196 22V218"/><text class="small" x="196" y="236" text-anchor="middle">checked</text>
  <circle class="pop f2" data-step="1" cx="383" cy="78" r="38"/>
  <path class="draw s1" data-step="3" d="M300 140L345 128L400 148L466 122"/>
  ${[[330, 190], [356, 178], [380, 200], [408, 182], [436, 196], [456, 176]].map(([x, y]) => `<circle class="pop f4" data-step="5" cx="${x}" cy="${y}" r="5"/>`).join("")}`,
);

const sales = [["Jan", 120, 55], ["Feb", 180, 120], ["Mar", 150, 185]];
export const numbersToHeights = figure(
  "scale",
  "Three numbers in a table: 120, 180 and 150. A line runs from each to its place on an axis, and a bar grows to that height.",
  "You give the numbers. The library finds the scale, and the scale decides each height.",
  "0 0 480 240",
  `${sales.map(([m, v, y]) => `<text x="0" y="${y}">${m}</text><text class="mono" x="52" y="${y}">${v}</text>`).join("")}
  <path class="gate" d="M236 14V210H474"/>
  ${[0, 100, 200].map((v) => `<text class="small" x="228" y="${214 - v * 0.95}" text-anchor="end">${v}</text>`).join("")}
  ${sales.map(([, v, y], i) => `${thread(90, y - 5, 236, 210 - v * 0.95, `s${[1, 4, 3][i]}`, i * 2)}<path class="draw thin" data-step="${i * 2 + 1}" d="M236 ${210 - v * 0.95}H${262 + i * 72}"/><rect class="grow f${[1, 4, 3][i]}" data-step="${i * 2 + 1}" x="${262 + i * 72}" y="${210 - v * 0.95}" width="52" height="${v * 0.95}"/>`).join("")}
  ${sales.map(([m], i) => `<text class="small" x="${288 + i * 72}" y="230" text-anchor="middle">${m}</text>`).join("")}`,
);

const dotsOf = (seed, left, step) => {
  const rng = createRng(seed);
  return Array.from({ length: 26 }, () => `<circle class="pop f1" data-step="${step}" cx="${(left + rng.range(8, 132)).toFixed(1)}" cy="${rng.range(38, 142).toFixed(1)}" r="${rng.range(2, 5).toFixed(1)}"/>`).join("");
};
export const sameSeed = figure(
  "seed",
  "Three boxes of random dots. The first two use seed 7 and are exactly the same. The third uses seed 8 and is different.",
  "The same seed gives the same dots, every time and on every computer.",
  "0 0 480 172",
  [[7, 0], [7, 170], [8, 340]].map(([seed, x], i) => `<text class="mono" x="${x}" y="18">"seed": ${seed}</text><rect class="paper" x="${x}" y="30" width="140" height="120"/>${dotsOf(seed, x, i)}<text class="small" x="${x + 70}" y="168" text-anchor="middle">${["", "the same", "different"][i]}</text>`).join(""),
);

const lanes = { you: 30, app: 240, loom: 450 };
const talk = [
  ["you", "app", "Chart my sales", "s2"],
  ["app", "loom", "a spec", "s1"],
  ["loom", "app", "“red” is not a colour name", "s4"],
  ["app", "loom", "the spec, corrected", "s1"],
  ["loom", "app", "the picture", "s6"],
  ["app", "you", "your chart", "s6"],
];
export const conversation = figure(
  "talk",
  "You ask your AI app for a chart. The app sends p5loom a spec, p5loom names a mistake, the app corrects it, and the picture comes back to you.",
  "You only see the first step and the last. The app and p5loom settle the rest.",
  "0 0 480 300",
  `${Object.values(lanes).map((x) => `<path class="gate" d="M${x} 30V292"/>`).join("")}
  <text x="0" y="18">You</text><text x="240" y="18" text-anchor="middle">Your AI app</text><text x="480" y="18" text-anchor="end">p5loom</text>
  ${talk.map(([from, to, words, tone], i) => {
    const [a, b] = [lanes[from], lanes[to]];
    const y = 66 + i * 43;
    const way = b > a ? 1 : -1;
    return `<path class="draw ${tone}" data-step="${i * 2}" d="M${a} ${y}H${b - way * 4}"/><path class="pop ${tone}" data-step="${i * 2 + 1}" d="M${b - way * 12} ${y - 6}L${b - way * 3} ${y}L${b - way * 12} ${y + 6}"/><text class="say pop" data-step="${i * 2}" x="${(a + b) / 2}" y="${y - 8}" text-anchor="middle">${words}</text>`;
  }).join("")}`,
);

export const sandbox = figure(
  "sandbox",
  "A sketch inside a frame sends lines towards your page, its cookies and the network. Each line stops at the wall of the frame.",
  "The sketch can draw anything inside its frame, and can reach nothing outside it.",
  "0 0 480 220",
  `<rect class="paper" x="2" y="22" width="220" height="176"/><text x="14" y="46">The sketch</text>
  ${[["Your page", 50], ["Cookies and storage", 112], ["The network", 174]].map(([name, y], i) => `${thread(112, 112, 216, y, `s${[1, 2, 4][i]}`, i * 2)}<path class="pop stop" data-step="${i * 2 + 1}" d="M230 ${y - 7}L244 ${y + 7}M244 ${y - 7}L230 ${y + 7}"/><text x="270" y="${y + 6}">${name}</text>`).join("")}
  <circle class="f3" cx="112" cy="112" r="17"/>`,
);
