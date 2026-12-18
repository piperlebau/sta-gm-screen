# 24th Century Campaign Guide coverage (2026-12-10)
Refreshed 2026-12-18: 1 of 9 Missing/Differs rows now built (the career events page link). The row's note starts **Refreshed 12-18**.

What the app does with each rule and piece of game content in the Star Trek Adventures 2e 24th Century Campaign Guide (v1.0.1, 136 PDF pages). Read in full, cover to cover, by Claude Opus 5.5 on 2026-12-10, against the code and data (read, not keyword-searched, for every Automated or Missing claim), following /home/claude/check/BRIEF-READ.md. Same columns and statuses as docs/core-coverage.md: Automated = the app works it out; Tracked = it records the state; Reminder = it points it out when it applies; Reference = only a rules entry, builder text or guide; Missing; Differs = done, but not as the book says; Not app material.

**Pages are PRINTED pages. PDF page = printed page + 4** (checked on PDF 6 = p. 2, PDF 20 = p. 16, PDF 50 = p. 46, PDF 100 = p. 96). The book's last printed page is 132.

What the app already has from this book (before this read): data/c24.json (the four homeworlds, Vigilante, the 14 historical career events, the 7 talents and the 6 starship talents, own words), wired in by build.py (lines 79 to 110, 191 to 201) into the builder (environment, career and career-event steps, talent list), the rules entries (talents and starship talents as reference text), the campaign settings (campaign.js: homeworlds, Vigilante, historical events, year, minimum age) and the PDF viewer (viewer.js BOOKS.c24, offset 4, 136 pages). None of the 13 talents has a roll-dialog entry (talentfx.js TALENT_FX) or any code hook.

Today's build decisions were read from the sheet "STA reference rows: approve as text", column F (rows 5 to 198), with the Claude Docs read tool: the read worked (revision 62).

| Section | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Introduction | 2 to 6 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| Ch. 1 Supplemental game mechanics | 7 to 24 | 28 | 0 | 0 | 14 | 3 | 0 | 2 | 47 |
| Ch. 2 Early 24th century | 25 to 38 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 |
| Ch. 3 Exploration | 39 to 56 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 |
| Ch. 4 Rising tensions, Dominion War | 57 to 72 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 |
| Ch. 5 Post-war | 73 to 88 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 |
| Ch. 6 Playing the 24th century | 89 to 110 | 0 | 0 | 0 | 0 | 5 | 0 | 5 | 10 |
| Ch. 7 Gamemastering the 24th century | 111 to 127 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 |
| Front and back matter | covers, 128 to 131 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 3 |
| **All** | | **28** | **0** | **0** | **14** | **8** | **0** | **28** | **78** |

## Introduction (pp. 2 to 6)

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Introduction: why the 24th century matters, how the book is laid out, canon and non-Starfleet campaign sidebars | 2 to 5 | Not app material | none | Setting and advice; no rules. |

## Chapter 1: Supplemental game mechanics (pp. 7 to 24)

Short names: LP = data/lifepath.json plus the c24 entries build.py adds; derive = src/lifepath.js derive(); c24 = data/c24.json.

### New environment options (pp. 8 to 11)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Homeworld environments: picked in Step 2 instead of a Core environment; a value, +1 to one attribute, +1 to one department; open to any species | 8 | Automated | derive env block (lifepath.js lines 91 to 101); builder.js env() lines 350 to 366 shows them in their own group, "open to any species"; campaign.js lets the GM switch each world on or off (rules.js campEnvOk) | Chosen, never rolled (right: the book gives no roll for them). The campaign switch is the app's own addition. |
| Bajor | 8 to 9 | Automated | c24 environments id `bajor` | Daring or Fitness; Engineering, Security or Medicine: match the book. Our own value hint instead of the book's two sample values. |
| Cardassia Prime | 9 to 10 | Automated | c24 `cardassia-prime` | Control or Presence; Command, Conn or Security: match. |
| Ferenginar | 10 | Automated | c24 `ferenginar` | Insight or Presence; Command, Engineering or Science: match. |
| Freecloud | 10 to 11 | Automated | c24 `freecloud` | Control or Insight; Command, Engineering or Security: match. |
| GM-made homeworld environments (sidebar): a value, +1 to one of two attributes, +1 to one of three departments; these worlds are valid in any era | 9 | Missing | none | The builder has no "your own world" option; only the four. The "any era" part matches: the app never limits them by year. |

