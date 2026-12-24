# Modifier registry brief (2026-12-24)

The app (/home/claude/sta-gm-screen) is a Star Trek Adventures 2e GM screen. Its most common bug: code that works out a
number (a cost, a maximum, a limit) but ignores a talent, species ability, item, role or special rule that changes it.
Your job: for each mechanic you are given, find EVERY rule in ALL the books that changes it, and say whether the app
handles it.

## Books
/tmp/chk/<book>/bN.txt = printed page N (core, species, qs, c23, c24, aa, toolkit, tm, screen, sheets).
Lookup: `python3 -I tools/lookup/lookup.py <term> --heads` lists every page a term is on. Search widely: the mechanic's
own words and synonyms (e.g. for Deadly cost: "Deadly", "lethal", "kill", "reduce the amount you add to Threat").
Include NPC special rules (Core pp. 349-352, A&A p. 20 and its NPCs), player talents (Core ch. 4, Species, c23, c24),
species abilities, roles, items, ship talents, optional rules. Read each candidate in full.

## The app
Data in data/*.json, code in src/*.js. For each rule, grep the app for its name and read the code that works out the
mechanic. Decide:
- "code": the app applies it automatically. Give where: "src/file.js:functionOrConst".
- "shown": the app shows it as a reminder or button but the GM/player applies it (talentfx.js rows, notes). Give where.
- "missing": the app neither applies nor shows it where the mechanic is worked out.
- "n/a": the app doesn't model this mechanic at all for that kind of character (say why).

## Output (one JSON array per file, write it as you go)
[{"mechanic": "deadly-cost", "name": "Killer's Instinct", "kind": "talent|ability|item|role|npc-rule|ship-talent|rule",
  "book": "core", "page": 153, "quote": "6 to 15 exact consecutive words from that page that state the change",
  "effect": "your own words, under 20 words", "handled": "code|shown|missing|n/a", "where": "src/x.js:fn", "note": ""}]
Quotes are checked by a script against the page. Every entry needs one. Also add ONE entry per mechanic with
"name": "(base rule)" giving the base rule's page and where the app computes it.
Change nothing in the repo. Reply with counts per mechanic and the "missing" ones.
