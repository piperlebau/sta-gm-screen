## 2026-12-27 Page citations in code comments checked

- New tools/cite_check.py: finds every page citation in code comments (1,056), works out the book, and checks the
  comment's key words are on the cited page. 905 matched. The other 151 (no testable words, or words only nearby)
  were read by hand against the page text.
- Wrong pages fixed (comments only, no behaviour change): ramming damage p. 254 → p. 309; comply or refuse a request
  pp. 277, 280 → pp. 279 and 280; lies and evidence raising the Difficulty p. 279 → pp. 280 and 281.
- Ambiguous book made explicit (a Core page right after another book was named): Psychokinesis p. 156, Compact
  Vessel p. 196, an item needed for the task ahead p. 238.
- Remaining near/far flags are the checker's limits (the key word is the app's own, or sits on the facing page of a
  range); all were confirmed by hand on 12-27.
