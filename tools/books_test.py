"""The books suite (2026-12-24): keeps the rule registers honest. Fails on a broken register; warns on work to do.
- docs/rules/rulings.json: ids unique; every replaced ruling names one that exists; every code or data file named in
  "where" exists, and a name given after it (e.g. "rules.js cloakMod") is in that file.
- docs/rules/book-issues.json: every ruling it links to exists. Open issues are listed (calls for the owner).
- docs/rules/modifiers.json: every entry has a status; "code" and "shown" entries point at a file and name that exist.
  Missing ones are listed, not failed (they are the backlog); an entry with no status fails.
- Book labels: entries from the Species Sourcebook, Quickstart and 24th Century guide say their book (no label = Core).
- Copy check: no data field shares a run of 24 words with the books (tools/copy_scan.py; skipped with a warning when
  the books aren't prepared in /tmp/sta/raw).
- Page citations: every data entry's cited page has its name on it (tools/lookup/page_check.py; accepted cases in
  docs/rules/page-exceptions.json).
- Player wording (tools/player_text.py): each player version was written from the current GM version, and says "you" for the player.
- Verified stamps (tools/recheck/stamps.py): rule text changed since its last book check is listed as a warning.
"""
import glob, json, os, re, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
fails, warns = [], []
J = lambda p: json.load(open(os.path.join(ROOT, p)))
def check_where(tag, where):
    for m in re.finditer(r"([\w-]+\.(?:json|js))(?::\d+)?(?:[: ]([A-Za-z_][\w]*))?", where or ""):
        f, name = m.group(1), m.group(2)
        p = os.path.join(ROOT, "src" if f.endswith(".js") else "data", f)
        if not os.path.exists(p): fails.append(f"{tag}: {f} doesn't exist"); continue
        if name and name not in ("and", "or", "the", "too", "comments", "fn") and not re.search(r"\b" + re.escape(name) + r"\b", open(p).read()):
            fails.append(f"{tag}: '{name}' not found in {f}")
R = J("docs/rules/rulings.json")["rulings"]; ids = [r["id"] for r in R]
if len(ids) != len(set(ids)): fails.append("rulings: duplicate ids")
for r in R:
    if r["status"] not in ("active", "replaced", "pending"): fails.append(f"{r['id']}: bad status")
    if r["status"] == "replaced" and r["replaced_by"] not in ids: fails.append(f"{r['id']}: replaced_by {r['replaced_by']} missing")
    if r["status"] == "active": check_where(r["id"], r["where"])
# comments, text and tests still citing a replaced ruling (its stale_markers), unless the line says it was replaced
import glob as _g
for r in R:
    for mk in r.get("stale_markers", []):
        for f in _g.glob(os.path.join(ROOT, "src", "*.js")) + _g.glob(os.path.join(ROOT, "data", "*.json")) + _g.glob(os.path.join(ROOT, "tools", "*_test.*")):
            for n, l in enumerate(open(f, errors="ignore"), 1):
                if mk.lower() in l.lower() and not re.search(r"replac", l, re.I):
                    fails.append(f"{os.path.relpath(f, ROOT)}:{n} cites replaced ruling {r['id']} ('{mk}')")
I = J("docs/rules/book-issues.json")["issues"]
for i in I:
    if i["ruling"] != "open" and i["ruling"] not in ids: fails.append(f"{i['id']}: links to missing ruling {i['ruling']}")
# our own ruling numbers (R122) are for the files, never for a screen (12-31). Comments in the code may name them;
# species_era.json's note is for build.py
for f in sorted(_g.glob(os.path.join(ROOT, "src", "*.js")) + _g.glob(os.path.join(ROOT, "data", "*.json"))):
    if f.endswith("species_era.json"): continue
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        code = re.split(r"(?:^|\s)//(?:\s|$)", line)[0] if f.endswith(".js") else line
        if re.search(r"\brulings? R\d+", code): fails.append(f"{os.path.relpath(f, ROOT)}:{n} shows a ruling number on screen")
