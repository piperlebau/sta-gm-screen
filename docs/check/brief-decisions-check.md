# Fresh check of the owner's build decisions (2026-12-09)

You are an independent checker. You did NOT write these decisions. Your job is to find mistakes before anything is built. Be skeptical: the person who prepared them made several factual mistakes today (wrong page facts, claiming features were missing when they existed, wrong row numbers).

## What exists
- App repo: `/home/claude/gm-screen` (a Star Trek Adventures 2e GM screen + player phones + character builder). Source in `src/*.js`, data in `data/*.json`, tests in `tools/`. Read `HANDOFF.md` (the "Rules for changes" and rulings parts) and the top two `CHANGELOG.md` entries (2026-12-09) first.
- Books: `/home/claude/sta-books/`. **The rulebook is `STA2e-Core-Rulebook-Updated-2025-03.pdf`** (the owner's decision). PDF page = printed page + 4. Read pages with `pdftotext -raw -f N -l N FILE -`.
- Row names, printed pages and coverage-file line numbers: `/home/claude/check/rows.json` (keys are sheet row numbers). `docs/core-coverage.md` line N has our older summary of each rule (it was written from the older printing and may be wrong).
- The decisions: column F of a Claude Sheet. Read it (read-only, never write to it) with the Claude Docs `read` tool:
  `ref = {"object":"node","id":"9a33a9ee-4824"}`, `container = {"kind":"project","id":"e7120cca-9f3b-4424-9611-567d15c6867d"}`, `engine = "workbook"`, `payload = {"kind":"readCells","sheet":"Approve","range":"F<first>:F<last>"}`. Column C holds a plain explanation written earlier (unchecked, may be wrong); column A is ticked when the decision is "text is enough". If the read fails, stop and say so in your report.

## The owner's standards (apply to every build item)
1. The app must handle ANY STA 2e table, not just hers.
2. Every new feature works with the **Help** switch (step-by-step text beside controls) and **Real dice** (typed-in dice, app still counts).
3. Every phone feature must also work from the **GM screen** for a player with no phone.
4. No book text copied into the app (rule 1): own words and page numbers only.
Later projects, NOT to be built now: a zone tracker, a Guide-only (no maths) mode.

## For each row in your range
1. **Book:** read the printed page(s). Does the decision describe the rule correctly (numbers, who rolls, costs, conditions)? Note anything the decision misses that a build would need.
2. **App:** read the actual code (not just a keyword search). Is any "already built" / "not built" / "the app has X" claim true? Give file:line evidence.
3. **Fit:** conflicts or overlaps with other decisions, missing dependencies, or anything that breaks the standards above.
4. **Verdict**, one of: `OK` · `FIX` (the decision has a factual error; give the corrected wording) · `ASK` (needs the owner; write the question in plain, short words with the options) · `BUILT` (already in the app) · `CONFLICT`.
5. **Size** for build items: tiny / small / medium / large.
For "text is enough" rows, a lighter check is fine: only flag if the book rule has a number or mechanic the app gets wrong, or a stated reason is false.

## Report
Write ONLY your report file (path given in your task). Do not edit code, data, docs or the sheet; do not run `build.py` or the test suite (other checkers are working in the same folder); do not commit.
Format: one short summary at the top (counts per verdict, the 5 most important findings), then a table: `| Row | Rule | Verdict | Book (page, own words) | App now (file:line) | Note / correction | Size |`.
Plain, short English (the owner has ADHD). Paraphrase the book; never quote more than 12 words. Say "not checked" where you didn't check something.
