# Changelog

## 0.2.0

The first version on npm.

Security (details in `docs/security-review-2027-01.md`):

- Fixed: an HTTP request for the address `//` stopped the MCP server, with no token needed.
- Fixed: a chart with an extremely small or large number never finished drawing. Table numbers now run from 1e-100 to 1e100 either side of zero.
- Fixed: many charts on one table could turn a small spec into a huge picture. Every row read now counts toward the limit of 200,000 shapes.
- Fixed: some broken specs made `validateSpec` throw instead of listing the problem.
- Changed: a batch of MCP messages counts as that many requests. With no token, requests must be addressed to this computer by name.
- Changed: the site and sketch frames load one exact p5.js file, checked by its hash.
- Added: code, dependency, secret and OWASP ZAP scans before each release, and `SECURITY.md`.

Other changes:

- Added: the MCP server is online at `https://p5loom.dawnshift.co/mcp`, with nothing to install. `p5loom-mcp --http --public` runs your own.
- Added: the MCP tools `p5loom_list_sketches` and `p5loom_get_sketch` give an AI app the code of the gallery's 111 sketches.
- Fixed: chart elements that share a frame now share one x and one y scale. Bars line up with their labels, and two series can be compared.
- Fixed: an axis that crosses zero always shows zero. Bars always start at zero.
- Fixed: the MCP reference and element list now cover data tables and every chart element.
- Changed: unknown fields are refused, with a suggestion, in the canvas, controls and legends too.
- Fixed: the web component sent `p5loom-change` twice, and kept an old error message above a new picture.
- Fixed: the React and Vue components ignore a value with no control, and a slider stops at its last whole step.
- Changed: a picture draws at most 200,000 shapes.
- Changed: new light and dark themes and chart style. `accent` is now indigo.
- Added: three examples to move: cooling drinks, a solar eclipse, and a square wave built from sine waves.
- Changed: the website has a new look that matches the pictures, one menu on phones, grouped docs links, and a playground that can be used without writing JSON.
- Added: `series-1` to `series-6` colours, `heading` on axes and `label` on paths.
- Added: a Claude Code plugin, setup samples for five AI apps, and `llms.txt` for AI apps.
- Added: five mathematics examples: sunflower seeds, times tables on a circle, the normal curve, doubling, and pi from dots.
- Added: Markdown support. A `p5loom` code block becomes a picture, with plugins for markdown-it and remark, a browser function, and the `p5loom-md` command for GitHub READMEs.
- Added: releases publish themselves from a version tag, to npm and the MCP registry, with no stored token.
- Website: 111 p5.js sketches with their code (86 Coding Train challenges and 25 from mathematics), coloured code samples with copy buttons, and moving diagrams.

## 0.1.0

First version, on GitHub only.

- Spec format version 1: circle, rect, line, scatter and seeded random-dots elements, on normalised coordinates with theme tokens.
- Controls: sliders, toggles and selects, bound to fields with `{ "control": id }`; `when` hides an element.
- Charts: named data tables, band, linear and log scales, axes, bars, points, paths, text and legends.
- Shareable control state in the URL (`shareKey`), and live announcements for screen readers.
- Code mode: p5.js sketches in a sandboxed frame, with a strict per-frame policy.
- Wrappers: a `<p5-loom>` web component, and React and Vue components.
- SVG output from the same plan as the browser picture.
- MCP server (stdio and HTTP), with bearer-token authentication, rate limits, an audit log, resources and prompts.
- JSON Schema for version 1 specs (`p5loom/schema.json`) and TypeScript declarations.
