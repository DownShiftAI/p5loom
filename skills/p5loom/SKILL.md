---
name: p5loom
description: Use when the user wants a chart, a graph, or a simple explanatory picture with p5loom, wants sliders on one, or asks to check or fix a p5loom spec.
---

# Make a picture with p5loom

A p5loom picture is a JSON object called a spec. It holds data and names, never code.

## Steps

1. Call `p5loom_reference` once to learn the format. Do not write fields from memory.
2. Say in one sentence what the reader should notice. Choose the picture from that:
   - compare categories: `bars`
   - a change over an ordered axis: `path`
   - two numbers for each thing: `points`
   - an idea rather than data: shapes with a slider or a toggle
3. If an example is close, start from it: `p5loom_list_examples`, then `p5loom_get_example`.
4. Write the spec. Call `p5loom_validate` and fix exactly the fields it names, until it is valid.
5. Call `p5loom_describe` and check that the counts match what you meant to draw.
6. Call `p5loom_render_svg`. Save the SVG to a file when the user wants to keep it, and give them the spec too, so they can change it in the playground: https://p5loom.dawnshift.co/playground.html

For a Markdown document, put the spec in a code block whose language is `p5loom`, with the caption after that word. It is drawn only where p5loom's Markdown support is installed; for GitHub, `p5loom-md` makes SVG files: https://p5loom.dawnshift.co/docs/markdown.html

## Rules for a clear chart

- Use only numbers the user gave or that you can source. If you made some up to show an idea, say so in the chart's heading.
- Give the chart a `heading` that says what it shows.
- One series uses `accent`. Several use `series-1`, `series-2` and so on, in order, and each `path` gets a `label`.
- Elements that share a `frame` share their scales. Put series of very different sizes in separate frames.
- Use a log scale only when the values span several powers of ten, and say so.
- Add a control only when moving it teaches something.

## When it does not fit

p5loom does not draw formulas, maps, pie charts or stacked bars. Say so and suggest something else, rather than faking one from shapes. For an animation or a simulation, write a p5.js sketch and use p5loom's code mode: https://p5loom.dawnshift.co/docs/code-mode.html
