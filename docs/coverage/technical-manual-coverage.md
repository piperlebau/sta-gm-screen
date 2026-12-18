# Technical Manual coverage (2026-12-10)
Refreshed 2026-12-18: 7 of 178 Missing/Differs rows now built (the NPC warp rule, and six chapter 4 items now in data/gearlist.json with `book: "tm"`, so the first ground rule below no longer holds). Each changed row's note starts **Refreshed 12-18**. The counts table also now counts chapter 7's third Not app material row (39 rows, not 38).

What the app does with each rule, option and item in the Star Trek Adventures 2nd edition **Technical Manual** (Modiphius, 2025). Read in full by one checker (Claude Opus 5.5, a helper agent), 2026-12-10: every page, PDF pages 1 to 136, with `pdftotext -raw` page by page. **Page numbers are printed pages: PDF page = printed page + 4** (PDF 5 is printed page 1; the text ends at printed p. 129, then schematic art and the back cover). Each "Where in the app" was checked in the code and data (file and line, or the data id), not by keyword alone. Also read: HANDOFF.md, the CHANGELOG entries of 2026-12-09 and 2026-12-10, and the decision sheet's columns F and G (rows 5 to 198, read with the Docs tool; the read worked). Brief: /home/claude/check/BRIEF-READ.md. Columns and statuses as docs/core-coverage.md: Automated = the app works it out; Tracked = it records the state; Reminder = it points it out when it applies; Reference = only a rules entry or guide; Missing = not in the app at all; Differs = done, but not as the book says; Not app material = setting, fiction or advice.

Ground rules for this book:
- Nothing from this book is in the app yet: no data file, no `book` key, no viewer entry (src/viewer.js BOOKS has core, species, c24 and qs only). Everything below that isn't Missing is covered by Core material the app already has.
- **Plain items** (a name and a description, no cost or rule) are Missing because the app has no gear list yet; they only matter for the planned carried-gear list (sheet answer 1, 2026-12-10) and Requisition dialog (sheet row 44).
- **Complication tables:** the book has 33 d20 tables of story complications. The app has no random tables at all; each table is one Missing row. Their results are not copied here (rule 1).
- **Weapons in chapter 7 have no statistics.** They are marked Automated when Core already sorts them into a weapon line the app has (Core pp. 242 to 243), Missing when no line fits.
- **CHANGES CORE** marks a rule that amends a Core rule, or adds an option to a fixed Core step. Talents and service records that grant their holder an exception (as all talents do) are not marked.

| Range | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Introduction | 1 to 6 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 1.1 Character options | 8 to 13 | 0 | 0 | 0 | 0 | 28 | 0 | 2 | 30 |
| 1.2 Starship options | 14 to 22 | 1 | 0 | 0 | 0 | 44 | 0 | 1 | 46 |
| 1.3 Advanced technology | 23 to 27 | 0 | 0 | 0 | 1 | 7 | 0 | 2 | 10 |
| 2 Standard equipment | 29 to 43 | 0 | 0 | 0 | 0 | 10 | 0 | 7 | 17 |
| 3 Diplomatic assets | 45 to 53 | 0 | 0 | 0 | 0 | 5 | 0 | 6 | 11 |
| 4 Scientific equipment | 55 to 67 | 4 | 2 | 0 | 3 | 6 | 0 | 7 | 22 |
| 5 Medical technology | 69 to 79 | 0 | 0 | 0 | 0 | 27 | 0 | 8 | 35 |
| 6 Engineering technology | 81 to 91 | 0 | 0 | 0 | 1 | 21 | 0 | 6 | 28 |
| 7 Weapons and tactical gear | 93 to 105 | 24 | 0 | 0 | 1 | 11 | 0 | 3 | 39 |
| 8 Starship technologies | 107 to 129 | 0 | 0 | 0 | 0 | 12 | 0 | 16 | 28 |
| **All** | | **29** | **2** | **0** | **6** | **171** | **0** | **59** | **267** |

Not checked: the Game Toolkit and the other new books; whether the builder's c24 code path would take this book's career events without code changes (builder.js filters on `book === "c24"`, builder.js:101 to 105); any behaviour in a browser (no tests run, per the brief).

## Introduction (pp. 1 to 6)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Real-world influence of Star Trek; how to use the book in any era; non-Starfleet crews | 1 to 6 | Not app material | none | Foreword and chapter guide. |

