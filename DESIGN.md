# Design rules

Approved by the owner on 2026-11-25 (spec: "GM Screen redesign spec", https://claude.ai/artifact/HJnLzjnVES6aD1WotECd7d).
Every screen follows these. `tools/design_test.py` checks the ones marked [checked]; the rest are judged in review.

1. **Two kinds of text only.** A red warning (`.alert`) when something costs or hurts: Dying, Threat spent, Momentum lost.
   Plain text for everything else. No coloured left-edge boxes. [checked: no element with a left border of 3 px or more
   that is wider than its right border]
2. **Labels in the frame.** Section names sit in the LCARS frame bars. Only buttons are pills, so nothing looks tappable
   that isn't. [checked: no non-interactive element with text and a background whose four corners are fully rounded]
3. **One main button per dialog.** Named for what it does ("Apply hit", not "OK"); the log uses the same words after.
   [checked: at most one visible `.btn.pri` in a dialog, and it isn't OK, Submit or Yes]
4. **One citation per dialog.** "Rules: p. N" at the foot, never inside a label or checkbox.
   [checked: no page number inside a `label`; at most one page reference in a dialog]
5. **Short labels.** Explanations show only when Help is on.
6. **No dead ends.** A control that can't work right now is hidden, not explained.
7. **Thumb-sized.** Touch targets at least 44 px on the phone and in the builder; phone actions sit in the bottom bar.
   [checked: visible buttons, links styled as buttons, selects, text inputs, tabs and checkbox labels are 44 x 44 or more]
8. **Fits the screen.** The GM board fits 1366x768 and 1280x720 without page scroll; dialogs open scrolled to the top.
   [checked: page scroll at both sizes in Play; dialog scroll position when it opens]
9. **Numbers, not adjectives.** "Momentum 3 to 2", "Stress 4 of 10". No emoji, no "Successfully".
10. **Turns in words everywhere.** Ready, Next and Acted on the GM board; "You go next" or "Waiting" on each phone.

## Look

LCARS console, leaned into: elbow frames, colour bars and rounded end caps, Antonio for display type. On phones the
frame stays thin so content keeps the width. Details (colours, bar sizes) are fixed by the approved mockup and then
recorded here.

## Running the check

`python3 tools/design_test.py` lists every violation as a to-do and exits 0. `python3 tools/design_test.py phone`
(or `gm`, `builder`) is strict for that surface: it exits 1 on any violation. A rebuilt surface joins the must-pass list
in HANDOFF.md with its strict run.
