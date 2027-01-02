"""The working notes stay short enough to be read and followed (2027-01-02: they had doubled in a week, and the rules in them were missed).
  python3 tools/notes_test.py
Move history to changes/ or docs/archive, don't raise a limit without asking Piper. It also checks that every file the notes name exists."""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad = []
def words(s): return len(s.split())
H = open(ROOT + "/HANDOFF.md").read(); D = open(ROOT + "/DESIGN.md").read(); S = H[H.index("## 1. "):H.index("## 2. ")]
for name, text, most in (("HANDOFF.md", H, 3400), ("HANDOFF.md section 1", S, 750), ("DESIGN.md", D, 3300)):
    print("  %s: %d words, at most %d" % (name, words(text), most))
    if words(text) > most: bad.append(name + " is too long")
for name, text in (("HANDOFF.md", H), ("DESIGN.md", D)):
    text = "\n".join(x for x in text.split("\n") if "branch" not in x)  # a line that says which branch a file is on
    for f in sorted(set(re.findall(r"(?<![\w/])((?:docs|tools|src|data|design|changes)/[\w./-]*\w\.(?:md|json|py|js|css|html|sh))", text))):
        if not os.path.exists(ROOT + "/" + f): bad.append(name + " names " + f + ", which isn't there")
# her picks: each has a state, and one that is kept names a check that is in the tests
T = "".join(open(ROOT + "/tools/" + f).read() for f in os.listdir(ROOT + "/tools") if f.endswith(("_test.py", "_test.js")) and f != "notes_test.py")
rows = [[c.strip() for c in l.strip("| \n").split("|")] for l in open(ROOT + "/docs/picks.md") if l.startswith("| ") and not l.startswith("| Pick")]; n = {}
for r in rows:
    r += [""] * (4 - len(r)); k = re.match(r"(kept|asking|changed|not checked)", r[2]); n[k and k[1]] = n.get(k and k[1], 0) + 1
    if not k: bad.append("a pick has no state: " + r[0][:50])
    if r[3] and r[3] not in T and os.path.exists(ROOT + "/tools/gm_fit_test.py"): bad.append("no test called: " + r[3])
print("  her picks: " + ", ".join("%d %s" % (n[k], k) for k in n if k))
print("NOTES " + ("FAILED: " + "; ".join(bad) if bad else "OK")); sys.exit(1 if bad else 0)
