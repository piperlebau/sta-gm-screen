# Verified stamps: a fingerprint of each piece of rule text at the moment it passed a book check, so the next check only
# looks at what changed. docs/rules/verified.json {"data": {path: {hash, date, check}}, "code": {key: {...}}}.
#   stamp:   python3 -I tools/recheck/stamps.py stamp <date> <check-name>   (stamps every Correct item in /tmp/fc/out-*)
#   changed: python3 -I tools/recheck/stamps.py changed [--items]           (lists rule text changed or never checked;
#            --items writes /tmp/fc/items.json for a new check of just those)
# Data entries are fingerprinted whole. A code citation is fingerprinted with the 8 lines after it, keyed by the cited
# line's own text, so moving code doesn't count as a change but editing it does.
import glob, hashlib, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
VF = os.path.join(ROOT, "docs", "rules", "verified.json")
H = lambda s: hashlib.sha1(s.encode()).hexdigest()[:16]
def nobook(x):  # the book label is metadata: adding or fixing it doesn't change the rule text
    if isinstance(x, dict): return {k: nobook(v) for k, v in x.items() if k != "book"}
    if isinstance(x, list): return [nobook(v) for v in x]
    return x
def data_entries():
    app = json.load(open(os.path.join(ROOT, "docs", "lookup", "app-map.json")))
    out = {}
    for path in app:
        f, rest = path.split(".json", 1); d = json.load(open(os.path.join(ROOT, "data", f + ".json")))
        try:
            for tok in re.findall(r"\[(\d+)\]|\.(\w+)", rest): d = d[int(tok[0])] if tok[0] else d[tok[1]]
        except (KeyError, IndexError, TypeError): continue
        out[path] = H(json.dumps(nobook(d), sort_keys=True, ensure_ascii=False))
    return out
def code_entries():
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "src", "*.js"))):
        L = open(f).read().splitlines(); base = os.path.basename(f)
        for i, l in enumerate(L):
            if re.search(r"\bpp?\. \d", l):
                key = f"src/{base}#" + H(l.strip()); out.setdefault(key, (H("\n".join(x.strip() for x in L[i:i + 9])), f"src/{base}:{i + 1}"))
    return out
def load(): return json.load(open(VF)) if os.path.exists(VF) else {"data": {}, "code": {}}
cmd = sys.argv[1] if len(sys.argv) > 1 else "changed"
if cmd == "stamp":
    date, check = sys.argv[2], sys.argv[3]
    items = {x["rid"]: x for x in json.load(open("/tmp/fc/items.json"))}
    V, D, Cd = load(), data_entries(), code_entries()
    byline = {v[1]: (k, v[0]) for k, v in Cd.items()}
    n = 0
    for f in glob.glob("/tmp/fc/out-*.jsonl"):
        for l in open(f):
            if not l.strip(): continue
            r = json.loads(l)
            if r.get("verdict") != "Correct": continue
            it = items.get(r["rid"])
            if not it: continue
            if it["kind"] == "data" and it["where"] in D: V["data"][it["where"]] = {"hash": D[it["where"]], "date": date, "check": check}; n += 1
            elif it["kind"] == "code" and it["where"] in byline:
                k, h = byline[it["where"]]; V["code"][k] = {"hash": h, "date": date, "check": check, "at": it["where"]}; n += 1
    json.dump(V, open(VF, "w"), indent=0, sort_keys=True); print("stamped", n)
else:
    V, D, Cd = load(), data_entries(), code_entries()
    ch = [p for p, h in D.items() if p in V["data"] and V["data"][p]["hash"] != h]
    new = [p for p in D if p not in V["data"]]
    cch = [v[1] for k, v in Cd.items() if k in V["code"] and V["code"][k]["hash"] != v[0]]
    cnew = [v[1] for k, v in Cd.items() if k not in V["code"]]
    print(f"data: {len(D) - len(ch) - len(new)} verified and unchanged, {len(ch)} changed since, {len(new)} never verified")
    print(f"code citations: {len(Cd) - len(cch) - len(cnew)} verified and unchanged, {len(cch)} changed since, {len(cnew)} never verified")
    for p in ch[:15]: print("  changed:", p)
    for p in cch[:15]: print("  changed:", p)
    if "--items" in sys.argv:  # the next check: only what changed or was never verified (homemade NPCs are filtered later)
        json.dump(ch + new + cch + cnew, open("/tmp/fc-only.json", "w"))
        print("wrote /tmp/fc-only.json; now run: python3 -I tools/lookup/check_items.py --only /tmp/fc-only.json")
