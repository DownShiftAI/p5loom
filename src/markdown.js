// Pictures inside Markdown. A fenced block whose language is p5loom holds a spec:
//
//   ```p5loom Sales rose in March
//   { "version": 1, "seed": 1, "canvas": { "width": 640, "height": 400 }, "elements": [ ... ] }
//   ```
//
// The words after "p5loom" are the caption. A block with a mistake shows what is wrong in its place, never a broken page.
//
//   markdownIt.use(markdownItP5Loom)       markdown-it, VitePress, Eleventy
//   remark().use(remarkP5Loom)             remark, MDX, Astro
//   drawCodeBlocks(element, { p5 })        HTML already in the page; with p5, sliders work
//   replaceFences(text, draw)              anything else, and the p5loom-md command

import { validateSpec } from "./spec.js";
import { buildPlan } from "./plan.js";
import { describePlan } from "./describe.js";
import { renderSvg } from "./svg.js";
import { assertSize } from "./policy.js";
import { show } from "./check.js";
import { mount } from "./index.js";

const LANGUAGE = "p5loom";
/** Pictures drawn per document. The rest keep their text, so one long page cannot hold a server for minutes. */
export const MAX_PICTURES = 50;
const MAX_PROBLEMS = 10;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "p5loom Sales in March" gives "Sales in March"; another language gives null.
function captionOf(info) {
  const [, language, rest] = /^\s*(\S*)\s*([\s\S]*)$/.exec(info ?? "");
  return language.toLowerCase() === LANGUAGE ? rest.trim() : null;
}

/** Draws the text of one block. Gives { spec, svg, description }, or { problems } when there is no picture to draw. */
export function drawBlock(source, caption = "") {
  try {
    assertSize(source);
    let spec;
    try {
      spec = JSON.parse(source);
    } catch (e) {
      return { problems: [`this is not valid JSON: ${show(e.message)}`] };
    }
    const problems = validateSpec(spec);
    if (problems.length) return { problems };
    const plan = buildPlan(spec);
    const description = [caption && caption.replace(/[.\s]*$/, "."), describePlan(plan)].filter(Boolean).join(" ");
    return { spec, description, svg: renderSvg(plan, description).trim() };
  } catch (e) {
    return { problems: [e.message] };
  }
}

const problemText = (problems) =>
  [
    "p5loom could not draw this picture:",
    ...problems.slice(0, MAX_PROBLEMS).map((p) => `- ${p}`),
    ...(problems.length > MAX_PROBLEMS ? [`- and ${problems.length - MAX_PROBLEMS} more`] : []),
  ].join("\n");

/** One block as HTML: a figure with the picture, or the list of problems. Everything from the block is escaped. */
export function blockHtml(source, caption = "") {
  const { svg, problems } = drawBlock(source, caption);
  if (problems) return `<pre class="p5loom-problem"><code>${esc(problemText(problems))}</code></pre>\n`;
  // A blank line would end an HTML block in Markdown, and a label may hold one.
  return `<figure class="p5loom p5loom-md">${svg.replace(/\s*\n\s*/g, " ")}${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>\n`;
}

/** A markdown-it plugin. */
export function markdownItP5Loom(md) {
  const next = md.renderer.rules.fence;
  const drawn = new WeakMap(); // pictures so far, for each document being written
  md.renderer.rules.fence = (tokens, i, options, env, self) => {
    const caption = captionOf(md.utils.unescapeAll(tokens[i].info));
    const before = drawn.get(tokens) ?? 0;
    if (caption === null || before >= MAX_PICTURES) return next(tokens, i, options, env, self);
    drawn.set(tokens, before + 1);
    return blockHtml(tokens[i].content, caption);
  };
}

/** A remark plugin. Later steps must let HTML through: for example remark-html with { sanitize: false }, or rehype-raw. */
export function remarkP5Loom() {
  return (tree) => {
    let drawn = 0;
    const walk = (node) => {
      for (const [i, child] of (node.children ?? []).entries()) {
        if (child.type !== "code") walk(child);
        else if (child.lang?.toLowerCase() === LANGUAGE && drawn < MAX_PICTURES) {
          drawn += 1;
          node.children[i] = { type: "html", value: blockHtml(child.value, child.meta ?? "").trim(), position: child.position };
        }
      }
    };
    walk(tree);
  };
}

/**
 * Replaces each p5loom block in Markdown text with what draw(source, caption, number) returns, and leaves the rest as it
 * was. Blocks inside another code block are examples, so they stay. A block must start at most three spaces in.
 */
export function replaceFences(markdown, draw) {
  const lines = markdown.split("\n");
  const out = [];
  let open = null, drawn = 0;
  for (const line of lines) {
    const bare = line.replace(/\r$/, "");
    if (!open) {
      const [, mark, info] = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(bare) ?? [];
      if (mark && !(mark[0] === "`" && info.includes("`"))) open = { mark, caption: captionOf(info), lines: [line] };
      else out.push(line);
      continue;
    }
    open.lines.push(line);
    const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(bare)?.[1];
    if (!close || close[0] !== open.mark[0] || close.length < open.mark.length) continue;
    if (open.caption === null || drawn >= MAX_PICTURES) out.push(...open.lines);
    else {
      drawn += 1;
      out.push(draw(open.lines.slice(1, -1).join("\n"), open.caption, drawn));
    }
    open = null;
  }
  if (open) out.push(...open.lines);
  return out.join("\n");
}

/**
 * Draws every p5loom code block inside element, for pages whose Markdown is already HTML. With the p5 constructor the
 * pictures have their sliders; without it they are still pictures. Returns how many were drawn. Browser only.
 */
export function drawCodeBlocks(element, { p5 } = {}) {
  const blocks = [...element.querySelectorAll(`pre > code.language-${LANGUAGE}`)].slice(0, MAX_PICTURES);
  let drawn = 0;
  for (const code of blocks) {
    const place = document.createElement("div");
    const { spec, problems } = drawBlock(code.textContent);
    if (p5 && !problems) mount(place, spec, { p5 });
    else place.innerHTML = blockHtml(code.textContent);
    code.parentElement.replaceWith(place);
    if (!problems) drawn += 1;
  }
  return drawn;
}
