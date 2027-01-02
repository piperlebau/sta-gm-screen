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
// ---- edit forms in LCARS rows (Piper, 12-16): a label cap, then joined number blocks, tiles or long wells. One kit for
// the GM's Edit, Edit ship and the phone's Edit my character (template.html .eRow, phone.css on the phone).
const eRow = (capT, body, forId) =>
  html`<div class="eRow">${forId ? html`<label class="eCap" for="${forId}">${capT}</label>` : html`<span class="eCap" aria-hidden="true">${capT}</span>`}<div class="eBody"${forId ? "" : raw(' role="group" aria-label="' + capT + '"')}>${body}</div></div>`;
const eNum = (id, name, val, min, max, few, ph) =>
  html`<label class="eNum${few ? " few" : ""}" for="${id}"><input id="${id}" type="number" inputmode="numeric" min="${String(min)}" max="${String(max)}" value="${val == null ? "" : String(val)}"${ph ? raw(' placeholder="' + ph + '"') : ""}><span>${name}</span></label>`;
const eText = (id, capT, val, ph, extra) =>
  eRow(capT, html`<input class="eText" id="${id}" type="text" value="${val || ""}" placeholder="${raw(ph || "")}"${raw(extra || "")}>`, id);
const eArea = (id, capT, val, ph, rows) => eRow(capT, html`<textarea class="eText" id="${id}" rows="${String(rows || 3)}" placeholder="${raw(ph || "")}">${val || ""}</textarea>`, id);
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
// ---- real dice typed into boxes (roll mockups E1 and F2), on the GM page and the phone. The raw fields (#rDice for the
// roller's dice, an input per assist die) stay the source of truth; typing in a box writes them and fires input on #rDice.
// A box moves on once its number can't grow (3 to 9, or two digits); Enter presses #rGo. Returns what's still missing.
let diceBoxing = false;
function paintDiceBoxes(wrap, n, slots) {
  const sig = n + "|" + slots.map(x => x.join(":")).join("|"),
    lead = ($("#rDice").value.match(/\d+/g) || []).map(Number),
    val = k => +(($("#" + k) || {}).value || 0);
  if (wrap.dataset.sig !== sig) {
    wrap.dataset.sig = sig;
    const box = (k, i, label, v) =>
      html`<label class="rBox"><input type="text" inputmode="numeric" enterkeyhint="go" maxlength="2" autocomplete="off" data-box="${k}" data-i="${i}" value="${v || ""}" aria-label="${label}"><span>${label}</span></label>`;
    wrap.innerHTML =
      Array.from({length: n}, (_, i) => box("lead", i, "Die " + (i + 1), lead[i])).join("") +
      (slots.length ? '<span class="rBoxSep"></span>' : "") +
      slots.map(([k, nm]) => box(k, 0, nm + "'s die", val(k) || "")).join("");
    wrap.oninput = ev => {
      const b = ev.target;
      if (!b.dataset.box) return;
      b.value = b.value.replace(/\D/g, "").slice(0, 2);
      const v = +b.value;
      b.classList.toggle("bad", !!b.value && (v < 1 || v > 20));
      if (b.dataset.box === "lead") $("#rDice").value = [...wrap.querySelectorAll('[data-box="lead"]')].map(x => x.value).filter(Boolean).join(" ");
      else $("#" + b.dataset.box).value = b.value || "";
      diceBoxing = true;
      $("#rDice").dispatchEvent(new Event("input", {bubbles: true}));
      diceBoxing = false;
      if (b.value.length === 2 || (b.value.length === 1 && v >= 3)) {
        const all = [...wrap.querySelectorAll("input")],
          nx = all[all.indexOf(b) + 1];
        if (nx) nx.focus();
      }
    };
    wrap.onkeydown = ev => {
      if (ev.key === "Enter" && ev.target.dataset.box) {
        ev.preventDefault();
        if (!$("#rGo").disabled) $("#rGo").click();
      }
    };
  } else if (!diceBoxing) {
    // the raw field changed from outside the boxes: show it
    wrap.querySelectorAll('[data-box="lead"]').forEach((b, i) => (b.value = lead[i] || ""));
    slots.forEach(([k]) => {
      const b = wrap.querySelector('[data-box="' + k + '"]');
      if (b) b.value = val(k) || "";
    });
  }
  wrap.hidden = false;
  const got = lead.filter(v => v >= 1 && v <= 20).length,
    gap = slots.find(([k]) => !(val(k) >= 1 && val(k) <= 20));
  return {lead: Math.max(0, n - got), as: gap ? gap[1] : "", names: slots.map(x => x[1])};
}
// a window has one row of buttons at its foot: Close at the left, the main action at the right. The window's own last row
// with a main button takes Close in; otherwise Close keeps its own row
function footBar(body) {
  const rows = [...body.querySelectorAll(".trkBtns")],
    last = rows.pop();
  return last && last.parentNode === body && last.querySelector(":scope > .btn.pri") && !rows.some(x => x.parentNode === body) ? last : null;
}
const TILE_MAX = 6;
function tileName(text) {
  // "Title: what it does" reads as a title and a small line, not a sentence in capitals
  const t = text.trim(),
    m = /^(.*\S)\s+\(([^()]*)\)$/.exec(t) || (t.length > 28 && /^(.{2,34}?): (.+)$/.exec(t));
  return m ? [m[1], m[2][0] === m[2][0].toUpperCase() || / \([^()]*\)$/.test(t) ? m[2] : m[2][0].toUpperCase() + m[2].slice(1)] : [t, ""];
}
function tileFit(box) {
  for (const w of box.querySelectorAll(".nw")) {
    const t = w.closest(".k-tile"),
      cs = t && getComputedStyle(t);
    if (t && t.clientWidth && w.getBoundingClientRect().width > t.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) w.classList.remove("nw");
  }
  // fewer to a line until every word fits inside its tile ("Astrophysics" was cut off at four to a line, 2027-01-01)
  const spills = () =>
    [...box.querySelectorAll(".k-tile > b, .k-tile > small")].some(e => {
      // the words only: a number block sits at the tile's left end on purpose
      const t = e.parentNode,
        num = t.querySelector(".k-num"),
        r = document.createRange();
      r.selectNodeContents(e);
      return t.clientWidth && [...r.getClientRects()].some(q => q.width > 1 && q.left < (num ? num.getBoundingClientRect().right : t.getBoundingClientRect().left + 4));
    });
  for (let n = parseInt(box.style.getPropertyValue("--k-cols"), 10) || 0; n > 1 && spills(); ) box.style.setProperty("--k-cols", --n);
  box.dataset.fit = box.clientWidth;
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
    const sig = opts.map(o => o.value + "|" + o.text + "|" + o.disabled + "|" + (o.dataset.num || "") + "|" + (o.dataset.detail || "")).join("~") + "#" + s.disabled;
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
        // LCARS rows (DESIGN.md rule 13): a short label becomes the row's cap on the left; a long one a label bar above
        // (not a label kept for screen readers only: out of the flow, it left the tiles in the cap's narrow column)
        if (lab && lab.nextElementSibling === s && !lab.closest(".k-row") && !lab.classList.contains("sr")) {
          if (lab.textContent.trim().length <= 16) {
            const row = document.createElement("div"),
              col = document.createElement("div");
            row.className = "k-row";
            col.className = "k-row-col";
            lab.before(row);
            lab.classList.add("k-cap");
            row.append(lab, col);
            col.append(s, box);
            row.hidden = s.hidden; // a select hidden before it was wrapped hides its row (the attack's one-injury weapon)
          } else lab.classList.add("k-group-label");
        }
      }
      box.dataset.sig = sig;
      const shown = opts.filter(o => !o.disabled);
      // pills with a number block need the room: four or more go two to a line (a long weapon name was clipped, 12-11)
      const numd = shown.some(o => o.dataset.num != null && o.dataset.num !== "");
      box.style.setProperty("--k-cols", document.body.classList.contains("player") && (shown.length > 3 || (shown.length === 3 && shown.some(o => o.text.trim().length > 12))) ? 2 : +s.dataset.tileCols || (shown.length <= 3 ? shown.length : numd ? 2 : shown.length === 4 || shown.length > 6 ? 4 : 3));
      box.innerHTML = shown
        .map(o => {
          // data-detail gives the tile's second line while the option's own text stays the plain name (dropdowns, tests)
          const [n, d] = o.dataset.detail != null ? [(o.dataset.name || o.text).trim(), o.dataset.detail] : tileName(o.text);
          // a number the choice carries (data-num, with data-unit naming it) sits in a block at the pill's left end
          const num = o.dataset.num != null && o.dataset.num !== "" ? html`<span class="k-num">${o.dataset.num}<i>${o.dataset.unit || ""}</i></span>` : "";
          // a hyphenated word stays whole ("Phaser type-2" broke before the 2 at 1024 px, review 12-16)
          const nm = n.split(/(\s+)/).map(w => (/\S-\S/.test(w) ? html`<span class="nw">${w}</span>` : w));
          return html`<button type="button" class="k-tile${num ? " k-has-num" : ""}" data-tile-val="${o.value}" aria-pressed="false"${s.disabled ? " disabled" : ""}>${raw(num)}<b>${nm}</b>${d ? html`<small>${d}</small>` : ""}</button>`;
        })
        .join("");
      box.dataset.fit = "";
    }
    // ...unless it is wider than its tile ("Hand-to-Hand Combat" in a third of a dialog): then it may break at a hyphen.
    // Measured once laid out (the dialog may still be opening, or the tiles are in a part opened later)
    if (box.dataset.fit !== String(box.clientWidth || "-")) requestAnimationFrame(() => box.clientWidth && tileFit(box));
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
  return html`<div class="k-row pickRow"><div class="pickL k-cap" id="${id}L">${label}</div><div class="k-row-col"><input type="hidden" id="${id}" value="">
    <div class="pick" role="group" aria-labelledby="${id}L" data-pickfor="${id}">${keys.map(
      k => html`<button type="button" class="pickB" data-pk="${k}" aria-pressed="false"><b></b><span>${cap(k)}</span></button>`
    )}</div></div></div>`;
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

