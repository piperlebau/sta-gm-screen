// ---- the ability template (DESIGN.md): every talent, species ability and special rule looks the same on every page.
// Its name, one label that says what it is, then always in this order: When, Effect, Cost, Note, Page. A line that
// doesn't apply is left out. The records are in data/ (tools/abil.py says where); this finds the record and shows it.
const abParam = n => (m => (m && !/^(x|system)$/i.test(m[1]) ? m[1] : ""))(/\(([^)]+)\)/.exec(n) || /\s(\d+)$/.exec(n));
// "Menacing 2" and "Menacing X" are the same rule
const abRuleKey = n =>
  String(n || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .trim()
    .replace(/(\d+|\bx)$/, "")
    .trim();
// on the phones, the Player Reference and the builder "you" is the player; on the GM's screen it is the GM
const abPlayers = () => typeof LPR !== "undefined" || (typeof document !== "undefined" && !!document.body && document.body.classList.contains("player"));
function abWords(s, name, you) {
  const x = abParam(name),
    w = you ? {They: "You", Their: "Your", they: "you", them: "you", their: "your"} : {They: "They", Their: "Their", they: "they", them: "them", their: "their"};
  return String(s || "")
    .replace(/\{(They|Their|they|them|their)\}/g, (_, k) => w[k])
    .replace(/\{X:([^}]*)\}/g, (_, d) => x || d)
    .replace(/\{C:([^}]*)\}/g, (_, d) => (x ? "" : d))
    .trim();
}
const abFields = r => Object.fromEntries(["label", "when", "effect", "more", "cost", "note", "page", "book", "from"].filter(k => r && r[k]).map(k => [k, r[k]]));
// the species ability with this name: the character's own species first
function abSpecies(name, c, any) {
  const k = talentKey(name),
    own = [typeof speciesName === "function" && c ? speciesName(c) : "", (c && c.species) || "", (c && c.heritage) || ""].map(s => String(s).toLowerCase()).filter(Boolean),
    all = typeof DATA !== "undefined" ? DATA.filter(e => e.section === "species").map(e => ({n: e.title, a: e.ability, t: e.tal, page: e.page, book: e.book})) : typeof SPECIES !== "undefined" ? SPECIES.map(s => ({n: s.name, a: s.ability, t: s.talents, page: s.page, book: s.book})) : [],
    hit = all.filter(s => s.a && s.a.text && talentKey(s.a.name) === k),
    s = hit.find(h => own.includes(h.n.toLowerCase())) || (any ? hit[0] : null);
  if (s) return Object.assign({effect: s.a.text}, abFields(s.a), {label: "Species ability", page: s.a.page || s.page, book: s.a.book || s.book});
  for (const same of [t => t.name === name, t => talentKey(t.name) === k])
    for (const x of all) {
      const t = list(x.t).find(same);
      if (t) return Object.assign({effect: t.text}, abFields(t), {label: x.n + " talent", page: t.page || x.page, book: t.book || x.book, own: t.name});
    }
  return null;
}
// what the app knows about an ability named x.name on c: its record, or null
function abKnown(x, c) {
  const name = String(x.name || "").trim(),
    k = talentKey(name),
    ship = !!c && c.kind === "ship",
    crew = !!c && (c.kind === "pc" || c.kind === "support"),
    data = typeof DATA !== "undefined" ? DATA : [],
    entry = f => (e => e && Object.assign({effect: e.summary}, e.ab, {page: e.page, book: e.book, from: e.from}))(data.find(f));
  // a stat block from the book: its own record, by the block it came from
  if (c && c.src && typeof byId !== "undefined") {
    const b = byId[(ship ? "ship-" : "npc-") + c.src],
      r = list(b && (b.npc || b.ship) && (b.npc || b.ship).special).find(s => talentKey(s.name) === k || abRuleKey(s.name) === abRuleKey(name));
    if (r && r.effect) return r;
  }
  if (ship) return entry(e => e.ab && e.section === "starships" && talentKey(e.title) === k);
  const rule = !crew && typeof NPC_RULES !== "undefined" ? NPC_RULES.find(r => abRuleKey(r.name) === abRuleKey(name) || (/^extraordinary /i.test(name) && /^Extraordinary/.test(r.name))) : null;
  if (rule && c) return Object.assign({}, rule, {label: c.kind === "creature" ? "Creature rule" : "NPC rule"});
  const plain = name.replace(/\s*\((species|talent|species ability)\)$/i, "");
  // two talents can differ by one capital letter (Conn's Multi-tasking, p. 158, and the Edosian Multi-Tasking, Species p. 41): the exact name wins
  const named = !x.ability && plain === name && abSpecies(name, c, false),
    exact = !x.ability && entry(e => e.ab && e.section === "talents" && e.title === name),
    exactB = !x.ability && typeof DATA === "undefined" && typeof TALENTS !== "undefined" && TALENTS.find(t => t.name === name);
  if (named && named.own !== name && exact) return exact;
  if (named && named.own !== name && exactB) return Object.assign({effect: exactB.text}, exactB.ab, {page: exactB.page, book: exactB.book});
  return (
    abSpecies(plain, c, !!x.ability || plain !== name) ||
    entry(e => e.ab && e.section === "talents" && (e.title === name || talentKey(e.title) === k)) ||
    (typeof DATA === "undefined" && typeof TALENTS !== "undefined" ? (t => t && Object.assign({effect: t.text}, t.ab, {page: t.page, book: t.book}))(TALENTS.concat(LP.experienceTalents.map(t => Object.assign({}, t, {ab: Object.assign({}, t, {label: "Experience talent"})}))).find(t => talentKey(t.name) === k)) : null) ||
    (c ? null : entry(e => e.ab && e.section === "starships" && talentKey(e.title) === k))
  );
}
// the ability as it is shown: {name, label, when, effect, more, cost, note, page, book, from}
function abilityOf(x, c) {
  x = typeof x === "string" ? {name: x} : x || {};
  const name = String(x.name || "").trim(),
    own = String(x.text || "").trim(),
    blank = !own || /^see (page \d+|the rulebook)\.?$/i.test(own),
    known = x.effect ? x : abKnown(x, c),
    ship = !!c && c.kind === "ship",
    r = known ? abFields(known) : {effect: blank ? "" : own};
  // a rule that leaves its task to the stat block ("Familiarity"): what the GM wrote says which
  if (known && !x.effect && !blank && /this rule names/.test(String(r.when || "") + r.effect)) {
    delete r.when;
    r.effect = own;
  }
  r.name = name;
  if (x.implant) r.label = "Borg implant";
  else if (x.ability) r.label = "Species ability";
  r.label = r.label || (ship ? "This ship only" : c && c.kind !== "pc" && c.kind !== "support" ? "This NPC only" : "This character only");
  const ch = /^chosen attribute: ([^.]+)\./i.exec(own);
  if (ch) r.note = "Chosen attribute: " + ch[1] + ".";
  if (x.scene) r.note = "Only for this scene, from Special Technique (Core p. 262).";
  return r;
}
// a cost in the words of whoever pays it: a player adds Threat, an enemy spends it, an ally does either (ruling R191)
function abCost(cost, c) {
  const s = String(cost || "");
  if (!s) return "";
  const side = !c ? "" : c.kind === "ship" ? (c.side === "gm" ? "enemy" : "crew") : c.kind === "pc" || c.kind === "support" ? "crew" : c.ally ? "ally" : "enemy";
  if (/^(\d+ )?Threat\b/.test(s)) {
    if (abPlayers() || side === "crew") return "Add " + s;
    if (side === "ally") return "Add " + s + (c.pthreatMax ? ", or pay with Personal Threat" : "");
    return side ? "Spend " + s : s + ": a player adds it, an enemy spends it";
  }
  if (/^\d+ Momentum\b/.test(s)) return "Spend " + (side === "enemy" ? s.replace("Momentum", "Momentum or Threat") : s);
  if (/^(\d+ )?Stress\b/.test(s)) return "Suffer " + s;
  if (/^\d+ Determination\b/.test(s)) return "Spend " + s;
  return s;
}
function abPage(a) {
  if (a.from) return a.from;
  if (!a.page) return "";
  const b = {core: "Core Rulebook", species: "Species Sourcebook", c24: "24th Century Campaign Guide", tm: "Technical Manual"}[a.book || "core"] || a.book;
  return b + (/\D/.test(String(a.page)) ? " pp. " : " p. ") + a.page;
}
// the lines under the name: [[heading, text or list]]
function abLines(a, c) {
  const you = abPlayers(),
    w = s => abWords(s, a.name, you),
    more = list(a.more).map(w);
  return [
    a.when ? ["When", w(a.when)] : null,
    ["Effect", a.effect ? w(a.effect) : "Not found in the books this app uses. Check the name, or write the rule in the notes.", more],
    a.cost ? ["Cost", w(abCost(a.cost, c))] : null,
    a.note ? ["Note", w(a.note)] : null,
    abPage(a) ? ["Page", abPage(a)] : null
  ].filter(Boolean);
}
// the page opens the reader's own PDF, where there is one: in the builder (builder.js pg) and on the GM's screen (viewer.js),
// for the books each can open
const abPageHtml = a => {
  const k = a.book === "Quickstart Guide" ? "qs" : a.book || "core",
    n = parseInt(a.page, 10);
  if (a.from || !n) return abPage(a);
  if (typeof LPR !== "undefined") return raw(pg(a.page, a.book));
  return typeof pdfDocs !== "undefined" && typeof BOOKS !== "undefined" && BOOKS[k] ? html`<button type="button" class="lnk" data-pdfp="${n}" data-book="${k}">${abPage(a)}</button>` : abPage(a);
};
const abBody = (a, c) => html`<dl class="abL">${abLines(a, c).map(l => html`<dt>${l[0]}</dt><dd>${l[0] === "Page" ? abPageHtml(a) : l[1]}${list(l[2]).length ? html`<ul>${l[2].map(t => html`<li>${t}</li>`)}</ul>` : ""}</dd>`)}</dl>`;
const abName = a => html`<span class="abN">${a.name}</span> <span class="abK">${a.label}</span>`;
// open: the whole ability, for a stat block or a dialog. abFold: the name and label, and a tap opens the rest
// titled: the window's title is already its name
function abilityHtml(x, c, titled) {
  const a = abilityOf(x, c);
  return html`<div class="ab"><p class="abH">${titled ? html`<span class="abK">${a.label}</span>` : abName(a)}</p>${abBody(a, c)}</div>`;
}
function abFold(x, c) {
  const a = abilityOf(x, c);
  return html`<details class="ab abF"><summary>${abName(a)}</summary>${abBody(a, c)}</details>`;
}
// on one line, for answers and the log
function abilityText(x, c) {
  const a = abilityOf(x, c);
  return a.name + " (" + a.label + "). " + abLines(a, c).map(l => l[0] + ": " + [l[1].replace(/\.$/, "")].concat(list(l[2]).map(t => t.replace(/\.$/, ""))).join(" ") + ".").join(" ");
}
// a rule from the Core list for a made NPC, filled in: the number for its X, and the task it covers when it needs one
function ruleAbility(rule, name, when, creature) {
  const r = NPC_RULES.find(x => x.name === rule),
    a = {name: name || rule, label: creature ? "Creature rule" : "NPC rule"};
  ["when", "effect", "note"].forEach(k => r[k] && (a[k] = abWords(r[k], a.name, false)));
  if (r.more) a.more = r.more.slice();
  if (when) a.when = when;
  if (r.cost) a.cost = r.cost;
  a.page = r.page;
  a.text = (a.when ? "When: " + a.when + ". Effect: " : "") + [a.effect].concat(list(a.more)).join(" ") + (a.cost ? " Cost: " + a.cost + "." : "") + (a.note ? " Note: " + a.note : "");
  return a;
}
// one heading everywhere
const AB_HEAD = "Talents and abilities",
  AB_HEAD_SHIP = "Talents and special rules";
// an ability's lines from a code somebody pasted: text only, cut to size
function abRead(t) {
  const o = {};
  ["label", "when", "effect", "cost", "note", "page", "book", "from"].forEach(k => t && t[k] && (o[k] = String(t[k]).slice(0, k === "effect" ? 900 : 300)));
  if (t && Array.isArray(t.more) && t.more.length) o.more = t.more.slice(0, 8).map(m => String(m).slice(0, 300));
  return o;
}
// characters saved before the template: fill in what the book says, so phones and codes get it too
function abFillSaved(chars) {
  list(chars).forEach(c => {
    if (!c || !c.src || !Array.isArray(c.special)) return;
    c.special = c.special.map(x => {
      if (!x || x.effect) return x;
      const r = abKnown(x, c);
      return r && r.effect && (r.label || "") && (!x.text || /^see page/i.test(x.text)) ? Object.assign({}, x, abFields(r), {text: r.text || x.text}) : x;
    });
  });
}
