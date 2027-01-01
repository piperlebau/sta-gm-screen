#!/usr/bin/env python3
"""Flag any run of N+ words (default 7) shared between our own-words data and a rulebook's text.
Usage: overlap_check.py data.json book.txt [N]. Only free-text fields are checked (summary, text, valueHint, traitNote, note)."""
import json, re, sys
data, book = json.load(open(sys.argv[1])), open(sys.argv[2], encoding="utf-8", errors="ignore").read()
N = int(sys.argv[3]) if len(sys.argv) > 3 else 7
norm = lambda s: re.sub(r"[^a-z0-9 ]+", " ", s.lower().replace("-\n", "").replace("’", "'").replace("'", "")).split()
bw = norm(book); grams = {" ".join(bw[i:i + N]) for i in range(len(bw) - N + 1)}
hits = []
def walk(x, path):
    if isinstance(x, dict):
        for k, v in x.items():
            if isinstance(v, str) and k in ("summary", "text", "valueHint", "traitNote", "note", "when", "effect", "cost", "explain"):
                w = norm(v)
                for i in range(len(w) - N + 1):
                    g = " ".join(w[i:i + N])
                    if g in grams: hits.append((path + "." + k, g))
            else: walk(v, path + "." + k)
    elif isinstance(x, list):
        for i, v in enumerate(x): walk(v, path + "[" + str(i) + "]")
walk(data, "")
for p, g in hits: print("SHARED", p, "::", g)
print("OVERLAP OK" if not hits else "OVERLAP FOUND: " + str(len(hits)))
sys.exit(1 if hits else 0)
