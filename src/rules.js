// ---- the rules maths, with no page state and no DOM: shared by the GM screen, the player page and the builder,
// and tested in seconds by tools/rules_test.js. Page numbers are the Core Rulebook unless said otherwise.

// ---- dice (pp. 255 to 257)
// one d20: 0, 1 or 2 successes. A 1 is always 2; with a focus, so is anything at or under the department.
function scoreDie(v, target, dept, focus) {
  return v <= target ? (v === 1 || (focus && v <= dept) ? 2 : 1) : 0;
}
// a whole roll: the assist die only counts when the main dice score at least one success
// Protection a species ability gives (Core p. 108 Brak'lul; other books' species as our data summarises them).
// all: against every attack; stun: the total against Stun attacks. It stacks with armour (Core p. 292).
// Conditional ones (Breen hardening, Betelgeusian against energy weapons) are left to the GM.
const SPECIES_PROT = {
  Klingon: {all: 1, stun: 1},
  Tellarite: {all: 0, stun: 1},
  Android: {all: 0, stun: 1},
  Exocomp: {all: 0, stun: 1},
  Nausicaan: {all: 0, stun: 1},
  Pakled: {all: 0, stun: 1},
  Brikar: {all: 2, stun: 2},
  Changeling: {all: 2, stun: 2},
  Hologram: {all: 2, stun: 2},
  Horta: {all: 3, stun: 3},
  "Jem'Hadar": {all: 1, stun: 1},
  Lurian: {all: 1, stun: 2},
  "Rigellian Chelon": {all: 1, stun: 1},
  "Xindi-Insectoid": {all: 1, stun: 1},
  "Xindi-Reptilian": {all: 1, stun: 3}
};
function speciesProtection(name, stun) {
  const p = SPECIES_PROT[String(name || "").trim()];
  return p ? (stun ? p.stun : p.all) : 0;
}
// Extra dice (Core p. 255 and p. 257): free dice from talents still count among the three extra dice a task can have,
// so bought dice continue the 1, 2, 3 price ladder after them, and a task never rolls more than 5d20.
function diceBuy(free, buy) {
  const f = Math.max(0, Math.min(3, Math.floor(+free || 0))),
    b = Math.max(0, Math.min(3 - f, Math.floor(+buy || 0)));
  return {free: f, buy: b, n: 2 + f + b, cost: BUY[f + b] - BUY[f], maxBuy: 3 - f};
}
function rollTally(o) {
  const comp = v => v >= 21 - (o.range || 1),
    dice = o.dice || [];
  // auto: automatic successes from talents (Augmented Ability, Procedural Compliance), scored by the leader
  const lead = dice.reduce((a, v) => a + scoreDie(v, o.target, o.dept, o.focus), 0) + (o.auto || 0),
    aS = o.assist ? scoreDie(o.assist, o.at, o.ad, o.af !== false) : 0,
    total = lead + (lead > 0 ? aS : 0);
  const comps = dice.filter(comp).length + (o.assist && comp(o.assist) ? 1 : 0),
    ok = total >= o.diff;
  return {lead, aS, total, comps, ok, mom: ok ? total - o.diff : 0, comp};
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
  fellowshipspecialty: {what: "focus", label: "Focus"}
};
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
// "Bold (X)" + "command" gives "Bold (Command)"; "Augmented Ability" + "control" gives "Augmented Ability (Control)"
function talentWithChoice(name, v) {
  if (!v || !TALENT_CHOICE[talChoiceKey(name)]) return name;
  return String(name).replace(/\s*\([^)]*\)\s*$/, "") + " (" + (/^[a-z]+$/.test(v) ? cap(v) : v) + ")";
}

