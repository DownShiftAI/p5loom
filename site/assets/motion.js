// Plays the explaining pictures (site/motion.mjs) with anime.js, and adds a copy button to each code sample.
import { animate, createDrawable, createTimeline } from "/assets/vendor/anime-5.1.0.min.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const STEP = 420;

// Parts with a lower data-step move first. Parts with the same step move together, one just after another.
function build(figure) {
  const line = createTimeline({ autoplay: false, defaults: { ease: "inOut(2)" } });
  const steps = new Map();
  for (const part of figure.querySelectorAll("[data-step]")) {
    const n = Number(part.dataset.step);
    steps.set(n, [...(steps.get(n) ?? []), part]);
  }
  for (const [n, parts] of steps) {
    parts.forEach((part, i) => {
      const at = n * STEP + i * 25;
      if (part.classList.contains("draw")) line.add(createDrawable(part), { draw: ["0 0", "0 1"], duration: STEP + 180 }, at);
      else if (part.classList.contains("grow")) line.add(part, { scaleY: [0, 1], duration: STEP + 120, ease: "out(3)" }, at);
      else line.add(part, { opacity: [0, 1], scale: [0.6, 1], duration: 320, ease: "out(3)" }, at);
    });
  }
  return line;
}

for (const figure of document.querySelectorAll("[data-motion]")) {
  const button = figure.querySelector("[data-play]");
  button.hidden = false;
  if (calm.matches) button.textContent = "Play";
  let line = null;
  const play = () => {
    line ??= build(figure);
    line.restart();
  };
  button.addEventListener("click", play);
  if (calm.matches) continue;
  // It waits at its first moment until the reader gets to it, then plays once.
  line = build(figure);
  line.init();
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    play();
  }, { threshold: 0.5 });
  seen.observe(figure.querySelector("svg"));
}

for (const pre of document.querySelectorAll("pre.code")) {
  const box = document.createElement("div");
  box.className = "sample";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy this code");
  const said = document.createElement("span");
  said.className = "sr-only";
  said.setAttribute("role", "status");
  pre.replaceWith(box);
  box.append(pre, button, said);
  let timer = 0;
  button.addEventListener("click", async () => {
    let words = "Copied";
    try {
      await navigator.clipboard.writeText(pre.textContent);
      if (!calm.matches) animate(button, { scale: [0.9, 1], duration: 260, ease: "out(3)" });
    } catch {
      words = "Press Ctrl+C";
      getSelection().selectAllChildren(pre);
    }
    button.textContent = words;
    said.textContent = words;
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = "Copy";
      said.textContent = "";
    }, 1800);
  });
}