## Chapter 1.1: Character options (pp. 8 to 13)
Short names: LP = data/lifepath.json; c24 = data/c24.json (the pattern for a second book's options: `book` key, attribute and department as arrays, builder.js:100 to 105).

### New career events (pp. 8 to 10)
Each gives a choice of two attributes and two departments (+1 to one of each), like the 24th Century Guide's events (c24.json careerEvents already use arrays, so the data shape exists). None are in the app.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Career events from this book: a choice of attribute and of department, still +1 each | 8 | Missing | none | Core's events give one fixed attribute and department (LP careerEvents, `attr` a string). c24 events already use a choice. |
| Random career event table (d20, this book's ten events) | 8 | Missing | none | Builder rolls only on Core's table (LP careerEvents `roll`). |
| Encountered a Rogue AI | 8 | Missing | none | Attribute and department choice, three focus ideas. |
| Encountered a Spatial Anomaly | 9 | Missing | none | |
| Encountered a Temporal Anomaly | 9 | Missing | none | Optional trait (examples given). |
| Experienced an Alternate Dimension | 9 | Missing | none | |
| Fellowship at an Elite Institution | 9 | Missing | none | Optional trait named for the institution. |
| Studied Archaeotechnology | 9 | Missing | none | |
| Studied a New Power Source | 9 | Missing | none | |
| Technological Catastrophe | 10 | Missing | none | |
| Tested Transporter Improvements | 10 | Missing | none | |
| Worked on a Transwarp Project | 10 | Missing | none | |

### New talents (pp. 10 to 13)
None of the 16 are in data/talents.json, c24.json or src/talentfx.js (TALENT_FX). The builder's pool is talents.json plus species talents (builder.js:671 to 694).
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Analytical Recall (Augment or Cyborg trait) | 10 | Missing | none | 1 Momentum (and a major action in combat): Reason + Science, Difficulty 0; Momentum goes to Obtain Information. The Augment and Cyborg traits themselves are Missing in Core coverage (p. 114, HANDOFF "small gaps"). |
| Synthetic Physiology (Cyborg trait) | 10 | Missing | none | Protection 1, +1 more against Stun (rules.js:34 already reads talent Protection, e.g. Durability: would fit there); 1 Stress to re-roll a d20 on Fitness tasks; healing its Injuries uses Engineering. |
| Command & Control | 11 | Missing | none | In combat, 1 Momentum copies a plan or information trait to a second ally; ship can assist with Communications + Command. |
| Project Manager | 11 | Missing | none | Team of up to Command-rating characters on a technical project: no Momentum or Threat cost to assist, +1 Impact on extended tasks (tracker.js has Impact). |
| Fix 'Em and Fly 'Em | 11 | Missing | none | Re-roll a d20 on Engineering repairs to a craft you piloted, and on Conn tasks piloting one you repaired. |
| Hot Rod Shuttle | 11 | Missing | none | One small craft gets points equal to Conn for systems or departments, plus one ship talent. |
| Custom Tools | 11 | Missing | none | A personal equipment trait added to standard issue; stacks with the toolkit; +1 Impact on technology extended tasks; can't be lent; regained free near a replicator. Would sit in the planned gear list (sheet answer 1). |
| Demolitionist | 11 | Missing | none | Re-roll on explosives tasks, ignore the first explosives complication each scene, Grenade weapons gain Accurate. |
| Wrote the Book | 11 | Missing | none | Determination on a successful Engineering task doubles the Momentum. **CHANGES CORE (adds an option):** a Veteran may take it instead of the Veteran talent in lifepath step 5 (Core p. 128; LP experience `veteran` gives the talent automatically). |
| Calibrated Munitions | 12 | Missing | none | Calibrate Weapons gives +2 damage, not +1 (shipfire.js:59 has the +1 tick); weapons with Calibration +1 damage. |
| Well-Maintained Arsenal | 12 | Missing | none | Anyone using a weapon from the ship's lockers ignores the first complication each scene with it; -1 Difficulty to create a weapon-tuning trait. |
| Tactical Countermeasures | 12 | Missing | none | Modulate Shields adds the taker's Security to Resistance (stations.js:31 has a flat +2); a field trait gives allies +1 Protection against one energy-weapon type. |
| On the Shoulders of Giants | 12 | Missing | none | Science task using another character's trait: re-roll a d20; equipment or theory trait also gives 1 bonus Momentum. |
| The Power of Math | 12 | Missing | none | No Difficulty increase for lacking tools on precise calculations; first bought d20 free. |
| Rapid Calculation (sidebar: Reason 11+ can calculate in their head) | 12 | Not app material | none | Story permission. |
| Combat Stimulants | 13 | Missing | none | Minor action, Reach: recover Stress equal to twice Medicine, a trait for the scene (+1 Protection, re-roll on Daring); Fatigued at scene end. The app has Stress recovery and Fatigued (positions.js, sheetview.js) to hook into. |
| Combat stimulants may be hazardous (sidebar: GM complications for repeated use) | 13 | Not app material | none | Advice. |
| Transformative Treatments | 13 | Missing | none | 1 Momentum after a successful disguise task: +1 potency on the disguise trait. |

## Chapter 1.2: Starship options (pp. 14 to 22)
Short names: SF = data/spaceframes.json; frameShip = rules.js:595 (the spaceframe builder's maths); stations = src/stations.js; fire = src/shipfire.js.

### New service records (pp. 14 to 15)
The spaceframe builder offers Core's six records (spaceframe.js:25, SF `records`); a record's rule is added as text to the ship (rules.js:686). One record per ship, as the book says.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Anomaly Magnet | 14 | Missing | none | GM starts each adventure with +2 Threat (the starting Threat button, push.js:348, gives only 2 per PC); an extra Directive every mission (Directives exist, play.js:209). |
| Brought Out of Mothballs | 14 | Missing | none | One chosen system: re-roll its assist die at Difficulty 2 or less; +1 complication range at Difficulty 3 or more. For ships several decades old (frameShip already warns on age for Aging Relic and Prototype, rules.js:672). |
| Long-Term Mission | 14 | Missing | none | Crew Support and small craft capacity -1 (rules.js:655, :669; the book says "Small Craft Capacity", Core's name is Small Craft Readiness, p. 186); new supporting characters +1 to a department; each small craft +1 to one system at launch. |
| Major Refit | 15 | Missing | none | Swap one spaceframe talent at creation; one chosen system may be refit three times. frameShip hard-codes "no more than twice" (rules.js:614). |
| State of the Art | 15 | Missing | none | One chosen system: a successful task it assists gives 1 bonus Momentum (not saved). For a new class's recent ships. |

### New starship talents (pp. 15 to 16)
None are in data/ship_talents.json (53 Core) or c24.json shipTalents (6).
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Additional Propulsion System | 15 | Missing | none | Fits one of the propulsion systems on pp. 19 to 22 (all Missing, below). |
| Cloaked Mines | 15 | Missing | none | Needs Security 4+ and mines: mines gain Hidden 2. |
| Cluster Torpedoes | 15 | Missing | none | A torpedo salvo gains Versatile 2. Both parts exist: the salvo tick (fire:48) and Versatile's bonus Momentum (rules.js:423), so this is small. |
| Extended Sensor Range | 15 | Missing | none | Range-based Difficulty on Sensors-assisted tasks drops by 2; lost with a Sensors breach. The app has no range Difficulty for sensor tasks (no zones). |
| Independent Weapon Power | 15 | Missing | none | Energy weapons +1 damage; firing ignores one Weapons breach; Reserve Power can't be rerouted to Weapons (stations.js:27 Reroute Power would need to refuse it). Fits shipTalentMods (rules.js:579). |
| Industrial Replicators | 16 | Missing | none | Trait; small craft capacity +2 (after Extensive Shuttlebays doubles it, rules.js:669); large objects and vehicles replicated at Opportunity 3. |
| Minelayer | 16 | Missing | none | Carries one mine type; Expanded Munitions adds more (frameShip treats Expanded Munitions as repeatable, rules.js:636). |
| Modular Cargo Bays | 16 | Missing | none | Converting a cargo bay costs 1 Momentum (Immediate) instead of 2, and the trait gets +1 potency. Hooks into sheet row 16 (the planned "Convert cargo bay" button). |
| Self-Replicating Mines | 16 | Missing | none | 2371+, Security 4+, mines: mine damage -1, not Cumbersome mines, and the minefield's Difficulty doesn't fall as mines detonate. |
| Traceable Payload System | 16 | Missing | none | 25th century+: after a hit, 1 Momentum adds a trace trait (about a day); a Reason + Science task, Difficulty 2, ship Sensors + Security, finds the target within five light-years. |

### Mines, a new ship weapon type (pp. 17 to 18)
The app's ship weapons are energy and torpedo only (rules.js:321 to 353 tables; buildWeapon). No mines anywhere.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Mines as a third weapon type | 17 | Missing | none | Background on who uses mines. |
| Mine versions of Cumbersome, Depleting, Hidden X and Intense | 17 | Missing | none | **CHANGES CORE (mines only):** the book amends these four Core qualities (Core pp. 226 to 227) when they are on a mine. Cumbersome: one mine, -1 to avoid, field gone after it blows. Depleting and Intense: no shaken result / +1 damage per success short. Hidden X: needs an active scan (e.g. Reveal) to find, +X to avoid. The app's quality code (terms.js QUALITY, fire) has only the torpedo and energy meanings. |
| Laying a minefield | 17 | Missing | none | Not in combat; Control + Conn, Difficulty 0, ship Computers + Security; no Momentum: the successes set the Difficulty to cross it. Adds 2 Threat. |
| Crossing a minefield | 17 | Missing | none | Helm rolls Control + Conn (ship Sensors + Security) against the layer's successes at the end of each round at Close range; failure detonates a mine, +1 damage per two successes short; each blast lowers the field's Difficulty by 1; at 0 it is gone. Mines add no station or ship damage bonuses. Could be an extended-task-like track (tracker.js). |
| Mine types table (14 payloads, own damage and qualities) | 18 | Missing | none | Every quality listed is one the app's ship-fire code already knows (Jamming, Piercing, Slowing, High Yield, Dampening, Intense, Persistent, Devastating, Depleting, Cumbersome). One row per type below. |
| Blackout mine | 18 | Missing | none | |
| Blade mine | 18 | Missing | none | |
| Chroniton mine | 18 | Missing | none | |
| Gravimetric mine | 18 | Missing | none | |
| Neutronic mine | 18 | Missing | none | |
| Nuclear mine | 18 | Missing | none | |
| Photon mine | 18 | Missing | none | |
| Photonic mine | 18 | Missing | none | |
| Plasma mine | 18 | Missing | none | |
| Polaron mine | 18 | Missing | none | |
| Positron mine | 18 | Missing | none | |
| Quantum mine | 18 | Missing | none | |
| Tetryonic mine | 18 | Missing | none | |
| Transphasic mine | 18 | Missing | none | |

### Transwarp and other propulsion (pp. 19 to 22)
The app's Warp is one Helm action (stations.js:54: Control + Conn, Difficulty 1, Engines + Conn, Reserve Power for the players' ship). None of these drives are in the app.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Transwarp history and limits | 19 | Not app material | none | Setting. |
| Spore drive (Displacement-Activated Spore Hub Drive) | 19 | Missing | none | Replaces Warp's effect; Reserve Power and Prepare; navigator rolls Control + Science, ship Engines + Science, Difficulty by distance; failure means no jump; every jump is a Stun Injury, severity 2, on the navigator (avoidable). |
| Spore drive distance and Difficulty table | 20 | Missing | none | Difficulty 0 to 6 by distance band. |
| NPC starships and Warp (sidebar) | 19 | Automated | stations.js:147 (Reserve Power only checked for the players' ship) | **CHANGES CORE:** Core p. 296 says NPC ships have no Reserve Power; this book says treat them as having it whenever they Warp (or use these drives), but one or more Engines breaches stop them going to warp. The app lets NPC ships Warp (as the book says) but doesn't stop it for an Engines breach. **Refreshed 12-18:** Built 12-10: an NPC ship may Warp with no Reserve Power, but not with an unpatched Engines breach (src/stations.js:182 to 185; rules.js:194 sysDamage). Unpatched is the owner's answer 7. |
| Protostar drive | 20 | Missing | none | Replaces Warp's effect; Reserve Power (Improved Warp Drive can't save it) and Prepare; Control + Engineering, Difficulty 2, ship Engines + Engineering; proto-warp from the end of the round. Also: Engines breaches +1 potency; Regain Power +1 Difficulty; talents that buy Reserve Power cost 1 more (stations.js:8 Regain Power, :103 I'm Giving It All She's Got). |
| Quantum slipstream drive: opening the threshold | 21 | Missing | none | Reserve Power and Prepare; Control + Science, Difficulty 1, ship Engines + Science; ships within Close range may follow. |
| Quantum slipstream travel (extended task) | 21 | Missing | none | Track of 1 per 50 light-years, Difficulty 2, Resistance 1; Control + Engineering or Reason + Science, ship Sensors + Science. 1st failure +1 Difficulty; 2nd a damage-6 hit to a random system ignoring Resistance and +1 Difficulty; 3rd the slipstream collapses: three damage-10 hits (High Yield, Piercing). tracker.js has Difficulty and Resistance but no escalating failures. |
| Transwarp by tachyon pulse | 21 | Missing | none | Finding a conduit first; Reserve Power; Control + Conn, Difficulty 4, ship Sensors + Conn; failure costs the power and an Engines breach. |
| Transwarp coil | 21 to 22 | Missing | none | Replaces Warp's effect; Reserve Power and Prepare; Control + Conn, Difficulty 2 (3 to make a new conduit), ship Sensors + Conn; power spent either way; the coil burns out after one use. |
| Following a ship into a transwarp conduit | 22 | Missing | none | Daring + Conn, Difficulty 4, from Close range. |
| Transwarp conduit hazards (hourly) | 22 | Missing | none | Non-Borg ships: Daring or Control + Conn, ship Structure + Conn, Difficulty 2, each hour; failure: a damage-8 hit to a random system (+2 per complication) and either ejection or +1 Difficulty from then on (cumulative). |
| Transwarp precautions as traits | 22 | Missing | none | Each precaution trait adds 2 Resistance against transwarp damage. |

## Chapter 1.3: Advanced technology (pp. 23 to 27)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Unprecedented and later-generation technology as (potent) equipment traits | 23 | Missing | none | Guidance; the roller already takes trait potency (roller.js:48), so it works by hand. |
| Unfamiliar designs: raise the complication range rather than the Difficulty | 23 to 24 | Missing | none | By hand with the roller's complication range stepper (roller.js:59). |
| Last-generation technology: +1 complication range per Difficulty step above 1 | 24 | Missing | none | A concrete formula; by hand with the stepper (roller.js:59). |
| Pre-warp and primitive technology | 24 | Not app material | none | Guidance; points to Innovation. |
| Unusual equipment: getting it is a task, challenge or extended task | 24 | Reference | data/gear.json `obtaining-gear` details (rarer items need permission and a task, Core p. 239) | Same idea as Core; nothing new to build. |
| Creativity: questions for inventing equipment | 24 to 25 | Not app material | none | Advice. |
| Innovation: design, development, prototype | 25 to 26 | Missing | none | A three-step procedure for jury-rigged technology. The GM can run it today with an extended task (tracker.js) and a scene trait, by hand. |
| Innovation costs: location, materials, personnel, time | 26 | Missing | none | GM-set narrative costs. |
| Innovation schematic task: Engineering, Success at Cost, GM counts the complications for later | 26 to 27 | Missing | none | The roller offers success at cost after a failure (roller.js:614) but doesn't keep a complication count for later. |
| Prototype: a trait with two advantages, plus drawbacks | 27 | Missing | none | Drawback kinds: burn out, distinctive energy signature, large and bulky, massive power (needs Reserve Power), mutually exclusive. Number and size from the complications. |

## Chapter 2: Standard equipment (pp. 29 to 43)
The app has no random tables the GM rolls on (searched src and data; the technobabble roll button, sheet row 50, is decided but not built). Its gear is reference text in data/gear.json (six entries, Core pp. 238 to 247) and the weapons table used by the builder and the attack dialog (sheetfrom.js:3 WEAPONS).
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Holography: holo-communication, training simulators, recreation rooms, holodecks and holosuites, projectors, holographic interfaces, the EMH (sidebar) | 30 to 33 | Not app material | none | History and setting. |
| Holodeck complications table (d20) | 32 | Missing | none | Ten story complications. Could use the row 50 roll-and-page-button idea. |
| PADDs: Starfleet, Cardassian, Ferengi, Klingon, Romulan; "Can a PADD be hacked?" (sidebar) | 34 to 35 | Not app material | none | The PADD's rule (standard issue) is Core's: data/gear.json `notable-gear`. |
| PADD complications table (d20) | 35 | Missing | none | |
| Personal communicators by era; "Can you hear me now?" (sidebar) | 36 to 37 | Not app material | none | The communicator's rule is Core's (gear.json `notable-gear`). |
| Communicator complications table (d20) | 37 | Missing | none | Its first result (lost) is the planned "Communicator lost" switch (sheet row 47). **Refreshed 12-18:** The table is still missing; its first result now has a quick pick: the trait box suggests "communicator lost" for each crew member (src/roster.js:1058 to 1064; 12-17). |
| Replicators: Starfleet by era, Cardassian, Ferengi, Klingon, Romulan; "Replicators do have limits" (sidebar) | 38 to 40 | Not app material | none | Setting. |
| Replicator complications table (d20) | 40 | Missing | none | |
| Uniforms: Starfleet, Klingon, Romulan | 41 | Not app material | none | |
| Personal log (fiction) | 41 | Not app material | none | |
| 32nd century: detached nacelles | 42 | Missing | none | A ship with this trait: -1 Difficulty on warp-travel tasks and ignores the first complication each scene on them; lost with an Engines or Structure breach. The Warp action (stations.js:54) is where it would show. |
| 32nd century: holographic medical officer, programmable matter, workstations | 42 to 43 | Not app material | none | Setting, no rules. |
| 32nd century: portable replicator | 42 | Missing | none | Plain equipment trait, no numbers. Would only be a name in the planned gear list (sheet answer 1). |
| 32nd century: personal transporters | 42 to 43 | Missing | none | Plain equipment trait (a few km; recharge; longer range linked to a ship). |
| 32nd century: tricom badge (communicator, PADD, tricorder, transporter in one) | 43 | Missing | none | Plain equipment trait; standard issue for that era. |
| 32nd century uniforms: always count as having an environment suit | 43 | Missing | none | Ties to the planned Armour picker (sheet row 40: environment suit) and the gear list. |
| 32nd century weapons: programmable-matter phasers switch pistol to rifle with a Prepare minor action | 43 | Missing | none | Rifle mode costs Escalation (2 Threat) but no Opportunity. The app charges Escalation once per kind when a weapon is drawn (attack.js:29, c.drawn); it has no mode switch. |

## Chapter 3: Diplomatic assets (pp. 45 to 53)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Diplomats and Starfleet's Diplomatic Corps | 46 | Not app material | none | Setting. |
| Diplomatic complications table (d20) | 47 | Missing | none | |
| Universal translators: how they work, Linguacode, how they learn | 48 | Not app material | none | The translator's rule is Core's (gear.json `notable-gear`). |
| Alien language encounters table (d20: Difficulty 1 to 5, or impossible) | 49 | Missing | none | The one table here that sets a number. Fits the planned "No translator" trait and translator flags (sheet row 49). **Refreshed 12-18:** The table is still missing; the trait box now suggests "no translator" per crew member (src/roster.js:1058 to 1064). |
| Translators by century; non-humanoid languages (roll on the table above); other species' translators (sidebar) | 49 | Not app material | none | |
| Manual translation as a linear challenge: samples (Control + Science, Difficulty 0, or from the table), patterns (Insight + Science, Difficulty 2), translation matrix (Reason + Science, Difficulty 2, creates a trait) | 50 | Missing | none | A ready-made three-step challenge. The app's challenge tracks (tracker.js) can hold it by hand; the planned gated key tasks (sheet row 147) would fit it exactly. |
| Translation complications and non-verbal languages (sidebar) | 50 to 51 | Not app material | none | Advice. |
| Universal translator complications table (d20) | 51 | Missing | none | Mostly comic results. |
| Answering distress calls: analysis, design and assembly, procurement and logistics, with sample focuses | 52 to 53 | Not app material | none | Setting and focus ideas. |
| Planetary crisis table (d20) | 53 | Missing | none | A result of 20 rolls twice. |
| Personal log (fiction) | 53 | Not app material | none | |

## Chapter 4: Scientific equipment (pp. 55 to 67)
Items here are equipment traits (Core p. 238). The app has no gear list on characters yet (planned: sheet answer 1, the carried-gear list, and row 44, the Requisition dialog); "Missing" for an item means it would need adding to that list.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Most scientific gear is an equipment trait named after the item | 56 | Reference | data/gear.json `obtaining-gear` (explain) | Same as Core p. 238 / 250. |
| Chronometer | 56 | Tracked | none | No cost; plain trait. **Refreshed 12-18:** In the gear list (data/gearlist.json:28, book tm); Obtain gear adds it to a character's carried gear (src/gearpanel.js, src/gear.js). No cost, as the book. |
| Emergency transponder | 56 | Automated | none | Opportunity 1; plain trait. **Refreshed 12-18:** In the gear list (data/gearlist.json:29): Obtain gear charges its Opportunity 1 when time matters (src/gear.js:107 gearCost) and carries it. |
| Exocomp | 56 | Automated | none | Opportunity 2; plain trait. **Refreshed 12-18:** In the gear list (data/gearlist.json:30): Opportunity 2 charged by Obtain gear (src/gear.js:107 gearCost). |
| Isolinear optical storage | 57 | Tracked | none | No cost; plain trait. **Refreshed 12-18:** In the gear list as Isolinear storage (data/gearlist.json:31); carried on the sheet, no cost. |
| Life support belt | 57 | Automated, see notes | none | Protection 3, Opportunity 1, Escalation 2 (23rd century). Its field has 8 Stress that environmental damage wears down; at 0 the protection ends. Not in the armour table (gear.json `armour`); would join the planned Armour picker (sheet row 40). **Refreshed 12-18:** In the gear list as worn gear (data/gearlist.json:32): Protection 3 is added when worn (src/gearpanel.js:236), Opportunity 1 and Escalation 2 charged (src/gear.js:107 gearCost); offered only in a campaign year before 2300 (src/gearpanel.js:103). The field's 8 Stress is a note only, not tracked. |
| Pattern enhancers (with GM note and "in play" sidebar) | 57 | Reference | data/gear.json `notable-gear` (Opportunity 1, three needed) | Same cost as Core p. 247. Adds: the GM may rule transport impossible without them. |
| Telefocals | 57 | Automated, see notes | none | Opportunity 1; the user gains a Focused In trait on what they watch (and is easier to ambush). **Refreshed 12-18:** In the gear list (data/gearlist.json:33): Opportunity 1 charged (src/gear.js:107 gearCost). The Focused In trait is a note; the GM adds it by hand. |
| The 24th-century tricorder: parts and power | 58 | Not app material | none | The tricorder's rule is Core's (standard issue, gear.json `notable-gear`). |
| Other scanners as equipment traits (enable a task or -1 Difficulty) | 59 | Reference | data/gear.json `obtaining-gear` | Restates Core p. 238. |
| Tricorder complications table (d20) | 59 | Missing | none | |
| Retinal tricorder (32nd century implant) | 59 | Missing | none | Plain equipment trait, no numbers. |
| What can a tricorder do? Limits by trait or Threat (sidebar) | 60 | Not app material | none | GM advice. |
| Scanning devices beyond Starfleet (species tricorders) | 60 | Not app material | none | Flavour for traits. |
| Sensor systems: hiding clues from scans | 61 | Not app material | none | GM advice. |
| Internal sensor failure table (d20) | 62 | Missing | none | |
| External sensor failure table (d20) | 62 | Missing | none | |
| Away team encounters table (d20) | 63 | Missing | none | Book error: its result 20 repeats the universal translator table's result 20 (p. 51). |
| How far can sensors reach? (sidebar) | 63 | Not app material | none | GM advice. |
| Away team complications table (d20) | 64 | Missing | none | |
| Non-Federation science: Borg, Cardassians, Dominion, Illyrians, Klingons, Sikarians | 65 to 66 | Not app material | none | Setting. |
| Personal log (fiction); ethics of taking others' technology (sidebar) | 67 | Not app material | none | |

## Chapter 5: Medical technology (pp. 69 to 79)
No item in this chapter has an Opportunity cost of its own; Core's costs apply (medical gear Opportunity 1, 1 less in sickbay: data/gear.json `obtaining-gear` and `notable-gear`). Items are plain equipment traits unless a note says otherwise. Core coverage already lists "cybernetics as gear" (Core p. 245) as Missing.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Medicine across cultures; biological and technological treatments | 70 | Not app material | none | |
| Sickbays and biobeds (stasis, pressure chambers) | 71 | Not app material | none | The sickbay cost cut is Core's (gear.json `notable-gear`). |
| Biobed complications table (d20) | 71 | Missing | none | |
| Autosuture | 72 | Missing | none | Plain item. |
| Cortical inhibitor | 72 | Missing | none | Plain item. |
| Cortical stimulator | 72 | Missing | none | Plain item. |
| Cytoplasmic stimulator | 72 | Missing | none | Plain item. |
| Dermal stimulator | 72 | Missing | none | Plain item. |
| Detronal scanner | 72 | Missing | none | Plain item. |
| Medical tricorder | 72 | Missing | none | Plain item. The medkit (Core) is in gear.json `notable-gear`; the medical tricorder isn't named in the app. |
| Medical shotgun | 73 | Missing | none | Ranged, 2H, Cumbersome, severity 3; the injury type follows the cartridge. **CHANGES CORE (adds an injury type):** "Harmless" delivers the drug with no Injury; Core has only Stun and Deadly. The weapons table (gear.json `weapons-table`) and attack code know only those two. **Refreshed 12-18:** Left out on purpose: her answer of 12-18 skips it (it needs new attack rules). |
| Neural calipers | 73 | Missing | none | Plain item. |
| Neural stimulator | 73 | Missing | none | Plain item. |
| Neural transducer | 73 | Missing | none | Plain item. |
| Osteogenic stimulator | 73 | Missing | none | Plain item. |
| Sonic separator | 73 | Missing | none | Plain item. |
| Vascular regenerator | 73 | Missing | none | Plain item. |
| Medical tricorder complications table (d20) | 73 | Missing | none | Two results are attacks on the patient or bystanders (a Stun 3 with qualities, a Stun 3 Area), so a GM would need the attack dialog for them. |
| Drugs and treatments table (13 drugs: use and delivery) | 74 | Missing | none | No game numbers; reference only. |
| Medical treatments and replicating drugs | 74 | Not app material | none | |
| Holograms in medicine (sidebar) | 75 | Not app material | none | |
| Transporters as treatment (sidebar) | 75 | Not app material | none | |
| Wheelchairs | 76 | Missing | none | Plain item; could be a character trait. |
| Support chairs | 76 | Missing | none | Plain item. |
| Hover chairs | 76 | Missing | none | Plain item. |
| Genetic engineering: gene therapy, genetronic replicators, enhancement and Augments, choH'a', Jem'Hadar | 77 | Not app material | none | Setting. The Augment trait is a Core gap (p. 114). |
| Cybernetics and Federation cybernetics through history (sidebar) | 77 to 78 | Not app material | none | Setting. |
| Auditory processor | 78 | Missing | none | Plain item (implant). |
| Axonal amplifier | 78 | Missing | none | Plain item (implant). |
| Biosynthetic limb | 78 | Missing | none | Plain item (implant). |
| Cranial observation and control implant | 78 | Missing | none | Plain item (implant). |
| Neural interface | 78 | Missing | none | Plain item (implant). |
| Subvocal processor | 78 to 79 | Missing | none | Plain item (implant). |
| VISOR | 79 | Missing | none | Plain item (implant). |
| Personal log (fiction) | 79 | Not app material | none | |

## Chapter 6: Engineering technology (pp. 81 to 91)
The engineering toolkit (Core p. 246) is in data/gear.json `notable-gear` (standard for engineers, Opportunity 1 for others); sheet row 43 plans it as starting gear. The tools below are plain items with no costs or rules.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Engineering 101; the engineering station (sidebar); mechanical engineering | 82 to 83 | Not app material | none | |
| Diagnostic levels 1 to 5 (sidebar) | 84 | Not app material | none | Durations only, no game rule. |
| Transporters: cargo and personnel, emergency pads, the five steps (sidebar) | 85 | Not app material | none | Core's transporter rules (pp. 190 to 191) are in the app's reference entries. |
| Portable pattern buffer | 86 | Missing | none | Plain item. |
| Transport inhibitors (devices) | 86 | Missing | none | Plain item. The ship talent of the same name is Core (sheet row 29). |
| Transport inhibitor rifle | 86 | Missing | none | Ranged, 2H, Accurate, Opportunity 1. An Injury from it is replaced by a Transport Inhibited trait until a major action removes the dart. Book gap: no Injury type or severity is given, so avoiding it with Stress can't be costed. **Refreshed 12-18:** Left out on purpose: her answer of 12-18 skips it. |
| Transporter lock (32nd century) | 86 | Missing | none | Plain item. |
| Transporter complications table (d20) | 86 | Missing | none | |
| Turbolifts | 87 | Not app material | none | |
| Turbolift complications table (d20) | 87 | Missing | none | |
| Digital engineering: computer core, memory, isolinear chips, optical data network, subprocessors | 88 | Not app material | none | |
| Computer system complications table (d20) | 89 | Missing | none | |
| Dualitic inverter | 90 | Missing | none | Plain tool. |
| Flux coupler | 90 | Missing | none | Plain tool. |
| Focal adjustment spanner | 90 | Missing | none | Plain tool. |
| Gravitic caliper | 90 | Missing | none | Plain tool. |
| Hyperspanner | 90 | Missing | none | Plain tool. |
| Ionic flow regulator | 90 | Missing | none | Plain tool. |
| Magnetic probe | 90 | Missing | none | Plain tool. |
| Micro-resonator | 91 | Missing | none | Plain tool. |
| ODN recoupler | 91 | Missing | none | Plain tool. |
| Parametric scanner | 91 | Missing | none | Plain tool. |
| Phase modulator | 91 | Missing | none | Plain tool. |
| Plasma torch | 91 | Reference | data/gear.json `notable-gear` (Opportunity 1, plain trait) | Same item as Core p. 246. |
| Quantum flux regulator | 91 | Missing | none | Plain tool. |
| Self-sealing stem bolt | 91 | Missing | none | Plain item. |
| Trident scanner | 91 | Missing | none | Plain tool (obsolete by the 24th century). |
| Personal log (fiction) | 91 | Not app material | none | |

## Chapter 7: Weapons and tactical gear (pp. 93 to 105)
**The armory gives no statistics** (only the medical shotgun, p. 73, and the transport inhibitor rifle, p. 86, have stat lines in this book). Each weapon is a description of a model or era. Core p. 242 to 243 already sorts most of them into its categories (knife, blade, heavy blade, disruptor, and so on). So a row is "Automated" when its Core category is in the app's weapons table (data/gear.json `weapons-table`, used by the builder and the attack dialog), and "Missing" when no Core line fits (the GM would improvise one, Core p. 242). Era variants of one weapon share a row.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Starfleet's defence-first policy; melee weapons' place today | 94 | Not app material | none | |
| Bat'leth | 94 | Automated | gear.json `weapons-table` "Heavy blade (bat'leth)" | |
| D'k tahg | 94 | Automated | gear.json `weapons-table` "Knife or dagger" | Core's NPC blocks give it as a dagger. |
| Gin'tak (spear, can be thrown) | 94 | Missing | none | No Core spear or thrown-blade line. |
| Kur'leth | 94 | Automated | gear.json `weapons-table` "Blade" | A larger mek'leth; harder to hide. |
| Kut'luch (assassin's knife) | 94 | Automated | gear.json `weapons-table` "Knife or dagger" | Easier to hide than a d'k tahg. |
| Mek'leth | 95 | Automated | gear.json `weapons-table` "Blade" | Core p. 242 names it a blade. Text adds it can be thrown. |
| Dathe'anofv-sen (Romulan honour blade) | 95 | Automated | gear.json `weapons-table` "Blade" | A sword; Core counts swords as blades. |
| Tan qalanq (Qowat Milat sword) | 95 | Automated | gear.json `weapons-table` "Blade" | |
| Andorian ushaan-tor | 95 | Automated | gear.json `weapons-table` "Blade" | Core p. 242 names it a blade. |
| Hirogen scythe | 95 | Missing | none | No Core line named; blade or heavy blade by GM ruling. |
| Jem'Hadar kar'takin | 95 | Automated | gear.json `weapons-table` "Heavy blade (bat'leth)" | Core p. 242 names it a heavy blade. |
| Vulcan lirpa | 95 | Automated | gear.json `weapons-table` "Heavy blade (bat'leth)" | Core p. 242 names it a heavy blade. |
| Melee and edged weapon complications table (d20) | 95 | Missing | none | |
| Ranged weapons: history | 96 | Not app material | none | |
| EM-33 electromagnetic pistol (Earth, 2130s) | 96 | Missing | none | Core mentions it only as the phase pistol's predecessor; no stats anywhere. |
| Earth plasma rifle (2150) | 96 | Missing | none | Stun or lethal; no stats. Not Core's Andorian plasma rifle. |
| Phase pistol (2151) | 96 | Automated | gear.json `weapons-table` "Phase pistol" | |
| Particle rifle (MACO, 2153) | 96 | Automated | gear.json `weapons-table` "Particle rifle" | |
| Laser pistol (2250) | 96 to 97 | Missing | none | Stun to lethal, overload setting; no stats. |
| Phaser type-1, all eras (2255, 2266, 2285, 2360) | 97 to 98 | Automated | gear.json `weapons-table` "Phaser type-1" | 23rd-century ones dock into a type-2 frame. |
| Phaser type-2, all eras (2255 to 2385, including type-2A of 2290) | 97 to 99 | Automated | gear.json `weapons-table` "Phaser type-2" | |
| Phaser rifle / type-3, all eras (2255, 2264, 2366, 2370, 2385) | 97 to 99 | Automated | gear.json `weapons-table` "Phaser rifle (type-3)" | |
| Phaser type-3A compression rifle (2373) | 99 | Automated | gear.json `weapons-table` "Phaser rifle (type-3)" | Text adds: it works through many dampening fields (a trait the GM sets). |
| TR-116 projectile rifle (2375) | 99 | Missing | none | Chemical-propellant rifle that ignores dampening and force fields; no stats. |
| Phaser type-2 (3189, programmable matter) | 100 | Missing | none | Same rule as p. 43 (pistol to rifle with a Prepare minor action, Escalation 2); also works as a dermal regenerator. |
| Phaser settings: heavy stun, wide beam and destructive uses through Charge (sidebar) | 100 | Automated | attack.js:9 (pQuals: Charge adds Area, Intense or Piercing after Prepare) | Matches Core. Its advice that wrecking uses are escalation (add Threat) is GM judgement; the Threat buttons cover it. |
| Andorian plasma pistol (2150) | 100 | Missing | none | No stun; no stats. Core has only the rifle. |
| Andorian plasma rifle (2150) | 101 | Automated | gear.json `weapons-table` "Andorian plasma rifle" | Deadly only, as the text says. |
| Vulcan phaser (2380) | 101 | Automated | gear.json `weapons-table` "Phaser type-2" | A phaser sidearm; no stats of its own. |
| Energy weapon complications table (d20) | 101 | Missing | none | |
| Klingon disruptor pistols (2150, 2260, 2270, discreet 2280, 2360) | 101 to 103 | Automated | gear.json `weapons-table` "Disruptor pistol" | Text says the 2260 and later models have stun settings; Core's line (and the app) is Deadly only. A GM ruling, not a stat change. The discreet model is pocket-sized. |
| Klingon disruptor rifles (2150, 2270 stock extension, 2360) | 101 to 103 | Automated | gear.json `weapons-table` "Disruptor rifle" | The 2150 rifle is one-handed for Klingons. |
| Romulan disruptor pistols (2150, 2266, 2360) and rifle (2360) | 103 | Automated | gear.json `weapons-table` "Disruptor pistol", "Disruptor rifle" | The 2360 models have stun and overload settings in the text; Core's lines are Deadly only. |
| Cardassian phase disruptor pistol and rifle (2366) | 103 | Automated | gear.json `weapons-table` "Disruptor pistol", "Disruptor rifle" | Core treats all disruptors alike. |
| Jem'Hadar disruptor pistol and rifle (2370, phased polaron) | 104 | Automated | gear.json `weapons-table` "Jem'Hadar plasma pistol", "Jem'Hadar plasma rifle" | Different name, same weapon (anticoagulant = Debilitating). |
| Hirogen tetryon pistol and rifle (2374) | 104 | Missing | none | Meant to disable, not kill; the rifle is for armoured prey. No stats. |
| Tactical gear: body armour, force fields and personal shields through history | 105 | Reference | data/gear.json `armour` (Core p. 244) | No new numbers. Says Klingon armour is part of the uniform and Cardassians wear armoured tunics (matches sheet row 41's military-uniform tick). |
| Personal log (fiction) | 105 | Not app material | none | |

## Chapter 8: Starship technologies (pp. 107 to 127)
Mostly how ship systems work, plus 14 complication tables. Two table results call for game effects the app does have (a breach from an exploding phaser emitter, p. 113; damage to the launching ship, p. 114): the GM would apply them with the ship damage dialog by hand.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| An engineer's domain: the four kinds of ship systems | 108 to 109 | Not app material | none | |
| Shields: how they work; transporters need shields down | 110 | Not app material | none | Shield rules are Core's (the app's ship cards and damage maths). |
| Defensive shield complications table (d20) | 111 | Missing | none | |
| Non-Federation shields: chronometric, covariant, metaphasic, point defence (sidebar) | 111 | Not app material | none | No rules given. |
| Navigational deflector | 112 | Not app material | none | |
| Navigational deflector complications table (d20) | 112 | Missing | none | |
| Energy weapons: phasers and disruptors | 113 | Not app material | none | |
| Starship energy weapons complications table (d20) | 113 | Missing | none | |
| Torpedoes, and torpedoes as probes | 114 | Not app material | none | |
| Torpedo complications table (d20) | 114 | Missing | none | |
| Sublight propulsion and reaction control systems; non-Federation RCS (sidebar) | 115 | Not app material | none | |
| Reaction control system complications table (d20) | 116 | Missing | none | |
| Impulse drive | 117 | Not app material | none | |
| Impulse drive complications table (d20) | 117 | Missing | none | |
| Faster-than-light: warp drive, other FTL, temporal uses; narrating warp speed (sidebar); non-Federation FTL and power (sidebar) | 118 to 119 | Not app material | none | Points back to pp. 19 to 22 for game rules. |
| Warp drive complications table (d20) | 120 | Missing | none | |
| Artificial gravity | 121 | Not app material | none | |
| Artificial gravity complications table (d20, five results) | 121 | Missing | none | |
| Inertial dampers and structural integrity | 122 | Not app material | none | |
| Inertial damper complications table (d20, five results) | 122 | Missing | none | |
| Communications (EM and subspace) | 123 | Not app material | none | |
| Communications complications table (d20) | 123 | Missing | none | |
| Life support | 124 | Not app material | none | |
| Life support complications table (d20) | 125 | Missing | none | |
| Sensors; strange (temporal) sensors (sidebar) | 126 | Not app material | none | |
| Sensor complications table (d20) | 127 | Missing | none | |
| Personal log (fiction) | 126 | Not app material | none | |
| Index and acknowledgements; schematic art pages | 128 to 129 | Not app material | none | Book error: the index lists entries this book doesn't have (for example "Choosing Values", "Supervisory Characters", "NPCs on Either Side"). |

## 1. Summary
- **266 rows.** Automated 24, Tracked 0, Reminder 0, Reference 6, Missing 177, Differs 1, Not app material 58.
- **Nothing from this book is in the app yet.** The 24 Automated rows are all chapter 7 weapons with no statistics of their own, which Core already sorts into weapon lines the app has. The 6 Reference rows restate Core gear rules the app already holds as text.
- **What the 177 Missing rows are:**
  - 74 rules or options with game effects: 16 talents, 10 career events and their table, 5 service records, 10 ship talents, the mine rules, 5 other Warp drives with their hazards, Innovation, technology-age guidance, 32nd-century rules (detached nacelles, uniforms as environment suits, phaser rifle mode), the life support belt, telefocals, the medical shotgun, the transport inhibitor rifle, the manual translation challenge and the drugs table.
  - 33 d20 complication tables (story prompts).
  - 48 plain items (a name and a description, no cost or rule): they matter only for the planned gear list.
  - 14 mine types and 8 weapons with no statistics.
- **One Differs:** NPC ships can Warp in the app, as this book says, but an Engines breach doesn't stop them (p. 19).
- **Book errors found:** the away team encounters table's result 20 repeats the translator table's result 20 (pp. 51, 63); the transport inhibitor rifle has no Injury type or severity (p. 86); the index lists entries this book doesn't have (p. 128); "Small Craft Capacity" (pp. 14, 16) is Core's Small Craft Readiness (Core p. 186).
- **CHANGELOG 2026-12-09 expected** transwarp, the protostar drive, space mines, a project rule for extended tasks and Threat advice. The first three are here. I found no general project rule or Threat advice in this book: only the Project Manager talent (p. 11) and small Threat costs (Anomaly Magnet, laying mines, the 32nd-century rifle mode, destructive phaser use). They are probably in the Game Toolkit (not checked).

## 2. Top gaps
The 10 most useful Missing or Differs rows for any STA 2e table, most useful first.
1. **NPC ships and Warp** (p. 19, Differs): an Engines breach should stop an NPC ship going to warp. stations.js:147 skips the Reserve Power check for NPC ships but has no breach check. Small; matters in every chase.
2. **The 33 complication tables** (all chapters): one "Roll a complication" picker that rolls the d20 and opens her own PDF at the table, like the planned technobabble button (sheet row 50). Needs a `tm` entry in viewer.js BOOKS (offset 4, 136 pages). No book text. Small to medium.
3. **The 16 talents** (pp. 10 to 13): into the talent data so the builder and development offer them; roll-dialog ticks for the 8 that change a roll (Fix 'Em and Fly 'Em, Demolitionist, On the Shoulders of Giants, The Power of Math, Synthetic Physiology, Calibrated Munitions, Tactical Countermeasures, Combat Stimulants). Medium.
4. **The 10 ship talents** (pp. 15 to 16) in the spaceframe builder. Cluster Torpedoes (a salvo gains Versatile 2) and Independent Weapon Power (+1 energy damage, ignore one Weapons breach, no Reserve Power to Weapons) are small to automate. Small to medium.
5. **Mines** (pp. 17 to 18): laying (+2 Threat; the successes set the Difficulty), crossing at each round's end, detonation damage, the field thinning out, the 14 types. A new weapon kind plus a minefield track. Medium to large.
6. **The 10 career events and their d20 table** (pp. 8 to 10) in the builder. The c24 data already allows a choice of attribute and department. Small to medium.
7. **The 5 service records** (pp. 14 to 15) in the spaceframe builder. Major Refit needs a third refit on one system (rules.js:614 allows two); State of the Art and Brought Out of Mothballs change rolls the ship assists. Medium.
8. **Other Warp drives** (pp. 19 to 22): spore drive, protostar drive, quantum slipstream, transwarp coil and tachyon pulse, as variants of the Helm's Warp (stations.js:54), each with its roll, Difficulty and hazards. Medium; matters for Discovery, Prodigy, Voyager and later-era games.
9. **Innovation** (pp. 25 to 27): a guided extended task (Engineering, success at cost, complications banked for later) that ends in a prototype trait with drawbacks. Medium.
10. **Technology age and the complication range** (pp. 23 to 24): unfamiliar or last-generation technology widens the complication range (+1 per Difficulty step above 1). Fits the planned "wider complication range" trait choice (sheet row 134). Small.

## 3. Touches today's decisions
Sheet "STA reference rows: approve as text", columns F (2026-12-09) and G (2026-12-10).
- Row 10 and answer 1 (starting gear, the carried-gear list): about 48 plain items (medical and engineering tools, implants) and 32nd-century standard issue (tricom badge, p. 43); Custom Tools adds a personal item to standard issue (p. 11).
- Row 16 (Convert cargo bay, 2 Momentum, Immediate): Modular Cargo Bays makes it 1 Momentum and +1 potency (p. 16).
- Row 19 (supporting-character maker, Legendary's free improvement): Long-Term Mission gives new supporting characters +1 to a department (p. 14).
- Rows 23 and 113 (ship help on Command traits; Create Trait at every station): Command & Control copies a plan trait to a second ally for 1 Momentum, ship assist Communications + Command (p. 11); Well-Maintained Arsenal makes weapon-tuning traits 1 easier (p. 12).
- Row 29 (Transport Inhibitors switch): handheld inhibitors and the inhibitor rifle's Transport Inhibited trait (p. 86).
- Rows 30 and 38 (Hidden X kept secret; Concealed switch and Search): mines can be Hidden X (found only by an active scan such as Reveal, +X to avoid), and Cloaked Mines gives Hidden 2 (pp. 15, 17).
- Rows 32 to 35 (small craft positions, options, modules): Hot Rod Shuttle improves one small craft and gives it a ship talent (p. 11); Long-Term Mission gives each small craft +1 to a system at launch (p. 14); Industrial Replicators adds 2 small craft (p. 16).
- Row 37 (Bring a team): Innovation's personnel cost can be a team (p. 26); Project Manager names a project team (p. 11).
- Row 39 (hypospray with a medkit): the medical shotgun is a ranged sedation weapon with a new Harmless option (p. 73).
- Row 40 (Armour picker): the life support belt (Protection 3, Opportunity 1, Escalation 2, its own 8-Stress field, p. 57); 32nd-century uniforms always count as an environment suit (p. 43); Synthetic Physiology, Combat Stimulants and Tactical Countermeasures add Protection (pp. 10, 12, 13).
- Row 41 (military-uniform armour tick): p. 105 agrees: Klingon armour is part of the uniform; Cardassians wear armoured tunics.
- Rows 43 and 45 (toolkit for engineers, medkit for medical staff): Custom Tools stacks with the toolkit and adds +1 Impact on technology extended tasks (p. 11); chapters 5 and 6 list what such kits hold.
- Rows 44 and 59 (Requisition dialog; Escalation always paid in Threat): new costs: emergency transponder Opportunity 1, exocomp 2, telefocals 1, life support belt 1 plus Escalation 2, transport inhibitor rifle 1, large replicated objects 3 (Industrial Replicators), and the 32nd-century phaser's rifle mode Escalation 2 with no Opportunity.
- Row 47 (Communicator lost): the communicator complications table starts with a lost communicator (p. 37).
- Row 49 (No translator trait): the alien language table sets a Difficulty 1 to 5 or impossible (p. 49); manual translation is a three-step challenge (p. 50).
- Row 50 (technobabble roll button with page buttons): the same roll-and-page idea fits this book's 33 complication tables; it needs a `tm` book in viewer.js BOOKS.
- Row 63 (long-term tracks): Project Manager's technical projects (p. 11), Innovation (pp. 25 to 27) and slipstream travel (p. 21) are extended tasks that can outlast a scene.
- Row 93 (spends follow the book's labels): Modular Cargo Bays' conversion is labelled Immediate (p. 16).
- Row 95 (Obtain Information from a phone): Analytical Recall turns its Momentum into Obtain Information (p. 10).
- Rows 100, 101 and 109 (Pursue, Warp at cost, Prepare: warp): every new drive replaces the Warp action's effect and needs Reserve Power and a Prepare minor action (pp. 19 to 22); ships within Close range may follow into a slipstream or conduit.
- Rows 134 and 135 (more trait choices, including Protection and Resistance): unfamiliar and last-generation technology widen the complication range (pp. 23 to 24); each transwarp precaution trait adds 2 Resistance against transwarp damage (p. 22); Tactical Countermeasures' field trait gives +1 Protection against one energy type (p. 12).
- Row 147 (challenge tracker upgrades, gated key tasks): manual translation (p. 50) and Innovation (pp. 25 to 27) are ready-made step-by-step challenges.
- Rows 184 to 187 and owner answer 7 (cloaking; NPC ships without Reserve Power): p. 19 backs her ruling: NPC ships count as having Reserve Power to Warp, and it adds that an Engines breach stops them. A Hidden X minefield needs an active scan such as Reveal (p. 17), so mines would reuse the planned Reveal.

## 4. Changes to Core rules
- **Wrote the Book** (p. 11): a Veteran may take this talent instead of the Veteran talent in lifepath step 5 (Core p. 128). App: the builder gives the Veteran talent automatically.
- **Mine versions of Cumbersome, Depleting, Hidden X and Intense** (p. 17): the book amends these Core qualities (Core pp. 226 to 227) when they are on a mine. App: no mines.
- **NPC starships and Warp** (p. 19): Core p. 296 says NPC ships have no Reserve Power; this book says treat them as having it whenever they Warp, but one or more Engines breaches stop them. App: lets them Warp, doesn't check the breach (Differs).
- **Medical shotgun** (p. 73): adds a third injury type, Harmless (the drug takes effect, no Injury); Core has only Stun and Deadly. App: not in the weapons table.
