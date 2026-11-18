// Run in a Memory Alpha tab (built-in browser javascript tool, or the browser console on memory-alpha.fandom.com).
// For each species it reads the page through the wiki's own API and lists which series and films it appears in
// ("Appearances" section) or is cited in (article body, ignoring background notes). Output feeds data/species_era.json,
// which was then hand-checked: citations can be background notes or a drink named after the species (see "note" there).
// Note: {{dis|...}} on Memory Alpha is a disambiguation link, not Discovery, so codes are matched case-sensitively.
async function maEra(cands){
  const CODE = /\{\{\s*(TOS|TAS|TNG|DS9|VOY|ENT|DIS|PIC|LD|PRO|SNW|ST|film)\s*(?:\|\s*(\d+))?/g;
  const grab = s => { const c = new Set(); for (const x of s.matchAll(CODE)) c.add(x[1] === "film" ? "film" + (x[2] || "?") : x[1]); return [...c]; };
  for (const t of cands){
    const r = await fetch("/api.php?action=parse&format=json&redirects=1&prop=wikitext&page=" + encodeURIComponent(t)).then(r => r.json()).catch(e => ({error: String(e)}));
    if (r.error || !r.parse) continue;
    const w = r.parse.wikitext["*"];
    const m = w.match(/={2,}\s*Appearances\s*={2,}([\s\S]*?)(?=\n={2,}[^=\n]+={2,}|$)/);
    const cut = w.search(/\n={2,}\s*(Appendices|Appearances|Background information|Apocrypha|External links?)\s*={2,}/);
    const body = cut > 0 ? w.slice(0, cut) : w;
    return {t: r.parse.title, app: m ? grab(m[1]) : null, cite: grab(body)};
  }
  return {missing: true};
}
// Page names that differ from the books: Child of Tama -> Tamarian, Human Augment -> Augment, Klingon QuchHa' -> Klingon augment virus,
// Liberated Borg -> Ex-Borg (Former Borg drone), Blue Orion -> House Azure, Rigellian Chelon -> Rigellian, Rigellian Jelna -> Rigelian,
// Saurian -> Saurian (species), Terran (mirror universe) -> Terran Empire / Terran Rebellion.
// Era rule: tng = TNG, DS9, VOY or films 7-10; after = LD or PRO; other = neither.
