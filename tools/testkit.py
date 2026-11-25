"""Shared helpers for the browser tests: check/fails, shut (close a phone dialog), fresh (GM page from file), PC and NPC
snippets, and Server (the table server on a given port, restoring local/campaign.json after)."""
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
