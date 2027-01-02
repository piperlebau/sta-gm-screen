# Changelog

One entry per task, newest first. Whoever does the work fills this in and commits.

Format: `## <date> <title>`, then what changed as bullets. Notes come from changes/ (tools/changelog.py).

## 2027-01-01 Multi-tasking shows its own text
- Conn's Multi-tasking (Core p. 158) showed the Edosian talent's text on every page. Each talent now shows its own (tools/names_test.py).

## 2026-12-31 Fixes from the reviewers (GM, player, designer, book checker)

- First Aid asks who treats the patient, sets up the roll here or on a phone, then revives, treats or heals with one tap.
- A hit, a roll or a request closed on a phone waits above the sheet. A hit can't be lost before it is sent or applied.
- Phones say which crewmate is dying and how to help.
- Closing a roll with Momentum unsaved warns first. Bonus Momentum from talents is counted and spent first.
- Complications the rules hand out wait in To handle until named.
- Talents that allow a re-roll are offered by name, with their cost.
- Stations has a button for each station and stays where it was. Ships in the scene have a Sheet.
- A major station action, the ship's weapons and First Aid mark who took them as having acted.
- Every window has one row of buttons: Close at the left, the main action at the right.
- Search finds a weapon by name inside the weapons table, and a species by its ability.
- A supporting character's improvement can be chosen later.
- Every talent, ship talent and species ability uses the ability template. Eight Technical Manual ship talents added.
- On-screen spelling is American, as in the books.

## 2026-12-31 One template for every ability

- NPC and ship cards, phones, the Player Reference and the builder show every talent and special rule the same way: its name, a label that says what it is, then When, Effect, Cost and Page. No card sends you to the book for what an ability does.
- The cost is worded for whoever pays it: a player adds Threat, an enemy spends it.
- Phones: the supporting cast list explains each character's talents and abilities.
- The NPC maker uses the Core Rulebook's own list of NPC and creature rules (pp. 349 to 352).
- Ships: the Captain's Yacht and the Attack Fighter (Core p. 235) are in the list.
- Transport and Reroute Power in the ship action tables say what to do instead of naming a page.
- The Page line on a card opens your own PDF at that page (GM screen).

## 2026-12-31 GM advice and gear: text rewritten
- All 20 GM entries in data/gm.json and 6 in data/gear.json rewritten as instructions and checked against Core pp. 238 to 247,
  316 to 333 and 346 to 352, Allies and Adversaries p. 12, Technical Manual p. 49 and the rulings. The players' gear versions reread.
- Said now, missing before: a Major NPC can't come as a reinforcement (A&A p. 12); an item with an Escalation cost adds Threat
  (p. 239); an item the mission needs costs no Opportunity but keeps its Escalation (R158); which allies take turns (R14, R185);
  Threat gesture's Momentum (R13, R183); a rifle swung as a club and a medkit's hypospray as weapons (p. 242).
- Removed: the remark about where the rifles' Escalation comes from. The Machine misprint note (R116) stays, as an instruction.
- Rules tables that don't fit the space now stack: each row a block, values lined up beside their labels (fitTables and
  table.stack, src/template.html). Before, 9 opened tables ran off a 360 px phone with nothing to show it, and in the Player
  Reference's and the phones' lists the same tables were cut off at the edge. Tested at 360 px in smoke.py.

## 2026-12-31 Ship rules: text rewritten
- All 29 GM entries in data/starships.json rewritten as instructions and checked against Core pp. 178 to 191, 226 to 229, 232,
  294 to 312 and 348, Technical Manual pp. 16 to 19 and the rulings. The players' versions reread. Ship action tables say
  "the officer" on the GM screen and "you" on the phones.
- Said now, missing before: an enemy ship's torpedoes cost you Threat instead of adding it; a science lab is once a scene for
  each player (R189); small craft can't launch or land with shields up (p. 190); a small craft's two positions (p. 232);
  shuttles and transporters for abandoning ship (p. 311); collision damage rounds up (R44); Reveal finds one at random (p. 304).
- The line under an opened entry names the right book. 51 entries from the Game Toolkit and the Technical Manual said "Core
  Rulebook, page 0" (Mines: "page 17"). On the Player Reference and the phones it no longer looks like a button: they can't
  open a book. New: drawerFoot and pageOf (src/template.html), "from" on entries (build.py), a test over every entry (smoke.py).

## 2026-12-31 Task roll rules: text rewritten
- All 26 GM entries in data/tasks.json rewritten as instructions, each sentence checked against Core pp. 251 to 272, 325, 326,
  330 and 346 and the rulings. The players' versions reread.
- Rule fixed on the GM screen, the phones and the Player Reference: the Momentum table marked an extra minor action as
  Immediate everywhere. It is Immediate only in ship combat (p. 298, R184).
- Added: tell the player when an action risks escalation before they commit (p. 325); an NPC's value and 3 Threat (p. 346);
  breakthroughs can affect tasks elsewhere in the scene (p. 330).
- Examples can have more than one paragraph.

## 2026-12-31 Combat rules: text rewritten
- All 21 GM entries in data/conflict.json (personal and social conflict) rewritten as instructions and checked against Core
  pp. 277 to 293, 145, 327, 328, Allies and Adversaries p. 17 and the rulings. The players' versions reread.
- Rules the app followed but the text left out: a resister who wins a request still gains Momentum (R114); an uncontrolled
  supporting character can't avoid an Injury and can take a player character's (p. 145); a Notable NPC's one use a scene
  covers refusing a request too (p. 278); only an enemy NPC spends the Threat for Deadly, an ally adds it (R191).
- Fixed: players read the GM's notes under Falling ("A fall you cause with Threat"). tools/player_text.py now fails when a
  players' entry falls back to GM text that talks to the GM.
- An opened rules entry (GM screen, phones, Player Reference) now starts with its summary, in bold. It was left out whenever
  the entry had an explanation, so a point made only in the summary never showed. Ask about the rules reads it too.

## 2026-12-31 The GM screen's windows and cards: text rewrite
- Cut narration, reassurance and remarks about the book from the GM's windows (end a scene, session and mission, values, stations, repairs,
  Fire, requests, NPC groups, settings, adventures, rulebooks, ship codes). Rule sentences that changed were checked against their pages.
