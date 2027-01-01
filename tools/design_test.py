"""Design rules check (DESIGN.md rules 1-4, 7-9, 12, 14 and 16) on the GM page, the phone and the builder.
The GM page is checked at the owner's screen: 1280x670 (a maximized browser on a 1280x800 display) and 1280x800, plus 1024x768.
No argument: lists every violation as a to-do and exits 0. With surfaces (gm, phone, builder): strict for those, exits 1
on any violation. Uses the table server on port 8861 + PORT_OFFSET; not at the same time as the other server tests."""
import asyncio, os, sys
from playwright.async_api import async_playwright
from testkit import shut, PC, NPC, Server, ROOT, RAGGED

AUDIT = r"""([sel, rules]) => {
  const root = document.querySelector(sel), out = [];
  if (!root) return out;
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden]'); };
  const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '')) + ' "' + (el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '"';
  const tap = 'button, a.btn, select, input:not([type=checkbox]):not([type=radio]):not([type=hidden]), summary, [role=tab], label.chk';
  const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const filled = s => (s.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor)) || s.backgroundImage !== 'none';
  const PAGE = /\b(?:pp?\.)\s?\d+/g;
  for (const el of root.querySelectorAll('*')) {
    if (!vis(el)) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (rules.includes(1)) {
      const bl = parseFloat(s.borderLeftWidth) || 0, br = parseFloat(s.borderRightWidth) || 0;
      if (s.borderLeftStyle !== 'none' && bl >= 3 && bl > br + 1) out.push('1 left-edge box: ' + name(el));
      // the same stripe drawn by a pseudo-element (the review, 12-16: the scene list's rows had one). The LCARS frame's
      // rail (.fFrame) is the frame itself, not a box; the phone's department cap was approved with mockup J3.
      // A cap on the right end of a row you can pick is part of the builder's new look (shown to the owner 2027-01-02).
      if (!el.closest('.fFrame, .pWho'))
        for (const ps of ['::before', '::after']) {
          const p = getComputedStyle(el, ps), pw = parseFloat(p.width) || 0, ph = parseFloat(p.height) || 0;
          if (p.content !== 'none' && p.content !== 'normal' && p.display !== 'none' && !(el.matches('.opt') && p.right === '0px') && filled(p) && pw >= 3 && pw <= 12 && ph >= 16 && ph > pw * 2)
            out.push('1 left-edge stripe (' + ps + '): ' + name(el));
        }
    }
    if (rules.includes(2) && own(el) && filled(s) && r.height <= 60 && !el.closest('button, a, input, select, summary, label, [role=tab]')) {
      const h = r.height / 2 - 1, rad = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius'].map(k => parseFloat(s[k]) || 0);
      if (rad.every(x => x >= Math.min(h, r.width / 2 - 1))) out.push('2 pill that is not a button: ' + name(el));
    }
    if (rules.includes(4) && el.tagName === 'LABEL' && PAGE.test(el.textContent)) out.push('4 page number inside a label: ' + name(el));
    PAGE.lastIndex = 0;
    if (rules.includes(7) && el.matches(tap) && !el.matches('.k-tiled, .rRaw *') && (r.height < 44 || r.width < 44)) out.push('7 under 44 px (' + Math.round(r.width) + 'x' + Math.round(r.height) + '): ' + name(el));
  }
  if (rules.includes(3)) {
    const pri = [...root.querySelectorAll('.btn.pri')].filter(vis);
    if (pri.length > 1) out.push('3 ' + pri.length + ' main buttons: ' + pri.map(b => '"' + b.textContent.trim().slice(0, 20) + '"').join(', '));
    pri.filter(b => /^(ok|submit|yes)$/i.test(b.textContent.trim())).forEach(b => out.push('3 vague main button: ' + name(b)));
  }
  if (rules.includes(4)) {
    const n = ((root.innerText || '').match(PAGE) || []).length;
    if (n > 1) out.push('4 ' + n + ' page references (one per dialog)');
  }
  if (rules.includes(8)) {
    const sc = [root, ...root.querySelectorAll('*')].filter(e => e.scrollTop > 0);
    if (sc.length) out.push('8 opens scrolled down: ' + sc.map(name).join(', '));
    // the main button is in sight when the dialog opens (found by the independent review at 1366x768)
    const dr = root.getBoundingClientRect();
    [...root.querySelectorAll('.btn.pri')].filter(vis).forEach(b => { const r = b.getBoundingClientRect(); if (r.bottom > Math.min(innerHeight, dr.bottom) + 1) out.push('8 main button below the fold: ' + name(b)); });
  }
  // rule 12 (parts kit): no dropdown for six choices or fewer
  if (rules.includes(12)) for (const el of root.querySelectorAll('select:not(.k-tiled)')) if (vis(el) && el.options.length <= 6) out.push('12 dropdown with ' + el.options.length + ' choices: ' + name(el));
  // rule 14 (parts kit): one action panel at a time, and "In this scene" stays in view beside it
  if (rules.includes(14)) {
    const ps = [...document.querySelectorAll('.k-panel')].filter(vis), side = document.querySelector('#side');
    if (ps.length > 1) out.push('14 ' + ps.length + ' action panels open');
    if (ps.length && side && !vis(side)) out.push('14 "In this scene" hidden while the action panel is open');
  }
  return [...new Set(out)];
}"""

