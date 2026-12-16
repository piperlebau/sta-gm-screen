# Council review of the 194 reference-row decisions (2026-12-16)

Reviewer: a fresh, independent subagent (Claude) sitting as the council: the designer, the GM and a player. I did not
take part in the decisions. Sources: the Sheet "STA reference rows: approve as text" (sheet Approve, rows 5 to 198, revision
63, read in full; local copy /tmp/council/sheet.json), HANDOFF.md, DESIGN.md, design/kit/README.md, docs/reference-split.md,
the CHANGELOG entries of 12-09 and 12-10, the three fresh checks (docs/check/fresh-check-1 to -3.md), the code as it is
today (after the 12-16 redesign), and the Core Rulebook 2025 printing (pages read in reading order with pdftotext -raw).
No book text is copied here; page numbers only.

The 12-10 fresh checks already did a careful row-by-row book check, and their FIX notes are in column G. I did not
repeat that work. I looked for what they missed, what changed in the code since, and what the three seats see.
Every cited page was keyword-checked against the book (one false alarm, p. 96, was a split heading: the page is right).

"Book-checked" = I read the page myself. "From the sheet only" = from the Sheet, the reports and the code, not the page.

## Summary

- Rows read: **194** (rows 5 to 198). Ticked (text): 74. Unticked (build): 120.
- **Fine: 119 rows.** With a concern: **75 rows**, in 13 "must look at" findings and 22 smaller ones. Many concerns are
  shared: one finding (the Real dice re-roll gap) touches 12 stat-block rows.
- Concerns by kind (a finding can have more than one kind):
  - Book: 6 findings (M5, M6, M8, M9, M10, M11; plus 4 smaller).
  - Code: 7 findings (M1, M2, M3, M4, M5, M7, M13; plus 6 smaller).
  - GM seat: 5 findings (M5, M8, M10, M12, M13; plus 6 smaller).
  - Player seat: 4 findings (M3, M4, M6, M7; plus 3 smaller).
  - Designer seat: 3 findings (M7, M9, M12; plus 6 smaller).
- Verdict on the principle "text by decision": sound. The ticks are right for advice, story-only and zone rows. The risk
  is not in which rows were ticked but in four shared foundations that many build rows quietly depend on and that the
  app does not have yet (M2, M3, M4, M6). Build those first, or every row that leans on them fails her own standard
  (Help and Real dice; phone and no-phone the same; players never get GM data).

## Must look at

**M1. Row 169 (and 170, 171): Warrior's Spirit, "already automatic". Code bug. Book-checked (pp. 153, 347).**
- Decision: principle (row 166); the sheet says Warrior's Spirit is already automatic.
- Problem: only half true. When an adversary Klingon NPC *defends* against a melee attack and buys dice, the re-roll is
  never offered. The defence marks the re-roll as allowed only when Threat was *added* (`threat: addT > 0`), and for an
  adversary NPC `addT` is always 0, because NPCs spend Threat instead (p. 347: where a player character would add
  Threat, an adversary NPC spends it). p. 153 gives the re-roll both when attacking and when targeted.
- Evidence: src/attack.js:262 (`threat: addT > 0`), :245-246 (`addT = crew ? ... : 0`), :299 (`can = ... dlg.def.threat`).
  The attacking side works (roller.js:339 sets buyT from dice bought).
- Change: count "spent Threat to buy dice" as "added Threat" for adversary NPCs in the defence (one line), with a test.
  Same for The Ushaan. Correct the sheet: "attacking: automatic; defending: bug, to fix".

**M2. Rows 166 to 198 as a group (169 to 179, 181): re-roll talents can't work with Real dice on the GM screen. Code.**
- Decision: automate every special rule with a mechanic.
- Problem: many of these rules are re-rolls (Warrior's Spirit 169 to 171; Wary 172 to 174; Supreme Authority 174; Loyal
  175 to 177; Cultured and Ruthless 177; Greed Is Eternal 178, 179; Manipulative 181). On the GM screen, once dice are
  typed in, the roller hides "Re-roll some dice" entirely. Her standard says every feature works with Real dice. HANDOFF
  9.3 already lists "re-rolling typed real dice on the GM screen" as open work, but no decision row depends on it
  explicitly. The defence re-roll (M1) also rolls digital dice even with Real dice on.
