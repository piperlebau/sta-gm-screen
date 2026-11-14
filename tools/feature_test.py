"""Feature checks added after the baseline (one block per task). Run after smoke.py."""
import asyncio, json, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or not info else " " + str(info)))
    if not ok: fails.append(name)
async def fresh(b, w=1504, h=1003):
    pg = await (await b.new_context(viewport={"width": w, "height": h}, accept_downloads=True)).new_page(); pg.set_default_timeout(8000)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("file://" + str(ROOT / "dist/index.html")); await pg.wait_for_timeout(1700)
    if await pg.evaluate("document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
    return pg, errs
async def add_pc(pg, name):
    await pg.click("#addChar"); await pg.click("#dlgOk"); await pg.wait_for_timeout(100); await pg.fill("#eName", name); await pg.click("#dlgOk")
class Server:
    """Runs the real table server on a spare port with an empty campaign, restoring any existing campaign.json afterwards."""
    def __init__(self, port): self.port = str(port); self.save = ROOT / "local/campaign.json"
    def __enter__(self):
        self.had = self.save.read_text() if self.save.exists() else None; self.save.unlink(missing_ok=True)
        self.p = subprocess.Popen(["node", str(ROOT / "local/server.js")], env=dict(os.environ, PORT=self.port), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        self.ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]; return self
    def __exit__(self, *a):
        self.p.terminate(); self.save.unlink(missing_ok=True)
        if self.had is not None: self.save.write_text(self.had)
async def gm_and_player(b, srv):
    gm = await (await b.new_context(viewport={"width": 1504, "height": 1003})).new_page(); gm.set_default_timeout(8000)
    errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
    await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
    if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
    await gm.evaluate("""() => { const pc = {id: 'pc1', name: 'T\\'Lir', kind: 'pc', sceneId: cur().id, stress: 0, stressMax: 8, det: 1, injuries: [], defeated: false, acted: false, attributes: {control: 9, daring: 9, fitness: 8, insight: 9, presence: 8, reason: 10}, departments: {command: 1, conn: 2, engineering: 2, medicine: 1, science: 4, security: 2}, focuses: [], values: [], traits: [], attacks: [], special: []};
      state.chars.push(pc); state.chars.push(fromShip({id: 'x', name: 'USS Calloway', scale: 4, systems: {communications: 9, computers: 10, engines: 10, sensors: 11, structure: 9, weapons: 10}, departments: {command: 3, conn: 2, engineering: 3, medicine: 1, science: 3, security: 3}, weapons: [{name: 'Phaser banks', range: 'Medium', damage: 5}]}, 'USS Calloway', 'crew'));
      save(); renderRoster(); renderScene(); }""")
    await gm.wait_for_timeout(800)
    pl = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); pl.set_default_timeout(8000)
    pl.on("pageerror", lambda e: errs.append("PL " + str(e)))
    await pl.goto("http://" + srv.ip + ":" + srv.port + "/"); await pl.wait_for_timeout(1000); await pl.click("[data-me]"); await pl.wait_for_timeout(400)
    return gm, pl, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        # task 3: undo
        pg, errs = await fresh(b)
        check("undo starts disabled", await pg.evaluate("document.querySelector('#undoBtn').disabled"))
        await add_pc(pg, "A"); await add_pc(pg, "B")
        await pg.click("#undoBtn"); check("undo removes last change", await pg.evaluate("state.chars.map(c=>c.name).join()") == "A")
        await pg.click("#undoBtn"); check("undo twice", await pg.evaluate("state.chars.length") == 0)
        await pg.click("#mUp"); await pg.click("#mUp"); await pg.keyboard.press("Control+z"); check("quick taps are separate steps", await pg.evaluate("state.momentum") == 1); await pg.keyboard.press("Control+z"); check("Ctrl+Z undoes", await pg.evaluate("state.momentum") == 0)
        await pg.click("#noteAll"); await pg.keyboard.type("hello world", delay=20); await pg.click("#cols"); await pg.click("#undoBtn"); check("typing burst is one undo step", await pg.evaluate("state.notes") == "")
        await pg.reload(); await pg.wait_for_timeout(900); check("undo survives as saved state", await pg.evaluate("state.chars.length === 0 && state.notes === ''"))
        check("no page errors (undo)", not errs, errs[:2])
        # task 2: export and import
        pg, errs = await fresh(b)
        await add_pc(pg, "Exported PC"); await pg.fill("#noteAll", "campaign note"); await pg.wait_for_timeout(300)
        text = await pg.evaluate("backupText()")
        await pg.click("#bookSetup"); await pg.click('[data-bk="open"]')
        check("hosted export offers copy, not download", await pg.locator('[data-bk="copy"]').count() == 1 and await pg.locator('[data-bk="download"]').count() == 0)
        await pg.fill("#bkImpText", "not json"); await pg.click('[data-bk="paste"]'); check("bad import is rejected", "not a campaign" in await pg.inner_text("#bkImpMsg"))
        other = json.loads(text); other["state"]["chars"][0]["name"] = "Imported PC"; other["state"]["notes"] = "imported note"
        await pg.fill("#bkImpText", json.dumps(other)); await pg.click('[data-bk="paste"]'); await pg.click('[data-bk="confirm"]')
        check("import replaces campaign", await pg.evaluate("state.chars[0].name") == "Imported PC" and "Imported PC" in await pg.inner_text("#roster"))
        await pg.click("#undoBtn"); check("undo reverses an import", await pg.evaluate("state.chars[0].name + '|' + state.notes") == "Exported PC|campaign note")
        raw = json.loads(text)["state"]; raw["chars"] = []
        await pg.click("#bookSetup"); await pg.click('[data-bk="open"]'); await pg.set_input_files("#bkImpFile", files=[{"name": "c.json", "mimeType": "application/json", "buffer": json.dumps(raw).encode()}])
        await pg.wait_for_selector('[data-bk="confirm"]'); await pg.click('[data-bk="confirm"]'); check("import from file (raw state)", await pg.evaluate("state.chars.length") == 0)
        await pg.evaluate("local = {addrs: []}"); await pg.click("#bookSetup"); await pg.click('[data-bk="open"]')
        async with pg.expect_download() as d: await pg.click('[data-bk="download"]')
        dl = await d.value; check("local mode downloads a campaign file", dl.suggested_filename.startswith("sta-campaign-") and json.loads(open(await dl.path()).read())["state"]["v"] == 1)
        check("no page errors (backup)", not errs, errs[:2])
        # task 10: trait effects in the roller
        pg, errs = await fresh(b)
        await pg.fill("#traitIn", "Smoke"); await pg.press("#traitIn", "Enter"); await pg.click('#traits [data-tr="+"]')
        await pg.fill("#traitIn", "Good light"); await pg.press("#traitIn", "Enter")
        await pg.click("#rollBtn"); check("roller lists scene traits", await pg.locator("#rTraits select").count() == 2)
        await pg.fill("#rDiff", "1"); await pg.select_option("#rt0", "1"); await pg.select_option("#rt1", "-1")
        check("trait potency and direction change Difficulty", "Difficulty 2 after traits" in await pg.inner_text("#rCost"), await pg.inner_text("#rCost"))
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "3 4"); await pg.click("#rGo")
        check("roll uses the adjusted Difficulty", "against Difficulty 2" in await pg.inner_text("#rResult"))
        await pg.select_option("#rt0", "-1"); await pg.select_option("#rt1", "-1"); await pg.fill("#rDiff", "1")
        check("Difficulty never goes below 0", "Difficulty 0 after traits" in await pg.inner_text("#rCost"), await pg.inner_text("#rCost"))
        check("no page errors (traits)", not errs, errs[:2])
        # task 8: attack flow
        pg, errs = await fresh(b)
        await pg.evaluate("""() => { const pc = {id: 'pc1', name: 'Lt. Oyelaran', kind: 'pc', sceneId: cur().id, stress: 0, stressMax: 11, det: 1, protection: 0, injuries: [], defeated: false, acted: false, attributes: {control: 10, daring: 9, fitness: 11, insight: 8, presence: 8, reason: 9}, departments: {command: 1, conn: 1, engineering: 1, medicine: 1, science: 1, security: 3}, focuses: [], values: [], traits: [], attacks: [], special: []};
          state.chars.push(pc); state.chars.push(fromNpc(byId['npc-klingon-warrior'].npc, 'Klingon Warrior')); state.threat = 3; save(); renderRoster(); renderScene(); }""")
        await pg.locator('.card:has-text("Oyelaran") [data-c="attack"]').click()
        await pg.select_option("#kW", label=await pg.locator("#kW option", has_text="Phaser type-2").first.inner_text()); await pg.select_option("#kI", "Stun")
        check("ranged attack uses Difficulty 2", "Difficulty 2" in await pg.inner_text("#kSum"))
        await pg.click('[data-k="go"]')
        check("roller is set to Control + Security", await pg.input_value("#rAttr") == "control" and await pg.input_value("#rDept") == "security" and await pg.input_value("#rTarget") == "13" and await pg.input_value("#rDiff") == "2")
        await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "1 5"); await pg.click("#rGo")
        res = await pg.inner_text("#rResult"); check("hit shows the weapon's severity", "Hit." in res and "Base severity 4" in res, res)
        await pg.click('[data-r="applyhit"]'); check("leftover Momentum warning", "left over" in await pg.inner_text("#kWarn"))
        await pg.click('[data-r="applyhit"]'); check("hit opens on the target with severity and type filled", await pg.inner_text("#dlgTitle") == "Hit on Klingon Warrior" and await pg.input_value("#hSev") == "4" and await pg.input_value("#hType") == "Stun")
        check("Minor NPC target can only be Defeated", await pg.locator('[data-h="down"]').count() == 1); await pg.click('[data-h="down"]')
        check("target is defeated", await pg.evaluate("state.chars.find(c => c.name === 'Klingon Warrior').defeated"))
        check("Stun attack costs no Threat", await pg.evaluate("state.threat") == 3)
        log = await pg.evaluate("state.log.map(x => x.text).join(' | ')"); check("attack is in the roll log", "hitting Klingon Warrior with Phaser type-2 at severity 4" in log, log)
        await pg.evaluate("""() => { const k = fromNpc(byId['npc-klingon-warrior'].npc, 'Klingon Two'); state.chars.push(k); save(); renderRoster(); }""")
        await pg.locator('.card:has-text("Klingon Two") [data-c="attack"]').click()
        await pg.select_option("#kW", label=await pg.locator("#kW option", has_text="Disruptor").first.inner_text())
        check("NPC attacks come from its stat block", await pg.locator("#kW option").count() < 5 and await pg.input_value("#kI") == "Deadly")
        await pg.click('[data-k="go"]'); await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "1 1"); await pg.click("#rGo")
        check("Deadly attack by an NPC spends 1 Threat", await pg.evaluate("state.threat") == 2)
        check("Intense weapon allows +2 severity for 2 Momentum", "+2 for 2 Momentum" in await pg.inner_text("#rResult"))
        await pg.select_option("#kAdd", "2"); await pg.click('[data-r="applyhit"]'); await pg.click('[data-r="applyhit"]') if await pg.locator('[data-r="applyhit"]').count() else None
        check("hit on a PC carries severity 6 Deadly", await pg.input_value("#hSev") == "6" and await pg.input_value("#hType") == "Deadly")
        await pg.click('[data-h="avoid"]'); check("PC can avoid it with Stress", await pg.evaluate("state.chars[0].stress") == 6)
        await pg.click("#undoBtn"); check("undo reverses the hit", await pg.evaluate("state.chars[0].stress") == 0)
        await pg.locator('.card:has-text("Oyelaran") [data-c="attack"]').click(); await pg.check("#kO"); await pg.click('[data-k="defroll"]')
        check("roll for the target fills its successes", "rolled" in await pg.inner_text("#kOR"))
        await pg.fill("#kOS", "3"); await pg.dispatch_event("#kOS", "input"); check("opposed sets Difficulty from the defender", "Difficulty 3" in await pg.inner_text("#kSum"))
        await pg.click('[data-k="go"]'); await pg.select_option("#rMode", "manual"); await pg.fill("#rDice", "15 16"); await pg.click("#rGo")
        check("opposed miss tells you the defender's Momentum", "gains 3 Momentum" in await pg.inner_text("#rResult"), await pg.inner_text("#rResult"))
        check("no page errors (attack)", not errs, errs[:2])
        # task 9: challenge tracker
        pg, errs = await fresh(b)
        await pg.click("#addTrack"); await pg.fill("#fName", "Restart the warp core"); await pg.select_option("#fKind", "challenge")
        check("challenge hides extended-task fields", await pg.evaluate("document.querySelector('#fTrackOnly').hidden && !document.querySelector('#fChalOnly').hidden"))
        await pg.fill("#fTasks", "Bring the core to temperature | 2\nInject fuel | 3\nStabilise the reaction"); await pg.check("#fLin"); await pg.check("#fTimed"); await pg.fill("#fInt", "6"); await pg.click("#dlgOk")
        card = pg.locator(".trk").first; txt = await card.inner_text()
        check("challenge card lists key tasks with Difficulty", "Inject fuel" in txt and "Difficulty 3" in txt and "Difficulty 2" in txt and "0 of 3 key tasks, in order" in txt, txt)
        check("in-order challenge locks later tasks", await card.locator('[data-a="k"][disabled]').count() == 2)
        await card.locator('[data-a="att"]').click(); await card.locator('[data-a="k"][data-i="0"]').click()
        check("finishing a task unlocks the next", await card.locator('[data-a="k"][disabled]').count() == 1 and "2 of 6 minutes used" in await card.inner_text())
        await card.locator('[data-a="att"]').click(); await card.locator('[data-a="comp"]').click(); await card.locator('[data-a="save"]').click()
        check("complication and saved time move the clock", "4 of 6 minutes used" in await card.inner_text())
        await card.locator('[data-a="att"]').click(); check("running out of time raises the alert", "Time is up" in await card.inner_text())
        await card.locator('[data-a="edit"]').click(); await pg.fill("#fInt", "10"); await pg.click("#dlgOk")
        check("editing keeps progress and clears the time alert", "1 of 3 key tasks" in await card.inner_text() and "Time is up" not in await card.inner_text())
        await card.locator('[data-a="k"][data-i="1"]').click(); await card.locator('[data-a="k"][data-i="2"]').click()
        check("all tasks done completes the challenge", "Challenge complete." in await card.inner_text())
        await pg.click("#undoBtn"); check("undo reopens the last task", "Challenge complete." not in await pg.locator(".trk").first.inner_text())
        await pg.reload(); await pg.wait_for_timeout(900); check("challenge survives reload", "2 of 3 key tasks" in await pg.locator(".trk").first.inner_text())
        check("no page errors (challenge)", not errs, errs[:2])
        # task 4: join code
        pg, errs = await fresh(b)
        check("join button hidden without the table server", await pg.evaluate("document.querySelector('#joinBtn').hidden"))
        await pg.evaluate("local = {addrs: ['http://192.168.1.23:8080']}; setSaveNote()")
        check("join button shown in local mode", not await pg.evaluate("document.querySelector('#joinBtn').hidden"))
        await pg.click("#joinBtn"); svg = await pg.inner_html(".qr")
        check("join dialog shows a QR code and the address", "<svg" in svg and "path" in svg and "192.168.1.23:8080" in await pg.inner_text(".joinUrl"))
        await pg.locator(".qr").screenshot(path="/tmp/qr_check.png")
        import cv2; got, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread("/tmp/qr_check.png"))
        check("QR scans back to the address", got == "http://192.168.1.23:8080", got)
        check("no page errors (join)", not errs, errs[:2])
        # tasks 5 and 6: player station picker and player ship view
        with Server(8821) as srv:
            gm, pl, errs = await gm_and_player(b, srv)
            await pl.evaluate("document.body.classList.remove('rv')")
            names = lambda: pl.locator("#cols .thead, #cols .row").all_inner_texts()
            allrows = " ".join(await names()); check("My turn shows every station by default", "Helm actions" in allrows and "Tactical actions" in allrows)
            await pl.evaluate("document.body.classList.add('rv')"); await pl.select_option("#pStation", "helm-actions"); await pl.evaluate("document.body.classList.remove('rv')"); await pl.wait_for_timeout(200)
            rows = " ".join(await names()); check("station picker keeps helm, everyone's actions, and ship Momentum", "Helm actions" in rows and "Actions open to every station" in rows and "Momentum spends in starship combat" in rows)
            check("station picker hides other stations", "Tactical actions" not in rows and "Command actions" not in rows and "Minor actions" in rows)
            await pl.reload(); await pl.wait_for_timeout(1200); check("station choice is remembered", await pl.input_value("#pStation") == "helm-actions" and "Tactical actions" not in " ".join(await names()))
            me = await pl.inner_text("#me"); check("player sees the players' ship", "USS Calloway" in me and "Shields 16 / 16" in me and "Reserve Power: available" in me, me[-300:])
            await gm.locator('.card:has-text("USS Calloway") [data-c="dmg"]').click(); await gm.fill("#sdDmg", "12"); await gm.select_option("#sdSys", "engines"); await gm.click('[data-d="apply"]'); await gm.click("#dlgCancel"); await gm.wait_for_timeout(1000)
            me = await pl.inner_text("#me"); check("ship damage reaches the player live", "Shields 8 / 16" in me, me[-300:])
            # task 7: roll log
            await gm.locator('.card:has-text("T") [data-c="roll"]').first.click(); await gm.select_option("#rMode", "manual"); await gm.fill("#rDiff", "1"); await gm.fill("#rDice", "3 19"); await gm.click("#rGo"); await gm.click("#dlgCancel")
            log = await gm.inner_text("#logRow"); check("GM roll is logged in the scene strip", "rolled 3, 19" in log and "success" in log, log)
            await pl.click('[data-pa="roll"]'); await pl.select_option("#rMode", "manual"); await pl.fill("#rDice", "20 20"); await pl.click("#rGo"); await pl.click("#dlgCancel"); await gm.wait_for_timeout(900)
            log = await gm.inner_text("#logRow"); check("player roll is logged on the GM screen", "rolled 20, 20" in log, log)
            check("log is not shared with players by default", await pl.evaluate("document.querySelector('#pLogRow').hidden"))
            await gm.click("#logAll"); await gm.check("#logShare"); await gm.click("#dclose"); await gm.wait_for_timeout(900)
            plog = await pl.inner_text("#logRow"); check("shared log reaches players", not await pl.evaluate("document.querySelector('#pLogRow').hidden") and "rolled 20, 20" in plog, plog)
            await pl.screenshot(path="/tmp/feature_player.png", full_page=True)
            check("no page errors (player ship and stations)", not errs, errs[:2])
        await b.close()
    print("FEATURES OK" if not fails else "FEATURES FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
