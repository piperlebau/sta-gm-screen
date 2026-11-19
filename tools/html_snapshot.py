"""Snapshot the HTML that the starship and campaign screens build, for refactors that must not change output.

Usage: python3 tools/html_snapshot.py OUT.json   (run on the old build, then the new one, then diff the two files)
Fixtures use awkward names (<, &, quotes) so escaping changes show up. Random ids are replaced with labels.
"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
() => {
  const out = {}, ids = [];
  const tpl = document.createElement("template");
  const put = (k, v) => ((tpl.innerHTML = String(v)), (out[k] = tpl.innerHTML)); // compare as parsed HTML, so &#39; and ' match
  const dlgHtml = () => $("#dlgBody").innerHTML, drw = () => $("#dbody").innerHTML;
  const input = () => $("#dlgBody").dispatchEvent(new Event("input", {bubbles: true}));
  const E = Object.values(byId).filter(e => e && e.ship);
  for (const e of E) {
    put("block:" + e.id, shipBlockHtml(e.ship));
    openShipEntry(e);
    put("entry:" + e.id, drw());
  }
  const odd = {name: "Odd <i>&\"'", traits: ["A<b>", "B&C", ""], scale: 3, resistance: 3, shields: 9, crewQuality: "Talented",
    crewAttribute: 10, crewDepartment: "3<", systems: {communications: "9<"}, departments: {conn: 2},
    weapons: [{name: "Phaser <x>", type: "Energy", range: "Medium", damage: 5, qualities: "Versatile 2, Piercing, Area or Spread"},
      {name: "Photon & co", type: "Torpedo", range: "Long", damage: 5, qualities: "High Yield, Persistent"}],
    special: [{name: "T<1>", text: "x & y"}]};
  put("block:odd", shipBlockHtml(odd));
  put("block:bare", shipBlockHtml({scale: 1, resistance: 1, shields: 2}));
  const a = fromShip(E[0].ship, "Alpha <&>\"", "gm"), b = fromShip(E[1].ship, "Bravo's <ship>", "crew"),
    d = fromShip(E[2].ship, "Delta & D", "gm");
  b.weapons = b.weapons.concat(odd.weapons);
  const pc = {id: "pc1", name: "Worf <W>", kind: "pc", sceneId: a.sceneId, attrs: {}, depts: {}, injuries: [], conds: [], stress: 0, stressMax: 10, det: 1};
  state.chars.push(a, b, d, pc);
  ids.push([a.id, "ID_A"], [b.id, "ID_B"], [d.id, "ID_D"]);
  put("card:a0", shipCardHtml(a));
  put("card:b0", shipCardHtml(b));
  b.reserve = false;
  b.breaches = {communications: 1, weapons: 2, engines: 9};
  b.persist = [{name: "Photon <x>", dmg: 2, rounds: 3}, {name: "Q&", dmg: 1, rounds: 1}];
  b.shakenPending = 2;
  b.conds = ["brace", "regain", "odd<cond>"];
  a.sysUsed = {weapons: true, sensors: 1};
  a.defeated = true;
  d.breaches = {communications: 9};
  put("card:a1", shipCardHtml(a));
  put("card:b1", shipCardHtml(b));
  put("card:d1", shipCardHtml(d));
  const sc = state.scenes;
  state.scenes = sc.concat([{id: "zz", name: "Z"}]);
  put("card:b2", shipCardHtml(b));
  state.scenes = sc;
  const W = odd.weapons[0];
  state.shots = {
    s1: {shot: {shipId: b.id, targetId: a.id, by: "Kira <K>", done: false, weapon: W, qs: ["Versatile 2"], dmg: 5, side: "crew"}},
    s2: {shot: {shipId: b.id, targetId: "nope", by: "Ro & co", weapon: W, qs: ["Persistent", "Area"], dmg: 6, side: "crew"},
      res: {ok: true, mom: 3, comps: 1, text: "Hit <3>"}},
    s3: {shot: {shipId: b.id, targetId: a.id, by: "X\"", weapon: W, qs: [], dmg: 4, side: "crew"}, res: {ok: false, mom: 0, comps: 0, text: ""}},
    s4: {shot: {shipId: b.id, targetId: d.id, by: "Y'", weapon: W, qs: ["Versatile 2", "Spread"], dmg: 5, side: "crew"},
      res: {ok: true, mom: 4, comps: 2, text: "Ok"}, spend: {add: 1, dev: 1, per: 0, area: []}},
    s5: {shot: {shipId: b.id, targetId: d.id, by: "Z", weapon: W, qs: [], dmg: 5, side: "crew", done: true}, res: {ok: true, mom: 0, comps: 0}}
  };
  put("chips:b", shotChips(b));
  put("card:b3", shipCardHtml(b));
  put("shaken:b", shakenPickHtml(b));
  put("shaken:a", shakenPickHtml(a));
  put("shaken:null", shakenPickHtml(null));
  a.defeated = false;
  for (const s of ["s2", "s3", "s4"]) {
    openShotDlg(s);
    put("shotdlg:" + s, dlgHtml());
  }
  const box = (f, ok, mom, fail, comps) => {
    dlg.shot = {f, mom, comps};
    return String(shipHitBox(ok, mom, fail, comps));
  };
  const base = {shipId: b.id, targetId: a.id, dmg: 5, side: "crew", qs: []};
  put("box:none", ((dlg.shot = null), shipHitBox(true, 1, 0, 0)));
  put("box:miss", box(Object.assign({}, base), false, 0, 0, 0));
  put("box:evade", box(Object.assign({}, base, {opp: "evasive"}), false, 0, 2, 0));
  put("box:dfire", box(Object.assign({}, base, {opp: "dfire", targetId: b.id, shipId: a.id}), false, 0, 2, 0));
  put("box:dfire1", box(Object.assign({}, base, {opp: "dfire", targetId: b.id, shipId: a.id}), false, 0, 1, 0));
  put("box:hit0", box(Object.assign({}, base), true, 0, 0, 0));
  put("box:hitAll", box(Object.assign({}, base, {qs: ["Versatile 2", "Persistent", "Area", "Spread", "Intense"]}), true, 4, 0, 3));
  put("box:hitGm", box(Object.assign({}, base, {side: "gm", qs: ["Devastating"], targetId: d.id}), true, 3, 0, 9));
  put("box:done", box(Object.assign({}, base, {done: true, html: "<p>stored &amp; kept</p>", hit: [b.id, a.id]}), true, 0, 0, 0));
  put("qn:mix", qualityNotes(["Versatile 2", "Piercing", "Nope", "Area or Spread", "Piercing"]));
  put("qn:none", qualityNotes([]));
  fireDlg(b);
  put("fire:b", dlgHtml());
  $("#fOpp").checked = true;
  $("#fW").value = String($("#fW").options.length - 1);
  input();
  put("fire:b2", dlgHtml());
  fireDlg(a);
  put("fire:a", dlgHtml());
  fireDlg(Object.assign({}, a, {weapons: [], notes: "has a phaser <p>"}));
  put("fire:noweap", dlgHtml());
  const lone = fromShip(E[0].ship, "Lone", "gm");
  lone.sceneId = "elsewhere";
  fireDlg(lone);
  put("fire:notarget", dlgHtml());
  damageDlg(b);
  put("dmg:b", dlgHtml());
  $("#sdSys").value = "communications";
  $("#sdDmg").value = "30";
  input();
  put("dmg:b-pre", dlgHtml());
  $('[data-d="apply"]').click();
  put("dmg:b-out", dlgHtml());
  shipAction(b, "shaken");
  put("shakendlg:b", dlgHtml());
  const sk = document.querySelector('#dlgBody [data-sk="brace"]');
  if (sk) sk.click();
  put("shakendlg:b-after", dlgHtml());
  b.notes = "Notes <with> & stuff";
  openShipSheet(b);
  put("sheet:b", drw());
  openShipSheet(a);
  put("sheet:a", drw());
  editShip(b);
  put("edit:b", dlgHtml());
  $("#sWT").value = "t:Photon";
  input();
  const add = document.querySelector('[data-w="add"]');
  if (add) add.click();
  put("edit:b-add", dlgHtml());
  editShip(null);
  put("edit:new", dlgHtml());
  state.campaign = null;
  campaignDlg();
  put("camp:none", dlgHtml());
  state.campaign = Object.assign(campDefault(), {year: 2380, minAge: 20, vigilante: true, history: true, homeworlds: [C24_HOMEWORLDS[0][0]]});
  campaignDlg();
  put("camp:set", dlgHtml());
  if ($("#dlg").open) $("#dlg").close();
  for (const k in out) for (const [id, lab] of ids) out[k] = out[k].split(id).join(lab);
  return out;
}
"""


async def main(dest):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={"width": 1400, "height": 1000})
        errs = []
        pg.on("pageerror", lambda e: errs.append((e.stack or str(e))[:300]))
        await pg.goto("file://" + str(ROOT / "dist/index.html"))
        await pg.wait_for_timeout(1500)
        out = await pg.evaluate(JS)
        await b.close()
    if errs:
        out["_errors"] = "\n".join(errs)
    pathlib.Path(dest).write_text(json.dumps(out, indent=1, sort_keys=True, ensure_ascii=False))
    print(len(out), "snapshots,", len(errs), "page errors ->", dest)


asyncio.run(main(sys.argv[1]))
