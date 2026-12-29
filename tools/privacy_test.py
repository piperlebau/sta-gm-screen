"""Checks rule 2: a player connection never receives GM-only data. Starts the real server with a seeded campaign."""
import json, os, pathlib, subprocess, sys, time, urllib.request, socket
ROOT = pathlib.Path(__file__).resolve().parent.parent / "local"
pathlib.Path("/tmp/sta-tests").mkdir(exist_ok=True)
save = pathlib.Path("/tmp/sta-tests/campaign-privacy.json"); had = None  # its own file (STA_SAVE): a real campaign.json is never touched
state = {"v": 1, "updated": 1, "momentum": 2, "threat": 3, "notes": "SECRET-CAMPAIGN-NOTE", "log": [{"id": "l1", "t": 1, "sceneId": "s1", "text": "SECRET-LOG-ENTRY"}], "shareLog": False, "active": 0, "requests": [{"id": "rq1", "cid": "zz", "sheet": {"name": "SECRET-PENDING-PC"}, "at": 1}],
  "scenes": [{"id": "s1", "name": "Bridge", "round": 1, "traits": [{"id": "t", "name": "Red alert", "potency": 1}], "tracks": [{"id": "k", "name": "SECRET-TRACK"}], "notes": "SECRET-SCENE-NOTE", "note": ""}],
  "chars": [{"id": "pc1", "sceneId": "s1", "name": "Mine", "kind": "pc", "stress": 1, "stressMax": 9, "det": 1, "injuries": [], "attributes": {}, "departments": {}, "notes": "my own note"},
            {"id": "pc2", "sceneId": "s1", "name": "Other PC", "kind": "pc", "stress": 4, "stressMax": 9, "det": 1, "injuries": [], "attributes": {"control": 77}, "departments": {}, "notes": "SECRET-OTHER-PC"},
            {"id": "sh1", "sceneId": "s1", "name": "USS Ours", "kind": "ship", "side": "crew", "scale": 4, "shields": 11, "shieldsMax": 16, "resistance": 2, "breaches": {"engines": 1}, "systems": {"engines": 10}, "departments": {}, "weapons": [{"name": "Phaser banks", "damage": 5}], "notes": "SECRET-OUR-SHIP-NOTE"},
            {"id": "sh2", "sceneId": "s1", "name": "Raider", "kind": "ship", "side": "gm", "scale": 3, "shields": 9, "shieldsMax": 9, "systems": {"weapons": 99}, "departments": {}, "weapons": [{"name": "SECRET-WEAPON"}], "notes": "SECRET-RAIDER"},
            {"id": "n1", "sceneId": "s1", "name": "Villain", "kind": "major", "pthreat": 6, "pthreatMax": 6, "injuries": [], "attributes": {"daring": 99}, "departments": {}, "special": [{"name": "SECRET-ABILITY", "text": "x"}], "notes": "SECRET-NPC"}]}
