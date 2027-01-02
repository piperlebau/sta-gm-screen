// Fast tests for the rules maths (src/common.js, src/rules.js, src/lifepath.js). No browser.
// Run after build.py: node tools/rules_test.js   (must print RULES OK). The builder's data is read from dist/builder.html, so the test checks what ships.
const fs = require("fs"),
  path = require("path"),
  vm = require("vm"),
  root = path.join(__dirname, "..");
const ctx = {
  crypto: globalThis.crypto,
  console,
  btoa,
  atob,
  document: {addEventListener() {}},
  esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c])
};
vm.createContext(ctx);
// every top-level name in the sources is exposed to the tests (no hand-kept list: it conflicted in every merge, 12-25).
// A second name in one const statement (const A = 1,\n  B = 2) isn't seen by the pattern: list it in EXTRA
const ABIL = JSON.parse(require("child_process").execFileSync("python3", [path.join(root, "tools/abil.py")], {encoding: "utf8", maxBuffer: 1 << 26})); // every ability, filled in
const SRC = ["common.js", "rules.js", "abilities.js", "gear.js", "lifepath.js", "inplay.js", "terms.js", "talentfx_more.js", "talentfx.js", "awards.js"],
  code = SRC.map(f => fs.readFileSync(path.join(root, "src", f), "utf8")).join("\n"),
  EXTRA = ["DEPT", "SCAR_KINDS", "TRAUMA_COMPLY"],
  names = [...new Set([...code.matchAll(/^(?:async )?function\s+([A-Za-z0-9_$]+)|^(?:const|let|class)\s+([A-Za-z0-9_$]+)/gm)].map(m => m[1] || m[2]).concat(EXTRA))];
vm.runInContext("const GEARLIST = " + fs.readFileSync(path.join(root, "data", "gearlist.json"), "utf8") + "; const NPC_RULES = " + JSON.stringify(ABIL.npcRules) + ";\n" + code + "\n;Object.assign(this, {" + names.join(", ") + "});", ctx);
const R = ctx;
const GEARLIST_OK = () => R.GEARLIST === undefined ? JSON.parse(fs.readFileSync(path.join(root, "data", "gearlist.json"), "utf8")).items.every(x => x.page > 0 && ["core", "tm"].includes(x.book) && ["item", "worn", "team", "trait"].includes(x.kind) && (x.kind !== "worn" || x.prot > 0)) : false;
let fails = 0,
  n = 0;
const check = (name, ok, info) => {
  n++;
  if (!ok) {
    fails++;
    console.log("FAIL " + name + (info === undefined ? "" : "  " + JSON.stringify(info)));
  }
};
const eq = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), {got, want});

// ---- dice
eq("a 1 is two successes without a focus", R.scoreDie(1, 10, 2, false), 2);
eq("with a focus, at or under the department is two", R.scoreDie(2, 10, 2, true), 2);
eq("without a focus, under the department is one", R.scoreDie(2, 10, 2, false), 1);
eq("at the target is one", R.scoreDie(10, 10, 2, false), 1);
eq("over the target is none", R.scoreDie(11, 10, 2, true), 0);
let t = R.rollTally({dice: [1, 20], target: 11, dept: 2, focus: true, assist: 5, at: 13, ad: 3, diff: 2, range: 1});
eq("roll: 1 and 20 with an assist", [t.lead, t.aS, t.total, t.comps, t.ok, t.mom], [2, 1, 3, 1, true, 1]);
t = R.rollTally({dice: [15, 18], target: 11, dept: 2, focus: false, assist: 1, at: 13, ad: 3, diff: 1, range: 1});
eq("the assist die needs a success from the main dice", [t.lead, t.aS, t.total, t.ok], [0, 2, 0, false]);
t = R.rollTally({dice: [19, 3], target: 11, dept: 2, focus: false, diff: 1, range: 2});
eq("complication range 2 counts a 19", t.comps, 1);
t = R.rollTally({dice: [15, 16, 3], target: 11, dept: 2, focus: false, diff: 1, range: 8});
eq("the complication range stops at 5: 16 counts, nothing lower (Core p. 258)", [R.MAX_RANGE, t.comps], [5, 1]);
eq("two characters assisting: the second costs 1 (Core p. 255)", R.extraAssists(false, 12, 11), 1);
eq("one character assisting is free", R.extraAssists(false, 12, 0), 0);
eq("the ship and one character: no cost (Core p. 178)", R.extraAssists(true, 12, 11), 0);
eq("Momentum is successes over the Difficulty", R.rollTally({dice: [1, 1, 5], target: 10, dept: 2, focus: false, diff: 2}).mom, 3);
eq("buying dice costs 1, then 2 more, then 3 more", R.BUY, [0, 1, 3, 6]);
let lo = 20,
  hi = 1;
for (let i = 0; i < 2000; i++) {
  const v = R.d20();
  lo = Math.min(lo, v);
  hi = Math.max(hi, v);
}
eq("d20 rolls 1 to 20", [lo, hi], [1, 20]);

