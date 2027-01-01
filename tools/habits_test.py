"""Writing habits that make the app's text read as machine-written (DESIGN.md, "AI fingerprints"; the owner, 2027-01-01).
Counts the ones a pattern can find, by page and habit, against docs/rules/habits.json. It fails when a count goes UP, so new
text can't add any; when a count drops, run with --save to keep the lower number. --list shows the lines.
It can't judge everything: a list of three that is a rule is fine, and a flat sentence with no pattern passes."""
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); REG = os.path.join(ROOT, "docs/rules/habits.json")
GAME = set("""control daring fitness insight presence reason command conn engineering medicine science security communications computers
engines sensors structure weapons momentum threat stress determination stun deadly close medium long contact traits trait focus focuses talents
values operations tactical helm navigation attributes departments systems minor notable major name rank role species round scene mission""".split())
def threes(t):
    """a, b and c where the three are short and none is a game word: a list kept for its rhythm"""
    out = []
    for m in re.finditer(r"([a-z'-]+(?: [a-z'-]+)?), ([a-z'-]+(?: [a-z'-]+)?),? and ([a-z'-]+(?: [a-z'-]+)?)", t):
        if not GAME & set(re.findall(r"[a-z]+", m[0].lower())): out.append(m[0])
    return out
STOCK = re.compile(r"\b(at the heart of|steeped in|ready for trouble|more than just|not just|rest gets decided|shaped (?:you|your|who)|who your character is|sums? up who|tells? (?:your|the) (?:story|backstory)|every chance to|full of potential|"
                   r"a sense of|rich (?:history|tradition)|few things still|don't worry|as you go|simply|seamless\w*|journey|tapestry|bring\w* to life)\b", re.I)
HABITS = {
    "three in a row": threes,
    "fragment, colon, list": lambda t: re.findall(r"^[A-Z][^.:]{4,60}: [a-z][^.:]*,[^.:]*$", t.rstrip(".")),
    "stock phrase": lambda t: [m[0] for m in STOCK.finditer(t)],
    "not this but that": lambda t: re.findall(r"\bnot [a-z' ]{3,30}, but [a-z' ]{3,30}", t),
}
PAGES = {
    "builder": (["lifepath", "c24"], ["builder"]), "species": (["species_core", "species_a", "species_b"], []),
    "NPCs and ships": (["npcs", "ships", "spaceframes"], ["npcgen"]), "rules": (["tasks", "conflict", "starships", "gm", "gear"], ["terms", "sheetdata"]),
    "player rules": (["player_rules"], ["reference"]), "phone": ([], ["player", "playercast"]),
    "GM windows": ([], sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(ROOT, "src/*.js")) if os.path.basename(f)[:-3] not in ("builder", "npcgen", "terms", "sheetdata", "reference", "player", "playercast"))),
}
def strings(o, path=""):
    if isinstance(o, dict):
        for k, v in o.items(): yield from strings(v, path + "/" + str(k))
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from strings(v, path + "/" + str(i))
    elif isinstance(o, str) and len(o.split()) > 3 and not re.search(r"/(note|source|bookNote|examples)\b", path): yield path, o
def texts(data, src):
    for d in data:
        p = os.path.join(ROOT, "data", d + ".json")
        if os.path.exists(p): yield from ((d + ".json" + w, t) for w, t in strings(json.load(open(p))))
    for f in src:
        for i, l in enumerate(open(os.path.join(ROOT, "src", f + ".js"), encoding="utf-8"), 1):
            code = re.split(r"(?:^|\s)//(?:\s|$)", l)[0]
            for q in re.findall(r'"((?:[^"\\]|\\.)*)"', code) + re.findall(r">([^<>`]{12,})<", code):
                if len(q.split()) > 3 and not re.search(r"[{};=]", q): yield f"{f}.js:{i}", q
now, lines = {}, []
for page, (data, src) in PAGES.items():
    c = dict.fromkeys(HABITS, 0)
    for where, t in texts(data, src):
        for h, fn in HABITS.items():
            for hit in fn(t): c[h] += 1; lines.append(f"{page} | {h} | {where} | {hit if isinstance(hit, str) else hit[0]}")
    now[page] = c
if "--list" in sys.argv: print("\n".join(lines))
old = json.load(open(REG)) if os.path.exists(REG) else {}
up = [f"{p}: '{h}' went from {old[p].get(h, 0)} to {n}" for p, c in now.items() if p in old for h, n in c.items() if n > old[p].get(h, 0)]
if "--save" in sys.argv or not old: json.dump(now, open(REG, "w"), indent=1); up = []
for p, c in now.items(): print(f"{p:16}", ", ".join(f"{h} {n}" for h, n in c.items()))
print("\n".join(up)); print("HABITS " + ("FAILED: see them with --list" if up else "OK")); sys.exit(1 if up else 0)
