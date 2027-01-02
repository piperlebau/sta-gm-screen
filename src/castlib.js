// ---- the supporting cast, shared by the GM page and the phones (docs/plan/cast-tracker.md): the improvements a supporting
// character can take when they come back in a later adventure (Core p. 146), and a talent's requirement
const IMP = {value: 4, attr: 1, dept: 1, focus: 3, talent: 4};
// the EMH and crew holograms don't improve when they are brought in (Core pp. 219 and 222)
const noImprove = c => !!(c.emh || c.aech);
const impLeft = (c, k) => Math.max(0, IMP[k] - (((c && c.improved) || {})[k] || 0));
const canImprove = c => !!c && !noImprove(c) && Object.keys(IMP).some(k => impLeft(c, k) > 0);
// ---- talents gained in play (pp. 146 and 167): checked against the talent list's requirement (rules.js talentReq), never
// blocked for the GM (who can allow it)
// a Species Sourcebook species' talents are in its own entry (build.py: tal), so they are looked up there
const spTal = t => ({title: t.name, summary: t.text, req: t.req, cost: t.req, page: t.page, book: "species", section: "talents", group: "Species talents"});
const talEntry = n => {
  if (!n) return null;
  const e = DATA.find(x => x.section === "talents" && talentKey(x.title) === talentKey(n));
  if (e) return e;
  for (const s of DATA) if (s.section === "species") for (const t of s.tal || []) if (talentKey(t.name) === talentKey(n)) return spTal(t);
  return null;
};
function talReqOf(c, n) {
  const e = talEntry(n);
  if (!c || !e) return {ok: true};
  return talentReq(e.req || e.cost, {species: speciesName(c), species2: c.heritage || "", at: c.attributes, dp: c.departments, support: c.kind === "support", values: list(c.values).length, talents: list(c.special).filter(x => talEntry(x.name) && talentKey(x.name) !== talentKey(n)).length, inPlay: true});
}
// talents they could take when brought back: a different one each time (p. 146); their own species' talents too
const backTalents = c => {
  const sp = String(speciesName(c) || "").trim().toLowerCase();
  return DATA.filter(
    x => x.section === "talents" && x.group !== "Experience" && !hasTalent(c, x.title) && (!/^Species/.test(x.group) || (!!sp && new RegExp("^" + sp.replace(/[^a-z' -]/g, "") + "( female)?(,|;|$)").test(String(x.cost || "").toLowerCase())))
  ).concat(list((DATA.find(x => x.section === "species" && String(x.title).trim().toLowerCase() === sp) || {}).tal).filter(t => !hasTalent(c, t.name)).map(spTal));
};
// the two best departments, for a short line: "Medicine 4, Science 3"
const bestDepts = d => DEPT.slice().sort((a, b) => ((d || {})[b] || 0) - ((d || {})[a] || 0)).slice(0, 2).map(k => cap(k) + " " + ((d || {})[k] || 0)).join(", ");
