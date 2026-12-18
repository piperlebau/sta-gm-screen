# Allies and Adversaries coverage (2026-12-10)
Refreshed 2026-12-18: 4 of 141 Missing/Differs rows now built (the NPC maker's Borg, Gorn and Tholian numbers, and The Shroud on rolls). None of the 79 stat blocks is in the data yet. Each changed row's note starts **Refreshed 12-18**.

What the app does with each rule, option and stat block in the Star Trek Adventures 2e **Allies and Adversaries Sourcebook** (STA2e-Allies-and-Adversaries.pdf, 136 PDF pages; **printed page = PDF page - 4**; all pages below are printed pages). Read in full, cover to index (printed pp. 1 to 129; PDF 1 to 3 and 134 to 136 are art), by one checker (Claude Opus 5.5) with `pdftotext -raw` page by page. Each "Where in the app" was checked in the code or data named (file and line), not by keyword alone. Same columns and statuses as docs/core-coverage.md: Automated = the app works it out; Tracked = it records the state; Reminder = it points it out; Reference = only a rules entry or guide; Missing; Differs = done, but not as the book says; Not app material.

Today's build decisions were read from the sheet (columns F and G, rows 5 to 198, read-only) and the CHANGELOG entries of 2026-12-09 and 2026-12-10. Nothing in the repo was changed except this file.

| Section | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Front matter | 1 to 6 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| Ch. 1 Supplemental game mechanics | 7 to 33 | 7 | 3 | 0 | 4 | 28 | 0 | 7 | 49 |
| Ch. 2 species and common faction rules | 36 to 93 | 18 | 0 | 0 | 0 | 27 | 0 | 3 | 48 |
| Ch. 2 stat blocks (67 NPCs, 3 sidebars) | 38 to 105 | 0 | 0 | 0 | 0 | 67 | 0 | 3 | 70 |
| Ch. 3 Creatures (11 creatures) | 107 to 117 | 0 | 0 | 0 | 0 | 13 | 0 | 1 | 14 |
| Ch. 4 Creating creatures (1 example) | 119 to 129 | 4 | 0 | 0 | 0 | 2 | 0 | 3 | 9 |
| **All** | | **29** | **3** | **0** | **4** | **137** | **0** | **18** | **191** |

"Automated" includes 9 rows marked "Automated, see notes" (partly done, or done another way). The 79 stat blocks are all Missing: none of this book's NPCs or creatures is in data/. Inside their Notes, 227 rule mentions are tagged [M] (has a mechanic) and 19 [S] (story only); 58 mentions name a rule the app already applies by name ("app hook").
## Introduction and front matter (pp. 1 to 6)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Contents, introduction, supplement structure, eras, non-Starfleet campaigns | 1 to 5 | Not app material | none | Setting and advice. Cover, endpapers and back cover (PDF 1 to 3, 134 to 136) are art only. |

## Chapter 1: Supplemental game mechanics (pp. 7 to 33)
Short names: roster = src/roster.js, push = src/push.js, npcgen = src/npcgen.js, npcRules = rules.js:1112.

### Defining NPCs (pp. 8 to 17)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Three dispositions: ally, adversary, bystander | 8 to 9 | Tracked | roster.js npcBtns Ally/Adversary button (c.ally), play.js sideOf | Bystander has no flag; it changes nothing mechanical. |
| Incidental NPCs: a fourth category below Minor (no stats, a role trait, rolls from an NPC quality with a focus, Defeated at once by any attack or hazard, never avoids) | 9 | Missing | roster kinds are minor / notable / major only | A Minor card covers the "Defeated at once" part, but there is no quality-based roll. New category, not a change to Core. |
| NPC quality table: Poor (7, 0) added below Basic to Exceptional | 9, 13 | Missing | ships.js:255 CREWQ has Basic to Exceptional only (NPC ships) | p. 13 says ships use "the same table", so Poor could also be a ship crew quality. An addition, not a change. |
| Minor NPCs: two traits, no values, no focuses, no Personal Threat, Defeated by any Injury | 10 | Automated | roster.js hitDlg (Minor gets only "Defeated"); npcgen | Same as Core p. 346. |
| Reinforcements: Minor 1 Threat each, Notable 2; tell the players first | 10 to 11 | Automated | push.js:402 reinforcement rows open the NPC picker; roster.js:706 ships cost Scale | Same as Core p. 265. Not checked whether the picker offers Major NPCs (see next-but-one row). |
| Notable NPCs: two traits, one value, 2 or 3 focuses, Personal Threat 3, avoid once a scene | 11 | Automated | roster.js hitDlg / applyHit (c.avoided) | Same as Core p. 346. |
| NPC squads (optional): Minor NPCs in one zone act as one, one turn, the leader rolls and the rest assist; those dice don't count toward the limits; the squad may buy only one die; +1 Severity (or +1 Impact) per two members; a hit Defeats one member, 2 Momentum (1 with Area) per extra member; a complication hits all or one member is dropped | 11 | Missing | roster.js:78 groupCards shows Minor NPCs from one entry as one card with a tick per member, but each still rolls, takes turns and is hit alone | **CHANGES CORE** (optional rule): squad assist dice sit outside the usual dice limits, and a squad may buy only one extra die. Mechanic. |
| Interpose: 1 Threat, a squad takes an attack aimed at an ally within Reach | 11 | Missing | Threat spend dialog (push.js) has no such row | New Threat spend. |
| Major NPCs: 2+ traits, 2 to 4 values, up to 6 focuses, Personal Threat 6 + 1 per value, avoid any number of times | 12 | Automated | npcgen; roster hitDlg | Same as Core p. 349. |
| A Major NPC can't be bought as reinforcements; a surprise arrival is a Reveal (4 Threat) | 12 | Reference | Reveal 4 is in the Threat spend dialog (sheet G129) | Not checked whether the reinforcement picker blocks Major NPCs. Core p. 265 lists only Minor and Notable costs, so this agrees with Core. |
| NPC values: 3 Threat for a Determination benefit; a hindering value gives a complication and +3 Personal Threat | 12 | Automated | npcrules.js npcValueDlg; rules.js NPC_VALUE | Same as Core p. 346. |
| Learning an NPC's value: Insight + Command, Difficulty 1; more with Obtain Information | 12 | Missing | none (a plain roll in the roller) | New guidance with a number. |
| NPC Directives: one value shared by a whole faction; Notable and Major members use it like their own value | 12 | Missing | state.directives is the players' mission list (play.js:209 to 233); npcValueDlg reads c.values only | New. |
| Roles NPCs play (Antagonist, Interference, Resource, Opportunistic, Helper, Patron, Wedge) and connections to the crew | 13 to 15 | Not app material | none | Advice. |
| NPCs aboard starships: a Notable or Major NPC commanding an NPC ship takes one of its turns as a character, with talents, rules and values | 13 | Missing | NPC ships roll Crew Quality numbers (ships.js:320, shipfire.js); a ship's turns count by Scale | No way to name an NPC as the ship's commander. Not checked whether the roller can pair an NPC character with an NPC ship's system by hand. |
| Durable: a Minor NPC may spend Threat to Avoid Injury | 16 | Missing | roster.js hitDlg: Minor gets only "Defeated"; npcRules has no Durable | **CHANGES CORE** for holders: Core p. 346 says Minor NPCs can't avoid. Mechanic. The book sets no limit (not once a scene). Used by 5 stat blocks. |
| Martial Artist: unarmed attacks gain Intense | 16 | Missing | none; attack.js:307 reads Intense from the attack's qualities, so writing Intense on the stat block's Unarmed Strike works today | Mechanic (cheap to automate). |
| Mind-Shielded: immune to Telepathy, Empathy and Telepathic Projection | 16 | Missing | talentfx.js Telepathy / Empathy rows are reminders | Mechanic (a note or block in the roll dialog). |
| Spined: a failed melee attack against it gives the attacker a Stun Injury, Severity 1 | 16 | Missing | none | Mechanic. |
| Swarm X: Defeated after X Injuries, not the first | 16 | Missing | rules.js:1159 Massive is fixed at 3 Injuries (injuryDefeats) | Mechanic; the Massive code would take a number. |
| Tough: +2 Personal Threat, even for a Minor NPC | 16 | Missing | npcRules has no Tough; Personal Threat is a stat-block number | **CHANGES CORE** for Minor holders: Core gives Minor NPCs no Personal Threat. Mechanic, but every stat block here already counts it. Name clash: the Core PC talent Tough adds Stress. |
| Swimming: no swim anatomy moves one zone per minor action; environment suit: water is difficult terrain (1 Momentum calm water); open-water zone is a 5 m cube | 17 | Missing | no zones (zone tracker is a later project, sheet row 78) | Mechanic, needs zones. |
| Drowning: each task underwater while holding breath gives a Stun Injury, Severity 1, +1 each further turn; resets on a breath; once Defeated, the next is Deadly | 17 | Missing | none (data/conflict.json has falling only) | Mechanic; a per-character counter could do it. |
| Vertical movement: a zone in the air is a 5 m cube; each floor is a zone | 17 | Missing | no zones | Needs zones. |
| Falling Injury (optional): Deadly, Severity half the metres fallen rounded up (about 3 m a floor); Avoiding means breaking the fall | 17 | Reference | data/conflict.json:65 has Core's falling (p. 287) | **CHANGES CORE**: Core's injuring fall (p. 287) can't be avoided and has no Severity; this gives a formula and lets it be avoided. |

### NPCs as allies (pp. 18 to 20)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Just being there: an allied NPC works like a trait, no rolls | 18 | Not app material | none | GM ruling. |
| Superiors and VIPs: always Notable or Major; may add one of their values to the mission's Directives; working with the crew, may save to and spend from the Momentum pool | 18 to 19 | Tracked | play.js Directives (GM types any Directive); Ally button sends leftover Momentum to the pool (roster.js:285) | No "use this NPC's value as a Directive" button; spending the pool "with the players' agreement" is by hand. |
| Subordinates and followers: treat as supporting characters (Core p. 144), share group Momentum | 19 | Tracked | Ally button (c.ally); support.js | Uncontrolled supporting characters are a core-coverage "bigger piece". |
| Background crew: assumed present, or a trait like Personnel Support (Core p. 240) | 19 | Reference | none; sheet row 37 decided a "Bring a team" button (not built) | Ties to row 37. |
| Allied NPCs vs supporting characters (sidebar) | 20 | Not app material | none | Advice. |

### Encounters (pp. 21 to 30)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Action economy: a fair fight has equal turns; 3 Minor = 2 PCs, 1 Notable = 1, 1 Major = 2; Security 4 or 5 counts one more | 21 | Missing | gm.json "npc-escalation" gives ship balance by Scale only | Could be a small encounter counter. |
| Sample NPC groups for five PCs | 22 | Not app material | none | Examples (a list from the book; not copied). |
| Tougher than they look: a trait, or a complication or Threat spend that adds one, lets a Minor NPC Avoid Injury | 22 | Missing | roster.js hitDlg hard-codes Minor as Defeated | **CHANGES CORE** (optional): bends p. 346 so a Minor NPC can avoid. Same hook as Durable. |
| Withdrawing NPCs; optional: retreating NPCs add Threat, reinforcements in reverse | 23 | Missing | none | The book gives no amount. |
| Personal transporters (32nd century): set a destination as a major action, Control + Science, Difficulty 0 (more if far or unseen); go now or later as a minor action; wait two turns between uses. Blockers as traits | 23 | Missing | data/gear.json has no personal transporter | New gear (Requisition dialog). |
| Unfair fights; every fight is a story | 24 | Not app material | none | Advice. |
| Objective actions: an objective of 3 rounds at most; one real attempt per round on a single extended task; several small ones of 6 to 8 progress; optional: each Breakthrough adds 2 Threat | 24 | Missing | tracker.js marks breakthroughs (lines 89 to 133) but adds no Threat and doesn't limit attempts | The 2 Threat per Breakthrough is the mechanic. |
| Silent running scenes: track the enemy's awareness with an extended consequence | 24 | Not app material | consequence tracks exist (tracker.js) | Advice using an existing tool. |
| Survive and exfiltrate; the battlefield (cover, hazards, interactive objects, height) | 25 | Not app material | none | Advice. |
| Random encounter NPC tables (d20, by century; two tables) | 26 | Missing | none | GM rolls on it. Print error: the two titles are swapped (the "22nd to 24th" title sits over the 25th to 32nd columns). |
| Random encounter hooks: planetary (d20) | 27 to 28 | Missing | none | GM rolls on it. Story text: a page button rather than a copy (rule 1). |
| Random encounter hooks: space (d20) | 28 to 29 | Missing | none | As above. |
| Out of Threat: Rally, an NPC leader's Presence + Command at Difficulty 0, every success goes to Threat | 30 | Automated, see notes | roller.js:619 to 622: any NPC roll offers "Add N to Threat" | No named NPC Rally (stations.js:56 Rally is the ship's Command action, for Momentum). |
| Out of Threat: hindering NPC values or Directives, suppressive fire, threats to surrender | 30 | Reference | npcValueDlg | p. 30 says a hindering value "generates 3 Threat"; p. 12 and Core say +3 Personal Threat. Loose wording, not a change. |
| Non-lethal weapons: 2 Threat (a complication) reveals the foes carry Stun weapons | 30 | Missing | Threat spend dialog has no such row | New Threat spend. |

