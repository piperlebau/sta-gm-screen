# Recheck brief (2026-12-23): prove each verdict with the book's own words

The app is a Star Trek Adventures 2e GM screen at /home/claude/sta-gm-screen. Each item below is a piece of app text
(or code) that restates a rule from a book. Judge whether it matches the book. Earlier checkers gave verdicts without
evidence; this time every verdict must be backed by exact book lines, which a script will check mechanically.

## The books
/tmp/chk/<book>/bN.txt is printed page N of that book, in reading order. Books: core (Core Rulebook, 2025 printing),
species, c24 (24th Century Campaign Guide), tm (Technical Manual), qs (Quickstart), aa (Allies and Adversaries),
toolkit (Game Toolkit). /tmp/chk/<book>/whole-book.txt is the whole book, for searching.

## Each item
- Data items: `source` is the file and index in the repo. Read the CURRENT text there (it may differ from
  `text_at_12_18`; judge the current one). Homemade NPCs are the app's own: judge only what they say about the books.
- Code items: `where` names a file and lines in /home/claude/sta-gm-screen/src (or a data file). Judge the rule the code
  states or applies there (comments, strings people see, and what it does with the numbers).
- Read the cited page AND the whole section around it, sidebars, and pages it points to. Search the whole book (and
  the Core for rules other books build on) for other mentions, errata-style restatements and examples.

## Method, per item
1. List every rule statement the app makes in the item: each number, cost, condition, limit, trigger, "may" versus
   "must", who it applies to, and the page number cited. Usually 1 to 5 statements.
2. For each statement find the book line it rests on. Copy 6 to 15 CONSECUTIVE words from the page file EXACTLY as
   they appear (spelling, word order; punctuation and line breaks don't matter). No paraphrase, no ellipses, no
   joining two places. The quote must be the words that actually decide the statement, not just the title.
3. Compare. Common drift to look for: a condition dropped, "may" turned into automatic, a limit lost, a trigger widened
   or narrowed, a wrong number, wrong page, the book contradicting itself elsewhere.

## Verdicts
Correct | Wrong (a statement contradicts the book) | Incomplete (drops a condition or limit that changes play) |
Page (only the page is wrong) | Unclear (the book itself is ambiguous or contradicts itself; say where) |
Not in this book. Be strict: do not mark Correct unless every statement has a matching quote.

## Output
Your output file (named in your prompt) is JSON Lines, one line per item, appended as you go (create it first):
{"rid": "...", "verdict": "...", "claims": [{"app": "the statement in a few words", "book": "core", "page": 240,
 "quote": "6 to 15 exact words", "match": true}], "note": "one or two sentences, own words; required unless Correct"}
`page` is the printed page number of the file you copied from. Every item gets a line. Change nothing else anywhere,
and do not edit the repo. When done, reply with a count of verdicts and the rids that aren't Correct.