// ---- ships: the formulas against every book ship
eq("Weapons and Structure bonus table", [6, 7, 8, 9, 10, 11, 12, 13, 14].map(R.structBonus), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
const BOOK = ABIL.ships;
for (const s of BOOK) {
  // the Aquarius escort's printed Shields, Resistance and damage are each 1 over its printed systems (book-issues B38):
  // used as printed (R94)
  if (s.id === "aquarius-escort") {
    eq("Aquarius escort: as printed (Game Toolkit p. 23)", [s.shields, s.resistance, s.weapons.map(w => w.damage)], [13, 2, [5, 7, 6]]);
    eq("Aquarius escort: one over the formulas, as book-issues B38 says", [R.shipShields(s), R.shipResistance(s)], [12, 1]);
    continue;
  }
  // the book's stat blocks are used as printed (ruling R94): the printed numbers are the bare formulas, talents not added
  eq(s.name + ": shields = Structure + Scale + Security, as printed", R.shipShields(s), s.shields);
  eq(s.name + ": Resistance = half Scale, rounded up, + Structure bonus, as printed", R.shipResistance(s), s.resistance);
  for (const w of s.weapons) {
    // printed figures that differ from the formula (book-issues B08: the D'Deridex keeps its Scale 6 weapons at Scale 7)
    const PRINTED = {"D'Deridex-class Warbird Disruptor Banks": 9, "D'Deridex-class Warbird Tractor Beam": "Strength 5"};
    if (PRINTED[s.name + " " + w.name] != null) {
      eq(s.name + " " + w.name + ": as printed (p. 365)", /tractor/i.test(w.type) ? w.qualities : w.damage, PRINTED[s.name + " " + w.name]);
      continue;
    }
    if (/tractor/i.test(w.type)) {
      eq(s.name + " " + w.name + ": tractor Strength is Scale - 1", w.qualities, "Strength " + (s.scale - 1));
      continue;
    }
    // small craft weapons are given whole in their entries (Core p. 234: the runabout's micro-torpedoes are in no table)
    if (R.isSmallCraft(s) && /torpedo/i.test(w.type)) continue;
    const torp = /torpedo/i.test(w.type),
      tt = torp ? R.TORP_T.find(x => w.name.startsWith(x[0])) : null;
    const et = torp
        ? null
        : R.ENERGY_T.slice()
            .sort((a, b) => b[0].length - a[0].length)
            .find(x => w.name.replace(/ Beam/, "").startsWith(x[0].replace(/ Beam/, ""))),
      mt = torp ? null : R.MOUNT_T.find(x => new RegExp(x[0].replace(/s$/, ""), "i").test(w.name));
    check(s.name + " " + w.name + ": found in the weapon tables", torp ? !!tt : !!(et && mt), w.name);
    if (torp && tt) eq(s.name + " " + w.name + ": damage = torpedo + Weapons bonus", w.damage, tt[2] + R.structBonus(s.systems.weapons));
    if (!torp && et && mt)
      eq(s.name + " " + w.name + ": damage = Scale + mount + Weapons bonus", w.damage, s.scale + mt[2] + R.structBonus(s.systems.weapons));
  }
}
check("Reroute Power: no benefit for a small craft, only enabling (p. 232; ruling R96)", R.rerouteBonus({rerouted: ["weapons"], traits: []}, "weapons") && !R.rerouteBonus({rerouted: ["weapons"], traits: ["Small Craft"]}, "weapons"));
const ship = o =>
  Object.assign({kind: "ship", side: "crew", scale: 4, resistance: 3, shields: 14, shieldsMax: 14, breaches: {}, reserve: true}, o);
const rolls =
  (...v) =>
  () =>
    v.shift();
let c = ship(),
  r = R.shipHit(c, {dmg: 6});
eq("hit: damage less Resistance comes off the shields", [r.d, c.shields, r.shaken, r.breaches], [3, 11, 0, 0]);
// an NPC ship is defeated past half its Scale on one system, or past its Scale in all (Core p. 348); a players' ship isn't
c = ship({side: "gm", shields: 0, breaches: {sensors: 2}});
R.shipHit(c, {dmg: 4, sys: "sensors"});
eq("NPC ship: 3 breaches on one system of a Scale 4 ship defeats it", c.defeated, true);
c = ship({side: "gm", shields: 0, breaches: {sensors: 1}});
R.shipHit(c, {dmg: 4, sys: "sensors"});
eq("NPC ship: 2 on one system of Scale 4 is destroyed, not yet defeated", !!c.defeated, false);
c = ship({side: "gm", scale: 3, shields: 0, breaches: {sensors: 1, engines: 1, weapons: 1}});
R.shipHit(c, {dmg: 4, sys: "structure"});
eq("NPC ship: more breaches than its Scale defeats it", c.defeated, true);
c = ship({shields: 0, breaches: {sensors: 2}});
R.shipHit(c, {dmg: 4, sys: "sensors"});
eq("players' ship: not marked defeated by the NPC rule", !!c.defeated, false);
// station effects until the taker's next turn (Core pp. 302 and 305)
c = ship({conds: ["evasive", "mod", "brace"], condBy: {evasive: "helm", mod: "tac"}, condRound: {evasive: 1, mod: 2}});
eq("the helm's next turn (round 2) ends their Evasive Action, not the other station's", R.condsEnding(c, "helm", 2), ["evasive"]);
eq("taken this round: it stays", R.condsEnding(c, "tac", 2), []);
c = ship({side: "gm", conds: ["pattern"], condRound: {pattern: 1}});
eq("an NPC ship's own effect ends at its next turn", R.condsEnding(c, "", 2), ["pattern"]);
// Glancing Impact (Core p. 158; ruling R42): from taking Evasive Action, while its effect lasts
c = ship({conds: ["evasive"], condRound: {evasive: 2}});
eq("Glancing Impact: +2 Resistance once Evasive Action is taken, with the talent only", [R.glanceOn(c, true), R.glanceOn(c, false), R.glanceOn(ship(), true)], [true, false, false]);
c = ship();
r = R.shipHit(c, {dmg: 2});
eq("hit: never below 1", [r.d, c.shields], [1, 13]);
c = ship();
r = R.shipHit(c, {dmg: 8, pierce: true});
eq("hit: Piercing ignores Resistance", [r.d, c.shields], [8, 6]);
c = ship();
r = R.shipHit(c, {dmg: 8, res: 2});
eq("hit: modulated shields add Resistance", r.d, 3);
c = ship();
r = R.shipHit(c, {dmg: 10});
eq("hit: exactly half is not below half", [c.shields, r.shaken, r.breaches, c.shakenPending], [7, 0, 0, undefined]);
c = ship({shields: 8});
r = R.shipHit(c, {dmg: 5});
eq("hit: crossing half shakes the players' ship (choice pending)", [c.shields, r.shaken, c.shakenPending], [6, 1, 1]);
c = ship({side: "gm", shields: 8});
r = R.shipHit(c, {dmg: 5});
eq("hit: an NPC ship braces instead", [r.shaken, c.conds], [1, ["brace"]]);
c = ship();
r = R.shipHit(c, {dmg: 14}, rolls(12));
eq(
  "hit: crossing half and a quarter at once is shaken plus a breach",
  [c.shields, r.shaken, r.breaches, c.breaches],
  [3, 1, 1, {structure: 1}]
);
c = ship({shields: 4});
r = R.shipHit(c, {dmg: 10}, rolls(4));
eq("hit: reaching 0 is a breach (and crossing a quarter shakes)", [c.shields, r.shaken, r.breaches, c.breaches], [0, 1, 1, {engines: 1}]);
c = ship({shields: 0});
r = R.shipHit(c, {dmg: 4}, rolls(19));
eq("hit: shields already down is a breach", [c.shields, r.breaches, c.breaches], [0, 1, {weapons: 1}]);
c = ship({shields: 8});
r = R.shipHit(c, {dmg: 5, depleting: true});
eq("hit: Depleting never shakes", [r.shaken, c.shakenPending], [0, undefined]);
const hy = {left: true};
c = ship({shields: 0});
R.shipHit(c, {dmg: 4, hy}, rolls(12));
R.shipHit(c, {dmg: 4, hy}, rolls(12));
eq("hit: High Yield adds one breach, once per attack", c.breaches, {structure: 3});
c = ship({shields: 0});
r = R.shipHit(c, {dmg: 4, sys: "sensors"});
eq("hit: Targeting Solution picks the system", c.breaches, {sensors: 1});
c = ship({shields: 0, breaches: {sensors: 1}});
r = R.shipHit(c, {dmg: 4, sys: "sensors"});
check("hit: breaches equal to half the Scale destroy a system", r.out.join(" ").includes("Sensors is destroyed"));
c = ship({shields: 0, breaches: {sensors: 2, engines: 2}});
r = R.shipHit(c, {dmg: 4, sys: "weapons"});
check("hit: more breaches than the Scale is critical damage", r.out.join(" ").includes("Critical damage") && !c.defeated);
r = R.shipHit(c, {dmg: 4, sys: "weapons"});
check("hit: one more breach after critical damage destroys the ship", c.defeated === true);
eq("system hit table", [1, 2, 3, 6, 7, 9, 10, 17, 18, 20].map(R.SYSHIT), [
  "communications",
  "computers",
  "engines",
  "engines",
  "sensors",
  "sensors",
  "structure",
  "structure",
  "weapons",
  "weapons"
]);

// ---- weapons and spends
const S49 = {scale: 4, systems: {weapons: 9}};
let w = R.buildWeapon({kind: "energy", t: "Phaser", m: "Arrays"}, S49);
eq(
  "built phaser arrays at Scale 4, Weapons 9",
  [w.name, w.range, w.damage, w.qualities],
  ["Phaser Arrays", "Medium", 6, "Versatile 2, Area or Spread"]
);
eq(
  "built spinal lance",
  [
    R.buildWeapon({kind: "energy", t: "Disruptor", m: "Spinal Lance"}, S49).damage,
    R.buildWeapon({kind: "energy", t: "Disruptor", m: "Spinal Lance"}, S49).qualities
  ],
  [9, "Intense, Cumbersome"]
);
eq(
  "built photon torpedoes",
  [R.buildWeapon({kind: "torpedo", t: "Photon"}, S49).damage, R.buildWeapon({kind: "torpedo", t: "Photon"}, S49).range],
  [5, "Long"]
);
eq("built tractor beam", R.buildWeapon({kind: "tractor"}, S49).qualities, "Strength 3");
const bookPhaser = {name: "Phaser Banks", type: "Energy", damage: 6},
  bookTorp = {name: "Photon Torpedoes", type: "Torpedo", damage: 4};
const o = {scale: 4, systems: {weapons: 7}},
  nw = {scale: 5, systems: {weapons: 11}};
eq("refit: energy moves with Scale and the Weapons bonus", R.refitWeapon(bookPhaser, o, nw).damage, 6 + 1 + 2);
eq("refit: torpedoes move with the Weapons bonus only", R.refitWeapon(bookTorp, o, nw).damage, 4 + 2);
eq(
  "weapons without a type get one from the name",
  ["Old torpedoes", "Tractor beam", "Phaser banks"].map(name => R.wType({name})),
  ["Torpedo", "Tractor Beam", "Energy"]
);
eq(
  "qualities split and match",
  [R.hasQ(R.wQual({qualities: "Versatile 2, Area or Spread"}), "Versatile"), R.versOf(["Versatile 2"]), R.hasQ(["Area or Spread"], "Area")],
  [true, 2, false]
);
eq("Area or Spread becomes the chosen one", R.fireQuals({qualities: "Versatile 2, Area or Spread"}, false, "Spread"), [
  "Versatile 2",
  "Spread"
]);
eq("a salvo adds Area or Spread", R.fireQuals({qualities: "High Yield"}, true, "Area"), ["High Yield", "Area"]);
eq("extra damage costs", [R.dmgCost(["Intense"]), R.dmgCost(["Depleting"]), R.dmgCost(["Versatile 2"])], [1, 1, 2]);
eq("Devastating Attack costs", [R.devCostOf(["Spread"]), R.devCostOf([])], [1, 2]);
let sp = R.spendTotals({dmg: 6, mom: 3, vers: 2, cost: 2, devCost: 1, add: 2, dev: 1});
eq("spends: all Momentum used", [sp.avail, sp.spent, sp.left, sp.keep, sp.total], [5, 5, 0, 0, 8]);
sp = R.spendTotals({dmg: 6, mom: 1, vers: 2, cost: 2, devCost: 2, add: 0, per: 1});
eq("spends: bonus Momentum goes first and isn't saved", [sp.left, sp.keep], [2, 1]);
eq("spends: complications take damage off, never below 1", R.spendTotals({dmg: 2, mom: 0, cost: 2, devCost: 2, cut: 3}).total, 1);
eq("spends: overspending shows as negative", R.spendTotals({dmg: 6, mom: 1, cost: 2, devCost: 2, add: 1}).left, -1);

// ---- campaign settings
const camp = {
  v: 1,
  year: 2370,
  minAge: 18,
  species: {scope: "tng", plus: ["Kelpien"], minus: ["Vorta"]},
  homeworlds: ["bajor"],
  vigilante: false,
  history: true
};
eq(
  "species: in scope, added, removed, out of scope",
  [
    {name: "Human", eraFrom: "ent"},
    {name: "Kelpien", eraFrom: "c23"},
    {name: "Vorta", eraFrom: "tng"},
    {name: "Xahean", eraFrom: "late24"}
  ].map(s => R.campSpeciesOk(camp, s)),
  [true, true, false, false]
);
eq("species: no campaign allows all", R.campSpeciesOk(null, {name: "Xahean", eraFrom: "late24"}), true);
// the scopes read the era a species is first seen; seen earlier stays seen later (ruling R155). "tng" and "near" are the
// settings saved before the era setting; "era" follows the campaign's era (R154)
const SP5 = ["ent", "tng", "late24", "c32", ""].map(e => ({eraFrom: e}));
eq(
  "scopes",
  ["all", "tng", "near"].map(sc => SP5.map(s => R.inScope(sc, s))),
  [
    [true, true, true, true, true],
    [true, true, false, false, false],
    [true, true, true, false, false]
  ]
);
eq("scope by the campaign's era: up to the 23rd century, and with no era every species seen on screen",
  [SP5.map(s => R.inScope("era", s, {era: "c23"})), SP5.map(s => R.inScope("era", s, {year: 2390})), SP5.map(s => R.inScope("era", s, {}))],
  [[true, false, false, false, false], [true, true, true, false, false], [true, true, true, true, false]]);
eq("eras: a year's era, an era picked over its year, typical years",
  [R.eraOfYear(2265), R.eraOfYear(3190), R.eraOfYear(0), R.campEra({year: 2381}), R.campEra({era: "tng", year: 2390}), R.CAMP_ERAS.map(e => e.year)],
  ["c23", "c32", "", "late24", "tng", [2155, 2265, 2371, 2381, 2401, 3190]]);
eq(
  "homeworlds and careers from the guide",
  [
    R.campEnvOk(camp, {id: "bajor", book: "c24"}),
    R.campEnvOk(camp, {id: "ferenginar", book: "c24"}),
    R.campEnvOk(camp, {id: "homeworld"}),
    R.campCareerOk(camp, {id: "vigilante", book: "c24"})
  ],
  [true, false, true, false]
);
const wolf = {start: 2367, end: 2367},
  war = {start: 2373, end: 2375},
  bajor = {start: 2319, end: 2369};
eq("event: not happened yet", R.campEventStatus(camp, war, "30").code, "future");
eq("event: too young", [R.campEventStatus(camp, wolf, "20").code, R.campEventStatus(camp, wolf, "20").at], ["young", 17]);
eq("event: old enough", [R.campEventStatus(camp, wolf, "30").ok, R.campEventStatus(camp, wolf, "30").at], [true, 27]);
eq("event: a long event counts its end", R.campEventStatus(camp, bajor, "20").at, 19);
eq("event: no age yet, no verdict", R.campEventStatus(camp, wolf, "").ok, true);
eq("event: historical events off", R.campEventStatus(Object.assign({}, camp, {history: false}), wolf, "30").code, "off");
eq("event: core events are never limited", R.campEventStatus(camp, {id: "x"}, "5").ok, true);

// ---- Lifepath: a whole character from the data the builder ships
const B = fs.readFileSync(path.join(root, "dist/builder.html"), "utf8"),
  grab = k => JSON.parse(B.match(new RegExp("^const " + k + " = (.*);$", "m"))[1]);
const L = R.makeLifepath(grab("LP"), grab("SPECIES")),
  LP = grab("LP");
const draft = () => ({
  species: {id: "human", pick: ["control", "insight", "reason"]},
  env: {id: "homeworld", attr: "control", dept: LP.environments.find(e => e.id === "homeworld").dept[0]},
  upb: {id: LP.upbringings[0].id, mode: "accept", dept: LP.upbringings[0].dept[0], focus: "Astronomy"},
  car: (() => {
    const k = LP.careers.find(x => !x.book && !x.attrNeed && !x.cap4);
    return {
      id: k.id,
      attrs: {daring: 2, fitness: 1},
      major: k.major[0],
      minors: L.D.filter(x => x !== k.major[0]).slice(0, 2),
      focuses: ["Diplomacy", "Composure", "Starship Tactics"]
    };
  })(),
  exp: {id: "experienced"},
  ev: LP.careerEvents
    .filter(e => e.roll)
    .slice(0, 2)
    .map((E, i) => ({
      id: E.id,
      attr: Array.isArray(E.attr) ? E.attr[0] : E.attr === "any" ? "presence" : E.attr,
      dept: Array.isArray(E.dept) ? E.dept[0] : E.dept === "any" ? "science" : E.dept,
      focus: "Focus " + i
    })),
  fin: {name: "Test", plusA: ["fitness", "presence"], plusD: ["medicine", "science"], talents: [], focuses: ["Extra"], moveA: [], moveD: []}
});
let dd = draft(),
  rr = L.derive(dd, null);
dd.fin.talents = Array.from({length: rr.talentNeed}, (_, i) => "Talent " + i);
for (let k = 0; k < 3; k++) {
  rr = L.derive(dd, null);
  if (rr.fixA.points) dd.fin.moveA = L.A.filter(a => rr.preAt[a] < rr.aMax - 1).slice(0, rr.fixA.points);
  if (rr.fixD.points) dd.fin.moveD = L.D.filter(x => rr.preDp[x] < rr.dMax - 1).slice(0, rr.fixD.points);
}
rr = L.derive(dd, null);
eq("Lifepath: a complete draft has no issues", rr.issues, {});
eq("Lifepath: totals match the book's final check", [rr.totA, rr.totD], [L.F.attrTotal, L.F.deptTotal]);
check(
  "Lifepath: within the limits, one at most at the cap",
  L.A.every(a => rr.at[a] <= rr.aMax) && L.A.filter(a => rr.at[a] === rr.aMax).length <= 1 && L.D.every(x => rr.dp[x] <= rr.dMax),
  {at: rr.at, dp: rr.dp}
);
eq("Lifepath: Stress is Fitness", rr.stress, rr.at.fitness);
{
  // a Vulcan's maximum Stress is Control (Mental Discipline, p. 113); a talent such as Tough adds to it
  const vd = JSON.parse(JSON.stringify(dd));
  vd.species = {id: "vulcan", pick: []};
  const LT = R.makeLifepath(grab("LP"), grab("SPECIES"), grab("TALENTS")),
    vr = LT.derive(vd, null);
  eq(
    "Lifepath: a Vulcan's Stress is Control",
    [vr.stress, vr.stressFrom, vr.at.control !== vr.at.fitness],
    [vr.at.control, "control", true]
  );
  vd.fin.talents = ["Tough"].concat(vd.fin.talents.slice(1));
  eq("Lifepath: Tough adds 2", LT.derive(vd, null).stress, vr.at.control + 2);
}
check(
  "Lifepath: where each point came from is recorded",
  rr.src.at.control.some(x => /Human/.test(x))
);
{
  // a Betazoid picks Telepathy or Empathy free in the species step (Core p. 103, ruling R66); a Medusan gets both its talents
  const bz = JSON.parse(JSON.stringify(dd));
  bz.species = {id: "betazoid", pick: []};
  const b0 = L.derive(bz, null);
  bz.species.tele = "Empathy";
  const b1 = L.derive(bz, null),
    md = Object.assign(JSON.parse(JSON.stringify(dd)), {species: {id: (grab("SPECIES").find(s => s.name === "Medusan") || {}).id, pick: []}});
  eq("Lifepath: a Betazoid must pick Telepathy or Empathy, free; a Medusan has Telepathy and Telepathic Projection",
    [(b0.issues.species || []).some(x => /Telepathy or Empathy/.test(x)), b1.issues.species || [], b1.spTalents, b1.talentNeed === rr.talentNeed, L.derive(md, null).spTalents],
    [true, [], ["Empathy"], true, ["Telepathy", "Telepathic Projection"]]);
}
let bad = draft();
bad.car.attrs = {daring: 3};
check(
  "Lifepath: career points must be +1/+1/+1 or +2/+1",
  (L.derive(bad, null).issues.car || []).some(x => /Spend 3 attribute points/.test(x))
);
bad = draft();
bad.species.pick = ["control"];
check(
  "Lifepath: species picks are counted",
  (L.derive(bad, null).issues.species || []).some(x => /2 more attributes/.test(x))
);
check(
  "Lifepath: a campaign can rule out a species",
  (L.derive(draft(), {v: 1, species: {scope: "all", plus: [], minus: ["Human"]}}).issues.species || []).some(x =>
    /isn't in your GM's campaign/.test(x)
  )
);
const wd = draft();
wd.ev[0] = {id: "battle-of-wolf-359", attr: "reason", dept: "engineering", focus: "Engineering"};
wd.fin.age = "20";
check(
  "Lifepath: a campaign checks the age at an event",
  (L.derive(wd, {v: 1, year: 2370, minAge: 18, history: true}).issues.ev || []).some(x => /your character was 17/.test(x))
);
eq("Lifepath: limits cut over-cap points, then all but the kept one at the cap", L.limits({a: 13, b: 12, c: 9}, 12, "b"), {
  cut: {a: 2},
  points: 2,
  atMax: ["a", "b"]
});
eq("Lifepath: limits keep the chosen one", L.limits({a: 12, b: 12, c: 9}, 12, "b"), {cut: {a: 1}, points: 1, atMax: ["a", "b"]});
{
  // a civilian career's optional move (Core pp. 125 and 126) can't involve a department the step raised
  const sw = draft();
  sw.car.swapFrom = sw.car.major;
  sw.car.swapTo = L.D.find(x => x !== sw.car.major && !sw.car.minors.includes(x));
  check("Lifepath: a civilian's moved point can't come from a department the career raised", (L.derive(sw, null).issues.car || []).some(x => /optional move/.test(x)), L.derive(sw, null).issues);
}
eq(
  "Focuses at creation: Breadth of Study +2, Visit Every Star +1, Ship's Doctor +2; a focus for the rest of an adventure doesn't count (Core pp. 105, 132, 137, 143, 154, 159)",
  [
    R.extraFocuses(["You may choose two additional focuses."]),
    R.extraFocuses([L.spOf("denobulan").ability.text]),
    R.extraFocuses([grab("TALENTS").find(t => t.name === "Visit Every Star").text]),
    R.extraFocuses([LP.roles.find(x => x.id === "ships-doctor").benefit]),
    R.extraFocuses([grab("TALENTS").find(t => t.name === "Joined").text, grab("TALENTS").find(t => t.name === "Walking Encyclopedia").text]),
    R.extraFocuses([L.spOf("human").ability.text, "", null])
  ],
  [2, 2, 1, 2, 0, 0]
);
{
  const LT2 = R.makeLifepath(grab("LP"), grab("SPECIES"), grab("TALENTS")),
    den = Object.assign(draft(), {species: {id: "denobulan", pick: []}});
  den.fin.talents = ["Visit Every Star"];
  eq("Lifepath: a Denobulan with Visit Every Star finishes with 9 focuses", LT2.derive(den, null).focusNeed, 9);
  den.fin.role = "ships-doctor";
  eq("Lifepath: the Ship's Doctor's two focuses come on top (R61)", LT2.derive(den, null).focusNeed, 11);
  const ctx = {A: L.A, D: L.D, F: LP.final, species: L.spOf("denobulan"), spBonus: L.spBonus, spAttrs: L.spAttrs, roles: LP.roles, talents: grab("TALENTS")};
  eq("Creation in Play: a Denobulan Ship's Doctor has 10 focuses open", R.cipDerive({role: "ships-doctor"}, ctx).open.focuses, 10);
}
{
  // a milestone trains a supporting character up to 4 talents; their species ability doesn't count (Core p. 167)
  const s3 = {kind: "support", special: [{name: "Brak'lul", ability: true}, {name: "Tough"}, {name: "Bold"}, {name: "Dauntless"}]};
  const r1 = R.devChange(s3, {what: "talent", text: "Studious"}, "train"),
    r2 = R.devChange(s3, {what: "talent", text: "Cautious"}, "train");
  eq("milestone training: a 4th talent beside the species ability, then no more", [r1.ok, r2.ok, R.supTalents(s3).length], [true, false, 4]);
}
{
  const nov = {special: [{name: "Untapped Potential"}], attributes: {daring: 11}, departments: {conn: 4}};
  eq("an arc can't take a character with Untapped Potential past 11 or 4 (Core pp. 127, 169)", [R.devChange(nov, {what: "attr", up: "daring"}, "arc").ok, R.devChange(nov, {what: "dept", up: "conn"}, "arc").ok], [false, false]);
}
{
  // Mental Discipline (Core p. 113), Kolinahr (p. 154), Superior Metabolism (Species Sourcebook p. 102), Stress (pp. 277, 278)
  const vul = {kind: "pc", stress: 3, stressMax: 9, special: []},
    kol = {kind: "pc", stress: 8, stressMax: 9, special: [{name: "Kolinahr"}]},
    sau = {kind: "pc", stress: 0, stressMax: 10, special: []};
  eq("shrug-offs: a Vulcan resists emotions, a Saurian shrugs off toxins, a Human neither", [R.shrugsOf(vul, "Vulcan").join(), R.shrugsOf(sau, "Saurian").join(), R.shrugsOf(sau, "Human").join()], ["emotion", "toxin", ""]);
  {
    // Sturdy (Core p. 111): a Tellarite takes 1 Stress to ignore a physical complication
    const tel = {stress: 2, stressMax: 10, special: []};
    eq("Sturdy: a Tellarite's shrug-off, 1 Stress", [R.shrugsOf(tel, "Tellarite").join(), R.shrugStress(tel, "hinder").stress], ["hinder", 3]);
  }
  eq("Mental Discipline costs 2 Stress, 1 with Kolinahr", [R.shrugStress(vul, "emotion").stress, R.shrugStress(kol, "emotion").stress], [5, 9]);
  const over = R.shrugStress(Object.assign({}, vul, {stress: 8}), "emotion");
  eq("past the maximum: the track fills and a complication follows (p. 277)", [over.stress, over.comp], [9, true]);
  eq("Fatigued: no more Stress (p. 278); a toxin's Stress is picked, 1 to 5", [R.shrugStress(Object.assign({}, vul, {stress: 9}), "emotion").ok, R.shrugStress(sau, "toxin", 3).stress, R.shrugStress(sau, "toxin", 0).cost], [false, 3, 1]);
  eq("Fatigued: emotional traits +1 Potency for a Vulcan, not with Kolinahr", [R.emotionPotency(Object.assign({}, vul, {stress: 9}), "Vulcan"), R.emotionPotency(Object.assign({}, kol, {stress: 9}), "Vulcan")], [true, false]);
}
eq("Lifepath: Untapped Potential lowers the ceiling only, several may stay at 11 (the owner's ruling, p. 127)", L.limits({a: 12, b: 11, c: 11}, 11, "", false), {cut: {a: 1}, points: 1, atMax: ["a", "b", "c"]});eq(
  "Lifepath: species bonuses",
  [L.spBonus({attributes: "Any three attributes"}).choose, L.spBonus({attributes: "+1 Control, Fitness, Presence"}).fixed.length],
  [3, 3]
);

// ---- share codes and the glossary
const sample = {kind: "sta2e-character", name: "Ševa ch'Thane ⭐", focuses: ["Warp theory"]};
eq("codes: a character code round-trips, accents and all", R.unpackCode("STA2E:", R.packCode("STA2E:", sample)), sample);
eq(
  "codes: spaces and line breaks in a pasted code are fine",
  R.unpackCode("STA2E:", R.packCode("STA2E:", sample).replace(/(.{20})/g, "$1\n ")),
  sample
);
eq("codes: the wrong prefix is refused", R.unpackCode("STA2E-CAMPAIGN:", R.packCode("STA2E:", sample)), null);
eq("codes: garbage is refused", R.unpackCode("STA2E:", "STA2E:not-a-code!!"), null);
const quals = new Set();
[R.ENERGY_T, R.MOUNT_T, R.TORP_T].forEach(T =>
  T.forEach(row => R.wQual({qualities: row[row.length - 1]}).forEach(q => R.qName(q).forEach(n => quals.add(n))))
);
BOOK.forEach(sh =>
  sh.weapons.forEach(w =>
    R.wQual(w)
      .filter(q => !/^strength/i.test(q))
      .forEach(q => R.qName(q).forEach(n => quals.add(n)))
  )
);
check(
  "glossary: every weapon quality in the tables and book ships is explained",
  [...quals].every(n => R.QUALITY[n]),
  [...quals].filter(n => !R.QUALITY[n])
);
check("glossary: tap-to-explain keys are unique", new Set(R.TERMS.map(t => t[0])).size === R.TERMS.length);
const tf = R.termify("Shaken <b>twice</b>: shaken again, 1 breach and Piercing.");
check(
  "glossary: termify marks the first use only and escapes the rest",
  (tf.match(/data-term="shaken"/g) || []).length === 1 &&
    tf.includes("&lt;b&gt;") &&
    tf.includes('data-term="breach"') &&
    tf.includes('data-term="piercing"'),
  tf
);

// ---- safe screen text
const who = '<img src=x onerror="alert(1)">';
eq("html: values are escaped", String(R.html`<b>${who}</b>`), "<b>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</b>");
eq(
  "html: nested html and raw go in as they are",
  String(R.html`<p>${R.html`<i>${"a&b"}</i>`}${R.raw("<br>")}</p>`),
  "<p><i>a&amp;b</i><br></p>"
);
eq("html: arrays are joined", String(R.html`<ul>${["x", "y"].map(v => R.html`<li>${v}</li>`)}</ul>`), "<ul><li>x</li><li>y</li></ul>");
eq(
  "html: null, undefined and false give nothing; 0 and empty strings are kept as text",
  String(R.html`[${null}${undefined}${false}${0}${""}]`),
  "[0]"
);
eq(
  "html: line breaks and their indentation are dropped, spaces kept",
  String(R.html`<p>a
    b ${"c"}
  </p>`),
  "<p>ab c</p>"
);
check(
  "html: works where strings do",
  "x" + R.html`<b>y</b>` === "x<b>y</b>" && [R.html`<i>1</i>`, R.html`<i>2</i>`].join("") === "<i>1</i><i>2</i>"
);

// ---- values (Core p. 263): a challenged value is crossed out until rewritten
{
  const c = {values: ["A", "B"], challenged: ["B"]};
  check("values: a challenged value is not usable", R.usableValues(c).join() === "A" && R.isChallenged(c, "B") && !R.isChallenged(c, "A"));
  check("values: no marks, all usable; nothing, nothing", R.usableValues({values: ["A"]}).join() === "A" && R.usableValues(null).length === 0);
}

// ---- playtest fixes 2026-11-20: Stress maximum, Fatigued, Dying, opposed attacks, starting Threat, focus for an attack
{
  const sp = ABIL.species["species_core.json"],
    vul = sp.find(s => s.name === "Vulcan").ability.text,
    at = {control: 10, daring: 8, fitness: 9, insight: 9, presence: 8, reason: 12},
    dp = {command: 1, conn: 2, engineering: 2, medicine: 3, science: 5, security: 3};
  eq(
    "stress: Vulcan Mental Discipline uses Control (p. 113)",
    [R.stressAttr([vul]), R.stressMaxOf({attributes: at}, [vul])],
    ["control", 10]
  );
  eq("stress: no special rule is Fitness", R.stressMaxOf({attributes: at}, []), 9);
  eq(
    "stress: +2 from Tough, + Security from a talent",
    R.stressMaxOf({attributes: at, departments: dp}, [
      "Your maximum Stress increases by 2.",
      "Your maximum Stress increases by an amount equal to your Security rating."
    ]),
    14
  );
  eq(
    "stress: 'equals your Fitness +3'",
    R.stressMaxOf({attributes: at}, ["You have +1 Protection against Stun Attacks, and your maximum Stress equals your Fitness +3."]),
    12
  );
  eq("stress: text about something else is ignored", R.stressRule("Recover 2 Stress when you rest."), null);
  {
    const borg = {kind: "pc", stress: 10, stressMax: 10, shut: "daring", shut2: "reason", special: [{name: "Cortical Node", implant: true}, {name: "Exo-Plating", implant: true}], attributes: {}};
    eq("Borg implants (Species p. 77): Cortical Node shuts two attributes; Exo-Plating +1 Protection, Cortical Node +1 against Stun", [R.shutCount(borg), R.shutAttrs(borg), R.fatigueTask(borg, "reason", 1).fails, R.implantsOf(borg).length, R.crewProtection(borg, 0, "Human", false), R.crewProtection(borg, 0, "Human", true)], [2, ["daring", "reason"], true, 2, 1, 2]);
    eq("without Cortical Node only one attribute shuts down", R.shutAttrs(Object.assign({}, borg, {special: []})), ["daring"]);
  }
  eq("choices recorded: Multi-Discipline's extra role (p. 157), Adaptable Energy Weapons' type (p. 218)", [R.talentWithChoice("Multi-Discipline", "Chief Engineer"), R.shipTalentNamed("Adaptable Energy Weapons", {adaptableenergyweapons: "Phased Polaron Beam"})], ["Multi-Discipline (Chief Engineer)", "Adaptable Energy Weapons (Phased Polaron Beam)"]);
  eq("ship talent year: refused before it, allowed with the GM's exception (p. 218)", [R.shipTalentReq("2368 or later", {}, 2364).ok, R.shipTalentReq("2368 or later", {}, 2364, true).ok, !!R.shipTalentReq("2368 or later", {}, 2364, true).gm], [false, true, true]);
  eq("standard issue from talents and species: Warrior's Spirit, The Ushaan, Terran, Piratical Understanding", [R.startingGear({role: "", rank: "", major: "", starfleet: false, talents: ["Warrior's Spirit"]}).weapons, R.startingGear({talents: ["Warrior's Spirit"], batleth: true}).weapons, R.startingGear({species: "Terran"}).weapons, R.startingGear({talents: ["Piratical Understanding"]}).gear.std.includes("multikey")], [["Blade"], ["Heavy blade (bat'leth)"], ["Knife or dagger"], true]);
  eq("a variant meets its original species' talent requirement (Blue Orion as Orion, Species p. 8)", [R.talentReq("Orion, or gamemaster's permission", {species: "Blue Orion", also: ["Orion"]}).ok, R.talentReq("Orion, or gamemaster's permission", {species: "Blue Orion"}).ok], [true, false]);
  eq("stress: Resolute, Paranoia, Calm Under Pressure, Cold-Blooded Supremacy (full check 12-24)",
    [R.stressRule("Add your Command rating to your maximum Stress."), R.stressRule("Add your Security rating to your maximum Stress."), R.stressRule("Your maximum Stress uses Control in place of Fitness."), R.stressRule("Your maximum Stress goes up by 3.")].map(r => [r.attr, r.plus, r.dept].join("/")),
    ["/0/command", "/0/security", "control/0/", "/3/"]);
  const tir = {kind: "pc", stress: 9, stressMax: 9, shut: "daring"};
  check(
    "fatigued at maximum Stress, not below",
    R.isFatigued(tir) && !R.isFatigued({kind: "pc", stress: 8, stressMax: 9}) && !R.isFatigued({kind: "notable", stress: 9, stressMax: 9})
  );
  eq(
    "fatigued: +1 Difficulty; the shut-down attribute fails (p. 278)",
    [R.fatigueTask(tir, "reason", 2), R.fatigueTask(tir, "daring", 1).fails],
    [{on: true, diff: 3, fails: false, needPick: false}, true]
  );
  eq(
    "fatigued with no attribute picked yet asks for one",
    R.fatigueTask({kind: "pc", stress: 9, stressMax: 9}, "reason", 1).needPick,
    true
  );
  eq(
    "not fatigued: nothing changes, and an old pick no longer counts",
    [
      R.fatigueTask({kind: "pc", stress: 2, stressMax: 9, shut: "daring"}, "daring", 1),
      R.shutAttr({kind: "pc", stress: 2, stressMax: 9, shut: "daring"})
    ],
    [{on: false, diff: 1, fails: false, needPick: false}, ""]
  );
  eq(
    "defending while fatigued sets 1 less; with the shut-down attribute, none (p. 256)",
    [R.defendSuccesses(3, tir, "control"), R.defendSuccesses(3, tir, "daring"), R.defendSuccesses(2, {kind: "pc"}, "daring")],
    [2, 0, 2]
  );
  const dead = {kind: "pc", defeated: true, injuries: [{type: "Deadly", sev: 4}]};
  check("Dying: Defeated with a Deadly Injury (p. 292)", R.isDying(dead) && R.isDying(Object.assign({}, dead, {kind: "notable"})));
  check(
    "not Dying: Stun only, not Defeated, or a minor NPC killed outright (p. 291)",
    !R.isDying({kind: "pc", defeated: true, injuries: [{type: "Stun"}]}) &&
      !R.isDying(Object.assign({}, dead, {defeated: false})) &&
      !R.isDying(Object.assign({}, dead, {kind: "minor"})) &&
      !R.isDying(Object.assign({}, dead, {kind: "support", stressMax: 0}))
  );
  eq(
    "opposed attack lost: defender gains 1 Momentum per success short (p. 256)",
    [R.oppGain(3, 1), R.oppGain(2, 2), R.oppGain(1, 3)],
    [2, 0, 0]
  );
  eq(
    "opposed task: successes set the Difficulty, factors against take 1 off (not below 0), in favour add 1 (pp. 256 and 258)",
    [R.oppSet(1, 0, 0), R.oppSet(1, 0, 1), R.oppSet(1, 2, 0), R.oppSet(3, 1, 0), R.oppSet(0, 1, 1), R.oppGain(4, 2)],
    [1, 2, 0, 2, 0, 2]
  );
  {
    const c = {special: [{name: "Bold (Security)", text: ""}]},
      a = R.stGrant(c, "Cautious (Science)", "s1"),
      again = R.stGrant(c, "Cautious (Science)", "s1"),
      has = R.hasTalent(c, "Cautious (Science)");
    R.stExpire(c, "s2");
    const kept = R.hasTalent(c, "Cautious (Science)");
    R.stExpire(c, "s1");
    eq("Special Technique: a talent for the scene, once, gone when that scene ends (p. 262)", [a, again, has, kept, R.hasTalent(c, "Cautious (Science)"), c.special.length], [true, false, true, true, false, 1]);
  }
  {
    const cr = sp => ({kind: "creature", special: sp.map(n => ({name: n, text: ""}))});
    eq(
      "creature rules: Natural Protection X (not doubled), Incorporeal +3, Hyper-Agile on ranged only, Multi-Limbed, Intensive Training (pp. 351 and 352)",
      [
        R.creatureProt(cr(["Natural Protection 2"]), 0),
        R.creatureProt(cr(["Natural Protection 2"]), 3),
        R.creatureProt(cr(["Incorporeal"]), 0),
        R.creatureProt(cr([]), 1),
        R.attackStance(cr(["Hyper-Agile"]), {melee: false}).diff,
        R.attackStance(cr(["Hyper-Agile"]), {melee: true}).diff,
        R.npcRules(cr(["Multi-Limbed"])).multiLimbed,
        R.intensiveDepts({command: 0, security: 3})
      ],
      [2, 3, 3, 1, 1, 0, true, {command: 1, security: 3}]
    );
  }
  {
    const pc = {species: "Vulcan", at: {daring: 9}, dp: {security: 2}};
    eq(
      "talent requirements in play: ratings, a species or the GM, main characters only, creation only (pp. 146, 149 and 167)",
      [
        R.talentReq("Security 3+", pc).ok,
        R.talentReq("Daring 9+", pc).ok,
        R.talentReq("Vulcan, or gamemaster's permission", pc).ok,
        R.talentReq("Klingon, or gamemaster's permission", pc).gm,
        R.talentReq("Main character", pc).ok,
        R.talentReq("Main character", Object.assign({support: true}, pc)).ok,
        R.talentReq("Only available during character creation", Object.assign({inPlay: true}, pc)).ok,
        R.talentReq("", pc).ok
      ],
      [false, true, true, true, true, false, false, true]
    );
  }
  {
    const g = {scale: 6, systems: {communications: 9, computers: 10, engines: 10, sensors: 8, structure: 10, weapons: 10}, departments: {security: 1},
      special: [{name: "Saucer Separation and Reconnection"}], weapons: [{name: "Phaser Arrays", type: "Energy", damage: 10}], shields: 20};
    g.resistance = R.shipResistance(g) + 1; // a talent's +1 is kept
    g.shieldsMax = R.shipShields(g);
    const a = R.sepSection(g, false),
      e = R.sepSection(Object.assign({}, g, {special: [{name: "Saucer Separation"}]}), true);
    eq(
      "saucer separation: Scale 1 less, the rest worked out again; the emergency kind halves systems, rounded up (p. 196)",
      [R.sepKind(g), R.sepKind({special: [{name: "Saucer Separation"}]}), a.scale, a.systems.engines, a.resistance, a.shieldsMax, a.shields, a.weapons[0].damage, e.systems.sensors, e.systems.engines],
      [
        "reconnect",
        "emergency",
        5,
        10,
        R.shipResistance({scale: 5, systems: g.systems}) + 1,
        g.shieldsMax - 1,
        Math.min(20, g.shieldsMax - 1),
        9,
        4,
        5
      ]
    );
    const snap = {breaches: {engines: 1}, shields: 20, shieldsMax: 22, secShields: 20},
      j = R.sepRejoin(snap, {breaches: {engines: 1, weapons: 1}, shields: 15}, {breaches: {engines: 2}, shields: 20});
    eq("rejoining: breaches from before, counted once, stay (R102)", R.sepRejoin(Object.assign({}, snap, {once: true, breaches: {engines: 1}}), {breaches: {engines: 1}}, {breaches: {weapons: 1}}).breaches, {engines: 1, weapons: 1});
    eq("a separated section: an earlier breach's penalty, not its count (p. 196; R102)", R.sysDamage({scale: 1, breaches: {}, brFx: {engines: 1}}, "engines"), {n: 1, all: 0, destroyed: false, critical: false});
    eq("rejoining: damage either section took stays (ruling)", [j.breaches, j.shields], [{engines: 2, weapons: 1}, 15]);
  }
  eq("starting Threat is 2 per player character (p. 264)", [R.startingThreat(3), R.startingThreat(0)], [6, 0]);
  eq(
    "focus: the weapon's own focus first, then a melee one",
    [
      R.focusFor(["Hand-to-Hand Combat", "Bat'leth"], {weapon: {name: "Bat'leth"}, melee: true}),
      R.focusFor(["Hand-to-Hand Combat", "Resilience"], {weapon: {name: "Bat'leth"}, melee: true})
    ],
    ["Bat'leth", "Hand-to-Hand Combat"]
  );
  eq(
    "focus: phasers and disruptors",
    [
      R.focusFor(["Astrophysics", "Hand Phasers"], {weapon: {name: "Phaser Type-2"}, melee: false}),
      R.focusFor(["Disruptors"], {weapon: {name: "Disruptor Pistol"}})
    ],
    ["Hand Phasers", "Disruptors"]
  );
  eq(
    "focus: none fits, none chosen; a phaser focus doesn't help in melee",
    [
      R.focusFor(["Starship Tactics", "Debate"], {weapon: {name: "Phaser Type-1"}}),
      R.focusFor(["Hand Phasers"], {weapon: {name: "Unarmed Strike"}, melee: true})
    ],
    ["", ""]
  );
  eq(
    "focus: a melee defence uses a melee focus",
    R.focusFor(["Hand Phasers", "Hand-to-Hand"], {melee: true, defend: true}),
    "Hand-to-Hand"
  );
}

// ---- starship talents by name, however spelled (Core pp. 218 to 225)
check("talents: plural, hyphen and parameter don't matter", R.talentKey("Fast Targeting System") === R.talentKey("Fast Targeting Systems") && R.talentKey("Rapid Fire Torpedo Launcher") === R.talentKey("Rapid-Fire Torpedo Launcher") && R.talentKey("Redundant Systems (Engines)") === R.talentKey("Redundant Systems"));
check("talents: found in special rules or notes", R.hasTalent({special: [{name: "Point Defense System"}]}, "Point Defense System") && R.hasTalent({notes: "Has Fast Targeting Systems."}, "Fast Targeting Systems") && !R.hasTalent({special: [{name: "Rugged Design"}]}, "Point Defense System"));

// ---- building a ship from a spaceframe (Core pp. 192 to 217)
{
  const SF = JSON.parse(fs.readFileSync(path.join(__dirname, "../data/spaceframes.json"), "utf8"));
  SF.specialRules = ABIL.shipRules;
  // as build.py does: each ship talent's requirement, by name
  SF.talentReq = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, "../data/ship_talents.json"), "utf8")).map(t => [t.name, t.requirement || ""]));
  const g = R.frameShip(SF, {frame: "galaxy", profile: "multirole", anySys: "engines", ptalent: "Rugged Design", more: ["Improved Hull Integrity", "Advanced Shields", "Extensive Shuttlebays"], year: 2371, refits: ["structure"], name: "Venture", tch: {redundantsystems: "engines"}});
  check("spaceframe: Galaxy, Multirole (+1 Engines), one refit to Structure", g.ship.systems.engines === 11 && g.ship.systems.structure === 11 && g.due === 1 && !g.warn.length && g.ship.name === "U.S.S. Venture", g.warn);
  check("spaceframe: departments are the profile's plus the class's", g.ship.departments.command === 3 && g.ship.departments.medicine === 3 && g.ship.departments.conn === 2);
  check("spaceframe: Resistance 3 + Structure bonus 3 + Improved Hull Integrity 1, shields 11 + 6 + 2 + Advanced Shields 5", g.ship.resistance === 7 && g.ship.shieldsMax === 24);
  check("spaceframe: Abundant Personnel doubles Crew Support", g.ship.crewSupport === 12);
  check("spaceframe: weapon damage from Scale and the Weapons bonus", g.ship.weapons[0].damage === 8 && g.ship.weapons[1].damage === 5 && g.ship.weapons[2].qualities === "Strength 5");
  const c = R.frameShip(SF, {frame: "constitution", profile: "science", ptalent: "Modular Laboratories", year: 2280, refits: ["computers", "computers", "computers"]});
  check("spaceframe: a refit every full 10 years (2243 to 2280 is 3)", c.due === 3);
  check("spaceframe: no system refit more than twice", c.ship.systems.computers === 7 + 1 + 2 && c.warn.some(w => /more than twice/.test(w)), c.warn);
  check("spaceframe: Modular Laboratories twice is flagged", c.warn.some(w => /only be taken once/.test(w)));
  const i = R.frameShip(SF, {frame: "intrepid", profile: "science", ptalent: "Modular Laboratories", year: 2391, refits: ["computers", "computers"]});
  check("spaceframe: nothing goes above 12", i.ship.systems.computers === 12 && i.warn.some(w => /above 12/.test(w)), i.warn);
  const n = R.frameShip(SF, {frame: "nx", profile: "multirole", anySys: "structure", ptalent: "Rugged Design", record: "prototype", year: 2151});
  check("spaceframe: Polarized Hull Plating makes shields equal Structure; a Prototype gets 2 refits", n.ship.shieldsMax === 7 && n.due === 2 && n.ship.traits.includes("Prototype"));
  // requirements, choices, names, readiness and department Crew Support (Core pp. 186, 194, 196, 216 and 218 to 225)
  const ent = o => R.frameShip(SF, Object.assign({frame: "galaxy", profile: "multirole", anySys: "structure", ptalent: "Rugged Design", more: [], year: 2364, name: "Enterprise", registry: "NCC-1701-D", tch: {redundantsystems: "warp core"}}, o));
  const e1 = ent({more: ["Ablative Armor", "Fast Targeting Systems", "High-Power Tractor Beam"]});
  check("spaceframe: talents a 2364 Galaxy can't have aren't counted, and say why", e1.ship.resistance === 6 && e1.warn.some(w => /Ablative Armor needs not before 2368/.test(w)) && e1.warn.some(w => /Fast Targeting Systems needs Security 3 or more/.test(w)) && !e1.ship.special.some(x => /Ablative/.test(x.name)), e1.warn);
  check("spaceframe: a talent's bonus is kept on the ship for later edits", e1.ship.weapons[2].qualities === "Strength 7" && e1.ship.mods.tractor === 2 && e1.ship.mods.res === 0);
  check("spaceframe: U.S.S. added, registry kept, Redundant Systems names its system", e1.ship.name === "U.S.S. Enterprise" && e1.ship.registry === "NCC-1701-D" && e1.ship.special.some(x => x.name === "Redundant Systems (Warp core)"), e1.ship.special.map(x => x.name));
  check("spaceframe: an unchosen Redundant Systems is flagged", ent({tch: {}}).warn.some(w => /Redundant Systems: pick its system/.test(w)));
  check("spaceframe: Small Craft Readiness is Scale - 1, doubled by Extensive Shuttlebays", ent({}).ship.smallCraftReady === 5 && ent({more: ["Extensive Shuttlebays"]}).ship.smallCraftReady === 10);
  const e2 = ent({more: ["Dedicated Personnel (department)", "Advanced Medical Ward / Sickbay"], tch: {redundantsystems: "engines", dedicatedpersonnel: "science"}});
  check("spaceframe: department-only Crew Support, doubled by Abundant Personnel", e2.ship.crewSupport === 12 && e2.ship.crewFor.science === 4 && e2.ship.crewFor.medicine === 2 && /\+4 for Science supporting characters only/.test(e2.ship.notes), [e2.ship.crewFor, e2.warn]);
  check("ship talent: a saved ship with the old name 'Advanced Medical Ward or Sickbay' still counts", R.talentKey("Advanced Medical Ward or Sickbay") === R.talentKey("Advanced Medical Ward / Sickbay"));
  check("spaceframe: Aging Relic on a 5-year-old class is questioned", ent({record: "aging-relic"}).warn.some(w => /decades/.test(w)));
  check("spaceframe: a blank name stays a placeholder, not the class's first ship", ent({name: ""}).ship.name === "Unnamed Galaxy-class ship");
  // Technical Manual records and talents (TM pp. 14 to 16)
  SF.talentReq["Independent Weapon Power"] = SF.talentReq["Industrial Replicators"] = "";
  const ltm = ent({record: "long-term-mission"});
  check("spaceframe: Long-Term Mission's -1 comes before Extensive Automation halves, as Aging Relic's +1 does (R140)", ent({record: "long-term-mission", more: ["Extensive Automation"]}).ship.crewSupport === 6 && ent({record: "aging-relic", more: ["Extensive Automation"]}).ship.crewSupport === 8, [ent({record: "long-term-mission", more: ["Extensive Automation"]}).ship.crewSupport, ent({record: "aging-relic", more: ["Extensive Automation"]}).ship.crewSupport]);
  check("spaceframe: Long-Term Mission: Crew Support and small craft 1 lower each", ltm.ship.crewSupport === 10 && ltm.ship.smallCraftReady === 4 && ltm.ship.traits.includes("Long-Term Mission") && ltm.ship.special.some(x => /Technical Manual p\. 14/.test(x.text)), [ltm.ship.crewSupport, ltm.ship.smallCraftReady]);
  const ir = ent({more: ["Extensive Shuttlebays", "Industrial Replicators"]});
  check("spaceframe: Industrial Replicators: small craft +2, after Extensive Shuttlebays", ir.ship.smallCraftReady === 12 && ir.ship.mods.craft === 2, ir.ship.smallCraftReady);
  const iw = ent({more: ["Independent Weapon Power"]});
  check("spaceframe: Independent Weapon Power: energy weapons +1, torpedoes not, kept for edits", iw.ship.weapons[0].damage === 9 && iw.ship.weapons[1].damage === 5 && iw.ship.mods.energy === 1, iw.ship.weapons.map(w => w.damage));
  check("refit: a built energy weapon keeps Independent Weapon Power's +1", R.refitWeapon(iw.ship.weapons[0], null, iw.ship).damage === 9 && R.refitWeapon(iw.ship.weapons[1], null, iw.ship).damage === 5);
  const mr = o => R.frameShip(SF, Object.assign({frame: "constitution", profile: "science", ptalent: "Advanced Sensor Suites", year: 2280, refits: ["computers", "computers", "computers"], record: "major-refit"}, o));
  check("spaceframe: Major Refit: the chosen system takes three refits, another still two", mr({mrSys: "computers"}).ship.systems.computers === 7 + 1 + 3 && !mr({mrSys: "computers"}).warn.some(w => /more than/.test(w)) && mr({mrSys: "engines"}).warn.some(w => /more than twice/.test(w)), mr({mrSys: "computers"}).warn);
  check("spaceframe: Major Refit asks for its system", mr({}).warn.some(w => /Major Refit: pick the system/.test(w)));
  const sw = mr({mrSys: "computers", mrFrom: "Modular Laboratories", mrTo: "Improved Hull Integrity"});
  check("spaceframe: Major Refit swaps one of the class's talents", !sw.ship.special.some(x => x.name === "Modular Laboratories") && sw.ship.special.some(x => x.name === "Improved Hull Integrity") && sw.ship.special.some(x => x.name === "Rugged Design") && sw.ship.resistance === mr({mrSys: "computers"}).ship.resistance + 1, sw.ship.special.map(x => x.name));
  check("spaceframe: no swap without Major Refit", ent({mrFrom: "Modular Laboratories", mrTo: "Improved Hull Integrity"}).ship.special.some(x => x.name === "Modular Laboratories"));
  check("spaceframe: an NPC ship asks for its crew quality", ent({side: "gm"}).warn.some(w => /crew's quality/.test(w)) && !ent({side: "gm", crew: "Talented"}).warn.some(w => /crew's quality/.test(w)));
  // ---- the Game Toolkit's 17 spaceframes, 5 profiles and 11 mission pods (Game Toolkit pp. 6 to 28)
  const gt = SF.frames.filter(f => f.book === "Game Toolkit");
  eq("toolkit: 17 spaceframes", gt.length, 17);
  eq("toolkit: 5 more mission profiles and 11 pods", [SF.profiles.filter(p => p.book === "Game Toolkit").length, SF.pods.length], [5, 11]);
  const tn = Object.keys(SF.talentReq).map(R.talentKey),
    known = n => tn.includes(R.talentKey(n.replace(/\s*\([^)]*\)$/, "")));
  check("toolkit: every class, profile and pod talent is a known ship talent", gt.flatMap(f => f.talents).concat(SF.profiles.flatMap(p => p.talents), SF.pods.flatMap(p => p.talents)).every(known), gt.flatMap(f => f.talents).concat(SF.profiles.flatMap(p => p.talents), SF.pods.flatMap(p => p.talents)).filter(n => !known(n)));
  check("toolkit: every special rule has its text", gt.every(f => f.special.every(n => SF.specialRules[n])), gt.flatMap(f => f.special).filter(n => !SF.specialRules[n]));
  check("toolkit: every weapon is a known type and mount", gt.every(f => f.weapons.every(w => w.kind === "tractor" || (w.kind === "torpedo" ? R.TORP_T.some(x => x[0] === w.t) : R.ENERGY_T.some(x => x[0] === w.t) && R.MOUNT_T.some(x => x[0] === w.m)))));
  check("every spaceframe has a physical description, in the ship's notes", SF.frames.every(f => f.look && f.look.length > 40) && /Looks: /.test(R.frameShip(SF, {frame: "galaxy", profile: "multirole", anySys: "engines", year: 2371}).ship.notes));
  check("every spaceframe has a description for the ship's notes", SF.frames.every(f => f.about && f.about.length > 60), SF.frames.filter(f => !f.about).map(f => f.id));
  check("toolkit: each class has a description and builds", gt.every(f => f.about && R.frameShip(SF, {frame: f.id, profile: "multirole", anySys: "engines", pod: "sensors", year: f.year})));
  const tk = o => R.frameShip(SF, Object.assign({profile: "multirole", anySys: "structure", ptalent: "Rugged Design", more: [], tch: {}}, o));
  const neb = tk({frame: "nebula", pod: "sensors", year: 2361});
  check("toolkit: the Sensors pod adds 2 Sensors, 1 Science and two talents", neb.ship.systems.sensors === 10 && neb.ship.departments.science === 3 && ["Advanced Sensor Suites", "High-Resolution Sensors"].every(n => neb.ship.special.some(x => x.name === n)), [neb.ship.systems, neb.ship.departments]);
  check("toolkit: a pod class asks for its pod", tk({frame: "nebula", year: 2361}).warn.some(w => /Mission Pod: pick/.test(w)) && !neb.warn.some(w => /Mission Pod: pick/.test(w)));
  const dup = R.frameShip(SF, {frame: "nebula", profile: "science", ptalent: "High-Resolution Sensors", pod: "sensors", year: 2361, more: [], tch: {}});
  check("toolkit: a pod talent the ship already has asks for another (p. 16)", dup.warn.some(w => /already has High-Resolution Sensors/.test(w)) && dup.ship.special.filter(x => x.name === "High-Resolution Sensors").length === 1);
  const cf = tk({frame: "crossfield", year: 2260});
  check("toolkit: Classified Design makes a Crossfield a Technical Testbed", cf.profile.id === "testbed" && cf.ship.systems.engines === 9, [cf.profile.id, cf.ship.systems.engines]);
  const df = tk({frame: "defiant", year: 2371});
  check("toolkit: Pulse Phaser Cannons have Spread", df.ship.weapons.some(w => w.name === "Pulse Phaser Cannons" && /Spread/.test(w.qualities) && w.range === "Close"), df.ship.weapons);
  check("toolkit: the Luna's second year is in the ship's notes", /2375/.test(tk({frame: "luna", pod: "warp", year: 2380}).ship.notes));
  check("toolkit: Freedom's Grappler Cable is Strength 1", tk({frame: "freedom", year: 2150}).ship.weapons.some(w => w.name === "Grappler Cable" && w.qualities === "Strength 1"));
  check("toolkit: 25th-century talents wait for the 25th century", !R.shipTalentReq(SF.talentReq["Regenerative Hull"], tk({frame: "sagan", year: 2401}).ship, 2390).ok && R.shipTalentReq(SF.talentReq["Regenerative Hull"], tk({frame: "sagan", year: 2401}).ship, 2401).ok);
}

