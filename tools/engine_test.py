"""Engine batch (E1 to E8): dice buying, species Protection, hits and ownership kept on the server, open departments,
End mission, turns, default targets, Attack again, re-roll value, Perfect Opportunity and the Momentum warning.
Run after build.py. The table server parts use port 8851 + PORT_OFFSET. Don't run it at the same time as the other server
tests (they share local/campaign.json)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
import importlib.util
spec = importlib.util.spec_from_file_location("b2", os.path.join(os.path.dirname(__file__), "batch2_test.py"))
# batch2_test runs its suite on import, so take only its helpers by reading the file up to its first test
src = open(spec.origin).read().split("async def d4(b):")[0]
h = {"__file__": spec.origin}; exec(compile(src, spec.origin, "exec"), h)
check, shut, fresh, PC, NPC, Server, fails = h["check"], h["shut"], h["fresh"], h["PC"], h["NPC"], h["Server"], h["fails"]

async def gm_only(b):
    pg, errs = await fresh(b)
    await pg.evaluate(PC, {"species": "Klingon", "values": ["Duty first"]}); await pg.evaluate(NPC, ["Klingon Warrior", "npc1"])
    card = '#roster2 .card[data-id="pc1"]'
    # E1 dice: free dice use up the 3 extra-dice slots (Core pp. 255, 257)
    await pg.click(card + ' [data-c="roll"]'); await pg.click('[data-pickfor="rAttr"] [data-pk="reason"]'); await pg.click('[data-pickfor="rDept"] [data-pk="science"]')
    await pg.click("#rMore summary"); await pg.fill("#rFree", "2"); await pg.dispatch_event("#rFree", "input"); await pg.fill("#rBuy", "3"); await pg.dispatch_event("#rBuy", "input")
    s = await pg.evaluate("(() => { const s = rollSetup(); return [s.n, s.buy, s.cost, $('#rBuy').value, $('#rCost').textContent]; })()")
    check("E1 two free dice leave room to buy 1: 5 dice, cost of the 3rd extra only", s[0] == 5 and s[1] == 1 and s[2] == 3 and s[3] == "1", s)
    await pg.click("#dlgCancel")
    # E2 Klingon PC: Protection 1 from Brak'lul (Core p. 108), shown on the card and taken off in the hit dialog
    sub = await pg.inner_text(card + " .sub")
    check("E2 a Klingon PC shows Protection 1 on the card", "Protection 1" in sub, sub)
    await pg.click(card + ' [data-c="hit"]'); await pg.fill("#hSev", "3"); await pg.dispatch_event("#hSev", "input")
    check("E2 the hit dialog takes Protection off and offers Piercing", await pg.evaluate("hitSev(dlg.hitChar)") == 2 and await pg.is_visible("#hPierce"))
    await pg.check("#hPierce"); check("E2 Piercing ignores it", await pg.evaluate("hitSev(dlg.hitChar)") == 3)
    await pg.click("#dlgCancel")
    # E7 an NPC's first attack targets the crew, not another NPC
    await pg.click('#roster2 .card[data-id="npc1"] [data-c="attack"]')
    check("E7 an NPC attack defaults to a crew target", await pg.input_value("#kT") == "pc1", await pg.input_value("#kT"))
    await pg.click("#dlgCancel")
    # E7 the attacker is marked as acted; Attack again hides while the hit is still to apply
    await pg.evaluate("state.chars.forEach(c => c.acted = false); save(); renderRoster();")
    await pg.click(card + ' [data-c="attack"]'); await pg.select_option("#kT", "npc1"); await pg.dispatch_event("#kT", "input")
    await pg.click('[data-k="go"]'); await pg.wait_for_timeout(100)
    await pg.evaluate("window._r = Math.random; Math.random = () => 0"); await pg.click("#rGo"); await pg.wait_for_timeout(150); await pg.evaluate("Math.random = window._r")
    check("E7 attacking marks the attacker as acted", await pg.evaluate("state.chars.find(c => c.id === 'pc1').acted"))
    pend = await pg.evaluate("!!$('#rResult [data-r=\"applyhit\"]')")
    check("E7 Attack again is hidden while the hit waits to be applied", pend and not await pg.is_visible("#rAgain"), pend)
    await pg.click("#dlgCancel")
    # E7 Next round asks first while someone hasn't acted (Core p. 277)
    r0 = await pg.evaluate("cur().round")
    await pg.click("#nextRound"); body = await pg.inner_text("#dlgBody")
    check("E7 Next round asks while the Klingon hasn't acted", await pg.evaluate("document.querySelector('#dlg').open") and "Klingon" in body and "hasn't acted" in body, body[:120])
    await pg.click("#dlgCancel"); check("E7 Not yet keeps the round", await pg.evaluate("cur().round") == r0)
    await pg.click("#nextRound"); await pg.click('[data-nr="go"]')
    check("E7 Start anyway moves on and clears acted", await pg.evaluate("cur().round") == r0 + 1 and not await pg.evaluate("state.chars.some(c => c.acted)"))
    await pg.evaluate("state.chars.forEach(c => c.acted = true); save(); renderRoster();"); await pg.click("#nextRound")
    check("E7 when everyone has acted it moves on without asking", await pg.evaluate("cur().round") == r0 + 2 and not await pg.evaluate("document.querySelector('#dlg').open"))
    # E5 an open department is set from inside the roll, not rolled as 0 (Core p. 143)
    await pg.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.departments.command = 0; c.open = {depts: [3, 2]}; save(); renderRoster(); })()")
    await pg.click(card + ' [data-c="roll"]'); await pg.click('[data-pickfor="rAttr"] [data-pk="presence"]'); await pg.click('[data-pickfor="rDept"] [data-pk="command"]')
    check("E5 an unset department blocks the roll and offers the ratings left", await pg.is_disabled("#rGo") and await pg.is_visible('[data-r="setdept"][data-n="3"]'))
    await pg.click('[data-r="setdept"][data-n="3"]'); await pg.wait_for_timeout(100)
    got = await pg.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); return [c.departments.command, c.open.depts]; })()")
    check("E5 choosing one sets it and uses it up", got[0] == 3 and got[1] == [2] and not await pg.is_disabled("#rGo"), got)
    await pg.click("#dlgCancel")
    # E6 End mission: the book's resets, each optional (Core pp. 259, 261, 263, 264)
    await pg.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.det = 3; c.challenged = ['Duty first']; state.momentum = 4; state.threat = 7; save(); pools(); })()")
    await pg.click("#newScene"); await pg.click('[data-end="mission"]'); await pg.wait_for_timeout(100)
    check("E6 End mission lists the resets with Threat off by default", await pg.is_checked("#emDet") and await pg.is_checked("#emMom") and await pg.is_checked("#emChal") and not await pg.is_checked("#emThr"))
    await pg.click('[data-endx="mission"]'); await pg.wait_for_timeout(100)
    got = await pg.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); return [c.det, c.challenged.length, state.momentum, state.threat]; })()")
    check("E6 Determination 1, values freed, Momentum 0, Threat kept", got == [1, 0, 0, 7], got)
    check("E6 then the session-over sheet with backup", "Session over" in await pg.inner_text("#dlg") and "Mission ended" in await pg.evaluate("state.log.map(x => x.text).join(' ')"))
    await pg.click("#dlgCancel")
    check("no page errors (engine, GM)", not errs, errs[:2])

async def table(b):
    with Server(8851 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"values": ["Logic above all", "Duty first"]}); await gm.evaluate(NPC, ["Klingon Warrior", "npc1"])
        await gm.evaluate(PC, {"id": "pc2", "name": "Okafor"}); await gm.wait_for_timeout(600)
        ctx = await b.new_context(viewport={"width": 390, "height": 844}); ph = await ctx.new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click('[data-me="pc1"]'); await ph.wait_for_timeout(500)
        # E3 a hit sent to the phone is kept on the server and comes back after a reload
        await gm.evaluate("(() => { hitReq.from = 'A Klingon disruptor'; askHit(state.chars.find(c => c.id === 'pc1'), {sev: 2, type: 'Stun', name: ''}); })()"); await ph.wait_for_timeout(700)
        hid = await ph.evaluate("document.querySelector('#dlg').open && $('#dlgBody').dataset.hid")
        check("E3 the phone gets the hit", bool(hid) and await ph.is_visible('[data-hit="avoid"]'), hid)
        await ph.reload(); await ph.wait_for_timeout(1500)
        check("E3 after a reload the same hit is asked again", await ph.evaluate("document.querySelector('#dlg').open && $('#dlgBody').dataset.hid") == hid)
        await ph.click('[data-hit="avoid"]'); await gm.wait_for_timeout(700)
        got = await gm.evaluate("[state.chars.find(c => c.id === 'pc1').stress, (state.asks || []).length]")
        check("E3 the answer applies and the kept ask is dropped", got == [2, 0], got)
        check("E4 the phone never sees who owns a character", await ph.evaluate("!!pub.me && !('ownerCid' in pub.me) && !('lastAtk' in pub.me)"))
        # E5 on the phone: an open department is named from inside the roll and reaches the GM
        await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.departments.command = 0; c.open = {depts: [3]}; save(); })()"); await ph.wait_for_timeout(700)
        await ph.click('#me [data-pa="roll"]'); await ph.click('[data-pickfor="rAttr"] [data-pk="presence"]'); await ph.click('[data-pickfor="rDept"] [data-pk="command"]')
        check("E5 phone: an unset department blocks the roll", await ph.is_disabled("#rGo") and await ph.is_visible('[data-r="setdept"][data-n="3"]'))
        await ph.click('[data-r="setdept"][data-n="3"]'); await gm.wait_for_timeout(700)
        check("E5 phone: setting it reaches the GM", await gm.evaluate("state.chars.find(c => c.id === 'pc1').departments.command") == 3 and not await ph.is_disabled("#rGo"))
        # E8 Momentum left unsaved: Close warns once, then closes
        await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", "1 2"); await ph.click("#rGo"); await ph.wait_for_timeout(300)
        await ph.click("#dlgCancel")
        check("E8 closing with Momentum unsaved warns first", await ph.evaluate("document.querySelector('#dlg').open") and "isn't saved yet" in await ph.inner_text("#rResult"))
        # E8 the re-roll value stays chosen while dice are picked
        await ph.click('[data-r="det"]'); await ph.select_option("#rVal", "Duty first"); await ph.click('[data-pick="0"]'); await ph.wait_for_timeout(100)
        check("E8 picking a die keeps the chosen value", await ph.input_value("#rVal") == "Duty first")
        await shut(ph); await ph.wait_for_timeout(200)
        # E8 Perfect Opportunity chosen from a value carries into the next roll, an attack here, and is logged
        await ph.evaluate("document.querySelector('[data-useval=\"Duty first\"]').click()"); await ph.click('[data-vu="po"]'); await ph.wait_for_timeout(200)
        check("E8 Set a die to 1 opens a roll with it ticked", await ph.is_checked("#rPO") and await ph.evaluate("poPending") == "Duty first")
        await shut(ph); await ph.click('#me [data-pa="attack"]'); await ph.select_option("#pT", "npc1"); await ph.click('[data-pa2="go"]'); await ph.wait_for_timeout(200)
        check("E8 it carries into the attack roll", await ph.is_checked("#rPO") and "one die is set to 1" in await ph.inner_text("#rCost"))
        await ph.click("#rGo"); await gm.wait_for_timeout(900)
        log = await gm.evaluate("state.log.map(x => x.text).join(' | ')")
        check("E8 the GM's log names the value and the die set to 1", "spent 1 Determination on “Duty first”: one die is set to 1" in log, log[-300:])
        await shut(ph)
        # E4 a phone waiting for approval is told which character is its own when it reconnects
        cid = await ph.evaluate("localStorage.getItem('sta.cid')")
        await gm.evaluate("(cid) => { state.chars.find(c => c.id === 'pc2').ownerCid = cid; save(); }", cid); await gm.wait_for_timeout(600)
        await ph.evaluate("localStorage.removeItem('sta.me'); localStorage.setItem('sta.pending', 'Okafor')"); await ph.reload(); await ph.wait_for_timeout(1800)
        check("E4 the waiting phone is given its approved character", await ph.evaluate("localStorage.getItem('sta.me')") == "pc2", await ph.evaluate("[localStorage.getItem('sta.me'), localStorage.getItem('sta.pending')]"))
        check("no page errors (engine, table)", not errs, errs[:2])

async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for name, fn in [("gm", gm_only), ("table", table)]:
            if not only or name in only: await fn(b)
        await b.close()
    print("ENGINE OK" if not fails else "ENGINE FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
