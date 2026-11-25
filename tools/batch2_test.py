"""Batch 2 (design review): roll readout and Roll again, remembered attacks, steppers (D4); later parts add their own checks.
Run after build.py. Uses the table server on ports 8841 to 8844 + PORT_OFFSET, one per test (a page left open by an earlier test would
reconnect to the same port and push its own state). Don't run it at the same time as the other server tests (they
share local/campaign.json)."""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or not info else " " + str(info)))
    if not ok: fails.append(name)
async def shut(p):
    """Close a phone dialog. A result with Momentum not yet saved asks once before closing, so press Close until it's shut."""
    for _ in range(3):
        if not await p.evaluate("document.querySelector('#dlg') && document.querySelector('#dlg').open"): return
        await p.click("#dlgCancel"); await p.wait_for_timeout(50)
async def fresh(b, w=1366, h=768, page="dist/index.html"):
    pg = await (await b.new_context(viewport={"width": w, "height": h})).new_page(); pg.set_default_timeout(8000)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("file://" + str(ROOT / page)); await pg.wait_for_timeout(1500)
    if await pg.evaluate("!!document.querySelector('#dlg') && document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
    return pg, errs
PC = """(o) => { const c = Object.assign({id: 'pc1', name: "T'Lir", kind: 'pc', sceneId: cur().id, stress: 0, stressMax: 9, det: 1, protection: 0, injuries: [], defeated: false, acted: false,
  attributes: {control: 10, daring: 9, fitness: 9, insight: 9, presence: 8, reason: 11}, departments: {command: 1, conn: 2, engineering: 2, medicine: 2, science: 4, security: 3},
  focuses: ['Hand Phasers', 'Hand-to-Hand Combat'], values: [], traits: [], attacks: [], special: []}, o || {}); state.chars.push(c); save(); renderRoster(); renderScene(); return c.id; }"""
NPC = """(a) => { const e = Object.values(byId).find(x => x.npc && x.title === a[0]); const c = fromNpc(e.npc, a[0]); c.id = a[1]; c.hidden = false; state.chars.push(c); save(); renderRoster(); renderScene(); }"""
class Server:
    def __init__(self, port): self.port = str(port); self.save = ROOT / "local/campaign.json"
    def __enter__(self):
        self.had = self.save.read_text() if self.save.exists() else None; self.save.unlink(missing_ok=True)
        self.p = subprocess.Popen(["node", str(ROOT / "local/server.js")], env=dict(os.environ, PORT=self.port), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        self.ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]; return self
    def __exit__(self, *a):
        self.p.terminate(); self.save.unlink(missing_ok=True)
        if self.had is not None: self.save.write_text(self.had)
async def d4(b):
    # GM roll dialog: the readout sits in the pinned bar beside Roll and stays on the result
    pg, errs = await fresh(b)
    await pg.evaluate(PC); await pg.evaluate(NPC, ["Klingon Warrior", "npc1"]); await pg.evaluate(NPC, ["Klingon Veteran", "npc2"])
    card = '#roster2 .card[data-id="pc1"]'
    await pg.click(card + ' [data-c="roll"]'); await pg.click('[data-pickfor="rAttr"] [data-pk="reason"]'); await pg.click('[data-pickfor="rDept"] [data-pk="science"]')
    read = await pg.inner_text("#rRead")
    check("GM readout: dice, Difficulty and complication range", "2 dice, Difficulty 1, complication on 20" == read, read)
    check("GM readout and target sit in the pinned bar with Roll", await pg.evaluate("!!$('#rTgt').closest('.rBar') && !!$('#rRead').closest('.rBar') && !!$('#rGo').closest('.rBar')"))
    await pg.click("#rMore summary"); await pg.click('[data-nudge="1"][data-for="rDiff"]'); await pg.click('[data-nudge="1"][data-for="rRange"]'); await pg.click('[data-nudge="-1"][data-for="rBuy"]')
    read = await pg.inner_text("#rRead")
    check("steppers change the numbers and keep them in range", "Difficulty 2, complication on 19 to 20" in read and await pg.input_value("#rBuy") == "0", [read, await pg.input_value("#rBuy")])
    check("stepper buttons are thumb-sized", (await pg.locator('[data-nudge="1"][data-for="rDiff"]').bounding_box())["height"] >= 44)
    logs = await pg.evaluate("state.log.length")
    await pg.click("#rGo"); await pg.wait_for_timeout(100)
    check("after the roll: the readout stays, Roll again and Change setup show, Start over hides",
          await pg.is_visible("#rRead") and await pg.is_visible("#rAgain") and await pg.is_visible("#rEdit") and not await pg.is_visible("#rNewG") and await pg.inner_text("#rAgain") == "Roll again")
    await pg.click("#rAgain"); await pg.wait_for_timeout(100)
    check("Roll again makes a second roll with the same setup", await pg.evaluate("roll.applied") and await pg.evaluate("state.log.length") >= logs + 2 and await pg.input_value("#rDiff") == "2",
          [await pg.evaluate("state.log.length"), logs])
    await pg.click("#rEdit"); await pg.wait_for_timeout(100)
    check("Change setup reopens the setup with every choice kept", await pg.is_visible("#rGo") and await pg.input_value("#rDiff") == "2" and await pg.input_value("#rAttr") == "reason"
          and (await pg.inner_text("#rResult")).strip() == "")
    await pg.click("#dlgCancel")
    # GM attack: remembered on the attacker
    await pg.click(card + ' [data-c="attack"]')
    wl = await pg.evaluate("[...$('#kW').options].findIndex(o => /melee/i.test(o.text))")
    await pg.select_option("#kW", str(wl)); await pg.select_option("#kT", "npc2"); await pg.dispatch_event("#kT", "input")
    inj = await pg.evaluate("[...$('#kI').options].map(o => o.value)"); await pg.select_option("#kI", inj[-1])
    await pg.click('[data-k="go"]'); await pg.wait_for_timeout(100)
    last = await pg.evaluate("state.chars.find(c => c.id === 'pc1').lastAtk")
    check("the attack is remembered on the attacker", last and last["t"] == "npc2" and last["i"] == inj[-1], last)
    await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "15 16"); await pg.click("#rGo"); await pg.wait_for_timeout(100)
    check("after an attack the button says Attack again", await pg.inner_text("#rAgain") == "Attack again")
    await pg.click("#dlgCancel"); await pg.click(card + ' [data-c="attack"]')
    check("the next attack starts on the last weapon, injury and target",
          await pg.input_value("#kW") == str(wl) and "last used" in await pg.evaluate("$('#kW').selectedOptions[0].text") and await pg.input_value("#kT") == "npc2" and await pg.input_value("#kI") == inj[-1],
          [await pg.input_value("#kW"), await pg.input_value("#kT"), await pg.input_value("#kI")])
    await pg.click("#dlgCancel")
    check("no page errors (GM, D4)", not errs, errs[:2])
    # phone: same readout and Roll again; the last attack is kept on the phone, and the GM's copy never reaches it
    with Server(8841 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"lastAtk": {"w": "x", "i": "Stun", "t": "npc1"}}); await gm.evaluate(NPC, ["Klingon Warrior", "npc1"]); await gm.evaluate(NPC, ["Klingon Veteran", "npc2"])
        await gm.wait_for_timeout(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await ph.wait_for_timeout(500)
        check("phone: the GM's remembered attack isn't sent to the player", await ph.evaluate("pub.me && !('lastAtk' in pub.me)"))
        await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        await ph.click('[data-nudge="1"][data-for="rDiff"]')
        check("phone: readout in the pinned bar", "Difficulty 2, complication on 20" in await ph.inner_text("#rRead") and await ph.evaluate("!!$('#rRead').closest('.rBar')"), await ph.inner_text("#rRead"))
        await ph.click("#rGo"); await ph.wait_for_timeout(200)
        check("phone: after the roll the readout stays, New roll shows, and there is no Roll again", await ph.is_visible("#rRead") and not await ph.is_visible("#rAgain") and await ph.inner_text("#rNew") == "New roll")
        await ph.click("#rNew"); await ph.wait_for_timeout(100)
        check("phone: New roll reopens the setup with the choices kept", await ph.is_visible("#rGo") and await ph.is_visible("#rForm") and await ph.input_value("#rAttr") == "control" and await ph.input_value("#rDiff") == "2")
        await shut(ph); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        wl = await ph.evaluate("[...$('#pW').options].findIndex(o => /melee/i.test(o.text))")
        await ph.select_option("#pW", str(wl)); await ph.select_option("#pT", "npc2")
        await ph.click('[data-pa2="go"]'); await ph.wait_for_timeout(200); await shut(ph); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        check("phone: the next attack starts on the last weapon and target",
              await ph.input_value("#pW") == str(wl) and "last used" in await ph.evaluate("$('#pW').selectedOptions[0].text") and await ph.input_value("#pT") == "npc2")
        await shut(ph)
        check("no page errors (phone, D4)", not errs, errs[:2])
async def d1(b):
    # Incoming tray: phone rolls show briefly, complications stay until handled, the counter sits beside Roll
    with Server(8842 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC); await gm.wait_for_timeout(600)
        check("the tray is out of the way while nothing is waiting", not await gm.is_visible("#incoming") and not await gm.is_visible("#needBtn"))
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await ph.wait_for_timeout(500)
        async def phone_roll(dice):
            await ph.click('#rollBtn'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
            await ph.select_option("#rMode", "manual"); await ph.fill("#rDice", dice); await ph.click("#rGo"); await gm.wait_for_timeout(900)
        await phone_roll("3 5")
        check("a routine phone roll shows in the tray", await gm.is_visible("#incoming") and "T'Lir: a roll" in await gm.inner_text("#inList") and not await gm.is_visible("#needBtn"))
        await gm.wait_for_timeout(6500)
        check("a routine roll leaves the tray after 6 s (it stays in the roll log)", "T'Lir: a roll" not in await gm.inner_text("#inList") and "T'Lir" in await gm.evaluate("state.log.map(x => x.text).join(' ')"))
        await shut(ph); await phone_roll("4 6")
        await gm.click('#inList [data-ib="keep"]'); await gm.wait_for_timeout(6500)
        check("Keep holds a routine roll", "T'Lir: a roll" in await gm.inner_text("#inList"))
        await gm.click('#inList [data-ib="gone"]')
        await shut(ph); await phone_roll("20 5")
        check("a complication needs the GM: counter beside Roll, item stays", await gm.is_visible("#needBtn") and await gm.inner_text("#needN") == "1" and "a complication" in await gm.inner_text("#inList"))
        await gm.wait_for_timeout(6500)
        check("it doesn't fade", "a complication" in await gm.inner_text("#inList"))
        await gm.click('#inList [data-ib="trait"]'); await gm.fill("#ctName", "Jammed tricorder"); await gm.click('[data-ct="add"]')
        check("Add a trait puts it in the scene and settles the item", await gm.evaluate("cur().traits.some(t => t.name === 'Jammed tricorder')") and not await gm.is_visible("#needBtn"))
        await shut(ph); await phone_roll("19 20")
        t0 = await gm.evaluate("state.threat"); await ph.click('[data-r="comp"]'); await gm.wait_for_timeout(900)
        check("the player trading it for Threat settles it", await gm.evaluate("state.threat") == t0 + 2 and not await gm.is_visible("#needBtn") and "complication" not in await gm.inner_text("#inList"),
              [await gm.evaluate("state.threat"), t0])
        await phone_roll_done(ph)
        await gm.evaluate("(() => { state.pendingHits = [{id: 'h1', by: \"T'Lir\", targetId: 'pc1', weapon: 'Phaser', sev: 3, deadly: false}]; save(); renderHits(); })()")
        check("a hit to resolve needs the GM", await gm.inner_text("#needN") == "1" and "Hit to resolve" in await gm.inner_text("#inList"))
        await gm.click("#needBtn"); focused = await gm.evaluate("document.activeElement && document.activeElement.dataset.ph")
        check("the counter takes you to the first item that needs you", focused == "go", focused)
        await gm.click('#inList [data-ph="go"]')
        check("Resolve hit opens the hit dialog", await gm.evaluate("document.querySelector('#dlg').open") and await gm.input_value("#hSev") == "3"); await gm.click("#dlgCancel")
        check("no page errors (D1)", not errs, errs[:2])
async def phone_roll_done(ph):
    if await ph.evaluate("document.querySelector('#dlg').open"): await shut(ph)
SETUP = """() => {
  const pc = {id: 'pc1', name: "T'Lir", kind: 'pc', sceneId: cur().id, stress: 3, stressMax: 9, det: 1, injuries: [], defeated: false, acted: false, protection: 0,
    attributes: {control: 9, daring: 9, fitness: 9, insight: 10, presence: 8, reason: 11}, departments: {command: 2, conn: 2, engineering: 3, medicine: 1, science: 4, security: 2},
    traits: ['Vulcan'], values: [], focuses: [], special: [], attacks: []};
  state.chars.push(pc, Object.assign({}, pc, {id: 'pc2', name: 'Okafor', acted: true}));
  const k = Object.values(byId).find(e => e.npc && /klingon/i.test(e.title)); for (const n of [1, 2, 3]) { const c = fromNpc(k.npc, k.title + ' ' + n); c.hidden = false; state.chars.push(c); }
  cur().traits.push({id: 't1', name: 'Darkness', potency: 1}); cur().init = {side: 'crew', by: 'Okafor'};
  state.pendingHits = [{id: 'h1', by: 'Okafor', targetId: state.chars[2].id, weapon: 'Phaser type-2', sev: 3, deadly: false}];
  save(); renderRoster(); renderScene(); }"""
async def d2(b):
    for w, h in [(1366, 768), (1280, 720)]:
        pg, errs = await fresh(b, w, h)
        await pg.evaluate(SETUP); await pg.click("#modeSeg [data-mode=play]"); await pg.wait_for_timeout(300)
        fit = await pg.evaluate("[$('#main').scrollHeight, $('#main').clientHeight, document.documentElement.scrollHeight, innerHeight]")
        check(f"Play is one board at {w}x{h}: nothing scrolls the page", fit[0] <= fit[1] + 1 and fit[2] <= fit[3] + 1, fit)
        boxes = await pg.evaluate("['#bLeft', '#bMid', '#bRight'].map(s => { const r = $(s).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })")
        check(f"three columns side by side at {w}", boxes[0][1] <= boxes[1][0] and boxes[1][1] <= boxes[2][0] and all(x[3] <= h for x in boxes), boxes)
        check("Turns, the roster and Incoming are in their columns", await pg.evaluate("!!$('#bLeft #turns') && !!$('#bMid #roster2') && !!$('#bRight #incoming') && !!$('#sceneHead #traits')"))
        check("Incoming shows on the board with its hit", await pg.is_visible("#bRight #incoming") and "Hit to resolve" in await pg.inner_text("#inList"))
        words = await pg.evaluate("[...document.querySelectorAll('#bLeft .turn .tw')].map(x => x.textContent)")
        check("turn chips say Acted, Next or Ready in words", words[:2] == ["Ready", "Acted"] and "Next" in words, words)
        check("the rules are folded into one rail block in Play", await pg.is_visible('#rail [data-s="__rules"]') and not await pg.is_visible('#rail [data-s="tasks"]') and await pg.is_visible('#rail [data-s="npcs"]'))
        await pg.click('#rail [data-s="__rules"]'); await pg.wait_for_timeout(200)
        check("Rules opens the drawer over the board, with the sections along its top", await pg.is_visible("#cols .panel") and await pg.is_visible('#drawerHead [data-ds="conflict"]'))
        await pg.click('#drawerHead [data-ds="conflict"]'); await pg.wait_for_timeout(100)
        check("a section tab switches the drawer", await pg.evaluate("section") == "conflict" and await pg.is_visible("#cols .panel"))
        await pg.click("#drawerClose"); await pg.wait_for_timeout(100)
        check("Back to the board closes it", not await pg.is_visible("#cols"))
        await pg.fill("#q", "stress"); await pg.wait_for_timeout(200)
        check("a search in Play opens the drawer with results", await pg.is_visible("#cols .row"))
        await pg.fill("#q", ""); await pg.press("#q", "Escape"); await pg.wait_for_timeout(100)
        check("Escape closes the drawer", not await pg.is_visible("#cols"))
        await pg.click('#rail [data-s="npcs"]'); await pg.wait_for_timeout(200)
        check("NPCs opens in the drawer too", await pg.is_visible("#cols .panel") and await pg.evaluate("section") == "npcs")
        await pg.click('#rail [data-s="__board"]'); await pg.wait_for_timeout(100)
        check("Scene board brings the board back", not await pg.is_visible("#cols") and await pg.is_visible("#bMid"))
        await pg.click('#bMid .card[data-id="pc1"] [data-c="stress+"]')
        check("roster buttons still work on the board", await pg.evaluate("state.chars[0].stress") == 4)
        await pg.click("#modeSeg [data-mode=learn]"); await pg.wait_for_timeout(200)
        check("Learn puts every part back", await pg.evaluate("!!$('#sceneMain #traits') && !!$('#sceneMain #turns') && !!$('#sceneSide #roster2') && !!$('#side #incoming') && !!$('#sceneMain #tracks') && $('#board').hidden"))
        check("no page errors (D2)", not errs, errs[:2])
async def d6(b):
    pg, errs = await fresh(b)
    await pg.evaluate(SETUP)
    await pg.evaluate("(() => { const c = state.chars[0]; c.defeated = true; c.injuries.push({name: 'Wound', type: 'Deadly', sev: 3}); state.momentum = 3; const k = state.chars[2]; k.kind = 'notable'; k.pthreatMax = 2; k.pthreat = 0; save(); pools(); renderRoster(); renderScene(); })()")
    check("Add scene says what it is for", await pg.inner_text("#addScene") == "Add a scene alongside")
    await pg.click("#newScene"); body = await pg.inner_text("#dlgBody")
    check("End scene explains what happens first", await pg.inner_text("#newScene") == "End scene" and "Momentum drops by 1 (3 to 2)" in body and "Personal Threat refills" in body, [await pg.inner_text("#newScene"), body[:300]])
    check("it warns about anyone Dying", "T'Lir is Dying" in body and "Core p. 292). Treat" in body)
    await pg.click("#dlgCancel"); check("Not yet changes nothing", await pg.evaluate("state.momentum") == 3)
    await pg.click("#newScene"); await pg.click('[data-end="here"]'); await pg.wait_for_timeout(100)
    st = await pg.evaluate("[state.momentum, cur().round, state.chars[2].pthreat === state.chars[2].pthreatMax, state.chars[1].acted, isDying(state.chars[0]), state.log.some(x => /was Dying when the scene ended/.test(x.text))]")
    check("same place: Momentum -1, round 1, Personal Threat refilled, turns reset; Dying only flagged and logged", st == [2, 1, True, False, True, True], st)
    await pg.click("#newScene"); await pg.click('[data-end="new"]'); await pg.click('[data-end="go"]')
    check("somewhere new needs a name", await pg.evaluate("document.querySelector('#dlg').open") and await pg.evaluate("state.scenes.length") == 1)
    await pg.fill("#endName", "Engineering"); await pg.click('[data-end="go"]'); await pg.wait_for_timeout(100)
    st = await pg.evaluate("[state.scenes.length, state.active, cur().name, state.chars.filter(c => c.sceneId === cur().id).map(c => c.name).sort().join(), state.scenes[0].traits.length]")
    check("somewhere new: a new scene with the crew brought over; the old one keeps its NPCs and traits", st == [2, 1, "Engineering", "Okafor,T'Lir", 1], st)
    # Guide: the First session walkthrough, Show me, plain meanings
    pg, errs2 = await fresh(b); errs += errs2
    check("no walkthrough or meanings in Learn", not await pg.is_visible("#walk") and not await pg.is_visible("#poolMean"))
    await pg.click("#modeSeg [data-mode=guide]"); await pg.wait_for_timeout(200)
    check("Guide shows the First session walkthrough and plain meanings", await pg.is_visible("#walk") and await pg.is_visible("#poolMean") and "Players make characters" in await pg.inner_text("#walkList"))
    await pg.evaluate(SETUP); await pg.wait_for_timeout(100)
    check("steps tick themselves off from the campaign", await pg.evaluate("document.querySelectorAll('#walkList .wStep.done').length") >= 2)
    check("Stress and Determination meanings on the cards in Guide", await pg.is_visible('#roster .card[data-id="pc1"] .cmean'))
    await pg.click('#walkList .wStep.now [data-walk="show"]'); await pg.wait_for_timeout(100)
    check("Show me rings the control and says what to do", await pg.evaluate("document.querySelectorAll('.showMe').length") == 1 and await pg.is_visible("#showNote"))
    await pg.click("#walkList .wStep.now .wTitle")
    check("the next tap clears it", await pg.evaluate("document.querySelectorAll('.showMe').length") == 0)
    await pg.click('#walkList .wStep.now [data-walk="do"]'); await pg.wait_for_timeout(100)
    check("Set starting Threat: 2 per player character", await pg.evaluate("state.threat") == 4)
    await pg.click("#walkHide"); check("Hide the walkthrough", not await pg.is_visible("#walk"))
    check("no page errors (D6)", not errs, errs[:2])
async def aao_fill(pg, name):
    await pg.click('[data-go="aao"]'); await pg.fill('[data-text="aao.name"]', name)
    await pg.select_option("#aRole", "science-officer"); await pg.click('[data-sugg="aao.trait"][data-val="Starfleet Officer"]')
    for a in ["reason", "control", "insight", "fitness", "daring", "presence"]: await pg.click(f'[data-aat="{a}"]')
    await pg.select_option("#aSp", await pg.evaluate("SPECIES.find(s => s.name === 'Vulcan').id"))
    await pg.click('[data-set="aao.split"][data-val="53"]'); await pg.click('[data-set="aao.d1"][data-val="science"]'); await pg.click('[data-set="aao.d2"][data-val="medicine"]')
    await pg.fill('[data-text="aao.value"]', "Knowledge is its own reward"); await pg.wait_for_timeout(400)
async def d57(b):
    # D7 All at once, offline: start page, ratings, totals, fill in now; D5 Lifepath: pick in place, to-do counts, Next warning
    pg, errs = await fresh(b, 390, 844, "dist/builder.html")
    ways = [w.lower() for w in await pg.locator(".way b").all_inner_texts()]
    check("the start page offers All at once first, then the Lifepath", ways[:2] == ["all at once", "lifepath"] and "good for a first session" in (await pg.inner_text(".way")).lower(), ways)
    await pg.click('[data-go="aao"]')
    check("the first rating is ready to place", await pg.get_attribute('[data-rate="0"]', "aria-pressed") == "true")
    await pg.click('[data-aat="reason"]'); await pg.click('[data-aat="reason"]')
    check("tapping a placed attribute takes its rating back", await pg.evaluate("d.aao.attr.reason") is None and await pg.get_attribute('[data-rate="0"]', "aria-pressed") == "true")
    await pg.click('[data-rate="5"]'); await pg.click('[data-aat="presence"]')
    check("or tap a rating, then the attribute", await pg.evaluate("d.aao.attr.presence") == 5 and await pg.get_attribute('[data-rate="5"]', "disabled") is not None)
    await pg.click('[data-aat="presence"]'); await pg.click("#back"); await aao_fill(pg, "T'Lara")
    check("the totals stay pinned while scrolling", await pg.evaluate("getComputedStyle($('#aTot')).position") == "sticky" and "ready" in (await pg.inner_text("#aTot")).lower() and "Attributes 56 of 56" in await pg.inner_text("#aTot"), await pg.inner_text("#aTot"))
    sh = await pg.evaluate("aaoSheet()")
    check("the sheet: 56 attributes, two departments, one value, the rest open", sum(sh["attributes"].values()) == 56 and sh["departments"]["science"] == 5 and sh["open"] == {"values": 3, "focuses": 6, "talents": 4, "depts": [3, 2, 2, 1]} and sh["traits"] == ["Vulcan", "Starfleet Officer"], sh)
    check("off the table: Save file and Copy code, no Send", await pg.is_visible('#aaoEnd [data-act="file"]') and not await pg.is_visible('[data-act="send"]'))
    await pg.click('[data-act="fillNow"]'); await pg.fill('[data-text="aao.focuses.0"]', "Astrophysics"); await pg.click('[data-set="aao.later.command"][data-val="3"]'); await pg.click('[data-set="aao.later.conn"][data-val="3"]')
    check("fill in now: each of 3, 2, 2 and 1 goes once", "Each of 3, 2, 2 and 1" in await pg.inner_text("#aaoEnd"))
    await pg.click('[data-set="aao.later.conn"][data-val="2"]'); await pg.locator("#aTalList input:not([disabled])").first.check(); await pg.wait_for_timeout(300)
    sh = await pg.evaluate("aaoSheet()")
    check("fill in now: what's filled leaves the open list", sh["open"]["focuses"] == 5 and sh["open"]["depts"] == [2, 1] and sh["open"]["talents"] == 3 and sh["departments"]["command"] == 3, sh["open"])
    await pg.click('[data-act="fillLater"]')
    # D5
    await pg.click("#back"); await pg.click('[data-go="species"]'); await pg.click(f'[data-set="species.id"][data-val="{await pg.evaluate("SPECIES.find(s => s.name === 'Vulcan').id")}"]')
    await pg.click("#next"); await pg.click('.opt[data-set="env.id"]'); await pg.wait_for_timeout(100)
    check("Lifepath: the pick opens in place with its follow-ups", await pg.evaluate("!!$('.picked > .opt[aria-pressed=true]') && !!$('.picked .follow h3')") and "more choices for this pick" in (await pg.inner_text(".followHead")).lower())
    check("the other options fold away", await pg.evaluate("!$('.others').open && $$('.others .opt').length > 3"))
    check("the step tab counts what's left", "to do" in (await pg.inner_text('.steps [data-go="env"]')).lower())
    check("a group still waiting gets a dashed edge", await pg.locator(".follow .row.need").count() >= 1)
    await pg.click("#next")
    check("Next on an unfinished step says so", await pg.is_visible("#nextWarn") and "Environment isn't finished" in await pg.inner_text("#nextWarn") and await pg.evaluate("step") == "env")
    await pg.click('[data-act="showNeed"]')
    check("Show me goes to what's missing", not await pg.is_visible("#nextWarn") and await pg.evaluate("!!document.activeElement.closest('.need, .follow')"))
    await pg.click("#next"); await pg.click('[data-act="nextAnyway"]')
    check("Next anyway moves on", await pg.evaluate("step") == "upb")
    check("no page errors (builder)", not errs, errs[:2])
    # At the table: Send, the GM's Incoming, open slots named during play on the phone
    with Server(8843 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        ctx = await b.new_context(viewport={"width": 390, "height": 844}); ph = await ctx.new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(800)
        check("the phone's way in is Make a character", await ph.is_visible('a[href="builder.html"]') and await ph.locator("[data-new]").count() == 0)
        await ph.click('a[href="builder.html"]'); await ph.wait_for_timeout(1000)
        await aao_fill(ph, "T'Lara")
        check("at the table, Send leads", await ph.is_visible('#aaoEnd [data-act="send"]') and "Send T'Lara to the table" in await ph.inner_text('#aaoEnd [data-act="send"]'))
        await ph.click('#aaoEnd [data-act="send"]'); await ph.wait_for_timeout(900)
        check("sent, with the Player page button", "Sent" in await ph.inner_text("#outMsg") and await ph.is_visible('#outMsg a[href="./"]'))
        check("the GM sees it in Incoming, rules check passed with the open slots", "T'Lara wants to join" in await gm.inner_text("#inList") and "passed" in await gm.inner_text("#inList") and "Open for play" in await gm.inner_text("#inList"),
              await gm.inner_text("#inList"))
        await ph.click('#outMsg a[href="./"]'); await ph.wait_for_timeout(800)
        check("the player page says it's waiting for the GM", "waiting for the GM" in await ph.inner_text("#me"))
        await gm.click('#inList [data-rq="ok"]'); await gm.wait_for_timeout(1000)
        check("approved: the phone has the character, with what's open", "T'Lara" in await ph.inner_text("#me") and await ph.is_visible("#me [data-def]"), (await ph.inner_text("#me"))[:200])
        det = await gm.evaluate("state.chars.find(c => c.name === \"T'Lara\").det")
        await ph.click('[data-def="value"]'); await ph.fill("#defText", "Logic guides me"); await ph.click('[data-defgo="value"]'); await gm.wait_for_timeout(900)
        c = await gm.evaluate("state.chars.find(c => c.name === \"T'Lara\")")
        check("naming a value in play gives 1 Determination (p. 143)", c["det"] == det + 1 and "Logic guides me" in c["values"] and c["open"]["values"] == 2, [c["det"], det, c.get("open")])
        await ph.click('[data-def="dept"]'); await ph.click('[data-dk="security"]'); await ph.click('[data-dn="3"]'); await ph.click('[data-defgo="dept"]'); await gm.wait_for_timeout(900)
        c = await gm.evaluate("state.chars.find(c => c.name === \"T'Lara\")")
        check("setting a department takes a rating from what's left", c["departments"]["security"] == 3 and c["open"]["depts"] == [2, 2, 1], c.get("open"))
        await ph.evaluate("send({t: 'define', what: 'dept', dept: 'science', n: 2})"); await gm.wait_for_timeout(700)
        check("a department already set can't be set again", await gm.evaluate("state.chars.find(c => c.name === \"T'Lara\").departments.science") == 5)
        check("the GM's sheet shows what's open", "Open for play" in await gm.evaluate("String(sheetViewHtml(state.chars.find(c => c.name === \"T'Lara\"), {}))"))
        check("no page errors (table, D5 and D7)", not errs, errs[:2])
async def d3(b):
    with Server(8844 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
        gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
        errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
        await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
        if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
        await gm.evaluate(PC, {"values": ["Logic first", "Never give up"], "det": 1}); await gm.evaluate("(() => { state.directives = ['Recover the logs']; save(); })()"); await gm.wait_for_timeout(600)
        ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
        ph.on("pageerror", lambda e: errs.append("PL " + str(e)))
        await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await ph.wait_for_timeout(500)
        check("phone: two tabs, My turn chosen", await ph.inner_text('[data-ptab][aria-selected="true"]') in ("MY TURN", "My turn") and not await ph.is_visible('#rail .nav[data-s="tasks"]'))
        bar = await ph.evaluate("(() => { const r = $('#top').getBoundingClientRect(); return [Math.round(r.bottom), innerHeight, Math.round(r.height)]; })()")
        check("phone: pools and Roll in one bar at the bottom; Ask is hidden while no rules model is set up", bar[0] == bar[1] and bar[2] < 90 and await ph.is_visible("#rollBtn") and not await ph.is_visible("#pAsk") and not await ph.is_visible("#q"), bar)
        check("phone: the help shows on a first visit", await ph.is_visible('[data-help="ok"]') and await ph.get_attribute("#pHelp", "aria-pressed") == "true")
        await ph.click('[data-help="ok"]'); await ph.reload(); await ph.wait_for_timeout(1200)
        check("phone: Got it hides it for good, and Help brings it back", not await ph.is_visible('[data-help="ok"]') and await ph.get_attribute("#pHelp", "aria-pressed") == "false")
        await ph.click("#pHelp"); check("phone: Help turns it on again", await ph.is_visible('[data-help="ok"]'))
        await ph.click('[data-ptab="rules"]')
        check("phone: Rules has the search and every section, On your turn first", await ph.is_visible("#q") and (await ph.inner_text('#rail .nav[data-s="turn"]')).lower() == "on your turn")
        await ph.click('[data-ptab="me"]')
        await ph.click('[data-useval="Logic first"]'); await ph.click('[data-vu="challenge"]'); await gm.wait_for_timeout(900)
        c = await gm.evaluate("state.chars.find(c => c.id === 'pc1')")
        check("challenge: 1 Determination and the value is crossed out (p. 263)", c["det"] == 2 and "Logic first" in c["challenged"], [c["det"], c.get("challenged")])
        check("the GM sees it in Incoming with Undo", "challenged a value" in await gm.inner_text("#inList") and await gm.is_visible('#inList [data-spu="undo"]'))
        check("phone: the challenged value can't be tapped", await ph.locator('[data-useval="Logic first"]').count() == 0 and "challenged" in await ph.inner_text("#me"))
        await gm.click('#inList [data-spu="undo"]'); await gm.wait_for_timeout(600)
        c = await gm.evaluate("state.chars.find(c => c.id === 'pc1')")
        check("Undo puts it back", c["det"] == 1 and "Logic first" not in (c.get("challenged") or []), [c["det"], c.get("challenged")])
        await ph.wait_for_timeout(600); await ph.click('[data-useval="Directive: Recover the logs"]'); await ph.click('[data-vu="comply"]'); await gm.wait_for_timeout(900)
        check("comply: 1 Determination, and the complication waits for the GM", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 2 and await gm.is_visible("#needBtn") and "complies" in await gm.inner_text("#inList"))
        await ph.click('[data-useval="Never give up"]'); await ph.click('[data-vu="st"]'); await ph.fill("#vuTalIn", "Bold: Command"); await ph.click('[data-vu="stgo"]'); await gm.wait_for_timeout(900)
        check("spend: borrow a talent for the scene (Special Technique, p. 262)", await gm.evaluate("state.chars.find(c => c.id === 'pc1').det") == 1 and "Special technique: Bold: Command" in await gm.evaluate("state.log.map(x => x.text).join(' ')"))
        await ph.wait_for_timeout(500)
        await ph.click('[data-useval="Never give up"]'); await ph.click('[data-vu="po"]')
        check("spend: set a die to 1 opens the roll with it ticked", await ph.evaluate("$('#rPO') && $('#rPO').checked"))
        check("no page errors (D3)", not errs, errs[:2])
async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for name, fn in [("d4", d4), ("d1", d1), ("d2", d2), ("d6", d6), ("d57", d57), ("d3", d3)]:
            if not only or name in only: await fn(b)
        await b.close()
    print("BATCH2 OK" if not fails else "BATCH2 FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