- No ruling numbers on screen any more; books_test.py fails on one.
- Rules text brought up to the rulings: a die re-rolled once (the players' version said both, R175); no Stress back from a Trauma while Fatigued
  (R173); Warp on power already rerouted to Engines (R180); Escalation again each time an item is obtained (R181).
- Fixed: "Someone resists" did nothing in a roll opened over Ask to roll (it wrote to the window that had gone).
- "Session over" closes with Close, not Cancel.
- tools/screen_text.js lists the on-screen words with a real parser.

## 2026-12-31 The older rulings checked against the app
- Fixed: a secret lie now widens the liar's complication range by 1 until it is seen through, as a believed lie does (Core p. 281; R07).
- Fixed: "Rifle mode, Out of Necessity" did nothing when tapped (R122).
- Out of Necessity on a lethal attack: a button with the result takes the 1 Threat back, once a mission, on the GM screen and the phone
  (Species p. 61; R122). It was a reminder only.
- Tests for the older rulings (`oldrulings1231`, `oldrulings1231b`, `oldrulings1231c`, phone `oon1231`). Results and limits: docs/check/ruling-app-check-1231.md.

## 2026-12-31 The small list

- Medusans: any character with the Telepathy talent takes Severity 3, whatever their species (R127).
- Ship effects that last "until your next turn" end when that turn starts (R39).
- No Idle Threat: a re-roll that makes the attempt succeed takes the refund back (R143).
- The T'Liss keeps only its cloak limits: its die no longer complicates on 18 to 20 (R192).

## 2026-12-31 The rulings of 12-30 and 12-31, built

Rulings R173 to R191 (docs/rules/rulings.json); how each was asked is in docs/check/ruling-questions-1231.md.

- **Phones:** Direct, for whoever is in charge: the highest rank in the scene, or whoever the GM ticks in the Position window. The leader's die joins the ally's next roll; an ally with no phone waits in To handle.
- **Rolls:** each die is re-rolled once at most. Winning against a request gives Momentum. A Threat Gesture gives Momentum once.
- **Combat:** a fall sets its severity from the metres in the Hit window. Exoplating and Thick Hide can bring a hit to no Injury. An extra minor action can't be paid with Threat in personal combat (August 2026 errata).
- **Stress:** giving in to a Trauma gives no Stress back while Fatigued.
- **Ships:** shields stay down after decloaking until raised. An NPC ship has one Reserve Power charge a scene (house rule). Warp also runs on power rerouted to Engines. Regenerative Shielding now works.
- **Allies and squads:** an ally follows the crew or takes a turn, and their Escalation adds Threat. A squad is one type of Minor NPC (house rule).
- **Gear:** Escalation is paid every time. Three foreign rifles have Escalation 2. Communicators translate from 2200. Science labs are one a scene for each player.
- **Characters:** Ocampa need no approval for Esoteric Talents. An arc goes on through a rewritten value.

## 2026-12-30 Recheck of rules that passed before 12-27, batches 2 on

Results by batch are in docs/check/recheck-1230*-findings.json (outcome: fixed, or open for the owner).

- **Batch 2 (1230a): talents, Core species, talent reminders, 204 items.** 187 Correct, 16 fixed, 1 open call. Play changes:
  Zero-G Combat makes untrained attackers' tasks harder in the GM's roller; Testing a Theory's re-roll shows for every department;
  the Terran talent Paranoia no longer sets off the Romulan ability's reminder; Bargain's re-roll is for the next Persuade
  task; Lead Investigator, Maintenance Specialist and Spacewalk show their second half.
- **Batch 3 (1230b): the species from the Species Sourcebook, 252 items.** 222 Correct, 30 fixed, all in the wording of an ability,
  talent or summary. The ones that change play as read: the Jem'Hadar shroud and Xahean camouflage end only when they
  attack or use a Prepare to drop them; Vau N'Akat heal only their own Injuries more easily; the Nausicaan talent's Threat
  is owed only in action scenes; Benzites set a die aside before rolling.
- **Batch 4 (1230c): NPCs, ships, ship talents, spaceframes, character creation, 24th century, adventures, 269 items.** 259 Correct,
  10 fixed (and the runabout, for the same line as the other small craft). No stat block number was wrong. Play changes as read: small craft can't use Reroute Power for a boost;
  Automatic Return's shuttles fly back to the ship; the Starfleet Officer card says how to make a specialist (Core p. 353);
  Thyran re-rolls his whole pool; the targ's Rush is a melee attack from any adjacent zone.
- With this, every rules entry in data/ has been rechecked since 12-27. What's left is code.
- **Batch 5 (1230d): code, the GM screen's cards, stations, ship fire, social, opposed, roller, attack, positions, 253 items.**
  200 Correct, 47 fixed, 6 open calls. Play changes: after a success, the pool (or Threat, for an adversary) can be spent with
  the roll's own Momentum, on the GM screen and the phones, and what isn't spent goes back; a counterattack and a ship's
  Defensive Fire reply can be paid the same way; a scan for weakness is used up by the next attack, hit or miss; the ship
  target's ticks don't carry over to a new target; an unarmed ship can ram; an NPC helm's Attack Pattern assists; Regenerate
  Shields and Regain Power rolled elsewhere cost the same; Area attacks and Warp can always succeed at a cost; Swarm;
  allied squads; an NPC pays social dice; each lie is seen through on its own.
- **Batch 6 (1230e): the rest of the code, 294 items.** 255 Correct, 33 fixed, 6 open calls. Play changes: Multi-Discipline
  gives a role's benefit everywhere (Ship's Doctor, Merchant, gear discounts, focus counts); a career's kit comes on top of a
  Communications Officer's or Bodyguard's, and a Security career carries a type-2; returning supporting characters can take
  Sourcebook species talents, and get Abundant Personnel's and Advanced Team Dynamics' extra improvements; a supervisory
  character starts each adventure with 1 Determination; maximum Stress follows Fitness; Stress to the group goes through the
  talents; Reach counts in social rolls; the Merchant's rarer items work without a hurry; a creature Staggered in its own turn
  loses the next one; the phone adds a Hyper-Agile target's Difficulty; Create a Trait also changes, strengthens or removes one.
- Tests: recheck1230 in gm_test.py and phone_test.py. All suites OK.
- **The recheck is done:** every item that passed before 12-27 has been checked again. The open calls, with a recommendation each,
  are in docs/check/rulings-to-ask-1230.md. Nothing here is on the live pages yet.

## 2026-12-29 Recheck of rules that passed before 12-27, first batch (200 of about 1,550)

- Checked: every remaining entry for tasks, conflict, starships, gear and GM rules (113), and 87 rules in src/rules.js.
  135 Correct, 65 not: 58 fixed, 6 need the owner's call, 1 optional rule not built. Results: docs/check/recheck-1229-findings.json; the
  items: recheck-1229-items.json. full_verify.py: 0 failures, so no failing item ids. The lead read the book text for every finding.
- The player versions of the same rules were checked too.
- Play changes: supporting characters can now meet Constant Presence's requirement; a talent that asks only for a species
  is met by that species; Protective Instinct works on the Guard roll (no added Difficulty for an ally, 2 Stress back); an
  uncontrolled supporting character who takes a player character's Deadly Injury shows as Dying (Core p. 145); a toxin
  can cost more than 5 Stress (3 on the phone before).
- Text: dropped qualifiers put back, and wrong lines corrected, such as the ramming example (R99), Damage Control's
  Difficulty (R146) and breakthroughs (the next roll gets +2 Impact, not the next success).
- tools/lookup/build_index.py leaves out data/player_rules.json (tools/player_text.py checks it).

## 2026-12-29 The Player Reference in the players' voice

- 82 rules entries and the 8 Step by step guides now have a player version (data/player_rules.json): "you" is the player,
  the GM is "the GM", and lines only the GM needs are gone. The phone uses the same entries, so it changed too.
- Three entries have player titles: "When you roll", "Difficulty", "If you suspect an NPC is lying". So do "Threat: how you
  add to it", "What the GM spends Threat on", and the guide "Attacking and getting hit".
- tools/player_text.py (in the books suite) fails when a GM version changes and the player version hasn't been reread, or
  when player wording talks to the GM.
- Fixed on the GM screen: Sprint said to pick one task for the table; the player picks (R10).
- Fixed: glossary entries ending in two full stops.
- The design suite checks the page for ragged rows (DESIGN.md, "Rows of facts line up").
- Lines whose meaning differs from the GM version were checked against Core pp. 238, 253, 258, 259, 263, 264, 268, 269,
  277, 282, 287, 292, 295 and 311. The other rewrites keep the GM version's rule and only change who "you" is.

## 2026-12-28 Second pass on 84 items

- **Role benefits:** the Translator's penalty can go away with deeper study, if the GM allows (Core p. 139); the
  Counselor's scene is for a value challenged this mission (p. 138).
- **After a mission:** a replacement talent's requirements must be met (p. 167); a refused elevation or promotion
  spends no Acclaim (p. 172).
- **Ruling R170:** supporting characters' maximum Stress follows Core p. 278. Nothing changes in the app.

## 2026-12-28 The code follows the 12-27/28 rulings (HANDOFF 9, 3d a)

Rules behaviour changed:
- R03, R98: a second major action is 2 Momentum after a successful task, in any combat, and never Threat, on the GM screen
  and the phone. The box is off when the pool can't pay. Fire at Will makes it 1 on an attack, and says when that applies.
- R08: a resister who wins a request gains nothing more. (Lies and threats still follow the opposed task rule, p. 256.)
- R14: an NPC marked Ally starts Uncontrolled: no turn. "Played" gives it one. Uncontrolled supporting characters no
  longer get a turn either (Core p. 145): the app listed them before.
- R17: Guard ends when the GM picks the guarded character to act on their side's turn; before, it could last into the turn.
- R34: decloaking brings the shields back at their previous total. An alert while cloaked no longer raises them.
- R41: patched breaches count toward a destroyed system. R146: Damage Control is +1 for each additional breach on the system,
  Potent or not; a Potent breach's repair names both options (more time, or an extended task).
