"""Shared helpers for the browser suites (gm_test, phone_test, builder_test, design_test).
check/fails; shut (close a phone dialog); fresh (GM page from file); gm_and_player (GM and phone on a table server);
Server (the real table server on a port, restoring local/campaign.json after); PC and NPC snippets;
launch (Chrome with every page watched) and settle (wait until every page has gone quiet, instead of a fixed pause)."""
import asyncio, os, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(name, ok, info=""):
    print(("ok   " if ok else "FAIL ") + name + ("" if ok or not info else " " + str(info)))
    if not ok: fails.append(name)
def finish(label):
    print(label + (" OK" if not fails else " FAILED: " + ", ".join(fails))); sys.exit(1 if fails else 0)

# ---- settle: every page records its last activity (DOM change, server event, request); settle() returns once all
# pages have been quiet for QUIET ms with no request in flight and no GM save waiting to go out, or after cap ms.
ACT_JS = r"""(() => {
  window.STA_SHIP_ALERT = "red"; // ships start at Red alert in the suites, written for a fight under way (the default is No alert, R97; checked in recheck1223)
  window.STA_OPEN_ALL = true; // every In this scene card open, so the suites reach card buttons directly (the fit check and smoke test do not set it)
  window.__act = Date.now(); window.__inflight = 0;
  const bump = () => { window.__act = Date.now(); };
  const ES = window.EventSource;
  if (ES) window.EventSource = class extends ES {
    constructor(...a) { super(...a); const add = this.addEventListener.bind(this); this.addEventListener = (t, f, o) => add(t, t === 'error' ? f : e => { bump(); return f(e); }, o);
      for (const k of ['onmessage', 'onopen']) { let h = null; Object.defineProperty(this, k, {get: () => h, set: f => { h = f; super[k] = f ? e => { bump(); return f(e); } : null; }}); } }
  };
  // short timers (under 1 s: debounces, delayed renders) count as work still to come
  window.__timers = 0; const st = window.setTimeout, ct = window.clearTimeout, live = new Set();
  window.setTimeout = (fn, ms, ...r) => { if (!(ms >= 1000)) { const id = st(() => { live.delete(id); window.__timers = live.size; bump(); typeof fn === 'function' ? fn(...r) : 0; }, ms); live.add(id); window.__timers = live.size; return id; } return st(fn, ms, ...r); };
  window.clearTimeout = id => { if (live.delete(id)) window.__timers = live.size; return ct(id); };
  // IndexedDB (the NPC library, rulebooks): an open transaction is work in flight
  if (window.IDBDatabase) { const tx = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { const t = tx.apply(this, a); window.__inflight++; bump(); const done = () => { window.__inflight--; bump(); }; t.addEventListener('complete', done); t.addEventListener('error', done); t.addEventListener('abort', done); return t; }; }
  const f = window.fetch;
  window.fetch = (...a) => { window.__inflight++; bump(); return f(...a).finally(() => { window.__inflight--; bump(); }); };
  new MutationObserver(bump).observe(document, {subtree: true, childList: true, attributes: true, characterData: true});
})();"""
CTXS = []
QUIET = 150
# rows of facts line up (DESIGN.md, "Rows of facts line up"): in a stack of like rows, the coloured chips of one column start
# and end at the same place. Returns what doesn't. launch() watches every window the suites open, and b.close() fails on any.
RAGGED = r"""root => {
  const out = [], vis = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !el.closest('[hidden]'); };
  const own = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const filled = el => !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(getComputedStyle(el).backgroundColor);
  const nm = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const tap = 'button, a, input, select, textarea, summary, label';
  for (const box of root.querySelectorAll('*')) {
    if (box.closest('.fFrame, .lbar') || /^(TABLE|THEAD|TBODY|TR|P|SVG)$/i.test(box.tagName) || (getComputedStyle(box).display.includes('flex') && getComputedStyle(box).flexWrap === 'wrap')) continue; // tables line up by themselves; wrapped chips are a flow, not rows
    const kids = [...box.children].filter(k => getComputedStyle(k).display === 'contents' || vis(k)), by = {};
    if (kids.length < 2) continue;
    kids.filter(k => !k.matches('.lbar')).forEach(k => { const c = nm(k).split('.').slice(0, 2).join('.'); (by[c] = by[c] || []).push(k); });
    for (const rows of Object.values(by)) {
      if (rows.length < 2) continue;
      const chips = rows.map(r => [...r.querySelectorAll('*')].filter(e => vis(e) && !e.closest('table') && own(e) && filled(e) && !e.closest(tap) && e.getBoundingClientRect().height <= 70).map(e => e.getBoundingClientRect()));
      const n = Math.min(...chips.map(c => c.length));
      if (!n) continue;
      const tops = chips.map(c => Math.round(c[0].top));
      if (new Set(tops).size < tops.length) continue; // side by side, not a stack
      for (let i = 0; i < n; i++) {
        const l = chips.map(c => Math.round(c[i].left)), r = chips.map(c => Math.round(c[i].right));
        if (Math.max(...l) - Math.min(...l) > 4 || Math.max(...r) - Math.min(...r) > 4) { out.push('chips of different widths, column ' + (i + 1) + ': ' + nm(box) + ' > ' + nm(rows[0]) + ' "' + rows.slice(0, 3).map(x => x.textContent.trim().replace(/\s+/g, ' ').slice(0, 26)).join(' | ') + '"'); break; }
      }
    }
  }
  return [...new Set(out)];
}"""
RAG = {}
RAG_WATCH = "(() => { const f = " + RAGGED + "; const seen = new Set(), raf = window.requestAnimationFrame.bind(window); let on = 0, last = 0; const go = () => { if (Date.now() - last < 100) return raf(go); on = 0; last = Date.now(); if (document.body) f(document.body).forEach(x => { if (!seen.has(x)) { seen.add(x); window.ragReport((((document.querySelector('#dlg[open] #dlgTitle') || {}).textContent) || 'page') + ': ' + x); } }); }; new MutationObserver(() => { if (!on) { on = 1; raf(() => raf(go)); } }).observe(document, {subtree: true, childList: true, attributes: true}); })();"
async def launch(p):
    b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    orig = b.new_context
    async def new_context(*a, **k):
        ctx = await orig(*a, **k); await ctx.add_init_script(ACT_JS); CTXS.append(ctx)
        await ctx.expose_function("ragReport", lambda x: RAG.setdefault(x.split(": ", 1)[1], x)); await ctx.add_init_script(RAG_WATCH)
        return ctx
    b.new_context = new_context
    shut_b = b.close
    async def close():
        check("rows of facts line up in every window opened", not RAG, "\n       ".join([""] + list(RAG.values())))
        await shut_b()
    b.close = close
    return b
