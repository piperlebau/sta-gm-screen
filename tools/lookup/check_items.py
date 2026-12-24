# Makes the item list for a full check (/tmp/fc/items.json): each app entry or code citation with the pages a checker must
# account for. Data: the cited page, every page the entry's name appears on (only the pages where it is a heading when
# the name is common, over 15 pages), and the pages of the specific terms in its text. Homemade NPCs: only their species
# abilities and anything citing a page. Code: each line of src/*.js citing a page, grouped by function.
import json, os, re, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
L = lambda n: json.load(open(os.path.join(ROOT, "docs/lookup", n + ".json")))
app, sec = L("app-map"), L("sections")
BOOKS = ["core", "species", "qs", "c23", "c24", "aa", "toolkit", "tm", "screen", "sheets"]
def norm(t):
    t = t.lower().replace("’", "'").replace("'", "").replace("-", "")
    return " " + re.sub(r"[^a-z0-9]+", " ", t).strip() + " "
heads = {}
for b, v in sec.items():
    for p, h in v: heads.setdefault(norm(re.sub(r"^Box: ", "", h)), set()).add((b, p))
def get(path):
    f, rest = path.split(".json", 1); d = json.load(open(os.path.join(ROOT, "data", f + ".json")))
    for tok in re.findall(r"\[(\d+)\]|\.(\w+)", rest): d = d[int(tok[0])] if tok[0] else d[tok[1]]
    return d
items = []
for path, v in app.items():
    e = get(path); txt = json.dumps(e, ensure_ascii=False)
    home = path.startswith("npcs_homemade")
    if home and not ("(species)" in v["name"] or re.search(r"p\. \d", txt)): continue
    m = set(map(tuple, v["mentions"]))
    if len(m) > 15:
        nm = norm(re.sub(r"\s*\(.*?\)$", "", v["name"]))
        m = {x for x in m if x in {h for k, hs in heads.items() if nm.strip() and nm in k for h in hs}}
    for t, pp in v["related"].items(): m |= set(map(tuple, pp))
    b, p = v["cites"]
    if p: m.add((b or "core", int(p)))
    items.append({"rid": "", "kind": "data", "where": path, "name": v["name"], "homemade": home, "cites": [b or "core", p],
                  "pages": sorted(m, key=lambda x: (BOOKS.index(x[0]) if x[0] in BOOKS else 99, x[1]))})
for f in sorted(glob.glob(os.path.join(ROOT, "src", "*.js"))):
    lines = open(f).read().splitlines()
    for i, l in enumerate(lines, 1):
        if re.search(r"\bpp?\. \d", l):
            items.append({"rid": "", "kind": "code", "where": f"src/{os.path.basename(f)}:{i}", "line": l.strip()[:300]})
import sys
if "--only" in sys.argv:  # keep just the entries a stamps.py run listed as changed or never verified
    only = set(json.load(open(sys.argv[sys.argv.index("--only") + 1])))
    items = [x for x in items if x["where"] in only]
for i, x in enumerate(items): x["rid"] = ("D" if x["kind"] == "data" else "C") + str(i)
os.makedirs("/tmp/fc", exist_ok=True)
json.dump(items, open("/tmp/fc/items.json", "w"), ensure_ascii=False, indent=0)
d = [x for x in items if x["kind"] == "data"]
print("data items", len(d), "pages to account for", sum(len(x["pages"]) for x in d), "| code lines", len(items) - len(d))
