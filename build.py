import json, sys, re, pathlib
root = pathlib.Path(__file__).parent
out_dir = pathlib.Path(sys.argv[1])
sys.path.insert(0, str(root / "tools"))
import abil  # one record for each ability, in one template (tools/abil.py)

# ---- the two typefaces, built into every page so it works without the internet (DESIGN.md rule 16). Both are under the
# SIL Open Font License 1.1: the licences are in design/kit/fonts/ and go into the table server's folder.
import base64
FONTS = [("Antonio", 500, "antonio-latin-500-normal.woff2"), ("Antonio", 600, "antonio-latin-600-normal.woff2"),
         ("Public Sans", 400, "public-sans-latin-400-normal.woff2"), ("Public Sans", 500, "public-sans-latin-500-normal.woff2"),
         ("Public Sans", 600, "public-sans-latin-600-normal.woff2")]
FONT_CSS = ("/* Antonio: copyright 2013 The Antonio Project Authors. Public Sans: copyright 2015 The Public Sans Project Authors. "
            "Both under the SIL Open Font License 1.1, https://openfontlicense.org */\n" +
            "".join("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n"
                    % (fam, w, base64.b64encode((root / "design/kit/fonts" / f).read_bytes()).decode()) for fam, w, f in FONTS))
# ---- the parts kit (design/kit, DESIGN.md rule 11): its tokens as CSS custom properties and its parts as k- classes, in
# every page. In the app every kit property carries a k- prefix (--k-ground, --k-line), so it can't collide with the
# older --bg, --line and --ink until those screens move to the kit.
KIT = json.loads((root / "design/kit/tokens.json").read_text())
def kit_var(v): return "var(--k-" + v[1:-1] + ")" if v.startswith("{") and v.endswith("}") else v
KIT_CSS = ":root{" + "".join("--k-%s:%s;" % (x["name"], kit_var(x["value"])) for x in KIT["color"]["tokens"])
KIT_CSS += "".join("--k-%s:%s;" % (x["name"], x["value"]) for fam in ("spacing", "radius", "size") for x in KIT[fam]["tokens"])
KIT_CSS += "".join("--k-font-%s:%s;" % (k, v) for k, v in KIT["type"]["families"].items()) + "}\n"
KIT_CSS += "\n".join(l for l in (root / "design/kit/components/bundle.css").read_text().replace("--", "--k-").splitlines() if "preview only" not in l)
assert "--k-k-" not in KIT_CSS and "</" not in KIT_CSS
# version stamp (2026-12-24): a fingerprint of the sources each page was built from (src/, data/, build.py), so a
# published page can be matched to the repo: rebuild and compare. A content fingerprint, not a commit or a date, so the
# tracked built pages don't change on every build. <meta name="sta-build" content="src-<12 hex>"> in the head.
import hashlib as _hl
def _src_fingerprint():
    h = _hl.sha1()
    for f in sorted(list((root / "src").rglob("*")) + list((root / "data").rglob("*.json")) + [root / "build.py"]):
        if f.is_file(): h.update(str(f.relative_to(root)).encode()); h.update(f.read_bytes())
    return "src-" + h.hexdigest()[:12]
BUILD_ID = _src_fingerprint()
def stamp(page): return page.replace("<head>", '<head>\n<meta name="sta-build" content="' + BUILD_ID + '">', 1)
def with_fonts(page):
    assert page.count("/*FONTS*/") == 1 and page.count("/*KIT*/") == 1, "fonts and kit placeholders"
    return page.replace("/*FONTS*/", FONT_CSS).replace("/*KIT*/", KIT_CSS).replace("/*CONSOLE*/", (root / "src/console.css").read_text())
data, seen, problems = [], set(), []
for name in ["tasks", "conflict", "starships", "gear", "gm"]:
    f = out_dir / f"{name}.json"
    if not f.exists():
        problems.append(f"missing {f}")
        continue
    for e in json.loads(f.read_text()):
        if not isinstance(e, dict) or not all(k in e for k in ("id", "title", "group", "summary", "page")):
            problems.append(f"{name}: bad entry {str(e)[:60]}")
            continue
        e["section"] = name
        if e["id"] in seen:
            e["id"] = f"{name}-{e['id']}"
        seen.add(e["id"])
        if not isinstance(e["page"], int):
            m = re.search(r"\d+", str(e["page"]))
            e["page"] = int(m.group()) if m else 0
        t = e.get("table")
        if t and not (isinstance(t, dict) and isinstance(t.get("rows"), list) and t["rows"]):
            e.pop("table")
        data.append(e)
for e in data:
    for r in (e.get("table") or {}).get("rows", []):
        r[:] = [re.sub(r"^(\d+)-(\d+)$", "\\1\u2011\\2", c) if isinstance(c, str) else c for c in r]
        r[:] = [re.sub(r"^(Opportunity|Escalation) (\d)$", "\\1\u00a0\\2", c) if isinstance(c, str) else c for c in r]
