// ---- a character from the Lifepath builder (file or code), made ready for the sheets: shared by the GM page
// (requests.js, play.js) and the player reference (reference.js). WEAPONS reads the weapons table in the page's rules data.
const WEAPONS = () => {
  const e = byId["weapons-table"];
  return e && e.table
    ? e.table.rows
        .map(r => ({name: r[0], type: r[1], injury: r[2], severity: +r[3], size: r[4], qualities: r[5], cost: r[6] || ""}))
    : [];
};
// a builder sheet, cleaned: numbers in range, weapons from the table, talents with their text
function cleanSheet(x) {
  x = x && typeof x === "object" ? x : {};
  const str = (v, n) =>
      String(v == null ? "" : v)
        .trim()
        .slice(0, n),
    arr = (v, k, n) =>
      (Array.isArray(v) ? v : [])
        .map(y => str(y, n))
        .filter(Boolean)
        .slice(0, k);
  const int = (v, lo, hi, d) => {
    const n = parseInt(v, 10);
    return isNaN(n) ? d : clamp(n, lo, hi);
  };
  const attributes = {},
    departments = {},
    a = x.attributes || {},
    d = x.departments || {};
  ATTR.forEach(k => (attributes[k] = int(a[k], 6, 13, 8)));
  DEPT.forEach(k => (departments[k] = int(d[k], 0, 5, 1)));
  const wt = WEAPONS(),
    attacks = (Array.isArray(x.weapons) ? x.weapons : [])
      .slice(0, 6)
      .map(n => wt.find(w => w.name === String(n)))
      .filter(Boolean);
  const extra = {};
  // heritage: the other parent's species for a mixed-heritage character (Core p. 99)
  ["pronouns", "role", "rank", "pastime", "heritage"].forEach(k => {
    if (k in x && str(x[k], 60)) extra[k] = str(x[k], 60);
  });
  const gear = gearClean(x.gear); // gear.js: standard issue, carried and worn (mockup row R)
  if (gear) extra.gear = gear;
  if (Array.isArray(x.talents)) extra.special = talentSpecial(str(x.species, 60), x.talents, str(x.untapped, 12), extra.heritage);
  // Borg implants (Species p. 77): each a special marked implant, with its text from the species
  if (Array.isArray(x.implants) && x.implants.length) {
    const sp = DATA.find(e => e.section === "species" && e.title === str(x.species, 60)),
      known = list(sp && sp.implants);
    extra.special = list(extra.special).concat(
      x.implants
        .slice(0, 3)
        .map(n => known.find(i => i.name === str(n, 60)))
        .filter(Boolean)
        .map(i => ({name: i.name, text: i.text, implant: true}))
    );
    // the species ability says what the implants cost (Species p. 76)
    const n = implantsOf(extra).length,
      ab = extra.special.find(s => s.name === "Borg Implants");
    if (ab && n) ab.text = "Implants: " + implantsOf(extra).join(", ") + ". Medicine tasks on you +" + n + " Difficulty; complication range of tasks related to social interaction +" + n + ". " + ab.text;
  }
  // Creation in Play: what is still open, to be named during play (Core p. 143); departments only from 3, 2, 2 and 1
  if (x.open && typeof x.open === "object") {
    const pool = CIP.later.slice(),
      depts = (Array.isArray(x.open.depts) ? x.open.depts : []).map(n => parseInt(n, 10)).filter(n => {
        const i = pool.indexOf(n);
        return i >= 0 && pool.splice(i, 1);
      });
    // values: four open for an Expert (Core p. 138), five with Orb Experience too (p. 151)
    extra.open = {values: int(x.open.values, 0, 5, 0), focuses: int(x.open.focuses, 0, 12, 0), talents: int(x.open.talents, 0, 4, 0), depts};
  }
  return Object.assign(extra, {
    name: str(x.name, 60) || "Unnamed",
    species: str(x.species, 60),
    attributes,
    departments,
    stressMax: int(
      x.stressMax,
      0,
      20,
      stressMaxOf({attributes, departments}, stressTexts({species: x.species, traits: arr(x.traits, 6, 60)}))
    ),
    attacks,
    focuses: arr(x.focuses, 12, 40), // six, plus up to 2 from a species, 2 from a role and some from talents (Core p. 132)
    values: arr(x.values, 6, 160),
    traits: arr(x.traits, 6, 60),
    notes: str(x.notes, 2000)
  });
}
// the species ability and each talent, with their text, so they show as chips on the character's card
function talentSpecial(spName, names, untapped, sp2Name) {
  const sp = DATA.find(e => e.section === "species" && e.title === spName),
    sp2 = sp2Name ? DATA.find(e => e.section === "species" && e.title === sp2Name) : null, // mixed heritage: its talents too
    out = [];
  if (sp && sp.ability && sp.ability.text) out.push({name: sp.ability.name || "Species ability", text: sp.ability.text});
  names.slice(0, 8).forEach(n => {
    n = String(n).slice(0, 60);
    const t = DATA.find(e => e.section === "talents" && (e.title === n || talChoiceKey(e.title) === talChoiceKey(n)));
    let text = t ? t.summary : "";
    [sp, sp2].forEach(s => {
      const l = !t && !text && s ? (s.details || []).find(x => x.startsWith("Talent, " + n + ":")) : null;
      if (l) text = l.slice(("Talent, " + n + ": ").length);
    });
    if (n === "Untapped Potential" && untapped) text = "Chosen attribute: " + cap(untapped) + ". " + text;
    out.push({name: n, text: text || "See the rulebook."});
  });
  return out;
}