# rule 9 (fresh layout, 2026-11-26): nothing on the board is cut off. Content may sit in a part that scrolls; it may not be
# clipped by a box that doesn't scroll, cut inside its own box, or pushed off the screen. A scroller with its scrollbar
# hidden counts as clipping (the old scene bar cut names that way), unless it names another visible sign that it scrolls
# (data-scroll-sign: the Rules strip's position bar, Piper's pick 12-16).
FIT = r"""() => {
  const out = [], root = document.querySelector('#app');
  const vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden]'); };
  const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '')) + ' "' + (el.textContent || el.value || el.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '"';
  const sign = el => !!(el && el.dataset && el.dataset.scrollSign && document.querySelector(el.dataset.scrollSign) && vis(document.querySelector(el.dataset.scrollSign)));
  const scrolls = (s, el) => /auto|scroll/.test(s.overflowX + s.overflowY) && (s.scrollbarWidth !== 'none' || sign(el));
  const clips = (s, el) => /hidden|clip/.test(s.overflowX + s.overflowY) || (/auto|scroll/.test(s.overflowX + s.overflowY) && s.scrollbarWidth === 'none' && !sign(el));
  for (const el of root.querySelectorAll('button, input, textarea, select, a, h1, h2, h3, p, label, td, th, b, .sub')) {
    if (!vis(el) || el.closest('.sr')) continue;
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (clips(s, el) && !scrolls(s, el) && s.textOverflow !== 'ellipsis' && !/INPUT|TEXTAREA|SELECT/.test(el.tagName) && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) out.push('9 cut inside its own box: ' + name(el));
    let reach = false;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      const as = getComputedStyle(a);
      if (scrolls(as, a)) { reach = true; break; }
      if (clips(as, a)) { const ar = a.getBoundingClientRect(); if (r.bottom > ar.bottom + 1 || r.right > ar.right + 1 || r.top < ar.top - 1 || r.left < ar.left - 1) { out.push('9 cut off by ' + name(a) + ': ' + name(el)); break; } }
    }
    if (!reach && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1)) out.push('9 off the screen: ' + name(el));
  }
  return [...new Set(out)];
}"""
DLG = [1, 2, 3, 4, 8]
todo = {}
# Kit rules not yet met by screens built before the parts kit (DESIGN.md rules 11 to 16). Listed for steps 4 and 5 of the
# redesign, without failing a strict run; a rule moves into todo (and fails strict runs) once its screens are rebuilt.
KIT_LATER = set()  # rule 12 met everywhere the test looks since 2026-12-11 (tiles for short dropdowns)
kit_todo = {}

async def audit(pg, surface, where, sel, rules):
    v = await pg.evaluate(AUDIT, [sel, rules + [12, 14]])
    later = [x for x in v if int(x.split(" ")[0]) in KIT_LATER]
    v = [x for x in v if x not in later]
    kit_todo.setdefault(surface, []).extend(where + ": rule " + x for x in later)
    todo.setdefault(surface, []).extend(where + ": rule " + x for x in v)
    print(("ok   " if not v else "TODO ") + surface + " / " + where + ("" if not v else " (" + str(len(v)) + ")"))
    for x in v[:12]: print("       rule " + x)
    if len(v) > 12: print("       ... and " + str(len(v) - 12) + " more")

