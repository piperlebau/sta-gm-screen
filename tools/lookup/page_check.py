# Page citation check: for each data entry with a name and a page, if the name is printed anywhere in that book but not
# on the cited page or the page after it, the citation is probably wrong. Entries whose name isn't printed in the book
# (topics, homemade NPCs) can't be checked this way and are skipped. Known, accepted cases: docs/rules/page-exceptions.json.
# Needs the page files (tools/lookup/prepare_pages.py). Usage: python3 -I tools/lookup/page_check.py [--all]
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FB = {"species_a": "species", "species_b": "species", "c24": "c24", "npcs_quickstart": "qs"}
def norm(t):
    t = t.lower().replace("’", "'").replace("'", ""); t = re.sub(r"-\s*\n\s*", "", t).replace("-", "")
    return " " + re.sub(r"[^a-z0-9]+", " ", t).strip() + " "
P = {}
for f in glob.glob("/tmp/chk/*/b*.txt"):
    b = f.split("/")[3]; P[(b, int(re.search(r"b(\d+)", f).group(1)))] = norm(open(f, errors="ignore").read())
if not P: sys.exit("no page files: run python3 -I tools/lookup/prepare_pages.py")
EX = set()
ep = os.path.join(ROOT, "docs", "rules", "page-exceptions.json")
if os.path.exists(ep): EX = {e["where"] for e in json.load(open(ep))["exceptions"]}
bad = []
def walk(x, path, fb):
    if isinstance(x, dict):
        nm, pg = x.get("name") or x.get("title"), x.get("page")
        if isinstance(nm, str) and isinstance(pg, int) and pg > 0 and path not in EX:
            b = x.get("book") or fb or "core"
            q = norm(re.sub(r"\s*\(.*?\)$", "", nm))
            if len(q.strip()) >= 4:
                on = [p for (bb, p), t in P.items() if bb == b and q in t]
                if on and not any(p in on for p in (pg, pg + 1)):
                    bad.append((path, nm, b, pg, sorted(on)[:6]))
        for k, v in x.items(): walk(v, f"{path}.{k}", fb)
    elif isinstance(x, list):
        for i, v in enumerate(x): walk(v, f"{path}[{i}]", fb)
for f in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))):
    base = os.path.basename(f)[:-5]
    if base.startswith("npcs_homemade"): continue
    walk(json.load(open(f)), base + ".json", FB.get(base, ""))
for b in bad: print(f"{b[0]}  {b[1]}: cites {b[2]} p. {b[3]}; the name is on {b[4]}")
print(f"PAGES {'OK' if not bad else 'SUSPECT'}: {len(bad)} citations to look at")
sys.exit(1 if bad else 0)