// Ranks, from the builder (fin.rank): short in lists ("Lt. T'Lir"), in full in titles ("Lieutenant T'Lir is hit").
// A character without one shows the plain name. Trek words (owner, 12-11).
const RANK_SHORT = {
  "Fleet Admiral": "Fleet Adm.", "Admiral": "Adm.", "Vice Admiral": "V. Adm.", "Rear Admiral": "R. Adm.", "Commodore": "Cmdre.",
  "Captain": "Capt.", "Commander": "Cmdr.", "Lieutenant Commander": "Lt. Cmdr.", "Lieutenant": "Lt.", "Lieutenant (junior grade)": "Lt. jg",
  "Ensign": "Ens.", "Cadet": "Cdt.", "Chief Petty Officer": "CPO", "Petty Officer": "PO", "Crewman": "Crew."
};
const rankOf = c => String((c && (c.rank || (c.fin && c.fin.rank))) || "").trim();
// however the rank was typed: "Lieutenant Junior Grade", "Lieutenant (Junior Grade)" (the builder writes "(junior grade)")
const rankShort = r => RANK_SHORT[r] || (/^lieutenant,? \(?junior grade\)?$/i.test(r) ? "Lt. jg" : r);
const rankName = (c, full) => {
  const r = rankOf(c);
  return r && c && c.name ? (full ? r : rankShort(r)) + " " + c.name : (c && c.name) || "";
};
// Uniform colours by department, from the character's role (or its one top department), for the PADD header and the
// scene list. The colours follow Technical Manual p. 41 by campaign year (ruling R90): from the 2350s (and with no campaign
// year) command red, operations and security gold, sciences and medical blue; before that command gold, operations and
// security red, sciences and medical blue, except from 2230 to the mid-2250s: command gold, sciences silver, operations
// copper, medical white. The maroon tunics give no division colours, so those years show none. p. 41 gives no year for
// them: 2270 is the earlier ruling's (12-11). "The mid-2250s" is read as up to 2256.
const DEPT_COL = {command: "#E5675A", ops: "#E3C25E", sci: "#6F9BE0"},
  DEPT_COL_2230 = {command: DEPT_COL.ops, sci: "#C3CAD6", ops: "#C98A5B", med: "#F2F2EE"};