async def opened(pg):
    await pg.wait_for_timeout(150)
    return await pg.evaluate("document.querySelector('#dlg') && document.querySelector('#dlg').open")

async def fits(pg, surf, where):
    v = await pg.evaluate(FIT)
    fit = await pg.evaluate("[document.documentElement.scrollHeight, innerHeight, document.documentElement.scrollWidth, innerWidth]")
    if fit[0] > fit[1] + 1 or fit[2] > fit[3] + 1: v = ["8 the page scrolls (" + str(fit) + ")"] + v
    todo.setdefault(surf, []).extend(where + ": rule " + x for x in v)
    print(("ok   " if not v else "TODO ") + surf + " / " + where + ("" if not v else " (" + str(len(v)) + ")"))
    for x in v[:12]: print("       rule " + x)

SCENE = """() => { const c = state.chars.find(c => c.id === 'pc1'); c.values = ['Duty first'];
  for (const [n, id, s] of [["Okafor", "pc2", 2], ["Sorel", "pc3", 6]]) state.chars.push(Object.assign({}, c, {id, name: n, stress: s, acted: id === 'pc2', injuries: [], values: []}));
  const sc = cur(); sc.name = 'Derelict freighter, cargo bay'; sc.traits.push({id: 't1', name: 'Darkness', potency: 1}, {id: 't2', name: 'Coolant leak', potency: 2});
  sc.tracks.push({id: 'k1', name: 'Restore main power', kind: 'extended', size: 12, done: 7, diff: 2, res: 1, bt: 2}); tracks = sc.tracks;
  state.directives = ['Prime Directive', 'Recover the flight recorder'];
  for (const x of ["T'Lir rolled Reason + Science: 3 successes.", "Okafor rolled Fitness + Security: 1 success.", "Sorel rolled Control + Engineering: 1 complication."]) addLog(x, sc.id);
  cur().notes = 'The manifest lists 40 crates; only 38 are here.'; save(); renderRoster(); renderScene(); renderTracks(); }"""

