"""Opens the GM screen's views and windows one by one in a sample game, takes a picture of each and writes down what is in it.
  python3 tools/gm_tour.py OUT [--page dist/index.html] [--size 1280x670] [name ...]
OUT gets one PNG a window, sheet-N.png (contact sheets) and tour.json: title, words, buttons, fields, and what is cut off.
tools/gm_steps_test.py (the checklist test) uses the same sample game and the same list. The sample crew is made up, for tests only."""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from testkit import fresh, launch, NPC

SEED = r"""() => { const D = (command, conn, engineering, security, medicine, science) => ({command, conn, engineering, security, medicine, science}), A = (control, daring, fitness, insight, presence, reason) => ({control, daring, fitness, insight, presence, reason});
  const pc = (id, name, o) => { const c = Object.assign({id, name, kind: 'pc', sceneId: cur().id, stress: 0, det: 1, injuries: [], defeated: false, acted: false, protection: 0, traits: [o.species], notes: '', attacks: []}, o); c.special = talentSpecial(o.species, o.tal); delete c.tal; c.stressMax = c.attributes.fitness; state.chars.push(c); return c; };
  const ph = {name: 'Phaser type-2', type: 'Ranged', injury: 'Stun/Deadly', severity: 4, size: '1H', qualities: 'Charge'}, un = {name: 'Unarmed Strike', type: 'Melee', injury: 'Stun', severity: 2, size: '1H', qualities: ''};
  pc('p1', 'Ilen Torrak', {species: 'Bajoran', rank: 'Commander', role: 'Commanding Officer', attributes: A(9, 10, 9, 9, 11, 8), departments: D(5, 2, 2, 3, 2, 2), values: ['The Prophets walk beside me', 'Nobody gets left behind', 'A promise is a debt'], focuses: ['Diplomacy', 'Inspiration', 'Hand-to-Hand Combat', 'Bajoran Culture', 'Strategy', 'Ethics'], tal: ['Orb Experience', 'Bold (Command)', 'Dauntless', 'Decisive Leadership'], attacks: [ph, un]});
  pc('p2', "Sova th'Rahn", {species: 'Andorian', rank: 'Lieutenant', role: 'Chief of Security', attributes: A(10, 12, 10, 8, 8, 8), departments: D(2, 3, 2, 5, 1, 3), values: ['Strike first, apologize later', 'My clan is watching', 'The crew is my clan now'], focuses: ['Hand Phasers', 'Shipboard Tactical Systems', 'Ushaan', 'Tracking', 'Security Systems', 'Intimidation'], tal: ['Proud and Honorable', 'Quick to Action', 'Piercing Salvo', 'Indefatigable'], attacks: [ph, un]});
  pc('p3', "T'Resh", {species: 'Vulcan', rank: 'Lieutenant (Junior Grade)', role: 'Science Officer', attributes: A(11, 7, 9, 10, 8, 12), departments: D(1, 2, 3, 2, 3, 5), values: ['Curiosity is the only logical response', 'Emotion is data', 'I will repay my teacher'], focuses: ['Astrophysics', 'Sensor Calibration', 'Linguistics', 'Xenobiology', 'Meditation', 'Computers'], tal: ['Nerve Pinch', 'Kolinahr', 'Computer Expertise', 'Applied Research'], attacks: [un]});
  const sup = {id: 's1', name: 'Bree Calloway', kind: 'support', sceneId: 'off', rank: 'Ensign', species: 'Human', traits: ['Human', 'Engineer'], attributes: A(10, 8, 7, 9, 8, 10), departments: D(1, 2, 4, 1, 2, 3), focuses: ['EPS Systems', 'Transporters', 'Improvised Repairs'], values: ['There is always another way to wire it'], special: talentSpecial('Human', ['Technical Expertise']), dept: 'engineering', improved: {}, stress: 0, stressMax: 4, det: 0, injuries: [], attacks: [un], introM: 1, missions: []};
  state.chars.push(sup);
  const sh = fromShip(byId['ship-galaxy-class'].ship, 'U.S.S. Calder', 'crew'); sh.id = 'sh'; sh.sceneId = cur().id; sh.hidden = false; sh.talents = sh.talents || []; state.chars.push(sh);
  const npc = (t, id) => { const e = Object.values(byId).find(x => x.npc && x.title === t), c = fromNpc(e.npc, t); c.id = id; c.sceneId = cur().id; c.hidden = false; state.chars.push(c); return c; };
  npc('Klingon Veteran', 'kv'); npc('Klingon Warrior', 'kw');
  state.missionNo = 2; state.missionTitle = 'The Ferenginar Accord'; state.campaign = Object.assign(state.campaign || {}, {year: 2371, name: 'U.S.S. Calder'}); cur().name = 'Docking ring, Deep Space 11'; cur().traits = [{id: 'tr1', name: 'Darkness', potency: 1}]; state.momentum = 3; state.threat = 8;
  save(); redraw(); pools(); }"""
