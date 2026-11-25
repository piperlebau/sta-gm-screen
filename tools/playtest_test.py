"""Fixes from the 2026-11-20 playtest (batch 1, screen and rules): NPC list layout, Fatigued, Defeated and Dying, Vulcan Stress,
focus and opposed attacks, Threat, extended-task Momentum, notices that fade, species on the sheet, search. Run after build.py.
Uses the table server on port 8831 + PORT_OFFSET; don't run it at the same time as feature_test.py (both use local/campaign.json)."""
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
NPC = """(n) => { const e = Object.values(byId).find(x => x.npc && x.title === n); const c = fromNpc(e.npc, n); c.id = 'npc1'; state.chars.push(c); save(); renderRoster(); renderScene(); }"""
class Server:
    def __init__(self, port): self.port = str(port); self.save = ROOT / "local/campaign.json"
    def __enter__(self):
        self.had = self.save.read_text() if self.save.exists() else None; self.save.unlink(missing_ok=True)
        self.p = subprocess.Popen(["node", str(ROOT / "local/server.js")], env=dict(os.environ, PORT=self.port), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        self.ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]; return self
    def __exit__(self, *a):
        self.p.terminate(); self.save.unlink(missing_ok=True)
        if self.had is not None: self.save.write_text(self.had)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        # F1: the NPC library is a vertical grid at laptop sizes, and Add to roster is at the top of the drawer
        for w, h in [(1366, 768), (1280, 720)]:
            pg, errs = await fresh(b, w, h)
            await pg.evaluate("location.hash = 'npcs'"); await pg.wait_for_timeout(300)
            box = await pg.locator("#cols .panel:not(.npcBar) .row").first.bounding_box()
            wide = await pg.evaluate("[$('#cols').scrollWidth, $('#cols').clientWidth]")
            check(f"NPC list is in view at {w}x{h}, no sideways scrolling", box and box["x"] + box["width"] <= w and box["y"] + box["height"] <= h and wide[0] <= wide[1], [box, wide])
            await pg.locator("#cols .row", has_text="Klingon Veteran").first.click(); await pg.wait_for_timeout(200)
            ab = await pg.locator('#dbody [data-s="add"]').bounding_box()
            check(f"Add to roster is in view in the NPC drawer at {w}x{h}", ab and ab["y"] + ab["height"] <= h, ab)
            check(f"no page errors (NPC list {w})", not errs, errs[:2])
        # F2, F3: Fatigued and Dying on the GM screen
        pg, errs = await fresh(b)
        await pg.evaluate(PC, {"stress": 9})
        card = '#roster2 .card[data-id="pc1"]'
        check("Fatigued card asks for the attribute to shut down", "choose an attribute to shut down" in await pg.inner_text(card))
        await pg.click(card + ' [data-c="fat"]'); await pg.click('[data-pickfor="shutA"] [data-pk="daring"]'); await pg.wait_for_timeout(100)
        check("picking it saves it and shows it on the card", await pg.evaluate("state.chars[0].shut") == "daring" and "Daring shut down" in await pg.inner_text(card))
        await pg.click(card + ' [data-c="roll"]'); await pg.click('[data-pickfor="rAttr"] [data-pk="daring"]'); await pg.click('[data-pickfor="rDept"] [data-pk="security"]')
        check("a task with the shut-down attribute fails automatically", await pg.is_disabled("#rGo") and "fails automatically" in await pg.inner_text("#rCost"))
        check("the shut-down attribute reads 'off' in the picker", "off" in await pg.inner_text('[data-pickfor="rAttr"] [data-pk="daring"]'))
        await pg.click('[data-pickfor="rAttr"] [data-pk="reason"]')
        check("another attribute: +1 Difficulty for Fatigued", "Difficulty 2 after Fatigued +1" in await pg.inner_text("#rCost"), await pg.inner_text("#rCost"))
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "5 18"); await pg.click("#rGo"); await pg.wait_for_timeout(100)
        check("the roll uses the higher Difficulty", "against Difficulty 2" in await pg.inner_text("#rResult")); await pg.click("#dlgCancel")
        await pg.click(card + ' [data-c="stress-"]'); check("recovering Stress ends the shut-down", await pg.evaluate("state.chars[0].shut") == "" and "Fatigued" not in await pg.inner_text(card))
        await pg.evaluate("(() => { const c = state.chars[0]; c.defeated = true; c.injuries.push({name: 'Disruptor wound', type: 'Deadly', sev: 4}); save(); renderRoster(); })()")
        txt = await pg.inner_text(card)
        check("Defeated with a Deadly Injury shows Dying", "Dying" in txt and "end of the scene" in txt, txt)
        check("a Defeated character's Roll and Attack are off, with the reason", await pg.is_disabled(card + ' [data-c="roll"]') and await pg.is_disabled(card + ' [data-c="attack"]') and "no actions for the rest of the scene" in txt)
        await pg.click(card + " .cname"); check("the sheet says Dying too", "Dying." in await pg.inner_text("#dbody")); await pg.click("#dclose")
        # F9: species on the sheet
        sv = await pg.evaluate("String(sheetViewHtml({name: 'Jess', species: 'Human', traits: ['Bold: Security'], attributes: {}, departments: {}}))")
        check("Quick character: species Human, trait Bold: Security stays a trait", "Species</i> Human" in sv and "Bold: Security</span>" in sv and "Species</i> Bold" not in sv, sv[:300])
        sv = await pg.evaluate("String(sheetViewHtml({name: 'Ro', traits: ['Bajoran', 'Resistance fighter'], attributes: {}, departments: {}}))")
        check("GM-made character: a species trait still reads as the species", "Species</i> Bajoran" in sv and "Resistance fighter</span>" in sv and ">Bajoran</span>" not in sv, sv[:300])
        check("no page errors (conditions)", not errs, errs[:2])
        # F4: the GM form's Stress follows Fitness, or Control for a Vulcan, until typed by hand
        pg, errs = await fresh(b)
        await pg.click("#addChar"); await pg.click("#dlgOk"); await pg.wait_for_timeout(100)
        await pg.fill("#eA_fitness", "8"); check("Stress follows Fitness", await pg.input_value("#eStress") == "8")
        await pg.fill("#eTr", "Vulcan, Starfleet officer"); await pg.fill("#eA_control", "11")
        check("a Vulcan's Stress follows Control", await pg.input_value("#eStress") == "11" and "Control" in await pg.inner_text("#eStressWhy"))
        await pg.fill("#eStress", "7"); await pg.fill("#eA_control", "12")
        check("a number typed by hand stays", await pg.input_value("#eStress") == "7" and "Typed by hand" in await pg.inner_text("#eStressWhy"))
        await pg.fill("#eStress", ""); await pg.fill("#eA_control", "10"); check("clearing it follows the rule again", await pg.input_value("#eStress") == "10")
        await pg.fill("#eName", "Sovak"); await pg.click("#dlgOk"); check("saved with Control as maximum Stress", await pg.evaluate("state.chars[0].stressMax") == 10)
        ok = await pg.evaluate("cleanSheet({name: 'T\\'Vel', species: 'Vulcan', attributes: {control: 11, fitness: 9}}).stressMax")
        check("a sheet sent without a Stress maximum gets Control for a Vulcan", ok == 11, ok)
        check("no page errors (Stress)", not errs, errs[:2])
        # F5, F6: focus, opposed melee by default, defender's Momentum, Deadly Threat, NPC leftover to Threat, starting Threat
        pg, errs = await fresh(b)
        await pg.evaluate(PC); await pg.evaluate(NPC, "Klingon Veteran"); await pg.evaluate("state.threat = 0; save(); pools();")
        await pg.click('#roster2 .card[data-id="npc1"] [data-c="attack"]')
        await pg.select_option("#kW", label=await pg.evaluate("[...document.querySelectorAll('#kW option')].find(o => o.text.startsWith(\"Bat'leth\")).text"))
        check("a melee attack starts opposed", await pg.is_checked("#kO"))
        check("the defender's matching focus is preselected", await pg.input_value("#kDF") == "Hand-to-Hand Combat")
        await pg.select_option("#kI", "Deadly")
        check("a Deadly NPC attack with 0 Threat is stopped", "0 Threat" in await pg.inner_text("#kSum") and await pg.is_disabled('[data-k="go"]'))
        await pg.evaluate("state.threat = 1; save(); pools();"); await pg.dispatch_event("#kI", "input")
        check("with 1 Threat it can go ahead", not await pg.is_disabled('[data-k="go"]')); await pg.click('[data-k="defroll"]')
        check("the GM's defence roll uses the focus", "focus Hand-to-Hand Combat" in await pg.inner_text("#kOR"), await pg.inner_text("#kOR"))
        await pg.fill("#kOS", "1"); await pg.click('[data-k="go"]'); await pg.wait_for_timeout(100)
        check("the attacker's matching focus is ticked", await pg.is_checked("#rFocus") and "fits this attack" in await pg.inner_text("#rFocusList"))
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "2 4"); await pg.click("#rGo"); await pg.wait_for_timeout(100)
        check("the Deadly attack paid its 1 Threat", await pg.evaluate("state.threat") == 0)
        check("an NPC hit has no separate Add to Threat button", await pg.locator('[data-r="bank"]').count() == 0)
        lab = await pg.inner_text('[data-r="applyhit"]'); th = await pg.evaluate("state.threat"); import re; left = int((re.search(r"add (\d+) to Threat", lab) or [0, 0])[1])
        await pg.click('[data-r="applyhit"]'); await pg.wait_for_timeout(100)
        check("applying the hit adds the leftover Momentum to Threat", left > 0 and await pg.evaluate("state.threat") == th + left, [lab, th])
        await pg.click("#dlgCancel")
        # the defender wins: Momentum to the pool, or a Counterattack
        await pg.evaluate("state.momentum = 0; save(); pools();")
        await pg.click('#roster2 .card[data-id="pc1"] [data-c="attack"]'); await pg.select_option("#kT", "npc1")
        await pg.select_option("#kW", label=await pg.evaluate("[...document.querySelectorAll('#kW option')].find(o => /melee/i.test(o.text)).text"))
        await pg.fill("#kOS", "3"); await pg.click('[data-k="go"]'); await pg.wait_for_timeout(100)
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "15 18"); await pg.click("#rGo"); await pg.wait_for_timeout(100)
        check("a lost opposed attack offers the defender's Momentum and a Counterattack", "gains 3 Momentum" in await pg.inner_text("#rResult") and await pg.locator('[data-r="counter"]').count() == 1)
        th = await pg.evaluate("state.threat"); await pg.click('[data-r="oppbank"]'); await pg.wait_for_timeout(100)
        check("an NPC defender's Momentum goes to Threat", await pg.evaluate("state.threat") == th + 3 and "added to Threat" in await pg.inner_text("#rResult"))
        await pg.click("#dlgCancel")
        await pg.click('#roster2 .card[data-id="npc1"] [data-c="attack"]'); await pg.select_option("#kT", "pc1")
        await pg.fill("#kOS", "4"); await pg.click('[data-k="go"]'); await pg.wait_for_timeout(100)
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "15 18"); await pg.click("#rGo"); await pg.wait_for_timeout(100)
        await pg.click('[data-r="counter"]'); await pg.wait_for_timeout(100)
        check("Counterattack: the PC hits back, the rest saved as Momentum", "Counterattack" in await pg.inner_text("#dlgTitle") and await pg.evaluate("state.momentum") == 2, [await pg.inner_text("#dlgTitle"), await pg.evaluate("state.momentum")])
        await pg.click("#dlgCancel")
        await pg.click("#tInfo"); await pg.click("[data-tstart]"); await pg.wait_for_timeout(100)
        check("starting Threat in one tap: 2 per player character", await pg.evaluate("state.threat") == 2 and "Threat is now 2" in await pg.inner_text("#spMsg")); await pg.click("#dlgCancel")
        # F7: extended task Momentum comes out of the pool
        await pg.evaluate("state.momentum = 3; save(); pools();")
        await pg.click("#addTrack"); await pg.click("#dlgOk"); await pg.click('[data-a="record"]'); await pg.fill("#rDept", "3"); await pg.fill("#rMom", "2")
        check("the tracker says what it takes from the pool", "Takes 2 Momentum" in await pg.inner_text("#rOut"))
        await pg.click("#dlgOk"); check("extra progress spends the Momentum", await pg.evaluate("state.momentum") == 1)
        await pg.click('[data-a="record"]'); await pg.fill("#rMom", "4")
        check("more than the pool can't be spent", await pg.is_disabled("#dlgOk") and "only has 1 Momentum" in await pg.inner_text("#rOut")); await pg.click("#dlgCancel")
        check("no page errors (attacks, Threat, tracks)", not errs, errs[:2])
        # F10: search ignores small words, ranks titles first, on the GM screen and the phone's start screen
        pg, errs = await fresh(b)
        await pg.fill("#q", "how do I attack"); await pg.wait_for_timeout(200)
        first = await pg.locator("#cols .row[data-id]").first.inner_text()
        check("GM: 'how do I attack' finds the personal attack first", first.startswith("Making an attack"), first[:60])
        pl, perrs = await fresh(b, 390, 844, "local/public/player.html")
        await pl.click('[data-ptab="rules"]'); await pl.fill("#q", "how do I attack"); await pl.press("#q", "Enter"); await pl.wait_for_timeout(300)
        check("phone: a search result opens (no BOOKS error on the player page)", await pl.evaluate("document.querySelector('#detail').classList.contains('open')") and "Making an attack" in await pl.inner_text("#dtitle"))
        check("phone start screen: results show straight away", await pl.is_visible("#cols .row[data-id]") and (await pl.locator("#cols .row[data-id]").first.inner_text()).startswith("Making an attack"))
        # F4 and F9 on the phone: Quick character with an empty Stress maximum, a Vulcan gets Control
        await pl.evaluate("sheetForm(null)"); await pl.fill("#sSpecies", "Vulcan"); await pl.fill("#sa-control", "11"); await pl.fill("#sa-fitness", "9")
        check("phone Quick character: a Vulcan's Stress maximum is Control", await pl.evaluate("readSheet().stressMax") == 11)
        await pl.fill("#sSpecies", "Human"); check("phone Quick character: a Human's is Fitness", await pl.evaluate("readSheet().stressMax") == 9)
        await shut(pl)
        # F8: routine notices fade once they have been on screen a few seconds; one the player must act on stays
        await pl.evaluate("noteBar('The GM recorded a Value challenge.')"); await pl.wait_for_timeout(7500)
        check("a notice doesn't fade while the rules cover it", not await pl.evaluate("document.querySelector('#pNoteBar').hidden"))
        await pl.evaluate("closeDetail(); document.body.classList.add('rv')"); await pl.wait_for_timeout(7500)
        check("a routine notice fades by itself", await pl.evaluate("document.querySelector('#pNoteBar').hidden"))
        await pl.evaluate("noteBar('Determination already paid: tap re-roll after your next roll.', true)"); await pl.wait_for_timeout(7000)
        check("a notice to act on stays", await pl.is_visible("#pNoteBar"))
        # phone: Fatigued picker, Defeated, attack focus and opposed default (through the table server)
        with Server(8831 + int(os.environ.get("PORT_OFFSET", "0"))) as srv:
            gm = await (await b.new_context(viewport={"width": 1366, "height": 768})).new_page(); gm.set_default_timeout(8000)
            gerrs = []; gm.on("pageerror", lambda e: gerrs.append("GM " + str(e)))
            await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
            if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
            await gm.evaluate(PC, {"stress": 9}); await gm.evaluate(NPC, "Klingon Warrior")
            # new NPCs start hidden from players (batch 1 back-end): reveal it so the phone can target it
            await gm.evaluate("(() => { state.chars.forEach(c => { c.hidden = false; }); save(); renderRoster(); })()"); await gm.wait_for_timeout(600)
            ph = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); ph.set_default_timeout(8000)
            ph.on("pageerror", lambda e: gerrs.append("PL " + str(e)))
            await ph.goto("http://" + srv.ip + ":" + srv.port + "/"); await ph.wait_for_timeout(1000); await ph.click("[data-me]"); await ph.wait_for_timeout(500)
            await ph.click('#me [data-pa="shut"]'); await ph.click('[data-pickfor="pShut"] [data-pk="fitness"]'); await gm.wait_for_timeout(700)
            check("phone: the player picks the shut-down attribute and the GM keeps it", await gm.evaluate("state.chars.find(c => c.id === 'pc1').shut") == "fitness")
            await shut(ph); await ph.wait_for_timeout(300)
            await ph.click('#me [data-pa="roll"]'); await ph.click('[data-pickfor="rAttr"] [data-pk="fitness"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
            check("phone: the shut-down attribute fails automatically", await ph.is_disabled("#rGo") and "fails automatically" in await ph.inner_text("#rCost"))
            await ph.click('[data-pickfor="rAttr"] [data-pk="control"]')
            check("phone: Fatigued adds 1 Difficulty", "Difficulty 2 includes +1" in await ph.inner_text("#rCost"), await ph.inner_text("#rCost")); await shut(ph)
            await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.stress = 0; c.shut = ''; save(); renderRoster(); })()"); await ph.wait_for_timeout(700)
            await ph.click('#me [data-pa="attack"]')
            await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /^Phaser type-2/i.test(o.text)).text"))
            check("phone: a ranged attack isn't opposed by default", not await ph.is_checked("#pO"))
            await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /melee/i.test(o.text)).text"))
            check("phone: a melee attack is opposed by default", await ph.is_checked("#pO"))
            await ph.select_option("#pW", label=await ph.evaluate("[...document.querySelectorAll('#pW option')].find(o => /^Phaser type-2/i.test(o.text)).text"))
            await ph.click('[data-pa2="go"]'); await ph.wait_for_timeout(200)
            check("phone: Hand Phasers is preselected for a phaser attack", await ph.input_value("#rFocusSel") == "Hand Phasers"); await shut(ph)
            await gm.evaluate("(() => { const c = state.chars.find(c => c.id === 'pc1'); c.defeated = true; c.injuries.push({name: 'Burn', type: 'Deadly', sev: 3}); save(); renderRoster(); })()"); await ph.wait_for_timeout(700)
            me = await ph.inner_text("#me")
            check("phone: Defeated turns off Roll and Attack and says why; Dying shows", await ph.is_disabled('#me [data-pa="roll"]') and await ph.is_disabled('#me [data-pa="attack"]') and "Dying" in me and "end of the scene" in me, me[:300])
            check("no page errors (phone)", not gerrs and not perrs, (gerrs + perrs)[:2])
        await b.close()
    print("PLAYTEST OK" if not fails else "PLAYTEST FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
