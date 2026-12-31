// ---- Creation in Play (Core pp. 142 and 143): a character ready in a few minutes, the rest decided during play.
// Pure, no page state: cipDerive works everything out from a draft c; tools/rules_test.js tests it.
// The draft: {name, pronouns, role, trait, attr: {control: 0..5 (index into the ratings)}, spPick: [attrs], split: "53" | "44",
//   d1, d2, value, fill: bool, values: [3], focuses: [6], talents: [4], later: {dept: 3 | 2 | 1}}
const CIP = {page: 142, attrs: [10, 10, 9, 9, 8, 7], splits: {53: [5, 3], 44: [4, 4]}, later: [3, 2, 2, 1], values: 3, focuses: 6, talents: 4};
// the values still to name after the first: three, four for the Expert role, whose extra value is about their work (p. 138)
// Orb Experience (Core p. 151) also gives one more value, about the vision's prophecy
const hasOrb = talents => list(talents).some(t => /^orb experience$/i.test(String(t).trim()));
const cipValues = c => CIP.values + ((c || {}).role === "expert" ? 1 : 0) + (hasOrb((c || {}).talents) ? 1 : 0);
// six focuses, plus any the species ability, the role or a talent grants (p. 143; extraFocuses in rules.js).
// ctx.roles and ctx.talents are the builder's lists; without them only the species ability counts
function cipFocuses(c, ctx, talents) {
  const sp = ctx.species || null,
    role = list(ctx.roles).find(x => x.id === (c || {}).role),
    tx = list(talents).map(n => (list(ctx.talents).concat(list(sp && sp.talents)).find(t => t && t.name === n) || {}).text);
  const md = list(talents).some(n => /^multi-?discipline \(ship'?s doctor\)$/i.test(n)) ? ROLE_FOCUSES["Ship's Doctor"] : 0; // the role benefit, through Multi-Discipline (p. 157)
  return CIP.focuses + md + extraFocuses([sp && sp.ability && sp.ability.text, role && role.benefit].concat(tx));
}
function cipDerive(c, ctx) {
  c = c || {};
  const {A, D, F} = ctx,
    sp = ctx.species || null,
    issues = [],
    at = {},
    dp = {},
    idx = c.attr || {},
    str = v => String(v == null ? "" : v).trim();
  // attributes: each of 10, 10, 9, 9, 8, 7 placed once (p. 142), then the species' +1s (p. 143)
  const used = A.map(a => idx[a]).filter(i => Number.isInteger(i) && i >= 0 && i < 6);
  A.forEach(a => (at[a] = Number.isInteger(idx[a]) && CIP.attrs[idx[a]] ? CIP.attrs[idx[a]] : 0));
  const placed = used.length === 6 && new Set(used).size === 6;
  if (!c.role) issues.push("Choose a role.");
  if (!str(c.trait)) issues.push("Give a trait for the career, such as Starfleet Officer.");
  if (!placed) issues.push("Place every attribute rating: " + (6 - new Set(used).size) + " left.");
  let spAt = [],
    spTalents = [];
  if (!sp) issues.push("Choose a species.");
  else {
    const b = ctx.spBonus(sp),
      picks = (c.spPick || []).filter(a => b.from.includes(a)).slice(0, b.choose);
    if (picks.length < b.choose) issues.push("Choose " + (b.choose - picks.length) + " more attribute" + (b.choose - picks.length > 1 ? "s" : "") + " for your species.");
    // talents the species ability grants, free (rules.js abilityTalents): a Betazoid picks Telepathy or Empathy (R66)
    const ag = abilityTalents(sp, c.tele);
    spTalents = ag.got;
    if (ag.left) issues.push("Choose " + ag.from.join(" or ") + ": your species ability gives you one.");
    spAt = ctx.spAttrs(sp, picks);
    if (placed) spAt.forEach(a => (at[a] += 1));
  }
  // two departments: 5 and 3, or 4 and 4; the other four start blank (p. 143)
  D.forEach(k => (dp[k] = 0));
  const pair = CIP.splits[c.split];
  if (!pair) issues.push("Choose 5 and 3, or 4 and 4.");
  if (!c.d1 || !c.d2 || c.d1 === c.d2 || !D.includes(c.d1) || !D.includes(c.d2)) issues.push("Choose two departments.");
  else if (pair) {
    dp[c.d1] = pair[0];
    dp[c.d2] = pair[1];
  }
  if (!str(c.value)) issues.push("Write one value.");
  const rest = D.filter(k => k !== c.d1 && k !== c.d2),
    values = [str(c.value)].filter(Boolean),
    focuses = [],
    talents = [],
    more = [],
    left = CIP.later.slice();
  // the rest: left open for play, or filled in now
  if (c.fill) {
    more.push(...(c.values || []).map(str).filter(Boolean).slice(0, cipValues(c)));
    values.push(...more);
    talents.push(...(c.talents || []).map(str).filter(Boolean).slice(0, CIP.talents));
    focuses.push(...(c.focuses || []).map(str).filter(Boolean).slice(0, cipFocuses(c, ctx, talents)));
    let twice = false;
    rest.forEach(k => {
      const n = (c.later || {})[k];
      if (!n) return;
      const i = left.indexOf(n);
      if (i < 0) twice = true;
      else {
        left.splice(i, 1);
        dp[k] = n;
      }
    });
    if (twice) issues.push("Each of 3, 2, 2 and 1 goes to one department.");
  }
  // the final limits (p. 132) still hold for whatever is filled in
  const up = talents.includes("Untapped Potential"),
    aMax = up ? F.untappedAttrMax : F.attrMax,
    dMax = up ? F.untappedDeptMax : F.deptMax;
  // Untapped Potential lowers the ceiling only: several may sit at it (the owner's ruling on p. 127)
  if (A.some(a => at[a] > aMax) || (!up && A.filter(a => at[a] === aMax).length > 1))
    issues.push("Attributes go over the limit: " + aMax + " at most" + (up ? " with Untapped Potential" : ", and only one at " + aMax) + ".");
  if (D.some(k => dp[k] > dMax) || (!up && D.filter(k => dp[k] === dMax).length > 1))
    issues.push("Departments go over the limit: " + dMax + " at most" + (up ? " with Untapped Potential" : ", and only one at " + dMax) + ".");
  const open = {
    values: cipValues(c) - more.length,
    focuses: cipFocuses(c, ctx, talents) - focuses.length,
    talents: CIP.talents - talents.length,
    depts: left
  };
  return {at, dp, values, focuses, talents, spTalents, open, rest, spAt, placed, issues, ready: !issues.length, nFocus: cipFocuses(c, ctx, talents)};
}
// what is left to decide in play, in words
function cipOpenText(o) {
  if (!o) return "";
  const p = [];
  if (o.values) p.push(o.values + (o.values === 1 ? " value" : " values") + " (each gives 1 Determination when defined during a task it applies to)");
  if (o.focuses) p.push(o.focuses + (o.focuses === 1 ? " focus" : " focuses"));
  if (o.talents) p.push(o.talents + (o.talents === 1 ? " talent" : " talents"));
  if (o.depts && o.depts.length) p.push("departments at " + o.depts.join(", "));
  return p.join("; ");
}
