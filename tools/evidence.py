#!/usr/bin/env python3
"""Evidence pack for a rules question, gathered before asking the owner (her standard, 12-25: check every book, the
rulings and the web before a question reaches her).

    python3 -I tools/evidence.py "Tactical Countermeasures" ["Modulate Shields" ...] [--lines 12]

For each term it prints:
  1. every book page that mentions it (from the page text in /tmp/chk; index and contents pages skipped), with the
     lines around each mention, so the whole rule and its cross-references are read, not one sentence;
  2. rulings (docs/rules/rulings.json) and book issues (docs/rules/book-issues.json) that mention it;
  3. rule modifiers (docs/rules/modifiers.json) and CHANGELOG lines that mention it;
  4. where the app's code names it (src/, data/).
Then do a web search (forums, reviews, fan sites) yourself and add what it finds to the question.

Book text is printed to the terminal only: never paste it into the repo (rule 1). Quote under 15 words to the owner.
"""
import glob, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BOOKS = ["core", "species", "qs", "c23", "c24", "aa", "toolkit", "tm", "screen", "sheets"]
NAMES = {"core": "Core Rulebook", "species": "Species Sourcebook", "qs": "Quickstart Guide", "c23": "23rd Century Campaign Guide",
         "c24": "24th Century Campaign Guide", "aa": "Allies and Adversaries", "toolkit": "Game Toolkit", "tm": "Technical Manual",
         "screen": "GM Screen", "sheets": "Character sheets"}
args = sys.argv[1:]
span = 12
if "--lines" in args:
    k = args.index("--lines"); span = int(args[k + 1]); del args[k:k + 2]
terms = [a for a in args if not a.startswith("--")]
if not terms: sys.exit(__doc__)


def norm(t):
    return re.sub(r"\s+", " ", t.lower().replace("\u00ad", "").replace("’", "'"))


def is_index(text):
    # contents and index pages: many lines ending in page numbers or dot leaders
    lines = [l for l in text.splitlines() if l.strip()]
    tail = sum(1 for l in lines if re.search(r"(_{3,}|\.{4,}|\s)\d{1,3}\s*$", l))
    return lines and tail / len(lines) > 0.35


def book_hits(term):
    out, q = [], norm(term)
    if not os.path.isdir("/tmp/chk"):
        return ["(no book text in /tmp/chk: run tools/prepare_books.sh first)"]
    for b in BOOKS:
        files = sorted(glob.glob(f"/tmp/chk/{b}/b*.txt"), key=lambda f: int(re.search(r"b(\d+)\.txt$", f).group(1)))
        for f in files:
            text = open(f, errors="ignore").read()
            if q not in norm(text) or is_index(text):
                continue
            lines = text.splitlines()
            page = int(re.search(r"b(\d+)\.txt$", f).group(1))
            shown = set()
            for i, l in enumerate(lines):
                if q in norm(" ".join(lines[max(0, i - 1):i + 1])) and i not in shown:
                    a, z = max(0, i - 3), min(len(lines), i + span)
                    shown.update(range(a, z))
                    out.append(f"--- {NAMES[b]} p. {page}, lines {a + 1} to {z}\n" + "\n".join(lines[a:z]))
    return out or ["(not found in any book)"]


def json_hits(path, term, keys):
    try:
        d = json.load(open(os.path.join(ROOT, path)))
    except FileNotFoundError:
        return []
    rows = d.get(keys[0], d) if isinstance(d, dict) else d
    q = norm(term)
    return [r for r in rows if isinstance(r, dict) and q in norm(json.dumps(r, ensure_ascii=False))]


def grep(term, dirs, exts):
    q, out = norm(term), []
    for d in dirs:
        for f in sorted(glob.glob(os.path.join(ROOT, d, "*"))):
            if not f.endswith(exts): continue
            for n, l in enumerate(open(f, errors="ignore"), 1):
                if q in norm(l): out.append(f"{os.path.relpath(f, ROOT)}:{n}: {l.strip()[:150]}")
    return out


for t in terms:
    print("=" * 100 + f"\nEVIDENCE: {t}\n" + "=" * 100)
    print("\n## 1. The books (read every mention in full)\n")
    for h in book_hits(t): print(h + "\n")
    print("## 2. Rulings and book issues\n")
    for r in json_hits("docs/rules/rulings.json", t, ["rulings"]):
        print(f"{r.get('id')} ({r.get('by')}, {r.get('status')}): {r.get('topic')}: {r.get('ruling')}")
    for r in json_hits("docs/rules/book-issues.json", t, ["issues"]):
        print(f"book issue {r.get('id', '')}: {json.dumps(r, ensure_ascii=False)[:300]}")
    print("\n## 3. Rule modifiers and CHANGELOG\n")
    for r in json_hits("docs/rules/modifiers.json", t, ["modifiers"]):
        print(f"modifier: {r.get('name')} ({r.get('book')} p. {r.get('page')}), {r.get('handled')}: {r.get('effect')}  [{r.get('where', '')}]")
    for h in grep(t, ["."], ("CHANGELOG.md",))[:15]: print(h)
    print("\n## 4. The app's code and data\n")
    for h in grep(t, ["src", "data"], (".js", ".json", ".html"))[:25]: print(h)
    print("\n## 5. Now search the web (forums, reviews, fan wikis) and note what it says, or that it says nothing.\n")
