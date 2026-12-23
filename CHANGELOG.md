# Changelog

One entry per task, newest first. Whoever does the work fills this in and commits.

Format:
## 2026-12-23 Recheck with proof, her calls on the book check (Claude Opus 5.5)
- Her concern: other unread claims like the pattern enhancer one. The 193 items the 12-18 checkers marked Correct were
  rechecked blind, each statement backed by exact book words that a script confirmed on the page
  (tools/recheck/). 181 held, none Wrong. Report: docs/check/recheck-1223.md.
- Fixed: Vorta "may" roll 2d20; Technopathy "holding and operating"; Telefocals' trait and downside; Psychokinesis
  numbers; an allied NPC adds talent Threat (talentfx.js npc flag, p. 347); the Quickstart machine's comms; the round
  steps' minor action (p. 288).
- Her calls: a tie sees through a lie (social.js, opposed.js, conflict.json; pp. 256, 281 over p. 280's "more"); no
  hurry is fully free, Escalation included (p. 238; replaces the 12-18 ruling below, reverted from a8cd524);
  Overburdened counts items (gearOverList); pattern enhancers 3 for a set; See All, Admit Nothing counts any Momentum;
  Battle stations explains Prepare once anyone has acted (roster.js); the 24th Century ship talents in the spaceframe
  builder; Fill standard gear guesses the major department (gearGuessMajor) and the GM can change it.
- Tests: rules (434), GM (recheck1223; the lie tie), phone (lie check number). Full suite ALL OK.
## 2026-12-18 Drift and never-read check, coverage refresh; Stress to the group (Claude Opus 5.5)
- Her request: check whether summaries drifted from the books, read every book the app uses, and refresh coverage. Five
  fresh checkers, 213 items (texts changed since the 12-02 check; the 24th Century guide, Technical Manual, Quickstart,
  Toolkit and Allies and Adversaries content; rule text in code since 12-02). Two agents refreshed the coverage reports.
  Every finding verified in the book by the lead. Results and her open calls: docs/check/drift-report-1218.md.
- Fixed: Starship Expert (data and reminder), Radiation Spike, Hugh's page, Moq'var's Hardy note, gear role benefits
  (Core pp. 136 to 138: Chief Engineer, Chief of Security, Chief Medical Officer; the Merchant as a tick), civilians'
  standard issue, the multi-key, the translator, isolinear storage, Red alert only on attacks (Toolkit p. 29),
  Telepathic Projection and Mental Repository reminders, three page citations, the builder's 24th Century talent label.
- Coverage: Core 21 Missing; other books 404 Missing in 36 features (docs/coverage/missing-shortlist-1218.md).
- New (build list item 13, Sheet row 64): Stress to the group, in the Scene menu (Core p. 277): why, how much, who; past
  the maximum the track fills with a complication; phones told.
- Tests: rules (gear role benefits, civilians), GM (Stress to the group). Full suite ALL OK.
## 2026-12-18 Gear, part 2: Obtain gear, and Ask for gear on the phone (Claude Opus 5.5)
- Build list item 1 done (Sheet rows 37, 40, 44, 46, 59; mockups R2 to R4; her answers of 12-18).
- GM: the Gear panel's main button, Obtain gear (gearpanel.js). Time: No hurry (free) or Time matters; Time matters
  is the default with a hostile NPC in the scene or a challenge under way. One list: items, armour and suits, teams,
  weapons (from the weapons table: those with a cost, and standard ones; not "Not available"). Costs (gear.js gearCost,
  Core pp. 238 to 240): Opportunity per pick from Momentum (a box) or Threat; Escalation in Threat, once per kind;
  medical devices 1 less in sickbay (p. 246), the environment suit free in a deadly environment (p. 245), both as
  ticks that show only when they apply. Its own standard issue isn't offered; a 23rd-century item only in a campaign
  year before 2300.
- Obtained: items carried, armour worn (one at a time; Protection changes by the difference), weapons carried and
  added to their weapons, teams as scene traits, a medkit's hypospray. Overburdened (p. 240) is a scene trait per
  character, its Potency the number over, kept in step when items are added or put down.
- Her ruling (12-18, from a close reading of pp. 238 and 239): No hurry waives Opportunity only. Escalation is still
  paid in Threat: the book charges it when the item is obtained, for what it signals, not for the time; and if planning
  ahead waived it, arming up before a mission would always be free. A weapon obtained either way counts as drawn
  (c.drawn), so its first attack doesn't charge Escalation again. (First built as fully free; changed the same day.)
- Phone: My gear (standard, carried, worn), and Ask for gear: ticks in four groups, what it would cost if time
  matters, a carrying warning. It waits in the GM's Incoming (Open it, Decline); the GM's panel opens with the picks
  filled in, and the phone is told what it got, or that the GM said no.
- Tests: rules (11 cost checks), GM (the obtain and ask flows), phone (gear1218). Full suite ALL OK.
## 2026-12-18 Gear, part 1: the gear list, starting gear, the Gear panel (Claude Opus 5.5)
- Build list item 1, part 1 of 2 (Sheet rows 10, 12, 39, 43, 45; mockup R1; her answers of 12-18).
- data/gearlist.json: 29 entries with costs, book and page, own words. Core pp. 240, 244 to 247; Technical Manual
  pp. 56, 57 (chronometer, emergency transponder, exocomp, isolinear storage, life support belt (23rd century),
  telefocals). Not added: the Technical Manual's medical shotgun (p. 73, no cost printed) and transport inhibitor rifle
  (p. 86), and 32nd-century programmable phasers and uniforms (p. 43): weapons and eras for a later decision. Allies and
  Adversaries has weapons only in NPC stat blocks (already in the NPC data). The campaign guides have no gear costs.
- src/gear.js (GM page, phone, reference, builder): c.gear = {std, carried, worn}. Starting gear (Core p. 141): Starfleet
  sidearm phaser type-1; type-2 for security staff and lieutenant commander and up (row 10's check note); civilians
  none; engineers a toolkit, medical staff a medkit and its hypospray (rows 39, 43, 45), comms officers an audio receiver,
  all as standard issue (free, not carried). Carrying (p. 240): 2 items, a large one counts 2; more is Overburdened.
  Ruling (12-18): "security staff" means a security role (Chief of Security, Chief Tactical Officer, Bodyguard) or a
  career whose major department is Security. The book's military careers aren't in the builder.
- Builder: the exported character carries gear and weapons; the done page and the printed record list them. The old
  sidearm line and its unreachable branch (row 10's check note) are gone. All-at-once characters have no career or
  rank, so the GM fills their gear.
- GM: Gear under the Sheet opens the Gear panel (R1): standard, carried 2 of 2 with Put down, worn with Take off
  (Protection drops by its amount), Personal Effects "which item?" (row 12). No list yet: Fill standard gear, from rank
  and role (a rank means Starfleet). Putting the medkit down takes the hypospray from the weapons.
- Every sheet (GM, phone, reference) shows a Gear part. Tests: rules (20 gear checks), builder, GM. Full suite ALL OK.
- Part 2 next: the Obtain gear panel (R2), the phone's Ask for gear (R3, R4), teams, the Overburdened trait.
- Her answer (12-18): skip the medical shotgun and the transport inhibitor rifle (both need new attack rules).
## 2026-12-18 Mockup row R: gear (Claude Opus 5.5)
- Build list item 1 (docs/check/build-list-1218.md): Sheet rows 10, 12, 37, 39 to 46, 59; her answer 1 of 12-10.
  R1 a character's gear (standard on one line, carried 2 of 2, worn); R2 Obtain gear (no hurry is free; when time
  matters, Opportunity from Momentum or Threat, Escalation always Threat; carrying limit in red); R3 the phone's My
  gear and Ask for; R4 the GM confirms a phone's ask in the same panel. Book: Core pp. 238 to 240, 244, 246.
- Builder starting gear has no mockup: it is the existing equipment line on the last step, filled from rank and division.
- The canvas's 52 older pages carried an older copy of the parts kit (from a path outside the repo). The generators now
  read design/kit; all pages regenerated. Only the embedded kit lines changed (checked by diff).
- Her answers (12-18): 1) a full carried-gear list on each character (the builder fills it at the start); 2) Obtain
  gear starts on No hurry, but on Time matters during combat or a challenge; 3) Ask for gear on the phone stays, kept
  small (the GM screen does everything without it).
- Not built yet.
## 2026-12-18 Rule 1 clean-up: copied rule sentences reworded (Claude Opus 5.5)
- HANDOFF item 5. 43 rule texts in species_a.json, species_b.json and talents.json shared 12 to 22 words with the
  books. All 43 are reworded and now share no run of 7 words. Same meaning; 3 small fixes from reading the book:
  Disarming Nature (Caitian, Species Sourcebook p. 28) lowers the Difficulty only if you choose ("may"); Visual Spectrum (Efrosian, p. 42):
  place and situation traits have no effect on the Difficulty (we said "don't raise"); Joined (p. 154): a past host
  had "experience or expertise" (we had expertise only).
- Copies of the old text: the Vorta Negotiator and the three Son'a NPCs (npcs_homemade2/3.json) now carry the new
  species text. The Science Officer role benefit (lifepath.json, 14 shared words) is reworded too.
- Why the 12-04 scan said 34: tools/prepare_books.sh made only `-layout` text, which mixes the two columns and hides
  most copies. New tools/copy_scan.py reads reading-order text (prepare_books.sh now also writes /tmp/sta/raw/: both
  Core printings, the Species Sourcebook, the Quickstart) and checks every string field. It found 43, including one
  (Xindi-Arboreal) made of two book passages.
- Code: extraFocuses (rules.js) skipped a time-limited focus only on "for the rest of"; it now also skips "until the
  adventure/session/scene/mission ends". rules_test caught it (Joined counted as a creation focus).
- Left: 181 fields in the three files still share 7 to 11 words (46 at 7, 55 at 8, 44 at 9, 14 at 10, 22 at 11).
  Many are stock game phrases. npcs.json has 5 NPC values at 12+: stat-block names, kept as data.
- Tests: full suite ALL OK.
## 2026-12-18 Social request mode, mockup row Q (Claude Opus 5.5)
- GM (Q1 to Q3, Q5, Q6, Q9): a Request button on every character card, and on the social conflict steps. One panel:
  who's asked and what for, the social tools, the asker's roll, the resist roll, the outcome picked then applied. Each
  roll: here, typed (real dice), or the player's phone, with Take over. Book rules as in HANDOFF section 10.
- Tools: evidence and offers need no roll. A lie: straight (the target rolls now; more successes sees through it) or
  secret (no roll; GM-only log). Intimidation: both roll, the stronger position moves the bar; a fear trait, and
  either way a "Bad blood" scene trait (p. 282).
- Phones: Q4 comply or refuse after losing, with the Stress it costs (the GM can still pick); Q7 "Is someone lying?"
  while an NPC is in the scene, never saying whether anyone lied, with the GM's optional 1 Threat a check; the GM's
  Incoming shows any secret lie and the number to beat, then Seen through (the lie goes, the liar takes a complication)
  or Still believed. Q8 Make a request from the phone, real dice too: it waits in the GM's Incoming, then opens the
  panel with the roll folded in.
- No names in buttons or labels; tested with a 33-character name. Request is on the board's card, not the narrow
  pop-out (it would push a Notable's nine buttons to two rows at 1024); the social conflict steps have it too. The old "Resist with Stress" step stays: it's for any
  consequence, not only requests.
- Tests: gm_test social1217; phone_test social1217.
- Fixed the same day: social rolls on a phone went through the plain task screen, so an asker's roll counted as a
  success against Difficulty 0 and banked Momentum, and a resister's spare Momentum could be banked on the phone and
  again on Apply. Now the asker's and liar's rolls just count successes ("that's what they must match"), no phone
  banks Momentum from a request, and the GM screen adds it once. Lie and threat rolls now give the winner their
  Momentum too (p. 256). Fatigued (p. 256 external factors, p. 277): the one setting the bar scores 1 success less
  (none with the shut-down attribute); the one resisting needs 1 more.
## 2026-12-17 Words about characters (Claude Opus 5.5)
- The owner: characters and NPCs can be any gender, so no he or she for characters the app doesn't know. DESIGN.md
  "Words about characters"; a HANDOFF working rule; rules_test checks the app's text and our rules examples.
- Reworded four rules examples (conflict.json) and one task example (tasks.json). The app's own text had none. Named
  characters from the books and shows keep their pronouns; book titles stay as printed.
- Mockup row Q (social request) reworded the same way.
## 2026-12-17 Threat Gesture rechecked against the book (Claude Opus 5.5)
- The owner asked whether the book really has no ruling. No rule for Threat Gesture itself (only p. 352, in every book),
  but the general rules settle it: the reactive side rolls whatever attribute + department fits, the GM's call (pp. 89,
  256, 280). The Presence + Command default is gone: the GM picks, and Roll here / Ask their phone wait for the pick.
- Fixed: by p. 256 the creature is the active side, so a target who beats it wins Momentum, 1 per success the creature
  fell short. It was missing (here, typed and on the phone).
## 2026-12-17 Council items M6, M8, M10 (Claude Opus 5.5)
- Opposed rolls (M6): "A tie goes to them" in the opposed part (seeing through a lie, p. 280; a chase, p. 295): the
  roller needs 1 more than the resister scored; the tie point is no success short (rules.js oppSet, oppGain). Phone
  calls carry it (res.tie).
