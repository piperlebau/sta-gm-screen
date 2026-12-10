# Design critique, 2026-12-10

The owner's request: "kinda looks like ai slop… we should take this critical look at the whole project". This is a
read-only critique. No code was changed for it. Screenshots are in `docs/design-critique/`: the GM page at 1280x670 (her
screen), the phone at 390x844, the builder, and the reference page. Help is on unless a file name says "help-off".

## The short version

The outside of the app is LCARS. The inside is a stock dark-mode web form. The rail, the colour bars, the end caps and
the Antonio headings carry the Star Trek identity. Everything the GM actually works in is a generic kit: the dialogs, the
forms and the buttons. That kit is a navy rounded box with a thin light-blue outline, full-width browser dropdowns, navy
pill buttons and paragraphs of explanation. The frame looks designed. The working parts look generated.

Root cause: DESIGN.md's rules are about restraint (no coloured boxes, one main button, short labels), and its "Look"
section says the details are fixed by the approved mockup. The approved mockups (2026-11-25 and 11-26) covered the board.
They never covered a dialog, a form or a control type. So every dialog fell back to browser defaults plus one generic
modal style.

## Findings, worst first

### 1. Every dialog is the same generic modal
Where: every dialog (gm-10 to gm-22, gm-25, gm-33 to gm-36).

The roll, attack, hit, Threat, NPC maker, campaign, station actions and personal log dialogs all use the same frame: a
navy box, a 1 px light-blue outline, round corners and a plain title. Nothing marks which part of the game you're in. The
LCARS frame stops at the dialog's edge, and the GM spends most of a session inside dialogs. This is the main reason it
reads as generic.

### 2. Dropdowns for almost every choice
Where: attack (gm-11: four stacked dropdowns), NPC maker (gm-18: five or more), add to roster (gm-17: one dropdown and
Continue, a whole step for one choice), personal log (gm-25), station actions (gm-22: who, sensor range, target), and the
roll dialog's Dice mode (gm-32).

A dropdown hides the options and takes two taps, and a stack of them looks like a web form. Some choices have only two to
four options: Stun or Deadly, Red, Yellow or no alert, Close to Extreme, used or not used. The app already has the better
pattern in the roll dialog's attribute and department tiles (gm-31, ph-04). Those are the best-looking controls in the
app.

### 3. Too many buttons, all the same weight
Where: the board's top row (gm-03), a character card (gm-04: seven or more pills that wrap), the track card (gm-03: five
buttons), the Threat list (gm-35), the ship card (gm-24).

Most buttons are the same navy pill. Light blue (the main action) and orange (End scene) are the only colours with a
meaning, so the eye can't find the next thing to do. Small details add to it:
- Steppers mix a hyphen "-" (phone, roll dialog) with a real minus "−" (board).
- The Difficulty stepper is a very wide box between two small circles (gm-32).
- The Threat dialog's reinforcement count box is wider than the button it goes with and sits on top of it (gm-36).

### 4. Explanations show even with Help off
Where, with Help off: station actions (gm-33: a sentence under every action, plus a line at the top), End scene (gm-34: a
bulleted list), Threat (gm-35: definitions). On the phone with Help on (ph-01), the "How this screen works" block fills
most of the first screen.

DESIGN.md rule 5 says explanations show only when Help is on. The roll dialog follows it: with Help off, its six-step list
goes (gm-31). Many other dialogs don't. Rule 4 ("one citation, at the foot") is also broken in two places. End scene puts
"Rules: Core pp. 185, 261, 292, 308, 319 and 346" in the middle of the dialog. Station actions puts "Core pp. 300 to 305"
at the top.

### 5. Space goes to the wrong things
- Scene view (gm-03): the notes box is the largest thing in the middle. The characters in the scene, the thing that
  changes every turn, sit in a narrow right column.
- The rail has an empty purple block between Notes and Start here (gm-02).
- Builder on a computer (bd-01): the content uses about 60% of the width, and the rest is empty.
- Reference page on a computer (rf-01): a phone-width column with black on both sides.

### 6. Controls that don't match the rest
- NPC maker (gm-18): the species search box is an unstyled white browser input. "Person" and "Creature" are small
  square chips that look like nothing else in the app.
- Attack (gm-11): the "Opposed" checkbox label is followed by a loose fragment, ": the target is aware…".
- Station actions (screenshot sent 12-10): "Declare" is darker than the buttons around it, so it looks disabled.
- Ship card (gm-24): "Reserve Power: available" is a rounded chip that looks tappable (DESIGN.md rule 2).
- Builder on a phone (bd-03): the bottom tally box sits over the career chips in this view. Not checked: whether
  the last row can scroll clear of it.

### 7. Generated-page habits
- Builder start (bd-01): two identical cards, each with an all-caps label above the text ("GOOD FOR A FIRST SESSION").
- All-caps headings inside dialog bodies ("SPENDING THREAT: THE BASICS", gm-35), outside the LCARS bars where caps
  belong.
- Dotted underlines on terms in several places (gm-03 track card, gm-02 pools), which read as decoration more than as
  links.

## What works and should stay
- The LCARS frame: the rail, the bars and the end caps on the GM page, the phone and the builder.
- The "In this scene" column: one row per character, a turn word, and Stress or Shields as a bar (gm-03).
- The attribute and department tiles in the roll dialog, on the GM page and the phone (gm-31, ph-04).
- The phone's bottom bar: Momentum, Threat, Roll (ph-01).
- The Rules view: coloured section headers and tables (gm-05).
- Step by step: real numbered steps, with the button for each step beside it (gm-06).
- Numbers, not adjectives, throughout.

## Decisions for the owner (next step: mockups, then her OK, then batches after Sunday 2026-12-13)
1. **How far the LCARS goes inside.** (a) Dialogs become LCARS panels: a coloured header bar for the part of the game,
   choices as tiles, buttons as LCARS blocks. (b) The frame stays outside, and the inside gets calmer and more
   consistent, but keeps a plain modal.
2. **Dropdowns.** Replace them with tiles or segmented buttons wherever a choice has about six options or fewer. Keep a
   dropdown or a search box for long lists (weapons, species, NPCs).
3. **Help.** Enforce rule 5 everywhere: with Help off, dialogs show controls and numbers only. Move citations to the foot.
4. **Button hierarchy.** One main action per dialog or card, a few secondary ones, and the rest in a "More" row or menu.
5. **The board's weight.** Give the characters and the current turn more room, and the notes box less.
6. **DESIGN.md.** Add rules for dialogs and control types so new features can't fall back to defaults.

Not looked at: every dialog (there are more than 40; this covers the main ones), 1024x768 and 1280x800, the
reference page on a phone, the PDF viewer and the Ask panel.