### New career path: Vigilante (pp. 11 to 12)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Vigilante: trait Vigilante, renamed to a group or identity (Maquis Fighter and so on) | 12 | Automated | c24 `vigilante` trait and traitNote; derive pushes d.car.trait or the default (lifepath.js line 144) | The player can type the specific trait. |
| Vigilante: one value | 12 | Automated | derive r.values (lifepath.js line 145); c24 valueHint | Our own hint, not the book's three examples. |
| Vigilante: 3 attribute points (+2/+1 or +1/+1/+1), at least one Daring | 12 | Automated | lifepath.js lines 117 to 123 (c.attrNeed); builder.js line 421 says so | |
| Vigilante: Security or Conn +2, two other departments +1; may move 1 point from an unraised department to another unraised one | 12 | Automated | lifepath.js lines 124 to 138 (c.major, c.swap) | Same swap rule as Core's civilian careers. |
| Vigilante: three focuses (14 suggestions) | 12 | Automated | c24 focuses as suggestions; derive needs three (lifepath.js line 142) | |
| Vigilante: one talent, chosen freely | 12 | Automated | builder's talent count at Finishing Touches (lifepath.js lines 223 to 225) | The builder takes all talents in one step, as for Core careers. |

### New career events (pp. 13 to 19)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Historical career events: chosen, not rolled; each has a date; the character must be old enough to have taken part (Nog example) | 13 | Automated, see notes | builder.js lines 100 to 105 and 456 (own group, "chosen, never rolled"); rules.js campEventStatus (lines 1089 to 1107): hidden if after the campaign year, flagged if the character was under the campaign's minimum age (default 18) | The book gives no age: "old enough" read as the GM's minimum age (app ruling). With no campaign year set, nothing is checked. |
| Each event: +1 to one of two attributes, +1 to one of two departments, a focus (three suggestions) | 13 | Automated | lifepath.js lines 154 to 170 (choiceOf on E.attr and E.dept; a focus required) | |
| Page link for the career events section | 13 | Reference | builder.js line 456 `pg(12, "c24")`; rules.js line 1087 comment says p. 12 | The section (and the "old enough" rule) starts on p. 13; p. 12 is the Vigilante career. One-number fix. **Refreshed 12-18:** Fixed 12-10: src/builder.js:456 now opens p. 13; the comment at src/rules.js:1164 says p. 13. |
| Three questions to ask about the event | 13 | Not app material | none | Roleplay prompts. |
| GM-made events (sidebar): +1 attribute, +1 department, one focus | 13 | Missing | none | No "your own event" option in the builder. |
| The Tomed Incident (2311) | 13 | Automated | c24 careerEvents `tomed-incident` | Daring or Reason; Command or Engineering; focuses match. |
| Klingon-Romulan Conflict (2344 to 2346) | 14 | Automated | c24 `klingon-romulan-conflict` | Match. |
| Great Monetary Collapse (about 2352 to 2360) | 14 | Automated | c24 `great-monetary-collapse` | Match. |
| Occupation of Bajor (2319 to 2369) | 14 | Automated | c24 `occupation-of-bajor` | Match. |
| Federation-Cardassian Wars (2347 to 2366) | 15 | Automated | c24 `federation-cardassian-wars` | Match. |
| Battle of Wolf 359 (2367) | 15 | Automated | c24 `battle-of-wolf-359` | Match. |
| Klingon Civil War (2367 to 2368) | 16 | Automated | c24 `klingon-civil-war` | Match. |
| Discovery of the Bajoran Wormhole (2369) | 16 | Automated | c24 `bajoran-wormhole` | Match. |
| Dominion War (2373 to 2375) | 16 to 17 | Automated | c24 `dominion-war` | Match. |
| Battle of Sector 001 (2373) | 17 | Automated | c24 `battle-of-sector-001` | Match. |
| Reman Coup (2379) | 17 to 18 | Automated | c24 `reman-coup` | Match. |
| Living Construct Crisis (2384) | 18 | Automated | c24 `living-construct-crisis`; builder group "After the TNG era" (build.py line 193: after 2379) | Match. |
| Attack on Mars (2385) | 19 | Automated | c24 `attack-on-mars` | Match. |
| Romulan Supernova (2387) | 19 | Automated | c24 `romulan-supernova` | Match. The book prints the same bonuses as Attack on Mars (checked); c24.json notes it. |