- R42: Glancing Impact gives +2 Resistance from taking Evasive Action.
- R83: Escalation is added with no hurry too. R87: pattern enhancers are carried items.
- R90: uniform colours by the Technical Manual's eras (silver, copper and white from 2230 to the mid-2250s).
- R91: from 2323 on, the stardate is worked out from the campaign year and a date; a typed one replaces it.
- R102: after Saucer Separation, earlier breaches count once (the saucer's card); the other card has their effects.
- R118: Tactical Countermeasures adds Security to the +2. R122: Out of Necessity is offered when obtaining gear and when
  switching to rifle mode. R123: the GM picks the order a Borg drone's Threat comes from.
- R145: See All, Admit Nothing counts complications bought off. R147: Aim and Guard end on time with No Time to Rest.
- R22: the Brak'lul note also shows with an Injury on a Klingon who isn't Defeated. R109: the Eidetic Memory text.
- R99: no change; the code already did this.

Fixed on the way: rejoining after an emergency separation lost the breaches from before it.

Inferences to review (by the lead, under R157): R158, R159, R160.

Tests changed because the rule they checked was revised: rules_test.js and gm_test.py for each ruling above.

## 2026-12-28 Rulings reviewed by the owner

- **Science labs:** one a scene for the whole crew, up to the ship's Science a mission (R171, replacing R169; Core p. 189).
- R158 to R168 are kept as they were. Nothing else changes in the app.

## 2026-12-28 The 194 findings from the claim check

Every finding from the 12-27 check was compared with its book page again. 187 are fixed; 7 needed no change
(`outcome` in docs/check/fullcheck-1227-findings.json says which).

- **Threat:** players may pay any part of an Immediate spend by adding Threat, even with Momentum in the pool (Core
  p. 264). A player or an ally adds Threat; the GM or an adversary spends it, also when an NPC has the talent (p. 347).
- **Talents:** conditions the books don't give are gone ("on a success"), and bonus Momentum pays for bought dice first.
- **Ships:** attacks, breaches, crew support and ship talents follow the page they cite.
- **Characters:** creatures with Personal Threat can avoid an Injury; a Major NPC starts at 6 plus 1 a value; played
  supporting characters can pass on an Injury; starting Threat counts the player characters present.
- **Rolls:** success at a cost can cost more than one complication (p. 259); Advanced Sensor Suites' second die is
  optional (p. 219); extra progress can be paid from the roll's own Momentum (p. 261).
- **Social conflict:** bought dice can be paid with Threat by choice; Dedicated Focus counts; Taris's Manipulative only
  re-rolls (p. 362).
- **Gear:** the GM can list rarer items without a Merchant (p. 239); science labs: see the 12-28 rulings note (p. 189); role benefits say "starship" where the book does.
- **Rulings for the owner's review:** R158 to R169.

## 2026-12-28 Cast tracker

- **Supporting cast (Core pp. 144 to 146):** a campaign-long list. Players open it on their phones, read a sheet and ask
  to play someone; the GM approves in Incoming, which uses Crew Support. The phone then plays that character until the
  player goes back to their own. A character back from an earlier mission gets one improvement, chosen by their player.
- **Recurring NPCs (GM only):** tap Keep on an NPC's card. The list keeps their stats, the missions they were in, how
  they feel about the crew, where things stand and private notes, and puts them in a scene again.
- Both open from the NPCs view. A dead character leaves the players' list; the GM still sees them.
- **End mission** notes who was in the mission, resets Crew Support, and can clear supporting characters from the scenes.
- A deleted scene sends its supporting characters and recurring NPCs back to their lists.
- New files: src/cast.js, src/castlib.js, src/playercast.js.

## 2026-12-27 Step by step brought up to date

- Optional-rule steps, shown on the GM page only while that rule's Campaign switch is on, and named in the player
  reference ("If your GM uses ..."):
  - NPC squads: a squad hit (one member down, 2 Momentum per extra, 1 with Area; leader last; Interpose for 1 Threat),
    and a squad's turn (one roll, members assist, one bought die, +1 severity or Impact per two standing).
  - Scars and Trauma: scars from a complication when an Injury is removed; values becoming Trauma; spending
    Determination through a Trauma; challenge or comply; a scar's Determination; the end-of-session rewrite.
  - Fatigue and Values: 1 Determination when the tied attribute is shut down.
  - Casualties: the casualty reports after starship combat.
- Ship combat: breaches are Potent only when combined (R146). Ending a scene: No Time to Rest (R147).

## 2026-12-27 Page citations in code comments checked

- New tools/cite_check.py: finds every page citation in code comments (1,056), works out the book, and checks the
  comment's key words are on the cited page. 905 matched. The other 151 (no testable words, or words only nearby)
  were read by hand against the page text.
- Wrong pages fixed (comments only, no behaviour change): ramming damage p. 254 → p. 309; comply or refuse a request
  pp. 277, 280 → pp. 279 and 280; lies and evidence raising the Difficulty p. 279 → pp. 280 and 281.
- Ambiguous book made explicit (a Core page right after another book was named): Psychokinesis p. 156, Compact
  Vessel p. 196, an item needed for the task ahead p. 238.
- Remaining near/far flags are the checker's limits (the key word is the app's own, or sits on the facing page of a
  range); all were confirmed by hand on 12-27.

## 2026-12-27 Claim check

Standard (from 12-27): every rule sentence written or reworded is checked claim by claim against the page line: each
number, each qualifier (usually, may, or, only, at least, once per) and who acts. A word match is not a check.

## Step by step sheets (all steps)
4 wrong (NPC Momentum to Threat is a choice, p. 265; Momentum is spent after the GM describes, p. 259; the breached
system is the one hit, p. 307; scars after "loss of a loved one", c23 p. 20), 11 missing qualifiers, 1 rule not from
the book (injuries at mission end, replaced with p. 292). Value rewriting restored to optional (p. 167), which the
12-24 full check had already found. Open: squad members fall before the leader (not in A&A p. 11; needs a ruling).

## What the 12-24 full check verified
Claim level: one claim per number, condition, may/must and actor, with exact quotes checked by script and every
listed page accounted for (tools/recheck/full_brief.md). 1,540 Correct of 1,774.

## Random sample of 30 items it passed (seed 1227: 20 data, 10 code)
29 accurate. 1 imprecise: Never at Face Value said "1 Threat buys" where the book says the player adds 1 Threat.
A sweep for the same pattern found 4 more (Voice of Authority, Well-Informed, Greed is Eternal, Learn from Failure);
all 5 now say "add N Threat". Don't Look Threatening's "spend" matches the book.

## Conclusion
The data and code checked on 12-24 hold up (about 3% imprecise, none wrong in the sample). The sheets were the weak
spot: rewritten several times and only word-checked since. Recheck text changed since 12-24, not everything.

## 2026-12-27 Bedside Manner and Triage checked

- Checked both against Core pp. 164 and 165. Triage was right. Bedside Manner said a "negative" trait; the book says
  any trait, so the talent text and the roll note now say that. Its extra positive influence on Reputation was right.

## 2026-12-26 Game Toolkit spaceframes

- The spaceframe builder has the Game Toolkit's 17 classes (pp. 7 to 25): Freedom, Walker, Pioneer, Crossfield, Miranda,
  Oberth, Columbia, Constellation, Nebula, Akira, Nova, Defiant, Luna, Sagan, Odyssey, Vor'cha and Mogai. Each has a short
  description in our own words, which goes into the built ship's notes.
- Double launch years use the first, with the other in the notes (ruling R152): Luna 2372, Odyssey 2381, Miranda 2264.
  Classes launched by the year of play can be picked, as before.
- Mission pods (pp. 6 and 16): the Nebula and Luna ask for one of 11 pods, which adds systems, departments and two talents.
  A pod talent the ship already has asks for another talent in its place.
- The five extra mission profiles (pp. 26 to 28): Civilian Merchant Marine, Reserve Fleet, Colony Support,
  Logistical/Quartermaster and Technical Testbed. The Crossfield is locked to Technical Testbed (Classified Design).
  Toolkit p. 27's text layer mixes up its three profiles; the data follows the printed page.
- New special rules: Four-Nacelle Stability, Mission Pod, Classified Design, Preferential Targeting, Specialized
  Shuttlebay, Pulse Phaser Cannons (Spread is applied), Aquarius Escort, Quantum Slipstream Burst Drive. Shown as text.
- Four ship talents from p. 29: Ablative Armor Generator, Ablative Field Projector, Regenerative Hull, Versatile Tractor
  Beam (25th century or later). Shown as text.
- The Odyssey's Aquarius-class escort is in the NPC ships list, used as printed (its printed Shields, Resistance and damage
  are 1 over its systems: book-issues B38).
- Toolkit pages are cited as "Game Toolkit p. N" with no page button, since the rulebook viewer doesn't open that book.
- The 15 Core classes have short descriptions too, so every spaceframe's notes describe the class. The Sheet "Ship class
  service years" has them in a Description column.
- Every spaceframe and the five other NPC ships have a short physical description ("Looks:"), from the books first and
  Memory Alpha second. It shows in a built ship's notes, the spaceframe library entry and the NPC ship drawer.

## 2026-12-26 Phone tables keep whole words

