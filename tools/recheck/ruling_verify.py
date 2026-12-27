# Checks the ruling audit's output: every quote is on its page (or the page either side) and every item is answered.
# Items: /tmp/ra/items-*.json; output: /tmp/ra/out-*.jsonl. Run: python3 -I tools/recheck/ruling_verify.py
import glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quote_check import norm, page  # noqa: E402
ids = {x["rid"] for f in glob.glob("/tmp/ra/items-*.json") for x in json.load(open(f))}
seen, bad = {}, []
for f in sorted(glob.glob("/tmp/ra/out-*.jsonl")):
    for n, l in enumerate(open(f), 1):
        if not l.strip(): continue
        try: r = json.loads(l)
        except Exception: bad.append((os.path.basename(f), n, "bad json")); continue
        seen[r.get("id")] = r
        for c in r.get("claims") or []:
            q = norm(c.get("quote", "")); w = len(q.split())
            if not 6 <= w <= 15: bad.append((r.get("id"), "quote length %d" % w)); continue
            try: p = int(str(c.get("page")).split("-")[0])
            except ValueError: bad.append((r.get("id"), "bad page")); continue
            if not any((page(c.get("book"), p + d) or "").find(q) >= 0 for d in (0, -1, 1)):
                bad.append((r.get("id"), "quote not on %s p. %s" % (c.get("book"), p), c.get("quote")))
print("answered %d of %d; problems %d" % (len(seen), len(ids), len(bad)))
for b in bad: print(" ", b)
