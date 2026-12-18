// Gear (her answer 1 of 2026-12-10; mockup row R; build list item 1). Shared by the GM page, the phone and the builder.
// GEARLIST comes from data/gearlist.json (build.py). A character's gear: c.gear = {std: [ids], carried: [entries],
// worn: id}. std: standard issue for their duty (a toolkit, a medkit), on top of what everyone has (Core p. 141); it costs
// nothing and isn't carried. carried: {id} from the list, or {name, pe: true} for a Personal Effects item (Core p. 150).
// worn: one suit or armour at a time (Core p. 240).
const gearItem = id => (typeof GEARLIST === "object" && GEARLIST.items ? GEARLIST.items.find(x => x.id === id) : null);
const gearName = e => (e && e.name) || ((e && gearItem(e.id)) || {}).name || "";

// what someone does aboard, for standard issue (Core p. 141): the role says it if it can; else the career's major department.
// Ruling (12-18): "security staff" are those whose role is security, or whose career's major department is Security.
const DUTY_ROLE = {
  "Chief of Security": "security",
  "Chief Tactical Officer": "security",
  Bodyguard: "security",
  "Chief Engineer": "engineering",
  "Chief Medical Officer": "medical",
  "Ship's Doctor": "medical",
  "Communications Officer": "comms"
};
const DUTY_DEPT = {security: "security", engineering: "engineering", medicine: "medical"};
const gearDuty = (role, major) => DUTY_ROLE[role] || DUTY_DEPT[major] || "";

// rank at least lieutenant commander (Core p. 141: type-2 from lieutenant commander up); enlisted ranks never are
const RANK_LCDR = ["Lieutenant Commander", "Commander", "Captain", "Fleet Captain", "Commodore", "Rear Admiral", "Vice-Admiral", "Admiral", "Fleet Admiral"];
const seniorRank = rank => RANK_LCDR.includes(String(rank || "").trim());

// starting gear (Core p. 141). starfleet: a Starfleet career (civilians carry no sidearm). The book's military careers (type-2
// or a disruptor) aren't in the builder, so they don't come up. Returns standard-issue ids and the weapons it gives.
function startingGear(o) {
  const duty = gearDuty(o.role, o.major),
    std = (GEARLIST.items || []).filter(x => x.std && x.std === duty).map(x => x.id),
    weapons = [];
  if (o.starfleet) weapons.push(duty === "security" || seniorRank(o.rank) ? "Phaser type-2" : "Phaser type-1");
  // a medkit holds a hypospray (Core p. 246), which is also a weapon (Sheet row 39)
  if (std.includes("medkit")) weapons.push("Anesthetic hypospray");
  return {gear: {std, carried: [], worn: ""}, weapons, duty};
}

// carrying (Core p. 240): two items, or one large item or two-handed weapon. Each item past that: Overburdened.
const gearLoad = g => list(g && g.carried).reduce((n, e) => n + (e.large ? 2 : 1), 0);
const gearOver = g => Math.max(0, gearLoad(g) - 2);
const gearWorn = g => gearItem(g && g.worn);
const hasMedkit = g => !!g && (list(g.std).includes("medkit") || list(g.carried).some(e => e.id === "medkit"));

// what everyone has plus their standard issue, as one line
const gearStdNames = g => ((typeof GEARLIST === "object" && GEARLIST.standard && GEARLIST.standard.all) || []).concat(list(g && g.std).map(id => gearName({id})).filter(Boolean));

// a sheet's gear, cleaned (cleanSheet and the GM's panel): known ids only, names 60 characters, at most 8 carried
function gearClean(x) {
  if (!x || typeof x !== "object") return null;
  const s = v => String(v == null ? "" : v).trim().slice(0, 60);
  return {
    std: (Array.isArray(x.std) ? x.std : []).map(String).filter(id => gearItem(id)).slice(0, 6),
    carried: (Array.isArray(x.carried) ? x.carried : [])
      .map(e => (e && e.id && gearItem(e.id) ? {id: String(e.id)} : e && s(e.name) ? {name: s(e.name), pe: !!e.pe, large: !!e.large} : null))
      .filter(Boolean)
      .slice(0, 8),
    worn: x.worn && (gearItem(x.worn) || {}).kind === "worn" ? String(x.worn) : ""
  };
}

// the Gear part of a character sheet (GM and phone alike)
function gearSheetHtml(c) {
  const g = c && c.gear;
  if (!g) return "";
  const w = gearWorn(g),
    n = gearLoad(g),
    over = gearOver(g);
  return html`<h4 class="svH">Gear</h4><p class="svGear"><b>Standard</b> ${gearStdNames(g).join(", ")}.</p><p class="svGear"><b>Carried ${String(n)} of 2</b> ${
    list(g.carried).length ? list(g.carried).map(e => gearName(e) + (e.pe ? " (Personal Effects)" : "")).join(", ") : "nothing"
  }.${over ? html` <span class="gearOver">Overburdened: ${String(over)} too many.</span>` : ""}</p><p class="svGear"><b>Worn</b> ${w ? w.name + ", Protection " + w.prot : "nothing"}.</p>`;
}