async def gm(b, srv):
    surf = "gm"
    for w, h in [(1280, 670), (1280, 800), (1024, 768)]:
        pg = await (await b.new_context(viewport={"width": w, "height": h})).new_page(); pg.set_default_timeout(8000)
        await pg.goto("http://127.0.0.1:" + srv.port + "/"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
        if (w, h) == (1280, 670):
            await pg.evaluate(PC, {"species": "Klingon"}); await pg.evaluate(NPC, ["Klingon Warrior", "npc1"]); await pg.evaluate(SCENE); await pg.wait_for_timeout(300)
        for view in ["scene", "rules", "notes"]:
            await pg.evaluate("v => setView(v)", view); await pg.wait_for_timeout(150)
            await fits(pg, surf, f"{view} view {w}x{h}")
        await pg.evaluate("setView('rules'); showSteps(true)"); await pg.wait_for_timeout(150)
        await fits(pg, surf, f"step by step {w}x{h}")
        await pg.evaluate("startPractice('hit'); pracStep.hit = 3; renderSheets()"); await pg.wait_for_timeout(150)
        await fits(pg, surf, f"practising a hit {w}x{h}")
        await pg.evaluate("endPractice(); showSteps(false)")
        await pg.evaluate("state.pin = {sheet: 'ship', step: 3}; setView('scene'); renderScene()"); await pg.wait_for_timeout(150)
        await fits(pg, surf, f"a sheet pinned in the scene {w}x{h}")
        await pg.evaluate("state.pin = null; renderScene()")
        await pg.evaluate("setView('scene')")
        await pg.click('[data-x="pc1"]'); await pg.wait_for_timeout(150)
        await fits(pg, surf, f"scene view, a character in focus {w}x{h}")
        await pg.click('#focus .cardBtns [data-c="open"]'); await pg.wait_for_timeout(120)
        await fits(pg, surf, f"scene view, the sheet open in focus {w}x{h}")
        await pg.click('#focus .cardBtns [data-c="open"]')
        await pg.evaluate("setView('rules')"); await pg.click('[data-x="pc1"]'); await pg.wait_for_timeout(150)
        await fits(pg, surf, f"rules view, a card popped out {w}x{h}")
        await pg.evaluate("setView('scene')")
        # the end-of-mission walk (develop.js): log, changes (an adjustment open), Reputation after a roll
        await pg.evaluate("noteValueUse(charById('pc1'), 'Duty first', '+'); devStart({}); $('[data-dv=begin]').click()"); await pg.wait_for_timeout(150)
        for where, js in [("personal log", "$('[data-dv=log]').click()"), ("changes", "$('#dvW-adjust').value = 'attr'; $('#dvW-adjust').dispatchEvent(new Event('input', {bubbles: true}))"),
                          ("changes, a swap open", "$('[data-dv=noChange]').click()"), ("Reputation", "$('.dvPos').click(); $('[data-dv=roll]').click()"), ("Reputation rolled", "")]:
            await fits(pg, surf, f"{where} {w}x{h}")
            if (w, h) == (1280, 670): await audit(pg, surf, where, "#dlg", DLG)
            if js: await pg.evaluate(js); await pg.wait_for_timeout(120)
        await pg.click("#dlgCancel"); await pg.wait_for_timeout(100)
        if (w, h) != (1280, 670):
            await pg.context.close(); continue  # a second GM page would push its own copy of the state
        await audit(pg, surf, "board", "body", [1, 2])
        card = '#focus .card[data-id="pc1"]'  # in the Scene view a tapped name is in focus (the board, 12-15)
        async def roll():
            await pg.click(card + ' [data-c="roll"]'); await pg.click('[data-pickfor="rAttr"] [data-pk="reason"]'); await pg.click('[data-pickfor="rDept"] [data-pk="science"]')
        async def end_mission():
            await pg.click("#newScene"); await pg.click('[data-end="mission"]')
        steps = [("roll", roll), ("attack", lambda: pg.click(card + ' [data-c="attack"]')), ("take a hit", lambda: pg.click(card + ' [data-c="hit"]')),
                 ("ask to roll", lambda: pg.click(card + ' [data-c="call"]')), ("end scene", lambda: pg.click("#newScene")), ("end mission", end_mission),
                 ("next round", lambda: pg.click("#nextRound")), ("join", lambda: pg.click("#joinBtn"))]
        for where, fn in steps:
            await fn()
            if await opened(pg): await audit(pg, surf, where, "#dlg", DLG)
            else: print("skip gm / " + where + " (no dialog opened)")
            for _ in range(3):
                if await pg.evaluate("document.querySelector('#dlg').open"): await pg.click("#dlgCancel"); await pg.wait_for_timeout(80)
        yield pg

# The GM screen on a phone (12-26, her ask: preview and prep on a phone). The page scrolls down there, so instead of rule 9's
# fit the check is: nothing sideways (no sideways scroll, nothing off the right edge), no words spilling out of a button or
# tile, and no tap targets on top of each other (the visible part of each, clipped by the boxes that scroll or clip it).
PHONE = r"""(sel) => {
  const root = document.querySelector(sel) || document.body, out = [], W = innerWidth;
  // checkVisibility: also hides what sits in a closed <details>
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.checkVisibility({checkVisibilityCSS: true}) && !el.closest('[hidden], .sr, .rRaw'); };
  // a bar that stays put (sticky) is meant to sit over what scrolls under it
  const pinned = el => { for (let a = el; a && a !== root; a = a.parentElement) if (/sticky|fixed/.test(getComputedStyle(a).position)) return a; return null; };
  const name = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '')) + ' "' + (el.textContent || el.value || '').trim().slice(0, 24) + '"';
  const sideways = el => { for (let a = el.parentElement; a; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) return true; return false; };
  const shown = el => { let r = el.getBoundingClientRect(), x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) { const s = getComputedStyle(a); if (!/visible/.test(s.overflowX + s.overflowY) || /hidden|auto|scroll|clip/.test(s.overflowX + s.overflowY)) { const q = a.getBoundingClientRect(); x0 = Math.max(x0, q.left); y0 = Math.max(y0, q.top); x1 = Math.min(x1, q.right); y1 = Math.min(y1, q.bottom); } }
    return {x0, y0, x1: Math.min(x1, innerWidth), y1: Math.min(y1, innerHeight)}; };
  for (const el of root.querySelectorAll('button, a, label, p, h1, h2, h3, b, input, select, textarea, td, th, .sub')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (!sideways(el) && r.right > W + 1) out.push('off the right edge: ' + name(el));
    if (/BUTTON|LABEL/.test(el.tagName) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === 'visible') out.push('words spill out of: ' + name(el));
  }
  const taps = [...root.querySelectorAll('button, a.btn, select, input:not([type=hidden]), label.chk')].filter(vis).map(el => [el, shown(el)]).filter(([, v]) => v.x1 - v.x0 > 4 && v.y1 - v.y0 > 4);
  for (let i = 0; i < taps.length; i++) for (let j = i + 1; j < taps.length; j++) {
    const [ea, a] = taps[i], [eb, b] = taps[j];
    if (ea.contains(eb) || eb.contains(ea) || pinned(ea) !== pinned(eb)) continue;
    if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 4 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 4) out.push('tap targets overlap: ' + name(ea) + ' / ' + name(eb));
  }
  if (document.documentElement.scrollWidth > W + 1) out.unshift('the page scrolls sideways');
  return [...new Set(out)];
}"""

async def gm_phone(b, w=390, h=844):
    surf = "gm"
    pg = await (await b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)).new_page(); pg.set_default_timeout(8000)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("file://" + str(ROOT / "dist/index.html")); await pg.wait_for_timeout(1500)
    if await pg.evaluate("document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
    await pg.evaluate(PC, {"species": "Klingon", "focuses": ["Phasers", "Hand-to-hand combat"]}); await pg.evaluate(NPC, ["Klingon Warrior", "npc1"]); await pg.evaluate(SCENE)
    await pg.evaluate("""() => { const sh = Object.values(byId).find(e => e.ship && e.title === 'Constitution-class').ship; const c = fromShip(sh, 'USS Ajax', 'crew'); c.id = 'aj'; c.breaches = {engines: 2}; state.chars.push(c); save(); renderRoster(); }""")
    async def look(where, sel):
        await pg.wait_for_timeout(200)
        v = await pg.evaluate(PHONE, sel)
        todo.setdefault(surf, []).extend(f"phone {w}: " + where + ": " + x for x in v)
        print(("ok   " if not v else "TODO ") + surf + f" / phone {w}: " + where + ("" if not v else " (" + str(len(v)) + ")"))
        for x in v[:12]: print("       " + x)
    for view in ["scene", "rules", "notes", "start"]:
        await pg.evaluate("v => setView(v)", view); await look(view + " view", "body")
    await pg.evaluate("setView('scene')"); await pg.click('[data-x="pc1"]'); await look("a character in focus", "body")
    for where, js in [("roll", "openRoll(charById('pc1'))"), ("attack", "$('#focus .card[data-id=\"pc1\"] [data-c=\"attack\"]').click()"),
                      ("take a hit", "hitDlg(charById('pc1'))"), ("an NPC takes a hit", "hitDlg(charById('npc1'))"), ("end scene", "$('#newScene').click()"),
                      ("NPC maker", "genDlg()"), ("add a character", "$('#addChar').click()"), ("campaign", "campaignDlg()"), ("Ask", "$('#askBtn').click()"),
                      ("Momentum", "$('#mInfo').click()"), ("Threat", "$('#tInfo').click()"), ("a breach", "breachDlg(charById('aj'), 'engines')")]:
        for _ in range(3):
            if await pg.evaluate("document.querySelector('#dlg').open"): await pg.evaluate("closeDlg()"); await pg.wait_for_timeout(80)
        await pg.evaluate(js)
        await look(where, "#dlg" if await opened(pg) else "body")
    todo.setdefault(surf, []).extend(f"phone {w}: page error: " + e for e in errs[:3])
    await pg.context.close()

async def phone(b, srv, gm_page):
    surf = "phone"
    ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
    await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await ph.wait_for_timeout(500)
    await audit(ph, surf, "My turn", "body", [1, 2, 7])
    await audit(ph, surf, "My turn, help off", "body", [1, 2, 7]) if await ph.evaluate("(document.querySelector('[data-help]') && document.querySelector('[data-help]').click(), true)") else None
    await ph.click('[data-ptab="rules"]'); await ph.wait_for_timeout(200); await audit(ph, surf, "Rules tab", "body", [1, 2, 7]); await ph.click('[data-ptab="me"]')
    async def roll():
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
    async def result():
        await roll(); await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "1 2"); await ph.click("#rGo")
    async def value():
        await ph.evaluate("document.querySelector('[data-useval]') && document.querySelector('[data-useval]').click()")
    async def hit():
        await gm_page.evaluate("askHit(state.chars.find(c => c.id === 'pc1'), {sev: 2, type: 'Stun', name: ''})"); await ph.wait_for_timeout(700)
    steps = [("roll", roll), ("roll result", result), ("attack", lambda: ph.click('#me [data-pa="attack"]')), ("value", value), ("you are hit", hit),
             ("momentum", lambda: ph.click("#mInfo")), ("name a value", lambda: ph.click('#me [data-def="value"]')), ("set a department", lambda: ph.click('#me [data-def="dept"]')),
             ("edit my character", lambda: ph.click('#me [data-pa="edit"]'))]
    for where, fn in steps:
        await fn()
        # rule 8 is about how a dialog opens; a result shown after Roll may scroll to itself
        if await opened(ph): await audit(ph, surf, where, "#dlg", [r for r in DLG if not (where == "roll result" and r == 8)] + [7])
        else: print("skip phone / " + where + " (no dialog opened)")
        if where == "you are hit": await ph.click('[data-hit="avoid"]'); await ph.wait_for_timeout(300)
        await shut(ph)