for n in abil.npcs():
    cat = {"minor": "Minor NPC", "notable": "Notable NPC", "major": "Major NPC"}.get(n.get("category"), "Creature")
    data.append({"id": "npc-" + n["id"], "section": "npcs", "group": n.get("group") or "Other", "title": n["name"], "cost": cat, "summary": n.get("blurb") or "", "page": n.get("page") or 0,
                 "keywords": (n.get("traits") or []) + [a["name"] for a in n.get("attacks") or []] + [s["name"] for s in n.get("special") or []], "npc": n})
# NPCs from other free adventures the owner has (the Quickstart Guide): numbers and own-words notes, cited by its page
for n in abil.npcs_quickstart():
    cat = {"minor": "Minor NPC", "notable": "Notable NPC", "major": "Major NPC"}.get(n.get("category"), "Creature")
    data.append({"id": "npc-" + n["id"], "section": "npcs", "group": n.get("group") or "Other", "title": n["name"], "cost": cat + (", named character" if n.get("named") else ""), "summary": n.get("blurb") or "", "page": 0, "source": n.get("source") or "",
                 "keywords": (n.get("traits") or []) + [a["name"] for a in n.get("attacks") or []] + [s["name"] for s in n.get("special") or []] + ["quickstart", "celestial algorithm"] + (["named"] if n.get("named") else []), "npc": n})
ABIL = {"ships.json": abil.ships, "talents.json": abil.talents, "ship_talents.json": abil.ship_talents, **{f: (lambda f=f: abil.filled_file(f)) for f in ("species_core.json", "species_a.json", "species_b.json")}}
# what the ability template shows for an entry in the lists (src/abilities.js): its label, and its lines once they are written
def ab_of(t, label): return {"label": label, **{k: t[k] for k in abil.FIELDS if t.get(k)}}
def opt(name):
    if name in ABIL: return ABIL[name]()
    f = out_dir / name
    return json.loads(f.read_text()) if f.exists() else []
for n in opt("ships.json"):  # a ship from another book (the Game Toolkit's Aquarius) has its page in the text and no page button
    data.append({"id": "ship-" + n["id"], "section": "npcs", "group": "Starships", "title": n["name"], "cost": "Scale " + str(n.get("scale", "?")), "summary": (n.get("blurb") or "") + (" (" + n["book"] + " p. " + str(n["page"]) + ")" if n.get("book") else ""), "page": 0 if n.get("book") else n.get("page") or 0,
                 "keywords": (n.get("traits") or []) + [w["name"] for w in n.get("weapons") or []] + ["ship", "starship", "vessel", n.get("group") or ""], "ship": n})
ERA = {k: v for k, v in json.loads((out_dir / "species_era.json").read_text()).items() if not k.startswith("_")} if (out_dir / "species_era.json").exists() else {}
SERIES = {"TOS": "The Original Series", "TAS": "The Animated Series", "TNG": "The Next Generation", "DS9": "Deep Space Nine", "VOY": "Voyager", "ENT": "Enterprise", "DIS": "Discovery",
          "PIC": "Picard", "LD": "Lower Decks", "PRO": "Prodigy", "SNW": "Strange New Worlds", "ST": "Short Treks"}
FILMS = ["", "The Motion Picture", "The Wrath of Khan", "The Search for Spock", "The Voyage Home", "The Final Frontier", "The Undiscovered Country", "Generations", "First Contact",
         "Insurrection", "Nemesis", "Star Trek (2009)", "Into Darkness", "Beyond", "Section 31"]
def seen_names(codes): return [FILMS[int(c[4:])] if c.startswith("film") else SERIES.get(c, c) for c in codes or []]
# the era a species is first seen on screen (ruling R155), from the series codes: Discovery counts as the 23rd century
# (its first seasons) unless the entry says otherwise ("from"); Short Treks and the Section 31 film need a "from"
ERA_ORDER = ["ent", "c23", "tng", "late24", "c25", "c32"]
CODE_ERA = {"ENT": "ent", "TOS": "c23", "TAS": "c23", "SNW": "c23", "DIS": "c23", "TNG": "tng", "DS9": "tng", "VOY": "tng", "LD": "late24", "PRO": "late24", "PIC": "c25"}
CODE_ERA.update({f"film{n}": "c23" for n in (1, 2, 3, 4, 5, 6, 11, 12, 13)}); CODE_ERA.update({f"film{n}": "tng" for n in (7, 8, 9, 10)})
def era_from(er):
    if er.get("from"): return er["from"]
    es = [CODE_ERA[c] for c in er.get("seen") or [] if c in CODE_ERA]
    return min(es, key=ERA_ORDER.index) if es else ""