// ---- starships (pp. 226 to 229 and 306 to 310)
const isShip = c => c.kind === "ship";
const structBonus = v => (v >= 13 ? 4 : v >= 11 ? 3 : v >= 9 ? 2 : v >= 7 ? 1 : 0); // also the Weapons damage bonus
// small craft have 0 Resistance unless a talent says otherwise (Core p. 232)
const shipResistance = s => (isSmallCraft(s) ? 0 : Math.ceil((s.scale || 1) / 2) + structBonus((s.systems || {}).structure || 0));
const shipShields = s => ((s.systems || {}).structure || 0) + (s.scale || 0) + ((s.departments || {}).security || 0);
const totalBreaches = c => SYS.reduce((a, k) => a + ((c.breaches || {})[k] || 0), 0);
// small craft (Core pp. 232 and 233): shuttles and runabouts carry the Small Craft trait
const isSmallCraft = c => !!c && (c.traits || []).some(t => /^small craft$/i.test(String(t).trim()));
// what a ship's damage means for a task one of its systems assists (Core pp. 310 and 311): each breach is a trait that
// usually makes the task harder; a system with breaches of at least half the Scale is destroyed and the task fails;
// more breaches than the Scale is critical damage, and the ship can take no actions at all
function sysDamage(sh, sys) {
  const sc = (sh && sh.scale) || 1,
    n = (sh && sys && (sh.breaches || {})[sys]) || 0;
  return {n, destroyed: n > 0 && n >= Math.ceil(sc / 2), critical: !!sh && totalBreaches(sh) > sc};
}
const SYSHIT = v =>
  v === 1 ? "communications" : v === 2 ? "computers" : v <= 6 ? "engines" : v <= 9 ? "sensors" : v <= 17 ? "structure" : "weapons";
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
    out.push("High Yield adds a breach.");
  }
  if (breaches) {
    const pick = o.sys || "",
      roll20 = rnd(),
      sys = pick || SYSHIT(roll20),
      was = totalBreaches(c) > c.scale;
    c.breaches[sys] = (c.breaches[sys] || 0) + breaches;
    out.push(breaches + (breaches === 1 ? " breach" : " breaches") + " to " + cap(sys) + (pick ? "" : " (rolled " + roll20 + ")") + ".");
    if (c.breaches[sys] >= Math.ceil(c.scale / 2)) out.push(cap(sys) + " is destroyed: tasks it would assist fail automatically.");
    if (was) {
      c.defeated = true;
      out.push("The ship was already at critical damage, so it is destroyed.");
    } else if (totalBreaches(c) > c.scale)
      out.push(
        "Critical damage: the ship can take no further actions." +
          (c.side === "gm" ? " You may rule an NPC ship destroyed at this point." : "") +
          (c.breaches.engines >= Math.ceil(c.scale / 2) ? " Engines are destroyed too: roll for a reactor breach each round." : "")
      );
  }
  if (!shaken && !breaches) out.push("No further effect.");
  return {out, d, shaken, breaches};
}

// ---- starship weapons (pp. 226 to 229): energy type and mount, or torpedo type; damage gains the Weapons bonus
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
  if (w.build) return buildWeapon(w.build, n);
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
const dmgCost = qs => (hasQ(qs, "Intense") || hasQ(qs, "Depleting") ? 1 : 2); // Momentum per extra point of damage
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
    .join(" ");
const hasTalent = (c, name) =>
  list(c && c.special).some(s => talentKey(s.name) === talentKey(name)) || new RegExp("\\b" + name + "\\b", "i").test((c && c.notes) || "");

