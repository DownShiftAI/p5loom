# Changelog

## Unreleased

- Fixed: chart elements that share a frame now share one x and one y scale. Bars line up with their labels, and two series can be compared.
- Fixed: an axis that crosses zero always shows zero. Bars always start at zero.
- Fixed: the MCP reference and element list now cover data tables and every chart element.
- Changed: unknown fields are refused, with a suggestion. A picture draws at most 200,000 shapes.
- Changed: new light and dark themes and chart style. `accent` is now indigo.
- Added: three examples to move: cooling drinks, a solar eclipse, and a square wave built from sine waves.
- Changed: the website has a new look that matches the pictures, one menu on phones, grouped docs links, and a playground that can be used without writing JSON.
- Added: `series-1` to `series-6` colours, `heading` on axes and `label` on paths.
- Added: a Claude Code plugin, setup samples for five AI apps that run straight from GitHub, and `llms.txt` for AI apps.
- Added: five mathematics examples: sunflower seeds, times tables on a circle, the normal curve, doubling, and pi from dots.
- Website: 110 p5.js sketches with their code (85 Coding Train challenges and 25 from mathematics), coloured code samples with copy buttons, and moving diagrams.

## 0.1.0

First release.

- Spec format version 1: circle, rect, line, scatter and seeded random-dots elements, on normalised coordinates with theme tokens.
- Controls: sliders, toggles and selects, bound to fields with `{ "control": id }`; `when` hides an element.
- Charts: named data tables, band, linear and log scales, axes, bars, points, paths, text and legends.
- Shareable control state in the URL (`shareKey`), and live announcements for screen readers.
- Code mode: p5.js sketches in a sandboxed frame, with a strict per-frame policy.
- Wrappers: a `<p5-loom>` web component, and React and Vue components.
- SVG output from the same plan as the browser picture.
- MCP server (stdio and HTTP), with bearer-token authentication, rate limits, an audit log, resources and prompts.
- JSON Schema for version 1 specs (`p5loom/schema.json`) and TypeScript declarations.