ERA_NAME = {"ent": "Enterprise", "c23": "the 23rd century", "tng": "the TNG era", "late24": "the late 24th century", "c25": "the 25th century", "c32": "the 32nd century"}
ERA_WORD = {"tng": "Seen in the TNG era", "after": "Seen just after the TNG era (Lower Decks, Prodigy)", "other": "Not seen in the TNG era"}
def species_entry(s, group, book):
    d = []
    if s.get("trait"): d.append("Trait: " + s["trait"] + ".")
    if s.get("attributes"): d.append("Attributes: " + s["attributes"] + ".")
    ab = s.get("ability") or {}
    if ab.get("text"): d.append((ab.get("name") or "Species ability") + ": " + ab["text"])
    for t in s.get("talents") or []: d.append("Talent, " + t["name"] + ": " + t["text"])
    if s.get("notes"): d.append(s["notes"])
    er = ERA.get(s["name"]) or {}
    if er: d.append(("First seen on screen: " + ERA_NAME[era_from(er)] if era_from(er) else "Not seen on screen") + ". On screen in: " + ", ".join(seen_names(er.get("seen"))) + "." + (" " + er["note"] if er.get("note") else "") + " (Memory Alpha)")
    return {"id": "sp-" + book + "-" + s["id"], "section": "species", "group": group, "title": s["name"], "cost": s.get("attributes") or "", "summary": s.get("summary") or "", "details": d,
            "page": s.get("page") or 0, "book": book, "sab": [a["name"] for a in ([s["ability"]] if isinstance(s.get("ability"), dict) else s.get("ability") or []) if isinstance(a, dict) and a.get("name")], "keywords": ["species", s.get("trait") or ""] + [t["name"] for t in s.get("talents") or []] + (["tng era"] if er.get("era") == "tng" else []), "ability": ab or None,
            "era": er.get("era") or "", "eraFrom": era_from(er), "implants": s.get("implants") or None,
            "tal": [{"name": t["name"], "req": t.get("requirement") or "", "text": t["text"], **{k: t[k] for k in abil.FIELDS if t.get(k)}, "page": t.get("page") or s.get("page") or 0, **({"book": t["book"]} if t.get("book") else {})} for t in s.get("talents") or []] or None}
for s in opt("species_core.json"): data.append(species_entry(s, "Core Rulebook", "core"))
sb = opt("species_a.json") + opt("species_b.json")
for i in range(0, len(sb), 12):
    chunk = sb[i:i+12]
    for s in chunk: data.append(species_entry(s, "Sourcebook: " + chunk[0]["name"] + " to " + chunk[-1]["name"], "species"))
for t in opt("talents.json"):
    data.append({"id": "tal-" + t["id"], "section": "talents", "group": "Species talents" if (t.get("category") or "").lower().startswith("species") else (t.get("category") or "General"), "title": t["name"], "cost": t.get("requirement") or "", "summary": t.get("text") or "", "page": t.get("page") or 0, "keywords": ["talent"], "ab": ab_of(t, abil.cat_label(t.get("category"))), **({"book": t["book"]} if t.get("book") else {})})
# a talent's list line leaves out "or gamemaster's permission": the GM can always allow one (the owner, 2027-01-01). The full wording stays in "req", which the rules read
def req_split(e):
    c = e.get("cost") or ""; s = re.sub(r"(,| )\s*or gamemaster's permission", "", c, flags=re.I)
    if s != c: e["req"] = c; e["cost"] = s
ids = set()
for e in data:
    while e["id"] in ids: e["id"] += "-x"
    ids.add(e["id"])
C24 = abil.filled_file("c24.json")
for t in C24.get("talents") or []:
    data.append({"id": "tal-c24-" + t["id"], "section": "talents", "group": "24th Century Campaign Guide", "title": t["name"], "cost": t.get("requirement") or "", "summary": t["text"], "page": t["page"], "book": "c24", "ab": ab_of(t, "24th Century talent"), "keywords": ["talent", "24th century", (t.get("category") or "").lower()]})
for t in opt("ship_talents.json"):  # Core pp. 218 to 225, own-words summaries; a few from other books carry "book"
    other = t.get("book")  # not a book the rulebook viewer opens: the page goes in the text, with no page button
    data.append({"id": "shiptal-" + t["id"], "section": "starships", "group": "Starship talents", "title": t["name"], "cost": t.get("requirement") or "", "summary": t["text"] + (" (" + other + " p. " + str(t["page"]) + ")" if other else ""), "page": 0 if other else t["page"], "ab": ab_of(t, "Ship talent"), "keywords": ["starship talent", "ship talent"]})
