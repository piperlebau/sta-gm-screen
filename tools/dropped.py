"""What an ability's wording may have left out: each record beside its book passage, with the numbers, limits and condition
words that are in the book and not in ours. A prompt to look, not a verdict. Needs the page texts (tools/lookup).
python3 tools/dropped.py page.py   (page.py "core|152" prints a page's text)"""
import sys, re, subprocess, functools
import abil
MARK = {"once": r"\bonce\b|\bfirst\b", "minimum": r"\bminimum\b|\bat least\b", "maximum": r"\bmaximum\b|\bup to\b|\bmost\b", "until": r"\buntil\b|\bfor the (rest|remainder)\b", "unless": r"\bunless\b|\bexcept\b|\bother than\b", "immediate": r"\bimmediate", "repeatable": r"\brepeatable\b",
        "only": r"\bonly\b", "cannot": r"\bcan(no|')t\b|\bnever\b|\bnot\b", "succeed": r"\bsucce(ss|ed)", "scene": r"\bscene\b", "adventure": r"\badventure\b|\bmission\b", "round": r"\bround\b", "turn": r"\bturn\b", "combat": r"\bcombat\b|\bfight\b", "gm decides": r"\bgamemaster|\bGM\b|\byou (can )?(decide|rule)|\bdiscretion", "trait": r"\btrait\b",
        "threat": r"\bthreat\b", "momentum": r"\bmomentum\b", "complication": r"\bcomplication", "assist": r"\bassist", "double": r"\bdouble|\btwice|\bhal(f|ved)", "additional": r"\badditional\b|\bextra\b|\bmore\b|\bbonus\b|\+\d"}
NUM = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "ten": "10"}
@functools.lru_cache(None)
def page(k): return re.sub(r"\s+", " ", subprocess.run(["python3", sys.argv[1], k], capture_output=True, text=True).stdout).replace("’", "'")
def passage(book, pg, name):
    t = page(f"{book}|{pg}") + " " + page(f"{book}|{pg+1}"); n = re.sub(r"\s*\(.*?\)| X$", "", name)
    at = [m.start() for m in re.finditer(re.escape(n), t, re.I)]
    if not at: return ""
    best = max(at, key=lambda i: bool(re.match(re.escape(n) + r"[^a-z]{0,12}(\(|REQ|:|[A-Z])", t[i:i + len(n) + 20], re.I)) * 2 + (t[i:i + len(n)].isupper()))
    s = t[best:best + 1100]
    e = re.search(r"(?<=[.!)]) (§ |: \. |[A-Z][A-Z'/ -]{7,}(?=[A-Z ]))", s[len(n) + 30:])
    return s[:len(n) + 30 + e.start()] if e else s[:800]
def nums(s): return set(re.findall(r"\d+", re.sub(r"\b(" + "|".join(NUM) + r")\b", lambda m: NUM[m.group(1).lower()], s, flags=re.I)))
A = abil.abilities(); B = {"Game Toolkit": "toolkit", "Quickstart Guide": "qs"}
rec = [("rule", r) for r in A["npcRules"]] + [("ship rule", r) for r in A["shipRules"]] + [("own", r) for r in A["own"]] + [("talent", r) for f in ("talents.json", "ship_talents.json") for r in abil._read(f) if r.get("effect")]
n = 0
for k, r in rec:
    pg = int(re.match(r"\d+", str(r["page"])).group()); bk = passage(B.get(r.get("book"), r.get("book") or "core"), pg, r["name"]); ours = abil.text(r, r["name"])
    if not bk: print(f"\n## {k} {r['name']} p. {pg}: PASSAGE NOT FOUND\n   ours: {ours}"); n += 1; continue
    miss = [m for m, x in MARK.items() if re.search(x, bk, re.I) and not re.search(x, ours, re.I)]; nm = sorted(nums(re.sub(r"(page|p\.) ?\d+", "", bk)) - nums(ours))
    if miss or nm: n += 1; print(f"\n## {k} {r['name']} p. {pg}: {', '.join(miss)} {nm or ''}\n   book: {bk}\n   ours: {ours}")
print(f"\n{n} of {len(rec)} to look at")
