"""The GM screen has everything it must have (docs/rules/gm-windows.json), and nothing it had is missing (docs/rules/gm-inventory.json).
  python3 tools/gm_checklist_test.py [page.html]       check dist/index.html, or a mockup
  python3 tools/gm_checklist_test.py --record          write gm-inventory.json again from dist/index.html (only after an agreed change)
A rule or NPC in a list counts by its title, so its description can be reworded. A button or field counts as there when one control has all its words, in any order, letter case or layout."""
import asyncio, json, re, sys
from playwright.async_api import async_playwright
from testkit import ROOT, launch, check, finish
import gm_tour as G
LIST, INV = ROOT / "docs/rules/gm-windows.json", ROOT / "docs/rules/gm-inventory.json"
LOOK = r"""() => { document.querySelectorAll('details').forEach(d => (d.open = true)); const con = document.body.classList.contains('con'); const menus = [];
  document.querySelectorAll('#dlg .cMoreB[aria-expanded=false]').forEach(b => b.click()); // the new look keeps the less common choices behind More options
  const T = s => String(s || '').replace(/\s+/g, ' ').trim(), vis = e => e.getClientRects().length && !e.closest('[hidden]'), u = a => [...new Set(a)].filter(Boolean);
  const d = document.querySelector('#dlg[open]') || document.querySelector('#detail.open') || [...document.querySelectorAll('.view, #content')].find(x => !x.hidden) || document.body, win = d.id === 'dlg' || d.id === 'detail';
  const more = con ? [document.querySelector('#con')] : win ? [] : ['#top', '#side', '#rail', '#frameTop', '#popCard'].map(s => document.querySelector(s)).filter(Boolean);
  // the new look: a person's whole card, what came in, and the two faces (talking, a fight) are each one tap from the scene
  let faces = ''; if (con && !win && !document.querySelector('#cStage').hidden) { if (document.querySelector('#con [data-tray]')) document.querySelector('#con [data-tray]').click(); const was = cur().face; if (!was) { cur().face = 'fight'; renderConsole(); faces = T(document.querySelector('#con').innerText); menus0(); cur().face = 'talk'; renderConsole(); } if (focusId) cFull(focusId); }
  // the new look: the two menus are one tap from the scene, so they count for it
  function menus0() { if (con && !win) for (const id of ['#cTbl', '#cMenuBtn']) { document.querySelector(id).click(); const m = document.querySelector('.cMenu'); if (m) { menus.push(...[...m.querySelectorAll('button')].map(b => b.textContent.replace(/\s+/g, ' ').trim())); m.remove(); } } } menus0();
  const name = e => T([e.labels && e.labels[0] ? e.labels[0].textContent : '', e.getAttribute('aria-label'), e.placeholder].filter(Boolean).join(' '));
  const all = s => [d, ...more].flatMap(x => [...x.querySelectorAll(s)]);
  const B = u(all('button, a[href], summary').filter(vis).map(b => T(b.matches('.row') && b.querySelector('b') ? b.querySelector('b').innerText : b.innerText) || b.getAttribute('aria-label')).concat(menus)), F = u(all('input, select, textarea').filter(e => vis(e) || (e.tagName === 'SELECT' && !e.closest('[hidden]'))).map(name));
  return {b: B, f: F, t: [d, ...more].map(x => T(x.innerText)).concat(menus, faces).join(' ') + ' ' + F.join(' ') + ' ' + all('button[aria-label]').map(b => b.getAttribute('aria-label')).join(' ')}; }"""
# words that stick out of their button (2027-01-01: Ask to roll with a ship, and a long rank on the Scene page, were cut off or printed over each other)
SPILL = r"""() => { const out = []; document.querySelectorAll('.k-tile, .fPick, .cardBtns .btn, .trkBtns .btn, #rail .nav').forEach(t => { if (!t.getClientRects().length || !t.checkVisibility({opacityProperty: true, visibilityProperty: true})) return; const r = t.getBoundingClientRect();
  const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 1 && (q.left < r.left - 1 || q.right > r.right + 1)) { out.push(t.textContent.trim().slice(0, 40)); return; } } }); return [...new Set(out)]; }"""
words = lambda s: set(re.findall(r"[a-z0-9+']+", s.lower()))
# what changes by itself from one run to the next isn't part of the list
SKIP = re.compile(r"^[\d\s−+×›‹]*$")

async def main():
    a = sys.argv[1:]; rec = "--record" in a; page = next((x for x in a if not x.startswith("--")), "dist/index.html")
    want = json.loads(LIST.read_text()); agreed = want["_agreed"]; inv = {} if rec else json.loads(INV.read_text()); n = m = 0; opened = {}
    async with async_playwright() as p:
        b = await launch(p); pg, errs = await G.start(b, page)
        # the new look: the guide is open, since a window's steps with its numbers are in the guide there
        await pg.evaluate("() => { if (document.body.classList.contains('con')) { state.conGuide = true; window.__base = JSON.stringify(state); } }")
        for name, js in G.TOUR:
            try:
                await G.go(pg, js); opened[name] = await pg.evaluate(LOOK); spill = await pg.evaluate(SPILL)
                if spill and not rec: check(name + ": words stay inside their buttons", False, spill[:4])
            except Exception as e: check(name + " opens", False, str(e).split("\n")[0][:160])
        check("no page errors", not errs, errs[:3])
        await b.close()
    if rec:
        INV.write_text(json.dumps({k: {"b": [x for x in v["b"] if not SKIP.match(x)], "f": v["f"]} for k, v in opened.items()}, indent=0, ensure_ascii=False)); return print("recorded", sum(len(v["b"]) + len(v["f"]) for v in opened.values()), "buttons and fields in", len(opened), "windows")
    for name, w in want["windows"].items():
        if name not in opened: check(name + " is in tools/gm_tour.py", False); continue
        for it in w["items"]:
            n += 1; gone = [x for x in it["see"] if not re.search(x, opened[name]["t"], re.I)]
            if gone: check(it["id"] + ": " + it["must"], False, "not found: " + ", ".join(gone))
    for name, old in inv.items():
        if name not in opened: check("window still there: " + name, name in agreed); continue
        have = [words(x) for x in opened[name]["b"] + opened[name]["f"]]; ok = agreed.get(name, {})
        for x in old["b"] + old["f"]:
            m += 1
            if x in ok or any(words(x) <= h for h in have): continue
            check(name + " still has: " + x[:90], False)
    print("  %d windows opened, %d checklist items, %d buttons and fields looked for" % (len(opened), n, m)); finish("GMLIST")
if __name__ == "__main__": asyncio.run(main())
