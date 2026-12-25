# Recheck of new text (2026-12-25)

Why: the owner asked whether paraphrases written since the 12-24 full check mischaracterise the books. Her scope
(12-25): on-screen text first. Code comments citing pages wait (HANDOFF section 9).

What was checked (291 items, /tmp/fc, not kept):
- 101 data texts changed or never verified since the 12-24 stamps (tools/recheck/stamps.py).
- 130 new page-citing code lines whose citation is in on-screen text.
- A random sample of 60 items the 12-24 check marked Correct and that haven't changed (40 data, 20 code; seed 1225).

How: four fresh checkers in turn (two at a time), tools/recheck/full_brief.md plus a run addendum (rulings first,
the literal text). Every rule statement needed 6 to 15 exact words from its page; full_verify.py confirmed each quote.
The lead read the page for every finding. Five code items left some pages unaccounted for; the lead read them
(index pages and unrelated mentions).

## Result
- 276 Correct, 10 Incomplete, 3 Unclear, 1 Wrong, 1 Page.
- Sample: 59 of 60 held; the other was a page range one page short (Page). None Wrong, so the 12-24 check stands.

## Fixed (CHANGELOG 2026-12-25)
- Time pressure example (Wrong): success at cost adds its own complication, so 4 intervals used, 1 left (Core p. 270).
- Ready: lost if the trigger hasn't happened by the next turn (Core p. 300).
- Telepathy (talent list and NPC maker): blocking out nearby minds also needs a task (Core p. 156).
- Venomous (NPC maker): an attack against the creature can carry the toxin too (Core p. 352).
- Overseer: Assist or Direct in combat only (Species p. 113).
- Determination on the card: a Directive counts, and the third benefit, a talent for the scene (Core p. 262).
- Relentless and Cold-Blooded Supremacy: no Stress back while Fatigued (Core p. 278).
- Project Manager (team side): +1 Impact on extended tasks, team up to the holder's Command (Technical Manual p. 11).
- Glossary: Reserve Power for NPC ships (Core p. 296, Technical Manual p. 19); an NPC's complication is bought off by
  spending 2 Threat (Core p. 326).
- Personal forcefield text now matches ruling R16; Captain's Yacht cites Core p. 220; torpedo range pp. 226 to 230.

## Her calls (12-25)
- R145: a complication the GM buys off isn't suffered, so See All, Admit Nothing doesn't trigger (as the app did).
- R146: breaches are Potent only when the GM combines them (the breach dialog's new choice); separate breaches are
  Damage Control Difficulty 2. Long-term repairs: Difficulty 3, 2 if patched; Potency multiplies the time.
- R147: No Time to Rest keeps positions and Special Technique talents into the next scene.
