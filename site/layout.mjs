// Page shell: one header, one menu on phones, grouped docs links at the side, and what is on the page at the other side.
// Scripts are external files only, so the site works under a strict Content-Security-Policy.

import { DARK, LIGHT } from "./brand.mjs";

import { P5_INTEGRITY, P5_SRC } from "../src/sketch.js";
export const SITE = "https://p5loom.dawnshift.co";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The mark: two threads across, two down, each passing over one and under the next. The gaps are where one goes under.
export const WEAVE = {
  weft: "M3 11H17M25 11H29M3 21H7M15 21H29",
  warp: "M11 3V7M11 15V29M21 3V17M21 25V29",
};
const MARK = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="weft" d="${WEAVE.weft}"/><path class="warp" d="${WEAVE.warp}"/></svg>`;

const link = (s, current) => `<a href="${s.href}"${s.href === current ? ' aria-current="page"' : ""}>${esc(s.label)}</a>`;

const groupsHtml = (groups, current) =>
  groups.map((g) => `<div class="group"><p>${esc(g.label)}</p>${g.pages.map((d) => link(d, current)).join("")}</div>`).join("\n        ");

const slug = (html) => html.replace(/<[^>]+>|&[a-z]+;/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Gives every section heading an id, so it can be linked to, and returns the list for "On this page".
function withIds(body) {
  const used = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const toc = [];
  const html = body.replace(/<h2( id="([^"]+)")?>(.*?)<\/h2>/g, (_, _attr, given, text) => {
    let id = given ?? slug(text);
    for (let n = 2; !given && used.has(id); n += 1) id = `${slug(text)}-${n}`;
    used.add(id);
    toc.push({ id, text: text.replace(/<[^>]+>/g, "") });
    return `<h2 id="${id}">${text}</h2>`;
  });
  return { html: html.replaceAll("<table>", '<div class="table"><table>').replaceAll("</table>", "</table></div>"), toc };
}

export function renderPage({ title, description, path, body, sections, groups = [], demos = false, modules = [], wide = false, image, canonicalBase = SITE }) {
  const pageTitle = path === "/" ? "p5loom: describe a picture, then move it" : `${title} · p5loom`;
  const canonical = `${canonicalBase}${path}`;
  const extra = modules.map((m) => `  <script type="module" src="${esc(m)}"></script>\n`).join("");
  const reading = groups.flatMap((g) => g.pages);
  const at = reading.findIndex((d) => d.href === path);
  // Which link in the header is lit: the page itself, or Docs for any docs page the header does not name.
  const lit = sections.some((s) => s.href === path) ? path : path.startsWith("/sketch/") || wide ? "/docs/examples.html" : at >= 0 ? "/docs/getting-started.html" : path;
  const nav = sections
    .map((s) => (s.href === lit ? `<a href="${s.href}" aria-current="${s.href === path ? "page" : "true"}">${esc(s.label)}</a>` : link(s, path)))
    .join("\n        ");

  let main = `  <main id="main" class="wrap">\n${body}\n  </main>`;
  if (at >= 0) {
    const { html, toc } = withIds(body);
    const [prev, next] = [reading[at - 1], reading[at + 1]];
    main = `  <div class="wrap docs${wide ? " wide" : ""}">
    <nav class="subnav" aria-label="Documentation">
        ${groupsHtml(groups, path)}
    </nav>
    <main id="main" class="doc">
${html}
      <nav class="turn" aria-label="Next and previous page">
        ${prev ? `<a href="${prev.href}" rel="prev"><span>Previous</span> ${esc(prev.label)}</a>` : ""}
        ${next ? `<a href="${next.href}" rel="next"><span>Next</span> ${esc(next.label)}</a>` : ""}
      </nav>
    </main>
    ${toc.length > 2 && !wide ? `<nav class="toc" aria-label="On this page"><p>On this page</p>${toc.map((t) => `<a href="#${t.id}">${t.text}</a>`).join("")}</nav>` : ""}
  </div>`;
  }

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:title" content="${esc(pageTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${esc(canonical)}">${image ? `\n  <meta property="og:image" content="${esc(canonicalBase + image)}">` : ""}
  <meta name="theme-color" content="${LIGHT.ground}" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="${DARK.ground}" media="(prefers-color-scheme: dark)">
  <link rel="preload" href="/assets/fonts/anek-latin-400-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/anek-latin-expanded-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/tokens.css">
  <link rel="stylesheet" href="/assets/fonts.css">
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
  <script src="/assets/theme-choice.js"></script>
${/data-motion|<pre/.test(main) ? `  <script type="module" src="/assets/motion.js"></script>\n` : ""}${demos ? `  <script defer src="${P5_SRC}" integrity="${P5_INTEGRITY}" crossorigin="anonymous"></script>\n` : ""}  <script type="module" src="/assets/site.js"></script>
${extra}</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <div class="wrap bar-top">
      <a class="brand" href="/" aria-label="p5loom, home">${MARK}<span>p5loom</span></a>
      <nav class="main-nav" aria-label="Main">
        ${nav}
      </nav>
      <button type="button" id="theme-toggle" class="icon" aria-label="Switch between light and dark" title="Light or dark"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z"/></svg></button>
      <details class="menu">
        <summary>Menu</summary>
        <nav aria-label="All pages">
        <div class="group main">${nav}</div>
        ${groupsHtml(groups, path)}
        </nav>
      </details>
    </div>
  </header>
${main}
  <footer class="foot">
    <div class="wrap">
      <p>p5loom is open source under the MIT licence. Built on p5.js. Made by Dawnshift.</p>
      <p><a href="https://github.com/DownShiftAI/p5loom">Source code</a> <a href="/docs/security.html">Security</a> <a href="/docs/roadmap.html">Roadmap</a> <a href="/sitemap.xml">Sitemap</a></p>
    </div>
  </footer>
</body>
</html>
`;
}