- Threat Gesture (M6, Core p. 352): a creature card button, once per encounter. One roll, Presence + Command or
  Security (or typed); each player character here then rolls here, on their phone, or types successes. A tie or less
  knocks them prone (also when the phone's result comes back, opposed.js oppPhoneResult). What the targets roll isn't in
  the book: the GM picks, Presence + Command by default (a ruling, not yet raised).
- The environment's turn (M8, p. 328): the Threat dialog sets this scene's +0 to +3 Threat a round; Next round adds
  it, with a line at the round's start and in the log.
- Communicator lost / No translator (M10, p. 247): the scene trait box suggests both for each crew member here.
- Tests: gm_test gesture1217, env1217; phone_test gesture1217.
## 2026-12-17 Experimental Vessel and Tachyon Detection Field (Claude Opus 5.5)
- Experimental Vessel (the Prototype service record, Core p. 216; the T'Liss stat block points there, p. 365, her answer
  9): when the ship assists, its die is a complication 2 wider (18 to 20 on a normal roll). GM roller (its own range for
  the ship's dice, a line saying so), Ask to roll (call.assist.proto) and the phone's dice. Edit ship: "Problems worked
  out (a milestone refit)" turns it off (c.protoFixed).
- rollTally: arange (the first assist die's own range) and a more die's range; returns compA.
- Tachyon Detection Field (Game Toolkit p. 29): Reveal finds every hidden ship, not one at random. Added to
  ship_talents.json with "book"; its library entry gives the page in the text (the viewer can't open that book).
- Tests: rules_test (3), gm_test proto1217.
## 2026-12-17 Her answers to the rulings audit (Claude Opus 5.5)
- Extra minor and extra major actions: players may add Threat for them (p. 288 opens with extra actions coming from
  Momentum or Threat), replacing her answers 2 and 3 of 12-10. Direct stays Momentum only (p. 289). Roller, phone,
  rules text (conflict.json, starships.json).
- Cloak found "some other way": the GM picks +2, +1 or no change when pressing "They can target it"; the lowest way
  that applies counts (rules.js cloakMod).
- Supporting characters trained by milestones: up to 11 and 4 (p. 167), was 12 and 5.
- Character arcs: none of a finished arc's adventures count again; the next arc starts fresh (rules.js arcLength).
- Former Initiate and Joined: only as p. 154 says (Joined may be taken after Former Initiate).
- Lies and evidence (pp. 279 to 282): each counts as an extra success for the asker, +1 Difficulty to resist (the
  opposed part's "In their favour") and +1 Stress if they resist after losing. Help text and the rules entry say so.
- Kept as they were, now hers: NPC ship "until your next turn" effects (next round), saucer rejoin (add both).
  Natural Protection X: rechecked, the book settles it (p. 352: "has X"), the app matches.
- HANDOFF section 10 and docs/review/rulings-audit.md (Status) updated. Tests: rules_test (cloak, arcs, Former
  Initiate), gm_test fixes1210 (extra major with Threat).
## 2026-12-17 Cloaked ships the players had already seen (Claude Opus 5.5)
- The owner: a ship the players had seen before it cloaked keeps what they saw (earlier log lines and the cloak's own
  line); anything logged after it cloaked doesn't reach the phones. A ship they never saw (veiled, or in a scene
  prepared ahead, when it cloaked) stays fully hidden. Either way it's out of the turn list while cloaked and unfound.
- After it decloaks, lines from the time it was cloaked and unfound by the players' ships stay hidden (c.cloakGaps).
- rules.js cloakOn sets c.cloakSeen and c.cloakT; cloakOff records the gap; server.js cloakLater and inCloakGap.
- Tests: phone_test cloak1217 rewritten (10 checks).
## 2026-12-17 Cloaked ships unseen by the players; the rulings audit (Claude Opus 5.5)
- Phones (server.js cloakHid): a cloaked NPC ship is veiled like a hidden one (no log line naming it, not in the turn list,
  never shown acting) until a players' ship finds it with Reveal, the GM says "They can target it", or a players' ship in
  its scene has Anti-Cloak Sensors (Core pp. 220, 304, 367). The owner's request.
- "It moved" and "They can target it" log lines are GM only.
- Rulings audit (docs/review/rulings-audit.md, a fresh agent; 23 of my rulings against the books): 13 match, 1 differs,
  8 real gaps, 1 choice written as a reading.
  - Fixed: Efficient Evasion counts the pilot's own streak, not the ship's (p. 158).
  - Wording: the lie severity comment (rules.js) now says it's a ruling; HANDOFF's Prepare and Warrior's Spirit lines.
- HANDOFF: her 12-10 answers 2 to 12 and the alert decision listed in section 10; two working rules (search for her
  earlier answers before asking; never call a choice "the plain reading").
- Tests: phone_test cloak1217; gm_test helm (Efficient Evasion per pilot).
## 2026-12-16 The Cloaking Device (Claude Opus 5.5)
- Stations, Tactical: Cloak (Control + Engineering, Difficulty 2, assisted by Engines + Security; Reserve Power, none for
  an NPC ship), Decloak (a minor action), and "They can target it" (the GM's call for the book's other ways). Helm: "It
  moved". Core pp. 220, 304, 305, 367; her answers 7 to 9 of 12-10.
- Cloaked: shields down (maximum 0, what they were kept), no raising them, no firing or ramming. After decloaking the
  shields stay down until Prepare raises them (answer 8, confirmed 12-16); the log says so.
- Targets: a cloaked ship is listed in Fire only for a ship that found it with Reveal (+2, until it moves or warps) or
  has Anti-Cloak Sensors (+1, never both). Area extra targets too. The old manual "+2 hidden target" tick is gone.
- Reveal marks one hidden ship (at random if several) for the ship that rolled it; a GM-only log line when that ship is
  veiled from the players. A hint when a hidden ship has Reduced Sensor Silhouette.
- The T'Liss's early cloak: Difficulty 3, no warp while cloaked (p. 208).
- Card chips: Cloaked, Found by, Shields down.
- Fixed: tiles in Stations (Reroute Power's system, Alert status) were squeezed to slivers beside their button. A label
  kept for screen readers no longer becomes a row cap.
- Tests: rules_test cloak checks (9); gm_test cloak1216.
## 2026-12-17 Small craft power, NPC talents on Ask to roll, two tidies (Claude Opus 5.5)
- Small craft (the owner's ruling, Core pp. 185, 232, 233): Warp needs power rerouted to Engines, Regenerate Shields to
  Structure. The roll uses that power up and the ship's die is rolled as usual (no reroute bonus). Reserve Power isn't
  touched. A Sublight craft (the Shuttlepod) can't warp at all. The Stations dialog says why a button is off.
- Ask to roll (council M4): NPCs here with Guile and Cunning or The Shroud are listed for the GM to tick, as in the
  roller. The phone gets only the Difficulty. Guile and Cunning spends 1 Threat from the pool (p. 347); the log line is
  GM only. It won't send without the Threat.
- The GM roller lists the same two NPC talents on a player character's roll; The Shroud on a player character (a
  Jem'Hadar) on a GM roll.
- Edit ship: "Worked out from the numbers above" sits centred in its bar.
- Tiles: a hyphenated word wider than its tile may break at a hyphen again ("Hand-to-Hand" overflowed its tile).
- Tests: gm_test smallcraft1216, hidetal1217; phone_test hidetal1217.
## 2026-12-16 Edit ship and the phone's Edit my character in LCARS rows (Claude Opus 5.5)
- The rows are one kit now (common.js eRow, eNum, eText, eArea), used by Edit, Edit ship and the phone's Edit my
  character.
- Edit ship: Name, Registry, Whose ship (tiles), Scale, Systems and Departments (number blocks), Limits (Resistance and
  Max shields), Crew (tiles, "None" for a players' ship), the weapons (the list, Add a weapon, Mounted as tiles) and
  Notes, all in rows.
- Phone, Edit my character: the same rows, with each cap over its row and the numbers three to a line (a phone has no
  room for a cap beside six blocks). Max Stress empty says "Auto".
- The number boxes are 44 px tall (DESIGN rule 7, tap size): the whole block is the tap target.
- Full suite: ALL OK (design re-run after the tap-size fix).

## 2026-12-16 Edit in LCARS rows (Claude Opus 5.5)
- Piper: the edit screens were dull and off-theme. Edit (roster.js editChar) now uses the attack panel's LCARS rows: a
  label cap on the left (Name, Attributes, Departments, Limits, Forcefield, Traits, Focuses, Values, Notes), then the
  numbers as joined lilac blocks with a big numeral and the name in small capitals (the block being typed in lights up
  in the picked colour with a ring; no number arrows), the forcefield as tiles, and the words in long wells rounded on
  the right. Max Stress, Personal Threat and Protection are blocks the same size as the others, on one row; the long
  Stress note is a line under it, with the live "worked out" text. Under 1100 px the caps and names shrink to fit.
- The setup "Rules" row from mockup Q1 comes with the first rule that needs it (a hidden weapon, night vision...).
- Full suite: ALL OK.

## 2026-12-16 Three of the council's shared pieces (Claude Opus 5.5)
- Re-roll typed real dice on the GM screen (council M2): the dice of a typed roll can be picked to re-roll. The picked
  dice are rolled at the table and their new values typed in boxes under them; the button waits ("Type the new
  values"), and nothing is paid (Determination, a value's Threat) until every value is in. The phone already did this.
  Test: gm_test typedrr1216.
- GM-only log lines (council M3): addLog(text, scene, id, {gm: true}) marks a line GM only. The table server never sends
  it to a phone; the GM's log shows "GM only" on it. In All rolls, with rolls shown to players, each line has "Hide from
  players" / "Show to players". For the secret rows still to build (a hidden weapon, a lie, a held action, a cloak).
  Test: phone_test gmlog1216.
- Ask to roll has the scene's traits (council M4, first part): the same block as the GM's roll (roller.js
  sceneTraitsHtml), so the phone's Difficulty includes them, and the phone sees which traits changed it ("Darkness +2").
  NPC talents that change a player's roll (Guile and Cunning, The Shroud) are not in it yet. Test: phone_test
  calltraits1216.
- Full suite: ALL OK.

## 2026-12-16 Row 129: Reversal, Divide the group, trait count (Claude Opus 5.5)
- Row 129 unticked in the Sheet (council M5): it had build work in it.
- Reversal (Core p. 328): once per adventure. After it is spent, End this scene opens at once (the scene ends
  unresolved), and its button reads "Used this adventure" until End the mission.
- Divide the group (p. 328): it had no button ("Number of PCs in the larger part"). Now "1 per PC in the larger part",
  with a count that starts at the larger half of the player characters in the scene.
- Change of circumstances ("2 per trait", p. 326): the count started at the number of player characters; it starts at 1.
- Test: gm_test fixes1210 (5 more checks). Full suite: ALL OK.

## 2026-12-16 Council review of the 194 decisions; Warrior's Spirit for NPCs (Claude Opus 5.5)
- A fresh agent checked the 194 reference-row decisions from the designer, GM and player seats, with the book and the
  code: docs/review/decisions-council-review.md (119 fine, 75 with a concern; 13 to look at, 22 smaller).
- The Sheet: rows 192 (Moopsy, story only), 195 (Sehlat, no rule) and 198 (Tribble, an ordinary roll) ticked; row 196
  (Hook Spider's Web) waits for the zone tracker. 77 of 194 ticked.
- Fix (row 169): an enemy Klingon defending in melee never got Warrior's Spirit, because the re-roll needed Threat
  added, and an NPC spends Threat instead (Core p. 347 mirrors it; p. 153). Now an NPC's Threat-bought defence dice
  count; the hint says "spending Threat" for an NPC. Test in gm_test ships_talents.

## 2026-12-16 Step 5, part 2: frame bars, the drawer, the kit's board parts (Claude Opus 5.5)
- D: the rule search's results, the NPC list and Start here have FrameBar headings, like the Rules strip (they were
  orange boxes).
- The rule drawer has the LCARS frame (a lilac rail, the title over a rule) and, when there's room, opens beside In this
  scene instead of over it (review, Designer Smaller 5). With the book's page open too, or under 1100 px, it keeps its
  place on the right.
- G: a row waiting on a player's phone (a roll asked for, a hit sent, or a defence sent from the attack panel) says On
  phone. "Goes down" is not done: the hit panel says it already.
- F: the parts kit has the board's parts: BoardFocus, TurnChooser (with PickPills) and PopCard, each with its rules and
  a preview; SceneRow's README lists the marks; the kit README's tables point to them.
- Full suite: ALL OK.

## 2026-12-16 Step 5, part 1: the phone's panels and attack; two GM dialogs (Claude Opus 5.5)
- Step 5 (move everything else over) started. The order is in HANDOFF section 9.
- Phone attack: the defender's successes started at 1, so a skipped defence counted as one success (the same bug as
  the GM's, fixed this morning). Now the box starts empty and Continue to the roll waits: the line says the target
  defends first and the GM tells you their successes (Core p. 290). testkit patk_go types 1 for older tests.
- Phone panels have the GM panel's LCARS frame: a rail down the left in the part of the game's colour (combat red for an
  attack, a hit, Defeated or a defence roll; the task colour otherwise), the title in that colour over a rule, and a
  rule over the buttons. The old rounded blue box is gone.
- Phone Edit my character: the text boxes with no type (name, species, focuses, traits) were white; they are the dark
  fields now, on every dialog.
- GM End this scene: the three ways on are kit tiles ("Same place", "Somewhere new", "One you prepared", each with its
  line under it).
- GM Add to roster: the ten kinds are tiles with a short name and a line under it, not a dropdown.

## 2026-12-16 Piper's picks on the review's "maybe intended" items (Claude Opus 5.5)
- 1: a picked tile (and a picked pick button) has a dark ring inside it as well as the lilac fill, so it shows by shape
  too; the fills are only 1.89:1 apart. Kit bundle.css and the ChoiceTiles README; DESIGN rule 13.
- 2: the phone's department cap stays (approved with mockup J3).
- 3: the Attack button stays filled combat red: written into DESIGN rule 15 as its one exception.
- 4: the card that pops out stops above the frame's bottom bar (the save note stays in sight) and scrolls inside.
- 5: the Rules strip shows one "more to the side" sign, the position bar: the browser's scrollbar is hidden. The wheel,
  trackpad, keyboard and the bar still scroll it. design_test lets a scroller with a hidden scrollbar name its visible
  sign (data-scroll-sign), so it isn't counted as clipping.
- Test: gm_test owner1216.

## 2026-12-16 The fresh review's smaller findings (Claude Opus 5.5)
- Designer Smaller 1: a hidden NPC's dashed outline has room inside it on the board and the card that pops out.
- Designer Smaller 2 (part): while an attack is set up, the list's rows say Acting and Target; while a roll is set up,
  Rolling. "Rolling on phone" and "Goes down" are not done yet.
- Designer Smaller 3: the Rules sections are a tablist of tabs with aria-selected (no aria-pressed). The rail's Help and
  Real dice keep aria-pressed: they are switches.
- Designer Smaller 4: the notes sit in a well, so on a big screen you see their room; a hyphenated word on a tile stays
  whole ("Phaser type-2"); at 1024 px the list's Stress cells are smaller, so "Stress 0 of 9" stays on one line.
- Designer Smaller 5 (part): steppers say "0 of 11", as the list does; "All notes has every scene" (no stray colon).
  The rule search's old header panels go with step 5.
- GM Smaller 1: after an attack, Attack again is no longer the main button, and says (on hover) that a second attack is
  a second major action (2 Momentum, Difficulty +1, Core p. 289).
- GM Smaller 2: a trait's Potency stops at 1; removing it is only its own button.
- GM Smaller 3: clearing a rule search (or Escape in it) goes back to the view it came from.
- GM Smaller 4: the sheet in focus takes the traits' row too while open (274 px at 1280x670, was 160).
- Player Smaller 1: the phone's re-roll button is off until a die is picked, and says how many, as on the GM screen.
- Player Smaller 2: the phone hides Roll until a character is picked.
- Player Smaller 3: the phone's turn line lists the crew; the NPCs have their own line, numbered ones grouped
  ("Typical Voiced × 4, 2 ready").
- Test: gm_test smalls1216.

## 2026-12-16 The phone's steppers centred (Claude Opus 5.5)
- Fresh review, Player Must fix 3: the phone's Stress and Determination − and + sat 4.5 and 2.5 px below the centre of
  their circles (the display font's glyphs). They now use the body font, as the GM screen does: within 0.25 px,
  measured on a 2x screenshot.
- Test: phone_test turns1216 checks the font.

## 2026-12-16 Design-rule fixes from the fresh review (Claude Opus 5.5)
- Designer Must fix 3: the scene list's rows had a 6 px coloured stripe on the left (drawn by ::before, so the rule 1
  check missed it). Gone; the name's colour says the side, as the kit's SceneRow says. design_test now also catches a
  stripe drawn by a pseudo-element (the LCARS frame's rail and the phone's approved department cap are allowed).
- Designer Must fix 5: in a fight of up to twelve (Gorgon's Gaze has nine), Attacker, Target, Who rolls and Who assists
  are tiles, not dropdowns. Past twelve they are still dropdowns (a search with tiles is for step 5).
- Designer Must fix 2, the keyboard: after a pick, Turn done or Next, the keyboard stays on the board (the same button
  if it is still there, else the board's heading); before, it fell to the top of the page. A stepper keeps the
  keyboard on itself in the board and the card that popped out too. The board is named by its heading ("GM's turn:
  which NPC acts?"), not always "Acting". The card that pops out is a group named after its character; the name in
  the list says it controls it; opening it takes the keyboard into it, and Escape folds it and goes back to the name
  (Escape no longer leaves the Rules view while a card is out).
- Test: gm_test a11y1216.

## 2026-12-16 The opposed defence is rolled, never assumed (Claude Opus 5.5)
- Fresh review, GM Must fix 4 and Player Must fix 1. An opposed attack (melee on an aware target, ranged on one in
  cover) started with "Target's successes" at 1 and Roll to hit live, so a skipped defence counted as one success.
  Now the box starts empty and Roll to hit waits: the readout shows Difficulty "?" and the line says the target defends
  first (Core p. 290). Roll for them, type their successes (real dice), or untick Opposed.
- A new attacker, weapon or target clears the defence: it belongs to that target and that weapon's attribute.
- On the table server, a player character's defence can go to their phone ("Ask T'Lir's phone"): Daring or Control +
  Security with the focus picked here. Their successes fill in the attack (as Evasive Action does for ships).
- Tests: gm_test defence1216, phone_test defence1216. Older attack tests type 1 success for the defence (testkit atk_go).

## 2026-12-16 The pop-out card fits its buttons (Claude Opus 5.5)
- Fresh review, Designer Must fix 1. The card was capped at 640 px, so a Vulcan's "Resist an emotion" or a Notable NPC's
  Adversary pushed the buttons off the card, under a sideways scrollbar. It now takes the width its buttons need in one
  row (at least 640), up to the edge of the rail; only when even that is too narrow do the buttons wrap to a second row.
- The labels sat on the bottom edge of the card's buttons and were cut off: In this scene's button style (padding 0)
  won over the card's. The card's own style now applies.
- Test: gm_test popcard1216 (a Vulcan and Dr. Liu, at 1024 and 1280, with Sheet open too).

## 2026-12-16 Turn order fixes, from the fresh review (Claude Opus 5.5)
- The fresh review of steps 1 to 4 is in docs/review/step4-fresh-review.md. This entry fixes its turn-order findings
  (GM Must fix 1 to 3, Player Must fix 2, GM Smaller 5).
- Whose turn it is is now kept apart from the offer to keep the initiative (scene field "turn"). Keep the initiative
  keeps the same side's turn; Pass the turn gives it to the other side; before, both wiped it and the board fell back
  to "Who acts?". A campaign saved before this reads its turn from the old offer.
- When one side has no one left, the other side carries on, and the board says so. When everyone has acted, the board
  shows "Round N is over" with Next round (it never showed in a real round before).
- The offer (Keep the initiative, Pass the turn) is one element: on the board under the "who acts" line in the Scene
  view, and back under Next round in In this scene in the other views. Picking someone from the other side passes.
- The phones: "Your turn" only on the phone of the character the GM picked (the board's focus, scene field "acting");
  "Waiting" with who is acting on the others; "Crew's turn: decide together who goes next" on the players' side;
  "Ready" when no one is picked. A hidden NPC acting is not named.
- "Who acts?" now says how the first turn is picked, including 1 Threat to let an NPC go first when in doubt
  (Core p. 277). The "A combat round" steps point at the board's Turn done.
- Tests: gm_test turns1216 (14 checks), phone_test turns1216 (7 checks).

## 2026-12-15 Notes in a monospaced font (Claude Opus 5.5)
- The owner asked for ASCII tables in notes. Notes stay plain text (new lines and spaces kept, no formatting), now in a
  monospaced font so columns line up, with long lines scrolling sideways instead of wrapping: the board's box, the
  full-notes panel and the Notes view. Kit token: font family "mono" (system monospace fonts, nothing embedded).
- Test: board1215 checks the font and the no-wrap.

## 2026-12-15 The board (redesign step 4, mockups N1 to P4) (Claude Opus 5.5)
- The Scene view's middle shows the character the GM is acting for (the focus), big, with their buttons. Tapping a name
  in the scene list puts that character there. With no one in focus, it asks who acts: everyone at first, then the side
  whose turn it is, from those who haven't acted (Core p. 277), or "Round N is over" with Next round.
- Turn done (in the buttons row) marks the turn and hands the choice to the other side. When a roll or an attack has
  already marked the turn, the button reads "Next: the players' turn" / "Next: the GM's turn" / "Who's next?".
- A minor NPC group is one character in focus (Klingon Warrior × 2); Turn done marks the first one who hasn't acted.
- Sheet opens the character's numbers under their buttons, read-only (attributes and departments as number blocks,
  focuses, values, talents, weapons); in the Scene view it takes the notes' room until Hide sheet. Full sheet opens the
  drawer, with Edit, Duplicate and Remove. Values reads "Use a value".
- In the other views (Rules, Notes, Start here) a tapped name's card pops out beside the list, wide enough for its
  buttons in one row, over the edge of the rules; under its name, or above it when there's more room there; its Sheet
  grows down to the bottom of the screen. Tapping the name again or Escape folds it.
- The scene buttons (Add a scene alongside, Prepare a scene, Prepare from an adventure, Remove scene, Add a track or
  challenge) and the Directives' list and form are behind the Scene button. End scene stays in sight.
- Traits are pills with their Potency in a number block; tap one to change its Potency or remove it.
- Notes fill their room beside the rolls and stay editable there; Show all (only when the text runs past) and the Notes
  heading open them in full in the action panel. Tracks show only while one runs. The Directives show on one line
  under the rolls. Rolls keep one width; on narrow screens the lower row wraps.
- Battle stations is an outline button, like Stand down (coral fill is for call-outs, DESIGN.md rule 1). The focus's
  rail is an element joined to its heading, not a left border (rule 1).
- The tests open every card in the list (STA_OPEN_ALL), so the old in-list card stays for them; the real page uses the
  focus and the pop-out card.
- Table run (one NPC attack, then a player's turn): 7 taps for the NPC (pick, Attack, Roll to hit, Roll, Apply, Evade,
  Who's next?), 2 to start the player's (pick, Roll). Found and fixed on the way: the attack marks the turn itself, so
  the focus needed a way on (the Next button); the pop-out card covered its own name.
- Tests: gm_test part board1215 (20 checks); the board, notes, trait, sheet and scene-button tests updated; smoke and the
  design check follow the new board.

## 2026-12-15 The old colours moved to the parts kit (redesign step 4) (Claude Opus 5.5)
- Every colour the pages used by name now comes from design/kit/tokens.json. The old names (--bg, --panel, --band,
  --line, --ink, --dim, --apricot, --sky, --lilac, --head) stay, so the CSS reads the same, but each points at a kit
  token. The builder's own set does too.
- The colours written as raw values two or more times got kit names, with what each is for: dialog, well, cell,
  control, rule-quiet, note-fill, note-ink, frame-quiet, frame-quiet-deep, focus. Raw values equal to an existing token
  now use it (117 replacements in the GM page, phone and builder styles).
- Checked: 13 screens (GM board, Rules, attack, roll result, hit, Red Alert, Notes, Start here; phone main, Rules and
  roll; builder; player reference) are pixel-identical before and after.
- Left raw on purpose: about 35 colours used once each (the dying and rare-action reds, hover and "needs you" shades,
  the phone's alert frame shades), white for the PDF page and the QR code, the printed sheet's ink in builder.js, and
  the era uniform colours in common.js (data, not theme).

## 2026-12-15 The Rules view's column strip in the LCARS look (mockups K1 to K4) (Claude Opus 5.5)
- GM screen: the section tabs are LCARS pills, the pick in the bright lilac. Topic headings are FrameBars in the
  section's part colour (Tasks pink, Conflict red, Starships blue, the rest lilac); rows sit on the ground.
- Columns: a whole number of them plus a peek of the next (one at under 700 px of room, two to 1219, then three).
- The position bar under the columns: one segment per topic, the topics in view lit, "Topics 1 and 2 of 11" beside
  it. Shown only when the topics don't all fit; not on search results, the NPC library, or the stacked narrow layout.
- Jumping (the owner's idea, 12-15): press a segment and its topic's name shows; slide along the bar and the name
  follows; let go on a segment and the strip slides there; slide off the bar first and nothing happens. A mouse
  pointer shows the name too; the segments are buttons for the keyboard; the tap area is 44 px tall. A mouse wheel over
  a heading or the bar scrolls sideways (a plain wheel couldn't before).
- Phone and player reference: one topic at a time, the next peeking in, swiping between them; the topic's body
  scrolls inside, as tall as the screen allows. The position bar sits above the columns, with the same press and
  slide. The section buttons use the same pills.
- Then, the owner (12-15): no "Topics 1 and 2 of 11" on screen (kept for screen readers only); no snapping, the strip
  scrolls freely (a jump still glides the topic to the left edge); the phone's section buttons sit in one row that
  scrolls sideways, and slide just far enough to show the picked one when the Rules tab opens or the section changes,
  never past either end. No PADD header on the phone's Rules tab (her OK). Kit ColumnStrip notes, preview and CSS match.
- Tests: gm_test part strip1215 (12 checks), phone_test part strip1215 (8 checks). Not tried on a real touchscreen.

## 2026-12-14 The Gorgon's Gaze NPCs (Claude Opus 5.5)
- Library: Typical Voiced (Minor, with Unarmed Strike, Knife and Bow) and Dr. Liu Yen-Chang (Notable, Personal
  Threat 3), group "Gamma Scorpii V (The Gorgon's Gaze)", Core p. 339. Numbers, plus talents in own words.
- Estimate 15 min / actual about 12 min.

## 2026-12-11 The frame extras: Red Alert, ranks, the PADD, stardate (mockups J1 to J3) (Claude Opus 5.5)
- Red Alert: with the party ship at Red Alert the GM screen's frame bars go red with a RED ALERT segment (Yellow
  Alert: gold). The rail's title is the party ship's name. "Battle stations" in the scene list sets Red Alert (shields
  up, weapons armed) and logs it; "Stand down" clears it. The phone's frame follows; buttons keep their colour.
- Ranks from the builder: "Lt. T'Lir" in the scene list, "Lieutenant T'Lir is hit" in titles. Sensor words: NPC rows
  say "Hostile" or "Friendly". Stress and shields show as LCARS segments (tracks up to 20).
- Stardate: the GM sets it in the session clock's dialog (tap the clock); it isn't worked out from the year, as there
  is no one official formula. The rail and phones show it.
- The phone as a PADD: rank and name, role, ship and stardate, with a cap in the department's uniform colour for the
  era (from the 2350s or no year: command red, operations gold, sciences blue; before 2270: command gold, operations
  red; the film era: none). Department from the role, else the one top department.
- The hit on a phone is an incoming hail with the GM screen's words: "Evade: take 4 Stress", "Take the hit".
- Rank helpers moved to common.js (shared with the phone); the table server sends phones the campaign year, the
  stardate and the ship's alert.
- Tests: gm_test part frame1211 (8 checks), phone_test part frame1211 (5 checks).
- Table run (one NPC attack, scripted): 6 GM taps per attack (open the row, Attack, Roll to hit, Roll, Apply,
  Evade), plus 1 for Battle stations. It found three faults, fixed: an opposed miss showed "Apply the hit" and
  applying it logged a hit (now only a real hit's box, .atkHit, shows Apply); a one-injury weapon left an empty pill
  row on opening (a select hidden before the tiles wrapped it now hides its row); four weapon pills with number
  blocks clipped long names (pills with numbers go two to a line from four).
- Estimate 45 min / actual about 30 min.

## 2026-12-11 Attack and hit in the LCARS look, with Trek words (mockups J1, J2) (Claude Opus 5.5)
- An attack's title: "Klingon Warrior opens fire" (ranged) or "closes in" (melee); the roll: "T'Lir fires on …" or
  "strikes at …"; its button: "Roll to hit". Weapons show severity in a number block, targets their Stress.
- The weapon decides the injury row: ranged and both = "Setting" (Set to stun, Set to kill); melee and both =
  "Injury" (Stun, Deadly); one only = no choice, a readout ("This weapon only kills. It costs 1 Threat (4 left)").
  A test checks every weapon in the data says Stun, Deadly or both.
- The roll after an attack: "Hit" or "Miss" with the severity; the hit's Momentum choices (extra severity, disarm,
  Area) as pills; "Apply severity 3 to Klingon Warrior" is the foot's main button. The players' leftover Momentum is
  saved to the pool as the hit lands (the warning step is gone); an NPC's can go to Threat, named on the button.
- The hit: "T'Lir is hit", the severity in a block, then the choices as action pills: "Hail T'Lir" first when their
  phone is connected (the player's call, Core p. 292), "Evade: take 4 Stress" (Avoid Injury), "Take the hit". A
  minor NPC: "Knocked out" or "Killed" (Core p. 291). The hit's fields sit below as "The hit".
- The table server tells the GM page which characters have a phone connected (local.chars).
- Tests: gm_test part attack1211 (8 checks); several checks updated for the new words and flow.
- Estimates vs actual (new log, see HANDOFF): the look 45 min est. / 16 min; attack and hit 1 to 1.5 h / 34 min.

## 2026-12-11 The LCARS look (owner's pick: mockups H4 and J1) (Claude Opus 5.5)
- Choices are LCARS pills: the pick bright lilac, the rest the dimmer pill colour (new kit token "pill"), names in
  capitals at the bottom right, details in normal case. A number a choice carries sits in a block at its left end
  (attribute and department ratings now; options can carry data-num and data-unit).
- A group with a short label is a row with the label as its cap on the left (k-row, k-cap); a long label is a bar
  above. On the phone the cap sits above the row, and the ratings sit small at the top left.
- The roll's summary is a console readout: TARGET 15, then the attribute and department; on real dice a line over
  the boxes says what to roll.
- Task panels are LCARS pink (kit token part-task), so a cap is never mistaken for a picked choice.
- DESIGN.md rule 13 rewritten for the pills. Tests: two checks read text case-insensitively (capitals on screen).

## 2026-12-11 Redesign step 4: the roll in the action panel (Claude Opus 5.5)
- GM dialogs dock as the action panel beside "In this scene". Lists of six choices or fewer are tiles; on/off choices
  are tiles that stay pressed. The roll and the attack use their own button bar as the panel's foot, with Close in it.
- The roll's choose screen: named for who rolls ("T'Lir rolls"); focus as tiles (No focus, or one of theirs);
  Difficulty and Buy dice beside focus and assists; a plain summary over the foot ("Reason + Science, target 15").
  Target number and department rating are typed only for someone not in the roster. One scrolling screen, with the
  rarer options under "Less often". The owner chose no step trail (2026-12-10).
- Real dice (mockup E1): one box per die in the foot, assists' dice named ("Okafor's die"). A box moves on once its
  number can't grow; Enter counts; the button says what's missing ("1 die to go"). "Type real dice" and "Let the app
  roll" switch for one roll.
- The result, answer first (mockups E2 to E4):
  - "Success", "Failure" or "Success, at a cost", then each die with what it scored and why ("a 1 counts twice",
    "18 is over 15", "every 20 is one").
  - Momentum spends with − and +: Obtain Information, Create a trait (named, joins the scene), Something else. Done
    saves the rest and says the pool cap ("Done: 1 to the pool, 1 lost"; Core p. 261). An NPC's rest goes to Threat.
  - Succeed at a cost (Core p. 259) on a failed task by the players' side adds a complication, live.
  - Each complication is its own choice: a named trait in the scene, or Threat (traded by the players' side, bought
    off by the GM); tap again to take the Threat back.
  - Re-roll: tap a die or "Re-roll some dice", pick the reason. Determination pays 1 (Moment of Inspiration,
    Core p. 262); an NPC's value pays 3 Threat (p. 346). Attacks and ship fire keep their own result boxes.
- DESIGN.md: the designer's review (eight checks), consulted before showing a mockup and before building.
- Tests: gm_test part roll1210 (15 checks). Changed: "New roll, same setup" replaces "Roll again"; complications are
  bought off one by one; the Guard test types both dice. Full suite: ALL OK.
- The phone's roll (mockups F1 to F4, built the same day): named for who rolls; one box per die in the foot (shared
  with the GM page: common.js paintDiceBoxes); the answer first with each die explained; Momentum spends with − and
  +, and Done sends what they bought to the GM's log and the rest to the pool, with the cap ("1 lost"); each
  complication traded for Threat on its own. The phone's re-rolls (Determination with a value, talents, typed new
  dice) are unchanged. Close stays (it warns once about unsaved Momentum). The phone's "bank" action can now carry
  what was spent (boot.js logs it).
- Tests: phone_test part roll1210 (9 checks); design_test skips the hidden raw dice fields for tap size.
- Fix (the owner spotted it): the phone's dice numbers sat off-centre; the phone's dice are text, not buttons, and the
  new style never centred them. Both roll tests now measure it. DESIGN.md's review gains check 9, "Up close".
- Fix: on the GM screen, a Determination re-roll now asks which value or mission Directive the character draws on
  (Core p. 262), as the phone already did. The button waits ("Pick what they draw on"), the log names it, and the
  value's use is noted for the end of the mission. With no value or Directive to draw on, Determination can't be
  picked. Also: the ring round a picked die is no longer clipped at the top.
- Fix: the same for Determination before the roll (Perfect Opportunity, one die set to 1): the GM screen asks what
  the character draws on, Roll waits for it, the log names it and its use is noted. The switch is off, and says so,
  when there's nothing to draw on.
- Not yet: re-rolling typed real dice on the GM screen (not offered before either); restyling the phone's dialog
  frame itself (step 5).

## 2026-12-11 Redesign step 3, part 2: the parts kit in the code (Claude Opus 5.5)
- build.py builds the kit into every page: the GM page, the phone page, the player reference and the builder.
  - The tokens become CSS custom properties with a k- prefix: --k-ground, --k-action, --k-space-2.
  - design/kit/components/bundle.css goes in with its properties renamed the same way. Its preview-only body rule is
    left out.
  - The prefix keeps the kit apart from the older --bg, --line and --ink. Those collide in name, and --line differs in
    value.
  - Nothing on screen changes yet, because no screen uses a k- class. I checked that no existing class name matches a
    kit class.
- The design test, every run:
  - Rule 11: the kit is in every page (--k-action and .k-tile are present).
  - Rule 14: at most one action panel open, and "In this scene" visible beside it.
  - Rule 12: every dropdown with six choices or fewer, as a "KIT TO DO" list that doesn't fail strict runs until its
    screen is rebuilt (KIT_LATER in design_test.py). Today it finds 24 such dropdowns in the dialogs the test visits:
    17 on the GM page, 7 on the phone. The worst are the attack dialog (4) and the roll dialog (5).
- The step 4 to-do list:
  - the action panel;
  - the column strip in the Rules view;
  - tiles for those 24 dropdowns;
  - the older colours moved to the kit tokens (this also fixes the 2:1 outline contrast).
- Full suite: ALL OK.

## 2026-12-11 Rules view: the column strip comes back, as a kit part (Claude Opus 5.5)
- The owner missed the sideways scrolling in the rules: you scroll sideways to find a topic by its heading, then down
  inside it to read.
- It was never removed, only buried. Since the 11-26 layout, "In this scene" takes the right side, so only 2 of a
  section's columns fit at 1280x670 (Starships has 11). Nothing shows that the rest are there, and the view opens on
  Step by step.
- The mockups are row C on the design canvas: C1 on the GM screen, C2 on the phone.
  - Two signs show there's more to the side: the next column peeks in at the edge, and a position bar under the columns
    reads "Topics 1 and 2 of 11".
  - A row of topic buttons was tried and cut: the owner found it cluttered, and the column headings do the finding.
- Added to the parts kit as **ColumnStrip** (k-strip classes in bundle.css), with its rules. The kit README's "Which
  control" table and the board section point to it. It gets built in step 4.

## 2026-12-11 Typefaces built in (Claude Opus 5.5)
- The owner asked for the typefaces in the distribution. build.py embeds Antonio (500, 600) and Public Sans (400, 500,
  600) from design/kit/fonts as @font-face data in:
  - the GM page;
  - the phone page;
  - the player reference;
  - the builder, and the builder's printable record (src/builder.js, FONT_CSS).
- The Google Fonts links are gone. The OFL licence files are in local/ and in the zip.
- Each page grows by about 90 KB.
- The design test has a new "offline" check, so rule 16 is checked: no request to another host when a page loads, and
  both typefaces load.
- Builder test: the "no official artwork" check now looks outside the style blocks. The fonts' base64 text happened to
  contain "pdf". There is also a new check that the printable record carries both typefaces.
- Republished: the GM page, the player reference and the zip.

## 2026-12-10 Redesign: critique, plan, and the first two decisions (Claude Opus 5.5)
- The owner said the app "kinda looks like ai slop" and asked for a critical look at the whole project. The read-only
  critique is in docs/design-critique.md (39 screenshots in docs/design-critique/).
- The plan she accepted:
  1. Rank the GM's actions.
  2. Choose the interaction model.
  3. Build a parts kit (Design System artifact, DESIGN.md rules, design_test enforcement).
  4. Redesign the core loop with it.
  5. Move everything else over, then resume features.
  New features wait until step 4 is done, including the big build from the book read. The bug-fix batch stays.
- Step 1 (docs/gm-actions-ranked.md): play is balanced at her table, and the app must suit any table. Rolls arrive from
  phones, from the GM and from real dice at the same time. So there is one action flow for every kind of conflict,
  coloured by the part of the game: red combat, blue ship, gold social.
- Step 2: the owner chose **B, a docked action panel**, over A, a chain of pop-ups. Mockups are on the design canvas
  https://claude.ai/artifact/ALugPeNZQHyjsAWqi94EaC; sources are in docs/mockups/step2/.
  - The panel covers the middle of the scene view.
  - Momentum, Threat and In this scene stay visible and react: Acting, Target, Rolling on phone, Goes down.
  - It runs numbered steps: Choose, Roll, Result.
  - The Roll step shows where the roll is (on a phone, here, or real dice typed in), and the GM can take it over.
  - Only the selected tile is filled; the others are outlines.
  - A row or link shows only when it applies: e.g. the defence focus only for an opposed attack on a target with focuses
    (Minor NPCs have none, Core p. 346).
- Step 3, part 1 (the kit's design) is done. The parts kit is a Design System artifact,
  https://claude.ai/artifact/EXSjhj4BrdkApWsDwo6qBD, with its source in design/kit/.
  - Tokens: colours by job (ground, ink, frame, pick, action, number, alert) and by part of the game (combat #E5675A, ship
    #6F86E0, social #E3C25E, task = frame).
  - Antonio and Public Sans as local woff2 files, under the OFL, with the licences in design/kit/fonts/.
  - 13 parts in bundle.css as k- classes: ActionPanel, StepTrail, ChoiceTiles, Stepper, Button, StatusMark, SceneRow,
    StatBar, Dice, FrameBar, Pool, SearchField, AlertLine.
  - Things the kit corrects compared with the step 2 mockups:
    - Tile outlines moved from #33405E (2:1 on black) to #4E5D85 (3.2:1). #33405E stays as `hairline`, for dividers only.
    - Status marks and step marks have square corners, since only buttons are pills (rule 2).
    - The coloured left stripe on scene rows is gone (rule 1).
    - Ship blue is darker than the main button's blue, and alert red is lighter than combat red.
  - Found: the app loads its fonts from Google, so the table server falls back to system fonts without the internet.
    The kit ships the files; step 3, part 2 makes the app use them.
  - DESIGN.md: new rules 11 to 16 (built from the kit; no dropdown for six or fewer; only the pick is filled; one panel
    at a time; part colours on the frame only; works offline). The "Look" section now points to the kit.

## 2026-12-10 Bug-fix batch before the owner's first session (Claude Opus 5.5)
- Data (2025 printing and her answers): D'Deridex Scale 7, Resistance 7, Shields 22, Disruptor Banks 10, Tractor Strength 6, in
  ships.json and the spaceframe (the frame's Tractor Strength 6 is Claude's call by the same formula as answer 12; the 2025
  p. 209 still prints 5); Crisis and Emergency Response Medicine 3, Science 2; Constitution Resistance 4 and D'Kora Shields 23
  (answer 6: the only two Core NPC ships with number-changing talents; rules_test now adds shipTalentMods to the formula
  check); Moq'var Personal Threat 10 (answer 10); Romulan Uhlan no focuses (answer 11); Extensive Shuttlebays text and the
  Small Craft Readiness row: without it only Scale 1 craft (erratum 5).
- Talents (erratum 3): Attack Run, Starship Expert and Strafing Run trigger on taking the action. Attack Pattern has no roll in
  the app, so only the texts changed, and Starship Expert's roll-dialog note now shows success or not.
- NPC maker: Gorn Daring, Fitness, Reason; Tholian Control, Daring, Fitness; Borg any three (the role's three highest), all
  "from Allies and Adversaries" and listed with the book species. Regenerated npcs_homemade2/3.json (Gorn Mercenary, Tholian
  Envoy, Borg Queen changed; Vorta Negotiator and Hugh also picked up the current species ability texts).
- Momentum only: an extra minor action is not Immediate (conflict.json, starships.json, rules.js comment); Direct and a
  second major action come out of Momentum first and can't become Threat, in the GM roller (rollExtra(who, side): dShort,
  sShort) and on the phone (answers 2 and 3).
- Reversal "2 per PC present" now multiplies: the count starts at the player characters in the scene (push.js).
- Ramming rounds half the zones up (shipfire.js, G53).
- An Engines breach (unpatched) stops an NPC ship's Warp (Technical Manual p. 19; stations.js).
- Sensor range (Core p. 304): a "Sensor range" choice in Station actions; Scan for Weakness, Sensor Sweep and Reveal get +1
  Difficulty per band beyond Close, and the roll's title names the range.
- Alert status (Game Toolkit p. 29, her decision (a)): "Alert status" under Tactical in Station actions before anyone's first
  turn: Red (default), Yellow, No alert. A hit sends a ship at Yellow or no alert to Red (rules.js setAlert, shipHit).
- Lie (answer 4): the Deception texts say the target needs more successes than the liar. There is no Deception roll mode.
- The c24 career events button opens p. 13.
- Not done, waiting on the cloak feature (none in the app yet): answers 7 (NPC ships cloak without Reserve Power), 8
  (shields down after decloaking) and 9 (T'Liss Prototype and cloak limits). Answer 5 (bridge stations) is in the big build.
- Tests: rules_test alert checks; gm_test part "fixes1210" (13 checks); phone_test's second major action now pays Momentum.

## 2026-12-10 The full book read (5 reports), and the owner's decisions on its Differs rows (Claude Opus 5.5)
- Reports in docs/coverage/: technical-manual (266 rows), allies-and-adversaries (191), toolkit-sheets-screen (93), 23rd-century-campaign-guide (84), 24th-century-campaign-guide (78). 712 rows; 412 Missing, 12 Differs.
- The 12 Differs:
  - Already decided: the extra minor action and Direct/extra major action not payable with Threat (answer 2, 3); ramming rounds half the zones up (G53).
  - Nothing to do: Defensive Fire (the sheet has the old v1.0.1 wording; the app follows Core p. 306); "Alter Trait" on Reference Sheet 9 (the sheet's naming slip).
  - To fix (checked against the book and code by Claude): an Engines breach stops an NPC ship going to warp (Tech Manual p. 19; stations.js has no breach check); NPC maker Gorn = Daring, Fitness, Reason (A&A p. 60), Tholian = Control, Daring, Fitness (p. 92), Borg = the GM picks any three (p. 36) (npcgen.js:62, :155, :198); the c24 career events button opens p. 13, not 12 (builder.js:456, rules.js:1087 comment); sensor major actions +1 Difficulty per range band beyond Close (Core p. 304), via a Range choice in the action (stations.js sweep, reveal, scan).
  - Owner's decision (a): alert status at the start of a starship fight (Toolkit p. 29): a start-of-fight choice of No alert (strict Core p. 305: shields down, weapons unarmed until Prepare), Yellow (shields up) or Red (shields up, weapons armed), defaulting to Red (today's behaviour). A ship that is hit goes to Red.
- The 412 Missing rows are sorted by the owner's standard (a number, roll or cost is built; story-only is text; a book list gets a page button). Her two further decisions:
  - Optional rules (about 20 rows: trauma, scars, NPC squads, casualties, No Time to Rest, the breach tables, Tougher Than They Look, Multiple Roles, long-term projects, opposition in challenges, and so on): (a) build each as a campaign switch, off by default.
  - Ready-made content (A&A's 79 NPCs and creatures, the Toolkit's 17 spaceframes, mission profiles and pods, the new talents, career events, homeworlds): (a) add as data the way Core's are done: numbers, our own short wording, a page button for the book's text (rule 1). Note: A&A's printed Personal Threat already includes Tough, Extremely Tough, Deadly, Threatening and Born to the Darkness, so answer 6 (talents on top of printed numbers) is not applied to its stat blocks.

## 2026-12-10 The fresh check, and the owner's answers to its questions (Claude Opus 5.5)
- Three independent checkers read every decision against the 2025 printing and the code: docs/check/fresh-check-1.md (rows 5 to 63 and the extra decisions), -2.md (rows 64 to 165), -3.md (rows 166 to 198). In all: OK 146, FIX 36 (factual corrections, to be applied to the sheet's notes), BUILT 6, 12 questions for the owner.
- Her answers so far:
  1. Gear inventories: BUILD a carried-gear list on each character (the builder and the Requisition dialog add to it). Ten decisions depend on it. This settles the HANDOFF "not decided" item.
  2. The extra minor action is NOT an Immediate spend anywhere, so it can't be paid with Threat (p. 288; p. 298's "(Immediate)" is read as a leftover, since p. 298 points back to p. 288; the 2e Quickstart v1.1.1 also has no label). Fix data/conflict.json:70, data/starships.json:257 and the comment at rules.js:1045. Replaces erratum 4 of the entry below.
  3. Direct (1 Momentum) and an extra major action (2 Momentum) can't be paid with Threat (not labelled Immediate, pp. 260, 289, 293). The GM roller and the phone allow it today (roller.js:283-289, 314-315, 329; player.js:606, 678-680): to fix.
  4. A lie (row 70): the target needs MORE successes than the liar to see through it (p. 280 rule text; the p. 281 Kirk example says "3 against 3"). Same as her Pursuit ruling.
  5. Bridge stations (rows 106 to 122): a new ship starts with all 7 positions (Command, Communications, Helm, Navigator, Operations, Sensors, Tactical); each crew can merge positions in a ship setting (p. 194); a merged station keeps a second seat if any merged part qualifies (ship rating 4+; her ruling, the book is silent). A taken station can be used by Override at +1 Difficulty (p. 300), so "blocked" in row 106 is wrong.
  6. Ship talents that change printed numbers are added on top for the book's NPC ships too, as the app already does for ships built from a spaceframe (rules.js:580): D'Kora Shields 23 (Advanced Shields +5), Constitution Resistance 4 (Improved Hull Integrity +1). Every Core ship stat block prints the bare formula; she reads them as base numbers the GM adds talents to.
  7. NPC ships cloak without Reserve Power (p. 296 says NPC ships have none), as the app already lets them Warp and Regenerate Shields.
  8. After decloaking, shields stay down until raised with the Tactical Prepare minor action (p. 220 says only that shields are down while cloaked; p. 305 Prepare raises them).
  9. T'Liss stat block: keeps the Prototype rule it names (p. 216: the ship's assist die complicates on 18 to 20) AND uses the T'Liss spaceframe's cloak limits (p. 208: Difficulty 3, no warp while cloaked). Two different rules share the name Prototype.
  10. Moq'var's Personal Threat is 10: Hardy's +2 on top of the Major NPC rule (6 + 1 per value, p. 349; he has 2 values, so the printed 8 leaves Hardy out though it says "included").
  11. The Romulan Uhlan (a Minor NPC) loses its 4 Focuses: Minor NPCs never have focuses or values (p. 346); the printed list is the same as T'Mek's (a copy error).
  12. D'Deridex at Scale 7: Disruptor Banks damage 10 and Tractor Beam Strength 6 by the formula (rules.js energy damage = Scale + mount + Weapons bonus; tractor = Scale - 1). The 2025 printing raised Scale to 7 but kept the Scale 6 values 9 and 5. Its 6 talents stay as printed.
- The sheet now has a column G, "Fresh check (12-10)", beside her decisions (F): every FIX, BUILT and answered question from the reports, in short form, with "Owner 12-10" on her answers. Page column fixed for rows 21, 24, 27, 28. The build reads F and G together; detail is in the three reports.
- The Quickstart v1.1.1 agrees with the 2025 Core on every Momentum spend cost and label compared (Alter Trait, Disarm, Added Severity, extra major and minor actions, Keep the Initiative, Obtain Information, bonus Stress).

## 2026-12-09 The 2025 Core printing becomes the rulebook (Claude Opus 5.5)
- The owner's decision. The two printings were compared by computer, page by page (51 of 384 pages differ, mostly wording); every change was read. The app followed v1.0.1 in five places, all now in the build batch:
  1. D'Deridex Warbird: Scale 7, Resistance 7, Shields 22 (stat block p. 365; spaceframe p. 209). The app has 6, 6, 21 (ships.json, spaceframes.json).
  2. Crisis and Emergency Response mission profile (p. 213): Medicine 3, Science 2. The app has them swapped.
  3. Attack Run (p. 158), Starship Expert and Strafing Run (p. 159) trigger when you TAKE the action, not when you succeed (talents.json, talentfx.js).
  4. Buying an extra minor action (p. 288) is no longer an Immediate spend, so no paying with Threat (starships.json still says Immediate).
  5. New: a ship without Extensive Shuttlebays carries only Scale 1 small craft (pp. 219 and 228).
  Already matching: Direct costs 1 Momentum (the p. 313 example used to say 2); Added Severity at most +2 (p. 293).
- Technical Manual and Game Toolkit, a targeted search (sentences with rule numbers only, not a full read): nothing contradicts the 2026-12-09 decisions. New material (transwarp, protostar drive, space mines, a project rule for extended tasks, Threat advice) waits for the full read.

## 2026-12-09 The 194 reference rows decided with the owner, one by one (Claude Opus 5.5)
- Every row of the sheet "STA reference rows: approve as text" (https://claude.ai/artifact/VXwwBZPjwa6MbxhL4cHpCL) now has her decision in its note column (F): 74 stay text (ticked), 120 have something to build (unticked; many share one feature, rows 166 to 198 are one principle). The sheet is the decision list for the build. Nothing is built yet.
- Her standards for every new feature: it works with Help and Real dice, and every phone feature also works from the GM screen for a player with no phone. Her test for a build: the app must handle any STA 2e table, not only hers.
- Later projects (not started, her call): a zone tracker (positions, range, terrain costs; rows 78 to 84, 96 to 98, 124, 152, 154 wait on it) and a Guide-only mode with no maths (the old Guide mode was replaced on 2026-11-25).
- Before building: a fresh, independent check of every decision against the book and the code (she asked for it after the mistakes below).
- Rulings she made today: Sprint offers both pairs, the player picks (p. 287 Fitness + Security, p. 289 Fitness + Conn); a pursuer needs MORE successes than the fleeing ship (p. 295 rule text; its example says "at least"); small craft use power only through Reroute Power, which then enables Warp or Regenerate Shields on that system (p. 232, strict reading); intimidation's strength counts as opposed-roll factors, 1 each (p. 256); an armed shuttlecraft has Weapons 5 (the book gives none); Betazoids get Telepathy or Empathy free, picked in the species step (p. 103).
- Also decided: book-page buttons for the sample Values (p. 96), attributes (p. 88), focuses (p. 94) and species names; a technobabble roll button that names the rows to read on pp. 266 and 267 (the tables stay in the book). She asked to copy the book's Values list and the species name lists into the app (fair use, private page); declined as book text, rule 1.
- Found while checking: ramming damage rounds half the zones down, but p. 302 with p. 254 rounds up (to fix); core-coverage.md says "20 roles", the book and the app have 19 (to fix); the stat-block rows' "Saucer Separation is text" looks out of date (the app has saucer actions); Prepare is tracked for weapons and shields but not for Warp.
- Mistakes of mine in the sheet, corrected there: the anti-grav sled (Opportunity 2), a creature quality, the several-injuries example (one patient, 3 per Injury), second seats (the SHIP's rating 4+, not the character's), cloaking ("no cloaking": the app has Reveal and the +2 tick), and cloaking notes first written four rows too low. In chat: the 20 roles, the shuttle phaser's cost (Escalation 1), and rule 52 ("not built": the opposed part already has factor steppers).
- Advanced Sensor Suites: she confirmed the built reading (a patched Sensors breach doesn't stop the second die; Damage Control p. 303 "no longer imposes penalties or effects").
- Still open with her: the other 22 Missing items in core-coverage.md; reference-check.md (125 not built, 12 partly); the dry run on her PC with phones before Sunday 13 December.

## 2026-12-08 Advanced Sensor Suites: the ship's second die (Claude Opus 5.5)
- The owner chose to build it (2026-12-08). Read in full (Core p. 219). When the ship's Sensors assist a task and the ship has the talent, the ship rolls two dice: GM roller (roller.js s.suite and roll.assist3; a "Ship's second die" box when typing in dice) and called rolls on a phone (push.js assist.suite; player.js rADie3 and assist3). The rule is rules.js sensorSuites. Reserve Power rerouted to Sensors sets only one of the two to a 1; complications still count double. Not while Sensors has a breach.
- Ruling, raised with the owner 2026-12-08: a patched breach doesn't stop it (Damage Control, p. 303: a patched breach has no more penalties or effects). The other reading: any breach, patched or not, stops it; that is one change in sensorSuites (use sysDamage(...).all).
- Ship fire is unchanged (Weapons assist it, not Sensors).
- Tests: rules_test (2 checks), gm_test part "sensors" (6 checks), phone_test (2 checks). No existing check changed.
- Published with Tellarite Sturdy and Advanced Transporters (2026-12-04, quick suite only until now).

## 2026-12-08 The owner's decisions, in progress (Claude Opus 5.5)
- The 194 "text by decision" rows (docs/reference-split.md) are in a Claude Sheet for her to tick: "STA reference rows: approve as text", https://claude.ai/artifact/VXwwBZPjwa6MbxhL4cHpCL (slug e7120cca-9f3b-4424-9611-567d15c6867d). Columns: tick ("Text is enough"), rule, what it means with an example (plain words, from the coverage rows and the rules; all 194 written 2026-12-09 after she approved the style on rows 50 to 63; checked in the book for the ship talents (pp. 219 to 225), ship Hidden X (p. 227), small-craft power (p. 232), armour (p. 244), creature rules (pp. 350 to 352) and rounding (p. 254); the rest from the coverage rows), her note, page, group, coverage line. Nothing approved yet.
- Species name lists (Core pp. 100 to 113: each of the 14 species has a names sidebar and sample values): she asked to include them as fair use; declined as book text (rule 1). Offered: a button opening her own PDF at that page (small), or our own naming patterns, Memory Alpha names and our own sample values (medium). Waiting on her choice.

## 2026-12-04 Tellarite Sturdy's shrug-off (Claude Opus 5.5)
- Read in full (Core p. 111). Sturdy joins the shrug-offs (rules.js SHRUG hinder): "Ignore a physical complication (1 Stress)" on the GM card and the phone, for a Tellarite or anyone holding Sturdy; not while Fatigued or Defeated, as the others. The log reminds to remove the complication's trait.
- Found while doing the small rules: Advanced Sensor Suites (p. 219) isn't built at all (the ship's second assist die), so it is not a small rule; asked the owner. Advanced Transporters (p. 219): a line in the station dialog while the ship's power is rerouted to Sensors (stations.js).
- Tests: rules_test checks Sturdy's shrug-off. No existing check changed.

## 2026-12-04 docs/core-coverage.md: stale Missing and Differs rows refreshed (Claude Opus 5.5)
- The owner's pick, before sorting the Reference rows. The 36 Missing and 20 Differs rows dated from 2026-12-01; 32 of them had been built since. Each was traced to a CHANGELOG batch, a Phase 2 or 3 fix, or code read today, and the row now says which ("Refreshed 2026-12-04: ..."). Not re-tested against the book: the batches and phases did that when they were built.
- Left Missing (24): the attribute x department table, Tellarite Sturdy's Stress shrug-off, species name lists, augments and cyborgs, the Ship's Doctor's and Expert's role benefits in play, pastimes, uncontrolled characters (3 rows), other mission profiles, silent running, Advanced Sensor Suites and Advanced Transporters reading Reroute Power, Captain's Yacht, Attack Fighter, identical items' Opportunity, cybernetics, the Orion multi-key, the two babble generators, variable time limits, zones (2 rows), gated challenges. Differs: none.
- The per-range count table at the top of the file is not recounted.

## 2026-12-04 Talent coverage, the checks and the last builds (Claude Opus 5.5)
- Checks the owner asked for after she asked what had been guessed:
  - Precautions' "an ally": the book writes "you or an ally" / "you and any allies" whenever it means both (5 places), so a plain "an ally" excludes the holder. As built.
  - The talents counted as "handled elsewhere" from a name search, each opened: 13 confirmed in the code (Glancing Impact, Supervisor, Tough through its text, Nerve Pinch, Martial Artist, Mean Right Hook, Crisis Management, Constant Presence's Crew Support, Kolinahr, Attack Run, Efficient Evasion, Precise Evasion, Thread the Needle; Resolute too). Not handled: Joined's focus (only its Former Initiate rule was there) and Personal Effects (an item: nothing to apply).
  - docs/core-coverage.md's Durability row said Missing; rules.js TALENT_PROT applies Protection 2. Corrected.
  - Call to Action: the Position dialog (positions.js) holds characters' minor actions; there is no Prepare to hook, so a line there.
  - A phone's ship-assisted roll: found a gap older than today. Call for a roll never sent the rerouted flag, so the phone rolled the ship's die normally and the power stayed. Now the call carries it (push.js assist.reroute) and the power goes with the roll as the call is sent, logged (the phone code already handled the flag).
- Builds: Precautions on the crew's ship (rules.js shipHit takes prevent: 1, one breach from the hit; a tick box in the damage dialog and the Fire result box, once a scene per holder, sharing precUsed with the Injury button). Reminders: Bedside Manner's healing half (remove a negative trait), Triage (1 Momentum per extra patient), Joined (a past host's focus, twice an adventure), That Wasn't Me (scene note), Call to Action (Position dialog).
- Still waiting: Multi-Discipline (a second role in the builder) and Inertia (needs zones).
- Tests: rules_test checks shipHit's prevent; tools/gm_test.py part ships3 checks Precautions on the ship; tools/phone_test.py part table checks a call with rerouted power. No existing check changed.

## 2026-12-04 Talent coverage, group 9: esoteric (Claude Opus 5.5)
- The five esoteric talents, each read in full (pp. 155 and 156).
- Telepathic Projection and Psychokinesis become attack options, as Nerve Pinch is (rules.js speciesWeapons): Telepathic Projection is Presence + Security, Difficulty 2, Stun or Deadly, Severity 3, Piercing; Psychokinesis used violently is Control + Security, Difficulty 2, Stun or Deadly, Severity 3. A weapon can now carry its own attribute (w.attr), read by the GM's Attack dialog and the phone.
- In the roll dialog: Telepathic Projection's +1 Difficulty per range band beyond Close (a reminder: the app has no ranges) and Psychokinesis's 1 Threat for violent use (a tick box that adds it). Empathy and Telepathy: reminders of what makes their tasks harder.
- Extrasensory Perception: in the new scene's note (hints at any time, 1 Threat each accepted).
- Tests: rules_test checks the two attacks. No existing check changed.

## 2026-12-04 Talent coverage, group 8: species (Claude Opus 5.5)
- The eight text-only Core species talents, each read in full (pp. 151 to 154).
- Spirit of Discovery (Human): a Determination benefit only its holders see in the value dialog: 3 Momentum into the pool (play.js SPIRIT).
- The Ends Justify the Means (Cardassian): spending Determination for a Directive, a second benefit to pick (logged with the first).
- Orb Experience (Bajoran): a line in the value dialog (once a session, the vision's value gives two benefits or 2 Determination). The app can't tell which value is the vision's, so it stays a reminder.
- Open Book (Betazoid): in the new scene's note ("start" moment) for when a character enters. Characters who arrive later in a scene aren't prompted.
- Incisive Scrutiny (Tellarite) and Mind Meld (Vulcan): roll reminders.
- Not built: That Wasn't Me (Orion): it triggers on someone else's trust roll; stays text. Resolute was already applied (maximum Stress, per docs/core-coverage.md); not rechecked.
- Tests: tools/gm_test.py part fight checks Spirit of Discovery (3 Momentum, 1 Determination spent). No existing check changed.

## 2026-12-04 Talent coverage, group 7: Medicine (Claude Opus 5.5)
- The four text-only Medicine talents, each read in full (pp. 164 and 165). All roll reminders, no maths: Don't You Die on Me! (Determination, Daring + Medicine, Difficulty 3; success: alive but Defeated for the rest of the adventure; failure: dead; time limits as the book gives them), Positive Reinforcement (once a mission, Presence + Medicine, Difficulty 3: Boosted Confidence until the mission ends, one pool re-roll; a failed re-rolled task loses the trait), Stimulant Shot (First Aid on a Defeated ally: 1 Threat, Stress back equal to Medicine; once an adventure per ally), Surgery Savant (surgery extended task: Impact +1).
- Not checked: Bedside Manner and Triage, which HANDOFF listed as "partly" from a code search only.
- Tests: none new (reminders); quick and full suites run.

## 2026-12-04 Talent coverage, group 6: Science (Claude Opus 5.5)
- The five text-only Science talents, each read in full (pp. 163 and 164). All roll reminders: they hang on extended tasks, a laboratory or Momentum spends, which the roller can't detect.
- Intense Scrutiny (Reason or Control, extended task: ignore its Resistance on a success), Lab Rat (extended task in a laboratory: Impact +1), Mental Repository (Obtain Information from memory is Immediate, so Threat may pay, p. 264), Rapid Analysis (Science success: Reduce Time costs 1), Rapid Hypothesis (once a scene, two or more Obtain Information questions: create a trait).
- Tests: none new (reminders, the same path as the others); quick suite run. Not yet published.

## 2026-12-04 Talent coverage, group 5: Security (Claude Opus 5.5)
- The three text-only Security talents, each read in full (pp. 161 and 162), with Immediate Momentum (p. 264: Threat may pay some or all of it).
- Fire at Will: a reminder on attacks (Swift Action for 1 Momentum if the second major action is also an Attack). The app has no Swift Action.
- Get Down!: a tick box in the hit dialog for a crew character when anyone in the crew here holds it: +1 Protection (roster.js coverProt). The app has no zones, so "in cover, within Close range" is the GM's call.
- Piercing Salvo: in the Fire dialog, for a torpedo fired by a crew member who holds it, a "pay with" choice (2 Momentum, 1 and 1 Threat, 2 Threat): the torpedo gains Piercing, paid and logged as it is fired, from the GM's roller or sent to a phone (shipfire.js psPay). Momentum short of the choice is paid in Threat.
- Tests: tools/gm_test.py part fight checks Get Down!; part ships3 checks Piercing Salvo (Piercing added, 1 Momentum and 1 Threat paid). No existing check changed.

## 2026-12-04 Talent coverage, group 4: Conn (Claude Opus 5.5)
- The three text-only Conn talents, each read in full (p. 158). The app has no Swift Action, Impulse or Override, so nothing to hook into beyond the roll dialog.
- Roll dialog reminders, no maths (a wrong -1 would go unnoticed): Fly-By (the second task of a Swift Action isn't +1 Difficulty when one task is piloting), Multi-tasking (Override at a helm or navigator station: use Conn).
- Not built: Inertia (one more zone on Impulse for 1 Momentum): the app has no zones or Impulse. Stays text.
- Tests: none new (reminders only, the same path as the existing ones); quick suite run.

## 2026-12-04 Talent coverage, group 3: Command (Claude Opus 5.5)
- The five text-only Command talents, each read in full (pp. 156 and 157).
- Bolster: a roll reminder on a Command success (each 1 Momentum, one ally who can see and hear recovers 1 Stress; 1 per ally each time).
- Precautions: a button in the hit dialog for a crew character, when someone else in the scene holds it: no Injury, logged, once a scene for that holder (precUsed = the scene's id). "An ally" read as someone other than the holder. A ship's Breach is not built yet (the ship damage dialog).
- Advanced Team Dynamics: a tick box on the supporting character's last step, beside Abundant Personnel, naming the main characters who hold it: one free improvement (support.js FREE_WHY). With both ticked, the two improvements open one after the other (backDlg now takes a list). "The first one they introduce this mission" is the people's call; the app doesn't track it.
- Not built: Call to Action (the app has no Prepare minor action for characters to hook into) and Multi-Discipline (a second role benefit in the builder). Both stay text.
- Tests: tools/gm_test.py part fight checks Precautions. Part crew4 now also ticks Advanced Team Dynamics, so its last check changed from one improvement (4 focuses, 1 improved) to two (5, 2), still 2 Crew Support: changed because the test does more, not to make it pass.

## 2026-12-04 Reroute Power in line with the book: several systems at once, and More Power! (Claude Opus 5.5)
- The owner asked whether Reroute Power is in line with the book. Read every mention (pp. 160, 185, 225, 303, the ship talents, and the example on p. 313). Mostly yes: Reserve Power at the start of each scene, Reroute Power uses it with no roll, the next task that system assists gets a ship's die of 1 and double complications, Regain Power gets it back.
- Not in line: a ship held one rerouted system (c.reroute), so a second reroute (after Regain Power or Secondary Reactors) wiped out the first. Nothing in the book cancels an earlier reroute, and p. 313 has O'Brien using More Power! to reroute to Weapons and Structure at once.
- Now a ship keeps a set (c.rerouted; rules.js rerouteOn, rerouteAdd, rerouteUse). Each system's power is used up on its own; a chip on the ship card for each, cleared one by one; all gone at the scene's end, as before. Old saves move c.reroute into the set (state.js normalize). The phone only gets a yes or no for its assisting system, so it didn't change.
- More Power! (p. 160): a tick box on Reroute Power when someone at a station holds it, with a second system: 2 Momentum, both logged.
- Tests changed because the field changed (not to make them pass): rules_test's Reroute Power check and two tools/gm_test.py ships3 checks read c.rerouted instead of c.reroute. New: rules_test for two systems at once; gm_test ships3 for More Power!.
- Not checked: whether a phone's assisted roll (Call for a roll) uses up the rerouted power when its result comes back; the GM roller and ship fire do.

## 2026-12-04 Talent coverage, group 2: Engineering (Claude Opus 5.5)
- The six text-only Engineering talents, each read in full (pp. 159 to 161), with Damage Control (pp. 303 and 310) for Repair Team Leader.
- Roll dialog reminders (talentfx.js): In the Nick of Time (Engineering or Science, extended task, Impact +1), Miracle Worker (Engineering, extended task, Impact +1 for 1 Momentum instead of 2), Right Tool for the Right Job (the tool's trait +1 Potency; Impact +1 for whoever uses it in an extended task). The roller has no extended-task context, so these say when they apply, like Meticulous.
- Repair Team Leader: a reminder on a Damage Control success: each 2 Momentum patches one more breach. The book says "repair", but Damage Control only patches (p. 303, and p. 310: breaches can't be fully repaired in combat), so it means patch. The GM roller now passes the station action to the talent rows (roller.js talCtx act); on the phone the row asks "Damage Control".
- I'm Giving It All She's Got!: a button on the Regain Power row of the station dialog while the ship has no Reserve Power, one per holder at a station: 2 Threat, Reserve Power back, logged; once a scene (the character's allGot = the scene's id). Whether it's the start of their turn is the people's call.
- More Power!: built in the next entry, with Reroute Power brought in line (the owner's call).
- Tests: tools/gm_test.py part ships3 checks the button (Threat, Reserve Power, not offered twice). No existing check changed.

## 2026-12-04 Talent coverage, group 1: the General talents (Claude Opus 5.5)
- Recount (HANDOFF Next tasks item 4): of the 163 Core talents (pp. 149 to 165), 100 had an entry in talentfx.js TALENT_FX; of the other 63, about 16 are handled elsewhere (ship combat, attacks, builder, Stress), so about 47 were text only. Group 1 = the six text-only General talents, since anyone can take them. Each read in full (pp. 149 and 150).
- Roll dialog reminders (people decide; nothing applied on its own): Dauntless (2 Stress to ignore intimidation or threats), Reassuring (with a Presence success: 1 Momentum per ally who can see and hear you, 1 Stress each, at most 3 per ally).
- New TALENT_MOMENTS moment "start", shown in the new scene's note beside Close-Knit Crew (roster.js startTalents): Quick Survey, Well-Informed, Studious. Studious triggers on any Obtain Information spend; the app has no Obtain Information hook, so the scene note is the closest moment (my call).
- Second Wind: a note beside Defeated, as Brak'lul's (sheetview.js windNote; sheet, GM card, phone). Shown while Dying too: Dying is a Deadly Injury while Defeated (p. 292), so ending Defeated also ends Dying; the Injury stays until treated. (First said in chat to be unclear; a whole-book check settled it.)
- docs/core-coverage.md: the six rows now say Reminder.
- Tests: rules_test checks the "start" moment; tools/gm_test.py part fight checks Quick Survey in the new scene's note. No existing check changed.

## 2026-12-03 Emergency manoeuvres: saucer separation folded away, the ram, abandon ship (Claude Opus 5.5)
- The owner didn't want saucer separation to look like an everyday action (it's a rare, dramatic moment in the show). Her choices: fold it away, in a style that reads as an emergency. She picked option C of three shown (an LCARS red alert bar: rounded at the start like the frame bars), then asked for it to draw less attention until opened: closed, it is a dim red outline; open, the full red bar. The red (#C8322A on #2A1416) is new to the palette, at her request; the .alert line inside stays the usual warning style.
- The station dialog ends with one "Emergency manoeuvres" box (stations.js, actions marked rare), closed to start, each row named with its station. In it:
  - Saucer separation (both kinds, see the entry below). Reconnect isn't folded: it only shows once the ship is apart.
  - Ram another ship (p. 309): opens Fire set to Ram, which works it out as before. Only with another ship in the scene.
  - Abandon ship (p. 311): the commanding officer's order, kept on the ship (c.abandon = {round}) and logged: half the crew off by the end of that round, everyone by the end of the next. While it stands, "Launch an escape pod" (Daring + Conn, Difficulty 0) is offered. The order can be cancelled.
- Left where they were: ejecting the warp core (in the breach dialog, which appears exactly when it's needed). Silent running (p. 219) isn't built; it's a stealth posture, not an emergency, so it would go with the normal actions.
- Tests: tools/gm_test.py part saucer opens the box first, since the separation buttons are now inside it (the only change to an existing check), and checks the ram and abandon ship.

## 2026-12-03 Saucer separation and reconnection (Claude Opus 5.5)
- The owner's pick from the bigger pieces (starship extras); her Enterprise-D is a Galaxy. Read first: Core p. 196, both special rules in full.
- Station actions at Operations (stations.js), offered only to a ship with the rule: "Saucer separation" (Saucer Separation and Reconnection: Control + Conn, Difficulty 3, assisted by Structure + Engineering), "Emergency saucer separation" (Saucer Separation: no roll stated, so none; systems halved, rounded up), and "Reconnect the saucer" (a major action, no roll; for the emergency kind, at a drydock). None with a Structure breach on the ship or either section.
- Separating: the ship's own card becomes the saucer (so the crew's ship, Crew Support and development still find it) and a new card is the engineering section (or secondary hull), each at Scale 1 less with what comes from Scale worked out again (rules.js sepSection: Resistance and shields keep what talents or the GM added; energy weapons and a library tractor beam's Strength follow the Scale). Breaches from before stay on both. Traits note no warp (and no small craft launches for the emergency kind) on the saucer, and "Commanded from main engineering" on the other section. The other section has Crew Support 0, so it isn't counted twice.
- Reconnecting, a ruling (the book doesn't say what happens to damage taken apart): what either section took stays (rules.js sepRejoin). Per system: the breaches from before, plus what each section gained or repaired since. Shields: what the ship had before, less what both sections lost since parting.
- Tests: rules_test checks for sepKind, sepSection and sepRejoin; tools/gm_test.py part saucer (new). No existing test changed.

## 2026-12-03 Talents gained in play: requirements and Tough (Claude Opus 5.5)
- From the review list ("Talents gained in play skip their requirements"); the owner asked for it. Read first: pp. 146 (a supporting character "gains a single talent that they meet the requirements for"), 167 (an adjustment swaps a talent "for which you meet the prerequisites") and 150 (Tough).
- The builder's requirement check moved to rules.js talentReq (builder.js reqCheck now calls it; same results in the builder). Two additions for play: a supporting character can't take a "Main character" talent, and a creation-only talent can't be taken in play.
- Checked, never blocked (the GM can allow it): the development walk's talent fields (milestone, adjustment, and a supporting character trained through one) show the requirement as you type; Bring back improvements marks talents they don't meet in its list. When one is taken anyway, the log says so.
- A talent added in play gets its text from the talent list (develop.js talGained), so Tough's +2 counts; a main character's maximum Stress is worked out again if it was following the rule (a number typed by hand stays). Supporting characters' maximum Stress isn't changed this way (their rule differs: p. 147).
- Tests: rules_test checks talentReq; gm_test.py part smalls checks the GM side and Tough. No existing test changed.

## 2026-12-03 The small rules from the review list (Claude Opus 5.5)
- The owner asked for all the small items ("What's left" in HANDOFF). Each was read in the book first and committed on its own.
- NPC leftover Momentum to Threat outside attacks (p. 325): already there. The roller's result offers "Add N to Threat" on any GM-side roll; p. 325 says the NPC "may" spend it, so a button is right. No change.
- Name the mission: a first step on the Starting a mission sheet (sheets.js ACTS.mtitle) sets state.missionTitle, which the end-of-mission walk already showed and clears. Until now nothing set it.
- Reveal (p. 304): "The target is hidden (cloaked), found with Reveal and hasn't moved since: +2 Difficulty" in the Fire dialog's More options, named in its summary.
- Crew Support (p. 186): support.js crewSupport takes the ship's figure again when the crew's ship changes or its figure does (refit, new talent); a number the GM typed stays until then. state.crewSupport now remembers from and base.
- Cadet (p. 140): the builder offers it in its own "Starfleet Academy" group, not for a Veteran.
- Special Technique (p. 262): the talent goes into c.special marked with the scene (rules.js stGrant), so every talent reminder sees it, and endScene takes it away (stExpire). From the GM's value dialog (a talent field appears for that benefit) and from a phone (the detspend action now carries tal). Requirements and a veto stay the GM's call, as the book says.
- Tractor beams (p. 231): four station actions to break free (disable the emitter at Tactical, disrupt it at Sensors, modulate the shields at Operations, raw power at the Helm), each at Difficulty equal to the holding beam's Strength (kept on the held ship as tractorStr), offered only while held. Success frees the ship.
- Creature rules (pp. 351 and 352), in npcRules: Natural Protection X (Protection at least X, so a stat block that already counts it isn't doubled; the ruling), Incorporeal +3 Protection (roster.js protOf via creatureProt), Hyper-Agile +1 Difficulty to ranged attacks (attackStance, GM attacks), Multi-Limbed adds 1 Threat when its attack hits (attack.js applyhit), Intensive Training raises 0 departments to 1 when the NPC is added (fromNpc).
- Left as text (no mechanic the app tracks, or the GM's judgement): Camouflaged, Energy Based (its +2 is against similar energy only), Sturdy (nothing in the app knocks anyone prone), Night Vision, Ram, Threat Gesture (an opposed task: use Someone resists), Machine, Amphibious, Aquatic, Coordination, Flight, Formless, Mimicry, Multidimensional, Sense Spectrum, Tool User, Toxic. Hyper-Agile isn't applied to phone attacks: phones don't get NPC special rules (rule 2).
- Tests: tools/gm_test.py part smalls (new) and rules_test checks for stGrant, creatureProt and intensiveDepts. One existing check changed: "NPC rules: no special rules means one turn, nothing else" compares the whole npcRules result, so its expected object gained the five new fields (all off). Its meaning is unchanged.

## 2026-12-03 Opposed tasks: on a player's phone, the resister's dice and complication range (Claude Opus 5.5)
- The three "not done" items from the entry below; the owner asked for all three.
- On a phone: Call for a roll has the same "Someone resists" part as the roller (push.js callRoll sets dlg.oppAt, so opposed.js writes cDiff instead of rDiff). The call carries res {name, side, set}; the server veils a hidden resister's name like any push (rule 2, tested). The phone says who resists and, on a failure, that they gain 1 Momentum per success short. Its result sends ok, total and Difficulty; the GM side (boot.js, opposed.js oppPhoneResult) puts a failure into Incoming as "X won the opposed task" with Add to Threat (or Save to the Momentum pool) and Drop it. A later result for the same call, such as a re-roll, replaces it. New state field state.oppWins (normalize).
- The resister's dice: the players' side can now untick "They pay with Momentum first, then add Threat", as in the attack dialog.
- The resister's complication range: a stepper, 1 to 5 (each lie in a Deception widens it, p. 281).
- Tests: tools/phone_test.py part opposed (new; port 8853) and more checks in gm_test.py part opposed. No existing test changed.

## 2026-12-03 Opposed tasks in the GM roller (Claude Opus 5.5)
- From the review's list (HANDOFF "What's left": general opposed tasks); the owner picked it as the most useful build, 2026-12-03.
- Read in full first: Core pp. 256 to 258 (Opposed Tasks, External Factors), then every "opposed" in the book (pp. 90, 150, 154, 280 to 282, 287, 290, 302, 305, 306, 308, 313, 342, 352) and adversary Momentum (p. 325).
- The roller has "Someone resists: an opposed task" (src/opposed.js). Pick who resists (the other side first, or someone not in the roster), their attribute, department, focus and dice they buy, and factors against them (1 less each, not below 0) or in their favour (1 more each, the Chapel example, p. 258). Roll for them or type their successes: that sets the Difficulty, and the roller's own factors (scene traits, Fatigued, Reach, a second major action) add on top, as p. 258 says. Hidden for attacks, which have their own.
- After the roll, a failure means the resister won, with 1 Momentum per success short (p. 256): an NPC's goes to Threat (p. 325), the players' side's to the Momentum pool (up to 6). Their complications are named for the GM to handle.
- A Fatigued resister sets 1 less, or none with the shut-down attribute (defendSuccesses, as for attacks); Extraordinary Attribute X adds its successes. No Pain, No Gain is no longer offered on any opposed task, attacks included (p. 150; talCtx opp).
- Approximations and a gap (all three closed the same day, see the entry above): a players'-side resister paid Momentum first with no choice; their complications counted 20s only; a roll on a player's phone wasn't covered.
- Rules: rules.js oppSet, checked in tools/rules_test.js. Tests: tools/gm_test.py part opposed (new). No existing test changed.

## 2026-12-03 A Prepared menu from three prepared scenes (Claude Opus 5.5)
- Three sketches went to the owner (a drop-down, a fold-out, a scene outline); she rarely prepares scenes and chose the drop-down with a threshold. One or two prepared scenes stay tabs as before; from three (roster.js PREP_MENU), they leave the tab row for one "Prepared (N)" menu (a native select, #prepPick), and picking one opens it. With none prepared, nothing changes.
- No existing test changed: the prepared-tab test uses one prepared scene. tools/gm_test.py part adventure checks the menu and picking from it.

## 2026-12-03 Easier scenes: notes on top, next prepared scene, a test's result as it ends (Claude Opus 5.5)
- The owner chose these from five ideas. One-tap rolls from adventure notes: dropped (her own adventures would never have them). A "Prepared" menu in place of prepared-scene tabs: worked out with her next (see the entry above).
- Notes on top, every scene: the Scene view's notes moved from the second column to just under the traits and Adventure rows, at about four lines; "Show all" / "Show less" (roster.js noteFit, notesOpen) appears when there is more. Pinning a sheet still hides them, as before.
- End scene: "Next scene, one you prepared" when any scene is prepared; it lists them, and the one picked starts with the crew brought over (endScene with into, as the prepared bar's own button). In a test scene from an adventure, "How did the test go?" (Passed, Failed, Decide later) sets its result as it ends.
- tools/gm_test.py part adventure: notes order and Show all, the test's result on ending, a prepared scene started from End scene. No test was changed.

## 2026-12-03 Prepared scenes from The Celestial Algorithm (Claude Opus 5.5)
- The owner's Quickstart Guide (v1.1.1) is in sta-books; its printed page = PDF page and the adventure is pp. 29 to 39. Read in full first (pp. 29 to 39), with her prep doc "The Celestial Algorithm on the Enterprise-D: GM prep".
- "Prepare from an adventure" beside Prepare a scene (src/adventures.js, data/adventures.json): the adventure's 10 scenes (Act 1 twice, the 7 tests, Act 3) as tick boxes; Act 1 is ticked to start, since each prepared scene adds a tab. Each ticked one becomes a prepared scene with notes in our own words (tasks with Difficulty and ship assist, outcomes, Threat spends) and its NPCs, hidden (Zara Khethex and 3 Orion Free Traders on the freighter). Scenes already made can't be added twice; skipped tests can be added later, and her own scenes go between them as usual.
- The Scene view's Adventure row: "Read aloud, p. N" and page buttons open her own Quickstart PDF at that page (viewer.js BOOKS.qs, 48 pages, offset 0; recognised by its page count or "quickstart" in the file name; left out of rules searches in ask.js). A test scene has Passed and Failed buttons (a second tap clears) and the count, "Tests passed: N of M tried (the book asks for 4 of 7)"; Act 3 shows the count too. Running fewer tests, the bar is her call (the notes say so).
- No book text: the owner asked for direct quotes (the read-aloud passages too) and was told no. The notes are own words, checked with tools/overlap_check.py against the whole Quickstart text at 6 words (four phrases reworded). The read-aloud boxes stay in her PDF, a tap away.
- tools/gm_test.py part adventure. No test was changed.

## 2026-12-03 Allies take their turns on the players' side (Claude Opus 5.5)
- The owner's ruling. The Core Rulebook's ally rules (p. 347) cover only Momentum and Threat, and the turn order (p. 277) says nothing about allies; Modiphius's 2e blog "Example of Play: The Jem'Hadar" counts the NPC-crewed Odyssey's turns on the Federation side, using Momentum.
- play.js sideOf uses crewSide, so an ally's turn alternates with the NPCs like a crew member's; the turn button is coloured as crew (roster.js). Round-start talent lines and Patience Before Aggression no longer count an ally as a foe.
- The phone: the server's turn list marks an ally NPC (ally: true), and it is no longer offered as an attack target (player.js). This closes batch 6's "allies among a phone's attack targets".
- Tests: gm_test leftovers (an ally's turn is on the crew's side); phone_test gear6 (an ally is not an attack target). No test was changed.

## 2026-12-03 Menacing waits until the NPC is revealed (Claude Opus 5.5)
- The owner's ruling (Core p. 352): a hidden NPC hasn't entered the scene yet, so Menacing adds its Threat when the GM reveals it in the active scene, not when it is placed. npcrules.js npcArrivals skips hidden NPCs; c.met is set on reveal, so hiding and revealing again in the same scene doesn't count twice.
- Tests: gm_test leftovers, three checks added (hidden adds nothing, revealed adds 2, hide and reveal again adds nothing). No test was changed.

## 2026-12-03 Forcefield ruling settled (Claude Opus 5.5)
- The owner chose reading A for the personal forcefield (Core pp. 245 and 292): sacrificing it replaces avoiding, a Deadly Injury lands as Stun, no Stress or Threat is spent, and the field burns out. This is what batch 6 built; HANDOFF's Rulings now say settled. No code change.

## 2026-12-02 Batch 6: leftovers, NPC rules, gear, social Stress (Claude Opus 5.5)
- Read in the book first: Core pp. 239 to 245, 277 and 278, 280 to 283, 346 to 352, 368 (whole passages; whole-book search for Massive, forcefield and sacrifice).
- NPC special rules (rules.js npcRules reads them from the special list's names; Invulnerable's variations from its name or text):
  - Menacing X (p. 352): X Threat as the NPC enters the active scene, ally or adversary. save() calls npcArrivals (npcrules.js); c.met is the scene it last entered, and saves from before count as entered. Ruling: it counts when it is placed in the active scene, hidden or not.
  - Initiative X (p. 351): X turns a round, counted like an NPC ship's (c.turns); the row says "turns 1 of 2".
  - In the hit dialog (roster.js hitGate, applyHit): Massive needs three Injuries (p. 368; the Take button says "1 of 3"); Immune to Pain makes a Stun hit "No effect" (p. 351); Resilient's d20 comes before any choice to avoid (p. 352; real dice: two buttons); Invulnerable can't be Injured unless "uses its weakness" is ticked (Specific Weakness). Staggered marks c.stag (chip; it ends when its next turn is marked), and Wrathful adds 2 Threat.
  - Fast Recovery (p. 350): a card button while it has Injuries; at or under Fitness, the latest Injury goes, and with none left it is no longer Defeated.
  - Extraordinary Attribute X (p. 350): X automatic successes in the roller on that attribute (from the name or the maker's c.extraordinary).
- NPC values (p. 346): a Values button on a Notable or Major NPC with values. "Works against them" adds 3 Personal Threat, even past its starting amount; the stepper's + stops at the larger. "Helps them" spends 3 Threat, Personal first, for one of Determination's benefits. The roller's "one die is set to 1" works for them as "Use a value: 3 Threat".
- Escalation options (p. 347): an NPC's attacks marked Escalation show "add for 1 Threat" on the card (c.esc). The attack dialog offers an option not yet added as an unticked box, so nothing changes unless the GM ticks it.
- Allies (p. 347): an Ally/Adversary button on NPC cards (c.ally). An ally rolls on the players' side (Momentum; Threat added rather than spent; a Deadly attack adds 1) and avoids Injury with Personal Threat, then by adding to the pool. Ruling: turn order is unchanged (the book speaks only of Momentum and Threat). roster.js crewSide replaces isCrew where the pools matter (roller.js rollSide, attack.js).
- Gear:
  - Personal forcefield (p. 245): "Personal forcefield" (none, working, burnt out) on the character form; while it works, Protection is at least 3. Ruling, flagged to the owner: the book ties the sacrifice to avoiding an Injury; read as used instead of avoiding, so a Deadly Injury becomes Stun (Defeated, not Dying) and the field burns out; no Stress or Threat is spent. Offered only for a Deadly hit.
  - Two-handed weapon in one hand (p. 241): "Used in one hand", +1 Difficulty, in the GM's attack and the phone's.
  - Escalation as gear is obtained (p. 239): the weapons table's cost column now travels with each weapon (sheetfrom.js WEAPONS, player.js PWEAPONS). A crew member's first attack with a weapon with Esc. N has "Just obtained: adds N Threat" ticked; paying records it in c.drawn (once per kind of weapon, p. 240). The phone sends it with the roll (boot.js applyAction "roll", a.drawn).
- Social conflict (pp. 280 to 282): the sheet's Stress step is now "Resist with Stress" (sheets.js resistDlg). Severity: the asker's successes, +1 for each 2 Momentum, +1 for each lie that worked and each piece of evidence accepted (rules.js socialSeverity; the book's lie wording, which mixes Difficulty and severity, read as severity, as before). A character marks the Stress (not while Fatigued; past the maximum the track fills and a complication follows). A Notable or Major NPC spends Threat instead, a Notable once a scene (p. 278). The dialog reminds that each lie widens the liar's complication range.
- Bug fixed: checkbox rows in dialogs ignored `hidden` (`#dlgBody .chk` set display), so "From Medium range or further", Faith of the Heart, the Fire dialog's torpedo row and the call's breach row showed when they shouldn't. Added `#dlgBody .chk[hidden]{display:none}`.
- New file src/npcrules.js (Menacing, NPC values, Fast Recovery).
- Tests: rules_test (batch 6 block); gm_test part leftovers; phone_test part gear6 (port 8849). No test was changed.
- Not done: the other special rules on pp. 350 to 352 (Hyper-Agile, Incorporeal, Natural Protection, Multi-Limbed and the rest) stay as text; allies still appear among a phone's attack targets.

## 2026-12-02 Batch 5: player side (Claude Opus 5.5)
- Read in the book first: Core p. 167 (the call back).
- Call back from the phone (p. 167: the player decides): the value sheet on the phone offers "Call back" with the earlier adventures where that value was used (rules.js callBackable), once an adventure. The GM screen checks it (develop.js playerCallBack), gives +1 Determination and ticks the entry, and shows it in Incoming with Undo. Undo is the GM's veto: the Determination, the entry and the adventure's call back go back (play.js spendAct), so the player may try another, as the book says.
- The crew's ship on the player reference: the crew ship's card has "For players", a code (STA2E-SHIP:, ships.js shipCode) with its name, registry, class line, Scale, Resistance, Shields, Crew Support, systems, departments, traits, talents and special rules, weapons and breaches, dated. Never the GM's notes: only a class line shaped like the ship builder's ("Galaxy class, Multirole Explorer") is taken from them. The reference reads it (charcode.js readShip, cut to size) under My character, finds each talent's text in its own rules, and keeps it in the browser like the character.
- Hidden NPC names in the personal log: the server now veils the log's titles and texts, and the call back's title, in what it sends a phone (publicView), like the scene log. The phone shows no personal log yet; the call back list uses its titles.
- Tests: phone_test part players5 (port 8848). No test was changed.

## 2026-12-02 Batch 4: characters and builder (Claude Opus 5.5)
- Read in the book first: Core pp. 99, 138, 148 to 157, 169, 196, and the sheet page (printed p. 371).
- Builder talent limits (core-coverage item 7, pp. 148 to 155), in the Lifepath and All at once: a chosen Bold, Cautious, Augmented Ability or Personal Effects has "Take it again"; each copy ("Bold (X) #2" in the draft) picks its own department or attribute, and choices another copy in the family has (Bold and Cautious together) are disabled, marked "taken". The sheet gets "Bold (Command)", "Bold (Science)". Dropping a talent drops its copies. Former Initiate and Joined rule each other out (rules.js TAL_EXCLUDES); the book says only that Former Initiate can't follow Joined, so Joined after Former Initiate is a ruling.
- Supervisor (p. 157): +1 Crew Support per main character with it, +2 aboard a ship with Abundant Personnel (p. 196); added on top of the limit the GM can edit, and shown beside it ("+ 2 (Supervisor: Worf)"). support.js supervisorBonus, csLimit.
- Abundant Personnel (p. 196): the new supporting character's last step has "1 more Crew Support for an improvement now"; the improvement picker (backDlg in its Abundant Personnel mode) opens once they're added, nothing more to pay.
- Mixed heritage (p. 99): "the other parent's species" in the Lifepath's species step and All at once. The primary species gives the attributes and the Species Ability; both traits go on the sheet, and both species' talents (Core and Sourcebook) count for requirements. The sheet carries heritage; the GM's sheet view says "Vulcan, part Human (mixed heritage)".
- The Expert role (p. 138) in Creation in Play: four values left to name instead of three (inplay.js cipValues); the character code check counts five for an Expert.
- Reputation on the official sheet: the box beside Character Role, found from the sheet's own labels in the Core PDF (x 488, y 163, as Pronouns above it); a new character prints 3 (p. 169). Checked by drawing the sheet from the PDF.
- Tests: rules_test (talent copies, exclusions, the Expert); builder_test part again; gm_test part crew4. No test was changed.
- Caught by the full suite: a comment swallowed the rest of a line in sheetfrom.js, and the GM page wouldn't load ("Unexpected end of input"). The build doesn't check syntax; `for f in src/*.js; do node --check $f; done` finds the file in a second.

## 2026-12-02 Batch 3: ship combat (Claude Opus 5.5)
- Read in the book first: Core pp. 185, 220 to 225, 303, 305, 308, 309, 311 (whole passages, whole-book search).
- Shield marks (pp. 185, 308, 309): the ship card's shield track has two lines where "below half" and "below a quarter" begin (rules.js shieldMarks). Book note for the owner: the breakthrough points (half and three-quarters along the track, rounded up) and the damage rule ("below half") fall one apart for an even maximum; the app keeps to the damage rule, as before.
- Reroute Power (pp. 185 and 303): a station action at Operations. Pick a system; it uses Reserve Power. The next task that system assists, the ship's die counts as a 1 and each complication counts as two: in the GM roller, in Fire, and on a phone sent a shot (call.assist.reroute). A chip shows it; it's used up by the roll, or at the scene's end. High-Intensity Energy Weapons is ticked by itself when the power is in Weapons. Secondary Reactors (p. 225): a tick to pay 2 Momentum and keep Reserve Power, once a scene.
- Prepare at Tactical (p. 305): Lower or Raise shields (lowered, the maximum is 0; raised, back to what was left) and Arm or Disarm weapons (Fire won't shoot disarmed weapons; Ram still works). Ruling: shields count as raised and weapons as armed until someone takes Prepare. Lowered shields stay lowered into the next scene.
- Ship talents (pp. 220, 223, 224): Improved Shield Recharge (Engineering +1, +3 a Momentum), Improved Power Systems (Regain Power 1 easier, never below 1; a note that 1 Momentum ignores its complications), Improved Damage Control (notes on patching and repairs), Backup EPS Conduits (a d20 at or under Structure keeps Reserve Power when shaken into losing it), Improved Warp Drive (a d20 at or under Engines and warp costs no Reserve Power).
- Warp core breach (p. 311): with critical damage and Engines destroyed, a chip on the card and a d20 at the end of each round (with real dice, the chip records the roll). Over the ship's Engineering, the reactor explodes: the ship is destroyed, and a dialog applies Scale + 1 damage, Piercing, to the ships the GM leaves ticked as within Close range. The chip's dialog starts the Stabilize extended task (Progress = Engines, Difficulty 3), rolls Eject (Daring + Engineering, Difficulty 2), or marks it stabilized or ejected; an ejected reactor is still rolled for, and its blast hits the ship that ejected it too, without destroying it.
- New ship fields (normalize): reroute, shieldsDown, shieldsKeep, disarmed, core, secUsed.
- Tests: rules_test (marks, Prepare, Reroute, warp core, the talents); gm_test part ships3. Not tested: Reroute Power through a phone shot (the logic only). No test was changed.

## 2026-12-02 Batch 2: roller and phone (Claude Opus 5.5)
- Read in the book first (whole passages, whole-book search): Core pp. 169, 256, 277, 278, 286 to 289, 298; the talents' pages.
- Positions (pp. 286 to 289), new src/positions.js: a Position button on each card (Drop prone or Stand up, Aim, Within Reach of an enemy, Guard) and chips that show them; tap a chip to end it. Kept as c.stance (rules.js cleanStance); a new scene clears them.
  - Within Reach: +1 Difficulty to any task but a melee attack, in the roller and on the phone (rules.js reachDiff).
  - Prone: a ranged attack from Medium range or further +1 Difficulty; melee or Close range gives 2 bonus Momentum on the hit, never saved; in cover +1 Protection (a tick in the hit dialog, set by the attack). Guarded: attacks +1 Difficulty. All in rules.js attackStance, used by the GM's Attack and the phone's (the server now sends a visible target's prone and guarded flags).
  - Aim: the result says to re-roll one d20 (two with Accurate, none with Inaccurate, p. 241); on the phone it's a re-roll button like a talent's. Ends with the turn.
  - Guard: Insight + Security, Difficulty 0, or 1 for an ally; the roll's result has a Guard button. Ruling: it ends when the guarded character starts or finishes a turn in a later round (as for the station effects); an ally who hasn't acted yet this round loses it at this round's turn.
- Reputation in place of a department (p. 169): a tick in the roller and on the phone, main characters only. Ruling, confirmed by the owner: with a focus, dice at or under the Reputation rating count twice, as the department would.
- Recovering Stress (p. 278): after a success, the roll's Momentum buys Stress back, 2 each, 3 at most, for the roller or an ally; not a Fatigued roller's own. GM roller and phone (action "recover", applied by positions.js playerRecover). Rest on the card: a breather 4, a break 8, sleep all; the amount can be changed for poor or good conditions; one character or everyone here.
- Extra actions (p. 289): a second major action (2 Momentum, +1 Difficulty) in the roller and on the phone (action "roll" with xmaj); Direct in the GM roller: the leader assists with Control + Command, 1 Momentum (0 with Crisis Management), no +1, and it uses the leader's turn, not the directed character's. Either once a round (c.xMaj). The extra minor action stays a 1 Momentum spend in the spend list.
- Talent reminders (the owner's choice: reminders, not automated; talentfx.js TALENT_MOMENTS): Constantly Watching and Romulan Paranoia before the first turn of round one; No Hesitation at each round's start; Gut Feeling beside reinforcements and Reversal in the Threat spends; Close-Knit Crew in the next scene's note when the pool is short; Faith of the Heart in the value dialog (a tick adds 1 Momentum) and in the log for a value used from a phone. Quick to Action and Decisive Leadership: a "Keep the initiative: free" button beside the paid ones (Decisive Leadership once a round); the GM still decides. The owner chose to keep the button.
- Tests: rules_test (positions, Reputation, recovery, extra actions, reminders); gm_test part fight; phone_test part fight (port 8847). No test was changed.
- Prettier reformatted whole files on a first try and was merged back out (git merge-file): the repo keeps tables one entry per line on purpose. HANDOFF now says so.

## 2026-12-02 The project moves to GitHub (Claude Opus 5.5)
- The owner made two private repos: `piperlebau/sta-gm-screen` (this repo, its history, and now the design folders design-batch2/ and design-sheets/) and `piperlebau/sta-books` (her Core Rulebook and Species Sourcebook PDFs). A new chat clones both instead of her uploading the handoff zip and the books. HANDOFF "Starting a new chat" rewritten.
- The tag baseline-nov13 (4dbe699) couldn't be pushed: the session's proxy refuses tag pushes. HANDOFF says how to recreate it.
- The owner's wish: batches may follow each other in the same chat; a fresh chat only when this one gets long (HANDOFF working agreement).
- tools/prepare_books.sh reads the PDFs from the uploads or /home/claude/sta-books. The quick suite printed ALL OK.

## 2026-12-02 Batch 1: core-coverage priorities refreshed (Claude Opus 5.5)
- docs/core-coverage.md "Priorities": each of the 23 items says DONE (with the phase and the code) or OPEN (with its build batch). A by-batch list sits on top. Numbers kept. The counts and range tables are still as of 2026-12-01.
- Done since the check: 1 to 6, 8, 16; parts of 11, 12 and 21; all four rulings built.
- Open and in no batch, for the owner: 7, builder talent limits (Bold and Cautious once per department, Augmented Ability once per attribute, Personal Effects several times, Former Initiate not with Joined; pp. 148 to 155). Also Supervisor's +1 Crew Support (p. 157), the other species abilities in 12, and the five ship talents and Tactical Prepare in 14.
- Item 7 corrected: Bold and Cautious exclude each other per department, not outright (p. 149).
- Docs only, no code changed. The full suite ran first (ALL OK).

## 2026-12-02 The build plan (Claude Opus 5.5)
- The owner's decisions and the batch order are in HANDOFF "Next tasks" item 3: reminders (not automation) for the Threat and initiative talents; build Abundant Personnel; build all four older features and all four groups of hand-applied rules; one batch per fresh chat.

## 2026-12-02 Accuracy check, Phase 4: NPCs, NPC ships, the NPC rules, ship building (Claude Opus 5.5)
- One Sonnet checker read the 27 book NPCs and 13 NPC ships (docs/accuracy-phase4-brief.md, report docs/accuracy-phase4-npcs.md): 37 Correct, 2 Incomplete, 1 Unclear in the book. The lead confirmed the findings and rechecked 6 Correct blocks (all right) and the 15 Escalation options. Results: docs/accuracy-phase4.md.
- Fixed: The Shroud (Jem'Hadar Warrior and First, p. 361) now says when it ends and covers locating them.
- The Galor's printed "see page 213/214" is the book's slip (the talents are on pp. 223 and 225); the ship card already shows the talent and its real page.
- Checked by script against the NPC rules (pp. 346 to 349): the 101 homemade NPCs and the NPC maker (3,510 people across every faction, role and tier; 495 creatures): all within the arrays, counts and Personal Threat. Extra traits are within the book's own practice; the 23 NPCs of species without 2e stats carry labelled stand-in bonuses with the right totals.
- Checked against pp. 185 to 230: the ship-building code (Resistance, Shields, Crew Support, small craft, profiles, refits, talent counts and numbers, service records, the weapon tables): all correct.
- Left for the owner: Abundant Personnel's improvement for a new supporting character (p. 196; her Galaxy has it); the Starfleet Officer's GM note; Legendary, Hope Ship and Survivor of X in play.
- The paused data audit (HANDOFF item 10) is closed: every data file has been checked against the books.

## 2026-12-02 Resist an emotion and Shrug off a toxin (Claude Opus 5.5)
- HANDOFF item 8, chosen by the owner: Mental Discipline and Kolinahr (Core pp. 113 and 154) and Superior Metabolism (Species Sourcebook p. 102) as buttons on the GM card and the phone. Resist an emotion takes 2 Stress (1 with Kolinahr); Shrug off a toxin takes the Stress picked (1 for most toxins; the GM may rule more). Hidden while Fatigued, since no more Stress can be taken (p. 278); past the maximum, the track fills and the log names the complication (p. 277). The rule is in rules.js (SHRUG, shrugStress, emotionPotency); the GM side is play.js shrugApply and toxinDlg; the phone sends action "shrug" (no server change).
- A Fatigued Vulcan's sheet, card and phone say emotional traits are +1 Potency (not with Kolinahr).
- HANDOFF: the open-decisions list tidied (Q2, Q3 and Q7 settled; Q6 is the owner's).
- Tests: rules_test (costs, Kolinahr, overflow, Fatigued, Potency); gm_test species (card buttons, toxin dialog, Fatigued); phone_test talents (both buttons from the phone).

## 2026-12-02 Handoff: the Friday cut-off loosened (Claude Opus 5.5)
- The owner loosened the rule that risky changes ship by Friday and nothing ships on a Sunday: work ships when it's ready and the full suite passes, ranked by importance rather than the game's date. Big changes are still named plainly.

## 2026-12-02 Accuracy check, Phase 3 area E: the Species Sourcebook (Claude Opus 5.5)
- The owner uploaded the Species Sourcebook and chose two Sonnet checkers plus the lead's verification. 60 species, 121 talents, 181 checker rows (docs/accuracy-sourcebook-a.md and -b.md; brief docs/accuracy-sourcebook-brief.md): 165 Correct, 1 Wrong, 15 Incomplete; the lead confirmed all 16 against the book and rechecked 8 Correct rows (all right). Results: docs/accuracy-phase3.md area E.
- Fixed, data: Liberated Borg's implants (removal optional, the list's page), Benzite's Meticulous Analysis (Reason), Efrosian, Human Augment complications, Illyrian requirement, Jem'Hadar Hatcheries (notes; "may" be Deadly), QuchHa' treatment, Nanokin, Talaxian, Terran, Vau N'Akat Heirloom, Vorta and Overseer, Xindi-Primate, two Yridian talents. Requirements and pages for the Sourcebook talents, read from the book (they were empty: the builder said "<Species> only"); the two Changeling talents exclude each other.
- Fixed, code: exocomps and holograms heal with Engineering (rules.js healDept, the step-by-step sheet); Caitian, Kzinti, Jem'Hadar and Rigellian Chelon unarmed strikes (rules.js SPECIES_UNARMED); Ablative Hide, Feral Aggression, Regenerative Healing (Stun only) and Defensive Posture add Protection (rules.js talentProtection now takes stun; roster.js and player.js pass it).
- Checked and right: species Protection (15), the roller's android, Saurian and To Battle! rules, Patience Before Aggression; every species' attribute line gives +3.
- Left for the owner: Jem'Hadar Hatcheries in the builder, Superior Metabolism's Stress, Jem'Hadar immunity to Stun Injuries, Borg implants, other Sourcebook abilities that change rolls.
- Tests: rules_test checks the new Protection talents, healing, and unarmed strikes. No test was changed.

## 2026-12-02 Accuracy check, Phase 3: talents, species, builder, character development (Claude Opus 5.5)
- Talents, species, the character builder (Lifepath, Creation in Play, supporting characters) and character development, read against the Core Rulebook in reading order. Results and counts: docs/accuracy-phase3.md. Done by the lead in one chat, no subagents. Only the Core Rulebook was uploaded: the Species Sourcebook's species and talents are marked Not checked.
- Fixed, talent text (data/talents.json): Second Wind clears up to half your maximum Stress; Covering Advance needs your ship to be closest to the attacker, and covers its next Attack only (also its roll reminder); Bolster and Stimulant Shot say "recover" Stress; Psychokinesis names Stun or Deadly and Immediate; the five Esoteric talents need the GM's say (p. 155), so the builder flags them.
- Fixed, talent maths: Testing a Theory's hypothesis re-roll is in addition to the free die (p. 163). The Ushaan when defending re-rolls only the dice the player ticks (p. 151; attack.js kDefDice; HANDOFF item 8). Durability gives Protection 2 (p. 155; rules.js talentProtection). Martial Artist, Mean Right Hook and Applied Force change the Unarmed Strike (pp. 161 and 162; rules.js speciesWeapons). Ambush Tactics and Steady Hands add Severity when ticked; reminders for Applied Force's Fitness, Saboteur, Doctor's Orders, Baffling Briefing and Interrogation (talentfx.js).
- Fixed, species: reminders for Intense (Andorian) and Patient (Trill), player characters only. Brak'lul's First Aid re-roll is said beside Defeated and Dying on a Klingon's sheet, the GM's card and the phone (sheetview.js brakNote; HANDOFF item 8).
- Fixed, builder: six focuses plus any from the species ability, talents or role (p. 132): Breadth of Study +2, Visit Every Star +1, the Ship's Doctor role +2 (rules.js extraFocuses), in the Lifepath, Creation in Play (inplay.js cipFocuses) and the GM's check of arriving characters (charcode.js, which flagged a Denobulan's 8 focuses); imports keep up to 12 focuses (sheetfrom.js). The Expert role's extra value has a field (p. 138). A civilian career's moved department point is checked again if the career's departments change (pp. 125 and 126). Untapped Potential, the owner's ruling: several attributes may sit at 11 and departments at 4 (lifepath.js limits, builder.js, charcode.js, inplay.js; was HANDOFF "not built yet"). Bringing a supporting character back offers only talents they don't hold, their own species' included (p. 146); Constant Presence makes it free of Crew Support (p. 149).
- Fixed, development: milestone training gives a supporting character up to four talents, not counting the species ability (p. 167; rules.js supTalents; support.js marks the ability). An arc keeps Untapped Potential's 11 and 4. Bedside Manner adds a positive influence (p. 164). Status from Acclaim or Reprimands can remove a trait, or the commanding officer gives the ship the trait (pp. 172 and 175; HANDOFF item 4).
- Left for the owner (not built): Mental Discipline and Kolinahr's Stress to resist an emotion; Threat and initiative talents and species abilities of that kind; mixed heritage; augments and unusual species; Reputation in place of a department (p. 169); the Expert's value in Creation in Play.
- Tests: rules_test checks Durability, the Unarmed Strike talents, Intense and Patient, Ambush Tactics and Steady Hands, the Untapped Potential limits, the civilian move, extra focuses (Lifepath and Creation in Play), supporting characters' talents, arcs with Untapped Potential. gm_test: The Ushaan's ticked re-roll (ships_talents), bring back without repeats and with Constant Presence (features), Status to the ship (develop). No test was changed.

## 2026-12-02 Accuracy check, Phase 2: the rules code (Claude Opus 5.5)
- The code that works rules out for itself (dice, personal conflict, starship combat, spends, extended tasks and challenges), read against the Core Rulebook in reading order: 55 rules, 40 Correct. Results and the method: docs/accuracy-phase2.md. Done by the lead in one chat, no subagents.
- Fixed, dice: the complication range stops at 5 (p. 258; talents could push it to 20), GM roller and phone (rules.js MAX_RANGE). A second character assisting costs 1 Momentum or 1 Threat; a ship's assist isn't counted (pp. 255 and 178; rules.js extraAssists). A character picked to assist starts with their focus unticked, like the leader, and their focuses are listed. Difficulty 0 says no roll is needed and no Momentum comes of it unless the GM allows a roll (p. 254). Assisting in a fight uses up the assistant's turn: the cost line says so (p. 291).
- Fixed, personal conflict: a revived character's Stun Injury stays until the end of their next turn (p. 292); the chip says so, and play.js turnDone removes it.
- Fixed, starships: Modulate Shields, Defensive Fire, Attack Pattern and Evasive Action last until the next turn of whoever took them, not the round's end (pp. 302 and 305; HANDOFF to-do item 7). condRound records the round; stations.js condsTurnStart ends them as the taker's turn starts (a station action) or ends (crewActed, turnDone); an NPC ship's at its next turn (shipTurnUsed, the turn button); a players' ship's with no one named still ends at the round's end. Taking it again renews it. Modulate Shields can't be taken at 0 shields (p. 305). Reserve Power comes back at the end of each scene (pp. 185 and 319). Glancing Impact gives +2 Resistance only after the pilot wins an opposed Evasive Action roll, until their next turn (the owner's ruling; rules.js glanceOn); a re-roll that turns the miss into a hit takes it back. An NPC ship is marked defeated past its Scale, or past half its Scale on one system (p. 348; rules.js npcShipBeaten).
- Fixed, challenges: Save time is two buttons: after a success, 2 Momentum; after a failure, add 2 Threat (p. 269). Each is logged, and the last task can't be cut below 1 interval.
- Left for the owner (not built; the GM does them by hand): Stress recovery by rest (p. 278); Guard, Aim, Prone and Reach; the warp core breach roll, Reroute Power and shield breakthrough marks.
- Tests: rules_test checks the range cap, extra assistants, NPC ship defeat, the turn-long station effects and Glancing Impact. gm_test: the assistant's focus and cost, the Stun Injury after revival, Modulate Shields at 0 shields, Reserve Power at a new scene, the Glancing Impact win.
- Changed tests (they checked the old approximations, now out of line with the book): Modulate Shields and Attack Pattern no longer end when the round turns over (gm_test stations, helm); Glancing Impact gives nothing before the pilot wins (helm); Save time is paid (features: the Threat button, and the Momentum one disabled at 0); the end-of-scene citation adds pp. 185 and 319.

## 2026-12-02 Two "rulings" settled by the whole book (Claude Opus 5.5)
- Supporting characters' Stress was not a contradiction: pp. 146, 147, 278 and 291 read together give half Fitness with one value, full Stress with two or more, and full Stress for a supervisory character. The app's code already did this; the rules text now names the supervisory exception (p. 147).
- Glancing Impact: the owner's ruling (only after the pilot wins) is what the book says: neighbouring talents say "attempt" and "use" Evasive Action, and the book's example has the pilot win the opposed task. Still to build.
- HANDOFF: search the whole book for every mention before bringing the owner a ruling.

## 2026-12-01 Accuracy check, Phase 1: the rules text (Claude Opus 5.5)
- The owner's standard: everything built for the Core rules rests on the official rules with no mistakes, own-words summaries included. Method in docs/accuracy-brief.md (the book in reading order, whole passages, whole-book search); results in docs/accuracy-phase1.md.
- 250 items: the tasks, conflict, starship, gear and GM rules entries, the 53 starship talents, spaceframes, mission profiles, service records, the step-by-step guides and the glossary. Every finding verified against the whole book by the lead; 27 Correct verdicts rechecked, all right.
- Fixed (text only): rounds and turns (extra minor actions); social tools (no stated risk for evidence); ship weapons (torpedo damage fixed by type); Sophisticated Astrometrics (large regions); NPC special rules (which need a chosen limit); NPC abilities ("see page X"; Lead by Example's trigger); the NX's Grappler Cable (Strength 2, build.py now shows a named tractor's Strength); the T'Liss rule renamed Prototype; glossary: Difficulty, shaken, shields, Resistance, and 14 page numbers; the android repair rule cites the Species Sourcebook p. 10.
- Two findings rejected: the app was right about minor actions once per turn (p. 260) and a breach as +1 Difficulty (p. 320).
- For the owner: supporting characters' Stress, p. 278 against p. 291.
- Changed test: gm_test's tracker-words check looks for the new Resistance wording ("each successful roll").

## 2026-12-01 Core Rulebook coverage check; two fixes in the end-of-mission walk (Claude Opus 5.5)
- docs/core-coverage.md: every rule in Core chapters 4 to 9 and 11 (1,157 rows) marked Automated (435), Tracked (85), Reminder (83), Reference (447), Missing (37), Differs (20) or Not app material (50), with where it lives in the app. Seven Sonnet checkers, one page range each, writing as they went; the lead spot-checked 20 findings against the book and the code (17 confirmed, 1 overstated, 2 settled the other way). A prioritized list on top: 8 small fixes, 10 rules often met at the table, 5 bigger pieces, 4 rulings for the owner.
- Fixed (found by the check, in this week's code): a Directive used in the adventure no longer unlocks the adjustment; only values do (p. 167). Antipathy costs at most 3 Reprimands (p. 175); a favor still up to 5 Acclaim (p. 172).
- Tests: gm_test part develop checks both. Changed test: the antipathy check now types a cost of 5 and expects 3 charged, so the sheet's Reprimands line is gone at 0 (the check says so).

## 2026-12-01 The player reference: rules, guides and the character away from the table (Claude Opus 5.5)
- New page, dist/reference.html (src/reference.js), published as its own artifact for players to read anywhere with internet: no table server, nothing from the GM.
  - Rules: the same player entries as the phone (Core sections up to p. 314, with On your turn).
  - Step by step: the 8 sheets about player rules (attempting a task, getting hit, a combat round, Momentum and Threat, extended tasks, social conflict, Determination and values, a starship round). Each says it's written for the GM. Starting and Ending a mission stay on the GM screen. "See also" names only entries on the page.
  - Words: the glossary (terms.js), searchable.
  - My character: the builder's file or code, shown with the same sheet as the phone, kept in that browser when it allows. It is the character as built: Stress, rewritten values and the personal log live on the GM's screen.
- Moved so the page can share them (no change in behaviour): the sheets' text to src/sheetdata.js (sheets.js keeps the buttons and practice), and cleanSheet, talentSpecial and WEAPONS to src/sheetfrom.js (from requests.js and gen.js).
- Design: the sheet's name header lost its orange left edge (DESIGN rule 1: no coloured left-edge boxes). It showed on the GM's sheet view too.
- Tests: the smoke test loads the page (every section, a guide, search finding words, a bad code, a good code, remembered after a reload, no GM or Quickstart data in the file); the design check audits it at all three sizes. The phone's fit check doesn't apply: the page scrolls like the phone page.
- Not tested: inside the artifact viewer on a real phone; whether that viewer lets the page remember the character (if not, the page says so and the player loads it again).

## 2026-12-01 Personal logs can be finished later; arcs count as the book says (Claude Opus 5.5)
- Stop (or closing the dialog) no longer throws away the characters not reached. The rest of the walk waits in Incoming ("Personal logs to finish") with Continue and Drop, and picks up at the same step. Once a character's Reputation is rolled, they count as done. The walk takes each character's value notes and call back when it starts, so the next mission starts clean even if the logs are finished days later. End the mission warns while an earlier walk is still waiting: stopping a second one part-way would replace it.
- Character arcs follow the book (p. 169): an arc counts as soon as the chain is long enough, whether the player takes the arc's change, a milestone change or none, so the next arc needs one more adventure. This replaces my earlier ruling (an arc counts only when its change is taken).
- Kept as a ruling, since the book doesn't say: an entry that completed an arc starts the next chain.
- The owner's choices: the walk stays ticked by default; "in line with the books" for the arc.
- Tests: gm_test part develop now checks the notes moving into the walk, Stop to Incoming and Continue, a new mission's call back left alone, and the arc counting at the log. Changed test: the old "Stop clears the notes" check is replaced, because Stop now keeps them.

## 2026-12-01 Challenged values stay crossed out until rewritten (Claude Opus 5.5)
- End the mission no longer un-crosses challenged values. A value stays crossed out until it is rewritten (Core p. 167): in the personal log, through Edit my character on the phone, or in the GM's edit. The tick now asks players to rewrite and tells them it stays crossed out until they do. The owner's ruling: everything in line with the books.
- Changed test: end_scene E6 expected the value freed; it now expects it still crossed out.

## 2026-12-02 Character development: personal logs, milestones and arcs, Reputation (Claude Opus 5.5)
- In play: every use of a value or Directive is noted on the character as it happens (spend +, comply -, challenge !), from the GM's value dialog and from phones. Undoing a phone's challenge or comply also removes its note.
- The call back (Core p. 167): the value dialog offers the earlier log entries where the chosen value was used (or written as a rewrite). Calling back gives +1 Determination (still up to 3), marks the entry used, and earns a milestone at the end of the adventure. Once an adventure; values only, not Directives. Phones can't call back yet: the GM does it from the value dialog.
- End the mission has a new ticked option, "Personal logs and Reputation". It walks through each main character, the commanding officer first:
  1. Log entry: the title, a sentence, the noted uses (changeable), and a rewrite for each challenged value (the values are copied before End the mission clears them).
  2. Changes: an adjustment if any value was used (p. 167), plus the milestone's change. When the call back completes an arc, the arc's change is offered, or a milestone change instead (p. 169).
  3. Reputation (p. 171): the 7 positive and 10 negative questions, the Directive ones pre-ticked from the log. Roll here or type the table's dice. Acclaim must be spent at once. Reprimands: at least one option, the rest carry over and widen the complication range. Commend and shame by association change the later characters' rolls.
- Stop ends the walk; Escape doesn't, so it can't end by accident. Characters not reached lose this adventure's notes and call back, so nothing leaks into the next mission. Without the walk, End the mission clears them too.
- Sheets (GM and phone): Reputation, Reprimands left over, awards with their benefits, and the personal log with milestones and arcs. The builder's printed record shows Reputation 3.
- Fixes to the work-in-progress code from the last chat:
  - Training a supporting character read the main change's fields instead of the supporting character's. It worked on screen only by coincidence.
  - Spending Acclaim or Reprimands changed the sheet before checking the cost.
  - The Reputation step's buttons and lists were escaped into text: `h += html` made a plain string (rule 7).
  - "Commend another" filtered by name; it now uses ids.
  - Reputation ±1 "once per adventure" was keyed by the title; it is now keyed by the walk.
  - The supporting character's fields follow what improves.
- Rulings (in HANDOFF.md too):
  - An entry that completed an arc starts the next chain. Otherwise every later call back to it would complete another arc.
  - An arc counts only when its change is taken. Choosing a milestone change instead leaves the chain open.
  - Supporting characters trained by milestones go up to 12 (attributes) and 5 (departments); the book gives no maximum.
  - Awards already held aren't offered again, except the Starfleet Medal of Honor (p. 174).
  - One mark per value in the log entry: challenged over used over complied.
- New: `dlg.onClose` (runs when the dialog really closes) and `dlg.keep` (Escape doesn't close it), in state.js. AWARDS moved to rules.js so the phone's sheet can show benefits.
- Tests: 30 rules checks (Reputation roll, complication range, arc length, call back, every change's limits); gm_test.py part "develop"; the walk's steps in the design check at all three sizes; a builder record check. Changed test: end_scene's E6 now unticks the walk to check the path straight to Session over (the walk is ticked by default, on purpose). Not tested: the official sheet artwork has no Reputation box filled in (its position on the PDF isn't mapped).

## 2026-11-27 Nice-to-haves: pinned sheet, two more sheets, scenes prepared ahead (Claude Opus 5.5)
- Pin a sheet beside the scene (board B of the canvas "GM screen: step-by-step cheat sheets"). In Step by step, "Pin beside the scene" puts the sheet in the Scene view in place of Rolls and notes. It keeps its own current step: earlier steps are ticked, and only the current one shows its detail. Next step moves on; tapping a step's number jumps to it; the step buttons work as on the full sheet. Unpin brings Rolls and notes back. Phones never get it.
- New sheet "Starting a mission" (pp. 259 to 264 and 318). Steps: Threat at 2 per player character; Momentum 0; Determination 1 each; Directives; Crew Support fresh; frame the first scene; ask why each character is there. Its buttons set Momentum and Determination, open the Threat panel, go to the Directive box, and restart Crew Support.
- New sheet "Determination and values" (pp. 261 to 263): spending needs a fitting value or Directive; the three spends; challenge or comply; Directives work the same way. Its Values button opens a character's values dialog. It can be practised.
- Prepare a scene: a scene set up ahead (name, traits, notes, NPCs) that players see nothing of. That covers the scene, its traits and the NPCs in it, whose names are veiled and whose log lines are left out. This holds even while the GM has it open. Its tab says "(prepared)". To start it: either end the crew's scene (the usual end-of-scene steps) and bring the crew and their ship over, or start it alongside.
- Tests: gm_test.py parts sheets (10 sheets, the pinned sheet) and end_scene (a prepared scene); privacy_test.py (a prepared scene never reaches a phone); the layout check covers a pinned sheet at all three sizes.

## 2026-11-27 Small gaps: helm actions, Conn talents, second assist, phones, Crew Support (Claude Opus 5.5)
- Stations asks who takes the action on a players' ship, and remembers who flew or fired a marked action. It also has Evasive Action (Helm) and Defensive Fire (Tactical) as marks, which can't be on together (Core pp. 302 and 305). Both clear when the round turns over and when the scene ends.
- Fire reads the marks: an attack on a ship taking Evasive Action or Defensive Fire starts as opposed that way, rolled by whoever took it; a ship's own Evasive Action ticks its +1.
- Attack Pattern: the helm's Control + Conn now assists the ship's attacks beside the ship's own die (p. 302), on this screen and on the shooter's phone. An NPC ship's helm uses its crew's numbers.
- A second assist die: a ship and a character can now both assist a roll; the character's die is the second. It can also be typed under More options.
- Conn talents (pp. 158 and 159), held by whoever took the action:
  - Precise Evasion: no +1 to the ship's own attacks.
  - Attack Run: attacks on the ship get no -1 from its Attack Pattern.
  - Glancing Impact: +2 Resistance against a hit while the ship takes Evasive Action. In 2e Evasive Action is an opposed roll, so "succeed" is read as taking it.
  - Efficient Evasion: a second Evasive Action in a row (consecutive rounds) adds 1 Momentum.
  - Strafing Run: Keeping the Initiative right after that Attack Pattern is free, and the next attack may re-roll one d20.
- Phones: the other player characters' talents that bear on a roll (Collaboration, Strafing Run and the rest of the "ally" list) now show on the phone, as on this screen. The phone gets their talent names and department ratings only.
- Crew Support for one department (Dedicated Personnel +2, an Advanced Medical Ward +1 for Medicine) is its own pool, used before the ship's general Crew Support, and shown in the supporting-character steps.
- Fix: the ram summary in Fire still said it needed Reserve Power.
- Tests: gm_test.py part helm; phone_test.py part talents (Collaboration from another player).

## 2026-11-27 Starship extras: stations, breaches, repairs (Claude Opus 5.5)
- Stations: a "Stations" button on each ship's card lists the actions that change the ship's numbers (Core pp. 300 to 305), each with a Roll button set up with the right attribute, department, Difficulty and assisting system. Reserve Power is used where the action needs it.
  - Regenerate Shields: adds the Engineering rating, +1 per Momentum spent, up to the maximum. Regain Power: Difficulty rises with each try this scene; Succeed at Cost is offered.
  - Modulate Shields (+2 Resistance) and Attack Pattern (the helm can assist the ship's attacks; attacks on the ship are 1 easier) last until the next round.
  - Scan for Weakness: the next attack on that target gets +2 damage or Piercing, chosen in Fire, then it's used up. Tractor beam, sensor sweep, reveal, maneuvers, warp and rally are listed with their numbers.
- Breaches: tapping a breach on the card opens patch and repair. A patch (Damage Control, p. 303) stops the Difficulty increase until a new breach on that system; a repair (p. 312) removes the breach. The chip shows how many are patched.
- Fix: ramming no longer needs Reserve Power. On p. 302 that rule belongs to Warp.
- New sheet "Starship combat: a round" (pp. 294 to 312), with Fire, Take damage, Stations and Next round buttons.
- Tests: gm_test.py part stations, sheets (8 sheets), rules_test.js.

## 2026-11-26 Step by step: social conflict (Claude Opus 5.5)
- New sheet "Social conflict: making a request" (Core pp. 278 to 283), in 7 steps: the request, yield or resist, social tools (deception, evidence, intimidation, negotiation), the asker's roll setting the Difficulty, the resister's roll, and the outcomes. A won request costs the resister Stress (+1 per 2 Momentum, per lie that worked, and per piece of evidence accepted), or Threat for a Notable or Major NPC. It can be practised with the test character and the Klingon Warrior.
- New do-it buttons: "Add a trait" goes to the scene's trait box; "Mark Stress" opens the chosen character's card.
- Tests: gm_test.py part sheets (7 sheets; the social sheet's steps and buttons).

## 2026-11-26 The players' species: Saurian, Klingon, Vulcan, android (Claude Opus 5.5)
An independent check of the four species against the Core Rulebook and the Species Sourcebook found 92 of 94 items correct. These are the fixes, plus the abilities that change numbers now wired into play.
- Data:
  - "To Battle!" (Species SB p. 65) is now offered to Klingons: +1 Severity on a melee attack whose dice were bought by adding Threat.
  - The android's resistances and weaknesses are now recorded, and its summary is corrected (not every android is Soong-type; the A500 synths weren't sapient).
  - The two android construction talents exclude each other in the builder, and their page is 11.
  - The Saurian has notes, and its talents' page is 103.
  - Mind Meld's summary now says the link goes both ways and is draining and risky.
  - Talents from other books keep their book (a "book" field in talents.json).
- In play:
  - An android gets 1 automatic success on Reason tasks (Synthetic Life-Form), and on Fitness tasks with Duranium Polyalloy Construction, which also gives +1 Protection. These are ticked automatically, and count even when the sheet doesn't list the ability.
  - An android is repaired with Engineering: the Dying note and the First Aid step say so, or "Engineering or Medicine" with Biosynthetic Construction.
  - The phone shows Protection against Stun, e.g. "Protection 1 against Stun".
  - A Saurian's Unarmed Strike can be Stun or Deadly (claws, Species SB p. 102). Hunter's Senses offers a die that counts as a 1. Patience Before Aggression adds 1 Momentum, once a round, when the Saurian's turn starts after an enemy has acted.
  - A Vulcan with Nerve Pinch gets it as an attack (Melee, Stun 3, Intense), rolled with the best of Security, Science or Medicine (Core p. 154), on the GM screen and the phone.
  - To Battle!'s +1 Severity applies on both screens.
- Not automated: Brak'lul's First Aid re-roll for the healer; Mental Discipline, Kolinahr and Superior Metabolism's Stress costs (left to the GM).
- Tests: gm_test.py part species, plus rules_test.js, builder_test.py and phone_test.py checks. Full tier passes.

## 2026-11-26 Ship builder: the book's rules for any ship (Claude Opus 5.5)
Fixes for the gaps the Galaxy-class check found. They're general, so every class, profile and year benefits; the owner asked for exactly that.
- **Talent requirements (Core p. 218):** a talent's year ("2368 or later", "24th century or later", "2371 to 2380") and rating ("Security 3+", "Computers 10+", "a department at 5") are checked against the ship as built. Talents that don't qualify are greyed out in the lists with the reason, and a pick that stops qualifying (for example, after the year changes) is cleared. frameShip leaves such a talent out and warns. Cloaking Device's "or the GM agrees" is allowed, with a reminder. A profile talent the class already has is marked, and isn't picked to start with.
- **Talent choices:** Redundant Systems (a system), Dedicated Personnel and Expansive Department (a department; Expansive needs one at 5) ask for the choice, and the name records it, e.g. "Redundant Systems (Engines)" (pp. 220, 222 and 225).
- **Editing keeps talent bonuses:** a built ship stores what its talents add (c.mods: Ablative Armor, Improved Hull Integrity, Advanced Shields, High-Power Tractor Beam, Polarized Hull Plating). Edit's "work out Resistance and shields" and the weapon rebuild keep those bonuses, and keep custom weapon names.
- **Name and registry:** a registry field, in the builder and in Edit, shown on the card. A Federation ship gets "U.S.S." unless another prefix is typed (p. 194). A blank name becomes "Unnamed Galaxy-class ship", not the class's first ship.
- **Department-only Crew Support:** Dedicated Personnel (+2) and an Advanced Medical Ward (+1 Medicine) are shown and noted, doubled by Abundant Personnel. They aren't yet separate pools in the Crew Support counter.
- **Small Craft Readiness:** Scale - 1 (p. 186), +Scale - 1 with Extensive Shuttlebays (p. 223), 0 for a Compact Vessel. Shown in the preview and the notes.
- **Service records:** Aging Relic on a class under 20 years old, and Prototype on a class that isn't brand new, are questioned (p. 216).
- **NPC ships** built from a spaceframe ask for crew quality, which sets the crew's numbers (p. 296).
- Saucer Separation and Reconnection notes that the secondary hull is commanded from main engineering (p. 196).
- Tests: rules_test.js (9 new spaceframe checks, with requirements loaded as build.py does) and gm_test.py features (builder and Edit). Full tier passes.

## 2026-11-26 Quickstart NPCs; Galaxy-class build checked (Claude Opus 5.5)
The owner is running "The Celestial Algorithm" (Quickstart Guide) on the Enterprise-D in 2364.
- The NPC list has a new group, Quickstart: The Celestial Algorithm, with Zara Khethex (Major NPC) and Orion Free Trader (Minor NPC). It holds numbers and own-words talents only, and each entry cites "Quickstart Guide, page 33" (data/npcs_quickstart.json, build.py, roster.js). The NPCs stay off the player page (privacy test).
- An independent agent checked the Galaxy spaceframe build for 2364 against Core pp. 192 to 231. All the numbers match. It found missing checks, which are not fixed yet:
  - talent year and rating requirements aren't enforced (for example, Ablative Armor needs 2368 or later);
  - Redundant Systems and similar talents have no system choice;
  - service records aren't limited by the ship's age;
  - there is no registry field or U.S.S. prefix;
  - department-only Crew Support from talents isn't counted;
  - Small Craft Readiness isn't worked out;
  - saving in Edit drops talent bonuses (for example, High-Power Tractor Beam's Strength 7);
  - Saucer Separation's text is missing a line.
- The owner's prep doc for the adventure is a Docs artifact: "The Celestial Algorithm on the Enterprise-D: GM prep".

## 2026-11-26 Defending in melee: bought dice, Warrior's Spirit (Claude Opus 5.5)
One player will play a Klingon.
- In the attack dialog's opposed defence, the target can buy up to 3 extra dice (Core pp. 255 and 256). A player character pays with Momentum first, then adds Threat (or just adds Threat); an NPC spends Threat. The log records the cost.
- A target with Warrior's Spirit (p. 153) or The Ushaan (p. 151) is pointed out on a melee attack. Once its bought dice are paid by adding Threat, one button re-rolls the defence. Warrior's Spirit re-rolls the whole pool. The Ushaan may re-roll any of its dice, and the button re-rolls all of them. With real dice, type the successes in instead.
- Test: gm_test.py part ships_talents. Full tier passes.

## 2026-11-26 Talent choices, talents held by others (Claude Opus 5.5)
Follow-up to the talent reminders: the owner asked for the "not covered" items 1, 2 and 4.
- Talent choices (rules.js TALENT_CHOICE): Bold, Cautious, Collaboration (department), Augmented Ability (attribute), Defensive Training (melee or ranged), Dedicated Focus and Fellowship Specialty (focus). Ticking one in the builder asks for the choice, and the sheet then names it, e.g. "Bold (Science)". For characters already in play, tap the talent on the character card to set it. The roll dialog then shows the talent only when it applies.
- Who assists: the roll dialog's extra options can name the assistant. Their attribute and department start as the leader's, and their numbers fill in. A ship or a character assists, never both (the app has one assist die). The log names the assistant.
- Talents held by someone else now show in the roll dialog, with the holder's name:
  - the assistant's: Advisor, Call Out Targets, Pack Tactics, Student of War, Voice of Authority (the die is a 1 and 2 Threat are added), Chief of Staff, Parent Figure and more;
  - other player characters', present or not: Collaboration (1 Momentum, their rating and a focus), Plan of Action, Teacher, Methodical Planning, Expedition Expert, Follow My Lead, and Hands-On Pilot's drawback for anyone else flying;
  - the target's and its side's: Defensive Training (ticked when the choice matches), Killer's Instinct's defence, Close Protection;
  - Guile and Cunning on a GM roll.
- An NPC pays Threat from the pool where a player adds it (Core p. 347).
- Fire dialog: Thread the Needle, +1 (or +2 against a ship of double Scale or more) when an enemy ship attacks a smaller player ship whose pilot has it.
- Reminders added to the roller's own list: Close Protection and Covering Advance after a success, and Fellowship Specialty.
- An independent agent checked all 30 new entries against the book. It found 8 problems, all fixed: Chief of Staff is the assistant's, not an ally's; Collaboration, Methodical Planning and Hands-On Pilot need no presence; NPCs spend Threat; Covering Advance's effect; Close Protection covers one attack; Thread the Needle only against enemies. It also found Fellowship Specialty, which is now added.
- Still not covered: the other ship-combat talents (Precise Evasion, Attack Run, Glancing Impact, Strafing Run, Efficient Evasion); assist talents on the phone (the phone has no assist picker and doesn't receive other characters' talents).
- Tests: gm_test.py part ships_talents extended; builder_test.py checks a talent choice. Full tier passes.

## 2026-11-26 Ship damage in rolls, small craft, ships elsewhere, talent reminders (Claude Opus 5.5)
Items 1 to 4 of the book-completeness list in HANDOFF.md. The owner said yes to all four.
- Ship damage counts (Core pp. 310 and 311). In the roll dialog, a breach on the assisting system shows as a trait, set to harder (+1 Difficulty for each breach); the GM can set it to No effect. If that system is destroyed, the task can't be rolled, and the dialog says why. A ship with critical damage can't assist. Ask to roll does the same: a breach counts unless unticked, and a destroyed system stops the call. The Fire dialog warns, and a shot sent to a phone carries the breaches. A defender whose defending system is destroyed gets a warning.
- Small craft (pp. 232 to 234): the shuttlepod, shuttlecraft and runabout are in the ship library under Small craft. They have 0 Resistance and no Crew Support. Their own-words notes cover crew, power, landing, the armed and transporter options and runabout modules. A full-size ship attacking one is +1 Difficulty. The book gives an armed shuttlecraft no Weapons rating, so that note says to set one.
- A ship in another scene can assist, such as a ship in orbit helping with sensors. It is listed after this scene's ships, with its scene's name, in the roll dialog and in Ask to roll.
- Talent reminders (src/talentfx.js, on the GM page and the phone). The roll dialog lists the roller's talents that can bear on this roll. That means the department, attribute, attack or ship that matches, or dice bought by adding Threat or spending Momentum. Talents that change numbers get a checkbox, and the dialog does the maths: Difficulty, free first die, removed die, automatic successes, complication range, Momentum or Threat costs, bonus Momentum, and a doubled critical range. A Deadly attack with Killer's Instinct adds no Threat. Re-rolls and situational rules are reminders, and they come back with the result. On the phone, each re-roll talent gets its own button. It spends no Determination, and the GM's log names the talent. Rolls log the talents used. The app never ticks a talent unless it can tell the talent fits. 68 talents are covered.
- An independent agent checked every talent against the book. It found 13 problems, all fixed: Indefatigable is a flat -1; Pathfinder raises the range only by what it took off; several first-die-free talents together still free one die; Jury-Rig is Engineering only; there were missing drawbacks and clauses (Pheromones, Testing a Theory, First Response, Regimented Mind); the focus check was wrong; and the page ranges in the comments were wrong. It also suggested three missing talents, which are now added: Lead Investigator, Calm and Logical and Expedition Expert.
- Not covered: Ushaan and Warrior's Spirit when you are the one being attacked (the defender's roll doesn't use the roll dialog); talents that only help someone else; Hands-On Pilot's drawback for other pilots.
- Tests: gm_test.py part ships_talents, phone_test.py part talents (port 8846), and new rules_test.js checks. Full tier passes.

## 2026-11-26 Step by step: cheat sheets and practice (Claude Opus 5.5)
Built boards A and C of the canvas "GM screen: step-by-step cheat sheets" (src/sheets.js).
- Rules view: a first tab, Step by step, with three sheets: Attempting a task (p. 257), Someone gets hit (pp. 290 to 292) and A combat round (p. 277). Each step is a lead line to act on, with the detail and exceptions under it in smaller type. Every step was checked against the Core Rulebook pages named.
- A step's button does that step (Ask to roll, Roll, Attack, Take a hit, Revive, Next round). When more than one character in the scene fits, it asks who first.
- Each sheet links its rule entries ("More detail") and opens the rulebook at its page. A search lists matching sheets above the rule results.
- Practise with a test character: a practice scene with a test character and a Klingon Warrior. The sheet tracks the current step, with a "Try it" line, and brings it into view. Finish practice (on the sheet and in the Scene view) removes the scene, its characters and log lines, and puts Momentum and Threat back. Phones never see the practice scene or its characters (server.js publicView), and the walkthrough doesn't count the test character.
- The sheets correct one thing I'd told the owner in chat: a player character without enough room left to avoid an Injury can still avoid it by filling the Stress track and taking a complication (Core p. 277); only at full Stress (Fatigued) is there no avoiding it. The app already worked this way.
- Three more sheets the same day, each step checked against the book: Spending Momentum and Threat (pp. 259 to 265), Extended tasks (pp. 271 to 272), and Ending a scene or a mission (pp. 259 to 264, with pp. 292, 308 and 346 for the scene end). Their buttons: Add a track, Show the tracks, End scene, End mission. The ending sheet has no Practise, since ending the practice scene would leave a real one behind.
- Not built yet: board B (a sheet pinned beside the scene).
- Tests: gm_test.py part "sheets", phone_test.py part "practice" (port 8845), and the design check covers Step by step and practice at all three sizes. Full tier passes.

## 2026-11-26 Fresh layout at the owner's screen size (Claude Opus 5.5)
The owner's screen is 1280x800 (2560x1600 at 200%), about 1280x670 in a maximized browser. The board had been designed and tested mostly at 1504x1003, so at the real size it was crammed and cut things off (the walkthrough card, a folded Roster's empty block, turn chips running off the scene bar). Rebuilt to the approved canvas "GM screen at 1280×670: fresh layout", with the owner's three choices:
- One header row: search, Momentum, Threat, Roll, Undo, needs-you count. The pool explanations no longer take a row (the pool names still open them).
- The rail: Scene, Rules, NPCs, Notes; Start here while the walkthrough has steps left; Help and Real dice as switches; Join code; Campaign, with the campaign file inside it. The rules sections are tabs at the top of the Rules view.
- One main view at a time. The Prep/Play switch is gone, and so are the scene bar and the stacked side panels.
- "In this scene" on the right in every view: round and Next round, Keep the initiative, Incoming, then one row per character with Stress (or what applies) and its turn word; Turns merged into it. Tapping a name opens that character's card, one at a time. The card gained a Sheet button.
- Scene view: name, other scenes and Add a scene alongside, End scene; traits; Tracks and Directives beside Rolls and this scene's notes. Notes view: this scene's and the whole campaign's notes.
- The NPC list starts with every NPC (Book only off); it was on in Prep.
- design_test.py checks the GM page at 1280x670, 1280x800 and 1024x768, in every view, and a new cut-off rule: nothing clipped by a box that doesn't scroll, cut inside its own box, or pushed off the screen. It finds 33 such problems in the old build's Prep view at 1280x670 and none in the new layout.
- The test suites run at 1280x670. They set window.STA_OPEN_ALL so every card stays open; the fit check and smoke test don't.
- An independent check at 1280x670, 1280x800 and 1024x768 found 1 blocker, 8 should-fix and 12 nits. Fixed:
  - Blocker: with two requests and the Keep the initiative prompt, no character rows were in sight. Requests now keep at most a third of the column and scroll inside it; the roster scrolls on its own below; from two requests each card folds to its title and main button; Add a character sits beside Next round.
  - Turns: Next shows on the other side's rows as soon as a turn is done (it waited for another redraw), and clears when the prompt is answered. One tap on a turn is one undo step (it was two).
  - The prompt stays in sight at the top of the column; its Help line is gone (Help adds no rows on the board). The Directives explanation shows only while none are set.
  - An opened card brings its row to the top of the roster, and the row stays there while the card scrolls, so its name is always in sight. A character added with Add a character or accepted from a join request opens the same way (NPCs added from the list don't).
  - Escape does one thing at a time: a drawer, then a search, then an open card, then back to the Scene view.
  - The walkthrough's Go to the scene switches to the Scene view.
  - The Scene view shows the last 4 rolls whole, wrapping (2 were cut short with an ellipsis).
  - The column comes after the views in the page: at 760 px and narrower the views come first, and Tab reaches the scene before the column.
  - Smaller: status lines stay one line (hidden NPCs, NPC ships); NPC ships are coral like other NPCs; Start here looks selected when it is; the rule and sheet drawers open below the header; the In this scene card's buttons and steppers are 44 px; "1 / 3" doesn't break; a Rules tab shows two panels side by side from 700 px.
  - Not changed: the header wraps to two rows below 1100 px (recorded in DESIGN.md); chips and some dialog buttons are still under 44 px; Move with exactly two scenes still moves at once, as before.
- Tested: full tier passes.

## 2026-11-26 Last items from the skeptics' verdict (Claude Opus 5.5)
- Attack labels say what the box does; the reason shows only with Help: "Opposed" (was a full sentence), "Leftover Momentum goes to Threat".
- Builder: no middle-dot meta strings ("Attributes, Core"; "she/her, Vulcan").

## 2026-11-26 GM board: frame bars and 1024 wide (Claude Opus 5.5)
- Play board: every section name (Turns, Next turn, Rolls, Tracks, Directives) sits in a full-width frame bar above its content, as in the approved mockup. The Rolls section no longer wraps into two columns.
- 1024 to 1100 px wide: the roster takes the wide column with Turns and Incoming stacked beside it, so character cards are in sight without scrolling (they started at y=1040 before); the top bar stays on one row.
- Prep's rules strip shows whole panels: three, two or one share its width (a container query), instead of fixed 400 px panels that cut the last one mid-word.
- Tested: full tier passes; screenshots at 1366x768, 1280x720, 1024x768.

## 2026-11-25 Fixes from the independent review (Claude Opus 5.5)
An independent reviewer checked the phone, GM screen and builder against the spec and found 15 confirmed gaps; the design check had missed most of them. Fixed:
- GM dialogs are wider (760 px) and taller, and the main button is pinned at the bottom of the scrolling body (it started 40 to 300 px below the fold at 1366x768). Ask to roll's phone preview rides in the pinned row; Difficulty sits at the top beside the quick picks. Phone dialogs pin their main button the same way (Edit my character).
- Incoming folds from three cards; when crowded, Just in collapses to "Show N" under To handle. Only To handle cards fold, and a card's only action stays in sight.
- Prep's side column: panels take their natural height and the column scrolls (Incoming was clipped to 125 px with its buttons outside).
- Phone New roll starts a blank roll (it was a two-tap re-roll, used to fish).
- The GM's Ask shows only when something can answer; search then offers "Ask this as a question", otherwise its placeholder says Search the rules. The no-model message points to Campaign file, not "Rulebook files".
- A Defeated card leads with Revive (First Aid); Ask to roll, Roll and Attack are gone rather than greyed out.
- Phone real dice: the dice field sits in the pinned bar, and Count my dice waits for the dice and says so. After a result, the setup summary steps aside.
- Citations: End scene, Next round, the Threat spend list and the value sheet's note use one line at the foot; inline ones in labels and results are gone.
- Colours by meaning: the GM's labels are the neutral frame colour (they cycled sky, lilac, apricot by position), Threat's number is coral, the session timer is neutral; the phone's Help tab, "How this screen works" and Focuses lost apricot and sky.
- Help off hides the empty-state explanations (Incoming, extended tasks).
- Builder: used-up department ratings aren't shown at all (they were disabled); the rating buttons are 56 px wide; talents the character can't take yet fold behind Show all; the start page badges are plain text; the stray bar between Back and Next is gone.
- Phone open departments show "not set yet" in words, not only to screen readers.
- design_test.py: a dialog's main button must be in sight when it opens (rule 8); this found the phone's Edit my character.
- Tests changed to match: Defeated card, New roll, Dying warning wording, builder ratings shown/not shown, Just in folding; new checks for hidden Ask, colours, typed dice.
- Left as judgment calls: the board at 1024x768 still puts the roster below Turns and Incoming (the top bar is now one row); Prep's horizontal rules strip can cut a panel at the right edge; End scene's "Next scene:" note stays (it reports what changed).
- Tested: full tier passes.

## 2026-11-25 Builder redesign (Claude Opus 5.5)
- All at once: tapping the rating shown as next picks it (it used to toggle it off, so the first tap seemed to do nothing); "Next to place: 10" says which rating goes next.
- Fill in everything now: a department rating already given out isn't offered to another department (it used to be offered and then flagged).
- The start page says Lifepath takes about 20 minutes and is best before the session.
- The end of the page scrolls clear of the pinned totals and the bottom bar, so Save, Copy and Send aren't half hidden.
- Design rules: 44 px targets (steps, suggestions, picks, page links), no coloured left edge on sections, the section number and totals badge are frame caps, not pills. design_test.py builder is strict and in the quick tier.
- Tests: new builder_test part "redesign"; the fill-now check now asserts the second 3 is not offered (it used to click it and read the warning).
- Tested: full tier passes.

## 2026-11-25 GM step 8: Help no longer squeezes the side column (Claude Opus 5.5)
- With Help on in Prep, the First session walkthrough takes at most 40% of the side column, each side panel keeps room for its header (the roster's Add was getting clipped), and the column scrolls if it must.
- The phone suite's GM page runs with Help on again (the workaround from step 1 is gone).

## 2026-11-25 GM step 7: LCARS details on the board (Claude Opus 5.5)
- template.html, a GM-only block at the end of the first stylesheet: turns are rows with a coloured cap (lilac crew, coral NPCs) and the state in words; Next is a light row; Incoming shows the kind as a word above the title instead of a coloured block down the side; roster names are display type coloured by side (NPCs coral), with kind and Protection under them, instead of name and PC/NPC pills.
- Test: the import check compares names without case (CSS capitals show in innerText).
- Screenshots at 1366x768, 1280x720, 1024x768: the board fits each without page scroll.
- Not done from the mockup yet: the column headings as frame bars, the top bar's pool blocks, the elbow at the bottom left. The side squeeze with Help on in Prep is still open.

## 2026-11-25 GM step 6: Incoming split and folding (Claude Opus 5.5)
- Incoming groups its cards under To handle (needs the GM) and Just in (routine rolls); the "needs you" tag on each card is gone (the heading says it).
- With more than three cards, each folds to its title and main button; More opens one card whole (fixes cards squeezed to about 40 px with their buttons hidden).
- Tests: gm_test "redesign" covers the groups, folding and More.

## 2026-11-25 GM step 5: Ask to roll (Claude Opus 5.5)
- The dialog is titled Ask to roll, like its button; Difficulty (a stepper) sits beside the quick picks; a live preview shows the phone's own wording before sending.
- Every GM dialog opens scrolled to the top (state.js openDlg), which the simulated game's GM tripped on.
- Tests: gm_test "redesign" covers the title, layout, preview and scroll position.

## 2026-11-25 GM step 4: Join and Threat complications (Claude Opus 5.5)
- Join is the address and QR code, with one line for players without a character; the builder file path and Campaign settings left it (settings stay on the rail).
- Spending 2 Threat on Create a complication asks for its name and adds it as a scene trait (Skip leaves it unnamed), so the Threat and the trait aren't two jobs.
- Tests: gm_test "redesign" covers both.

## 2026-11-25 GM step 3: rail and card names (Claude Opus 5.5)
- The rail's Rulebook button is gone (page links open the PDF); Files and backup is Campaign file and opens the backup dialog, which links to the rulebook PDF setup.
- A Defeated character's card says Revive (First Aid), not Back up (the simulated game's GM read it as backing up the file).
- Tests: new gm_test part "redesign"; backup checks click Campaign file directly.

## 2026-11-25 GM step 2: GM dialogs follow the design rules (Claude Opus 5.5)
- One citation per dialog, at its foot (`.cite`): attack setup (pp. 290 to 293), hit (pp. 277, 290 to 292), End mission (pp. 259 to 264); none left inside a label (Charged, Opposed, Disarm, Piercing, Momentum to Threat, the End mission boxes).
- No coloured left edges: End scene's two choices and the pool meanings are plain blocks.
- Help steps no longer say "Nothing is recorded in Guide mode" (no longer true); the hit steps end with "choose below how it is taken".
- design_test.py gm is now strict and in the quick tier.
- Tested: full tier passes.

## 2026-11-25 GM step 1: Prep, Play, Help and Real dice (Claude Opus 5.5)
- play.js: Learn, Play and Guide became Prep and Play (per device) plus two switches: Help (per device, on for a first visit) and Real dice (shared with phones; stored in state.guide so saved campaigns carry over; logged when switched).
- Help shows the hints, the First session walkthrough, the plain meanings and the step-by-step instructions beside the normal controls. Guide used to replace the controls: no Roll button, no hit choices, no Apply damage, no Fill boxes. Now they always stay (DESIGN.md rules 6 and decision 3).
- Real dice: the GM roller opens on typed dice; the button reads Count the dice (was Interpret). Phones already did this.
- Tests: the Guide checks are now Help and Real dice checks (the old ones asserted the missing buttons); the phone suite's GM page runs with Help off.
- Known, for the GM board work: with Help on in Prep, the walkthrough squeezes the side column at 1504x1003 and the roster's Add can end up covered.
- Tested: full tier passes.

## 2026-11-25 Tests regrouped by screen, two tiers, no fixed pauses (Claude Opus 5.5)
- tools/run.py: `quick` (rules, join address, smoke, privacy, design phone strict; about 30 s) after every change, `full` (plus builder, gm, phone; about 4.5 min, was about 6.3) before publishing. Logs in /tmp/sta-tests/.
- feature_test, batch2_test, playtest_test and engine_test are gone; their 632 checks moved unchanged into gm_test.py (GM screen) and phone_test.py (phone over the table server), and the batch 2 All at once / Lifepath checks into builder_test.py. Each suite runs a named part on its own (`python3 tools/phone_test.py incoming`).
- tools/testkit.py: one set of helpers. settle() waits until every page is quiet (no DOM change, server event, request, IndexedDB transaction or short timer for 150 ms) instead of fixed pauses; until(page, js) waits for a condition (used after reloads); the server start waits for its port, not a second. Fixed pauses stay only right after page loads.
- App: the 6 s fades (Incoming routine rolls, phone notes) read window.STA_FADE_MS when a test sets it; the automatic rulebook offer is skipped under test automation (navigator.webdriver), where it used to land on top of other steps.
- Test fixes found on the way: my engine check for "Attack again is hidden" overrode Math.random, but dice come from crypto.getRandomValues, so it passed only when the random roll hit; it now forces the dice. A storage write at page start made reload checks lose localStorage; removed.
- No obsolete checks removed this time: the phone checks were already rewritten with the phone, and the GM board checks wait for the GM rebuild.
- Tested: full tier three times (GM suite three more on its own), all pass.

## 2026-11-25 Redesign step 2: the phone (Claude Opus 5.5)
- New src/phone.css (build.py adds it to the player page; the phone rules left the template): fuller LCARS frame at every width, one column up to 600 px. Top elbow with My turn, Rules and Help (stays at the top), a thin rail, bottom bar with Momentum, Threat, Ask and Roll. Buttons 44 px and up.
- My turn (player.js draw): turn block (Your turn, Waiting, Acted or Defeated, with scene, round, turn order and scene traits), name with Attack, Stress and Determination, attributes beside departments, Values and Directives with Use, Focuses, Talents and abilities, Traits and weapons, recent rolls when shared. Open slots sit where they belong: an unset department shows a dash and Set; unnamed values, focuses and talents get a row with Name it or Take it. "Open for play" box and "Still to name" are gone.
- server.js: the player view says whether Ask can be answered (`ask`) and which side goes next (`scene.next`). Ask is hidden without a rules model.
- Roll: real dice (the GM's Guide switch for now) keeps a "Count my dice" button and sends the roll; no Roll again on the phone; Change setup is New roll; a Determination spend shows as a line on the roll. The value sheet has one citation at its foot. Help: on for a first visit, then a toggle; dialogs open at the top.
- Fixed on the way: a dismissed hit note left a blank band (hidden didn't hide it); tapping the first word in a note closed the note; the rules drawer opened under the frame; a Defeated character's Roll now turns off.
- Tests: design_test phone is strict and passes (12 screens and dialogs). Changed for the new phone: Roll is #rollBtn; turn order #pTurns; scene line #pScene ("Scene 1."); recent rolls #pLog; sheet grid .pAD; help is a toggle; no phone Roll again; Ask hidden without a model; real dice shows Count my dice; the Determination line is #rChip.
- Tested: rules, ip, smoke, privacy, builder, playtest, batch2, feature, engine and design (phone strict) all pass; screenshots at 390x844 and 360x740.
- Not tested: real phones; the GM still calls the real-dice switch Guide until the GM board is rebuilt.

## 2026-11-25 Redesign step 1: design rules and their check (Claude Opus 5.5)
- New DESIGN.md: the ten approved design rules and the fuller-LCARS direction. New tools/design_test.py checks rules 1-4, 7 and 8 on the GM page, the phone and the builder (port 8861); no argument lists to-dos, a surface name makes it strict. New tools/testkit.py holds the shared browser-test helpers (engine_test now imports it; batch2 keeps its own copy).
- Baseline to-do count: GM 8, phone 27, builder 48 (left-edge boxes, page numbers in labels, under-44 px targets, a result dialog opening scrolled down).
- Not tested: the check itself against a design that passes; that comes with the rebuilt phone.

## 2026-11-25 Engine batch: rules and data-loss fixes from the playtest and simulated game (Claude Opus 5.5, project manager and developer)
- E1 Dice (rules.js `diceBuy`, roller.js, player.js): free dice from talents fill the 3 extra-dice slots (Core p. 255), so a task never rolls more than 5d20 (p. 257); buying costs only the slots bought. Was: free dice were added on top and charged at the wrong step.
- E2 Protection (rules.js `SPECIES_PROT`/`speciesProtection`, roster.js `protOf`, guide.js): player characters get their species' Protection (Klingon Brak'lul p. 108, and the others with one); cards say "Protection 1 (2 against Stun)" where it differs; the hit dialog takes it off, Piercing ignores it (p. 292).
- E3 Asks kept on the server (push.js `askSave`/`askDrop`, server.js, boot.js): a hit or a roll request sent to a phone is kept in `state.asks` and sent again when that phone reconnects; answering or clearing drops it. Was lost on any reload.
- E4 Ownership (requests.js, server.js, player.js): approving a character stores the requesting phone (`ownerCid`, never sent to players); a phone still waiting for approval (`wait=1`) is told its character when it reconnects. Only while waiting, so Switch character still works.
- E5 Open slots (roller.js, player.js, requests.js): an open department blocks the roll and offers the ratings left, chosen in place (GM or phone, via `define`); the phone can name an open focus from the focus list. Was: rolled as 0.
- E6 End session / End mission (roster.js): from End scene. Session: phones told, logged, backup offered. Mission: a ticked list (Determination 1 p. 261, Momentum 0 p. 259, challenged values freed p. 263, Threat to 2 per PC p. 264 unticked), injured characters listed. Shields cite fixed to p. 308.
- E7 Turns (roller.js, roster.js, attack.js, play.js): an attack marks the attacker as acted; Next round asks while someone hasn't acted (p. 277); an NPC's first attack targets the crew; Attack again hides while a hit waits to be applied (it used to discard it).
- E8 Small fixes (player.js, boot.js, builder.js, charcode.js): the chosen re-roll value survives picking dice; Set a die to 1 from a value carries into the next roll, attack included, and the GM's log names the value; Close warns once when Momentum isn't saved; "Rolled again, same setup" in both logs; plainer All at once notes and "Open for play" in codes.
- Tests: new tools/engine_test.py (29 checks, GM page plus table server on 8851); rules_test 209. Changed: batch2, feature and playtest tests close phone dialogs with `shut()`, because Close now warns once about unsaved Momentum (new behaviour, not a test bug).
- Tested: rules, ip, smoke, privacy, builder, playtest, batch2, feature and engine, all pass.
- Not tested: real phones; species Protection values for species other than Klingon were read from the book but only Klingon is checked in the UI.
- Open for the owner: End mission ticks the Determination reset by default and leaves Threat unticked; say if you'd rather either be the other way.

## 2026-11-20 Batch 2: the design review built (Claude Opus 5.5, project manager, designer and developer)
- D4 Roll dialog (roller.js, attack.js, player.js, common.js): target, dice, Difficulty and complication range pinned beside Roll and kept on the result; Roll again / Attack again repeats the setup, Change setup reopens it; attacks start on the attacker's last weapon, injury and target (GM: `c.lastAtk`, kept off the player feed by server.js; phone: localStorage); −/+ steppers (`numStep`, `nudgeTap`) for Difficulty, extra dice, free dice and complication range. Fixed on the way: rolling for the defender unticked Opposed on a ranged attack.
- D1 Incoming (new incoming.js): hits, new crew, Momentum spends and value choices, and phone rolls in one tray, with a "need you" counter beside Roll that jumps to the first item. Routine phone rolls leave after 6 s (Keep holds one); a complication stays (`state.inbox`) until it becomes a trait or is marked done, and settles itself if the player trades it for Threat. Replaces the scene strip's hit and spend rows and the new-characters button.
- D2 Play board (play.js, template.html): Play fits one screen at 1366x768 and 1280x720: pools and Roll, the scene bar with traits, then Turns | In this scene | Incoming. The scene's own elements move into the board columns while Play is on and back after (`boardLayout`), so handlers are untouched. Rules fold into one rail block and open in a drawer over the board (section tabs, Back to the board, Escape); search and NPCs open there too; Scene board tops the rail. Turn chips say Acted, Next or Ready. Two columns on tablets, one on phones.
- D6 (roster.js, guide.js): End scene (was New scene) lists Momentum −1 (p. 261), Personal Threat refills (p. 346), shields back (p. 309) before anything happens, flags anyone Dying (p. 292, flag only), then next scene here or somewhere new with the crew brought over. "Add a scene alongside". Guide: a First session walkthrough that ticks itself off, with Show me; one-line meanings for Momentum, Threat, Stress and Determination.
- D5 Lifepath (builder.js): the pick opens in place with its follow-ups, the rest fold away; step tabs count what's left; Next on an unfinished step warns with Show me and Next anyway; Send <name> to the table (newpc) when opened from the table server, then Player page; blocked copying shows the code selected with Save file.
- D7 All at once (new inplay.js, pure; builder.js; requests.js, charcode.js, sheetview.js, player.js, boot.js): Creation in Play (pp. 142-143) on one screen, first on the builder's start page; totals pinned; Leave the rest for play, or Fill in everything now against the final limits. Characters join with `open` slots: the rules check counts them, sheets show them, and the phone names them in play with a new `define` action (a value gives 1 Determination at once; a department takes a rating from 3, 2, 2, 1). The phone's Quick character is now Make a character (the builder).
- D3 Phone (player.js, build.py, template.html): two tabs, My turn and Rules (search plus every section; the old My turn list is On your turn); pools, Ask and Roll in a bottom bar; help shown once then folded; values and Directives tappable: spend 1 Determination (die set to 1, re-roll, borrow a talent: p. 262), challenge or comply (p. 263) via a new `valuse` action, shown in Incoming with Undo.
- Tests: new tools/batch2_test.py (117 checks, one table-server port per test, 8841-8844); rules_test 204 (Creation in Play). Changed: feature_test (Change setup, Incoming tray, End scene dialog, Make a character), builder_test (folded options, start page), playtest_test (Rules tab before search).
- Tested: rules, smoke, privacy, builder, ip, playtest, batch2 and the full feature suite, all pass; screenshots at 1366x768, 1280x720, 1024x768 and 390x844.
- Not tested: real phones and a real table. Found while testing: an EventSource reconnects to a new server on the same port and the old page pushes its own state (why batch2 uses one port per test; in real use it's the GM's tab that should win, so no change).
- Open for the owner: the "Next anyway" choice and the 6 s routine-roll timer are defaults you approved; both are one-line changes.

## 2026-11-20 Batch 1 merged: server and screen fixes together (Claude Opus 5.5, project manager)
- Merged the back-end and front-end branches. Conflicts in player.js (kept the phone's rule-drawer book names and the removed Campaign button, plus the new askDlg(q)) and roster.js (the card keeps Dying, Fatigued and Defeated from the front-end and the hidden class and chip from the back-end).
- Test changed: playtest_test.py reveals its NPC before the phone attacks it, because new NPCs now start hidden.
- Fixed: on a laptop in Learn mode the Scene section's header peeked out under the scene bar. The reference columns were sized for padding the frame no longer has, and the sticky scene bar left a gap below it.
- Tested on the merged code: rules (191), smoke, privacy, builder, ip, playtest (59) and the full feature suite; screenshot of the NPC library at 1366x768.

## <date> <task name> (<model that did it>)
- Changed: files and what, in one or two lines
- Tested: exactly what was run and observed
- Not tested: what was not, and why
- Open questions for the owner or reviewer

## 2026-11-20 Playtest batch 1, server and phone sync (Claude Opus 5.5)
- B1 (blocker) Hidden NPCs and ships: NPCs (minor, notable, major, creatures) and NPC ships have a "hidden from players" state (`c.hidden`). New ones start hidden (library, NPC maker, Describe an NPC, custom NPCs, custom and spaceframe NPC ships); characters in older saves have no flag and stay visible. The GM card shows "Hidden from players", a dashed outline and a "Reveal to players" button (then "Hide from players"); a Minor NPC group card reveals or hides all its members; GM turn chips say ", hidden". The server leaves hidden characters out of the phones' turns (and so their attack targets), drops shared-log lines that name them, and replaces their names in pushes (hit dialogs, notices, called rolls) with "someone unseen". A hidden ship being shaken no longer notifies the crew. Files: local/server.js, roster.js, ships.js, spaceframe.js, state.js (normalize), push.js, template.html (marker styles).
- B2: an attack rolled on a phone (personal, or a ship shot sent to the phone) marks that player's turn done, with the same Brace clearing and keep-the-initiative prompt as tapping the turn. New `crewActed()` in roster.js is shared by both.
- B3: an unnamed scene reaches phones as "Scene 1" (as the GM screen labels it), not "Unnamed scene".
- B4: the phone's Momentum dialog follows the pool while open: the total and which Spend buttons are enabled update on every change, including right after the player's own spend.
- B5: the phone's Campaign button is gone. It had no handler on phones (campaign settings are the GM's, and the builder at the table already reads them from /api/campaign). The "BOOKS is not defined" error was a different bug: every rule entry tapped on a phone failed to open since the third rulebook was added, because the shared drawer names the book and the player page had no BOOKS. player.js now has the book titles.
- Tests added: privacy_test (hidden NPC and ship names absent from the phone stream, visible NPC and log lines present, hidden log line dropped, push loses the hidden name, Reveal brings name and log line back, "Scene 1", whole-name matching that spares "Klingon Warrior 2" and crew). feature_test (new NPCs and ships start hidden, GM markers and Reveal/Hide, older save stays visible, nothing on the phone page or attack list, hit dialog and notice say "Someone unseen", Reveal and Hide again reach phones, group Reveal; phone attack marks the turn done; Momentum dialog live at 0, 3 and after a spend; phone rule entry opens with its page; no Campaign button; Scene 1 on both).
- Tests changed: feature_test now reveals Spider X with the card's Reveal button before the phone attacks it, and marks the Galor cruiser Trager as revealed (`hidden = false`) before firing at it from the phone, since new NPCs and NPC ships now start hidden. The Momentum spend check starts the dialog at 0 to test the live update.
- Tested: rules 171, smoke, privacy, builder, ip and the full feature suite (PORT_OFFSET=100), all pass.
- Not tested: real phones. Not done: hidden NPCs still count for the GM's own keep-the-initiative prompt (GM-only, no leak). Text the GM types (a called roll's description, directives, traits) is scrubbed in pushes only, not in directives or traits.
## 2026-11-20 Playtest fixes, batch 1: screens and rules (Claude Opus 5.5)
- F1 NPC library: at laptop sizes the groups were columns off to the right of the "Find or make NPCs" bar, so 1366x768 showed "Showing 37 of 138" over an empty panel. The NPC section is now a grid that scrolls down (`#cols.npcs`), bar on top. In the NPC drawer, How many and Add to roster come first, above the stat block.
- F2 Fatigued (Core p. 278): +1 Difficulty on the GM's roll and the phone's roll; the player (phone) or the GM (card) picks the attribute that shuts down, saved as `shut` on the character and cleared when Stress drops below the maximum. A task with that attribute can't be rolled: the Roll button says why. A Fatigued defender in an opposed attack sets 1 less (none with the shut-down attribute, p. 256). Card, sheet and phone say it in words.
- F3 Defeated and Dying (p. 292): Defeated with a Deadly Injury shows Dying on the card (not dimmed), the sheet and the phone. A Defeated character's Roll, Attack and Ask to roll are off on the GM card and the phone, with the reason.
- F4 Stress maximum: Fitness, or what the species ability says (Vulcan Mental Discipline: Control, p. 113; other species' "+2", "+Security" and so on are read the same way, as are talents such as Tough in the builder). Lifepath builder, phone Quick character (empty box = worked out), supporting characters, sheets arriving without a maximum, and the GM's PC form, which follows Fitness/Control as you type until you type your own number.
- F5 Attacks: the attacker's matching focus is ticked (Hand Phasers for a phaser, Hand-to-Hand for a bat'leth; GM and phone); the GM's "Roll for the target" uses the target's focus, shown in a dropdown. Melee attacks start opposed (p. 290), on the GM screen and the phone. A defender who wins gets the Momentum (p. 256): Save to the pool (crew) or Add to Threat (NPC), or Counterattack for 2, which opens the hit on the attacker with the defender's weapon.
- F6 Threat: an NPC's Deadly attack with 0 Threat is stopped with a message (dialog and roller). An NPC's leftover Momentum after a hit goes to Threat from inside the hit box (ticked by default, named on the Apply button); the separate Add to Threat button is gone for NPC attacks, so it can't be lost or paid twice. The Threat dialog has "Set Threat to N" (2 per player character, p. 264).
- F7 Extended tasks: Momentum spent on extra progress comes out of the pool, as does Threat spent to worsen a consequence; more than the pool holds can't be recorded.
- F8 Phone notices fade after 6 seconds on screen (counting only while visible and untouched); the "Determination already paid" one stays until closed.
- F9 Sheets show the species from the species field, or from a trait that names a species; "Bold: Security" stays a trait.
- F10 Search drops small words (how, do, I) and matches whole words, ranks entries with every word in the title first and rules above talents, species and NPCs. On a phone (or a narrow GM window) typing shows the results at once. Also fixed: on the player page opening any rules entry threw "BOOKS is not defined", so results could not be opened; a search ending in "?" and Enter now opens Ask with the question.
- Code: new rules maths in rules.js (stressRule, stressMaxOf, isFatigued, shutAttr, fatigueTask, defendSuccesses, isDying, oppGain, startingThreat, focusFor); speciesEntry, speciesName, stressTexts, conditionHtml in sheetview.js. openDlg re-enables OK. Also fixed: attackInput was writing two accidental globals (m, T).
- Tested: new tools/playtest_test.py (PLAYTEST OK, 59 checks at 1366x768, 1280x720 and 390x844, GM page, phone page and through the table server); rules (191), smoke, privacy, builder, ip and the full feature suite, all with PORT_OFFSET=200. Screenshots read at 1366x768 and 390x844.
- Not tested: real phones; the builder's summary line "Stress N (from Control)" was checked by the rules test only, not by eye.
- Open questions: on the phone, an opposed attack the player loses says the GM gets the Momentum, but the GM still applies it by hand (the phone attack flow is the back-end batch). Extended-task Momentum is taken from the pool: if a GM spends a roll's Momentum without saving it first, they add it to the pool before recording.

## 2026-11-19 Phone top bar rebuilt (Claude Opus 5.5)
- Owner: "the top bar is just kinda a mess on mobile."
- Changed on phones (760 px and narrower), GM and player pages: Momentum and Threat sit side by side as two halves of one readout, each a small label over a big number (Momentum shows its number instead of six pips), with − and + beside it on the GM screen. Below: the search box with Ask and Roll on the same row. The GM's Learn/Play/Guide switch and Undo get the last row. Wider screens are unchanged.
- Tested: smoke, privacy, full feature suite; screenshots of both pages at 390 px.

## 2026-11-19 Phone fixes after the LCARS pass (Claude Opus 5.5)
- Fixed: hidden checkboxes showed up as empty boxes (the new checkbox style overrode the hidden attribute), for example under the focus list in a player's roll.
- Fixed: "Build with the Lifepath" on a player's phone was dark blue text on navy.
- Fixed: the Tracks row squeezed "No extended tasks running" into a sliver on narrow screens.
- Changed on phones: attribute and department pickers stack, three buttons to a row, so names like Engineering fit; the player's roll keeps Roll in view at the bottom like the GM's; Roll sits beside Threat instead of on a row of its own; scene labels are narrower.
- Tested: smoke, privacy and the full feature suite; screenshots of the GM screen and the player page at 390 px.

## 2026-11-19 Character builder: LCARS look, summary beside the steps (Claude Opus 5.5)
- Changed: the builder matches the GM screen: black ground, an elbow and bar framing the header, steps as colour blocks (lit for the current step, lilac once passed), Back and Next as the end caps of one bar, option cards and pickers as flat blocks, checkboxes in the screen's colours.
- On wide screens (1100px and up) "Your character so far" sits beside the step and stays in view instead of under it.
- The three finishing screens are now numbered 7a Limits, 7b Talents, 7c Personal (they were all "7").
- Kept as dropdowns on purpose: career events (34), roles (19), ranks and another species' homeworld are long lists, where a dropdown is the better choice.
- Code: builder.js builds its markup with html`` like the other pages (64 expressions, same script and checks as before: the old code was instrumented and run through the builder test first, no value that would print differently). recordHtml() returns html`` now, so the builder test reads it with String().
- Tested: builder, rules, smoke, ip; screenshots on a laptop and a 390 phone.

## 2026-11-19 Roll dialogs: tap to choose instead of dropdowns (Claude Opus 5.5)
- Changed: attribute and department are tap buttons showing the character's ratings (Reason 11, Science 4), on the GM's roll dialog and on players' phones. Who is rolling is tap buttons too when six or fewer people are in the scene (plus Other crew and Other NPC); more than that keeps the dropdown. Each picker writes into a hidden input with the old id (rAttr, rDept, rWho), so the code that fills them in (attacks, ship fire, a GM's called roll) works unchanged. Shared helpers pickGrid, pickSync and pickTap are in common.js.
- Tests changed: the 18 places that chose an attribute or department from a dropdown now tap the button.
- Tested: rules, smoke, privacy, builder and the full feature suite.

## 2026-11-19 LCARS frame and a readable Play mode (Claude Opus 5.5)
- Owner reviewed a mockup (canvas "GM Screen: calmer Play mode") and asked for it to be built.
- Frame: true black ground; the rail is a column of colour blocks joined by swept elbows to a bar along the top and a status bar along the bottom ("Saved on this computer. Players join at …"). Join code, Campaign and Files and backup are rail blocks instead of small links. On phones the frame bars are hidden.
- Session clock at the top of the rail: time since the session started (restarts by itself after 16 hours, or tap it to restart), with the campaign year under it. Saved as state.sessionStart.
- Top bar: Learn, Play and Guide are three buttons (the current one lit) instead of one button that cycled; Momentum, Threat and Roll sit together; buttons use the narrow LCARS font.
- Roster cards: a coloured name bar (crew lilac, NPCs apricot, ships sky) with a PC, SUP, NPC or SHIP block; Stress, Determination, Personal Threat and Shields show a row of cells under the numbers; the first button is the lit one; "Call for a roll" is now "Ask to roll". In Play mode the roster spreads across the full width as a grid instead of a narrow column. Scene row labels are LCARS tabs. Checkboxes use the screen's colours.
- Roll dialog: the target number is a large readout, and the Roll and Start over buttons stay in view at the bottom while the options scroll.
- Fixed: in Play mode the scene section could be squeezed to the window height, cutting off the roster.
- Tests changed: the three mode checks click Learn, Play or Guide and read aria-pressed, since the cycling button is gone.
- Tested: rules, smoke, privacy, builder, ip and the full feature suite; screenshots at 1440, 1280 and a 390 phone.
- Not done from the mockup: attribute and department as tap buttons in the roll dialog (still dropdowns), a separate "Turns this round" panel (the Turns row does that job), a "More" menu on cards (all buttons stay visible), and "On phone" tags on cards.

## 2026-11-19 Older screens build their markup with html`` (Claude Opus 5.5)
- Changed: roster, roller, tracker, push list, support wizard, requests, ask, log, tags, join, terms, viewer, backup, play, attack, NPC generator, the player's phone page and the readable sheet (22 files) now build screen markup with html`` instead of "<b>" + esc(x) + "</b>" joins. 153 string-building expressions converted by a script that keeps the output the same: text that was escaped is escaped by html``; values that were inserted as is are wrapped in raw(...) (132 left, each one a spot to review), except numbers, ids and plain words. 19 spots that only ever hold plain text (stat lines, "Protection 2", "failure, 2 short.") are now escaped too. Renamed two locals that hid html and raw (player.js openDlg's parameter, a tags.js variable).
- Fixed while checking: the script would have broken the support character's "Which one" picker (lost parentheses in (w === "attr" ? ATTR : DEPT).map); caught before it shipped.
- Tested: before converting, the old code was instrumented at every converted spot (612) and run through the feature, smoke and privacy suites: 429 spots were reached, with no value that would print differently (no arrays, booleans or objects where text was escaped, no null where markup was inserted). After converting: rules 171, smoke, privacy, builder, ip, and the full feature suite pass; the starship snapshot is unchanged except the spaceframe link added earlier today.
- Test changed: feature_test's "the sheet shows it crossed out" now wraps sheetViewHtml(...) in String(), because the function returns html`` now (an object), not a string.
- Not done: builder.js (116 joins; standalone page with its own test). Long template lines remain where conditions nest; the wrapper only breaks top-level templates, since breaking nested ones made Prettier produce worse layouts.

## 2026-11-19 Data audit against the books (Claude Opus 5.5)
- Checked every stat, bonus and page reference we carry against the book text: Core NPCs (27), Core ships (10), talents (163), Core species (14), species sourcebook (60), lifepath (environments, upbringings, careers, experience, 20 career events, 19 roles, finishing limits), 24th Century Campaign Guide (environments, Vigilante, 14 career events, 7 talents, 6 starship talents), starship talents, spaceframes, profiles, service records, and the rules library's 101 page references plus the weapons table.
- Fixed two page numbers: Starship or Starbase environment is Core p. 116 (was 117); Vigilante career is 24th Century p. 11 (was 10).
- Everything else matched. Two things that look wrong but are the book's: Core NPC ship stat blocks print Resistance without talent bonuses (Constitution 3 despite Improved Hull Integrity), and we show them as printed; the D'Kora's High-Resolution Sensors line says "See page 213", which is a misprint for the talent's real page.
- Tested: builder, rules and smoke suites after the fix. The audit scripts are throwaway (they read the books, which stay out of the repo).

## 2026-11-19 Tracker words explain themselves (Claude Opus 5.5)
- The playtest's "tracker jargon hints": on extended task and consequence cards, Extended task, Consequence, Difficulty, Resistance, Impact, breakthroughs and setbacks are underlined and show a plain explanation when tapped (Core pp. 271, 272, 331), in Learn and Play mode alike. The words are in terms.js but never match free text, so phone notes are unchanged.
- The other half, trait hints in the roller, was already there ("Scene traits that affect this task", with the question to ask).
- Tested: 2 feature checks.

## 2026-11-19 Starships finished: initiative, Roll now, Ram, talents, spaceframes (Claude Opus 5.5)
- Keep the Initiative after an NPC ship's turn, whether ticked on the turn bar or used by a roll (Core pp. 260, 297). Players' ships no longer count as someone who can still act (their crew do).
- NPC ships' Fire dialog has "Roll now": weapon and target, one tap, and the roll is done.
- Ram (pp. 302, 309) is a choice in the Fire dialog: Daring + Conn with Engines + Conn, Difficulty 2, damage Scale + half the zones moved, Intense, Devastating, Piercing; the target's collision damage comes back on a hit; players' ships need Reserve Power, here or on a phone.
- Fixed: after a ship hit, the log kept the roll line and added a second line repeating it.
- 53 core starship talents (pp. 218 to 225) in our own words (data/ship_talents.json; overlap check clean). Stat blocks show them instead of "See page 223". The Fire dialog applies Fast Targeting Systems, High-Intensity Energy Weapons (a box appears), Rapid-Fire Torpedo Launcher, Point Defense System, Adaptive Shield Modulator, and notes Siphoning Shields after a hit.
- Build from a spaceframe (pp. 192 to 217): from Add a starship. Year of play (classes not yet built are greyed out), 15 spaceframes, 10 mission profiles, 6 service records, refits (counted from the year, rolled or picked; none twice, none past 12), talents up to Scale, with a live preview and warnings for anything unsettled. Spaceframes, mission profiles, service records and spaceframe special rules are also library entries (data/spaceframes.json).
- Tested: rules 171 checks (10 spaceframe, 2 talent); feature suite with 18 new starship checks; smoke, privacy, ip, builder pass.
- Not done: supplements' spaceframes and mission profiles (only Core's), and talents' requirements aren't enforced (they are shown next to each talent).

## 2026-11-19 Values challenged, personal combat gaps, phones tied to their character (Claude Opus 5.5)
- Owner asked for everything in the queue that doesn't need a test game. This entry covers three items.
- Values (Core pp. 261 to 263): the crew card's "Use a value" is now "Values". Besides spending, it records a challenge (they act against the value: it is crossed out until rewritten at the end of the mission, +1 Determination) or giving in (a complication, optionally added to the scene as a trait, +1 Determination). A Directive can be challenged or given in to, but is never crossed out. At 3 Determination the extra point is lost, as the rule says (it used to refuse). Crossed-out values show struck through on the GM's and the player's sheets, can't be picked to spend on the GM screen or on the phone, and come back when the value is edited.
- Personal combat (Core pp. 241 to 242, 268, 292 to 293): weapons with Charge offer the Prepare choices (Piercing, Intense, or Area with 1 less severity). Piercing carries into the hit dialog, which now has a Piercing box that ignores Protection. Area lets the attacker pay 1 Momentum per extra target in the scene, and each one gets its own hit dialog in turn. Disarm (1 Momentum one-handed, 2 two-handed) can be paid from the hit; the dropped weapon shows on the target's card and in its attack list until tapped away. The Momentum list lets "1 or 2" and "1, 2, 3" spends pick their amount. Challenges can be group challenges: tap who took part, the card shows each person's next-task penalty, and the roller reminds the GM.
- Table server: a phone can only send actions for the character it is connected as. Others get 403 and the phone says it wasn't sent.
- Tested: rules 159 checks; feature suite with 5 value checks and 17 personal-combat checks; privacy suite with 4 new checks for the phone binding; smoke, ip, builder, snapshots unchanged.
- Not tested: real phones on a real network (the binding uses the phone's existing device id, so nothing changes for players).

## 2026-11-19 Describe an NPC is back (Claude Opus 5.5)
- Owner asked for the AI NPC generator back. "Describe an NPC" sits next to "Make an NPC" in the NPC list, and each dialog links to the other.
- Describe the NPC, pick a category or let Claude choose; Claude (or the table server's model) writes it from the Core NPC recipe and it opens for review. New: "Save to My NPCs" beside "Add to roster"; "Try again" now reopens this dialog with the description kept (it used to open the NPC maker).
- Without a model it says what it needs: Claude while signed in, or for the table server, README.txt's setup. Either way it points to the NPC maker, which needs no model.
- The dialog and result use html`` (rule 7).
- Tested: 10 new feature checks with a stand-in model (review first, name kept as text, the request carries the description and the recipe, save, try again, add with attacks and notes, the links both ways, the no-model message); all suites pass. Not tested: a real model call, here or on the table server.

## 2026-11-19 Refactor step 4: simpler wiring (Claude Opus 5.5)
- One click handler each for the dialog and the drawer (common.js `onDlg` / `onDrawer`), replacing 30 listeners on the GM page, 8 on the phone page, the NPC maker's dialog onclick and a page-wide shaken-pick listener. A button key can be registered once; HANDOFF rule 8.
- Fixed: after bringing a supporting character back (Crew Support), the backup buttons ran the bring-back again: Crew Support was spent twice, "is back" was logged twice, and the backup dialog closed as it opened. Both features used data-bk; the bring-back button is now data-back.
- What the open dialog is working on is one object, `dlg`, emptied when the dialog closes (HANDOFF rule 9). It replaces nine loose variables and five values that were kept on the dialog element and outlived their dialog.
- Loose variables grouped into named objects: `sync` (saving outside the browser), `undo`, `pdf` (viewer), `hitReq`, `playerQs`. Renames done with a scope-aware script.
- build.py refuses a top-level name declared twice on a page (HANDOFF rule 10). It found one: gen.js and npcgen.js both declared genDlg, so the "ask Claude to write an NPC" dialog has been unreachable since the NPC maker arrived on 2026-11-16. Its declaration is renamed aiGenDlg; nothing else changed.
- Tested: screen snapshots identical; rules RULES OK; smoke, privacy, ip, builder pass; feature suite passes with 4 new checks (duplicate keys throw, the backup link after a bring-back, dialog state empty after Escape, no page errors). Manual script: undo, saving to the artifact's storage, the PDF viewer and resize work after the renames.
- Open question for the owner: bring back the AI NPC generator, or delete it? Answered: bring it back (next entry up).

## 2026-11-19 Refactor step 3b: safe screen markup (Claude Opus 5.5)
- New `html``...``` helper in common.js escapes every value by default; `raw()` marks trusted markup. HANDOFF rule 7 has the rules.
- Converted the starship screens (ships.js, shipfire.js), the campaign settings dialog (campaign.js), and the shared `field` and `stepper`. Those three files no longer call `esc()` at all; the one `raw()` is a hit report the screen built itself.
- .prettierrc.json: embeddedLanguageFormatting off, because Prettier would otherwise reflow html`` templates and could drop spaces.
- New tools/html_snapshot.py renders 64 ship and campaign screens (fixtures with <, &, quotes in names) for before/after comparison.
- One visible difference: a stepper with a missing number now shows nothing instead of the word "undefined".
- Tested: snapshots before and after are identical; rules RULES OK (6 new html checks); smoke, privacy, ip, builder and feature suites pass.
- Not converted yet: the older screens (roster, roller, library, player phone and others). They still escape correctly by hand.

## 2026-11-19 Refactor step 3a: source formatted (Claude Opus 5.5)
- Ran Prettier 3 (a developer-only tool; settings in .prettierrc.json: 140 columns, double quotes, no trailing commas) over src/*.js and tools/rules_test.js. No code changes: about 4,000 dense lines became 13,400; lines over 300 characters went from 161 to 15, and those are long text strings (AI prompts, help sentences) the formatter leaves whole.
- The shipped pages grow a little (GM page 977 KB, was 936).
- Tested: rules RULES OK; smoke, privacy, ip, builder and feature suites all pass unchanged.

## 2026-11-19 Refactor step 5: dead code removed; handoff updated (Claude Opus 5.5)
- Deleted src/template_built.html (an unused copy of the template from the baseline) and two unused functions: renderSearchTail (template.html) and genPick (npcgen.js). A scan of every top-level function and constant across src found no others.
- HANDOFF: the new shared files (common.js, rules.js, lifepath.js, terms.js) in the layout table; rules_test.js first in the test list; new rules maths belongs in rules.js with a check.
- Tested: rules RULES OK; smoke, privacy, ip, builder and feature suites all pass.

## 2026-11-19 Refactor step 2: one copy of shared codes and wording (Claude Opus 5.5)
- One encoder and decoder for share codes (common.js packCode, unpackCode): the builder's character code, the GM's campaign code, the builder's campaign reader and the GM and phone character readers all use it.
- One glossary (terms.js, now on the GM page too): QUALITY holds one wording per weapon quality, used by the GM's ship sheets and Fire dialog and by the phone's tap-to-explain words. Small wording changes where the two copies differed (for example Piercing now reads "The weapon ignores the target's Resistance." on both).
- rules_test.js: 151 checks, adding share-code round trips (accents, pasted line breaks, wrong prefix, garbage) and the glossary (every weapon quality in the tables and book ships has an explanation; tap-to-explain keys unique; termify marks first uses and escapes text).
- Tested: rules RULES OK; smoke, privacy, ip, builder and feature suites all pass unchanged.

## 2026-11-19 Refactor step 1: rules maths in shared modules, with fast tests (Claude Opus 5.5)
- Owner asked for the refactor plan: step 1 is a safety net. No behaviour change.
- New src/common.js (helpers shared by all three pages: ATTR, DEPT, SYS, cap, clamp, list, d20, BUY, num, field), src/rules.js (dice scoring and rollTally, ship damage shipHit with an injectable die, weapon tables and buildWeapon/refitWeapon, quality helpers, spendTotals, campaign checks) and src/lifepath.js (makeLifepath(LP, SPECIES): the builder's derive, limits, species bonuses). None of them touch the page.
- Removed the copies: roster.js, state.js, roller.js, ships.js, shipfire.js, campaign.js, player.js and builder.js now use the shared code. The GM roller and the phone both score rolls with rollTally; the GM hit box and the phone's spend box both use spendTotals; the GM's arrival check and the builder both use campEventStatus. The builder's d20 now uses the same crypto source as the other pages.
- build.py puts common.js and rules.js first on every page, and lifepath.js on the builder.
- New tools/rules_test.js: 144 checks in about 0.05 seconds, no browser. Covers dice, every book ship's shields, Resistance and weapon damage against the formulas (all 10 ships, all weapons), shields and breaches, High Yield, Depleting, Piercing, critical damage, weapon building and refits, spends, campaign rules, and a whole Lifepath character from the data the builder ships.
- Tested: node tools/rules_test.js RULES OK; smoke ALL OK; privacy PRIVACY OK; ip IP OK; builder BUILDER OK; feature FEATURES OK (283 checks, unchanged).

## 2026-11-19 Phones choose ship-hit Momentum; tap-to-explain words (Claude Opus 5.5)
- Owner: "knock those out" (the two items left from the starship playtest).
- The phone chooses the Momentum spends for a ship hit (player.js shotSpendHtml): extra damage, Devastating Attack (repeatable at 1 with Spread), Persistent rounds, and Area targets (names of ships in the same zone, sent with the call; players already see NPC names in the turn order). A preview shows the damage and what goes to the pool; "Send the hit to the GM" sends {t: "shotspend"}. The GM's card chip reads "choosing spends", then "apply"; the hit box opens filled in with the player's choice ("T'Lir chose: +1 damage") and the GM taps Apply (they can still change it, or take damage off for complications). When applied, the phone is told ("The GM applied your hit", push kind "shotdone") and stops offering spends. Spends arriving after the GM applied are ignored; ship ids are checked.
- Tap-to-explain (new src/terms.js, player page): words in the phone's notes (Shaken, Piercing, breach, shields, Reserve Power, Brace for impact, Persistent, complication, Stress, Deadly and so on, 25 terms) are tappable; the first use of each word in a note is underlined, and tapping shows a one-line explanation with the page underneath (tap again to hide). The "Our ship" tags do the same, and now include "Shaken: the captain is choosing a result" and the kept results (Braced, Next Regain Power +1 Difficulty), which the server's player view now carries (conds, shaken).
- Wording is ours: overlap_check.py passes on the explanations (one shared 7-word run, "full at the start of each scene", was reworded).
- Tested: python3 build.py data; feature_test.py FEATURES OK with 14 new or changed checks on the live server (spend box offered, chip while choosing, preview, sent summary, chip ready, hit box prefilled, applied with the player's Momentum, phone told; tappable words, explanation with page, swap, hide, ship tags including the pending choice); smoke, privacy, ip and builder suites pass. Screenshots of the phone spend box and an explained note checked at 390 px.
- Test edits: the old "phone leaves the Momentum to the GM" and "hit waits on the card" checks now follow the new flow.

## 2026-11-19 Starship playtest fixes: captain's choice, turns, complications, phones at the helm and tactical (Claude Opus 5.5)
- From the three-viewpoint starship playtest; owner said do items 1 to 7.
- Fixed (roller.js): an NPC's complications are bought off by spending 2 Threat each (Core p. 326); the button used to add Threat. Players still add Threat.
- Shaken (ships.js): a players' ship no longer rolls and applies a result by itself. The card shows "Shaken: the captain picks a result"; the captain picks Brace for impact, Losing power or Casualties, or rolls (Core pp. 308 to 309). The choice is logged and sent to the crew's phones. Brace for impact and "Next Regain Power +1 Difficulty" stay on the card as tags until cleared; a crew member's turn uses up the players' brace. NPC ships brace automatically, shown the same way, and their next counted turn uses it up; Fire warns while a ship is braced.
- Turns: every roll by an NPC ship counts one of its turns (shown as "This counts as its turn 2 of 4"), and warns when all are used.
- Fire on every ship. With no fireable weapons it says so (and that weapons in notes don't count) and offers Add weapons, which opens the weapon builder. Weapons saved without a type get one from the name (torpedo, tractor, else energy).
- Adding a book ship: optional name; an NPC ship arriving mid-scene can spend Threat equal to its Scale (reinforcements, Core pp. 265 and 326; ticked once the scene's fighting has started; refused if Threat is short).
- Complications on an attack can take 1 damage off each (Core p. 309): a select in the hit box, counted in the preview.
- Phones (shipfire.js, player.js, boot.js): the Fire dialog can send a players' shot to the tactical officer's phone. The phone rolls Control + Security with the ship assisting, shows the hit and asks the player to tell the GM how to spend the Momentum (no Save to pool there). The GM's ship card shows "Waiting for T'Lir to fire", then "T'Lir hit Trager: apply", which opens the same hit box (spends, complications, leftover saved to the pool; a torpedo's Threat is added when the result arrives). For an opposed attack on the players' ship, "Who rolls for the target" sends Evasive Action (Daring + Conn, ship Structure + Conn) or Defensive Fire to that phone; the phone counts successes only, and they fill in the Difficulty in the open Fire dialog. Opposed is no longer folded away.
- Tested: python3 build.py data; feature_test.py with 25 new checks (NPC turn counted, complications bought off with Threat, the captain's choice and its tags, NPC brace and its turn, Fire with no weapons and Add weapons, weapons without a type, naming and reinforcement Threat including too little, complication damage cut, and on the live server: the shot sent to the phone, the phone's hit text with no Save, the pending chip, the GM applying the phone hit with the player's Momentum, opposed roll sent to the phone, successes only, and the Difficulty filled in). smoke, privacy, ip and builder suites. One test expectation was mine and wrong (3 Momentum less 2 spent leaves 1, not 2); fixed in the test.
- Not done: tap-to-explain words in the phone's hit notes (item 8); the phone can't choose the Momentum spends itself (the GM applies them with the player).

## 2026-11-19 Quick fixes: hosted downloads, Angosian Veteran's weapons, NPC notes in the roster (Claude Opus 5.5)
- Hosted downloads (src/backup.js): saving the campaign file and the NPC library now goes through saveFile(). On claude.ai it uses the artifact viewer's downloads capability (declared on the artifact; the viewer asks the GM to confirm each save; declined or unavailable saves say so and Copy still works). Outside the viewer (table server or the file opened directly) it is a plain download, so a page opened as a file now offers Download too.
- Test changed, on purpose: "hosted export offers copy, not download" assumed the file page stood in for the hosted page. It now checks that a file page offers both, and two new checks simulate the viewer: without the capability, copy only; with it, both files are saved through the viewer.
- The Angosian Veteran has a knife and a particle rifle (tools/make_tng_npcs.js, data regenerated; no other NPC changed).
- NPCs added to the roster keep their notes (roster.js fromNpc), so homemade NPCs show "Facts from Memory Alpha; stats are homemade." on their roster sheet.
- Tested: python3 build.py data; smoke.py ALL OK; privacy_test.py PRIVACY OK; ip_test.js IP OK; builder_test.py BUILDER OK; feature_test.py FEATURES OK (new: hosted saves with and without the capability, veteran's attacks, notes in the roster).

## 2026-11-19 Campaign settings for the Lifepath builder (Claude Opus 5.5)
- New src/campaign.js and a "Campaign settings" link in the rail (also in the join dialog). The GM sets the campaign year, the youngest age for a career event (default 18), which species players can choose (any, TNG era, or TNG era and just after, then fine-tuned one by one), and which 24th Century Campaign Guide options are open (each homeworld, Vigilante, historical career events). Saved in state.campaign and logged.
- Players get the settings three ways: the builder served by the table server reads GET /api/campaign (public, only those fields); a campaign code (STA2E-CAMPAIGN:...) pasted on the builder's first page; or a builder link ending #campaign=<code>. Table settings follow the GM (cleared there, cleared in the builder); a pasted code can be removed by the player.
- Builder: species, homeworlds and careers outside the campaign are hidden (a choice made earlier stays visible and is flagged as an issue); historical events after the campaign year are hidden; with the character's age (asked on the Events step when there is a campaign year, and on Personal details) each event shows how old the character was, and too-young events are disabled and flagged. The guide gives no age, so the GM's minimum is used: age at the event's end (or the campaign year, if sooner) must reach it.
- The character file now carries age, campaign year and its historical events (name and years); the notes line adds "Age N in YEAR". When a character arrives (player request or import), the GM sees a campaign check after the rules check: species not on the list, events not yet happened, or too young.
- Tested: python3 build.py data; smoke.py ALL OK; privacy_test.py PRIVACY OK; ip_test.js IP OK; builder_test.py BUILDER OK with 13 new campaign checks (bad code refused, summary, species filter, homeworld filter, career flagged, future events hidden and flagged, age 20 flags Wolf 359 at 17, disabled too-young options, age 30 shows 27, file fields, remove, #campaign= link); feature_test.py FEATURES OK with 7 new checks (dialog saves year, scope, tweaks and options; code matches; log; /api/campaign gives only the settings to a player; the builder at the table uses them; the GM's campaign check on an arriving character; clearing reaches the builder). Phone screenshots of the dialog and the Events step checked.
- Not done: limits on core environments, upbringings or talents (only the guide's options and species are limited); the player page's own quick sheet form is not limited.

## 2026-11-19 Starship combat: Fire, Momentum spends, weapon qualities, NPC system limit, weapon builder (Claude Opus 5.5)
- New src/shipfire.js. Ship cards get Fire: pick a weapon and a target ship, then the roller opens set up for the attack (Core p. 306): NPC ships roll their crew quality with the ship's Weapons + Security assisting; player ships roll the chosen crew member's Control + Security with the same assist. Difficulty 2 energy, 3 torpedo, +1 Cumbersome, +1 if the firing ship is taking Evasive Action; opposed attacks (Evasive Action or Defensive Fire) use the target's successes, and an NPC target can roll from the dialog.
- Costs on the roll: torpedoes add 1 Threat (a salvo 3, +1 damage, Area or Spread); NPC ships spend it instead. An NPC ship using the same system twice in a round spends 1 Threat (p. 297), tracked per round and shown on its card; Next round clears it. This also applies to ordinary rolls where an NPC ship assists itself.
- After a hit: extra damage (2 Momentum a point, 1 with Intense or Depleting), Devastating Attack (2, or 1 and repeatable with Spread), Area extra targets (1 each), Persistent rounds (1 each), Versatile bonus Momentum (not saved). Apply resolves every hit with the shared damage logic, now one function (shipHit) used by Take damage too: Piercing, High Yield (one extra breach per attack), Depleting (no shaken), Dampening (Reserve Power lost), Jamming and Slowing notes. Leftover Momentum goes to Threat (NPC) or the pool (crew).
- Persistent damage lands at Next round with a scene note and log line; a chip on the card shows rounds left and can cancel it. A new scene restores ship shields (p. 307) and clears Persistent and system use. Defensive Fire winners get a Fire back button.
- Edit ship has a weapon builder (pp. 226 to 229): energy type + mount, torpedo type, or tractor beam; damage follows Scale and the Weapons bonus and updates when they change. Book weapons shift with a refit. Ship sheets have "What these qualities do", short summaries in our own words.
- Tested: python3 build.py data; smoke.py ALL OK; privacy_test.py PRIVACY OK; ip_test.js IP OK; builder_test.py BUILDER OK; feature_test.py FEATURES OK with 23 new starship checks (manual dice: torpedo Threat, crew and assist numbers, spend preview, damage after Resistance, second Weapons task cost, Cumbersome, Persistent over a round, Spread, Area, opposed Difficulty, fire back, builder damage at Weapons 9 and 11, book refit, Guide mode spends nothing, new scene shields). Quality text passes overlap_check.py (no 7-word runs shared with the Core text). Phone layout checked by screenshot at 390 px.
- Not done: Ram attacks, ship talents that change attacks (Fast Targeting Systems and so on), tracking Evasive Action or modulated shields between turns (they are checkboxes on each attack), and Keep the Initiative for ships.
- Rules reading to confirm: Spread's "Repeatable" is read as letting Devastating Attack be bought more than once at 1 Momentum each; High Yield is applied once per attack; the opposed Difficulty is the target's successes plus the attacker's own modifiers (p. 256).

## 2026-11-19 24th Century Campaign Guide: builder options, talents, third rulebook (Claude Opus 5.5)
- Owner uploaded the 24th Century Campaign Guide (136 pages, printed page + 4 = PDF page) and asked to add its builder options and talents. The guide has no NPC stat blocks (that is Allies and Adversaries).
- data/c24.json, in our own words with game numbers and page references only: 4 environments (Bajor p. 8, Cardassia Prime p. 9, Ferenginar and Freecloud p. 10), the Vigilante career path (p. 10), 14 historical career events (pp. 13 to 19, each with years, a choice of two attributes, a choice of two departments, and focus ideas), 7 talents (p. 22) and 6 starship talents (p. 23). The book prints identical bonuses for the Attack on Mars and the Romulan Supernova; kept as printed, with a note.
- tools/overlap_check.py flags any run of 7+ words shared with a book's text; c24.json passes (the 6-word matches left are names and game terms).
- Builder: the guide's homeworlds and Vigilante appear under "From the 24th Century Campaign Guide (choose instead of rolling)" and are never rolled; Vigilante uses the existing career rules (Daring required, +2 Security or Conn, optional point move). Career events are grouped: Core (roll or choose), 24th-century history 2311 to 2379, and after the TNG era 2384 to 2387 (ask your GM). Historical events show their years and a reminder that the character must be old enough to have been there; the attribute and department are a choice of two. The guide's talents join the talent list with their own page links. "My rulebooks" takes the guide as a third PDF.
- GM screen: the guide is a known rulebook (recognised by its 136 pages or its file name); its 7 talents are in Talents ("24th Century Campaign Guide") and its 6 starship talents in Starships ("Starship talents (24th Century)"), each opening the right page. The drawer footer and Ask now name any book, not just the first two.
- Tested: builder (homeworlds offered and never rolled, Bajor's choices, guide page links, career rolls still work, Vigilante rules, event groups 20/11/3, Wolf 359 choices and old-enough note, chosen bonuses counted, after-TNG note, talents listed); GM (talent footer opens page 22, 6 starship talents, book known); by hand, the real PDF loads as "24th Century Campaign Guide" and the link opens page 22. All suites pass.

## 2026-11-18 46 TNG NPCs from Memory Alpha: 29 named characters, 17 generic, 20 species (Claude Opus 5.5)
- Owner asked for more NPCs of notable TNG species drawn from Memory Alpha, generic and named, about 20 species.
- Read with the built-in browser: species pages (Satarran, Lysian, Children of Tama, Zakdorn, Ktarian, Benzite, El-Aurian, Gatherers, Talarian Republic and the earlier ones) and 29 character pages (role, rank, affiliation, key facts). Everything written in our own words; every NPC notes "Facts from Memory Alpha; stats are homemade."
- tools/make_tng_npcs.js builds data/npcs_homemade3.json with the NPC maker plus hand-made attribute order, values, focuses, special rules (Core rule types, or labelled homemade) and weapons, then checks the Core recipe for every NPC.
- Named (29): Tomalak, Sela, Duras, Lursa, B'Etor, Gul Madred, Gul Macet, DaiMon Bok, the Borg Queen, Hugh, Lore, Tolian Soran, Guinan, Lwaxana Troi, Tam Elbrun, Captain Dathon, Sirna Kolrami, Etana Jol, Mordock, Captain Endar, Sovereign Marouk, Yuta, Brull, Roga Danar, Prime Minister Nayrok, Mirasta Yale, Minister Krola, Ru'afo, and the Satarran posing as "Commander MacDuff". Ten are Major.
- Generic (17): Romulan subcommander, Ferengi marauder crew (homemade energy whip), Betazoid attaché, Tamarian crew member, Zakdorn analyst, Ktarian agent, Benzite ensign, Talarian militia warrior, Sheliak director and envoy, Gatherer raider, Angosian veteran, Malcorian security officer, Son'a officer and soldier, Lysian soldier and Central Command officer.
- NPC maker: new homemade species Satarran, Lysian and Borg (drones now use Borg rather than Liberated Borg); hand-made characters can set attribute order, values, focuses, rules, weapons and traits.
- NPC list: a "Who" filter row (Named character / Generic); named NPCs are labelled "named character".
- Fixed: the NPC drawer never showed an NPC's notes, which hid homemade-species notes and keyword notes; it does now.
- Tested: 101 homemade NPCs, Who filter finds the 29 named, Gul Madred's sheet shows his rule and the Memory Alpha credit, new maker species present. All suites pass.

## 2026-11-18 TNG-era species filter; the 28 homemade species checked against Memory Alpha (Claude Opus 5.5)
- Owner asked for items 9 (TNG era only) and 2 of the Memory Alpha list, read through the built-in browser (memory-alpha.fandom.com allowed in its settings).
- data/species_era.json: for each of the 74 book species, the series and films it is seen or mentioned in, read from Memory Alpha's own API (tools/ma_species_era.js) and hand-checked. tng = The Next Generation, Deep Space Nine, Voyager or the four TNG films (45 species); after = Lower Decks or Prodigy, 2380-2385 (13); other (16). Hand corrections, noted in the file: Saurian's Deep Space Nine citation is only Saurian brandy; the Kzinti's First Contact and Voyager citations are background notes; QuchHa' appear in Deep Space Nine only as history; Horta and Deltan appear only on screens; Liberated Borg includes TNG's Hugh. build.py stops if a book species has no entry.
- The Species Sourcebook (p. 4) allows any species in any era if the group agrees, so this is a guide, not a lock.
- Builder: species are grouped (TNG era, just after it, other eras). Other eras are hidden unless "Show species from other eras" is ticked, the player searches, or it is already chosen; each is labelled with where it is seen. The chosen species shows where it is on screen. The "species that raised you" list is grouped the same way.
- NPC maker: the species list is grouped the same way; the usual species for a group leave out other eras (QuchHa' removed from the Klingon list).
- GM screen: each species entry ends with where it is seen (Memory Alpha).
- The 28 homemade species, checked page by page: descriptions rewritten in our own words from Memory Alpha facts, with where each is seen. Bonuses changed for Acamarian, Angosian (peaceful intellectuals; their super-soldiers are a keyword job), Antedian (Memory Alpha's spelling, was Antedean), Dosi, Karemma, Lissepian and Mintakan. Gorn are filed under Lower Decks: Deep Space Nine only mentions Kirk's old fight. The maker-built NPCs were regenerated.
- Tested: builder era headings, hidden other eras, labelled "just after" species, search across eras, Show all on and off, every species has an era; maker groups and Gorn's group; GM entry line checked by hand. All suites pass.

## 2026-11-16 Readable character sheets, NPC maker flavour, phone layout, Book only (Claude Opus 5.5)
- Owner chose items 1 to 4 of the queue (TNG era only).
- Readable sheet (src/sheetview.js, shared by both pages): our own layout, not the official sheet. Rank and role, species, pronouns, pastime; Stress, Determination, Protection; attributes and departments as tiles in the official order; values; focuses; talents and abilities that unfold to their text; traits; weapons; notes. Used for crew on the GM screen and for "My character" on the phone. NPCs keep the stat block.
- Phone: the bridge station picker is folded under "Bridge station: …" at the end; the sheet sits right under the character's buttons.
- NPC maker: every group has its own values and named special rules in our own words, built on the Core rule types (for example Klingon "Blood Fury (Threatening)", Cardassian "Interrogation Methods (Familiarity)", Borg "Adaptive Shielding (homemade)"). Keyword rules get names too ("Marksman (Proficiency)"). Default names read "Klingon Lieutenant (Security)". Values can be set by hand in the script (the Vidiian now values survival over "do no harm"). The 34 maker-built NPCs were regenerated.
- NPC list: "Book only (and My NPCs)" hides homemade NPCs; on by default in Learn mode until you change the filters.
- Tested: crew sheet on the GM screen (12 tiles, rank and role, value, talent, weapon), phone sheet, station picker folded, every group has flavour, Klingon major gets Klingon values and rules, Book only default and toggle. All suites pass.

## 2026-11-16 Playtest fixes: sent tick, quick picks, species search (Claude Opus 5.5)
- From the three-viewpoint review of everything so far. Owner chose items 1, 2 and 4.
- Phone: after any roll that goes to the GM, the result shows "✓ Sent to the GM." (or "Sending…", or a plain warning if the GM screen can't be reached).
- Call for a roll: 12 quick picks (Repair or modify: Control + Engineering, Scan or analyse: Reason + Science, and so on) fill both dropdowns; either half can still be changed. Our own shortlist of common choices, not a book table.
- NPC maker: species list starts with the ones usual for the chosen group, and a "Type to find a species" box narrows the list and picks the first match.
- Fixed: hint text on a selected chip was unreadable.
- Tested: quick pick fills both halves, phone confirms sending, usual species first, typing "gor" picks Gorn. All suites pass.

## 2026-11-16 NPC maker: keyword autocomplete and recognised-word ticks (Claude Opus 5.5)
- Owner asked for a sign when a keyword isn't recognised, ideally text turning green as they type, or autocomplete. Colouring words inside a text box needs a layered copy that misbehaves on phones, so we did autocomplete plus ticks.
- While typing, matching keywords appear as tappable suggestions under the box (prefix matches first); tapping one completes the word and keeps typing focus. Each entered word shows as a green ✓ chip when understood, or a dashed "not recognised" chip (text, not just colour). "Keywords it knows" lists every word for browsing. A test checks every offered word is actually understood.

## 2026-11-16 NPC tags and filters, NPC maker, 34 more homemade NPCs (Claude Opus 5.5)
- Owner asked for tags and filters, more NPCs, NPCs made from simple categories and keywords (rank, species), and whether canon species and animals can be listed.
- Tags and filters (src/tags.js): a "Find or make NPCs" bar at the top of the NPC list. Automatic tags: type (Minor, Notable, Major, Creature, Starship), source (Book, Homemade, My NPCs), group (similar names merged), species, job. "Your tags" on any NPC's sheet: stored on this device; library NPCs keep them in the export file, which also carries the device's tag list. Within a row any chip matches; across rows all must match. Tags also work in search. The filter is remembered.
- NPC maker (src/npcgen.js): Person (type, group, job, rank, species, keywords, name) or Creature (type, kind, size, keywords). Follows Core pp. 348-350 for people and the creature rules on pp. 350-352 (in our own words). Keywords map to focuses, special rules, weapons and traits (sniper, hacker, telepath, veteran, smuggler, venomous, camouflaged, horns and so on). Senior ranks push Command up. Species bonuses come from the owner's books; 28 canon TNG-era species with no 2e stats (Gorn, Tholian, Hirogen, Kazon, Vidiian and others) get our own guessed bonus, shown as "homemade guess". Roll again, add several to the roster, or Save to My NPCs. GM page only.
- 34 more homemade NPCs (tools/make_more_npcs.js, built with the maker and checked against the recipe): 24 people across Klingon, Romulan, Cardassian, Ferengi, Dominion, Bajor, Starfleet, Maquis, Orion, Breen, Kazon, Hirogen, Vidiian, Gorn, Tholian and Lissepian groups; 10 canon animals with homemade stats (Cardassian vole, Regulan bloodworm, le-matya, Ceti eel, kolar beast, wompat, Tarkalean hawk, Andorian ice-bore, Denebian slime devil, Crystalline Entity). 55 homemade in all.
- Memory Alpha: its pages refuse our fetcher, so species names come from our knowledge, checked against search snippets. If the owner saves the list pages and uploads them, we can read the full lists.
- Tested: feature_test now runs every group, job, type, species kind and creature combination through the recipe check, plus filters (Creature, Book + Creature = 8), your tags (save, filter, search), the maker preview with keywords, a homemade species label, saving to My NPCs, adding three, and the creature maker. All suites pass.

## 2026-11-16 Homemade TNG NPCs and My NPCs library (Claude Opus 5.5)
- Owner asked for an NPC library and more NPCs; no further 2e NPC books are available yet, so we made generic TNG-era NPCs ourselves (no named canon characters). tools/make_homemade_npcs.py builds data/npcs_homemade.json from the Core NPC recipe (pp. 348 to 350) and asserts it for every NPC: Minor 9,9,8,8,7,7 and 2,2,1,1,0,0; Notable 10,9,9,8,8,7, 3,2,2,1,1,0, one value, 2-3 focuses, Personal Threat 3; Major 59 attributes (cap 12), 16 departments (cap 5), 2-4 values, four talents or rules, Personal Threat 6 plus values. Species bonuses from the species data; species abilities about Stress or Determination left out (p. 348); weapons from the Core table; special rules use the book's types (Familiarity, Proficiency, Guidance, Substitution) or our own wording. 21 NPCs: Starfleet and Federation (security officer, field medic, engineer, colonist, chief of security, diplomat, rogue admiral), Maquis raider and cell leader, Orion Syndicate enforcer and boss, Bajoran resistance veteran, Obsidian Order agent, Breen soldier, Pakled crewman, Nausicaan mercenary, freighter captain, Yridian information broker, Romulan warbird commander, Borg drone, rogue hologram. Shown in the NPC list labelled "homemade", with a footer saying they are not from a book.
- My NPCs library (src/library.js): "Save to My NPCs" on any NPC's sheet (same name updates it); stored in this browser for every campaign; shown first in the NPC list and added to the roster like book NPCs; Remove from My NPCs; export, copy and import (merging by name) in the backup dialog. GM page only.
- Fixed: the drawer footer was a link even with no page to open; now plain text unless there is a page.
- Tested: feature_test checks 21 homemade NPCs and their label, save to library, My NPCs first, survives reload, remove, export then import, bad file explained, adding a library NPC brings its special rules. builder_test's page-link check now accepts the page opening when a PDF was added earlier in the run. All suites pass.

## 2026-11-16 Supporting characters, step by step (Claude Opus 5.5)
- Owner asked for a secondary-character tool on the GM screen, since players make them as a group. New src/support.js, from Core pp. 144 to 147 (rules in our own words):
  - Add to roster has "Supporting character, step by step" (the old form stays as "quick form"). Five steps: purpose (department, role trait with suggestions, optional supervisory), species and attributes (10, 9, 9, 8, 8, 7, or 10, 10, 9, 9, 8, 8 supervisory, placed with pickers plus species bonuses including choices), departments (4, 3, 2, 2, 1, 1, or 4, 4, 3, 2, 2, 1; highest must match the purpose), focuses (3, or 4), finishing (name, rank no higher than lieutenant, a value for supervisory, notes). Supporting characters start with no values and no Stress; supervisory ones get one value, 1 Determination and Stress equal to Fitness.
  - "Bring back" on supporting character cards: one improvement per return (value up to 4, focus up to 3, talent up to 4, +1 attribute once, +1 department once); Stress follows values (half Fitness rounded up with one, Fitness with two or more); options already used up are hidden.
  - Crew Support counter (state.crewSupport): set the limit (defaults to a crew ship's Crew Support if known), each new or returning character spends 1 (2 supervisory), warns when over, "New adventure" resets.
- Fixed on the way: a helper name clashed with play.js and stopped the page loading; renamed.
- Tested: feature_test walks the whole tool (species picks, rating placement, highest-department rule, rank limit, no values/Stress, Crew Support), two Bring backs (value gives Stress 5 from Fitness 9; one-time options disappear), supervisory text, New adventure. All suites pass.

## 2026-11-16 Official sheet order; printable character record (Claude Opus 5.5)
- Changed: ATTR and DEPT (roster.js, player.js) and the builder's lifepath.json now follow the official sheet, read row by row: Control, Fitness, Presence / Daring, Insight, Reason and Command, Engineering, Medicine / Conn, Security, Science. Every grid, picker and dropdown follows. Data is keyed by name, so saved campaigns are unaffected.
- Added: builder "Print character record", an original one-page letter sheet in this app's own design (navy on white, apricot/sky/lilac section strips, Antonio headings). It has the same information as the official sheet: rank, pronouns, role, species and traits, attributes, departments, a Stress track sized to the character, Determination, values, focuses, species ability, role benefit, talents with text, the Lifepath summary, equipment, and blank attacks, assignment, reputation and resistance boxes. It uses no official artwork, layout or logos. It opens in a new window and prints (or saves as PDF from the print dialog). The official-sheet dialog offers it when no rulebook is on the device.
- Tested: rendered to PDF, one page, checked by eye. builder_test checks the record's contents, order and absence of artwork; feature_test checks the GM order. All suites pass.

## 2026-11-16 Builder: fill the official character sheet (Claude Opus 5.5)
- Owner asked to render characters on the official sheet. The sheet is Modiphius artwork, so nothing of it is stored or shipped: the builder finds the sheet page in the player's own Core Rulebook PDF (printed p. 371, PDF page 375; falls back to searching the last pages for its labels), draws it on the device, and writes the character into the boxes. Only box positions (PDF points, measured from the page) live in builder.js. The page itself grants photocopying for personal use.
- Filled: name, pronouns, rank, role, species and traits, Environment, Upbringing, Career Path, Experience and both Career Events (choice plus bonuses), attributes, departments, Stress (unused track boxes struck through), values, focuses, pastime, species ability, talents with their text, role benefit under Special Rules, starting equipment and sidearm. Left blank for the table: assignment, reputation, Determination, resistance, attacks. Save as image or Print.
- Tested: builder_test checks the "add your Core Rulebook" message and, when the PDF is present, that the sheet is drawn from it. Rendered with the real book and checked by eye; two boxes (species ability, special rules) were tightened to stop overlap.
- Not tested: phones (the 68 MB PDF may be slow or too large for some), printing on paper.

## 2026-11-16 Builder fixes from the three playtests (Claude Opus 5.5)
- Changed (builder.js): Step 7 split into Limits (final value, points over the limits, +1s), Talents and focuses, and Personal details. Picking a species shows its choices right under it and scrolls there. "What the attributes and departments mean" (our own one-liners) on the Species and Career steps; "major department" explained. Clearer wording for points that came off. Talent requirements: every clause is checked; anything that can't be checked (traits, roles, female, and so on) now shows "Needs GM permission" instead of passing; "main character" counts as met.
- Changed (charcode.js, requests.js): checkCharacter() applies the Core p. 132 final check (totals 56 and 16, caps including Untapped Potential, one at the cap, 6 focuses, 4 talents; blank values noted, not failed). Shown on the GM approval card (tick or warning) and logged when the GM imports a file.
- Tested: builder_test adds checks for the inline species panel, meanings, each Step 7 screen, and trait-gated talents marked for the GM; feature_test adds the approval warning, a legal character passing, and the import log. All suites pass.
- Test edits: builder_test follows the new screens and wording.

## 2026-11-16 Lifepath character builder (Claude Opus 5.5)
- Owner asked for a player character-creation wizard; scope narrowed to the Lifepath (Core pp. 97-141), Core and Species Sourcebook species, usable at home without the GM's computer, with players' own PDFs for page links.
- Data: new data/lifepath.json (environments, upbringings with accept/rebel, careers and tracks, experience and its two talents, 20 career events, roles, ranks, equipment, final limits). Numbers as printed; descriptions and example values in our own words. Checked independently page by page against the book (about 400 facts, no wrong numbers); its small gaps were fixed (Ambassador trait option, Stress note, science officer wording, martial art note, compensating equipment).
- Builder: src/builder.html + src/builder.js build to dist/builder.html and local/public/builder.html (one 1.5 MB file with pdf.js embedded, works offline). Seven steps plus start and review; every bonus applied automatically; d20 rolls where the book has tables (re-rolls 19-20, Starfleet track roll); Career rules (3 attribute points as 1/1/1 or 2/1, required attributes, major +2 and two minors, cap of 4 for Starfleet/Intelligence/Diplomatic, the civilian point move); Finishing Touches works out points over the limits (and the one-at-the-cap rule, Untapped Potential caps) and asks where they go; talents filtered by department and attribute requirements, species talents only for that species, others marked for the GM; ranks limited by Novice/Veteran; draft saved on the device; My rulebooks stores the player's own PDFs in the browser and page links open them. Output: a .sta.json file, a STA2E: code, or Share.
- Table: player join page gets Load my character (file, code, or the character just built on that phone), Build with the Lifepath, and Quick character (the old form). New src/charcode.js reads files and codes on both pages. cleanSheet keeps pronouns, role, rank, pastime and turns talents plus the species ability into card chips (Untapped Potential notes its attribute); a player's later edits keep whatever they don't send. GM Add to roster has "Player character from a builder file or code". Experience talents added to the talent list. Join dialog mentions the builder.
- Found and fixed while testing: leaving a text box redrew the page, so the next box a player tapped lost what they typed; picking +1s cleared points already moved. Typing now only refreshes the checks and summary.
- Tested: new tools/builder_test.py (full phone walk-through; totals 56 and 16; limits; six focuses, four values, four talents; file and code match; draft survives reload; Novice caps and rank limit; rulebook picker). Feature tests: join link, server serves the builder, bad code explained, approval card, talents/role/rank/Untapped kept, arrives on the phone, edits keep talents, GM import. All suites pass.
- Not tested: real phones, opening real PDFs on a phone, iPhone file downloads, GitHub Pages hosting (not set up yet).

## 2026-11-16 Guide mode (Claude Opus 5.5)
- Owner asked for a mode that explains how to handle each check and leaves the math to the table. Answers: everything becomes instructions; nothing is recorded; phones follow the GM.
- Changed: the mode button cycles Learn, Play, Guide (Guide uses Learn's layout). Guide is shared through `state.guide` (publicView adds `guide`). New src/guidetext.js (shared by both pages) and src/guide.js. In Guide: the GM and phone rollers show numbered steps with this roll's numbers (dice, target, focus, complication range, assist, Difficulty and traits, Momentum, success at a cost, and for attacks the severity and Deadly cost) at the top of the dialog, with no Roll button; the hit dialog explains Protection and how this character can avoid an Injury, with no apply buttons; ship damage explains Resistance, shields thresholds, Shaken and breach tables with no Apply; Record success on a track explains Impact. Nothing changes state by itself.
- Tested: all suites pass. New checks: mode cycles to Guide and back; roll, attack, hit, ship damage and track show steps and no action buttons; state is unchanged after all of them; a phone follows Guide.
- Test edits: none to existing checks.
- Not tested: real devices.

## 2026-11-16 Session findings 1-4: phone attacks, Determination re-rolls, fewer GM taps, crew notices (Claude Opus 5.5)
- Changed: player.js roller rebuilt (tally/showResult/sendResult). (1) "Attack" on the player card: weapon (own weapons, else the rulebook table), target (opponents in their scene; publicView turns now carry ids), Stun or Deadly, opposed; roll is pre-filled (Daring or Control + Security, Difficulty 1 or 2); Deadly adds 1 Threat with the roll; a hit offers extra severity for Momentum and "Send the hit to the GM", which lands in a new "Hits to resolve" scene row (Resolve opens the hit dialog filled in, Ignore drops it). Player sheet form has a Weapons list; cleanSheet maps names to the rulebook weapons table (unknown names dropped; a player edit replaces the weapon list). (2) After a roll, "Spend Determination to re-roll some dice": pick a value or Directive, tap dice, re-roll; sends `detspend` (logged, Determination -1). GM "Use a value" with Moment of inspiration opens the same picker on the phone, already paid. (3) Call for a roll remembers the last settings per character and can add a crew ship's assist (system + department; the phone rolls the ship's die, which only counts if the player scores a success). Spend rows priced "each" ask how many and charge the total; reinforcement spends open the NPC list with the count filled in. (4) Crew in a scene are told when their ship takes damage; failed rolls on the phone mention success at a cost (Core p. 259).
- Fixed on the way: the new Determination action first reused the name "det", which the phone's Determination -/+ buttons already use, so it only subtracted 1 without logging. Renamed to `detspend`.
- Tested: all suites pass. New live-server checks: phone attack pre-fill, hit sent and resolved, success-at-cost line, Determination re-roll changes the result and is logged, call memory, ship assist in a call and its die, ship damage notice, reinforcement spend opens the NPC list, weapons on sheets and own-weapons-only attack list. Re-ran both scripted sessions: session 1 GM taps 50 to 35 (players now do their own attack and re-roll); 3 reinforcements now cost 3 Threat (was 1).
- Test edits: none to existing checks.
- Not tested: real devices.

## 2026-11-15 Simulated sessions: scene rename bug (Claude Opus 5.5)
- Found in a scripted session (GM screen and two phones on the local server): typing a scene name and then tapping another scene tab did nothing, because the rename re-rendered the tabs mid-tap. Fixed in roster.js: renaming updates the tab label in place on every keystroke.
- Tested: new regression check in feature_test.py; all suites pass. Session scripts are in /tmp/sim (not kept in the repo).

## 2026-11-15 Round-table 6-12 (Claude Opus 5.5)
- Changed: new src/play.js. (6) Learn/Play button in the top bar, saved per device: Play puts the scene first, drops the right column, shrinks the rule columns and hides every `.hint`. (7) "Use a value" on PC cards: pick a value or Directive, spend (with the three Determination benefits from the data) or gain 1 Determination, logged and sent to the player; Directives row in the scene (state.directives), shown on players' phones (publicView adds `directives`). The data does not state how values earn Determination in 2e, so the dialog points to Core pp. 261-262 instead of automating it. (8) Players tap Momentum on their phone and spend from the table; the GM screen shows a "Player spend" row with Undo (player is told). (9) Marking a turn done offers "Keep the initiative" for 2 Momentum (or add 2 Threat) for the crew, 2 Threat for NPCs, blocked after a keep until the other side acts; only offered when both sides have someone left; cleared by Next round. (10) Player card: "Switch character" moved to a link at the bottom, plus a line on what players can change. (11) One-line hints with page numbers in the tracker dialog (boxes, Difficulty, Resistance, breakthroughs), roller traits, Directives. (12) Two or more Minor NPCs from the same rulebook entry share one card: tap numbered ticks to mark defeated, ability chips, Roll/Attack/Hit one act on the first one standing.
- Tested: all suites pass. New feature checks for groups and ticks, initiative keep and the repeat block, Directives local and on the phone, value spend, Learn/Play and its memory, player spend and GM undo.
- Test edits: none to existing checks.
- Not tested: real devices; 1280px wide screens wrap the top bar onto two lines (as before).

## 2026-11-15 Round-table tier 1: call for a roll, player hit choice, notices, spends (Claude Opus 5.5)
- Changed: server.js new GM-only POST /api/push (sends a "push" event to phones showing that character). New src/push.js: "Call for a roll" on PC cards (local server only): attribute, department, Difficulty, focus, what they are doing; opens pre-filled on the player's phone and is logged. Hit dialog for PCs gets "Let the player choose": the phone shows avoid-with-Stress or take-the-Injury; the answer is applied on the GM screen (the GM can still choose; the phone dialog closes if so). After any hit on a crew member, their phone shows a notice (who hit them, Stress now, or the Injury). Momentum and Threat labels are buttons: GM gets the spend tables with Spend buttons (subtract and log) plus any amount; players get what the pool means and the spend list. roster.js: hit logic moved into applyHit(); attack.js passes the attacker name. Rollers (GM and player): setup folds away after rolling so the result is on top; GM roller lists the character's focuses; player roller has a focus picker and an "ask the GM what to roll" hint.
- Tested: smoke, privacy (new: players get 403 on /api/push), features (new, on the live server: call arrives filled in, result first, result in GM log, hit choice appears and is applied, notice shown, pool spend logged, player pool info), ip_test. Screenshots of call dialog, phone roll, hit choice, notice, spend list.
- Test edits: the trait test now uses Start over before changing traits, because the form folds away after a roll.
- Not tested: real phones; two phones on the same character (both get the call; the first hit answer wins).

## 2026-11-15 Playtest fixes 1-5 (Claude Opus 5.5)
- Changed: roller.js and player.js rollers: attribute and department start on "Choose" and Roll stays disabled until both are picked (ships and off-roster rollers unaffected); "Roll again (no new cost)" removed (GM keeps Re-roll selected dice and Start over; player gets New roll); Determination, free talent dice, assists, ship assist and complication range folded under "More options" (opens by itself when a ship is in the scene). roster.js: scene tab counts refresh on every roster render (was stale after adding from the NPC list); NPC special abilities show as chips on roster cards, tap for the text.
- Tested: smoke, privacy, features, ip_test all pass. New checks: roll blocked until chosen (GM and player), no free re-roll, options folded, ability chip and text, tab count. Screenshot of the roller at 1504x1003: fits without scrolling.
- Test edits: rolls in smoke and feature tests now pick an attribute and department first, because the roller requires it.
- Next from the playtest (not done): Threat spend list, "Value challenged" button, Directives box, tracker jargon hints, trait hints in the roller.

## 2026-11-15 Task 1 and owner requests: join address, scene layout, player characters (Claude Opus 5.5)
- Changed: local/server.js ranks join addresses (Wi-Fi/LAN first; drops loopback, link-local and virtual adapters such as WSL, Hyper-V, VirtualBox, VPNs; prefers the default-route address and any address a player actually reached; `joinAddress` in config.json overrides). Join dialog shows one address, others behind "Other addresses". GM layout: page scrolls; scene is a full section below the tables (collapsible), with its own collapsible Roster and Notes; right column keeps Roster and Notes and folds to a slim strip; a slim sticky scene bar (collapsible, "Go to scene") replaces the ribbon and hides while the scene section is on screen; phone header no longer sticky. Players: "Make a new character" (GM approves via a top-bar button: add, add and open sheet, or decline) and "Edit my character" (all sheet fields, applied straight away, logged). New src/requests.js; player id now kept per device.
- Tested: smoke, privacy (now with a seeded pending request), features (new: create, clamp, approve, arrive on device, edit reaches GM, decline and retry), new tools/ip_test.js with a fake Windows adapter list. Screenshots at 1504x1003 and 390x844.
- Test edits: smoke and feature locators now target `#roster2 .card`, because every card renders in both rosters; the checks themselves are unchanged.
- Not tested: real Windows networking, real phones, QR scan on a phone camera.
- Open: undo after accepting a request restores the request too (accepting again would add a duplicate).

## 2026-11-13 Task 9: challenge tracker (Claude Opus 5.5)
- Changed: src/tracker.js. New track kind "challenge" in the same Add dialog (button renamed "Add a track or challenge"): key tasks typed one per line with a Difficulty after a bar, optional "in order" (later tasks locked until the previous one is done), optional time pressure with intervals available, a name for the interval, and intervals per attempt (default 2). Card buttons: Mark done per task, Attempt (+2), Save time (−1, with the Momentum or Threat cost shown), Complication (+1). Alerts for completion and for running out of time; editing keeps task progress by name. Rules from Core pp. 268-269 and 332.
- Tested: feature_test.py: field switching, task list and Difficulty shown, locking, clock arithmetic (attempt, complication, save time), time-up alert, edit keeps progress and clears the alert, completion, undo, reload. Visual check by screenshot.
- Not covered: group challenge rule (each further task by the same character +1 Difficulty), non-key preparation tasks, pushing a deadline back. The GM can handle these with Edit and the scene traits.

## 2026-11-13 Task 8: attack flow (Claude Opus 5.5)
- Changed: new src/attack.js; Attack button on every character card. Dialog: attacker, weapon (the attacker's own attacks, or the full weapons table for characters with none), target, Stun or Deadly (limited by the weapon), and an optional opposed task with "Roll for the target" (Daring or Control + Security, two dice, no focus assumed). It then opens the normal roller set to Daring + Security, Difficulty 1 (melee) or Control + Security, Difficulty 2 (ranged), or the defender's successes. On a hit it offers extra severity (2 Momentum each, 1 if Intense, at most +2), warns once about leftover Momentum, logs the attack, and opens the existing "Take a hit" dialog on the target with severity, type and name filled in. Deadly adds 1 Threat for the crew, costs 1 Threat for NPCs. roller.js: hooks for the attack box and the Deadly cost.
- Tested: feature_test.py: PC ranged Stun attack on a Minor NPC (Difficulty 2, target 13, severity 4, NPC defeated, no Threat change, logged); NPC Deadly Intense attack on a PC (Threat 3 to 2, +2 severity for 2 Momentum, severity 6, avoided with 6 Stress, undo reverses it); opposed attack with a defender roll and a miss that reports the defender's Momentum.
- Not tested: real play.
- Not covered: ship-to-ship attacks (use the existing Take damage button on ship cards), Piercing personal weapons ignoring Protection, the defender's counterattack (apply it as a separate attack), Disarm and other combat spends.

## 2026-11-13 Task 10: scene traits in the roller (Claude Opus 5.5)
- Changed: src/roller.js. When the scene has traits, the GM roller lists them, each set to No effect, Makes it harder, or Makes it easier. Each counts its potency (Smoke 2 harder = +2). The final Difficulty is shown in the cost line, never goes below 0, and is used for the result and the log.
- Tested: feature_test.py: two traits listed; Smoke 2 harder plus Good light easier on base 1 gives Difficulty 2; the roll result uses it; all easier gives 0, not negative.
- Not tested: the player roller does not have this yet (players see traits but still type the Difficulty the GM gives them).

## 2026-11-13 Task 7: roll log (Claude Opus 5.5)
- Changed: new src/log.js. state.log (last 40 entries, per scene) and state.shareLog (default off), with defaults in normalize(). GM roller logs each roll and updates the same entry on a re-roll; player roll results now go to the log instead of the scene note. Scene strip has a "Rolls" row (last two in this scene) and "All rolls" opens the full list with a share switch and a clear button. server.js publicView sends the last five entries of the player's scene only when sharing is on. NPC roll text never includes the target number.
- Tested: feature_test.py: GM roll and player roll both appear on the GM screen; not shared by default; after switching sharing on, the player sees the entry. privacy_test.py extended: a seeded log entry is not sent while sharing is off.
- Not tested: real phones.

## 2026-11-13 Tasks 5 and 6: player station picker, player ship view (Claude Opus 5.5)
- Committed together because both change the player page.
- Changed: template.html renderSection skips entries with `hide`. player.js: "Bridge station" select on the player's card (remembered per device) hides the other stations' tables in My turn; everyone's actions and starship Momentum spends always stay. server.js: new playerShip() adds the players' ship (side not "gm", preferring the player's scene) to publicView with name, scale, shields, Resistance, Reserve Power, breaches, systems, departments, weapon names and damage; never NPC ships or ship notes. player.js shows it read-only under the character.
- Tested: feature_test.py with the real server, a GM browser and a phone-sized player browser: default shows all stations; Helm hides Command and Tactical but keeps shared tables; choice survives reload; player sees the ship; GM damage (12 vs Resistance 4) updates the player's shields 16 to 8 live. privacy_test.py extended (tests strengthened, not weakened): player gets the players' ship but no NPC ship systems, weapons, or notes.
- Not tested: real phones.
- Notes: players cannot change ship values; the GM still applies damage and toggles Reserve Power. The player roller does not yet offer a ship assist die.

## 2026-11-13 Task 4: QR join code (Claude Opus 5.5)
- Changed: vendor/qrcode.js (qrcode-generator 1.4.4, MIT, unmodified; inlined by build.py, no network requests). New src/join.js: "Show join code" link in the rail, visible only when the table server answers; dialog with a QR code and the address in large type for each network address.
- Tested: feature_test.py: link hidden on the hosted page and shown in local mode; the QR is screenshotted and decoded with OpenCV and reads back the exact address.
- Not tested: scanning with a real phone camera.

## 2026-11-13 Tasks 2 and 3: campaign export and import, undo (Claude Opus 5.5)
- Committed together because both change save() and the boot sequence.
- Changed: new src/backup.js (export to file in local mode, copy to clipboard on the hosted page, import from file or paste with a confirm step). Undo in src/state.js: last 20 states; typing in one box merges into one step, every other action is its own step; Undo button in the top bar and Ctrl+Z (ignored while typing or in a dialog). boot.js: adopt() split into redraw() and adopt(), which resets history on load. Rail link renamed "Rulebook files and backup". Undo button removed from the player page by build.py.
- Tested: tools/feature_test.py (new): undo steps, Ctrl+Z, typing merge, persistence after reload, bad import rejected, import by paste and by file, undo reverses an import, hosted page offers copy only, local mode downloads a file. Smoke and privacy tests pass.
- Not tested: clipboard copy on the hosted page (sandbox may refuse; falls back to selecting the text); download on Windows Edge/Chrome.
- Notes: undo history is in memory only and is cleared on reload. Player actions in local mode are undoable from the GM screen like any other change.

## 2026-11-13 Baseline (Claude Fable 5.2)
- State of the project as described in HANDOFF.md. Tag: baseline-nov13.
