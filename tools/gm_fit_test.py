"""The GM screen's new look (branch gm-look): the guide and the windows fit, and a round can be played with its buttons.
  python3 tools/gm_fit_test.py
What it doesn't cover: phones, screens narrower than 1280, how clear or good-looking it is."""
import asyncio, json
from playwright.async_api import async_playwright
from testkit import ROOT, launch, check, finish
import gm_tour as G
from gm_scenes import TALK, FIGHT, SHIPS
# screenfuls to scroll in the page before the new look, measured 2027-01-02 in the same windows at 1280x670
OLD = {"roll": 3.6, "hit": 2.0, "attack": 1.8, "fire": 1.3}
WIN = {"roll": "openRoll(charById('p2'))", "hit": "hitDlg(charById('p2'))", "attack": "attackDlg(charById('kv'))", "fire": "fireDlg(charById('sh'))"}
GUIDES = r"""() => { closeDlg(); state.conGuide = true; cur().face = 'fight'; const bad = [], long = []; let n = 0;
  const ids = GUIDE_GROUPS.flatMap(x => x[1]);
  for (const id of ids) { const g = guideOf(id); if (!g) { bad.push(id + ' is missing'); continue; }
    g.steps.forEach((s, i) => { con.gid = id; con.gn = null; cGuide(); con.gid = id; con.gn = i; renderConsole(); n++; const c = cGuide(), t = document.querySelector('.k-guide-text'); if (c.g.id !== id || c.i !== i) bad.push(id + ' step ' + (i + 1) + ' does not show'); if (!t.textContent.includes(s.t)) bad.push(id + ' step ' + (i + 1) + ' lost its words'); if (t.scrollHeight > t.clientHeight + 2) long.push(id + ' ' + (i + 1)); if (!guideRules(g, i).length) bad.push(id + ' step ' + (i + 1) + ' has no rules'); }); }
  const keys = [...Object.keys(GUIDE_MORE), ...Object.keys(GUIDE_LIVE)].filter(k => { const [a, b] = k.split('.'); const s = SHEETS.find(x => x.id === a); return b ? !s || !s.steps[b - 1] : !s && !byId[a]; });
  const dead = Object.values(GUIDE_MORE).flat().filter(x => !byId[x]); const advice = DATA.filter(x => x.section === 'gm' && !x.npc && !x.ship).map(x => x.id).filter(x => !ids.includes(x) && !Object.values(GUIDE_MORE).flat().includes(x));
  con.gid = ''; con.gn = null; state.conGuide = false; renderConsole(); return {n, guides: ids.length, bad, long, keys, dead, advice}; }"""
# words cut off at a side, or sliced through, on the Scene page (2027-01-02: "Communications" and a station's name lost their ends)
CUT = r"""() => { const out = [], w = document.createTreeWalker(document.querySelector('#con'), 4); let t, n = 0;
  while ((t = w.nextNode())) { const e = t.parentElement; if (!t.data.trim() || !e.closest('#cMid, #cTray, #cUs, #cThem') || e.closest('textarea, #cOther, .sr, option') || !e.getClientRects().length) continue;
    const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect(); if (!b.width) continue; n++;
    for (let a = e, scrolls = false; a && a.id !== 'con'; a = a.parentElement) { const s = getComputedStyle(a), q = a.getBoundingClientRect(), lh = Math.min(6, b.height / 3);
      if (s.overflowX !== 'visible' && (b.right > q.right + 1.5 || b.left < q.left - 1.5)) { out.push(t.data.trim().slice(0, 40) + ' (side)'); break; }
      if (/auto|scroll/.test(s.overflowY)) scrolls = true; if (!scrolls && s.overflowY === 'hidden' && (b.bottom > q.bottom + lh || b.top < q.top - lh)) { out.push(t.data.trim().slice(0, 40) + ' (height)'); break; } } }
  return [n, [...new Set(out)]]; }"""
