"""The players' wording (data/player_rules.json): the rules entries and step-by-step guides as the phone and the player
reference show them, where "you" is the player. Each one records a hash of the GM version it was written from ("base").
  python3 tools/player_text.py          lists player versions whose GM version changed since, and wording that still talks to
                                        the GM; exits 1 on any (part of the books suite)
  python3 tools/player_text.py accept ID...   after rereading them: records the current GM version ("all" for every one)
"""
import hashlib, json, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / "data" / "player_rules.json"
GROUPS = {"Ship basics", "Starship combat basics", "Bridge actions", "Attacks and damage", "Breaches and repairs"}
TO_GM = re.compile(r"\bthe players?\b|\byou (?:may )?(?:allow|veto|set|refuse)\b(?! the bar)|\byour (?:call|discretion|table|Threat pool)\b|\bplayer(?:'s)? (?:may|can|must|chooses|spends|picks)\b|\bruling R\d+|\bThe book\b|\bthe Core (?:is|gives)\b", re.I)
h = lambda x: hashlib.sha256(json.dumps(x, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:10]
def entries():
    out = {}
    for f in ("tasks", "conflict", "starships", "gear"):
        d = json.load(open(ROOT / "data" / (f + ".json"))); d = d if isinstance(d, list) else d.get("entries", [])
        for e in d: out[e["id"]] = e
    return out
def sheets():
    js = (ROOT / "src/sheetdata.js").read_text() + ";console.log(JSON.stringify(SHEETS.map(s => ({id: s.id, title: s.title, steps: s.steps.map(x => [x.t, x.note || '', x.opt || ''])}))))"
    return {s["id"]: s for s in json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)}
if __name__ == "__main__":
    P, E, S = json.load(open(F)), entries(), sheets()
    groups = [("rules", E), ("guides", S)]
    if sys.argv[1:2] == ["accept"]:
        for k, src in groups:
            for i, p in P[k].items():
                if "all" in sys.argv or i in sys.argv: p["base"] = h(src[i])
        F.write_text(json.dumps(P, ensure_ascii=False, indent=1) + "\n"); sys.exit()
    bad = []
    for k, src in groups:
        for i, p in P[k].items():
            if i not in src: bad.append(f"{k} {i}: no such GM entry")
            elif p.get("base") != h(src[i]): bad.append(f"{k} {i}: the GM version changed; reread the player version, then: python3 tools/player_text.py accept {i}")
            m = TO_GM.search(json.dumps({a: b for a, b in p.items() if a not in ("base", "cells")}, ensure_ascii=False) + " ".join(c[1] for c in p.get("cells", [])))
            if m: bad.append(f"{k} {i}: talks to the GM or about the source: “{m.group(0)}”")
    # what a player version leaves out falls back to the GM's text, where "you" is the GM
    for k, src in groups:
        for i, p in P[k].items():
            if i not in src or k != "rules": continue
            for f in ("title", "summary", "explain", "steps", "details", "example", "table"):
                if f in p and f != "table" or not src[i].get(f): continue
                t = json.dumps(src[i][f], ensure_ascii=False)
                for old, _ in p.get("cells", []) if f == "table" else []: t = t.replace(json.dumps(old, ensure_ascii=False)[1:-1], "")
                # tables describe what a character does, so "you" there can be the character
                m = (TO_GM if f == "table" else re.compile(r"\b[Yy]ou(?:r|rs|rself)?\b|\b(?:the|a) players?\b|\bPlayers\b")).search(t)
                if m: bad.append(f"{k} {i}: players inherit the GM's {f}: “{t[max(0, m.start() - 60):m.end() + 60]}”")
    for i, e in E.items():
        if i not in P["rules"] and (e["section"] in ("tasks", "conflict", "gear") or e["group"] in GROUPS): bad.append(f"rules {i}: no player version")
    for b in bad: print(b)
    print(f"player text: {len(P['rules'])} rules, {len(P['guides'])} guides, {len(bad)} to fix"); sys.exit(1 if bad else 0)
