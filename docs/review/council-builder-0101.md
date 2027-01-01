# Council on the builder mockup, 2027-01-01

Three seats (designer in three passes, new player in two, two GMs) used the mockup; the lead checked the ones marked *.

Do first
- * A talent the character no longer qualifies for (species or ratings changed) stays, counts and can't be seen or removed. Also in the live builder.
- * Steps and Done say "done" when a talent's own choice (Bold, Cautious) is blank. Also live.
- * Done never mentions blank values.
- * The page jumps after a pick (Vulcan's name lands above the screen, Liberated Borg's 1,200 px above); a ticked talent flies to the top. Keyboard focus is lost.
- * Searching species after a pick shows the picked species first. Fold it to its name.
- * A 19 or 20 wipes the environment already picked. Any re-roll replaces it with no undo.
- * After typing, the first tap on a step name does nothing (Next works).
- * The Conn talent Multi-tasking shows the Edosian Multi-Tasking's text (Core p. 158, Species p. 41). Probably live, and on the GM page and phones: check.
- * Theory into Practice and Psychoanalyst say "ask your GM" when a rating is too low (Core pp. 164 and 165).
- "Show me" goes past every species to the bottom (phone)*. Borg implant list squeezed. Small phone: title and numbers collide. Text at 200 percent breaks.

- * No talent requirement is enforced: every talent under "you can't take yet" can be ticked, and Done accepts it. Also live.
- The book checker's full list, with pages: council-builder-0101-rules-check.md. Not checked by the lead yet, except the starred ones here.

Her choices
- A last page that is a reward: a personnel file with two or three plain sentences. Same design for "Your character", which is nearly empty.
- Ask what happened at each career event (optional line; the 24th Century guide p. 13 has questions).
- Help with talents: suggested picks for the role, plain words for the rules terms.
- All at once: descriptions for species, and a printout.
- GM: a plain summary beside the character code; a way to open a saved character again; nudges on rank and year.
- Names at the right, sentences at the left: true to LCARS, but two seats said the eye zigzags.
- Things the books give with nowhere to record them: Human Augment extra talents and flaw, Jelna sex, Illyrian attribute, Nanokin and symbiont traits, Kelpien before or after.

Said and not reproduced: "can't take Bold twice".

Live or only the mockup? (checked 01-01 on a build of the commit that went live, 0330ad6)
- In both: talents taken without qualifying (live needs a search to reach most of them: 20 of 77 show, the list stopped at 80); the hidden talent;
  Bold with no department; Done silent about blank values; the page jumping and focus lost after a pick; the first tap on a step name after typing.
- Every page, not just the builder: the Conn talent Multi-tasking shows the Edosian text on the GM screen, phones and Player Reference too. talentKey
  drops the capital letter, so the two names are one. Look for other pairs.
- Only the mockup: a 19 or 20 wiping the environment already picked (made by the lead's own fix on 01-01; live rolls again by itself).

Fixed on builder-look, 2027-01-01 (nothing live yet)
- Everything under "Do first", and from the book checker's list: free talents aren't offered as picks (Aenar, Deltan, Medusan), Natural Bond and Telepathic Projection need the talent they build on, Old as Dirt in place of Veteran, Lanthanites always Veterans,
  Liberated Borg need a second species, both traits for variants, own trait names (Android, Cetacean), Hologram's second trait, the Sciences track's second trait, traits that come with talents, ranks by career, choices inside talents.
- Fits 260 to 1280 wide (a phone zoomed to 150%). Phones' own large-text setting wasn't tried on a real phone.
- Still to build: docs/rules/builder-steps.json, _gaps (9): the Jem'Hadar hatcheries and Vorta Cloning are the biggest. Three rules wait for her: docs/rules/limits.json, "ask".