// within sciences, a medical character: their role, or Medicine over Science
const uniformMed = c => {
  const r = String((c && (c.role || (c.fin && c.fin.role))) || ""),
    d = (c && c.departments) || {},
    v = k => +(d[k] || d[k.toLowerCase()] || 0);
  return /medic|doctor|counsel|nurse/i.test(r) || (!/scien/i.test(r) && v("Medicine") > v("Science"));
};
function uniformDept(c) {
  const r = String((c && (c.role || (c.fin && c.fin.role))) || "").toLowerCase();
  if (/scien|medic|doctor|counsel|nurse/.test(r)) return "sci";
  if (/command|executive|first officer|captain|flight|helm|conn|navigat/.test(r)) return "command";
  if (/engineer|security|tactical|operations|communications|\bops\b/.test(r)) return "ops";
  const d = (c && c.departments) || {},
    v = k => +(d[k] || d[k.toLowerCase()] || 0),
    g = {command: Math.max(v("Command"), v("Conn")), ops: Math.max(v("Engineering"), v("Security")), sci: Math.max(v("Science"), v("Medicine"))},
    top = Math.max(g.command, g.ops, g.sci);
  const at = Object.keys(g).filter(k => g[k] === top);
  return top > 0 && at.length === 1 ? at[0] : "";
}
function uniformColour(c, year) {
  const k = uniformDept(c),
    y = +year || 0;
  if (!k || (y >= 2270 && y < 2350)) return "";
  if (y >= 2230 && y < 2257) return DEPT_COL_2230[k === "sci" && uniformMed(c) ? "med" : k];
  return y && y < 2270 ? {command: DEPT_COL.ops, ops: DEPT_COL.command, sci: DEPT_COL.sci}[k] : DEPT_COL[k];
}