save.write_text(json.dumps(state))
ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]
port = str(8811 + int(os.environ.get("PORT_OFFSET", "0"))); srv = subprocess.Popen(["node", str(ROOT / "server.js")], env=dict(os.environ, PORT=port, STA_SAVE=str(save)), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
fails = []
def check(name, ok):
    print(("ok   " if ok else "FAIL ") + name)
    if not ok: fails.append(name)
try:
    time.sleep(1)
    def get(path, host):
        try:
            with urllib.request.urlopen(f"http://{host}:{port}{path}", timeout=5) as r: return r.status, r.read(200000).decode("utf8", "replace")
        except urllib.error.HTTPError as e: return e.code, ""
    def sse(path):
        s = socket.create_connection((ip, int(port)), timeout=5); s.sendall(f"GET {path} HTTP/1.1\r\nHost: x\r\n\r\n".encode()); time.sleep(0.8); data = s.recv(200000).decode("utf8", "replace"); s.close(); return data
    check("player is refused the full state", get("/api/state", ip)[0] == 403)
    check("player asking for index.html gets the player page", "Player Screen" in get("/index.html", ip)[1])
    check("GM (loopback) can read the full state", get("/api/state", "127.0.0.1")[0] == 200)
    mine = sse("/api/events?char=pc1&cid=x")
    check("player stream carries own character", '"name":"Mine"' in mine and "my own note" in mine)
    check("player stream has pools, traits, turn names", '"momentum":2' in mine and "Red alert" in mine and "Villain" in mine)
    check("player stream has no GM notes, tracks, NPC details, or other sheets", "SECRET" not in mine and '"daring":99' not in mine and '"control":77' not in mine)
    check("player stream has the players' ship with shields and breaches", "USS Ours" in mine and '"shields":11' in mine and '"engines":1' in mine)
    check("player stream has no NPC ship details or ship notes", '"weapons":99' not in mine and "SECRET" not in mine)
    def post(path, host, data):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"http://{host}:{port}{path}", data=json.dumps(data).encode(), headers={"Content-Type": "application/json"}, method="POST"), timeout=5) as r: return r.status
        except urllib.error.HTTPError as e: return e.code
    check("player cannot push messages to other phones", post("/api/push", ip, {"charId": "pc2", "kind": "note", "text": "x"}) == 403)
    def hold(path, host):  # an event stream kept open, like a connected phone or GM screen
        s = socket.create_connection((host, int(port)), timeout=5); s.sendall(f"GET {path} HTTP/1.1\r\nHost: x\r\n\r\n".encode()); time.sleep(0.3); return s
    gm_es, phone = hold("/api/events", "127.0.0.1"), hold("/api/events?char=pc1&cid=x", ip)
    check("a phone can act for its own character", post("/api/action", ip, {"t": "det", "d": 1, "charId": "pc1", "cid": "x"}) == 202)
    check("a phone cannot act for another character", post("/api/action", ip, {"t": "det", "d": 1, "charId": "pc2", "cid": "x"}) == 403)
    check("an unknown phone cannot act for a character", post("/api/action", ip, {"t": "det", "d": 1, "charId": "pc1", "cid": "nobody"}) == 403)
    check("a phone with no character yet can still send a new character", post("/api/action", ip, {"t": "newpc", "cid": "x"}) == 202)
    gm_es.close(); phone.close()
    anon = sse("/api/events?char=n1&cid=y")
    check("claiming an NPC id reveals nothing", "SECRET" not in anon and '"daring":99' not in anon)
    # hidden NPCs and NPC ships (c.hidden): no name in turns, targets, the shared log or pushes until the GM reveals them
    def put(st):
        req = urllib.request.Request(f"http://127.0.0.1:{port}/api/state", data=json.dumps(st).encode(), headers={"Content-Type": "application/json"}, method="PUT")
        with urllib.request.urlopen(req, timeout=5) as r: return r.status
    st2 = json.loads(json.dumps(state)); st2["shareLog"] = True; st2["scenes"][0]["name"] = ""
    st2["log"] = [{"id": "l2", "t": 2, "sceneId": "s1", "text": "Gorn Ambusher rolled 3, 4 to stay out of sight."}, {"id": "l3", "t": 3, "sceneId": "s1", "text": "Villain rolled 5, 6."}]
    st2["chars"] += [{"id": "h1", "sceneId": "s1", "name": "Gorn Ambusher", "kind": "minor", "hidden": True, "injuries": [], "attributes": {}, "departments": {}},
                     {"id": "h2", "sceneId": "s1", "name": "Cloaked Warbird", "kind": "ship", "side": "gm", "hidden": True, "scale": 5, "systems": {}, "departments": {}}]
    check("GM saves a state with hidden characters", put(st2) == 200)
    hid = sse("/api/events?char=pc1&cid=x")
    check("a hidden NPC's and ship's names never reach a phone", "Ambusher" not in hid and "Warbird" not in hid)
    check("visible NPCs and their log lines still do", "Villain" in hid and "Villain rolled 5, 6." in hid)
    check("an unnamed scene reaches phones as the GM screen names it", '"name":"Scene 1"' in hid)
    gm_es, phone = hold("/api/events", "127.0.0.1"), hold("/api/events?char=pc1&cid=x", ip)
    phone.recv(200000)
    post("/api/push", "127.0.0.1", {"charId": "pc1", "kind": "hit", "hid": "q1", "from": "Gorn Ambusher hit you with a claw", "take": "Take the Injury from Gorn Ambusher"})
    time.sleep(0.5); pushed = phone.recv(200000).decode("utf8", "replace")
    check("a push from the GM loses a hidden name", "Ambusher" not in pushed and "Someone unseen hit you with a claw" in pushed and "Take the Injury from someone unseen" in pushed and '"charId":"pc1"' in pushed)
    gm_es.close(); phone.close()
    for c in st2["chars"]:
        if c["id"] == "h1": c["hidden"] = False
    put(st2); shown = sse("/api/events?char=pc1&cid=x")
    check("after Reveal the NPC and its log line reach phones", '"name":"Gorn Ambusher"' in shown and "Gorn Ambusher rolled 3, 4" in shown and "Warbird" not in shown)
    # a scene prepared ahead (x.prep): its name, traits and NPCs stay off the phones until it starts, even while the GM views it
    st3 = json.loads(json.dumps(st2))
    st3["scenes"].append({"id": "s9", "name": "Romulan ambush at Galorndon Core", "round": 1, "traits": [{"id": "t9", "name": "Ion storm", "potency": 1}], "tracks": [], "notes": "", "prep": True})
    st3["chars"].append({"id": "r9", "sceneId": "s9", "name": "Subcommander Tavek", "kind": "notable", "injuries": [], "attributes": {}, "departments": {}})
    st3["log"].append({"id": "l9", "t": 9, "sceneId": "s1", "text": "Subcommander Tavek is waiting."})
    st3["active"] = len(st3["scenes"]) - 1
    put(st3); prep = sse("/api/events?char=pc1&cid=x"); anon2 = sse("/api/events")
    check("a prepared scene, its traits and its NPCs never reach a phone (a log line naming one is left out)", all(k not in prep + anon2 for k in ["Galorndon", "Ion storm", "Tavek", "is waiting"]))
    st3["scenes"][-1]["prep"] = False; put(st3); started = sse("/api/events")
    check("once started, a phone with no character sees it", "Galorndon" in started)
    # the cast tracker (src/cast.js): a recurring NPC waiting in no scene, the GM's notes and the dead never reach a phone
    st4 = json.loads(json.dumps(state)); st4["castPub"] = {"left": 1, "rows": [{"id": "su1", "name": "Tolan", "last": "Villain Rising"}]}
    st4["chars"] += [{"id": "k1", "sceneId": "off", "name": "Quartermaster Ilm", "kind": "notable", "kept": {"feel": "SECRET-FEEL", "stand": "", "notes": "SECRET-KEPT"}, "missions": [], "injuries": [], "attributes": {}, "departments": {}},
                     {"id": "su1", "sceneId": "s1", "name": "Tolan", "kind": "support", "castNote": "SECRET-CASTNOTE", "playedBy": "pc1", "injuries": [], "attributes": {}, "departments": {}},
                     {"id": "su2", "sceneId": "off", "name": "Dorrin", "kind": "support", "dead": {"n": 1, "t": ""}, "injuries": [], "attributes": {}, "departments": {}}]
    put(st4); c1 = sse("/api/events?char=pc1&cid=x"); c2 = sse("/api/events?char=su1&cid=x"); c3 = sse("/api/events?char=su2&cid=x")
    check("no recurring NPC, GM's note or dead character reaches a phone", all(k not in c1 + c2 + c3 for k in ["Ilm", "SECRET", "Dorrin"]))
    check("the cast list and who they play do", '"play":"su1"' in c1 and '"left":1' in c1 and '"name":"Tolan"' in c2)
    put(st2)
    r = subprocess.run(["node", "-e", """const {veilMatcher, veilText} = require(process.argv[1]);
      const m = veilMatcher([{name: 'Klingon Warrior', kind: 'minor', hidden: true}, {name: 'Klingon Warrior 2', kind: 'minor'}, {name: 'Kor', kind: 'ship', side: 'gm', hidden: true}, {name: 'Rhea', kind: 'pc', hidden: true}]);
      console.log(JSON.stringify([veilText(m, 'Klingon Warrior hit Rhea. Klingon Warrior 2 missed.'), veilText(m, 'Korvat is far: kor fires.'), veilMatcher([{name: 'X', kind: 'minor'}])]));""", str(ROOT / "server.js")], capture_output=True, text=True)
    out = json.loads(r.stdout.strip().splitlines()[-1]) if r.returncode == 0 else r.stderr
    check("names are matched whole, visible look-alikes and crew are left alone", out == ["Someone unseen hit Rhea. Klingon Warrior 2 missed.", "Korvat is far: Someone unseen fires.", None])
    if out != ["Someone unseen hit Rhea. Klingon Warrior 2 missed.", "Korvat is far: Someone unseen fires.", None]: print("     got", out)
finally:
    srv.terminate()
    if had is None: save.unlink(missing_ok=True)
    else: save.write_text(had)
print("PRIVACY OK" if not fails else "PRIVACY FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