open_issues = [i["id"] for i in I if i["ruling"] == "open"]
if open_issues: warns.append(f"{len(open_issues)} open book issues (calls for the owner): " + ", ".join(open_issues))
pend = [r["id"] for r in R if r["status"] == "pending"]
if pend: warns.append("pending rulings: " + ", ".join(pend))
mp = os.path.join(ROOT, "docs/rules/modifiers.json")
if os.path.exists(mp):
    M = json.load(open(mp))["modifiers"]; miss = 0
    for k, e in enumerate(M):
        tag = f"modifier {e.get('mechanic')}/{e.get('name')}"
        h = e.get("handled")
        if h not in ("code", "shown", "missing", "n/a", "gm"): fails.append(f"{tag}: no status"); continue
        if h in ("code", "shown"): check_where(tag, e.get("where"))
        if h == "missing": miss += 1
    if miss: warns.append(f"{miss} modifiers not handled yet (docs/rules/modifiers.json, handled: missing)")
    # stale "missing": the code already names the rule (a talent row, or a hasTalent/hasSpecial check), so check it and
    # update the register (12-25: 26 entries marked missing were built)
    code = "".join(open(f, errors="ignore").read() for f in glob.glob(os.path.join(ROOT, "src", "*.js")))
    named = set(re.findall(r'\bn: "([^"]+)"', code)) | set(re.findall(r'(?:hasTalent|hasSpecial)\([^,]+, "([^"]+)"\)', code))
    key = lambda x: re.sub(r"[^a-z0-9]", "", re.sub(r"\(.*?\)", "", x.lower()))
    named = {key(x) for x in named}
    stale = [e["name"] for e in M if e.get("handled") == "missing" and not e.get("checked") and key(e.get("name", "")) in named]
    if stale: warns.append(f"{len(stale)} modifiers marked missing that the code names (check, then update the register): " + "; ".join(stale[:12]))
# book names (12-25: "Continuing Mission 2024" crept in for the 24th Century Campaign Guide): any "... Campaign Guide",
# "... Sourcebook", "... Rulebook", "... Toolkit" or "... Manual" in src/ and data/ must be one of these, and a few wrong
# names are refused outright
BOOK_NAMES = {"Core Rulebook", "Species Sourcebook", "Quickstart Guide", "23rd Century Campaign Guide", "24th Century Campaign Guide",
              "Allies and Adversaries", "Game Toolkit", "Technical Manual", "Throw Out the Manual"}
WRONG = re.compile(r"Continuing Mission|Allies (?:&|and) Adversaries Sourcebook|24th Century Crew Guide", re.I)
for f in sorted(glob.glob(os.path.join(ROOT, "src", "*.js")) + glob.glob(os.path.join(ROOT, "data", "*.json"))):
    for n, l in enumerate(open(f, errors="ignore"), 1):
        if WRONG.search(l): fails.append(f"{os.path.relpath(f, ROOT)}:{n}: wrong book name: {WRONG.search(l).group(0)}")
        for m in re.finditer(r"\b((?:\d+(?:st|nd|rd|th) Century |Species |Core |Game |Technical |Quickstart )?(?:Campaign Guide|Sourcebook|Rulebook|Toolkit|Manual))\b", l):
            nm = m.group(1)
            if nm in ("Campaign Guide", "Sourcebook", "Rulebook", "Toolkit", "Manual"): continue  # a bare word, not a title
            if nm not in BOOK_NAMES: fails.append(f"{os.path.relpath(f, ROOT)}:{n}: unknown book name: {nm}")
# book labels: an entry with no "book" is read as the Core everywhere, so entries from other books must say theirs
for f, b in (("species_a", "species"), ("species_b", "species"), ("npcs_quickstart", "qs"), ("c24", "c24")):
    def walk(x, path):
        if isinstance(x, dict):
            if isinstance(x.get("page"), int) and x["page"] > 0 and x.get("book") not in (b,):
                fails.append(f"{path}: page {x['page']} without book \"{b}\"")
            for k, v in x.items(): walk(v, f"{path}.{k}")
        elif isinstance(x, list):
            for i, v in enumerate(x): walk(v, f"{path}[{i}]")
    walk(J(f"data/{f}.json"), f + ".json")