WARBIRD = "(() => { const c = fromShip(byId['ship-dderidex-class-warbird'].ship, 'I.R.W. Talon', 'gm'); c.id = 'wb'; c.sceneId = cur().id; c.hidden = false; state.chars.push(c); const s = charById('sh'); s.shieldsDown = false; s.shields = s.shieldsMax; c.shieldsDown = false; c.shields = c.shieldsMax; save(); redraw(); })()"
C = "charById('%s')"
# (name, what to run to open it). Each starts from the sample game again. No page load between them: the state is put back.
TOUR = [
 ("scene", "setView('scene')"), ("scene-empty", "state.chars = []; save(); redraw(); setView('scene')"), ("scene-menu", "setView('scene'); $('#sceneMenuBtn').click()"),
 ("scene-pc", "setView('scene'); focusOn('p2')"), ("scene-npc", "setView('scene'); focusOn('kv')"), ("scene-ship", "setView('scene'); focusOn('sh')"),
 ("scene-sheet", "setView('scene'); focusOn('p2'); document.querySelector('#focus [data-c=open]').click()"),
 ("scene-battle", WARBIRD + "; setView('scene'); focusOn('wb')"), ("scene-incoming", "state.pendingHits = [{id: 'h1', targetId: 'kv', by: \"Sova th'Rahn\", weapon: 'Phaser type-2', sev: 4, deadly: false}]; compDue(charById('p1'), 'Stress filled the track.'); save(); setView('scene'); focusOn('p2'); renderIncoming()"),
 ("scene-hurt", "const s=charById('sh'); s.shields=0; s.breaches={structure:2}; charById('p1').defeated=true; charById('kw').defeated=true; save(); redraw(); focusOn('sh')"), ("sheet-full", "openSheet(charById('p2'))"), ("sheet-npc", "openSheet(charById('kv'))"), ("sheet-ship", "openSheet(charById('sh'))"), ("log", "addLog('A test line.'); logDrawer()"),
 ("rules-tasks", "section = 'tasks'; setView('rules'); showSteps(false); render()"), ("rules-steps", "setView('rules'); showSteps(true)"), ("rules-conflict", "section = 'conflict'; setView('rules'); showSteps(false); render()"),
 ("rules-gear", "section = 'gear'; setView('rules'); showSteps(false); render()"), ("rules-talents", "section = 'talents'; setView('rules'); showSteps(false); render()"), ("rules-npcs", "section = 'npcs'; setView('rules'); showSteps(false); render()"),
 ("rules-search", "$('#q').value = 'phaser'; $('#q').dispatchEvent(new Event('input', {bubbles: true}))"), ("rules-detail", "section = 'npcs'; setView('rules'); showSteps(false); render(); openDetail('npc-klingon-veteran')"), ("rules-npc-card", "section = 'npcs'; setView('rules'); showSteps(false); render(); showCard('kv', true)"),
 ("notes", "setView('notes')"), ("start", "setView('start')"),
 ("w-roll", "openRoll(charById('p3'))"), ("w-roll-npc", "openRoll(charById('kv'))"), ("w-roll-done", "openRoll(charById('p3')); $('#rAttr').value='reason'; $('#rDept').value='science'; rollFill(); rollInput(); { const q = [5, 16], g = crypto.getRandomValues.bind(crypto); crypto.getRandomValues = a => (a instanceof Uint32Array && q.length ? ((a[0] = q.shift() - 1), a) : g(a)); $('#rGo').click(); crypto.getRandomValues = g; }"),
 ("w-attack", "attackDlg(charById('p2'))"), ("w-attack-npc", "attackDlg(charById('kv'))"), ("w-hit", "hitDlg(charById('p2'))"), ("w-aid", "charById('p1').defeated = true; charById('p1').injuries = [{name: 'Phaser burn', severity: 4, deadly: true}]; aidDlg(charById('p1'))"),
 ("w-social", "socialDlg(charById('kv'), 'p1')"), ("w-value", "valueDlg(charById('p1'))"), ("w-gear", "gearDlg(charById('p2'))"), ("w-obtain", "obtainDlg(charById('p2'))"), ("w-position", "posDlg(charById('p1'))"), ("w-rest", "restDlg(charById('p1'))"),
 ("w-trauma", "traumaDlg(charById('p1'))"), ("w-edit", "editChar(charById('p2'))"), ("w-add", "$('#addChar').click()"), ("w-move", "state.scenes.push(Object.assign(JSON.parse(JSON.stringify(cur())), {id: 'sc2', name: 'Cargo bay', traits: []})); moveDlg(charById('p2'))"), ("w-fatigued", "charById('p2').stress = 10; shutDlg(charById('p2'))"), ("w-values-tie", "fvTieDlg(charById('p2'))"),
 ("w-squad", "squadDlg(charById('kw'))"), ("w-npc-values", "npcValueDlg(charById('kv'))"), ("w-callroll", "callRoll(charById('p2'))"), ("w-callroll-ship", "callRoll(charById('p2')); { const s = $('#cShip'); s.value = 'sh'; ['input', 'change'].forEach(t => s.dispatchEvent(new Event(t, {bubbles: true}))); }"), ("w-group-stress", "groupStressDlg()"), ("w-trait", "traitDlg('tr1')"), ("w-notes", "notesDlg()"),
 ("w-momentum", "spendDlg('m')"), ("w-threat", "spendDlg('t')"), ("w-threat-comp", "threatCompDlg()"), ("w-alert", "$('#alertBtn').click()"), ("w-round", "$('#nextRound').click()"),
 ("w-end-scene", "endSceneDlg()"), ("w-end-session", "endSessionDlg()"), ("w-end-mission", "endMissionDlg()"), ("w-dev", "state.missionNo = 2; devStart()"), ("w-track", "editTrack()"),
 ("w-fire", WARBIRD + "; fireDlg(charById('sh'))"), ("w-fire-npc", WARBIRD + "; fireDlg(charById('wb'))"), ("w-stations", WARBIRD + "; stationsDlg(charById('sh'))"), ("w-damage", "damageDlg(charById('sh'))"), ("w-breach", "charById('sh').breaches = {engines: 1}; breachDlg(charById('sh'), 'engines')"), ("w-core", "charById('sh').core = 'breach'; coreDlg(charById('sh'))"),
 ("w-ship-edit", "editShip(charById('sh'))"), ("w-ship-add", "editShip()"), ("w-ship-code", "shipCodeDlg(charById('sh'))"), ("w-spaceframe", "spaceframeDlg()"),
 ("w-npc-maker", "genDlg()"), ("w-npc-describe", "aiGenDlg()"), ("w-support", "supDlg()"), ("w-support-back", "backDlg(charById('s1'))"), ("w-cast", "castDlg('support')"), ("w-recurring", "castDlg('npc')"),
 ("w-adventure", "advDlg()"), ("w-campaign", "campaignDlg()"), ("w-backup", "backupDlg()"), ("w-books", "setupDlg()"), ("w-join", "joinDlg()"), ("w-import", "importCharDlg()"), ("w-clock", "$('#sessClock').click()"), ("w-ask", "askDlg('')"),
]
READ = r"""() => { const d = document.querySelector('#dlg[open]') || document.querySelector('#detail.open') || [...document.querySelectorAll('.view, #content')].find(x => !x.hidden) || document.body, all = [d, ...(d.id === 'dlg' ? [] : document.querySelectorAll('#side, #top'))];
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('[hidden]') && !e.closest('.sr'); }, T = s => String(s || '').replace(/\s+/g, ' ').trim();
  const q = sel => all.flatMap(x => [...x.querySelectorAll(sel)]).filter(vis), cut = [], body = document.querySelector('#dlgBody');
  q('b, span, p, button, h2, h3, label, td').forEach(e => { const s = getComputedStyle(e); if (e.children.length < 3 && T(e.textContent) && (s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4)) cut.push(T(e.textContent).slice(0, 70)); });
  return {title: T((document.querySelector('#dlg[open] #dlgTitle') || {}).textContent), text: T(d.innerText), buttons: q('button').map(b => ({t: T(b.innerText) || b.getAttribute('aria-label') || '', off: b.disabled, on: Math.round(b.getBoundingClientRect().bottom) <= innerHeight, h: Math.round(b.getBoundingClientRect().height), bg: getComputedStyle(b).backgroundColor, bd: getComputedStyle(b).borderTopWidth, fs: getComputedStyle(b).fontSize})),
    fields: q('input, select, textarea').map(e => ({k: e.tagName.toLowerCase() + (e.type && e.tagName === 'INPUT' ? ':' + e.type : ''), id: e.id, l: T(e.labels && e.labels[0] ? e.labels[0].innerText : e.getAttribute('aria-label') || '')})), tall: d.id === 'dlg' && body ? [body.scrollHeight, body.clientHeight] : [document.documentElement.scrollHeight, innerHeight], small: [...new Set(q('p, span, label, button, td, b').filter(e => e.childNodes.length && parseFloat(getComputedStyle(e).fontSize) < 12 && T(e.textContent)).map(e => T(e.textContent).slice(0, 40)))].slice(0, 8), cut: [...new Set(cut)].slice(0, 10)}; }"""

