# Full check brief (2026-12-23): every app rule against every mention in the books

The app is a Star Trek Adventures 2e GM screen at /home/claude/sta-gm-screen. The owner wants every rule the app states
to match the books exactly, including conditions and exceptions stated elsewhere in the books (a sidebar box, a later
chapter, another book). Your job: judge each item against EVERY page listed for it, with proof. A script checks your
quotes and that you accounted for every page.

## The books
/tmp/chk/<book>/bN.txt is printed page N, in reading order; whole-book.txt is the whole book. Books: core (Core
Rulebook, 2025 printing), species (Species Sourcebook), qs (Quickstart), c23 and c24 (23rd and 24th Century Campaign
Guides), aa (Allies and Adversaries), toolkit (Game Toolkit), tm (Technical Manual), screen (Game Screen), sheets
(Reference Sheets). Sidebar boxes are marked in the text by a glyph at the start of their title line and can sit after
the next entry: read whole pages, not just the entry. Lookup: `python3 -I tools/lookup/lookup.py <term> --heads` lists
every page a term appears on, with that page's headings.

## Each item
- Data items: `where` is the file and JSON path under data/. Read the CURRENT app text there. `pages` lists every page
  you must account for: the cited page, every page the name appears on, and the pages of specific terms in its text.
  Homemade NPCs are the app's own: judge only what they say about the books (a species ability, a cited page).
- Code items: `where` is src/file:line; read about 15 lines around it. Judge the rule the comment, the shown text and
  the code's numbers state. Pick the MOST SPECIFIC term that names the rule (e.g. "Keep the Initiative", "Overburdened",
  "escalation cost", not "Momentum"), run the lookup on it, and account for every page it lists, plus every page the
  line cites. Put the term in `term`. If even the most specific term is on more than 40 pages, account for the pages
  where it is a heading (the lookup's --heads shows them) and the cited pages, and say so in the note.
- Account for each page: open it and decide what it says about this item's rule.

## Output, per item (JSON Lines, appended as you go, create the file first)
{"rid": "...", "verdict": "...", "term": "(code items only)", "claims": [{"app": "statement in a few words",
 "book": "core", "page": 240, "quote": "6 to 15 consecutive words copied exactly from that page"}],
 "pages_read": [{"book": "core", "page": 240, "use": "rule"}], "note": "own words; required unless Correct"}
- `claims`: one per rule statement the app makes (number, cost, condition, limit, trigger, may/must, who, page cited).
  Quotes: exact consecutive words from the page file, 6 to 15 words, no ellipses, the words that decide it.
- `use` for each page: rule (states this rule), same (repeats it consistently), adds (adds a condition, limit or
  exception the app lacks), conflict (says something different), unrelated (the name only appears in passing). For
  adds and conflict, also add a claim with the quote.
- Verdicts: Correct | Wrong | Incomplete (drops a condition that changes play) | Page (only the citation is wrong) |
  Unclear (the books disagree or are ambiguous; say where) | Not in this book. Be strict.
Change nothing in the repo. Write in your own words except the quotes. When done, reply with counts and the rids that
aren't Correct, one line each with the reason.