- Evidence: src/roller.js:730 (`canRR = !s.manual && ...`), src/attack.js:263 (`d20()` for the defence re-roll).
  The phone does re-roll with its own flow (player.js:1027-1050).
- Change: build "re-roll typed dice" (pick the dice, type their new faces) as step 0 of the stat-block work, then hang
  each re-roll talent on it. Until then, these rows are not done when built.

**M3. Rows 30, 73, 90, 184 (secrets): log lines go to phones. Code. Player seat, rule 2.**
- Decisions: Hidden X weapons secret until found (30); a secret NPC lie (73); an NPC's held trigger GM-only (90, G);
  cloaking and Reveal (184).
- Problem: the decisions keep these off phone *screens*, but the roll log is shared with phones (when the GM shares the
  log) unless a line names a hidden character. A plain "Romulan Centurion lies (secret): 3 successes" or "Bird of Prey
  cloaks" or "Hidden torpedo launcher found" would reach the players. There is no GM-only log line today.
- Evidence: local/server.js:119 (log filtered only by `veilHits`), src/log.js:8 (no private flag).
- Change: add a GM-only flag to `addLog` and filter it in `publicView()` (with a smoke.py privacy check) before building
  any of the four. Name it in each row's note.

**M4. Rows 134, 24, 56, 72, 159, 180 (and 172 to 174): phone-called rolls get no trait or NPC-talent effects. Code. Player seat.**
- Decisions: more trait choices in the roll dialog (134: impossible, possible, complication range, Piercing); Fine Dining
  counts when set to "makes it easier" (24); scene traits listed in the opposed part (56); evidence raises the Difficulty
  (72); darkness traits don't count for Night Vision (159); The Shroud +3 to target (180); Guile and Cunning (172 to 174).
- Problem: all of these live in the GM roller. "Call for a roll" (the GM sends a roll to a player's phone) has only a
  Difficulty stepper: no scene traits, no NPC talents, no complication range. So the same roll gives a different result
  depending on whether the player has a phone. Fresh check 2 noted this for row 134; it did not reach column G.
- Evidence: src/push.js:105-140 (callRoll; only `cDiff`, line 117); roller.js:302-307 (foe talents only on GM rolls).
- Change: one shared "what changes this roll" block (traits, NPC talents, range) used by both the roller and Call for a
  roll, with the phone shown only the result (Difficulty, complication range), never NPC talent names (rule 2).
  Build it before 134. Add to row 134's G note.

**M5. Row 129: Reversal. Ticked "text is enough" but the decision builds. Book-checked (pp. 318, 326, 328).**
- Decision: add the priced Threat spends; G: fix Reversal, once per adventure, end the scene; a count for Divide.
- Problem 1: the row is ticked, so a build that works from the unticked rows will skip it. The header count "74 of 194"
  includes it.
- Problem 2: the 12-10 batch fixed only the count (2 x player characters present). Still open: once per adventure, end
  the scene (p. 328), Divide the group has no button ("Number of PCs..." has no leading number). New small bug: the same
  "per" rule sets the "Change of circumstances: 2 per trait" count to the number of player characters, which has nothing
  to do with traits (p. 326 says at least 2).
- Evidence: src/push.js:368-370; data/gm.json narrative-threat rows.
- Change: untick row 129 (or note "build"). Add the once-per-adventure mark and an "End the scene" step; a count for
  Divide; default "per trait" to 1.

**M6. Rows 70, 100, 162: three decisions where a tie goes to the FIRST roller. Book-checked (pp. 280, 295, 352).**
- Decisions: a lie needs MORE successes to see through (70, owner); a pursuer needs MORE (100, owner); Threat Gesture
  knocks prone on a tie or less (162, G).
- Problem: the app has one tie rule, "a tie is a success for the active side" (HANDOFF section 10; rules.js oppSet). In all
  three the tie goes the other way. Each build will be tempted to special-case it. Threat Gesture also hits several
  targets at once, each rolling against one creature roll, and there is no multi-target opposed roll; a target with a
  phone should roll their own defence (the 12-16 phone defence flow is for one melee target).
- Change: one opposed-roll option "a tie goes to the first roller", used by Lie, Pursue and Threat Gesture, with a rules
  test. For 162: one creature roll, then a list of targets, each "Roll on phone / Roll here / Type successes" (Real dice).

**M7. Rows 68, 70, 72 to 75: the Social request mode. Designer and player seats. Book-checked (p. 280).**
- Decision: a Social request mode built from the step sheet and the opposed part (asker first, per G), with Lie,
  Evidence, Secret lie, Intimidate and Make an offer.
- Problems:
  - The opposed part it would reuse is pre-redesign: dropdowns for who resists, attribute and department (6 choices
    each), which breaks DESIGN rule 12 (tiles for six or fewer) and rule 11 (built from the kit).
  - The app already has a separate Resist dialog with lies, evidence and severity (sheets.js:95). Two places for the
    same rule will drift.
  - p. 280 says on purpose that social tools have no fixed attribute + department; the mode must not preset pairs.
  - The asker on a phone can't roll first today (G row 68); the resister on a phone needs to roll second against the
    asker's successes. Both phone paths are new work.
- Evidence: src/opposed.js:12-13; src/sheets.js:95.
- Change: design it as one ActionPanel flow (kit principle 2: one flow for every conflict, social colour on the frame),
  with a mockup and the three-seat review before building; fold the Resist dialog into it.

**M8. Rows 60 and 141: the environment's turn each round. GM seat. Book-checked (pp. 265, 325, 328).**
- Decisions: 60 a "Dangerous scene" setting at scene start (+1 or +2 Threat); 141 text (Threat buttons).
- Problem: p. 328 suggests the environment takes a turn every round in the action order (its example: a burning building
  adds 2 Threat each round), and lingering hazards strike at the start of each round. With text only, the GM must remember
  it every round, and the turn tracker has no place for it. Row 141 cites p. 325; the turn and the example are on p. 328.
  Row 60's own example (an alarm mid-scene) is not a scene-start case.
- Change: extend row 60's setting to "Environment: +N Threat each round" shown as a round-start line (play.js:420
  roundStartLines exists), and fix row 141's page to pp. 325 and 328.

