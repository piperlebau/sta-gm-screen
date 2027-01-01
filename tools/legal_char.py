"""Is this finished character legal? Written from the book's pages, on purpose without reading the builder's own rules (src/lifepath.js,
src/rules.js), so a mistake there can't hide here. Used by tools/robot_test.py on every character it finishes.
legal(sheet, draft, data) -> a list of what's wrong, each with its page. Pages are the Core Rulebook unless they say otherwise."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
AT = ["control", "daring", "fitness", "insight", "presence", "reason"]
DP = ["command", "conn", "engineering", "medicine", "science", "security"]
def load():
    j = lambda n: json.loads((ROOT / "data" / n).read_text())
    sp = {s["name"]: s for f in ("species_core.json", "species_a.json", "species_b.json") for s in j(f)}
    tal = {}
    for t in j("talents.json") + j("c24.json")["talents"]: tal.setdefault(t["name"], []).append((t, None))
    for s in sp.values():
        for t in s.get("talents") or []: tal.setdefault(t["name"], []).append((t, s["name"]))
    lp = j("lifepath.json"); c24 = j("c24.json")
    return {"species": sp, "talents": tal, "roles": {r["id"]: r for r in lp["roles"]}, "ranks": lp["ranks"], "careers": {c["id"]: c for c in lp["careers"] + c24["careers"]}}
AGAIN = {"Bold", "Cautious", "Augmented Ability", "Personal Effects"}  # "may be selected multiple times": pp. 149, 150 and 155
# talents a species ability gives free: (species, talents). p. 103; Species pp. 38 and 80; p. 101
FREE = {"Aenar": ["Telepathy"], "Deltan": ["Empathy"], "Medusan": ["Telepathy", "Telepathic Projection"]}
# a talent another rule opens without asking the GM: p. 155 with Species pp. 26 and 76 (You are a Cyborg), 55; 71 (Kwejian may select Empathy); 87 (Ocampa,
# esoteric talents); 95 (Reman, Telepathy and its projection, and Romulan talents)
ESOTERIC = ["Empathy", "Extrasensory Perception", "Psychokinesis", "Telepathic Projection", "Telepathy"]
OPEN = {"Ocampa": ESOTERIC, "Kwejian": ["Empathy"], "Reman": ["Telepathy", "Telepathic Projection"]}
TRAITS = {"Human Augment": "Augment", "Bynar": "Cyborg", "Liberated Borg": "Cyborg"}
ORIGINAL = {"Blue Orion": "Orion", "Human Augment": "Human", "Klingon QuchHa'": "Klingon", "Reman": "Romulan"}  # Species p. 8; Reman: p. 95
base = lambda n: re.sub(r"\s*\(.*\)$", "", re.sub(r"\s*#\d+$", "", n)).strip()
def who(draft, data):
    by = {s["id"]: n for n, s in data["species"].items()}
    a = [by.get((draft.get("species") or {}).get(k)) for k in ("id", "mix")]
    return [x for x in a if x]
def meets(req, ch):
    """'yes', 'gm' (the book lets the GM allow it) or 'no', for one requirement as the book prints it"""
    r = (req or "").strip()
    if not r: return "yes"
    gm = bool(re.search(r"gamemaster|GM permission", r, re.I)); out = []
    r = re.sub(r",?\s*or gamemaster's permission", "", r); r = re.sub(r";?\s*(at character creation or with GM permission|gamemaster's discretion)", "", r, flags=re.I)
    for c in [x.strip() for x in re.split(r"[;,]", r) if x.strip()]:
        out.append(any(all(one(x.strip(), ch) for x in re.split(r" and (?=[A-Z])", alt)) for alt in re.split(r" or (?=[A-Z])", c)))
    if all(out) and not (re.fullmatch(r"gamemaster's discretion", (req or "").strip(), re.I)): return "yes"
    return "gm" if gm else "no"
def one(c, ch):
    m = re.fullmatch(r"(\w+) (\d+)(\+?)", c)
    if m:
        v = ch["at"].get(m[1].lower(), ch["dp"].get(m[1].lower())); return v >= int(m[2]) if m[3] else v == int(m[2])
    low = re.sub(r"^and ", "", c.lower()); c = re.sub(r"^and ", "", c)
    if low in ("augment", "cyborg"): low += " trait"; c += " trait"
    m = re.fullmatch(r"(\w+) (\d+)(\+?)", c)
    if m: return one(c, ch)
    if low in ("main character", "main character only"): return True
    if low.startswith("supporting character only"): return False
    if low.startswith("not with "): return base(c[9:]) not in ch["have"]
    if low.endswith(" trait"):
        t = [x.replace(" trait", "").strip().lower() for x in re.split(r" or ", c)]
        return any(any(w in h.lower() for h in ch["traits"]) for w in t)
    if low.endswith(" talent"): return base(c[:-7]) in ch["have"]
    if low == "telepathy": return "Telepathy" in ch["have"]
    if low.startswith("veteran"): return ch["veteran"]
    if low.startswith("ship's counselor role"): return ch["role"] == "Ship's Counselor"
    if low in ("commanding officer", "executive officer only", "commanding officer or executive officer only"): return ch["role"] in ("Commanding Officer", "Executive Officer")
    if low == "not the commanding officer": return ch["role"] != "Commanding Officer"
    if "focus" in low: return None is None  # only people can judge whether a focus is about psychology
    if low == "orion female": return False  # the builder doesn't ask: the GM's word
    if low == "tamarian": low = "child of tama"
    if low == "borg": low = "liberated borg"
    if low == "quchha'": low = "klingon quchha'"
    return low in [s.lower() for s in ch["species"]]
def legal(sheet, draft, data):
    bad = []; at, dp = sheet["attributes"], sheet["departments"]; nov = (draft.get("exp") or {}).get("id") == "novice"; vet = (draft.get("exp") or {}).get("id") == "veteran"
    am, dm = (11, 4) if nov else (12, 5)
    if sum(at.values()) != 56: bad.append(f"attributes add up to {sum(at.values())}, not 56 (p. 132)")
    if sum(dp.values()) != 16: bad.append(f"departments add up to {sum(dp.values())}, not 16 (p. 132)")
    for o, m, w in ((at, am, "attribute"), (dp, dm, "department")):
        if max(o.values()) > m: bad.append(f"{w} above {m} (p. 132)")
        if not nov and list(o.values()).count(m) > 1: bad.append(f"two {w}s at {m} (p. 132)")
    sp = who(draft, data); names = sheet["talents"]; have = {base(n) for n in names}
    role = (data["roles"].get((draft.get("fin") or {}).get("role")) or {}).get("name", "")
    ch = {"at": at, "dp": dp, "traits": sheet["traits"] + [TRAITS[s] for s in sp if s in TRAITS], "have": have, "species": sp + [ORIGINAL[s] for s in sp if s in ORIGINAL], "veteran": vet, "role": role}
    for s in sp[:1]:
        want = data["species"][s].get("trait") or s
        own = str(((draft.get("species") or {}).get("asks") or {}).get("type") or "").strip()  # an android or a cetacean may name its own (Species pp. 10 and 30)
        if want not in sheet["traits"] and not (s in ("Android", "Cetacean") and own in sheet["traits"]): bad.append(f"the {want} trait is missing (p. 99)")
    if "Liberated Borg" in sp[:1] and len(sp) < 2: bad.append("a Liberated Borg with one species (Species p. 76)")
    if "Lanthanite" in sp[:1] and not vet: bad.append("a Lanthanite who isn't a Veteran (Species p. 74)")
    for n in FREE.get(sp[0] if sp else "", []):
        if n not in have: bad.append(f"{n} missing: the species ability gives it")
    chosen = list((draft.get("fin") or {}).get("talents") or [])
    need = 4 - (1 if nov or vet else 0)
    # a Human Augment may take one or two Augment talents besides (Species p. 55); the second extra comes with a flaw
    aug = sum(1 for n in chosen for t, _ in best(data["talents"], base(n), chosen, sp) if re.match(r"Augment( or Cyborg)? trait$", t.get("requirement") or "", re.I))
    more = min(2, aug) if sp[:1] == ["Human Augment"] else 0
    if more == 2 and len(chosen) == need + 2 and not str((draft.get("fin") or {}).get("flaw") or "").strip(): bad.append("two extra Augment talents and no flaw (Species p. 55)")
    if not need <= len(chosen) <= need + more: bad.append(f"{len(chosen)} talents chosen, not {need} (pp. 127, 128 and 132)")
    got = [base(n) for n in chosen]
    for n in set(got):
        if got.count(n) > 1 and n not in AGAIN: bad.append(f"{n} taken twice (p. 148)")
        if sp and n in FREE.get(sp[0], []): bad.append(f"{n} picked, though the species ability already gives it (p. 148)")
        for t, owner in best(data["talents"], n, chosen, sp):
            v = meets(t.get("requirement"), ch)
            if v == "gm" and any(n in OPEN.get(s, []) for s in sp): v = "yes"
            if v == "no": bad.append(f"{n} needs {t['requirement']}")
    full = [n for n in names]
    for n in full:
        if re.search(r"\(X\)$", n): bad.append(f"{n}: its choice was never made (p. 149)")
    b, c = [{re.search(r"\((.*)\)", n)[1] for n in full if n.startswith(k + " (")} for k in ("Bold", "Cautious")]
    if b & c - {"X"}: bad.append("Bold and Cautious in the same department (p. 149)")
    if len([f for f in sheet["focuses"] if str(f).strip()]) < 6: bad.append("fewer than six focuses (p. 132)")
    R = data["ranks"]; rank = sheet.get("rank") or ""
    if rank and nov and rank in R["officer"] and R["officer"].index(rank) > R["officer"].index(R["untappedMax"]["officer"]): bad.append(f"a Novice ranked {rank} (p. 127)")
    if rank and vet and rank in R["officer"] and R["officer"].index(rank) < R["officer"].index(R["veteranMin"]["officer"]): bad.append(f"a Veteran ranked only {rank} (p. 128)")
    car = (draft.get("car") or {}).get("id") or ""
    if rank in R["enlisted"] and car.startswith("sf-") and car != "sf-enlisted": bad.append(f"an officer ranked {rank} (p. 140)")
    if rank == "Cadet" and car == "sf-enlisted": bad.append("an enlisted Cadet (p. 140)")
    if rank and nov and rank in R["enlisted"] and R["enlisted"].index(rank) > R["enlisted"].index(R["untappedMax"]["enlisted"]): bad.append(f"a Novice ranked {rank} (p. 127)")
    if rank and vet and rank == "Cadet": bad.append("a Veteran ranked Cadet (p. 128)")
    return bad
def best(tal, n, chosen, sp):
    """the printed talent a picked name means: by its exact name first (two talents differ by one capital letter: pp. 158 and Species 41)"""
    for key in chosen:
        if base(key) == n:
            for k in (key, re.sub(r"\s*#\d+$", "", key)):
                if k in tal: return tal[k][:1]
    return [v[0] for k, v in tal.items() if base(k) == n][:1]