# spaceframes, mission profiles, service records and their special rules (Core pp. 192 to 217) as library entries
_sf = opt("spaceframes.json") or {}
_cap = lambda k: k[:1].upper() + k[1:]
for f in _sf.get("frames") or []:
    w = ", ".join((x["name"] + (" (Strength " + str(x["strength"]) + ")" if x.get("strength") else "") if x.get("name") else None) or (x["t"] + " " + x["m"] if x["kind"] == "energy" else x["t"] + " Torpedoes" if x["kind"] == "torpedo" else "Tractor Beam (Strength " + str(x["strength"]) + ")") for x in f["weapons"])
    # facts: labelled lines and numbers, drawn by factsHtml (template.html) in place of the summary, which stays for the search
    facts = [["Systems", {_cap(k): str(v) for k, v in f["systems"].items()}], ["Departments", {_cap(k): "+" + str(v) for k, v in f["depts"].items()}], ["Weapons", w]] + [[l, ", ".join(f[k])] for l, k in (("Talents", "talents"), ("Special rules", "special"), ("Mission profiles", "profiles")) if f.get(k)]
    data.append({"id": "sf-" + f["id"], "section": "starships", "facts": facts, "about": [x for x in (f.get("about"), f.get("look"), f.get("yearNote")) if x], "group": "Spaceframes", "title": f["name"] + " class", "cost": "Launched " + str(f["year"]) + ", Scale " + str(f["scale"]),
                 "summary": "Systems: " + ", ".join(_cap(k) + " " + str(v) for k, v in f["systems"].items()) + ". Departments: " + ", ".join("+" + str(v) + " " + _cap(k) for k, v in f["depts"].items()) + ". Weapons: " + w + "." + (" Talents: " + ", ".join(f["talents"]) + "." if f["talents"] else "") + (" Special rules: " + ", ".join(f["special"]) + "." if f["special"] else "") + " Usual mission profiles: " + ", ".join(f["profiles"]) + "." + (" " + f["about"] if f.get("about") else "") + (" Looks: " + f["look"] if f.get("look") else "") + (" " + f["yearNote"] if f.get("yearNote") else "") + (" (" + f["book"] + " p. " + str(f["page"]) + ")" if f.get("book") else ""),
                 "page": 0 if f.get("book") else f["page"], "keywords": ["spaceframe", "starship class", "ship class", f["name"]] + f["traits"]})
for p in _sf.get("profiles") or []:
    data.append({"id": "mp-" + p["id"], "section": "starships", "facts": [["Departments", {_cap(k): str(v) for k, v in p["depts"].items()}], ["Pick one talent", ", ".join(p["talents"])]], "group": "Mission profiles", "title": p["name"], "cost": "+1 " + ("to any one system" if p["system"] == "any" else _cap(p["system"])),
                 "summary": "Departments: " + ", ".join(_cap(k) + " " + str(v) for k, v in p["depts"].items()) + ". Pick one talent: " + ", ".join(p["talents"]) + "." + (" (" + p["book"] + " p. " + str(p["page"]) + ")" if p.get("book") else ""), "page": 0 if p.get("book") else p["page"], "keywords": ["mission profile", "starship creation"]})
for r in _sf.get("records") or []:
    other = r.get("book")  # a Technical Manual record: the page goes in the text, with no page button (as for ship talents)
    data.append({"id": "sr-" + r["id"], "section": "starships", "group": "Service records", "title": r["name"], "cost": r["rule"], "summary": r["text"] + (" (" + other + " p. " + str(r["page"]) + ")" if other else ""), "page": 0 if other else r["page"], "keywords": ["service record", "starship creation"]})
for n, t in abil.ship_rules().items():
    data.append({"id": "sfr-" + n.lower().replace(" ", "-"), "section": "starships", "group": "Spaceframe special rules", "title": n, "cost": "", "summary": t["text"] + (" (" + t["book"] + " pp. ".replace("pp", "pp" if " " in str(t["page"]) else "p") + str(t["page"]) + ")" if t.get("book") else ""), "page": 0 if t.get("book") else t["page"], "ab": ab_of(t, "Ship special rule"), "keywords": ["spaceframe", "special rule"]})
for p in _sf.get("pods") or []:  # Game Toolkit p. 16: no page button, the page is in the text
    data.append({"id": "pod-" + p["id"], "section": "starships", "facts": [["Adds", {_cap(k): "+" + str(v) for k, v in list(p["systems"].items()) + list(p["depts"].items())}], ["Talents", " and ".join(p["talents"])]] + ([["Note", p["note"]]] if p.get("note") else []), "group": "Mission pods", "title": p["name"], "cost": " and ".join(f["name"] for f in _sf.get("frames") or [] if "Mission Pod" in f["special"]) + " classes",
                 "summary": ", ".join("+" + str(v) + " " + _cap(k) for k, v in list(p["systems"].items()) + list(p["depts"].items())) + "; talents " + " and ".join(p["talents"]) + "." + (" " + p["note"] if p.get("note") else "") + " (Game Toolkit p. 16)", "page": 0, "keywords": ["mission pod", "spaceframe", "starship creation"]})