**M9. Rows 184 to 187, 190, 191: the cloak "shields 0" and "until Revealed". Book-checked (pp. 220, 304).**
- Decision: while cloaked shields 0; can't be targeted until Revealed.
- Problem: p. 220 says shields are *down*, not emptied. If built as "set the shield track to 0", the owner's answer 8
  (shields stay down until a Prepare raises them) brings them back at 0, a different ship. Also p. 220 allows an attack on a
  cloaked ship when the attacker has "found some way" to detect it: Reveal and Anti-Cloak Sensors are two ways, not all.
- Evidence: src/stations.js:178 (the existing lowered-shields state, `c.shieldsDown`).
- Change: word F as "shields down (the existing lowered-shields state; the track keeps its value)". Add a GM "They can
  target it" override for other ways of detecting.

**M10. Rows 47 and 49: Communicator lost and No translator. GM seat (any table), book-checked (p. 247).**
- Decision: a "Communicator lost" switch; with it on, a "No translator" trait and social rolls with other-language
  speakers flagged.
- Problems: the app has no language data anywhere, so "other-language speakers" can't be detected; the flag has nothing
  to key on. p. 247 says translators are in communicators only since the late 23rd century, so for a 22nd-century table the
  switch gives the wrong result. And p. 247's effect is "can't converse", not a roll modifier. It is a rare story event.
- Change: keep 47 and 49 as text, plus an "Add trait" quick pick on the character (Communicator lost / No translator).
  Revisit with the zone tracker (row 81).

**M11. Row 31: small craft power. Book-checked (pp. 185, 232, 233).**
- Decision (her ruling): Warp and Regenerate Shields locked until power is rerouted to Engines or Structure; the reroute's
  effects then apply to that roll.
- Problem: p. 185 says that when Reserve Power is used for Warp or Regenerate Shields, the ship's assist die is rolled as
  usual. Applying the reroute's effect (assist die counts as a 1) to those rolls gives small craft a bonus full ships never
  get on the same actions. Also: the Shuttlepod is sublight (p. 233), so it has no Warp at all; and whether the reroute is
  once per scene (as Reserve Power is) is not said.
- Change: ask her: "reroute enables the action, die rolled as usual (closer to p. 185)" or keep the bonus as a labelled
  ruling. Add "no Warp for sublight craft" and "once per scene" (ruling) to G.

