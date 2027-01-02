// ---- the rules maths, with no page state and no DOM: shared by the GM screen, the player page and the builder,
// and tested in seconds by tools/rules_test.js. Page numbers are the Core Rulebook unless said otherwise.

// ---- dice (pp. 255 to 257)
// one d20: 0, 1 or 2 successes. A 1 is always 2; with a focus, so is anything at or under the department.
function scoreDie(v, target, dept, focus) {
  return v <= target ? (v === 1 || (focus && v <= dept) ? 2 : 1) : 0;
}
// a whole roll: the assist die only counts when the main dice score at least one success
// Protection a species ability gives (Core p. 108 Brak'lul; other books' species as our data summarises them).
// all: against every attack; stun: the total against Stun attacks. rate: worded as a rating ("you have 2 Protection",
// "gives you Protection 1"), which doesn't add to armour: the higher counts. Without rate it's a bonus ("+1 Protection",
// or one the text says stacks, as Brak'lul) and adds (ruling R106; the Core gives no general rule for combining).
// Conditional ones (Breen hardening, Betelgeusian against energy weapons) are left to the GM.
const SPECIES_PROT = {
  Klingon: {all: 1, stun: 1},
  Tellarite: {all: 0, stun: 1},
  Android: {all: 0, stun: 1},
  Exocomp: {all: 0, stun: 1},
  Nausicaan: {all: 0, stun: 1},
  Pakled: {all: 0, stun: 1},
  Brikar: {all: 2, stun: 2, rate: true},
  Changeling: {all: 2, stun: 2, rate: true},
  Hologram: {all: 2, stun: 2, rate: true},
  Horta: {all: 3, stun: 3, rate: true},
  "Jem'Hadar": {all: 1, stun: 1, rate: true},
  Lurian: {all: 1, stun: 2, rate: true},
  "Rigellian Chelon": {all: 1, stun: 1, rate: true},
  "Xindi-Insectoid": {all: 1, stun: 1, rate: true},
  "Xindi-Reptilian": {all: 1, stun: 3, rate: true}
};
function speciesProtection(name, stun) {
  const p = SPECIES_PROT[String(name || "").trim()];
  return p ? (stun ? p.stun : p.all) : 0;
}
const speciesProtRated = name => !!(SPECIES_PROT[String(name || "").trim()] || {}).rate;
// Protection from talents (all: against every attack; stun: more against Stun attacks only): Durability, Protection 2 (Core
// p. 155). Species Sourcebook: Duranium Polyalloy Construction +1 (p. 11), Ablative Hide 2 to 3 (p. 25), Feral Aggression +1
// (p. 29: "gain 1 Protection", read as a bonus; ruling R163), Regenerative Healing +1 against Stun (p. 55), Defensive Posture 1 to 2 (p. 97). Liberated Borg implants (p. 77)
// aren't recorded as talents: the GM sets their Protection on the card.
// rate: a rating ("You gain Protection 2", "Your Protection is increased to 3"), compared with the others, not added
// Borg implants (Species p. 77) count here too: Exo-Plating +1, Cortical Node +1 against Stun
const TALENT_PROT = {"Exo-Plating": {all: 1}, "Cortical Node": {stun: 1}, Durability: {rate: 2}, "Duranium Polyalloy Construction": {all: 1}, "Ablative Hide": {rate: 3}, "Feral Aggression": {all: 1}, "Regenerative Healing": {stun: 1}, "Defensive Posture": {rate: 2}};
const talentProtection = (c, stun) => Object.entries(TALENT_PROT).reduce((s, [n, p]) => s + (hasTalent(c, n) ? (p.all || 0) + (stun ? p.stun || 0 : 0) : 0), 0);
// a crew character's Protection: the highest rating (armour or a forcefield, a rated species ability, a rated talent) plus
// every bonus (ruling R106)
function crewProtection(c, armour, sp, stun) {
  const rates = [+armour || 0],
    s = speciesProtection(sp, stun);
  let bonus = talentProtection(c, stun);
  if (speciesProtRated(sp)) rates.push(s);
  else bonus += s;
  Object.entries(TALENT_PROT).forEach(([n, p]) => p.rate && hasTalent(c, n) && rates.push(p.rate));
  return Math.max(...rates) + bonus;
}
// the department that treats this character's injuries: an android is repaired with Engineering, or either with
// Biosynthetic Construction (Species Sourcebook pp. 10 and 11)
// Exocomps and holograms recover with Engineering too (pp. 46 and 50)
function healDept(c, sp) {
  const s = String(sp || "").trim();
  if (/^(exocomp|hologram)$/i.test(s)) return "Engineering";
  if (!/^android$/i.test(s)) return "Medicine";
  return hasTalent(c, "Biosynthetic Construction") ? "Engineering or Medicine" : "Engineering";
}
// species whose Unarmed Strike can be Deadly (Species Sourcebook): claws (Caitian p. 28, Kzinti p. 72, Saurian p. 102), the
// Jem'Hadar's Perfect Soldier with Intense (p. 58), the Rigellian Chelon's beak and toxins, Severity 3 and Debilitating (p. 96)
const SPECIES_UNARMED = {Saurian: {}, Caitian: {}, Kzinti: {}, "Jem'Hadar": {q: "Intense"}, "Rigellian Chelon": {sev: 3, q: "Debilitating"}};
// a character's own weapons as their species and talents shape them: the species above make an Unarmed Strike Stun or
// Deadly, as Martial Artist does (Core p. 162); Mean Right Hook gives it Intense (p. 162); Applied Force adds 1 to its
// Severity (p. 161); Nerve Pinch is a Melee, Stun 3, Intense attack that may use Science or Medicine instead of Security
// (Core p. 154)
function speciesWeapons(c, ws, sp) {
  const su = SPECIES_UNARMED[Object.keys(SPECIES_UNARMED).find(k => k.toLowerCase() === String(sp || "").trim().toLowerCase())],
    claws = !!su,
    addQ = (x, q) => (hasQ(wQual(x), q) ? x.qualities : [x.qualities, q].filter(v => v && String(v).trim()).join(", ")),
    martial = hasTalent(c, "Martial Artist"),
    hook = hasTalent(c, "Mean Right Hook"),
    force = hasTalent(c, "Applied Force");
  let out = list(ws).map(w => {
    if (!/unarmed/i.test(w.name || "")) return w;
    const x = Object.assign({}, w);
    if ((claws || martial) && !/deadly/i.test(x.injury || "")) Object.assign(x, {injury: "Stun, Deadly"}, claws ? {claws: true} : {});
    if (su && su.sev) x.severity = Math.max(+x.severity || 1, su.sev);
    if (su && su.q) x.qualities = addQ(x, su.q);
    if (hook) x.qualities = addQ(x, "Intense");
    if (force) x.severity = (+x.severity || 1) + 1;
    return x;
  });
  if (hasTalent(c, "Nerve Pinch") && !out.some(w => /nerve pinch/i.test(w.name || "")))
    out = out.concat({name: "Nerve Pinch", type: "Melee", injury: "Stun", severity: 3, size: "", qualities: "Intense", escalation: 0, nerve: true});
  // Telepathic Projection (Core p. 156): Presence + Security, Difficulty 2 (+1 per range band past Close, shown by
  // talentfx.js), Stun or Deadly 3, Piercing; no effect on minds immune to telepathy (A&A p. 16 Mind-Shielded). Psychokinesis
  // (Core p. 156) used violently: Control + Security, Difficulty 2, Stun or Deadly 3; its 1 Threat is a tick box (talentfx.js)
  // Assimilation Tubules (a Borg implant, Species p. 77)
  if (hasTalent(c, "Assimilation Tubules") && !out.some(w => /assimilation tubules/i.test(w.name || "")))
    out = out.concat({name: "Assimilation Tubules", type: "Melee", injury: "Deadly", severity: 3, size: "1H", qualities: "Debilitating, Intense", escalation: 0});
  // a Medusan has the talent from its species ability, listed or not (Sublime Mind, Hideous Form, Species p. 80)
  if ((hasTalent(c, "Telepathic Projection") || /^medusan$/i.test(String(sp || "").trim())) && !out.some(w => /telepathic projection/i.test(w.name || "")))
    out = out.concat({name: "Telepathic Projection", type: "Ranged", injury: "Stun, Deadly", severity: 3, size: "", qualities: "Piercing", escalation: 0, attr: "presence"});
  if (hasTalent(c, "Psychokinesis") && !out.some(w => /psychokinesis/i.test(w.name || "")))
    out = out.concat({name: "Psychokinesis", type: "Ranged", injury: "Stun, Deadly", severity: 3, size: "", qualities: "", escalation: 0});
  return out;
}
// ---- minds that telepathy can't reach. k: "immune" (immune to telepathy: no Telepathy, Empathy or Telepathic Projection,
// which reaches any mind "other than those immune to telepathy", Core p. 156), "unread" (telepaths, and for some empaths,
// can't read or sense them; the books don't say whether Telepathic Projection still harms them: the GM's call), "resists"
// (a telepathy task on them is harder, Core p. 156)
const MIND_SPECIES = {
  Ferengi: {k: "unread", why: "telepaths can't read Ferengi minds", p: "Core p. 106"},
  Breen: {k: "unread", why: "telepaths and empaths can't detect their thoughts or emotions", p: "Species p. 22"},
  Changeling: {k: "unread", why: "telepaths and empaths can't detect their thoughts or emotions", p: "Species p. 34; A&A p. 52"},
  "Vau N'Akat": {k: "immune", why: "their minds are impervious to telepathy", p: "Species p. 110"},
  Android: {k: "resists", why: "highly resistant to telepathy", p: "Species p. 10"}
};
// NPC special rules (Allies and Adversaries): Mind-Shielded (p. 16), the Gorn's Genetic Chameleon (p. 61)
const MIND_RULES = [
  [/^mind-?shielded\b/i, {k: "immune", why: "Mind-Shielded: immune to Telepathy, Empathy and Telepathic Projection", p: "A&A p. 16"}],
  [/^genetic chameleon\b/i, {k: "immune", why: "Genetic Chameleon: immune to telepathy", p: "A&A p. 61"}]
];
// c's mind against telepathy, or null. sp: c's species (sheetview.js speciesName)
function telepathyMind(c, sp) {
  const r = MIND_RULES.find(([re]) => list(c && c.special).some(s => re.test(String((s && s.name) || "").trim())));
  if (r) return r[1];
  const k = Object.keys(MIND_SPECIES).find(n => n.toLowerCase() === String(sp || "").trim().toLowerCase());
  return k ? MIND_SPECIES[k] : null;
}
// "Quark (telepaths can't read Ferengi minds, Core p. 106)" for each mind in ms ([{name, m}])
const mindsLine = ms => ms.map(x => x.name + " (" + x.m.why + ", " + x.m.p + ")").join("; ");
// Sublime Mind, Hideous Form (Medusan, Species pp. 80, 81): a corporeal being who sees a Medusan's form without a protective
// visor suffers a Deadly 5 Injury, Debilitating and Piercing; telepathic species count its Severity as 3. The species the
// Core calls telepathic by their ability (Betazoid p. 103, Aenar p. 101); Vulcans and Deltans count too, and so does
// any character with the Telepathy talent, whatever their species (p. 80; ruling R127)
const TELEPATHIC_SPECIES = ["Betazoid", "Aenar", "Vulcan", "Deltan"]; // the species the books call telepathic (ruling R127)
const isTelepath = (c, sp) =>
  TELEPATHIC_SPECIES.some(n => n.toLowerCase() === String(sp || "").trim().toLowerCase()) ||
  list(c && c.special).some(s => ["Telepathy", "Telepathic Projection"].some(n => talentKey(s && s.name) === talentKey(n)));
const medusanGaze = (sp, c) => ({sev: isTelepath(c, sp) ? 3 : 5, type: "Deadly", pierce: true});
// talents a species ability grants (ability.grants = {pick, from}): each Betazoid has Telepathy or Empathy, picked free in the
// species step (Core p. 103, ruling R66); a Medusan has Telepathy and Telepathic Projection (Species p. 80). chosen: the pick
function abilityTalents(sp, chosen) {
  const g = sp && sp.ability && sp.ability.grants,
    from = g ? list(g.from) : [];
  if (!from.length) return {got: [], left: 0, choose: false, from: [], n: 0};
  const n = clamp(+g.pick || 1, 1, from.length),
    got = n >= from.length ? from.slice() : [...new Set([].concat(chosen || []).filter(x => from.includes(x)))].slice(0, n);
  return {got, left: n - got.length, choose: n < from.length, from, n};
}
// Extra dice (Core p. 255 and p. 257): free dice from talents still count among the three extra dice a task can have,
// so bought dice continue the 1, 2, 3 price ladder after them, and a task never rolls more than 5d20.
function diceBuy(free, buy) {
  const f = Math.max(0, Math.min(3, Math.floor(+free || 0))),
    b = Math.max(0, Math.min(3 - f, Math.floor(+buy || 0)));
  return {free: f, buy: b, n: 2 + f + b, cost: BUY[f + b] - BUY[f], maxBuy: 3 - f};
}
// the complication range never goes past 5: complications on 16 to 20 (Core p. 258)
const MAX_RANGE = 5;
// assistants a task pays for (Core p. 255): the first is free, each after it costs 1 Momentum or 1 Threat. A ship's
// assist is not one of them (p. 178: a ship action is helped by the ship and up to one character, or more if the GM allows). at, at2: the two
// assist target numbers (0 = none)
// Experimental Vessel (the Prototype service record, p. 216; not the T'Liss, whose stat block prints that page for its own
// Prototype rule on p. 208, its cloak limits: ruling R192):
// when the ship assists, its die's complication range is 2 more (18 to 20), until a milestone refit works out the
// problems (c.protoFixed, set in Edit ship)
const protoAssist = c => !!c && !c.protoFixed && hasTalent(c, "Experimental Vessel");
const extraAssists = (ship, at, at2) => (!ship && +at > 0 && +at2 > 0 ? 1 : 0);
// arange: the first assist die's own complication range when it differs (Experimental Vessel, p. 216); a more die's range
// likewise (m.range)
function rollTally(o) {
  const comp = v => v >= 21 - clamp(o.range || 1, 1, MAX_RANGE),
    compR = r => v => v >= 21 - clamp(r || o.range || 1, 1, MAX_RANGE),
    compA = compR(o.arange),
    dice = o.dice || [];
  // auto: automatic successes from talents (Augmented Ability, Procedural Compliance), scored by the leader
  const lead = dice.reduce((a, v) => a + scoreDie(v, o.target, o.dept, o.focus), 0) + (o.auto || 0),
    // more: further assist dice [{v, at, ad, af}], such as a character assisting alongside the ship (Attack Pattern, p. 302)
    more = list(o.more).filter(m => m && m.v),
    aS = (o.assist ? scoreDie(o.assist, o.at, o.ad, o.af !== false) : 0) + more.reduce((a, m) => a + scoreDie(m.v, m.at, m.ad, m.af !== false), 0),
    total = lead + (lead > 0 ? aS : 0);
  const comps = dice.filter(comp).length + (o.assist && compA(o.assist) ? 1 : 0) + more.filter(m => compR(m.range)(m.v)).length,
    ok = total >= o.diff;
  return {lead, aS, total, comps, ok, mom: ok ? total - o.diff : 0, comp, compA};
}

// ---- talents with a choice made when taken (Core pp. 149, 155, 161, 163 and 165): what is chosen. "Bold (X)" becomes
// "Bold (Command)" once chosen, so the roll dialog (talentfx.js) can tell when it applies.
const TALENT_CHOICE = {
  bold: {what: "dept", label: "Department"},
  cautious: {what: "dept", label: "Department"},
  collaboration: {what: "dept", label: "Department"},
  augmentedability: {what: "attr", label: "Attribute"},
  defensivetraining: {what: ["Melee", "Ranged"], label: "Attacks against you"},
  dedicatedfocus: {what: "focus", label: "Focus"},
  fellowshipspecialty: {what: "focus", label: "Focus"},
  // talents that ask for something when taken (Species pp. 55, 75, 91, 83 and 11; Core pp. 150 and 154)
  heightenedsenses: {what: ["Sight", "Hearing", "Smell", "Taste", "Touch"], label: "Sense"},
  ancientexpertise: {what: "dept", label: "Department", min: 4},
  borntoatask: {what: "dept", label: "Department"},
  lifelikeconveyance: {what: "text", label: "Species your conveyance looks like"},
  biosyntheticconstruction: {what: "text", label: "Species you appear to be", trait: true},
  personaleffects: {what: "text", label: "The item"},
  joined: {what: "text", label: "Your symbiont's name", trait: true},
  // Multi-Discipline (p. 157): one more role benefit, not Commanding Officer
  multidiscipline: {
    what: ["Executive Officer", "Operations Manager", "Chief Engineer", "Chief of Security", "Chief Tactical Officer", "Flight Controller", "Navigator", "Science Officer", "Chief Medical Officer", "Ship's Doctor", "Ship's Counselor", "Communications Officer", "Bodyguard", "Expert", "Intelligence Agent", "Merchant", "Political Liaison", "Translator"],
    label: "Extra role benefit"
  }
};
// traits that come with a talent (Core p. 155; Species pp. 81 and 25)
const TALENT_TRAIT = {sensoryreplacement: "Artificial Sense", containmentsuit: "Containment Suit", massive: "Gravity Compensator"};
const talChoiceKey = n =>
  String(n || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]/g, "");
