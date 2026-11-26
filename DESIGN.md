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
8. **Fits the owner's screen.** The GM page is designed for 1280x670 (a maximized browser on the owner's 1280x800
   display, 2560x1600 at 200%) and also fits 1280x800 and 1024x768 without page scroll; dialogs open scrolled to the top.
   Nothing is cut off: content either shows whole or sits in a part that scrolls with a visible scrollbar.
   [checked: page scroll and cut-off content in every view at all three sizes (rule 9 in the check); dialog scroll
   position when it opens; the main button in sight]
9. **Numbers, not adjectives.** "Momentum 3 to 2", "Stress 4 of 10". No emoji, no "Successfully".
10. **Turns in words everywhere.** Ready, Next and Acted on the GM board; "You go next" or "Waiting" on each phone.

## Layout (fresh layout, approved 2026-11-26: canvas "GM screen at 1280×670: fresh layout")

- One header row at 1280 px and wider: search, Momentum, Threat, Roll, Undo, and the "need you" count when something
  waits. Below 1100 px it may wrap to two rows.
- The rail picks one main view: Scene, Rules (sections as tabs; NPCs has its own rail item), Notes, Start here (while
  the walkthrough has steps left). Then Help and Real dice as switches, Join code, Campaign (the campaign file is inside).
- "In this scene" is always on the right: round and Next round, the Keep the initiative prompt, Incoming, then one row
  per character with its turn word. Tapping a name opens that character's card under it, one at a time. Requests
  keep at most a third of the column and scroll inside it, so character rows always show; from two requests each card
  folds to its title and main button.
- Help never adds a row to the board; it adds lines inside dialogs and cards.
- Step by step is the Rules view's first tab: cheat sheets whose steps lead with one line to act on, with the detail
  under it in smaller type, and a button that does the step. Practise runs a sheet in a throwaway scene.

## Look

LCARS console, leaned into: elbow frames, colour bars and rounded end caps, Antonio for display type. On phones the
frame stays thin so content keeps the width. Details (colours, bar sizes) are fixed by the approved mockup and then
recorded here.

## Running the check

`python3 tools/design_test.py` lists every violation as a to-do and exits 0. `python3 tools/design_test.py phone`
(or `gm`, `builder`) is strict for that surface: it exits 1 on any violation. A rebuilt surface joins the must-pass list
in HANDOFF.md with its strict run.