### Psychological trauma (pp. 20 to 21)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Psychological trauma: how to roleplay it, other considerations, risks of the job, note for players | 20 to 21 | Not app material | none | Advice only; no mechanic. |

### New talents (p. 22)
All seven: the builder offers them with requirements checked (build.py line 201 adds them to the talent list; rules.js talentReq handles "X 10+ and Y 4+"), and each is a rules entry `tal-c24-<id>` (build.py line 81). None is in talentfx.js TALENT_FX, so the roll dialogs never mention them.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| New talents add to Core's (pp. 148 to 165), open to any character unless stated | 22 | Automated | builder talentPool (builder.js line 671, TALENTS from build.py line 201); GM page pickers read DATA section "talents" (develop.js line 352, support.js line 360, player.js lines 395 and 456) | Requirements checked in the builder, flagged not blocked elsewhere (rules.js talentReq). |
| Controlled Force (Control 10+, Security 4+): a Deadly attack adds no Threat while the pool holds more Threat than there are player characters | 22 | Reference | c24 talents `controlled-force` | TALENT_FX already has a `deadlyFree` effect; this needs it with the pool condition. Small. |
| Emergency Response (Control 10+, Command 3+): at the start of a scene, d20 at or under the GM's Threat gives 2 Momentum | 22 | Reference | c24 `emergency-response` | No scene-start prompt. Would sit beside Menacing's scene-entry hook (npcrules.js npcArrivals). |
| Friends in Low Places (Presence 10+, Security 3+): once a session, add 2 Threat to reveal a shady contact | 22 | Reference | c24 `friends-in-low-places` | Story effect; only the Threat and once-a-session could be tracked. |
| Gunship Diplomacy (Presence 10+, Command 4+): talking down an enemy for a ceasefire, first bought d20 free if they have casualties or a Breach | 22 | Reference | c24 `gunship-diplomacy` | Fits TALENT_FX `free` with a "w" condition. |
| Measured Strike (Control 10+, Security 4+): after Aim, a successful attack may take -2 Severity to add a complication; ship attacks on a targeted system, -2 damage for a system complication | 22 | Reference | c24 `measured-strike` | The app has Aim (positions.js) and system targeting (shipfire.js line 64); no option to trade damage for a complication. |
| Tactical Maneuvers (Conn 3+, Security 3+): a position trait costs 1 Momentum, not 2; while you have one, +1 Severity on your next attack or +1 Protection; ships: +1 Damage on the next attack or +1 Resistance | 22 | Reference | c24 `tactical-maneuvers` | Needs Create Trait (sheet row 94 Alter Trait, row 113 Create Trait at stations) to hook into. |
| Throw Out the Manual (Daring 10+, Engineering 3+): on an Engineering task, add 1 Threat to use Daring; +2 Momentum on success, +1 complication on failure | 22 | Reference | c24 `throw-out-the-manual` | Same pattern as Percussive Maintenance's TALENT_FX entry (talentfx.js line 92: Engineering rolled with Daring, +1 Threat), plus a bonus on success and the extra complication on failure. Small. |

