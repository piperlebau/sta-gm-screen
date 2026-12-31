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
// a guess at the career's major department, for a sheet that doesn't record it: their highest department, if that is
// Security, Engineering or Medicine (the GM confirms it before filling; the owner's call of 2026-12-23)
const gearGuessMajor = c => {
  const d = (c && c.departments) || {},
    top = Math.max(0, ...Object.values(d).map(Number).filter(n => !isNaN(n)));
  return (top > 0 && ["security", "engineering", "medicine"].find(k => +d[k] === top)) || "";
};

// rank at least lieutenant commander (Core p. 141: type-2 from lieutenant commander up); enlisted ranks never are
const RANK_LCDR = ["Lieutenant Commander", "Commander", "Captain", "Fleet Captain", "Commodore", "Rear Admiral", "Vice-Admiral", "Admiral", "Fleet Admiral"];
const seniorRank = rank => RANK_LCDR.includes(String(rank || "").trim());

// starting gear (Core p. 141). starfleet: a Starfleet career; military: another service's military career (a uniform, and a
// phaser type-2 or a disruptor pistol: o.sidearm, the GM's pick); neither is a civilian (no sidearm, no uniform). The
// builder has no military careers, so only the GM's Fill offers it. traits: the character's traits, for equipment a trait
// needs. Returns standard-issue ids and the weapons it gives.
const MIL_SIDEARMS = ["Phaser type-2", "Disruptor pistol"];
// equipment a species or a trait needs to get by, made standard issue (Core p. 141): Barzan breather implants (Species
// p. 14); the Breathing Apparatus trait, which some Benzites take (Species p. 16). Others are the GM's to add.
const NEED_STD = [
  {name: "Breather implants", species: /^barzan$/i},
  {name: "Breathing apparatus", trait: /^breathing apparatus$/i}
];
function startingGear(o) {
  // security staff: a security role, or a career whose major department is Security (ruling R81). A Communications Officer or a
  // Bodyguard comes from some division too, so its kit is added to the role's
  const duty = gearDuty(o.role, o.major),
    dept = DUTY_DEPT[o.major] || "",
    kits = [duty].concat(duty === "comms" || o.role === "Bodyguard" ? dept : []),
    std = (GEARLIST.items || []).filter(x => x.std && kits.includes(x.std)).map(x => x.id),
    stdx = [],
    weapons = [];
  if (o.starfleet) weapons.push(duty === "security" || dept === "security" || seniorRank(o.rank) ? "Phaser type-2" : "Phaser type-1");
  else if (o.military) weapons.push(MIL_SIDEARMS.includes(o.sidearm) ? o.sidearm : MIL_SIDEARMS[0]);
  // a medkit holds a hypospray (Core p. 242), which is also a weapon (its line is on p. 243)
  if (std.includes("medkit")) weapons.push("Anesthetic hypospray");
  // talents and species that make an item standard issue: Warrior's Spirit's mek'leth (a blade) or bat'leth (Core p. 153),
  // The Ushaan's Ushaan-tor (a blade, p. 151), a Terran's dagger (Species p. 108), Piratical Understanding's multi-key
  // (Species p. 89)
  const tal = n => list(o.talents).concat(list(o.implants)).some(t => String(t).trim().toLowerCase() === n.toLowerCase());
  // a Borg cybernetic arm works as a toolkit or a medkit (Species p. 77)
  if (tal("Cybernetic Arm (Engineering)") && !std.includes("toolkit")) std.push("toolkit");
  if (tal("Cybernetic Arm (Medical)") && !std.includes("medkit")) std.push("medkit"), weapons.includes("Anesthetic hypospray") || weapons.push("Anesthetic hypospray");
  if (tal("Warrior's Spirit")) weapons.push(o.batleth ? "Heavy blade (bat'leth)" : "Blade");
  if (tal("The Ushaan") && !weapons.includes("Blade")) weapons.push("Blade");
  if (/^terran$/i.test(String(o.species || "").trim())) weapons.push("Knife or dagger");
  if (tal("Piratical Understanding") && !std.includes("multikey")) std.push("multikey");
  // Custom Tools (Technical Manual p. 11): its equipment trait is standard issue, on top of any toolkit
  if (tal("Custom Tools")) stdx.push("Custom Tools");
  // Heirloom (Vau N'Akat, Species p. 111): the heirloom is standard issue; one of its forms is a Blade
  if (tal("Heirloom")) {
    stdx.push("Heirloom");
    if (!weapons.includes("Blade")) weapons.push("Blade");
  }
  NEED_STD.forEach(n => {
    if ((n.species && n.species.test(String(o.species || "").trim())) || (n.trait && list(o.traits).some(t => n.trait.test(String(t).trim())))) stdx.push(n.name);
  });
  return {gear: Object.assign({std, carried: [], worn: "", duty: kits.includes("medical") ? "medical" : duty}, stdx.length ? {stdx} : {}, o.starfleet ? {} : o.military ? {mil: true} : {civ: true}), weapons, duty};
}

