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
// ---- clicks in the dialog (#dlgBody) and the side drawer (#dbody): one listener each, set up on first use.
// A feature says what its buttons do by data attribute: onDlg("bk", b => ...) answers <button data-bk="copy">, and
// onDlg("r=shiphit", ...) answers that one value, ahead of a plain "r". Each key can be registered once (a second
// registration throws when the page loads), so two features can never both answer one button. The innermost element
// with a registered key gets the click; the handler receives (element, event).
const CLICKS = {};
function onClick(boxId, keys, fn) {
  let t = CLICKS[boxId];
  if (!t) {
    t = CLICKS[boxId] = Object.create(null);
    const box = document.getElementById(boxId);
    box.addEventListener("click", ev => {
      for (let el = ev.target; el && el !== box; el = el.parentElement)
        for (const k in el.dataset) {
          const f = t[k + "=" + el.dataset[k]] || t[k];
          if (f) return f(el, ev);
        }
    });
  }
  for (const k of [].concat(keys)) {
    if (t[k]) throw new Error("Two click handlers for data-" + k + " in #" + boxId);
    t[k] = fn;
  }
}
const onDlg = (keys, fn) => onClick("dlgBody", keys, fn);
// Attribute or department picked by tapping: a hidden input (#id) holds the choice; each button shows the character's rating
// ---- Short dropdowns become tiles (DESIGN.md rule 12, parts kit ChoiceTiles). A select with six choices or fewer in a
// dialog is kept, out of sight (its value, its events and the code that reads it are unchanged), and a row of tiles sits
// in its place: only the pick is filled. "Name (detail)" splits into the tile's name and its detail line. A disabled
// choice isn't shown (rule 6). The tiles follow the select whenever anything in the dialog changes.
const TILE_MAX = 6;
function tileName(text) {
  const m = /^(.*\S)\s+\(([^()]*)\)$/.exec(text.trim());
  return m ? [m[1], m[2]] : [text.trim(), ""];
}
function tileSelects(root) {
  if (!root) return;
  for (const s of root.querySelectorAll("select:not([multiple]):not([data-keep-select])")) {
    const opts = [...s.options];
    let box = s.nextElementSibling && s.nextElementSibling.classList.contains("k-choice") && s.nextElementSibling.dataset.tilesFor === s.id ? s.nextElementSibling : null;
    // a list that grew past six (or is still empty) goes back to being a dropdown
    if (opts.length > (+s.dataset.tileMax || TILE_MAX) || !opts.length) {
      if (box) box.remove();
      if (s.classList.contains("k-tiled")) {
        s.classList.remove("k-tiled");
        s.removeAttribute("tabindex");
      }
      continue;
    }
    const sig = opts.map(o => o.value + "|" + o.text + "|" + o.disabled).join("~") + "#" + s.disabled;
    if (!box || box.dataset.sig !== sig) {
      if (!box) {
        box = document.createElement("div");
        box.className = "k-choice";
        box.dataset.tilesFor = s.id;
        box.setAttribute("role", "group");
        const lab = s.id && root.querySelector('label[for="' + s.id + '"]');
        if (lab) {
          if (!lab.id) lab.id = s.id + "Lbl";
          box.setAttribute("aria-labelledby", lab.id);
        }
        s.after(box);
        s.classList.add("k-tiled");
        s.tabIndex = -1;
      }
      box.dataset.sig = sig;
      const shown = opts.filter(o => !o.disabled);
      box.style.setProperty("--k-cols", shown.length <= 3 ? shown.length : shown.length === 4 || shown.length > 6 ? 4 : 3);
      box.innerHTML = shown
        .map(o => {
          const [n, d] = tileName(o.text);
          return html`<button type="button" class="k-tile" data-tile-val="${o.value}" aria-pressed="false"${s.disabled ? " disabled" : ""}><b>${n}</b>${d ? html`<small>${d}</small>` : ""}</button>`;
        })
        .join("");
    }
    for (const b of box.querySelectorAll(".k-tile")) b.setAttribute("aria-pressed", String(b.dataset.tileVal === s.value));
  }
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-tile-val]");
  if (!b) return;
  const box = b.closest("[data-tiles-for]"),
    s = box && document.getElementById(box.dataset.tilesFor);
  if (!s || s.disabled || s.value === b.dataset.tileVal) return;
  s.value = b.dataset.tileVal;
  s.dispatchEvent(new Event("input", {bubbles: true}));
  s.dispatchEvent(new Event("change", {bubbles: true}));
});
// keep the tiles in step with their selects after anything changes in a dialog, from a tap, a key or the code
function watchTiles(root) {
  if (!root || root.dataset.tilesWatched) return;
  root.dataset.tilesWatched = "1";
  let queued = false;
  const again = () => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      tileSelects(root);
    });
  };
  new MutationObserver(again).observe(root, {childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "disabled"]});
  for (const e of ["input", "change", "click"]) root.addEventListener(e, again);
  again();
}
function pickGrid(id, keys, label) {
  return html`<div class="pickL" id="${id}L">${label}</div><input type="hidden" id="${id}" value="">
    <div class="pick" role="group" aria-labelledby="${id}L" data-pickfor="${id}">${keys.map(
      k => html`<button type="button" class="pickB" data-pk="${k}" aria-pressed="false"><span>${cap(k)}</span><b></b></button>`
    )}</div>`;
}
function pickSync(id, ratings) {
  const v = $("#" + id) ? $("#" + id).value : "";
  document.querySelectorAll('[data-pickfor="' + id + '"] [data-pk]').forEach(b => {
    b.setAttribute("aria-pressed", String(b.dataset.pk === v));
    b.querySelector("b").textContent = ratings && ratings[b.dataset.pk] != null ? String(ratings[b.dataset.pk]) : "";
  });
}
// A number with − and + beside it, for thumbs. The input keeps its id and can still be typed into.
// Each page that shows one registers onDlg("nudge", nudgeTap) once.
const numStep = (id, label, val, min, max) =>
  html`<label for="${id}">${label}</label><div class="stepper"><button type="button" class="btn stepB" data-nudge="-1" data-for="${id}" aria-label="Less ${label}">−</button><input id="${id}" type="number" inputmode="numeric" value="${val}" min="${min}" max="${max}"><button type="button" class="btn stepB" data-nudge="1" data-for="${id}" aria-label="More ${label}">+</button></div>`;
function nudgeTap(el) {
  const inp = $("#" + el.dataset.for),
    lo = inp.min === "" ? -Infinity : +inp.min,
    hi = inp.max === "" ? Infinity : +inp.max;
  inp.value = String(Math.min(hi, Math.max(lo, (+inp.value || 0) + +el.dataset.nudge)));
  inp.dispatchEvent(new Event("input", {bubbles: true}));
}
// each page that shows a picker registers this once: onDlg("pk", pickTap)
function pickTap(el) {
  const inp = $("#" + el.closest("[data-pickfor]").dataset.pickfor);
  inp.value = el.dataset.pk;
  inp.dispatchEvent(new Event("input", {bubbles: true}));
}
const onDrawer = (keys, fn) => onClick("dbody", keys, fn);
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
