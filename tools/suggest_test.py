"""Every suggestion and example the app offers comes from a book page, and says which (the owner, 2027-01-01: eight values
and several pastimes in the builder had been made up). Fails when a suggestion has no page, is a phrase of 15 words or more,
or isn't on that page. The page check needs the book text in /tmp/chk (sh tools/setup.sh); without it, it says so.
Directions ("A focus from your mentor's specialty") are ours to word; list them in DIRECTIONS, or the test fails."""
import glob, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
LP = json.load(open(os.path.join(ROOT, "data/lifepath.json"))); C24 = json.load(open(os.path.join(ROOT, "data/c24.json")))
DIRECTIONS = {"Hand-to-Hand Combat (or a named martial art)", "Inventor of X (optional)", "Something you took up in their memory", "X Culture (name the culture)", "A skill or technique from that culture",
              "Friend to the X (optional)", "A focus from your mentor's specialty", "Something about the injury, the recovery, or what you took up afterward", "A lasting effect, such as Prosthetic Implant (optional)"}
fails, n, checked, seen = [], 0, 0, set()
have = os.path.isdir("/tmp/chk/core")
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
def page(b, p):
    f = f"/tmp/chk/{b}/b{p}.txt"; return norm(re.sub(r"(\w)-\s*\n?\s*(\w)", r"\1\2", open(f, errors="ignore").read())) if os.path.exists(f) else ""
def need(where, text, b, p, near=0):
    global n, checked
    if text in DIRECTIONS: seen.add(text); return
    n += 1
    if not p: fails.append(f"{where}: '{text}' has no page"); return
    if len(text.split()) >= 15: fails.append(f"{where}: '{text}' is too long to quote")
    if have:
        checked += 1
        if not any(norm(text) in page(b, q) for q in range(p - near, p + near + 1)): fails.append(f"{where}: '{text}' isn't on {b} p. {p}")
for k, v in LP["examples"]["values"].items():
    if k != "page": [need("value examples, " + k, x, "core", LP["examples"]["values"]["page"]) for x in v]
if sum(len(v) for k, v in LP["examples"]["values"].items() if k != "page") > 40: fails.append("general value examples: more than 40, over half of the list on Core p. 96")
# the ones that fit a pick: never the book's whole list for it
for g in ("species", "worlds", "careers", "experience"):
    for k, e in LP["examples"][g].items():
        for x in e["list"]: need(f"value examples, {g}, {k}", x, e.get("book", "core"), e["page"])
        if len(e["list"]) > 2: fails.append(f"value examples, {g}, {k}: more than two")
for x in LP["examples"]["pastimes"]["list"]: need("pastime examples", x, "core", LP["examples"]["pastimes"]["page"])
for D, b0 in ((LP, "core"), (C24, "c24")):
    for sec in ("upbringings", "careers", "careerEvents"):
        for e in D.get(sec) or []:
            for f in (e.get("focuses") or []) + ([e["trait"]] if e.get("trait") else []): need(f"{sec}, {e['id']}", f, e.get("book", b0), e.get("page"), 1)
# a list of suggestions typed straight into the code has no page: it must come from the data
for f in sorted(glob.glob(os.path.join(ROOT, "src/*.js"))):
    for i, l in enumerate(open(f, encoding="utf-8"), 1):
        if re.search(r'\b(?:sugg|egs)\((?:"[^"]*", )?\["', l): fails.append(f"{os.path.basename(f)}:{i}: suggestions typed into the code, with no page")
for d in DIRECTIONS - seen: fails.append("DIRECTIONS lists one that is no longer used: " + d)
print("\n".join(fails)); print(f"suggestions: {n}, each with a page; {checked} found on that page" + ("" if have else " (no book text here: pages not checked)"))
print("SUGGESTIONS " + (f"FAILED: {len(fails)}" if fails else "OK")); sys.exit(1 if fails else 0)