**M12. Cross-cutting (rows 12, 29, 30, 33, 34, 35, 38, 40, 41, 91, 104 and the cloak): the card budget. Designer and GM seats.**
- Decisions add about 20 switches, pickers and badges to character and ship cards: Which item, Armour, Part of uniform,
  Concealed, Communicator lost, Minor injury, Holding, Phaser fitted, Escape transporter, Module, Can land, Found,
  Inhibitors on, Turns, Cloak, It moved.
- Problem: the board's card (BoardFocus and the pop-out card) must fit 1280x670 with nothing cut off (DESIGN rule 8), and
  the GM mid-fight needs state, not setup. Most of these are set once (module, phaser fitted, uniform, Turns).
- Change: one rule for the build: setup choices go in Edit (or the ship's setup), the card shows only a StatusMark when
  something is on, and a control shows on the card only while it can be used now (rule 6). Write it into DESIGN.md before
  the first of these is built.

**M13. Rows 166 to 198: the sheet's own coverage. From the sheet and fresh check 3 (not re-read).**
- Problems:
  - Four stat blocks in the same pages are not in the sheet: Rear Admiral Thy'ran (p. 354), DaiMon Skel (p. 360), the
    Jem'Hadar First (p. 361), the Berengarian Dragon (p. 368). All four are in data/npcs.json (lines 244, 1209, 1380,
    1538). Fresh check 3 flagged it; nothing was added.
  - Rows with nothing to build are unticked: 192 (story only), 195 (no rule), 196 (needs zones), 198 (an ordinary roll).
    The "120 to build" count is inflated.
  - Built per stat block, the automation would not reach the 79 Allies and Adversaries NPCs she chose to add (12-10), or
    homemade NPCs with the same rule names.
- Change: add the four blocks; tick 192, 195, 196 (zone tracker later), 198; build every NPC rule as a by-name entry in
  talentfx.js (TALENT_FX or TALENT_OTHER), so any NPC holding that rule gets it.

## Smaller

