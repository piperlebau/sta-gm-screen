// ---- small helpers shared by the GM screen, the player page and the builder. Each page brings its own $ and esc.
const ATTR = ["control", "fitness", "presence", "daring", "insight", "reason"],
  DEPT = ["command", "engineering", "medicine", "conn", "security", "science"]; // the official sheet's order, read row by row
const SYS = ["communications", "computers", "engines", "sensors", "structure", "weapons"];
const cap = s =>
  String(s ?? "")
    .charAt(0)
    .toUpperCase() + String(s ?? "").slice(1);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const list = v => (v || []).filter(Boolean);
// a fair d20 from the browser's crypto source, falling back to Math.random
const d20 = () => {
  try {
    const a = new Uint32Array(1);
    let v;
    do {
      crypto.getRandomValues(a);
      v = a[0];
    } while (v >= 4294967280);
    return (v % 20) + 1;
  } catch (e) {
    return Math.floor(Math.random() * 20) + 1;
  }
};
const BUY = [0, 1, 3, 6]; // total cost of buying 0 to 3 extra dice (Core p. 255)
// share codes (characters "STA2E:", campaign settings "STA2E-CAMPAIGN:"): a prefix, then the JSON in URL-safe base64
const packCode = (prefix, o) =>
  prefix +
  btoa(unescape(encodeURIComponent(JSON.stringify(o))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
function unpackCode(prefix, text) {
  const s = String(text || "").trim();
  if (s.slice(0, prefix.length).toUpperCase() !== prefix.toUpperCase()) return null;
  try {
    const b = s.slice(prefix.length).replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4)))));
  } catch (e) {
    return null;
  }
}
// form helpers (they need the page's $ when called)
const num = (id, d) => {
  const el = $("#" + id);
  const v = el ? parseInt(el.value, 10) : NaN;
  return isNaN(v) ? d : v;
};
const field = (id, label, val, min, max, step) =>
  html`<label for="${id}">${label}</label><input id="${id}" type="number" inputmode="numeric" value="${val}" min="${min}" max="${max}" step="${step || 1}">`;
// ---- safe screen text. html`<b>${name}</b>` escapes every value it is given, so text from players, books or the GM
// can never become markup by accident. Values that are already html`` (or raw(...), for markup built elsewhere) go in as
// they are; arrays are joined; null, undefined and false give nothing, so ${cond ? html`...` : ""} and ${flag && "x"} work.
// Write attribute flags as strings: aria-pressed="${String(on)}". Line breaks in the template, and the indentation after
// them, are dropped, so templates can be laid out over several lines.
class SafeHtml {
  constructor(s) {
    this.s = s;
  }
  toString() {
    return this.s;
  }
}
const raw = s => new SafeHtml(String(s ?? ""));
const htmlVal = v => (v == null || v === false ? "" : v instanceof SafeHtml ? v.s : Array.isArray(v) ? v.map(htmlVal).join("") : esc(v));
const html = (strings, ...vals) =>
  new SafeHtml(strings.reduce((out, s, i) => out + s.replace(/\n\s*/g, "") + (i < vals.length ? htmlVal(vals[i]) : ""), ""));