async def close_all():
    """Close every page opened so far (between suite parts), so settle() only watches live ones."""
    for ctx in CTXS:
        try: await ctx.close()
        except Exception: pass
    CTXS.clear()
async def settle(cap=1500):
    t0 = time.monotonic(); await asyncio.sleep(0.06)
    while time.monotonic() - t0 < cap / 1000:
        busy = False
        for ctx in CTXS:
            for pg in ctx.pages:
                if pg.is_closed(): continue
                try:
                    st = await pg.evaluate("[Date.now() - (window.__act || 0), (window.__inflight || 0) + (window.__timers || 0), typeof sync !== 'undefined' && !!(sync && sync.dirty)]")
                except Exception:  # mid-navigation: not settled yet
                    busy = True; break
                if st[0] < QUIET or st[1] or st[2]: busy = True; break
            if busy: break
        if not busy: return
        await asyncio.sleep(0.03)

async def until(page, js, timeout=6000):
    """True once the page expression is true (checked as it changes), False after timeout: for checks after a reload."""
    try:
        await page.wait_for_function(js, timeout=timeout); return True
    except Exception:
        return False
async def shut(p):
    """Close a phone dialog. A result with Momentum not yet saved asks once before closing, so press Close until it's shut."""
    for _ in range(3):
        if not await p.evaluate("document.querySelector('#dlg') && document.querySelector('#dlg').open"): return
        await p.click("#dlgCancel"); await p.wait_for_timeout(50)
async def fresh(b, w=1280, h=670, page="dist/index.html", downloads=False):
    pg = await (await b.new_context(viewport={"width": w, "height": h}, accept_downloads=downloads)).new_page(); pg.set_default_timeout(8000)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto("file://" + str(ROOT / page)); await pg.wait_for_timeout(1500)  # after a load, fixed: some setup runs after awaits settle() cannot see
    if await pg.evaluate("!!document.querySelector('#dlg') && document.querySelector('#dlg').open"): await pg.click("#dlgCancel")
    return pg, errs
async def add_pc(pg, name):
    await pg.click("#addChar"); await pg.click("#dlgOk"); await pg.wait_for_timeout(100); await pg.fill("#eName", name); await pg.click("#dlgOk")
