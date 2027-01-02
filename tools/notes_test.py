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
print("NOTES " + ("FAILED: " + "; ".join(bad) if bad else "OK")); sys.exit(1 if bad else 0)
