#!/usr/bin/env python3
"""Find copied book text in data files: every string field (any key) that shares a run of N+ words with a book.
Usage: copy_scan.py N data.json [data.json ...]. Books: /tmp/sta/raw/*.txt (sh tools/prepare_books.sh writes them).
Reads the books in reading order (pdftotext -raw). The -layout text mixes the two columns and hides most copies.
Prints the field path and the longest shared run, in words. Exit 1 if anything is shared."""
import glob, json, re, sys
N = int(sys.argv[1])
norm = lambda s: re.sub(r"[^a-z0-9 ]+", " ", s.lower().replace("-\n", "").replace("’", "'").replace("'", "")).split()
books = sorted(glob.glob("/tmp/sta/raw/*.txt"))
if not books: sys.exit("No books in /tmp/sta/raw: run sh tools/prepare_books.sh")
grams = set()
for b in books:
    w = norm(open(b, encoding="utf-8", errors="ignore").read()); grams |= {" ".join(w[i:i + N]) for i in range(len(w) - N + 1)}
found = 0
def walk(x, p):
    global found
    if isinstance(x, dict):
        for k, v in x.items(): walk(v, p + "." + k)
    elif isinstance(x, list):
        for i, v in enumerate(x): walk(v, p + "[" + str(i) + "]")
    elif isinstance(x, str):
        w = norm(x); hit = {i for i in range(len(w) - N + 1) if " ".join(w[i:i + N]) in grams}
        if hit:
            best = run = 0
            for j in range(len(w) - N + 1): run = run + 1 if j in hit else 0; best = max(best, run)
            print(f"{p}\t{best + N - 1}"); found += 1
for f in sys.argv[2:]: walk(json.load(open(f)), f)
print("COPY SCAN OK" if not found else "SHARED FIELDS: " + str(found))
sys.exit(1 if found else 0)
