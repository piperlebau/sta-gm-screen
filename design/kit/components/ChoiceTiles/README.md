# ChoiceTiles

Pick one (or several) from six options or fewer: a weapon, a target, Stun or Deadly, where a roll happens. This replaces
the dropdown for every short list.

- Only the pick is filled (`aria-pressed="true"`, pick colour, on-color text). The others are outlines.
- Name on the first line in tile-name; an optional detail line in small ("Ranged, Severity 3", "+1 Threat").
- An on/off option is a tile too ("Opposed"): pressed means on.
- More than six options: use a SearchField with a short list under it, not more tiles.
- An option that can't apply right now isn't shown (rule 6). A Minor NPC target has no defence focus row at all.
- The group label sits above, in the part's colour, sentence case.
