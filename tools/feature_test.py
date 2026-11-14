"""Feature checks added after the baseline (one block per task). Run after smoke.py."""
import asyncio, json, pathlib, sys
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
        await b.close()
    print("FEATURES OK" if not fails else "FEATURES FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