- On a phone, rules tables no longer split a word anywhere ("Communic / ations"); long words hyphenate at a proper
  break instead. Checked at 412 and 360 pixels wide.

## 2026-12-26 Layout audit

- New check, tools/layout_audit.py, in the quick tests: it reads the PDFs by each word's position, pairs every label
  with the number printed beside it, ties each stat block to the heading above it, and compares the app's numbers.
  It catches a changed number and a whole stat block swapped with another on the same page.
- Run over every NPC stat block (29), NPC ship (14), spaceframe (32), mission profile (15) and species' attributes (74):
  all match the printed pages. The 30 gear costs were checked against the page images: all match.

## 2026-12-26 Campaign era

- Campaign settings pick an era first (Enterprise, 23rd century, TNG era, late 24th century, 25th century, 32nd century),
  which fills in a typical year (2155, 2265, 2371, 2381, 2401, 3190); the year can still be changed, and a year typed
  moves the era to match (ruling R154). Years now go up to 3200.
- Species are grouped by the era they are first seen on screen, from the November Memory Alpha data; a species seen
  earlier stays available in every later era (ruling R155). The species scope "Seen on screen by the campaign's era"
  replaces the TNG-only choices (campaigns saved with those still read them the same way). Kwejian counts as 32nd
  century and the Nanokin as TNG era, where the series codes can't tell.
- The character builder, the GM's fine-tune list and the NPC maker group species this way; with a campaign era, species
  first seen later sit under one "ask" heading. Gorn, Tholian and Borg count as first seen in Enterprise (Memory Alpha).
- The spaceframe builder starts in the campaign's year or its era's year. Made NPCs are filed under the campaign's
  century in the NPC filters. The table server passes the era to players' builders.

## 2026-12-26 NPC squads (Allies and Adversaries p. 11), an optional rule

- Campaign settings: "NPC squads", off by default. Mockup row S, approved.
- Add Minor NPCs "As one squad" from the NPC drawer, or "Make a squad" from a Minor NPC's card with the other Minor NPCs in the scene (any kinds, R151). The squad is the leader's card: "Squad: 4 of 5 standing".
- The leader's roll adds an assist die for each other member standing, with that member's ratings; a squad buys one die at most. Attacks get +1 severity and extended tasks +1 Impact ("Worked by a squad") for every two standing, the leader included (R150).
- A hit on the squad Defeats one member; more members cost the attacker 2 Momentum each (1 with an Area weapon). "Leave one behind" cancels a complication; "Interpose: 1 Threat"; "Split up" gives each member its own card again.

## 2026-12-26 Allies and Adversaries page numbers fixed; NPC squads mockup