// ---- Creation in Play (Core pp. 142 and 143)
{
  const LC = R.makeLifepath(grab("LP"), grab("SPECIES"), grab("TALENTS")),
    SP = grab("SPECIES"),
    human = SP.find(s => s.name === "Human"),
    vulcan = SP.find(s => s.name === "Vulcan"),
    ctx = sp => ({A: LC.A, D: LC.D, F: grab("LP").final, species: sp, spBonus: LC.spBonus, spAttrs: LC.spAttrs});
  const base = {role: "science-officer", trait: "Starfleet Officer", attr: {control: 2, daring: 4, fitness: 3, insight: 1, presence: 5, reason: 0}, split: "53", d1: "science", d2: "medicine", value: "Knowledge is its own reward"};
  let r = R.cipDerive(base, ctx(vulcan));
  const tot = o => Object.values(o).reduce((s, n) => s + n, 0);
  check("in play: ratings 10, 10, 9, 9, 8, 7 plus the species' three +1s make 56", r.ready && tot(r.at) === 56 && r.at.reason >= 10, r);
  eq("in play: two departments at 5 and 3, the other four blank", [r.dp.science, r.dp.medicine, tot(r.dp)], [5, 3, 8]);
  eq("in play: what stays open (p. 143)", r.open, {values: 3, focuses: 6, talents: 4, depts: [3, 2, 2, 1]});
  eq("in play: open departments plus the two chosen make 16", tot(r.dp) + r.open.depts.reduce((s, n) => s + n, 0), 16);
  r = R.cipDerive(Object.assign({}, base, {split: "44"}), ctx(vulcan));
  eq("in play: or two 4s", [r.dp.science, r.dp.medicine], [4, 4]);
  r = R.cipDerive(Object.assign({}, base, {attr: Object.assign({}, base.attr, {daring: 0})}), ctx(vulcan));
  check("in play: a rating used twice isn't accepted", !r.ready && r.issues.some(x => /Place every attribute rating: 1 left/.test(x)), r.issues);
  r = R.cipDerive(Object.assign({}, base, {d2: "science"}), ctx(vulcan));
  check("in play: two different departments", r.issues.includes("Choose two departments."), r.issues);
  r = R.cipDerive(base, ctx(human));
  check("in play: a Human chooses their three attributes", r.issues.some(x => /Choose 3 more attributes for your species/.test(x)), r.issues);
  r = R.cipDerive(Object.assign({}, base, {spPick: ["control", "daring", "reason"]}), ctx(human));
  check("in play: then the Human is ready", r.ready && r.at.reason === 11 && r.at.control === 10, r.at);
  const full = Object.assign({}, base, {fill: true, values: ["Duty first", "", "Curiosity"], focuses: ["Astrophysics", "Xenobiology"], talents: ["Untapped Potential"], later: {command: 3, conn: 2, engineering: 2, security: 1}});
  r = R.cipDerive(full, ctx(vulcan));
  eq("fill in now: what's filled and what stays open", [r.values.length, r.open, tot(r.dp)], [3, {values: 1, focuses: 4, talents: 3, depts: []}, 16]);
  check("fill in now: the final limits apply (Untapped Potential caps departments at 4)", r.issues.some(x => /Departments go over the limit: 4/.test(x)), r.issues);
  r = R.cipDerive(Object.assign({}, full, {talents: [], later: {command: 3, conn: 3}}), ctx(vulcan));
  check("fill in now: each of 3, 2, 2 and 1 is used once", r.issues.some(x => /Each of 3, 2, 2 and 1/.test(x)) && r.dp.conn === 0, [r.issues, r.dp]);
  eq("in play: the open slots in words", R.cipOpenText({values: 3, focuses: 6, talents: 4, depts: [3, 2, 2, 1]}), "3 values (each gives 1 Determination when defined during a task it applies to); 6 focuses; 4 talents; departments at 3, 2, 2, 1");
}

// ---- extra dice (Core p. 255 and p. 257)
eq("extra dice: 1, 2, 3 bought cost 1, 3, 6", [1, 2, 3].map(b => R.diceBuy(0, b).cost), [1, 3, 6]);
eq("extra dice: a free talent die takes the first slot, so 2 bought cost 2 + 3", R.diceBuy(1, 2), {free: 1, buy: 2, n: 5, cost: 5, maxBuy: 2});
eq("extra dice: never past 5d20 (1 free, 3 asked for)", [R.diceBuy(1, 3).n, R.diceBuy(1, 3).buy, R.diceBuy(1, 3).cost], [5, 2, 5]);
eq("extra dice: 3 free leave nothing to buy, at no cost", [R.diceBuy(3, 3).n, R.diceBuy(3, 3).cost, R.diceBuy(3, 3).maxBuy], [5, 0, 0]);
eq("species Protection: Klingon Brak'lul 1 (p. 108), Tellarite only against Stun, Xindi-Reptilian 3 against Stun",
  [R.speciesProtection("Klingon", false), R.speciesProtection("Tellarite", false), R.speciesProtection("Tellarite", true), R.speciesProtection("Xindi-Reptilian", true), R.speciesProtection("Human", false)], [1, 0, 1, 3, 0]);
// ship damage in rolls (Core pp. 310 and 311): a system is destroyed at half the Scale rounded up; more breaches than the Scale is critical
eq("sysDamage: Scale 4, 1 breach, 2 destroyed, 5 in all critical; Scale 1 small craft destroyed at 1",
  [R.sysDamage({scale: 4, breaches: {weapons: 1}}, "weapons"), R.sysDamage({scale: 4, breaches: {weapons: 2}}, "weapons").destroyed,
   R.sysDamage({scale: 4, breaches: {weapons: 2, engines: 3}}, "sensors").critical, R.sysDamage({scale: 1, breaches: {engines: 1}}, "engines").destroyed],
  [{n: 1, all: 1, destroyed: false, critical: false}, true, true, true]);
eq("a patched breach stops counting for penalties, but still counts for a destroyed system, critical damage and repairs (p. 312; R41)",
  [R.sysDamage({scale: 4, breaches: {weapons: 2}, patched: {weapons: 1}}, "weapons"), R.breachDiff({breaches: {weapons: 2}}, "weapons"), R.sysDamage({scale: 2, breaches: {weapons: 2, engines: 1}, patched: {weapons: 2}}, "engines").critical],
  [{n: 1, all: 2, destroyed: true, critical: false}, 3, true]);
eq("Damage Control: 2, +1 for each additional breach on the system, Potent or not (p. 312; R146)",
  [R.breachDiff({breaches: {weapons: 3}, bpot: {weapons: 3}}, "weapons"), R.breachDiff({breaches: {weapons: 2}}, "weapons"), R.breachDiff({breaches: {weapons: 1}}, "weapons")],
  [4, 3, 2]);
