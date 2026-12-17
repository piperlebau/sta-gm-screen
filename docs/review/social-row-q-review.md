# Row Q (social request mode): three-seat review, 2026-12-17

Mockups: canvas "STA GM screen: LCARS pop-ups (option a)", row Q (Q1 to Q9); generator /home/claude/canvas-a/gen17.py.
Reviewed by fresh designer, GM and player seats on the first pass (Q1 to Q7). The second pass applies:

## Book fixes (no choice needed)
- NPCs have no Stress (p. 278): a Notable refuses by spending Threat equal to the cost, once a scene; a Major as often
  as Threat allows; a Minor can't refuse after losing.
- Only lies and evidence add the fixed +1, to the Difficulty and to the cost (pp. 281, 282; her 12-17 ruling).
  Intimidation and offers are traits: the GM sets harder, easier or none (p. 251); they add nothing to the cost.
- A player character whose Stress would overflow fills the track, takes a complication and is Fatigued; a Fatigued
  character can only comply (pp. 277, 278).
- Intimidation has the target's resist roll; either way a hostility trait (p. 282). A complication on a lie roll makes
  the target suspicious (p. 281).

## Design fixes
- Outcomes are picked (lilac), then applied with one main button; on the phone, a bottom bar.
- One "Rules: Core pp." line per screen; finished steps fold to one line; matching Stress on both screens.
- New screens: Q8 asking from the phone with typed real dice, Q9 waiting for the asker's phone with Take over.

## Scrolling (she spotted it, 12-17)
- Q1 hid two of the four tools below the fold with no sign that the list scrolled (the designer seat flagged it too;
  my second pass missed it). Fixed in the mockup: tool rows are one line each, and agree/resist moved to the footer
  buttons, so all four fit at 1280x670.
- For the build: a longer list will still scroll. The panel keeps its visible LCARS scrollbar, and adds a "More below"
  fade cue whenever the body overflows, since phones and Macs hide scrollbars until you scroll.

## Long names (she asked, 12-17)
- With "Lt. Cmdr. Saavik-Thelin of Vulcan" the mockup broke: names in the trait buttons, the field label and the main
  button wrapped and pushed rows off screen. Fixed: no names in buttons or labels ("Helps the asker +1", "The request",
  "They resist: the asker rolls", "Roll to resist"); names stay in titles and sentences. DESIGN.md rule; the build's
  tests use a long name.

## Her decision
- Secret lies: the phone always offers "Is someone lying?" in a social scene; no card ever carries a lie. When the GM
  has turned on +1 Threat per check (p. 282), the button says so before the tap.

## Later (not in the first build)
- A group answering with one leader roll plus assists (p. 255); NPC vs NPC; supporting characters' Stress.
- Tracking refused requests per target, with a warning on a repeat without a change (pp. 279, 283): in the first build.
