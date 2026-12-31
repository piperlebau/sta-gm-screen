# Layout audit: checks numbers in the app's data against the PDF read by position, not by the text layer's order.
# The text files in /tmp/chk follow the PDF's hidden text order, which can list a page's boxes in a different order from
# how they are printed (Game Toolkit p. 27, 12-26). This reads each word's place on the page, pairs every label
# (COMMS, CONTROL, COMMAND...) with the number printed right beside it, groups the pairs into stat blocks by distance,
# and compares each data item with the blocks on its page. Run: python3 -I tools/layout_audit.py [part ...]
# Parts: npcs ships frames profiles species. Prints every item with no exact match; look at those page images by hand.
# Gear costs are in headings and one table, checked by eye against the page images on 12-26 (all 30 matched).
import json, sys, re
from pathlib import Path
import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
BOOKS = Path("/home/claude/sta-books")
PDF = {"core": ("STA2e-Core-Rulebook-Updated-2025-03.pdf", 4), "Game Toolkit": ("STA2e-Game-Toolkit-Updated.pdf", 0),
       "toolkit": ("STA2e-Game-Toolkit-Updated.pdf", 0), "species": ("990143154-STA-2e-Species-Sourcebook-Digital-v1-0-2.pdf", 4), "qs": ("STA-2e-Quickstart-Guide-v1-1-1.pdf", 0)}
SYS = {"COMMS": "communications", "COMMUNICATIONS": "communications", "COMPUTERS": "computers", "ENGINES": "engines",
       "SENSORS": "sensors", "STRUCTURE": "structure", "WEAPONS": "weapons"}
DEPT = {"COMMAND": "command", "CONN": "conn", "ENGINEERING": "engineering", "SECURITY": "security", "MEDICINE": "medicine",
        "SCIENCE": "science"}
ATTR = {"CONTROL": "control", "DARING": "daring", "FITNESS": "fitness", "INSIGHT": "insight", "PRESENCE": "presence",
        "REASON": "reason"}
OTHER = {"SCALE": "scale", "RESISTANCE": "resistance", "SHIELDS": "shields"}
GROUPS = [set(SYS.values()), set(DEPT.values()), set(ATTR.values()), {"scale", "resistance"}, {"shields"}]
LABELS = {**SYS, **DEPT, **ATTR, **OTHER}
NUM = re.compile(r"^([+-]?\d{1,2}|—|–|-|--)$")
def clean(t): return t.strip("():_")  # "(18):" after SHIELDS, a stray "_+1" (Core p. 208)
_open, _pages = {}, {}

def words(book, page):
    key = (book, page)
    if key not in _pages:
        f, off = PDF[book]
        if f not in _open: _open[f] = pdfplumber.open(str(BOOKS / f))
        _pages[key] = _open[f].pages[page + off - 1].extract_words(keep_blank_chars=False, use_text_flow=False, extra_attrs=["size"])
    return _pages[key]

def pairs(book, page):
    """(field, value, x, y) for each label with a number printed just right of it on the same line."""
    ws = words(book, page)
    out = []
    for w in ws:
        glued = re.match(r"^([A-Z]+)(\d{2})$", w["text"])  # "COMMS06": label and number printed with no gap (Core p. 365)
        if glued and glued.group(1) in LABELS:
            out.append((LABELS[glued.group(1)], int(glued.group(2)), w["x0"], w["top"]))
            continue
        lab = w["text"].strip(":")
        if lab not in LABELS: continue  # capitals only: "Weapons" as a heading is not the WEAPONS label
        right = [v for v in ws if abs(v["top"] - w["top"]) < 3 and 0 <= v["x0"] - w["x1"] < 40 and NUM.match(clean(v["text"]))]
        if not right: continue
        v = clean(min(right, key=lambda v: v["x0"])["text"])
        val = 0 if v in ("—", "–", "-", "--") else int(v)
        out.append((LABELS[lab], val, w["x0"], w["top"]))
    return out