eq("small craft have 0 Resistance (p. 232)", [R.shipResistance({scale: 2, systems: {structure: 7}, traits: ["Light Starship", "Small Craft"]}), R.shipResistance({scale: 2, systems: {structure: 7}})], [0, 2]);
eq("automatic successes count for the leader, so the assist die counts too", R.rollTally({dice: [19], target: 11, dept: 2, assist: 3, at: 12, ad: 2, diff: 2, auto: 1}).total, 2);
// talents (talentfx.js): which show, and what ticking them does
{
  const c = {special: [{name: "Bold (Command)"}, {name: "Cautious (X)"}, {name: "Extra Effort"}, {name: "Pathfinder"}, {name: "Cutting-Edge Medicine"}, {name: "Augmented Ability"}, {name: "Not A Talent"}]},
    ctx = o => Object.assign({crew: true, attr: "control", dept: "command", focus: false, diff: 2, buy: 0, buyT: false, buyM: false}, o),
    names = o => R.talentRows(c, ctx(o)).map(r => r.name);
  eq("talents: Bold needs its department and dice bought with Threat; an unknown choice still shows", [names({}).includes("Bold (Command)"), names({buy: 1, buyT: true}).includes("Bold (Command)"), names({buy: 1, buyT: true, dept: "conn"}).includes("Bold (Command)"), names({buy: 1, buyM: true, dept: "conn"}).includes("Cautious (X)")], [false, true, false, true]);
  eq("talents: Cutting-Edge Medicine only for Medicine at Difficulty 3+", [names({dept: "medicine", diff: 2}).includes("Cutting-Edge Medicine"), names({dept: "medicine", diff: 3}).includes("Cutting-Edge Medicine")], [false, true]);
  const rows = R.talentRows(c, ctx({diff: 3})),
    m = (st, base) => R.talentMods(rows, st, base);
  eq("talents: nothing ticked changes nothing; an unknown Augmented Ability starts unticked", [m({}, 3).diff, m({}, 3).auto, m({}, 3).range], [3, 0, 0]);
  eq("talents: Extra Effort 1 lower and Stress = the original Difficulty", [m({extraeffort: {on: true}}, 3).diff, m({extraeffort: {on: true}}, 3).stress], [2, 3]);
  eq("talents: Pathfinder 3 stops at 1, and the range goes up only by what came off", [m({pathfinder: {on: true, pick: 3}}, 3).diff, m({pathfinder: {on: true, pick: 3}}, 3).range, m({pathfinder: {on: true, pick: 3}}, 0).diff, m({pathfinder: {on: true, pick: 3}}, 0).range], [1, 2, 0, 0]);
  const two = R.talentRows({special: [{name: "Computer Expertise"}, {name: "Applied Research"}]}, ctx({}));
  eq("talents: two first-die-free talents still free one die", R.talentMods(two, {computerexpertise: {on: true}, appliedresearch: {on: true}}, 1).free, 1);
  const nm = sp => R.talentRows({special: sp}, ctx({})).map(r => r.name);
  eq("a Cumbersome hand weapon says it needs Prepare; others say nothing (Core p. 241)", [R.cumbNote({qualities: "Cumbersome, Intense"}), R.cumbNote({qualities: "Charge"}), R.cumbNote({})], [" Cumbersome: this attack needs the Prepare minor action this turn.", "", ""]);
  eq("talents: Edosian Multi-Tasking isn't the Core Override talent; Empath and Deltan Pheromones show (Species pp. 39, 41)",
    [nm([{name: "Multi-Tasking", text: "You may perform one additional minor action per turn for free."}]).length, nm([{name: "Multi-Tasking", text: "When you attempt the Override major action"}]).length, nm([{name: "Empath"}]), nm([{name: "Deltan Pheromones"}])],
    [0, 1, ["Empath"], ["Deltan Pheromones"]]);
  // the first bought die free: Species Sourcebook, other books' talents and NPC special rules (2026-12-25)
  {
    const npc = sp => ({id: "n1", name: "NPC", kind: "npc", side: "gm", special: sp}),
      pc = sp => ({id: "p1", name: "PC", kind: "pc", special: sp}),
      rows = (c, o) => R.talentRows(c, ctx(o)),
      ns = (c, o) => rows(c, o).map(r => r.name),
      free = (c, o) => {
        const r = rows(c, o);
        return R.talentMods(r, Object.fromEntries(r.map(x => [x.key, {on: true}])), 2).free;
      };
    eq("free first die: Feline Form, Horn-Sense, Quick Learner, Gunship Diplomacy, The Power of Math, You Can't Make a Deal If You're Dead, Every Man Has His Price, Dom-Jot Shark (Species pp. 28, 49, 87; c24 p. 22; TM p. 12; Core p. 360; A&A p. 58; QS p. 33)",
      ["Feline Form", "Horn-Sense", "Quick Learner", "Unreadable Face", "Peaceful Existence", "Particle Engineering", "Master Strategist", "Gunship Diplomacy", "The Power of Math", "You Can't Make a Deal If You're Dead", "Every Man Has His Price", "Dom-Jot Shark", "First Responder", "Let No Challenge Stand"].map(n => free(npc([{name: n}]), {}) + (rows(npc([{name: n}]), {})[0].w ? "w" : "")),
      Array(14).fill("1w"));
    eq("NPC rules: Stealth Proficiency only with Security, Learning Through Adversity and Specialist Research only for Science (Specialist Research with a focus), Temptation of the Queen with a focus",
      [ns(npc([{name: "Stealth Proficiency"}]), {dept: "security"}).length, ns(npc([{name: "Stealth Proficiency"}]), {}).length, ns(npc([{name: "Learning Through Adversity"}]), {dept: "science"}).length, ns(npc([{name: "Specialist Research"}]), {dept: "science"}).length, ns(npc([{name: "Specialist Research"}]), {dept: "science", focus: true}).length, ns(npc([{name: "Temptation of the Queen"}]), {focus: true}).length, ns(npc([{name: "Temptation of the Queen"}]), {}).length],
      [1, 0, 1, 0, 1, 1, 0]);
    eq("Healthy Suspicions: the NPC rule frees a die; the Cardassian player character's same-named ability isn't it (Core pp. 104, 358)",
      [free(npc([{name: "Healthy Suspicions"}]), {}), ns(pc([{name: "Healthy Suspicions", text: "Add 1 Threat to ask whether an NPC is lying."}]), {}).length], [1, 0]);
    eq("Let No Challenge Stand: a player character's talent needs this scene; the Nausicaan Heavy's rule doesn't (Species p. 85, A&A p. 74)",
      [/this scene/.test(rows(pc([{name: "Let No Challenge Stand"}]), {})[0].w), /this scene/.test(rows(npc([{name: "Let No Challenge Stand"}]), {})[0].w)], [true, false]);
    const hs = t => rows(pc([{name: "Heightened Senses (Hearing)", text: t}]), {diff: 3}),
      hsM = t => R.talentMods(hs(t), {heightenedsenses: {on: true}}, 3);
    eq("Heightened Senses: the custom species ability frees a die; the Human Augment talent (also with no text) is 2 easier (Species pp. 55, 132)",
      [[hsM("The first additional die you buy is free.").free, hsM("The first additional die you buy is free.").diff], [hsM("2 Difficulty easier, with a floor of 0.").free, hsM("2 Difficulty easier, with a floor of 0.").diff], hsM("").diff, /hearing/.test(hs("")[0].w)],
      [[1, 3], [0, 1], 1, true]);
    eq("Proficiency (Core p. 349): a named one and a bare one free a die and show their own task; a player character's doesn't count",
      [free(npc([{name: "Marksman (Proficiency)", text: "When making a ranged attack from cover, the first bonus d20 is free."}]), {}), rows(npc([{name: "Marksman (Proficiency)", text: "When making a ranged attack from cover, the first bonus d20 is free."}]), {})[0].e.s.slice(0, 11), free(npc([{name: "Proficiency", text: "When attempting repairs, the first bonus d20 is free."}]), {}), ns(pc([{name: "Ace Pilot (Proficiency)"}]), {}).length],
      [1, "When making", 1, 0]);
    eq("two Proficiency rules show as two rows; a talent whose name has a bracket still finds its own row", [ns(npc([{name: "Marksman (Proficiency)"}, {name: "Tracker (Proficiency)"}]), {}), rows(npc([{name: "Defuse the Tension (Proficiency)"}]), {})[0].e.n], [["Marksman (Proficiency)", "Tracker (Proficiency)"], "Defuse the Tension"]);
    const col = sp => R.talentMods(rows(npc(sp), {}), {}, 2);
    eq("Colony X (A&A p. 112): X free dice, ticked to start with, within the 3; Colony 0 none; with a first free die, still 5d20 at most",
      [col([{name: "Colony 3"}]).free, col([{name: "Colony 2"}]).free, col([{name: "Colony X"}]).free, rows(npc([{name: "Colony 0"}]), {}).length, R.diceBuy(R.talentMods(rows(npc([{name: "Colony 3"}, {name: "Proficiency"}]), {}), {proficiency: {on: true}}, 2).free, 2).n],
      [3, 2, 3, 0, 5]);
    const dv = (sp, attr, traits) => rows(Object.assign(pc(sp), {traits: traits || []}), {attr});
    eq("Divergent Physiology (Species p. 98): Exosex trait covers Daring, not Insight; (Endosex) covers Reason; unknown shows with a question; free die and 1 bonus Momentum",
      [dv([{name: "Divergent Physiology"}], "daring", ["Rigellian Jelna", "Exosex"]).length, dv([{name: "Divergent Physiology"}], "insight", ["Exosex"]).length, dv([{name: "Divergent Physiology (Endosex)"}], "reason").length, !!dv([{name: "Divergent Physiology"}], "fitness")[0].w, dv([{name: "Divergent Physiology (Endosex)"}], "control").length, R.talentMods(dv([{name: "Divergent Physiology (Exosex)"}], "fitness"), {divergentphysiology: {on: true}}, 2).after[0].bonus],
      [1, 0, 1, true, 0, 1]);
    const pm = o => R.talentMods(rows(pc([{name: "Project Manager"}]), o), {projectmanager: {on: true}}, 2).freeAssist;
    eq("Project Manager (TM p. 11): shown only with a second assistant; ticked, it waives that cost; another player's counts as an ally's",
      [ns(pc([{name: "Project Manager"}]), {}).length, pm({xa: 1}), R.talentRows(pc([{name: "Project Manager"}]), ctx({xa: 1}), "ally").length], [0, true, 1]);
    const nit = (c, o) => R.talentMods(rows(c, o), {noidlethreat: {on: true}}, 2).refund;
    eq("No Idle Threat (A&A p. 82): an NPC buying dice, not on an attack; ticked, a failure refunds; never a player character",
      [nit(npc([{name: "No Idle Threat"}]), {buy: 1}), ns(npc([{name: "No Idle Threat"}]), {buy: 0}).length, ns(npc([{name: "No Idle Threat"}]), {buy: 1, atk: "ranged"}).length, ns(pc([{name: "No Idle Threat"}]), {buy: 1}).length],
      [true, 0, 0, 0]);
    eq("Meticulous Analysis (Species p. 17): a reminder with a success", R.talentMods(rows(pc([{name: "Meticulous Analysis"}]), {}), {}, 2).after.map(a => a.on), ["ok"]);
  }
  // telepathy and minds it can't reach; Momentum-gain talents and roles (2026-12-25, group C2)
  {
    R.speciesName = c => String((c && c.species) || ""); // sheetview.js, for the species abilities
    const pc = (sp, o) => Object.assign({id: "p1", name: "PC", kind: "pc", special: sp}, o || {}),
      npc = (sp, o) => Object.assign({id: "n1", name: "NPC", kind: "npc", side: "gm", special: sp}, o || {}),
      rows = (c, o, role) => R.talentRows(c, ctx(o), role),
      ns = (c, o, role) => rows(c, o, role).map(r => r.e.n),
      mods = (c, o, role) => {
        const r = rows(c, o, role);
        return R.talentMods(r, Object.fromEntries(r.map(x => [x.key, {on: true}])), 2);
      };
    eq("Telepathic (Core pp. 101, 103): an Aenar's works as Telepathy; a Betazoid's asks which; listed Telepathy or Empathy shows instead; unlisted, the species still counts",
      [rows(pc([{name: "Telepathic"}], {species: "Aenar"}), {})[0].e.s.slice(0, 20), /Telepathy or Empathy/.test(rows(pc([{name: "Telepathic"}], {species: "Betazoid"}), {})[0].e.s), ns(pc([{name: "Telepathic"}, {name: "Empathy"}], {species: "Betazoid"}), {}), ns(pc([], {species: "Betazoid"}), {}), ns(pc([{name: "Telepathy"}], {species: "Aenar"}), {})],
      ["Your species ability", true, ["Empathy"], ["Telepathic"], ["Telepathy"]]);
    eq("Medusan (Species p. 80): Telepathy and Telepathic Projection without the sheet listing them; Projection's weapon too",
      [ns(pc([], {species: "Medusan"}), {}), ns(pc([], {species: "Medusan"}), {atk: "ranged"}), R.speciesWeapons({special: []}, [], "Medusan").map(w => w.name), R.speciesWeapons({special: []}, [], "Human").length],
      [["Telepathy"], ["Telepathy", "Telepathic Projection"], ["Telepathic Projection"], 0]);
    const q = {name: "Quark", m: R.telepathyMind({}, "Ferengi")};
    eq("minds telepathy can't reach: Ferengi and Breen can't be read, Vau N'Akat, Mind-Shielded and Genetic Chameleon are immune, androids resist; others none (Core p. 106; Species pp. 10, 22, 34, 110; A&A pp. 16, 52, 61)",
      [R.telepathyMind({}, "Ferengi").k, R.telepathyMind({}, "Breen").k, R.telepathyMind({}, "Changeling").k, R.telepathyMind({}, "Vau N'Akat").k, R.telepathyMind({special: [{name: "Mind-Shielded"}]}, "Human").k, R.telepathyMind({special: [{name: "Genetic Chameleon (species)"}]}, "").k, R.telepathyMind({}, "android").k, R.telepathyMind({}, "Human")],
      ["unread", "unread", "unread", "immune", "immune", "immune", "resists", null]);
    eq("the telepathy rows name the minds here they can't reach", [/Here: Quark \(telepaths can't read Ferengi minds, Core p. 106\)/.test(rows(pc([{name: "Telepathy"}]), {minds: [q]})[0].s), /Here:/.test(rows(pc([{name: "Kzinti Telepath"}]), {minds: [q]})[0].s), rows(pc([{name: "Telepathy"}]), {})[0].s === rows(pc([{name: "Telepathy"}]), {})[0].e.s],
      [true, true, true]);
    eq("Kzinti Telepath and Natural Bond (Species pp. 71, 73): reminders; Natural Bond only with Presence + Command",
      [/1 Stress/.test(rows(pc([{name: "Kzinti Telepath"}]), {})[0].e.s), ns(pc([{name: "Natural Bond"}]), {attr: "presence", dept: "command"}), ns(pc([{name: "Natural Bond"}]), {attr: "insight", dept: "command"})],
      [true, ["Natural Bond"], []]);
    eq("Medusan gaze: anyone with the Telepathy talent takes Severity 3, whatever their species (R127)", [["Telepathy"], ["Crystalline Telepathy"], []].map(t => R.medusanGaze("Reman", {special: t.map(name => ({name})), notes: "immune to telepathy"}).sev), [3, 5, 5]);
    eq("Medusan gaze (Species p. 81): Deadly 5 Piercing, Severity 3 for a Betazoid or Aenar", [R.medusanGaze("Human"), R.medusanGaze("Betazoid").sev, R.medusanGaze("aenar").sev], [{sev: 5, type: "Deadly", pierce: true}, 3, 3]);
    const cmo = o => mods(pc([], {role: "Chief Medical Officer"}), o).after.map(a => a.bonus);
    eq("Chief Medical Officer (Core p. 137): an assisted Medicine task, 1 bonus Momentum; not unassisted, not another department, not another role",
      [cmo({dept: "medicine", assisted: true}), cmo({dept: "medicine"}), cmo({dept: "science", assisted: true}), mods(pc([], {role: "Ship's Doctor"}), {dept: "medicine", assisted: true}).after.length],
      [[1], [], [], 0]);
    {
      const ctx = {crew: true, diff: 2, atk: "melee", deadly: true}, rowOf = (k, n, x, role) => R.talentRows(Object.assign({name: "H", special: [{name: n}]}, k), Object.assign({}, ctx, x), role)[0],
        gm = {kind: "notable"}, al = {kind: "notable", ally: true}, pc = {kind: "pc"};
      eq("who pays a talent's Threat: an adversary spends, an ally or player character adds (Core p. 347)", [gm, al, pc].map(k => /may (\w+) 1 Threat/.exec(rowOf(k, "Choose to Live", {}, "target").s)[1]), ["spend", "add", "add"]);
      eq("an NPC's Extra Effort costs Threat, not Stress (A&A p. 77)", [gm, pc].map(k => { const r = rowOf(k, "Extra Effort", {atk: ""}); return [R.talentMods([r], {[r.key]: {on: true}}, 3).stress, /Threat/.test(r.s)]; }), [[0, true], [3, false]]);
      const ph = rowOf(pc, "Deltan Pheromones", {atk: ""}), m = R.talentMods([ph], {[ph.key]: {on: true}}, 2);
      check("bonus Momentum with no success condition: pays for dice, and the rest shows on a failure too (Species p. 39, Core p. 260)", m.pre === 3 && /2 bonus Momentum, to spend now on Immediate/.test(String(R.talentResult(m, false, 2, 1))) && !/bonus/.test(String(R.talentResult(m, true, 2, 3))));
      eq("The Shroud: a player character's trait, an NPC's +3 (Species p. 59, Core p. 361)", [rowOf(pc, "The Shroud", {}, "foe").e.fx.diff, rowOf(al, "The Shroud", {}, "foe").e.fx.diff], [1, 3]);
      eq("Paranoia: the Romulan ability, not the Terran talent (Core p. 110, Species p. 109)", ["Romulan", "Terran"].map(sp => R.talentMoment([{name: "A", special: [{name: "Paranoia"}]}], "first", () => sp, 1).length), [1, 0]);
    }
    eq("Open and Insightful (Species p. 101): assisting with Insight or Reason, a re-roll and 1 bonus Momentum; not with Control",
      [[mods(pc([{name: "Open and Insightful"}]), {asAttr: "insight"}, "assist").re.length, mods(pc([{name: "Open and Insightful"}]), {asAttr: "reason"}, "assist").after[0].bonus], ns(pc([{name: "Open and Insightful"}]), {asAttr: "control"}, "assist")],
      [[1, 1], []]);
    const tt = o => rows(npc([{name: "Technical Teamwork"}]), o, "assist");
    eq("Technical Teamwork (A&A p. 97; ruling R131): an NPC assisting on an Engineering task, however it assists; not another task; never a player character's",
      [tt({dept: "engineering", asDept: "science"}).length, tt({dept: "conn", asDept: "engineering"}).length, ns(pc([{name: "Technical Teamwork"}]), {dept: "engineering", asDept: "engineering"}, "assist").length],
      [1, 0, 0]);
    eq("Escalation options: 1 Threat, or the marked number (Xirel's Escalation 2, ruling R128); the Medusan gaze is Severity 3 for Vulcans and Deltans too (R127)",
      [R.escCost({attacks: [{name: "Bat'leth", escalation: 1}]}, "Bat'leth"), R.escCost({attacks: [{name: "Exotic Disruptor Pistol", escalation: 2}]}, "Exotic Disruptor Pistol"), R.medusanGaze("Vulcan").sev, R.medusanGaze("Deltan").sev, R.medusanGaze("Human").sev],
      [1, 2, 3, 3, 5]);
    eq("High-Resolution Sensors (Core p. 223): the ship's Sensors assist; asks about combat, so starts unticked",
      [ns({id: "s1", name: "Ship", kind: "ship", special: [{name: "High-Resolution Sensors"}]}, {shipSys: "sensors"}, "ship"), ns({id: "s1", name: "Ship", kind: "ship", special: [{name: "High-Resolution Sensors"}]}, {shipSys: "weapons"}, "ship").length, R.talentMods(rows({id: "s1", name: "Ship", kind: "ship", special: [{name: "High-Resolution Sensors"}]}, {shipSys: "sensors"}, "ship"), {}, 2).after.length],
      [["High-Resolution Sensors"], 0, 0]);
    eq("The Spice of Life (Species p. 67): a new attribute + department this mission puts 1 Momentum in before the dice; a used pair doesn't",
      [mods(pc([{name: "The Spice of Life"}]), {newPair: true}).gain, ns(pc([{name: "The Spice of Life"}]), {newPair: false}).length, mods(pc([{name: "Bold"}]), {}).gain],
      [1, 0, 0]);
    eq("species abilities that grant talents (rules.js abilityTalents): a Betazoid picks one of two; a Medusan has both",
      [R.abilityTalents({ability: {grants: {pick: 1, from: ["Telepathy", "Empathy"]}}}, "Empathy"), R.abilityTalents({ability: {grants: {pick: 1, from: ["Telepathy", "Empathy"]}}}, ["Bold"]).left, R.abilityTalents({ability: {grants: {pick: 2, from: ["Telepathy", "Telepathic Projection"]}}}).got, R.abilityTalents({ability: {}}).from],
      [{got: ["Empathy"], left: 0, choose: true, from: ["Telepathy", "Empathy"], n: 1}, 1, ["Telepathy", "Telepathic Projection"], []]);
    delete R.speciesName;
  }
  eq("Warrior's Spirit's blade or bat'leth needs no Escalation; another heavy blade does", [R.stdIssueWpn({special: [{name: "Warrior's Spirit"}]}, {name: "Heavy blade (bat'leth)"}), R.stdIssueWpn({special: []}, {name: "Heavy blade (bat'leth)"})], [true, false]);
}
// species in play (Core p. 154; Species Sourcebook pp. 10, 11, 65, 102 and 103)
{
  {
    // Telepathic Projection and Psychokinesis (Core p. 156): talent attacks, the first with Presence and Piercing
    const tp = R.speciesWeapons({special: [{name: "Telepathic Projection"}, {name: "Psychokinesis"}]}, [], "Betazoid");
    eq("Telepathic Projection: Presence, Stun or Deadly 3, Piercing; Psychokinesis: ranged Stun or Deadly 3", tp.map(w => [w.name, w.attr || "", w.injury, w.severity, w.qualities].join("|")), ["Telepathic Projection|presence|Stun, Deadly|3|Piercing", "Psychokinesis||Stun, Deadly|3|"]);
  }
  const sw = R.speciesWeapons({special: [{name: "Nerve Pinch"}]}, [{name: "Unarmed Strike", type: "Melee", injury: "Stun", severity: 2}], "Saurian");
  eq("a Saurian's claws make an Unarmed Strike Stun or Deadly; Nerve Pinch is a Melee Stun 3 Intense attack", [sw[0].injury, sw[1].name, sw[1].severity, sw[1].qualities, sw[1].nerve], ["Stun, Deadly", "Nerve Pinch", 3, "Intense", true]);
  eq("an android is repaired with Engineering, or either with Biosynthetic Construction", [R.healDept({}, "Android"), R.healDept({special: [{name: "Biosynthetic Construction"}]}, "Android"), R.healDept({}, "Vulcan")], ["Engineering", "Engineering or Medicine", "Medicine"]);
  const jh = R.speciesWeapons({}, [{name: "Unarmed Strike", type: "Melee", injury: "Stun", severity: 2, qualities: ""}], "Jem'Hadar")[0],
    rc = R.speciesWeapons({}, [{name: "Unarmed Strike", type: "Melee", injury: "Stun", severity: 2, qualities: ""}], "Rigellian Chelon")[0],
    ca = R.speciesWeapons({}, [{name: "Unarmed Strike", type: "Melee", injury: "Stun", severity: 2, qualities: ""}], "Caitian")[0];
  eq("Unarmed Strike: Jem'Hadar Stun or Deadly and Intense; Rigellian Chelon Severity 3, Debilitating; Caitian claws (Sourcebook pp. 28, 58, 96)", [jh.injury, jh.qualities, rc.severity, rc.qualities, ca.injury], ["Stun, Deadly", "Intense", 3, "Debilitating", "Stun, Deadly"]);
  eq("exocomps and holograms recover with Engineering (Species Sourcebook pp. 46, 50)", [R.healDept({}, "Exocomp"), R.healDept({}, "Hologram")], ["Engineering", "Engineering"]);
  eq("Duranium Polyalloy Construction: +1 Protection", [R.talentProtection({special: [{name: "Duranium Polyalloy Construction"}]}), R.talentProtection({})], [1, 0]);
  eq("Durability: Protection 2 is a rating, not added (Core p. 155; R106)", [R.crewProtection({special: [{name: "Durability"}]}, 0, "Human", false), R.crewProtection({special: [{name: "Durability"}]}, 1, "Human", false), R.crewProtection({special: [{name: "Durability"}]}, 3, "Human", false)], [2, 2, 3]);
  eq("Protection: a rated species ability and armour, the higher counts; a bonus adds (R106)", [R.crewProtection({}, 1, "Changeling", false), R.crewProtection({}, 1, "Klingon", false), R.crewProtection({special: [{name: "Ablative Hide"}]}, 1, "Brikar", false), R.crewProtection({special: [{name: "Duranium Polyalloy Construction"}]}, 1, "Android", true)], [2, 2, 3, 3]);
  eq(
    "Sourcebook talents: Ablative Hide is a rating (R106), Feral Aggression a bonus (R163); Regenerative Healing +1 against Stun only (pp. 25, 29, 55)",
    [R.talentProtection({special: [{name: "Ablative Hide"}]}, false), R.talentProtection({special: [{name: "Feral Aggression"}]}, true), R.talentProtection({special: [{name: "Regenerative Healing"}]}, false), R.talentProtection({special: [{name: "Regenerative Healing"}]}, true)],
    [0, 1, 0, 1]
  );
  const fist = R.speciesWeapons({special: [{name: "Martial Artist"}, {name: "Mean Right Hook"}, {name: "Applied Force"}]}, [{name: "Unarmed Strike", type: "Melee", injury: "Stun", severity: 2, qualities: ""}, {name: "Phaser"}], "Human");
  eq("Martial Artist, Mean Right Hook, Applied Force: the Unarmed Strike is Stun or Deadly, Intense, Severity +1; other weapons untouched (Core pp. 161, 162)", [fist[0].injury, fist[0].qualities, fist[0].severity, fist[1].severity], ["Stun, Deadly", "Intense", 3, undefined]);
  const sp = (s, o) => R.talentRows({special: [{name: s}]}, Object.assign({crew: true, attr: "control", dept: "science", diff: 2, buy: 1}, o)).map(r => r.e.n).join();
  eq("Intense (Andorian) and Patient (Trill): shown when dice were bought with Threat or Momentum, for player characters only (Core pp. 100, 112)", [sp("Intense", {buyT: true}), sp("Intense", {buyM: true}), sp("Patient", {buyM: true}), sp("Patient", {buyM: true, crew: false})], ["Intense", "", "Patient", ""]);
  const amb = R.talentRows({special: [{name: "Ambush Tactics"}, {name: "Steady Hands"}]}, {crew: true, atk: "ranged"});
  eq("Ambush Tactics and Steady Hands: Severity +2 and +1 once ticked (Core pp. 161, 162)", R.talentMods(amb, {ambushtactics: {on: true}, steadyhands: {on: true}}, 2).sev, 3);
  const an = {special: [{name: "Synthetic Life-Form"}, {name: "Duranium Polyalloy Construction"}, {name: "To Battle!"}]},
    rws = o => R.talentRows(an, Object.assign({crew: true, attr: "reason", dept: "science", diff: 2, buy: 0}, o));
  eq("android: an automatic success on Reason and (Duranium) Fitness tasks, ticked to start with", [R.talentMods(rws({}), {}, 2).auto, R.talentMods(rws({attr: "fitness"}), {}, 2).auto, R.talentMods(rws({attr: "daring"}), {}, 2).auto], [1, 1, 0]);
  eq("To Battle!: +1 Severity on a melee attack with dice bought by adding Threat", [R.talentMods(rws({atk: "melee", buy: 1, buyT: true}), {}, 1).sev, R.talentMods(rws({atk: "melee", buy: 1, buyM: true}), {}, 1).sev], [1, 0]);
}
// character development (Core pp. 166 to 175)
{
  eq("Reputation starts at 3 and stays 0 to 5", [R.repOf({}), R.repOf({rep: 0}), R.repOf({rep: 9}), R.repOf({rep: ""})], [3, 0, 5, 3]);
  eq("complications: 20 only, 19-20 with 1 Reprimand left, 15-20 with 5 or more", [R.repRange(0), R.repRange(1), R.repRange(5), R.repRange(9)], [1, 2, 6, 6]);
  const t1 = R.repTally({dice: [2, 9, 15], rep: 3, left: 0, diff: 1});
  eq("Reputation roll: target 10, a die at or under 3 scores 2; 3 successes against 1 = 2 Acclaim", [t1.target, t1.succ, t1.ok, t1.acclaim, t1.reprimands], [10, 3, true, 2, 0]);
  const t2 = R.repTally({dice: [12, 20], rep: 3, left: 0, diff: 2});
  eq("a failed roll: 2 short plus 1 complication = 3 Reprimands", [t2.succ, t2.comps, t2.ok, t2.reprimands, t2.acclaim], [0, 1, false, 3, 0]);
  const t3 = R.repTally({dice: [18, 4], rep: 3, left: 3, diff: 3});
  eq("3 Reprimands left over: 18 is a complication (17-20); 1 success, 2 short + 1 = 3", [t3.range, t3.comps, t3.succ, t3.reprimands], [4, 1, 1, 3]);
  eq("no positive influences and no negatives: a pass with nothing to spend", R.repTally({dice: [], rep: 3, diff: 0}).acclaim, 0);
  eq("an arc takes 3 adventures, 1 more for each one done", [R.arcNeed(0), R.arcNeed(2)], [3, 5]);
  const log = [
    {id: "a", uses: [{v: "Duty", how: "+"}]},
    {id: "b", ms: "a", cbv: "Duty", uses: [{v: "Duty", how: "+"}]},
    {id: "c", ms: "b", cbv: "Duty", arcDone: true, uses: []},
    {id: "d", ms: "c", cbv: "Duty", uses: []},
    {id: "x", ms: "a", cbv: "Other", rewrote: [{from: "Old", to: "New"}], called: false}
  ];
  eq("arc length: back to a milestone (b) gives 3; to the first use gives 2; a different value stops the chain", [R.arcLength(log, "b", "Duty"), R.arcLength(log, "a", "Duty"), R.arcLength(log, "x", "Duty")], [3, 2, 2]);
  {
    // Duty used in a, called back to from b (a milestone), which rewrote it as Honour; c called back to b under the new words
    const L = [{id: "a", uses: [{v: "Duty"}]}, {id: "b", uses: [{v: "Duty"}], rewrote: [{from: "Duty", to: "Honour"}], ms: "a", cbv: "Duty"}, {id: "c", uses: [{v: "Honour"}], ms: "b", cbv: "Honour"}];
    eq("arc length: rewriting the value partway doesn't break the arc (R178)", [R.arcLength(L, "b", "Honour"), R.arcLength(L, "c", "Honour"), R.arcLength(L, "c", "Duty")], [3, 4, 2]);
  }
  eq("arc length: a finished arc's adventures don't count again, the completing one included", [R.arcLength(log, "c", "Duty"), R.arcLength(log, "d", "Duty")], [1, 2]);
  const lc = {plog: log.map(e => Object.assign({}, e, {called: e.id === "b"}))};
  eq("call back: entries where the value was used, or written as a rewrite, and not used up", [R.callBackable(lc, "Duty").map(e => e.id), R.callBackable(lc, "New").map(e => e.id), R.callBackable(lc, "Old").length], [["a"], ["x"], 0]);
  const pc = () => ({attributes: {control: 11, daring: 7, fitness: 9, insight: 10, presence: 9, reason: 10}, departments: {command: 4, conn: 1, engineering: 2, security: 3, medicine: 2, science: 4}, focuses: ["Astrophysics"], special: [{name: "Bold"}], values: ["Duty"]});
  let c = pc();
  eq("adjust: an attribute can't go above 11 or below 7", [R.devChange(c, {what: "attr", up: "control", down: "fitness"}, "adjust").ok, R.devChange(c, {what: "attr", up: "fitness", down: "daring"}, "adjust").ok], [false, false]);
  const r1 = R.devChange(c, {what: "attr", up: "fitness", down: "insight"}, "adjust");
  eq("adjust: a swap moves one point", [r1.ok, c.attributes.fitness, c.attributes.insight], [true, 10, 9]);
  eq("adjust: departments stay 1 to 4", [R.devChange(c, {what: "dept", up: "command", down: "medicine"}, "adjust").ok, R.devChange(c, {what: "dept", up: "medicine", down: "conn"}, "adjust").ok], [false, false]);
  const r2 = R.devChange(c, {what: "focus", old: "Astrophysics", text: "Warp Theory"}, "adjust");
  eq("adjust: replace a focus", [r2.ok, c.focuses], [true, ["Warp Theory"]]);
  c = pc();
  const m1 = R.devChange(c, {what: "attr", up: "insight"}, "milestone"),
    m2 = R.devChange(c, {what: "attr", up: "insight"}, "milestone"),
    m3 = R.devChange(c, {what: "attr", up: "control"}, "milestone");
  eq("milestone: an attribute +1 up to 11, each once by milestones", [m1.ok, c.attributes.insight, m2.ok, m3.ok], [true, 11, false, false]);
  eq("milestone: a department +1 up to 4", [R.devChange(c, {what: "dept", up: "science"}, "milestone").ok, R.devChange(c, {what: "dept", up: "security"}, "milestone").ok, c.departments.security], [false, true, 4]);
  const ship = {systems: {comms: 11, computers: 10, engines: 6, sensors: 9, structure: 10, weapons: 9}, departments: {command: 4, conn: 1}, special: [{name: "Rugged Design"}]};
  eq("milestone: ship systems swap within 6 to 11", [R.devChange(c, {what: "shipsys", up: "comms", down: "sensors"}, "milestone", ship).ok, R.devChange(c, {what: "shipsys", up: "sensors", down: "engines"}, "milestone", ship).ok, R.devChange(c, {what: "shipsys", up: "sensors", down: "computers"}, "milestone", ship).ok], [false, false, true]);
  eq("milestone: no ship, no ship change", R.devChange(c, {what: "shipsys", up: "sensors", down: "computers"}, "milestone").ok, false);
  const a1 = R.devChange(c, {what: "attr", up: "insight"}, "arc"),
    a2 = R.devChange(c, {what: "attr", up: "insight"}, "arc");
  eq("arc: an attribute +1 up to 12", [a1.ok, c.attributes.insight, a2.ok], [true, 12, false]);
  eq("arc: a department +1 up to 5", [R.devChange(c, {what: "dept", up: "science"}, "arc").ok, c.departments.science], [true, 5]);
  eq("arc: each ship system +1 once", [R.devChange(c, {what: "shipsys", up: "comms"}, "arc", ship).ok, R.devChange(c, {what: "shipsys", up: "comms"}, "arc", ship).ok, ship.systems.comms], [true, false, 12]);
  eq("arc: a new value", [R.devChange(c, {what: "value", text: "Curiosity"}, "arc").ok, c.values], [true, ["Duty", "Curiosity"]]);
  const sup = {name: "Ensign Ro", attributes: {control: 9}, departments: {conn: 2}, focuses: ["a", "b", "c", "d", "e", "f"], special: []};
  eq("support: a milestone trains a supporting character; no more than 6 focuses", [R.devChange(c, {what: "support", sub: {what: "dept", up: "conn"}}, "milestone", null, sup).ok, sup.departments.conn, R.devChange(c, {what: "support", sub: {what: "focus", text: "g"}}, "milestone", null, sup).ok], [true, 3, false]);
}
// ---- batch 2: positions, Reputation, recovering Stress, extra actions, initiative reminders (Core pp. 169, 278, 286 to 289)
{
  eq("stance: cleaned, unknown keys dropped", R.cleanStance({prone: 1, reach: 0, aim: "3", guard: {round: 2, x: 1}, junk: 5}), {
    prone: true,
    aim: 3,
    guard: {round: 2}
  });
  eq("stance: nothing set is empty", R.cleanStance(null), {});
  eq(
    "Reach: +1 to anything but a melee attack",
    [R.reachDiff({stance: {reach: true}}, false), R.reachDiff({stance: {reach: true}}, true), R.reachDiff({}, false)],
    [1, 0, 0]
  );
  const pr = {stance: {prone: true}},
    gd = {stance: {guard: {round: 1}}};
  eq("prone: ranged from Medium or further +1 Difficulty", R.attackStance(pr, {far: true}).diff, 1);
  eq(
    "prone: melee gives 2 bonus Momentum, no Difficulty",
    [R.attackStance(pr, {melee: true, far: true}).mom, R.attackStance(pr, {melee: true}).diff],
    [2, 0]
  );
  eq("prone: Close ranged gives 2 bonus Momentum", R.attackStance(pr, {far: false}).mom, 2);
  eq(
    "prone in cover: +1 Protection on a ranged attack",
    [R.attackStance(pr, {far: true, cover: true}).prot, R.attackStance(pr, {melee: true, cover: true}).prot],
    [1, 0]
  );
  eq("guarded: +1 Difficulty to any attack", [R.attackStance(gd, {melee: true}).diff, R.attackStance(gd, {far: true}).diff], [1, 1]);
  eq("guarded and prone, far: +2", R.attackStance({stance: {prone: true, guard: {round: 1}}}, {far: true}).diff, 2);
  eq(
    "Aim: one d20 this round only; Accurate two; Inaccurate none",
    [
      R.aimReroll({stance: {aim: 2}}, 2, {}),
      R.aimReroll({stance: {aim: 2}}, 3, {}),
      R.aimReroll({stance: {aim: 2}}, 2, {qualities: "Accurate, Charge"}),
      R.aimReroll({stance: {aim: 2}}, 2, {qualities: "Inaccurate"})
    ],
    [1, 0, 2, 0]
  );
  const me = {},
    ally = {};
  eq("Guard: Difficulty 0 for yourself, 1 for an ally", [R.guardDiff(me, me), R.guardDiff(me, ally)], [0, 1]);
  eq("Guard: Protective Instinct has no added Difficulty for an ally (Species p. 121)", R.guardDiff(Object.assign({}, me, {special: [{name: "Protective Instinct"}]}), ally), 0);
  const cp = "Supporting character only; at least two values and at least two other talents", sup = {support: true, species: "Human", at: {}, dp: {}, inPlay: true};
  eq("Constant Presence: supporting characters with two values and two other talents (Core p. 149)", [Object.assign({values: 2, talents: 2}, sup), Object.assign({values: 1, talents: 2}, sup), Object.assign({values: 2, talents: 2}, sup, {support: false})].map(w => R.talentReq(cp, w).ok), [true, false, false]);
  eq("a talent that asks only for the species: met by that species, the GM's call for others (Species p. 39)", [R.talentReq("Deltan", {species: "Deltan"}).ok, R.talentReq("Deltan", {species: "Human"}).gm], [true, true]);
  eq("a toxin's Stress has no set most but their own track (Species p. 102)", [R.shrugCost({stressMax: 9}, "toxin", 7), R.shrugCost({stressMax: 9}, "toxin", 40)], [7, 9]);
  check("a supporting character with no values who took a player character's Deadly Injury is Dying (Core p. 145)", R.isDying({kind: "support", defeated: true, stressMax: 0, injuries: [{type: "Deadly", taken: true}]}));
  eq(
    "Guard: ends in a later round",
    [R.guardEnds({stance: {guard: {round: 2}}}, 2), R.guardEnds({stance: {guard: {round: 2}}}, 3), R.guardEnds({}, 3)],
    [false, true, false]
  );
  eq("Reputation in place of a department: target and focus rating", R.repTask({attributes: {presence: 10}, rep: 4}, "presence"), {
    target: 14,
    dept: 4
  });
  eq("Reputation: missing means 3", R.repTask({attributes: {presence: 9}}, "presence"), {target: 12, dept: 3});
  const f = {kind: "pc", stress: 10, stressMax: 10, shut: "daring"},
    a = {kind: "pc", stress: 4, stressMax: 10};
  eq(
    "recover: a Fatigued roller can't clear their own; an ally can",
    [R.recoverOk(f, f), R.recoverOk(f, a), R.recoverOk(a, a), R.recoverOk(a, f)],
    [false, true, true, true]
  );
  eq("recover: 2 Momentum each, 3 at most a task", R.RECOVER, {cost: 2, max: 3});
  eq("recover: clears Stress and Fatigue", [R.recoverStress(f, 2), f.stress, f.shut], [2, 8, ""]);
  eq("recover: never below 0", [R.recoverStress(a, 99), a.stress], [4, 0]);
  eq("rest: breather 4, break 8, sleep all", [R.REST.breather, R.REST.break, R.REST.sleep >= 20], [4, 8, true]);
  eq("second major action: Fire at Will takes 1 off for an Attack only (Core p. 161)", [R.extraMajorCost({}, true), R.extraMajorCost({special: [{name: "Fire at Will"}]}, true), R.extraMajorCost({special: [{name: "Fire at Will"}]}, false)], [2, 1, 2]);
  eq("stardate: 1000 units a year from 2323; 44000 starts 2367 (Core p. 16; R91)", [R.stardateOf(2367, 1, 1), R.stardateOf(2323), R.stardateOf(2322, 5, 5), R.stardateOf(0), R.stardateOf(2371, 12, 31)], ["44000.0", "0.0", "", "", "48997.3"]);
  eq("who holds Determination: player characters, and supporting characters with a value (Core pp. 144, 147)", [{kind: "pc"}, {kind: "support", values: ["x"]}, {kind: "support", values: []}, {kind: "major", values: ["x"]}].map(R.holdsDet), [true, true, false, false]);
  eq("Multi-Discipline can't give the Commanding Officer benefit (Core p. 157)", [R.hasRole({kind: "pc", special: [{name: "Multi-Discipline (Commanding Officer)"}]}, "co"), R.hasRole({kind: "pc", special: [{name: "Multi-Discipline (Executive Officer)"}]}, "xo")], [false, true]);
  eq("The Will of the Prophets and Clarity in Peace: Defeated doesn't matter (Core p. 102, Species p. 100)", [R.prophetsDue([{kind: "pc", defeated: true, species: "Bajoran", special: [{name: "The Will of the Prophets"}]}], 3).length, R.detAfter({id: "a", kind: "pc", sceneId: "s"}, -1, {crew: [{id: "b", kind: "pc", sceneId: "s", defeated: true, special: [{name: "Clarity in Peace"}]}]}).offers.map(o => o.k)], [1, ["clarity"]]);
  eq("second major action: 2 Momentum and +1 Difficulty", R.EXTRA_MAJOR, {cost: 2, diff: 1});
  eq(
    "Direct: 1 Momentum, none with Crisis Management",
    [R.directCost({special: []}), R.directCost({special: [{name: "Crisis Management"}]})],
    [1, 0]
  );
  eq(
    "extra major action: once a round",
    [R.extraMajorUsed({xMaj: 3}, 3), R.extraMajorUsed({xMaj: 2}, 3), R.extraMajorUsed({}, 3)],
    [true, false, false]
  );
  const crew = [
    {name: "Worf", special: [{name: "Constantly Watching"}, {name: "Quick to Action"}]},
    {name: "Tomalak", species: "Romulan", special: []},
    {name: "Picard", special: [{name: "Decisive Leadership"}]},
    {name: "Riker", special: [{name: "Gut Feeling"}], defeated: true}
  ];
  const sp = c => c.species || "";
  eq("moments: who acts first", R.momentLines(R.talentMoment(crew, "first", sp, 1)), [
    "Constantly Watching (Worf): an NPC going first costs 2 more Threat.",
    "Paranoia (Tomalak): an adversary going first costs 1 more Threat."
  ]);
  eq(
    "moments: Quick to Action in round one only",
    [R.talentMoment(crew, "keep", sp, 1).map(r => r.n), R.talentMoment(crew, "keep", sp, 2).map(r => r.n)],
    [["Quick to Action", "Decisive Leadership"], ["Decisive Leadership"]]
  );
  eq("moments: a Defeated holder doesn't count", R.talentMoment(crew, "reinf", sp, 1), []);
  eq(
    "moments: Quick Survey, Well-Informed and Studious as a scene starts (p. 150)",
    R.talentMoment([{name: "Data", special: [{name: "Studious"}, {name: "Quick Survey"}]}, {name: "Troi", special: [{name: "Well-Informed"}]}], "start", sp, 1).map(r => r.n + ":" + r.who),
    ["Quick Survey:Data", "Well-Informed:Troi", "Studious:Data"]
  );
  // with the pools as the scene begins: Close-Knit Crew below the holders, Threat Awareness over twice the players
  const ka = [{name: "Saru", special: [{name: "Threat Awareness"}, {name: "Close-Knit Crew"}]}, {name: "Tilly", special: [{name: "Close-Knit Crew"}, {name: "Emergency Response"}]}],
    at = o => R.talentMoment(ka, "scene", sp, 1, o).map(r => r.n);
  eq("moments: Threat Awareness when Threat is over twice the players; Close-Knit Crew below the holders here (Species p. 63; Core p. 149)",
    [at({momentum: 1, threat: 9, players: 4}), at({momentum: 2, threat: 8, players: 4}), R.talentMoment(ka, "scene", sp, 1).length],
    [["Close-Knit Crew", "Threat Awareness"], [], 2]);
  eq("moments: Emergency Response as a scene starts (24th Century Crew p. 22); Sokath for a Tamarian's value use (Species p. 36)",
    [R.talentMoment(ka, "start", sp, 1).map(r => r.n + ":" + r.who), R.talentMoment([{name: "Dathon", species: "Child of Tama", special: []}], "value", sp, 1).map(r => r.n)],
    [["Emergency Response:Tilly"], ["Sokath, His Eyes Uncovered"]]);
}
// ---- batch 3: ship combat (Core pp. 185, 220 to 225, 303, 305, 308, 309, 311)
{
  eq("shield marks: the lowest at half and at a quarter (17: 9 and 5; 20: 10 and 5)", [R.shieldMarks(17), R.shieldMarks(20)], [[9, 5], [10, 5]]);
  const sh = {shields: 12, shieldsMax: 17};
  eq("Prepare: lowering shields makes the maximum 0", [R.shieldsToggle(sh), sh.shields, R.shieldMax(sh)], [true, 0, 0]);
  eq("Prepare: raising brings back what was left", [R.shieldsToggle(sh), sh.shields, R.shieldMax(sh)], [false, 12, 17]);
  const full = {shields: 17, shieldsMax: 17};
  R.shieldsToggle(full);
  R.shieldsToggle(full);
  eq("Prepare: undamaged shields come back to the maximum", full.shields, 17);
  eq("Reroute Power: only the system it went to", [R.rerouteOn({rerouted: ["weapons"]}, "weapons"), R.rerouteOn({rerouted: ["weapons"]}, "sensors"), R.rerouteOn({}, "weapons")], [true, false, false]);
  {
    // several systems at once (pp. 185, 303; the More Power! example, p. 313): a later reroute keeps the earlier one, each is used up alone
    const s = {};
    R.rerouteAdd(s, "weapons");
    R.rerouteAdd(s, "structure");
    R.rerouteAdd(s, "weapons");
    const both = s.rerouted.join("+");
    R.rerouteUse(s, "weapons");
    eq("Reroute Power: two systems at once, each used up alone", [both, s.rerouted.join("+"), R.rerouteOn(s, "structure")], ["weapons+structure", "structure", true]);
  }
  {
    // Precautions (Core p. 157): one breach from a hit prevented
    const mk = () => ({kind: "ship", side: "crew", scale: 4, shields: 0, shieldsMax: 10, resistance: 1, systems: {weapons: 9, structure: 9}, departments: {}, breaches: {}});
    const a = mk(), b = mk(), o = {dmg: 5, sys: "weapons", prevent: 1};
    R.shipHit(a, {dmg: 5, sys: "weapons"}, () => 10);
    R.shipHit(b, o, () => 10);
    const n = s => Object.values(s.breaches).reduce((x, y) => x + y, 0);
    eq("Precautions: a hit's breach prevented, and the caller told", [n(a), n(b), !!o.prevented], [1, 0, true]);
  }
  const gal = {kind: "ship", scale: 6, departments: {engineering: 3}, systems: {engines: 10, structure: 10}, breaches: {engines: 3, structure: 4}};
  eq("warp core: critical damage with Engines destroyed", [R.enginesDestroyed(gal), R.coreBreach(gal)], [true, true]);
  eq("warp core: not before critical damage", R.coreBreach(Object.assign({}, gal, {breaches: {engines: 3}})), false);
  eq("warp core: not once stabilized; still rolled once ejected", [R.coreBreach(Object.assign({}, gal, {core: "stable"})), R.coreBreach({kind: "ship", scale: 6, core: "ejected", breaches: {}})], [false, true]);
  eq("warp core: over Engineering 3 explodes, Scale + 1 damage", [R.coreRoll(gal, 4), R.coreRoll(gal, 3).boom], [{v: 4, eng: 3, boom: true, dmg: 7}, false]);
  const isr = {special: [{name: "Improved Shield Recharge"}]};
  eq("Regenerate Shields: Engineering + 2 a Momentum; Improved Shield Recharge Engineering + 1 + 3 a Momentum", [R.regenAmount({}, 3, 2), R.regenAmount(isr, 3, 2)], [7, 10]);
  eq("Regain Power: Improved Power Systems 1 easier, never below 1", [R.regainDiff({special: [{name: "Improved Power Systems"}]}, 3), R.regainDiff({special: [{name: "Improved Power Systems"}]}, 1), R.regainDiff({}, 3)], [2, 1, 3]);
  const eps = {special: [{name: "Backup EPS Conduits"}], systems: {structure: 10}};
  eq("Backup EPS Conduits: at or under Structure keeps the power", [R.powerSaved(eps, "Backup EPS Conduits", "structure", 10), R.powerSaved(eps, "Backup EPS Conduits", "structure", 11), R.powerSaved({systems: {structure: 10}}, "Backup EPS Conduits", "structure", 1)], [true, false, false]);
}
// ---- batch 4: talents taken more than once (Core pp. 148 to 155)
{
  eq("again: Bold, Cautious, Augmented Ability, Personal Effects only", ["Bold (X)", "Cautious (X) #2", "Augmented Ability", "Personal Effects", "Joined", "Mean Right Hook"].map(R.talAgainOk), [true, true, true, true, false, false]);
  eq("again: a copy is Name #2, then #3", [R.talNextCopy(["Bold (X)"], "Bold (X)"), R.talNextCopy(["Bold (X)", "Bold (X) #2"], "Bold (X)")], ["Bold (X) #2", "Bold (X) #3"]);
  eq("again: the copy keeps its own choice key", [R.talChoiceKey("Bold (X) #2"), R.talBase("Bold (X) #2")], ["bold2", "Bold (X)"]);
  const ch = ["Bold (X)", "Bold (X) #2", "Cautious (X)", "Augmented Ability"],
    tch = {bold: "command", bold2: "science", cautious: "security", augmentedability: "control"};
  eq("again: Bold and Cautious share their departments", R.talChoicesTaken(ch, tch, "Bold (X) #2"), ["command", "security"]);
  eq("again: Cautious sees both Bolds", R.talChoicesTaken(ch, tch, "Cautious (X)"), ["command", "science"]);
  eq("again: Augmented Ability only its own copies", R.talChoicesTaken(ch.concat("Augmented Ability #2"), tch, "Augmented Ability #2"), ["control"]);
  eq("again: the sheet names it with its choice", R.talentWithChoice(R.talBase("Bold (X) #2"), "science"), "Bold (Science)");
  eq("Former Initiate can't be taken with Joined; Joined can be taken after Former Initiate (p. 154)", [R.TAL_EXCLUDES["Former Initiate"], R.TAL_EXCLUDES.Joined], ["Joined", undefined]);
}
// ---- batch 4: the Expert's extra value in Creation in Play (Core p. 138)
{
  const ctx = {A: ["control", "daring", "fitness", "insight", "presence", "reason"], D: ["command", "conn", "engineering", "medicine", "science", "security"], F: {attrMax: 12, deptMax: 5, untappedAttrMax: 11, untappedDeptMax: 4}, spBonus: () => ({choose: 0, from: [], fixed: []}), spAttrs: () => []};
  eq("Creation in Play: an Expert has four values left to name, others three", [R.cipDerive({role: "expert"}, ctx).open.values, R.cipDerive({role: "science-officer"}, ctx).open.values], [4, 3]);
  eq("Creation in Play: an Expert filling in now keeps four", R.cipDerive({role: "expert", fill: true, values: ["a", "b", "c", "d", "e"]}, ctx).values.length, 4);
}
// ---- batch 6: NPC special rules (Core pp. 346 to 352, 368), gear (pp. 239 to 245), social Stress (pp. 280 to 282)
{
  const dragon = {kind: "major", attributes: {fitness: 12}, special: [{name: "Massive"}, {name: "Menacing 3"}, {name: "Initiative 2"}]},
    jh = {kind: "notable", special: [{name: "Immune to Pain", text: "See page 351."}]},
    beast = {kind: "notable", attributes: {fitness: 9}, special: [{name: "Resilient"}, {name: "Fast Recovery"}, {name: "Extraordinary Fitness 1"}], extraordinary: {reason: 2}};
  const r = R.npcRules(dragon);
  eq("NPC rules: Menacing 3, Initiative 2, Massive", [r.menacing, r.initiative, r.massive, r.immunePain], [3, 2, true, false]);
  eq("NPC rules: no special rules means one turn, nothing else", R.npcRules({}), {menacing: 0, initiative: 1, massive: false, swarm: 0, swift: false, toZero: false, immunePain: false, resilient: false, fastRecovery: false, invulnerable: null, natProt: 0, incorporeal: false, hyperAgile: false, multiLimbed: false, intensive: false, pff: false, interlink: false, nalok: false, extra: {}});
  eq("NPC rules: Immune to Pain, alone or with other sources", [R.npcRules(jh).immunePain, R.npcRules({special: [{name: "Immune to Fear and Pain"}]}).immunePain, R.npcRules({special: [{name: "Immune to Cold"}]}).immunePain], [true, true, false]);
  eq("NPC rules: Extraordinary from the name and the maker's field", R.npcRules(beast).extra, {reason: 2, fitness: 1});
  eq("NPC rules: Invulnerable and its variations", [R.npcRules({special: [{name: "Invulnerable (Staggered)", text: ""}]}).invulnerable, R.npcRules({special: [{name: "Invulnerable", text: "Specific weakness: dilithium. Wrathful."}]}).invulnerable], [{weakness: false, staggered: true, wrathful: false}, {weakness: true, staggered: false, wrathful: true}]);
  eq("Massive: defeated by the third Injury, others by the first", [R.injuryDefeats(dragon, 2), R.injuryDefeats(dragon, 3), R.injuryDefeats(jh, 1)], [false, true, true]);
  eq("Resilient: a d20 at or under Fitness", [R.fitnessRoll(beast, 9).ok, R.fitnessRoll(beast, 10).ok], [true, false]);
  const hurt = Object.assign({}, beast, {defeated: true, injuries: [{name: "a"}, {name: "b"}]});
  eq("Fast Recovery: one Injury goes, still Defeated with one left", (({injuries, defeated}) => [injuries.length, defeated])(R.fastRecover(hurt, 3)), [1, true]);
  eq("Fast Recovery: the last Injury goes and it is up again", R.fastRecover(Object.assign({}, hurt, {injuries: [{name: "a"}]}), 9).defeated, false);
  eq("Fast Recovery: over Fitness, nothing changes", (({ok, injuries, defeated}) => [ok, injuries.length, defeated])(R.fastRecover(hurt, 10)), [false, 2, true]);
  eq("NPC Threat: Personal first, then the pool", R.npcSpend({pthreat: 1}, 3, 5, false), {ok: true, personal: 1, pool: 2, add: 0});
  eq("NPC Threat: an adversary that can't pay", R.npcSpend({pthreat: 1}, 3, 1, false).ok, false);
  eq("NPC Threat: an ally adds the rest to the pool", R.npcSpend({pthreat: 1}, 3, 0, true), {ok: true, personal: 1, pool: 0, add: 2});
  // the Threat side of a roll's own costs (Core pp. 290, 346 and 347): bought dice, the Deadly 1 and talents' Threat
  eq("Threat to pay: an adversary without Personal Threat spends from the pool", [R.threatPay({}, 2, 5, false, false), R.threatPay({}, 2, 1, false, false).ok], [{ok: true, personal: 0, pool: 2, add: 0}, false]);
  eq("Threat to pay: the crew adds it", R.threatPay({}, 2, 0, true, false), {ok: true, personal: 0, pool: 0, add: 2});
  eq("Threat to pay: a Notable adversary's Deadly 1 comes from Personal Threat first", R.threatPay({pthreat: 2}, 1, 0, false, true), {ok: true, personal: 1, pool: 0, add: 0});
  eq("Threat to pay: an allied NPC pays Personal Threat instead of adding (p. 347)", R.threatPay({pthreat: 1}, 3, 0, true, true), {ok: true, personal: 1, pool: 0, add: 2});
  eq("Threat to pay: pool first when the card says so", R.threatPay({pthreat: 3, poolFirst: true}, 2, 1, false, true), {ok: true, personal: 1, pool: 1, add: 0});
  eq("Threat to pay: nothing to pay", R.threatPay({pthreat: 3}, 0, 0, false, true), {ok: true, personal: 0, pool: 0, add: 0});
  // Personal Threat from NPC special rules (A&A pp. 16, 87 and 109); a printed stat block already includes them (R73)
  const sumPT = c => R.npcRuleThreat(c).reduce((n, r) => n + r.n, 0);
  eq("NPC rules' Personal Threat: Tough +2 even for a Minor NPC, from the list or the notes", [sumPT({kind: "minor", special: [{name: "Tough", text: ""}]}), sumPT({kind: "minor", notes: "Tough. Hits hard."})], [2, 2]);
  eq("NPC rules' Personal Threat: Born to the Darkness +1, +2 for a Major NPC", [sumPT({kind: "notable", special: [{name: "Born to the Darkness"}]}), sumPT({kind: "major", special: [{name: "Born to the Darkness"}]})], [1, 2]);
  eq("NPC rules' Personal Threat: the itronok's Threatening, not Core's re-roll rule of that name", [sumPT({kind: "notable", special: [{name: "Threatening", text: "The creature has 3 more Personal Threat."}]}), sumPT({kind: "minor", special: [{name: "Brawler (Threatening)", text: "When making a melee attack and buying extra d20s with Threat, re-roll one d20."}]})], [3, 0]);
  eq("NPC rules' Personal Threat: not for the crew, and Extremely Tough isn't Tough", [sumPT({kind: "support", special: [{name: "Tough"}]}), sumPT({kind: "major", special: [{name: "Extremely Tough"}]})], [0, 0]);
  // Deadly attacks without the Threat (Core p. 290)
  eq("free Deadly: Killer's Instinct, Choose to Live (an NPC's), Controlled Force with more Threat than player characters", [R.deadlyFreeBy({kind: "pc", special: [{name: "Killer's Instinct"}]}, 0, 4).auto, R.deadlyFreeBy({kind: "major", special: [{name: "Choose to Live"}]}, 0, 4).auto, R.deadlyFreeBy({kind: "pc", special: [{name: "Controlled Force"}]}, 5, 4).auto, R.deadlyFreeBy({kind: "pc", special: [{name: "Controlled Force"}]}, 4, 4).auto], ["Killer's Instinct", "Choose to Live", "Controlled Force", ""]);
  eq("free Deadly: rules the GM confirms in the roller", R.deadlyFreeBy({kind: "minor", special: [{name: "No Idle Threat"}, {name: "Predatory Posture"}]}, 0, 4).maybe, ["Predatory Posture", "No Idle Threat"]);
  // the roller's rows for them (talentfx.js): a talent may have two rows, one for a Deadly attack and one for intimidation
  const pp = o => R.talentRows({kind: "pc", special: [{name: "Predatory Posture"}, {name: "Out of Necessity"}]}, Object.assign({crew: true, diff: 2}, o));
  eq("Predatory Posture and Out of Necessity: the Deadly row on a Deadly attack, the re-roll otherwise", [pp({atk: "melee", deadly: true}).map(r => !!r.e.fx), pp({}).map(r => r.e.re)], [[true, false], [1, 1]]);
  eq("Predatory Posture: ticked, the Deadly attack is free", R.talentMods(pp({atk: "melee", deadly: true}), {predatoryposture: {on: true}}, 2).deadlyFree, true);
  const dkc = o => R.talentRows({kind: "pc", special: [{name: "Controlled Force"}]}, Object.assign({crew: true, atk: "ranged", deadly: true}, o));
  eq("Controlled Force: ticked when the pool holds more than the player characters, gone when not, asked when unknown", [R.talentMods(dkc({pool: 5, pcs: 4}), {}, 2).deadlyFree, dkc({pool: 4, pcs: 4}).length, R.talentMods(dkc({}), {}, 2).deadlyFree], [true, 0, false]);
  const mran = {kind: "major", name: "M", id: "m", special: [{name: "Choose to Live"}]};
  eq("Choose to Live: the NPC's own Deadly attack is free; as the target it spends 1 Threat for +1 Difficulty", [R.talentMods(R.talentRows(mran, {atk: "melee", deadly: true}), {}, 2).deadlyFree, (m => [m.diff, m.spendT, m.threat])(R.talentMods(R.talentRows(mran, {crew: true, atk: "melee", deadly: true}, "target"), {"target-m-choosetolive": {on: true}}, 2))], [true, [3, 1, 0]]);
  const yr = {kind: "pc", name: "Y", id: "y", special: [{name: "Don't Look Threatening"}]};
  eq("Don't Look Threatening: the attacker pays 1 Threat; a player's attack adds it (ruling R121)", [R.talentMods(R.talentRows(yr, {crew: false, atk: "ranged"}, "target"), {"target-y-dontlookthreatening": {on: true}}, 2).atkT, R.talentRows(yr, {crew: true, atk: "ranged"}, "target").length], [1, 1]);
  eq("an NPC's own talent Threat is counted as its own, for Personal Threat", (m => [m.ownT, m.spendT])(R.talentMods(R.talentRows({kind: "notable", special: [{name: "Psychokinesis"}]}, {atk: "ranged"}), {psychokinesis: {on: true}}, 2)), [1, 1]);
  eq("free Deadly: a value named Choose to Live doesn't count", R.deadlyFreeBy({kind: "major", values: ["Choose to Live"], special: []}, 0, 4).auto, "");
  const kv = {attacks: [{name: "Disruptor pistol", escalation: 0}, {name: "Bat'leth", escalation: 1}], esc: []};
  eq("Escalation options: only the marked attacks, until added", [R.escOpts(kv), R.escAdded(kv, "Bat'leth"), R.escAdded(kv, "Disruptor pistol"), R.escAdded(Object.assign({}, kv, {esc: ["Bat'leth"]}), "Bat'leth")], [["Bat'leth"], false, true, true]);
  eq("gear Escalation from the cost column", ["Opp. 1, Esc. 2", "Opp. 1", "Standard", "Opportunity 1, Escalation 2", ""].map(R.gearEsc), [2, 0, 0, 2, 0]);
  eq("a two-handed weapon in one hand is 1 harder", [R.oneHandDiff({size: "2H"}, true), R.oneHandDiff({size: "1H"}, true), R.oneHandDiff({size: "2H"}, false)], [1, 0, 0]);
  eq("social Stress: successes, 2 Momentum each, lies, evidence", [R.socialSeverity({succ: 3}), R.socialSeverity({succ: 3, mom: 5, lies: 1, evidence: 2})], [3, 8]);
  const pc = {kind: "pc", stress: 8, stressMax: 10, attributes: {fitness: 10}};
  eq("resisting with Stress: marked, and past the maximum a complication", [R.resistStress(pc, 2), R.resistStress(pc, 3)], [{ok: true, n: 2, fws: false, stress: 10, comp: false}, {ok: true, n: 3, fws: false, stress: 10, comp: true}]);
  eq("resisting with Stress: not while Fatigued", R.resistStress(Object.assign({}, pc, {stress: 10}), 1).ok, false);
}
{
  // Advanced Sensor Suites (Core p. 219): two ship dice when Sensors assist; not with a breach (a patched one is a ruling)
  const sh = {scale: 4, special: [{name: "Advanced Sensor Suites"}], breaches: {}, patched: {}};
  const hurt = Object.assign({}, sh, {breaches: {sensors: 1}}),
    patched = Object.assign({}, sh, {breaches: {sensors: 1}, patched: {sensors: 1}});
  eq("Advanced Sensor Suites: Sensors only, not with a breach, a patched breach doesn't stop it", [R.sensorSuites(sh, "sensors"), R.sensorSuites(sh, "computers"), R.sensorSuites({scale: 4}, "sensors"), R.sensorSuites(hurt, "sensors"), R.sensorSuites(patched, "sensors"), R.sensorSuites(null, "sensors")], [true, false, false, false, true, false]);
  // the second ship die scores like the first: 2 + 1 from the ship's dice, with the leader's 1 success
  const t = R.rollTally({dice: [5, 15], target: 10, dept: 2, focus: false, assist: 2, at: 10, ad: 2, af: true, more: [{v: 8, at: 10, ad: 2, af: true}], diff: 2, range: 1});
  eq("Advanced Sensor Suites: both ship dice count", [t.lead, t.aS, t.total], [1, 3, 4]);
}
{
  // alert status (Game Toolkit p. 29): Red up and armed, Yellow up only, none both down; a hit sends a ship to Red
  const mk = () => ({scale: 4, side: "gm", shields: 14, shieldsMax: 14, resistance: 3, systems: {structure: 7}, breaches: {}, patched: {}});
  const r = mk(), y = mk(), z = mk();
  R.setAlert(r, "red");
  R.setAlert(y, "yellow");
  R.setAlert(z, "none");
  eq("Alert: Red, Yellow, none", [!!r.shieldsDown, r.disarmed, !!y.shieldsDown, y.disarmed, z.shieldsDown, z.disarmed, z.shields], [false, false, false, true, true, true, 0]);
  R.setAlert(z, "yellow");
  eq("Alert: none to Yellow raises the shields to full", [z.shieldsDown, z.shields, z.disarmed], [false, 14, true]);
  const h = R.shipHit(y, {dmg: 5}, () => 10);
  eq("Alert: a ship at Yellow that is hit goes to Red", [y.alert, y.disarmed, !!y.shieldsDown, h.out.some(s => /Red alert/.test(s))], ["red", false, false, true]);
  const n = mk();
  R.shipHit(n, {dmg: 5}, () => 10);
  eq("Alert: no alert declared, a hit changes nothing", [n.alert, !!n.disarmed], [undefined, false]);
  eq("Alert: three choices, Red first", R.ALERTS.map(x => x[0]), ["red", "yellow", "none"]);
}
// Cloaking Device (Core pp. 220, 304, 305, 367; the owner's answers 7 to 9 of 2026-12-10)
{
  const sp = n => ({name: n, text: ""}),
    bop = {id: "b", kind: "ship", src: "brel", special: [sp("Cloaking Device")], traits: [], shields: 9, shieldsMax: 12, shieldsDown: false},
    tl = {id: "t", kind: "ship", src: "tliss-class-bird-of-prey", special: [sp("Cloaking Device"), sp("Prototype")], traits: []},
    ent = {id: "e", kind: "ship", special: [], traits: []},
    jem = {id: "j", kind: "ship", special: [sp("Anti-Cloak Sensors")], traits: []};
  check("cloak: Difficulty 2, the T'Liss's early cloak 3", R.cloakDiff(bop) === 2 && R.cloakDiff(tl) === 3 && R.hasCloak(bop) && !R.hasCloak(ent));
  check("cloak: a Prototype service record without the T'Liss isn't the early cloak", !R.cloakProto({special: [sp("Prototype"), sp("Cloaking Device")], traits: ["Defiant class"]}));
  R.cloakOn(bop);
  check("cloaked: shields down (maximum 0), what they were is kept", bop.cloaked && bop.shieldsDown && bop.shields === 0 && R.shieldMax(bop) === 0 && bop.shieldsKeep === 9);
  check("cloaked: nobody can target it, except Anti-Cloak Sensors at +1", !R.canTarget(ent, bop) && R.canTarget(jem, bop) && R.cloakMod(jem, bop) === 1);
  bop.foundBy = ["e"];
  check("found by Reveal: that ship can, at +2; another can't", R.canTarget(ent, bop) && R.cloakMod(ent, bop) === 2 && !R.canTarget({id: "x", special: []}, bop));
  check("Reveal and Anti-Cloak Sensors: +1, never both", R.cloakMod(Object.assign({}, jem, {id: "e"}), bop) === 1);
  bop.foundBy = ["*"];
  check("the GM's other way: anyone can target it, at what the GM picked", R.canTarget({id: "x", special: []}, bop) && R.cloakMod({id: "x", special: []}, bop) === 0);
  bop.foundAnyD = 2; bop.foundBy = ["*", "e"];
  check("the GM's +2 and Anti-Cloak Sensors: the best way, +1", R.cloakMod(Object.assign({}, jem, {id: "e"}), bop) === 1 && R.cloakMod({id: "x", special: []}, bop) === 2);
  bop.foundAnyD = 0; bop.foundBy = ["*"];
  R.cloakOff(bop);
  check("decloaked: the shields stay down until raised (R186)", !bop.cloaked && bop.shieldsDown && bop.cloakLow && bop.shields === 0 && !bop.foundBy.length && R.cloakMod(ent, bop) === 0);
  R.shieldsToggle(bop);
  check("then Prepare raises them to what they were", !bop.shieldsDown && !bop.cloakLow && bop.shields === 9);
  R.cloakOn(bop); R.setAlert(bop, "red");
  check("cloaked: an alert doesn't raise the shields, nor does decloaking", bop.shieldsDown && bop.shields === 0 && (R.cloakOff(bop), bop.shieldsDown));
  R.shieldsToggle(bop);
}
// Experimental Vessel (Core p. 216; not the T'Liss, R192): the ship's assist die has complication range +2
{
  const rec = {special: [{name: "Experimental Vessel (Prototype)", text: ""}]},
    tl = {special: [{name: "Prototype", text: "See page 216."}]},
    frame = {special: [{name: "Prototype", text: "Its early cloak can't be used at warp."}]};
  check("Experimental Vessel: the record; not the T'Liss, by its stat block or its frame (R192)", R.protoAssist(rec) && !R.protoAssist(tl) && !R.protoAssist(frame));
  check("a milestone refit works it out", !R.protoAssist(Object.assign({protoFixed: true}, rec)));
  const t = R.rollTally({dice: [5, 6], target: 10, dept: 1, assist: 18, at: 10, ad: 1, diff: 1, range: 1, arange: 3});
  check("the ship's die at 18 is a complication (18 to 20), the character's range is unchanged", t.comps === 1 && t.compA(18) && !t.comp(18));
}
// words about characters (DESIGN.md, the owner 12-17): no he or she in the app's own text or our rules examples; book
// titles and named characters from the sources keep theirs
{
  const fs = require("fs"),
    G = /\b(he|she|his|her|him|himself|herself)\b/i,
    keep = /I'm Giving It All She's Got|Sokath, His Eyes Uncovered|Every Man Has His Price/;
  const bad = [];
  fs.readdirSync("src").filter(f => f.endsWith(".js")).forEach(f =>
    fs.readFileSync("src/" + f, "utf8").split("\n").forEach((l, i) => {
      const code = l.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");
      if (/^\s*(\*|\/\/)/.test(l) || f === "ask.js") return; // comments; ask.js holds a search stop-word list
      if (G.test(code.replace(keep, ""))) bad.push(f + ":" + (i + 1));
    })
  );
  ["data/conflict.json", "data/tasks.json"].forEach(f => {
    const j = JSON.stringify(JSON.parse(fs.readFileSync(f, "utf8"))).replace(keep, "");
    if (G.test(j)) bad.push(f);
  });
  check("no he or she in the app's own text or rules examples", !bad.length, bad.slice(0, 5));
}
// ---- gear (gear.js; Core pp. 141, 240, 246; Sheet rows 10, 39, 43, 45)
{
  const sg = o => R.startingGear(Object.assign({role: "", rank: "", major: "", starfleet: true}, o));
  check("gear: an ensign gets a phaser type-1", JSON.stringify(sg({rank: "Ensign"}).weapons) === '["Phaser type-1"]');
  check("gear: a lieutenant commander gets a type-2", sg({rank: "Lieutenant Commander"}).weapons[0] === "Phaser type-2");
  check("gear: an admiral gets a type-2", sg({rank: "Admiral"}).weapons[0] === "Phaser type-2");
  check("gear: a chief petty officer (enlisted) gets a type-1", sg({rank: "Chief Petty Officer"}).weapons[0] === "Phaser type-1");
  check("gear: all security staff get a type-2 (by department)", sg({rank: "Ensign", major: "security"}).weapons[0] === "Phaser type-2");
  check("gear: security by role", sg({rank: "Ensign", role: "Chief of Security"}).weapons[0] === "Phaser type-2");
  check("gear: civilians carry no sidearm", !sg({starfleet: false}).weapons.length);
  check("gear: engineers get a toolkit as standard", JSON.stringify(sg({major: "engineering"}).gear.std) === '["toolkit"]');
  check("gear: medical staff get a medkit and its hypospray", sg({major: "medicine"}).gear.std[0] === "medkit" && sg({major: "medicine"}).weapons.includes("Anesthetic hypospray"));
  check("gear: the role wins over the department", sg({role: "Chief Engineer", major: "security"}).duty === "engineering");
  check("gear: comms officers get an audio receiver", sg({role: "Communications Officer"}).gear.std[0] === "audio");
  check("gear: standard issue is carried by nobody", !sg({major: "medicine"}).gear.carried.length);
  check("gear: two items fit", R.gearOver({carried: [{id: "torch"}, {id: "beacon"}]}) === 0);
  check("gear: a third is one too many", R.gearOver({carried: [{id: "torch"}, {id: "beacon"}, {id: "imager"}]}) === 1);
  check("gear: the major department guess: the highest department if it's Security, Engineering or Medicine", R.gearGuessMajor({departments: {command: 2, security: 4, engineering: 3}}) === "security" && R.gearGuessMajor({departments: {science: 5, medicine: 4}}) === "" && R.gearGuessMajor({}) === "");
  {
    const wt = [{name: "Phaser type-2", size: "1H", cost: "Opp. 1"}, {name: "Phaser rifle (type-3)", size: "2H", cost: "Opp. 1, Esc. 2"}];
    const c1 = R.gearCost([{k: "g", id: "toolkit", rep: true}, {k: "g", id: "armour", rep: true}, {k: "w", name: "Phaser type-2", rep: true}, {k: "w", name: "Phaser rifle (type-3)", rep: true}], {now: true, rep: true, wt});
    eq("Exocomp micro-replicator: a small tool and a one-handed weapon at Opportunity 1 cost 1 Stress each instead; worn armour and a two-handed rifle don't qualify (Species p. 46; R130)",
      [c1.stress, c1.opp, c1.lines.map(l => l.rep)], [2, 2, [true, false, true, false]]);
    eq("not an Exocomp, or no hurry: no replicating", [R.gearCost([{k: "g", id: "toolkit", rep: true}], {now: true}).stress, R.gearCost([{k: "g", id: "toolkit", rep: true}], {now: false, rep: true}).stress], [0, 0]);
  }
  {
    const wt = [{name: "Phaser type-2", severity: 4, size: "1H"}, {name: "Phaser rifle (type-3)", severity: 5, size: "2H"}],
      c = {attacks: [{name: "Phaser type-2", severity: 4}], drawn: []};
    eq("rifle mode: only in 3100 or later (Technical Manual p. 43; R129)", [R.rifleOpts(c, 2371, wt).length, R.rifleOpts(c, 3190, wt).map(o => [o.toRifle, o.cost])], [0, [[true, 2]]]);
    const w = R.rifleSwitch(c, R.rifleOpts(c, 3190, wt)[0], wt);
    eq("switched: the rifle in hand, its Escalation paid by the switch; back again is free", [w.name, c.attacks[0].name, c.drawn.includes("Phaser rifle (type-3)"), R.rifleOpts(c, 3190, wt).map(o => [o.toRifle, o.cost])], ["Phaser rifle (type-3)", "Phaser rifle (type-3)", true, [[false, 0]]]);
    R.rifleSwitch(c, R.rifleOpts(c, 3190, wt)[0], wt);
    eq("back to the pistol, and the next switch to rifle costs 2 again", [c.attacks[0].name, c.rifle, R.rifleOpts(c, 3190, wt)[0].cost], ["Phaser type-2", "", 2]);
  }
  eq("Random Casualties (23rd Century Campaign Guide p. 18): 1-6 one injured and one killed, 7-9 two injured, 10-12 one injured, 13-20 none",
    [R.casualtyReport([1, 6, 7, 10, 13, 20])].map(r => [r.injured, r.killed]), [[5, 2]]);
  {
    const c = {kind: "pc", stress: 9, stressMax: 9, values: ["Logic first"], fvTie: {value: "Logic first", attr: "reason"}, shut: "reason", challenged: []};
    eq("Fatigue and Values: due when Fatigue shuts the tied attribute down, the rule on, once (R148)", [R.fvDue(c, true), R.fvDue(c, false), R.fvDue(Object.assign({}, c, {shut: "fitness"}), true), R.fvDue(Object.assign({}, c, {fvPaid: true}), true), R.fvDue(Object.assign({}, c, {challenged: ["Logic first"]}), true)], [true, false, false, false, false]);
    R.recoverStress(c, 1);
    eq("recovering from Fatigue clears the once-a-Fatigue mark", [c.fvPaid, c.shut], [false, ""]);
  }
  {
    const m = (n, d) => ({name: n, attributes: {daring: 9}, departments: {security: d}, defeated: false}),
      L = {name: "Lead", kind: "minor", squad: {members: [m("A", 2), m("B", 1), m("C", 0)]}};
    eq("NPC squads: 4 standing, +2; the members assist with their own ratings (Allies and Adversaries p. 11; R150, R187)",
      [R.sqStanding(L), R.sqBonus(L), R.sqAssists(L, "daring", "security").map(x => [x.at, x.ad])], [4, 2, [[11, 2], [10, 1], [9, 0]]]);
    eq("a hit Defeats members first, the leader last; extra members cost 2 Momentum each, 1 with Area", [R.sqHit(L, 2), R.sqStanding(L), R.sqBonus(L), R.sqHitCost(2, false), R.sqHitCost(2, true)], [["A", "B"], 2, 1, 4, 2]);
    eq("then the leader", [R.sqHit(L, 2), L.defeated, R.sqStanding(L)], [["C", "Lead"], true, 0]);
    const L2 = {name: "Lead", kind: "minor", squad: {members: [m("A", 2), m("B", 1)]}};
    eq("the GM picks who falls (R156): the leader and B, by key; sqWho lists members first", [R.sqWho(L2).map(w => w.k), R.sqHit(L2, ["L", "m1"]), R.sqWho(L2).map(w => w.name)], [["m0", "m1", "L"], ["Lead", "B"], ["A"]]);
  }
  check("gear: pattern enhancers cost 3 as a set of three (Opportunity 1 each, pp. 240, 247)", R.gearCost([{k: "g", id: "enhancers"}], {now: true}).opp === 3);
  check("gear: The Great Material Continuum / Expert Quartermaster cut 1 Opportunity on one item (Core p. 106, Species p. 15)", R.gearCost([{k: "g", id: "enhancers"}], {now: true, cutOne: true}).opp === 2);
  check("gear: through a Merchant, a weapon not normally available adds 1 Threat (Core p. 138)", R.gearCost([{k: "w", name: "Disruptor pistol"}], {now: true, merchant: true, wt: [{name: "Disruptor pistol", cost: "Not available", size: "1H"}]}).rare === 1);
  check("gear: pattern enhancers are carried items, three of them (TM p. 57, Core p. 240; R87)", R.gearPickInfo({k: "g", id: "enhancers"}, []).kind === "item" && R.gearOver({carried: [{id: "enhancers"}]}) === 1 && R.gearLoad({carried: [{id: "enhancers"}]}) === 3 && R.gearOver({carried: [{id: "medkit"}, {id: "torch"}]}) === 0);
  check("gear: counted in items: two large items are 1 over, a large one and a small one 1 over, a large one and two small 2 (p. 240)", [[{large: true}, {large: true}], [{large: true}, {id: "torch"}], [{large: true}, {id: "torch"}, {id: "beacon"}]].map(x => R.gearOver({carried: x})).join() === "1,1,2");
  check("gear: a large item counts as two", R.gearLoad({carried: [{name: "Phaser rifle", large: true}]}) === 2);
  const cl = R.gearClean({std: ["medkit", "nope"], carried: [{id: "torch"}, {id: "bogus"}, {name: "Heirloom bat'leth", pe: true}], worn: "torch"});
  check("gear: cleaning keeps known ids and named items", JSON.stringify(cl) === JSON.stringify({std: ["medkit"], carried: [{id: "torch"}, {name: "Heirloom bat'leth", pe: true, large: false}], worn: ""}), cl);
  check("gear: worn must be wearable", R.gearClean({worn: "armour"}).worn === "armour");
  check("gear: a medkit carried counts", R.hasMedkit({std: [], carried: [{id: "medkit"}]}) && !R.hasMedkit({std: [], carried: []}));
  const shh = String(R.gearSheetHtml({gear: {std: ["toolkit"], carried: [{id: "torch"}, {id: "beacon"}, {id: "sled"}], worn: "armour"}}).s);
  check("gear: the sheet lists standard, carried and worn", /Uniform, Communicator, Tricorder, Engineering toolkit/.test(shh) && /Carried 3 of 2/.test(shh) && /Overburdened: 1/.test(shh) && /Body Armor, Protection 2/.test(shh), shh);
  check("gear: every item has a book page and a known kind", GEARLIST_OK());
  // obtaining (Core pp. 238 to 240, 245, 246)
  const wt = [{name: "Phaser rifle (type-3)", size: "2H", cost: "Opp. 1, Esc. 2"}, {name: "Phaser type-1", size: "1H", cost: "Standard"}, {name: "Disruptor pistol", size: "1H", cost: "Not available"}, {name: "Unarmed strike", size: "1H", cost: ""}];
  const gc = (picks, o) => R.gearCost(picks, Object.assign({wt, now: true}, o));
  check("obtain: no hurry costs no Opportunity, but Escalation is added (pp. 238, 239; R83)", (x => x.opp === 0 && x.esc === 3)(gc([{k: "g", id: "armour"}, {k: "w", name: "Phaser rifle (type-3)"}], {now: false})) && gc([{k: "g", id: "torch"}], {now: false}).esc === 0);
  const m = gc([{k: "g", id: "armour"}, {k: "w", name: "Phaser rifle (type-3)"}, {k: "g", id: "team-science"}]);
  check("obtain: the mockup's example: Opportunity 3, Escalation 3", m.opp === 3 && m.esc === 3, m);
  check("obtain: Out of Necessity takes the Escalation off, once a mission (Species p. 61; R122)", gc([{k: "g", id: "armour"}], {noEsc: true}).esc === 0 && R.oonOk({special: [{name: "Out of Necessity"}]}, 2) && !R.oonOk({special: [{name: "Out of Necessity"}], oonM: 2}, 2) && !R.oonOk({special: []}, 2));
  check("obtain: a security team costs Escalation 1", gc([{k: "g", id: "team-security"}]).esc === 1);
  check("obtain: two of the same: Opportunity each, Escalation once (p. 240)", (x => x.opp === 2 && x.esc === 1)(gc([{k: "g", id: "armour"}, {k: "g", id: "armour"}])));
  check("obtain: a weapon pays its Escalation every time (R181)", gc([{k: "w", name: "Phaser rifle (type-3)"}], {drawn: ["Phaser rifle (type-3)"]}).esc === 2);
  check("falls: severity half the metres, rounded up (A&A p. 17; R176)", R.fallSev(9) === 5 && R.fallSev(1) === 1 && R.fallSev(6) === 3);
  check("squads: one type, by stat block or by name (house rule R187)", R.sqKin({src: "a", name: "X"}, {src: "a", name: "Y"}) && !R.sqKin({src: "a", name: "X"}, {src: "b", name: "X"}) && R.sqKin({name: "Guard 1"}, {name: "Guard 12"}) && !R.sqKin({name: "Guard 1"}, {name: "Thug 1"}));
  {
    const r = {dice: [3, 4]};
    R.rrMark(r, [0]);
    const a = [R.rrGone(r, 0), R.rrGone(r, 1), R.rrLeft(r)];
    R.rrMark(r, [1]);
    check("re-rolls: each die once, and a new roll starts again (R175)", JSON.stringify(a) === "[true,false,true]" && !R.rrLeft(r) && ((r.dice = [5]), R.rrLeft(r)));
    check("Reserve Power: an NPC ship's one charge (R179)", (s => R.powerLeft(s) && (R.powerUse(s), !R.powerLeft(s)))({side: "gm"}) && (s => R.powerLeft(s) && (R.powerUse(s), !s.reserve))({side: "crew", reserve: true}));
  }
  check("obtain: medical devices 1 less in sickbay (p. 246)", gc([{k: "g", id: "medkit"}], {sickbay: true}).opp === 0 && gc([{k: "g", id: "torch"}], {sickbay: true}).opp === 1);
  check("obtain: the environment suit is free in a deadly environment (p. 245)", gc([{k: "g", id: "evsuit"}], {deadly: true}).opp === 0 && gc([{k: "g", id: "evsuit"}]).opp === 2);
  check("obtain: a two-handed weapon is large", R.gearPickInfo({k: "w", name: "Phaser rifle (type-3)"}, wt).large === true);
  check("obtain: weapons not available, or unarmed, aren't offered", JSON.stringify(R.obtainableWeapons(wt).map(w => w.name)) === '["Phaser rifle (type-3)","Phaser type-1"]');
  check("obtain: a standard weapon is free", gc([{k: "w", name: "Phaser type-1"}]).opp === 0);
  check("obtain: an unknown pick is ignored", gc([{k: "g", id: "nope"}]).lines.length === 0);
  // role benefits (Core pp. 136 to 138), each to 0 at least
  check("obtain: Chief Engineer: engineering teams 1 less", gc([{k: "g", id: "team-engineering"}], {role: "Chief Engineer"}).opp === 0 && gc([{k: "g", id: "team-science"}], {role: "Chief Engineer"}).opp === 1);
  check("obtain: Chief of Security: weapons and security teams 1 less, Escalation unchanged", (x => x.opp === 0 && x.esc === 3)(gc([{k: "w", name: "Phaser rifle (type-3)"}, {k: "g", id: "team-security"}], {role: "Chief of Security"})));
  check("obtain: Chief Medical Officer: medical equipment and teams 1 less", gc([{k: "g", id: "medkit"}, {k: "g", id: "team-medical"}, {k: "g", id: "torch"}], {role: "Chief Medical Officer"}).opp === 1);
  check("obtain: Merchant: no Opportunity on up to three items", gc([{k: "g", id: "sled"}, {k: "g", id: "torch"}, {k: "g", id: "beacon"}, {k: "g", id: "imager"}], {merchant: true}).opp === 1);
  check("gear: civilians get no uniform (p. 141)", !R.gearStdNames(R.startingGear({starfleet: false}).gear).includes("Uniform") && R.gearStdNames(R.startingGear({starfleet: true}).gear).includes("Uniform"));
  // standard issue and obtain costs, build E (Core pp. 138, 141, 189, 224, 238, 239; Species pp. 14, 16, 111; TM pp. 11, 43)
  {
    const mil = R.startingGear({military: true, sidearm: "Disruptor pistol", rank: "Ensign"});
    check("gear: a military (non-Starfleet) character gets a uniform and their pick of type-2 or disruptor (p. 141)", mil.weapons[0] === "Disruptor pistol" && !mil.gear.civ && R.gearStdNames(mil.gear).includes("Uniform") && R.startingGear({military: true}).weapons[0] === "Phaser type-2");
    check("gear: medical staff may use a medical tricorder (p. 141); others the tricorder", R.gearStdNames(sg({major: "medicine"}).gear).includes("Tricorder (or a medical tricorder)") && R.gearStdNames(sg({major: "engineering"}).gear).includes("Tricorder") && !R.gearStdNames(R.startingGear({talents: ["Cybernetic Arm (Medical)"]}).gear).includes("Tricorder (or a medical tricorder)"));
    eq("gear: Custom Tools, Heirloom (and its blade form), Barzan breather implants, the Breathing Apparatus trait are standard issue", [R.startingGear({talents: ["Custom Tools"]}).gear.stdx, R.startingGear({talents: ["Heirloom"]}).gear.stdx, R.startingGear({talents: ["Heirloom"]}).weapons, R.startingGear({species: "Barzan"}).gear.stdx, R.startingGear({species: "Benzite", traits: ["Benzite", "Breathing Apparatus"]}).gear.stdx, R.startingGear({species: "Benzite"}).gear.stdx], [["Custom Tools"], ["Heirloom"], ["Blade"], ["Breather implants"], ["Breathing apparatus"], undefined]);
    check("gear: named standard items show on the standard line", R.gearStdNames({std: ["toolkit"], stdx: ["Custom Tools"]}).slice(-2).join() === "Engineering toolkit,Custom Tools");
    const cx = R.gearClean({std: ["armour"], stdx: ["Heirloom", "Heirloom", ""], stdw: ["Disruptor pistol"], duty: "medical", carried: [], worn: "armour"});
    check("gear: cleaning keeps standard armour, named standard items, standard weapons and the duty", JSON.stringify(cx) === JSON.stringify({std: ["armour"], carried: [], worn: "armour", duty: "medical", stdx: ["Heirloom"], stdw: ["Disruptor pistol"]}), cx);
    check("gear: a weapon the GM made standard costs no Escalation (p. 239)", R.stdIssueWpn({gear: {stdw: ["Phaser rifle (type-3)"]}}, {name: "Phaser rifle (type-3)"}) && !R.stdIssueWpn({gear: {}}, {name: "Phaser rifle (type-3)"}));
    check("obtain: an item needed for the task ahead costs no Opportunity; its Escalation is added (pp. 238, 239; R158)", (x => x.opp === 0 && x.esc === 1 && x.lines[0].need)(gc([{k: "g", id: "armour", need: true}])) && gc([{k: "g", id: "armour"}, {k: "g", id: "torch", need: true}]).opp === 1);
    check("obtain: armour that is part of their culture's uniform has no Escalation (p. 239)", (x => x.esc === 0 && x.opp === 1)(gc([{k: "g", id: "armour"}], {uniformArmour: true})) && gc([{k: "g", id: "forcefield"}], {uniformArmour: true}).esc === 2);
    check("obtain: a 32nd-century uniform makes the environment suit free (TM p. 43)", gc([{k: "g", id: "evsuit"}], {suit32: true}).opp === 0);
    check("obtain: through a Merchant, a gear-list item the GM must allow adds 1 Threat (p. 138)", gc([{k: "g", id: "multikey"}], {merchant: true}).rare === 1 && gc([{k: "g", id: "torch"}], {merchant: true}).rare === 0);
    check("obtain: a science lab is Opportunity 2, a Potency 2 trait (p. 189)", gc([{k: "g", id: "lab"}]).opp === 2 && R.gearPickInfo({k: "g", id: "lab"}, []).potency === 2 && R.gearPickInfo({k: "g", id: "lab"}, []).kind === "trait");
    check("obtain: Modular Laboratories: the first lab costs 0, the second 1, then 2 (p. 224)", [0, 1, 2].map(n => gc([{k: "g", id: "lab"}], {modular: true, labs: n}).opp).join() === "0,1,2");
  }
}
// ---- rule modifiers, group D: ship numbers and avoiding Injury
{
  eq("Chief Tactical Officer: extra ship damage 1 a point (Core p. 137)", [R.dmgCost(["Versatile 2"], true), R.dmgCost(["Versatile 2"], false), R.dmgCost(["Intense"], true)], [1, 2, 1]);
  eq("roles match by words or the builder's id", [R.roleIs({role: "Chief Tactical Officer"}, "Chief Tactical Officer"), R.roleIs({fin: {role: "chief-tactical-officer"}}, "Chief Tactical Officer"), R.roleIs({role: "Chief of Security"}, "Chief Tactical Officer"), R.roleIs({}, "")], [true, true, false, false]);
  eq("Calibrate Weapons +1; Calibrated Munitions +2, and +1 more with a Calibration weapon (TM p. 12)", [R.calibrateDmg(true, false, ["Calibration"]), R.calibrateDmg(true, true, ["High Yield"]), R.calibrateDmg(true, true, ["Calibration", "Intense"]), R.calibrateDmg(false, true, ["Calibration"]), R.calibrateDmg(false, false, [])], [1, 2, 3, 1, 0]);
  const rem = {kind: "pc", stress: 2, stressMax: 10, special: [{name: "Familiar with Suffering"}]};
  eq("Familiar with Suffering: the first Stress in a scene is 1, then the full amount", [R.stressTaken(rem, 4, {sceneId: "s1"}), R.stressTaken(Object.assign({}, rem, {fws: "s1"}), 4, {sceneId: "s1"}).n, R.stressTaken(Object.assign({}, rem, {fws: "s1"}), 4, {sceneId: "s2"}).n], [{n: 1, fws: true, canDefy: false, defy: false, threat: 0}, 4, 1]);
  const kel = {kind: "pc", stress: 2, stressMax: 10};
  eq("Intense Defiance: 1 Threat for 1 less Stress, a Kellerun's choice (Species p. 60)", [R.stressTaken(kel, 3, {species: "Kellerun"}), R.stressTaken(kel, 3, {species: "Kellerun", defy: true}), R.stressTaken(kel, 3, {species: "Human", defy: true}).n], [{n: 3, fws: false, canDefy: true, defy: false, threat: 0}, {n: 2, fws: false, canDefy: true, defy: true, threat: 1}, 3]);
  eq("Intense Defiance: once a mission, only while Fatigued", [R.defyRecoverOk(Object.assign({}, kel, {stress: 10}), "Kellerun", 1), R.defyRecoverOk(Object.assign({}, kel, {stress: 10, defyM: 1}), "Kellerun", 1), R.defyRecoverOk(Object.assign({}, kel, {stress: 10, defyM: 1}), "Kellerun", 2), R.defyRecoverOk(kel, "Kellerun", 1), R.defyRecoverOk(Object.assign({}, kel, {stress: 10}), "Human", 1)], [true, false, true, false, false]);
  eq("Perfect Soldier: Jem'Hadar take no Stun Injuries (Species p. 58)", [R.stunImmune("Jem'Hadar"), R.stunImmune("Jem’Hadar"), R.stunImmune("Vorta")], [true, true, false]);
  {
    // Starfleet awards in play (Core pp. 173 to 175; awards.js)
    const A = R.AW, pc = (aw, x) => Object.assign({kind: "pc", awards: aw, attributes: {daring: 9}}, x), cx = o => Object.assign({crew: true, attr: "reason", dept: "science", focus: false, diff: 3}, o),
      names = (c, o) => R.talentRows(c, cx(o)).map(r => r.name),
      after = (c, o) => R.awardAfter(c, Object.assign({ok: true, comps: 0, mom: true}, o)).map(x => x.k).join();
    eq("every award in play is one of the book's 11", Object.values(A).filter(n => !R.AWARDS.some(a => a.n === n)), []);
    eq("all 11 awards are offered somewhere", R.AWARDS.map(a => a.n).filter(n => !Object.values(A).includes(n) && n !== R.KARAGITE && n !== "Cochrane Medal of Excellence"), []);
    eq("Star Cross: only when a focus applies", [names(pc([A.cross]), {}), names(pc([A.cross]), {focus: true})], [[], [A.cross]]);
    eq("Surgeons' Decoration: only on Medicine", [names(pc([A.surgeon]), {}), names(pc([A.surgeon]), {dept: "medicine"})], [[], [A.surgeon]]);
    eq("an award isn't offered to a supporting character, or unticked", [names(pc([A.cross], {kind: "support"}), {focus: true}), R.talentMods(R.talentRows(pc([A.cross]), cx({focus: true})), {}, 3).crit], [[], false]);
    const sm = (d, on) => R.talentMods(R.talentRows(pc([A.surgeon]), cx({dept: "medicine", diff: d})), {[R.talentRows(pc([A.surgeon]), cx({dept: "medicine"}))[0].key]: {on}}, d);
    eq("Surgeons' Decoration: 2 easier, to a minimum of 1, and a 0 stays 0", [sm(4, true).diff, sm(2, true).diff, sm(1, true).diff, sm(0, true).diff, sm(4, true).aw], [2, 1, 1, 0, [A.surgeon]]);
    const u = pc([A.cross, A.honor, A.honor]); R.awMark(u, A.cross, 1); R.awMark(u, A.honor, 1);
    eq("used: gone for the mission; each Medal of Honor has its own use", [names(u, {focus: true}), R.awLeft(u, A.honor)], [[], 1]);
    R.awMark(u, A.honor, 1); R.awMark(u, A.honor, 1); eq("no more uses than medals held", [R.awLeft(u, A.honor), R.awUsed(u, A.honor)], [0, 2]);
    R.awMark(u, A.cross, -1); eq("taken back, it can be used", names(u, {focus: true}), [A.cross]);
    eq("after a success: 2 bonus Momentum from either; a complication to ignore only when there is one", [after(pc([A.legion, A.honor])), after(pc([A.legion]), {comps: 1}), after(pc([A.legion, A.honor]), {ok: false}), after(pc([A.legion]), {ok: false, comps: 1})], ["honor,legion", "legion,legcomp", "", "legcomp"]);
    eq("the Medal of Honor is once for a task, whatever is held", after(pc([A.honor, A.honor]), {honored: true}), "");
    eq("the Citation: only when Threat paid", [after(pc([A.cite])), after(pc([A.cite]), {threat: true})], ["", "cite"]);
    eq("the Pike Medal: the director's die, unless it is a 1", [after(pc([]), {pike: true, dirDie: 14}), after(pc([]), {pike: true, dirDie: 1}), after(pc([]), {dirDie: 14})], ["pike", "", ""]);
    eq("the Palm Leaf: on social tasks", [R.palmOk(pc([A.palm]), "presence", "security"), R.palmOk(pc([A.palm]), "reason", "command"), R.palmOk(pc([A.palm]), "reason", "science"), R.palmOk(pc([]), "presence", "command")], [true, true, false, false]);
    const tm = R.talentMods([], {}, 2); R.awBonus(tm, A.legion); eq("an award's bonus Momentum: 2 on a success, none on a failure, and it can be taken off", [R.bonusMom(tm, true, 2, 0), R.bonusMom(tm, false, 2, 0), (R.awUnbonus(tm), R.bonusMom(tm, true, 2, 0))], [2, 0, 0]);
  }
  eq("Karagite Order of Heroism: once a mission (Core p. 173)", [R.karagiteOk({awards: [R.KARAGITE]}, 3), R.karagiteOk({awards: [R.KARAGITE], karagite: 3}, 3), R.karagiteOk({awards: [R.KARAGITE], karagite: 2}, 3), R.karagiteOk({awards: []}, 3)], [true, false, true, false]);
  eq("uncontrolled: supporting characters only (Core p. 145)", [R.uncontrolled({kind: "support", unctl: true}), R.uncontrolled({kind: "pc", unctl: true}), R.uncontrolled({kind: "support"})], [true, false, false]);
  eq("Personal Force Field is Xirel's NPC rule, not the forcefield gear (A&A p. 75)", [R.npcRules({special: [{name: "Personal Force Field"}]}).pff, R.npcRules({ff: "on"}).pff], [true, false]);
  const sh = {scale: 4, breaches: {weapons: 2}};
  eq("Independent Weapon Power: one Weapons breach ignored (TM p. 15)", [R.sysDamage(sh, "weapons").n, R.sysDamage(sh, "weapons", 1).n, R.sysDamage(sh, "weapons").destroyed, R.sysDamage(sh, "weapons", 1).destroyed], [2, 1, true, false]);
}
// ---- Determination gained or spent (rules.js detAfter and friends; Core pp. 128, 135 to 138, 262; Species; A&A; Tech Manual)
{
  R.speciesName = c => c.species || ""; // sheetview.js on the pages
  const pc = (name, o) => Object.assign({id: name, name, kind: "pc", sceneId: "s1", det: 1, stress: 5, stressMax: 10, attributes: {control: 9}, special: []}, o),
    sp = (...n) => n.map(name => ({name}));
  eq("det: gains stop at 3, the extra is lost", (c => [R.detAdd(c, 1), c.det])(pc("a", {det: 3})), [{was: 3, now: 3, lost: 1}, 3]);
  eq("det: a spend takes 1", (c => [R.detAdd(c, -1).now, c.det])(pc("a")), [0, 0]);
  let k = pc("k", {special: sp("Relentless")}),
    r = R.detAfter(k, 1, {crew: [k]});
  eq("Relentless: gaining recovers 2 Stress (Species p. 69)", [k.stress, r.stress, r.offers.length], [3, {k: 5}, 0]);
  R.detAfter(k, -1, {crew: [k]});
  eq("Relentless: spending recovers 2 too", k.stress, 1);
  k.stress = k.stressMax; R.detAfter(k, -1, {crew: [k]});
  eq("Relentless: no Stress back while Fatigued (only rest or an ally, Core p. 278)", k.stress, k.stressMax);
  let x = pc("x", {species: "Xindi-Reptilian", special: sp("Cold-Blooded Supremacy"), stress: 6});
  R.detAfter(x, -1, {crew: [x], task: {diff: 3}});
  eq("Cold-Blooded Supremacy: spent on a task, Stress equal to its Difficulty (Species p. 125)", x.stress, 3);
  R.detAfter(x, -1, {crew: [x]});
  eq("Cold-Blooded Supremacy: not when it isn't spent on a task roll", x.stress, 3);
  let a1 = pc("a1"),
    ri = pc("ri", {species: "Risian", stress: 4}),
    away = pc("away", {species: "Risian", sceneId: "s2", stress: 4});
  r = R.detAfter(a1, -1, {crew: [a1, ri, away]});
  eq("Clarity in Peace: an ally spends with the Risian here: an offer, nothing recovered yet (Species p. 100; ruling R138, asked each time)",
    [r.offers.filter(x => x.k === "clarity").map(x => x.byId), a1.stress, ri.stress, away.stress], [["ri"], 5, 4, 4]);
  eq("Clarity in Peace: not when the Risian spends their own, nor on a gain", [R.detAfter(ri, -1, {crew: [a1, ri]}).offers.some(x => x.k === "clarity"), R.detAfter(a1, 1, {crew: [a1, ri]}).offers.some(x => x.k === "clarity")], [false, false]);
  let v = pc("v", {special: sp("Veteran")}),
    xo = pc("xo", {role: "Executive Officer"}),
    md = pc("md", {special: sp("Multi-Discipline (Executive Officer)")});
  r = R.detAfter(v, -1, {crew: [v, xo, md]});
  eq("Veteran and the XO: offers after a spend (Core pp. 128 and 136)", r.offers, [{k: "vet", charId: "v"}, {k: "xo", charId: "v", byId: "xo"}, {k: "xo", charId: "v", byId: "md"}]);
  eq("Veteran: no offer on a gain", R.detAfter(v, 1, {crew: [v]}).offers, []);
  eq("XO: not for their own spend", R.detAfter(xo, -1, {crew: [xo]}).offers, []);
  eq("Veteran: read from the specials, not the notes", R.detAfter(pc("n", {notes: "A veteran of the Dominion War"}), -1, {crew: []}).offers, []);
  eq("Veteran: at or under Control regains it", [R.veteranRegains(v, 9), R.veteranRegains(v, 10), R.veteranRegains(v, 1)], [true, false, true]);
  eq("roles: CO by role or as named at the mission's end, counselor however written", [R.hasRole(pc("c", {role: "Commanding Officer"}), "co"), R.hasRole(pc("c2"), "co", "c2"), R.hasRole(pc("c3"), "co", "zz"), R.hasRole(pc("s", {role: "Ship\u2019s (or Station\u2019s) Counselor"}), "counselor"), R.hasRole(pc("s2", {role: "Counselor"}), "counselor"), R.hasRole({id: "n", kind: "npc", role: "Commanding Officer"}, "co")], [true, true, false, true, true, false]);
  const baj = pc("baj", {species: "Bajoran"}),
    baj2 = pc("baj2", {species: "Bajoran"});
  R.detUse(baj2, "prophets");
  eq("The Will of the Prophets: 3 or more Threat at once, once an adventure (Core p. 102)", [R.prophetsDue([baj, baj2, a1], 3).map(c => c.id), R.prophetsDue([baj], 2).length], [["baj"], 0]);
  const xir = {id: "xir", kind: "notable", special: sp("More Latinum Than You Can Imagine")};
  eq("More Latinum Than You Can Imagine: 1 Threat in a Bargain over valuables (A&A p. 75)", [R.npcValueCost(xir, true), R.npcValueCost(xir, false), R.npcValueCost({special: []}, true)], [1, 3, 3]);
  const bz = pc("bz", {species: "Barzan"}),
    kt = pc("kt", {species: "Ktarian"}),
    wb = pc("wb", {special: sp("Wrote the Book")});
  eq("Unyielding Resolve: spent and failed (Species p. 14)", [R.detRoll(bz, {spent: true, ok: false}).unyielding, R.detRoll(bz, {spent: true, ok: true}).unyielding, R.detRoll(bz, {ok: false}).unyielding], [true, false, false]);
  eq("Deep Determination: succeeded, could have spent, didn't (Species p. 68)", [R.detRoll(kt, {ok: true, canSpend: true}).deep, R.detRoll(kt, {ok: true, canSpend: false}).deep, R.detRoll(kt, {ok: true, spent: true, canSpend: true}).deep], [true, false, false]);
  R.detUse(kt, "deep");
  eq("Deep Determination: once a mission", R.detRoll(kt, {ok: true, canSpend: true}).deep, false);
  eq("Wrote the Book: spent on a successful Engineering task (Technical Manual p. 11)", [R.detRoll(wb, {spent: true, ok: true, dept: "engineering"}).double, R.detRoll(wb, {spent: true, ok: true, dept: "science"}).double, R.detRoll(wb, {ok: true, dept: "engineering"}).double], [true, false, false]);
  const h = pc("h", {special: sp("Old as Dirt")});
  eq("Old as Dirt: a focus and a Difficulty under the department (Species p. 53)", [R.oldAsDirt(h, true, 3, 4), R.oldAsDirt(h, true, 4, 4), R.oldAsDirt(h, false, 1, 4), R.oldAsDirt(pc("h0", {det: 0, special: sp("Old as Dirt")}), true, 1, 4)], [true, false, false, false]);
  delete R.speciesName;
}
// rulings R118 (Tactical Countermeasures) and R121 (Don't Look Threatening against a player)
{
  const off = {kind: "pc", departments: {security: 4}, special: [{name: "Tactical Countermeasures"}]}, ship = {kind: "ship", scale: 4, special: [{name: "Adaptive Shield Modulator"}]};
  eq("Modulate Shields: 2; Tactical Countermeasures adds Security (R118); Adaptive Shield Modulator a further 1", [R.modShieldRes({}, null), R.modShieldRes({}, off), R.modShieldRes(ship, off), R.modShieldRes(ship, null)], [2, 6, 7, 3]);
  const yr = {id: "y", name: "Y", kind: "notable", special: [{name: "Don't Look Threatening"}]};
  eq("Don't Look Threatening: shown to a player attacker too", R.talentRows(yr, {crew: true, atk: "ranged"}, "target").map(r => r.e.n), ["Don't Look Threatening"]);
}
// rulings R123 (Interlink Node) and R124 (Nalok's refund), A&A pp. 39 and 59
{
  const adj = {id: "adj", name: "Adjunct", kind: "notable", sceneId: "s1", traits: ["Borg", "Vulcan", "Adjunct Drone"], pthreat: 3, special: [{name: "Interlink Node", text: ""}]},
    dr = {id: "dr", name: "Tactical Drone 1", kind: "minor", sceneId: "s1", traits: ["Borg"], pthreat: 0},
    med = {id: "md", name: "Drone", kind: "notable", sceneId: "s1", species: "Borg", pthreat: 1},
    other = {id: "o", name: "Klingon", kind: "minor", sceneId: "s1", traits: ["Klingon"], pthreat: 0},
    away = {id: "dw", name: "Borg Drone", kind: "minor", sceneId: "s2", pthreat: 0},
    lib = {id: "lb", name: "Hugh", kind: "pc", sceneId: "s1", traits: ["Borg"], special: [{name: "Interlink Node", implant: true}]},
    impl = {id: "ni", name: "Liberated", kind: "notable", sceneId: "s1", traits: ["Borg"], pthreat: 5, special: [{name: "Interlink Node", implant: true}]};
  R.state = {chars: [adj, dr, med, other, away, lib, impl]};
  eq("Interlink Node: a Borg drone is told by a Borg trait, its name or species; never the crew", [dr, med, other, away, lib].map(R.isBorgDrone), [true, true, false, true, false]);
  eq("Interlink Node: the Adjunct in the same scene, not another scene, not itself, not an implant", [(R.linkOf(dr, R.state.chars) || {}).id, R.linkOf(away, R.state.chars), R.linkOf(adj, R.state.chars), R.linkOf(other, R.state.chars)], ["adj", null, null, null]);
  eq("Interlink Node: own Personal Threat, then the Adjunct's, then the pool", R.npcSpend(med, 5, 4, false), {ok: true, personal: 1, pool: 1, add: 0, link: 3, linkId: "adj"});
  eq("Interlink Node: a Minor drone pays from the Adjunct, and can afford what the pool alone can't", [R.npcSpend(dr, 2, 0, false), R.threatPay(dr, 4, 0, false, true).ok], [{ok: true, personal: 0, pool: 0, add: 0, link: 2, linkId: "adj"}, false]);
  eq("Interlink Node: pool first keeps both Personal Threats for last", R.npcSpend(Object.assign({}, med, {poolFirst: true}), 3, 2, false), {ok: true, personal: 1, pool: 2, add: 0});
  eq("Interlink Node: the GM's order, the Adjunct's before its own or after the pool (R123)", [R.npcSpend(Object.assign({}, med, {payOrder: "aop"}), 4, 2, false), R.npcSpend(Object.assign({}, med, {payOrder: "opa"}), 3, 1, false), R.npcSpend(Object.assign({}, med, {payOrder: "poa"}), 9, 2, false).ok],
    [{ok: true, personal: 1, pool: 0, add: 0, link: 3, linkId: "adj"}, {ok: true, personal: 1, pool: 1, add: 0, link: 1, linkId: "adj"}, false]);
  eq("Interlink Node: Threat already set aside in the same roll", R.npcSpend(Object.assign({}, dr, {linkSpent: 2}), 2, 5, false), {ok: true, personal: 0, pool: 1, add: 0, link: 1, linkId: "adj"});
  eq("Interlink Node: a defeated Adjunct, or one on the other side, doesn't pay", [R.linkOf(dr, [Object.assign({}, adj, {defeated: true})]), R.linkOf(dr, [Object.assign({}, adj, {ally: true})])], [null, null]);
  eq("Interlink Node: the Threat a split spends", R.paySpent({personal: 1, link: 2, pool: 1, add: 4}), 4);
  delete R.state;
  eq("Interlink Node: no state, no change (the phone and the builder)", R.npcSpend(dr, 1, 1, false), {ok: true, personal: 0, pool: 1, add: 0});
  const nal = {id: "n", kind: "major", attributes: {control: 9}, special: [{name: "Never Spend More for an Acquisition Than You Have To"}]};
  eq("Nalok: 3 or more at once, only with the rule, never for the crew", [R.nalokDue(nal, 3), R.nalokDue(nal, 2), R.nalokDue({kind: "major", special: []}, 5), R.nalokDue(Object.assign({}, nal, {kind: "pc"}), 5)], [true, false, false, false]);
  eq("Nalok: at or under Control comes back, to Personal Threat if any came from it", [R.nalokRoll(nal, 9, 1), R.nalokRoll(nal, 10, 1).ok, R.nalokRoll(nal, 1, 0).to], [{v: 9, control: 9, ok: true, to: "personal"}, false, "pool"]);
}
// ruling R125: Trauma and scars, an optional rule (23rd Century Campaign Guide pp. 20 and 21)
{
  const t = () => ({id: "t", kind: "pc", sceneId: "s", stress: 6, stressMax: 8, det: 1, values: ["Never again", "Duty first", "Trust the crew"], trauma: ["Never again", "Gone"], tuse: {}, special: []});
  eq("Trauma: the switch is off without campaign settings", [R.traumaOn(), (R.state = {campaign: {trauma: true}}, R.traumaOn())], [false, true]);
  delete R.state;
  const a = t();
  eq("Trauma: only a value still on the sheet, only a player character", [R.isTrauma(a, "Never again"), R.isTrauma(a, "Gone"), R.isTrauma(Object.assign(t(), {kind: "support"}), "Never again"), R.traumasOf(a)], [true, false, false, ["Never again"]]);
  R.traumaSync(a, true);
  eq("Trauma: 2 less maximum Stress each; Stress over it comes down", [a.stressMax, a.tsm, a.stress], [6, 2, 6]);
  a.trauma.push("Duty first");
  R.traumaSync(a, true);
  eq("Trauma: a second one takes 2 more off", [a.stressMax, a.tsm, a.stress], [4, 4, 4]);
  R.traumaSync(a, false);
  eq("Trauma: switched off, the maximum comes back", [a.stressMax, a.tsm], [8, 0]);
  const low = Object.assign(t(), {stressMax: 3, trauma: ["Never again", "Duty first"]});
  R.traumaSync(low, true);
  R.traumaSync(Object.assign(low, {trauma: ["Never again"]}), true);
  eq("Trauma: never below 0, and the base is kept", [low.stressMax, low.tsm], [1, 2]);
  const b = t();
  eq("Trauma for Determination: 1 Stress, then 1 more each use this adventure", [R.traumaCost(b, "Never again"), R.traumaCost(Object.assign(t(), {tuse: {"Never again": 2}}), "Never again")], [1, 3]);
  eq("Trauma for Determination: the Stress taken", R.traumaSpend(b, "Never again"), {ok: true, trauma: true, want: 1, cost: 1, fws: false, stress: 7, comp: false});
  eq("Trauma for Determination: past the maximum the track fills and a complication follows", (({stress, comp}) => [stress, comp])(R.traumaSpend(Object.assign(t(), {stress: 7, tuse: {"Never again": 1}}), "Never again")), [8, true]);
  eq("Trauma for Determination: not while Fatigued, not crossed out; an ordinary value costs nothing", [R.traumaSpend(Object.assign(t(), {stress: 8}), "Never again").ok, R.traumaSpend(Object.assign(t(), {tcross: ["Never again"]}), "Never again").ok, R.traumaSpend(b, "Duty first")], [false, false, {ok: true, trauma: false}]);
  eq("Trauma for Determination: Familiar with Suffering cuts it to 1", R.traumaSpend(Object.assign(t(), {special: [{name: "Familiar with Suffering"}], tuse: {"Never again": 3}}), "Never again").cost, 1);
  eq("Trauma: what they can draw on, with the switch on and off", [R.detUsable(Object.assign(t(), {stress: 8}), true), R.detUsable(Object.assign(t(), {stress: 8}), false).length, R.traumaTag(b, "Never again", true), R.traumaTag(b, "Never again", false)], [["Duty first", "Trust the crew"], 3, "Trauma: 1 Stress", ""]);
  eq("Trauma: a challenged one is crossed out", [R.isChallenged(Object.assign(t(), {tcross: ["Never again"]}), "Never again"), R.usableValues(Object.assign(t(), {tcross: ["Never again"]})).length], [true, 2]);
  eq("Trauma: complying gives 2 Stress back, 1 more per potency added; none while Fatigued (R173)", [R.traumaComply(0), R.traumaComply(2), R.traumaComply(2, true)], [2, 4, 0]);
  eq("Trauma: challenging while Fatigued or Injured makes one", [R.traumaRisk(t()), R.traumaRisk(Object.assign(t(), {stress: 8})), R.traumaRisk(Object.assign(t(), {injuries: [{name: "Cut", sev: 2}]})), R.traumaRisk(Object.assign(t(), {kind: "support", stress: 8}))], [false, true, true, false]);
  eq("Trauma: every value one, and the character retires", [R.traumaRetire(t()), R.traumaRetire(Object.assign(t(), {values: ["Never again"]}))], [false, true]);
  eq("Trauma: a reworded value keeps its mark, by text or by place", [R.keepMarks(["a", "b"], ["b", "a"], ["a"]), R.keepMarks(["a", "b"], ["a", "c"], ["b"]), R.keepMarks(["a", "b"], ["c"], ["b"])], [["a"], ["c"], []]);
  const sc = Object.assign(t(), {traits: ["Human", "Lost arm"], scars: [{name: "Lost arm", kind: "physical"}, {name: "Gone", kind: "emotional"}], scarSess: 2});
  eq("Scars: only those still among the traits; Determination once a session", [R.scarsOf(sc).map(x => x.name), R.scarDetOk(sc, 2), R.scarDetOk(sc, 3), R.scarDetOk(t(), 3)], [["Lost arm"], false, true, false]);
}
{ // R184: the spend table names only Immediate what is Immediate in every combat; ship combat's extra minor action is said in its row
  const E = JSON.parse(fs.readFileSync(path.join(root, "data/tasks.json"), "utf8")).find(e => e.id === "momentum-spends").table.rows;
  eq("Momentum spends: Immediate only for dice and the initiative", E.filter(r => /Immediate/.test(r[0])).map(r => r[0].split(" (")[0]), ["Buy d20s", "Keep the initiative"]);
  eq("Extra minor action: Immediate in ship combat only", E.filter(r => /^Extra minor/.test(r[0])).map(r => [r[1], /In ship combat this is Immediate/.test(r[2])]), [["1", true]]);
}
{ // the written combat rules say what the app does (R05, R114, R184, R191, Core p. 145)
  const C = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, "data/conflict.json"), "utf8")).map(e => [e.id, JSON.stringify(e)])),
    PR = JSON.parse(fs.readFileSync(path.join(root, "data/player_rules.json"), "utf8")).rules;
  eq("Combat rules text", [/still gain any Momentum/.test(C.persuasion), /still gain any Momentum/.test(JSON.stringify(PR.persuasion)), /as many successes as the liar/.test(C["social-tools"]),
    /uncontrolled supporting character can't avoid/.test(C["npc-harm"]), /can't avoid an Injury/.test(JSON.stringify(PR["npc-harm"])), /enemy NPC chooses it, spend 1/.test(C.attack),
    /Extra minor action","1","After a successful task/.test(C["combat-momentum"]), PR.falling.details], [true, true, true, true, true, true, true, null]);
}
{ // the written ship rules say what the app does (R95, R99, R101, R179, R180, R184, R189, Core pp. 190, 229, 232, 308)
  const S = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, "data/starships.json"), "utf8")).map(e => [e.id, JSON.stringify(e)]));
  eq("Ship rules text", [/enemy ship fires them, spend 1 instead/.test(S["ship-attack"]), /Each player, once a scene, Opportunity 2/.test(S["ship-locations"]), /launch or land while the ship's shields are up/.test(S["ship-locations"]),
    /half the zones moved \(round up\)/.test(S["ship-stats"]), /at least as many successes as the fleeing/.test(S["going-to-warp"]), /one charge a scene/.test(S["npc-ships"]), /costs 1 Momentum, or adds 1 Threat/.test(S["ship-combat-basics"]),
    /take days or more, usually between adventures\. A single breach takes about 6 hours/.test(S.repairs), /instead of every 2/.test(S.mines), /Roll on this table again/.test(S["ship-damage"])], Array(10).fill(true));
  eq("Ship tables on the GM side speak of the character, not you", Object.values(S).filter(t => /\byour? next turn|\byou(r|) (ship|assist|take)/i.test(t)).length, 0);
}
{ // the written GM and gear rules say what the app does (R13, R14, R26, R158, R166, R181, R183, R185, A&A p. 12, Core p. 239)
  const load = f => Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, "data/" + f + ".json"), "utf8")).map(e => [e.id, e])), G = load("gm"), E = load("gear"), t = e => JSON.stringify(e);
  eq("GM and gear rules text", [/can't bring in a Major NPC as a reinforcement/.test(t(G["spending-threat"])), /item with an Escalation cost/.test(t(G["gaining-threat"])), /share one use a scene/.test(t(G["npc-categories"])),
    /You choose whether an ally takes turns/.test(t(G["npc-allies"])), /always mark at least 1/.test(t(G["extended-consequences"])), /gains Momentum once/.test(t(G["creature-rules"])),
    /costs no Opportunity, but any Escalation still applies/.test(t(E["obtaining-gear"])), /pay its Escalation again/.test(t(E["obtaining-gear"]))], Array(8).fill(true));
  // push.js turns these two tables into spend buttons: it reads the count to start from out of the cost
  const cost = (id, n) => G[id].table.rows.find(r => r[0] === n)[1];
  eq("the Threat tables still drive the spend buttons", [cost("narrative-threat", "Reversal"), cost("narrative-threat", "Divide the group"), cost("spending-threat", "Minor NPC reinforcement"), cost("spending-threat", "NPC acts first in a conflict")],
    ["2 per PC present", "1 per PC in the larger part", "1 each", "1"]);
}
console.log(fails ? "RULES FAILED: " + fails + " of " + n : "RULES OK (" + n + " checks)");
process.exit(fails ? 1 : 0);
