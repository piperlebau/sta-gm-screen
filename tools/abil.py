"""Abilities: one record each, used by every page (DESIGN.md, "The ability template").
A record has "effect" and, when they apply, "when", "more" (a list), "cost" and "note", plus its page.
Where a record lives: data/talents.json and data/ship_talents.json (talents); data/abilities.json: npcRules (the Core list,
pp. 349 to 352), shipRules (spaceframe special rules) and own (rules printed with one stat block, "in" names which).
A stat block in npcs.json, npcs_quickstart.json or ships.json only names its abilities; load() fills them in.
{they} {them} {their} {They} {Their} become you/your for a player. {X:word} becomes the number or choice in an ability's name,
or the word when there is none; {C:text} shows only when there is none.
Used by build.py and by the tests."""
import json, re, pathlib
DATA = pathlib.Path(__file__).resolve().parent.parent / "data"
FIELDS = ("when", "effect", "more", "cost", "note")
def key(s): return re.sub(r"[^a-z0-9]+", "", re.sub(r"\(.*?\)", "", str(s).lower()))
def rule_key(s): return re.sub(r"(\d+|x)$", "", re.sub(r"\(.*?\)", "", str(s).lower()).strip()).strip()
def param(name):
    m = re.search(r"\(([^)]+)\)", name) or re.search(r"\s(\d+)$", name)
    return "" if not m or m.group(1) in ("X", "system") else m.group(1)
def words(s, name="", you=True):
    x = param(name)
    for a, b in (("They", "You"), ("Their", "Your"), ("they", "you"), ("them", "you"), ("their", "your")): s = s.replace("{" + a + "}", b if you else a)
    s = re.sub(r"\{X:([^}]*)\}", lambda m: x or m.group(1), s)
    return re.sub(r"\{C:([^}]*)\}", lambda m: "" if x else m.group(1), s).strip()
def text(r, name="", you=True):
    """the whole ability on one line, for lists, answers and codes"""
    w = lambda s: words(s, name, you)
    out = [("When: " + w(r["when"]) + ".") if r.get("when") else "", ("Effect: " if r.get("when") else "") + w(r["effect"])]
    out += [w(x) for x in r.get("more") or []]
    if r.get("cost"): out.append("Cost: " + w(r["cost"]) + ".")
    if r.get("note"): out.append("Note: " + w(r["note"]))
    return " ".join(x for x in out if x)
def cat_label(cat):
    """the label a talent carries, from its category"""
    m = re.match(r"Species \((.*)\)$", cat or "")
    if m: return m.group(1) + " talent"
    return {"Augment and Cybernetic": "Augment or cybernetic talent", "24th Century Campaign Guide": "24th Century talent", "24th Century, any character": "24th Century talent"}.get(cat, (cat or "General") + " talent")
def _read(name): return json.loads((DATA / name).read_text())
def filled(r, name="", you=True):
    """a talent or rule with its text written out (talents not in the template yet already have text)"""
    return r if r.get("text") else {**r, "text": text(r, name or r["name"], you)}
def fill_all(o):
    """every record with an effect and no text gets its text, however deep it is in a file"""
    if isinstance(o, list): return [fill_all(x) for x in o]
    if not isinstance(o, dict): return o
    o = {k: fill_all(v) for k, v in o.items()}
    return {**o, "text": text(o, o.get("name", ""))} if o.get("effect") and o.get("name") and not o.get("text") else o
def filled_file(name): return fill_all(_read(name))
def abilities(): return _read("abilities.json")
def talents(): return [filled(t) for t in _read("talents.json")]
def ship_talents(): return [filled(t) for t in _read("ship_talents.json")]
def ship_rules(): return {r["name"]: filled(r, you=False) for r in abilities()["shipRules"]}
def resolve(block, ship, A, tal, stal):
    out = []
    for x in block["special"]:
        n = x["name"]
        own = [r for r in A["own"] if r["name"] == n and block["id"] in r["in"]]
        if own: r, lab = own[0], own[0].get("label") or own[0].get("only") or ("This ship only" if ship else "This NPC only")
        elif ship and key(n) in stal: r, lab = stal[key(n)], "Ship talent"
        elif ship and any(key(q["name"]) == key(n) for q in A["shipRules"]): r, lab = next(q for q in A["shipRules"] if key(q["name"]) == key(n)), "Ship special rule"
        elif not ship and key(n) in tal: r, lab = tal[key(n)], cat_label(tal[key(n)]["category"])
        elif not ship and any(rule_key(q["name"]) == rule_key(n) for q in A["npcRules"]): r, lab = next(q for q in A["npcRules"] if rule_key(q["name"]) == rule_key(n)), "Creature rule" if block.get("category") not in ("minor", "notable", "major") else "NPC rule"
        else: raise SystemExit(block["id"] + ": no record for the ability " + n)
        f = {k: [words(v, n, False) for v in r[k]] if k == "more" else words(r[k], n, False) for k in FIELDS if r.get(k)}
        if x.get("note"): f["note"] = x["note"]
        if not f.get("effect"): raise SystemExit(block["id"] + ": " + n + " isn't in the template yet")
        f = {"name": n, "label": lab, **f, "page": r["page"], **({"book": r["book"]} if r.get("book") else {})}
        f["text"] = text(f, n, False)
        out.append(f)
    return {**block, "special": out}
def _blocks(name, ship):
    A, tal, stal = abilities(), {key(t["name"]): t for t in _read("talents.json")}, {key(t["name"]): t for t in _read("ship_talents.json")}
    return [resolve(b, ship, A, tal, stal) for b in _read(name)]
def npcs(): return _blocks("npcs.json", False)
def npcs_quickstart(): return _blocks("npcs_quickstart.json", False)
def ships(): return _blocks("ships.json", True)
if __name__ == "__main__":  # everything resolved, for tools/rules_test.js
    print(json.dumps({"npcs": npcs() + npcs_quickstart(), "ships": ships(), "talents": talents(), "shipTalents": ship_talents(), "shipRules": {n: t["text"] for n, t in ship_rules().items()}, "npcRules": abilities()["npcRules"], "species": {f: filled_file(f) for f in ("species_core.json", "species_a.json", "species_b.json")}}))
