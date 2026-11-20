"""Batch 2 (design review): roll readout and Roll again, remembered attacks, steppers (D4); later parts add their own checks.
Run after build.py. Uses the table server on port 8841 + PORT_OFFSET; don't run it at the same time as the other server tests
(they share local/campaign.json)."""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or not info else " " + str(info)))
    if not ok: fails.append(name)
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
        await ph.click('#me [data-pa="roll"]'); await ph.click('[data-pickfor="rAttr"] [data-pk="control"]'); await ph.click('[data-pickfor="rDept"] [data-pk="security"]')
        await ph.click('[data-nudge="1"][data-for="rDiff"]')
        check("phone: readout in the pinned bar", "Difficulty 2, complication on 20" in await ph.inner_text("#rRead") and await ph.evaluate("!!$('#rRead').closest('.rBar')"), await ph.inner_text("#rRead"))
        await ph.click("#rGo"); await ph.wait_for_timeout(200)
        check("phone: after the roll the readout stays and Roll again shows", await ph.is_visible("#rRead") and await ph.is_visible("#rAgain") and await ph.is_visible("#rNew"))
        await ph.click("#rAgain"); await ph.wait_for_timeout(200)
        check("phone: Roll again rolls with the same setup", await ph.evaluate("roll.applied") and await ph.input_value("#rDiff") == "2")
        await ph.click("#rNew"); await ph.wait_for_timeout(100)
        check("phone: Change setup reopens the setup", await ph.is_visible("#rGo") and await ph.is_visible("#rForm") and await ph.input_value("#rAttr") == "control")
        await ph.click("#dlgCancel"); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        wl = await ph.evaluate("[...$('#pW').options].findIndex(o => /melee/i.test(o.text))")
        await ph.select_option("#pW", str(wl)); await ph.select_option("#pT", "npc2")
        await ph.click('[data-pa2="go"]'); await ph.wait_for_timeout(200); await ph.click("#dlgCancel"); await ph.wait_for_timeout(200)
        await ph.click('#me [data-pa="attack"]')
        check("phone: the next attack starts on the last weapon and target",
              await ph.input_value("#pW") == str(wl) and "last used" in await ph.evaluate("$('#pW').selectedOptions[0].text") and await ph.input_value("#pT") == "npc2")
        await ph.click("#dlgCancel")
        check("no page errors (phone, D4)", not errs, errs[:2])
async def main():
    only = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for name, fn in [("d4", d4)]:
            if not only or name in only: await fn(b)
        await b.close()
    print("BATCH2 OK" if not fails else "BATCH2 FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