// ---- a ship built from a spaceframe (Core pp. 192 to 217). SF is data/spaceframes.json; ch holds the choices:
// {frame, profile, anySys, ptalent, more: [talents], record, x (the battle for Survivor of X), year, refits: [systems], name, side}
const refitsDue = (F, year, R) => Math.max(0, Math.floor(((+year || F.year) - F.year) / 10)) + ((R && R.refits) || 0);
function frameShip(SF, ch) {
  const F = SF.frames.find(f => f.id === ch.frame),
    P = SF.profiles.find(p => p.id === ch.profile),
    R = SF.records.find(r => r.id === ch.record) || null;
  if (!F || !P) return null;
  const warn = [],
    systems = Object.assign({}, F.systems);
  // nothing raises a system past 12, though a spaceframe may start higher (p. 194)
  const bump = (k, why) => (systems[k] >= 12 ? warn.push(why + ": " + cap(k) + " can't go above 12.") : (systems[k] += 1));
  const psys = P.system === "any" ? ch.anySys : P.system;
  if (SYS.includes(psys)) bump(psys, "Mission profile");
  else warn.push("Pick the system the mission profile improves.");
  const due = refitsDue(F, ch.year, R),
    picked = list(ch.refits)
      .slice(0, due)
      .filter(k => SYS.includes(k)),
    times = {};
  picked.forEach(k => {
    times[k] = (times[k] || 0) + 1;
    if (times[k] > 2) warn.push("Refits: no system can be refit more than twice (" + cap(k) + ").");
    else bump(k, "Refit");
  });
  if (picked.length < due) warn.push("Refits: " + (due - picked.length) + " still to pick.");
  const departments = Object.fromEntries(DEPT.map(k => [k, (P.depts[k] || 0) + (F.depts[k] || 0)]));
  DEPT.forEach(k => {
    if (departments[k] > 5) {
      warn.push(cap(k) + " is over 5: move the extra to another department.");
      departments[k] = 5;
    }
  });
  const talents = F.talents.concat(ch.ptalent ? [ch.ptalent] : [], list(ch.more)),
    key = n => talentKey(n),
    has = n => talents.some(t => key(t) === key(n)),
    repeatable = ["Adaptable Energy Weapons", "Expanded Munitions"].map(key);
  talents.forEach((t, i) => {
    if (talents.findIndex(u => key(u) === key(t)) !== i && !repeatable.includes(key(t))) warn.push(t + " can only be taken once.");
  });
  if (talents.length < F.scale)
    warn.push("Talents: " + talents.length + " of " + F.scale + "; pick " + (F.scale - talents.length) + " more.");
  if (talents.length > F.scale) warn.push("Talents: " + talents.length + ", more than its Scale of " + F.scale + ".");
  if (has("Expanded Munitions")) warn.push("Expanded Munitions: add its extra weapon in Edit.");
  const polar = F.special.includes("Polarized Hull Plating"),
    resistance =
      Math.ceil(F.scale / 2) + structBonus(systems.structure) + (has("Ablative Armor") ? 2 : 0) + (has("Improved Hull Integrity") ? 1 : 0),
    shieldsMax = polar ? systems.structure : systems.structure + F.scale + departments.security + (has("Advanced Shields") ? 5 : 0);
  let crewSupport = F.scale + (R && R.id === "aging-relic" ? 1 : 0);
  if (has("Extensive Automation")) crewSupport = Math.ceil(crewSupport / 2);
  if (F.special.includes("Abundant Personnel")) crewSupport *= 2;
  const ship = {scale: F.scale, systems};
  const weapons = F.weapons.map(b => {
    const w = buildWeapon(b, ship);
    if (b.kind === "tractor") w.qualities = "Strength " + (b.strength + (has("High-Power Tractor Beam") ? 2 : 0));
    if (b.name) w.name = b.name;
    return w;
  });
  const traits = F.traits.concat(R ? [R.id === "survivor" ? "Survivor of " + (String(ch.x || "").trim() || "X") : R.name] : []);
  const special = talents
    .map(n => ({name: n, text: ""}))
    .concat(F.special.map(n => ({name: n, text: SF.specialRules[n] || ""})))
    .concat(R ? [{name: R.rule + " (" + R.name + ")", text: R.text + " (p. " + R.page + ")"}] : []);
  return {
    due,
    warn,
    frame: F,
    profile: P,
    ship: Object.assign(ship, {
      name: String(ch.name || "").trim() || "U.S.S. " + F.name,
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
      notes: F.name + " class, " + P.name + (ch.year ? ", built for " + ch.year : "") + ". Crew Support " + crewSupport + "."
    })
  };
}

