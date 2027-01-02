// ---- Starfleet awards in play (Core pp. 173 to 175; AWARDS in rules.js). Each benefit is once a mission: c.detUsed counts the uses, and
// ending the mission clears it. Shared by the GM screen and the phones: nothing here changes the game, it says what can be offered.
// The Cochrane Medal and the Karagite Order keep their own marks (roller.js cochReroll, rules.js karagiteOk).
const AW = {
  pike: "Christopher Pike Medal of Valor",
  grankite: "Grankite Order of Tactics",
  legion: "Legion of Honor",
  palm: "Palm Leaf of (X) Peace Mission",
  cross: "Star Cross",
  cite: "Starfleet Citation for Conspicuous Gallantry",
  deco: "Starfleet Decoration of Gallantry",
  honor: "Starfleet Medal of Honor",
  surgeon: "Starfleet Surgeons' Decoration"
};
const awMission = () => (typeof state !== "undefined" && state ? state.missionNo || 1 : typeof pub !== "undefined" && pub ? pub.mission || 1 : 1);
// how many times an award was used this mission, and how many uses are left: one for each one held (only the Medal of Honor can be held twice, p. 174)
const awUsed = (c, n) =>
  n === KARAGITE ? (c.karagite && c.karagite === awMission() ? 1 : 0) : n === "Cochrane Medal of Excellence" ? (detUsed(c, "cochrane") ? 1 : 0) : Math.max(0, +((c && c.detUsed) || {})["aw:" + n] || 0);
const awLeft = (c, n) => (c && c.kind === "pc" ? Math.max(0, list(c.awards).filter(x => x === n).length - awUsed(c, n)) : 0);
// marks a use (d 1) or takes it back (d -1)
function awMark(c, n, d) {
  const held = list(c && c.awards).filter(x => x === n).length,
    now = clamp(awUsed(c, n) + d, 0, held);
  if (!held) return;
  if (n === KARAGITE) c.karagite = now ? awMission() : 0;
  else c.detUsed = Object.assign({}, c.detUsed, {[n === "Cochrane Medal of Excellence" ? "cochrane" : "aw:" + n]: n === "Cochrane Medal of Excellence" ? !!now : now});
}
// before the roll: rows beside the talents (talentfx.js talentRows); ticked, the award is used as the dice are rolled (tm.aw)
const AWARD_FX = [
  // a focus must apply (p. 174)
  {n: AW.cross, aw: AW.cross, t: c => c.crew && c.focus, s: "Dice at or under twice your department count 2. Once a mission.", fx: {crit: 1}},
  {n: AW.surgeon, aw: AW.surgeon, t: c => c.crew && c.dept === "medicine", s: "2 Difficulty lower (not below 1). Once a mission.", fx: {diff: -2, floor: 1}}
];
const awardRows = (c, ctx) => (c && c.kind === "pc" ? AWARD_FX.filter(e => awLeft(c, e.aw) && e.t(ctx)) : []);
// Palm Leaf (p. 174): a Persuade task to prevent violence, for Momentum equal to its Difficulty and no roll. Which task is a Persuade
// task is the table's to say, so it is offered on social ones: Presence, or the Command department
const palmOk = (c, attr, dept) => awLeft(c, AW.palm) > 0 && (attr === "presence" || dept === "command");
const palmText = n => "Palm Leaf, for a Persuade task to prevent violence. Spend " + n + " Momentum and it succeeds without a roll. Once a mission.";
// after the roll: what the roller, or the one who Directed them, can use now. o: ok, comps, threat (bought dice or another Immediate spend
// was paid by adding Threat), mom (bonus Momentum can be spent here), honored (a Medal of Honor was used on this task), dir ({c, name}: the
// leader, and dirDie, their die), pike (their medal is unused)
function awardAfter(c, o) {
  const out = [];
  if (o.pike && o.dirDie > 1) out.push({n: AW.pike, k: "pike", b: AW.pike + (o.dirName ? " (" + o.dirName + ")" : ""), d: "The die that assists counts as a 1, not " + o.dirDie + "."});
  if (o.ok && o.mom && awLeft(c, AW.honor) && !o.honored) out.push({n: AW.honor, k: "honor", b: AW.honor, d: "2 bonus Momentum to spend now. It can't be saved."});
  if (o.ok && o.mom && awLeft(c, AW.legion)) out.push({n: AW.legion, k: "legion", b: AW.legion, d: "2 bonus Momentum to spend now. It can't be saved."});
  if (o.comps > 0 && awLeft(c, AW.legion)) out.push({n: AW.legion, k: "legcomp", b: AW.legion, d: "Ignore 1 complication, before the GM says what it does."});
  if (o.threat && awLeft(c, AW.cite)) out.push({n: AW.cite, k: "cite", b: AW.cite, d: "Threat paid for an Immediate spend. Roll 1d20: Daring (" + ((c.attributes || {}).daring || 0) + ") or less takes 1 Threat back out."});
  return out;
}
const awardBox = L =>
  L.length
    ? html`<div class="rSec awBox"><p class="k-group-label">Awards, once a mission</p><div class="hOpts">${L.map(
        x => html`<button type="button" class="btn hAct" data-r="aw" data-k="${x.k}"><b>${x.b}</b><small>${x.d}</small></button>`
      )}</div></div>`
    : "";
// the bonus Momentum an award adds to this roll, as a talent's: spent first and never saved (talentfx.js bonusMom)
const awBonus = (tm, n) => tm && tm.after.push({on: "ok", text: n + ": ", bonus: 2, aw: n});
const awUnbonus = tm => tm && (tm.after = tm.after.filter(a => !a.aw));
// the words for the log: what was ticked, talents and awards apart
const usedWords = tm => (tm ? (tm.used.length ? " Talents used: " + tm.used.join(", ") + "." : "") + (tm.aw.length ? " Awards used: " + tm.aw.join(", ") + "." : "") : "");
