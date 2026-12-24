# Every page where a term appears, in every book (from docs/lookup/terms.json), and the headings on those pages.
# Searches the page text directly when /tmp/chk exists, so it also finds terms the index doesn't list.
# Usage: python3 -I tools/lookup/lookup.py "pattern enhancer" [--heads]
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
BOOKS = ["core", "species", "qs", "c23", "c24", "aa", "toolkit", "tm", "screen", "sheets"]
def norm(t):
    t = t.lower().replace("\u00ad", "").replace("’", "'").replace("'", "")
    t = re.sub(r"-\s*\n\s*", "", t).replace("-", "")
    return " " + re.sub(r"[^a-z0-9]+", " ", t).strip() + " "
q = norm(" ".join(a for a in sys.argv[1:] if not a.startswith("--")))
hits = []
if os.path.isdir("/tmp/chk"):
    for b in BOOKS:
        for f in glob.glob(f"/tmp/chk/{b}/b*.txt"):
            t = norm(open(f, errors="ignore").read())
            if q in t or (" " in q.strip() and q.replace(" ", "") in t.replace(" ", "")): hits.append((b, int(re.search(r"b(\d+)", f).group(1))))
else:
    t = json.load(open(os.path.join(ROOT, "docs/lookup/terms.json")))
    hits = [tuple(h) for k, v in t.items() if norm(k) == q for h in v]
hits.sort(key=lambda x: (BOOKS.index(x[0]), x[1]))
sec = json.load(open(os.path.join(ROOT, "docs/lookup/sections.json")))
for b, n in hits:
    heads = [h for p, h in sec.get(b, []) if p == n] if "--heads" in sys.argv else []
    print(f"{b} p. {n}" + ("   " + " | ".join(heads[:8]) if heads else ""))
print(len(hits), "pages")
