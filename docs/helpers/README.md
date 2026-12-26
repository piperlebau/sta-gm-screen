# Helper briefs

Instructions used for helpers (subagents) on 2026-12-24 and 25, kept as templates. Copy one, fill in the lists and
paths, and give each helper its own list file and output file.

- `build-brief.md`: build a group of rule modifiers in a git worktree. Make the worktrees yourself
  (`git worktree add -b build-X /home/claude/wt/X HEAD`; the Agent tool's own worktree option was refused on 12-25),
  give each helper one, then merge one branch at a time and run the full suite after each merge.
- `triage-brief.md`: read-only recheck of docs/rules/modifiers.json against the code (status, how often it comes up,
  effort, where to build it).
- `species-research-brief.md`: research from Memory Alpha (and Memory Beta, labelled licensed) in own words.
  Link to pictures; never copy them.
- Accuracy checks against the books: `tools/recheck/full_brief.md` (method and output), `full_verify.py` (checks
  every quote is on its page and every page is accounted for), `stamps.py` (what changed since the last check). The
  12-25 run added a short addendum per run (rulings first, the literal text, quotes only in /tmp).

Lessons from those runs:
- Helpers must read the book page first and skip anything unclear as a question for the owner, never decide it.
- Their "readings" (choices where the book is silent) go into rulings.json as by "lead" for her review.
- Check their claims: one helper's book name ("Continuing Mission 2024") was wrong and was copied into the code.
- Merge conflicts came from shared lists; those lists are now automatic (tests find their parts, rules_test exposes
  every top-level name, change notes go in changes/), so parallel branches should conflict far less.
- Never pass on a helper's claim about a rule without its quote and page. Run the verifier, then read the page
  yourself for every finding and every failed quote.
- When reporting to the owner: the quote (short, exact, with page), then the reading, labelled. No generic "you".
- The page text files (/tmp/chk) follow the PDF's hidden text order, which can list a page's boxes in a different order
  from the printed page (Game Toolkit p. 27). A check against those files can't catch that, because the data came from
  them too. For numbers in boxes or tables, check against tools/layout_audit.py (it reads each word's position) or the
  page image. Shipped data was checked this way on 12-26: no errors.