// carrying (Core p. 240): two items, or one large item or two-handed weapon. Each item past that: Overburdened, counted
// in items, so two large items are 1 over (the owner's ruling of 2026-12-23, the literal reading). gearLoad is the space
// used, for "Carried N of 2" (a large item fills both).
// count: a set that is several items (three pattern enhancers: each identical item is its own, Core p. 240; ruling R87)
const gearUnits = e => +((e && ((e.id && gearItem(e.id)) || e)) || {}).count || 1;
const gearLoad = g => list(g && g.carried).reduce((n, e) => n + (e.large ? 2 : gearUnits(e)), 0);
const gearOverList = items => (n => Math.max(0, n - (items.some(e => e && e.large) ? 1 : 2)))(items.reduce((n, e) => n + gearUnits(e), 0));
const gearOver = g => gearOverList(list(g && g.carried));
const gearWorn = g => gearItem(g && g.worn);
const hasMedkit = g => !!g && (list(g.std).includes("medkit") || list(g.carried).some(e => e.id === "medkit"));

// what everyone has plus their standard issue, as one line
// civilians get no uniform (Core p. 141 gives them to Starfleet and military characters; ruling R167). Medical staff may use a
// medical tricorder (p. 141): duty "medical", or for gear filled before the duty was kept, a medkit as standard. stdx:
// standard items named rather than on the gear list (a talent's, a species need, the GM's).
const gearMedical = g => !!g && (typeof g.duty === "string" ? g.duty === "medical" : list(g.std).includes("medkit"));
const gearStdNames = g =>
  ((typeof GEARLIST === "object" && GEARLIST.standard && (g && g.civ ? GEARLIST.standard.civilian : GEARLIST.standard.all)) || [])
    .map(n => (n === "Tricorder" && gearMedical(g) ? "Tricorder (or a medical tricorder)" : n))
    .concat(list(g && g.std).map(id => gearName({id})).filter(Boolean), list(g && g.stdx).map(String));

