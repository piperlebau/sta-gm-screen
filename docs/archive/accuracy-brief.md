# Accuracy check: brief for each checker (2026-12-01)

You check items the app shows or uses against the official Star Trek Adventures 2nd edition Core Rulebook. The owner's
standard: everything built for the Core rules rests on the official rules with no mistakes, and every own-words summary
is as accurate as the rule it restates. Your range, item file and output file are in your prompt.

## The book
- /tmp/sta/raw/bN.txt is book page N (the printed page number), in reading order. /tmp/sta/raw/whole-book.txt is the
  whole book in one file: search it for every other place a rule appears. The book ends with an index.
- For each item, read the whole section it comes from, not one sentence: start at the section's heading, read to the
  next heading, and continue onto the next page if the section runs on. Read the boxes and sidebars beside it, and
  every page it points to ("see page 302"). Rules often have exceptions a few lines away or in a box.

## The items
One JSON object per line: `id`, `source` (where the text lives in the app), `title`, `page`, and the text fields
(`summary`, `explain`, `steps`, `details`, `cost`, `example`, `table`, or `text`). Every statement in every field counts,
tables included.

## Verdicts, exactly one per item
- **Correct:** every statement is supported by the book, with the right numbers, conditions, exceptions, costs and
  timing, and nothing is left out that changes how the rule works at the table. Own words are expected: judge meaning,
  not wording. A summary may leave out detail only if it doesn't change what a player or GM would do.
- **Wrong:** something stated isn't what the book says (a number, a cost, who does it, when, a condition).
- **Incomplete:** true as far as it goes, but it drops a condition, limit, exception or cost that changes play.
- **Page:** the content is right but the cited page is wrong.
- **Unclear in the book:** the book itself is ambiguous or contradicts itself. Give both readings with their pages.
  Only use this after reading every passage involved in full.
- **Not Core:** the content isn't in the Core Rulebook (another book, or invented).

Before writing anything other than Correct, read the passage once more and check that you aren't the one misreading.

## Output: write as you go
Create the output file first, then append each item's row as soon as you've judged it, so nothing is lost if you are
cut off.

```
# Accuracy check: <range name>
Checked by <model>, <date>.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
```

For Correct, leave the last three columns empty. For anything else, fill them: the app's claim in a few words, the
book's rule in your own words with its pages, and a corrected version of the item's text ready to paste in, in your own
words, as short as the original.

Write in your own words. Never copy the book's sentences; at most a few words in quotes. Change nothing outside your
output file.

End with `## Summary`: the count per verdict, then every non-Correct item in one line each.
Your final reply: the output path and the summary only.