- Every Allies and Adversaries page the app cited was 4 too high: the book's PDF has 4 front pages and its pages carry no number the text keeps, so the page files counted PDF pages. 87 citations in code, data and tests, and the registers' A&A pages, are now the printed pages (the book's own index: Gorn Hegemony p. 60, NPC squads p. 11); each checked against the printed page's text. tools/lookup/prepare_pages.py has the offset for this book (KNOWN).
- Mockup row S (NPC squads, Allies and Adversaries p. 11) on the canvas, for her review: design/canvas-a/gen19.py.

## 2026-12-26 Optional rules: Casualties, and Fatigue and Values

- Campaign settings, "Optional rules in play": two new switches, off by default (23rd Century Campaign Guide pp. 18 and 19).
- Casualties: when a scene ends after the crew's ship suffered breaches, each player character rolls a d20 per breach on the Random Casualties table; the log gives the report (with Real dice, what to roll). The Reputation question about writing to the next of kin now also shows whenever Casualties is on.
- Fatigue and Values: a player character's card has "Fatigue and Values" to tie one value to one attribute. When Fatigue shuts that attribute down (on the GM screen or from the phone), they gain 1 Determination, once each time they are Fatigued (her rulings R148 and R149).

## 2026-12-26 R129 rifle mode and R130 the Exocomp's micro-replicator

- 32nd century (campaign year 3100 or later): the attack window has "Rifle mode" for a Phaser type-2 or a Disruptor pistol: a Prepare minor action, +2 Threat each time (an adversary spends 2), no Opportunity; "Back to" the pistol is free (Technical Manual p. 43; R129).
- An Exocomp obtaining gear can replicate a small tool or one-handed item whose Opportunity is 1 for 1 Stress instead ("1 Stress" on its line in Obtain gear; Species p. 46; R130). Escalation still applies.

## 2026-12-26 The GM screen on a phone

- At phone width the GM's panels (roll, attack, hit, NPC maker and the rest) cover the whole screen, like the phone page's dialogs. Their tiles take the phone layout: the caption above, ratings small at the top left, tiles wrapping to fit; the roll's two columns stack; button bars wrap. Before, the roll and NPC maker tiles overlapped and were cut off.
- The Threat window's rows stack; long words in rules tables break on small phones.
- Design test: the GM screen at 390 and 360 px wide (views and twelve panels): nothing sideways, no words spilling out of a button, no tap targets on top of each other.

## 2026-12-26 Deliverables tidied

- The zip unzips into one folder, sta-gm-screen (`sh tools/make_zip.sh`). Its README names today's controls (Join code; Campaign, then Campaign file, for the rulebook PDFs), drops prices and points to the Claude Console, and says player questions wait for the GM with Claude Code.
- The character builder is now a private artifact the owner shares by link. Saving the character file and the sheet image goes through the viewer's save prompt (the downloads capability); the save helper moved to common.js for every page.
- The served builder (table server and the hosted one) loads the PDF reader from beside it: 579 KB instead of 2 MB. The fonts are in the builder once. The single-file builder still has the reader built in.
- Ten superseded STA artifacts moved to an "STA archive" folder on the Artifacts page (nothing deleted).
- Builder test: the official sheet now renders from sta-books when the upload isn't there; a check that both builders reach the PDF reader.

## 2026-12-25 Her calls R145 to R147

- Breaches (R146): Damage Control was +1 for every other breach on the system. Now separate breaches are Difficulty 2; the breach dialog has "Combined into one Potent breach" (the GM's choice, Core p. 310), +1 per degree past the first (p. 301). Long-term repairs are Difficulty 3, 2 if patched (p. 312); a Potent breach takes longer instead.
- No Time to Rest (R147): positions (prone, Reach, Aim, Guard) and Special Technique talents carry into the next scene (Game Toolkit p. 38).
- See All, Admit Nothing (R145): a bought-off complication doesn't trigger it, as before.
- Two older GM tests expected the old breach Difficulty (3 for a second breach); updated to R146.

## 2026-12-25 Recheck of new text: 12 fixes

- Checked 291 items against the books with exact quotes (docs/check/recheck-1225.md): 276 Correct. A random sample of 60 earlier Correct items held (59, the other a page range).
- Fixed: the Time pressure example (4 intervals used, 1 left, Core p. 270); Ready lost at the next turn (p. 300); Telepathy's blocking task (p. 156); Venomous attacks against it (p. 352); Overseer in combat only (Species p. 113); the card's Determination line (Directives, Special Technique, p. 262); no Stress back from Relentless or Cold-Blooded Supremacy while Fatigued (p. 278); Project Manager's team Impact (Technical Manual p. 11); the Reserve Power and Complication glossary entries (pp. 296, 326; Technical Manual p. 19); the forcefield text to match R16; the Captain's Yacht cite (p. 220); the torpedo page range.
- Verified stamps updated for the 276 Correct items.

## 2026-12-25 HANDOFF and helper briefs tidied

- HANDOFF section 1 now holds her current standards: no facts from memory, exact short quotes with pages then a labelled reading, no generic "you", plain explanations on request, the work mode, no invented content, Memory Alpha links only.
- Sections 2 to 4: the real clone path, the /tmp/chk book text and the evidence tool, the zip command as used.
- Section 9 lists only open work (history stays here); the artifact slugs moved to section 4.
- docs/helpers/README.md: the accuracy-check tools and two reporting lessons.

## 2026-12-25 Help: the hit steps match the hit dialog

- The hit steps shown with Help on now follow the card's Pool first switch, say that an ally adds Threat (Core p. 347), count a Massive NPC's three Injuries (Core p. 368), include cover in Protection and say that an uncontrolled supporting character can't avoid (Core p. 145). The dialog keeps its one page reference (DESIGN.md rule 4). Before, they always said Personal Threat first and always said Defeated.
- The other Help steps (rolls, ship damage, extended tasks, first-session walkthrough) were checked against the books on 12-24 and still match the app.

## 2026-12-25 NPC maker: unused homemade-bonus code removed

- Species picker: removed the unused "homemade bonus" group and label (Gorn, Tholian and Borg have book +1s, Allies and Adversaries pp. 64, 96, 40), and the unused GF helper.

## 2026-12-25 NPC maker: no invented rules or values; book names for three items

- NPC maker: removed every invented part (owner's call, 12-25).
  - Faction special rules and faction values are gone (GEN_FLAV), as are the job and creature values. The GM writes values (Core p. 349); a typed value still goes in.
  - Keyword rules now use Core's template names ("Proficiency", "Familiarity"…) instead of invented names. Telepathy uses the Esoteric talent's text (Core p. 156); Venomous uses Core p. 352; Massive cites Core p. 368.
  - Dropped: the invented "Additional Threat Spent: +1 Momentum" job rule, the Tactician rule, the homemade Telepathy and Attach rules, and the "host" and "parasite" keywords that only gave Attach.
- Renamed to the books' exact names: Advanced Medical Ward / Sickbay (ship talent; saved ships with the old name still match), Armored Vest, Body Armor.

## 2026-12-25 NPC maker: species with invented bonuses removed (her call)
- The NPC maker had 31 species beyond Core and the Species Sourcebook, added by an earlier session on 11-16 for the
  maker. 28 had attribute bonuses we invented (no book prints them): Acamarian, Angosian, Antedean, Antican, Ba'ku,
  Bandi, Dopterian, Dosi, Hekaran, Hirogen, Karemma, Kazon, Krenim, Lissepian, Malcorian, Malon, Mintakan, Paradan,
  Satarran, Selay, Sheliak, Skrreea, Talarian, Trabe, Ullian, Vidiian, Wadi, Lysian. All removed, from the group lists
  too, and from data/species_lore.json (their research stays in the Sheet). Gorn, Tholian and Borg stay: Allies and
  Adversaries prints their bonuses. The book's Talarian Hook Spider creature is unchanged.
- Tests changed to match: the maker offers no invented-bonus species; its extra list is exactly Gorn, Tholian, Borg.

## 2026-12-25 Her calls on the builders' readings R135 to R143
- Accepted as built (now by "agreed"): R135 Relentless, R136 The Will of the Prophets, R137 Unyielding Resolve as a
  button, R139 Executive Officer (the GM confirms), R140 Long-Term Mission (take 1 off before halving or doubling),
  R141 Heightened Senses (assume the Augment talent), R142 Colony and free dice, R143 No Idle Threat's refund stays.
- R138 replaced by R144: Clarity in Peace asks each time. Incoming offers Both, Only the one who spent it, Only the
  Risian, or Neither (rules.js detAfter returns an offer; play.js detOfferAct). Tests changed to match.

## 2026-12-25 Tidying for faster, safer work (her eight picks)
- Merges: gm_test.py and phone_test.py find their test parts themselves (any top-level `async def name(b):`), and
  rules_test.js exposes every top-level name of its sources, so neither has a hand-kept list. The other books' talent
  rows moved to src/talentfx_more.js (same order, spliced into TALENT_FX). Change notes go in changes/ and
  tools/changelog.py joins them into this file.
- Built pages: dist/builder.html, dist/reference.html and local/public/builder.html are no longer in git.
- build.py checks every page's script parses (node --check) and stops if not.
- tools/evidence.py: every book mention of a rule in full, the rulings, book issues, the modifier register, the
  CHANGELOG and the code, for checking a question before it goes to her. Its first run found a mistake: the register had
  Tactical Countermeasures' personal-combat part marked built (it isn't); fixed, with Tactical Maneuvers marked shown.
- Books suite: warns when a modifier marked missing is named in the code (found one: Overseer, listed twice; fixed), and
  fails on a book name that isn't one of the official ones (or "Continuing Mission").
- Tests: the builder, GM and phone suites run side by side (full tier about 9 minutes to 6); each table server has its own
  campaign file (STA_SAVE in local/server.js), so tests never touch a real local/campaign.json.
- Helper briefs saved as templates: docs/helpers/.

## 2026-12-25 Species facts from Memory Alpha (her approval of the Sheet)
- data/species_lore.json (106 species: the app's 74 and the NPC maker's extras): homeworld, quadrants (inferred ones say
  why), the Federation line, looks in our own words, first contact, the Memory Alpha link; Memory Beta (licensed works)
  marked where it filled a gap. Built into every page as SPECIES_LORE (common.js loreOf, loreHtml).
- Species cards in the Rules view get an "In Star Trek" section with a "Pictures on Memory Alpha" link (new tab, no
  referrer); NPC cards get their species' looks and the link (roster.js npcLore).
- NPC filters: the quadrant comes from the facts (a species can be in two), replacing the hand list; a new Federation
  filter (Member, Not a member, Other ties; Starfleet's people are members). Test: gm lore1225.
- Not done: ship class service years (not researched).

## 2026-12-25 Her rulings R126 to R131; groups C2, E and F merged
- R126 Telepathic Projection vs unreadable minds: the GM's call (as built). R127 Medusan gaze: Severity 3 for Vulcans and
  Deltans too (TELEPATHIC_SPECIES). R128 numbered Escalation options cost their number (rules.js escCost; roster chips,
  the attack dialog). R131 Technical Teamwork: the task's department (test changed to match the ruling).
- R129 (rifle mode, every switch +2) and R130 (Exocomp: 1 Stress pays Opportunity 1) are recorded, not built yet.
- Merge fix: detBox in roller.js lost its closing brace in the C2 merge (the GM page didn't parse); found by smoke.

## 2026-12-25 Group F: Interlink Node, Nalok's refund, Trauma and scars (rulings R123 to R125, Claude Opus 5.5)
- R123 Interlink Node (A&A p. 43): a Borg drone NPC's Threat comes from its own Personal Threat, then the Adjunct
  Drone's (another NPC in the scene, same side, standing, with the Interlink Node special rule; the one with the most),
  then the pool (rules.js npcSpend, linkOf). A drone: a Borg trait, or Borg in its name or species; never the crew, and an
  implant of that name doesn't count. With "Pool first": the pool, its own, then the Adjunct's. A Minor drone with no
  Personal Threat pays through it too (roster.js ptPays).
- R124 Nalok (A&A p. 63): a spend of 3 or more at once rolls a d20 against Control; at or under, 1 Threat back to his
  Personal Threat if any of the spend came from it, else to the pool. Real dice: an Incoming card asks (roster.js
  nalokCheck, play.js detOfferAct). In the roller the roll's whole Threat counts as one spend.
- Every place an NPC's Threat split is applied now goes through roster.js npcPay / npcPaid (attack, hit, Commodore, NPC
  values, social, sheets, roller, phone calls), so both rules work everywhere. Will of the Prophets counts the Adjunct's share.
- R125 Trauma and scars (23rd Century Campaign Guide pp. 20 and 21), an optional rule: a switch in Campaign settings
  ("Optional rules in play"), off by default. With it on:
  - a player character's card has Trauma and scars: mark a value as Trauma (rewritten), overcome one with an arc (it
    becomes an ordinary value and leaves a scar), add or remove scars, and a scar's once-a-session Determination;
  - each Trauma takes 2 off maximum Stress (c.tsm keeps how much, so the edit dialog and a phone's edit show the base);
  - Determination drawn from a Trauma costs 1 Stress, +1 each use this adventure; not while Fatigued (Core p. 278); in the
    value dialog, the roller (Perfect Opportunity, re-roll) and from a phone;
  - challenge: crossed out until the mission ends; once the task is resolved an Incoming card fills Stress (Fatigued).
    Comply: a complication, 2 Stress back, 1 more per potency added to its trait, then 1 Determination;
  - a value challenged while Fatigued or Injured is listed at End the session to rewrite as Trauma; End the mission
    restores challenged Traumas and resets their cost; every value a Trauma shows the retirement warning;
  - Reprimands spent on status give a reputational scar; the phone shows Traumas, their cost and scars, and its value
    sheet has the Trauma's challenge and comply.
- Choices made where the book is silent, for her to confirm: challenging a Trauma gives no Determination (the Trauma
  text names none, unlike comply); comply's 2 Stress comes back even while Fatigued (the Trauma rule over p. 278's
  limit on recovering); Familiar with Suffering cuts a Trauma's Stress to 1 like any Stress suffered.
- Tests: rules_test (Interlink, Nalok, Trauma, scars; the "no special rules" npcRules check gains interlink and nalok
  false, as the object grew), gm_test threat1225 and trauma1225, phone_test trauma1225 (port 8873).

## 2026-12-25 Her rulings R118 to R121, and the merge of groups A, B, C1 and D
- R118 Tactical Countermeasures: Modulate Shields gives the officer's Security instead of +2 (rules.js modShieldRes; the
  Fire and Damage dialogs use it; Adaptive Shield Modulator still adds 1).
- R119 Tactical Maneuvers: once per positioning trait; a roller row (+1 Severity) and a Fire tick (+1 damage); the +1
  Protection or Resistance is a reminder.
- R120 Keep the Initiative stays pool only for NPCs (no change).
- R121 Don't Look Threatening: a player character attacking the holder adds 1 Threat. Test changed: the A-group check
  that it isn't offered to a player now expects it to be (the ruling reversed that reading).
- Merge: the duplicate No Idle Threat reminder row from group A was dropped (group C1's row does the refund); the
  Will of the Prophets count no longer adds the Deadly 1 twice (it's in spendT or Personal Threat now).
- Book name: "Continuing Mission 2024" in three comments was wrong; it is the 24th Century Campaign Guide.

## 2026-12-25 Telepathy and Momentum gain (C2, Claude Opus 5.5)
- Telepathy: the Telepathic ability (Core pp. 101, 103) maps to the Telepathy row: an Aenar's works as Telepathy; a
  Betazoid's shows the listed Telepathy or Empathy, or a line asking which when the sheet lists neither (talentfx.js
  teleOf). The builder asks a Betazoid for Telepathy or Empathy in the species step, free, and puts it on the sheet
  (ruling R66; data ability.grants, rules.js abilityTalents; Lifepath and All at once); a Medusan gets Telepathy and
  Telepathic Projection the same way, and in the roller and attack list even when the sheet doesn't list them
  (Species p. 80). charcode.js checkCharacter doesn't count those free talents among the 4.
- Minds telepathy can't reach (rules.js telepathyMind): immune (Vau N'Akat, Species p. 110; Mind-Shielded, A&A p. 20;
  Genetic Chameleon, A&A p. 65, which the NPC maker now gives Gorn NPCs as a species rule), can't be read (Ferengi, Core
  p. 106; Breen, Species p. 22; Changelings, Species p. 34 and A&A p. 56), resists (androids, Species p. 10). The GM
  roller's Telepathy, Empathy, Telepathic and Kzinti Telepath lines name those here (new row field more(ctx)); the
  attack dialog warns on Telepathic Projection: no effect on an immune mind (alert, not blocked), the GM's call on one
  that can't be read (owner question below), harder on one that resists.
