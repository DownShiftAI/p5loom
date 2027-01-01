// The sketch pages and the galleries. A sketch runs in its sandboxed frame, one at a time. Stopping it removes the frame
// and shows its picture again, so nothing keeps moving (or using the processor) unless the reader wants it to.
import { mountSketch } from "/lib/sketch.js";

const stage = document.querySelector("[data-run]");
if (stage) {
  const still = stage.firstElementChild;
  const [toggle, again] = document.querySelectorAll(".sketch-buttons button");
  let running = null;
  const stop = () => {
    running?.destroy();
    running = null;
    still.hidden = false;
    toggle.textContent = "Run";
    again.disabled = true;
  };
  const start = () => {
    stop();
    running = mountSketch(stage, { src: `/sketches/${stage.dataset.run}/`, width: 640, height: 400, title: `${stage.dataset.title}, a p5.js sketch` });
    still.hidden = true;
    toggle.textContent = "Stop";
    again.disabled = false;
  };
  document.querySelector(".sketch-buttons").hidden = false;
  toggle.addEventListener("click", () => (running ? stop() : start()));
  again.addEventListener("click", start);
  // A reader who asked for less motion starts it by hand.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) stop();
  else start();
}

const find = document.getElementById("find");
if (find) {
  const items = [...document.querySelectorAll("[data-words]")];
  find.parentElement.hidden = false;
  find.addEventListener("input", () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const li of items) li.hidden = !words.every((w) => li.dataset.words.includes(w));
    for (const g of document.querySelectorAll(".sketch-group")) g.hidden = !g.querySelector("li:not([hidden])");
    const n = items.filter((li) => !li.hidden).length;
    document.getElementById("find-count").textContent = words.length ? (n ? `${n} found` : "Nothing found. Try a shorter word.") : "";
  });
}
