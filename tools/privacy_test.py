"""Checks rule 2: a player connection never receives GM-only data. Starts the real server with a seeded campaign."""
import json, os, pathlib, subprocess, sys, time, urllib.request, socket
ROOT = pathlib.Path(__file__).resolve().parent.parent / "local"
save = ROOT / "campaign.json"; had = save.read_text() if save.exists() else None
state = {"v": 1, "updated": 1, "momentum": 2, "threat": 3, "notes": "SECRET-CAMPAIGN-NOTE", "log": [{"id": "l1", "t": 1, "sceneId": "s1", "text": "SECRET-LOG-ENTRY"}], "shareLog": False, "active": 0, "requests": [{"id": "rq1", "cid": "zz", "sheet": {"name": "SECRET-PENDING-PC"}, "at": 1}],
  "scenes": [{"id": "s1", "name": "Bridge", "round": 1, "traits": [{"id": "t", "name": "Red alert", "potency": 1}], "tracks": [{"id": "k", "name": "SECRET-TRACK"}], "notes": "SECRET-SCENE-NOTE", "note": ""}],
  "chars": [{"id": "pc1", "sceneId": "s1", "name": "Mine", "kind": "pc", "stress": 1, "stressMax": 9, "det": 1, "injuries": [], "attributes": {}, "departments": {}, "notes": "my own note"},
            {"id": "pc2", "sceneId": "s1", "name": "Other PC", "kind": "pc", "stress": 4, "stressMax": 9, "det": 1, "injuries": [], "attributes": {"control": 77}, "departments": {}, "notes": "SECRET-OTHER-PC"},
            {"id": "sh1", "sceneId": "s1", "name": "USS Ours", "kind": "ship", "side": "crew", "scale": 4, "shields": 11, "shieldsMax": 16, "resistance": 2, "breaches": {"engines": 1}, "systems": {"engines": 10}, "departments": {}, "weapons": [{"name": "Phaser banks", "damage": 5}], "notes": "SECRET-OUR-SHIP-NOTE"},
            {"id": "sh2", "sceneId": "s1", "name": "Raider", "kind": "ship", "side": "gm", "scale": 3, "shields": 9, "shieldsMax": 9, "systems": {"weapons": 99}, "departments": {}, "weapons": [{"name": "SECRET-WEAPON"}], "notes": "SECRET-RAIDER"},
            {"id": "n1", "sceneId": "s1", "name": "Villain", "kind": "major", "pthreat": 6, "pthreatMax": 6, "injuries": [], "attributes": {"daring": 99}, "departments": {}, "special": [{"name": "SECRET-ABILITY", "text": "x"}], "notes": "SECRET-NPC"}]}
save.write_text(json.dumps(state))
ip = subprocess.run("hostname -I", shell=True, capture_output=True, text=True).stdout.split()[0]
port = str(8811 + int(os.environ.get("PORT_OFFSET", "0"))); srv = subprocess.Popen(["node", str(ROOT / "server.js")], env=dict(os.environ, PORT=port), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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
finally:
    srv.terminate()
    if had is None: save.unlink(missing_ok=True)
    else: save.write_text(had)
print("PRIVACY OK" if not fails else "PRIVACY FAILED: " + ", ".join(fails)); sys.exit(1 if fails else 0)