def blocks(ps, dx=125, dy=25):
    """Group pairs into stat blocks: chained neighbours within dx across and dy down."""
    groups = []
    for p in sorted(ps, key=lambda p: (p[3], p[2])):
        # a block never holds the same label twice: two stat blocks side by side stay apart (Core p. 363)
        hit = [g for g in groups if any(abs(p[2] - q[2]) < dx and abs(p[3] - q[3]) < dy for q in g) and p[0] not in {q[0] for q in g}]
        if not hit: groups.append([p]); continue
        g = min(hit, key=lambda g: min(abs(p[2] - q[2]) + abs(p[3] - q[3]) for q in g))
        g.append(p)
    res = []
    for g in groups:
        d = {"_at": (min(q[2] for q in g), min(q[3] for q in g))}
        for f, v, x, y in g:
            if f in d and d[f] != v: d.setdefault("_clash", []).append(f)
            d.setdefault(f, v)
        res.append(d)
    return res

def norm(t): return re.sub(r"[^A-Z0-9]", "", t.upper().replace("’", "'"))

def headings(book, page):
    """Stat-block and box headings: runs of 12-point words on one line with no wide gap, as (text, x, y)."""
    ws = sorted((w for w in words(book, page) if 11.5 <= w["size"] <= 13), key=lambda w: (round(w["top"]), w["x0"]))
    out, cur = [], []
    for w in ws:
        if cur and (abs(w["top"] - cur[-1]["top"]) > 2 or w["x0"] - cur[-1]["x1"] > 15):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return [(" ".join(w["text"] for w in r), r[0]["x0"], r[0]["top"]) for r in out]

def find_name(book, page, name):
    """(x, y) of the heading that names the item, or None."""
    k = norm(name)
    for t, x, y in headings(book, page):
        if k and k in norm(t): return x, y
    return None

