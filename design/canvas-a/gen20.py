# Row T (12-26): ship lists. Her screenshots of Rules > Starships > Spaceframes on her phone: each class was one long
# paragraph (systems, departments, weapons, talents, rules, profiles, description, looks run together). The NPC ships
# list mixed rules notes into its one-line descriptions. Proposal: short rows grouped by faction and sorted by year; a
# tap opens a stat block laid out in parts. Filled from the app's own data (data/spaceframes.json, data/ships.json).
import json, os, re
from gen import ab, OUT, LIL, SKY
from gen9 import PH, PT, GOLD
from gen3 import HEAD, TAIL

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data") + "/"
SF = json.load(open(DATA + "spaceframes.json"))
SHIPS = json.load(open(DATA + "ships.json"))
FR = {f["id"]: f for f in SF["frames"]}
BLUE, ROW, ROW2, ORANGE, MUTE = "#6F86D6", "#000", "#222B47", "#F2A65A", "#AEB6CC"
FACTION = [("Federation", ("Federation", "United Earth")), ("Klingon Empire", ("Klingon",)), ("Romulan Star Empire", ("Romulan",)),
           ("Cardassian Union", ("Cardassian",)), ("Ferengi Alliance", ("Ferengi",))]
def faction(f): return next(n for n, keys in FACTION if any(f["traits"][0].startswith(k) for k in keys))
CAP = lambda k: k[:1].upper() + k[1:]

def top(tab):  # the GM page's phone bar, as on her screenshot: session, then the view tabs
    tabs = "".join(f'<span class="t" style="background:{"#E8ECF4" if t == tab else LIL};color:#000;padding:0 12px;display:grid;place-items:center;font-size:19px;letter-spacing:.04em">{t}</span>' for t in ("SCENE", "RULES", "NPCS"))
    return (ab(0, 0, 390, 844, "background:#000", "")
            + ab(8, 14, 374, 46, "display:flex;gap:4px",
                 f'<span class="t" style="background:#5E6C99;color:#000;border-radius:23px;padding:0 14px;display:flex;align-items:center;gap:6px;font-size:13px">SESSION <b style="font-size:26px">0:00</b></span>{tabs}'))
def strip(label, col=BLUE):
    return (f'<div style="display:flex;align-items:center;gap:6px;margin:10px 0 4px"><i style="width:14px;height:26px;background:{col};border-radius:13px 0 0 13px"></i>'
            f'<span class="t" style="color:{col};font-size:20px;letter-spacing:.06em">{label.upper()}</span><i style="flex:1;height:26px;background:{col}"></i></div>')
def row(name, right, sub, odd, on=False):
    return (f'<div style="background:{"#4A4280" if on else ROW2 if odd else ROW};padding:8px 12px;display:flex;flex-direction:column;gap:2px;{"border-left:6px solid " + LIL if on else ""}">'
            f'<div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:16px">{name}</b><span style="color:{ORANGE};font-size:15px;white-space:nowrap">{right}</span></div>'
            f'<span style="color:{MUTE};font-size:13px">{sub}</span></div>')
def chips(items, on):
    return '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">' + "".join(
        f'<span class="t" style="border-radius:16px;padding:4px 12px;font-size:14px;letter-spacing:.04em;background:{LIL if i == on else "#2A3150"};color:{"#000" if i == on else "#E8ECF4"}">{t}</span>'
        for i, t in enumerate(items)) + '</div>'

# T1: the spaceframes list on the phone: one row per class, grouped by faction, sorted by launch year.
def sf_list(year=2371, limit=None, sel=None):
    out = [strip("Spaceframes"),
           chips(["All classes", f"Launched by {year}"], 1),
           chips(["Federation", "Klingon", "Romulan", "Cardassian", "Ferengi"], -1).replace("#2A3150", "#1A2036"),
           f'<p style="margin:0 0 4px;color:{MUTE};font-size:13px">Tap a faction to jump to it; tap a class for its stat block.</p>']
    for fac, _ in FACTION:
        fs = sorted((f for f in SF["frames"] if faction(f) == fac and f["year"] <= year), key=lambda f: f["year"])
        if not fs: continue
        out.append(strip(fac, LIL))
        for i, f in enumerate(fs[:limit]):
            out.append(row(f["name"] + " class", f'{f["year"]} · Scale {f["scale"]}', f["profiles"][0] + (" · Game Toolkit" if f.get("book") else ""), i % 2, f["id"] == sel))
    return "".join(out)