// ---- species facts (data/species_lore.json, the owner's approval 12-25): Memory Alpha first, Memory Beta (licensed works)
// marked; descriptions in our own words. q: quadrants, qi: why they are inferred, as: another species' quadrant
const loreOf = name => (typeof SPECIES_LORE !== "undefined" && SPECIES_LORE.species && SPECIES_LORE.species[String(name || "").trim()]) || null;
const loreQuads = name => list((loreOf(name) || {}).q);
// the Federation line read as a filter value: a member, not a member, or ties of another kind (applied, allied, in Starfleet)
const loreFed = name => {
  const f = (loreOf(name) || {}).fed || "";
  return /^yes/i.test(f) ? "Member" : /^no\b/i.test(f) ? "Not a member" : f && !/^n\/a/i.test(f) ? "Other ties" : "";
};
const loreQuadText = l => (list(l.q).length ? list(l.q).join(" and ") + (l.q.length > 1 ? " Quadrants" : " Quadrant") + (l.qi ? " (inferred: " + l.qi + ")" : "") : "");
// short: one line for an NPC's card; otherwise a section for the species card
function loreHtml(name, short) {
  const l = loreOf(name);
  if (!l) return "";
  const link = l.ma ? html` <a href="${l.ma}" target="_blank" rel="noopener noreferrer">Pictures on Memory Alpha</a>` : "",
    from = "Described in our own words from Memory Alpha" + (l.mb ? " and Memory Beta (licensed works)" : "") + ".";
  if (short) return l.looks ? html`<p class="sub"><b>${name}:</b> ${l.looks}${link}</p>` : "";
  const facts = [l.home ? "Homeworld: " + l.home : "", loreQuadText(l), l.fed ? "Federation: " + l.fed : "", l.contact ? "First contact: " + l.contact : ""].filter(Boolean);
  return html`<h3>In Star Trek</h3>${facts.length ? html`<p class="sub">${facts.join(". ")}.</p>` : ""}${l.looks ? html`<p>${l.looks}</p>` : ""}<p class="sub">${from}${link}</p>`;
}
// ---- saving a file (all pages; the GM page's backups, the builder's character file and sheet image): the artifact viewer's downloads capability when the page runs on claude.ai (the viewer asks first), a plain download everywhere else
let dlNs = null;
const inViewer = typeof window !== "undefined" && !!(window.claude && window.claude.use); // (no window in the rules tests)
(async () => {
  try {
    if (inViewer) dlNs = await claude.use("downloads");
  } catch (e) {
    dlNs = null;
  }
})();
const canSaveFiles = () => (inViewer ? !!dlNs : true);
async function saveFile(name, text, type) {
  if (inViewer) {
    if (!dlNs) return {ok: false, msg: "Saving files isn't available here. Use Copy instead."};
    try {
      await dlNs.save({filename: name, data: text});
      return {ok: true, msg: "Saved as " + name + "."};
    } catch (e) {
      const c = e && e.code;
      return {
        ok: false,
        msg:
          c === "declined"
            ? "Not saved."
            : c === "rate_limited"
              ? "Another save is waiting for an answer. Try again in a moment."
              : "Saving files isn't available here. Use Copy instead."
      };
    }
  }
  const u = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], {type: type || "application/json"})),
    l = document.createElement("a");
  l.href = u;
  l.download = name;
  document.body.appendChild(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
  return {ok: true, msg: "Saved as " + name + "."};
}