### New starship talents (p. 23)
All six are rules entries `shiptal-c24-<id>` (build.py line 100) and ships.js shipTalentEntry finds their text by name. **The ship builder does not offer them**: spaceframe.js sfTalents (lines 5 to 8) keeps only the group "Starship talents", and SPACEFRAMES.talentReq (build.py line 106) has only Core requirements. A ship can get one only through a development arc (develop.js "shiptal", typed) or the ship's Notes.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| New starship talents usable at starship creation and afterwards | 23 | Missing | not in the ship builder (spaceframe.js sfTalents, lines 5 to 8); only a typed name through a development arc (develop.js "shiptal") | Small fix: let sfTalents take the group "Starship talents (24th Century)" too and add their requirements to SPACEFRAMES.talentReq (build.py line 106). Then the GM can tick them on a built ship. |
| Advanced Targeting Systems (Weapons 10+): Targeting Solution on two ships, one benefit each; Swift Action that turn without the +1 Difficulty if both attacks are on those ships | 23 | Reference | c24 shipTalents `advanced-targeting-systems` | The Fire dialog has Targeting Solution (shipfire.js line 64); no second target. |
| Astrometrics Lab (Sensors 10+): works as the Navigator and Sensor Operations stations; navigation extended tasks +1 Impact; difficult terrain costs 1 less (minimum 1) | 23 | Reference | c24 `astrometrics-lab` | Station seats (sheet row 106) and terrain (zone tracker) are not built. |
| Bio-Neural Computing (Computers 10+): tasks the ship's Computers assist may re-roll one d20; the task takes one interval less | 23 | Reference | c24 `bio-neural-computing` | The roller knows the assisting system (Advanced Sensor Suites uses it), so a re-roll reminder is a small add. |
| Enhanced Impulse Thrust (Engines 10+): with Reserve Power in Engines, the next Impulse moves up to two more zones | 23 | Reference | c24 `enhanced-impulse-thrust` | No zones in the app. |
| High-Gain Transceivers (Communications 10+): with Reserve Power in Communications, the next task it assists doubles the Momentum | 23 | Reference | c24 `high-gain-transceivers` | Reroute Power is tracked (rules.js rerouteOn, line 219), so this could be automated. |
| Regenerative Shielding (Structure 10+): Regenerate Shields needs no Reserve Power and is 1 easier; Piercing halves its Resistance (round up) instead of ignoring it | 23 | Reference | c24 `regenerative-shielding` | stations.js ACTIONS regen has `reserve: true`; rules.js shipHit ignores Resistance on Piercing (line 245). Both are one-line changes behind hasTalent. A ship-talent exception, not a Core change. |