// the choice already in a talent's name ("" for none or X)
const talentChoiceOf = n => {
  const m = String(n || "").match(/\(([^)]*)\)\s*$/),
    v = m ? m[1].trim() : "";
  return v && v !== "X" ? v : "";
};
// talents taken more than once (Core pp. 148 to 150 and 155): each talent once, unless its text says otherwise. Bold and
// Cautious once per department, never both for one department; Augmented Ability once per attribute; Personal Effects
// once per item. In the builder a further copy is "Name #2", "Name #3"; the sheet gets the plain name with its choice.
const TAL_AGAIN = {bold: "bc", cautious: "bc", augmentedability: "aa", personaleffects: "pe"};
const talBase = n => String(n || "").replace(/\s*#\d+$/, "");
const talAgainOk = n => talChoiceKey(talBase(n)) in TAL_AGAIN;
function talNextCopy(chosen, n) {
  let i = 2;
  while (list(chosen).includes(n + " #" + i)) i++;
  return n + " #" + i;
}
// the choices other copies in its family have taken: a Bold and a Cautious can't share a department
function talChoicesTaken(chosen, tch, n) {
  const fam = TAL_AGAIN[talChoiceKey(talBase(n))];
  if (!fam || fam === "pe") return [];
  return list(chosen)
    .filter(x => x !== n && TAL_AGAIN[talChoiceKey(talBase(x))] === fam)
    .map(x => (tch || {})[talChoiceKey(x)])
    .filter(Boolean);
}
// talents a character can't take while they have another (p. 154): Former Initiate not with Joined. Only that way: a
// former Initiate may later be Joined (as the book says; the owner, 12-17, replacing the both-ways ruling)
const TAL_EXCLUDES = {"Former Initiate": "Joined"};
// "Bold (X)" + "command" gives "Bold (Command)"; "Augmented Ability" + "control" gives "Augmented Ability (Control)"
function talentWithChoice(name, v) {
  if (!v || !TALENT_CHOICE[talChoiceKey(name)]) return name;
  return String(name).replace(/\s*\([^)]*\)\s*$/, "") + " (" + (/^[a-z]+$/.test(v) ? cap(v) : v) + ")";
}

// ---- starships (pp. 185, 226 to 229 and 306 to 310)
const isShip = c => c.kind === "ship";
// Extensive Automation (Core p. 223): the players' ship may attempt tasks by itself, and take a turn of its own in a combat round. Its
// roll is a system + a department of its own, which always counts as having a focus (p. 178), and adds 1 Threat first
const autoShip = c => !!c && isShip(c) && c.side !== "gm" && hasTalent(c, "Extensive Automation");
// the turns a ship takes in a round: an NPC ship's Scale (p. 296), or one for a ship acting by itself (p. 223: "a turn")
const shipTurns = c => (c.side === "gm" ? c.scale : 1);
const structBonus = v => (v >= 13 ? 4 : v >= 11 ? 3 : v >= 9 ? 2 : v >= 7 ? 1 : 0); // also the Weapons damage bonus
// small craft have 0 Resistance unless a talent says otherwise (Core p. 232)
const shipResistance = s => (isSmallCraft(s) ? 0 : Math.ceil((s.scale || 1) / 2) + structBonus((s.systems || {}).structure || 0));
const shipShields = s => ((s.systems || {}).structure || 0) + (s.scale || 0) + ((s.departments || {}).security || 0);
// station actions that last "until your next turn" (Core pp. 302 and 305): Modulate Shields, Attack Pattern, Evasive
// Action, Defensive Fire. condBy names who took each ("" = the ship itself), condRound the round it was taken in.
// Modulate Shields (Core p. 305): +2 Resistance until the next turn of whoever took it; not at 0 shields (stations.js). Tactical Countermeasures (Technical
// Manual p. 12): plus the officer's Security (ruling R118). Adaptive Shield Modulator (p. 218): a further +1.
// by = who took the action (stations.js condBy), or null
const modShieldRes = (ship, by) =>
  2 + (by && !isShip(by) && hasTalent(by, "Tactical Countermeasures") ? clamp((by.departments || {}).security || 0, 0, 5) : 0) + (ship && hasTalent(ship, "Adaptive Shield Modulator") ? 1 : 0);
const TURN_CONDS = ["mod", "pattern", "evasive", "dfire"];
// the ones on ship s that end as `by` ("" = the ship) starts a turn in round `round`: theirs, taken in an earlier round
const condsEnding = (s, by, round) =>
  list(s && s.conds).filter(k => TURN_CONDS.includes(k) && ((s.condBy || {})[k] || "") === (by || "") && ((s.condRound || {})[k] || 0) < round);
// Glancing Impact (Core p. 158): +2 Resistance from taking Evasive Action until the start of the pilot's next turn, when
// that action's effect ends too. The action has no roll of its own (p. 302), so taking it counts as succeeding (ruling
// R42). gi = the pilot has the talent
const glanceOn = (T, gi) => !!gi && !!T && list(T.conds).includes("evasive");
const totalBreaches = c => SYS.reduce((a, k) => a + ((c.breaches || {})[k] || 0), 0);
// small craft (Core pp. 232 and 233): shuttles and runabouts carry the Small Craft trait
const isSmallCraft = c => !!c && (c.traits || []).some(t => /^small craft$/i.test(String(t).trim()));
// what a ship's damage means for a task one of its systems assists (Core pp. 310 and 311): each breach is a trait that
// usually makes the task harder; a system with breaches of at least half the Scale is destroyed and the task fails;
// more breaches than the Scale is critical damage, and the ship can take no actions at all
// Damage Control patches a breach (Core pp. 303 and 312): it stops imposing penalties or effects but is still there, so
// a patched breach isn't in n (the penalty), but does count toward a destroyed system, critical damage and repairs (R41)
// ignore: breaches that don't count this time (Independent Weapon Power, TM p. 15: one on Weapons when an energy weapon fires)
function sysDamage(sh, sys, ignore) {
  const sc = (sh && sh.scale) || 1,
    all = (sh && sys && (sh.breaches || {})[sys]) || 0,
    still = Math.max(0, all - Math.max(0, +ignore || 0)),
    // the ongoing effects of breaches from before a saucer separation: a penalty only, never a count (p. 196; R102)
    n = Math.max(0, still - ((sh && sys && (sh.patched || {})[sys]) || 0)) + ((sh && sys && (sh.brFx || {})[sys]) || 0);
  return {n, all, destroyed: still > 0 && still >= Math.ceil(sc / 2), critical: !!sh && totalBreaches(sh) > sc};
}
// a breach's Damage Control Difficulty: 2, +1 for each additional breach to the same system, Potent or not (p. 312; ruling
// R146). Breaches are combined into a Potent trait only when the GM chooses to (p. 310), which changes how long repairs
// take: sh.bpot[sys] is that Potency, at most the breaches there
const breachPot = (sh, sys) => {
  const p = Math.min(+((sh.bpot || {})[sys]) || 0, (sh.breaches || {})[sys] || 0);
  return p >= 2 ? p : 0;
};
const breachDiff = (sh, sys) => 2 + Math.max(0, ((sh.breaches || {})[sys] || 0) - 1);
const SYSHIT = v =>
  v === 1 ? "communications" : v === 2 ? "computers" : v <= 6 ? "engines" : v <= 9 ? "sensors" : v <= 17 ? "structure" : "weapons";