async def builder(b):
    surf = "builder"
    pg = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); pg.set_default_timeout(8000)
    await pg.goto("file://" + str(ROOT / "dist/builder.html")); await pg.wait_for_timeout(1200)
    await audit(pg, surf, "start", "body", [1, 2, 7])
    await pg.click('[data-go="aao"]'); await pg.wait_for_timeout(300)
    await audit(pg, surf, "All at once", "body", [1, 2, 7])

# a long note at the right of a row (a species' +1s, a talent's requirement) never prints over the name (01-01)
OVERPRINT = """sec => { const out = [], rects = el => { const R = document.createRange(); R.selectNodeContents(el); return [...R.getClientRects()]; };
  document.querySelectorAll('#cols .row[data-id]').forEach(x => { const a = x.querySelector('b'), c = x.querySelector('.cost');
    if (a && c && rects(a).some(p => rects(c).some(q => p.right > q.left + 1 && q.right > p.left + 1 && p.bottom > q.top + 4 && q.bottom > p.top + 4))) out.push(sec + ': the note prints over ' + a.textContent); });
  return out.slice(0, 5); }"""
async def reference(b):
    """The player reference (dist/reference.html) scrolls like the phone page, so it gets the phone's page rules (not the
    GM frame's fit check), at all three sizes: the rules, a guide open, the character form and a loaded sheet."""
    surf = "reference"
    for w, h in [(390, 844), (1280, 670), (1920, 1080)]:
        pg = await (await b.new_context(viewport={"width": w, "height": h})).new_page(); pg.set_default_timeout(8000)
        await pg.goto("file://" + str(ROOT / "dist/reference.html")); await pg.wait_for_timeout(600)
        await audit(pg, surf, f"rules {w}x{h}", "body", [1, 2, 7])
        await pg.evaluate("location.hash = 'guides'"); await pg.wait_for_timeout(150); await pg.click(".row[data-id='guide-hit']"); await pg.wait_for_timeout(250)
        await audit(pg, surf, f"a guide open {w}x{h}", "body", [1, 2, 7])
        await pg.evaluate("closeDetail()"); await pg.click('[data-ptab="me"]'); await pg.wait_for_timeout(150)
        await audit(pg, surf, f"my character, empty {w}x{h}", "body", [1, 2, 7])
        code = await pg.evaluate("""packCode("STA2E:", {kind: "sta2e-character", name: "T'Lera", species: "Vulcan", attributes: {control: 10, daring: 8, fitness: 9, insight: 10, presence: 8, reason: 11},
            departments: {command: 2, conn: 2, engineering: 3, medicine: 1, science: 4, security: 2}, values: ["Logic guides my choices"], focuses: ["Astrophysics"], talents: ["Studious"], weapons: ["Phaser type-2"]})""")
        await pg.fill("#refCode", code); await pg.click('[data-ref="load"]'); await pg.wait_for_timeout(200)
        await audit(pg, surf, f"my character {w}x{h}", "body", [1, 2, 7])
        rag = await pg.evaluate("root => (" + RAGGED + ")(document.body)", None); await pg.click('[data-ptab="rules"]')  # rows of facts line up, on the sheet and in every section
        for s in ["turn", "guides", "tasks", "conflict", "starships", "gear", "species", "talents", "words"]:
            await pg.evaluate("s => { location.hash = s; }", s); await pg.wait_for_timeout(120); rag += await pg.evaluate("() => (" + RAGGED + ")(document.body)"); rag += await pg.evaluate(OVERPRINT, s)
        todo.setdefault(surf, []).extend(f"{w}x{h}: " + x for x in rag)
        await pg.context.close()