RESET = "() => { document.querySelectorAll('.cMenu').forEach(m => m.remove()); con.look = ''; con.gid = ''; con.gn = null; con.tray = false; state.conGuide = false; closeDetail(); cFull(''); }"
STATES = [("talking", TALK, ""), ("talking, an NPC picked", TALK, "con.look = 'vex'"), ("talking, a player character picked", TALK, "con.look = 'p2'"), ("a fight", FIGHT, ""), ("a fight, a minor NPC picked", FIGHT, "con.look = 'wa'"),
    ("a fight, someone dying", FIGHT, "Object.assign(charById('p2'), {defeated: true, dying: true, injuries: [{name: 'Disruptor burn', sev: 5, type: 'Deadly', dying: true}]}); save(); redraw()"), ("a turn just done", FIGHT, "document.querySelector('[data-do=done]').click()")] + [("ships, " + x, SHIPS, "con.stn = '%s'" % x) for x in ("Command", "Helm", "Operations", "Sensors", "Tactical")]
async def main():
    async with async_playwright() as p:
        b = await launch(p); pg, errs = await G.start(b)
        g = await pg.evaluate(GUIDES); print("  %d guides, %d steps" % (g["guides"], g["n"]))
        check("every guide step shows, with its words and its rules", not g["bad"], g["bad"][:5]); check("every step named for extra rules exists", not g["keys"], g["keys"]); check("every rules page a step names exists", not g["dead"], g["dead"])
        check("all gamemaster advice is in a guide", not g["advice"], g["advice"]); check("at most two steps need scrolling in the guide", len(g["long"]) <= 2, g["long"])
        for k, js in WIN.items():
            await pg.evaluate(G.BACK); await pg.evaluate("() => {" + js + "}"); await pg.wait_for_timeout(250)
            r = await pg.evaluate("() => { const d = $('#dlgBody'); return [d.scrollHeight / d.clientHeight, [...document.querySelectorAll('#dlg *')].some(e => e.getClientRects().length && e.getBoundingClientRect().right > $('#dlg').getBoundingClientRect().right + 2)]; }")
            print("  %s: %.1f screenfuls (before: %.1f)" % (k, r[0], OLD[k])); check(k + ": no more scrolling than before", r[0] <= OLD[k] + .05, r[0]); check(k + ": nothing sticks out of the window", not r[1])
        # numbers from one window never show in the next (2027-01-02: one character's target number showed in another's guide)
        await pg.evaluate(G.BACK); stale = await pg.evaluate("() => { state.conGuide = true; openRoll(charById('p3')); for (const k of ['reason', 'science']) document.querySelector('[data-num=' + k + ']').click(); closeDlg(); openRoll(charById('kv')); renderConsole(); return document.querySelector('#cGuide').textContent; }")
        check("no old numbers in the next window's guide", "Reason" not in stale, stale[:200])
        # a round, by the buttons
        await pg.evaluate(G.BACK); t = lambda: pg.evaluate("() => $('#con').innerText"); tap = lambda s: pg.click(s, timeout=3000)
        try:
            await tap("#cNow [data-start]"); check("Start round 1 starts the rounds", "ROUND 1" in (await t()).upper())
            await tap('#cThem [data-look="kv"]'); check("looking at someone doesn't give them the turn", not await pg.evaluate("cur().acting"))
            await tap('[data-do="give"]'); check("Give the turn does", await pg.evaluate("cur().acting") == "kv")
            await tap('[data-do="attack"]'); await tap('#cUs [data-look="p2"]'); check("a name on the side is the target", await pg.evaluate("$('#kT').value") == "p2")
            check("the guide is on step 1 of a hit", "1 OF" in (await pg.inner_text("#cSay")).upper())
            await tap("#cBack"); await tap('[data-do="done"]'); await pg.wait_for_timeout(150)
            check("Turn done offers to keep the initiative", await pg.is_visible("#cInit [data-init=pass]")); await tap("#cInit [data-init=pass]")
            check("then it is the crew's turn", "CREW'S TURN" in (await t()).upper())
            await pg.fill("#traitIn", "Smoke"); await pg.press("#traitIn", "Enter"); check("a typed trait joins the scene", "SMOKE" in (await pg.inner_text("#cTrt")).upper())
            await tap("#cSay"); check("the line opens the guide", await pg.is_visible("#cGuide .k-guide")); await tap("#cGuide [data-gpage]"); check("every step opens beside the work", await pg.is_visible("#detail.open") and await pg.is_visible("#cStage"))
        except Exception as e: check("a round by the buttons", False, str(e).split("\n")[0][:200])
        # every topic button on every rules page goes to its own column (2027-01-02: with two rows of topics, Spaceframes went to the last one)
        bad = []; n = 0
        for sec in ("tasks", "conflict", "starships", "species", "talents", "gm"):
            await pg.evaluate("s => { closeDetail(); setView('rules'); showSteps(false); section = s; tokens = []; render(); }", sec); await pg.wait_for_timeout(250)
            for i in range(await pg.evaluate("document.querySelectorAll('#colPos [data-seg]').length")):
                await pg.evaluate("$('#cols').scrollLeft = 0"); await pg.click('#colPos [data-seg="%d"]' % i); n += 1
                was = -1
                for _ in range(40):  # it glides there
                    now = await pg.evaluate("$('#cols').scrollLeft"); await pg.wait_for_timeout(50)
                    if now == was: break
                    was = now
                got = await pg.evaluate("i => { const c = $('#cols').getBoundingClientRect(), p = [...document.querySelectorAll('#cols > .panel')].filter(y => y.getClientRects().length)[i], r = p.getBoundingClientRect(); return [p.querySelector('h2').textContent === document.querySelectorAll('#colPos [data-seg]')[i].getAttribute('aria-label').replace(/^Topic [0-9]+: /, ''), r.left >= c.left - 2 && r.right <= c.right + 2]; }", i)
                if not all(got): bad.append("%s %d" % (sec, i + 1))
        print("  %d topic buttons" % n); check("every topic button shows its own column, whole", not bad, bad)
        # every rule and NPC from a book says which book and which page
        r = await pg.evaluate("() => { const a = DATA.filter(x => !x.hide && !x.lib).map(x => { const d = document.createElement('div'); d.innerHTML = cPageMark(x); return [x.id, d.textContent]; }); return [a.length, a.filter(x => !/, page \\d+$/.test(x[1])).map(x => x[0])]; }")
        print("  %d entries from books" % r[0]); check("every entry says its book and page", r[0] > 500 and not r[1], r[1][:5])
        # and it can be read: the book and the number in the bar's color, on black, in every section (2027-01-02: once it was blue on blue beside the tables)
        bad = []
        for sec in ("tasks", "conflict", "starships", "gear", "species", "talents", "gm", "npcs"):
            await pg.evaluate("s => { section = s; tokens = []; setView('rules'); showSteps(false); render(); }", sec); await pg.wait_for_timeout(200)
            bad += await pg.evaluate("[...document.querySelectorAll('#cols .cEnt .cPg')].filter(x => { const t = x.querySelector('span'), k = t && t.querySelector('small'), w = e => getComputedStyle(e); return !t || !t.getClientRects().length || w(t).color === 'rgb(0, 0, 0)' || !k || w(k).color !== w(t).color || x.scrollWidth > x.clientWidth + 1; }).map(x => x.closest('[data-id]').dataset.id)")
        check("the page can be read on every bar", not bad, (len(bad), bad[:5]))
        # NPCs: everyone is there, and every group button goes to its group. Notes: each side writes to its own notes, and a switch hides neither's words
        r = await pg.evaluate("""() => { closeDetail(); section = 'npcs'; tokens = []; setView('rules'); showSteps(false); render(); const all = DATA.filter(x => x.section === 'npcs' && !x.hide).map(x => x.id), have = [...document.querySelectorAll('#cols [data-id]')].map(x => x.dataset.id); return [all.length, all.filter(x => !have.includes(x))]; }""")
        await pg.wait_for_timeout(300); print("  %d NPCs and NPC ships" % r[0]); check("every NPC is on the NPCs page", r[0] > 0 and not r[1], r[1][:5]); bad = []
        n = await pg.evaluate("document.querySelectorAll('#content .cRail .btn').length")
        for i in range(n):
            await pg.click('#content .cRail [data-ngo="%d"]' % i); await pg.wait_for_timeout(60)
            if not await pg.evaluate("i => { const g = cGroupsOf()[i], r = g.querySelector('h2').getBoundingClientRect(), bar = document.querySelector('#cols .npcBar').getBoundingClientRect(), b = $('#cols').getBoundingClientRect(); return r.top >= bar.bottom - 2 && r.bottom <= b.bottom; }", i): bad.append(i + 1)
        print("  %d group buttons" % n); check("every group button shows its group", n > 0 and not bad, bad)
        await pg.click(".cTypes [data-nf=type][data-v=Major]"); await pg.wait_for_timeout(250); check("a kind in the bar filters the list", await pg.evaluate("[...document.querySelectorAll('#cols .cEnt .cost')].every(x => x.textContent.startsWith('Major')) && !document.querySelector('#cols .npcBar details').open && document.querySelectorAll('#cols .cEnt').length > 0")); await pg.click(".cTypes [data-nf=type][data-v=Major]")
        await pg.evaluate("setView('notes')"); await pg.fill("#noteScene", "scene words"); await pg.fill("#noteAll", "campaign words"); await pg.click('[data-nview="all"]'); check("one kind of notes alone", not await pg.is_visible("#noteScene") and await pg.is_visible("#noteAll")); await pg.click('[data-nview=""]')
        check("both notes are kept", await pg.evaluate("cur().notes === 'scene words' && state.notes === 'campaign words' && $('#noteScene').value === 'scene words'"))
        # the Scene page in every state, alone, with the guide open, and with someone's whole card open
        bad = []; n = 0; words = 0;
        for name, setup, js in STATES:
            for how, more in (("", ""), (", guide open", "state.conGuide = true"), (", card open", "cFull((cHere().find(c => c.id === (con.look || cur().acting)) || cHere()[0]).id)")):
                await pg.evaluate(G.BACK); await pg.evaluate(RESET); await pg.evaluate("() => { setView('scene'); " + setup + " }"); await pg.evaluate("() => { " + (js or "0") + "; renderConsole(); " + (more or "0") + "; renderConsole(); }"); await pg.wait_for_timeout(80)
                r = await pg.evaluate(CUT); n += 1; words += r[0]; bad += [name + how + ": " + x for x in r[1]]
        print("  Scene page: %d states, %d pieces of text" % (n, words)); [print("    " + x) for x in bad]; check("no words are cut off on the Scene page", words > 500 and not bad, len(bad))
        # Piper's picks from the mockup board, in the new look (docs/plan/gm-look.md)
        await pg.evaluate(G.BACK); await pg.evaluate(RESET); await pg.evaluate("() => { " + FIGHT + "; setView('rules'); section = 'starships'; tokens = []; showSteps(false); render(); renderConsole(); }"); await pg.wait_for_timeout(250)
        seg = await pg.evaluate("(() => { const b = $('#colPos').getBoundingClientRect(), s = [...document.querySelectorAll('#colPos .colSeg i')], f = $('#cFoot').getBoundingClientRect(); return [s.length, s.every(x => x.getBoundingClientRect().height === 12 && x.getBoundingClientRect().bottom <= f.top), s.some(x => x.textContent)]; })()")
        check("the topics are one thin bar, whole, with no words on it", seg[0] > 5 and seg[1] and not seg[2], seg)
        await pg.hover('#colPos [data-seg="4"]'); await pg.wait_for_timeout(100); check("pointing at a topic shows its name", await pg.is_visible("#colPos .colTip"), await pg.inner_text("#colPos .colTip"))
        await pg.mouse.move(5, 5); await pg.click('#cUs [data-look="p2"]'); await pg.wait_for_timeout(100)
        pop = await pg.evaluate("(() => { const p = $('#cPop'), b = [...p.querySelectorAll('.btn')].map(x => x.getBoundingClientRect()); return [view, !p.hidden, b.length, new Set(b.map(x => Math.round(x.top))).size, Math.max(...b.map(x => x.right)) < innerWidth]; })()")
        check("a name on Rules opens a small card, its buttons in one row", pop[0] == "rules" and pop[1] and pop[2] >= 6 and pop[3] == 1 and pop[4], pop)
        await pg.keyboard.press("Escape"); check("Escape closes it", await pg.evaluate("$('#cPop').hidden && !con.look"))
        for name, js in (("a minor NPC", "wa"), ("the one whose turn it is", "kv")):
            await pg.evaluate("id => { con.look = id; renderConsole(); }", js); check("the small card works for " + name, await pg.evaluate("!$('#cPop').hidden && $('#cPop').getBoundingClientRect().right <= innerWidth && $('#cPop').getBoundingClientRect().bottom <= innerHeight - 50"))
        await pg.evaluate("con.look = ''; setView('scene'); renderConsole()")
        check("Attack is red", await pg.evaluate("getComputedStyle($('#cSR [data-do=attack]')).backgroundColor") == "rgb(242, 106, 85)")
        check("notes keep their lines, in one width", await pg.evaluate("(() => { const s = getComputedStyle($('#cNote')); return s.whiteSpace === 'pre' && /mono/i.test(s.fontFamily); })()"))
        await pg.evaluate(RESET); await pg.evaluate(G.BACK); await pg.evaluate("() => { " + TALK + "; cur().tracks = [{id: 'tk', name: 'Open the sealed container', kind: 'x', size: 12, done: 5, res: 1, diff: 2, bt: true}]; tracks = cur().tracks; renderConsole(); }")
        see = (await pg.inner_text("#cMid") + await pg.inner_text("#cTray")).upper(); check("tracks, rolls and Directives are in sight", all(x in see for x in ("OPEN THE SEALED CONTAINER", "ILEN TORRAK ROLLED", "THE PRIME DIRECTIVE")), see[-300:])
        await pg.evaluate(RESET); await pg.evaluate(G.BACK); await pg.evaluate("() => { " + FIGHT + "; renderConsole(); }")
        n = await pg.evaluate("[document.querySelectorAll('.cTal button').length, charById('kv').special.length]"); check("an NPC's talents are on the card", n[0] == n[1] > 0, n)
        for i in range(n[0]):
            await pg.click('.cTal [data-talent="%d"]' % i); await pg.wait_for_timeout(80); got = await pg.evaluate("i => [$('#dtitle').textContent, charById('kv').special[i].name, !!$('#dbody .abL dd')]", i); check("talent %d opens beside the work" % (i + 1), got[0] == got[1] and got[2], got)
        await pg.evaluate("closeDetail(); renderConsole()")
        cols = await pg.evaluate("['roll', 'attack', 'request', 'hit'].map(k => getComputedStyle($('#cSR [data-do=' + k + ']')).backgroundColor)"); check("roll, attack and request each have a color", len(set(cols)) == 4, cols)
        seg = await pg.evaluate("[...document.querySelectorAll('#cUs .cWho')].map(x => { const c = charById(x.dataset.look); return [x.querySelectorAll('.seg i.on').length, c.stress]; })"); check("Stress shows as a bar for everyone in the crew", seg and all(x[0] == x[1] for x in seg), seg)
        # the last result is the last roll that was made
        await pg.evaluate("() => { openRoll(charById('p3')); for (const k of ['reason', 'science']) document.querySelector('[data-num=' + k + ']').click(); }"); await pg.wait_for_timeout(100); await pg.click("#cNext"); await pg.wait_for_timeout(200)
        last = await pg.evaluate("[state.conLast.dice.map(x => x[0]).join(), roll.dice.join(), state.conLast.ok === roll.ok, state.conLast.mom === roll.mom]"); check("the last result is the real last roll", last[0] == last[1] and last[2] and last[3], last)
        check("no page errors", not errs, errs[:3]); await b.close()
    finish("GMFIT")
if __name__ == "__main__": asyncio.run(main())