// ---- values: a challenged value is crossed out and can't be used until it is rewritten at the end of the mission (Core p. 263)
const isChallenged = (c, v) => list(c && c.challenged).includes(v);
const usableValues = c => list(c && c.values).filter(v => !isChallenged(c, v));

// ---- maximum Stress (p. 277): Fitness, unless a species ability or talent says otherwise. Vulcans use Control (Mental
// Discipline, p. 113); others add a number or a department. rule() reads what one ability's text does to it.
const STRESS_ATTR = new RegExp("maximum stress (?:is based on|equals) (?:your )?(" + ATTR.join("|") + ")", "i"),
  STRESS_DEPT = new RegExp("maximum stress (?:also )?increases by (?:an amount equal to )?your (" + DEPT.join("|") + ") rating", "i");
function stressRule(text) {
  const t = String(text || "");
  if (!/maximum stress/i.test(t)) return null;
  const a = STRESS_ATTR.exec(t),
    d = STRESS_DEPT.exec(t),
    p = /maximum stress (?:also )?increases by (\d+)|maximum stress equals your \w+ ?\+ ?(\d+)|maximum stress \+(\d+)/i.exec(t);
  return {attr: a ? a[1].toLowerCase() : "", plus: p ? +(p[1] || p[2] || p[3]) : 0, dept: d ? d[1].toLowerCase() : ""};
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
function fatigueTask(c, attr, diff) {
  const on = isFatigued(c);
  return {on, diff: Math.max(0, +diff || 0) + (on ? 1 : 0), fails: on && !!attr && shutAttr(c) === attr, needPick: on && !shutAttr(c)};
}
// the reactive side of an opposed task sets the Difficulty with its successes; each hindrance takes 1 off (p. 256)
function defendSuccesses(succ, c, attr) {
  const f = fatigueTask(c, attr, 0);
  return f.fails ? 0 : Math.max(0, succ - (f.on ? 1 : 0));
}
// Dying: Defeated with a Deadly Injury; dies at the end of the scene without medical attention. Minor NPCs and supporting
// characters with no values are killed outright by a Deadly hit instead (p. 291), so they are never Dying.
const isDying = c =>
  !!c &&
  !!c.defeated &&
  c.kind !== "minor" &&
  c.kind !== "ship" &&
  !(c.kind === "support" && !c.stressMax) &&
  list(c.injuries).some(j => j.type === "Deadly");
// opposed attack lost (pp. 256 and 290): the defender gains 1 Momentum per success short, and may spend 2 to Counterattack
const oppGain = (diff, total) => Math.max(0, (+diff || 0) - (+total || 0));
// the GM's starting Threat for an adventure: 2 per player character present (p. 264)
const startingThreat = pcs => 2 * Math.max(0, pcs || 0);

// ---- which focus fits an attack or a defence (the GM can always change it; a focus applies when it fits, p. 254)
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
const inScope = (scope, s) => scope === "all" || (scope === "tng" && s.era === "tng") || (scope === "near" && s.era !== "other");
function campSpeciesOk(camp, s) {
  const sp = camp && camp.species;
  if (!sp || !s) return true;
  return list(sp.plus).includes(s.name) || (inScope(sp.scope, s) && !list(sp.minus).includes(s.name));
}
const campEnvOk = (camp, e) => !camp || !e || e.book !== "c24" || list(camp.homeworlds).includes(e.id);
const campCareerOk = (camp, c) => !camp || !c || c.book !== "c24" || camp.vigilante !== false;
// a historical career event (24th Century Campaign Guide p. 12): on in the campaign, already happened by its year, and the character old enough.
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
