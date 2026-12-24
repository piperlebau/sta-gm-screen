# Accuracy check, Species Sourcebook: brief for each checker (2026-12-02)

You check the app's species entries against the official Star Trek Adventures 2nd edition **Species Sourcebook**. The
owner's standard: every own-words summary is as accurate as the rule it restates, with no dropped condition, number or
exception. Your item file, page range and output file are in your prompt. Change nothing except your output file.

## The book
- /tmp/sp/raw/bN.txt is printed page N of the Sourcebook, in reading order. /tmp/sp/raw/whole-book.txt is the whole book
  in one file: search it for every other place a rule appears (a talent may point to another page or species).
- Read pp. 8 and 9 first (how species are used). Each species takes two pages: the entry (attributes, trait, species
  ability) on page N and its species and culture talents on page N+1. Read both pages whole, sidebars included, before
  judging that species.

## The items
One JSON object per line, one species each: `id`, `source`, `title`, `page`, and the fields the app shows: `summary`,
`trait`, `traitNote`, `attributes`, `ability` {name, text}, `talents` [{name, requirement, text, page}], `notes`.
Every statement counts.

## Rows and verdicts
Write one row for the species itself (its attributes, trait, traitNote, ability, summary, notes) and one row for each of
its talents. Also add a row for any talent the book gives that species which the app doesn't have.

- **Correct:** every statement is supported, with the right numbers, conditions, exceptions, costs, timing and
  requirement, and nothing is left out that changes play. Own words are expected: judge meaning, not wording.
- **Wrong:** something stated isn't what the book says (a number, an attribute, a cost, who, when, a condition).
- **Incomplete:** true as far as it goes, but drops a condition, limit, exception or cost that changes play.
- **Page:** the content is right but the cited page is wrong.
- **Missing:** the book gives this talent (or ability) and the app has none.
- **Unclear in the book:** the book is ambiguous or contradicts itself. Give both readings with their pages.
- **Not in book:** the app says something the book doesn't contain at all.

Before writing anything other than Correct, read the passage once more and search whole-book.txt for the talent's name,
to check you aren't the one misreading.

## Output: write as you go
Create the output file first with the header, then append each row as soon as you've judged it, so nothing is lost if
you are cut off.

```
# Accuracy check, Species Sourcebook: <range>
Checked by <model>, <date>.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
```

Item is "Species" or "Species: Talent". For Correct, leave the last three columns empty. For anything else, fill them:
the app's claim in a few words, the book's rule in your own words with its page, and a corrected version of the text
ready to paste in, in your own words, about as short as the original.

Write in your own words. Never copy the book's sentences; at most a few words in quotes.

End with `## Summary`: the count per verdict, then every non-Correct item in one line each.
Your final reply: the output path and the summary only.
