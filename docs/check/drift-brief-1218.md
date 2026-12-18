# Drift and never-read check: brief for each checker (2026-12-18)

The owner's standard: everything built for the rules rests on the official rules with no mistakes, and every own-words
summary is as accurate as the rule it restates. The Core Rulebook and Species Sourcebook were fully checked on 12-01 and
12-02 (docs/accuracy-brief.md). Since then some texts changed, and some content came from books never fully read. You
check those. Follow docs/accuracy-brief.md (read it first) with the changes below. Your item file and output file are in
your prompt.

## The books
One folder per book under /tmp/chk/: bN.txt is printed page N, in reading order; whole-book.txt is the whole book.
- core: Core Rulebook, 2025 printing (the owner's rulebook). species: Species Sourcebook. c24: 24th Century Campaign
  Guide. tm: Technical Manual. qs: Quickstart Guide. aa: Allies and Adversaries. toolkit: Game Toolkit.
- An item's `book` says which book it cites (core if none). Read the whole section, the boxes beside it, and every page
  it points to. Search the whole book (and the Core, for rules another book builds on) for every other mention.

## The items
- Changed items (changed.json): `new` is the app's text now, `old` the text that passed the 12-02 check (null if new),
  `changed_fields` the fields that differ. Judge the whole entry as it is now, but look hardest at what changed: a
  rewording can drop a condition ("may" becoming automatic, a limit lost, a trigger widened).
- Never-read items (neverread.json): judge every statement in `entry`, numbers and page included.
- Code items: rule text in the code (comments, strings shown to people, and what the code does with the numbers). Judge
  the rule each block states or applies. Cite the file and line.
- Homemade NPCs are the app's own: check only what they say about the books (a species ability, a book reference).

## Verdicts
As docs/accuracy-brief.md, with "Not Core" read as **Not in this book** (the content isn't in the book it cites). Add:
- **Copied:** the text repeats the book's wording for 12 or more words in a row. Say which words; give an own-words fix.

## Output
As docs/accuracy-brief.md: create the file first, append each row as you judge it, end with `## Summary`. Write in your
own words; at most a few words of the book in quotes. Change nothing outside your output file.
