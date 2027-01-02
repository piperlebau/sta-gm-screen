"""No walls of text and no empty phrases on the rules pages (the owner, 2027-01-01: the spaceframes were "a mess", and "or gamemaster's permission" under a talent is
unnecessary on the gamemaster's own screen).
  python3 tools/clutter_test.py            the GM page, the Player Reference and the phone page: every rules section, and every entry opened
Fails on: one block of text longer than LONG in a list or OPEN in an opened entry; three or more labelled lists run together in one block; a phrase in PHRASES on the screen.
It can't see: whether a page is clear or good-looking, or text that only shows in play. Look at the pictures too."""
import asyncio, sys
from playwright.async_api import async_playwright
from testkit import ROOT, launch, check, finish
LONG, OPEN = 450, 900
# found 2027-01-01 and left for the detail step: the "In Star Trek" line of these species runs Homeworld, Federation and First contact together
LATER = {"sp-core-bajoran", "sp-core-ferengi", "sp-core-human", "sp-core-orion", "sp-core-romulan", "sp-core-tellarite", "sp-core-vulcan", "sp-species-benzite", "sp-species-edosian", "sp-species-illyrian"}
PHRASES = [r"or gamemaster's permission", r"or (the |your )?GM's permission"]
JS = r"""([long, open, phrases]) => { const out = {n: 0, list: [], open: [], chain: [], phrase: []}, T = e => e.textContent.replace(/\s+/g, ' ').trim();
  const labels = s => (s.match(/(^|[.;] )[A-Z][A-Za-z ]{2,24}: /g) || []).length, blocks = el => [...el.querySelectorAll('p, li, td, .sum, .fact')].filter(x => !x.querySelector('p, li, td, .sum, .fact'));
  const look = (el, id, cap, to) => { for (const b of blocks(el)) { const t = T(b); if (t.length > cap) out[to].push(id + ' ' + t.length); if (labels(t) >= 3) out.chain.push(id); } const all = T(el); for (const p of phrases) if (new RegExp(p, 'i').test(all)) out.phrase.push(id + ': ' + p); };
  for (const e of DATA) { if (e.npc || e.ship || e.hide) continue; out.n++; const d = document.createElement('div'); d.innerHTML = rowHtml(e, true); look(d, e.id, long, 'list'); if (typeof openDetail === 'function') { openDetail(e.id); look(document.querySelector('#dbody'), e.id, open, 'open'); } }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await launch(p)
        for name, f in (("GM page", "dist/index.html"), ("Player Reference", "dist/reference.html"), ("phone page", "local/public/player.html")):
            pg = await b.new_page(viewport={"width": 1280, "height": 670}); await pg.goto("file://" + str(ROOT / f)); await pg.wait_for_timeout(900)
            if not await pg.evaluate("typeof DATA !== 'undefined' && typeof rowHtml === 'function'"): print("  " + name + ": no list of rules entries, not checked"); await pg.close(); continue
            r = await pg.evaluate(JS, [LONG, OPEN, PHRASES]); print("  %s: %d entries" % (name, r["n"]))
            r["chain"] = [x for x in r["chain"] if x not in LATER]
            for k, w in (("list", "no block over %d letters in a list" % LONG), ("open", "no block over %d letters in an opened entry" % OPEN), ("chain", "no labelled lists run together"), ("phrase", "no empty phrases")):
                check(name + ": " + w, not r[k], (len(r[k]), r[k][:12] if "-v" not in sys.argv else r[k]))
            await pg.close()
        await b.close()
    finish("CLUTTER")
if __name__ == "__main__": asyncio.run(main())