### Quick NPCs (pp. 31 to 33)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Temperament: four ready attribute arrays | 32 | Missing | npcgen genPerson uses Core's Minor array (same total, 48) | A maker option. |
| Role: six ready department arrays | 32 | Missing | npcgen department tables (same total, 6) | A maker option. |
| Finishing details: species (+1 to three attributes, trait, ability optional), a job trait, gear | 33 | Automated, see notes | npcgen picks species, bonuses and job trait | Equivalent in the maker. |
| Upgrading a quick NPC: add a special rule, or make it Notable (3 Personal Threat, a value, 2 or 3 focuses, +1 to two attributes and two departments) | 33 | Missing | the maker builds Notables from Core's recipe instead | A maker option. |

### Name clashes to know before automating (the new rules from p. 16 are in the rows above)
- **Brute Force**: Dominion version (p. 52, Intense unarmed strike that may be Deadly) and Nausicaan version (p. 74, a re-roll, bonus Momentum, +1 Protection vs Stun).
- **Sturdy**: Core creature rule (p. 352, can't be knocked prone), Tellarite ability (1 Stress), and Commodore Pardo's NPC version (p. 99, 1 Threat to ignore a physical complication).
- **Threatening**: Core NPC rule (p. 349, a re-roll when buying dice with Threat) and the Itronok's (p. 109, +3 Personal Threat; the Tardigrade calls the same thing "Deadly").
- **Tough**: Core PC talent (+2 Stress) and this book's NPC rule (+2 Personal Threat).
- **Bodyguard**: three wordings (Jem'Hadar Guard p. 53, Mercenary p. 66, Reman p. 89) plus Starfleet "Security" (p. 97).
- PC talents reused by NPCs with Threat in place of Stress or Momentum: Dauntless, Extra Effort, Calm and Logical, Walking Encyclopedia, Back-Up Plans, Follow My Lead, Faith of the Heart, That Wasn't Me. talentfx.js matches by name, so an NPC holding one would be shown the PC wording and cost.

## Chapter 2: Allies and adversaries (pp. 35 to 105)
Every stat block below is **Missing**: no Allies and Adversaries NPC is in data/ (checked by name in npcs.json, npcs_quickstart.json and the three homemade files). Where a homemade NPC of the same kind exists it is named; it is not the book's stat block.

Notes key: **[M]** the rule has a mechanic (the owner's principle, sheet row 166: build it); **[S]** story only (stays text). "App hook" means a rule of the same name that the app already applies when it is on an NPC's special list: npcRules (rules.js:1112: Menacing X, Initiative X, Massive, Immune to Pain, Resilient, Fast Recovery, Invulnerable, Natural Protection X, Incorporeal, Hyper-Agile, Multi-Limbed, Intensive Training, Extraordinary X) or talentfx.js (Warrior's Spirit, Killer's Instinct, Greed Is Eternal, Wary, Ambush Tactics, Defuse the Tension, Cultural Flexibility, Constantly Watching; assisting: Voice of Authority, Pack Tactics, Call Out Targets, Insightful Guidance, Never Place Friendship Above Profit; on the other side: Guile and Cunning, which the fresh check says doesn't show for NPCs).

### Faction species abilities (one row per species block)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Borg: any three attributes +1; Borg trait; always mixed with their former species | 36 | Automated, see notes | npcgen.js:198 homemade Borg (+1 Fitness, Control, Reason) | The maker's guess predates the book: the book lets the GM pick any three. **Refreshed 12-18:** Fixed 12-10: the maker's Borg takes "any" (src/npcgen.js:201 to 207) and gives the role's three highest attributes, saying the GM may pick any three (src/npcgen.js:1146 to 1153). |
| Breen: +1 Control, Fitness, Insight; trait | 41 | Automated | species_a.json Breen (p. 22 of the Species Sourcebook), same numbers | |
| Cardassian: +1 Control, Presence, Reason; trait | 46 | Automated | species_core.json | Same as Core. |
| Changeling, Vorta, Jem'Hadar: attributes and traits | 51 to 52 | Automated | species_a.json (Changeling, Jem'Hadar), species_b.json (Vorta), same numbers | |
| Ferengi: +1 Control, Insight, Presence; trait | 56 | Automated | species_core.json | Same as Core. |
| Gorn: +1 Daring, Fitness, Reason; trait | 60 | Automated | npcgen.js:62 homemade Gorn: +1 Fitness, Daring, **Presence** | The book now gives Gorn numbers; the maker's homemade guess has Presence where the book has Reason. **Refreshed 12-18:** Fixed 12-10: src/npcgen.js:63 to 69 now gives Daring, Fitness, Reason (from Allies and Adversaries). |
| Independents: Minor and Notable NPCs shown as Human with no species bonus; add Human's or another species' | 65 | Not app material | none | A note on how to read those stat blocks. |
| Klingon: +1 Daring, Fitness, Presence; trait | 76 | Automated | species_core.json | Same as Core. |
| Orion: +1 Daring, Fitness, Presence; trait | 80 | Automated | species_core.json | Same as Core. |
| Blue Orion (House Azure): +1 Control, Fitness, Presence; Blue Orion trait as well as Orion; to convert: Daring -1, Control +1 | 81 | Missing | no Blue Orion in species data or the maker | New species variant. |
| Romulan: +1 Control, Fitness, Reason; trait | 87 | Automated | species_core.json | Same as Core. |
| Reman: +1 Daring, Fitness, Insight; trait | 87 | Automated | species_b.json Reman, same numbers | |
| Tholian: +1 Control, Daring, Fitness; trait | 92 | Automated | npcgen.js:155 homemade Tholian: +1 Control, **Reason**, Fitness | Maker guess differs from the book. **Refreshed 12-18:** Fixed 12-10: src/npcgen.js:157 to 163 now gives Control, Daring, Fitness. |
| Federation: Minor and Notable NPCs shown as Human with no species bonus | 96 | Not app material | none | As Independents. |

### Common faction special rules (defined once, used by the stat blocks below)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Adaptive Shielding (Borg): each drone Injured by an energy weapon type rolls d20 per drone already Defeated by it; at or under 3 x that number, all drones here become immune to it | 37 | Missing | none | [M]. |
| Assimilation (Borg): a character who would die of the Injury becomes a drone; once treated, 1 Threat each scene to hold off until cured (Control + Medicine, Difficulty 4) | 37 | Missing | none | [M]. |
| Exoplating (Borg): Protection can take an Injury's Severity to 0 | 37 | Missing | roster.js:403 hitSev floors Severity at 1 | **CHANGES CORE** for holders: Core p. 292 says Protection leaves at least Severity 1. [M]. |
| Threat Protocols (Borg): 1 Threat a scene lets drones act hostile; free once any drone is attacked | 37 | Missing | none | [M]. |
| Contained Form (Breen): re-roll one d20 on Control tasks; Protection 1 (included) | 42 | Missing | none | [M]. |
| Chilling (weapon quality, Breen): a target hit can't Keep the Initiative until the round ends | 42 | Missing | terms.js QUALITY "Slowing" does the same for ships only | [M] New personal weapon quality. |
| Breen Imperium (32nd century): tricom badge, personal transporter, suit works as an environment suit; Soldiers switch pistol to rifle as a Prepare for 1 Threat (in place of Escalation); Elite Guard disruptor staff | 42 | Missing | none | [M] Era variant of the Breen stat blocks; new weapon profile. |
| Healthy Suspicions (Cardassian NPC): first bought d20 free when telling if someone lies | 46 | Missing | no talentfx entry (Core's NPC version is text too) | [M]. Differs from the Core PC species ability of the same name. |
| Loyal (Cardassian): re-roll the assist die when helping a superior | 46 | Missing | none | [M]. |
| Morphogenic Matrix (Founder): 1 Threat minor action once a turn for a Potency 2 form trait; finding a hidden Changeling is Difficulty 5; Protection 2; can't be read by telepaths | 52 | Missing | none | [M]. |
| Brute Force (Dominion): unarmed strike gains Intense and may be Deadly | 52 | Missing | Core Jem'Hadar data already print it in the attack (sheet G180) | [M], works as data. |
| The Shroud (Jem'Hadar): 1 Threat minor action, +3 Difficulty to observe or target it, ends on attacking; lost without ketracel-white | 52 | Automated, see notes | none | [M]. Same as Core's Jem'Hadar rule (sheet row 180 says automate). **Refreshed 12-18:** Built 12-17: with a shrouded NPC in the scene, the GM roller and Ask to roll offer The Shroud as a tick, +3 Difficulty (src/talentfx.js:175 to 179, :218 hiders; src/roller.js:314; src/push.js:52 to 55). The 1 Threat to raise it, its end on attacking, and ketracel-white are by hand. |
| Victory Is Life (Jem'Hadar First and subordinates): +1 Threat on inflicting an Injury or reaching an objective | 52 | Missing | none | [M]. Same as Core. |
| In the Name of the Founders (Founder or Vorta): roll 2d20 on Direct or Assist to Dominion servants | 52 | Missing | none | [M]. Same as Core. |
| Greed Is Eternal (Ferengi): 1 Threat re-rolls the pool in a profitable negotiation | 57 | Automated | talentfx.js:57 | App hook. |
| Never Place Friendship Above Profit (Ferengi): 1 Threat ignores a complication's ill effects when assisting | 57 | Automated | talentfx.js:158 (assist role) | App hook. |
| Atavistic Dread (Gorn): complication range +2 for others within Close range | 61 | Missing | none | [M]. |
| Cold-Blooded (Gorn): +1 Difficulty in extreme cold; Protection 0 against cold | 61 | Missing | none | [M]. |
| Driven to Dominance (Gorn): a complication on its attack gives another Gorn within Close a Deadly 3 Injury | 61 | Missing | none | [M]. |
| Genetic Chameleon (Gorn): immune to telepathy; sensors can't find its life signs | 61 | Missing | none | [M] (as Mind-Shielded, plus a sensor block). |
| Persistent (weapon quality, Gorn): 1 to 3 Momentum on a hit; the target takes half the Severity again at each round's end for that many rounds (avoidable) | 61 | Missing | shipfire.js:751 Persistent works for ship weapons only | [M] New personal weapon quality (Core's Persistent is a ship and hazard quality). |
| Reproductive Venom (Gorn): a hit also gives the trait Implanted with Gorn Eggs | 61 | Missing | none | [M] Adds a trait; the outcome is story. |
| Thick Hide (Gorn): Protection can take Severity to 0; +1 Protection vs Stun | 61 | Missing | roster.js:403 hitSev floors Severity at 1 | **CHANGES CORE** for holders, as Exoplating. [M]. Stun-only Protection exists for crew (roster.js:396 speciesProtection), not NPCs. |
| Killer's Instinct (Klingon): their Deadly attacks cost no Threat; 1 Threat makes a Deadly attack on them +1 Difficulty | 76 | Automated | talentfx.js:58 and :171 | App hook. |
| Warrior's Spirit (Klingon) | 76 | Automated | talentfx.js:35 | App hook. Same as Core. |
| Orion Pheromones: 2 bonus Momentum persuading or commanding affected males; +1 complication range with affected females | 81 | Missing | talentfx.js:59 has "Pheromones", but its name key won't match "Orion Pheromones" | [M] Rename or alias to reuse. |
| Piratical Understanding (Orion): re-roll one d20 on locks and security; 1 Threat ignores complications there | 81 | Missing | none | [M]. |
| That Wasn't Me (Orion NPC): 2 Threat, a sincerity check is ignored and the asker believes them | 81 | Missing | talentfx.js:191 is the PC version (a scene-start reminder) | [M]. |
| Guile and Cunning (Romulan) | 87 | Automated, see notes | talentfx.js:173 ("foe" role) | App hook; the fresh check (sheet G172) says it never shows for NPCs: fix first. |
| Wary (Romulan) | 87 | Automated | talentfx.js:60 | App hook. |
| Born to the Darkness (Reman): ignores darkness traits; bright-light traits +1 Potency on them; Personal Threat +1 (Minor, Notable) or +2 (Major), included | 87 | Missing | none | **CHANGES CORE** for Minor holders: gives a Minor NPC Personal Threat. [M] Like Night Vision (sheet row 159) plus a Potency change. |
| Crystalline Telepathy (Tholian): talk to each other at a distance; force fields can block it | 93 | Not app material | none | [S]. |
| Radiation Burst (Tholian): a ranged Stun or Deadly 4 Intense attack | 93 | Missing | none | [M] Works as an attack in the data. |
| Vulnerable to Cold (Tholian): in a cold atmosphere without a suit, a Deadly 1 Injury at each round's end | 93 | Missing | none | [M]. |

### Stat blocks: Borg, Breen, Cardassian, Dominion (pp. 38 to 55)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Borg Tactical Drone (Minor) | 38 | Missing | homemade "Borg Drone" (npcs_homemade.json) is not this | Adaptive Shielding [M], Assimilation [M], Exoplating [M], Immune to Fear [M], Immune to Pain [M, app hook], Machine [M, sheet row 156], Night Vision [M, sheet row 159], Threat Protocols [M]. Escalation attacks: tubules, integrated weapons. |
| Borg Technical Drone (Minor) | 38 | Missing | as above | Same eight rules as the Tactical Drone. |
| Borg Medical Drone (Minor) | 39 | Missing | none | The eight Borg rules, plus Reclamation [M]: Reason + Medicine, Difficulty 0, major action on an Injured drone in Reach; it dies, Momentum goes to Threat. |
| Borg Adjunct Drone (Notable) | 39 | Missing | none | The eight Borg rules, plus Interlink Node [M]: other drones here may spend its Personal Threat and use its focuses. Print: "select two focuses" (left to the GM). |
| Borg Queen (Major) | 40 | Missing | homemade "The Borg Queen" (npcs_homemade3.json) is not this | Adaptive Shielding, Exoplating, Immune to Fear, Immune to Pain [app hook], Machine, Night Vision [all M]; Menacing 3 [M, app hook]; Override Threat Protocols [M]; Temptation of the Queen [M: first bought d20 free when tempting with Persuasion]; The One Who Is Many [M: 2 Threat to assist any Borg drone's or ship's task with Reason + Command; if she is Defeated, every Borg here is Defeated and Borg ships stop]. |
| Breen Soldier (Minor) | 43 | Missing | homemade "Breen Soldier" (npcs_homemade.json) is not this | Contained Form [M]; Durable [M]; Immune to Cold [M]; Intensive Training [M, app hook]. Cryogenic Grenade has Chilling. |
| Breen Elite Guard (Notable) | 43 | Missing | none | Contained Form [M]; Decisive Brutality [M: 1 bonus Momentum on hitting a foe not yet attacked this scene]; Immune to Cold [M]; Intensive Training [M, app hook]. |
| Thot Trakal (Major) | 44 | Missing | none | Ambush Tactics [M, app hook]; Call to Action [M: Prepare gives an ally a minor action; not built for PCs either]; Contained Form, Immune to Cold [M]; Intensive Training [app hook]; Tough [M, already in Personal Threat 10]. |
| Thot Gren (Major) | 45 | Missing | none | Back-Up Plans [M: +1 Threat when she or an ally fails; talentfx's PC version is crew-only]; Contained Form, Immune to Cold [M]; Intensive Training [app hook]; Precautions [M: once a scene, cancel an ally's Injury or her ship's breach; roster.js precBtn is offered for crew only]; Tough [M, in Personal Threat]. |
| Cardassian Bureaucrat (Minor) | 47 | Missing | none | Healthy Suspicions [M]; Loyal [M]. |
| Cardassian Exarch (Notable) | 48 | Missing | none | Defuse the Tension [M, app hook]; Healthy Suspicions, Loyal [M]; Voice of Authority [M, app hook]. |
| Obsidian Order Operative (Notable) | 49 | Missing | homemade "Obsidian Order Agent" is not this | Healthy Suspicions [M]; Concealed [M: starts hidden or disguised as any NPC, 1 Threat to bring in; the app's Reveal (veilToggle) costs nothing]; Contingency [M: once a scene, Threat = PCs in a zone, everyone there takes Deadly 5]; Convincing Escape [M: 1 Threat to fake death when killed]. |
| Gul Rusad (Major) | 50 | Missing | none | Healthy Suspicions, Loyal [M]; Calm and Logical [M: 1 Threat to ignore a mood trait; talentfx's PC version costs Stress]; The Ends Justify the Means [M: two benefits from one value spend]; State of the Art Arsenal [M: her people ignore the first complication with her weapons each scene; 1 Threat gives a disruptor Charge]. |
| Jem'Hadar Guard (Minor) | 53 | Missing | homemade "Jem'Hadar Second" is not this | Bodyguard [M: attacks on a VIP in its zone +1 Difficulty; 1 Threat to take the attack]; Brute Force [M, data]; The Shroud [M]; Durable [M]; Immune to Fear [M]; Immune to Pain [app hook]. Three traits on a Minor NPC. |
| Vorta Administrator (Notable) | 54 | Missing | homemade "Vorta Negotiator" is not this | In the Name of the Founders [M]; Overseer [M: 3 Threat, an Assist or Direct helps two allies, when its value or Directive helps]. |
| Founder (Major) | 55 | Missing | none | Brute Force [M]; Concealed [M]; Immune to Cold, Heat, Vacuum [M]; Immune to Pain [app hook]; Infiltrator [M: three more focuses each adventure]; In the Name of the Founders [M]; Menacing 3 only if it enters openly [M: the app's Menacing fires when a hidden NPC is revealed (npcrules.js npcArrivals), which this rule forbids]; Morphogenic Matrix [M]. |

### Stat blocks: Ferengi, Gorn, Independents (pp. 58 to 75)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Ferengi Privateer (Minor) | 58 | Missing | none | Never Place Friendship Above Profit [app hook]; You Can't Make a Deal If You're Dead [M: never makes Deadly attacks; first bought d20 free when dealing with a foe it beat or who outclasses it]. Armed with a phaser or an energy whip (GM picks). |
| FCA Liquidator (Notable) | 58 | Missing | none | A Contract Is a Contract [M: 1 Threat for a rule-or-bylaw trait in social conflict, +1 each later use that scene]; But Only Between Ferengi [M: +2 complication range on social tasks with non-Ferengi]; Every Man Has His Price [M: first bought d20 free when threatening fines or seeking a bribe]; Greed Is Eternal, Never Place Friendship [app hooks]. |
| Nalok, Ferengi Arms Merchant (Major) | 59 | Missing | none | Greed Is Eternal, Never Place Friendship [app hooks]; Never Spend More for an Acquisition [M: on a 3+ Threat spend, d20 at or under Control returns 1 Threat, to the pool it came from]; Opportunity Plus Instinct Equals Profit [M: +2 Threat when the crew buy from him]; State-of-the-Art Arsenal [M, as Rusad]. |
| Gorn Hatchling (Minor) | 62 | Missing | homemade "Gorn Mercenary" is not this | Atavistic Dread, Cold Blooded, Driven to Dominance, Genetic Chameleon, Durable, Thick Hide [all M]. Protection 1 (2 vs Stun). |
| Gorn Juvenile (Notable) | 62 | Missing | none | As the Hatchling, plus Reproductive Venom [M] and Tough [M, in Personal Threat 5]. Venom Spit has Persistent. |
| Gorn Warrior (Notable) | 63 | Missing | none | Atavistic Dread, Cold Blooded, Thick Hide [M]; Extraordinary Fitness 1 [app hook: roller.js extraOf]; Extremely Tough [M: +4 Personal Threat, included in 7]. |
| Issklar, Gorn Captain (Major) | 64 | Missing | none | Atavistic Dread, Cold Blooded, Thick Hide [M]; Dauntless [M: 2 Threat to ignore a threat; talentfx's PC version costs Stress]; Decisive Leadership [M: talentfx shows it for crew only]; Extraordinary Fitness 1 [app hook]; Make Your Own Luck [M: 1 Threat sets one die to the target number after rolling, no re-rolls then]; Extremely Tough [in Personal Threat 14]. |
| Mercenary (Minor) | 66 | Missing | none | GM picks one: Bodyguard [M: picks a VIP at scene start] or Hired Hit [M: re-roll one d20 attacking or finding a chosen target]. Print: rifle "Size 2" (2H meant). |
| Fenris Rangers (sidebar) | 67 | Not app material | none | Setting; points to the Mercenary and Vigilante. |
| Pirate (Minor) | 67 | Missing | none | No Idle Threat [M: if an armed threat fails, Threat spent on its dice comes back and its Deadly attacks are free next round]. |
| Freighter Crew (Minor) | 68 | Missing | homemade "Independent Freighter Captain" is not this | Intensive Training [app hook]; one of five jobs [M: sets two departments to 2: Pilot, Engineer, Stevedore, Medic, Ship's Mate]. |
| Free Trader (Notable) | 68 | Missing | none | Specialty Goods [M: 1 Threat at scene start for a third focus]; Trade [M: persuading it is +1 Difficulty without fair payment]. |
| Furies Warrior (Notable) | 69 | Missing | none | Menacing [M, app hook, but printed with no number, so the app would add 0]; Pack Tactics [app hook]. 32nd century. |
| Independent Archaeologist (Notable) | 70 | Missing | none | Significant Relics [S: an extra trait]; Dubious Provenance [M: +2 Threat each time it enters a scene, if the relic was stolen]; Font of Knowledge [M: an ally's Obtain Information on its field gets two more questions]. |
| Hirogen Technician (Minor) | 71 | Missing | none | Engineering Guidance [M: re-roll its assist die when assisting with Engineering]. |
| Hirogen Hunter (Notable) | 71 | Missing | homemade "Hirogen Hunter" (npcs_homemade2.json) is not this | Quick to Action [M: talentfx shows it for crew only]; Tough [in Personal Threat 5]. Print: no focuses listed (a Notable has 2 or 3). |
| Turik, Hirogen Alpha (Major) | 72 | Missing | none | Bold (Command) [M, app hook: talentfx.js:23]; Quick to Action [M, crew only today]; Tough [in Personal Threat 10]. |
| Kazon Warrior (Minor) | 72 | Missing | homemade "Kazon Raider" is not this | **CHANGES CORE** (Tough gives this Minor NPC Personal Threat 2). Tough [M]. |
| Kazon Maje (Notable) | 73 | Missing | none | Tough [in Personal Threat 5]. |
| Culluh (Major) | 73 | Missing | none | Tough [in 12]; Follow My Lead [M: once a scene after a success, 3 Threat: an ally's next task is assisted by his Presence + Command; talentfx's version is the PC one]; Menacing 1 [app hook]; Technology Raider [M: 1 Threat re-rolls 2d20 on Daring tasks to steal better tech]. |
| Nausicaan Heavy (Notable) | 74 | Missing | homemade "Nausicaan Mercenary" is not this | Brute Force (Nausicaan) [M: re-roll one d20 on melee or Fitness tasks, 1 bonus Momentum on success, +1 Protection vs Stun]; Let No Challenge Stand [M: first bought d20 free against someone who threatened it; 1 Threat each turn it doesn't retaliate]. |
| Vigilante (Notable) | 75 | Missing | none | Intensive Training [app hook]; Always the Underdog [M: Swift Action for 1 Momentum, no +1 Difficulty]; Hard to Put Down [M: attacks on it, or its Scale 2 or smaller ship, +1 Difficulty; opposed: +1 success]. |
| Vanna Xirel, Collector (Major) | 75 | Missing | none | Above the Clouds [M: re-roll and 1 bonus Momentum in lavish social scenes]; Cultivated Intellect [M: on Reason tasks drop a d20 for an automatic success]; Personal Force Field [M: when avoiding, burn the field out instead of paying Threat]; More Latinum Than You Can Imagine [M: a value's Determination benefit for 1 Threat, not 3, in bargains]. |

### Stat blocks: Klingon, Orion, Romulan, Tholian, Federation (pp. 77 to 105)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Klingon Laborer (Minor) | 77 | Missing | none | Extra Effort [M: Difficulty -1, then spend Threat equal to the original Difficulty; talentfx's PC version charges Stress]; Warrior's Spirit [app hook]. |
| Klingon Ship's Cook (Notable) | 78 | Missing | none | A Feast for the Crew [M: once an adventure, a meal counts as a Break rest with +1 Stress recovered]; Roughing It [M: ignores the no-tools Difficulty when cooking]; Warrior's Spirit [app hook]. |
| Klingon Infiltrator (Notable) | 78 | Missing | none | Concealed [M]; Killer's Instinct, Warrior's Spirit [app hooks]. |
| Su'kah, Privateer Captain (Major) | 79 | Missing | none | Follow My Lead [M: 3 Threat after a success; an ally or her ship gets her Presence + Command assist, the die counting as a 1. Differs from Culluh's version]; Killer's Instinct, Warrior's Spirit [app hooks]; No Hesitation [M: 1 Threat to act first in a round; crew-only reminder today]; Quick to Action [M, crew-only today]. |
| Orion Pirate (Minor) | 82 | Missing | homemade Orion Syndicate NPCs are not this | No Idle Threat [M]; Piratical Understanding [M]. Print: rifle "Size 2". |
| Orion Assassin (Notable) | 83 | Missing | homemade "Orion Syndicate Assassin" is not this | Concealed [M]; Martial Artist [M]; Orion Pheromones (women only) [M]; Piratical Understanding [M]; Quick, Efficient, and Deadly [M: one free extra minor action each turn; Swift Action for 1 Momentum, no +1 Difficulty]; That Wasn't Me [M]. |
| Orion Smuggler (Notable) | 83 | Missing | the Quickstart's "Orion Free Trader" (npcs_quickstart.json) is a different stat block | Illicit Goods [M: +2 Threat when the crew buy from them]; Trade [M]; Orion Pheromones (women only) [M]; That Wasn't Me [M]. |
| Bashak-Ral, Orion Slaver | 84 | Missing | none | Call to Action [M]; Dauntless [M, NPC wording]; Piratical Understanding [M]; Take Them Alive [M: he and his people may deal Stun with Deadly-only weapons; Stun-capable ones gain Debilitating]. Print: labelled Notable but built as Major (two values, six focuses, Personal Threat 8 = 6 + 2). |
| Shayla Naraas, Pirate Queen (Major) | 85 | Missing | none | Crisis Management [M: Direct costs no Momentum]; Decisive Leadership [M, crew-only today]; Martial Artist [M]; Orion Pheromones [M]; Piratical Understanding [M]; Voice of Authority [app hook]. Print: her Unarmed Strike lacks "Melee". |
| Romulan Free State (sidebar) | 87 | Not app material | none | Setting. |
| Romulan Scientist (Minor) | 88 | Missing | none | Guile and Cunning [app hook, fix first]; Learning Through Adversity [M: after a failed Science task, the first bought d20 on later Science tasks this scene is free]; Wary [app hook]. |
| Reman Laborer (Minor) | 88 | Missing | none | Born to the Darkness [M, gives Personal Threat 1]; Durable [M]; Wary [app hook]. |
| Reman Bodyguard (Notable) | 89 | Missing | none | Bodyguard [M]; Born to the Darkness [M]; Familiar With Suffering [M: once a scene an Injury's Severity drops to 1]; Wary [app hook]. Print: its Bodyguard text says "the Mercenary" (copied). |
| Tal Shiar Assassin (Notable) | 90 | Missing | homemade "Tal Shiar Interrogator" is not this | Ambush Tactics [app hook]; Concealed [M]; Guile and Cunning [app hook]; Last Resort [M: when Defeated may die at once; 2 Threat spits acid for Deadly 5 on a target in Reach]; Wary [app hook]. Print: Personal Threat 4 where a Notable has 3, with no rule adding 1. |
| M'Ran, Sister of the Qowat Milat (Major) | 91 | Missing | none | Absolute Candor [M: can't lie; re-roll one d20 persuading of her sincerity, complication range 19 to 20]; Choose to Live [M: Killer's Instinct under another name, so no app match]; Defuse the Tension [app hook]; Qalankhkai [M: Warrior's Spirit under another name]. |
| Tholian Soldier (Minor) | 93 | Missing | none | Crystalline Telepathy [S]; Durable [M]; Immune to Heat, Vacuum [M]; Radiation Burst [M, attack]; Sturdy [M, Core creature rule, sheet row 161]; Vulnerable to Cold [M]. Print: Personal Threat 1 on a Minor NPC with no rule giving it. |
| Enslaved Laborer (Minor) | 94 | Missing | none | Any Species [S: apply a species' bonuses]. |
| Tholian Enforcer (Notable) | 94 | Missing | none | Coerced Action [M: Prepare gives a Tholian ally a minor action, or one or two enslaved people within Close the same minor action]; Crystalline Telepathy [S]; Immune to Heat, Vacuum [M]; Radiation Burst [M]; Sturdy [M]; Tough [in Personal Threat 5]; Vulnerable to Cold [M]. |
| Loskene, Tholian Captain (Major) | 95 | Missing | homemade "Tholian Envoy" is not this | Back-Up Plans [M, NPC wording]; Call Out Targets [app hook]; Crystalline Telepathy [S]; Immune to Heat, Vacuum [M]; Methodical Planning [M: talentfx.js:164 is for player characters]; Radiation Burst [M]; Sturdy [M]; Tough [in 10]; Vulnerable to Cold [M]. |
| Starfleet Engineer (Minor) | 97 | Missing | homemade "Starfleet Engineer" (npcs_homemade.json) is not this | Intensive Training [app hook]; Technical Teamwork [M: assisting with Engineering gives 1 bonus Momentum, or +1 Impact on an Engineering extended task]. |
| Starfleet Security Officer (Minor) | 97 | Missing | homemade "Starfleet Security Officer" is not this | Intensive Training [app hook]; Security [M: bodyguard rule for a Federation VIP in its zone]. |
| Starfleet Medic (Minor) | 98 | Missing | homemade "Starfleet Field Medic" is not this | Intensive Training [app hook]; First Responder [M: first bought d20 free on First Aid; may always Succeed at Cost]. Carries an anaesthetic hypospray as an attack (ties to sheet row 39). |
| Organizations similar to Starfleet (sidebar) | 98 | Not app material | none | Reskin advice. |
| Commodore Tennok Pardo (Notable) | 99 | Missing | none | Commodore [M: once an adventure, 3 Threat gives a player character a point of Determination]; Constantly Watching [app hook: talentfx.js:25]; Intensive Training [app hook]; Sturdy (NPC wording) [M: 1 Threat ignores a physical or dazing complication]. Print: four focuses on a Notable (2 or 3 is the rule). |
| United Earth Defense Force Officer (Notable) | 99 | Missing | none | Faith of the Heart [M: using a value adds 1 Threat (adversary) or 1 Momentum (ally); play.js:367 faithOf is PCs only]; Intensive Training [app hook]; Pack Tactics [app hook]. 32nd century. |
| MACO Commando (Notable) | 100 | Missing | none | Faith of the Heart [M]; Intensive Training, Pack Tactics [app hooks]. Print: four focuses on a Notable. 22nd century. |
| Federation Scientist (Notable) | 101 | Missing | none | Specialist Research [M: one or two more Science focuses, first bought d20 free with them]; Demanding [M: its value can be a Directive for the crew (play.js Directives, typed by hand)]. |
| Federation Functionary (Notable) | 102 | Missing | homemade "Federation Diplomat" is not this | Specialist Role [S: one more focus]; Official Business [M: one automatic success in social conflict about its duties]; Demanding [M]. |
| Federation Journalist (Notable) | 103 | Missing | none | Interview Technique [M: re-roll one d20 in an interview]; Background Research [M: when it assists, Obtain Information gives two more questions]. |
| Ambassador Symmé (Major) | 104 | Missing | none | Breadth of Study [S: two more focuses, included]; Cultural Flexibility [app hook]; Insightful Guidance [app hook]; Voice of Authority [app hook]. Eight focuses (6 + 2 from Breadth of Study). |
| Miller, Temporal Agent (Major) | 105 | Missing | none | Programmable Matter Weapons [M: Prepare plus 1 Threat turns the Type-2 into a Type-3]; Objective Focused [M: once an adventure, 2 Threat sets a goal; re-roll one d20 on tasks toward it that scene]; Temporal Agent [M: as an ally, adds the Temporal Prime Directive]; Walking Encyclopedia [M: once an adventure, 2 Threat for a focus, complication range +1 with it; talentfx's PC version is once a session for Momentum]. |

## Chapter 3: Creatures (pp. 107 to 117)
Every creature here is **Missing** from data/ (the Core creatures are in npcs.json; the homemade creatures in npcs_homemade2.json include a "Le-matya", which is not this stat block).

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Random creature table (d20; Core creatures marked) | 108 | Missing | none | GM rolls on it. Half the entries are Core creatures already in npcs.json. |
| Galardonian Spider-Cow (Minor) | 109 | Missing | none | Extraordinary Fitness 1 [app hook]; Sturdy [M, Core creature rule, sheet row 161]. |
| Itronok (Notable) | 109 | Missing | none | Extraordinary Fitness 1 [app hook]; Flight [S/zones]; Menacing 1 [app hook]; Refractive Cloaking [M: +3 Difficulty to observe or target; drops when it attacks, back at its next turn]; Threatening [M: +3 Personal Threat, included in 6; not Core's Threatening]. |
| Le-matya (Notable) | 110 | Missing | homemade "Le-matya" (npcs_homemade2.json) is not this | Venomous [M: a Deadly Injury adds a Neurotoxin trait; the victim can't recover from Defeated while it lasts; +1 Potency each scene's end; above 3 the victim dies]. Its attacks also list Venomous as a quality. |
| Palukoo (Minor) | 110 | Missing | none | Climbing [M: 1 automatic success when climbing]; Small, Scurrying Creature [M: attacks on it +1 Difficulty; once a round, a free move after an attack on it fails]. |
| Trance Worm (Notable) | 111 | Missing | none | Amphibious [S/zones]; Extraordinary Fitness 1 [app hook]; Sturdy [M]; Swallow [M: its Bite can swallow the target instead (a trait, no actions, Stun 2 each turn, let go when it is Defeated)]; Trance [M: its gaze's Stun Injuries don't Defeat and go at the end of the victim's next turn]. |
| Pyrithian Bat (Minor) | 111 | Missing | none | Flight [S/zones]; Small, Flapping Creature [M, as the Palukoo's]. |
| Tuscadian Pyrosome (Notable) | 112 | Missing | none | Amphibious [S]; Colony X [M: X free bonus d20 (normal dice limit still applies); an Injury can be cancelled by lowering X by 1]; Formless [S]; Ice-Tunnelling [S/zones]; Immune to Cold, Fear [M]; Immune to Pain [app hook]; Multi-Limbed [app hook: attack.js:402]; Resilient [app hook]; Sense Spectrum (own wording: senses all active technology here) [S]; Split [M: 2 Threat major action, becomes two with Colony 2 lower]; Sturdy [M]. |
| Cosmozoan NPCs (sidebar): ship-sized creatures use a ship profile; they roll a System in place of an attribute (a table pairs each System with an attribute); breaches are injuries; otherwise a Notable NPC | 113 | Missing | NPC ships roll Crew Quality numbers (ships.js:320); no System-as-attribute roll | [M] New NPC kind. |
| Buhgoon (Minor) | 113 | Missing | none | Cloaking [M: as The Shroud: 1 Threat minor action, +3 Difficulty to find or target, ends on attacking]; Immune to Cold, Vacuum [M]; Resilient [app hook]; Roll Up [M: Prepare to curl up: re-roll the Resilient die, its attack loses Cumbersome, other tasks +1 Difficulty]; Spaceflight [S]. |
| Gormagander (cosmozoan) | 114 | Missing | none | Cosmozoan [M]; Distractable [M: +2 Threat while it feeds]; Endangered [M: adds a Directive for Starfleet crews]. Scale 2, no shields. |
| Tardigrade, Macroscopic (Notable) | 115 | Missing | none | Cryptobiosis State [M: major action; can't act or be harmed]; Deadly [M: +3 Personal Threat, included in 6]; Immune to Cold, Vacuum [M]; Mycelial Transportation [S: it leaves]; Photosensitive [M: bright-light traits are stronger on it; it avoids those zones]; Resilient [app hook]. |
| Verugament (cosmozoan) | 116 | Missing | none | Cosmozoan [M]; Endangered [M]; Herd [M: five or more in a zone: steering a ship through it +1 Difficulty and +2 complication range; they move together]; Scattering Field [M: transporters within Medium range +3 Difficulty]. Print: its Cosmozoan rule points to p. 122; the sidebar is p. 113. |
| Other forms of life (sidebar): giant entities run as extended tasks or challenges | 117 | Not app material | extended tasks exist (tracker.js) | Advice. |

## Chapter 4: Creating creatures (pp. 119 to 128)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Step 1: environment and niche | 120 | Not app material | none | Advice. |
| Step 2: one or two creature traits | 121 | Automated, see notes | npcgen creature mode builds traits from keywords | Not checked line by line. |
| Step 3: size (Microscopic, Tiny, Small, Medium, Large, Huge, Cosmozoan) sets the NPC category; most creatures are Incidental, Minor or Notable | 121 to 122 | Automated, see notes | npcgen.js:836 GEN_SIZE has Tiny to Huge | No Microscopic, no Cosmozoan, no Incidental. The maker's size attribute changes are homemade (the book gives none). |
| Step 4: what attribute and department ratings mean for an animal (guidance tables); Notable creatures get 2 or 3 focuses and one simple value | 122 to 125 | Missing | none | Guidance; a page button would do. Not copied (rule 1). |
| Step 5: special rules (Core pp. 350 to 352, talents, or new ones) | 125 to 126 | Automated, see notes | npcgen.js:843 GEN_CRULE (Core creature rules, own words) | None of this book's new rules are in the maker. |
| Step 6: Protection 0 to 3 by hide; Severity +1 Large, +2 Huge; attack templates (Bite, Claw, Slam, Tail Strike, Spikes) | 126 to 127 | Automated, see notes | GEN_SIZE: Severity 1 to 5 by size, Protection +1 Large, +2 Huge; maker attacks | Large and Huge Severities match (4, 5). The maker has no Slam, Tail Strike or Spikes templates (not checked in full). |
| Step 7: finishing touches (questions) | 127 to 128 | Not app material | none | Advice. |
| Thermophage (Minor, worked example) | 128 | Missing | none | Camouflaged 1 [M, Core]; Flight [S]; Hyper-Agile [app hook: rules.js:993]; Thermal Parasite [M: after a Bite, +1 Difficulty to resist cold and cold Injuries +1 Severity; removed with Daring or Control + Medicine, Difficulty 2]. Swarms with the squad rules (p. 11). |
| Index and acknowledgements | 129 | Not app material | none | |

## 1. Summary
- 191 rows: **Automated 25** (7 of them "see notes"), **Tracked 3**, **Reminder 0**, **Reference 4**, **Missing 138**, **Differs 3**, **Not app material 18**.
- The book is mostly content the app doesn't have yet: **79 stat blocks** (67 NPCs in 12 factions, 11 creatures, 1 worked example), all Missing. Their special rules are listed in each row and tagged [M] or [S], ready for the row 166 principle.
- What already works: the NPC categories, reinforcement costs, NPC values and Menacing, Immune to Pain, Resilient, Multi-Limbed, Hyper-Agile, Extraordinary X and Intensive Training (by name), and the Ferengi, Klingon and Romulan NPC rules the app already knows from Core (Greed Is Eternal, Never Place Friendship, Killer's Instinct, Warrior's Spirit, Wary; Guile and Cunning needs the fresh check's fix). Ten faction species (Breen, Cardassian, Changeling, Vorta, Jem'Hadar, Ferengi, Klingon, Orion, Romulan, Reman) match the app's species data.
- **Differs (3):** the NPC maker's homemade Borg, Gorn and Tholian species bonuses no longer match: this book now gives official ones.
- **New rule kinds the build would need** (beyond data entry): Minor NPCs that can avoid (Durable), a variable Injury count (Swarm X, Colony X), Protection down to 0 (Exoplating, Thick Hide), Stun-only Protection for NPCs, a paid entrance for a disguised NPC (Concealed), NPC squads, personal-weapon Persistent and Chilling, cosmozoan NPCs (a System rolled as an attribute), and NPC wordings for PC talents.
- Print errors found (keep the print, or ask the owner): the two random-NPC table titles on p. 26 are swapped; Bashak-Ral (p. 84) is labelled Notable but built as Major; Hirogen Hunter (p. 71) has no focuses; Commodore Pardo (p. 99) and the MACO (p. 100) have four focuses as Notables; the Tal Shiar Assassin (p. 90) and Tholian Soldier (p. 93) have 1 more Personal Threat than any rule gives; the Furies Warrior's Menacing (p. 69) has no number; the Reman Bodyguard's rule (p. 89) says "the Mercenary"; the Verugament (p. 116) points to p. 122 for the cosmozoan sidebar (it's p. 113); several rifles say "Size 2" (2H meant).
- Not checked: whether the reinforcement picker offers Major NPCs (p. 12 says it shouldn't); whether the roller can pair an NPC character with an NPC ship's system by hand (p. 13); the maker's creature attacks line by line (Ch. 4 Step 6); whether talentfx's Bold sees an NPC's Threat-bought dice (Turik).

## 2. Top gaps (the 10 most useful Missing or Differs rows for any STA 2e table)
1. **The 79 stat blocks** (pp. 38 to 128): the biggest gain. A GM with this book can't pick a Borg drone, Gorn, Tholian or any of the 67 NPCs from the library. Data entry plus the rules below.
2. **Minor NPCs that can Avoid Injury** (Durable p. 16, used by 5 stat blocks; Tougher Than They Look p. 22): the hit dialog hard-codes Minor as Defeated (roster.js hitDlg). Small.
3. **A variable Injury count** (Swarm X p. 16, Colony X p. 112): generalise Massive (rules.js:1159, fixed at 3). Small.
4. **NPC squads** (optional, p. 11): one turn, leader rolls, members assist, Severity up per two members, one member Defeated per hit, Interpose. Turns big Minor groups into one card that plays. Medium.
5. **Protection to 0 and Stun-only Protection for NPCs** (Exoplating p. 37, Thick Hide p. 61, Nausicaan p. 74): hitSev floors at 1 (roster.js:403); Stun-only Protection exists only for crew. Small.
6. **Concealed** (5 stat blocks, pp. 49 to 90): 1 Threat brings in a hidden or disguised NPC. Reveal costs nothing today, and Menacing fires on reveal, which the Founder's rule (p. 55) forbids. Small.
7. **NPC wordings for PC talents** (Dauntless, Extra Effort, Calm and Logical, Walking Encyclopedia, Back-Up Plans, Follow My Lead, Faith of the Heart, That Wasn't Me; and Quick to Action, Decisive Leadership, No Hesitation, which show for crew only): an NPC holding one sees the PC cost (Stress or Momentum) or nothing. Small to medium.
8. **New personal weapon qualities**: Persistent for personal attacks (p. 61; the app has it for ships only, shipfire.js:751), Chilling (p. 42), and the creature attacks Swallow, Trance and Venomous (pp. 110, 111). Medium.
9. **Encounter tools for the GM**: the action-economy balance count (p. 21), random encounter NPC and hook tables (pp. 26 to 29) and the random creature table (p. 108). Small (page buttons or a d20 that names the row; tables stay in the book).
10. **Maker fixes and options** (Differs): Gorn, Tholian and Borg bonuses to the book's (npcgen.js:62, :155, :198); Blue Orion; the Quick NPC temperament and role arrays (p. 32); Incidental NPCs and the Poor quality (p. 9). Small.

Next after these: cosmozoan NPCs (p. 113), drowning (p. 17), the Breakthrough-adds-2-Threat option (p. 24), personal transporters (p. 23).

## 3. Touches today's decisions
- Row 166 (principle: automate rules with a mechanic): every special rule in this book is tagged [M] or [S] in its stat-block row; new kinds listed in the Summary.
- Row 172, owner's answer 11 (Minor NPCs never have focuses or values): every Minor NPC in this book agrees.
- Row 171, owner's answer 10 and answer 6 (numbers from talents go on top of the printed base): this book is the other way round. Its Personal Threat already includes Tough, Extremely Tough, Deadly, Threatening and Born to the Darkness ("included", or the sums show it, e.g. Thot Trakal 10 = 6 + 2 values + 2). Don't add them again.
- Rows 166 to 198 and 180 (Jem'Hadar rules): this book reprints the Core Dominion rules (Brute Force, The Shroud, Victory Is Life, In the Name of the Founders) and uses them on the Jem'Hadar Guard, Vorta Administrator and Founder.
- Row 156 (Machine), row 159 (Night Vision): every Borg stat block has both (pp. 38 to 40); Born to the Darkness (p. 87) is Night Vision plus +1 Potency for bright light.
- Row 161 (Sturdy, creatures only): used by the Spider-Cow, Trance Worm, Pyrosome and three Tholians; Commodore Pardo's "Sturdy" (p. 99) is a different, NPC-only rule.
- Row 162 (Threat Gesture): not used in this book.
- Rows 151 and 154 (Amphibious, Flight: text and the zone tracker later): Trance Worm, Pyrosome; Itronok, Pyrithian Bat, Thermophage.
- Row 78 (zone tracker, later project): swimming, underwater zones and vertical zones (p. 17) wait on it too.
- Row 61 (Reinforcements, already built): same costs here (pp. 10 and 11); adds Interpose (1 Threat, p. 11), "Major NPCs only by Reveal" (p. 12) and optional retreating NPCs adding Threat (p. 23).
- Row 129 (priced Threat spends): Reveal 4 brings in a surprise Major NPC (p. 12); new spends: Interpose 1, non-lethal weapons 2 (p. 30), Concealed entrance 1.
- Row 93 and owner's answer 3 (spend labels, Direct not payable with Threat): Shayla Naraas's Crisis Management (p. 85) makes Direct free for her; the Vigilante and Orion Assassin get Swift Action for 1 Momentum with no +1 Difficulty; the Assassin gets a free extra minor action each turn.
- Rows 68, 70, 73 (Social request mode, lies, secret lies): NPC rules that plug into it: Healthy Suspicions (lie detection, p. 46), That Wasn't Me (p. 81), Absolute Candor (p. 91), Trade (p. 68), A Contract Is a Contract and But Only Between Ferengi (p. 58), Official Business (p. 102), Interview Technique (p. 103).
- Row 113 (Create Trait): NPCs creating traits: suppressive fire (p. 30), A Contract Is a Contract (p. 58), Morphogenic Matrix's form trait (p. 52).
- Row 134 (trait choices): darkness traits ignored (Born to the Darkness, Night Vision), bright light +1 Potency (Born to the Darkness, Photosensitive).
- Row 147 (challenge tracker upgrades): objective actions (p. 24): at most 3 rounds, one real attempt a round on a single extended task, small tasks of 6 to 8, optional +2 Threat per Breakthrough.
- Rows 37 and 44 (Bring a team, Requisition dialog) and owner's answer 1 (gear list): new gear: personal transporter and tricom badge (32nd century, pp. 23 and 42), programmable-matter weapons (pp. 42, 105), Breen disruptor staff (p. 42).
- Row 39 (hypospray with a medkit): the Starfleet Medic (p. 98) carries the anaesthetic hypospray as an attack.
- Row 41 (armour and military uniforms): Breen Contained Form's Protection 1 is "included"; as G41 says, don't add armour to printed stat blocks.
- Rows 104 and 106 (NPC ship turns, station seats): a Notable or Major NPC commanding an NPC ship takes one of its turns from the Command position, with its own talents and values (p. 13).
- Rows 184 to 190 (Cloaking Device): this book has no ship cloaks; its "cloaking" is personal (The Shroud, Buhgoon Cloaking, Itronok Refractive Cloaking: +3 Difficulty to find or target).
- Rows 31 to 33 (small craft): cosmozoans are Scale 1 or 2 ship-sized creatures (p. 113); the Vigilante's Hard to Put Down covers its Scale 2 or smaller ship (p. 75).
- Personal forcefield ruling (HANDOFF Rulings, p. 245, no sheet row): Vanna Xirel's Personal Force Field (p. 75) uses the other reading (burn the field out in place of paying to avoid). It is her own rule, so the owner's reading A for the Core item can stay, but she may want to know.

## 4. Changes to Core rules (every CHANGES CORE row)
1. NPC squads, optional (p. 11): squad assist dice sit outside the dice limits, and a squad may buy only one extra die.
2. Durable (p. 16): a Minor NPC with it may Avoid Injury (Core p. 346: Minor NPCs can't).
3. Tough (p. 16): +2 Personal Threat even on a Minor NPC (Core: Minor NPCs have none). Seen on the Kazon Warrior (p. 72).
4. Falling (p. 17): an injuring fall is Deadly, Severity half the metres rounded up, and can be avoided (Core p. 287: unavoidable, no Severity given).
5. Tougher than they look, optional (p. 22): a trait lets a Minor NPC Avoid Injury.
6. Exoplating (p. 37): Protection can bring Severity to 0 (Core p. 292: minimum 1).
7. Thick Hide (p. 61): the same, plus +1 Protection against Stun.
8. Born to the Darkness (p. 87): gives Minor NPCs Personal Threat (Reman Laborer has 1).