async def offline(b):
    """Rule 16: every page loads from its own file, with no request to another host, and both typefaces load."""
    for surf, f in [("gm", "dist/index.html"), ("phone", "local/public/player.html"), ("builder", "dist/builder.html"), ("reference", "dist/reference.html")]:
        ctx = await b.new_context(viewport={"width": 1280, "height": 670}); pg = await ctx.new_page()
        out = []
        pg.on("request", lambda r: out.append("16 loads from another host: " + r.url[:80]) if not r.url.startswith(("file:", "data:", "blob:")) else None)
        await pg.goto("file://" + str(ROOT / f)); await pg.wait_for_timeout(800)
        ok = await pg.evaluate("""Promise.all([document.fonts.load('500 20px Antonio'), document.fonts.load('400 15px "Public Sans"')])
          .then(() => [document.fonts.check('500 20px Antonio'), document.fonts.check('400 15px "Public Sans"')])""")
        if not all(ok): out.append("16 a typeface didn't load from the page itself: " + str(ok))
        # rule 11: the parts kit is in the page, its tokens as --k- properties and its parts as k- classes
        kit = await pg.evaluate("""[getComputedStyle(document.documentElement).getPropertyValue('--k-action').trim().toLowerCase(),
          [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => r.selectorText === '.k-tile'); } catch (e) { return false; } })]""")
        if kit != ["#7fc4ea", True]: out.append("11 the parts kit isn't in the page: " + str(kit))
        todo.setdefault(surf, []).extend("offline: rule " + x for x in out)
        print(("ok   " if not out else "TODO ") + surf + " / offline" + ("" if not out else " (" + str(len(out)) + ")"))
        for x in out[:6]: print("       rule " + x)
        await ctx.close()