| Row | Rule | Decision | Problem and evidence | Suggested change | Check |
|---|---|---|---|---|---|
| 53, 93, 129 | Round up; Immediate spends; Reversal | G notes "bug confirmed", "to fix" | Fixed 12-10: shipfire.js:96, :185 (ceil); roller.js rollExtra (Momentum only); push.js:368 (count). G still reads as open | Mark done in G so nobody reworks them | code |
| 61 | Threat spends table | Build a Reinforcements option | Built except the "Starship reinforcement: Its Scale" row, which still has no button (push.js:367: no leading number) | Reword F as "fix: a button for the starship row" | from the sheet only |
| 63 | Long-term tracks | A "Long-term" option on tracks | 12-10 she made the Toolkit's long-term projects an optional rule (switch, off by default); Core's example limits rolls to once per mission (p. 273) | One feature: the option plus a roll limit (per scene / mission), under the same switch or not, her call | book-checked |
| 19, 186 | Prestigious Posting; T'Liss Prototype | Build | Service records: HANDOFF 9.7 says "only when someone plays one" | Sequence after a table uses one, or note the exception | from the sheet only |
| 83 | Sprint | A Sprint option on the phone and the GM roller | Its point is crossing terrain, which isn't tracked; the existing roller already does Difficulty 0 Fitness + Conn | A preset in the roll panel (two pair tiles), successes logged "for terrain"; the move waits for zones | book-checked (pp. 287, 289) |
| 50 | Technobabble | A roll button naming rows, with page buttons | Two page refs in one dialog breaks DESIGN rule 4; Real dice means typing 5 (p. 266) or 4 (p. 267) numbers, not in G | One button per table, one citation each; a Real dice entry | book-checked |
| 52 | Example Difficulties | A "?" by the Difficulty box | No icon button in the kit (rule 11); the own-words guide exists (tasks.json "setting-difficulty") | A link button "Difficulty guide" | from the sheet only |
| 29 | Transport Inhibitors | Switch; transporter rolls say they fail | p. 225: such tasks just fail. A roll that can only fail is a dead end (rule 6), and there is no transporter roll type | While on, hide Transport on that ship and show the trait | book-checked |
| 90, 111 | Ready / Holding | Holding status, Trigger now | The turn word "Ready" (roster.js:195) clashes with the book's Ready action. Who taps "Trigger now" for a phone player is not said | Keep "Holding" in the UI; the phone gets "Trigger now" for its own character | from the sheet only |
| 104 | Scale 7+ turns | A Turns setting | The D'Deridex is now Scale 7 (ships.json), so this hits a common Core enemy, not just the Borg | Default "All its turns" (today's behaviour, p. 298 first option) | book-checked |
| 105 | Bridge positions | Text | Row 106's build gives all 7 positions; then 105 is built, not text | Note it in G | from the sheet only |
| 109 | Prepare for Warp | Warp warns without it | p. 302: Warp needs a Prepare; weapons already block without it | Block like weapons, with the reason under Help | book-checked |
| 34, 35 | Shuttle options; runabout modules | Tick boxes; module picker | Fresh check 1's costs (phaser Escalation 1, transporter Opportunity 1, module Opportunity 1, combat also Escalation 1), the starbase-only condition and the Sensor module's talent are not in G | Copy into G | from the sheet only |
| 13, 25, 49, 64, 74, 91, 100, 104, 109, 113 | Various | Various | Fresh-check notes with an OK verdict were not copied to G (civilian column; phone path; era; Fatigued overflow; Immune to Fear; minor injuries left out of Defeat; pursuer's Reserve Power; 5-dice limit; same-turn Prepare; Comms and Navigator stations) | The build must read the reports, or copy these into G | from the sheet only |
| 91 | Injury complications | Minor injury option | p. 292 also lets a complication re-open a treated Injury | Add "re-open a treated Injury" to the complication choices | book-checked |
| 37, 44 | Teams; Requisition | GM-screen dialog | Player seat: asking for gear or a team is the players' call, and the phone can't ask | Later: a phone request into Incoming (not needed for standard 3) | from the sheet only |
| 178, 179 | Greed Is Eternal | Principle | Reminder text says "add 1 Threat"; an adversary NPC spends it (p. 347) | Word NPC reminders as "spend" | book-checked (p. 347) |
| 14, 15 | System and department uses | A column; a 36-pair grid | Rules view tables are not in the kit yet (kit README "Not in the kit yet") | Add the table part to the kit first (rule 11) | from the sheet only |
| 156, 159, 161, 24 | Machine; Night Vision; Sturdy; Galley | "Automatic" | The planned Guide-only mode (no maths, sheet header) will need these as words | Give each automation a one-line text for that mode | from the sheet only |
| 81 | Communication by distance | Text; ties to Communicator lost | Depends on M10 | Follows M10 | from the sheet only |
| 173 | Group Ambush | Automate (G) | "Its group" isn't a thing the app knows; the GM must pick the subordinates | A pick of NPCs in the scene when ticked | from the sheet only |
| 171 | Moq'var | Personal Threat 10 | Depends on M1 for Warrior's Spirit's defence | Follows M1 | from the sheet only |

## Checked and fine

5, 6, 7, 8, 9, 10, 11, 16, 17, 18, 20, 21, 22, 23, 26, 27, 28, 32, 36, 39, 42, 43, 45, 46, 48, 51, 54, 55, 57, 58, 59, 62,
65, 66, 67, 69, 71, 76, 77, 78, 79, 80, 82, 84, 85, 86, 87, 88, 89, 92, 94, 95, 96, 97, 98, 99, 101, 102, 103, 106, 107,
108, 110, 112, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 130, 131, 132, 133, 135, 136,
137, 138, 139, 140, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 157, 158, 160, 163, 164, 165,
166, 167, 168, 182, 183, 188, 189, 193, 194, 197.

(Fine means: the decision and its column G note match the book and the code as far as I checked, and the seats raise
nothing new. Rows 8, 10, 15, 16, 20, 41, 44, 56, 59, 68, 106, 156, 159, 161, 162 and others were fixed by column G; I
read G as part of the decision.)

## Not checked
- I did not run the app or any tests. Code claims are from reading the source.
- Stat-block numbers (rows 166 to 198) were not re-read; fresh check 3 did that.
- The four missing stat blocks (M13) were not read in the book.
- Pages 88-89, 94-95, 96, 141, 153, 185, 188, 216, 220, 225, 232, 247, 265, 273, 280, 287, 289, 292-293, 298, 302-303,
  325-328 and 347, 352 were read in full or in part; the rest were keyword-checked only.
