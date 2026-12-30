# Builds the lookup table in docs/lookup/ from the per-page book text (tools/lookup/prepare_pages.py) and the app's data.
# Pages and short headings only: no book text is stored. Outputs:
#   docs/lookup/sections.json  {book: [[page, heading], ...]}   every heading, box title and talent/item line found
#   docs/lookup/terms.json     {term: [[book, page], ...]}      every page where each term appears, in every book
#   docs/lookup/app-map.json   {app entry: {"name", "cites", "mentions": [[book, page], ...]}}
# Matching ignores case, hyphens (so a word split at a line break still matches) and punctuation.
# Usage: python3 -I tools/lookup/build_index.py      Look up: python3 -I tools/lookup/lookup.py <term>
import glob, json, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
CHK = "/tmp/chk"
BOOKS = ["core", "species", "qs", "c23", "c24", "aa", "toolkit", "tm", "screen", "sheets"]
def norm(t):
    t = t.lower().replace("\u00ad", "").replace("’", "'").replace("'", "")
    t = re.sub(r"-\s*\n\s*", "", t).replace("-", "")
    return " " + re.sub(r"[^a-z0-9]+", " ", t).strip() + " "
pages = {}
for b in BOOKS:
    for f in glob.glob(f"{CHK}/{b}/b*.txt"):
        n = int(re.search(r"b(\d+)\.txt$", f).group(1))
        pages[(b, n)] = open(f, errors="ignore").read()
NP = {k: norm(v) for k, v in pages.items()}
# ---- headings: ALL CAPS lines, ". Name" lines, "Name (Talent)"-style lines, and a line just before REQUIREMENT(S)
def headings(t):
    out, lines = [], [l.strip() for l in t.splitlines()]
    for i, l in enumerate(lines):
        if l.startswith("\uf077"):  # a sidebar box's title (the books mark them with this glyph); it can run over 2 or 3 lines
            title, j = l[1:].strip(), i + 1
            while j < len(lines) and j <= i + 2 and lines[j] and len(lines[j]) < 35 and not lines[j].endswith((".", ",")) and not lines[j][:1].islower():
                title += " " + lines[j]; j += 1
            out.append("Box: " + title.strip()); continue
        s = l.lstrip(".:§ ").strip()
        if not s or len(s) > 70 or re.fullmatch(r"[\d\s.:–-]+", s): continue
        w = s.split()
        caps = re.sub(r"[^A-Za-z]", "", s)
        nxt = lines[i + 1] if i + 1 < len(lines) else ""
        if (caps and caps.isupper() and len(caps) >= 4 and len(w) <= 9 and not s.endswith(",")) or l.startswith(". ") \
           or re.search(r"\((Talent|.*Talent|Species Ability|Opportunity \d+|Escalation \d+)\)", s, re.I) or nxt.upper().startswith("REQUIREMENT"):
            out.append(s)
    return out
sections = {b: [] for b in BOOKS}
for (b, n), t in sorted(pages.items()):
    for h in headings(t): sections[b].append([n, h])
# ---- terms: names from the app's data, plus every heading
names = set()
def walk(x):
    if isinstance(x, dict):
        for k in ("name", "title"):
            v = x.get(k)
            if isinstance(v, str) and 3 <= len(v) <= 60: names.add(v)
        for v in x.values(): walk(v)
    elif isinstance(x, list):
        for v in x: walk(v)
for f in [x for x in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))) if not x.endswith("player_rules.json")]: walk(json.load(open(f)))
def clean(s):
    s = re.sub(r"^Box: ", "", s)
    s = re.sub(r"\s*\((species|talent|.*?)\)$", "", s, flags=re.I) if re.search(r"\((species|talent|species ability)\)$", s, re.I) else s
    s = re.sub(r"\s*\((Opportunity|Escalation) \d+\)$", "", s, flags=re.I)
    return s.strip(" .:")
for b in BOOKS:
    for n, h in sections[b]:
        c = clean(h)
        if 3 <= len(c) <= 50 and len(c.split()) <= 6: names.add(c.title() if c.isupper() else c)
terms = {}
for s in sorted(names, key=str.lower):
    key = norm(clean(s))
    if len(key.strip()) < 3: continue
    hits = [[b, n] for (b, n), t in NP.items() if key in t]
    if hits:
        hits.sort(key=lambda x: (BOOKS.index(x[0]), x[1]))
        terms.setdefault(clean(s), hits)
# ---- the app map: each data entry with a name and rule text, its cited page, every page its name appears on, and the
# pages of the specific terms its text uses (a term found on 12 pages or fewer, so the list stays readable)
SPEC = {norm(k): (k, v) for k, v in terms.items() if len(v) <= 12 and (len(k) >= 6 or " " in k.strip())}
SPEC_KEYS = sorted(SPEC, key=len, reverse=True)
def strings(x):
    if isinstance(x, str): yield x
    elif isinstance(x, dict):
        for v in x.values(): yield from strings(v)
    elif isinstance(x, list):
        for v in x: yield from strings(v)
def related(x, own):
    t = norm(" ".join(strings(x)))
    out = {}
    for k in SPEC_KEYS:
        if k != own and k in t and len(out) < 15: out[SPEC[k][0]] = SPEC[k][1]
    return out
app = {}
def walk2(x, path):
    if isinstance(x, dict):
        nm = x.get("name") or x.get("title")
        if isinstance(nm, str) and any(k in x for k in ("text", "summary", "explain", "note", "blurb", "special", "ability")):
            key = norm(clean(nm))
            fb = {"species_a": "species", "species_b": "species", "c24": "c24", "npcs_quickstart": "qs"}.get(path.split(".json")[0], "")
            app[path] = {"name": nm, "cites": [x.get("book") or fb, x.get("page") or 0],
                         "mentions": sorted(([b, n] for (b, n), t in NP.items() if len(key.strip()) >= 3 and key in t), key=lambda z: (BOOKS.index(z[0]), z[1])),
                         "related": related(x, key)}
        for k, v in x.items(): walk2(v, f"{path}.{k}")
    elif isinstance(x, list):
        for i, v in enumerate(x): walk2(v, f"{path}[{i}]")
for f in [x for x in sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))) if not x.endswith("player_rules.json")]:  # the players' wording: tools/player_text.py
    walk2(json.load(open(f)), os.path.basename(f))
os.makedirs(os.path.join(ROOT, "docs", "lookup"), exist_ok=True)
for name, obj in (("sections", sections), ("terms", terms), ("app-map", app)):
    json.dump(obj, open(os.path.join(ROOT, "docs", "lookup", name + ".json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("pages", len(pages), "| headings", sum(map(len, sections.values())), "| terms", len(terms), "| app entries", len(app),
      "| app entries with no mention", sum(1 for v in app.values() if not v["mentions"]),
      "| of those with no related term either", sum(1 for v in app.values() if not v["mentions"] and not v["related"]))