- Kzinti Telepath (Species p. 73) and Natural Bond (p. 71): reminder rows. Medusan gaze (p. 81): with a Medusan in the
  scene, the hit dialog has a button that fills in Deadly 5, Piercing, Debilitating in the name; Severity 3 for a
  Betazoid or Aenar (rules.js medusanGaze).
- Momentum gain: Chief Medical Officer (Core p. 137, new row field job: a role's benefit) and Open and Insightful
  (Species p. 101, with its re-roll: talentMods now offers re of ticked rows) are bonus-Momentum tick boxes, on to start
  with; Technical Teamwork (A&A p. 101) ticked only when task and assist both use Engineering; High-Resolution Sensors
  (Core p. 223: a new "ship" role for the assisting ship, also sent to the phone with the GM's call) starts unticked,
  since the app doesn't know whether the ship is in combat.
- The Spice of Life (Species p. 67): the holder's attribute + department pairs this mission (c.pairs, cleared as the
  mission ends); a new pair is a tick box (fx gain) that puts 1 Momentum in the pool as the dice are rolled, on the GM
  roller and the phone (boot.js applyAction reads gain and pair).
- See All, Admit Nothing (Species p. 127): on a GM roll for an NPC, a button adds 1 Momentum for each complication not
  bought off (Core p. 258: buying off means not suffering it), once per roll.
- Moments: TALENT_MOMENTS rows may have when(o, who); Threat Awareness (Species p. 63) shows in the new scene's note
  when the Threat pool is over twice the player characters; Close-Knit Crew uses when too (unchanged behaviour);
  Emergency Response (24th Century Crew p. 22) is a scene-start reminder; Sokath, His Eyes Uncovered (Species p. 36) is
  a tick box in the values dialog for a Tamarian (Child of Tama), like Faith of the Heart.
- Questions for the owner: (1) Telepathic Projection against minds that "can't be read" (Ferengi, Breen, Changelings):
  no effect, or harmed? (2) the Medusan gaze's "telepathic species": only Betazoid and Aenar, or also Vulcans, Deltans
  or anyone with Telepathy? (3) Technical Teamwork: does "assists on a task using Engineering" mean the task's
  department or the assist's? The app shows it for either.
- Tests: rules (15 checks), gm tele1225, builder (Betazoid pick). docs/rules/modifiers.json: 24 entries handled
  (8 code, 16 shown).

## 2026-12-25 Obtain costs and standard issue (build E, Claude Opus 5.5)
- Fill standard gear asks the career: Starfleet, another military or civilian (guessed from the rank, as before). Another
  military gets a uniform and the GM's pick of phaser type-2 or disruptor pistol (Core p. 141). Medical staff's Standard
  line says "Tricorder (or a medical tricorder)" (p. 141; gear.duty is kept when filled).
- Standard issue from talents, species and traits: Custom Tools (TM p. 11), Heirloom and its Blade form (Species p. 111),
  Barzan breather implants (p. 14), a breathing apparatus for the Breathing Apparatus trait (p. 16). Named items live in
  gear.stdx; the Fill panel reminds the GM of the species/trait/disability rule.
- Edit standard issue (Gear panel): the GM adds or removes gear-list items (armour too: Put on is then free), names other
  items, and marks weapons standard (gear.stdw: no Escalation to draw them, rules.js stdIssueWpn). Core p. 239 leaves
  other cultures' variations to the GM.
- Obtain gear: a Needed button per priced pick (free for the task ahead, Opportunity and Escalation, p. 238, read like R83);
  a tick for armour that is part of a culture's uniform (no Escalation, p. 239); a 32nd-century uniform's environment suit
  free, ticked from year 3100 for anyone not a civilian (TM p. 43); the Illicit Goods / Opportunity Plus Instinct seller's
  2 Threat (A&A pp. 63, 87), once, whether time matters or not; with the Merchant, gear-list items the GM must allow (the
  multi-key) for 1 Threat (p. 138), and unticking the Merchant takes such picks off.
- Science lab (p. 189) on the gear list: Opportunity 2, named by the GM, a Potency 2 scene trait; once a scene, up to the
  crew ship's Science a mission (state.labs, cleared when the mission ends). Modular Laboratories (p. 224): the first
  costs 0, the second 1 (registry entry 148 was n/a for lack of labs; now code).
- Not built, questions for the owner: Exocomp micro-replicator (Species p. 46), Xirel's "Escalation 2" (A&A p. 79),
  32nd-century rifle mode (TM p. 43).
- Test change: builder_test's exported-gear check listed exactly carried, std, worn; gear now also keeps duty (and stdx,
  civ when they apply), so it checks those three are there and nothing unknown.
- Tests: rules (12 checks), gm gear1225 (with the design audit on its dialogs). docs/rules/modifiers.json: 13 entries
  handled (9 code, 4 shown), 148 among them.

## 2026-12-25 Bought dice made free (C1, Claude Opus 5.5)
- Roller tick boxes for the first bought die free: Feline Form, Horn-Sense, Let No Challenge Stand, Quick Learner,
  Unreadable Face, Divergent Physiology (free die and 1 bonus Momentum; Endosex/Exosex from the bracket or the trait),
  Peaceful Existence, Particle Engineering, Master Strategist, Heightened Senses (custom species), Gunship Diplomacy,
  The Power of Math, and the NPC rules Healthy Suspicions, You Can't Make a Deal If You're Dead, Dom-Jot Shark,
  Stealth Proficiency, Temptation of the Queen, Every Man Has His Price, Learning Through Adversity, First Responder
  and Specialist Research. Side clauses (extra minor action, ignore a trait, Threat for not retaliating) are reminder lines.
- talentfx.js: a name can key several rows (the first whose text, holder and t tests pass wins). New fields: holder
  "npc" (Healthy Suspicions never matches the Cardassian player ability, Core p. 104), text (Heightened Senses: a
  text saying the die is free is the custom species ability, Species p. 132; otherwise the Human Augment talent,
  Species p. 55, 2 Difficulty lower, a row added too since none existed), xOf (a choice read from the character).
  Rows also get the holder as w's third argument. A species row no longer comes back through the species path when
  the sheet lists it and its test fails.
