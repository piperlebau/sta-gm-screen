"""Smoke test: build output parses, both pages load without errors, core flows work. Run after every build."""
import asyncio, json, pathlib, re, subprocess, sys
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name + (" " + str(info) if info and not ok else ""))
    if not ok: fails.append(name)
async def main():
    check("the table server's GM page is the published one", (ROOT / "dist/index.html").read_bytes() == (ROOT / "local/public/index.html").read_bytes())
    for f in ["dist/index.html", "local/public/player.html", "dist/reference.html"]:
        h = (ROOT / f).read_text(); m = re.search(r"<script>([\s\S]*)</script>", h)
        r = subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=m.group(1), text=True, capture_output=True)
        check("script parses: " + f, r.returncode == 0, r.stderr[-200:])
    ph = (ROOT / "local/public/player.html").read_text()
    check("player page has no NPC or GM data", '"npc":' not in ph and '"section":"gm"' not in ph)
    rf = (ROOT / "dist/reference.html").read_text()
    check("player reference has no NPC or GM data, nor the Quickstart adventure", all(x not in rf for x in ['"npc":', '"section":"gm"', '"section":"npcs"', "Zara Khethex", "Celestial Algorithm", "pendingHits", "devPending"]))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        errs = []; pg = await b.new_page(viewport={"width": 1280, "height": 670}); pg.set_default_timeout(8000)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file://" + str(ROOT / "dist/index.html")); await pg.wait_for_timeout(1800)
        if await pg.evaluate("document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
        for s in ["tasks", "conflict", "starships", "gear", "npcs", "species", "talents", "gm"]:
            await pg.evaluate("s => { location.hash = s; }", s); await pg.wait_for_timeout(200)
            check("section renders: " + s, await pg.locator("#cols [data-id]").count() > 3)
        await pg.fill("#q", "stress"); await pg.wait_for_timeout(200); check("search finds rules", await pg.locator("#cols .row[data-id]").count() > 2)
        await pg.fill("#q", "first aid"); await pg.wait_for_timeout(200)
        v = await pg.evaluate("(() => { const a = document.querySelector('#cols .sheetHits').getBoundingClientRect(), b = document.querySelector('#cols .panel:not(.sheetHits)').getBoundingClientRect(); return [b.top >= a.bottom - 1, b.width > 500, b.height > 150, b.right <= innerWidth]; })()")
        check("search: the rules show under the step-by-step matches, in full width", v == [True] * 4, v); await pg.fill("#q", "")
        await pg.click("#addChar"); await pg.click("#dlgOk"); await pg.wait_for_timeout(100); await pg.fill("#eName", "Test PC"); await pg.click("#dlgOk")
        # a new character opens ready to use: in focus on the board, or popped out beside the list in the other views
        await pg.click('#rail [data-s="__board"]'); await pg.click('#roster [data-x]')
        check("add a character: tapping it puts it in focus on the board", await pg.locator("#focus .card").count() == 1)
        await pg.click('#focus .card [data-c="hit"]'); await pg.fill("#hSev", "3"); await pg.click('[data-h="avoid"]'); check("hit applies stress", await pg.evaluate("state.chars[0].stress") == 3)
        await pg.click('#focus .card [data-c="roll"]'); check("roll waits for attribute and department", await pg.is_disabled("#rGo")); await pg.click('[data-pickfor="rAttr"] [data-pk="control"]'); await pg.click('[data-pickfor="rDept"] [data-pk="command"]'); await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "1 20"); await pg.click("#rGo")
        check("roller interprets dice", "2 successes" in await pg.inner_text("#rResult"))
        await pg.click("#dlgCancel"); check("closing a roll with Momentum unsaved says so first", "isn't saved yet" in await pg.inner_text("#rNote") and await pg.evaluate("document.querySelector('#dlg').open"))
        await pg.click("#dlgCancel"); check("and the second Close lets it go", not await pg.evaluate("document.querySelector('#dlg').open"))
        await pg.click('#rail [data-s="__board"]'); await pg.click("#sceneMenuBtn"); await pg.click("#addTrack"); await pg.click("#dlgOk"); await pg.click('[data-a="plus"]'); check("extended task track", await pg.evaluate("state.scenes[0].tracks[0].done") == 1)
        await pg.click("#sceneMenuBtn"); await pg.click("#addScene"); check("second scene: the other one shows as a tab beside the name", await pg.locator("#sceneTabs .tab").count() == 1)
        await pg.reload(); await pg.wait_for_timeout(900); check("state survives reload", await pg.evaluate("state.chars.length === 1 && state.scenes.length === 2"))
        check("no page errors (GM)", not errs, errs[:2])
        # the player reference: sections, a guide, a word, a character from a builder code, remembered after a reload
        rerrs = []; rp = await b.new_page(viewport={"width": 390, "height": 844}); rp.set_default_timeout(8000)
        rp.on("pageerror", lambda e: rerrs.append(str(e)))
        await rp.goto("file://" + str(ROOT / "dist/reference.html")); await rp.wait_for_timeout(600)
        for s in ["turn", "guides", "tasks", "conflict", "starships", "gear", "species", "talents", "words"]:
            await rp.evaluate("s => { location.hash = s; }", s); await rp.wait_for_timeout(150)
            check("reference section renders: " + s, await rp.locator("#cols [data-id]").count() >= (8 if s == "guides" else 4))
        check("reference: 8 step-by-step guides, the GM's two left out", await rp.evaluate("DATA.filter(e => e.section === 'guides').map(e => e.id.slice(6)).join()") == "task,hit,round,pools,extended,social,det,ship")
        check("reference: a guide's see-also names only entries on this page", await rp.evaluate("DATA.filter(e => e.section === 'guides').every(e => (e.details[0] || '').replace(/^See also: /, '').replace(/[.]$/, '').split('; ').every(t => !t || DATA.some(x => x.title === t)))"))
        await rp.evaluate("openDetail('guide-hit')"); await rp.wait_for_timeout(100)
        check("reference: a guide opens with its steps", "How it runs" in await rp.inner_text("#dbody") and "When you are hit" in await rp.inner_text("#dbody"))
        miss = await rp.evaluate("""() => DATA.filter(e => e.explain && e.summary).filter(e => { openDetail(e.id);
          const x = document.querySelector('#dbody .lead'); return !x || x.textContent !== e.summary; }).map(e => e.id)""")
        check("reference: every opened entry starts with its summary", miss == [], str(miss[:5]))
        FOOT = """() => { const bad = [], openable = typeof pdfDocs !== 'undefined';
          DATA.filter(e => !e.npc && !e.ship).forEach(e => { openDetail(e.id); const f = document.querySelector('#dfoot'), t = f.textContent;
            const named = e.from ? t === e.from && f.disabled : /(Core Rulebook|Species Sourcebook|24th Century Campaign Guide), page [1-9]/.test(t) && /^Open /.test(t) === openable && f.disabled !== openable;
            if (!named || f.hidden) bad.push(e.id + ': ' + t); });
          const m = DATA.find(e => e.id === 'mines'); openDetail('mines'); if (document.querySelector('#dfoot').textContent !== 'Technical Manual p. 17') bad.push('mines');
          closeDetail(); return bad; }"""
        # every rules table fits the screen it is on, opened and in the lists, on a narrow phone: nothing cut off or hidden to the side
        WIDE = """async () => { const bad = [], tick = () => new Promise(r => setTimeout(r, 120)), keep = section;
          for (const e of DATA.filter(e => e.table && !e.dup)) { openDetail(e.id); const d = document.querySelector('#dbody'); if (d.scrollWidth > d.clientWidth + 1) bad.push(e.id); }
          closeDetail(); let n = 0;
          for (const s of new Set(DATA.filter(e => e.table).map(e => e.section))) { section = s; renderSection(); await tick();
            document.querySelectorAll('#cols table').forEach(t => { const b = t.closest('.pbody'); if (b.clientWidth) n++; if (b.scrollWidth > b.clientWidth + 1) bad.push('list: ' + t.previousElementSibling.textContent); }); }
          section = keep; renderSection(); return [n, bad]; }"""
        # no dead ends (DESIGN.md, "The ability template"): every ability on every card has its label and says what it does,
        # in the template's order; no rule, table or talent only sends the reader to a page
        DEAD = r"""() => { const bad = [], ORDER = ['When', 'Effect', 'Cost', 'Note', 'Page'], point = /\bsee (the |core )?(rule)?(book|pages?|pp?\.)|\brules (are )?on page|^(pages?|pp?\.) \d+\.?$|Not found in the books|this rule names/i,
            skip = new Set(['technobabble']); // its word lists are the book's own tables (pp. 266 and 267)
          let n = 0;
          const words = (id, v) => { if (typeof v === 'string') { if (point.test(v)) bad.push(id + ': ' + v.slice(0, 80)); } else if (Array.isArray(v)) v.forEach(x => words(id, x)); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => k !== 'from' && k !== 'notes' && words(id, x)); };
          for (const e of DATA) {
            const src = e.npc || e.ship; if (!src && !e.ab) { if (!skip.has(e.id.replace(/^turn-/, ''))) words(e.id, [e.summary, e.explain, e.details, e.table, e.tal, e.ability]); continue; }
            openDetail(e.id); const abs = [...document.querySelectorAll('#dbody .ab')];
            if (abs.length !== (src ? list(src.special).length : 1)) bad.push(e.id + ': ' + abs.length + ' shown');
            abs.forEach(a => { n++; const t = s => (a.querySelector(s) || {textContent: ''}).textContent.trim(), dt = [...a.querySelectorAll('dt')].map(x => x.textContent), dd = [...a.querySelectorAll('dd')].map(x => x.textContent.trim()), who = e.id + ' / ' + t('.abN');
              if ((src && !t('.abN')) || !t('.abK')) bad.push(who + ': no label');
              if (dt.join() !== ORDER.filter(o => dt.includes(o)).join() || !dt.includes('Effect') || !dt.includes('Page')) bad.push(who + ': lines ' + dt.join());
              dd.forEach((v, i) => { if (v.length < 4 || (dt[i] !== 'Page' && point.test(v)) || /[{}]|undefined/.test(v)) bad.push(who + ': ' + dt[i] + ' "' + v.slice(0, 60) + '"'); }); });
            list(src && (src.attacks || src.weapons)).forEach(w => { if (!w.name || !(w.type || w.range) || (e.npc ? w.severity == null : !(w.damage || w.qualities))) bad.push(e.id + ': weapon ' + w.name); });
          }
          closeDetail(); return [n, bad]; }"""
        v = await pg.evaluate("""() => { const c = {kind: 'pc', species: 'Pakled', traits: ['Pakled'], attributes: {fitness: 9}, departments: {}, special: [{name: 'Straightforward', text: 'Maximum Stress equals your Fitness +3.'}]}; return stressMaxOf(c, stressTexts(c)); }""")
        check("a character saved with a species ability's older wording counts it once", v == 12, v)
        for who, q in (("GM screen", pg), ("reference", rp)):
            n, bad = await q.evaluate(DEAD); check(who + ": every ability has a label and says what it does; nothing only points to a page", n > 200 and bad == [], f"{n} seen, {len(bad)} bad: {bad[:8]}")
        keepv = rp.viewport_size; await rp.set_viewport_size({"width": 360, "height": 800}); await rp.evaluate("document.body.classList.remove('rv')"); await rp.wait_for_timeout(200)
        n, bad = await rp.evaluate(WIDE); check("reference at 360 px: no rules table runs off the side", n > 50 and bad == [], f"{n} seen; {bad[:5]}")
        if keepv: await rp.set_viewport_size(keepv)
        bad = await rp.evaluate(FOOT); check("reference: every entry names its own book and page, and offers to open none", bad == [], str(bad[:4]))
        bad = await pg.evaluate(FOOT); check("GM screen: every entry names its own book and page, and only the three rulebooks open", bad == [], str(bad[:4]))
        await rp.evaluate("closeDetail()")
        await rp.fill("#q", "resistance"); await rp.wait_for_timeout(200); check("reference: search finds words too", await rp.locator('#cols .row[data-id^="word-"]').count() >= 1); await rp.fill("#q", "")
        code = await rp.evaluate("""packCode("STA2E:", {kind: "sta2e-character", name: "T'Lera", species: "Vulcan", attributes: {control: 10, daring: 8, fitness: 9, insight: 10, presence: 8, reason: 11},
            departments: {command: 2, conn: 2, engineering: 3, medicine: 1, science: 4, security: 2}, values: ["Logic guides my choices"], focuses: ["Astrophysics"], talents: ["Studious"], weapons: ["Phaser type-2"]})""")
        await rp.click('[data-ptab="me"]')
        await rp.fill("#refCode", "STA2E:nonsense"); await rp.click('[data-ref="load"]')
        check("reference: a bad code says so", "isn't a character" in await rp.inner_text("#me"))
        await rp.fill("#refCode", code); await rp.click('[data-ref="load"]')
        txt = await rp.inner_text("#me")
        check("reference: a builder code shows the sheet", all(x in txt for x in ["T'Lera", "Logic guides my choices", "Astrophysics", "Studious", "Phaser type-2"]), txt[:300])
        await rp.reload(); await rp.wait_for_timeout(500)
        check("reference: the character is remembered on this device", "T'Lera" in await rp.evaluate("$('#me').textContent"))
        await rp.click('[data-ptab="me"]')
        await rp.click('[data-ref="forget"]'); check("reference: use a different character", await rp.locator("#refCode").count() == 1)
        check("no page errors (player reference)", not rerrs, rerrs[:2])
        await b.close()
    print("ALL OK" if not fails else "FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
