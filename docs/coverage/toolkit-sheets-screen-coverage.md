# Game Toolkit, Reference Sheets and Game Screen coverage (2026-12-10)
What the app does with each rule in three small 2e products, read in full by one checker (Claude Opus 5.5, 2026-12-10), checked against the 2025 Core printing (the owner's rulebook), the code and data, the sheet's decisions (column F) and the fresh-check answers (column G, CHANGELOG 2026-12-10). Same columns and statuses as docs/core-coverage.md: Automated, Tracked, Reminder, Reference, Missing, Differs, Not app material.

- **Game Toolkit (updated)**, 40 pages. Printed page = PDF page (checked: pp. 3, 5, 6 carry their numbers). Pages below are printed pages.
- **Reference Sheets**, 20 pages, no printed page numbers. Rows give the PDF page as "RS n". Most text is Core text copied word for word, with Core page numbers in brackets; rows give those too.
- **Game Screen**, 2 pages. Page 1 is art only (no text, checked by eye). Page 2 is word for word RS 1 to 4 (checked by computer), so it has one row; RS 1 to 4 rows cover it.
- How the sheets were compared: every sentence of the Reference Sheets was matched by computer against the 2025 Core text, and every sheet page whose Core page differs between the two printings was diffed word by word (12 pages differ). Each mismatch was then read.

| Range | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Toolkit 1.1: spaceframes | 5 to 25 | 0 | 0 | 0 | 0 | 21 | 0 | 1 | 22 |
| Toolkit 1.2: profiles, alert status, ship talents | 26 to 29 | 0 | 0 | 0 | 0 | 12 | 1 | 0 | 13 |
| Toolkit 2.1: GM resources (and covers) | 3 to 40 | 0 | 1 | 0 | 1 | 4 | 0 | 5 | 11 |
| Reference Sheets 1 to 4, and the Game Screen | RS 1 to 4 | 13 | 0 | 0 | 4 | 0 | 1 | 1 | 19 |
| Reference Sheets 5 to 8 | RS 5 to 8 | 8 | 1 | 0 | 0 | 1 | 0 | 0 | 10 |
| Reference Sheets 9 to 16 | RS 9 to 16 | 4 | 0 | 0 | 3 | 0 | 4 | 0 | 11 |
| Reference Sheets 17 to 20 | RS 17 to 20 | 3 | 0 | 0 | 1 | 1 | 1 | 0 | 6 |
| Wording from the older printing | RS various | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| **All** | | **28** | **2** | **0** | **9** | **39** | **7** | **8** | **93** |

"Automated" counts "Automated, see notes" too (10 of the 28). For the sheets, a row's status is the app's status for that Core rule (most from docs/core-coverage.md, spot-checked in the code today: shaken NPC ships, the station list, Reveal, saucer and talent-by-name checks, Determination, End scene). "Differs" on a sheet row means the sheet, the 2025 Core, the owner's rulings or the app disagree; each note says which. Not checked: every core-coverage status I cited beyond those spot checks; any Toolkit errata; whether an earlier Toolkit printing differs from this "updated" one.

Short names: SF = data/spaceframes.json; frameShip = src/rules.js frameShip (the spaceframe builder's maths); editShip = src/ships.js editShip ("Add a starship" by hand); ST = src/stations.js; SFIRE = src/shipfire.js; F/G = the decision sheet's columns F (owner, 12-09) and G (fresh check, 12-10), with the sheet row number.

## Game Toolkit, chapter 1.1: Spaceframes (pp. 5 to 25)
App background: the spaceframe builder (src/spaceframe.js) offers only the 15 Core frames in SF. Any Toolkit ship can still be typed in by hand with editShip (Scale, systems, departments, Resistance and shields worked out or typed, weapons from the weapon builder, talents as free text in Notes). Hand-typed ships get no numbers from talents or frame rules (Ablative Armor's Resistance, Advanced Shields, a polarized hull's shields = Structure: frameShip's c.mods only), so those must be typed. But talents the app checks by name (rules.js hasTalent reads the ship's special list or its Notes) do work if their names are typed in Notes: saucer separation, Abundant Personnel, Advanced Sensor Suites and the other built ship talents.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Intro: 17 more spaceframes for the players' ship | 6 | Not app material | none | |
| Special rule: Four-Nacelle Stability (going to warp, or keeping warp through hazards, damage or anomalies, is 1 easier, minimum 1) | 6 | Missing | none | New special rule. Would touch ST "warp" (Difficulty 1 there). Used by Constellation and Sagan. |
| Special rule: Mission Pod (two of the ship's talents plus system and department changes; swapped as one talent, 12 to 24 hours at a starbase; still Scale-many talents in all) | 6, 16 | Missing | none | Nebula and Luna. The talent count rule is Core's (p. 194). |
| Mission pods: 11 options (each adds 3 points to systems and departments, and two talents) | 16 | Missing | none | One row for the list. Talent names in pods and profiles use short forms ("Advanced Sickbay", "Fast-Targeting Systems", "High-Powered Tractor Beam"); SF and ship_talents.json use Core's full names ("Advanced Medical Ward or Sickbay", "Fast Targeting Systems", "High-Power Tractor Beam"), so data built from this book needs a name map. Field Hospital says "+1 Medical" (means Medicine). Mobile Drydock's talents are also lent to a docked ship. If a pod repeats a talent the ship has, pick another. |
| Freedom (2148, Scale 2, no talents) | 7 | Missing | none (editShip by hand) | Special: Compact Vessel and Polarized Hull Plating (Core p. 196; in SF specialRules, applied only by frameShip). Its grappler cable is not in the weapon builder (SFIRE weaponFormHtml has energy, torpedo, tractor only). |
| Walker (2195, Scale 3, 1 talent) | 8 | Missing | none (editShip) | No special rules. |
| Pioneer (2241, Scale 3, 1 talent) | 9 | Missing | none (editShip) | |
| Crossfield (2255, Scale 4, 3 talents) | 10 | Missing | none (editShip) | Special: Classified Design (always the Technical Testbed profile; that profile is also Missing, below). |
| Miranda (2264, Scale 4, 1 talent) | 11 | Missing | none (editShip) | |
| Oberth (2269, Scale 3, 2 talents) | 12 | Missing | none (editShip) | No special rules. |
| Columbia (2284, Scale 3, 1 talent) | 13 | Missing | none (editShip) | Special: Preferential Targeting (when it causes a breach, 3 Momentum for an immediate second attack with a different weapon). New Momentum spend; SFIRE has no such option. |
| Constellation (2285, Scale 4, 2 talents) | 14 | Missing | none (editShip) | Special: Four-Nacelle Stability. |
| Nebula (2361, Scale 5, no talents of its own) | 15 | Missing | none (editShip) | Special: Mission Pod; Saucer Separation and Reconnection (built for ships that carry it: ST saucer actions, CHANGELOG 2026-12-03). |
| Akira (2368, Scale 5, 3 talents) | 17 | Missing | none (editShip) | Special: Specialized Shuttlebay (friendly small craft in Close range count it as Cover, +1 Difficulty to attacks on them; craft launching get one extra helm minor action free). No small-craft cover or launch step in the app. |
| Nova (2368, Scale 3, 1 talent) | 18 | Missing | none (editShip) | Its talent is Advanced Sensor Suites, whose second die is built (rules.js sensorSuites) and works if typed in Notes. |
| Defiant (2371, Scale 3, 1 talent) | 19 | Missing | none (editShip) | Special: Pulse Phaser Cannons (Phaser Cannons with Spread) can't be built: the weapon builder fixes qualities by mount, and cannons have none (rules.js MOUNT_T). Landing Gear (Core p. 196, in SF specialRules). The Core's own Defiant example (p. 226) matches Weapons 13 = +4. |
| Luna (2372/2375, Scale 5, 2 talents) | 20 | Missing | none (editShip) | Special: Mission Pod. |
| Sagan (2401, Scale 5, 3 talents) | 21 | Missing | none (editShip) | Special: Four-Nacelle Stability. |
| Odyssey (2381/2398, Scale 7, 3 talents) | 22, 23 | Missing | none (editShip) | Specials: Aquarius Escort; Quantum Slipstream Burst Drive (story only: a burst of up to 150 light-years, 12 hours to reset, may fail; warp still usable); Saucer Separation and Reconnection. |
| Aquarius-class escort (stat block; Scale 2, Compact Vessel; launched like a small craft but takes no Small Craft capacity; no Crew Support, no talents; NPC ally or a player's ship at the GM's call) | 23 | Missing | none | Its printed numbers don't fit Core's formulas: at Scale 2 and Weapons 10 the formulas give Resistance 1, shields 12, damage 4 / 6 / 5; the block prints 2, 13 and 5 / 7 / 6. A hand-typed copy must untick "work out Resistance and shields" (editShip sAuto) and can't keep printed damage through the weapon builder. Allies are built (play.js crewSide). |
| Vor'cha (2367, Scale 5, 2 talents including Cloaking Device) | 24 | Missing | none (editShip) | Special: Abundant Personnel (its Crew Support doubling is only in frameShip; the support.js parts work by name from Notes). Cloaking: F184 decided to build (Cloak and Decloak actions); G184 rulings apply. |
| Mogai (2374, Scale 5, 1 talent: Cloaking Device) | 25 | Missing | none (editShip) | Its weapons can all be built. Cloaking as Vor'cha. |

## Game Toolkit, chapter 1.2: Additional starship rules (pp. 26 to 29)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Five more mission profiles, same format as Core p. 212 (one system +1, department ratings, pick one talent) | 26 | Missing | SF profiles has Core's 10 only | Adding them is data only: frameShip and spaceframe.js read any profile in SF. Talent names need the name map (see Mission pods). |
| Civilian Merchant Marine (Structure +1, 4 talent choices) | 26 | Missing | none | Its department ratings are identical to Reserve Fleet's (p. 27); may be a copy slip in the book, not checked against any errata. |
| Reserve Fleet (Structure +1, 4 talent choices) | 27 | Missing | none | |
| Colony Support (Communications +1, 4 talent choices) | 27 | Missing | none | |
| Logistical / Quartermaster (Engines +1, 3 talent choices) | 27 | Missing | none | |
| Technical Testbed (Engines +1, 4 talent choices) | 28 | Missing | none | Several Core spaceframes (and Toolkit ones) suggest it; the Crossfield must take it. |
| All Hands to Battle Stations: at the start of a starship conflict, before any turns, the captain (or highest rank) declares an alert: Yellow = shields up, weapons not armed; Red = shields up and weapons armed; a ship that is hit goes to Red at once | 29 | Differs | ST "shields" and "arm" Prepare rows; c.shieldsDown, c.disarmed (both start off, so every ship starts raised and armed) | **CHANGES CORE**: under Core p. 305 raising shields and arming weapons are Tactical Prepare minor actions; this lets a ship skip them at the start of a fight. The app's own ruling (HANDOFF, batch 3) already treats every ship as raised and armed until someone takes Prepare, which is Red Alert for everyone; there is no Yellow, no "no alert" start, and no automatic switch to Red when hit. The book adds: raising shields and arming can be seen by other ships. |
| Ship talent: Ablative Armor Generator (25th century or later; when raising shields, may deploy armour instead using Reserve Power: +5 maximum shields, +3 Resistance; no Modulate or Regenerate Shields while deployed) | 29 | Missing | none | New talent. The requirement "Reserve Power" is not a rating; shipTalentReq would flag it for the GM. |
| Ship talent: Ablative Field Projector (25th century or later; Momentum spent for extra shields on Regenerate Shields may go to an allied ship in Close range) | 29 | Missing | none | Would touch ST "regen" and shipActApply. |
| Ship talent: Regenerative Hull (25th century or later; each time the ship takes breaches, d20 at or under Structure ignores one) | 29 | Missing | none | Would go in rules.js shipHit (the one place a hit is resolved), like Resilient for NPCs. |
| Ship talent: Tachyon Detection Field (25th century or later, Science 3+; a successful Reveal finds every cloaked or hidden ship in Long range, not one) | 29 | Missing | none | Today Reveal's roll is set up (stations.js:44) but a success changes nothing on the cards (G184); depends on the cloaking build (F184). |
| Ship talent: Versatile Tractor Beam (25th century or later; when the tractor beam is engaged, a negative trait on the target costs 1 Momentum instead of 2) | 29 | Missing | none | Would touch ST "tractor". |
| The five new talents use Core's talent rules (pp. 218 to 225) | 29 | Missing | data/ship_talents.json has Core's 53 | rules.js shipTalentReq already reads "25th century or later" and "Science 3+", so the requirements would work as data. |

## Game Toolkit, chapter 2.1: Gamemaster resources (pp. 31 to 39)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Writing your own missions: story outline, scenes versus encounters, about one scene or encounter per 30 minutes of play, spare scenes | 32 | Not app material | none | Advice. The app's prepared scenes (roster.js PREP_MENU, "Prepare a scene") are where a GM would use it. |
| B-plots, story threads, Chekhov's gun | 33 | Not app material | none | Story advice. |
| Risks, costs and consequences: what each means, and nine kinds of problem to draw on (lost options, delays, harm, a price paid, too much success and so on), each sized by severity | 33 to 35 | Not app material | none | Expands Core p. 320 (F133: text is enough). Could become an own-words prompt list beside a failed roll or a complication; not on any list. Matches Core: a complication can add an Interval under time pressure (p. 269), Succeed at Cost (p. 259). |
| Narrated breakthroughs: give each breakthrough of a long extended task its own description, or change its benefit (lower the task's Resistance, raise the players' Impact, change who leads) | 35 | Tracked | tracker.js editTrack: breakthrough boxes, "you decide what" (Core p. 272) | Fits Core p. 272, where the GM already decides what each breakthrough changes (its example lowers Resistance); not a change. The app leaves the effect to the GM; Resistance and Impact change only by editing the track, and there is no per-breakthrough note. |
| Long-term projects: an extended task that can be worked on only once per scene, or once per adventure, spread over weeks | 35 | Missing | tracker.js tracks (scene-independent list) | Same idea as Core p. 273's example (one roll per mission); the Toolkit adds once per scene as another choice. F63 decided a "Long-term" option so tracks last across scenes and missions; a limit on how often it can be rolled is not in F63's note. |
| Opposition in challenges: disruption (NPC preparations raise Difficulty), opposed key tasks when NPCs act at the same time, contested challenges (both sides race through the tasks in turn order; the side that finishes first wins, tasks can lock to the side that did them) | 36 | Missing | tracker.js challenges; opposed.js for single opposed tasks | Opposed rolls exist one at a time; a challenge can't be marked opposed or contested, and there is no two-sided race. Ties to F147 (challenge tracker upgrades). The Defiant example: an extended task whose overcome rolls become opposed once enemies arrive, with damage on each loss. |
| More uses for Threat: thematic, situation and character spotlights; causality; proportionate resistance (match spending to how freely players give Threat); Threat as a status gauge for NPC alertness | 37, 38 | Not app material | none | Advice. One concrete option: add 1 or 2 Threat now and then as a ticking clock; the GM's Threat buttons already do that. |
| No Time to Rest: at a scene's end the GM may spend 2 Threat to run straight into the next scene: no rest or Stress recovery, shields and Reserve Power don't come back, lingering effects carry over, and Momentum is not lost | 38 | Missing | roster.js endSceneDlg (Momentum -1, shields full, Reserve Power back, conditions cleared) | **CHANGES CORE** (optional): skips the end-of-scene resets (1 Momentum lost per scene p. 261, shields back p. 308, Reserve Power back p. 185, rest p. 278). Would be one tick in End scene that spends 2 Threat and skips those steps. |
| Environmental hazards: three classes by danger (hazardous: damage per hour to per day, survivable with gear; hostile: per minute, up to an hour, suits wear out; deadly: per round, space suits for a short time) | 39 | Missing | Threat dialog rows from data/gm.json (immediate and lingering hazards; G129: listed with the right prices) | Core's hazards (pp. 327, 328) have Threat prices but no exposure classes or damage rates. X is left to the GM; no numbers to build from. |
| Impossible battles: invulnerable foes (can't be harmed at all; win by other means), resistant foes (immune until a trait removes it), slowed but not stopped (a hit makes the creature lose its next turn instead of taking an Injury) | 39 | Reference | rules.js npcRules: Invulnerable (built batch 6) | Invulnerable and resistance-by-trait fit what exists. "Slowed but not stopped" is a new hit result: Missing (roster.js applyHit has no "skip next turn" outcome). |
| Back cover and contents pages | 3, 5, 30, 31, 40 | Not app material | none | |

## Reference Sheets (RS 1 to 20) and Game Screen
The sheets copy Core text, mostly word for word, so each row is a sheet section, its Core pages, and the app's status for that rule as docs/core-coverage.md gives it (refreshed where today's code or the sheet's F/G columns say otherwise). "Matches Core" means the 2025 printing says the same thing. The differences are the rows marked Differs or Missing, and the wording row at the end.

### RS 1 to 4 (the GM side) and the Game Screen
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Game Screen: page 2 is word for word RS 1 to 4; page 1 is art | Screen 1, 2 | Not app material | none | Everything in the rows below applies to the screen too. |
| Example Difficulties 0 to 5 | RS 1 (Core 254) | Reference | data/tasks.json "setting-difficulty" | Matches Core. F52: a "?" by the roll's Difficulty box (not built). |
| Narrative flowchart (describe, traits, act, resolve, narrate, repeat, end) | RS 1 (316) | Reference | tasks / gm entries; scene tabs | Matches Core. F125: text is enough. |
| Common NPC special rules: Extraordinary Attribute X, Fast Recovery, Immune to X, Initiative X, Menacing X, Resilient | RS 1 (350 to 352) | Automated, see notes | rules.js npcRules; src/npcrules.js (batch 6) | Matches Core. Immune to X is automated only as Immune to Pain; other immunities are text. |
| Personal weapon qualities: Accurate, Area, Charge, Cumbersome, Debilitating, Grenade, Hidden X, Inaccurate, Intense, Piercing (on RS 1 and again on RS 5) | RS 1, RS 5 (241, 242) | Automated, see notes | attack.js (Area, Charge, Intense, Piercing) | Matches Core. Accurate, Cumbersome, Debilitating, Grenade, Hidden X and Inaccurate are Reference only (core-coverage item 9; F38 decided a Concealed switch and Search for Hidden X). |
| NPC Momentum becomes Threat; threatening circumstances add 1 or 2 Threat | RS 2 (265) | Automated | roller.js leftover Momentum to Threat; attack.js tick | Matches Core. F60: a "Dangerous scene" setting (not built). |
| NPCs and Injuries: Minor NPCs and value-less supporting characters fall to any hit; supporting characters avoid with half Stress; Notable avoid once a scene with Threat, Major as often as they pay | RS 2 (cites 347; text from 291 and 278) | Automated | roster.js hitDlg, usesThreat, c.avoided; support.js | Matches Core p. 291's short wording. Core p. 278 is more exact (one value: half Fitness; two or more: as a main character); the sheet doesn't repeat that. |
| Threat spends table (complication 2, narrative, NPC buy-off 2, NPC Momentum, NPC Threat spends, reinforcements Minor 1 / Notable 2 / ship = Scale) | RS 2 (265) | Automated, see notes | push.js Threat dialog; ships.js reinforcement tick (Scale) | Matches Core in effect. G61: reinforcements already work; only the starship row in the Threat dialog lacks a button (push.js:362). Wording follows the older printing (see the wording row). |
| Complication range table 1 to 5 | RS 2 (259) | Automated | roller.js rRange; rules.js rollTally | Matches Core. |
| Attempting an attack: Stun or Deadly (Deadly adds 1 Threat); melee Daring + Security Diff 1, opposed if the target can defend; ranged Control + Security Diff 2, opposed if in cover; counterattack for 2 Momentum; Avoid Injury | RS 2, RS 7 (290) | Automated | attack.js | Matches Core. |
| Starship terrain costs (1, 2, 3 by kind) | RS 3 (297) | Reference | data/starships.json terrain entry | Matches Core. No zones in the app (zone tracker is a later project). |
| NPC vessel crew quality table | RS 3 (296) | Automated | ships.js CREWQ | Matches Core. |
| Attempting a starship attack (energy Diff 2, torpedo Diff 3, ram Diff 2; assisted by Weapons + Security; random system hit, or choose with Targeting Solution) | RS 3, RS 17 (307) | Automated | SFIRE Fire dialog; rules.js SYSHIT | Matches Core; the system table matches the app's. |
| Starship combat Momentum spends: Added Damage, Devastating Attack | RS 3, RS 18 (307) | Automated | rules.js spendTotals, devCostOf | Matches Core. |
| Personal conflict Momentum spends: Added Severity, Alter Trait, Extra Minor Action, Keep the Initiative (Immediate), Obtain Information, Extra Major Action, Disarm, Buy d20s (Immediate) | RS 3, RS 8 (260, 293) | Differs | data/conflict.json:70, data/starships.json:257 (extra minor action marked Immediate); roller.js:283-289, 314-315, 329 and player.js:606, 678-680 (Direct and extra major action payable with Threat) | The sheet copies Core's p. 293 table (no Immediate on the extra minor or extra major action, in either printing), which agrees with the 2025 p. 288 and the owner's rulings (G93, CHANGELOG 2026-12-10 answers 2 and 3): only Keep the Initiative and Buy d20s are Immediate. The app still differs until those fixes are built. RS 8 also has Obtain Information's refund ("you don't know"), which G95 adds. |
| Starship damage: shields at 50% and 25%, shields down, Resistance (minimum 1), complications reduce damage | RS 4, RS 18 (309) | Automated | rules.js shipHit | Matches Core. |
| Starship weapon qualities (13 of Core's 15; Cumbersome and Hidden X left off) | RS 4 (226, 227) | Automated, see notes | rules.js, SFIRE | Matches Core. Calibration, Devastating, Jamming and Slowing are reminders in the app (core-coverage). |
| Shaken: minor damage results (d20 table) | RS 4, RS 18 (308) | Automated | ships.js shakenPickHtml, shakenApply | Matches Core, but leaves out Core's line that NPC ships always take Brace for Impact (the app follows Core: rules.js:276). |
| Terrain and obstacle Momentum costs (personal) | RS 4 (287) | Reference | data/conflict.json "movement-terrain" | Matches Core. Zones not built (later project). |

### RS 5 to 8 (players' rules and conflict cards)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| The core mechanic (attribute + department, 2d20, 20 = complication) | RS 5 (core 8, 258) | Automated | rules.js scoreDie, rollTally | Matches Core. |
| Recovery and healing: First Aid (Daring + Medicine Diff 2 revives; Diff = severity treats), full treatment Control + Medicine Diff X over X hours (+1 if untreated), several Injuries as an extended task (3 x Injuries) | RS 5 (292, 293) | Tracked | roster.js "revive"; data entry "healing" | Matches Core. F92: a "Treat all at once" button (not built). |
| Recovering Stress: 2 Momentum per Stress (3 a task), breather 4, break 8, sleep all; Fatigued only by rest or an ally | RS 5 (278) | Automated | positions.js RECOVER, REST (batch 2) | Matches Core; leaves out Core's note that the GM may halve or raise rest by conditions. |
| Minor actions: Aim, Draw Item, Interact, Movement, Prepare, Stand / Drop Prone | RS 6 (288) | Automated, see notes | positions.js (Aim, Prone); others text | Matches Core. Draw Item, Interact, Movement are text (F87, F88; zones later). |
| Major actions: Assist, Attack, Create Trait, Direct, First Aid, Guard, Other Tasks, Pass, Ready, Sprint | RS 6 (289) | Automated, see notes | attack.js, positions.js (Guard), roller.js (Direct), F90 Ready, F83 Sprint (not built) | Matches Core 2025 in meaning (Direct's sentence mixes the two printings' wording). Sprint names Fitness + Conn only (p. 289); the owner's ruling offers p. 287's Fitness + Security too. |
| Determination spends: Moment of Inspiration, Perfect Opportunity, Special Technique | RS 6 (262) | Automated | roller.js rPO and re-roll; player.js; play.js value dialog (Special Technique) | Matches Core (Perfect Opportunity in the older printing's words; same meaning). |
| Injuries: a trait with a severity 1 to 5; +1 severity per 2 Momentum, at most +2; an Injury Defeats; Avoid Injury with Stress equal to severity | RS 7 (290, 292) | Automated | roster.js hitDlg, applyHit; attack.js maxAdd | Matches Core. |
| Protection lowers severity (minimum 1) | RS 8 (292) | Automated | roster.js protOf | Matches Core. |
| Injury complications (minor Injuries: no Defeat, treated as severity 1; a complication can add 1 to an Injury) | RS 8 (292) | Missing | none | Matches Core. F91: a "Minor injury" option (not built). |
| Assistance in combat (assist out of turn by giving up your turn) | RS 8 (291) | Automated | roller.js assist; play.js turn tracking | Matches Core. |

### RS 9 to 16 (starship station cards)
RS 9, 11, 13 and 15 are the same page printed four times (the back of each station card).
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Starship major and minor actions in general: one of each a turn; a second major action by Direct or 2 Momentum (+1 Difficulty); never more than two majors a round; an extra minor action for 1 Momentum "(Immediate)" | RS 9 (298) | Differs | data/starships.json:257, data/conflict.json:70 | The sheet copies Core p. 298, which still says Immediate. Core 2025 p. 288 dropped the label, and the owner ruled the extra minor action is NOT Immediate anywhere (CHANGELOG 2026-12-10 answer 2; G93). So this sheet line, like p. 298, contradicts the ruling; RS 3 and RS 8 (from Core's p. 293 table) agree with it. Use the ruling. |
| Standard ship minor actions: Change Position, Interact, Prepare, Restore | RS 9 (300) | Reference | data/starships.json "standard-ship-actions" | Matches Core. Restore is needed by the optional "Malfunctioning" breach (RS 19); F106 and F107 plan station seats. |
| Standard ship major actions: Assist, Create Trait, Other Tasks, Override (+1 Difficulty, any post but command), Pass, Ready | RS 9 (300) | Differs | data/starships.json "standard-ship-actions"; F113 Create Trait at every station (not built) | Matches Core, but the sheet names the trait action "Alter Trait" here while Core p. 300 and the sheet's own station cards (RS 10, 12, 14, 16) say "Create Trait". "Alter Trait" is the name of the 2-Momentum spend, so a reader can mix them up. Naming only. Override as in G106. |
| Command: Assist two characters, Create Trait, Direct (1 Momentum, an ally on the bridge takes a major action, you assist with Control + Command), Rally (Presence + Command Diff 0) | RS 10 (301) | Automated, see notes | ST "rally"; roller.js Direct | Matches Core. Assisting two characters from command is Reference only (core-coverage). |
| Communications: Create Trait, Damage Control (Presence + Engineering Diff 2, +1 per extra Potency; patched, not removed), Transport (from the bridge +1) | RS 10 (301) | Automated, see notes | ST "dc" (Damage Control from Operations); breachDlg | Matches Core. The app has no Communications station (G105: 5 stations, not 7). |
| Command station and Communications station descriptions; a comms station makes Communications tasks 1 easier, assisted by Communications + Engineering | RS 10 (187) | Reference | data/starships.json ship-locations | Matches Core. The -1 is not applied (core-coverage). |
| Transporters: range, six people, pad to pad Control + Engineering Diff 0 assisted by Sensors + Science, +1 to a site, +2 site to site, shields block | RS 10 (190) | Reference | data/starships.json transporters entry | Matches Core (the sheet drops the "40,000 km" figure). |
| Helm minors (Impulse, Thrusters) and majors (Attack Pattern, Create Trait, Evasive Action, Maneuver, Ram, Warp); navigator Assist and Create Trait | RS 12 (302, 303) | Automated, see notes | ST "pattern", "evasive", "maneuver", "warp", "ram" | Matches Core. Impulse and Thrusters are text (no zones). Ram's rounding bug as below (RS 17). |
| Operations / Engineering: Create Trait, Damage Control, Regain Power (Diff 1, +1 each try a scene, may Succeed at Cost), Regenerate Shields, Reroute Power, Transport | RS 14 (303) | Automated | ST "regain", "regen", "reroute", "dc" | Matches Core. |
| Sensor operations: Calibrate Sensors, Launch Probe (minors); Create Trait, Reveal, Scan for Weakness, Sensor Sweep (majors) | RS 14 (304) | Differs | ST "reveal", "scan", "sweep" (fixed Difficulty 3, 2, 1) | The sheet leaves out Core p. 304's rule that sensor major actions are 1 harder for each range band beyond Close (both printings have it). The app has the same gap in its numbers: its Sensor Sweep text mentions the range bands, but no Difficulty changes with range, and Reveal success changes nothing (G184). Calibrate Sensors and Launch Probe are text. |
| Tactical: Create Trait, Defensive Fire, Fire (torpedo adds 1 Threat), Modulate Shields (not at 0; +2 Resistance), Tractor Beam; minors Calibrate Weapons, Prepare (shields, weapons), Targeting Solution; second tactical seat at Security 4+ | RS 16 (305) | Differs | ST "dfire", "mod", "tractor", "shields", "arm"; SFIRE | Defensive Fire on the sheet says the defender rolls "at the same Difficulty". That is the old v1.0.1 wording; the 2025 Core p. 305 dropped it, and Core p. 306 (both printings) has the reactive side roll first to SET the Difficulty. The app follows p. 306 (SFIRE defroll). Everything else matches Core. |

### RS 17 to 20 (starship conflict and breach cards)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Talking is a free action in starship combat; comms damage can cut parts of the ship off | RS 17 (298) | Reference | data/starships.json | Matches Core. F103: text is enough. |
| Collision damage: Scale + half the zones moved, Devastating and Piercing; a rammer also has Intense; both ships take the other's | RS 17 (309) | Differs | SFIRE ramWeapon (shipfire.js:95, :184) | Matches Core. The app rounds half the zones DOWN; Core rounds up (p. 254). Known bug, confirmed in G53, not fixed yet. |
| Starship damage steps (same as RS 4) | RS 18 (309) | Automated | rules.js shipHit | Matches Core. |
| Optional breach tables: a d20 table for the breach's nature (five grades from a nuisance to fully offline, each with a suggested effect) and a d20 subsystem table for each of the six systems | RS 19, RS 20 | Missing | rules.js shipHit stores breaches as a count per system | **CHANGES CORE** (optional): new material, not in Core (searched the whole 2025 text). The sheet offers them for descriptions, traits and a suggested effect, and some effects go beyond Core's plain "a breach is a trait" (p. 310): one grade needs a Restore minor action each turn before the subsystem can be used, one can be made to fail outright for 1 Threat, the worst blocks every task with that subsystem. A roll button that names the breach and adds it as a trait would fit the existing breach dialog (stations.js breachDlg). |
| Breaches and Potent traits; a breach is a trait; repairing damage | RS 20 (310, 311) | Automated, see notes | rules.js shipHit; stations.js breachDlg | Matches Core (wording from the older printing: "as a negative trait"). |
| Systems destroyed at breaches of half the Scale or more (assisted tasks fail); critical damage above the Scale; one more breach destroys the ship | RS 20 (311) | Automated | rules.js shipHit, npcShipBeaten; roller.js blocks a destroyed system | Matches Core. |

### Wording that follows the older printing (no rule change)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| The sheets' text was set from the v1.0.1 Core in a few places the 2025 printing reworded: the Complication Threat spend ("a negative trait"; 2025: a complication in the form of a trait), damage complications ("reduced effectiveness"), breaches ("as a negative trait"), Defensive Fire (row above, the one that matters), Perfect Opportunity, and Direct's sentence (a mix of both) | RS 2, 6, 16, 18, 20 | Not app material | none | Only Defensive Fire changes how a rule plays. The rest mean the same. No 2025-only change shows up in the sheets: RS 3 and RS 8 leave "Immediate" off the extra minor action because Core's p. 293 table never had it. |

## 1. Summary
- 93 rows: Automated 28, Tracked 2, Reminder 0, Reference 9, Missing 39, Differs 7, Not app material 8.
- **Game Toolkit (46 rows):** almost all new material, and almost none of it is in the app. 17 spaceframes and the Aquarius escort, 11 mission pods, 5 mission profiles, 5 ship talents (all 25th century), an alert-status rule, and GM options (No Time to Rest, long-term projects, opposition in challenges, hazard classes, impossible battles). A GM can type any Toolkit ship by hand today ("Add a starship"), and talents the app checks by name work from the ship's Notes; but the spaceframe builder knows only Core's 15 frames and 10 profiles, and frame special rules or talent numbers must be typed.
- **Reference Sheets and Game Screen (47 rows):** Core text copied word for word, so they mostly confirm what the app already does. The Game Screen's text is the same as RS 1 to 4. Four places where a sheet disagrees with the 2025 Core or the owner's rulings, all minor: Defensive Fire "at the same Difficulty" (old printing; RS 16), the extra minor action labelled Immediate (copy of Core p. 298; RS 9), sensor actions without the range-band Difficulty (RS 14), and "Alter Trait" as the name of the Create Trait action (RS 9). Follow the 2025 Core and the rulings, not the sheets, in those places.
- One genuinely new thing in the sheets: optional d20 breach tables (RS 19 and 20), not in Core.
- Two app gaps the sheets point at, both already known and queued: ramming rounds half the zones down (G53), and Direct, an extra major action and the extra minor action can be paid with Threat (G93).
- Not checked: Toolkit errata; an earlier Toolkit printing; core-coverage statuses beyond the spot checks named in the header.

## 2. Top gaps (the 10 most useful Missing or Differs rows for any STA 2e table)
1. **Toolkit spaceframes in the spaceframe builder** (pp. 6 to 25): 17 frames plus the Aquarius escort, as data in SF, with their special rules (Four-Nacelle Stability, Preferential Targeting, Specialized Shuttlebay, Pulse Phaser Cannons = cannons with Spread, which the weapon builder can't make today).
2. **Five more mission profiles** (pp. 26 to 28): data only; frameShip already handles any profile. Needs a name map for "Advanced Sickbay", "Fast-Targeting", "High-Powered Tractor Beam".
3. **Mission pods** (p. 16) for the Nebula and Luna: a pod picker that adds 3 points and two talents, swapped as one talent.
4. **Sensor actions 1 harder per range band beyond Close** (Core p. 304; RS 14 leaves it out): Reveal, Scan for Weakness and Sensor Sweep use fixed Difficulties in stations.js. A Core rule the app lacks.
5. **Alert status at the start of a starship fight** (p. 29): Yellow or Red, declared before any turn; a hit ship goes to Red. Today every ship simply starts raised and armed.
6. **No Time to Rest** (p. 38): a 2-Threat tick in End scene that keeps Momentum and skips the shield, Reserve Power and rest resets.
7. **Opposition in challenges** (p. 36): mark a challenge's key tasks as opposed, or run a contested challenge where both sides race in turn order.
8. **Optional breach tables** (RS 19, 20): a roll button in the breach dialog that names the breach's nature and subsystem and adds it as a trait.
9. **Five 25th-century ship talents** (p. 29): Regenerative Hull (a d20 under Structure ignores a breach) and Ablative Armor Generator matter most; all five need data rows and small hooks in shipHit, Regenerate Shields, Reveal and Tractor Beam.
10. **Long-term projects** (p. 35): a once-per-scene or once-per-adventure roll limit on a track, alongside F63's "Long-term" option.

## 3. Touches today's decisions
- Rows 184 to 187 (cloaking): the Vor'cha and Mogai carry Cloaking Device; build Reveal from Core p. 304 (range bands, as G184), not from RS 14, which leaves them out.
- Row 190 (Anti-Cloak Sensors): Tachyon Detection Field (p. 29) is a second talent that changes Reveal (every hidden ship in Long range); wire it in with the cloaking build.
- Rows 105, 106, 112, 119, 121 (seven positions, merged stations, second seats): RS 10 repeats Core p. 187's comms station (1 easier for comms tasks there); RS 16 the second tactical seat at Security 4+. Nothing new.
- Row 109 (Prepare): the Toolkit's alert status (p. 29) sets shields and weapons at the start of a fight without Prepare; Ablative Armor Generator deploys when shields are raised.
- Rows 100 and 101 (Pursue, Warp at Cost): Four-Nacelle Stability (p. 6) makes going to or keeping warp 1 easier for the Constellation and Sagan.
- Row 93 (spend labels): RS 3 and RS 8 agree with the owner's 12-10 answers; RS 9 (copy of Core p. 298) still says Immediate, the same leftover she ruled on.
- Row 94 (Alter Trait): Versatile Tractor Beam (p. 29) makes a trait on a tractored ship cost 1 Momentum, not 2.
- Row 95 (Obtain Information): RS 8 states the refund rule G95 adds.
- Rows 113 to 122 (Create Trait at every station): RS 9 calls it "Alter Trait"; keep Core's name.
- Row 63 (long-term tracks): add the Toolkit's roll limit, once per scene or once per adventure (p. 35).
- Rows 147 and 148 (challenge tracker upgrades): Toolkit p. 36 adds disruption, opposed key tasks and contested (two-sided) challenges.
- Row 129 (priced Threat spends): No Time to Rest (2 Threat, p. 38) is another priced spend; p. 39's hazard classes add exposure rates (per hour, minute or round) that the Threat dialog's priced hazards don't have (G129: those prices are right).
- Row 53 (ramming rounding bug): RS 17 restates the formula (Core p. 309); still round up.
- Rows 22 and 31 to 35 (small craft): the Aquarius escort (p. 23) launches like a small craft without using Small Craft capacity; the Akira's bay (p. 17) gives launching craft a free helm minor action and cover in Close range.
- Row 166 (NPC special rules principle): "slowed but not stopped" (p. 39: a hit costs the creature its next turn, no Injury) is a new special-rule kind with a mechanic.
- Rows 182 and 183 (saucer separation): the Nebula and Odyssey also have it; works today by name.
- Row 133 (risks, costs, consequences: text is enough): Toolkit pp. 33 to 35 add nine kinds of problem; still advice.
- Row 83 (Sprint): RS 6 gives only Fitness + Conn (p. 289); her ruling offers both pairs.
- Gear and the Requisition dialog (rows 10, 36 to 49, 59), social conflict (rows 64 to 77), gear inventories (answer 1): nothing new in these three books.

## 4. Changes to Core rules
- **All Hands to Battle Stations** (Toolkit p. 29): a declared Yellow or Red alert at the start of a starship fight raises shields (and, at Red, arms weapons) without the Tactical Prepare minor actions of Core p. 305; a ship that is hit goes to Red at once.
- **No Time to Rest** (Toolkit p. 38, optional): for 2 Threat at a scene's end, the next scene follows at once: no Momentum loss (p. 261), no shields back (p. 308), no Reserve Power back (p. 185), no rest (p. 278), lingering effects carry over.
- **Optional breach tables** (Reference Sheets 19 and 20, not in Core): breach natures with their own effects beyond Core p. 310's plain trait: a Restore minor action each turn, failure for 1 Threat, or no tasks at all with that subsystem.
- Not Core changes, but sheet text that disagrees with the 2025 Core: Defensive Fire "at the same Difficulty" (RS 16; old printing, Core p. 306 says the defender sets it), sensor actions without the range-band rule (RS 14), the extra minor action labelled Immediate (RS 9; ruled out by the owner).