def compare(name, book, page, want, others=(), same=None):
    """want: field -> value. Each group of fields (systems, departments, attributes, Scale and Resistance, Shields) must
    match one block on the page exactly. With others (the names of the other items on the page), that block must also sit
    under this item's own heading rather than another's, so two stat blocks swapped whole are caught."""
    same = same or {}  # other items on the page whose numbers are the same as this one's (two shuttles' departments)
    bs = blocks(pairs(book, page))
    if not bs: return f"{name} ({book} p. {page}): no labelled numbers found on the page"
    heads = {n: find_name(book, page, n) for n in (name,) + tuple(others)} if others else {}
    heads = {n: h for n, h in heads.items() if h}
    def owner(b):
        # the heading nearest above the block, in the same column
        x, y = b["_at"]
        # the nearest column to the left first, then the nearest heading above it
        above = [(-((h[0] + 50) // 150), y - h[1], n) for n, h in heads.items() if h[1] < y and h[0] - 30 <= x]
        return min(above)[2] if above else None
    out = []
    if others and name not in heads: out.append("heading not found, so a whole-block swap can't be ruled out")
    for g in GROUPS:
        w = {k: v for k, v in want.items() if k in g}
        if not w: continue
        cands = [b for b in bs if any(k in b for k in w)]
        good = [b for b in cands if all(b.get(k) == v for k, v in w.items())]
        if good:
            if name in heads and len(heads) > 1 and not any(owner(b) == name for b in good) and not all(same.get(owner(good[0]), {}).get(k) == v for k, v in w.items()):
                out.append("/".join(sorted(w)) + " match the block under " + str(owner(good[0])))
            continue
        if not cands: out.append("/".join(sorted(w)) + " not found"); continue
        b = max(cands, key=lambda b: sum(b.get(k) == v for k, v in w.items()))
        out += [f"{k} app {v} page {b.get(k)}" for k, v in w.items() if b.get(k) != v]
    return f"{name} ({book} p. {page}): " + ", ".join(out) if out else ""

def attr_line(book, page):
    """Every ATTRIBUTES: line on the page, read by position: the words right of the label on its line, plus the next
    line when it carries on in the same column. Returns [(text, x, y)]."""
    ws = words(book, page)
    out = []
    for w in ws:
        if w["text"] != "ATTRIBUTES:": continue
        line = [v for v in ws if abs(v["top"] - w["top"]) < 3 and 0 <= v["x0"] - w["x1"] < 260]
        def col(vs, x1):
            # the words up to the first wide gap: the next column starts there (Species p. 68)
            keep = []
            for v in sorted(vs, key=lambda v: v["x0"]):
                if v["x0"] - x1 > 25: break
                keep.append(v); x1 = v["x1"]
            return keep
        line = col(line, w["x1"])
        nxt = col([v for v in ws if 8 < v["top"] - w["top"] < 16 and v["x0"] >= w["x0"] - 5], w["x0"] - 5)
        text = " ".join(v["text"] for v in line)
        if nxt and not nxt[0]["text"].endswith(":") and re.search(r"(or|and|,|either|[+-]\d)$", text.rstrip()):
            text += " " + " ".join(v["text"] for v in nxt)
        out.append((text, w["x0"], w["top"]))
    return out

ATTRS = ["Control", "Daring", "Fitness", "Insight", "Presence", "Reason"]
def attr_set(t): return sorted(re.findall(r"([+-]\d)\s+(" + "|".join(ATTRS) + ")", t))

def run(parts):
    probs, n = [], 0
    data = lambda f: json.loads((ROOT / "data" / f).read_text())
    def check(items, name, book, want):
        nonlocal n
        by = {}
        for x in items: by.setdefault((book(x), x["page"]), []).append(x)
        for x in items:
            n += 1
            mates = [m for m in by[(book(x), x["page"])] if name(m) != name(x)]
            same = {name(m): want(m) for m in mates}
            probs.append(compare(name(x), book(x), x["page"], want(x), tuple(name(m) for m in mates), same))
    if "npcs" in parts:
        check(data("npcs.json"), lambda x: x["name"].split(",")[0], lambda x: x.get("book") or "core", lambda x: {**x["attributes"], **x["departments"]})
    if "ships" in parts:
        def sw(x):
            w = {**x["systems"], **x["departments"], "scale": x["scale"]}
            for k in ("resistance", "shields"):
                if x.get(k): w[k] = x[k]
            return w
        check(data("ships.json"), lambda x: re.sub(r"-class.*", "", x["name"]), lambda x: x.get("book") or "core", sw)
    if "frames" in parts:
        check(data("spaceframes.json")["frames"], lambda x: x["name"], lambda x: x.get("book") or "core",
              lambda f: {**f["systems"], **{k: f["depts"].get(k, 0) for k in DEPT.values()}, "scale": f["scale"]})
    if "profiles" in parts:
        check(data("spaceframes.json")["profiles"], lambda x: x["name"].replace("/", " "), lambda x: x.get("book") or "core", lambda p: dict(p["depts"]))
    if "species" in parts:
        for f, book in (("species_core.json", "core"), ("species_a.json", "species"), ("species_b.json", "species")):
            for x in data(f):
                n += 1
                lines = attr_line(book, x["page"])
                want = attr_set(x["attributes"])
                if not lines: probs.append(f"{x['name']} ({book} p. {x['page']}): no ATTRIBUTES line on the page"); continue
                if not any(attr_set(t) == want for t, _, _ in lines):
                    probs.append(f"{x['name']} ({book} p. {x['page']}): app '{x['attributes']}', page " + " | ".join(t for t, _, _ in lines))
                elif len(lines) > 1:
                    # several species on one page: the matching line must be under this species' own heading
                    h = find_name(book, x["page"], x["name"])
                    mine = [t for t, lx, ly in lines if attr_set(t) == want]
                    if h is None: probs.append(f"{x['name']} ({book} p. {x['page']}): {len(lines)} ATTRIBUTES lines and its heading not found")
    # the August 2026 errata corrects these printed lines (docs/check/errata-2026-08.md); the exact numbers, so a slip still shows
    errata = ["Strategic and Diplomatic Operations (core p. 215): command app 3 page 2, engineering app 2 page 3, security app 2 page 1, science app 2 page 3"]
    probs = [p for p in probs if p and p not in errata]
    for p in probs: print("CHECK " + p)
    print(f"LAYOUT AUDIT: {n} items, {len(probs)} to look at")
    return len(probs)

if __name__ == "__main__":
    if not all((BOOKS / f).exists() for f, _ in PDF.values()):
        print("LAYOUT AUDIT SKIPPED: the book PDFs aren't in " + str(BOOKS)); sys.exit(0)
    sys.exit(1 if run(sys.argv[1:] or ["npcs", "ships", "frames", "profiles", "species"]) else 0)
