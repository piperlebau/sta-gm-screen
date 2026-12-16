# ChoiceTiles

Pick one (or several) from six options or fewer: a weapon, a target, the stun or kill setting, where a roll happens.
This replaces the dropdown for every short list. LCARS pills (the owner's pick, 12-11: mockups H4 and J1).

- Every option is a pill (`k-tile`) with its name in capitals at the bottom right. The pick is the bright lilac
  (`aria-pressed="true"`) with a dark ring inside it, so it shows by shape too; the rest are the dimmer pill colour.
- An optional detail line in small under the name ("Ranged, Deadly only", "Out of 12").
- A number the choice carries (a weapon's severity, a target's Stress) sits in a block on the left: `k-has-num` on the
  tile, `<span class="k-num">4<i>Sev</i></span>` inside it.
- The group's label is a cap on the left of its row: `k-row` holding `k-cap` and `k-row-col`. A long label, or a
  narrow panel, uses a label bar above instead (`k-group-label`).
- One option only: no choice. Show it as a readout (`k-readout`: the value in `k-ro-key`, then a short `k-ro-txt`), as
  a Deadly-only weapon does.
- An on/off option is a pill too ("Opposed"): pressed means on.
- More than six options: use a SearchField with a short list under it, not more pills.
- Four or more pills with number blocks go two to a line, so long names fit.
- An option that can't apply right now isn't shown (rule 6).