PC = """(o) => { const c = Object.assign({id: 'pc1', name: "T'Lir", kind: 'pc', sceneId: cur().id, stress: 0, stressMax: 9, det: 1, protection: 0, injuries: [], defeated: false, acted: false,
  attributes: {control: 10, daring: 9, fitness: 9, insight: 9, presence: 8, reason: 11}, departments: {command: 1, conn: 2, engineering: 2, medicine: 2, science: 4, security: 3},
  focuses: ['Hand Phasers', 'Hand-to-Hand Combat'], values: [], traits: [], attacks: [], special: []}, o || {}); state.chars.push(c); save(); renderRoster(); renderScene(); return c.id; }"""
NPC = """(a) => { const e = Object.values(byId).find(x => x.npc && x.title === a[0]); const c = fromNpc(e.npc, a[0]); c.id = a[1]; c.hidden = false; state.chars.push(c); save(); renderRoster(); renderScene(); }"""
class Server:
    """Runs the real table server on a spare port with an empty campaign of its own (STA_SAVE, a file per port in
    /tmp/sta-tests), so suites can run side by side and a real local/campaign.json is never touched (12-25)."""
    def __init__(self, port):
        self.port = str(port); d = pathlib.Path("/tmp/sta-tests"); d.mkdir(exist_ok=True); self.save = d / ("campaign-" + self.port + ".json")
    def __enter__(self):
        self.had = None; self.save.unlink(missing_ok=True); pathlib.Path(str(self.save) + ".tmp").unlink(missing_ok=True)
        self.p = subprocess.Popen(["node", str(ROOT / "local/server.js")], env=dict(os.environ, PORT=self.port, STA_SAVE=str(self.save)), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]
        import socket
        for _ in range(50):  # until the server answers, instead of a fixed second
            try: socket.create_connection(("127.0.0.1", int(self.port)), 0.1).close(); break
            except OSError: time.sleep(0.05)
        return self
    def __exit__(self, *a):
        self.p.terminate(); self.p.wait(); self.save.unlink(missing_ok=True)
        if self.had is not None: self.save.write_text(self.had)
async def gm_and_player(b, srv):
    gm = await (await b.new_context(viewport={"width": 1280, "height": 670})).new_page(); gm.set_default_timeout(8000)
    errs = []; gm.on("pageerror", lambda e: errs.append("GM " + str(e)))
    await gm.goto("http://127.0.0.1:" + srv.port + "/"); await gm.wait_for_timeout(1500)
    if await gm.evaluate("document.querySelector('#dlg').open"): await gm.click("#dlgCancel")
    await gm.evaluate("""() => { const pc = {id: 'pc1', name: 'T\\'Lir', kind: 'pc', sceneId: cur().id, stress: 0, stressMax: 8, det: 1, injuries: [], defeated: false, acted: false, attributes: {control: 9, daring: 9, fitness: 8, insight: 9, presence: 8, reason: 10}, departments: {command: 1, conn: 2, engineering: 2, medicine: 1, science: 4, security: 2}, focuses: [], values: [], traits: [], attacks: [], special: []};
      state.chars.push(pc); state.chars.push(fromShip({id: 'x', name: 'USS Calloway', scale: 4, systems: {communications: 9, computers: 10, engines: 10, sensors: 11, structure: 9, weapons: 10}, departments: {command: 3, conn: 2, engineering: 3, medicine: 1, science: 3, security: 3}, weapons: [{name: 'Phaser banks', range: 'Medium', damage: 5}]}, 'USS Calloway', 'crew'));
      save(); renderRoster(); renderScene(); }""")
    await settle(800)
    pl = await (await b.new_context(viewport={"width": 390, "height": 844})).new_page(); pl.set_default_timeout(8000)
    pl.on("pageerror", lambda e: errs.append("PL " + str(e)))
    await pl.goto("http://" + srv.ip + ":" + srv.port + "/"); await pl.wait_for_timeout(1000); await pl.click("[data-me]"); await settle(400)
    return gm, pl, errs


async def atk_go(pg):
    """Roll to hit. An opposed attack waits for the defence (12-16); tests about something else type 1 success for it."""
    await pg.evaluate("() => { if ($('#kO').checked && !$('#kOS').value.trim()) $('#kOS').value = '1'; attackInput({target: $('#kOS')}); }")
    await pg.click('[data-k="go"]')


async def patk_go(ph):
    """The phone's Continue to the roll. An opposed attack waits for the defender's successes (12-16); tests about
    something else type 1 for them."""
    await ph.evaluate("() => { if ($('#pO').checked && !$('#pOS').value.trim()) { $('#pOS').value = '1'; $('#dlgBody').oninput({target: $('#pOS')}); } }")
    await ph.click('[data-pa2="go"]')
