// Colours for code samples, worked out when the site is built. Readers download no script for it, and the strict content
// policy needs no exception, because the output is plain spans with classes.

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const JS_WORDS = "as async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield false";
const word = (list) => new RegExp(`(?:${list.split(" ").join("|")})\\b`, "y");

// Rules are tried in order at each place in the text. The first that matches wins.
const JS = [
  ["note", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
  ["text", /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`/y],
  ["num", /(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b/iy],
  ["word", word(JS_WORDS)],
  ["name", /[A-Za-z_$][\w$]*(?=\s*\()/y],
  [null, /[A-Za-z_$][\w$]*/y],
];
const RULES = {
  js: JS,
  json: [
    ["note", /\/\/[^\n]*/y],
    ["key", /"(?:\\.|[^"\\\n])*"(?=\s*:)/y],
    ["text", /"(?:\\.|[^"\\\n])*"/y],
    ["num", /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/iy],
    ["word", /(?:true|false|null)\b/y],
  ],
  sh: [
    ["note", /(?<![^\s])#[^\n]*/y],
    ["text", /"(?:\\.|[^"\\])*"|'[^']*'/y],
    ["key", /[A-Z][A-Z0-9_]*(?==)/y],
    ["name", /(?<=^|\n)[a-z/][\w./-]*/y],
    ["word", /(?<=\s)--?[a-z][\w-]*/y],
    [null, /[\w@./:-]+/y],
  ],
  toml: [
    ["note", /#[^\n]*/y],
    ["name", /\[[^\]\n]+\](?=\n)/y],
    ["key", /[\w-]+(?=\s*=)/y],
    ["text", /"(?:\\.|[^"\\\n])*"/y],
  ],
};

const span = (kind, text) => (kind ? `<span class="t-${kind}">${esc(text)}</span>` : esc(text));

function run(text, rules) {
  let out = "";
  let at = 0;
  outer: while (at < text.length) {
    for (const [kind, rule] of rules) {
      rule.lastIndex = at;
      const m = rule.exec(text);
      if (!m || !m[0]) continue;
      out += span(kind, m[0]);
      at += m[0].length;
      continue outer;
    }
    out += esc(text[at]);
    at += 1;
  }
  return out;
}

// HTML and Vue: tags and attributes, with the JavaScript inside script elements coloured as JavaScript.
function html(text) {
  return text.replace(/(<script\b[^>]*>)([\s\S]*?)(?=<\/script>)|<!--[\s\S]*?-->|<\/?[a-z][\w-]*(?:"[^"]*"|[^">])*>|[^<]+|</gi, (all, open, js) => {
    if (open !== undefined) return tag(open) + run(js, RULES.js);
    if (all.startsWith("<!--")) return span("note", all);
    return /^<\/?[a-z]/i.test(all) ? tag(all) : esc(all);
  });
}

const tag = (text) =>
  text.replace(/^(<\/?)([\w-]+)|([@:\w-]+)(?==)|("[^"]*")|[^"\w@:]+|\w+/g, (all, open, name, attr, value) =>
    name ? esc(open) + span("word", name) : attr ? span("key", attr) : value ? span("text", value) : esc(all));

// The language of a sample that does not name one. Every sample on the site is one of these.
export function guess(text) {
  const t = text.trimStart();
  if (t.startsWith("<")) return "html";
  if (/^[{[]/.test(t)) return "json";
  if (t.startsWith("/plugin") || /^(claude|git|npm|npx|node|export|cd|P5LOOM_\w+)(?!\w)/.test(t)) return "sh";
  return "js";
}

export function highlight(text, lang = guess(text)) {
  if (lang === "text") return esc(text);
  if (lang === "html") return html(text);
  if (!RULES[lang]) throw new RangeError(`no highlighter for "${lang}"`);
  return run(text, RULES[lang]);
}

// A code block. The text is escaped here, once, so samples can hold angle brackets and ampersands.
export const code = (text, lang) => `<pre class="code${lang === "text" ? " prose" : ""}" tabindex="0"><code>${highlight(text.replace(/^\n/, "").replace(/\n\s*$/, ""), lang)}</code></pre>`;