for t in C24.get("shipTalents") or []:
    data.append({"id": "shiptal-c24-" + t["id"], "section": "starships", "group": "Starship talents (24th Century)", "title": t["name"], "cost": t.get("requirement") or "", "summary": t["text"], "page": t["page"], "book": "c24", "ab": ab_of(t, "Ship talent"), "keywords": ["starship talent", "ship talent", "24th century"]})
for t in abil.filled_file("lifepath.json")["experienceTalents"]:
    data.append({"id": "tal-" + t["id"], "section": "talents", "group": "Experience", "title": t["name"], "cost": t.get("requirement") or "", "summary": t["text"], "page": t["page"], "ab": ab_of(t, "Experience talent"), "keywords": ["talent", "lifepath"]})
for e in data:
    if e["section"] == "talents": req_split(e)
# an entry from a book the rulebook viewer doesn't open says so itself ("from"), or it would show as the Core Rulebook
for e in data:
    if e.get("npc") or e.get("ship"): continue
    if e.get("book") == "tm": e["from"] = "Technical Manual p. " + str(e["page"])
    elif not e["page"]:
        m = re.search(r"\(((?:Game Toolkit|Technical Manual) pp?\. [\d and,]+)\)$", e["summary"])
        assert m, "no page and no source: " + e["id"]
        e["from"] = m.group(1)
blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
app = (root / "vendor" / "qrcode.js").read_text().replace("</", "<\\/") + "\n" + "\n".join((root / "src" / f).read_text() for f in ["common.js", "rules.js", "abilities.js", "gear.js", "inplay.js", "terms.js", "talentfx_more.js", "talentfx.js", "awards.js", "castlib.js", "state.js", "roster.js", "tracker.js", "viewer.js", "backup.js", "ships.js", "spaceframe.js", "roller.js", "attack.js", "positions.js", "opposed.js", "direct.js", "npcrules.js", "social.js", "adventures.js", "shipfire.js", "stations.js", "aid.js", "sheetfrom.js", "gearpanel.js", "gen.js", "ask.js", "requests.js", "incoming.js", "campaign.js", "push.js", "play.js", "board.js", "guidetext.js", "guide.js", "sheetdata.js", "sheets.js", "charcode.js", "sheetview.js", "support.js", "cast.js", "develop.js", "library.js", "npcgen.js", "tags.js", "join.js", "log.js", "boot.js", "guidecard.js", "console.js"])
SF = opt("spaceframes.json")
SF["specialRules"] = {n: t["text"] for n, t in abil.ship_rules().items()}
SF["talentReq"] = {t["name"]: t.get("requirement") or "" for t in (opt("ship_talents.json") or []) + (C24.get("shipTalents") or [])}  # Core pp. 218 to 225; c24 p. 23
app = "const SPACEFRAMES = " + json.dumps(SF, ensure_ascii=False).replace("</", "<\\/") + ";\n" + app
# published adventures: own-words scene notes and page numbers (adventures.js); the book itself stays the GM's own PDF
app = "const ADVENTURES = " + json.dumps(opt("adventures.json"), ensure_ascii=False).replace("</", "<\\/") + ";\n" + app
app = "const C24_HOMEWORLDS = " + json.dumps([[e["id"], e["name"]] for e in C24.get("environments") or []]) + ";\n" + app
def parses(page, html_text):
    # every page is one script: check it parses before it ships (a lost brace stopped the GM page on 12-25)
    import subprocess, tempfile, shutil as _sh
    if not _sh.which("node"): return
    scripts = re.findall(r"<script>(.*?)</script>", html_text, re.S)
    if not scripts: return
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False) as f:
        f.write(max(scripts, key=len)); fn = f.name
    r = subprocess.run(["node", "--check", fn], capture_output=True, text=True)
    if r.returncode: raise SystemExit(page + ": the script doesn't parse:\n" + "\n".join(r.stderr.splitlines()[:6]))
def one_name_each(page, code):
    # every page is one script: a second top-level "function x" silently replaces the first, so refuse to build
    import collections
    names = re.findall(r"^(?:async )?function\s+([A-Za-z0-9_$]+)|^(?:const|let|class)\s+([A-Za-z0-9_$]+)", code, re.M)
    dup = [n for n, k in collections.Counter(a or b for a, b in names).items() if k > 1]
    if dup: raise SystemExit(page + ": declared more than once at the top level: " + ", ".join(sorted(dup)))
