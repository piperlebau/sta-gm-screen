"""Every talent and species ability shows its own text and page, whatever else shares its name. Asks each built page (the builder, the GM screen,
the phones, Player Reference) for each record by name, as the page itself does. A new pair of twins stops build.py first (NAME_TWINS there).
  python3 tools/names_test.py    (must print NAMES OK)"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent  # another copy of the project can be named
PAGES = {"builder": "dist/builder.html", "GM screen": "dist/index.html", "phones": "local/public/player.html", "Player Reference": "dist/reference.html"}
JS = """() => {
  const SP = typeof SPECIES !== 'undefined' ? SPECIES.map(s => ({n: s.name, a: s.ability, t: s.talents, page: s.page, book: s.book}))
      : DATA.filter(e => e.section === 'species').map(e => ({n: e.title, a: e.ability, t: e.tal, page: e.page, book: e.book})),
    TA = typeof TALENTS !== 'undefined' ? TALENTS.map(t => ({n: t.name, text: t.text, ab: t.ab, page: t.page}))
      : DATA.filter(e => e.section === 'talents' && e.ab).map(e => ({n: e.title, text: e.summary, ab: e.ab, page: e.page})),
    bad = []; let n = 0;
  const same = (what, r, t, page) => { n++; const want = (t.ab && t.ab.effect) || t.effect || t.text;
    if (!r || (r.effect !== want && r.effect !== t.text) || (page && r.page && r.page !== page)) bad.push(what + ': shows ' + (r ? r.name + ', p. ' + r.page + ', ' + String(r.effect).slice(0, 60) : 'nothing') + '; wanted p. ' + page + ', ' + String(want).slice(0, 60)); };
  // on a character of that species, and with no character (a list of talents)
  for (const s of SP) for (const t of s.t || []) for (const c of [{kind: 'pc', species: s.n, traits: s.n}, null])
    same(s.n + "'s " + t.name + (c ? '' : ', in a list'), c ? abilityOf({name: t.name}, c) : abilityOf({name: t.name}), t, t.page || s.page);
  for (const t of TA) for (const c of [{kind: 'pc', species: 'Human', traits: 'Human'}, null])
    same(t.n + (c ? ', on a Human' : ', in a list'), c ? abilityOf({name: t.n}, c) : abilityOf({name: t.n}), t, t.page);
  for (const s of SP) if (s.a && s.a.name) same(s.n + "'s ability " + s.a.name, abilityOf({name: s.a.name, ability: true}, {kind: 'pc', species: s.n, traits: s.n}), s.a, s.a.page || s.page);
  return [n, bad]; }"""
async def main():
    fails = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for name, f in PAGES.items():
            if not (ROOT / f).exists(): print("FAIL", name, "no file", f); fails += 1; continue
            pg = await b.new_page(); await pg.goto((ROOT / f).as_uri()); await pg.wait_for_timeout(500)
            n, bad = await pg.evaluate(JS); fails += len(bad)
            print("%-17s %d of %d show their own text" % (name, n - len(bad), n)); [print("FAIL", name + ":", x) for x in bad[:12]]
        await b.close()
    return fails
f = asyncio.run(main())
print("NAMES OK" if not f else "NAMES FAILED"); sys.exit(1 if f else 0)