if os.path.isdir("/tmp/sta/raw"):
    import glob
    r = subprocess.run(["python3", "-I", "tools/copy_scan.py", "24"] + sorted(glob.glob(os.path.join(ROOT, "data", "*.json"))), cwd=ROOT, capture_output=True, text=True)
    if r.returncode: fails.append("copy check: " + r.stdout.strip()[-400:])
else: warns.append("copy check skipped: books not prepared (sh tools/setup.sh)")
if os.path.isdir("/tmp/chk/core"):
    r = subprocess.run(["python3", "-I", "tools/lookup/page_check.py"], cwd=ROOT, capture_output=True, text=True)
    if r.returncode: fails.append("page citations: " + r.stdout.strip()[-600:])
else: warns.append("page check skipped: page files not prepared (sh tools/setup.sh)")
r = subprocess.run([sys.executable, "tools/player_text.py"], cwd=ROOT, capture_output=True, text=True)  # the players' wording keeps up with the GM's
if r.returncode: fails.append("player text: " + (r.stdout.strip() or r.stderr.strip())[-600:])
r = subprocess.run(["python3", "-I", "tools/recheck/stamps.py", "changed"], cwd=ROOT, capture_output=True, text=True)
for l in r.stdout.splitlines():
    if "changed since" in l and not re.search(r"\b0 changed since", l): warns.append("since the last book check: " + l.strip())
# a rule noted as not enforced, checked, tracked or automated needs a decision (docs/rules/limits.json), so none is left in a file unseen:
# the builder's locks on talents sat in docs/core-coverage.md for a month (2027-01). Fix it, or ask the owner; don't only write it down
LIM = J("docs/rules/limits.json")["rules"]; have = {(x["rule"], x["page"]) for x in LIM}; seen = set()
NOT_DONE = re.compile(r"not enforced|not checked|isn't enforced|isn't checked|not tracked|not automated|nothing checks|see notes|no check", re.I)
for n, l in enumerate(open(os.path.join(ROOT, "docs/core-coverage.md"), encoding="utf8"), 1):
    l = l.rstrip("\n")
    if n <= 60 or not NOT_DONE.search(l) or not (l.startswith("|") or re.match(r"\d+\. ", l)): continue
    c = [x.strip() for x in l.strip("|").split("|")] if l.startswith("|") else [re.sub(r"\s+", " ", l)[:110], ""]
    k = (c[0], c[1] if len(c) > 1 else ""); seen.add(k)
    if k not in have: fails.append(f"docs/core-coverage.md:{n}: no decision in docs/rules/limits.json for: {k[0][:90]}")
for k in have - seen: fails.append("limits.json: no such row in docs/core-coverage.md: " + k[0][:90])
SRC_ALL = "".join(open(os.path.join(ROOT, "src", f), encoding="utf8").read() for f in os.listdir(os.path.join(ROOT, "src")) if f.endswith(".js"))
for x in LIM:
    if x["now"] not in ("built", "said", "yours", "ask") or not x["note"]: fails.append("limits.json: no decision for " + x["rule"][:90])
    if x["now"] == "ask" and "?" not in x["note"]: fails.append("limits.json: an ask needs the question: " + x["rule"][:90])
    for f in re.findall(r"\b([a-z]+\.js)\b", x["note"]):
        if not os.path.exists(os.path.join(ROOT, "src", f)): fails.append(f"limits.json: {f} doesn't exist ({x['rule'][:60]})")
    for w in re.findall(r"\b(?:[a-z]+[A-Z]\w*|[A-Z]+_[A-Z]+)\b", x["note"]):
        if w not in SRC_ALL: fails.append(f"limits.json: '{w}' is not in src ({x['rule'][:60]})")
ask = [x for x in LIM if x["now"] == "ask"]
if ask: warns.append(f"{len(ask)} rules wait for the owner's answer: " + "; ".join(x["rule"][:50] for x in ask))
for w in warns: print("  warn:", w)
for f in fails: print("  FAIL:", f)
print(f"BOOKS {'OK' if not fails else 'FAILED'}: {len(R)} rulings, {len(I)} book issues, {len(fails)} failures, {len(warns)} warnings")
sys.exit(1 if fails else 0)