## Chapter 2: Early 24th century, 2300 to 2359 (pp. 25 to 38)
Setting chapter. Read in full: no rules, stat blocks or game numbers.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| State of the Galaxy: new exploration, Treaty of Algeron, Bajoran Occupation, Narendra III and Khitomer, Federation-Cardassian Wars, in-world log sidebars (wormholes and others) | 26 to 30 | Not app material | none | History and fiction. The Treaty of Algeron's cloaking ban is setting, not a rule. |
| Technology: Federation (communications, isolinear computing, cybernetics, replicators, Soong's androids, warp speed), Klingon and Romulan advances; Cochrane warp scale comparison table | 31 to 33 | Not app material | none | The warp-scale table is setting data with no game use; the app has no warp-speed table (searched data and src). |
| Politics: Federation, Klingon Empire, Romulan Star Empire, Cardassian Union, Gorn Hegemony, Tholian Assembly, Ferengi Alliance; historical Starfleet profiles sidebar | 34 to 37 | Not app material | none | |

## Chapter 3: Exploration, 2360 to 2369 (pp. 39 to 56)
Setting chapter. Read in full: no rules, stat blocks or game numbers.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| State of the Galaxy: long-range exploration, the Enterprise-D, Q, old and new foes, Data's rights, Iconia, first Borg contact, Romulan brinksmanship, the defector, Cardassian cease-fire, Wolf 359, Klingon civil war, Cardassian withdrawal, Deep Space 9 and the wormhole; log sidebars | 40 to 47 | Not app material | none | History and fiction. |
| GM hook sidebars: the parasite conspiracy's homing beacon (p. 42), Spock's unification underground (p. 54) | 42, 54 | Not app material | none | Adventure seeds; no stats. |
| Technology: Federation starships and phaser arrays, holography and the EMH; Klingon Vor'cha; Romulan D'deridex and holography; Cardassian and Ferengi tech (the thought maker); Borg nanites, adaptive shields, transwarp conduits | 48 to 52 | Not app material | none | Description only: no item or weapon stats. The thought maker and Borg nanites have no game numbers here. |
| Politics: Federation, Klingon Empire, Romulan Star Empire, Cardassian Union, Borg Collective, minor polities | 53 to 55 | Not app material | none | |

## Chapter 4: Rising tensions and the Dominion War, 2370 to 2375 (pp. 57 to 72)
Setting chapter. Read in full: no rules, stat blocks or game numbers.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| State of the Galaxy: Cardassia and the Dominion War, Borg and temporal incidents (DTI, Temporal Cold War), Voyager in the Delta Quadrant, destruction and reconstruction (Frankenstein fleet, member-world fleets, Shinzon); log sidebars | 58 to 64 | Not app material | none | History and fiction. |
| Technology: starship design and propulsion (warp field repeaters, adjustable nacelles, quantum slipstream, protostar drive, Borg transwarp coils), weapons (quantum and transphasic torpedoes), the EMH, Klingon propulsion, Romulan improved cloak and thalaron weapons, Breen energy dampener, Jem'Hadar armour that defeats forcefields | 65 to 67 | Not app material | none | Description only, no game numbers. The Breen dampener and the improved cloak (fires while cloaked) have no rules here; any stats would be in another book (not checked). |
| Politics: Federation, Klingon Empire, Romulan Star Empire, minor polities (Bajor, Breen, Cardassia, Ferengi); speech and log sidebars | 68 to 71 | Not app material | none | |

## Chapter 5: Post-war, 2376 to 2399 (pp. 73 to 88)
Setting chapter. Read in full: no rules, stat blocks or game numbers.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| State of the Galaxy: echoes of the Dominion War, California-class second contact and the Pakleds, Nova Fleet, the Anaximander and the multiversal rift, Delta Quadrant (the Diviner, Protostar, the Loom), the Romulan collapse, the synth attack on Mars and its aftermath, the Zhat Vash and the new synths, Spock's last mission, "Beyond the 24th century" (2401 events) | 74 to 79 | Not app material | none | History and fiction. |
| Technology: AI, holograms, autonomous ships, synthetics, quantum slipstream, proto-drive, quantum tunnelling, red matter, the Borg Artifact Research Institute, ablative generators sidebar, Coppelius (fractal neuronic cloning, golems, synaptic fusion, orchids), Vau N'Akat living construct | 80 to 83 | Not app material | none | Description only, no game numbers. |
| Politics: Federation, Klingon Empire, Orion Syndicate, Romulan Free State, Pakleds, Drookmani, Vau N'Akat, the Loom, Fenris Rangers; captain profiles and joke sidebars | 84 to 87 | Not app material | none | The Fenris Rangers tie to the Vigilante career (p. 12), already built. |

## Chapter 6: Playing the 24th century (pp. 89 to 110)
Player advice for each era, sample traits, focuses and values, and how roles shifted. No new rules: the roles section changes nothing in Core's role benefits (Core pp. 135 to 139). The sample lists are book text: never copy them into the app (rule 1); the owner's choice for Core's lists (sheet rows 5 and 7: page buttons to Core pp. 96 and 94) is the model.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Characters in 2300 to 2359: the Federation, Klingons and Romulans in this era; questions for any character and for Cardassian, Ferengi and Orion characters | 90 to 91 | Not app material | none | Roleplay prompts. |
| Sample traits, focuses and values, 2300 to 2359 | 92 | Missing | none; the builder's suggestions are Core's (LP.sampleValues, 8 values; per-step focus hints) | A page button in the builder's value, focus and trait boxes (like sheet rows 5 and 7) would cover it, shown when the campaign year falls in this era. |
| Characters in 2360 to 2369: era overview and questions (Ferengi, Orion) | 93 to 95 | Not app material | none | |
| Sample traits, focuses and values, 2360 to 2369 | 96 | Missing | none | As above. |
| Characters in 2370 to 2375: era overview and questions (Ferengi, Orion, Dominion characters) | 97 to 99 | Not app material | none | |
| Sample traits, focuses and values, 2370 to 2375 | 99 to 100 | Missing | none | As above. |
| Sidebar "A Different Quadrant": Delta Quadrant focuses and traits | 100 | Missing | none | Suggestions only. |
| Characters in 2376 to 2399: era overview, independent organizations (Fenris Rangers, Mariposas, Qowat Milat), Zhat Vash sidebar, questions (Ferengi, Orion, Cardassian) | 101 to 103 | Not app material | none | |
| Sample traits, focuses and values, 2376 to 2399 | 103 | Missing | none | As above. Several sample traits (Augment, Cyborg on p. 92, xB, Synthetic, Hologram) touch Core p. 114's Augment and Cyborg traits, already on HANDOFF's "small gaps" list. |
| Roles in the 24th century: how each Core role's emphasis shifted by era (CO, XO, Chief Engineer, Tactical and Security often combined, Science, Medical, Counselor, Expert, Intelligence Agent, Merchant, Operations Manager); sidebars on changing departments and on Klingon, Romulan, Cardassian, Ferengi and Orion roles | 104 to 109 | Not app material | none | Flavour only: no new role, no changed benefit. The app's 19 Core roles (LP.roles) stand. |

## Chapter 7: Gamemastering the 24th century (pp. 111 to 127)
GM advice for each era: themes, tones, styles of play, campaign structures, and a "What we know" sidebar. Read in full: no rules or game numbers.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Gamemastering 2300 to 2359: themes, tones, styles of play (long-term deployment, intrigue, new life), campaign structure (episodic, cinematic, serialized) | 112 to 115 | Not app material | none | Advice. |
| Gamemastering 2360 to 2369: themes, tones, styles (diplomatic, political), structures | 116 to 119 | Not app material | none | Advice. |
| Gamemastering 2370 to 2375: themes, tones, styles (far from home, war), structures | 120 to 123 | Not app material | none | Advice. The war style suggests maps and miniatures: a nod to the zone tracker (a later project), no rule. |
| Gamemastering 2376 to 2399: themes, tones, styles (close to home, slice of life), structures | 124 to 127 | Not app material | none | Advice. |

## Front and back matter
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Inside covers: uniform progression art; credits; contents | PDF 2 to 5 | Not app material | none | No printed page numbers. |
| Index and acknowledgements | 128 | Not app material | none | |
| Prime and Mirror Universe timelines (inside back cover) | 130 to 131 (by the offset; no printed number) | Not app material | none | The timeline puts the occupation of Bajor at 2328; pp. 14 and 28 say 2319. The app's Occupation of Bajor event uses 2319 (the event's own page), which is right for a rules page. |

