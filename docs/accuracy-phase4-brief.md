# Accuracy check, Phase 4: brief for the checker of the book's NPCs and NPC ships (2026-12-02)

You check the app's stat blocks for the Core Rulebook's NPCs (27) and NPC starships (13) against the official Star Trek
Adventures 2nd edition Core Rulebook. The owner's standard: every number, name and rule summary as the book gives it,
with no dropped condition, number or exception. Change nothing except your output file.

## The book
- /tmp/sta/raw/bN.txt is printed page N in reading order. Two columns are sometimes merged in odd places (a stat block's
  name can land away from its block), so /tmp/sta/layout/bN.txt has the same pages laid out as printed, for pp. 233,
  234 and 348 to 370. Use whichever reads clearly; when they seem to disagree, the layout file shows what's printed.
- /tmp/sta/raw/whole-book.txt is the whole book: search it for every "see page X", talent or special rule a block names.
- Read pp. 348 to 352 first (NPC types and the NPC special rules), so you know what a block's parts mean.

## The items
/tmp/p3/items-p4.jsonl: one JSON object per line. NPCs (source data/npcs.json): name, category (minor, notable, major),
page, blurb, traits, values, focuses, personalThreat, protection, attributes, departments, attacks (name, type, injury,
severity, size, qualities), special (name, text). Ships (source data/ships.json): name, page, traits, missionProfile,
scale, systems, departments, resistance, shields, crewQuality with its attribute and department, crewSupport,
smallCraft, weapons (name, type, range, damage, qualities), special (talents and special rules: name, text). Every
field counts. An empty field where the book prints something is Incomplete.

## Verdicts, one row per item
- **Correct:** every number, name and statement matches, nothing that changes play left out. Own words are expected
  in rule summaries: judge meaning.
- **Wrong:** something stated isn't what the book says (an attribute, a department, Personal Threat, Protection, a
  weapon's Severity, damage, range or quality, Scale, a system, Shields, Resistance, crew quality, a rule's number,
  cost or condition).
- **Incomplete:** true as far as it goes, but leaves out something the block gives (a focus, a value, a weapon, a
  quality, a talent, a special rule, a condition in a rule).
- **Page:** right content, wrong page.
- **Unclear in the book:** the book contradicts itself (for example a block's printed Shields against its own Structure,
  or a "see page X" that doesn't match). Give both readings with pages. Don't count this against the app.

Before writing anything other than Correct, read the block once more in both text files and search whole-book.txt, so
you aren't the one misreading. Escalation weapons and "(included above)" notes are part of the block.

## Output: write as you go
Create /home/claude/gm-screen/docs/accuracy-phase4-npcs.md first with this header, then append each row as soon as it's
judged:

```
# Accuracy check, Phase 4: the book's NPCs and NPC ships
Checked by <model>, <date>.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected value or text (own words) |
|---|---|---|---|---|---|
```

Item is the item's id. For Correct, leave the last three columns empty. Otherwise fill them: the field and the app's
value, the book's value with its page, and the corrected value ready to paste in (a number, a list, or a rule summary in
your own words about as short as the original). One row per item; list several problems in one row, separated by "; ".

End with `## Summary`: counts per verdict, then every non-Correct item in one line each. Write in your own words; never
copy the book's sentences. Your final reply: the output path and the summary only.
