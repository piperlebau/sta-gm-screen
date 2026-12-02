# Core Rulebook coverage check: brief for each checker

You check one range of the Star Trek Adventures 2nd edition Core Rulebook against the GM screen app, and record, rule by
rule, what the app does with it. Your range and output file are in your prompt.

## Sources (read-only: change nothing outside /home/claude/audit)
- **The book:** one text file per PDF page in /tmp/sta. PDF page = book page + 4, zero-padded to 3 digits: book p. 290 is
  /tmp/sta/p294.txt. The text comes from a two-column layout, so columns can interleave: read carefully.
- **The app:** /home/claude/gm-screen. Don't build or run it, and don't use the network. Find things by searching:
  - HANDOFF.md: the file table says what each src file does; "Rulings and approximations" lists known choices.
  - CHANGELOG.md: the feature history, newest first. Search for a rule's name or page. Later entries often close gaps an
    older entry listed as "Not covered", so always check the newest mention before calling something missing.
  - src/*.js: the code. src/rules.js (dice, ships, rules maths), src/talentfx.js (talents in the roll dialog),
    src/sheetdata.js (step-by-step guides), src/develop.js (character development), src/builder.js and src/lifepath.js
    (character creation).
  - data/*.json: the rules entries the app shows, in our own words, each with a "page". Search `"page": 290` to find the
    entries for a page.
  - tools/*test*: what is tested.

## What to record
One row per rule or sub-rule that a GM or player acts on. Skip flavour, examples and advice unless they hold a rule.
Status, exactly one of:
- **Automated:** the app works it out or applies it (dice, costs, limits, effects).
- **Tracked:** the app records the state (a pool, a track, a condition); people apply the rule.
- **Reminder:** the app prompts or points it out at the moment it applies.
- **Reference:** only a rules entry or a step-by-step guide describes it.
- **Missing:** nothing in the app.
- **Differs:** the app does it, but not as the book says. Say how.
- **Not app material:** nothing an app should do (pure table judgement).

Notes: for Missing and Differs, say in a few words what the book says and what the app does, with evidence (file and
function, or the CHANGELOG date). If you can't tell, write "Unsure" and what you searched. Never mark Missing without
searching CHANGELOG, src and data first.
Numbers in stat blocks, spaceframes and species are a separate data audit: record whether the item exists in the app,
not every number, unless the number is in the app's own logic (a Difficulty, a cost, a limit).

Write in your own words. Never copy the book's sentences; at most a few words in quotes.

## Output: write as you go
Create your output file first, with this header, then append each book section's rows as soon as that section is done.
If you are cut off, the file must still hold everything you found.

```
# Core Rulebook coverage: <your range name> (pp. X to Y)
Checked by <model>, <date>. Status counts at the end.

### <Book section heading> (p. N)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
```

End the file with `## Summary`: the count per status, then up to 10 gaps that matter most at the table (Missing or
Differs), one line each with the page.

Your final reply: the output path and the summary only, not the table.
