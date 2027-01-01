// TypeScript declarations for p5loom/markdown.
import type { P5Constructor, Spec } from "./index.js";

/** Pictures drawn per document; later blocks keep their text. */
export const MAX_PICTURES: 50;
/** Draws the text of one p5loom block. */
export function drawBlock(source: string, caption?: string): { spec: Spec; svg: string; description: string; problems?: undefined } | { problems: string[]; spec?: undefined; svg?: undefined; description?: undefined };
/** One block as HTML: a figure, or the list of problems. */
export function blockHtml(source: string, caption?: string): string;
/** A markdown-it plugin: md.use(markdownItP5Loom). */
export function markdownItP5Loom(md: any): void;
/** A remark plugin: remark().use(remarkP5Loom). Later steps must let HTML through. */
export function remarkP5Loom(): (tree: any) => void;
/** Replaces each p5loom block in Markdown text with what draw returns. */
export function replaceFences(markdown: string, draw: (source: string, caption: string, number: number) => string): string;
/** Draws every p5loom code block inside element, and returns how many. Browser only. */
export function drawCodeBlocks(element: Element, options?: { p5?: P5Constructor }): number;