// a sheet's gear, cleaned (cleanSheet and the GM's panel): known ids only, names 60 characters, at most 8 carried. stdx:
// named standard items; stdw: weapons the GM made standard issue (no Escalation, rules.js stdIssueWpn); duty: what standard
// issue was filled for (gearDuty)
function gearClean(x) {
  if (!x || typeof x !== "object") return null;
  const s = v => String(v == null ? "" : v).trim().slice(0, 60),
    names = (a, n) => [...new Set((Array.isArray(a) ? a : []).map(s).filter(Boolean))].slice(0, n),
    stdx = names(x.stdx, 6),
    stdw = names(x.stdw, 6);
  return {
    std: (Array.isArray(x.std) ? x.std : []).map(String).filter(id => gearItem(id)).slice(0, 12),
    carried: (Array.isArray(x.carried) ? x.carried : [])
      .map(e => (e && e.id && gearItem(e.id) ? {id: String(e.id)} : e && s(e.name) ? Object.assign({name: s(e.name), pe: !!e.pe, large: !!e.large}, e.wpn ? {wpn: true} : {}) : null))
      .filter(Boolean)
      .slice(0, 8),
    worn: x.worn && (gearItem(x.worn) || {}).kind === "worn" ? String(x.worn) : "",
    ...(typeof x.duty === "string" ? {duty: ["security", "engineering", "medical", "comms"].includes(x.duty) ? x.duty : ""} : {}),
    ...(stdx.length ? {stdx} : {}),
    ...(stdw.length ? {stdw} : {}),
    ...(x.civ ? {civ: true} : {}),
    ...(x.mil ? {mil: true} : {})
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

// ---- obtaining gear (Core pp. 238 to 240; mockups R2 to R4). A pick: {k: "g", id} from the gear list, or {k: "w", name}
// from the weapons table (wt: its rows, with cost and size). No hurry: no Opportunity cost (p. 238). Time matters: each
// pick's Opportunity (Momentum or Threat). Either way its Escalation (always Threat), once per kind (p. 240): that reflects
// danger, not time (p. 239; ruling R83). It is paid every time an item is obtained (R181); c.drawn lists the weapons
// they hold that are paid for, so attacking with one charges nothing more. Medical devices cost 1 less in sickbay (p. 246); an environment suit is free
// for a mission in a deadly environment (p. 245).
const gearOpp = cost => {
  const m = String(cost || "").match(/opp(?:ortunity)?\.?\s*(\d+)/i);
  return m ? +m[1] : 0;
};
// weapons that can be obtained: those with a cost, and standard ones (free); none marked not available
const obtainableWeapons = wt => list(wt).filter(w => w.name !== "Unarmed strike" && w.cost && !/not available/i.test(w.cost));
function gearPickInfo(p, wt) {
  if (p.k === "w") {
    const w = list(wt).find(x => x.name === p.name);
    return w ? {name: w.name, kind: "weapon", medical: /hypospray/i.test(w.name), opp: gearOpp(w.cost), esc: gearEsc(w.cost), large: /^2H$/i.test(String(w.size || "").trim()), w} : null;
  }
  const g = gearItem(p.id);
  return g ? Object.assign({}, g, {opp: g.opp || 0, esc: g.esc || 0}) : null;
}
// role benefits that lower Opportunity by 1, to 0 at least (Core pp. 136, 137): the Chief Engineer's engineering teams; the
// Chief of Security's weapons and security teams; the Chief Medical Officer's medical equipment and medical teams. The
// Merchant's (p. 138), once an adventure, takes the Opportunity off up to three items for other player characters (o.merchant).
// roles: the character's own and any gained through Multi-Discipline (p. 157; rolesOf)
const rolesOf = c => [c && c.role].concat(list(c && c.special).map(s => (String((s && s.name) || "").match(/^multi-?discipline\s*\((.*)\)\s*$/i) || [])[1])).filter(Boolean);
function roleCut(role, p, i) {
  if (Array.isArray(role)) return role.some(r => roleCut(r, p, i));
  const id = p.id || "";
  return (
    (role === "Chief Engineer" && id === "team-engineering") ||
    (role === "Chief of Security" && (i.kind === "weapon" || id === "team-security")) ||
    (role === "Chief Medical Officer" && (!!i.medical || id === "team-medical"))
  );
}
// more options (o): uniformArmour, body armour that is part of their culture's standard uniform, such as Klingons' and
// Cardassians' (Core p. 239): Escalation 0, the GM's tick; suit32, a 32nd-century uniform that deploys an environment
// suit (Technical Manual p. 43): the suit is free. A pick with need: true is needed for the task ahead, which the GM grants
// free (Core p. 238): no Opportunity, but its Escalation ("free" read as for no hurry: rulings R83 and R158). A gear-list item the GM must allow (gm) is not
// normally available: through the Merchant, 1 Threat (p. 138), or when the GM allows it (o.gmOk, p. 239), which adds none. A science lab (p. 189): labs, the number set up this mission
// before it; with Modular Laboratories (p. 224, o.modular) the first costs 0 and the second 1.
// an Exocomp's micro-replicator (Species p. 46; ruling R130): a small tool or a one-handed item whose Opportunity is 1 may
// be paid for with 1 Stress instead. Small tools: items carried in one hand (not large); one-handed weapons (1H).
const repOk = i => !!i && (+i.opp || 0) === 1 && ((i.kind === "item" && !i.large) || (i.kind === "weapon" && /^1H$/i.test(String((i.w || {}).size || "").trim())));
function gearCost(picks, o) {
  o = o || {};
  let merch = 0,
    labs = +o.labs || 0;
  const seen = new Set(),
    lines = list(picks).map(p => {
      const i = gearPickInfo(p, o.wt);
      if (!i) return null;
      let opp = i.opp,
        esc = i.esc;
      if (i.id === "lab") {
        if (o.modular && labs < 2) opp = Math.min(opp, labs);
        labs++;
      }
      if (i.medical && o.sickbay) opp = Math.max(0, opp - 1);
      if (roleCut(o.role, p, i)) opp = Math.max(0, opp - 1);
      if (p.need) opp = 0;
      const rep = !!(o.rep && p.rep && !p.need && repOk(i) && o.now);
      if (rep) opp = 0; // 1 Stress instead (R130)
      if (o.merchant && merch < 3 && opp && i.kind !== "team") (opp = 0), merch++; // equipment, not personnel (pp. 138, 240)
      if (i.id === "evsuit" && (o.deadly || o.suit32)) opp = 0;
      if (i.id === "armour" && o.uniformArmour) esc = 0;
      const key = p.k + ":" + (p.id || p.name);
      if (seen.has(key)) esc = 0; // several of the same at once: one Escalation (p. 240); each later time pays again (R181)
      seen.add(key);
      if (!o.now) opp = 0;
      if (o.noEsc) esc = 0; // Out of Necessity (R122)
      // an item not normally available, through the Merchant's benefit: 1 Threat each (Core p. 138)
      const rare = (i.kind === "weapon" && /not available/i.test(String((i.w || {}).cost || ""))) || (i.kind !== "weapon" && i.gm) ? 1 : 0;
      return {name: i.name, kind: i.kind, opp, esc, rare: !o.gmOk ? rare : 0, need: !!p.need, rep, repOk: !!o.rep && o.now && !p.need && repOk(i)};
    }).filter(Boolean);
  // cutOne: The Great Material Continuum (Core p. 106) or Expert Quartermaster (Species p. 15), once a session: 1 less
  // Opportunity on one item (the first that costs any)
  const cut = o.cutOne ? lines.find(l => l.opp > 0) : null;
  if (cut) (cut.opp -= 1), (cut.cut = true);
  return {lines, opp: lines.reduce((n, l) => n + l.opp, 0), esc: lines.reduce((n, l) => n + l.esc, 0), rare: lines.reduce((n, l) => n + l.rare, 0), cut: !!cut, stress: lines.filter(l => l.rep).length};
}