T1 = top("RULES") + ab(8, 66, 374, 778, "overflow:hidden", sf_list())

# T2: tap a class: the stat block, in parts, full screen on the phone.
def grid(pairs):
    return '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">' + "".join(
        f'<span style="border:1px solid #33405E;border-radius:4px;padding:4px 8px;display:flex;justify-content:space-between;align-items:baseline">'
        f'<span class="t" style="font-size:13px;letter-spacing:.05em;color:{MUTE}">{k.upper()}</span><b class="t" style="font-size:20px;color:var(--number,{ORANGE})">{v}</b></span>' for k, v in pairs) + '</div>'
def part(label, body):
    return f'<p class="t" style="margin:10px 0 4px;color:{GOLD};font-size:15px;letter-spacing:.08em">{label.upper()}</p>{body}'
def lines(items):
    return "".join(f'<p style="margin:0 0 4px;font-size:14px">{x}</p>' for x in items)
def weapon(w):
    if w["kind"] == "energy": return w.get("name") or f'{w["t"]} {w["m"]}'
    if w["kind"] == "torpedo": return w["t"] + " Torpedoes"
    return (w.get("name") or "Tractor Beam") + f' (Strength {w["strength"]})'
SHORT = {"Saucer Separation and Reconnection": "the two halves part and rejoin as separate ships.", "Abundant Personnel": "Crew Support is doubled.",
         "Mission Pod": "carries one of 11 swappable pods.", "Four-Nacelle Stability": "going to warp is 1 Difficulty easier.", "Landing Gear": "can land on a planet."}
def block(fid):
    f = FR[fid]
    dep = [(k[:4] if k != "engineering" else "Eng", f"+{v}") for k, v in f["depts"].items()]
    abbrev = {"communications": "Comms", "computers": "Comp", "engines": "Eng", "sensors": "Sens", "structure": "Struct", "weapons": "Weap"}
    first = lambda n: re.split(r"(?<=[a-z0-9)])[.:]\s", re.sub(r"\s*\([^)]*p\. ?\d+[^)]*\)", "", SF["specialRules"].get(n, "")))[0].rstrip(".") + "."
    rules = [f"<b>{n}</b>: {SHORT.get(n) or first(n)}" for n in f["special"]] or ["None."]
    return (f'<p class="t" style="margin:0;font-size:28px;letter-spacing:.04em;color:{LIL}">{f["name"].upper()} CLASS</p>'
            f'<p style="margin:2px 0 6px;color:{ORANGE};font-size:15px">{faction(f)} · Launched {f["year"]} · Scale {f["scale"]}</p>'
            + part("Systems", grid([(abbrev[k], v) for k, v in f["systems"].items()]))
            + part("Departments", grid([(CAP(k), f"+{v}") for k, v in f["depts"].items()]))
            + part("Weapons", lines([weapon(w) for w in f["weapons"]]))
            + part("Talents", lines(f["talents"] or ["None from the class."]))
            + part("Special rules", lines(rules))
            + part("Usual mission profiles", lines([", ".join(f["profiles"])]))
            + part("About", lines([f["about"]]))
            + part("Looks", lines([f["look"]])))
def drawer(fid, page):
    return (ab(0, 0, 390, 844, "background:#000", "")
            + ab(8, 14, 374, 46, "display:flex;justify-content:space-between;align-items:center",
                 f'<span class="t" style="color:{SKY};font-size:19px">‹ SPACEFRAMES</span><span class="t" style="background:#2A3150;border-radius:20px;padding:6px 14px;font-size:15px">{page}</span>')
            + ab(14, 66, 362, 690, "overflow:hidden", block(fid))
            + ab(8, 768, 374, 56, "display:flex;gap:8px",
                 f'<span class="t" style="flex:1;display:grid;place-items:center;border-radius:28px;background:{SKY};color:#000;font-size:19px">BUILD THIS SHIP</span>'))