GEAR_JS = "const GEARLIST = " + json.dumps(opt("gearlist.json") or {"standard": {}, "items": []}, ensure_ascii=False).replace("</", "<\\/") + ";\n"  # data/gearlist.json (gear.js)
# species facts from Memory Alpha for cards and NPC filters (data/species_lore.json, approved 2026-12-25; common.js loreOf)
GEAR_JS += "const SPECIES_LORE = " + json.dumps(opt("species_lore.json") or {"species": {}}, ensure_ascii=False).replace("</", "<\\/") + ";\n"
app = GEAR_JS + app
app = "const NPC_RULES = " + json.dumps(abil.abilities()["npcRules"], ensure_ascii=False).replace("</", "<\\/") + ";\n" + app  # the Core list (pp. 349 to 352), for abilities.js and the NPC maker
one_name_each("GM page", app)
html = with_fonts((root / "src/template.html").read_text()).replace("/*DATA*/[]", blob).replace("/*APP*/", app)
(root / "dist").mkdir(exist_ok=True)
parses("GM page", html); (root / "dist/index.html").write_text(stamp(html))
print(len(data), "entries;", len(html) // 1024, "KB;", problems or "no problems")

# ---- local table server bundle: GM page plus a player page with no GM-only data
import shutil
loc = root / "local" / "public"; loc.mkdir(parents=True, exist_ok=True)
(loc / "index.html").write_text(stamp(html))
for f in ["pdf.min.js", "pdf.worker.min.js"]:
    if (root / "dist" / f).exists(): shutil.copy(root / "dist" / f, loc / f)
PSEC = ["tasks", "conflict", "starships", "gear", "species", "talents"]
# the players' wording (data/player_rules.json, checked by tools/player_text.py): "you" is the player
PTEXT = json.loads((root / "data" / "player_rules.json").read_text())
def for_player(e):
    p = PTEXT["rules"].get(e["id"])
    if not p: return e
    e = {**e, **{k: v for k, v in p.items() if k not in ("base", "cells") and v is not None}}
    for k in [k for k, v in p.items() if v is None]: e.pop(k, None)
    if p.get("cells"):
        t = json.dumps(e["table"], ensure_ascii=False)
        for old, new in p["cells"]:
            old, new = json.dumps(old, ensure_ascii=False)[1:-1], json.dumps(new, ensure_ascii=False)[1:-1]
            assert t.count(old) == 1, (e["id"], old); t = t.replace(old, new)
        e["table"] = json.loads(t)
    return e
pdata = [for_player(e) for e in data if e["section"] in PSEC]
TURN = [("On your turn", ["minor-actions", "major-actions", "attack", "combat-momentum"]), ("Any time you roll", ["task-roll", "buying-dice", "momentum-spends", "determination", "assistance"]),
        ("When you are hurt", ["stress", "injuries", "recovering-stress"]), ("At a ship station", ["standard-ship-actions", "command-actions", "comms-actions", "helm-actions", "ops-actions", "sensor-actions", "tactical-actions", "ship-momentum"])]
by = {e["id"]: e for e in pdata}; turn = []
for g, ids in TURN:
    for i in ids:
        assert i in by, i
        c = dict(by[i]); c["id"] = "turn-" + i; c["section"] = "turn"; c["group"] = g; c["dup"] = True; turn.append(c)
pdata = turn + pdata
pblob = json.dumps(pdata, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
t = with_fonts((root / "src/template.html").read_text())
def swap(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)
i = t.index('<!--SIDE-->'); j = t.index('<!--/SIDE-->', i) + len('<!--/SIDE-->')
t = t[:i] + '<div id="side"><section class="panel" id="mePanel" aria-label="My turn"><div id="me"><p class="pEmpty">Connecting to the GM screen.</p></div></section></div>' + t[j:]
i = t.index('<!--BAR-->'); j = t.index('<!--/BAR-->', i) + len('<!--/BAR-->'); t = t[:i] + t[j:]
i = t.index('<!--SCENE-->'); j = t.index('<!--/SCENE-->', i) + len('<!--/SCENE-->')
t = t[:i] + '<p id="pConn" class="pConn" role="status"></p>' + t[j:]
t = swap(t, '<button class="btn" id="askBtn">Ask</button>', '<button class="btn" id="pAsk">Ask</button>')
t = swap(t, '<button class="btn" id="undoBtn" disabled title="Undo the last change (Ctrl+Z)">Undo</button>\n', '')
t = swap(t, '<body>', '<body class="player">')
t = swap(t, 'const SECTIONS = [["tasks","Tasks"],["conflict","Conflict"],["starships","Starships"],["gear","Gear"],["npcs","NPCs"],["species","Species"],["talents","Talents"],["gm","Gamemaster"]];', 'const SECTIONS = [["turn","On your turn"],["tasks","Tasks"],["conflict","Conflict"],["starships","Starships"],["gear","Gear"],["species","Species"],["talents","Talents"]];')
t = swap(t, 'let section = "tasks", tokens = [];', 'let section = "turn", tokens = [];')
t = swap(t, 'b.textContent = "Roster, notes";', 'b.textContent = "My character";')
t = swap(t, '<title>STA 2e GM Screen</title>', '<title>STA 2e Player Screen</title>')
t = swap(t, '<h1>STA 2e GM Screen</h1>', '<h1>STA 2e Player Screen</h1>')
t = swap(t, 'placeholder="Search, or type a question and press Enter"', 'placeholder="Search rules and tables"')
t = swap(t, '</style>', '#mUp,#mDown,#tUp,#tDown,.nav.book,#saveNote,.row.ask{display:none!important}\n#dfoot{pointer-events:none;text-decoration:none;color:var(--dim)}\n' + (root / 'src/phone.css').read_text() + '</style>')
papp = "\n".join((root / "src" / f).read_text() for f in ["common.js", "rules.js", "abilities.js", "gear.js", "inplay.js", "guidetext.js", "terms.js", "talentfx_more.js", "talentfx.js", "awards.js", "sheetview.js", "charcode.js", "castlib.js", "player.js", "playercast.js"])
papp = GEAR_JS + papp
one_name_each("player page", papp)
t = t.replace("/*DATA*/[]", pblob).replace("/*APP*/", papp)
parses("player page", t); (loc / "player.html").write_text(stamp(t))
print("local bundle:", len(pdata), "player entries;", len(t) // 1024, "KB player page")

# ---- the player reference (dist/reference.html): the phone's rules, the step-by-step sheets about them, the glossary and
# the player's own character, with no server. Published as its own artifact so players can read it away from the table.
t = with_fonts((root / "src/template.html").read_text())
i = t.index('<!--SIDE-->'); j = t.index('<!--/SIDE-->', i) + len('<!--/SIDE-->')
t = t[:i] + '<div id="side"><section class="panel" id="mePanel" aria-label="My character"><div id="me"></div></section></div>' + t[j:]
i = t.index('<!--BAR-->'); j = t.index('<!--/BAR-->', i) + len('<!--/BAR-->'); t = t[:i] + t[j:]
i = t.index('<!--SCENE-->'); j = t.index('<!--/SCENE-->', i) + len('<!--/SCENE-->'); t = t[:i] + t[j:]
t = swap(t, '<button class="btn" id="askBtn">Ask</button>', '')
t = swap(t, '<button class="btn" id="undoBtn" disabled title="Undo the last change (Ctrl+Z)">Undo</button>\n', '')
t = swap(t, '<body>', '<body class="player">')
t = swap(t, 'const SECTIONS = [["tasks","Tasks"],["conflict","Conflict"],["starships","Starships"],["gear","Gear"],["npcs","NPCs"],["species","Species"],["talents","Talents"],["gm","Gamemaster"]];', 'const SECTIONS = [["turn","On your turn"],["guides","Step by step"],["tasks","Tasks"],["conflict","Conflict"],["starships","Starships"],["gear","Gear"],["species","Species"],["talents","Talents"],["words","Words"]];')
t = swap(t, 'let section = "tasks", tokens = [];', 'let section = "turn", tokens = [];')
t = swap(t, 'b.textContent = "Roster, notes";', 'b.textContent = "My character";')
t = swap(t, '<title>STA 2e GM Screen</title>', '<title>STA 2e Player Reference</title>')
t = swap(t, '<h1>STA 2e GM Screen</h1>', '<h1>STA 2e Player Reference</h1>')
t = swap(t, 'placeholder="Search, or type a question and press Enter"', 'placeholder="Search rules, guides and words"')
t = swap(t, '</style>', '#mUp,#mDown,#tUp,#tDown,.nav.book,#saveNote,.row.ask,.pools,#rollBtn,#needBtn,.rosterBtn{display:none!important}\n#dfoot{pointer-events:none;text-decoration:none;color:var(--dim)}\n' + (root / 'src/phone.css').read_text() + '</style>')
rapp = "\n".join((root / "src" / f).read_text() for f in ["common.js", "rules.js", "abilities.js", "gear.js", "inplay.js", "terms.js", "sheetview.js", "charcode.js", "sheetfrom.js", "sheetdata.js", "reference.js"])
rapp = GEAR_JS + rapp
one_name_each("player reference", rapp)
rapp = swap(rapp, "/*PGUIDES*/{}", json.dumps({i: {k: v for k, v in g.items() if k != "base"} for i, g in PTEXT["guides"].items()}, ensure_ascii=False))
t = t.replace("/*DATA*/[]", pblob).replace("/*APP*/", rapp)
parses("player reference", t); (root / "dist" / "reference.html").write_text(stamp(t))
print("player reference:", len(t) // 1024, "KB")

# ---- Lifepath character builder: one self-contained file (works offline, from a file or from the table server)
def jsstr(x): return json.dumps(x, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
lp = abil.filled_file("lifepath.json")
lp["environments"] += C24.get("environments") or []
lp["careers"] += C24.get("careers") or []
lp["careerEvents"] += [e | {"era": "after" if e["start"] > 2379 else "tng"} for e in C24.get("careerEvents") or []]
sp = []
for f, book in [("species_core.json", "core"), ("species_a.json", "species"), ("species_b.json", "species")]:
    for e in opt(f):
        er = ERA.get(e["name"]) or {}
        sp.append({k: e.get(k) for k in ("id", "name", "page", "summary", "trait", "attributes", "ability", "talents", "implants", "traits2", "also", "opens", "asks", "exp", "mixNeed", "vetAs") if k in e or k not in ("traits2", "also", "opens", "asks", "exp", "mixNeed", "vetAs")} | {"book": book, "era": er.get("era") or "tng", "eraFrom": era_from(er), "seen": seen_names(er.get("seen")), "eraNote": er.get("note") or ""})
sp.sort(key=lambda e: e["name"])
if ERA: assert not [e["name"] for e in sp if e["name"] not in ERA], [e["name"] for e in sp if e["name"] not in ERA]
tal = [{k: e.get(k) for k in ("name", "category", "requirement", "text", "page", "book")} | {"ab": ab_of(e, abil.cat_label(e.get("category")))} for e in opt("talents.json")] + [{k: e.get(k) for k in ("name", "requirement", "text", "page", "book")} | {"category": "24th Century, any character", "ab": ab_of(e, "24th Century talent")} for e in C24.get("talents") or []]  # no department in the book (c24 p. 22)
# two different talents or species abilities with one name: the pages look them up by name (src/abilities.js), so one would show the
# other's text, as the Conn talent Multi-tasking showed the Edosian's until 2027-01. The build stops on a new pair. A pair may be listed
# here once tools/names_test.py shows each with its own text on every page. The key is talentKey in src/rules.js
NAME_TWINS = {"multi tasking", "paranoia", "telepathic"}
def name_key(n): return " ".join(re.sub(r"s$", "", w) for w in re.sub(r"[^a-z]+", " ", re.sub(r"\(.*?\)", "", n.lower())).split())
by_name = {}
for who, t in [(e["name"], t) for e in sp for t in ([e["ability"]] if e.get("ability") else []) + (e.get("talents") or [])] + [(t["category"], t) for t in tal] + [("first or last steps", t) for t in lp.get("experienceTalents") or []]:
    by_name.setdefault(name_key(t["name"]), {}).setdefault(t.get("text") or t.get("effect") or "", []).append(t["name"] + " (" + who + ", p. " + str(t.get("page") or "?") + ")")
clash = {k: sum(v.values(), []) for k, v in by_name.items() if len(v) > 1 and k not in NAME_TWINS}
if clash: raise SystemExit("build stopped: different talents with one name, so a page would show the wrong one's text: " + "; ".join(" and ".join(v) for v in clash.values()))
lib = (root / "dist" / "pdf.min.js").read_text() if (root / "dist" / "pdf.min.js").exists() else ""
wrk = (root / "dist" / "pdf.worker.min.js").read_text() if (root / "dist" / "pdf.worker.min.js").exists() else ""
b = with_fonts((root / "src/builder.html").read_text())
for k, v in [("/*LIFEPATH*/{}", jsstr(lp)), ("/*SPECIES*/[]", jsstr(sp)), ("/*TALENTS*/[]", jsstr(tal))]:
    assert b.count(k) == 1, k
    b = b.replace(k, v)
bapp = "\n".join((root / "src" / f).read_text() for f in ["common.js", "rules.js", "abilities.js", "gear.js", "lifepath.js", "inplay.js", "builder.js"])
bapp = GEAR_JS + bapp
one_name_each("builder", bapp)
b = b.replace("/*APP*/", bapp.replace("</", "<\\/"))
# two builds: the single file (dist/builder.html, the PDF reader built in) and the served one (the table server's
# public/builder.html and the hosted builder, dist/builder-hosted.html): it loads pdf.min.js from beside it
assert b.count('/*PDFLIB*/""') == 1 and b.count('/*PDFWORKER*/""') == 1
one = b.replace('/*PDFLIB*/""', jsstr(lib)).replace('/*PDFWORKER*/""', jsstr(wrk))
served = b.replace('/*PDFLIB*/""', '""').replace('/*PDFWORKER*/""', '""')
parses("builder", one); parses("builder (served)", served)
(root / "dist" / "builder.html").write_text(stamp(one)); (root / "dist" / "builder-hosted.html").write_text(stamp(served)); (loc / "builder.html").write_text(stamp(served))
print("builder:", len(sp), "species,", len(tal), "talents;", len(one) // 1024, "KB single file,", len(served) // 1024, "KB served")
