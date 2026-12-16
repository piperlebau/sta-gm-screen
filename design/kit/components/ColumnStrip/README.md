# ColumnStrip

A row of topic columns: you scroll sideways to find a topic by its heading, then down inside that column to read it.
Finding and reading never get in each other's way, so you don't lose your place. The Rules view uses it on the GM
page, and the phone uses it with one column at a time.

- Each column starts with a FrameBar holding the topic's name, in the section's part colour (Tasks pink, Conflict red,
  Starships blue, the rest the frame lilac). The headings do the finding, so there's no row of topic buttons above
  (the owner cut it as clutter on 2026-12-11).
- The strip scrolls freely and stops where you leave it: no snapping (the owner, 2026-12-15). A mouse wheel over a
  heading or the position bar scrolls sideways.
- Two signs that there's more to the side, both shown only when the columns don't all fit:
  1. The next column peeks in at the edge: a whole number of columns plus about 64px of the next.
  2. The position bar under the columns (above them on a phone): one segment per topic, the ones in view lit.
     No words beside it on screen (the owner, 2026-12-15); "Topics 1 and 2 of 11" is kept for screen readers only.
- Jumping: press a segment and its topic's number and name show above it; slide along the bar and the name follows;
  let go on a segment and the strip glides so that topic is first; slide off the bar first and nothing happens. A
  mouse pointer shows the name too. The segments are buttons for the keyboard. The bar looks 12px tall; its tap area
  is 44px.
- Only the body of a column scrolls up and down; its heading stays put.
- On a phone: one topic at a time, the next one peeking in; swipe, or press and slide on the bar. The section buttons
  above sit in one row that scrolls sideways; when the Rules tab opens or the section changes, the row slides just far
  enough to show the picked one, never past either end.