- NPC rules by kind (NPC_TYPE_FX): "Proficiency" and "Name (Proficiency)" (npcgen.js) get a free-die tick box with
  their own text; "Colony 3" gives 3 free dice, ticked to start with (A&A p. 116).
- No Idle Threat (A&A pp. 71, 86): an NPC's non-attack roll with bought dice; ticked, a failed roll shows a button that
  gives back the Threat spent on the dice, once (rollSetup diceT). Project Manager (Technical Manual p. 11): with a
  second assistant, a tick box (the roller's or another player character's) waives that assistant's cost.
- Meticulous Analysis (Species p. 17): a reminder with a success (the follow-up roll is the GM's new roll).
- The GM roller's buy stepper now counts free dice from talents when it sets its maximum (it only counted the Free dice
  stepper; rollSetup already clamped the dice, so only the stepper and its note change).
- Test change: the no-he-or-she check keeps the rule name "Every Man Has His Price" (a source name, like Sokath).
- Tests: rules (12 checks), gm bought1225. docs/rules/modifiers.json: 25 entries handled (24 code, 1 shown).

## 2026-12-25 NPC Personal Threat, NPC Threat rules and Deadly-cost extras (Claude Opus 5.5)
- Personal Threat pays an NPC's own Threat (Core pp. 346 and 347): bought dice, its own talents' Threat and the Deadly 1
  in the roller (rollSetup; the cost line and log show the split), defence dice and counterattacks in the attack dialog,
  and the hider talents on Ask to roll (an ally hider now adds instead of spending). An allied Notable/Major NPC pays
  Personal Threat instead of adding. The card's pool-first switch still turns it round. rules.js threatPay; roster.js
  payThreat. Keep the Initiative is unchanged (a question for the owner).
- Deadly without the Threat: Controlled Force (c24 p. 22), Choose to Live (A&A p. 95), Predatory Posture (Species p. 73),
  No Idle Threat (A&A p. 71), Accustomed to Violence with Determination (Species p. 108) as roller rows; the attack
  dialog's text and its 0-Threat block use rules.js deadlyFreeBy. Out of Necessity (Species p. 61) is a reminder on a
  successful Deadly attack. Target rows: Choose to Live and Accustomed to Violence (+1 Difficulty for 1 Threat), Don't
  Look Threatening (Species p. 127: a GM-side attacker pays 1 more).
- Tough, Born to the Darkness and the itronok's Threatening (A&A pp. 20, 91, 113): every NPC's edit form has a
  Personal Threat box that follows the usual amount plus these rules until typed (formPT, rules.js npcRuleThreat;
  printed stat blocks already include them, R73). A Minor NPC with Personal Threat gets the stepper and spends it
  (roster.js holdsPT) but still can't Avoid Injury.
- talentfx.js: a talent may have two rows told apart by t; species (sp) rows now work for other people's rows; the
  holder of a row is an adversary for any NPC kind (it checked kind "npc", which no NPC has, so an adversary's talent
  Threat was added to the pool instead of spent, Core p. 347).
- Test changed: gm playtest's "Deadly NPC1 attack with 0 Threat is stopped" now empties the Klingon Veteran's Personal
  Threat first, since that now pays the Deadly 1. New: rules (threatPay, npcRuleThreat, deadlyFreeBy, the rows), gm
  ptspend1225. Skipped (owner questions): Interlink Node, Nalok's refund.

## 2026-12-25 Rule modifiers: ship numbers and avoiding Injury (Claude Opus 5.5)
- Hit dialog: Intense Defiance (Kellerun: a second Evade, 1 less Stress for 1 Threat; once a mission while Fatigued,
  2 Threat to recover 1 Stress on the card); Familiar with Suffering (the first Stress the app records in a scene is 1:
  Evade, resisting a request, shrug-offs; read literally, no "may"); Perfect Soldier (a Jem'Hadar character takes no
  Stun Injuries); Adaptive Shielding (an energy weapon tick, then the d20 against Fitness); Tougher than they Look (a
  tick lets a Minor NPC Evade for Threat); the Karagite Order of Heroism (Evade for free once a mission, or ignore one
  ship breach for 2 Momentum and a complication; one use a mission, state.missionNo counted by End the mission);
  Xirel's Personal Force Field (Evade at no Threat, the field burns out, Protection 0).
- Uncontrolled supporting characters (Core p. 145): a Played/Uncontrolled switch on the card; uncontrolled ones can't
  Evade, and a player character's hit offers to pass the Injury to them.
- Ships: the Chief Tactical Officer pays 1 Momentum a point of extra damage; Calibrated Munitions (+2 Calibrate, +1
  Calibration weapons); Measured Strike (2 less Severity after aiming, or 2 less damage at a chosen system, for a
  complication); Independent Weapon Power and Industrial Replicators (TM, in data/ship_talents.json): energy weapons +1,
  one Weapons breach ignored when firing one, no Reserve Power to Weapons; small craft +2. Long-Term Mission and Major
  Refit service records (TM pp. 14 and 15) in the spaceframe builder.
- Supporting characters with no Crew Support: the ship's EMH (Core p. 222, Mark by campaign year), a Bynar partner
  (Species p. 26, one value, uncontrolled), Advanced Emergency Crew Holograms (up to half the ship's Computers); the EMH
  and holograms don't improve when brought back. Long-Term Mission: +1 to one department for a new one.
- Also: a ship hit's Devastating second hit no longer uses Precautions twice; the phone's hit notice no longer says
  "Defeated" when the hit was stopped (Precautions, Resilient and the new ones).
- Not built, questions for the owner: Tactical Maneuvers (c24 p. 22), Tactical Countermeasures (TM p. 12).
- Tests: rules (19 checks), gm mods1225. docs/rules/modifiers.json: 18 entries now code.

## 2026-12-25 Determination gained or spent (Claude Opus 5.5)
- One helper for what follows a gain or spend (rules.js detAfter, play.js detChanged), called by the value dialog, the
  roller (die set to 1, re-roll, Old as Dirt), the phone's actions (value, spend, die set to 1, re-roll, call back,
  Creation in Play value) and every rule below that gives a point. The card steppers stay manual.
- Applied: Relentless (2 Stress on a gain or spend), Cold-Blooded Supremacy (Stress = Difficulty when spent on a task
  roll; the phone now sends the Difficulty), Clarity in Peace (a Risian in the scene: both recover 2), Veteran (d20 vs
  Control, rolled at once; with Real dice Incoming asks). An Undo of a phone value or call back puts the Stress back.
- Incoming: the Executive Officer's 3 Momentum (or 3 Threat, Immediate) so an ally regains a spent point.
- Value dialog: the Commanding Officer's gift (also a phone button); Because We Feel Like It (spend with no value, gain
  when attacked or hindered; once an adventure each; the hit dialog offers the gain too); a counselling scene with the
  Ship's Counselor (rewrite a crossed-out value now, +1; once a mission per counselor); Overseer as a benefit; the
  Cochrane Medal's second benefit (once a mission; the roller also offers a free re-roll after Perfect Opportunity).
- Roller and phone result: Unyielding Resolve (a button to regain the point after a failure), Deep Determination
  (3 Momentum for 1, once a mission), Wrote the Book (Momentum doubled), Old as Dirt (a tick: success with no dice).
- The Will of the Prophets: called where the GM pays Threat in one go (play.js threatSpent); An NPC's Personal Threat
  counts. Commodore (A&A p. 103): an NPC card button. More Latinum Than You Can Imagine: a Bargain tick in the roller
  and a 1-Threat button in the NPC value dialog (rules.js npcValueCost).
- Once-a-mission and once-an-adventure uses: c.detUsed, cleared at End the mission; offers: state.detOffers.
- Readings to confirm: a point lost to the cap of 3 doesn't count as a gain for Relentless; a point given back
  (Veteran, XO, Unyielding Resolve) does.
- Not built: Trauma (23rd Century Campaign Guide p. 21), a question for the owner (see the report).
- docs/rules/modifiers.json: 20 entries now code or shown (180 missing). Tests: rules (Determination block), gm det1225.

