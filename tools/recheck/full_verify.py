# Verifies a full check: every quote is on its page (or the page either side), every listed page of a data item is
# accounted for, and a code item accounts for every page its declared term appears on and every page its line cites.
# Items: /tmp/fc/items.json. Output: /tmp/fc/out-*.jsonl. Run: python3 -I tools/recheck/full_verify.py [-v]
import glob, json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from quote_check import norm, page  # noqa: E402 (shares the quote normalising)
BOOKS = ["core", "species", "qs", "c23", "c24", "aa", "toolkit", "tm", "screen", "sheets"]
def lnorm(t):
    t = t.lower().replace("’", "'").replace("'", ""); t = re.sub(r"-\s*\n\s*", "", t).replace("-", "")
    return " " + re.sub(r"[^a-z0-9]+", " ", t).strip() + " "
PAGES = {}
for b in BOOKS:
    for f in glob.glob(f"/tmp/chk/{b}/b*.txt"): PAGES[(b, int(re.search(r"b(\d+)", f).group(1)))] = lnorm(open(f, errors="ignore").read())
def hits(term):
    q = lnorm(term); z = q.replace(" ", "")
    return {k for k, t in PAGES.items() if len(q.strip()) >= 3 and (q in t or (" " in q.strip() and z in t.replace(" ", "")))}
items = {x["rid"]: x for x in json.load(open("/tmp/fc/items.json"))}
SEC = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "lookup", "sections.json")))
seen, bad = {}, []
for f in sorted(glob.glob("/tmp/fc/out-*.jsonl")):
    for n, l in enumerate(open(f), 1):
        if not l.strip(): continue
        try: r = json.loads(l)
        except Exception: bad.append((os.path.basename(f), n, "bad json")); continue
        rid = r.get("rid"); it = items.get(rid)
        if not it: bad.append((rid, "unknown rid")); continue
        seen[rid] = r
        for c in r.get("claims") or []:
            q = norm(c.get("quote", "")); w = len(q.split())
            try: p = int(str(c.get("page")).split("-")[0])
            except Exception: bad.append((rid, "bad page", c.get("page"))); continue
            bk = c.get("book", "core")
            if w < 5 or w > 16: bad.append((rid, f"quote of {w} words"))
            if not any(page(bk, pp) and q in page(bk, pp) for pp in (p - 1, p, p + 1)): bad.append((rid, f"quote not on {bk} p{p}", c.get("quote", "")[:70]))
        if not r.get("claims") and r.get("verdict") != "Not in this book": bad.append((rid, "no claims"))
        read = {(x.get("book"), int(x.get("page"))) for x in r.get("pages_read") or [] if str(x.get("page", "")).isdigit()}
        need = set(map(tuple, it.get("pages") or []))
        if it["kind"] == "code":
            t = r.get("term") or ""
            if not t: bad.append((rid, "code item without a term"))
            h = hits(t) if t else set()
            if len(h) > 40: h = {k for k in h if any(lnorm(t) in lnorm(x) for p, x in SEC.get(k[0], []) if p == k[1])}
            need |= h
            for m in re.finditer(r"\b(?:(Species|Toolkit|TM|Technical Manual|23rd Century|c23|24th Century|c24|Quickstart|A&A|A&amp;A|Allies)[^.;]{0,30}?)?\bpp?\. (\d+)", it.get("line", "")):
                bk = {"Species": "species", "Toolkit": "toolkit", "TM": "tm", "Technical Manual": "tm", "23rd Century": "c23", "c23": "c23", "24th Century": "c24", "c24": "c24", "Quickstart": "qs", "A&A": "aa", "A&amp;A": "aa", "Allies": "aa"}.get(m.group(1) or "", "core")
                need.add((bk, int(m.group(2))))
        miss = need - read
        if miss: bad.append((rid, f"{len(miss)} pages not accounted for", sorted(miss)[:6]))
        for x in r.get("pages_read") or []:
            # a conflict or addition settled by an owner ruling may stay Correct, if the note names the ruling (12-27)
            if x.get("use") in ("adds", "conflict") and r.get("verdict") == "Correct" and not re.search(r"\bR\d{2,3}\b", r.get("note") or ""):
                bad.append((rid, "a page adds or conflicts but the verdict is Correct and no ruling is named"))
missing = [k for k in items if k not in seen]
print("answered", len(seen), "of", len(items), "| missing", len(missing))
print("verdicts", collections.Counter(r.get("verdict") for r in seen.values()))
print("failures", len(bad))
for b in bad[: (10**6 if "-v" in sys.argv else 40)]: print(" ", b)