## Summary
Counts (rows above): Automated 28, Tracked 0, Reminder 0, Reference 13, Missing 8, Differs 1, Not app material 28. Total 78.

- Everything the book adds to character creation is built and matches the book: the 4 homeworlds, Vigilante, all 14 historical events (numbers checked one by one), plus the GM's campaign switches.
- The 7 talents and 6 starship talents are text only (Reference): pickable for characters, **not pickable in the ship builder**, and none has a roll-dialog entry.
- The rest of the book (chapters 2 to 7, about 100 pages) is setting, player advice and GM advice: no stat blocks, gear, NPCs, ships, new actions or Momentum and Threat spends.
- Not checked: the inside-cover uniform art (images only); whether other books (Technical Manual, Allies and Adversaries) give stats for tech this book only describes (improved cloak, Breen dampener, quantum slipstream).

## Top gaps
Only 9 rows are Missing or Differs (5 of them are the same kind: era sample lists). All are listed, ranked; the last four are the most useful Reference rows, marked as such.
1. **Ship builder leaves out the guide's 6 starship talents** (Missing, p. 23). A ship built from a spaceframe can't take them. Small fix in spaceframe.js sfTalents and build.py talentReq.
2. **GM-made homeworld environments** (Missing, p. 9): value, +1 to one of two attributes, +1 to one of three departments. Useful for any campaign's own worlds.
3. **GM-made historical events** (Missing, p. 13): +1 attribute, +1 department, a focus. Useful for any era.
4. **Era sample traits, focuses and values** (Missing, pp. 92, 96, 99 to 100, 103; 5 rows): page buttons, as decided for Core (sheet rows 5 and 7). No copying (rule 1).
5. **Career events page link says p. 12; it is p. 13** (Differs). One number.
6. Throw Out the Manual, Controlled Force, Gunship Diplomacy in the roll dialog (Reference): each copies an existing TALENT_FX pattern (Percussive Maintenance, Killer's Instinct, free dice).
7. Regenerative Shielding, High-Gain Transceivers, Bio-Neural Computing (Reference): the hooks exist (stations.js regen `reserve`, rules.js line 245 Piercing, rules.js rerouteOn, the roller's assisting system).
8. Emergency Response (Reference): a d20 against Threat at each scene start, 2 Momentum on a hit.
9. Measured Strike and Tactical Maneuvers (Reference): need a "trade damage for a complication" option after Aim, and a cheaper position trait.
10. Advanced Targeting Systems (Reference): Targeting Solution on two ships.

## Touches today's decisions
- **Row 10** (starting gear by role and rank; military careers get type-2 or disruptor): Vigilante (p. 12) is a new career; decide whether it counts as military.
- **Rows 5 and 7** (page buttons to Core's sample values and focuses): the guide has era lists on pp. 92, 96, 99 to 100 and 103; the same buttons could pick the era from the campaign year.
- **Row 94** (Alter Trait from the phone, 2 Momentum): Tactical Maneuvers makes a position trait cost 1 Momentum and adds +1 Severity or +1 Protection while it lasts.
- **Row 113** (Create Trait at every station): Tactical Maneuvers' ship version (+1 Damage or +1 Resistance) hangs off a position trait made at the helm; Measured Strike adds a system complication when Tactical targets a system.
- **Row 106** (station seats): Astrometrics Lab counts as the Navigator and Sensor Operations stations.
- **Row 28** (Improved Reaction Control System terrain reminder): Astrometrics Lab gives the same -1 terrain cost (minimum 1); one reminder can serve both.
- **Rows 78 to 84 and 96 to 98** (zone tracker, later): Enhanced Impulse Thrust (+2 zones on Impulse with power in Engines) and Astrometrics Lab's terrain both wait on it.
- **Rows 63 and 147** (long-term tracks, challenge tracker upgrades): Astrometrics Lab gives +1 Impact on navigation extended tasks; Bio-Neural Computing cuts one interval (tracker.js already has intervals and Impact).
- **Row 60** (Dangerous scene setting at scene start): Emergency Response also fires at scene start; same hook.
- **Rows 68 to 75** (Social request mode): Gunship Diplomacy (talking an enemy into a ceasefire, first bought d20 free after casualties or a Breach) fits there.
- **Row 184** (Cloaking Device): no change. The guide only describes cloaks as setting (Federation ban by the Treaty of Algeron, pp. 13 and 27; the Defiant's Romulan cloak, p. 70; a Romulan cloak that can fire, p. 67, with no rules).
- **Row 166** (NPC special rules principle) and **row 44** (Requisition dialog): nothing new. The guide has no NPC, creature or ship stat blocks and no gear.
- **Row 11** (role reminders): the guide's roles chapter (pp. 104 to 109) changes no role benefit; nothing to add.

## Changes to Core rules
None. No row is CHANGES CORE: the guide adds options and never rewrites a Core rule for everyone.
Three talents set a Core rule aside for their holder only (normal talent behaviour, listed so nobody builds them as general rules):
- Regenerative Shielding (p. 23): Piercing halves this ship's Resistance (round up) instead of ignoring it.
- Advanced Targeting Systems (p. 23): no +1 Difficulty for Swift Action when both attacks target the two Targeting Solution ships.
- Tactical Maneuvers (p. 22): a position trait costs 1 Momentum, not 2.
Also: the historical career events differ from Core's on purpose (chosen not rolled, a choice of attribute and department); the app already follows that.