async def start(b, page="dist/index.html", w=1280, h=670):
    pg, errs = await fresh(b, w, h, page); await pg.evaluate("window.STA_OPEN_ALL = false"); await pg.evaluate(SEED); await pg.evaluate("window.__base = JSON.stringify(state)"); return pg, errs
# the same page again, back at the sample game with nothing open
BACK = "() => { try { dlg.onClose = null; } catch (e) {} closeDlg(); if (document.querySelector('#detail.open')) $('#dclose').click(); const s = JSON.parse(window.__base); for (const k of Object.keys(state)) delete state[k]; Object.assign(state, s); tokens = []; $('#q').value = ''; focusId = ''; openCard = ''; if (!$('#sceneMenu').hidden) $('#sceneMenuBtn').click(); roll = null; save(); redraw(); pools(); setView('scene'); render(); }"
async def go(pg, js):
    await pg.evaluate(BACK); await pg.evaluate("() => { " + js + "; }"); await pg.wait_for_timeout(200)

async def main():
    a = sys.argv[1:]; opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    out = pathlib.Path(a[0]); out.mkdir(parents=True, exist_ok=True); w, h = map(int, opt("--size", "1280x670").split("x")); page = opt("--page", "dist/index.html")
    want = [x for i, x in enumerate(a[1:], 1) if not x.startswith("--") and not a[i - 1].startswith("--")]; data = {}
    async with async_playwright() as p:
        b = await launch(p); pg, errs = await start(b, page, w, h)
        for name, js in TOUR:
            if want and name not in want: continue
            n = len(errs)
            try: await go(pg, js); data[name] = await pg.evaluate(READ); await pg.screenshot(path=str(out / (name + ".png")))
            except Exception as e: data[name] = {"fail": str(e).split("\n")[0][:200]}
            if len(errs) > n: data[name]["errs"] = errs[n:][:3]
        await b.close()
    (out / "tour.json").write_text(json.dumps(data, indent=1))
    try:
        from PIL import Image, ImageDraw
        ok = [k for k in data if "fail" not in data[k]]
        for i in range(0, len(ok), 6):
            S = Image.new("RGB", (w * 2 + 10, (h + 26) * 3), "white"); d = ImageDraw.Draw(S)
            for j, k in enumerate(ok[i:i + 6]): S.paste(Image.open(out / (k + ".png")), ((j % 2) * (w + 10), (j // 2) * (h + 26) + 26)); d.text(((j % 2) * (w + 10) + 4, (j // 2) * (h + 26) + 4), k, fill="black", font_size=18)
            S.save(out / ("sheet-%02d.png" % (i // 6 + 1)))
    except ImportError: pass
    for k, v in data.items():
        if "fail" in v or v.get("errs"): print("!!", k, v.get("fail") or v["errs"])
    print(len(data), "opened,", sum("fail" in v for v in data.values()), "failed")
if __name__ == "__main__": asyncio.run(main())