T2 = drawer("galaxy", "Core p. 202")

# T3: the NPC ships list: plain names, a one-line description, grouped by faction; small craft on their own.
NPCGROUP = [("Federation", ["constitution-class", "galaxy-class", "aquarius-escort"]), ("Klingon Empire", ["d7-battlecruiser", "brel-class-bird-of-prey"]),
            ("Romulan Star Empire", ["tliss-class-bird-of-prey", "dderidex-class-warbird"]), ("Cardassian Union", ["galor-class-cruiser"]),
            ("Ferengi Alliance", ["dkora-class-marauder"]), ("Dominion", ["jemhadar-attack-ship", "jemhadar-battlecruiser"]), ("Small craft", ["shuttlepod", "shuttlecraft", "runabout"])]
NAME = {"constitution-class": "Constitution class", "galaxy-class": "Galaxy class", "aquarius-escort": "Aquarius escort", "d7-battlecruiser": "D7 class",
        "brel-class-bird-of-prey": "B'rel bird-of-prey", "tliss-class-bird-of-prey": "T'Liss bird-of-prey", "dderidex-class-warbird": "D'Deridex warbird",
        "galor-class-cruiser": "Galor class", "dkora-class-marauder": "D'Kora marauder", "jemhadar-attack-ship": "Jem'Hadar attack ship",
        "jemhadar-battlecruiser": "Jem'Hadar battle cruiser", "shuttlepod": "Shuttlepod", "shuttlecraft": "Shuttlecraft", "runabout": "Runabout"}
S = {x["id"]: x for x in SHIPS}
def first_sentence(t):  # the description only: rules notes and page references go into the stat block
    t = re.sub(r"\s*\((?:Game Toolkit|Core|p\.)[^)]*\)", "", t)
    return re.split(r"(?<=[a-z])\.\s", t)[0].rstrip(".") + "."
def npc_list():
    out = [strip("Find or make NPCs", LIL), chips(["All", "Minor", "Notable", "Major", "Creature", "Starship"], 5)]
    for g, ids in NPCGROUP:
        out.append(strip(g, BLUE))
        for i, k in enumerate(ids):
            out.append(row(NAME[k], f'Scale {S[k]["scale"]}', first_sentence(S[k]["blurb"]), i % 2))
    return "".join(out)
T3 = top("NPCS") + ab(8, 66, 374, 778, "overflow:hidden", npc_list())

# T4: the same on a wide screen: the list on the left, the stat block beside it.
W = HEAD
T4 = (ab(0, 0, 1280, 670, "background:#000", "")
      + ab(170, 16, 400, 640, "overflow:hidden", sf_list(2401, sel="constitution"))
      + ab(590, 16, 470, 640, "overflow:hidden;border-left:2px solid #2A3150;padding-left:16px", block("constitution"))
      + ab(10, 16, 150, 640, "display:flex;flex-direction:column;gap:4px",
           "".join(f'<span class="t" style="background:{"#E8ECF4" if t == "RULES" else LIL};color:#000;height:44px;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 10px 6px;font-size:17px;border-radius:{"22px 0 0 0" if t == "SCENE" else "0"}">{t}</span>' for t in ("SCENE", "RULES", "NPCS", "NOTES"))))

F = {
 "T1-spaceframes-phone.dc.html": ("T1 Spaceframes on the phone: short rows by faction and year", T1, PH, PT),
 "T2-spaceframe-statblock.dc.html": ("T2 Tap a class: its stat block, in parts", T2, PH, PT),
 "T3-npc-ships-phone.dc.html": ("T3 NPC ships: plain names, grouped by faction", T3, PH, PT),
 "T4-spaceframes-wide.dc.html": ("T4 On a wide screen: list and stat block side by side", T4, HEAD, TAIL),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title) + inner + tl)
        print(f)
