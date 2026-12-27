#!/usr/bin/env python3
"""Check page citations in code comments against the book page text in /tmp/chk (12-27, task 67).

    python3 -I tools/cite_check.py [--all] [--json out.json]

For each "p. N" / "pp. N and M" / "pp. N-M" in a // or # comment in src/, local/ and build.py it works out the book
(named in the comment, else Core Rulebook), pulls the comment's key terms (capitalised phrases and game words), and
looks for them on the cited page(s).
  ok    a key term is on the cited page
  near  no key term on the cited page, but one is within 3 pages (likely an off-by-one or wrong page)
  far   key terms found nowhere near (wrong book, or a page to read by hand)
  none  no key terms to test (read by hand)
Only near/far/none are printed unless --all. Prints no book text (rule 1).
"""
import glob, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BOOKS = [  # (pattern, folder); first match nearest before the page wins
    (r"species sourcebook|species book|\bspecies,? pp?\.|\bss\b", "species"),
    (r"allies (and|&) adversaries|\ba&a\b|\baa\b", "aa"),
    (r"game toolkit|toolkit", "toolkit"),
    (r"23rd century|23rd c|c23", "c23"),
    (r"24th century|24th c|c24", "c24"),
    (r"technical manual|tech manual|\btm\b", "tm"),
    (r"quickstart|quick start", "qs"),
    (r"gm screen,? pp?\\.", "screen"),
    (r"core rulebook|core rules|\bcore\b", "core"),
]
STOP = set("""the a an and or of to in on at for by with from as is are be it its this that these those not no if then
else when while each every all any one two three four five six per up down out into over under after before only also
can may must will would should could do does did has have had was were than more most less least new old same other
which who what where how why use used uses using book page pages see note notes rule rules here there they them their
we our you your he she his her him i me my mine yes true false null undefined return const let var function""".split())
GAME = re.compile(r"\b(momentum|threat|determination|stress|injur\w*|defeat\w*|complication\w*|difficulty|focus\w*|"
                  r"talent\w*|value\w*|trait\w*|attribute\w*|discipline\w*|assist\w*|extended task\w*|breakthrough\w*|"
                  r"shields?|breach\w*|power|scale|impact|resistance|severity|stun|deadly|reputation|milestone\w*|"
                  r"advancement|fatigue\w*|trauma\w*|scars?|squads?|casualt\w*|weapon\w*|torpedo\w*|phaser\w*|"
                  r"cover|minor action\w*|major action\w*|turn\w*|round\w*|initiative|scene\w*|mission\w*|"
                  r"species|career\w*|environment\w*|upbringing\w*|spaceframe\w*|mission profile\w*|refit\w*|"
                  r"supporting character\w*|npc\w*|minor|notable|major|opposed|social|persuade|intimidat\w*|"
                  r"deceiv\w*|negotiat\w*|requisition\w*|opportunity cost|potency|potent|escalation|"
                  r"warp|impulse|thrusters|sensors|comms|structure|engines|computers|weapons|crew|"
                  r"control|daring|fitness|insight|presence|reason|command|conn|engineering|security|medicine|science)\b", re.I)
CITE = re.compile(r"\bpp?\.\s*(\d+)((?:\s*(?:-|–|to|and|,|&)\s*\d+)*)")


def page_text(book, n):
    f = f"/tmp/chk/{book}/b{n}.txt"
    return open(f, errors="ignore").read().lower() if os.path.exists(f) else None


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", s.lower())


def terms(comment):
    c = CITE.sub(" ", comment)
    for pat, _ in BOOKS:
        c = re.sub(pat, " ", c, flags=re.I)
    t = set()
    for m in re.finditer(r'"([^"]{3,40})"', c):
        t.add(m.group(1).lower())
    for m in re.finditer(r"\b([A-Z][a-z'’]+(?:[ -](?:of |the |and )?[A-Z][a-z'’]+)*)", c):
        w = m.group(1).lower()
        if w not in STOP and len(w) > 3:
            t.add(w)
    for m in GAME.finditer(c):
        t.add(m.group(0).lower())
    return {x for x in t if x not in STOP and not re.fullmatch(r"r\d+|b\d+", x)}


def pages(m):
    first = int(m.group(1))
    out = [first]
    rest = m.group(2)
    nums = [int(x) for x in re.findall(r"\d+", rest)]
    if nums and re.match(r"\s*(-|–|to)", rest) and len(nums) == 1 and nums[0] > first and nums[0] - first < 15:
        out = list(range(first, nums[0] + 1))
    else:
        out += nums
    return out


def book_for(comment, pos, default):
    best, at = default, -1
    for pat, b in BOOKS:
        for m in re.finditer(pat, comment[:pos + 1], re.I):
            if m.start() > at:
                best, at = b, m.start()
    return best


def comments(path):
    js = path.endswith(".js") or path.endswith(".html")
    for i, line in enumerate(open(path, errors="ignore"), 1):
        if js:
            k = line.find("//")
            while k > 0 and line[k - 1] == ":":  # skip URLs
                k = line.find("//", k + 2)
            if k >= 0:
                yield i, line[k + 2:].strip(), line[:k]
            elif line.strip().startswith("*"):
                yield i, line.strip().lstrip("*").strip(), ""
        else:
            k = line.find("#")
            if k >= 0:
                yield i, line[k + 1:].strip(), line[:k]


def main():
    show_all = "--all" in sys.argv
    out_json = sys.argv[sys.argv.index("--json") + 1] if "--json" in sys.argv else None
    if not os.path.isdir("/tmp/chk/core"):
        print("no book text in /tmp/chk: run tools/prepare_books.sh first")
        return 0
    files = sorted(glob.glob(os.path.join(ROOT, "src", "*.js")) + glob.glob(os.path.join(ROOT, "local", "*.js")) +
                   [os.path.join(ROOT, "build.py")])
    rows, counts = [], {}
    for f in files:
        rel = os.path.relpath(f, ROOT)
        carry, prev = "core", -1
        for ln, c, code in comments(f):
            if ln != prev + 1:
                carry = "core"  # a book named earlier in the same comment block carries on to its next lines
            prev = ln
            named = book_for(c, len(c), None)
            if named and not CITE.search(c):
                carry = named
            for m in CITE.finditer(c):
                b = book_for(c, m.start() + 4, carry)
                ps = pages(m)
                ts = terms(c) | {q.lower() for q in re.findall(r'"([A-Z][^"]{3,40})"', code)}  # a talent named in the code
                texts = {p: page_text(b, p) for p in ps}
                if not ts:
                    v = "none"
                elif all(t is None for t in texts.values()):
                    v = "far"
                else:
                    hit = [t for t in ts if any(x and norm(t) in norm(x) for x in texts.values())]
                    if hit:
                        v = "ok"
                    else:
                        near = []
                        for d in (-3, -2, -1, 1, 2, 3):
                            for p in ps:
                                x = page_text(b, p + d)
                                if x and any(norm(t) in norm(x) for t in ts):
                                    near.append(p + d)
                        v = "near" if near else "far"
                counts[v] = counts.get(v, 0) + 1
                r = {"file": rel, "line": ln, "book": b, "pages": ps, "v": v, "terms": sorted(ts)[:8], "comment": c[:200]}
                rows.append(r)
                carry = b
                if show_all or v != "ok":
                    print(f"{v:5} {rel}:{ln} {b} p.{','.join(map(str, ps))}  {c[:150]}")
    print("\n" + ", ".join(f"{k} {n}" for k, n in sorted(counts.items())) + f", total {len(rows)}")
    if out_json:
        json.dump(rows, open(out_json, "w"), indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
