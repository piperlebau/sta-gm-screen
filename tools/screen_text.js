// The on-screen words in the code, for a text pass: text between tags in templates, and quoted strings, with file and line.
// Needs a real parser (a hand-written one skipped about 100 lines of roller.js and roster.js, 12-31):
//   cd /tmp && npm i acorn acorn-walk
//   NODE_PATH=/tmp/node_modules node tools/screen_text.js 4 src/play.js src/template.html    # pieces of 4 words or more
const fs = require("fs"),
  acorn = require("acorn"),
  walk = require("acorn-walk"),
  [min, ...files] = process.argv.slice(2);
for (const f of files) {
  const src = fs.readFileSync(f, "utf8"),
    lineAt = i => src.slice(0, i).split("\n").length,
    parts = f.endsWith(".html") ? [...src.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => [m[1], lineAt(m.index + m[0].indexOf(">") + 1) - 1]) : [[src, 0]],
    out = new Map(),
    add = (line, s) =>
      s.split(/<[^>]*>/).forEach(p => {
        const t = p.replace(/\s+/g, " ").trim();
        if ((t.match(/[A-Za-z']{2,}/g) || []).length >= +min) out.set(line + ": " + t, line);
      });
  if (f.endsWith(".html")) add(0, src.replace(/<(script|style)[\s\S]*?<\/\1>/g, ""));
  for (const [code, at] of parts)
    walk.simple(acorn.parse(code, {ecmaVersion: "latest", locations: true, allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true}), {
      Literal: n => typeof n.value === "string" && add(n.loc.start.line + at, n.value),
      TemplateLiteral: n => add(n.loc.start.line + at, n.quasis.map(q => q.value.cooked).join("{…}"))
    });
  [...out].sort((a, b) => a[1] - b[1]).forEach(([t]) => console.log(f.split("/").pop() + ":" + t));
}
