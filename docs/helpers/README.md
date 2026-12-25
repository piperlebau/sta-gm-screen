# Helper briefs

Instructions used for helpers (subagents) on 2026-12-24 and 25, kept as templates. Copy one, fill in the lists and
paths, and give each helper its own list file and output file.

- `build-brief.md`: build a group of rule modifiers in a git worktree. Make the worktrees yourself
  (`git worktree add -b build-X /home/claude/wt/X HEAD`; the Agent tool's own worktree option was refused on 12-25),
  give each helper one, then merge one branch at a time and run the full suite after each merge.
- `triage-brief.md`: read-only recheck of docs/rules/modifiers.json against the code (status, how often it comes up,
  effort, where to build it).
- `species-research-brief.md`: research from Memory Alpha (and Memory Beta, labelled licensed) in own words.

Lessons from those runs:
- Helpers must read the book page first and skip anything unclear as a question for the owner, never decide it.
- Their "readings" (choices where the book is silent) go into rulings.json as by "lead" for her review.
- Check their claims: one helper's book name ("Continuing Mission 2024") was wrong and was copied into the code.
- Merge conflicts came from shared lists; those lists are now automatic (tests find their parts, rules_test exposes
  every top-level name, change notes go in changes/), so parallel branches should conflict far less.
