# Per-page book text for checks (never shipped, never committed): /tmp/chk/<key>/bN.txt, N = the printed page number,
# plus whole-book.txt. Reading-order text (pdftotext -raw). The printed number is found from the page's own number line;
# the offset (PDF page - printed page) is the most common one in the book. Books without page numbers keep PDF numbers.
# Usage: python3 -I tools/lookup/prepare_pages.py [key ...]   (books from /home/claude/sta-books)
import collections, os, re, subprocess, sys
BOOKS = {
    "core": "STA2e-Core-Rulebook-Updated-2025-03.pdf", "species": "990143154-STA-2e-Species-Sourcebook-Digital-v1-0-2.pdf",
    "qs": "STA-2e-Quickstart-Guide-v1-1-1.pdf", "c23": "STA2e-23rd-Century-Campaign-Guide.pdf",
    "c24": "STA2e-24th-Century-Campaign-Guide-v1-0-1.pdf", "aa": "STA2e-Allies-and-Adversaries.pdf",
    "toolkit": "STA2e-Game-Toolkit-Updated.pdf", "tm": "STA2e-Technical-Manual.pdf",
    "screen": "STA2e-Game-Screen.pdf", "sheets": "STA2e-Reference-Sheets.pdf",
}
SRC = "/home/claude/sta-books"
# books whose pages carry no number line the text keeps: the offset found from the book's own index (12-26: Allies and
# Adversaries' index puts the Gorn Hegemony at p. 60, which is PDF page 64; 55 of 60 index entries sit 4 pages on)
KNOWN = {"aa": 4}
def pages(pdf):
    out = subprocess.run(["pdftotext", "-raw", pdf, "-"], capture_output=True, text=True).stdout
    return out.split("\f")
def printed(t):
    lines = [l.strip() for l in t.splitlines() if l.strip()]
    for l in lines[:4] + lines[-4:]:
        if re.fullmatch(r"\d{1,3}", l): return int(l)
    return None
def run(key):
    pg = pages(os.path.join(SRC, BOOKS[key]))
    offs = collections.Counter(i - printed(t) for i, t in enumerate(pg, 1) if printed(t) is not None)
    off = offs.most_common(1)[0][0] if offs and offs.most_common(1)[0][1] >= 5 else KNOWN.get(key, 0)
    d = f"/tmp/chk/{key}"; os.makedirs(d, exist_ok=True)
    for i, t in enumerate(pg, 1):
        n = i - off
        if n >= 1 and t.strip(): open(f"{d}/b{n}.txt", "w").write(t)
    open(f"{d}/whole-book.txt", "w").write("\n".join(pg))
    print(key, "pages", len(pg), "offset", off, "(seen", offs.most_common(1)[0][1] if offs else 0, "times)")
for k in sys.argv[1:] or BOOKS: run(k)
