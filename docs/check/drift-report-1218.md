# Drift, never-read and coverage check: results (2026-12-18)

Brief: docs/check/drift-brief-1218.md. Checker reports: drift-A.md to drift-E.md. Every finding below was read again
in the book by the lead (Claude Opus 5.5) before it was fixed or brought to her.

## Accuracy: 213 items
- A, talent and species texts changed since 12-02 (53): 50 Correct, 1 Page, 1 Incomplete, 1 Unclear.
- B, other changed texts, Quickstart, Toolkit, Allies and Adversaries (37): 34 Correct, 1 Wrong, 2 Unclear.
- C, the 24th Century Campaign Guide in the builder (32): 32 Correct.
- D, the gear list and gear.js (33): 27 Correct, 5 Incomplete, 1 Unclear.
- E, rule text in code since 12-02 (58): 50 Correct, 2 Wrong, 3 Incomplete, 3 Page.
- Copied: none. Today's 43 rewordings kept their meaning (one gap, Starship Expert, was there before).

## Fixed (verified in the book)
- Starship Expert (Core p. 159): "understand" is for an unknown kind of ship; the reminder said "success or not", now
  "On a success" (talents.json, talentfx.js).
- Quickstart p. 32: Radiation Spike makes transporting harder and jams comms; it doesn't block transport (adventures.json).
- Hugh's Borg Implants: the list is in the Species Sourcebook, p. 77 (npcs_homemade3.json).
- Moq'var's Hardy: the note now says the book contradicts itself (pp. 349, 356); Personal Threat stays 10 (her 12-10 answer).
- Gear (Core pp. 136 to 138, 141, 247; Technical Manual p. 57): role benefits now lower Opportunity (Chief Engineer,
  Chief of Security, Chief Medical Officer automatically; the Merchant's once-an-adventure benefit as a tick); civilians
  get no uniform; the standard-issue note adds the medical tricorder and equipment a character needs to manage; the
  Orion multi-key counts as a bludgeon; translators are built in from the late 23rd century; isolinear storage from 2329.
- Red alert on a hit (Game Toolkit p. 29): only an attack now; persistent damage and a reactor blast don't.
- Telepathic Projection reminder: Presence + Security, Difficulty 2, Severity 3, Piercing (Core p. 156).
- Mental Repository reminder: shows any time, not only on a success (Immediate, Core p. 163).
- Pages: The Shroud p. 361 (the Jem'Hadar First pays 2); scene-start talents pp. 150, 151, 153, 155; NPC values p. 262.
- Builder: 24th Century talents show "24th Century, any character", not a department (c24 p. 22).

## Her call
1. Pattern enhancers: the Core prices one at Opportunity 1 and needs three (so 3 with p. 240); the Technical Manual
   prices the set at 1 (p. 57). The list says "a set of three" at 1.
2. See All, Admit Nothing (Species p. 127): must the Momentum added earlier come from this talent (the app's reading), or
   does any Momentum the character put in the pool count (the literal reading)?
3. Social tools text (conflict.json): the app states her 12-10 rulings (a tie means the lie is believed; lies and
   evidence add 1 to Difficulty and to the Stress) as plain rules. The book is inconsistent (pp. 256, 280 to 282). Add a
   line saying so?
4. Battle stations / Stand down on the ship card works mid-fight at no cost. The Toolkit sets the alert at the start of a
   fight; after that, shields and weapons take Prepare (Core p. 305). Keep it as a GM convenience, or limit it?
5. The six 24th Century ship talents can't be picked in the spaceframe builder (c24 p. 23 says they can be).
6. Fill standard gear on the GM screen knows rank and role, not the career's department, so a security officer whose
   role isn't security gets a type-1. Use their top department among Security, Engineering and Medicine?

## Coverage (refreshed)
- Core (docs/core-coverage.md): 2 of 23 Missing rows now built; 21 still Missing.
- Other books (docs/coverage/): 17 of 424 rows now built; 404 Missing, 3 Differs (on purpose).
- Shortlist: docs/coverage/missing-shortlist-1218.md (36 features, top 12 ranked for a TNG table with phones).