## 2026-12-25 Fixes from the rule-modifier recheck
- An NPC with Killer's Instinct can attack Deadly at 0 Threat (roller check and attack dialog now match the free cost).
- Warrior's Spirit's standard-issue blade or bat'leth no longer charges Escalation the first time it is used.
- Edosian Multi-Tasking no longer shows the Core Override talent; Deltan Empath shows the Empathy reminder; Deltan Pheromones gives 3 bonus Momentum and +2 complication range.
- docs/rules/modifiers.json rechecked against the code: 31 entries now handled, 11 n/a, 9 partly done (noted); 200 still missing.
- Species research: fuller descriptions, Federation join lines, inferred quadrants (docs/research/species-1224.json).

## 2026-12-24 Borg implants (Claude Opus 5.5)
- The eleven implants (Species p. 77) in data, own words. The builder offers one to three with a Liberated Borg
  (both routes); the sheet carries them, and they become specials marked implant on the card, with the Borg Implants
  ability naming the cost (Medicine +N Difficulty, social complication range +N).
- Rules: Exo-Plating +1 Protection, Cortical Node +1 against Stun; Assimilation Tubules as a weapon; Cardiopulmonary
  Reinforcement +2 Stress (also in the builder); the cybernetic arms give a toolkit or a medkit; Cortical Node shuts
  two attributes when Fatigued (c.shut2: GM dialog, phone, sheets, roller, defences).
- Tests: rules (shutAttrs, implant protection), builder (implants on the sheet, Stress), gm borg1224.

## 2026-12-24 Feature-sized findings built (Claude Opus 5.5)
- Builder: Orb Experience's extra value (charcode, inplay, lifepath, builder); variants take their original species'
  talents (Blue Orion as Orion, Species p. 8; talentReq also); standard issue from Warrior's Spirit (mek'leth or
  bat'leth), The Ushaan, Terran, Piratical Understanding (gear.js startingGear); Multi-Discipline records its role.
- Spaceframes: the GM may allow a talent before its year (p. 218); the Constitution's Member World trait (p. 198);
  Adaptable Energy Weapons records its energy type.
- Play: Slowing (p. 227) and Chilling (A&A p. 46) block Keep the Initiative; NPCs' free keeps (Quick to Action,
  Decisive Leadership, A&A); Ready for Battle shown in round one (p. 216); Durable minor NPCs avoid with Threat (A&A
  p. 20); the environment's turn is a button on the turn bar (p. 328); No Time to Rest at a scene's end (Toolkit
  p. 38); Superior Ambition (Species p. 64).
- Gear: The Great Material Continuum and Expert Quartermaster cut 1 Opportunity once a session; the Merchant's
  benefit offers weapons not normally available for 1 Threat each (p. 138).
- Development: the 23rd Century Guide's Reputation question; the GM's own questions; milestone extras noted for a
  Liberated Borg and Born to a Task. Crew Support warns when a Ship's Doctor bars medical supporting characters.
- Reference: Mines (Technical Manual pp. 16 to 18).
- Not built: Cortical Node's second shut-down attribute (Borg implants aren't recorded yet).

## 2026-12-24 Full-check fixes; homemade NPCs removed; new NPC filters (Claude Opus 5.5)
- Her calls: the 101 ready-made homemade NPCs (data/npcs_homemade*.json) and their build scripts are gone. The NPC
  maker stays. Book only now hides My NPCs (saved or generated). New NPC filters: Quadrant (by group, else species,
  where Memory Alpha is clear), Era (timeless NPCs show in every era, her call), Book, Weapons, Values, Abilities,
  Ship size.
- Wrong (22, all fixed): stressRule reads Resolute, Paranoia, Calm Under Pressure, Cold-Blooded Supremacy; social
  bought dice cost 1, 3, 6 and an ally is on the crew's side; NPCs may spend the pool first (card switch, p. 346);
  Patience Before Aggression pays as the turn begins; Sense Spectrum and Coordination as the book says; Cardassian NPCs
  use the NPC Healthy Suspicions; Dominion War, extra minor action, Direct, No Hesitation, Born Near a Warp Core,
  Circumspect, Morphogenic Matrix, Cardassian notes; the environment turn's timing is stated.
- Pages (33, all fixed): code citations and the Galor talent pages.
- Incomplete and unclear (clear ones fixed): move out of Reach after winning a melee defence; Prone in full; Create a
  Trait once per task; small craft reroute on the phone path; Killer's Instinct on counterattacks and NPC rolls; Gut
  Feeling on ship reinforcements; Manipulative +1 to refuse; Secondary Reactors payable with Threat; a creature's
  Threat Gesture win banks Threat; a separately obtained hypospray stays; Devastating repair note; data wording for
  timed challenges, NPC consequences, Skel, Counter-Ploy, reinforcement timing, time pressure, ship stations, comms,
  ram and warp, NPC ship Reserve Power for Warp (TM p. 19), cargo transporters, Toolkit alert, mines, gear, multi-key,
  32nd-century suits, Listener, Exocomp, Amiable, Romulan, Jury-Rig, Expedition Expert, Chief of Staff, glossary.
- Left for her as features: see HANDOFF section 9 item 9.

## 2026-12-24 Her calls on 20 open book issues, and pattern enhancers (Claude Opus 5.5)
- Rulings R98 to R117 (book-issues B04, B09, B10, B12, B13, B15 to B20, B27 to B30, B33 to B37) and R87 made active.
- Code: emergency saucer separation leaves earlier breaches on the saucer (R102, stations.js); one-value supporting
  Stress is half Fitness then talent bonuses (R103, support.js); favours cost at most 4 (R104, develop.js); Escalation
  for an ally costs the GM 1 Threat (R105, roster.js); Protection ratings take the highest, "+N" bonuses add (R106,
  rules.js crewProtection); pattern enhancers cost 3 and make a scene trait (R87, gear kind "trait").
- Data notes: T'Liss Close banks, Jem'Hadar rifle 4 in NPC blocks, Eidetic Memory is rolled, Ocampa talents need GM
  approval, Galor talent pages 223 and 225, Tomed official story then the secret, Bajor's p. 130 date, full repair text.
- Tests: rules (Protection ratings, enhancer trait), gm (ally Escalation, supporting Stress).

## 2026-12-24 Her revisits of four old rulings, by the literal standard (Claude Opus 5.5)
- R94 (replaces R32, R37, R70, R71): the book's stat blocks as printed. Constitution Resistance 3, D'Kora Shields 18 (no
  talents on top), D'Deridex Disruptor Banks 9 and Tractor 5 (and its spaceframe's tractor 5), Moq'var Personal
  Threat 8, the Romulan Uhlan's four focuses. Each card's line says where the book disagrees with itself.
- R95 (replaces R06): a pursuit tie goes to the pursuer, as the lie tie (R05). starships.json, opposed.js.
- R96 (replaces R47): a small craft reroutes power only to enable Warp or Regenerate Shields, with no other benefit
  (rules.js rerouteBonus; the Reroute action offers only Engines and Structure on a small craft).
- R97 (replaces R30): no alert until the captain declares one. New ships and each scene's end set No alert (shields
  down, weapons not armed). The suites start ships at Red (window.STA_SHIP_ALERT, set by testkit); recheck1223 and
  frame1211 check the real default.
- Tests: rules (stat blocks as printed, rerouteBonus), gm (default alert, scene end). Full suite ALL OK.

## 2026-12-24 Full check, rule registers, test-runner housekeeping (Claude Opus 5.5)
- Full check: every rule text (935 data entries) and page citation in code (839 lines) against every page the lookup
  table lists for it, with exact-quote proof checked by script: 1540 of 1774 Correct. Findings in
  docs/check/fullcheck-1224.md, the lead's book-verified ledger in fullcheck-1224-ledger.md. Not yet applied: waiting on
  her calls (docs/rules/book-issues.json, open ones).
- Lookup table (docs/lookup), all ten books: every term to every page, headings and sidebar boxes. tools/setup.sh
  rebuilds it with the book and page text.
- Rule registers (docs/rules): rulings.json (76; HANDOFF section 10 now points here), book-issues.json (37, 20 open),
  modifiers.json (523 rules that change 20 mechanics; 242 not handled yet), verified.json (stamps: the next check covers
  only what changed, tools/recheck/stamps.py).
- Test runner: a books suite in quick and full (register references, replaced-ruling wording, page citations, book
  labels, the 24-word copy check on all data, changes since the last book check); one run at a time (a lock); the test
  audit's stale and duplicate checks removed, with the unreachable Campaign file rail button and four unused functions.
- Built pages carry a source fingerprint (meta sta-build) to match a published page to the repo.
- Docs: superseded reports to docs/archive with an index; November's changelog moved there.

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

Older entries (November 2026): docs/archive/changelog-2026-11.md
