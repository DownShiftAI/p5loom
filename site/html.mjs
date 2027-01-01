// Text into HTML, and HTML back into plain words. Every page builder uses these two.

// Safe between tags and inside a quoted attribute.
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The words of a piece of HTML, without its tags. Repeated, because taking one tag out can join two halves of another.
export function words(html) {
  let text = html;
  for (let before; before !== text; ) {
    before = text;
    text = text.replace(/<[^>]*>/g, "");
  }
  return text;
}