// ---- batch 3: ship combat (Core pp. 185, 220 to 225, 303, 305, 308, 309 and 311)
// the shield track's two marks: the lowest shields still at half and at a quarter of the maximum. One below a mark is
// "below half" or "below a quarter", which shakes the ship (p. 309). The track's breakthrough points (pp. 185 and 308,
// half and three-quarters of the way along, rounded up) are the same places for an odd maximum; for an even one the
// book's damage rule ("below half") is one further on, and that is what the app does.
const shieldMarks = max => (max > 0 ? [Math.ceil(max / 2), Math.ceil(max / 4)] : []);
// Prepare at Tactical (p. 305): lowered shields make the maximum 0; raised, they come back to the maximum, or to what was
// left if the ship had taken damage (kept in shieldsKeep). Ruling R97: down and not armed until
// an alert or a Prepare raises them.
// what lowered shields come back to when raised (shieldsToggle)
const shieldsKept = c => (c.shieldsKeep != null ? Math.min(c.shieldsKeep, c.shieldsMax) : c.shieldsMax) + " of " + c.shieldsMax;
const shieldMax = c => (c && c.shieldsDown ? 0 : (c && c.shieldsMax) || 0);
function shieldsToggle(c) {
  if (!c.shieldsDown) {
    c.shieldsKeep = c.shields;
    c.shieldsDown = true;
    c.shields = 0;
  } else {
    c.shieldsDown = c.cloakLow = false;
    c.shields = clamp(c.shieldsKeep == null ? c.shieldsMax : c.shieldsKeep, 0, c.shieldsMax);
    c.shieldsKeep = null;
  }
  return c.shieldsDown;
}
// ---- Cloaking Device (Core p. 220). Cloaking: a major action at Tactical, Control + Engineering, Difficulty 2, assisted
// by Engines + Security, using Reserve Power (an NPC ship needs none: the owner's answer 7 of 2026-12-10). Cloaked: the
// ship can't attack, and can't be attacked unless the attacker has found a way to detect it; its shields are down
// (maximum 0). Decloaking is a minor action, and the shields stay down until someone raises them with Prepare (p. 305; the
// owner's ruling R186, from the general rule and the shows): c.cloakLow marks that, and a hit still raises them, since it
// sends the ship to Red (Game Toolkit p. 29). The T'Liss's early cloak
// (p. 208, answer 9): Difficulty 3, and no warp while cloaked.
const hasCloak = c => hasTalent(c, "Cloaking Device");
const cloakProto = c => hasTalent(c, "Prototype") && (/t-?liss/i.test((c && c.src) || "") || list(c && c.traits).some(t => /t'?liss/i.test(t)));
const cloakDiff = c => (cloakProto(c) ? 3 : 2);
// can attacker A target T? Anti-Cloak Sensors (p. 367) always can; Reveal (p. 304) lets the ship that found it, until it
// moves; "*" is the GM's "they found some other way" (the book allows any way, p. 220)
const canTarget = (A, T) => !T || !T.cloaked || hasTalent(A, "Anti-Cloak Sensors") || list(T.foundBy).includes(A && A.id) || list(T.foundBy).includes("*");
// what attacking a cloaked ship adds: +1 with Anti-Cloak Sensors, +2 after a Reveal, and for the GM's "some other way"
// (the book gives no number) what the GM picked, 0 to 2 (the owner, 12-17). Never added together: the attacker uses the
// best way it has, so the lowest applies
function cloakMod(A, T) {
  if (!T || !T.cloaked) return 0;
  const ways = [];
  if (hasTalent(A, "Anti-Cloak Sensors")) ways.push(1);
  if (list(T.foundBy).includes(A && A.id)) ways.push(2);
  if (list(T.foundBy).includes("*")) ways.push(clamp(+T.foundAnyD || 0, 0, 2));
  return ways.length ? Math.min(...ways) : 0;
}
function cloakOn(c) {
  c.cloaked = true;
  c.foundBy = [];
  // the players had seen it before it cloaked (not veiled, not in a scene prepared ahead): what they saw stays on their
  // phones; anything logged after it cloaked doesn't (server.js; the owner, 12-17). cloakT is set once the cloak's own
  // log line is in (stations.js), so that line stays too
  const sc = typeof state !== "undefined" && state.scenes ? state.scenes.find(x => x.id === c.sceneId) : null;
  c.cloakSeen = !c.hidden && !(sc && sc.prep);
  c.cloakT = Date.now();
  c.cloakLow = false;
  if (!c.shieldsDown) shieldsToggle(c); // down, keeping what they were for when someone raises them
}
function cloakOff(c) {
  c.foundAnyD = 0;
  // the time it spent cloaked and unfound by the players' ships stays hidden from their phones after it decloaks (server.js)
  const crewFound = list(c.foundBy).some(id => id === "*" || (typeof state !== "undefined" && state.chars.some(x => x.id === id && isShip(x) && x.side !== "gm")));
  if (c.cloaked && c.side === "gm" && !crewFound && c.cloakT) c.cloakGaps = list(c.cloakGaps).concat([[c.cloakT, Date.now()]]).slice(-10);
  c.cloakLow = c.cloaked && !!c.shieldsDown;
  c.cloaked = false;
  c.foundBy = [];
}
// alert status at the start of a starship fight (Game Toolkit p. 29): Red raises shields and arms weapons, Yellow raises
// shields only, "none" is Core p. 305 (both down until Prepare). A ship has no alert until one is declared: new ships and
// every scene's end set "none" (ruling R97, the literal reading, replacing R30's Red default). A hit sends a ship at
// Yellow or no alert to Red (shipHit).
const ALERTS = [
  ["red", "Red: shields up, weapons armed"],
  ["yellow", "Yellow: shields up, weapons not armed"],
  ["none", "No alert: shields down, weapons not armed"]
];
function setAlert(c, lvl) {
  c.alert = lvl;
  // down while cloaked, whatever the alert (p. 220)
  if (!c.cloaked && ((lvl !== "none") === !!c.shieldsDown)) shieldsToggle(c); // raise them if they're down, lower them if they're up
  c.disarmed = lvl !== "red";
}
// Reroute Power (pp. 185 and 303): Reserve Power sent to a system. The next task that system assists, the ship's die
// counts as a 1, and each complication counts as two. A ship can hold it in several systems at once (c.rerouted): a
// later reroute doesn't cancel an earlier one, and the book's More Power! example (p. 313) has Weapons and Structure.
// Reserve Power: a players' ship's (c.reserve), or an NPC ship's one charge a scene for Reroute Power or Regenerate Shields
// (house rule, the owner's, R179: the book gives NPC ships none, Core p. 296). c.powUsed: that charge is gone. Warp and
// cloaking don't use it, and there is no Regain Power for it
const powerLeft = c => !!c && (c.side === "gm" ? !c.powUsed : !!c.reserve);
const powerUse = c => (c.side === "gm" ? (c.powUsed = true) : (c.reserve = false));
const POWER_GM = ["reroute", "regen"];
const rerouteOn = (c, sys) => !!c && !!sys && list(c.rerouted).includes(sys);
// the Reroute Power benefit (the ship's die counts as a 1, each complication as two, p. 185) never applies to a small craft:
// it can only reroute power to enable an action that needs power (p. 232; ruling R96, the literal reading)
const rerouteBonus = (c, sys) => rerouteOn(c, sys) && !isSmallCraft(c);
const rerouteAdd = (c, sys) => (c.rerouted = [...new Set(list(c.rerouted).concat(sys))].filter(k => SYS.includes(k)));
const rerouteUse = (c, sys) => (c.rerouted = list(c.rerouted).filter(k => k !== sys));
// Warp core breach (p. 311): critical damage with Engines destroyed means a d20 at the end of each round; over the
// ship's Engineering, the reactor explodes: the ship is destroyed with everyone aboard, and every other ship within
// Close range takes Scale + 1 damage, Piercing. Stabilizing it (an extended task) ends the danger; an ejected reactor is
// still rolled for, and when it goes it hits every ship within Close range, the one that ejected it included, but
// doesn't destroy that ship outright. c.core: "" (breaching or not), "stable", "ejected", "gone".
const enginesDestroyed = c => ((c && c.breaches) || {}).engines >= Math.ceil(((c && c.scale) || 1) / 2);
const coreBreach = c =>
  isShip(c) && !c.defeated && (c.core === "ejected" || (!c.core && totalBreaches(c) > (c.scale || 1) && enginesDestroyed(c)));
const coreRoll = (c, v) => ({v, eng: ((c && c.departments) || {}).engineering || 0, boom: v > (((c && c.departments) || {}).engineering || 0), dmg: ((c && c.scale) || 1) + 1});
// ship talents that change a roll the app makes (pp. 220, 223 and 224)
const regenAmount = (c, eng, m) => (hasTalent(c, "Improved Shield Recharge") ? (eng || 0) + 1 + 3 * (m || 0) : (eng || 0) + 2 * (m || 0));
const regainDiff = (c, base) => (hasTalent(c, "Improved Power Systems") ? Math.max(1, base - 1) : base);
// Backup EPS Conduits: shaken into losing power, a d20 at or under Structure keeps it; Improved Warp Drive: going to warp,
// a d20 at or under Engines costs no Reserve Power
const powerSaved = (c, talent, sys, v) => hasTalent(c, talent) && v <= (((c && c.systems) || {})[sys] || 0);

// an NPC ship is defeated like the players': more breaches than its Scale, or more on one system than half its Scale (p. 348)
const npcShipBeaten = c => totalBreaches(c) > (c.scale || 1) || SYS.some(k => ((c.breaches || {})[k] || 0) > (c.scale || 1) / 2);
// one hit on a ship. o = {dmg, res (extra Resistance), pierce, sys ("" rolls it), depleting, hy: {left} for High Yield}; rnd rolls the system.
// Changes the ship; returns what happened in words. NPC ships always brace; a players' ship waits for the captain's choice.
function shipHit(c, o, rnd) {
  rnd = rnd || d20;
  c.breaches = c.breaches || {};
  const d = Math.max(1, o.dmg - (o.pierce ? 0 : c.resistance + Math.max(0, o.res || 0)));
  let breaches = 0,
    shaken = 0;
  const before = c.shields,
    max = c.shieldsMax,
    out = [];
  if (before === 0) {
    breaches = 1;
    out.push("Shields are down, so the hit is a breach.");
  } else {
    c.shields = Math.max(0, before - d);
    if (before >= max / 2 && c.shields < max / 2) shaken++;
    if (before >= max / 4 && c.shields < max / 4) {
      if (shaken) breaches++;
      else shaken++;
    }
    if (c.shields === 0) breaches++;
    out.push(d + " damage" + (o.pierce ? " (Piercing)" : " after Resistance") + ": shields " + before + " to " + c.shields + ".");
  }
  // Precautions (Core p. 157), once a scene (ships.js precShipWho): one breach from this hit prevented (o.prevented tells the caller it was used)
  if (o.prevent && breaches > 0) {
    breaches--;
    o.prevented = true;
    out.push("Precautions: one breach prevented.");
  }
  // the Karagite Order of Heroism (Core p. 173): once a mission, a holder pays 2 Momentum (Immediate) and takes a
  // complication to ignore one breach (ships.js karaShipWho)
  if (o.karagite && breaches > 0) {
    breaches--;
    o.karagited = true;
    out.push("Karagite Order of Heroism: one breach ignored.");
  }
  if (shaken && o.depleting) {
    shaken = 0;
    out.push("Depleting: not shaken.");
  }
  if (shaken) {
    if (c.side === "gm") {
      c.conds = [...new Set(list(c.conds).concat("brace"))];
      out.push("Shaken. NPC ships always brace for impact: its next turn has no major action.");
    } else {
      c.shakenPending = (c.shakenPending || 0) + shaken;
      out.push("Shaken: the captain picks a result, or rolls for it.");
    }
  }
  if (breaches && o.hy && o.hy.left) {
    breaches++;
    o.hy.left = false;
    out.push("High Yield adds a breach (or the attacker may raise the Potency of one it caused by 1 instead).");
  }
  if (breaches) {
    const pick = o.sys || "",
      roll20 = rnd(),
      sys = pick || SYSHIT(roll20),
      was = totalBreaches(c) > c.scale;
    c.breaches[sys] = (c.breaches[sys] || 0) + breaches;
    c.sceneBreaches = (c.sceneBreaches || 0) + breaches; // for Casualties at the scene's end (23rd Century Campaign Guide p. 18)
    // a new breach to a patched system brings its patched breaches back (p. 312)
    if (c.patched && c.patched[sys]) {
      out.push("The patches on " + cap(sys) + " give way.");
      c.patched[sys] = 0;
    }
    out.push(breaches + (breaches === 1 ? " breach" : " breaches") + " to " + cap(sys) + (pick ? "" : " (rolled " + roll20 + ")") + ".");
    if (c.breaches[sys] >= Math.ceil(c.scale / 2)) out.push(cap(sys) + " is destroyed: tasks it would assist fail automatically.");
    if (was) {
      c.defeated = true;
      out.push("The ship was already at critical damage, so it is destroyed.");
    } else if (totalBreaches(c) > c.scale)
      out.push(
        "Critical damage: the ship can take no further actions." +
          (c.side === "gm" ? " You may rule an NPC ship destroyed at this point." : "") +
          (c.breaches.engines >= Math.ceil(c.scale / 2) ? " Engines are destroyed too: roll for a reactor breach at the end of each round." : "")
      );
    // an NPC ship is defeated by more breaches than its Scale, or more on one system than half its Scale (Core p. 348)
    if (c.side === "gm" && !c.defeated && npcShipBeaten(c)) {
      c.defeated = true;
      out.push("The NPC ship is defeated (Core p. 348): it is out of the fight. Whether it is wrecked, adrift or surrenders is your call.");
    }
  }
  if (!shaken && !breaches) out.push("No further effect.");
  // a ship at Yellow or no alert that is hit by an attack goes to Red at once (Game Toolkit p. 29); persistent damage and
  // a nearby reactor blast aren't attacks (o.notAttack)
  if (((c.alert && c.alert !== "red") || (c.cloakLow && !c.cloaked)) && !c.defeated && !o.notAttack) {
    setAlert(c, "red");
    out.push("It goes to Red alert: shields raised (" + c.shields + " of " + c.shieldsMax + "), weapons armed.");
  }
  return {out, d, shaken, breaches};
}

// ---- starship weapons (pp. 226 to 230): energy type and mount, or torpedo type; damage gains the Weapons bonus
const ENERGY_T = [
  ["Antiproton Beam", "High Yield"],
  ["Disruptor", "Intense"],
  ["Electromagnetic", "Dampening, Piercing"],
  ["Free Electron Laser", ""],
  ["Graviton Beam", "Devastating, Piercing"],
  ["Phase Pulse", "Versatile 1"],
  ["Phased Polaron Beam", "Intense, Piercing"],
  ["Phaser", "Versatile 2"],
  ["Proton Beam", "Persistent"],
  ["Tetryon Beam", "Depleting"]
];
const MOUNT_T = [
  ["Cannons", "Close", 2, ""],
  ["Banks", "Medium", 1, ""],
  ["Arrays", "Medium", 0, "Area or Spread"],
  ["Spinal Lance", "Long", 3, "Cumbersome"]
];
const TORP_T = [
  ["Chroniton", "Long", 3, "Calibration, Slowing"],
  ["Gravimetric", "Long", 5, "Calibration, Cumbersome, High Yield, Piercing"],
  ["Neutronic", "Long", 4, "Calibration, Dampening"],
  ["Nuclear", "Medium", 3, "Calibration, Intense"],
  ["Photon", "Long", 3, "High Yield"],
  ["Photonic", "Long", 2, "High Yield"],
  ["Plasma", "Long", 5, "Calibration, Cumbersome, Persistent"],
  ["Polaron", "Long", 3, "Calibration, Piercing"],
  ["Positron", "Long", 5, "Calibration, Cumbersome, Dampening"],
  ["Quantum", "Long", 4, "Calibration, High Yield, Intense"],
  ["Spatial", "Medium", 2, ""],
  ["Tetryonic", "Long", 2, "Depleting, High Yield"],
  ["Transphasic", "Long", 4, "Calibration, Devastating, Piercing"],
  ["Tricobalt", "Long", 6, "Area, Calibration, Cumbersome"]
];
function buildWeapon(b, s) {
  const sc = s.scale || 1,
    wb = structBonus((s.systems || {}).weapons || 0);
  if (b.kind === "energy") {
    const e = ENERGY_T.find(x => x[0] === b.t) || ENERGY_T[7],
      m = MOUNT_T.find(x => x[0] === b.m) || MOUNT_T[1];
    return {
      name: e[0] + " " + m[0],
      type: "Energy",
      range: m[1],
      damage: sc + m[2] + wb,
      qualities: [e[1], m[3]].filter(Boolean).join(", "),
      build: b
    };
  }
  if (b.kind === "torpedo") {
    const t = TORP_T.find(x => x[0] === b.t) || TORP_T[4];
    return {name: t[0] + " Torpedoes", type: "Torpedo", range: t[1], damage: t[2] + wb, qualities: t[3], build: b};
  }
  return {
    name: "Tractor Beam",
    type: "Tractor Beam",
    range: "",
    damage: 0,
    qualities: "Strength " + Math.max(1, sc - 1),
    build: {kind: "tractor"}
  };
}
// a weapon saved without a type gets one from its name
const wType = w =>
  (w && w.type) || (/tractor/i.test((w && w.name) || "") ? "Tractor Beam" : /torpedo/i.test((w && w.name) || "") ? "Torpedo" : "Energy");
// a book weapon keeps its printed damage, moved by any change to Scale (energy only) or to the Weapons bonus
function refitWeapon(w, o, n) {
  if (w.build) {
    // a built weapon is worked out again, keeping its own name and any talent bonus kept on the ship (c.mods)
    const b = w.build,
      r = buildWeapon(b, n);
    if (b.name) r.name = b.name;
    if (b.kind === "tractor" && n.mods && n.mods.tractor) r.qualities = "Strength " + (b.strength + n.mods.tractor);
    if (b.kind === "energy" && n.mods && n.mods.energy) r.damage += n.mods.energy;
    return r;
  }
  if (!o) return w;
  const dw = structBonus((n.systems || {}).weapons || 0) - structBonus((o.systems || {}).weapons || 0);
  if (/energy/i.test(wType(w))) return Object.assign({}, w, {damage: (+w.damage || 0) + (n.scale - o.scale) + dw});
  if (/torpedo/i.test(wType(w))) return Object.assign({}, w, {damage: (+w.damage || 0) + dw});
  return w;
}
const wQual = w =>
  String((w && w.qualities) || "")
    .split(/\s*,\s*/)
    .map(s => s.trim())
    .filter(Boolean);
const hasQ = (qs, n) => qs.some(q => q.toLowerCase() === n.toLowerCase() || new RegExp("^" + n + " \\d+$", "i").test(q));
const versOf = qs => {
  const q = qs.find(q => /^versatile \d+$/i.test(q));
  return q ? +q.match(/\d+/)[0] : 0;
};
const qName = q => (/^area or spread$/i.test(q) ? ["Area", "Spread"] : [q.replace(/\s*\d+$/, "")]);
// the qualities of one attack: "Area or Spread" (and a torpedo salvo) become the one the attacker chose
function fireQuals(w, salvo, aos) {
  const raw = wQual(w),
    choice = raw.some(q => /^area or spread$/i.test(q)) || salvo,
    qs = raw.filter(q => !/^area or spread$/i.test(q));
  if (choice) qs.push(aos === "Spread" ? "Spread" : "Area");
  return [...new Set(qs)];
}
// Momentum per extra point of damage: 1 with Intense or Depleting, or when a Chief Tactical Officer fires the ship's weapons
// (role benefit, Core p. 137: cto); otherwise 2
const dmgCost = (qs, cto) => (cto || hasQ(qs, "Intense") || hasQ(qs, "Depleting") ? 1 : 2);
// a character's role, compared by its words: "Chief Tactical Officer" and the builder's id "chief-tactical-officer" match
const roleKey = r => String(r || "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-+|-+$/g, "");
const roleIs = (c, name) => !!roleKey(name) && roleKey((c && (c.role || (c.fin && c.fin.role))) || "") === roleKey(name);
// Calibrate Weapons (Core p. 305): +1 damage on the next attack. Calibrated Munitions (Technical Manual p. 12), held by the one
// firing: +2 instead, and any weapon with the Calibration quality they fire gets +1
const calibrateDmg = (cal, munitions, qs) => (cal ? (munitions ? 2 : 1) : 0) + (munitions && hasQ(list(qs), "Calibration") ? 1 : 0);
const devCostOf = qs => (hasQ(qs, "Spread") ? 1 : 2); // Momentum per Devastating Attack
// spending a hit's Momentum: bonus Momentum (Versatile) goes first and can't be saved; damage is never below 1
function spendTotals(o) {
  const mom = o.mom || 0,
    avail = mom + (o.vers || 0),
    spent = (o.add || 0) * o.cost + (o.dev || 0) * o.devCost + (o.area || 0) + (o.per || 0),
    left = avail - spent;
  return {avail, spent, left, keep: Math.max(0, Math.min(mom, left)), total: Math.max(1, (o.dmg || 0) + (o.add || 0) - (o.cut || 0))};
}

// ---- starship talents by name, however a stat block spells them (Core pp. 218 to 225)
const talentKey = s =>
  String(s || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim()
    .split(" ")
    .map(w => w.replace(/s$/, ""))
    .join(" ")
    .replace(/^advanced medical ward or sickbay$/, "advanced medical ward sickbay"); // the app's old name (before 12-25), still in saved ships
// a talent's requirement against a character (Core p. 149 on): moved from the builder 2026-12-03, so talents gained in
// play are checked too (pp. 146 and 167). who: {species, species2 (names), at, dp, support}. Gives {ok: true}, or
// {ok: false, why, gm}: gm when it is the GM's to judge (a species "or gamemaster's permission", wording it can't read).
// Supporting characters can't take a "Main character" talent; creation-only talents can't be taken in play (inPlay).
// ok; or gm: the GM may allow it (the book says "or gamemaster's permission" or "gamemaster's discretion", or this can't be judged from the
// numbers); or neither, and then it can't be taken (Core p. 148). who may also say traits, have (talents taken), role and veteran: what
// isn't given can't be judged. role: the talent waits for a role not chosen yet
const TAL_SPECIES = {tamarian: "child of tama", borg: "liberated borg", "quchha'": "klingon quchha'"};
function talentReq(req, who) {
  const q = String(req || "").trim(),
    w = who || {};
  if (!q) return {ok: true};
  if (/only available during character creation/i.test(q) && w.inPlay) return {ok: false, why: q};
  if (/only available during character creation|^novice|^veteran/i.test(q) || (/supporting character only/i.test(q) && !w.support)) return {ok: false, why: q};
  const low = v => String(v || "").toLowerCase(),
    sp = [w.species, w.species2].concat(list(w.also)).map(low).filter(Boolean), // mixed heritage counts as both (Core p. 99); a variant as its original species too (Species p. 8)
    isSp = n => sp.includes(n) || sp.includes(TAL_SPECIES[n]),
    plain = n => low(talBase(n)).replace(/\s*\(.*?\)\s*$/, ""),
    have = w.have && w.have.map(plain),
    allow = /gamemaster's permission|GM permission/i.test(q), // the GM may waive it
    wait = [];
  let hard = false; // a talent it builds on can't be waived: Natural Bond needs Empathy, whoever takes it (Species p. 71)
  // one condition: true, false, or null when it can't be judged here
  const one = s => {
    const c = low(s).trim(),
      m = c.match(/^(\w+) (\d+)(\+?)$/);
    if (m) {
      const v = ATTR.includes(m[1]) ? (w.at || {})[m[1]] : DEPT.includes(m[1]) ? (w.dp || {})[m[1]] : null;
      return v == null ? null : m[3] ? v >= +m[2] : v === +m[2];
    }
    if (/^main character( only)?$/.test(c)) return !w.support;
    if (/^supporting character only$/.test(c)) return true; // checked above
    if (/^at least two values and at least two other talents$/.test(c)) return w.values == null || w.talents == null ? null : w.values >= 2 && w.talents >= 2; // Constant Presence (p. 149)
    if (/^not with /.test(c)) return have ? !have.includes(plain(c.slice(9))) : null;
    if (/^not the commanding officer$/.test(c)) return w.role == null ? null : w.role !== "Commanding Officer";
    const role = c.match(/^(?:(.+?) role|(commanding officer|executive officer)(?: only)?)$/);
    if (role) {
      if (w.role == null) return null;
      if (!w.role) wait.push(s.trim());
      return !w.role || low(w.role) === (role[1] || role[2]);
    }
    if (/ talent$/.test(c) || c === "telepathy") {
      if (have && !have.includes(c.replace(/ talent$/, ""))) hard = true;
      return have ? have.includes(c.replace(/ talent$/, "")) : null;
    }
    if (/^veteran/.test(c)) return w.veteran == null ? null : !!w.veteran;
    if (/ trait$/.test(c) || /^(augment|cyborg)$/.test(c)) return w.traits ? w.traits.some(t => low(t).includes(c.replace(/ trait$/, ""))) : null;
    if (/ female$/.test(c)) return isSp(c.replace(/ female$/, "")) ? null : false; // Pheromones (p. 153): nothing here says which
    if (/^[a-z' -]+$/.test(c) && !/focus|gamemaster/.test(c)) return isSp(c) ? true : allow || !/^(at|or|a|an) /.test(c) ? (isSp(c) ? true : allow ? false : null) : null;
    return null;
  };
  const and = l => (l.includes(false) ? false : l.includes(null) ? null : true),
    or = l => (l.includes(true) ? true : l.includes(null) ? null : false),
    res = and(
      q
        .replace(/\([^)]*\)/g, "")
        .replace(/,?\s*(?:at character creation\s*)?or (?:with GM|gamemaster's) permission/gi, "")
        .split(/;|,/)
        .map(c => c.trim().replace(/^and /i, ""))
        .filter(c => c && !/^at character creation$/i.test(c))
        .map(c => or(c.split(/ or /i).map(alt => and(alt.split(/ and (?!at least)/i).map(one)))))
    );
  if (res) return wait.length ? {ok: true, role: [...new Set(wait.map(x => x.replace(/ (role|only)$/, "")))].join(" or "), why: q} : {ok: true};
  const why = q.replace(/(,| )\s*or gamemaster's permission/i, ""); // the GM can always allow one (the owner, 2027-01-01)
  return res === false && (!allow || hard) ? {ok: false, why} : {ok: false, gm: true, why};
}
// ---- saucer separation (Core p. 196). "Saucer Separation and Reconnection" (the Galaxy): the sections keep the systems,
// talents and weapons, and rejoin with a major action. "Saucer Separation" (Constitution, Excelsior and others): an
// emergency, systems halved (round up), rejoined only in a drydock. Either way each section is a ship of Scale 1 less, with
// what comes from Scale worked out again. Breaches from before count for both only for the Reconnect kind (p. 196; the
// emergency kind stays on the saucer's card, ruling R102). The Reconnect kind can't separate or
// reconnect with a Structure breach; the emergency kind has no such limit (p. 196).
const sepKind = s => (hasTalent(s, "Saucer Separation and Reconnection") ? "reconnect" : hasTalent(s, "Saucer Separation") ? "emergency" : "");
// one section's numbers: Resistance and the shields' maximum keep what talents or the GM added on top of the rule
// (a polarized hull's shields are its Structure); energy weapons and a tractor beam's Strength follow the Scale (refitWeapon)
function sepSection(s, half) {
  const sc = Math.max(1, (s.scale || 1) - 1),
    sys = Object.fromEntries(Object.entries(s.systems || {}).map(([k, v]) => [k, half ? Math.ceil((+v || 0) / 2) : +v || 0])),
    t = {scale: sc, systems: sys, departments: s.departments, mods: s.mods},
    pol = !!(s.mods && s.mods.polar);
  t.resistance = Math.max(0, (s.resistance || 0) - shipResistance(s) + shipResistance(t));
  t.shieldsMax = pol ? sys.structure || 0 : Math.max(0, (s.shieldsMax || 0) - shipShields(s) + shipShields(t));
  t.shields = Math.min(s.shields == null ? t.shieldsMax : s.shields, t.shieldsMax);
  t.weapons = list(s.weapons).map(w => {
    const r = refitWeapon(w, {scale: s.scale, systems: {weapons: (s.systems || {}).weapons || 0}}, t),
      m = !w.build && /tractor/i.test(w.name || "") && String(w.qualities || "").match(/Strength (\d+)/);
    return m ? Object.assign({}, r, {qualities: String(w.qualities).replace(/Strength \d+/, "Strength " + Math.max(0, +m[1] - (s.scale - sc)))}) : r;
  });
  return t;
}
// rejoining: the book doesn't say what happens to damage taken while apart. Ruling (2026-12-03): what either section took
// stays. Per system, what both cards hold: the breaches from before count on the saucer's card only (ruling R102;
// snap.once), or on both in a save from before 12-28, so one lot comes off. The shields, what the
// ship had before less what both sections lost since they parted (snap.secShields: what each section started with).
function sepRejoin(snap, a, b) {
  const keys = [...new Set(Object.keys(snap.breaches || {}).concat(Object.keys(a.breaches || {}), Object.keys(b.breaches || {})))],
    br = Object.fromEntries(
      keys.map(k => {
        const p = snap.once ? 0 : (snap.breaches || {})[k] || 0;
        return [k, Math.max(0, ((a.breaches || {})[k] || 0) + ((b.breaches || {})[k] || 0) - p)];
      })
    ),
    st = snap.secShields || 0,
    lost = st - (a.shields || 0) + (st - (b.shields || 0)),
    had = snap.shields == null ? snap.shieldsMax || 0 : snap.shields;
  return {breaches: br, shields: clamp(had - lost, 0, snap.shieldsMax || 0)};
}
// Special Technique (Core p. 262): a talent they don't have, for the rest of the scene. Kept in c.special marked with the
// scene, so every talent reminder sees it; endScene takes it away. They must meet its requirements, and the GM can veto it.
function stGrant(c, name, sceneId) {
  const n = String(name || "").trim().slice(0, 60);
  if (!c || !n || hasTalent(c, n)) return false;
  c.special = list(c.special).concat({name: n, text: "Special Technique: for the rest of this scene (Core p. 262).", scene: String(sceneId || "")});
  return true;
}
function stExpire(c, sceneId) {
  c.special = list(c.special).filter(s => !(s && s.scene && s.scene === sceneId));
}
// standard issue costs no Escalation: Warrior's Spirit's blade or bat'leth (Core p. 153), or a weapon the GM made standard
// issue for the character's culture (p. 239; gear.stdw, the Gear panel's Edit standard issue)
const stdIssueWpn = (c, w) =>
  !!w && ((hasTalent(c, "Warrior's Spirit") && /^(Blade|Heavy blade \(bat'leth\))$/.test(w.name || "")) || list(c && c.gear && c.gear.stdw).includes(w.name));
const hasTalent = (c, name) =>
  list(c && c.special).some(s => talentKey(s.name) === talentKey(name)) || new RegExp("\\b" + name + "\\b", "i").test((c && c.notes) || "");
// Advanced Sensor Suites (Core p. 219): when the ship's Sensors assist a task, the ship rolls two dice instead of one.
// With Reserve Power rerouted to Sensors, one of the two counts as a 1 and the other is rolled. Not while Sensors has a
// breach. Ruling (the owner's, 2026-12-09): a patched breach doesn't stop it, since Damage Control (p. 303)
// ends a patched breach's penalties and effects.
const sensorSuites = (sh, sys) => !!sh && sys === "sensors" && hasTalent(sh, "Advanced Sensor Suites") && !sysDamage(sh, sys).n;

// ---- ship talent requirements (Core pp. 218 to 225): a year ("2368 or later", "24th century or later", "2371 to 2380"),
// a rating ("Medicine 3+", "Computers 10+") or "A ship department at 5". Anything else (Cloaking Device: a Klingon or
// Romulan ship, or the GM agrees) is the GM's call: allowed, with a reminder. ship = the built ship's numbers.
// gmYear: the GM allows a talent before its year (p. 218: "the gamemaster may make exceptions")
function shipTalentReq(req, ship, year, gmYear) {
  const r = String(req || "").trim(),
    out = {ok: true, why: "", gm: ""};
  if (!r) return out;
  if (/gm agrees/i.test(r)) return Object.assign(out, {gm: r});
  const bad = [],
    y = +year || 0;
  r.split(/\s*,\s*/).forEach(part => {
    let m;
    const yr = why => (gmYear ? (out.gm = "the GM allowed it before " + part.toLowerCase().replace(/ or later$/, "")) : bad.push(why));
    if ((m = part.match(/^(\d{4}) or later$/i))) y < +m[1] && yr("not before " + m[1]);
    else if ((m = part.match(/^(\d{4}) to (\d{4})$/i))) (y < +m[1] || y > +m[2]) && yr("only from " + m[1] + " to " + m[2]);
    else if ((m = part.match(/^(\d+)(?:st|nd|rd|th) century or later$/i))) y < (+m[1] - 1) * 100 + 1 && yr("the " + part.toLowerCase());
    else if ((m = part.match(/^([a-z]+) (\d+)\+$/i))) {
      const k = m[1].toLowerCase(),
        v = DEPT.includes(k) ? (ship.departments || {})[k] : SYS.includes(k) ? (ship.systems || {})[k] : null;
      if (v == null) out.gm = r;
      else if (v < +m[2]) bad.push(cap(k) + " " + m[2] + " or more");
    } else if (/^a ship department at 5$/i.test(part)) !DEPT.some(k => (ship.departments || {})[k] >= 5) && bad.push("a department at 5");
    else out.gm = r;
  });
  return Object.assign(out, {ok: !bad.length, why: bad.join(", ")});
}
// ship talents with a choice made when taken (Core pp. 220, 222 and 225)
// keyed by talentKey; id is where the choice is kept (ch.tch[id])
const SHIP_TALENT_CHOICE = {
  "redundant system": {id: "redundantsystems", what: "system"},
  "dedicated personnel": {id: "dedicatedpersonnel", what: "department"},
  "expansive department": {id: "expansivedepartment", what: "department"},
  // Adaptable Energy Weapons (p. 218): the second energy type the chosen weapon may fire as (complication range +1)
  "adaptable energy weapon": {id: "adaptableenergyweapons", what: "energy type"}
};
// "Redundant Systems" or "Redundant Systems (system)" + engines gives "Redundant Systems (Engines)"
function shipTalentNamed(n, tch) {
  const c = SHIP_TALENT_CHOICE[talentKey(n)],
    v = c && (tch || {})[c.id];
  return v ? String(n).replace(/\s*\([^)]*\)\s*$/, "") + " (" + cap(v) + ")" : n;
}
// what a ship's talents add on top of the formulas, kept on a built ship (c.mods) so editing it later keeps them
// Independent Weapon Power (Technical Manual p. 15): energy weapons +1 damage. Industrial Replicators (TM p. 16): small craft
// +2, added after Extensive Shuttlebays. The TM says Small Craft Capacity; read as Readiness, the only small craft rating
// (ruling R162)
const shipTalentMods = has => ({
  res: (has("Ablative Armor") ? 2 : 0) + (has("Improved Hull Integrity") ? 1 : 0),
  shields: has("Advanced Shields") ? 5 : 0,
  tractor: has("High-Power Tractor Beam") ? 2 : 0,
  energy: has("Independent Weapon Power") ? 1 : 0,
  craft: has("Industrial Replicators") ? 2 : 0
});

// ---- a ship built from a spaceframe (Core pp. 192 to 217). SF is data/spaceframes.json; ch holds the choices:
// {frame, profile, anySys, ptalent, more: [talents], record, x (the battle for Survivor of X), year, refits: [systems], name,
// registry, side, tch: {talent key: the system or department chosen}, crew (an NPC ship's crew quality)}
function shipName(n, F) {
  const t = String(n || "").trim();
  if (!t) return "Unnamed " + F.name + "-class ship";
  const fed = list(F.traits).some(x => /federation/i.test(x));
  return fed && !/^(u\.?s\.?s\.?|n\.?x\.?)\s/i.test(t) && !/^[A-Z]\.[A-Z]\.[A-Z]\.\s/.test(t) ? "U.S.S. " + t : t;
}
// a mission pod in words: what it adds, its two talents and any note (Game Toolkit p. 16)
const podLine = p =>
  Object.keys(p.systems).map(k => "+" + p.systems[k] + " " + cap(k)).concat(Object.keys(p.depts).map(k => "+" + p.depts[k] + " " + cap(k))).join(", ") +
  "; talents " + p.talents.join(" and ") + "." + (p.note ? " " + p.note : "") + " (Game Toolkit p. 16)";
const refitsDue = (F, year, R) => Math.max(0, Math.floor(((+year || F.year) - F.year) / 10)) + ((R && R.refits) || 0);
function frameShip(SF, ch) {
  const F = SF.frames.find(f => f.id === ch.frame),
    // Classified Design (Game Toolkit p. 10): the class always takes its one profile
    P = SF.profiles.find(p => p.id === ((F && F.profileOnly) || ch.profile)),
    R = SF.records.find(r => r.id === ch.record) || null;
  if (!F || !P) return null;
  const warn = [],
    systems = Object.assign({}, F.systems);
  // nothing raises a system past 12, though a spaceframe may start higher (p. 194)
  const bump = (k, why) => (systems[k] >= 12 ? warn.push(why + ": " + cap(k) + " can't go above 12. Give the point to another system in Edit ship (Core p. 194).") : (systems[k] += 1));
  const psys = P.system === "any" ? ch.anySys : P.system;
  if (SYS.includes(psys)) bump(psys, "Mission profile");
  else warn.push("Pick the system the mission profile improves.");
  // a mission pod (Game Toolkit pp. 6 and 16): systems and departments, and two of the starting talents
  const podded = F.special.includes("Mission Pod"),
    Pod = podded ? (SF.pods || []).find(p => p.id === ch.pod) || null : null;
  if (podded && !Pod) warn.push("Mission Pod: pick the pod the ship carries.");
  if (Pod) Object.keys(Pod.systems).forEach(k => Array.from({length: Pod.systems[k]}, () => bump(k, "Mission pod")));
  const due = refitsDue(F, ch.year, R),
    picked = list(ch.refits)
      .slice(0, due)
      .filter(k => SYS.includes(k)),
    times = {};
  // Major Refit (Technical Manual p. 15): one chosen system may be refit three times
  const mr = !!R && R.id === "major-refit",
    refitMax = k => (mr && ch.mrSys === k ? 3 : 2);
  if (mr && !SYS.includes(ch.mrSys)) warn.push("Major Refit: pick the system that may be refit three times.");
  picked.forEach(k => {
    times[k] = (times[k] || 0) + 1;
    if (times[k] > refitMax(k)) warn.push("Refits: no system can be refit more than " + (refitMax(k) === 3 ? "three times" : "twice") + " (" + cap(k) + ").");
    else bump(k, "Refit");
  });
  if (picked.length < due) warn.push("Refits: " + (due - picked.length) + " still to pick.");
  const departments = Object.fromEntries(DEPT.map(k => [k, (P.depts[k] || 0) + (F.depts[k] || 0) + ((Pod && Pod.depts[k]) || 0)]));
  DEPT.forEach(k => {
    if (departments[k] > 5) {
      warn.push(cap(k) + " is over 5: move the extra to another department.");
      departments[k] = 5;
    }
  });
  // talents whose year or rating the ship doesn't meet aren't taken (Core p. 218); the class's own always are
  const req = n => (SF.talentReq || {})[Object.keys(SF.talentReq || {}).find(k => talentKey(k) === talentKey(n))] || "",
    // Major Refit (TM p. 15): one of the spaceframe's talents may be swapped for another when the ship is made
    swap = mr && ch.mrFrom && ch.mrTo && F.talents.includes(ch.mrFrom) ? ch.mrFrom : "",
    chosen = (swap ? [ch.mrTo] : []).concat(ch.ptalent ? [ch.ptalent] : [], list(ch.more)).filter(n => {
      const q = shipTalentReq(req(n), {systems, departments}, ch.year, ch.gmYear);
      if (!q.ok) warn.push(n + " needs " + q.why + ", so it isn't counted.");
      else if (q.gm) warn.push(n + ": " + q.gm + ".");
      return q.ok;
    }),
    // a pod talent the ship already has from its class or profile: another talent goes in its place (Game Toolkit p. 16)
    podDup = Pod ? Pod.talents.filter(n => F.talents.concat(ch.ptalent ? [ch.ptalent] : []).some(t => talentKey(t) === talentKey(n))) : [],
    podT = Pod ? Pod.talents.filter(n => !podDup.includes(n)) : [],
    talents = F.talents.filter(t => t !== swap).concat(podT, chosen).map(n => shipTalentNamed(n, ch.tch)),
    key = n => talentKey(n),
    has = n => talents.some(t => key(t) === key(n)),
    repeatable = ["Adaptable Energy Weapons", "Expanded Munitions"].map(key);
  talents.forEach((t, i) => {
    if (talents.findIndex(u => key(u) === key(t)) !== i && !repeatable.includes(key(t))) warn.push(t + " can only be taken once.");
  });
  podDup.forEach(n => warn.push("Mission pod: the ship already has " + n + ", so pick another talent in its place."));
  if (talents.length < F.scale)
    warn.push("Talents: " + talents.length + " of " + F.scale + "; pick " + (F.scale - talents.length) + " more.");
  if (talents.length > F.scale) warn.push("Talents: " + talents.length + ", more than its Scale of " + F.scale + ".");
  if (has("Expanded Munitions")) warn.push("Expanded Munitions: add its extra weapon in Edit.");
  talents.forEach(t => {
    const c = SHIP_TALENT_CHOICE[key(t)],
      v = c && (ch.tch || {})[c.id];
    if (!c) return;
    if (!v) warn.push(t.replace(/\s*\([^)]*\)$/, "") + ": pick its " + c.what + ".");
    else if (c.id === "expansivedepartment" && departments[v] < 5) warn.push("Expansive Department needs a department at 5; " + cap(v) + " is " + departments[v] + ".");
  });
  const mods = Object.assign(shipTalentMods(has), {polar: F.special.includes("Polarized Hull Plating")});
  const polar = F.special.includes("Polarized Hull Plating"),
    resistance = Math.ceil(F.scale / 2) + structBonus(systems.structure) + mods.res,
    shieldsMax = polar ? systems.structure : systems.structure + F.scale + departments.security + mods.shields;
  // service records: Aging Relic +1 (p. 216); Long-Term Mission -1 (Technical Manual p. 14)
  const ltm = !!R && R.id === "long-term-mission";
  let crewSupport = Math.max(0, F.scale + (R && R.id === "aging-relic" ? 1 : 0) - (ltm ? 1 : 0));
  if (has("Extensive Automation")) crewSupport = Math.ceil(crewSupport / 2);
  // Crew Support for one department only: Dedicated Personnel +2, an Advanced Medical Ward +1 for Medicine (pp. 219 and 220)
  const crewFor = {},
    dp = talents.find(t => key(t) === "dedicated personnel"),
    dpv = dp && (ch.tch || {}).dedicatedpersonnel;
  if (dpv) crewFor[dpv] = (crewFor[dpv] || 0) + 2;
  if (has("Advanced Medical Ward / Sickbay")) crewFor.medicine = (crewFor.medicine || 0) + 1;
  if (F.special.includes("Abundant Personnel")) {
    crewSupport *= 2;
    Object.keys(crewFor).forEach(k => (crewFor[k] *= 2)); // anything that adds Crew Support adds twice as much (p. 196)
  }
  // Small Craft Readiness (p. 186): Scale - 1, up by Scale - 1 more with Extensive Shuttlebays (p. 223), then +2 with
  // Industrial Replicators (TM p. 16) and -1 for a Long-Term Mission (TM p. 14); none for a Compact Vessel, which launches
  // no small craft (Core p. 196)
  const craft = F.special.includes("Compact Vessel") ? 0 : Math.max(0, Math.max(0, F.scale - 1) * (has("Extensive Shuttlebays") ? 2 : 1) + mods.craft - (ltm ? 1 : 0));
  // service records that don't fit the ship's age (p. 216): decades of service, or brand new and first of the class
  const age = (+ch.year || F.year) - F.year;
  if (R && R.id === "aging-relic" && age < 20) warn.push("Aging Relic means decades of service; the " + F.name + " class is " + age + " years old in " + ch.year + ".");
  if (R && R.id === "prototype" && age > 0) warn.push("Prototype means the brand-new first ship of its class; the " + F.name + " class entered service in " + F.year + ".");
  if (ch.side === "gm" && !ch.crew) warn.push("Pick the NPC crew's quality.");
  const ship = {scale: F.scale, systems};
  const weapons = F.weapons.map(b => {
    const w = buildWeapon(b, ship);
    if (b.kind === "tractor") w.qualities = "Strength " + (b.strength + mods.tractor);
    if (b.kind === "energy") w.damage += mods.energy;
    if (b.name) w.name = b.name;
    if (b.q) w.qualities = [w.qualities, b.q].filter(Boolean).join(", "); // Pulse Phaser Cannons: Spread (Game Toolkit p. 19)
    return w;
  });
  // the Constitution's third trait (Core p. 198): a member world's starship, when mostly crewed by one species
  const mw = F.optTrait && String(ch.mw || "").trim() ? [String(ch.mw).trim().slice(0, 40)] : [];
  const traits = F.traits.concat(mw, R ? [R.id === "survivor" ? "Survivor of " + (String(ch.x || "").trim() || "X") : R.name] : []);
  const special = talents
    .map(n => ({name: n, text: ""}))
    .concat(F.special.map(n => ({name: n, text: SF.specialRules[n] || ""})))
    .concat(Pod ? [{name: "Mission pod: " + Pod.name, text: podLine(Pod)}] : [])
    .concat(R ? [{name: R.rule + " (" + R.name + ")", text: R.text + " (" + (R.book ? R.book + " " : "") + "p. " + R.page + ")"}] : []);
  return {
    due,
    warn,
    frame: F,
    profile: P,
    ship: Object.assign(ship, {
      // Federation ships are U.S.S. (p. 194); a blank name stays a placeholder rather than the class's first ship
      name: shipName(ch.name, F),
      registry: String(ch.registry || "").trim().slice(0, 20),
      mods,
      crewFor,
      smallCraftReady: craft,
      side: ch.side === "gm" ? "gm" : "crew",
      kind: "ship",
      departments,
      resistance,
      shieldsMax,
      shields: shieldsMax,
      crewSupport,
      weapons,
      traits,
      special,
      notes:
        F.name +
        " class, " +
        P.name +
        (ch.year ? ", built for " + ch.year : "") +
        ". Crew Support " +
        crewSupport +
        Object.keys(crewFor)
          .map(k => ", +" + crewFor[k] + " for " + cap(k) + " supporting characters only")
          .join("") +
        ". Small Craft Readiness " +
        craft +
        "." +
        (F.about ? " " + F.about : "") +
        (F.look ? " Looks: " + F.look : "") +
        (F.yearNote ? " " + F.yearNote : "")
    })
  };
}

// ---- character development (Core pp. 166 to 175). Main characters only.
// Reputation starts at 3 (p. 169). The Reputation roll (p. 171): target 7 + Reputation, Difficulty = negative influences,
// one d20 per positive influence (no limit); a die at or under Reputation scores 2. Complications: 20, widened by 1 for
// each Reprimand left over from earlier adventures, up to 15 to 20 (p. 172). A pass gives 1 Acclaim per success over the
// Difficulty; a fail gives 1 Reprimand per success short, plus 1 per complication.
const repOf = c => (c && Number.isFinite(+c.rep) && c.rep !== "" && c.rep != null ? clamp(+c.rep, 0, 5) : 3);
const repRange = left => Math.min(6, Math.max(0, +left || 0) + 1);
function repTally(o) {
  const rep = clamp(+o.rep || 0, 0, 5),
    t = 7 + rep,
    r = repRange(o.left),
    dice = list(o.dice),
    succ = dice.reduce((a, v) => a + (v <= rep ? 2 : v <= t ? 1 : 0), 0),
    comps = dice.filter(v => v >= 21 - r).length,
    ok = succ >= (o.diff || 0);
  return {succ, comps, ok, target: t, range: r, acclaim: ok ? succ - (o.diff || 0) : 0, reprimands: ok ? 0 : (o.diff || 0) - succ + comps};
}
// Starfleet awards (pp. 173 to 175), own words: Acclaim cost, condition, benefit. On the sheets (sheetview.js) and in the
// end-of-mission walk (develop.js).
const AWARDS = [
  {n: "Christopher Pike Medal of Valor", cost: 4, cond: "An officer in command who led the crew through several hard missions, in personal danger on at least two.", ben: "Once per mission, on a Direct task, their d20 counts as a 1."},
  {n: "Cochrane Medal of Excellence", cost: 3, cond: "A major contribution to a field of science or engineering.", ben: "Pick one related focus. Once per mission, spending Determination on a task with it gives two of the benefits instead of one."},
  {n: "Grankite Order of Tactics", cost: 3, cond: "Outstanding tactics in combat or a crisis that saved the mission, the ship or the crew.", ben: "Once per mission, a trait they create for a strategy or tactic gets +1 Potency."},
  {n: "Karagite Order of Heroism", cost: 3, cond: "Faced extreme danger against overwhelming odds, survived, and defended a Federation world or outpost.", ben: "Once per mission: avoid an Injury for free, or, when their ship would take breaches, spend 2 Momentum (Immediate: you may add Threat instead) and take a complication to ignore one. Only one of the two each mission."},
  {n: "Legion of Honor", cost: 4, cond: "None.", ben: "Once per mission: 2 bonus Momentum on a successful task (not saved), or ignore one complication before its effect is announced."},
  {n: "Palm Leaf of (X) Peace Mission", cost: 3, cond: "The mission made peace between warring sides or brought a treaty; everyone on it qualifies.", ben: "Once per mission, on a Persuade task to prevent violence: spend Momentum equal to its Difficulty to succeed."},
  {n: "Star Cross", cost: 3, cond: "None.", ben: "Once per mission, before a task a focus applies to: dice at or under twice the department rating score 2."},
  {n: "Starfleet Citation for Conspicuous Gallantry", cost: 2, cond: "Succeeded at a particularly heroic, risky or daring action.", ben: "Once per mission, after paying an Immediate Momentum spend by adding Threat: roll 1d20, and at or under Daring, 1 Threat comes off the pool."},
  {n: "Starfleet Decoration of Gallantry", cost: 2, cond: "Faced an extremely hard or dangerous situation and triumphed.", ben: "Once per mission, halve an Injury's Severity before avoiding it."},
  {n: "Starfleet Medal of Honor", cost: 5, cond: "None; it can be earned more than once.", ben: "Once per mission for each one held (once per task): 2 bonus Momentum on a successful task (not saved)."},
  {n: "Starfleet Surgeons' Decoration", cost: 3, cond: "A medical officer who went above and beyond to save patients or ease a medical crisis.", ben: "Once per mission, one Medicine task is 2 easier, to a minimum of 1."}
];
// a character arc needs 3 adventures, and 1 more for each arc already completed (p. 169)
const arcNeed = done => 3 + (+done || 0);
// the chain of log entries behind a call back: the entry called back to, then the one it called back to, and so on,
// while they share the value, or the value it was rewritten from. Returns how many adventures the arc would hold, counting this one. None of a finished arc's
// adventures count again, the one that completed it (arcDone) included: the next arc starts fresh (the book doesn't say;
// the owner, 12-17, replacing "the completing entry starts the next chain"; arcs should be rare, p. 168).
function arcLength(log, backId, v) {
  let n = 1,
    e = list(log).find(x => x.id === backId);
  const seen = new Set();
  while (e && !seen.has(e.id) && !e.arcDone) {
    seen.add(e.id);
    n++;
    // a value challenged and rewritten in that adventure carries the arc on: before it, the old words count (R178)
    const was = (list(e.rewrote).find(r => r.to === v) || {}).from;
    if (!e.ms || (e.cbv !== v && !(was && e.cbv === was))) break;
    v = e.cbv;
    e = list(log).find(x => x.id === e.ms);
  }
  return n;
}
// the log entries a value can call back to: unused entries where it was used, or where it was written as a rewrite (p. 167)
const callBackable = (c, v) => list(c && c.plog).filter(e => !e.called && (list(e.uses).some(u => u.v === v) || list(e.rewrote).some(r => r.to === v)));
// a supporting character's talents, without the species ability their sheet lists too (support.js marks it; older ones are
// known by the species' ability name, on pages that have the species list)
const supTalents = c =>
  list(c && c.special).filter(
    x => !(x && x.ability) && !(typeof speciesEntry === "function" && typeof speciesName === "function" && ((speciesEntry(speciesName(c)) || {}).ability || {}).name === (x && x.name))
  );
// a development change (pp. 167 and 169). mode: "adjust" (any value used), "milestone", "arc". ch = {what, up, down, old,
// text, sup}. Checks it against the book's limits and applies it; returns {ok, why, text}. ship: the crew's ship; sup: the
// supporting character, for "support".
function devChange(c, ch, mode, ship, sup) {
  const A = c.attributes || (c.attributes = {}),
    D = c.departments || (c.departments = {}),
    up = ch.up,
    down = ch.down,
    no = why => ({ok: false, why}),
    ms = (c.msUp = c.msUp || {attr: {}, dept: {}});
  const swap = (o, lo, hi, name) => {
    if (!up || !down || up === down) return no("Pick two different " + name + ".");
    if ((o[up] || 0) + 1 > hi) return no(cap(up) + " can't go above " + hi + ".");
    if ((o[down] || 0) - 1 < lo) return no(cap(down) + " can't go below " + lo + ".");
    o[up] = (o[up] || 0) + 1;
    o[down] = (o[down] || 0) - 1;
    return {ok: true, text: cap(up) + " +1, " + cap(down) + " -1"};
  };
  const raise = (o, hi, once, name) => {
    if (!up) return no("Pick the " + name + ".");
    if ((o[up] || 0) + 1 > hi) return no(cap(up) + " can't go above " + hi + ".");
    if (once && once[up]) return no(cap(up) + " was already raised by a milestone.");
    o[up] = (o[up] || 0) + 1;
    if (once) once[up] = 1;
    return {ok: true, text: cap(up) + " +1"};
  };
  const swapItem = (arr, label) => {
    const t = String(ch.text || "").trim().slice(0, 80);
    if (!ch.old || !t) return no("Pick the " + label + " to replace, and write the new one.");
    const i = arr.findIndex(x => (x && x.name ? x.name : x) === ch.old);
    if (i < 0) return no("That " + label + " isn't on the sheet.");
    arr[i] = arr[i] && arr[i].name ? {name: t, text: ""} : t;
    return {ok: true, text: ch.old + " became " + t};
  };
  const addItem = (arr, label, max) => {
    const t = String(ch.text || "").trim().slice(0, 80);
    if (!t) return no("Write the new " + label + ".");
    if (max && arr.length >= max) return no("No more than " + max + " " + label + "s.");
    arr.push(label === "talent" ? {name: t, text: ""} : t);
    return {ok: true, text: "new " + label + ": " + t};
  };
  const w = ch.what;
  if (w === "support") {
    if (!sup) return no("Pick the supporting character.");
    const r = devChange(sup, Object.assign({}, ch.sub, {sub: null}), mode === "adjust" ? "adjust" : "train");
    return r.ok ? {ok: true, text: sup.name + ": " + r.text} : r;
  }
  // a milestone trains a supporting character (p. 167): +1 attribute or department, or a focus (up to 6) or talent (up to 4).
  // The book gives no maximum for their attributes and departments: 11 and 4, a main character's milestone limits (p. 167;
  // the owner, 12-17, replacing the arc limits 12 and 5)
  if (mode === "train") {
    if (w === "attr") return raise(A, 11, null, "attribute");
    if (w === "dept") return raise(D, 4, null, "department");
    if (w === "focus") return addItem(c.focuses || (c.focuses = []), "focus", 6);
    if (w === "talent") return supTalents(c).length >= 4 ? no("No more than 4 talents.") : addItem(c.special || (c.special = []), "talent");
    return no("Pick what improves.");
  }
  if (mode === "adjust") {
    if (w === "attr") return swap(A, 7, 11, "attributes");
    if (w === "dept") return swap(D, 1, 4, "departments");
    if (w === "focus") return swapItem(c.focuses || (c.focuses = []), "focus");
    if (w === "talent") return swapItem(c.special || (c.special = []), "talent");
    return no("Pick an adjustment.");
  }
  if (mode === "milestone") {
    if (w === "attr") return raise(A, 11, ms.attr, "attribute");
    if (w === "dept") return raise(D, 4, ms.dept, "department");
    if (w === "focus") return addItem(c.focuses || (c.focuses = []), "focus");
    if (w === "talent") return addItem(c.special || (c.special = []), "talent");
    if (!ship) return no("There is no crew ship to change.");
    if (w === "shipsys") return swap(ship.systems || (ship.systems = {}), 6, 11, "systems");
    if (w === "shipdept") return swap(ship.departments || (ship.departments = {}), 1, 4, "departments");
    if (w === "shiptal") return swapItem(ship.special || (ship.special = []), "talent");
    return no("Pick a change.");
  }
  // a character arc (p. 169); Untapped Potential still holds attributes to 11 and departments to 4 (p. 127)
  const untapped = hasTalent(c, "Untapped Potential");
  if (w === "attr") return raise(A, untapped ? 11 : 12, null, "attribute");
  if (w === "dept") return raise(D, untapped ? 4 : 5, null, "department");
  if (w === "value") return addItem(c.values || (c.values = []), "value");
  if (!ship) return no("There is no crew ship to change.");
  ship.arcUp = ship.arcUp || {sys: {}, dept: {}};
  if (w === "shipsys") return raise(ship.systems || (ship.systems = {}), 99, ship.arcUp.sys, "system");
  if (w === "shipdept") return raise(ship.departments || (ship.departments = {}), 5, ship.arcUp.dept, "department");
  if (w === "shiptal") return addItem(ship.special || (ship.special = []), "talent");
  return no("Pick a change.");
}

// ---- focuses at creation (Core p. 132): six, plus any a species ability, talent or role grants, such as Breadth of Study
// (+2, p. 105), Visit Every Star (+1, p. 159) or the Ship's Doctor role (+2, p. 137). A focus gained only for the rest of an
// adventure or session (Joined, Walking Encyclopedia) doesn't count: the text says "for the rest of" or "until the ... ends".
const FOCUS_N = {a: 1, an: 1, one: 1, 1: 1, two: 2, 2: 2};
function extraFocuses(texts) {
  return list(texts).reduce((s, t) => {
    t = String(t || "");
    if (/for the rest of|until the (?:adventure|session|scene|mission) ends/i.test(t)) return s;
    const m = /\b(?:gain|choose|select|take)s?\s+(?:up to\s+)?(an?|one|two|1|2)\s+(?:additional|extra)\s+focus/i.exec(t) || /^\s*(two|2|an?)\s+extra\s+focuses\b/i.exec(t);
    return s + (m ? FOCUS_N[m[1].toLowerCase()] || 0 : 0);
  }, 0);
}
const ROLE_FOCUSES = {"Ship's Doctor": 2}; // the role benefit (p. 137), for pages without the builder's role list

// ---- species abilities that spend Stress to shrug something off; the player chooses, the app takes the Stress.
// Mental Discipline: 2 Stress to avoid gaining an emotional trait (Core p. 113), 1 with Kolinahr (p. 154); while Fatigued,
// emotional traits gain 1 Potency, not with Kolinahr. Superior Metabolism: Stress to shrug off a toxin, 1 for most, more for
// potent ones as the GM rules (Species Sourcebook p. 102). sp: the character's species name.
const SHRUG = {
  emotion: {ab: "Mental Discipline", sp: "Vulcan", label: "Resist an emotion", log: "resisted an emotion (Mental Discipline)", page: "Core p. 113"},
  toxin: {ab: "Superior Metabolism", sp: "Saurian", label: "Shrug off a toxin", log: "shrugged off a toxin (Superior Metabolism)", page: "Species Sourcebook p. 102"},
  // Sturdy (Core p. 111): a complication that is a physical hindrance, or being stunned, dazed or disoriented
  hinder: {ab: "Sturdy", sp: "Tellarite", label: "Ignore a physical complication", log: "ignored a physical complication (Sturdy): remove its trait, if it has one", page: "Core p. 111"}
};
const shrugsOf = (c, sp) => Object.keys(SHRUG).filter(k => hasTalent(c, SHRUG[k].ab) || String(sp || "").trim().toLowerCase() === SHRUG[k].sp.toLowerCase());
const shrugCost = (c, k, n) => (k === "emotion" ? (hasTalent(c, "Kolinahr") ? 1 : 2) : k === "hinder" ? 1 : clamp(parseInt(n, 10) || 1, 1, Math.max(1, (c && c.stressMax) || 1))); // no most in the book: up to their whole track
// taking that Stress (pp. 277 and 278): not without a Stress track or while Fatigued; past the maximum, the track fills
// and a complication follows
function shrugStress(c, k, n) {
  const cost = shrugCost(c, k, n),
    now = (c && c.stress) || 0;
  if (!SHRUG[k]) return {ok: false, why: "Not an ability the app knows."};
  if (!(c && c.stressMax > 0)) return {ok: false, why: "They have no Stress track."};
  if (isFatigued(c)) return {ok: false, why: "They're Fatigued, so they can't take more Stress (Core p. 278)."};
  const st = stressTaken(c, cost, {sceneId: c.sceneId}); // Familiar with Suffering: 1, once a scene
  return {ok: true, cost: st.n, fws: st.fws, stress: Math.min(c.stressMax, now + st.n), comp: now + st.n > c.stressMax};
}
// Mental Discipline's drawback while Fatigued
const emotionPotency = (c, sp) => isFatigued(c) && shrugsOf(c, sp).includes("emotion") && !hasTalent(c, "Kolinahr");

// ---- values: a challenged value is crossed out and can't be used until it is rewritten at the end of the mission (Core p. 263)
// a Trauma that was challenged is crossed out too, until the mission ends (c.tcross; 23rd Century Campaign Guide p. 21)
const isChallenged = (c, v) => list(c && c.challenged).includes(v) || list(c && c.tcross).includes(v);
const usableValues = c => list(c && c.values).filter(v => !isChallenged(c, v));

// ---- Trauma and scars (23rd Century Campaign Guide pp. 20 and 21): an optional rule, a campaign switch that is off by
// default (state.campaign.trauma; ruling R125). A player character's Trauma is one of their values, marked (c.trauma).
// c.tcross: Traumas challenged this mission (crossed out, back when it ends, not rewritten); c.tuse: {value: times used
// for Determination this adventure}; c.tsm: the maximum Stress the Traumas have taken off c.stressMax (traumaSync);
// c.tdue: values challenged while Fatigued or Injured, to rewrite as Trauma when the session ends; c.scars: [{name, kind}],
// each also one of c.traits; c.scarSess: the session (state.sessionNo) a scar last gave Determination.
const TRAUMA_STRESS = 2,
  TRAUMA_COMPLY = 2,
  SCAR_KINDS = ["physical", "emotional", "reputational"];
const traumaOn = () => typeof state !== "undefined" && !!(state && state.campaign && state.campaign.trauma);
// the other optional rules of the 23rd Century Campaign Guide (pp. 18 and 19), each off by default
const casualtiesOn = () => typeof state !== "undefined" && !!(state && state.campaign && state.campaign.casualties);
const fvOn = () => typeof state !== "undefined" && !!(state && state.campaign && state.campaign.fatigueValues);
// Random Casualties (23rd Century Campaign Guide p. 18): one d20 per breach the ship suffered, for each player
const casualtyOf = v => (v <= 6 ? {injured: 1, killed: 1} : v <= 9 ? {injured: 2, killed: 0} : v <= 12 ? {injured: 1, killed: 0} : {injured: 0, killed: 0});
function casualtyReport(dice) {
  return list(dice).reduce((t, v) => {
    const x = casualtyOf(v);
    return {injured: t.injured + x.injured, killed: t.killed + x.killed, dice: t.dice.concat(v)};
  }, {injured: 0, killed: 0, dice: []});
}
// Fatigue and Values (23rd Century Campaign Guide p. 19; rulings R148 and R149): a player character's value tied to an
// attribute (c.fvTie {value, attr}) gives 1 Determination when Fatigue shuts that attribute down, once each time they are
// Fatigued (c.fvPaid, cleared when they stop being Fatigued). The tied value must still be one of theirs, not crossed out
// (a crossed-out value can't be used, Core p. 263).
function fvDue(c, on) {
  const t = c && c.fvTie;
  return !!(on && c.kind === "pc" && t && t.attr && isFatigued(c) && !c.fvPaid && (c.shut === t.attr || c.shut2 === t.attr) && list(c.values).includes(t.value) && !(typeof isChallenged === "function" && isChallenged(c, t.value)));
}
const isTrauma = (c, v) => !!c && c.kind === "pc" && list(c.trauma).includes(v) && list(c.values).includes(v);
const traumasOf = c => (c && c.kind === "pc" ? list(c.values).filter(v => list(c.trauma).includes(v)) : []);
// each Trauma takes 2 off maximum Stress (p. 21), while the switch is on
const traumaStress = (c, on) => (on ? TRAUMA_STRESS * traumasOf(c).length : 0);
// keep c.stressMax and c.tsm in step with the Traumas: the base maximum is c.stressMax + c.tsm
function traumaSync(c, on) {
  if (!c || c.kind !== "pc") return;
  const base = Math.max(0, (+c.stressMax || 0) + Math.max(0, +c.tsm || 0));
  c.stressMax = Math.max(0, base - traumaStress(c, on));
  c.tsm = base - c.stressMax;
  c.stress = clamp(+c.stress || 0, 0, c.stressMax);
}
// Determination drawn from a Trauma: suffer 1 Stress, +1 for each earlier use of it this adventure. A Fatigued character
// can't suffer Stress (Core p. 278), so can't do it; past the maximum the track fills and a complication follows (p. 277).
// Familiar with Suffering cuts it to 1 once a scene, as for any Stress suffered (stressTaken).
const traumaCost = (c, v) => 1 + Math.max(0, parseInt(((c && c.tuse) || {})[v], 10) || 0);
function traumaSpend(c, v) {
  const want = traumaCost(c, v),
    now = (c && c.stress) || 0;
  if (!isTrauma(c, v)) return {ok: true, trauma: false};
  if (isChallenged(c, v)) return {ok: false, trauma: true, why: "It is crossed out until the mission ends."};
  if (isFatigued(c)) return {ok: false, trauma: true, cost: want, why: "Fatigued: they can't suffer the Stress a Trauma costs (Core p. 278)."};
  const st = stressTaken(c, want, {sceneId: c.sceneId});
  return {ok: true, trauma: true, want, cost: st.n, fws: st.fws, stress: Math.min(c.stressMax || 0, now + st.n), comp: now + st.n > (c.stressMax || 0)};
}
// what they can draw on for Determination: their values not crossed out, less any Trauma they can't pay for now
const detUsable = (c, on) => usableValues(c).filter(v => !on || !isTrauma(c, v) || traumaSpend(c, v).ok);
// a short note for a value's tile or option: "Trauma: 2 Stress"
const traumaTag = (c, v, on) => (on && isTrauma(c, v) ? "Trauma: " + traumaCost(c, v) + " Stress" : "");
// comply with a Trauma: a complication, 2 Stress back and 1 more for each potency added to the complication's trait
// None while Fatigued: that recovers only by resting or through another character (Core p. 278, 23rd Century Campaign Guide
// p. 19; ruling R173)
// a die may be re-rolled once at most, whatever the reason (Species p. 125 'as normal'; ruling R175). The marks belong to
// one set of dice: a new roll has a new array
const rrGone = (roll, i) => !!(roll && roll.rrDone && roll.rrDone.of === roll.dice && roll.rrDone.i.includes(i));
const rrMark = (roll, picked) => {
  const was = roll.rrDone && roll.rrDone.of === roll.dice ? roll.rrDone.i : [];
  roll.rrDone = {of: roll.dice, i: was.concat(picked)};
};
const rrLeft = roll => !!(roll && roll.dice) && roll.dice.some((_, i) => !rrGone(roll, i));
const traumaComply = (extra, tired) => (tired ? 0 : TRAUMA_COMPLY + clamp(parseInt(extra, 10) || 0, 0, 5));
// challenging a value while Fatigued or Injured makes it a Trauma at the end of the session (p. 21)
const traumaRisk = c => !!c && c.kind === "pc" && (isFatigued(c) || list(c.injuries).some(j => j && j.sev));
// every value a Trauma: the character retires (p. 21)
const traumaRetire = c => list(c && c.values).length > 0 && traumasOf(c).length === list(c.values).length;
// a value list rewritten (the edit dialog, a phone): keep each mark on its value, by text, or by place when one changed
function keepMarks(oldVals, newVals, marks) {
  const o = list(oldVals),
    n = list(newVals);
  return [...new Set(list(marks).map(m => (n.includes(m) ? m : o.length === n.length && o.indexOf(m) >= 0 ? n[o.indexOf(m)] : "")).filter(Boolean))];
}
// a scar: the first time in a session one of them makes a task harder or impossible, 1 Determination (p. 20)
const scarsOf = c => list(c && c.scars).filter(x => x && list(c.traits).includes(x.name));
const scarDetOk = (c, sess) => scarsOf(c).length > 0 && (c.scarSess || 0) !== sess;

// ---- maximum Stress (p. 277): Fitness, unless a species ability or talent says otherwise. Vulcans use Control (Mental
// Discipline, p. 113); others add a number or a department. rule() reads what one ability's text does to it.
// the phrasings in our data: "is based on Control", "equals your Fitness +3", "uses Control in place of Fitness" (Calm
// Under Pressure); "increases by your Engineering rating", "Add your Command rating to your maximum Stress" (Resolute,
// Paranoia); "increases by 2", "goes up by 3" (Cold-Blooded Supremacy), "Maximum Stress +2"
const STRESS_ATTR = new RegExp("maximum stress (?:is based on|equals|uses) (?:your )?(" + ATTR.join("|") + ")", "i"),
  STRESS_DEPT = new RegExp("(?:maximum stress (?:also )?increases by (?:an amount equal to )?your (" + DEPT.join("|") + ") rating|add your (" + DEPT.join("|") + ") rating to your maximum stress)", "i");
function stressRule(text) {
  const t = String(text || "");
  if (!/maximum stress/i.test(t)) return null;
  const a = STRESS_ATTR.exec(t),
    d = STRESS_DEPT.exec(t),
    p = /maximum stress (?:also )?(?:increases|goes up) by (\d+)|maximum stress equals your \w+ ?\+ ?(\d+)|maximum stress \+(\d+)/i.exec(t);
  return {attr: a ? a[1].toLowerCase() : "", plus: p ? +(p[1] || p[2] || p[3]) : 0, dept: d ? (d[1] || d[2]).toLowerCase() : ""};
}
// the attribute maximum Stress is based on, given the texts of the species ability and talents
const stressAttr = texts =>
  (
    list(texts)
      .map(stressRule)
      .find(r => r && r.attr) || {}
  ).attr || "fitness";
function stressMaxOf(c, texts) {
  const rs = list(texts).map(stressRule).filter(Boolean);
  return (
    ((c && c.attributes) || {})[stressAttr(texts)] +
      rs.reduce((s, r) => s + r.plus + (r.dept ? ((c && c.departments) || {})[r.dept] || 0 : 0), 0) || 0
  );
}

// ---- conditions in play (pp. 278 and 292)
const crewKind = c => !!c && (c.kind === "pc" || c.kind === "support");
// Fatigued: at maximum Stress. Every task is +1 Difficulty, and one attribute the player picks is shut down: any task using it fails
const isFatigued = c => crewKind(c) && c.stressMax > 0 && c.stress >= c.stressMax;
const shutAttr = c => (isFatigued(c) && ATTR.includes(c.shut) ? c.shut : "");
// Cortical Node (a Borg implant, Species p. 77): two attributes shut down when Fatigued, not one (c.shut2)
const shutCount = c => (hasTalent(c, "Cortical Node") ? 2 : 1);
const shutAttrs = c =>
  isFatigued(c) ? [c.shut, shutCount(c) > 1 ? c.shut2 : ""].filter((a, i, l) => ATTR.includes(a) && l.indexOf(a) === i) : [];
const shutNames = c => shutAttrs(c).map(cap).join(" and ");
function fatigueTask(c, attr, diff) {
  const on = isFatigued(c);
  return {on, diff: Math.max(0, +diff || 0) + (on ? 1 : 0), fails: on && !!attr && shutAttrs(c).includes(attr), needPick: on && shutAttrs(c).length < shutCount(c)};
}
// Borg implants (Species p. 76): each makes Medicine tasks on the character 1 harder and widens the complication range of
// their social tasks by 1. Implants are specials marked implant (sheetfrom.js), or named as one
const BORG_IMPLANTS = ["Adaptive Shielding", "Assimilation Tubules", "Biosynthetic Gland", "Cardiopulmonary Reinforcement", "Cortical Node", "Cranial Transceiver", "Cybernetic Arm (Engineering)", "Cybernetic Arm (Medical)", "Exo-Plating", "Interlink Node", "Ocular Processor"];
const implantsOf = c => list(c && c.special).filter(s => s.implant || BORG_IMPLANTS.some(n => talentKey(n) === talentKey(s.name) && /\(/.test(n) === /\(/.test(s.name))).map(s => s.name);
// the reactive side of an opposed task sets the Difficulty with its successes; each hindrance takes 1 off (p. 256)
function defendSuccesses(succ, c, attr) {
  const f = fatigueTask(c, attr, 0);
  return f.fails ? 0 : Math.max(0, succ - (f.on ? 1 : 0));
}
// Dying: Defeated with a Deadly Injury; dies at the end of the scene without medical attention (an Injury treated with First
// Aid has had it). Minor NPCs and supporting
// characters with no values are killed outright by a Deadly hit instead (p. 291), so they are never Dying, unless they took the
// Injury for a player character: then they need medical attention or die (p. 145; j.taken).
const isDying = c =>
  !!c &&
  !!c.defeated &&
  c.kind !== "minor" &&
  c.kind !== "ship" &&
  list(c.injuries).some(j => j.type === "Deadly" && !j.treated && (j.taken || !(c.kind === "support" && !c.stressMax)));
// ---- positions in a fight (pp. 286 to 289), kept on the character as c.stance:
// prone (until they stand), reach (within Reach of an enemy: the GM sets it), aim (the round they took Aim, for an Attack
// that turn), guard ({round}: attacks against them +1 Difficulty until the start of their next turn)
function cleanStance(x) {
  const o = x && typeof x === "object" ? x : {},
    r = v => Math.max(0, parseInt(v, 10) || 0),
    out = {};
  if (o.prone) out.prone = true;
  if (o.reach) out.reach = true;
  if (r(o.aim)) out.aim = r(o.aim);
  if (o.guard && typeof o.guard === "object") out.guard = {round: r(o.guard.round)};
  return out;
}
const stanceOf = c => (c && c.stance && typeof c.stance === "object" ? c.stance : {});
// Within Reach of an enemy: +1 Difficulty to any task that isn't a melee attack (p. 286)
const reachDiff = (c, melee) => (stanceOf(c).reach && !melee ? 1 : 0);
// what the target's position does to an attack (pp. 288 and 289). o: melee; far (a ranged attack from Medium range or
// further); cover (a ranged attack made opposed because the target is in cover, p. 287).
// Prone: ranged from Medium or further +1 Difficulty; melee or Close ranged 2 bonus Momentum (can't be saved); in cover
// +1 Protection. Guarded: +1 Difficulty.
function attackStance(T, o) {
  const t = stanceOf(T),
    melee = !!(o && o.melee),
    far = !melee && !!(o && o.far),
    out = {diff: 0, mom: 0, prot: 0, why: []};
  if (t.guard) {
    out.diff++;
    out.why.push("guarded: +1 Difficulty");
  }
  // (the phone gets only that the target is hard to hit, never the rule's name: server.js turns)
  if (!melee && T && T.hard) {
    out.diff++;
    out.why.push("hard to hit: +1 Difficulty");
  } else if (!melee && npcRules(T).hyperAgile) {
    out.diff++;
    out.why.push("Hyper-Agile: +1 Difficulty for a ranged attack (p. 351)");
  }
  if (t.prone) {
    if (far) {
      out.diff++;
      out.why.push("prone, from Medium range or further: +1 Difficulty");
    } else {
      out.mom += 2;
      out.why.push("prone, " + (melee ? "in melee" : "at Close range") + ": 2 bonus Momentum");
    }
    if (!melee && o && o.cover) {
      out.prot++;
      out.why.push("prone in cover: +1 Protection");
    }
  }
  return out;
}
// Aim (p. 288): re-roll one d20 on an Attack this turn; Accurate makes it two (p. 241), Inaccurate none (p. 242)
function aimReroll(c, round, weapon) {
  if (!round || stanceOf(c).aim !== round) return 0;
  const q = wQual(weapon || {});
  return hasQ(q, "Inaccurate") ? 0 : hasQ(q, "Accurate") ? 2 : 1;
}
// Guard (p. 289): Insight + Security, Difficulty 0, or 1 to protect an ally within Reach (not with Protective Instinct, Species
// p. 121, which also gives back 2 Stress on the attempt); it lasts until the start of the
// guarded character's next turn (ruling R17). The app sees a turn start when the GM picks them to act on their side's turn
// (board.js focusOn), or at the latest with their first roll or their Turn done in a later round.
const guardDiff = (self, other) => (self && other && self !== other && !hasTalent(self, "Protective Instinct") ? 1 : 0);
const guardEnds = (c, round) => !!stanceOf(c).guard && round > stanceOf(c).guard.round;

// ---- Reputation in place of a department (p. 169): with someone who knows the character only by reputation, and never
// when disguised. Ruling: the Reputation rating then stands in for the department everywhere in the task, so with a focus,
// dice at or under it count twice.
const repTask = (c, attr) => ({target: (((c && c.attributes) || {})[attr] || 0) + repOf(c), dept: repOf(c)});

// ---- Recovering Stress (p. 278). After a successful task, 2 Momentum per Stress, at most 3 per task, from the roller or
// an ally who can hear; a Fatigued character can't clear their own this way (an ally can). Rest outside conflict: a
// breather 4, a break 8, sleep all of it; the GM may give less in poor conditions, more in good ones.
const RECOVER = {cost: 2, max: 3};
// Amiable (Species p. 20): 1 for an ally's Stress after a success with Presence
const recoverCost = (c, who, attr, sp) => (who && who !== c && who !== (c && c.id) && attr === "presence" && (hasTalent(c, "Amiable") || /^bolian$/i.test(String(sp || ""))) ? 1 : RECOVER.cost);
const recoverOk = (roller, who) => !!who && (who !== roller || !isFatigued(roller));
const REST = {breather: 4, break: 8, sleep: 99};
function recoverStress(c, n) {
  const was = c.stress || 0;
  c.stress = clamp(was - Math.max(0, n || 0), 0, c.stressMax || 0);
  if (!isFatigued(c)) (c.shut = c.shut2 = ""), (c.fvPaid = false);
  return was - c.stress;
}

// ---- Determination gained or spent (Core p. 262), and the roles, talents and species abilities that act on it. One
// place for the GM screen and for the phone's actions (the GM page applies those); the phone reads the same tests.
// A player character holds at most 3; any more is lost.
const DET_MAX = 3;
// who holds Determination: a player character, and a supporting character with a value (Core pp. 144 and 147)
const holdsDet = c => !!c && (c.kind === "pc" || (c.kind === "support" && list(c.values).length > 0));
// roles (Core pp. 135 to 138), from c.role or Multi-Discipline's extra role benefit (p. 157: never Commanding Officer). The commanding officer is
// also whoever the GM named at the last mission's end (state.coId, develop.js), passed as co.
const ROLE_RE = {doctor: /^(ship|station)'?s doctor$/, co: /^commanding officer$/, xo: /^executive officer$/, counselor: /^((ship|station)'?s )?counsel+or$/};
const roleWord = s =>
  String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .replace(/^ship's \(or station's\) /, "ship's ");
function hasRole(c, k, co) {
  if (!c || !(c.kind === "pc" || c.kind === "support") || !ROLE_RE[k]) return false;
  if (k === "co" && co && c.id === co) return true;
  return ROLE_RE[k].test(roleWord(c.role)) || (k !== "co" && list(c.special).some(s => (m => !!m && ROLE_RE[k].test(roleWord(m[1])))(String((s && s.name) || "").match(/^multi-?discipline\s*\((.*)\)\s*$/i))));
}
// a talent read from the sheet's specials only, never the notes: "Veteran" is also a lifepath step, "Commodore" a rank,
// and notes often say "a veteran of the war"
const hasSpecial = (c, name) => list(c && c.special).some(s => talentKey(s && s.name) === talentKey(name));
// a species ability: on the sheet, or the species itself (an imported sheet may not list the ability)
const speciesHas = (c, sp, ability) =>
  hasSpecial(c, ability) || (typeof speciesName === "function" && String(speciesName(c) || "").trim().toLowerCase() === sp.toLowerCase());
// once a mission or adventure (the app ends both together: End the mission): c.detUsed = {key: true}
const detUsed = (c, k) => !!(c && c.detUsed && c.detUsed[k]);
const detUse = (c, k) => c && (c.detUsed = Object.assign({}, c.detUsed, {[k]: true}));
// change c's Determination by n (+ gained, - spent), kept to 0 to 3: {was, now, lost}
function detAdd(c, n) {
  const was = +c.det || 0,
    want = was + n;
  c.det = clamp(want, 0, DET_MAX);
  return {was, now: c.det, lost: Math.max(0, want - DET_MAX)};
}
// what follows when c gains (n > 0) or spends (n < 0) Determination. Stress recovered is applied here; choices are
// returned as offers. o: {crew: every crew member (the XO and Risians are looked for there), task: {diff} when it was
// spent on a task roll, co: state.coId}. Returns {lines (for the log), offers: [{k: "vet" | "xo" | "clarity", charId, byId}],
// stress: {id: Stress before}, so an Undo can put it back}.
//   Relentless (Ktarian talent, Species p. 69): gaining or spending recovers 2 Stress.
//   Cold-Blooded Supremacy (Xindi-Reptilian, Species p. 125): spent on a task roll, recover Stress equal to its Difficulty.
//   Clarity in Peace (Risian, Species p. 100): an ally spends it with the Risian in the scene: each may recover 2 Stress
//   (an offer, asked each time: ruling R144). Present is enough: a Defeated Risian counts.
//   Veteran (Core p. 128): spending it, roll a d20; at or under Control, it comes straight back (veteranRegains).
//   Executive Officer (Core p. 136): an ally in communication spends it: the XO may pay 3 Momentum (Immediate) to give it back.
function detAfter(c, n, o) {
  o = o || {};
  const out = {lines: [], offers: [], stress: {}};
  if (!c || !n) return out;
  const rec = (x, k, why) => {
    const was = x.stress || 0,
      got = recoverStress(x, k);
    if (!got) return;
    if (!(x.id in out.stress)) out.stress[x.id] = was;
    out.lines.push(x.name + " recovers " + got + " Stress (" + why + ").");
  };
  // a Fatigued character recovers Stress only by resting or with an ally's help (Core p. 278): Relentless and Cold-Blooded
  // Supremacy don't say otherwise (the Breen talent on Species p. 23 has to say so outright)
  if (hasSpecial(c, "Relentless") && !isFatigued(c)) rec(c, 2, "Relentless, Species p. 69");
  if (n > 0) return out;
  if (o.task && hasSpecial(c, "Cold-Blooded Supremacy") && !isFatigued(c)) rec(c, +o.task.diff || 0, "Cold-Blooded Supremacy, Species p. 125");
  const all = list(o.crew).filter(x => x && x !== c && (x.kind === "pc" || x.kind === "support")),
    crew = all.filter(x => !x.defeated);
  all
    .filter(x => x.sceneId === c.sceneId && speciesHas(x, "Risian", "Clarity in Peace"))
    .forEach(r => out.offers.push({k: "clarity", charId: c.id, byId: r.id}));
  if (hasSpecial(c, "Veteran")) out.offers.push({k: "vet", charId: c.id});
  crew.filter(x => hasRole(x, "xo", o.co)).forEach(x => out.offers.push({k: "xo", charId: c.id, byId: x.id}));
  return out;
}
// Veteran (Core p. 128): the d20 at or under Control gives the point back
const veteranRegains = (c, die) => die >= 1 && die <= (((c && c.attributes) || {}).control || 0);
// the Executive Officer's spend (Core p. 136): 3 Momentum, Immediate, so Threat may pay for it one for one (p. 260)
const XO_COST = 3;
// The Will of the Prophets (Bajoran, Core p. 102): once an adventure, when the GM pays 3 Threat or more in one go, each
// Bajoran player character gains 1, Defeated or not (ruling R136). n = the Threat spent (the pool and an NPC's Personal Threat). Returns who gains.
const prophetsDue = (chars, n) =>
  n >= 3 ? list(chars).filter(c => c && c.kind === "pc" && !detUsed(c, "prophets") && speciesHas(c, "Bajoran", "The Will of the Prophets")) : [];
// More Latinum Than You Can Imagine (A&A p. 75, Xirel): in a social conflict, a Bargain over valuables: a value costs 1
// Threat, not 3. bargain: the GM ticked that such a Bargain is on the table.
const npcValueCost = (c, bargain) => (bargain && hasSpecial(c, "More Latinum Than You Can Imagine") ? 1 : NPC_VALUE);
// after a task roll. r = {spent: Determination was spent on it, ok, canSpend: they could have (a point and a value or
// Directive), dept: the department's key, mom}. Returns what the roll result offers or changes:
//   unyielding: Barzan, spent on it and it still failed: the point comes back (Species p. 14)
//   deep: Ktarian, succeeded without spending when they could have, once a mission: 3 Momentum for 1 (Species p. 68)
//   double: Wrote the Book, spent on a successful Engineering task: its Momentum doubles (Technical Manual p. 11)
function detRoll(c, r) {
  r = r || {};
  const pc = !!c && c.kind === "pc";
  return {
    unyielding: pc && !!r.spent && !r.ok && speciesHas(c, "Barzan", "Unyielding Resolve"),
    deep: pc && !!r.ok && !r.spent && !!r.canSpend && (c.det || 0) < DET_MAX && !detUsed(c, "deep") && speciesHas(c, "Ktarian", "Deep Determination"),
    double: pc && !!r.spent && !!r.ok && r.dept === "engineering" && hasSpecial(c, "Wrote the Book")
  };
}
const DEEP_COST = 3;
// Old as Dirt (Horta talent, Species p. 53; no dice are rolled, so no Momentum or complications:
// ruling R164): with a focus that applies and a Difficulty lower than the department used,
// spending Determination succeeds without rolling
const oldAsDirt = (c, focus, diff, deptRating) => !!c && c.kind === "pc" && hasSpecial(c, "Old as Dirt") && !!focus && (+diff || 0) < (+deptRating || 0) && (c.det || 0) > 0;

// ---- Stardates (Core p. 16; ruling R91). From 2323 on, 1000 units a year: 44000.1 is 1 January 2367, so 2323 starts at 0.
// Before 2323 there were several formats, so the GM types it. local/server.js has the same sum for the phones
const STARDATE_FROM = 2323;
function stardateOf(year, m, d) {
  const y = +year || 0;
  if (y < STARDATE_FROM) return "";
  const t0 = Date.UTC(y, 0, 1),
    t = Math.min(Date.UTC(y, clamp(+m || 1, 1, 12) - 1, clamp(+d || 1, 1, 31)), Date.UTC(y, 11, 31));
  return ((y - STARDATE_FROM) * 1000 + (1000 * (t - t0)) / (Date.UTC(y + 1, 0, 1) - t0)).toFixed(1);
}

// ---- Extra actions (pp. 289 and 298): a second major action costs 2 Momentum (an NPC's, 2 Threat) and its task is +1
// Difficulty; being Directed gives one without the +1. Nobody takes more than two major actions in a round, so either
// can happen once a round (c.xMaj holds the round). Direct: one leader per side, 1 Momentum (none with Crisis
// Management), and the leader assists with Control + Command. An extra minor action is 1 Momentum: after a successful
// task in personal combat; Immediate, so Threat too, in ship combat (p. 298; the August 2026 errata took the word off p. 288; R184). An extra major action isn't Immediate: 2 Momentum, no Threat, and only after a successful
// task, in any combat (pp. 260, 289, 298; rulings R184 and R98). Direct is Momentum only too (p. 289).
const EXTRA_MAJOR = {cost: 2, diff: 1};
// Fire at Will (Core p. 161): 1 instead of 2 when both major actions are Attacks. The app knows only this one is, so the
// roller says so beside the cost
const swiftOne = (c, attack) => !!attack && hasTalent(c, "Fire at Will");
const swiftNpc = c => !!c && c.kind !== "pc" && c.kind !== "support" && npcRules(c).swift;
const extraMajorCost = (c, attack) => EXTRA_MAJOR.cost - (swiftOne(c, attack) || swiftNpc(c) ? 1 : 0);
const extraMajorDiff = c => (swiftNpc(c) ? 0 : EXTRA_MAJOR.diff);
// Direct for free: Crisis Management; Tactical Voice (Species p. 129)
const freeDirect = c => ["Crisis Management", "Tactical Voice"].find(n => hasTalent(c, n)) || "";
const directCost = leader => (freeDirect(leader) ? 0 : 1);
// who is in charge (Core p. 289: the highest-ranking person, or a nominated leader): whoever the GM named, if they're here;
// else the highest rank, ties to the Commanding Officer, then the Executive Officer. No ranks at all: the CO or XO, or nobody
const RANK_LVL = [[/fleet\s*admiral/i, 14], [/vice.?admiral/i, 12], [/rear.?admiral/i, 11], [/admiral/i, 13], [/commodore/i, 10], [/fleet captain/i, 9.5], [/lieutenant commander/i, 7], [/commander/i, 8], [/captain/i, 9], [/lieutenant.*j(unio|r|\.?g)/i, 5], [/lieutenant/i, 6], [/ensign/i, 4], [/chief petty/i, 3], [/petty/i, 2], [/cadet|crewman/i, 1]];
const rankLvl = c => {
  const r = String((c && (c.rank || (c.fin && c.fin.rank))) || "");
  return (r && (RANK_LVL.find(([re]) => re.test(r)) || [])[1]) || 0;
};
function inCharge(all, named) {
  const L = list(all).find(x => x.id === named);
  if (L) return L;
  const lvl = c => rankLvl(c) * 10 + (rolesOf(c).some(r => /commanding officer/i.test(r)) ? 2 : rolesOf(c).some(r => /executive officer/i.test(r)) ? 1 : 0);
  return list(all).filter(x => lvl(x) > 0).sort((a, b) => lvl(b) - lvl(a))[0] || null;
}
const extraMajorUsed = (c, round) => !!c && !!round && c.xMaj === round;

// opposed attack lost (pp. 256 and 290): the defender gains 1 Momentum per success short, and may spend 2 to Counterattack
// tie: the tie goes to the first roller (Threat Gesture, p. 352; a chase no longer, ruling R95), so the
// Difficulty is 1 more, and that point is no success short
const oppGain = (diff, total, tie) => Math.max(0, (+diff || 0) - (+total || 0) - (tie ? 1 : 0));
// any opposed task (p. 256): the reactive side's successes set the Difficulty. Each factor against them takes 1 off, not
// below 0; each in their favour adds 1, like an extra success (the Chapel example, p. 258). The active side's own factors
// change the final Difficulty as usual (scene traits and the rest, in the roller). A tie is a success for the active side,
// unless the tie goes to the first roller (tie: council M6): then the roller needs 1 more than they scored.
const oppSet = (succ, against, favour, tie) => Math.max(0, (+succ || 0) + (+favour || 0) - (+against || 0)) + (tie ? 1 : 0);
// the GM's starting Threat for an adventure: 2 per player character present (p. 264)
const startingThreat = pcs => 2 * Math.max(0, pcs || 0);

// ---- which focus fits an attack or a defence (the GM can always change it; a focus applies when it fits, pp. 93 and 257)
const FOCUS_MELEE =
    /hand[- ]to[- ]hand|unarmed|melee|martial|mok.?bara|brawl|boxing|wrestl|close[- ](?:combat|quarters)|ground combat|knife|blade|sword|bat.?leth|mek.?leth|tal.?shaya|suus mahna|anbo|lirpa|fenc/i,
  FOCUS_RANGED = /phaser|disruptor|marksman|small arms|ranged|firearm|energy weapon|rifle|pistol|sharpshoot|sniper|ground combat/i;
function focusFor(focuses, o) {
  const fs = list(focuses),
    words = String((o && o.weapon && o.weapon.name) || "")
      .toLowerCase()
      .split(/[^a-z']+/)
      .filter(w => w.length >= 4 && !/^(type|strike|class|hand|heavy|light)$/.test(w)),
    stem = w => w.replace(/s$/, "");
  if (o && !o.defend) {
    const own = fs.find(f => words.some(w => f.toLowerCase().includes(stem(w))));
    if (own) return own;
  }
  const re = o && o.melee ? FOCUS_MELEE : o && o.defend ? new RegExp(FOCUS_RANGED.source + "|evasi|cover", "i") : FOCUS_RANGED;
  return fs.find(f => re.test(f)) || "";
}

// ---- campaign settings for the builder (the GM screen sets them; the builder and the GM's arrival check apply them)
// The campaign's era (ruling R154): picked first, it fills in a typical year the GM can change. Years from the shows.
const CAMP_ERAS = [
  {id: "ent", name: "Enterprise", detail: "the 22nd century: Star Trek: Enterprise", from: 2100, to: 2199, year: 2155},
  {id: "c23", name: "23rd century", detail: "Discovery's first seasons, Strange New Worlds, the original series and films", from: 2200, to: 2299, year: 2265},
  {id: "tng", name: "TNG era", detail: "The Next Generation, Deep Space Nine, Voyager", from: 2300, to: 2379, year: 2371},
  {id: "late24", name: "Late 24th century", detail: "Lower Decks, Prodigy", from: 2380, to: 2399, year: 2381},
  {id: "c25", name: "25th century", detail: "Picard", from: 2400, to: 2999, year: 2401},
  {id: "c32", name: "32nd century", detail: "Discovery's later seasons", from: 3000, to: 3200, year: 3190}
];
const eraIdx = id => CAMP_ERAS.findIndex(e => e.id === id);
const eraOfYear = y => ((+y && CAMP_ERAS.find(e => +y >= e.from && +y <= e.to)) || {}).id || "";
const campEra = c => (c && (c.era || eraOfYear(c.year))) || "";
const eraName = id => (CAMP_ERAS.find(e => e.id === id) || {}).name || "";
// a species is in an era once it has been seen on screen by then: seen earlier stays seen later (ruling R155). s.eraFrom
// is the era it is first seen in (build.py, from data/species_era.json); "" when it isn't seen on screen at all
const seenBy = (s, era) => !!s && eraIdx(s.eraFrom) >= 0 && eraIdx(s.eraFrom) <= eraIdx(era);
// scopes: "era" = seen by the campaign's era; "tng" and "near" are the settings saved before 12-26, read the same way
const inScope = (scope, s, camp) =>
  scope === "all" || (scope === "era" ? (campEra(camp) ? seenBy(s, campEra(camp)) : eraIdx(s.eraFrom) >= 0) : scope === "tng" ? seenBy(s, "tng") : scope === "near" ? seenBy(s, "late24") : true);
function campSpeciesOk(camp, s) {
  const sp = camp && camp.species;
  if (!sp || !s) return true;
  return list(sp.plus).includes(s.name) || (inScope(sp.scope, s, camp) && !list(sp.minus).includes(s.name));
}
const campEnvOk = (camp, e) => !camp || !e || e.book !== "c24" || list(camp.homeworlds).includes(e.id);
const campCareerOk = (camp, c) => !camp || !c || c.book !== "c24" || camp.vigilante !== false;
// a historical career event (24th Century Campaign Guide p. 13): on in the campaign, already happened by its year, and the character old enough.
// code: "ok", "off", "future" or "young"; at: the character's age at the event (its end, or the campaign year if sooner)
function campEventStatus(camp, E, ageText) {
  if (!E || E.start == null || !camp) return {ok: true, show: true, code: "ok"};
  if (camp.history === false) return {ok: false, show: false, code: "off", why: "your GM's campaign doesn't use historical events."};
  if (camp.year && E.start > camp.year)
    return {ok: false, show: false, code: "future", why: "it hasn't happened yet in " + camp.year + "."};
  const age = parseInt(ageText, 10);
  if (!camp.year || isNaN(age)) return {ok: true, show: true, code: "ok"};
  const at = age - (camp.year - Math.min(E.end || E.start, camp.year)),
    min = camp.minAge || 18;
  return at >= min
    ? {ok: true, show: true, code: "ok", at}
    : {
        ok: false,
        show: true,
        code: "young",
        at,
        why: (at < 0 ? "your character wasn't born yet" : "your character was " + at) + ", and your GM's campaign needs " + min + "."
      };
}

// ---- batch 6: NPC special rules (Core pp. 346 to 352 and 368), read from the names on an NPC's special list. A rule's
// number is in its name ("Menacing 2", "Initiative 2", "Extraordinary Fitness 1"); Invulnerable's variations may be in its
// name or text ("Invulnerable (Staggered)"). The maker also keeps Extraordinary as c.extraordinary ({fitness: 1}).
function npcRules(c) {
  const sp = list(c && c.special).map(s => ({n: String((s && s.name) || "").trim(), t: String((s && s.text) || "")})),
    find = re => sp.find(s => re.test(s.n)),
    numOf = re => {
      const s = find(re);
      return s ? Math.max(0, parseInt(s.n.match(re)[1], 10) || 0) : 0;
    },
    inv = find(/^invulnerable\b/i),
    iv = inv ? inv.n + " " + inv.t : "",
    extra = {};
  Object.keys((c && c.extraordinary) || {}).forEach(k => {
    const v = parseInt(c.extraordinary[k], 10) || 0;
    if (ATTR.includes(k) && v > 0) extra[k] = Math.min(5, v);
  });
  sp.forEach(s => {
    const m = s.n.match(/^extraordinary (\w+) (\d+)/i),
      k = m ? m[1].toLowerCase() : "";
    if (ATTR.includes(k)) extra[k] = Math.max(extra[k] || 0, Math.min(5, +m[2]));
  });
  return {
    menacing: Math.min(9, numOf(/^menacing (\d+)/i)),
    initiative: clamp(numOf(/^initiative (\d+)/i) || 1, 1, 4),
    massive: !!find(/^massive\b/i),
    swarm: numOf(/^swarm (\d+)/i), // Defeated by its Xth Injury (A&A p. 16)
    // Always the Underdog; Quick, Efficient, and Deadly (A&A pp. 75 and 83): a second major action costs 1, with no +1
    swift: !!find(/^always the underdog\b|^quick, efficient,? and deadly\b/i),
    // "Immune to Pain", or one entry naming several sources ("Immune to Fear and Pain")
    // Exoplating, Thick Hide (A&A pp. 37 and 61): Protection can take an Injury's severity to 0, and then there is no Injury (R174)
    toZero: !!find(/^(exoplating|thick hide)\b/i),
    immunePain: sp.some(s => /^immune to\b/i.test(s.n) && /\bpain\b/i.test(s.n)),
    resilient: !!find(/^resilient\b/i),
    fastRecovery: !!find(/^fast recovery\b/i),
    invulnerable: inv ? {weakness: /weakness/i.test(iv), staggered: /stagger/i.test(iv), wrathful: /wrath/i.test(iv)} : null,
    // creature rules (pp. 351 and 352)
    natProt: Math.min(9, numOf(/^natural protection (\d+)/i)),
    incorporeal: !!find(/^incorporeal\b/i),
    hyperAgile: !!find(/^hyper-?agile\b/i),
    multiLimbed: !!find(/^multi-?limbed\b/i),
    intensive: !!find(/^intensive training\b/i),
    // Xirel's Personal Force Field (A&A p. 75): an NPC rule, not the Core forcefield gear (c.ff): avoiding an Injury may burn
    // the field out instead of costing Threat
    pff: !!find(/^personal force ?field\b/i),
    // Borg Adjunct Drone (A&A p. 39) and Nalok (A&A p. 59): rules.js npcSpend, nalokDue
    interlink: list(c && c.special).some(x => x && !x.implant && /^interlink node\b/i.test(String(x.name || "").trim())),
    nalok: !!find(/^never spend more\b/i),
    extra
  };
}
// a creature's Protection (pp. 351 and 352): Natural Protection X gives X, so a stat block that already counts it in its
// Protection isn't doubled; Incorporeal adds 3 (a special energy attack may ignore that, the GM's call)
function creatureProt(c, base) {
  const r = npcRules(c),
    p = Math.max(+base || 0, r.natProt);
  return p + (r.incorporeal ? 3 : 0);
}
// Intensive Training (p. 351): every department at least 1
const intensiveDepts = d => Object.fromEntries(Object.entries(d || {}).map(([k, v]) => [k, Math.max(1, +v || 0)]));
// Massive (p. 368): three Injuries before it is Defeated; anyone else, the first Injury they don't avoid
const MASSIVE_INJURIES = 3;
// a Swarm X falls to its Xth (A&A p. 16)
const injuriesTaken = c => (npcRules(c).massive ? MASSIVE_INJURIES : Math.max(1, npcRules(c).swarm));
const injuryDefeats = (c, count) => count >= injuriesTaken(c);
// Resilient (p. 352) and Fast Recovery (p. 350): a d20 at or under the creature's Fitness
const fitnessRoll = (c, v) => {
  const f = ((c && c.attributes) || {}).fitness || 0;
  return {v, fitness: f, ok: v >= 1 && v <= f};
};
// Fast Recovery: at or under Fitness, one Injury goes (the latest); with none left it is no longer Defeated
function fastRecover(c, v) {
  const r = fitnessRoll(c, v),
    inj = list(c && c.injuries);
  if (!inj.length) return Object.assign(r, {ok: false, injuries: inj, defeated: !!(c && c.defeated)});
  const left = r.ok ? inj.slice(0, -1) : inj.slice();
  return Object.assign(r, {injuries: left, defeated: !!(c && c.defeated) && left.length > 0});
}
// Threat an NPC spends (p. 346): its own Personal Threat first, then the GM's pool. An ally (p. 347) adds to the pool what
// its Personal Threat doesn't cover. ok: false when an adversary can't pay.
// p. 346: an NPC pays from the pool, its Personal Threat, or both in any combination. Personal Threat first by default;
// c.poolFirst (the switch on the card) saves Personal Threat for later. Personal Threat only pays for that NPC's
// own options and abilities, which is all this is used for.
// Interlink Node (A&A p. 39; ruling R123): a Borg drone NPC may pay from its own Personal Threat, an Adjunct Drone's (an NPC
// in the scene with that special rule) and the pool, in any combination (Core p. 346). Suggested: its own, the Adjunct's,
// then the pool; the GM changes the order on the card before paying (c.payOrder; roster.js payOrderDlg). The split then has
// link (that many from the Adjunct) and linkId. Only when state is there (the GM page). c.linkSpent: the Adjunct's Threat
// already set aside in the same roll (roller.js). An ally adds what Personal Threat ahead of the pool doesn't cover.
const PAY_FROM = {o: "its own", a: "the Adjunct's", p: "the pool"},
  PAY_ORDERS = ["oap", "opa", "aop", "apo", "poa", "pao"];
// the order it pays in now: with an Adjunct here all three sources; otherwise its own first, or the pool first
const payOrderOf = (c, linked) => (linked && c && PAY_ORDERS.includes(c.payOrder) ? c.payOrder : c && c.poolFirst ? "poa" : "oap");
function npcSpend(c, cost, poolThreat, ally) {
  const adj = linkOf(c, typeof state !== "undefined" && state ? state.chars : []),
    have = {
      o: Math.max(0, (c && c.pthreat) || 0),
      a: adj ? Math.max(0, (adj.pthreat || 0) - ((c && c.linkSpent) || 0)) : 0,
      p: ally ? cost : Math.max(0, poolThreat || 0)
    },
    got = {o: 0, a: 0, p: 0};
  let left = cost;
  for (const k of payOrderOf(c, !!adj)) {
    got[k] = Math.min(have[k], left);
    left -= got[k];
  }
  // what an adversary can't pay is still shown as the pool's share
  const short = left > 0 && !ally && payOrderOf(c, !!adj).endsWith("p") ? left : 0,
    r = {ok: left <= 0, personal: got.o, pool: ally ? 0 : got.p + short, add: ally ? got.p : 0};
  return got.a > 0 ? Object.assign(r, {link: got.a, linkId: adj.id}) : r;
}
// a Borg drone NPC (R123): a Borg trait, or Borg in its name or species. Never the crew (a Liberated Borg's implant of the
// same name, Species p. 77, is a different thing)
const isBorgDrone = c =>
  !!c && !crewKind(c) && !isShip(c) && (list(c.traits).some(t => /^borg\b/i.test(String(t).trim())) || /\bborg\b/i.test(String(c.name || "")) || /\bborg\b/i.test(String(c.species || "")));
// the Adjunct Drone whose Personal Threat a drone may spend: another NPC in the same scene on the same side, standing, with
// the Interlink Node special rule and some Personal Threat left; the one with the most
function linkOf(c, chars) {
  if (!isBorgDrone(c)) return null;
  return (
    list(chars)
      .filter(a => a && a !== c && a.id !== c.id && !crewKind(a) && !isShip(a) && a.sceneId === c.sceneId && !a.defeated && !!a.ally === !!c.ally && npcRules(a).interlink && (a.pthreat || 0) > 0)
      .sort((x, y) => (y.pthreat || 0) - (x.pthreat || 0))[0] || null
  );
}
// the Threat a split spends (Personal, the Adjunct's and the pool's; what an ally adds isn't spent)
const paySpent = p => (p ? (p.personal || 0) + (p.link || 0) + (p.pool || 0) : 0);
// Nalok's "Never Spend More for an Acquisition Than You Have To" (A&A p. 59; ruling R124): a spend of 3 or more at once rolls
// a d20; at or under Control, 1 Threat comes back: to Personal Threat if any of the spend came from it, else to the pool
const NALOK_MIN = 3;
const nalokDue = (c, n) => !!c && !crewKind(c) && !isShip(c) && npcRules(c).nalok && n >= NALOK_MIN;
function nalokRoll(c, v, personal) {
  const ctl = ((c && c.attributes) || {}).control || 0;
  return {v, control: ctl, ok: v >= 1 && v <= ctl, to: personal > 0 ? "personal" : "pool"};
}
// The Threat side of a cost for character c (p. 347): an adversary spends it from the pool, an ally or a player character
// adds it to the pool. An NPC holding Personal Threat (pt) pays from that as npcSpend does (p. 346: "whenever that NPC
// spends one or more Threat"; p. 347: an allied Notable or Major NPC may spend Personal Threat instead of adding). crew:
// c is on the players' side.
function threatPay(c, cost, pool, crew, pt) {
  if (!(cost > 0)) return {ok: true, personal: 0, pool: 0, add: 0};
  if (pt) return npcSpend(c, cost, pool, crew);
  return crew ? {ok: true, personal: 0, pool: 0, add: cost} : {ok: Math.max(0, pool || 0) >= cost, personal: 0, pool: cost, add: 0};
}
// Personal Threat an NPC's special rules add (Allies and Adversaries): Tough +2, even for a Minor NPC (p. 16); Born to the
// Darkness +1, or +2 for a Major NPC (p. 87); the itronok's Threatening +3 (p. 109; Core's Threatening rule type is a re-roll,
// so only one whose text speaks of Personal Threat counts). A printed stat block already includes them (ruling R73), so this
// is for an NPC the GM builds or changes (p. 16). [{name, n, page}]
function npcRuleThreat(c) {
  if (!c || c.kind === "pc" || c.kind === "support") return [];
  const sp = list(c.special),
    notes = String(c.notes || ""),
    named = re => sp.some(s => re.test(String((s && s.name) || ""))) || re.test(notes),
    out = [];
  if (named(/\btough\b/i) && !named(/\bextremely tough\b/i)) out.push({name: "Tough", n: 2, page: 16});
  if (named(/\bborn to the darkness\b/i)) out.push({name: "Born to the Darkness", n: c.kind === "major" ? 2 : 1, page: 87});
  if (sp.some(s => /^threatening\b/i.test(String((s && s.name) || "")) && /personal threat/i.test(String((s && s.text) || ""))) || /\bthreatening\b[^.]*\bpersonal threat\b/i.test(notes))
    out.push({name: "Threatening", n: 3, page: 109});
  return out;
}
// Deadly attacks that cost no Threat (Core p. 290 sets the cost). auto: a rule that always applies (Killer's Instinct, Core
// p. 153; an NPC's Choose to Live, A&A p. 91; Controlled Force while the pool holds more Threat than there are player
// characters, 24th Century Campaign Guide p. 22). maybe: rules that apply only in a situation the GM confirms in the roller
// (Predatory Posture after the stance, Species p. 73; No Idle Threat the round after a failed intimidation, A&A p. 67;
// Accustomed to Violence with Determination spent, Species p. 108). pool and pcs: the Threat pool and the number of player
// characters (pcs 0 when unknown).
function deadlyFreeBy(c, pool, pcs) {
  if (!c) return {auto: "", maybe: []};
  const npc = c.kind !== "pc" && c.kind !== "support",
    sp = typeof speciesName === "function" ? String(speciesName(c) || "") : "",
    auto = hasTalent(c, "Killer's Instinct")
      ? "Killer's Instinct"
      : npc && list(c.special).some(s => talentKey(s && s.name) === talentKey("Choose to Live"))
        ? "Choose to Live"
        : hasTalent(c, "Controlled Force") && pcs > 0 && pool > pcs
          ? "Controlled Force"
          : "";
  const maybe = [
    hasTalent(c, "Predatory Posture") ? "Predatory Posture" : "",
    npc && list(c.special).some(s => talentKey(s && s.name) === talentKey("No Idle Threat")) ? "No Idle Threat" : "",
    hasTalent(c, "Accustomed to Violence") || /^terran$/i.test(sp) ? "Accustomed to Violence" : ""
  ].filter(Boolean);
  return {auto, maybe};
}
// NPC values (p. 346; A&A p. 12): working against them is a complication, then adds 3 to their Personal Threat (over the scene's starting amount: only a value
// refills it mid-scene); helping them costs 3 Threat for a Determination benefit
const NPC_VALUE = 3;
// Escalation options (p. 347): an NPC's attacks marked Escalation, each added for 1 Threat when the NPC is brought into
// the scene, to one NPC of that type (c.esc lists the ones added). The chip stays offered after that: the GM's call
const escOpts = c => list(c && c.attacks).filter(a => +a.escalation > 0).map(a => a.name);
// the Threat an Escalation option costs: 1 (Core p. 347), or the number it's marked with ("Escalation 2", Xirel's pistol,
// A&A p. 75; ruling R128)
const escCost = (c, name) => Math.max(1, +(list(c && c.attacks).find(a => a.name === name) || {}).escalation || 1);
const escAdded = (c, name) => !escOpts(c).includes(name) || list(c && c.esc).includes(name);

// ---- batch 6: gear (Core pp. 239 to 245)
// Escalation cost of an item (p. 239), from the weapons table's cost column ("Opp. 1, Esc. 2"); 0 when it has none
const gearEsc = cost => {
  const m = String(cost || "").match(/esc(?:alation)?\.?\s*(\d+)/i);
  return m ? +m[1] : 0;
};
// a two-handed weapon used in one hand: Difficulty +1 (p. 241)
// a hand weapon or an improvised one with Cumbersome can't attack without Prepare the same turn (Core pp. 241 and 242); a ship's is
// another rule (p. 227, terms.js). Minor actions aren't tracked, so the attack windows say it
const cumbNote = w => (hasQ(wQual(w), "Cumbersome") ? " Cumbersome: this attack needs the Prepare minor action this turn." : "");
const oneHandDiff = (w, oneHand) => (oneHand && /^2H$/i.test(String((w && w.size) || "").trim()) ? 1 : 0);
// personal forcefield (p. 245): Protection 3 while it works. Sacrificing it is the owner's call between two readings
// (batch 6 ruling, flagged): instead of avoiding, the Injury becomes Stun and the field burns out
const FORCEFIELD = 3;

// ---- batch 6: resisting a request with Stress (Core pp. 279 to 282): the asker's successes, +1 for each 2 Momentum spent
// (Repeatable), +1 for each lie that worked and each piece of evidence the target accepted. A lie or evidence counts as an
// extra success for the asker: +1 to the Difficulty the resister must beat (pp. 280 and 281; the p. 282 example; in the roller, the
// opposed part's "In their favour") and +1 to the Stress cost if the asker wins (here). The book is unclear on the second
// half; the owner chose both, 12-17.
const socialSeverity = o => {
  const n = k => Math.max(0, parseInt((o || {})[k], 10) || 0);
  return n("succ") + Math.floor(n("mom") / 2) + n("lies") + n("evidence");
};
// a lie widens the liar's complication range by 1 (p. 281)
// a character resisting with Stress (pp. 277 and 278): not without a Stress track or while Fatigued; past the maximum, the
// track fills and a complication follows
function resistStress(c, sev) {
  const now = (c && c.stress) || 0;
  if (!(c && c.stressMax > 0)) return {ok: false, why: "no Stress track"};
  if (isFatigued(c)) return {ok: false, why: "Fatigued: they can't take more Stress (Core p. 278)"};
  const st = stressTaken(c, sev, {sceneId: c.sceneId}); // Familiar with Suffering: 1, once a scene
  return {ok: true, n: st.n, fws: st.fws, stress: Math.min(c.stressMax, now + st.n), comp: now + st.n > c.stressMax};
}

// ---- avoiding Injury and suffering Stress: talents, abilities and awards that change them
// Stress a crew member suffers (o: {sceneId, species, defy}). Familiar with Suffering (a Reman talent, Species p. 95): once a
// scene, the Stress suffered is cut to 1 (it has no "may", so it is used the first time they suffer Stress in a scene; c.fws
// keeps that scene). Intense Defiance (the Kellerun ability, Species p. 60): the player may add 1 Threat to take 1 less.
function stressTaken(c, n, o) {
  o = o || {};
  const fws = n >= 1 && hasTalent(c, "Familiar with Suffering") && c.fws !== o.sceneId,
    m = fws ? 1 : n,
    canDefy = m >= 1 && defiant(o.species),
    defy = canDefy && !!o.defy;
  return {n: defy ? m - 1 : m, fws, canDefy, defy, threat: defy ? 1 : 0};
}
const defiant = species => /^kellerun$/i.test(String(species || "").trim());
// Intense Defiance's second part: once per mission, on becoming Fatigued, add 2 Threat to recover 1 Stress (c.defyM keeps
// the mission it was used in)
const defyRecoverOk = (c, species, mission) => defiant(species) && isFatigued(c) && c.defyM !== mission;
// Perfect Soldier (the Jem'Hadar ability, Species p. 58): no Stun Injuries
const stunImmune = species => /^jem.?hadar$/i.test(String(species || "").trim());
// the Karagite Order of Heroism (Core p. 173): once per mission, avoid an Injury for free, or ignore one breach on the
// character's ship for 2 Momentum (Immediate) and a complication; only one of the two in a mission (c.karagite keeps it)
const KARAGITE = "Karagite Order of Heroism";
const karagiteOk = (c, mission) => list(c && c.awards).includes(KARAGITE) && c.karagite !== mission;
// an uncontrolled supporting character (Core p. 145) can't avoid Injuries; a player character's Injury may be passed to one
// in the same scene, who is then Defeated (roster.js passWho)
const uncontrolled = c => !!c && c.kind === "support" && !!c.unctl;
// no turn of their own (Core p. 145): an uncontrolled supporting character, or an allied NPC following the crew whom no player
// runs (A&A p. 19; ruling R14). They act when Directed, and may assist once a round
const noTurn = c => !!c && !!c.unctl && (c.kind === "support" || (!!c.ally && c.kind !== "ship"));
// ---- 32nd-century programmable-matter weapons (Technical Manual p. 43; ruling R129): a Prepare minor action switches a
// Phaser type-2 to a Phaser rifle (type-3), or a Disruptor pistol to a Disruptor rifle, and back. Every switch to rifle mode
// counts as Escalation: 2 Threat (an adversary spends 2), no Opportunity; back to the pistol is free. c.rifle: the pistol
// now in rifle mode. Only in a campaign set in 3100 or later.
// Out of Necessity (Kellerun, Species p. 61; ruling R122): once a mission, no Escalation for one action that would cause it,
// as long as it succeeds; one with no roll succeeds if it happens. c.oonM: the mission it was used in
const oonOk = (c, mission) => !!c && hasTalent(c, "Out of Necessity") && c.oonM !== mission;
const RIFLE_MODE = {"Phaser type-2": "Phaser rifle (type-3)", "Disruptor pistol": "Disruptor rifle"};
function rifleOpts(c, year, wt) {
  if (!c || +year < 3100) return [];
  const has = n => list(c.attacks).some(a => a && a.name === n),
    out = [];
  for (const [p, r] of Object.entries(RIFLE_MODE)) {
    if (c.rifle === p && has(r)) out.push({pistol: p, rifle: r, toRifle: false, cost: 0});
    else if (has(p) && list(wt).some(w => w.name === r)) out.push({pistol: p, rifle: r, toRifle: true, cost: 2});
  }
  return out;
}
// make the switch on c's attacks; returns the weapon now in hand. The rifle's own Escalation is paid by the switch.
function rifleSwitch(c, o, wt) {
  const from = o.toRifle ? o.pistol : o.rifle,
    to = list(wt).find(w => w.name === (o.toRifle ? o.rifle : o.pistol)) || {name: o.toRifle ? o.rifle : o.pistol};
  c.attacks = list(c.attacks).map(a => (a && a.name === from ? Object.assign({}, to) : a));
  c.rifle = o.toRifle ? o.pistol : "";
  if (o.toRifle && !list(c.drawn).includes(o.rifle)) c.drawn = list(c.drawn).concat(o.rifle);
  return to;
}
// ---- NPC squads (Allies and Adversaries p. 11; an optional rule behind its Campaign switch; rulings R150, R187): Minor
// NPCs acting as one, on the leader's card. c.squad = {members: [NPC objects, each with defeated]}; the leader is the card
// itself. One turn and one set of actions; the leader rolls and each other member standing assists with its own ratings;
// a squad buys one die at most; attacks +1 severity and extended tasks +1 Impact for every two standing, the leader
// included (R150). House rule, the owner's (R187): a squad is one type of Minor NPC; one may have another weapon (Escalation).
const fallSev = m => Math.max(1, Math.ceil((+m || 0) / 2)); // A&A p. 17
const sqKin = (a, b) => {
  const n = x => String((x && x.name) || "").replace(/\s+(squad|\d+)$/i, "").trim().toLowerCase();
  return !!a && !!b && (a.src && b.src ? a.src === b.src : n(a) === n(b));
};
const squadsOn = () => typeof state !== "undefined" && !!(state && state.campaign && state.campaign.squads);
const sqMembers = c => list(c && c.squad && c.squad.members).filter(m => m && !m.defeated);
const sqStanding = c => (c && c.squad ? sqMembers(c).length + (c.defeated ? 0 : 1) : 0);
const sqBonus = c => Math.floor(sqStanding(c) / 2);
// the assist dice: each member standing, with its own ratings (Core p. 255). They use the leader's attribute and
// department unless the GM picks others: an assistant needn't use the same (p. 256)
const sqAssists = (c, attr, dept) =>
  sqMembers(c).map(m => {
    const d = +((m.departments || {})[dept] || 0);
    return {name: m.name, at: Math.min(20, +((m.attributes || {})[attr] || 0) + d), ad: d, af: false};
  });
// an attack on the squad: one member Defeated, and each more one the attacker pays for (2 Momentum, 1 with Area).
// The book doesn't say which member: the GM picks (ruling R156). sqWho lists those standing, members first and the
// leader ("L") last; picks: keys from sqWho, or a number to take them in that order. Returns the names Defeated.
const sqWho = c => list(c && c.squad && c.squad.members)
  .map((m, i) => (m && !m.defeated ? {k: "m" + i, name: m.name} : null))
  .filter(Boolean)
  .concat(c && !c.defeated ? [{k: "L", name: c.name}] : []);
function sqHit(c, picks) {
  const keys = typeof picks === "number" ? sqWho(c).slice(0, picks).map(w => w.k) : list(picks),
    out = [];
  keys.forEach(k => {
    if (k === "L") {
      if (!c.defeated) (c.defeated = true), out.push(c.name);
      return;
    }
    const m = list(c.squad && c.squad.members)[+String(k).slice(1)];
    if (m && !m.defeated) (m.defeated = true), out.push(m.name);
  });
  return out;
}
const sqHitCost = (extra, area) => Math.max(0, extra) * (area ? 1 : 2);

