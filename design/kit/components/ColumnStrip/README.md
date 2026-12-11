# ColumnStrip

A row of topic columns: you scroll sideways to find a topic by its heading, then down inside that column to read it.
Finding and reading never get in each other's way, so you don't lose your place. The Rules view uses it on the GM
page, and the phone uses it with one column at a time.

- Each column starts with a FrameBar holding the topic's name. The headings do the finding, so there's no row of topic
  buttons above (the owner cut it as clutter on 2026-12-11).
- Two signs that there's more to the side, both always shown when the columns don't all fit:
  1. The next column peeks in at the edge. Set `--col-w` so a whole number of columns plus a peek of the next one fill
     the width (360px at 1280 wide; the width minus 32px on a phone).
  2. The position bar under the columns, in words as well: "Topics 1 and 2 of 11".
- Only the body of a column scrolls up and down; its heading stays put.
- Columns snap to their left edge when you stop scrolling sideways.
- On a phone: swipe between topics, one at a time, with the next one peeking in.
- Jumping to a far topic is the search field's job, not this part's.
