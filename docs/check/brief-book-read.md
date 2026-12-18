# Full read of a new book against the app (2026-12-09)

The owner wants every new book read in full before anything else is built, so the build can account for it. Your job: read your book(s) cover to cover and record, row by row, what the app does with each rule or piece of game content. Be accurate rather than fast: earlier today several "the app has / lacks X" claims were wrong because they came from keyword searches instead of reading the code.

## What exists
- App repo: `/home/claude/gm-screen` (Star Trek Adventures 2e: GM screen, player phones, character builder). Source `src/*.js`, data `data/*.json`. Read `HANDOFF.md` (its rules and rulings) and the top three `CHANGELOG.md` entries (all 2026-12-09) first.
- **Model to copy:** `docs/core-coverage.md`, the same job done for the Core Rulebook. Read its header (lines 1 to 20) and one range table (from line 82) and use the same columns and statuses: `| Rule | Page | Status | Where in the app | Notes |`, statuses **Automated, Tracked, Reminder, Reference, Missing, Differs, Not app material**.
- Books: `/home/claude/sta-books/`. Read with `pdftotext -raw -f N -l N FILE -` (or `-layout` for tables). Work out the book's printed-page vs PDF-page offset first and give PRINTED pages in your rows. The rulebook is `STA2e-Core-Rulebook-Updated-2025-03.pdf` (PDF page = printed + 4).
- Today's build decisions (not built yet): column F of a Claude Sheet. Read it read-only with the Claude Docs `read` tool: `ref = {"object":"node","id":"9a33a9ee-4824"}`, `container = {"kind":"project","id":"e7120cca-9f3b-4424-9611-567d15c6867d"}`, `engine = "workbook"`, `payload = {"kind":"readCells","sheet":"Approve","range":"F5:F198"}` (names of the rows: `/home/claude/check/rows.json`). If that read fails, use the CHANGELOG 2026-12-09 entries instead and say so.

## What makes a row
- One row per rule, option, or piece of usable content: each talent, species, ship / spaceframe / mission profile, ship talent, weapon or gear item, NPC or creature stat block (one row each; list its special rules in Notes), optional or alternative rule, table the GM rolls on, new action or Momentum/Threat spend.
- Setting, history, fiction and adventure prose: one "Not app material" row per section, not per paragraph. Adventures: one row per adventure, plus rows for any stat blocks or rules inside it.
- Where a book **changes or overrides a Core rule**, say so plainly in Notes and start the note with **CHANGES CORE**.
- Check "Where in the app" against the actual code and data (file and line, or the data id). "Missing" means not in the app at all; "Reference" means only in reference text.

## Report
Write ONLY your report file (path in your task). Do not edit code, data, other docs or the sheet; do not run `build.py` or the test suites (other agents share this folder); do not commit.
Structure: a header like docs/core-coverage.md's (who, date, what was read, counts table per section), the range tables, then:
1. **Summary** with counts per status.
2. **Top gaps** (the 10 most useful Missing/Differs rows for any STA 2e table).
3. **Touches today's decisions:** where the book extends or changes something in the build list (for example new gear for the Requisition dialog, new ship actions or station rules, new NPC special-rule kinds, cloaking, challenges, social conflict). One line each, with the sheet row number.
4. **Changes to Core rules** (every CHANGES CORE row, in one list).
Plain, short English (the owner has ADHD). Paraphrase the book; never quote more than 12 words, and never copy lists or tables out of the book (rule 1: no book text in the repo). Say "not checked" where you didn't check.