async def main():
    strict = [a for a in sys.argv[1:] if a in ("gm", "phone", "builder", "reference")]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        with Server(8861 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
            pages = [pg async for pg in gm(b, srv)]
            await pages[0].evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.values = ['Duty first']; c.departments.medicine = 0; c.open = {depts: [3], values: 1, focuses: 1, talents: 0}; save(); })()"); await pages[0].wait_for_timeout(600)
            await phone(b, srv, pages[0])
        await builder(b)
        await reference(b)
        await offline(b)
        await gm_phone(b)
        await gm_phone(b, 360, 740)  # a small Android phone
        await b.close()
    k = {s: sorted(set(v)) for s, v in kit_todo.items() if v}
    if k:
        print("KIT TO DO (steps 4 and 5, not failing): " + ", ".join(f"{s} {len(v)}" for s, v in k.items()))
        for s, v in k.items():
            for x in v[:40]: print("       " + s + " / " + x)
    n = sum(len(v) for v in todo.values())
    print("DESIGN TODO: " + ", ".join(f"{k} {len(v)}" for k, v in todo.items()) if n else "DESIGN OK")
    bad = [s for s in strict if todo.get(s)]
    if strict: print("DESIGN " + ("FAILED: " + ", ".join(bad) if bad else "OK (" + ", ".join(strict) + ")"))
    sys.exit(1 if bad else 0)
asyncio.run(main())
