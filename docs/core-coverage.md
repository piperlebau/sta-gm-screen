# Core Rulebook coverage (2026-12-01)
Refreshed 2026-12-18: 2 of 23 Missing/Differs rows now built.
What the app does with each rule in the Star Trek Adventures 2nd edition Core Rulebook, chapters 4 to 9 and 11 (chapters 1 to 3 are setting and hold no rules; chapter 10 is the sample adventure). Seven checkers (Sonnet) each read one page range against the code, CHANGELOG and data, and wrote one row per rule. The lead (Opus 5.5) spot-checked 20 findings against the book and the code: 17 confirmed, 1 overstated (Difficulty 0), 2 settled the other way (NPC Deadly Threat, Reputation 3); the notes are at the end of each range. The brief: audit/BRIEF.md in the chat that ran it, summarised here: Automated = the app works it out; Tracked = it records the state; Reminder = it points it out when it applies; Reference = only a rules entry or guide; Missing; Differs = done, but not as the book says.

| Range | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Character creation | 85 to 147 | 83 | 17 | 7 | 31 | 9 | 0 | 12 | 159 |
| Talents and development | 148 to 175 | 104 | 15 | 85 | 20 | 0 | 0 | 3 | 227 |
| Starships | 177 to 236 | 100 | 8 | 8 | 67 | 4 | 0 | 4 | 191 |
| Technology and operations | 237 to 274 | 52 | 23 | 6 | 54 | 5 | 0 | 15 | 155 |
| Conflict | 275 to 314 | 91 | 14 | 11 | 116 | 2 | 0 | 8 | 242 |
| Gamemastering | 315 to 334 | 12 | 19 | 3 | 38 | 1 | 0 | 8 | 81 |
| Allies and adversaries | 345 to 370 | 21 | 4 | 2 | 75 | 0 | 0 | 0 | 102 |
| **All** | | **463** | **100** | **122** | **401** | **21** | **0** | **50** | **1157** |

**Read "Automated" with care.** 74 Automated rows have notes that limit the claim; they are marked "Automated, see notes". A sample of 20 Automated rows, each checked against the whole passage (2026-12-01): 15 fully right, 5 only partly done (opposed tasks only inside attacks; Area without Succeed at Cost; Threat for Immediate spends only on dice and initiative; NPC leftover Momentum only on attacks; Reserve Power without Reroute Power), none wrong. So roughly a fifth of "Automated" means "partly".

**The rules entries' own text** (what the GM and players read) was not part of this check. A random sample of 15 from tasks, conflict, starships, gear and the GM chapter, each read against the whole passage (2026-12-01): all 15 right (Technobabble, traits, minor Injuries, Momentum, social conflict, ship turns, assistance, social conflict in a fight, Compact Vessel, Difficulty 0, Fatigued, Reserve Power, Prototype Cloak, rounds and turns, breakthroughs). Species and talents entries were checked separately (talents: all 163 present and matching; one wording fix, Second Wind).

## Priorities (the lead's ordering; refreshed 2026-12-02)
Refreshed against CHANGELOG and docs/accuracy-phase2.md to -phase4.md. Numbers kept, since HANDOFF and the phase reports cite them. Only this section was refreshed: the counts above and the range tables below are still as of 2026-12-01, so some of their Missing and Differs rows are now done.

**Open now, by build batch** (HANDOFF "Next tasks" item 3):
- Batch 2 (roller and phone): DONE 2026-12-02 (9, 10, 15, and the reminders in 11 and 12).
- Batch 3 (ship combat): DONE 2026-12-02 (all of 14).
- Batch 4 (characters and builder): DONE 2026-12-02 (7, 11's Supervisor, 21's mixed heritage and the Expert's value).
- Batch 6 (leftovers): DONE 2026-12-02 (13, 17, 18).
- Waiting until someone plays one (the owner, 2026-12-02): 12's other species abilities.
- The owner's call, not planned: the rest of 19 to 23.
- Also in the build plan, not from this check: Reputation in place of a department (p. 169, DONE in batch 2); Abundant Personnel's new supporting character (p. 196) and Reputation on the sheet artwork (DONE in batch 4); batch 5's player-side items.

### Wrong today: small fixes
1. DONE 2026-12-02 (Phase 3): Denobulan Breadth of Study's two extra focuses (p. 105; rules.js extraFocuses, read by the builder, Creation in Play and charcode.js).
2. DONE 2026-12-02 (Phase 2): each assistant after the first costs 1 Momentum or 1 Threat (p. 255; rules.js extraAssists).
3. DONE 2026-12-02 (Phase 2): no Modulate Shields at 0 shields (p. 305).
4. DONE 2026-12-02 (Phase 2): Reserve Power comes back at each new scene (pp. 185 and 319).
5. DONE 2026-12-02 (Phase 3): The Ushaan on defence re-rolls only the ticked dice (p. 151; attack.js).
6. DONE 2026-12-02 (Phase 2): Save time is paid, 2 Momentum or 2 Threat (pp. 269 and 333; tracker.js).
7. DONE 2026-12-02 (batch 4). Builder talent limits. Each talent is taken once unless its text says otherwise (p. 148). Still wrong in the builder, which takes each talent once by name:
   - Bold and Cautious: once per department, not for a department the other covers (p. 149).
   - Augmented Ability: once per attribute (p. 155). Personal Effects: several times, a new item each (p. 150).
   - Former Initiate: not with Joined (p. 154). builder.js exclCheck only reads `excludes` on Sourcebook species talents.
   (Corrected 2026-12-02: the old line said Bold and Cautious exclude each other outright; it is per department.)
8. DONE 2026-12-02 (Phase 3): Second Wind clears up to half your maximum Stress.
Also fixed 2026-12-01: a Directive no longer unlocks the end-of-mission adjustment (p. 167); Antipathy costs at most 3 Reprimands (p. 175).

### Rules met often at the table
9. DONE 2026-12-02 (batch 2). Stress recovery: 2 Momentum per Stress, 3 at most per task, and rest (p. 278).
10. DONE 2026-12-02 (batch 2). Prone and an enemy within Reach, +1 Difficulty on other tasks (pp. 286 and 288); with Guard and Aim.
11. Talents with no effect:
    - DONE 2026-12-02 (Phase 3): Durability (Protection 2); Applied Force, Martial Artist, Mean Right Hook (the Unarmed Strike).
    - DONE 2026-12-02 (batch 2), as reminders with a free Keep the initiative button: Decisive Leadership and Quick to Action (pp. 157 and 162).
    - DONE 2026-12-02 (batch 4): Supervisor, +1 Crew Support each, doubled with Abundant Personnel (pp. 157 and 196). support.js crewSupport takes the ship's figure only; the GM adds it by hand.
12. Species abilities:
    - DONE 2026-12-02: Brak'lul (a note beside Defeated and Dying), Mental Discipline and Kolinahr, Superior Metabolism (buttons on the card and the phone), Intense and Patient (roll reminders).
    - DONE 2026-12-02 (batch 2), as reminders: Romulan Paranoia (p. 110), Faith of the Heart (Human, p. 107).
    - Waiting until someone plays one: Healthy Suspicions, Never at Face Value, The Will of the Prophets, Great Material Continuum (pp. 102 to 110); the Sourcebook abilities that change rolls (docs/accuracy-phase3.md area E).
13. DONE 2026-12-02 (batch 6). NPC special rules: Menacing and Initiative X, Massive, Immune to Pain, Resilient, Fast Recovery, Invulnerable, Extraordinary Attribute X (pp. 350 to 352 and 368); NPC values (+3 Personal Threat) and Escalation spends (pp. 346 and 347); ally NPCs (p. 347).
14. Ships:
    - DONE 2026-12-02 (batch 3): Reroute Power (p. 185); the warp core breach roll each round (p. 311); the shield track's breakthrough marks (pp. 185 and 308).
    - DONE 2026-12-02 (batch 3): ship talents whose roll the app already has (Improved Shield Recharge, Improved Power Systems, Improved Damage Control, Backup EPS Conduits, Improved Warp Drive, pp. 223 and 224); Tactical's Prepare state (p. 305; only Calibration's reminder names it).
15. DONE 2026-12-02 (batch 2). Turn economy: a second major action and Direct (pp. 289 and 298); the extra minor action stays a 1 Momentum spend.
16. DONE 2026-12-02 (Phase 2): Difficulty 0 says no roll is needed and no Momentum comes of it unless the GM allows a roll (p. 254).
17. DONE 2026-12-02 (batch 6). Gear: personal forcefields, a two-handed weapon used one-handed, Escalation Threat for heavy weapons (pp. 239 to 245).
18. DONE 2026-12-02 (batch 6). Social tools' Stress: +1 per lie, +1 per piece of evidence (pp. 280 to 283).

### Bigger pieces: decide before building
19. Zones, positions and a map (pp. 284 and 295): the owner's call ("not decided" list).
20. GM challenges: gated challenges, breakthrough and setback effects, a hazard cost calculator, the environment's turn (pp. 327 to 333): the owner's call.
21. Character creation:
    - DONE 2026-12-02 (batch 4): mixed heritage (p. 99); the Expert's extra value in Creation in Play (p. 138; the Lifepath has the field since Phase 3).
    - DONE 2026-12-02 (Phase 3): the Ship's Doctor's two focuses (p. 137).
    - The owner's call: supporting characters nobody plays (pp. 144 and 145); role benefits wired into the dialogs (pp. 135 to 139).
22. Starships: the Captain's Yacht and Attack Fighter (p. 235), saucer separation, landing gear, grappler, silent running, the number of small craft in use: the owner's call.
23. Tables in our own words: treknobabble and medical-babble (pp. 266 and 267), the attribute and department pairs (pp. 91 and 92): the owner's call.

### Rulings for the owner: all settled and built
- Ship damage (pp. 311 and 348): no conflict. BUILT 2026-12-02 (rules.js npcShipBeaten).
- Untapped Potential (p. 127): several ratings may sit at the lowered ceiling. BUILT 2026-12-02 (lifepath.js limits).
- Reprimands (pp. 174 and 175): every die in the complication range adds one, as the app already did.
- Glancing Impact (p. 158): +2 Resistance only after the pilot wins an opposed Evasive Action roll, until their next turn. BUILT 2026-12-02 (rules.js glanceOn).

## Core Rulebook coverage: Character Creation (pp. 85 to 147)
Checked by Claude Sonnet 5.5, 2026-12-02. Status counts at the end.

Short names: LP = data/lifepath.json; lifepath.js `derive` = src/lifepath.js; builder = src/builder.js; CIP = src/inplay.js; support = src/support.js; define = `playerDefine` in src/requests.js and `defineDlg` in src/player.js.

### Player Characters: elements (pp. 86 to 89)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Two methods of creation: lifepath, creation in play | 86 | Automated | builder start screen (Lifepath / Quick "Creation in Play") | Both reachable from builder.js start and the phone. |
| Main vs supporting vs NPC types of character | 86 | Tracked | roster kinds `pc`, `support`, `npc` | Supporting characters are separate cards (support.js). |
| Traits: species trait plus career trait, no fixed maximum, can be negative | 87 | Tracked | `derive` collects species, career and event traits; sheet shows traits | Trait effects on Difficulty are applied by the GM; trait tags exist in tags.js/roller. |
| Values: several, at least one helpful and one troublesome, can change and conflict | 87 to 88 | Tracked | LP.final.values 4; `derive` r.values; phone Values card (player.js valuesHtml) | The "one helpful, one troublesome" advice is not checked (judgement). |
| Values: sample list | 96 | Reference | LP.sampleValues (8 only) as suggestion chips (builder `sugg`) | The book lists about 80; app has 8, plus each Career and Environment hint text. Minor. |
| Attributes: six, range 7 to 12 for humanoids, 8 average | 88 | Automated | `derive` starts at 7, caps 12 (LP.final) | Non-humanoid range is left to NPC code. |
| GM picks the attribute when several could apply | 88 | Not app material | none | Table judgement. |
| Attribute suggested uses (six lists) | 88 to 89 | Reference | builder one-line descriptions (builder.js ~line 255) | Only a one-line gloss per attribute, not the "might use Control when" lists. Unsure whether guide.js repeats them; searched data/*.json, guide*.js. |
| Fitness is not strength: strength comes from the species trait and the Difficulty | 90 | Not app material | none | Advice. |
| Departments: six, 0 to 5, main characters at least 1 each | 90 | Automated | `derive` starts every department at 1; cap 5 | |
| Attribute + department = target number; focus doubles successes at or below department; no focus only 1s | 90 | Automated, see notes | rules.js `scoreDie`, roller | Belongs to Chapter 7 but is the roll core. |
| Attribute x department interaction table (36 pairings) | 91 to 92 | Missing | none. Refreshed 2026-12-18: still missing (no table or book-page button for pp. 91 and 92 in src or data). | Book gives example uses for each attribute with each department. App only has the one-line gloss and GM-can-swap-pairing note (data/tasks.json line 41). Searched data, src, CHANGELOG. |
| Stress track = Fitness, modified by species, talents, other factors | 93 | Automated | rules.js `stressMaxOf` / `stressAttr`; `derive` r.stress; roster PC form; phone | CHANGELOG F4 (2026-11-xx). Reads species ability text and talent text ("Vulcan Control", Tough etc.). |
| Focuses: six, narrower than a department, usable on any task where logical | 93 | Tracked | LP.final.focuses 6; focus pick in roller | App does not check a focus is "narrow enough" (judgement). |
| Sample focuses table (by department) | 94 to 95 | Reference | per-Upbringing / Career / Event focus suggestions (LP); not the full table | The full six-column list is not in the app. Minor. |
| Talents: bonuses with requirements; species abilities and role benefits are not selectable talents | 95 | Automated, see notes | builder `talentList` / `reqCheck` (department/attribute requirements evaluated; species, traits "for the GM") | `reqCheck` greys out failing talents but does not block ticking them. |

### Step One: Species (pp. 99 to 114)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Start attributes 7, departments 1 | 99 | Automated | `derive` | |
| Final limits 12 / 5, one at the cap; corrected at the end | 99, 132 | Automated | `limits()` in lifepath.js; Finishing Touches step | Over-cap points come off and are placed elsewhere (see Step Seven). |
| Species gives +1 to three attributes | 99 | Automated | `spBonus`, `spAttrs`; "any three" (Human) and "either" patterns handled | |
| Species trait is added | 99 | Automated | `derive` r.traits | |
| Species ability is automatic, cannot be picked later | 99 | Automated | builder shows ability; `sheetOut` special; sheetfrom.js chip | Ability text added to the sheet as a chip. |
| Mixed heritage: two species, one primary, both traits, counts as both for talent requirements | 99 | Automated | none. Refreshed 2026-12-04: batch 4 (CHANGELOG): heritage kept, used for talent requirements | Builder takes one species only. Searched CHANGELOG, HANDOFF, builder, lifepath for mixed/heritage/half. A second trait can be typed by hand only if a trait box exists (career trait only). |
| Species present: Andorian, Aenar, Bajoran, Betazoid, Cardassian, Denobulan, Ferengi, Human, Klingon, Orion, Romulan, Tellarite, Trill, Vulcan | 100 to 113 | Automated | data/species_core.json (14 entries, pages 100 to 113) | All 14 Core species exist with attributes, trait, ability text. Era/other-book species are in species_a/b/era. |
| Andorian: Intense (bonus Momentum per d20 bought with Threat, not saved) | 100 | Reference | species_core text shown in builder and as sheet chip | No roller reminder or automation (talentfx.js has no entry). |
| Aenar: Telepathic (see Telepathy talent) | 101 | Reference | species_core text, chip | |
| Bajoran: The Will of the Prophets (1 Determination once per adventure when GM spends 3+ Threat at once) | 102 | Reference | species_core text, chip | No prompt when the GM spends Threat; no once-per-adventure tracker. |
| Betazoid: Telepathic (Telepathy or Empathy talent) | 103 | Reference | species_core text, chip | |
| Cardassian: Healthy Suspicions (add 1 Threat, ask if NPC lies; GM must answer truthfully) | 104 | Reference | species_core text, chip | No Threat button tied to it. |
| Denobulan: Breadth of Study (two additional focuses) | 105 | Automated | species_core text only. Refreshed 2026-12-04: Phase 3 fix: rules.js extraFocuses counts Breadth of Study | Builder asks for exactly 6 focuses (`F.focuses` in `derive`, "You need N more" in builder.js ~567); checkCharacter (charcode.js) demands exactly 6, so a Denobulan with 8 fails the check. Species data says "two additional focuses". Searched src for Breadth/additional focus. |
| Ferengi: The Great Material Continuum (once per session, Opportunity Cost of an item -1, min 0) | 106 | Reference | species_core text, chip | Not linked to the equipment/Opportunity Cost dialog. |
| Human: Faith of the Heart (using a value for Determination also adds 1 Momentum to the group pool) | 107 | Reference | species_core text, chip | The phone's value dialog (player.js valueSheet) has no Human reminder or Momentum button. |
| Klingon: Brak'lul (+1 Protection stacking with armor; others re-roll a d20 on First Aid on you) | 108 | Reminder | rules.js `SPECIES_PROT` (Klingon all 1, stun 1); roster `protOf`; hit dialog. Refreshed 2026-12-04: Protection Automated; the First Aid re-roll is a note beside Defeated and Dying (sheetview.js brakNote) | Protection is Automated. First Aid re-roll is not implemented; HANDOFF item 8 and CHANGELOG list it as left to the GM, on purpose. |
| Orion: Never at Face Value (once per scene, 1 Threat for a question as if Obtain Information) | 109 | Reference | species_core text, chip | |
| Romulan: Paranoia (adversary taking first turn costs 1 more Threat) | 110 | Reference | species_core text, chip | The first-turn Threat cost in the action-scene start is not adjusted. Searched tracker.js, play.js for "paranoia". |
| Tellarite: Sturdy (+1 Protection vs Stun only; take 1 Stress to ignore a physical-hindrance complication) | 111 | Tracked | `SPECIES_PROT` Tellarite stun 1: Protection applied. Refreshed 2026-12-04: Protection vs Stun Automated; the 1-Stress shrug-off of a physical hindrance is not built (could join rules.js SHRUG) 2026-12-04: the shrug-off built ("Ignore a physical complication", rules.js SHRUG hinder, 1 Stress; card and phone). | Stun-only Protection is automated; the Stress-to-ignore-complication option is not a button or reminder. |
| Trill: Patient (bonus Momentum for each d20 bought with Momentum, not saved) | 112 | Reference | species_core text, chip | No roller automation. |
| Vulcan: Mental Discipline (Stress max from Control; 2 Stress to avoid an emotion trait; Fatigued raises such a trait's Potency by 1; Mind Meld talent) | 113 | Tracked | Stress from Control is Automated (`stressAttr`, `stressRule`); lifepath.js stx; rules.js `speciesWeapons` (Nerve Pinch). Refreshed 2026-12-04: 2026-12-02: "Resist an emotion" on the card and phone (rules.js SHRUG); Fatigued Potency note | The 2 Stress to avoid an emotion trait and the Fatigued Potency note are not implemented (HANDOFF item 8, CHANGELOG 2026-11: "left to the GM"). |
| Species Protection, Stress maximum, weapons applied from species | 108 to 113 | Automated, see notes | Protection: `speciesProtection` (Klingon, Tellarite in Core); Stress: Vulcan; weapons: Nerve Pinch via talent | No Core species grants a weapon besides Vulcan's Nerve Pinch talent (p. 154, outside range). |
| Species name lists, sample values per species | 100 to 113 | Missing | none. Refreshed 2026-12-18: still missing. | species_core has no sample values or names. Flavour; minor. |
| Augments and cyborgs: Augment / Cyborg trait, optional Augment talents | 114 | Missing | none. Refreshed 2026-12-18: still missing (no Augment or Cyborg trait in the builder's trait suggestions, builder.js:614). | No trait suggestion or Augment option in the builder; a player can still type any trait on the career step. Minor. |
| Unusual or unique species: GM approves, three attributes +1, custom ability | 114 | Not app material | species_a/b/era cover published ones | No custom-species form (checked builder). Table judgement. |

### Step Two: Environment (pp. 115 to 116)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Choose or roll d20 on Random Environment (1-3 Another Species, 4-6 Busy, 7-9 Frontier, 10-12 Homeworld, 13-15 Isolated, 16-18 Starship, 19-20 roll again or choose) | 115 | Automated | LP.environments `roll` ranges; builder `rollFor` (re-rolls 19-20 at builder.js ~1017) | |
| Gains a value, +1 attribute, +1 department | 115 | Automated | `derive` env step | Value may be left blank. |
| Another Species' World: another species' attribute, any one department | 115 | Automated | `envAttrOpts` special "otherSpecies", `d.env.other` | |
| Busy Colony: Daring or Presence; Command, Security or Science | 115 | Automated | LP: matches | |
| Frontier Colony: Control or Fitness; Conn, Security or Medicine | 115 | Automated | LP: matches | |
| Homeworld: one of the species' attributes; Command, Security or Science | 116 | Automated | `envAttrOpts` "speciesAttr" | |
| Isolated Colony: Reason or Insight; Engineering, Science or Medicine | 116 | Automated | LP: matches | |
| Starship or Starbase: Control or Insight; Command, Conn or Engineering | 116 | Automated | LP: matches | |

### Step Three: Upbringing (pp. 117 to 119)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Choose or roll d20 (1-3 Agriculture, 4-6 Artistic, 7-9 Business, 10-12 Diplomacy, 13-15 Science, 16-18 Military, 19-20 again) | 117 | Automated | LP.upbringings `roll`; `rollFor` | |
| Accept or rebel changes the three attribute points (1+2 split) | 117 to 119 | Automated | `derive` upbringing: `up.accept` / `up.rebel`; all six upbringings checked against the book | Values match (e.g. Agriculture 1 Control + 2 Fitness / 1 Presence + 2 Reason). |
| +1 to one department from the Upbringing's list | 117 to 119 | Automated | `up.dept` lists match book | |
| One focus, related to the Upbringing | 117 | Automated, see notes | `d.upb.focus` required; suggestion chips from the book's examples | "Related" is not checked. |
| One talent, choosable now or at the end | 117 | Automated, see notes | LP notes; talent pick is in Step Seven | The builder never ties the talent to the Upbringing step: all four talents are picked together at the end (4 total). |

### Step Four: Career Path (pp. 120 to 126)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Choose or roll d20 (1-4 Officer, 5-8 Enlisted, 9-10 Intelligence, 11-12 Diplomatic, 13-14 Physician, 15-16 Scientist, 17-18 Official, 19-20 Trader) | 120 | Automated | LP.careers `roll`; `rollFor` | |
| Career gives a trait, a value, 3 attribute points, 2+1+1 departments, three focuses, one talent | 120 | Automated | `derive` career step; need messages | |
| Three points: +1 on three attributes, or +2 and +1 | 120 | Automated | `derive` ("Spend 3 attribute points ...") | |
| Starfleet Officer: track roll d20 (1-6 Command, 7-12 Operations, 13-18 Sciences, 19-20 again) | 120 | Automated | LP.trackRoll; builder ~1037 | |
| Command track: major Command or Conn; no department over 4 at this step | 121 | Automated | LP `sf-command` major + `cap4` | |
| Operations track: major Engineering or Security; cap 4 | 122 | Automated | `sf-operations` | |
| Sciences track: major Science or Medicine; cap 4; optional specialty trait | 122 | Automated | `sf-sciences`, `traitNote` | |
| Enlisted: major Conn, Security, Engineering or Science; cap 4; trait Starfleet Crew | 123 | Automated | `sf-enlisted` | |
| Intelligence: major Command or Security; cap 4 | 124 | Automated | `sf-intelligence` | |
| Diplomatic Corps: Command +2; cap 4; trait Diplomat or Ambassador | 124 | Automated | `diplomat` | |
| Civilian Physician: Medicine +2; may move 1 point from a non-raised department to a non-raised one | 125 | Automated | `swap` in `derive`; builder only offers departments not raised in this step | |
| Civilian Scientist/Engineer: Science or Engineering +2; at least one attribute point on Reason; move a point | 125 | Automated | `attrNeed: reason`, `swap` | |
| Civilian Official: Command +2; at least one on Insight or Presence; move a point | 126 | Automated | `attrNeed`, `swap` | |
| Civilian Trader: Command +2; at least one on Insight or Presence; move a point | 126 | Automated | `trader` | |
| At least one focus should relate to the career or department raised | 121 to 126 | Reminder | builder text "At least one should fit this career" | Not checked. |
| Civilians: no rank unless GM allows | 123 | Reminder | rank select "None, or decide at the table" | Rank options are not hidden for civilians. |
| Non-Federation characters use Starfleet careers for their own military | 120 | Not app material | none | Table judgement. |
| Campaign limits on careers | n/a | Tracked | `campCareerOk` | App extra (GM campaign limits). |

### Step Five: Experience (pp. 127 to 128)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Choose (not roll) Novice, Experienced or Veteran; Veteran if random | 127 | Reminder | LP.notes; builder has no roll for Experience | |
| Novice: value showing inexperience, talent Untapped Potential | 127 | Automated | `derive` novice: talentsAuto, attribute pick required | |
| Untapped Potential: pick an attribute; caps 11 / 4 while held | 127 | Automated | `derive`, checkCharacter, `cipDerive` use `untappedAttrMax` 11 / `untappedDeptMax` 4 and also "only one at the cap". Refreshed 2026-12-04: ruling built 2026-12-02 (lifepath.js limits, inplay.js, rules.js devChange) | Book (p. 132) says for Untapped Potential no attribute above 11 and no department above 4, instead of the "only one at the maximum" rule; the app also allows only one attribute at 11 and one department at 4. Wording is ambiguous; rules_test.js line ~597 expects the strict reading. Unsure. |
| Untapped Potential: after a success with bought dice roll d20 for bonus Momentum or Threat | 127 | Reference | LP.experienceTalents text; chip on card (sheetfrom.js adds chosen attribute) | Not in talentfx.js, so no roll-dialog prompt. Searched talentfx, player, roller. |
| Untapped Potential: rank at most Lieutenant (jg) or Petty Officer | 127, 140 | Automated | builder `rankOpts` filters ranks (LP.ranks.untappedMax) | |
| Experienced: any value, any talent | 128 | Automated | `derive` | |
| Veteran: value reflecting experience; talent Veteran | 128 | Automated | `derive` | |
| Veteran: on spending Determination roll d20, at or under Control gets it back | 128 | Reference | LP.experienceTalents text; chip | Not automated; no prompt on spending Determination (player.js). |
| Veteran: rank at least Lieutenant Commander or Chief Petty Officer | 128, 140 | Automated | `rankOpts` filters (LP.ranks.veteranMin) | |
| Age guidance by experience | 127 | Not app material | optional Age field | Free text. |

### Step Six: Career Events (pp. 128 to 131)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Two Career Events, chosen or rolled d20 (20 events) | 128 | Automated | LP.careerEvents (20); `rollFor` | All 20 attribute/department pairs match the book. |
| Each event: +1 attribute, +1 department, one focus | 128 | Automated | `derive` ev step | "Any" attribute/department asks for a pick. |
| Optional trait from an event (Inventor of X, Friend to the X, injury) | 129 to 131 | Automated | `e.trait` field | Optional text box. |
| Rolling more than twice: mix and match, max 2 attributes, 2 departments, 2 focuses | 128 | Not app material | LP.notes only | Builder offers exactly two events, so it enforces the cap. |
| Younger characters may have had events during training | 128 | Not app material | none | |
| Campaign era restrictions on events | n/a | Tracked | `campEventStatus` | App extra. |

### Step Seven: Finishing Touches (pp. 132 to 134)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Extra talent to reach four; any unchosen talents picked now | 132 | Automated | `r.talentNeed` = 4 minus automatic ones | |
| Final value (4 values total) | 132 | Automated | `d.fin.value`; LP.final.values 4 | Blank values allowed and noted. |
| Attributes: nothing over 12, one at 12; reduce and move points, then +1 to two attributes | 132 | Automated | `limits()`, `moveA`, `plusA` | Tested in tools/rules_test.js (limits). |
| Departments: nothing over 5, one at 5; reduce, move points, then +1 to two departments | 132 | Automated | `limits()`, `moveD`, `plusD` | |
| Six focuses plus extras from species or talents | 132 | Automated | `derive` requires exactly `F.focuses` 6. Refreshed 2026-12-04: Phase 3 fix: rules.js extraFocuses | Extras (Denobulan Breadth of Study, Ship's Doctor role) are not asked for or allowed. See above. |
| Final check: 56 attribute points, 16 department points, species ability, 4 values, 4 talents, 6 focuses | 132 | Automated | `derive` totals; charcode.js `checkCharacter` for imported characters (shown on the GM approval card) | Creation-in-Play open slots count toward the totals. |
| Personal details: name, age, pronouns, personality, appearance, relationships | 132 to 135 | Tracked | name required (`need("per")`), pronouns, age fields | Personality and appearance are free text on the sheet or notes; no dedicated fields. |
| Pastime (optional, may be used as a focus if it comes up) | 133 | Tracked | `d.fin.pastime` with sample chips (LP.samplePastimes); phone keeps pastime | Use-as-a-focus ruling is the GM's call. The Quick (CIP) path has no pastime box. |
| Role chosen with the group; gives a Role Benefit | 132, 135 | Tracked | builder role select (LP.roles) | Benefit text is placed on the sheet; see roles below. |
| Rank decided here, restricted by experience | 132, 140 | Automated | `rankOpts` | |
| Equipment: uniforms, communicator, tricorder, sidearm, tools | 141 | Reference | LP.equipment; sheetOut builds "Communicator, tricorder, uniforms" and sidearm text | Sidearm line is derived from the career id (type-1 / type-2 rule is written out, not computed from rank or role). Does not add the medkit/toolkit or compensating gear. |
| Derived: Stress track | 132 | Automated | `r.stress` | |
| Derived: Determination starts at 1 | n/a | Tracked | requests.js (new PC `det: 1`), roster PC form | Printed sheet has "up to 3". |
| Derived: Reputation 3 | n/a | Reference | printed record only ("Reputation 3", builder ~1645); develop.js tracks Reputation changes | Reputation is not stored on the character card from the builder; develop.js owns it afterwards. Unsure whether a new PC starts at 3 in the roster: searched develop.js, requests.js. |
| Lifepath summary: bonus damage rating | 98 | Not app material | LP.notes | The book names a bonus damage rating but has no rule for it (the app notes this). |
| Lifepath dice optional: players may ignore rolls | 97 | Automated | every step has choose and "Roll a d20" | |

### Character Role (pp. 135 to 139)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Roles chosen last; GM may skip for other styles of game | 135 | Reminder | builder "often decided with the group" | Role is optional in the builder. |
| 20 roles: Service (CO, XO, Ops Manager, Chief Engineer, Chief of Security, Chief Tactical, Flight Controller, Navigator, Science Officer, CMO, Ship's Doctor, Counselor, Communications) and Other (Bodyguard, Expert, Intelligence Agent, Merchant, Political Liaison, Translator) | 135 to 139 | Reference | LP.roles with benefit text; shown on the card as "Role benefit" | All are present. Benefit text is placed as a sheet note only. |
| Commanding Officer: spend Determination to give another character 1 | 135 | Reference | LP.roles | Not wired into the Determination buttons. |
| Executive Officer: 3 Momentum to refund an ally's Determination | 136 | Reference | LP.roles | |
| Operations Manager: equipment trait grants a re-roll | 136 | Reference | LP.roles | |
| Chief Engineer: engineering teams cost 1 less; 1 Momentum re-roll on repairs / pushing | 136 | Reference | LP.roles | Not in talentfx.js or the ship dialogs (searched roller, ships, stations, shipfire for "role"). |
| Chief of Security: security teams cost 1 less; 1 Momentum to make enemy's next Attack +1 Difficulty | 136 | Reference | LP.roles | |
| Chief Tactical Officer: ship weapon damage increase costs 1 Momentum | 137 | Reference | LP.roles | Shipfire's damage cost does not read the role. |
| Flight Controller: Conn for flight engineering; bonus Momentum on pilot success | 137 | Reference | LP.roles | |
| Navigator: Conn for astrophysics / navigation; 1 Momentum ignores a complication | 137 | Reference | LP.roles | |
| Science Officer: extra Obtain Information question on sensor/tricorder success | 137 | Reference | LP.roles | |
| Chief Medical Officer: medical teams cost 1 less; assisted Medicine task gives bonus Momentum | 137 | Reference | LP.roles | |
| Ship's Doctor: two additional medical focuses; no medical supporting characters through Crew Support | 137 | Missing | LP.roles text only. Refreshed 2026-12-04: the two focuses are Automated (charcode.js ROLE_FOCUSES); the rest of the role benefit is in the owner's "role benefits in the dialogs" (Priorities 21). Refreshed 2026-12-18: still missing: the Crew Support limit (support.js has no role check). | Extra two focuses are not asked in the builder (fixed 6); Crew Support dialog does not block medical supporting characters. Searched support.js, builder.js. |
| Ship's Counselor: re-roll assist die on emotional trait; counselling scene lets a value be rewritten + 1 Determination | 138 | Reference | LP.roles | |
| Communications Officer: ship's die counts as 1 for Computers/Communications assist | 138 | Reference | LP.roles | |
| Bodyguard, Merchant, Intelligence Agent, Political Liaison, Translator benefits | 138 to 139 | Reference | LP.roles | The Political Liaison's extra Directive and the Merchant's three-item Opportunity Cost waiver have no UI. |
| Expert: one additional value; chosen focus gives 1 bonus Momentum on success | 138 | Missing | LP.roles text only. Refreshed 2026-12-04: the extra value is built (batch 4, Creation in Play); the focus's bonus Momentum is in "role benefits in the dialogs" (Priorities 21). Refreshed 2026-12-18: still missing: the focus's bonus Momentum (no role benefit in roller.js or talentfx.js). | No extra value slot in the builder (values total fixed at 4). |
| One role per ship rules (one CMO or doctor, one second-in-command) | 135 to 137 | Not app material | none | |

### Rank (p. 140)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Officer ranks Ensign to Fleet Admiral (12) and enlisted Crewman to Master Chief (9) | 140 | Automated, see notes | LP.ranks; builder `rankOpts` | Cadet is not offered. |
| Veteran minimum rank; Untapped Potential maximum rank | 140 | Automated | `rankOpts` | |
| Civilians need no rank | 140 | Reminder | "None, or decide at the table" | |
| Supporting characters not above lieutenant | 147 | Automated | support.js `SUP_RANKS` | |

### Creation in Play (pp. 142 to 143)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Step one: choose role; trait for career | 142 | Automated | builder CIP form; `cipDerive` requires role and trait | |
| Assign attributes 10, 10, 9, 9, 8, 7 | 142 | Automated | `CIP.attrs`; `cipDerive` requires each rating placed once | |
| Species: +1s, trait and ability | 143 | Automated | `cipDerive` with `spBonus`/`spAttrs` | |
| Two departments: 5 and 3, or 4 and 4; other four blank; one should match division (Starfleet) | 143 | Automated, see notes | `CIP.splits`; `d1`/`d2` | "One should match the division" is not checked. |
| One value now | 143 | Automated | `cipDerive` | |
| Open slots: 3 values, 6 focuses (plus extras), 4 talents, four departments (3, 2, 2, 1) | 143 | Tracked | `open` object in sheet; `cipOpenText`; phone "not set yet" rows (player.js adHtml, openRow) | |
| Define a value during a task: gain 1 Determination immediately | 143 | Automated | define / `playerDefine`: adds value, `det + 1` (cap 3), logs | |
| Define a focus for a task | 143 | Automated | define; phone roll dialog "A new focus" and `setfocus` | |
| Define a department when called on, use one of 3, 2, 2, 1 once each | 143 | Automated | `playerDefine` dept; `setdept` in roll dialog; used ratings are removed | |
| Define a talent during play, requirements met, no retroactive benefit | 143 | Reminder | `playerDefine` talent; dialog text says "you must meet its requirements" | The requirement is not checked (free text). The new talent appears as a chip but is not wired into talentfx unless the name matches. |
| Pastime defined whenever | 143 | Missing | none in the CIP path. Refreshed 2026-12-18: still missing (the Creation in Play draft sets pastime "", builder.js:852; no Edit field). | Searched builder aao form and player.js. Minor. |
| Final check still applies, open slots counted | 143 | Automated | `checkCharacter` (op.depts etc.) | |
| Starting mission guidance; fully developed after first adventure | 143 | Not app material | none | |
| Keep "Untapped Potential" in CIP limits | n/a | Automated | `cipDerive` talents-based limit | Same strictness question as above. |

### Supporting Characters (pp. 144 to 147)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Supporting characters created on demand, owned by the group; a player chooses one at scene start | 144 | Tracked | support.js, roster cards with `sceneId` | Scene membership is tracked per card. |
| Player controls only one character per scene; others "uncontrolled" | 144 | Not app material | none | Table procedure. |
| Uncontrolled characters: minor actions only; no major action with Difficulty above 0 unless Directed; may Assist once per round; no turn in combat | 144 to 145 | Missing | none. Refreshed 2026-12-18: still missing. | Searched src, data, CHANGELOG for "uncontrolled" (only a species_a note mentions it). |
| An uncontrolled character may take an Injury instead of a PC; a PC who is Injured can take over one | 145 | Missing | none. Refreshed 2026-12-18: still missing. | Hit dialog has "Take the Injury (Defeated)" for the target only. |
| Uncontrolled characters as a trait to enable or ease a task | 145 | Missing | none. Refreshed 2026-12-18: still missing. | |
| Crew Support caps the supporting characters introduced per adventure | 146 | Tracked | support.js `crewSupport`, `csLine`; limit from the ship; "New adventure" resets | Warns when over the limit; does not block. Dedicated-department pools (pp. 219 to 220) also tracked. |
| Previously created supporting characters count only when introduced | 146 | Tracked | `csSpend` on bring-back | |
| Creation Step 1: purpose, department, trait | 147 | Automated | supDlg step 1 | |
| Step 2: attributes 10, 9, 9, 8, 8, 7 plus species | 147 | Automated | `SUP.normal.attrs`; each rating used once | |
| Step 3: departments 4, 3, 2, 2, 1, 1; highest matches the purpose | 147 | Automated | `SUP.normal.depts`; `supStats` checks the highest | |
| Step 4: three focuses, one for the purpose | 147 | Automated | `SUP.normal.focuses` 3 | |
| Step 5: equipment, name, rank no higher than lieutenant | 147 | Automated, see notes | step 5 rank list (Crewman to Lieutenant) | Equipment is a text note only. |
| Supervisory characters: cost 2 Crew Support | 147 | Automated | `SUP.supervisory.cost` 2 | |
| Supervisory: attributes 10, 10, 9, 9, 8, 8; departments 4, 4, 3, 2, 2, 1; four focuses; one value; Determination 1; Stress = Fitness | 147 | Automated | `SUP.supervisory`; `det: 1`; `supStress` | |
| Improvement when re-introduced: +1 focus (3x), value (4x), talent (4x), attribute +1 (once), department +1 (once) | 146 | Automated, see notes | `IMP`, `backDlg` / `onDlg("back")`; tracked in `improved` | One option per return; extras blocked once used up. Talent requirement not checked ("They must meet its requirement" text). |
| Once a supporting character has a value they gain a Stress track | 146 | Automated | `supStress`: 1 value gives half of main character's Stress (rounded up); 2+ values gives full. Refreshed 2026-12-04: Phase 3: supStress reads pp. 146, 147, 278 and 291 together; correct | Matches the Core Chapter 8 supporting-character Stress rule (p. 278, CHANGELOG 2026-11-16), though p. 146 only says "gain a Stress track". Not a contradiction; flagged for awareness. |
| Supporting characters improve as part of a main character's advancement | 146 | Automated | develop.js step `support` (training a supporting character) | |
| Main cast replacement, promotion to senior staff with a role, reassignment | 146 | Not app material | none | Table judgement; no special UI (promotion of a supporting character is not a feature). |
| Species ability carried for supporting characters | 147 | Tracked | support.js `special` chip | Protection and Stress apply (shared code), others text only. |

## Summary
Counts (rows in the tables above): Automated 78, Tracked 15, Reminder 6, Reference 31, Missing 11, Differs 6, Not app material 12.

Top gaps (Missing or Differs):
1. Denobulan Breadth of Study (p. 105): two extra focuses are not allowed; builder and `checkCharacter` demand exactly 6, so a correct Denobulan fails the rules check.
2. Ship's Doctor role (p. 137) and Expert role (p. 138): the extra two medical focuses and the extra value are not offered (builder fixes 6 focuses, 4 values); Ship's Doctor's Crew Support restriction is not enforced.
3. Mixed-heritage characters (p. 99): no second species or second trait, no "counts as both" for talent requirements.
4. Uncontrolled supporting characters (pp. 144 to 145): no rules for minor-action-only, no Difficulty above 0 without Direct, Injury substitution, or as a trait; nothing in the app.
5. Untapped Potential (p. 127/132): app caps attributes at 11 and departments at 4 and also allows only one at the cap; the book's wording suggests only the ceiling changes (ambiguous). The talent's d20 Momentum/Threat roll and Veteran's Determination refund roll are only text on the card (no roll prompt).
6. Species abilities beyond Protection and Stress (pp. 100 to 113): Intense, Patient, Faith of the Heart, Will of the Prophets, Healthy Suspicions, Never at Face Value, Great Material Continuum, Paranoia are text on the card only; no roller or Threat/Momentum prompt (Core species ability roll reminders, none in talentfx.js).
7. Klingon Brak'lul First Aid re-roll, Vulcan Mental Discipline 2-Stress option and Fatigued Potency note, Tellarite Sturdy complication option (pp. 108, 111, 113): left to the GM on purpose (HANDOFF item 8).
8. Role benefits (pp. 135 to 139): only text on the sheet; none are wired into ship dialogs, roller or Determination buttons (Chief Engineer re-roll, Chief Tactical damage cost, Chief of Security difficulty, CO/XO Determination).
9. Attribute x department interaction table (pp. 91 to 92) and the full sample focus table (pp. 94 to 95): not in the app (only short glosses and per-step suggestions).
10. Creation in Play: pastime cannot be defined in the quick path (p. 143), and a defined talent's requirements are not checked (p. 143).

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Confirmed against the book and the code: Denobulan Breadth of Study gives two extra focuses (p. 105), and charcode.js checkCharacter demands exactly 6, so a correct Denobulan is flagged. Settled: a new player character starts at Reputation 3 in the app: a missing value counts as 3 (rules.js repOf), shown on the GM and phone sheets: Automated. Untapped Potential stays Unsure: the book's wording on how many ratings may reach the cap needs the owner's reading.

## Core Rulebook coverage: Talents and Development (pp. 148 to 175)
Checked by Sonnet 5.5, 2026-12-02. Status counts at the end.

Conventions for this file. "Data" = data/talents.json (all 163 Core talents on pp. 149 to 165 are present, with the right page and a requirement that matches the book on every one; the counts per section match the book). "Roll dialog" = TALENT_FX / TALENT_OTHER in src/talentfx.js: a talent with a tick-box that changes the numbers is marked Automated (the roller ticks it, the dialog does the maths); a talent that only prints a line or offers a re-roll button is Reminder. Reference = only the Data entry (shown in the builder's talent list and in Reference). Missing is used only where the app already works out that very quantity (Protection, Crew Support, the cost of Keeping the Initiative, an Unarmed Strike) and the talent is not applied to it.

### Talents: how they work (p. 148)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| A main character starts with four talents | 148 | Automated | src/lifepath.js (`r.talentNeed`), src/builder.js talent step | Builder asks for the number the Lifepath gives. |
| Talent requirements (rating, species, trait, role) must be met | 148 | Automated, see notes | src/builder.js `reqCheck` | Department and attribute minimums are checked (including "A or B" and "A and B"); species talents show "Needs GM permission" unless the species matches; trait, role, focus and "not the commanding officer" requirements are left to the GM (shown, not checked). Not checked: Theory into Practice needing Testing a Theory (shown as GM judgement). |
| Each talent may be taken only once unless noted | 148 | Automated | src/builder.js (one checkbox per talent name; `tch` holds one choice per talent). Refreshed 2026-12-04: batch 4: the builder's talent limits | The talents the book lets you take again (Bold and Cautious per department, Augmented Ability per attribute, Personal Effects) can be ticked once only in the builder. Bold with Cautious on the same department, and Joined with Former Initiate, are not blocked (only the two android constructions are, via `excludes`). The roll dialog does read several "Bold (X)" entries typed on a sheet. |
| Talents may be renamed without changing the rules | 148 | Not app material | none | Players can type any name on a sheet; the roll dialog matches by the book name only, so a renamed talent gets no reminder. Unsure whether that matters: not searched beyond talkey in talentfx.js. |

### General talents (pp. 149 to 150)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Back-Up Plans (Control 9+): +1 group Momentum when you or an ally fail while present | 149 | Reminder | talentfx.js TALENT_FX, shown on a failed crew roll | |
| Bold (X): re-roll one d20 when dice were bought with Threat, in the chosen department | 149 | Reminder | talentfx.js (re: 1, phone re-roll button), rules.js TALENT_CHOICE, builder choice | Choice of department is asked in the builder. Cannot be taken twice (see p. 148). |
| Calm and Logical (Reason 11+): 1 Stress to suppress a mood trait for a task | 149 | Reminder | talentfx.js | Says to set the trait to "No effect" in the dialog; the Stress is not taken for you. |
| Cautious (X): same, when Momentum bought the dice | 149 | Reminder | talentfx.js, TALENT_CHOICE | As Bold. |
| Close-Knit Crew: +1 Momentum at scene start if the pool is lower than the number of holders | 149 | Reference | Data only | The group Momentum pool is tracked; nothing counts holders at scene start. |
| Collaboration (X): spend 1 Momentum so an ally uses your department rating and one focus | 149 | Automated | talentfx.js TALENT_OTHER role "ally" (fx collab, cost 1), roller.js, player.js | Also works when the holder is a different player character. |
| Constant Presence: supporting character only; no Crew Support to bring back, +1 Determination first use | 149 | Reference | Data only | builder.js `reqCheck` rejects it for main characters. support.js never waives Crew Support for it (searched src for the name: no hit). Supporting characters' talents are free text. |
| Constantly Watching: re-roll 1d20 to find a hidden enemy; the GM pays 2 extra Threat for an NPC to go first | 149 | Reminder | talentfx.js (re-roll only) | The extra 2 Threat for an NPC first turn is not applied or mentioned (play.js initiative has no Threat cost for it). |
| Dauntless: 2 Stress to ignore an intimidation attempt | 149 | Reminder | talentfx.js roll reminder (2026-12-04) | |
| Extra Effort (Fitness 9+): Difficulty -1 (min 0), then Stress equal to the original Difficulty | 149 | Automated, see notes | talentfx.js (fx diff -1, floor 0, stress) | The Stress is shown after the roll, not applied to the Stress track. |
| Indefatigable (Fitness 11+): -1 Difficulty on each retry in the same scene | 149 | Automated | talentfx.js | Tick when it is a retry. |
| Gut Feeling (Insight 11+): the GM pays 2 more Threat for reinforcements or a Reversal | 149 | Reference | Data only | |
| Methodical Planning (Reason 9+): assist from afar with a plan trait; no turn used in combat | 150 | Reminder | talentfx.js TALENT_OTHER role "ally", roller.js | |
| No Hesitation (Daring 9+): 1 Threat to take the first turn of a round | 150 | Reference | Data only | play.js has the initiative flow but no such option. |
| No Pain, No Gain (Daring 11+): may Succeed at Cost on a failed, unopposed Daring task | 150 | Reminder | talentfx.js | |
| Personal Effects: an uncommon item; may be taken more than once | 150 | Reference | Data only | |
| Quick Survey (Insight 9+): one free Obtain Information question at scene start | 150 | Reminder | talentfx.js TALENT_MOMENTS "start": in the new scene's note (roster.js startTalents, 2026-12-04) | |
| Reassuring (Presence 9+): spend Momentum so an ally recovers 1 Stress (max 3) | 150 | Reminder | talentfx.js reminder with a Presence success (2026-12-04) | Stress is tracked; the Momentum spend is not offered. |
| Second Wind: spend Determination at turn start to remove Defeated and recover up to half max Stress | 150 | Reminder | sheetview.js windNote beside Defeated: sheet, GM card, phone (2026-12-04) | Data text says "get back Stress until you reach half your maximum"; the book says recover up to half of maximum. The two can differ (recovering 4 of 8 versus ending at 4). Worth a wording fix. |
| Self-Reliant (Control 11+): bonus Momentum equal to Difficulty on a success with no bought dice | 150 | Automated | talentfx.js (fx bonus "diff", on by default) | |
| Studious: one extra question when spending Momentum on Obtain Information | 150 | Reminder | talentfx.js TALENT_MOMENTS "start": in the new scene's note (2026-12-04) | |
| Technical Expertise: ship Computers or Sensors assist: re-roll a d20 | 150 | Reminder | talentfx.js (re button) | Shows only when the ship system assisting is Computers or Sensors. |
| Tough: Stress +2 | 150 | Automated, see notes | rules.js `stressMaxOf`/`stressRule` reads the talent text; lifepath.js (builder), roster.js, support.js, sheetfrom.js; tested in tools/rules_test.js | Works at creation and for new roster characters; not re-worked when a talent is added later in play. |
| Voice of Authority (Presence 11+): when assisting with Presence, 2 Threat makes the assist die count as 1 | 150 | Automated | talentfx.js TALENT_OTHER role "assist" (fx threat 2, assistOne) | |
| Well-Informed: 1 Threat for two Obtain Information questions at scene start | 150 | Reminder | talentfx.js TALENT_MOMENTS "start": in the new scene's note (2026-12-04) | |

### Species and culture talents (pp. 151 to 154)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Species talents available to other species with GM permission | 151 | Reminder | builder.js `reqCheck` ("Needs GM permission") | |
| Proud and Honorable (Andorian): add Threat equal to the Difficulty to succeed at resisting dishonour | 151 | Reminder | talentfx.js | |
| The Ushaan (Andorian): re-roll any number of dice on a melee attack, attacking or defending, when dice were bought with Threat; free Ushaan-tor blade | 151 | Tracked | talentfx.js (attacker: phone lets the player pick the dice), attack.js `defTalent` (defender). Refreshed 2026-12-04: 2026-12-02: only the ticked dice are re-rolled, attacking and defending (attack.js) | When the Ushaan holder is defended against or defends on the GM screen, the button re-rolls all their dice, not a chosen number (CHANGELOG 2026-11-27; HANDOFF item 8 confirmed). Attacker side picks dice correctly on the phone. The Ushaan-tor itself: Reference. |
| Acute Senses (Aenar): re-roll 1d20 to detect something hidden | 151 | Reminder | talentfx.js | |
| Chosen Speaker (Aenar): re-roll 1d20 to talk telepathically | 151 | Reminder | talentfx.js | |
| Strong Pagh (Bajoran): Stress equal to Difficulty to auto-succeed resisting coercion | 151 | Reminder | talentfx.js | Stress not taken for you. |
| Orb Experience (Bajoran): one extra value, doubled benefit once a session | 151 | Reminder | play.js: a line in the value dialog (2026-12-04) | The extra value is not added to the sheet; doubling not tracked. |
| Open Book (Betazoid): 1 Momentum to ask about a newcomer's emotions | 151 | Reminder | talentfx.js "start" moment: in the new scene's note (2026-12-04) | |
| Abrupt Insights (Betazoid): raise complication range 1 to 3 in social conflict for the same bonus Momentum | 152 | Automated | talentfx.js (range and bonus "pick") | |
| Regimented Mind (Cardassian): -1 Difficulty on a later task using Obtain Information | 152 | Automated | talentfx.js | |
| The Ends Justify the Means (Cardassian): two Determination benefits when spent for a Directive | 152 | Tracked | play.js: a second benefit when spending for a Directive (2026-12-04) | |
| Cultural Flexibility (Denobulan): re-roll 1d20 on an unfamiliar culture | 152 | Reminder | talentfx.js | |
| Parent Figure (Denobulan): ignore the first complication when two or more others are involved | 152 | Reminder | talentfx.js (holder and as assistant) | |
| Greed Is Eternal (Ferengi): 1 Threat to re-roll the pool when profiting | 152 | Reminder | talentfx.js | Pool re-roll not offered as a button, text only. |
| Never Place Friendship Above Profit (Ferengi): 1 Threat to avoid a complication's ill effect when assisting | 152 | Reminder | talentfx.js role "assist" | |
| Resolute (Human): Stress + Command rating | 152 | Automated | rules.js `stressRule` (reads "increases by an amount equal to your command rating") | Same path as Tough. |
| Spirit of Discovery (Human): Determination option of +3 group Momentum | 152 | Automated | play.js: a Determination benefit, +3 Momentum (2026-12-04) | The Determination spend list does not offer it (searched src for the name: none). |
| Killer's Instinct (Klingon): Deadly attack adds no Threat; others 1 Threat to make a Deadly attack on you harder | 153 | Automated | talentfx.js (own: fx deadlyFree; target role: Difficulty +1 and Threat 1), roller.js, player.js | |
| Warrior's Spirit (Klingon): re-roll the whole pool on a melee attack or defence when dice were bought with Threat; free mek'leth or bat'leth | 153 | Reminder | talentfx.js (re "pool" button), attack.js `defTalent` (defence button) | Weapon: Reference. |
| Pheromones (Orion): +2 Momentum persuading males of affected species; complication range +1 for females | 153 | Automated, see notes | talentfx.js (fx bonus 2) | The female side effect is in the text only. |
| That Wasn't Me (Orion): 2 Momentum or 2 Threat makes someone trust you with no roll | 153 | Reminder | talentfx.js "start" moment (2026-12-04) | |
| Guile and Cunning (Romulan): 1 Threat makes detecting you 1 harder | 153 | Automated | talentfx.js role "foe" (GM roll against the holder), roller.js | |
| Wary (Romulan): re-roll 1d20 to detect an enemy or hazard | 154 | Reminder | talentfx.js | |
| Incisive Scrutiny (Tellarite): free Obtain Information question after a Control or Insight success | 154 | Reminder | talentfx.js (2026-12-04) | |
| Asking the Right Questions (Tellarite): re-roll 1d20 on a task tied to answers this scene | 154 | Reminder | talentfx.js | |
| Joined (Trill): symbiont trait, and up to twice an adventure a temporary focus | 154 | Reminder | talentfx.js (the focus); rules.js TAL_EXCLUDES (2026-12-04) | The trait and the focus are not added by the builder (searched builder.js and lifepath.js). |
| Former Initiate (Trill): re-roll the pool after Determination sets a die to 1 (Control or Reason) | 154 | Reminder | talentfx.js (re "pool" button) | Not allowed with Joined: not enforced. |
| Kolinahr (Vulcan): Mental Discipline costs 1 Stress, and Fatigue no longer raises emotional traits | 154 | Reference | Data only | HANDOFF item 8 confirmed: no "Resist an emotion" button, and no Fatigued note on emotional traits. Mental Discipline's own text (Stress based on Control) is automated, see Species chapter file. |
| Mind Meld (Vulcan): Control + Science, Difficulty at least 1 | 154 | Reminder | talentfx.js (2026-12-04) | |
| Nerve Pinch (Vulcan): melee Stun 3 Intense; Science or Medicine in place of Security | 154 | Automated | rules.js `speciesWeapons` (adds the attack), attack.js (starts on the best of the three), player.js | |

### Augmented, cybernetic and esoteric talents (pp. 155 to 156)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Augmented Ability: one automatic success on the chosen attribute, complication range +2 | 155 | Automated, see notes | talentfx.js (auto 1, range 2, on by default when it fits), TALENT_CHOICE attribute, rules.js | Can be taken per attribute only once in the builder (see p. 148). |
| Durability: Protection 2 | 155 | Automated | rules.js TALENT_PROT: Protection 2 (row corrected 2026-12-04) | The app computes Protection from species and that one talent; Durability adds nothing. A character who has it must be given Protection by hand. |
| Neural Interface (Cyborg): re-roll a d20 using the linked computer; a Deadly 4 Piercing Injury if the computer is damaged | 155 | Reminder | talentfx.js | The re-roll is a reminder; the Injury is not. |
| Sensory Replacement (Cyborg): Artificial Sense trait, re-roll 1d20 to find hidden things | 155 | Reminder | talentfx.js | Trait is not added. |
| Empathy (esoteric) | 155 | Reminder | talentfx.js (2026-12-04) | GM discretion. |
| Extrasensory Perception: hints, each adding 1 Threat | 155 | Reminder | talentfx.js "start" moment: in the new scene's note (2026-12-04) | |
| Psychokinesis: force with Momentum, or a Control + Security attack | 156 | Automated | rules.js speciesWeapons: an attack (Control + Security, Stun or Deadly 3); its 1 Threat a tick box (2026-12-04) | |
| Telepathic Projection (Telepathy): Presence + Security attack, Difficulty 2, Stun or Deadly 3 Piercing | 156 | Automated | rules.js speciesWeapons: an attack (Presence + Security, Stun or Deadly 3, Piercing); range as a reminder (2026-12-04) | |
| Telepathy | 156 | Reminder | talentfx.js (2026-12-04) | |

### Command talents (pp. 156 to 157)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Advanced Team Dynamics (Command 4+, CO or XO): extra improvement for a supporting character the first time brought in | 156 | Tracked | support.js: a tick box when a supporting character is introduced; one free improvement (2026-12-04) | support.js has the improvements list; the extra one is not offered. |
| Advisor: the assisted character may re-roll a d20 when you assist with Command | 156 | Reminder | talentfx.js role "assist" | |
| Bargain: re-roll a d20 on Persuade after a Negotiation offer; Impact +1 in an extended task | 156 | Reminder | talentfx.js | Impact +1 half not mentioned. |
| Bolster: spend Momentum so allies recover 1 Stress each | 156 | Reminder | talentfx.js, Command success (2026-12-04) | |
| Call Out Targets (Command 3+ and Security 3+): assisted attack gets 2 bonus Momentum | 157 | Automated | talentfx.js role "assist" (bonus 2, on) | |
| Call to Action: Prepare gives an ally a minor action | 157 | Reminder | positions.js: a line in the Position dialog (2026-12-04) | |
| Cold Reading: 1 bonus Momentum for Obtain Information; may ignore Resistance of a social extended task | 157 | Reminder | talentfx.js (on success) | Resistance half omitted from the reminder. |
| Coordinated Efforts: assisted character's Impact +1 in an extended task | 157 | Reminder | talentfx.js role "assist" | |
| Decisive Leadership: once a round, Keep the Initiative free | 157 | Tracked | play.js `renderInit` offers 2 Momentum or 2 Threat (and a free option only for Strafing Run). Refreshed 2026-12-04: batch 2: a free Keep the Initiative button, once a round (scene.decisive) | The free option would follow the Strafing Run pattern (`strafeFree`). |
| Defuse the Tension: first bought d20 free when persuading against violence | 157 | Automated | talentfx.js (free 1) | |
| Follow My Lead: after a success, Determination lets an ally's next task count as assisted by you | 157 | Reminder | talentfx.js role "ally" | |
| Multi-Discipline: an extra Role Benefit | 157 | Reference | Data only | |
| Plan of Action: allies' successes with your plan trait give 2 bonus Momentum | 157 | Automated | talentfx.js role "ally" (bonus 2) | |
| Precautions: once a scene, prevent an Injury or Breach | 157 | Tracked | roster.js precBtn (Injury) and ships.js precShipChk (a ship's breach, damage and Fire dialogs), once a scene (2026-12-04) | |
| Supervisor (main character): ship's Crew Support +1 each | 157 | Automated | rules.js (Crew Support = Scale, etc.); support.js `crewSupport()` takes the ship's figure. Refreshed 2026-12-04: batch 4: support.js supervisorBonus, doubled with Abundant Personnel | Nothing adds 1 per Supervisor (searched src for the name; only "supervisory" supporting characters). |
| Teacher: after creating a trait for an ally, they re-roll a d20 once | 157 | Reminder | talentfx.js role "ally" | |

### Conn talents (pp. 158 to 159)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Attack Run (Conn 4+): Attack Pattern does not lower the Difficulty of attacks against you | 158 | Automated | shipfire.js (`aRun`) | |
| Covering Advance: 2 Momentum; attacks that skip you have Difficulty equal to your Scale | 158 | Reminder | talentfx.js | |
| Efficient Evasion: +1 group Momentum on a second Evasive Action in a row | 158 | Automated | stations.js `helmTalents` | "In a row" read as consecutive rounds (HANDOFF ruling). |
| Fly-By: Swift Action with a piloting task does not raise the second task's Difficulty | 158 | Reminder | talentfx.js (2026-12-04) | |
| Glancing Impact: succeeding at Evasive Action gives +2 Resistance until your next turn | 158 | Automated | shipfire.js (`glance`), HANDOFF "Rulings". Refreshed 2026-12-04: built 2026-12-02 (rules.js glanceOn, shipfire.js) | Book says succeed at the Evasive Action task, bonus lasts until the pilot's next turn. App gives +2 Resistance on a hit while the ship is under Evasive Action (owner told, may rule otherwise). |
| Hands-On Pilot (Conn 3+, Engineering 3+): ship scores 2 up to double its department on Warp, Evasive, Attack Pattern; +1 complication when anyone else pilots | 158 | Automated | talentfx.js (own: shipCrit; ally role: range +1) | |
| Inertia: 1 Momentum for an extra zone with Impulse | 158 | Reference | Data only | |
| Multi-tasking: use Conn for Override at a helm or navigator station | 158 | Reminder | talentfx.js (2026-12-04) | |
| Pathfinder: -1 to -3 Difficulty plotting a course, +1 complication range per point | 158 | Automated | talentfx.js (diff and range "cut") | |
| Precise Evasion: Evasive Action does not raise attack Difficulty | 158 | Automated | shipfire.js (`prec`) | |
| Precision Maneuvering: re-roll 1d20 on careful maneuvering | 158 | Reminder | talentfx.js | |
| Push the Limits: 1 Threat to ignore environment or engine-damage Difficulty increase | 158 | Automated | talentfx.js (diff pick, threat 1) | |
| Spacewalk: ignore low-gravity Difficulty increase; an impossible task becomes +1 Difficulty | 159 | Automated, see notes | talentfx.js (diff pick) | The "impossible task becomes possible at +1" half is not stated. |
| Starship Expert: 1 bonus Momentum for Obtain Information or a weakness trait | 159 | Reminder | talentfx.js | |
| Strafing Run: free Keep the Initiative after Attack Pattern; next attacker re-rolls a d20 | 159 | Automated | stations.js, play.js `strafeFree`, talentfx.js role "ally" | |
| Thread the Needle: attacks from larger ships +1 (+2 if double Scale) | 159 | Automated | shipfire.js (`tnBy`, tick-box `#fTn`) | The pilot must have used Impulse or Warp; the GM ticks that. |
| Visit Every Star: extra focus; 1 bonus Momentum on a navigation success | 159 | Automated | talentfx.js (bonus 1) | Extra focus: Reference. |
| Zero-G Combat: higher of Conn or Security in zero or micro gravity; ignore gravity penalty; foes without training +1 Difficulty against you | 159 | Reminder | talentfx.js (own attack only) | The +1 Difficulty against the holder is not in TALENT_OTHER. |

### Engineering talents (pp. 159 to 161)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| I Know My Ship: first bought d20 free when tracing a fault | 159 | Automated | talentfx.js (free 1) | |
| I'm Giving It All She's Got!: once a scene, 2 Threat for Reserve Power | 159 | Tracked | stations.js allGotBtn: a button on the Regain Power row while the ship has no Reserve Power (2026-12-04) | Reserve Power is tracked on ships (stations.js) with no such option. |
| In the Nick of Time: Impact +1 on an extended task success | 159 | Reminder | talentfx.js, Engineering or Science roll, on a success (2026-12-04) | |
| Jury-Rig: -2 Difficulty on repairs; lasts one scene; repeat repairs +1 | 159 | Automated, see notes | talentfx.js (diff -2); the duration is in the line | Repair expiry is not tracked. |
| Maintenance Specialist: ignore the first complication on Engineering; same for equipment traits you create | 160 | Reminder | talentfx.js | Equipment-trait half is not mentioned. |
| Meticulous (Engineering 3+, Control 10+): a die counts as 1; one more interval | 160 | Automated | talentfx.js (one 1) | |
| Miracle Worker: Impact +1 for 1 Momentum | 160 | Reminder | talentfx.js, Engineering roll, on a success (2026-12-04) | |
| More Power!: 2 Momentum for Reserve Power to two systems | 160 | Automated | stations.js moreBtn: a tick box on Reroute Power; ships hold several rerouted systems (rules.js rerouteAdd, 2026-12-04) | |
| Past the Redline: complication range +1 to 3 for the same bonus Momentum | 160 | Automated | talentfx.js | |
| Percussive Maintenance: 1 Threat to use Daring instead of Control, save an interval | 160 | Automated | talentfx.js (threat 1; shows when the roll uses Daring) | |
| Procedural Compliance: drop one d20 for an automatic success | 160 | Automated | talentfx.js (drop 1, auto 1) | |
| Repair Team Leader: 2 Momentum per extra Breach repaired on Damage Control | 161 | Reminder | talentfx.js, on a Damage Control success (the GM roller knows the roll; the phone asks); extra patches marked with Patched (2026-12-04) | Damage Control exists as a station action (stations.js) without this. |
| Right Tool for the Right Job | 161 | Reminder | talentfx.js (2026-12-04) | |
| Saboteur: use Engineering for personal attacks on structures | 161 | Reference | Data only | |
| Transporter Chief: 2 Threat for -2 Difficulty on transporter tasks | 161 | Automated | talentfx.js | |

### Security talents (pp. 161 to 162)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Ambush Tactics: Severity +2 on an attack against an unaware or exposed enemy | 161 | Reference | Data only | talentfx.js has a Severity field (`sev`, used for To Battle!) but no entry for this. |
| Applied Force: Fitness instead of Daring for melee; Unarmed +1 Severity | 161 | Reminder | attack.js / roller (weapon attribute fixed); rules.js `speciesWeapons` builds Unarmed Strike. Refreshed 2026-12-04: Severity +1 Automated (rules.js speciesWeapons); Fitness for Daring a talentfx.js reminder | Not applied to the Unarmed Strike or the melee attribute. |
| Close Protection: after a hit, 1 Momentum so the next attack on an ally is harder | 161 | Reminder | talentfx.js (holder: reminder; guard role: Difficulty +1 tick) | |
| Crisis Management: Direct costs no Momentum | 161 | Reference | Data only | |
| Defensive Training: melee or ranged attacks against you +1 Difficulty | 161 | Automated | talentfx.js role "target" (on), TALENT_CHOICE | |
| Fire at Will: Swift Action costs 1 Momentum, second action must be an Attack | 161 | Reminder | talentfx.js, attacks (2026-12-04) | |
| Get Down!: +1 Protection in Cover for you and allies in Close range | 161 | Tracked | roster.js: a tick box in the hit dialog, +1 Protection (2026-12-04) | |
| Interrogation: one free question on a coercion success | 162 | Reference | Data only | |
| Lead Investigator: re-roll 1d20 on evidence; one more Obtain Information question | 162 | Reminder | talentfx.js | Extra-question half omitted. |
| Martial Artist: Unarmed Strike may be Deadly | 162 | Automated | rules.js `speciesWeapons` (only Saurian claws change the injury type). Refreshed 2026-12-04: rules.js speciesWeapons | |
| Mean Right Hook: Unarmed Strike gains Intense | 162 | Automated | rules.js `speciesWeapons`. Refreshed 2026-12-04: rules.js speciesWeapons | |
| Pack Tactics: assisted character gains 1 bonus Momentum on success in combat | 162 | Automated | talentfx.js role "assist" (bonus 1, on) | |
| Piercing Salvo: 2 Momentum gives a Torpedo Attack Piercing | 162 | Automated | shipfire.js: Fire dialog, torpedoes; Momentum or Threat (2026-12-04) | shipfire.js has Momentum spends for torpedo hits, none for this. |
| Precision Targeting: re-roll a d20 on a starship attack at a chosen system | 162 | Reminder | talentfx.js (shows when aimed) | |
| Quick to Action: first round of combat, no cost to Keep the Initiative | 162 | Tracked | play.js `renderInit`. Refreshed 2026-12-04: batch 2: the free Keep the Initiative button in round one | As Decisive Leadership. |
| Steady Hands: Aim adds +1 Severity | 162 | Reference | Data only | |

### Science talents (pp. 162 to 164)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Applied Research: first bought d20 free after Obtain Information | 162 | Automated | talentfx.js | |
| Baffling Briefing: Science in place of Command when deceiving | 162 | Reference | Data only | |
| Computer Expertise: first bought d20 free | 162 | Automated | talentfx.js | |
| Dedicated Focus (X): dice at or under twice the department score 2 | 163 | Automated | talentfx.js (crit), TALENT_CHOICE focus, roller.js, player.js | |
| Did the Reading: 1 Momentum to use Science with a focus | 163 | Reminder | talentfx.js | Escalating cost is in the line only. |
| Expedition Expert: 2 Momentum prep; team re-rolls up to your Science | 163 | Reminder | talentfx.js (holder and ally role) | The team re-roll count is not tracked. |
| Intense Scrutiny: ignore Resistance on an extended task | 163 | Reminder | talentfx.js (2026-12-04) | tracker.js has extended-task tracking (Resistance, Impact). |
| Lab Rat: Impact +1 in a laboratory | 163 | Reminder | talentfx.js (2026-12-04) | |
| Learn from Failure: 3 Threat (minus successes) to make a trait after a failed Science task | 163 | Reminder | talentfx.js | |
| Mental Repository: Obtain Information as an Immediate spend | 163 | Reminder | talentfx.js (2026-12-04) | |
| Rapid Analysis: Reduce Time costs 1 | 163 | Reminder | talentfx.js (2026-12-04) | |
| Rapid Hypothesis: once a scene, free hypothesis trait after two questions | 163 | Reminder | talentfx.js (2026-12-04) | |
| Student of War: assisted attack or Guard may re-roll a d20 | 163 | Reminder | talentfx.js role "assist" | |
| Testing a Theory: first bought d20 free after a related success; re-roll with a hypothesis trait | 163 | Automated, see notes | talentfx.js | The hypothesis re-roll is text only. |
| Theory into Practice: 2 bonus Momentum | 164 | Automated | talentfx.js | |
| Walking Encyclopedia: once a session, 2 Momentum for a temporary focus (complication range +1) | 164 | Reminder | talentfx.js | |

### Medicine talents (pp. 164 to 165)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Bedside Manner: remove a negative trait after healing; extra positive influence on Reputation roll | 164 | Reminder | develop.js (Reputation influence) and talentfx.js (a trait removed after healing) (2026-12-04) | develop.js has no extra positive influence for it. |
| Chief of Staff: every assistant on a Medicine task may re-roll their assist die | 164 | Reminder | talentfx.js role "assist" | |
| Combat Medic: ignore one Difficulty-raising trait in combat | 164 | Reminder | talentfx.js | |
| Cutting Edge Medicine: up to 3 Momentum for -1 Difficulty each, complication range +1 each | 164 | Automated | talentfx.js (cost pick) | |
| Cyberneticist: first bought d20 free on cybernetics | 164 | Automated | talentfx.js | |
| Diagnostic Expertise: a question per d20 bought with Momentum | 164 | Reminder | talentfx.js | |
| Doctor's Orders: Medicine in place of Command to coordinate or coerce | 164 | Reference | Data only | |
| Don't You Die on Me!: Determination to revive a dead character (Daring + Medicine, Difficulty 3) | 164 | Reminder | talentfx.js (2026-12-04) | |
| Fellowship Specialty (X): Create Trait costs 1 | 165 | Reminder | talentfx.js, TALENT_CHOICE focus | |
| Field Medicine: ignore penalties for missing tools | 165 | Reminder | talentfx.js | |
| First Response: first bought d20 free in combat First Aid; may always Succeed at Cost | 165 | Automated | talentfx.js (free 1) | Succeed at Cost drawback is in the line. |
| Insightful Guidance: assisted character gains a Psychological Profile trait | 165 | Reminder | talentfx.js role "assist" | |
| Positive Reinforcement: once a mission, Presence + Medicine, Difficulty 3, creates Boosted Confidence | 165 | Reminder | talentfx.js (2026-12-04) | |
| Practice Makes Perfect: -1 Difficulty for the same kind of ailment | 165 | Automated | talentfx.js | |
| Psychoanalyst: complication range +1 to 3 for a question each | 165 | Automated | talentfx.js (range pick) | |
| Quick Study: ignore unfamiliarity penalties | 165 | Reminder | talentfx.js | |
| Stimulant Shot: 1 Threat to give a revived ally Stress equal to your Medicine | 165 | Reminder | talentfx.js (2026-12-04) | |
| Surgery Savant: Impact +1 in surgery | 165 | Reminder | talentfx.js (2026-12-04) | |
| Triage: 1 Momentum to diagnose another patient | 165 | Reminder | talentfx.js (2026-12-04) | |

### Species abilities named in HANDOFF item 8 (outside this range, checked as asked)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Brak'lul (Klingon, p. 108): whoever treats them with First Aid may re-roll a d20 | 108 | Reference | data/species_core.json; Protection part is Automated (rules.js `SPECIES_PROT`) | Confirmed missing: talentfx.js has no entry. HANDOFF item 8 and "Rulings" disagree: item 8 lists it to do, "Not automated, on purpose" lists it as left to the GM, CHANGELOG line 107 says the same. |
| Mental Discipline (Vulcan, p. 113): 2 Stress to avoid an emotional trait; Fatigue raises its Potency | 113 | Reference | species_core.json; Stress maximum from Control is Automated (`stressRule`) | Confirmed: no Resist button, no Fatigued note. |
| Superior Metabolism (Saurian, p. 102) | 102 | Reference | species_b.json | Confirmed: text only. |
| The Ushaan on defence (p. 151) | 151 | Tracked | attack.js. Refreshed 2026-12-04: 2026-12-02: only the ticked dice re-rolled (attack.js) | Confirmed: re-rolls all dice, not a chosen number (see above). The line in HANDOFF item 8 saying "already done" for defending is right: the defence button exists, only its "any number" is off. |

### Character development: Milestones and the personal log (pp. 166 to 168)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Only main characters get milestones and track Reputation | 166 | Automated | develop.js `mains()` (kind "pc", not practice) | |
| A short personal log entry (title) at the end of each adventure | 166 | Automated | develop.js `devWriteLog`; `plog` on the character, shown in sheetview.js | |
| Note each value used as + (positively), - (negatively) or ! (challenged) | 166 | Tracked | develop.js `noteValueUse` in play, editable in the walk | Directives are noted as well, which the book does for D1, D2. |
| A challenged value stays crossed out until rewritten; the new value relates to the old | 167 | Automated | develop.js (`rewrote`, `c.challenged`, rewrite replaces the value on the sheet) | |
| After using a value, one adjustment: swap attribute points (7 to 11) | 167 | Automated | rules.js `devChange` "adjust" (7 to 11) | Tested in rules_test.js. |
| Adjustment: swap department points (1 to 4) | 167 | Automated | `devChange` | |
| Adjustment: replace a focus or a talent | 167 | Automated, see notes | `devChange` `swapItem` | The new talent's prerequisites are not checked (free text). |
| Adjustment: help a supporting character (adjust attribute or department, swap focus or talent) | 167 | Automated | `devChange` "support" | |
| An adjustment needs a value used (positively, negatively or challenged) | 167 | Automated | develop.js `devWriteLog` (`d.used = uses.length > 0`). Refreshed 2026-12-04: Phase 3 fix: only values, not Directives, unlock the adjustment | Using a Directive also unlocks the adjustment; the book says values. Minor. |
| Call back once an adventure, when using a value, to an earlier log entry with the same value (or its rewrite): gain Determination, max 3; each entry once | 167 | Automated, see notes | develop.js `callBack`, rules.js `callBackable`; tests | +1 Determination; capped at 3. The GM's right to veto a weak call back and let the player try again: Not app material (the GM simply doesn't allow it; the app has no veto button). Directives cannot be called back (matches the book). |
| A milestone is earned at the adventure's end after a call back; the entry records the milestone and the entry called back to | 167 | Automated | develop.js `devWriteLog` (`ms`, `cbv`) | |
| Milestone change: attribute +1 (max 11, each attribute once by milestone) | 167 | Automated | `devChange` "milestone" with `msUp` | |
| Milestone change: department +1 (max 4, each once) | 167 | Automated | `devChange` | |
| Milestone change: gain a focus or a talent | 167 | Automated, see notes | `devChange` `addItem` | Talent prerequisites not checked. |
| Milestone change: train a supporting character (attribute or department +1, extra focus or talent; max 6 focuses, 4 talents) | 167 | Automated, see notes | `devChange` mode "train" | The book gives no maximum for attributes or departments; 12 and 5 are used (HANDOFF ruling). |
| Milestone change: ship systems, swap a point (6 to 11) | 167 | Automated | `devChange` "shipsys" | Needs the crew ship in the campaign. |
| Milestone change: ship departments, swap a point (1 to 4) | 167 | Automated | `devChange` "shipdept" | |
| Milestone change: swap a ship talent | 167 | Automated | `devChange` "shiptal" | |
| Character arc: a chain of at least three adventures linked by one value (first use, a milestone calling back to it, a calling back to that) | 168 | Automated | rules.js `arcLength`, develop.js `devArc` | The arc counts once the chain is long enough; an entry that completed an arc starts a fresh chain (HANDOFF ruling, the book is silent). |
| Each arc completed makes the next one one adventure longer (3, 4, 5...) | 169 | Automated | rules.js `arcNeed` (3 + arcs done) | |
| Arc change instead of the milestone option: attribute +1 (max 12), department +1 (max 5) | 169 | Automated | `devChange` "arc" | |
| Arc change: one additional value | 169 | Automated | `devChange` "value" | |
| Arc change: a ship system +1 (each once) | 169 | Automated, see notes | `devChange` with `ship.arcUp` | No upper limit besides the once-each rule (the book gives none). |
| Arc change: a ship department +1 (max 5, each once) | 169 | Automated | `devChange` | |
| Arc change: one additional ship talent beyond the usual maximum | 169 | Automated | `devChange` "shiptal" | |
| Player-facing advancement | 168 | Not app material | none | Design intent. |

### Reputation (pp. 169 to 171)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| A main character starts with Reputation 3 | 169 | Automated | rules.js `repOf` (missing = 3); builder.js record prints 3 | Reputation is held 0 to 5. |
| Use Reputation instead of a department for the target number when dealing with someone who knows you only by reputation (not when disguised) | 169 | Automated | none (searched roller.js, player.js, talentfx.js, data/*.json for "reputation"). Refreshed 2026-12-04: batch 2: Reputation in place of a department (roller and phone) | The roll dialog has no way to swap in Reputation. Only the end-of-mission roll uses it. |
| The GM decides Reputation influences at the end of a mission with yes or no questions | 170 | Automated | develop.js `REP_POS` (7) and `REP_NEG` (10), `devRepHtml` | Both lists match the book. The Directive questions are ticked from the log. |
| Reputation table meaning (Starfleet and civilian) | 170 | Reference | Only the number is shown on sheets (sheetview.js) | The text of what each rating means is not in the app. |
| Adapting Reputation to other cultures (rename, change the questions) | 170 | Not app material | none | The questions are fixed in the app. |
| Reputation roll: target 7 + Reputation; Difficulty = negative influences; one d20 per positive influence, no maximum | 171 | Automated | rules.js `repTally`, develop.js `devRepRoll` | Roll in the app or type the table's dice. |
| A die at or under Reputation scores 2 successes | 171 | Automated | `repTally` | |
| A 20 is a complication; leftover Reprimands widen the range (table p. 172: 20, 19-20 ... 15-20) | 171 | Automated | `repRange`, `repTally` | One extra Reprimand per die in the widened range on a failure. The book's step says "each die that rolled a 20" while the table talks of the chance of a complication: the app uses the table's range for both. Sensible reading, flagged. |
| Passing: each success over the Difficulty is 1 Acclaim | 171 | Automated | `repTally` | |
| Failing: 1 Reprimand per success short, plus 1 per complication | 171 | Automated | `repTally` | |
| Commanding officer rolls first | 171 | Automated | develop.js (the walk puts the CO first) | |
| Reprimand chance table | 172 | Automated | `repRange` | |
| "Not a normal task": no dice limits | 172 | Automated | `repTally` takes any number of dice | |

### Using Acclaim (p. 172) and awards (pp. 173 to 175)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Acclaim must be spent at once, as often as wanted | 172 | Automated | develop.js `devRepHtml`, `devSpend` | Leftover is lost; the screen says so. |
| Buy an award (cost, condition) | 172 | Automated, see notes | develop.js `devSpendList`, rules.js `AWARDS` | All 11 awards present with the right costs (4, 3, 3, 3, 4, 3, 3, 2, 2, 5, 3). Only awards not held are offered, except the Medal of Honor (can be repeated). Conditions are shown, not checked. |
| Award benefits (once per mission each) | 173 | Reference | rules.js `AWARDS`, sheetview.js (shown on the sheet) | Not tracked in play: the roll dialog does not offer them (searched talentfx.js and roller.js). |
| Commend another main character: 1 Acclaim, commanding officer only, before they roll | 172 | Automated | develop.js (`commend`) | |
| Elevation (3): a non-commissioned officer becomes an officer | 172 | Tracked | develop.js | Logged only; there is no rank ladder (HANDOFF). |
| Gain Favor: 1, +1 not Starfleet, +1 commands a ship, +2 admiral or ambassador | 172 | Automated, see notes | develop.js (cost typed 1 to 5) | The player or GM works out the price; the app checks only the pool. |
| Increase Reputation by 1 for the new rating's cost, once per adventure | 172 | Automated | develop.js (`repUpAt`) | |
| Promotion (3): CO may refuse; limits on commander and captain | 172 | Tracked | develop.js | Logged only. |
| Status (3): a trait, or remove a negative one; a commanding officer may give the ship the trait | 172 | Tracked | develop.js (always the character). Refreshed 2026-12-04: Phase 3: develop.js offers a trait, removing one, or (CO) the ship | Known: HANDOFF "To do" item 4. |
| Reprimands: must buy at least one option; the rest carry over | 175 | Automated | develop.js (Next disabled until one bought) | |
| Court martial 5, Demotion 3, Detention 2 | 175 | Tracked | develop.js | Logged. Detention's "use a supporting character next mission" is not enforced. |
| Gain Antipathy: 1 Reprimand, +1 commands a ship, +2 admiral | 175 | Automated | develop.js (cost typed) | The cost box accepts up to 5; the book's most is 3. |
| Reduce Reputation: Reprimands equal to the old rating, once per adventure | 175 | Automated | develop.js (`repDownAt`) | |
| Shame by Association (2): CO only; +1 negative influence for each other main character | 175 | Automated | develop.js (`shame`) | |
| Status (3) for disgrace; the CO may give the ship the trait | 175 | Tracked | develop.js. Refreshed 2026-12-04: Phase 3: develop.js, as above | As above. |
| Stripped of Award: remove awards to remove Reprimands equal to their cost | 175 | Automated | develop.js | |

## Summary
Counts (227 rows; the Ushaan and the HANDOFF item 8 species abilities appear twice, once in the book's order and once in the item 8 check):
- Automated: 91
- Tracked: 4
- Reminder: 49
- Reference: 65
- Missing: 8
- Differs: 7
- Not app material: 3

Talent data check: all 163 Core talents (pp. 149 to 165) are in data/talents.json with correct pages and requirements. One wording to fix: Second Wind (p. 150).

Gaps that matter most at the table (Missing or Differs):
1. The Ushaan on defence re-rolls every die instead of a chosen number (p. 151, attack.js); HANDOFF item 8 line confirmed.
2. Reputation cannot be used in place of a department rating for a roll (p. 169); only the end-of-mission roll uses it.
3. Durability's Protection 2 is not added to Protection (p. 155, rules.js `talentProtection`).
4. Supervisor does not add 1 to the ship's Crew Support (p. 157, support.js `crewSupport`).
5. Decisive Leadership and Quick to Action do not make Keeping the Initiative free (pp. 157 and 162, play.js `renderInit`), though Strafing Run already has that path.
6. Applied Force, Martial Artist and Mean Right Hook do not change the Unarmed Strike (pp. 161 and 162, rules.js `speciesWeapons`).
7. Bold, Cautious, Augmented Ability and Personal Effects can be taken only once in the builder, and Bold/Cautious and Joined/Former Initiate exclusions are not enforced (p. 148).
8. Glancing Impact gives +2 Resistance for the whole time a ship is evading, not after a successful Evasive Action until the next turn (p. 158, deliberate, owner told).
9. Brak'lul's First Aid re-roll, Mental Discipline and Kolinahr's Stress cost, and Superior Metabolism are text only (HANDOFF item 8 confirmed), and HANDOFF lists them both as a to-do and as "not automated, on purpose".
10. Status from Acclaim or Reprimands cannot go to the ship for a commanding officer (pp. 172 and 175, HANDOFF item 4).

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Confirmed against the book and the code: Durability gives Protection 2 (p. 155), and rules.js talentProtection knows only Duranium Polyalloy Construction. Supervisor's +1 Crew Support (p. 157) is not in support.js. The adjustment needs a value used (p. 167): develop.js also counts Directives. Antipathy costs at most 3 Reprimands (1, +1 for a starship commander, +2 for an admiral; p. 175): develop.js allows 5. Those last two are being fixed now.

## Core Rulebook coverage: Starships (pp. 177 to 236)
Checked by Claude Sonnet 5.5, 2026-12-02. Status counts at the end.

Abbreviations: SF = src/spaceframe.js, frameShip/shipTalentReq/buildWeapon = src/rules.js, SH = src/ships.js, SFIRE = src/shipfire.js, ST = src/stations.js, DS = data/starships.json, DT = data/ship_talents.json, DSF = data/spaceframes.json.

### Starship Fundamentals: the ship as a helper (p. 178)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| A ship assists a task with its own d20 against a target number of one system plus one department | 178 | Automated | Roll dialog "Ship assisting" (src/roller.js, rShip, rSys, rSDept); DS ship-assist | Ship's numbers are filled from the card. |
| A ship always counts as having a focus (die at or under department scores 2) | 178, 182 | Automated | roller.js rAF "The assist has a focus (a ship always does)", ticked by default | |
| Only one other character may assist beside the ship, unless the GM allows more | 178 | Automated, see notes | roller.js second assist (rAT2/rAD2) is the one character beside the ship | Fixed at one extra; a GM wanting more would have to type dice by hand. |
| Ship's assist die feeds complications and successes into the character's roll | 178 | Automated | roller.js (assist, assist2, rADie) | |
| Location traits and location effects on tasks aboard | 178 | Reference | DS ship-locations | No location picker in the roll dialog; traits can be added as scene traits by hand. |

### Starship Details: traits, systems, departments, focuses, talents, scale (pp. 179 to 182)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Ship traits (origin, class, extras), usable like any trait | 179 | Tracked | Ship card traits (SH shipBlockHtml); spaceframe traits in DSF; scene traits in roller | Traits are listed; no automatic Difficulty effect, as for any trait. |
| Six systems with ratings | 180 | Automated | SH ship editor; frameShip; ship card grid | |
| Which system fits which task (system uses matrix) | 180 to 181 | Reference | DS ship-assist table | Short table of uses only; full matrix of suggestions is not reproduced. |
| Six departments, rated 0 to 5 | 181 | Automated | frameShip caps each department at 5 and warns; ship editor | |
| System and department interaction matrices (Command, Conn, Engineering, Security, Medicine, Science) | 183 to 184 | Reference | DS ship-assist (systems list), station actions in ST set the usual pairs | Only the pairs used by station actions are applied. |
| Starship talents grant benefits like character talents | 182 | Tracked | Ship card "Talents and special rules" (SH specialText); see talent table below | |
| Scale 1 to 8+ with example vessels | 182 | Tracked | Scale field on every ship; spaceframe picker shows Scale | Example table is not shown. |
| Scale drives Resistance, shields, crew support, readiness | 182 | Automated | rules.js shipResistance, shipShields, frameShip | |

### Resistance, Shields, Reserve Power, Crew Support, Small Craft Readiness (pp. 185 to 186)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Resistance = half Scale (round up) + Structure bonus (table 0/+1/+2/+3/+4 at 6-, 7-8, 9-10, 11-12, 13+) | 185 | Automated | rules.js structBonus, shipResistance, frameShip | Table matches. Small craft forced to 0 (p. 232). |
| Shields max = Structure + Scale + Security | 185 | Automated | rules.js shipShields; frameShip shieldsMax; ship editor "work out" | |
| Shields track has breakthrough points at one half and three quarters | 185 | Automated | Searched src/ships.js, rules.js, CHANGELOG, DS for "breakthrough" (only extended-task breakthroughs exist, src/tracker.js). Refreshed 2026-12-04: batch 3: shield marks (see Rulings: Shield marks) | Book says the shield track has two breakthrough points explained on p. 308. App tracks shields as a plain number with no marked points. Unsure whether p. 308 other checker covers it. |
| Shields reduced by damage, restored by crew and over time | 185 | Automated | SH/rules.js shipHit; Regenerate Shields in ST; roster.js refills shields at scene end | |
| Reserve Power: ship starts each scene with it | 185 | Automated | Chip on ship card (SH data-c="reserve"); roster.js end-of-scene block resets shields, sysUsed, conds but not c.reserve. Refreshed 2026-12-04: roster.js endScene: a players' ship starts each scene with Reserve Power | Book: it returns each scene. App: it stays used until someone taps the chip or does Regain Power. Searched roster.js, play.js, state.js for reserve reset; none. |
| Reserve Power: Reroute Power makes the next assist die count as a 1; complications then count double | 185 | Automated | No Reroute Power action in ST STATION_ACTS; roller has no "rerouted" option; only DS reserve-power and terms.js explain it. Refreshed 2026-12-04: batch 3, and 2026-12-04: several systems at once, More Power!, phone calls carry it | Searched src for "reroute". Only text. Talents that depend on it (High-Intensity Energy Weapons) use a manual tick box (SFIRE fHiew). |
| Regenerate Shields and Warp need Reserve Power; Reroute Power too | 185 | Automated, see notes | ST regen and warp have reserve:true, which uses up the chip (shipActRoll); a hint says "Regain Power first" | Reroute Power itself is not an action in the app. |
| Reserve Power usable once per scene; Regain Power major action restores it | 185 | Automated | ST regain action (Difficulty rises per try, regainTries); shipActApply sets reserve true | |
| Crew Support equals Scale, modified by talents | 186 | Automated, see notes | frameShip crewSupport; support.js crewSupport() pulls limit from the ship | Limit is copied only when state limit is 0; later ship changes need the field edited by hand. |
| Supporting characters brought in with Crew Support | 186 | Tracked | src/support.js (used of limit, department pools) | |
| Small Craft Readiness = Scale minus 1 | 186 | Tracked | frameShip smallCraftReady; shown in builder preview and ship notes | CHANGELOG 2026-11-26. Value is not kept as a field on the card and active craft are not counted. |
| Capacity of small craft differs from readiness; "as many as we need" | 186 | Not app material | | Advice. |

### Ship stations and facilities (pp. 186 to 190)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Bridge stations and what each assists with (Helm Engines+Conn, Comms Communications+Engineering, Ops Computers+Engineering, Science Sensors+Science, Tactical Weapons+Security) | 186 to 188 | Automated | ST STATION_ACTS assist pairs per action; DS stations, ship-locations | Pairs set when the action roll opens. |
| Comms station: Communications tasks 1 easier | 187 | Reference | DS ship-locations table only | Not applied to any roll or action. Searched ST, roller.js. |
| Science station: sensor and research tasks 1 easier | 188 | Reference | DS ship-locations | Not applied by a station. |
| Multi-role console: create a trait; related tasks 1 easier | 187 to 188 | Reference | DS ship-locations; scene traits in roller can be used by hand | |
| Main engineering: -1 Difficulty for its own tasks; bridge tasks from there get +1 complication range | 188 | Reference | DS ship-locations (says "+1 complication range") | Not applied automatically. |
| Tactical: assisted by Weapons+Security | 188 | Automated | SFIRE fire dialog assist | |
| Cargo bay conversion costs 2 Momentum, ready next scene | 188 | Reference | DS ship-locations | |
| Holodeck: simulation threat pool (1 per player), injuries vanish, safeties off adds to Threat | 189 | Reference | DS ship-locations (one line) | No virtual Threat pool. |
| Programming a simulation: Control+Engineering, assisted by Computers+Engineering | 189 | Reference | DS ship-locations | Mentioned loosely. |
| Science labs: once per scene, equipment trait, Opportunity 2, Potency 2, up to Science rating per mission | 189 | Reference | DS ship-locations | Not counted. |
| Shuttlebay: Small Craft Readiness active, double readiness by trait next scene, Thrusters for takeoff, no takeoff with shields up | 189 to 190 | Reference | DS ship-stats (readiness only) | Searched DS and gm.json for "shuttlebay". Doubling and shields-up rule not covered. |
| Sickbay: medical tasks 1 easier, ship may assist (Sensors/Computers + Medicine) | 190 | Reference | DS ship-locations | |
| Transporter: range, 6 people, Difficulty 0 pad to pad, +1 pad to site, +2 site to site, +1 remote | 190 to 191 | Reference | DS transporters table | Not an action with Difficulty set. Operations also lists "transporters". |
| Shields block transporting, own or target's | 191 | Reference | DS transporters explain | No warning when shields are up. |
| Transporter failures and accidents are story or Threat driven | 191 | Reference | DS transporters details | |
| Creating a trait to overcome a limit (+1 Difficulty or complication range) | 191 | Not app material | DS transporters details | |

### Starship Creation (pp. 192 to 194)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Five-step process: timeframe, spaceframe, mission profile, service record, refits | 192 to 193 | Automated | "Build from a spaceframe" dialog (SF spaceframeDlg, sfInput); frameShip | |
| Era chooses available spaceframes | 192 | Automated | SF sfInput greys out frames launched after the year of play | |
| Mission profile adds one system and gives department baselines and a talent | 193 | Automated | frameShip (bump, departments); SF sfAny for "any" system | |
| Service record: optional, one only, limited by ship age | 193 | Automated | SF sfRec; frameShip warns for Aging Relic under 20 years, Prototype on non-new class | |
| Refits: one per full 10 years of service | 193, 217 | Automated | rules.js refitsDue; SF refit selectors | |
| No system above 12; surplus points go elsewhere | 194 | Automated | frameShip bump warns "can't go above 12" | Warns, the user moves points. |
| No department above 5; surplus goes elsewhere | 194 | Automated | frameShip clamps at 5 with a warning | |
| Talents equal to Scale; class gives some, profile at least one; cap applies at creation only | 194 | Automated | frameShip warnings "Talents: n of Scale"; SF sfMore picks | |
| Resistance, Shields, Crew Support, Scale, Weapons computed | 194 | Automated | frameShip | |
| Federation ships get "U.S.S." prefix; registry NCC or NX | 194 | Automated, see notes | rules.js shipName; registry field | Other prefixes (I.K.S., I.R.W.) are typed by hand. |
| Bridge layout decided by the group | 194 | Not app material | | |

### Spaceframes (pp. 195 to 211)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| NX class (2151) | 197 | Automated | DSF frames | Present with Grappler Cable and Polarized Hull Plating. |
| Constitution (2243) | 198 | Automated | DSF | Present with Saucer Separation. |
| Excelsior (2285) | 199 | Automated | DSF | Present. |
| Ambassador (2335) | 200 | Automated | DSF | Present. |
| California (2358) | 201 | Automated | DSF | Present. |
| Galaxy (2359) | 202 | Automated | DSF | Present with Abundant Personnel and Saucer Separation and Reconnection. |
| Intrepid (2371) | 203 | Automated | DSF | Present with Landing Gear. |
| Sovereign (2371) | 204 | Automated | DSF | Present. |
| Constitution III (2396) | 205 | Automated | DSF | Present. |
| D7 (2257) | 206 | Automated | DSF | Present. |
| B'rel (2280) | 207 | Automated | DSF | Present with Landing Gear. |
| T'Liss (2260) | 208 | Automated, see notes | DSF | Present with Prototype Cloak (rule text only, p. 208). |
| D'Deridex (2350) | 209 | Automated | DSF | Present with Abundant Personnel. |
| Galor (2348) | 210 | Automated | DSF | Present. |
| D'Kora (2350) | 211 | Automated | DSF | Present. |
| Special rule: Abundant Personnel (Crew Support doubled, department pools doubled, extra improvement on introduction) | 196 | Automated, see notes | rules.js frameShip (crewSupport x2, crewFor x2) | The "one additional Crew Support for an improvement" part is text only. |
| Special rule: Compact Vessel (Scale 2, not a small craft, no small craft) | 196 | Automated, see notes | rules.js frameShip (craft=0) | No bundled frame uses it; the rule applies if one is added. |
| Special rule: Grappler Cable (tractor beam, d20 over Weapons damages the cable) | 196 | Reference | DSF specialRules text; NX has a tractor weapon of Strength 2 | The d20 damage check is not rolled. |
| Special rule: Landing Gear (Reserve Power to Structure, Control+Conn, Difficulty = Scale, assisted Structure+Conn, off -2) | 196 | Reference | DSF specialRules text on card | Not an action in ST. |
| Special rule: Polarized Hull Plating (shields = Structure, don't block transporters) | 196 | Automated, see notes | rules.js frameShip (polar), SH editor keeps c.mods.polar | The "doesn't block transporting" part is text only. |
| Special rule: Saucer Separation (halved systems, Scale -1, no warp) | 196 | Reference | DSF specialRules text on card | No separate saucer and secondary ships are created; done by hand. |
| Special rule: Saucer Separation and Reconnect (Control+Conn Difficulty 3, assisted Structure+Engineering, reconnect no roll) | 196 | Reference | DSF specialRules text | Not an action in ST. |

### Mission Profiles and Other Enhancements (pp. 212 to 217)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Battlecruiser | 212 | Automated | DSF profiles | Present with its five talent options. |
| Crisis and Emergency Response | 213 | Automated | DSF profiles | Present. |
| Espionage / Intelligence | 213 | Automated | DSF profiles | Present. |
| Flagship | 213 | Automated | DSF profiles | Present. |
| Multirole Explorer (any one system +1) | 214 | Automated | DSF profiles, SF sfAny | Present. |
| Pathfinder and Reconnaissance Operations | 214 | Automated | DSF profiles | Present. |
| Patrol | 214 | Automated | DSF profiles | Present. |
| Scientific and Survey Operations | 215 | Automated | DSF profiles | Present. |
| Strategic and Diplomatic Operations | 215 | Automated | DSF profiles | Present. |
| Tactical Operations | 215 | Automated | DSF profiles | Present. |
| Other profiles named as suggestions on spaceframes (Technical Testbed, Reserve Fleet, Colony Support, Logistical) | 197 to 211 | Missing | DSF lists them under each frame's "profiles" but there is no definition in DSF profiles. Refreshed 2026-12-18: still missing (spaceframes.json profiles: the ten only). | The Core text does not define them either (they are suggestions only); the app's profile menu offers only the ten. |
| Service record: Aging Relic, Larger Crew +1 Crew Support | 216 | Automated | frameShip (crewSupport +1) | |
| Service record: Dependable Workhorse, Reliable (spend 1 Momentum to ignore complications on ship die) | 216 | Reference | DSF records text on card | Not in roller as a checkbox. Searched roller.js, talentfx.js. |
| Service record: Hope Ship, Mission of Mercy (GM spends 1 Threat on first enemy attack; hope ship adds 1 Threat on its first attack) | 216 | Reference | DSF records text | Not applied in SFIRE. |
| Service record: Legendary, Prestigious Posting (new supporting character gets an improvement) | 216 | Reference | DSF records text | |
| Service record: Prototype, Experimental Vessel (+2 refits, assist die complication range 18 to 20) | 216 | Automated, see notes | frameShip refitsDue (+2 refits) | The wider complication range on the ship's assist die is not applied; text only. Searched roller.js for 18 to 20. |
| Service record: Survivor of X, Ready for Battle (GM pays 1 more Threat to let enemy act first) | 216 | Reference | DSF records text; battle name saved in trait | |
| Service record adds a trait named for the record | 216 | Automated | frameShip traits | |
| Refits: 1 system +1 each, max twice per system, max 12 | 217 | Automated | frameShip warns on a third refit, caps at 12 | |
| Refit table (d20: 1-3 Comms, 4-6 Computers, 7-9 Engines, 10-12 Sensors, 13-15 Structure, 16-18 Weapons, 19-20 roll again) | 217 | Automated | DSF refitTable; SF "Roll the refits" | |

### Starship Talents (pp. 218 to 225)
General rules first.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Talents separate from spaceframe special rules | 218 | Automated | frameShip keeps talents and F.special separate | |
| Talents can't be taken twice unless stated; benefits of different talents stack | 218 | Automated | frameShip warns "can only be taken once"; repeatable list (Adaptable Energy Weapons, Expanded Munitions) | |
| Year requirement / rating requirement | 218 | Automated | rules.js shipTalentReq; SF greys out talents | CHANGELOG 2026-11-26. |
| Silent running (sidebar: no shields or weapons, +1 Difficulty to Sensors-assisted tasks, undetectable beyond Close) | 218 | Missing | Searched src, DS, CHANGELOG for "silent". Refreshed 2026-12-18: still missing (CHANGELOG 2026-12-03: not built). | Only referenced in Adaptive Shield Modulator text. |

Each ship talent (all 53 are in DT with requirement and page). "Applied" means the app does the maths when you build the ship or fire; "Reminded" means a prompt in the Fire dialog; "Text only" means only DT text on the ship card and in the reference.
| Talent | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Ablative Armor | 218 | Automated | rules.js shipTalentMods res +2 | |
| Adaptable Energy Weapons | 218 | Reference | DT text; repeatable allowed in frameShip | Alternate energy type with +1 complication range is not offered in Fire dialog. |
| Adaptive Shield Modulator | 218 | Automated, see notes | SFIRE asm: target gets +3 Resistance when modulating | Silent running part not applied. |
| Advanced Emergency Crew Holograms | 219 | Reference | DT text | Hologram supporting characters not created. |
| Advanced Medical Ward or Sickbay | 219 | Automated, see notes | frameShip crewFor.medicine +1 | Trait on tasks is text only. |
| Advanced Research Facilities | 219 | Reference | DT text | |
| Advanced Sensor Suites | 219 | Reference | DT text | 2d20 assist not offered in roller. |
| Advanced Shields | 219 | Automated | shipTalentMods shields +5 | |
| Advanced Transporters | 219 | Reminder | DT text; stations.js: a line in the station dialog while power is rerouted to Sensors (2026-12-04) | |
| Annular Confinement Jacketing | 219 | Reference | DT text | |
| Automated Defenses | 219 | Reference | DT text | End-of-round free attack not prompted. |
| Automatic Return | 219 | Reference | DT text | |
| Backup EPS Conduits | 219 | Reference | DT text | The shaken d20 is not prompted in the shaken dialog. |
| Captain's Yacht | 220 | Reference | DT text | The yacht's stat block (p. 235) is not in the ship library. |
| Cloaking Device | 220 | Reference | DT text; shipTalentReq turns the "GM's discretion" into a reminder | Cloak action and Cloaked trait not an action. |
| Command Ship | 220 | Reference | DT text | |
| Dedicated Personnel | 220 | Automated | frameShip crewFor +2 for chosen department; support.js department pool | |
| Dedicated Subspace Transceiver Array | 220 | Reference | DT text | |
| Deluxe Galley | 220 | Reference | DT text | |
| Diplomatic Suites | 221 | Reference | DT text | |
| Dual Environment | 221 | Reference | DT text | |
| Electronic Warfare Systems | 221 | Reference | DT text | |
| Emergency Medical Hologram (EMH) | 222 | Reference | DT text | EMH stat block (p. 222) is not in the NPC list as a ready NPC. Unsure: searched data/npcs*.json for "Emergency Medical Hologram" in title only. |
| Expanded Emergency Medical Facilities | 222 | Reference | DT text | |
| Expanded Munitions | 222 | Reminder | frameShip warning "add its extra weapon in Edit" | |
| Expansive Department | 222 | Automated, see notes | SHIP_TALENT_CHOICE choice and requirement check (a department at 5) | The complication-ignore spend is text only. |
| Extensive Automation | 222 | Automated, see notes | frameShip halves Crew Support (round up); autoShip (rules.js): the ship rolls, fires, defends and takes station actions by itself, one turn a round, 1 Threat a task | A roll sent to a phone is always a person's. |
| Extensive Medical Laboratories | 222 | Reference | DT text | |
| Extensive Shuttlebays | 223 | Automated, see notes | frameShip smallCraftReady doubles | Two Scale 2 craft capacity not tracked. |
| Fast Targeting Systems | 223 | Reminder | SFIRE f.fts note (Targeting Solution gives both benefits) | |
| High-Intensity Energy Weapons | 223 | Automated, see notes | SFIRE fHiew checkbox adds +2 damage | Needs the player to tick it because Reroute Power is not tracked. |
| High-Power Tractor Beam | 223 | Automated | shipTalentMods tractor +2 on Strength; refitWeapon | |
| High-Resolution Sensors | 223 | Reference | DT text | Bonus Momentum not prompted. |
| Improved Damage Control | 223 | Reference | DT text | |
| Improved Hull Integrity | 223 | Automated | shipTalentMods res +1 | |
| Improved Impulse Drive | 223 | Reference | DT text | |
| Improved Power Systems | 223 | Reference | DT text | Regain Power Difficulty -1 not applied (ST regain diff has no talent term). Searched ST. |
| Improved Probe Bay | 223 | Reference | DT text | |
| Improved Reaction Control System | 223 | Reference | DT text | |
| Improved Shield Recharge | 224 | Reference | DT text | Regenerate Shields in ST uses the roller's Engineering only (no +1 or +3 per Momentum). Differs in effect: the talent is ignored. |
| Improved Warp Drive | 224 | Reference | DT text | The d20 to save Reserve Power is not prompted. |
| Modular Laboratories | 224 | Reference | DT text | |
| Point Defense System | 224 | Automated | SFIRE pds: torpedoes at the ship get +1 Difficulty, unless Weapons has a breach | |
| Rapid-Fire Torpedo Launcher | 224 | Automated | SFIRE rftl: +1 damage on a salvo, re-roll reminder | |
| Reduced Sensor Silhouette | 224 | Reference | DT text | |
| Redundant Systems | 224 | Reference | SHIP_TALENT_CHOICE records the system | Once-per-adventure breach patch is not wired to the breach buttons. |
| Rugged Design | 225 | Reference | DT text | |
| Secondary Reactors | 225 | Reference | DT text | |
| Siphoning Shields | 225 | Reminder | SFIRE line after an energy hit: "adding 2 Threat restores ..." | |
| Sophisticated Astrometrics Facilities | 225 | Reference | DT text | |
| Transport Inhibitors | 225 | Reference | DT text | |
| Variable Geometry Warp Field | 225 | Reference | DT text | |
| Wormhole Relay System | 225 | Reference | DT text | |
| Advanced Shields / Transporters etc. needing Reserve Power rerouted | 219 to 223 | Automated, see notes | No Reroute Power state exists, so those talents rely on manual ticks or text. Refreshed 2026-12-04: Reroute Power state now exists (c.rerouted); Advanced Sensor Suites and Advanced Transporters don't read it yet (High-Intensity Energy Weapons does) Advanced Transporters done 2026-12-04 (a reminder); Advanced Sensor Suites needs a second ship assist die (not built). Refreshed 2026-12-18: Advanced Sensor Suites reads it: rules.js:608 sensorSuites, roller.js:977, player.js:1383 (one die counts as a 1, the other rolled); Advanced Transporters a reminder, stations.js:171; High-Intensity Energy Weapons, shipfire.js:130; the Cloaking Device's Reserve Power (CHANGELOG 2026-12-16). | See p. 185 row. |

### Starship Weaponry (pp. 226 to 231)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Damage bonus from Weapons rating (6-:0, 7-8:+1, 9-10:+2, 11-12:+3, 13+:+4) | 226 | Automated | rules.js structBonus used in buildWeapon, refitWeapon | |
| Weapon type, range (can't fire beyond range), damage, qualities | 226 | Automated | Weapon records and SFIRE range check; DS ship-weapons | |
| Area (1 Momentum per extra target in zone, may Succeed at Cost) | 226 | Automated | rules.js spendTotals area, SFIRE hit loop over x.area | |
| Calibration (needs Prepare minor action first) | 226 | Reminder | terms.js QUALITY, fire dialog notes | |
| Cumbersome (+1 Difficulty; not in a salvo) | 227 | Automated | SFIRE cumb adds 1 Difficulty; salvo blocked | |
| Dampening (target loses Reserve Power) | 227 | Automated, see notes | SFIRE hit loop clears reserve | Only for player ships (NPC ships have none). |
| Depleting (can't shake, extra damage 1 Momentum) | 227 | Automated | rules.js dmgCost; shipHit | |
| Devastating (repairs +1 Difficulty) | 227 | Reminder | SFIRE message "repairing these breaches is +1 Difficulty" | |
| Hidden X | 227 | Reference | terms.js QUALITY | |
| High Yield (one more breach or +1 Potency) | 227 | Automated | SFIRE hy / shipHit | |
| Intense (1 Momentum per +1 damage, repeatable) | 227 | Automated | rules.js dmgCost | |
| Jamming (+1 Difficulty to Comms and Sensors tasks) | 227 | Reminder | SFIRE message | |
| Persistent (1 to 3 Momentum, half damage each round) | 227 | Automated | SFIRE x.per, T.persist applied at round end | |
| Piercing (ignore Resistance) | 227 | Automated | shipHit | |
| Slowing (target can't Keep the Initiative) | 227 | Reminder | SFIRE message | |
| Spread (Devastating Attack costs 1) | 227 | Automated | rules.js devCostOf | |
| Versatile X (bonus Momentum, can't be saved) | 227 | Automated | rules.js spendTotals vers | |
| Energy weapon base Difficulty 2 | 227 | Automated | SFIRE base 2 | |
| Ten energy types and their qualities | 227 to 228 | Automated | rules.js ENERGY_T | All ten match. |
| Delivery systems (Cannons, Banks, Arrays, Spinal Lance) | 228 | Automated | rules.js MOUNT_T | |
| Torpedoes: Difficulty 3, add 1 Threat | 229 | Automated | SFIRE base 3, Threat added | |
| Torpedo salvo: +3 Threat, +1 damage, Area or Spread | 229 | Automated | SFIRE salvo option | |
| Fourteen torpedo types | 229 to 230 | Automated | rules.js TORP_T | All fourteen present. |
| Improvised armaments (trait to improvise) | 231 | Not app material | | |
| Tractor beam: Strength = Scale -1; Difficulty 2 Control+Security, assisted Structure+Security, immobilises target | 231 | Automated | buildWeapon tractor; ST tractor action; target gets "tractor" condition | |
| Escaping a tractor beam: Difficulty = Strength; narrative options (four pairs) | 231 | Reference | ST text gives the Difficulty | The four escape rolls are not listed. |

### Small Craft (pp. 232 to 236)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Small craft trait, systems, departments capped at 2, Conn at least 1 | 232 | Tracked | data/ships.json small craft entries | No validation when edited. |
| Scale 1 or 2; Resistance 0; no Crew Support | 232 | Automated | rules.js isSmallCraft, shipResistance returns 0 | |
| Shields = Scale + Structure + Security | 232 | Tracked | Stored on small craft entries | Computed by the editor's shield formula. |
| Power only through Reroute Power | 232 | Reference | ships.json special text | Reroute Power is not an action. |
| Positions: Pilot and Operations, single operator combines | 232 | Reference | ships.json | |
| Attacks on small craft by a full-size ship +1 Difficulty | 233 | Automated | SFIRE sc adds 1 | |
| Small craft land on any solid surface without Landing Gear | 233 | Reference | ships.json special text | |
| Shuttlepod | 233 | Automated | data/ships.json | Present. |
| Shuttlecraft (optional phaser bank, transporter escape option) | 233 | Reference | data/ships.json | Optional weapon and transporter noted as text. |
| Runabout and its five modules | 234 | Reference | data/ships.json | Modules are text. |
| Captain's Yacht | 235 | Missing | Searched data/*.json and src for "yacht": only the talent entry in DT. Refreshed 2026-12-18: still missing (only the talent, ship_talents.json:15; build list item 6). | Book gives a full stat block (Scale 2, Shields 9). |
| Attack Fighter | 235 | Missing | Searched data/*.json and src for "attack fighter": none. Refreshed 2026-12-18: still missing. | Book describes a Scale 1 craft with its own stat block. |
| Small craft limited to Small Craft Readiness active per scene | 186, 189 | Tracked | Readiness value shown in builder only | No count of active craft. |

## Summary
Counts (talent rows use the same labels: applied counts as Automated, text only as Reference):
- Automated: 96
- Tracked: 8
- Reminder: 7
- Reference: 68
- Missing: 6
- Differs: 2
- Not app material: 4

Gaps that matter most at the table (Missing or Differs):
1. Reroute Power (assist die counts as 1, complications double) is not an action or a roller option (p. 185); talents that need it rely on manual ticks.
2. Reserve Power is not restored at the start of a scene; it stays "used" until the chip is toggled (p. 185).
3. Prototype's Experimental Vessel: the ship's assist die should have complications on 18 to 20, but only the two extra refits are applied (p. 216).
4. Shield track breakthrough points at one half and three quarters are not marked (p. 185, see p. 308).
5. Improved Shield Recharge, Improved Power Systems, Improved Damage Control and Backup EPS Conduits change a roll that exists in the app (Regenerate Shields, Regain Power, Damage Control, shaken) but the talents are ignored there (pp. 223 to 224).
6. Station and location Difficulty reductions (Comms, Science, Main Engineering, Sickbay, multi-role console) are text only (pp. 187 to 190).
7. Captain's Yacht and Attack Fighter small craft have no entries (p. 235).
8. Landing Gear, Saucer Separation and Grappler Cable special rules are text only; no actions or split ships (p. 196).
9. Silent running has no support (p. 218).
10. Small Craft Readiness is shown at build time but active craft are not counted (pp. 186, 189).

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Confirmed against the book and the code: Reserve Power returns at the start of each scene (p. 185); roster.js never restores it.

## Core Rulebook coverage: Technology and Operations (pp. 237 to 274)
Checked by Sonnet 5.5, 2026-12-02. Status counts at the end.

Book pp. 237, 249 are chapter openers; p. 248 and p. 274 hold no rules text in the extract. File shorthand: gear.json, tasks.json, roller.js, attack.js, tracker.js, roster.js, play.js, push.js, rules.js are under /home/claude/gm-screen (data/ or src/).

### A Galactic Toolkit: common equipment (pp. 238 to 240)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Equipment trait: an item lets the owner attempt tasks they could not, or makes a related task 1 easier | 238 | Reference | gear.json "obtaining-gear" | Text only. Characters keep equipment as free-text traits; no item list, no automatic -1 Difficulty. Roller has per-trait easier/harder choice (roller.js rTraits) for scene traits only. Gear inventories are listed as undecided in HANDOFF.md. |
| Standard issue gear is always carried; GM grants gear the mission needs (EV suits) | 238 | Reference | gear.json "obtaining-gear" | Nothing tracked. |
| Getting other items: free if no time pressure; with time pressure, pay Opportunity in Momentum | 238-239 | Reference | gear.json "obtaining-gear" (cost table), spend dialog (push.js spendDlg) | No "fetch an item" action. The GM can take the Momentum or Threat by hand with the pool buttons or the Other amount box. |
| Opportunity cost 0 / 1 / 2 by item type; it is an Immediate spend (Momentum from the pool, or Threat) | 239 | Reference | gear.json "obtaining-gear" table and the weapon and armour tables (Opp. column) | The cost column exists in the weapons table, but sheetfrom.js WEAPONS drops it (keeps name, type, injury, severity, size, qualities), so nothing shows it at the moment of choosing a weapon. |
| Rarer items only at GM discretion, by a task or challenge; inventing a device | 239 | Not app material | none | Table judgement. Challenge and extended-task trackers can run it. |
| Standard issue differs for non-Starfleet characters; GM decides whether an item's effect is already in the Difficulty | 239 | Not app material | none | Judgement. |
| Escalation cost: pay Threat when taking an aggressive item (0 sidearm or knife, 1 large melee or heavy armour, 2 rifles, heavy weapons, explosives, forcefields) | 239 | Reference | gear.json "obtaining-gear" table, "weapons-table" (Esc. column), "armour" | NPC attack lists show "(costs N Threat to equip)" (roster.js ~line 45), and NPC escalation options are listed. For player characters nothing adds the Threat when a weapon is drawn. Lethal force adds 1 Threat on a Deadly attack (roller.js ~line 584), which is the p. 264 rule, not this one. |
| An item can have both Opportunity and Escalation costs | 239 | Reference | gear.json | As above. |
| Carrying capacity: two items or one large one, plus one suit; each extra item gives Overburdened | 240 | Reference | gear.json "carrying-and-teams" | No inventory or carry count; Overburdened is a hand-typed trait. |
| Multiple identical items: Opportunity paid per item; Escalation once per kind | 240 | Automated | none. Refreshed 2026-12-18: gear.js:94 gearCost: Opportunity on each pick, Escalation once per kind (line 105); Obtain gear, gearpanel.js:120. | No entry says this. Searched gear.json, CHANGELOG, src for "identical"/"multiple items": nothing. |
| Personnel teams: about six from one department, work as a trait, Opportunity 1; security teams add Escalation 1 | 240 | Reference | gear.json "carrying-and-teams" | Text only; no team trait is created. |
| Teams differ from supporting characters | 240 | Reference | gear.json "carrying-and-teams"; supporting characters have their own flow in support.js | Fine. |

### Weapons: qualities (pp. 241 to 242)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Weapon line: type (melee or ranged), injury, severity, size, qualities | 241 | Automated | rules.js speciesWeapons; attack.js weaponsFor; gear.json "weapon-stats" and "weapons-table" | Weapons are picked from the table (data) and every field feeds the attack: melee/ranged picks Daring or Control, severity feeds the hit. |
| Stun or Deadly choice when a weapon lists both | 241 | Automated | attack.js injuryOpts | An NPC's Deadly attack costs 1 Threat and is blocked at 0 Threat; a player's adds 1 Threat (attack.js, roller.js). |
| Two-handed weapon used in one hand: Difficulty +1 | 241 | Automated | gear.json "weapon-stats" (details line only). Refreshed 2026-12-04: batch 6: attack.js oneHandDiff, GM and phone | attack.js has no 1H/2H handling beyond Disarm (disarmOpts). Searched src for "2H" and "one hand": nothing else. |
| Accurate: after the Aim minor action, re-roll up to two d20s instead of one | 241 | Reference | gear.json "weapon-stats"; terms.js (ship QUALITY only) | The roller lets the GM pick any dice to re-roll (roller.js data-r="reroll") and mentions Aim, but nothing links Accurate to a two-dice limit or checks Aim was taken. |
| Area: on a hit, 1 Momentum per extra target in the same zone (Repeatable); may Succeed at Cost | 241 | Automated, see notes | attack.js attackBox areaBox | Offers each other fighter as a tick box, costs 1 Momentum each, and applies a hit to each (hitNext). Succeed at Cost is not offered. |
| Charge: after Prepare, add Area, Intense or Piercing; Area takes 1 off severity | 241 | Automated | attack.js kCh select, pQuals, atkBase | CHANGELOG 2026-11-19. Whether the Prepare action was taken is the GM's tick. |
| Cumbersome: cannot attack unless Prepare was taken this turn | 241 | Reference | gear.json "weapon-stats"; weapon label in the attack dialog | Qualities are printed in the weapon dropdown, but no check or reminder on the attack. Same for improvised weapons (always Cumbersome). |
| Debilitating: treating or healing the injury is +1 Difficulty | 241 | Reference | gear.json "weapon-stats", "weapons-table" | Injuries are recorded on the character, but nothing stores the weapon that caused them, and no treatment Difficulty is shown (sheetview.js shows First Aid Difficulty 2 only for Dying). |
| Grenade: Medium range, enough for three attacks | 241 | Reference | gear.json "weapon-stats" | No ammunition count. |
| Hidden X: conceal with a minor action; finding it is Insight or Reason + Security at Difficulty X | 242 | Reference | gear.json "weapon-stats"; weapons table has Hidden 1 on knife and type-1 phaser | No search roll helper. |
| Inaccurate: no benefit from Aim | 242 | Reference | gear.json "weapon-stats" | Nothing in the attack flow. |
| Intense: extra severity costs 1 Momentum instead of 2 (Repeatable) | 242 | Automated, see notes | attack.js attackBox (cost = 1 if Intense), player.js lines 737, 825, 1178 | Capped at +2 severity per hit in the app (attack.js maxAdd = min(2, ...)): the book's text for Intense, "Repeatable", has no cap on this page. The +2 cap is the p. 290 attack rule, so it may be right: unsure, p. 290 is outside this range. |
| Piercing: ignores the target's Protection | 242 | Automated | attack.js notes; roster.js hitDlg "Piercing: ignore Protection" box; hit carries pierce | Both the weapon quality and Charge-Piercing set it. |

### Weapons: improvised and melee (p. 242)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Improvised attacks: GM sets type, injury, severity (typically 2), size, qualities, attribute and department; always Cumbersome | 242 | Reference | gear.json "weapons-table" details | No improvised-weapon builder for crew. NPC weapons can be typed in the edit dialog. |
| Improvised weapon needs a trait first (created weapon or trap) | 242 | Not app material | none | Scene traits can be added by hand (roster.js ~line 825). |
| Unarmed attack available to everyone (Stun 2, 1H) | 242, 243 | Automated | rules.js speciesWeapons falls back to WEAPONS(); data "Unarmed strike" row; Saurian claws handled | Every crew member can pick Unarmed strike. |
| Anesthetic hypospray: any medkit carrier has one | 242 | Reference | gear.json weapons table row; notable-gear | The "medkit implies hypospray" sentence is not stated. |
| Bladed, heavy, bludgeon descriptions (flavour) | 242 | Not app material | none | Flavour. |

### Weapons table (p. 243)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| All 17 weapon rows with type, injury, severity, size, qualities, cost | 243 | Automated, see notes | gear.json "weapons-table"; read by sheetfrom.js WEAPONS, attack.js and the NPC maker | All 17 rows exist and match the book (checked each row). Names are lightly reworded (e.g. "Phaser rifle (type-3)"). Cost is kept as text and only used for display in the data entry. |
| Bludgeon also covers a two-handed ranged weapon used as a club | 246 | Not app material | none | Judgement. |
| Phaser notes: type-1, type-2, type-3, pulse grenade, early and alien energy weapons (flavour) | 243-244 | Not app material | none | Setting detail. Plasma rifle note that Andorian weapons cannot stun matches the table. |

### Armour and protective gear (pp. 244 to 245)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Armour gives Protection; reduces the cost of avoiding injuries; one suit at a time | 244 | Tracked | roster.js protOf, hitSev, hitDlg; player.js pProt; gear.json "armour" | The character has one number, Protection (eProt field), typed by hand. The armour table is not picked from, and "one suit at a time" is not enforced. The hit dialog subtracts Protection (minimum 1) and shows it. Species and talent Protection stack (rules.js speciesProtection, talentProtection). |
| Armour table: vest 1, body armour 2, environment suit 1, personal forcefield 3 with costs | 244 | Reference | gear.json "armour" | Numbers match. |
| Environment suit: Opportunity cost waived in a deadly environment | 245 | Reference | gear.json "armour" table row | Text only. |
| Personal forcefield: may be sacrificed when avoiding an injury; injury becomes Stun and the field burns out | 245 | Tracked | gear.json "armour" details (text only). Refreshed 2026-12-04: batch 6 ruling, settled 2026-12-03 (roster.js hitDlg "ff") | The hit dialog has no "sacrifice the field" option and no burned-out state. Searched src for "sacrific", "burn out", "forcefield": nothing. |
| Armoured pieces are standard uniform for Klingons and Cardassians (Escalation 0) | 239 | Reference | gear.json "obtaining-gear" | Text only. |

### Tools and portable items: tricorders, cybernetics, engineering and medical devices (pp. 245 to 247)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Tricorders are standard issue and free | 245 | Reference | gear.json "notable-gear" | Text only. |
| Cybernetics (artificial organs, prosthesis, sensory organs): no cost; tied to a trait for a disability | 245 | Missing | none. Refreshed 2026-12-18: still missing (not in data/gearlist.json). | Searched gear.json, tasks.json, data for "prosthe", "cybernet", "artificial": nothing. A character trait can be typed by hand. |
| Engineering multi-tool/toolkit: standard for engineers, Opportunity 1 otherwise | 246 | Reference | gear.json "notable-gear" | Text only. |
| Mass spectrometer, plasma torch, beacons, monitoring device, holographic imager, pattern enhancer: Opportunity 1 | 246-247 | Reference | gear.json "notable-gear" (grouped row) | Monitoring device (Opp. 1) is not named in the app; the others are. |
| Medical devices: in sickbay, reduce Opportunity by 1 (minimum 0) | 246 | Reference | gear.json "notable-gear" row | Nothing checks whether a character is in sickbay. |
| Medkit: standard for medical staff, Opportunity 1 for others; hypospray, dermal regenerator, scalpel are part of it | 246 | Reference | gear.json "notable-gear" | Text only. |
| Emergency surgical kit: Opportunity 1, single use | 246 | Reference | gear.json "notable-gear" | Text only. |
| Anti-grav sled: Opportunity 2 | 246 | Reference | gear.json "notable-gear" | Text only. |
| Communicator is standard issue | 246 | Reference | gear.json "notable-gear" | Text only. |
| Audio receiver: standard for comms officers, Opportunity 1 otherwise; complication range of communications, starship operations or sensor tasks is reduced by 1 | 247 | Reference | gear.json "notable-gear" | The roller has a complication range field (roller.js rRange) but the receiver does not set it. |
| Orion multi-key counts as a bludgeon | 247 | Missing | none. Refreshed 2026-12-18: still missing (data/gearlist.json:15 has the multi-key as an item, not as a bludgeon). | No entry or weapon row. Searched data for "multi-key": nothing. |
| PADD: no cost; data access | 247 | Reference | gear.json "notable-gear" | Text only. |
| Universal translator: in communicators; separate unit Opportunity 1; without one, no common language | 247 | Reference | gear.json "notable-gear" | Text only. |
| Device disadvantages the player and GM can agree on (charging, headaches, loss) | 246 | Not app material | none | Judgement. |

### Scenes and traits (pp. 250 to 252)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Scenes and encounters; GM ends a scene when nothing more can be done | 250 | Tracked | roster.js scene tabs, endScene; scenes can be prepared ahead (roster.js prepScene) | Scene list and end-scene flow exist. Encounters (rounds and turns) are Chapter 8. |
| Traits: one fact per trait; any scene, character, location or equipment | 250 | Tracked | roster.js scene traits (name, potency, +/-); character traits on sheets | Scene traits and character traits are stored. |
| Four trait kinds (situation, location, character, equipment) and how long each lasts | 251 | Reference | tasks.json "traits" table | The app stores scene traits as one list, with no kind field. |
| Trait lasts only while true; GM opens the list and takes player suggestions | 251 | Not app material | tasks.json "traits" | Judgement. |
| A trait makes an action easier, harder, possible or impossible; the "Because I am..." test | 251 | Reminder | roller.js rTraits: each scene trait gets "makes it harder / easier / no effect", with a hint; tasks.json "traits" | Each pick moves Difficulty by the trait's potency. "Possible" and "impossible" are not offered. |
| Treknobabble handled as traits; note them for consistency | 252 | Reference | tasks.json "technobabble" | Text only. |
| Changing traits: a task, usually Difficulty 2, to create, remove or replace a trait | 252 | Reference | tasks.json "changing-traits" | The roller has no "create a trait" preset; the GM sets Difficulty 2 by hand. |
| Potent traits: a number after the name counts as that many traits; raise or lower by 1 | 252, 253 | Tracked | roster.js lines ~807, 835 (+/- buttons on a scene trait); roller multiplies Difficulty by potency | Works on scene traits. Character traits have no potency control. |

### Tasks (pp. 253 to 259)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Yes / no / maybe: only roll when the outcome is in doubt | 253 | Reference | tasks.json "when-to-roll" | Judgement with a reminder entry. |
| Task roll: attribute + department = target number; 2d20 or more; focus doubling | 253, 257 | Automated | roller.js rollSetup; rules.js scoreDie, rollTally | Target is read from the character's sheet. A die at or under the target scores 1; a focus makes a die at or under the department score 2; a 1 is always 2 (matches the p. 257 steps). Tested in tools/rules_test.js. |
| GM can change the attribute/department pairing | 253 | Automated | roller.js (attribute and department pickers) | |
| Re-rolls: player picks how many; the new result stands | 253 | Automated | roller.js data-r="reroll" (tap dice, re-roll) | |
| Difficulty: usually 1; players always know it; traits adjust it | 254 | Automated | roller.js rDiff plus trait picks (traitMod) | |
| Example Difficulties 0 to 5 | 254 | Reference | tasks.json "setting-difficulty" table | Reworded. |
| Difficulty 0: no roll, auto success, no Momentum; GM may allow a roll with complication risk | 254 | Reminder | tasks.json "difficulty-zero" (correct text). Refreshed 2026-12-04: Phase 2 fix: the cost line says so at Difficulty 0 | The roller still rolls at Difficulty 0 (the stepper allows 0) and turns every success into Momentum, which is the GM-discretion option. No "no roll" shortcut is offered. |
| Round up | 254 | Reference | tasks.json "difficulty-zero" details | |
| "It just might work": allow creative plans, different attribute/department | 255 | Not app material | none | Judgement. |
| Observation tasks: low Difficulty, Momentum buys detail; Success at Cost for vital information | 255 | Reference | tasks.json "observation" | |
| Buying d20s: 1st costs 1, 2nd 2, 3rd 3 Momentum (or Threat); maximum 5d20 | 255, 257, 260 | Automated | rules.js diceBuy; roller.js rBuy (max 3 bought, 5 total); BUY | Momentum is used first, then Threat (checkbox). NPCs spend Threat instead. Tested in rules_test.js. |
| Talents that cheapen dice still count toward the three extra dice | 255 | Automated | rules.js diceBuy (free dice take the first slots); roller.js rFree | |
| Determination: Perfect Opportunity (set a die to 1 before rolling, after buying) | 255, 262 | Automated | roller.js rPO checkbox (dice[0] = 1, takes 1 Determination); player.js rPO | |
| Determination: Moment of Inspiration (re-roll any number after rolling) | 255, 262 | Automated, see notes | roller.js reroll; player.js "Spend Determination to re-roll some dice" (deducts it, player.js line 1158) | On the GM roller the re-roll does not take a point; the point is taken from the Values dialog (play.js val=go). |
| NPCs buy bonus d20s with Threat; NPCs usually have no Determination | 255 | Automated | roller.js (GM side pays Threat), attack.js defender Threat | NPC dice cost Threat at the 1, 2, 3 ladder. |
| Teamwork: one free assistant; each assistant after the first costs 1 Momentum or adds 1 Threat | 255 | Automated | roller.js (character assist and ship assist; talentfx assist talents); tasks.json "assistance" has the right text. Refreshed 2026-12-04: Phase 2 fix: the second assistant's cost | The roller allows at most one character plus the ship, and charges nothing for either. Several character assistants and their 1 Momentum / 1 Threat cost are not possible. |
| Assistants roll 1d20 with their own target and focus; their dice can cause complications | 255-256 | Automated | roller.js rAsst, rAT/rAD/rAF; rules.js rollTally counts assist complications | |
| Assistants count only if the leader scores at least 1 success; leader failing means task fails | 256 | Automated | rules.js rollTally (lead > 0 ? aS : 0); roller.js note | |
| Assisting costs the assistant's turn in an encounter | 256 | Reference | tasks.json "assistance" details | Turn state is not marked when someone assists. |
| Assistant may use a different attribute, department, focus | 256 | Automated | roller.js rAsA, rAsD | |
| Equipment and technology: Difficulty assumes tools; missing tools make it harder or impossible | 256 | Reference | tasks.json, gear.json | No automatic effect. |
| Opposed tasks: reactive rolls first and sets the Difficulty; active rolls against it | 256 | Automated, see notes | attack.js (melee and cover attacks: "Roll for the target"; Opposed box) | Only inside attacks. A general opposed task (stealth against a search) has no flow: the GM types the Difficulty into the roller by hand. |
| Opposed: if the active character fails, the reactive character gains 1 Momentum per success short | 256 | Automated, see notes | rules.js oppGain; attack.js, player.js miss messages | Attacks only. |
| Opposed: external factors reduce the Difficulty the reactive character sets, or adjust the final one | 256-258 | Reference | none beyond the text; tasks.json "opposed-tasks" | The Difficulty field can be edited by hand. |
| Opposed: either side can be assisted | 258 | Reference | tasks.json "opposed-tasks" details | The defender's roll has no assist control (attack.js). |
| Complications: each 20 causes one; may be bought off for 2 Threat | 258 | Automated | roller.js lines ~478-483 (button "Take N Threat instead" / GM "Spend N Threat to buy off") | Count of 20s (and the range) is worked out; the GM or player taps to add or spend the Threat. |
| Complication range 1 to 5 (20, 19-20, ... 16-20) | 258-259 | Automated, see notes | roller.js rRange (max 5); rules.js rollTally comp | Set by hand or by a talent. The cap at 5 holds on the stepper; talents add on top and are clamped at 20, not 5 (roller.js rollSetup clamp(...,1,20)). |
| GM justifies a range change (trait, or Threat) | 259 | Not app material | none | Judgement. |
| Succeed at Cost: succeed with one automatic complication; no Momentum may be spent | 259 | Reminder | roller.js line ~486 (note under a failed roll) | A one-line reminder only; no button that adds the complication or blocks Momentum. Stations' Regain Power has a Succeed at Cost button (stations.js line 149). |
| Succeed at Cost can cost more than one complication at GM's discretion | 259 | Not app material | none | Judgement. |
| Attempting a task: the 7-step procedure | 257 | Reference | tasks.json "task-roll"; sheetdata.js step sheet "Attempting a task"; guide mode (guide.js) | |

### Momentum (pp. 259 to 261)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Extra successes beyond Difficulty become Momentum; none at mission start | 259 | Automated | rules.js rollTally mom; roster.js end mission sets Momentum to 0 | |
| Spend Momentum one point at a time, as needed | 259 | Reference | tasks.json "momentum-basics" | Spend dialog takes any amount (push.js spendDlg "Other amount"). |
| Unspent Momentum goes to the group pool; pool cap 6; excess is lost | 259, 261 | Automated | roller.js data-r="bank" ("Save to pool", room = 6 - pool); state.js clamps 0 to 6 | |
| Spend group-pool Momentum in addition to what the task generated | 261 | Tracked | push.js spendDlg; play.js playerSpend; attack.js extra severity paid from the roll's Momentum first | Pool and roll Momentum are tracked; the app does not force the "generated first" order. |
| Common Momentum spends table (Create Opportunity, Create a Trait, Keep the Initiative, Obtain Information, Reduce Time, Swift Action, Extra Minor Action) | 260 | Tracked | tasks.json "momentum-spends", conflict.json "combat-momentum"; spend dialog push.js lists each with its cost and takes it from the pool | Each is a tap that takes the pool Momentum and logs it. Only Keep the Initiative and buying dice have their own flow; the others are a log line. |
| Create Opportunity (buy d20s): Immediate, Repeatable | 260 | Automated | roller.js rBuy | |
| Create a Trait: 2 Momentum, must relate to the task | 260 | Tracked | spend dialog; roster.js adds a scene trait by hand | The spend does not create the trait. |
| Keep the Initiative: 2 Momentum or 2 Threat; once used, not again until the other side has acted | 260 | Automated | play.js renderInit and initBar click (keptBy blocks a repeat); NPCs pay 2 Threat | Free Strafing Run variant also handled. |
| Obtain Information: 1 Momentum per question; refunded if nothing to learn | 260 | Tracked | spend dialog | The refund is by hand. |
| Reduce Time: 2 Momentum, about half the time, not in action scenes | 260 | Tracked | spend dialog; tracker.js "Save time" for timed challenges | |
| Swift Action: 2 Momentum, extra major action, its task +1 Difficulty | 260 | Reference | tasks.json "momentum-spends", conflict.json "combat-momentum" | No turn-structure support. Searched src for "swift action": only a species keyword match. |
| Extra Minor Action: 1 Momentum, each minor action once per turn | 260 | Reference | same | |
| Bonus Momentum: added to what can be spent, never saved | 260 | Automated | talentfx.js (bonus talents add Momentum "to spend now"), rules.js spendTotals (Versatile first, not saved) | Talent-driven bonus Momentum is handled where the talent is coded. Medals (rules.js lines 528, 533) are text. |
| Immediate spends may be paid by adding Threat one for one | 260 | Automated, see notes | roller.js (buy dice by Momentum then Threat); play.js Keep the Initiative button "add 2 Threat" | Only dice and initiative have the Threat option built in; other Immediate spends go through the pool buttons. |
| Immediate spends include Opportunity costs for items (p. 239) | 239, 260 | Reference | spend dialog "Other amount" | |
| Other uses: invent spends with the GM | 261 | Not app material | none | Judgement. |
| Spends usable once per task or round unless Repeatable | 261 | Reference | tasks.json "momentum-basics" | No enforcement. |
| End of each scene: remove 1 Momentum from the pool | 261 | Automated | roster.js endScene (`state.momentum = Math.max(0, had - 1)`) | |
| Group pool can be used by any player | 261 | Tracked | state.js pool; phone spend (play.js playerSpend) | |

### Determination (pp. 261 to 263)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Each PC starts a mission with 1 Determination, max 3, extra discarded | 261 | Automated | requests.js det: 1; play.js `Math.min(3, ...)`; roster.js end mission sets 1 each | The message tells the player when an extra point is lost. |
| Spend only if a value or Directive fits the action | 262 | Reminder | play.js valueDlg (pick a value or Directive); player.js Use button | The player or GM picks it; the app does not judge the fit. A challenged value is greyed out. |
| Moment of Inspiration, Perfect Opportunity, Special Technique | 262 | Automated, see notes | roller.js rPO; player.js detspend and re-roll; play.js valueDlg "Benefit" list from tasks.json | Special Technique is recorded as text (player.js line 399); no talent is granted for the scene. |
| Directives: mission-wide, set by the GM; used like values | 262 | Tracked | state.directives; play.js valueDlg lists Directive: ...; GM can add per mission | |
| Using a Directive positively, suffering a complication from it, challenging it | 262 | Tracked | play.js val=go (spend, comply, challenge) | A challenged Directive is not crossed out for good. |
| Gain Determination: challenge a value (cross out, +1 when done, rewrite at mission end) | 263 | Automated, see notes | play.js val=go (challenged list); develop.js rewrite step; CHANGELOG 2026-12-01 | The +1 is given at once, not "once finished"; the hint says so. |
| Gain Determination: comply with a value, take a complication, +1 | 263 | Automated | play.js val=go (optional complication added as a scene trait) | |
| Players can suggest their own value tests | 263 | Tracked | player.js phone value options (challenge, comply) | |

### Threat (pp. 264 to 265)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Threat pool starts at 2 per PC, adjustable | 264 | Automated | rules.js startingThreat; push.js "Set Threat to N" button; roster.js end mission option | |
| "Add X Threat" adds to the pool | 264 | Tracked | state.js Threat buttons; roller and attack add it | |
| Players add Threat for ignored complications (2 each) | 264 | Automated | roller.js "Take N Threat instead" button | |
| Escalation: a risky action adds 1 Threat; lethal force counts | 264 | Reminder | attack.js (Deadly adds 1 Threat when chosen); sheetdata.js and tasks.json "threat-basics" | Deadly attacks add 1 automatically. Other escalations (open large weapons) are left to the GM. |
| Immediate Momentum spends can be paid in Threat (1 per Momentum); not other spends | 264 | Automated, see notes | roller.js, play.js initiative; tasks.json "paying-with-threat" | The restriction on non-Immediate spends is text only. |
| Buy d20s with Threat: 1, 2, 3 | 264 | Automated | rules.js diceBuy; roller.js | |
| Keep the Initiative for 2 Threat | 264 | Automated | play.js | |
| Player characters usually do not spend Threat | 264 | Not app material | none | |
| NPC Momentum: unspent NPC Momentum becomes 1 Threat each | 265 | Automated | roller.js "Add N to Threat" (bank); attack.js "Leftover Momentum goes to Threat" tick | |
| Threatening circumstances add 1 or 2 Threat automatically | 265 | Reference | tasks.json "threat-basics" | The GM adds it with the Threat buttons. |
| Threat spends table: complication 2, narrative changes, NPC complication buy-off 2, NPC Momentum, NPC Threat spends, reinforcements (Minor 1, Notable 2, ship = Scale) | 265 | Reference | tasks.json "threat-spends"; spend dialog (push.js) lists the rows | Buy-off of an NPC's complication is built into the roller (data-gm button). Spending Threat on reinforcements is a manual pool change. |
| NPC doing something a player would add Threat for must spend it | 265 | Automated | roller.js (GM side pays Threat); attack.js defender dice | |
| Example: potent traits grown with Threat | 265 | Tracked | roster.js trait potency buttons | |

### Treknobabble and medical-babble (pp. 266 to 267)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Treknobabble generator: d20 per column (action, descriptor, source, effect, device) | 266 | Missing | tasks.json "technobabble" (a pointer to the book only). Refreshed 2026-12-18: still missing (the roll button is build list item 11). | The 20-row table is not in the app and there is no roll button. Searched src and data for "dynoscanner", "tetryon" (only ship torpedoes), "babble" in src: nothing. |
| Medical-babble generator: d20 per column (illness, cause, primary and secondary treatment) | 267 | Missing | tasks.json "technobabble". Refreshed 2026-12-18: still missing. | Same. |

### Challenges (pp. 268 to 270)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Challenge: two or more key tasks, all must succeed, possibly in order | 268 | Tracked | tracker.js challengeHtml (Mark done, "in order" locks) | CHANGELOG 2026-11-13. The Difficulty of each key task is shown; the roll is made in the normal roller. |
| Other tasks during a challenge do not count but can remove complications or build Momentum | 268 | Not app material | none | |
| Group challenge: attempting or assisting once means no more assisting, and each further task +1 Difficulty, cumulative | 268 | Reminder | tracker.js groupRow chips and groupNote; roller.js shows the note when that character rolls | The Difficulty is not applied automatically; the roller shows a note and the GM sets it. |
| Time pressure: GM picks an interval, a number of intervals, and what happens at zero | 269 | Tracked | tracker.js edit dialog (Intervals available, Each interval is, Intervals per attempt) | |
| Each task takes two intervals, success or failure | 269 | Tracked | tracker.js "Attempt (+per)", default per 2 | |
| Reduce by one interval: 2 Momentum on success, or 2 Threat on a failure | 269 | Tracked | tracker.js "Save time (-1)" and a hint line. Refreshed 2026-12-04: tracker.js "Save time after a failure (-1, add 2 Threat)" and Momentum on a success | The button only subtracts one interval; it does not take 2 Momentum or 2 Threat from the pool, and the 2-Momentum extended task Momentum is taken elsewhere (recordOn). The GM pays by hand. |
| Each complication adds one interval | 269 | Tracked | tracker.js "Complication (+1)" | |
| Parallel tasks and who is busy | 269 | Not app material | none | |
| Varied intervals: a task can take more than two; each 2 Momentum or 2 Threat removes one, minimum 1 | 269 | Tracked | tracker.js per field is per challenge, not per task | "Save time" has no minimum of 1 for the attempt. |
| Variable time limit: a stalling task adds 1 interval, plus 1 per 2 Momentum; complications take away 1; failure with a complication may cut time | 270 | Missing | none. Refreshed 2026-12-18: still missing (tracker.js has Save time and Complication +1, no added interval). | No "add time" button (intervals can be edited by hand). Searched tracker.js and CHANGELOG for "stall", "delay": nothing. |
| Key task failure: try again, or Succeed at Cost with a trait that complicates later tasks (warp core example) | 269 | Reference | gm.json (timed challenges text), tasks.json "challenges" | Per-task failure effects are not stored. |
| Challenge complete when all key tasks done; time up triggers the consequence | 268, 270 | Automated | tracker.js challengeCheck alerts | |

### Extended tasks (pp. 271 to 273)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Progress track filled by successful tasks; task done when full | 271 | Automated | tracker.js advance, recordOn | |
| Extended task Difficulty applies to every task attempted against it | 271 | Reference | tracker.js shows the Difficulty on the card | The roller is not linked to the track; the GM sets the Difficulty there. |
| Impact = department used (or the ship's department if the ship assisted) | 271 | Tracked | tracker.js recordOn "Department rating used (or the ship's, if it assisted)" | The rating is typed in by hand; it is not taken from the roll. |
| Resistance reduces Impact by 1 each, minimum 1 | 271 | Automated | tracker.js recordOn: `Math.max(1, rating - res)` | |
| Additional Progress: 2 Momentum adds 1 Impact (Repeatable) | 271 | Automated | tracker.js recordOn (rMom, taken from the pool in whole boxes of 2) | |
| A complication may reduce Impact by 1 each | 271 | Automated, see notes | tracker.js recordOn "Complications used to reduce Impact" | The result can reach 0 here, as the book does not set a floor for this case. |
| Extended consequence (reverse track) | 271 | Automated | tracker.js kind "consequence"; Threat adds to Impact (up to 3) | The detail is p. 331 (outside this range). |
| Breakthroughs: halfway (rounded up) and three-quarter (halfway of the remainder, rounded up) | 272 | Automated | tracker.js marks(); alerts on reaching a box | Placement works for any size (12: 6 and 9; 9: 5 and 7). |
| Breakthrough effect (Difficulty +1, Resistance -1, etc.) applied to the track | 272 | Reference | tracker.js alert "Change something about the situation"; tasks.json "breakthroughs" | The app does not change Difficulty or Resistance; the GM edits the track. |
| Examples: imminent danger (16 boxes, Resistance 1, Difficulty 3) and long-term project over several missions | 273 | Reference | tracker.js can hold either; nothing carries a track across missions by design | Tracks live on the scene (`cur().tracks`), so a project spanning missions is kept by hand. |

## Summary
Counts (155 rows): Automated 49, Tracked 21, Reminder 5, Reference 54, Missing 8, Differs 3, Not app material 15.

Gaps that matter most at the table (Missing or Differs):
1. Teamwork cost, p. 255: the roller allows one character plus the ship as assistants and charges nothing; the book charges 1 Momentum or 1 Threat for each assistant after the first, and allows several.
2. Personal forcefield, p. 245: no way to sacrifice it during a hit (injury becomes Stun, field burns out); Protection is one hand-typed number with no armour list.
3. Two-handed weapon used one-handed, p. 241: +1 Difficulty is not applied in the attack flow.
4. Gear costs, pp. 239 and 243: Opportunity (Momentum) and Escalation (Threat) are only text and table columns; WEAPONS in sheetfrom.js drops the cost column, so drawing a rifle never adds its 2 Threat for players.
5. Difficulty 0, p. 254: the roller always rolls, with no "no roll, no Momentum" shortcut.
6. Reduce time on a timed challenge, p. 269: "Save time" takes no Momentum or Threat from the pools.
7. Variable time limit, p. 270: no way to add intervals after a successful stalling task, no Momentum link.
8. Treknobabble and medical-babble generators, pp. 266 and 267: tables not included; the entry only points to the book.
9. Weapon qualities Accurate, Cumbersome, Inaccurate and Debilitating, pp. 241 to 242: shown in the weapon label only; no re-roll limit, Prepare check, Aim block or treatment Difficulty.
10. Cybernetics and multiple identical items, pp. 240 and 245, and the Orion multi-key (p. 247): no entry in the app.

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Checked against the book and the code: teamwork cost (p. 255) confirmed, Differs: the roll dialog takes a ship and up to two character assists and charges nothing for the second. Difficulty 0 (p. 254) is overstated: the book lets the GM choose to roll at Difficulty 0 (Momentum possible, complications too), so rolling isn't wrong; the gap is that the app doesn't say "no roll needed, 0 successes, no Momentum" by default. Read it as Reminder missing, not Differs.

## Core Rulebook coverage: Conflict (pp. 275 to 314)
Checked by Claude Sonnet 5.5, 2026-12-02. Status counts at the end.

### Prepare for Battle (p. 276)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Three kinds of conflict: social, personal, starship | 276 | Not app material | none | Chapter overview only. The app has a rules group for each (data/conflict.json, data/starships.json). |

### Conflict Structure: turns and initiative (p. 277)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Conflict runs in rounds; each character takes one turn per round, with one major and a few minor actions | 277 | Tracked | roster.js turn word per card (`acted`), "In this scene" board in play.js, `rounds-and-turns` entry, sheet "A combat round" | The app marks who has acted and starts the next round. It does not stop a second turn: the GM taps. |
| GM picks who goes first: normally one player character, highest Daring if unsure | 277 | Reference | `rounds-and-turns` entry, sheet "A combat round" step 1 | Wording matches the book. No suggestion of who has the highest Daring. |
| NPCs go first when they have an obvious reason (ambush), or by spending 1 Threat if in doubt | 277 | Reference | same entry and sheet | The 1 Threat is paid by hand in the Threat panel. |
| Turn passes to the opposing side, which picks one NPC; then back to the players | 277 | Tracked | play.js `renderInit` and the init bar (`sc.init`, `sc.keptBy`); `turnInit` | Offers "pass the turn" after each finished turn. |
| Keep the Initiative: 2 Momentum (Immediate) hands the turn to another PC; that PC must hand to the opposition; no one acts twice in a round | 277 | Automated | play.js init bar (`data-init` m / t / g), `sc.keptBy` blocks a second keep in a row | Pays 2 Momentum or adds 2 Threat (crew), 2 Threat (NPCs). Logged. Strafing Run's free keep is a talent ruling (HANDOFF). |
| End of round when everyone present has acted, if they can | 277 | Automated | roster.js Next round button; guide "A combat round" step 5 | Resets every row to Ready. |

### Conflict Structure: Stress (pp. 277 to 278)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Maximum Stress equals Fitness, changed by species, talents and so on | 277 | Automated | rules.js `stressMaxOf`, `stressRule`, `stressAttr`; builder and sheetview.js `stressTexts` | Reads species ability and talent texts (CHANGELOG F4). |
| A character can take Stress in place of a negative consequence | 277 | Automated | roster.js `hitDlg` "Avoid", push.js (phone choice), sheet "Someone gets hit" | For Injuries. Other consequences are the GM's call. |
| If the Stress does not all fit, fill the track and suffer a complication | 277 | Automated | roster.js `applyHit` (fills the track, notes "give them a complication") | Complication itself is a note to the GM. |
| Other sources of Stress (heat, cold, hunger, poison, radiation and so on) at GM discretion | 277 | Reference | `stress` entry details; Stress +/- buttons on the card | GM adjusts Stress by hand. |
| Stress track on the character, cell by cell | 277 | Tracked | roster.js card Stress row and `stress+` / `stress-`; phone card in player.js | |
| Fatigued at maximum Stress: cannot take more Stress, +1 Difficulty on all tasks | 278 | Automated | rules.js `isFatigued`, `fatigueTask`; roller.js, player.js | Difficulty +1 added automatically on the GM roll and the phone roll (CHANGELOG F2). |
| Fatigued: pick one attribute that is shut down; tasks using it fail automatically | 278 | Automated, see notes | `shut` field, roster.js `shutDlg`, player.js Fatigued dialog, `shutAttr` | Roll dialog says the task fails. Cleared when no longer Fatigued. |
| Fatigued character recovers Stress only by resting or an ally's help | 278 | Reference | `fatigue` entry details | |
| Recover Stress with Momentum: 2 Momentum per Stress after a success, to self or ally who can hear, at most 3 per task | 278 | Reference | `recovering-stress` entry table (numbers match); "Momentum spends" opens the combat spend table | Not offered as a spend in the roll dialog, and the 3-per-task cap is not enforced. The GM or player clicks Stress minus. |
| Rest: breather 4 Stress, break 8 Stress, sleep all Stress | 278 | Reference | `recovering-stress` entry table (4, 8, all) | Numbers match the book. Nothing applies them: no rest button, and End scene does not restore Stress. |
| GM may halve or raise rest recovery by conditions; other recovery needs a cost | 278 | Not app material | `recovering-stress` entry details | Table judgement. |
| Supporting characters: no Stress normally; one value gives half Fitness (rounded up); two or more values as a main character | 278 | Automated | support.js (round-up half Fitness, CHANGELOG supporting-character step by step); rules.js `crewKind`; roster `stressMax` | |
| NPCs have no Stress; Notable and Major NPCs spend Threat to avoid consequences, cannot be Fatigued | 278 | Automated | roster.js `hitDlg` and `applyHit` (Threat path, `usesThreat`); `npc-harm` entry | Threat equal to severity, drawn from Personal Threat first, then the pool. |
| Notable NPC can avoid once per scene; Major as often as they like | 278 | Automated | roster.js `c.avoided`, reset in `endScene`; "Avoid used this scene" chip | |

### Social Conflict: the request (pp. 279 to 280)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| A social conflict is a request: the target yields (automatic, no task) or resists | 279 | Reference | `persuasion` entry; sheet "Social conflict: making a request" steps 1 and 2 | |
| A resisted request cannot be made again unchanged | 279 | Reference | same entry and sheet | |
| Break big goals into smaller requests; social tools change the context | 279 | Reference | `persuasion` entry details | |
| Resisting is an opposed task: asker rolls attribute + department, successes set the Difficulty; resister rolls to beat it | 280 | Reference | sheet steps 4 and 5 ("Roll" buttons open the roller); `persuasion` entry | The general roller handles it. No dedicated social roll or Difficulty hand-over, and no preset attribute pairs (the book sets none). |
| Asker wins: resister gives in or resists by taking Stress equal to the asker's successes | 280 | Tracked | sheet step 7 "Mark Stress" button opens the card; CHANGELOG 2026-11-26 | The amount is computed by hand. |
| Asker may add 1 Stress for each 2 Momentum (Repeatable) | 280 | Reference | sheet step 7 note | |
| Resister wins: request refused, no further effect | 280 | Reference | sheet step 6 | |
| Use challenges or extended tasks to scale up a negotiation or trial; social conflict inside combat | 280 | Reference | `persuasion` entry details, `talking-in-combat`; challenge and extended-task trackers (tracker.js) | Trackers exist; no social template. |

### Social Conflict: social tools (pp. 280 to 283)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Deception: opposed task, deceiver rolls first and counts successes; target who scores more is not fooled | 280 | Reference | `social-tools` entry; sheet step 3 | |
| Successful Deception creates a trait for the lie; may set up future Persuasion | 281 | Tracked | scene trait box ("Add a trait" button on the sheet) | The trait is added by hand. |
| Each successful lie adds 1 to the severity (Stress) of a later Persuade; also widens the liar's complication range by 1 per lie | 281 | Reference | `social-tools` entry details (it flags the wording as unclear); sheet step 7 | The book says "adds 1 Difficulty ... to the severity". The app reads it as +1 Stress and does not apply it. Complication range is set by hand in the roll dialog. |
| Complications while lying can expose flaws; a discovered lie costs trust, may bring retribution | 281 | Reference | `social-tools` entry | |
| Evidence: each accepted piece is a trait that allows a Persuasion task or lowers its Difficulty by 1; may need its own task to be believed | 281 | Reference | `social-tools` entry; sheet step 3; scene traits apply in the roller (roller.js `traitMod`) | A scene trait can be set to easier by 1. |
| Each accepted piece of evidence adds 1 to the severity after a Persuade | 282 | Reference | `social-tools` entry details; sheet step 7 note | |
| Deceiving player characters: play it straight (value invoked negatively to offer Determination), or keep lies hidden | 282 | Reference | `lying-to-players` entry | |
| Players who check every NPC statement: treat suspicion as escalation, +1 Threat per check | 282 | Reference | `lying-to-players` entry details | The Threat is added by hand. |
| Intimidation: opposed task; Difficulty based on perceived relative strength; success imposes a fear trait; failure makes later attempts harder; creates hostility traits | 282 | Reference | `social-tools` entry; sheet step 3 | |
| Intimidation can make an impossible request possible (example: interrogation) | 282 | Not app material | none | Worked example. |
| Negotiation: an offer trait plus a complication for its cost; each new offer is a new change of circumstances; no task by itself | 283 | Reference | `social-tools` entry; sheet step 3 ("an offer trait and a complication for its cost") | |
| Negotiation drawback: cost of success, broken offers cause problems; poor after threats | 283 | Reference | `social-tools` entry details | |
| Social conflict during combat: surrender, truce, non-verbal threats and deceptions | 283 | Reference | `talking-in-combat` entry | |

### Personal Conflict: the battlefield, zones and distances (pp. 284 to 286)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Battle objectives, time pressure, combat often ends by retreat | 284 | Not app material | none | Advice. |
| Battlefield divided into zones by terrain (3 to 5 for a simple fight, more for complex); zones have no fixed size | 284 | Reference | `zones-and-range` entry | |
| Track each character's zone, in words or on a map or miniatures | 284 | Missing | Searched HANDOFF "Not built", CHANGELOG ("zone", "map"), src/roster.js, state.js. Refreshed 2026-12-18: still missing (no zone on a character; the zone tracker is a later project). | No zone field on characters or a battle map. HANDOFF lists ship positions on a map as not built and undecided. The scene's trait box and notes can hold it by hand. |
| Zones can carry terrain effects (cover, difficult terrain, hazards, interactive objects) | 285 | Reference | `zones-and-range`, `cover-prone` entries; scene traits | Scene traits apply to rolls (roller.js `traitMod`). |
| Four ranges and Reach: Close (0 zones), Medium (1), Long (2), Extreme (3+) | 286 | Reference | `zones-and-range` entry; ranges also shown in the weapons table | |
| Reach: being within Reach of an enemy makes any task that is not a melee attack +1 Difficulty | 286 | Reference | `zones-and-range` details | The roll dialog does not add it. The GM sets the Difficulty or adds a scene trait. |
| Movement: a minor action moves up to Medium range; further needs a major action | 286 | Reference | `movement-terrain` entry; minor and major action entries | |
| Difficult terrain | 286 | Reference | `movement-terrain` entry | |
| Communication by distance: Close normal, Medium shout, Long and Extreme only simple messages; communicators remove distance | 286 | Reference | `distance-perception` entry | |
| Perception: noticing is +1 Difficulty at Medium, +2 at Long, +3 at Extreme; darkness or smoke may block | 286 | Reference | `distance-perception` entry | Applied by hand. |
| Other senses: touch only within Reach; smell beyond Close +1 per zone; keen smell within Close; telepathy and scanners | 286 | Reference | `distance-perception` details | |

### Personal Conflict: terrain, falling, cover, objects (pp. 287 to 288)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Difficult terrain Momentum cost: 1 (mud, sand, stairs), 2 (swamp, rubble), 3 (steep slope, fast water) | 287 | Reference | `movement-terrain` entry table | The GM tells the player the cost. |
| Obstacle cost: 1 (waist-high or short jump), 2 (chest-high or long jump), 3 (taller or running long jump) | 287 | Reference | `movement-terrain` entry table | |
| Leaving difficult terrain or crossing an obstacle costs Momentum (Immediate, so Threat can pay) | 287 | Reference | `movement-terrain` entry; "Immediate spend" is in the spend tables | Not a button in the roll dialog. |
| Sprint task (Difficulty 0) generates Momentum to pay terrain costs | 287, 289 | Reference | `movement-terrain` details | Notes that the book gives Fitness + Security (p. 287) and Fitness + Conn (p. 289). The GM picks one. Roller handles the roll. |
| Traits (gear, physiology) can reduce a terrain cost by 1 | 287 | Reference | `movement-terrain` details; species abilities in data/species_*.json | |
| Falling: options from inconvenience to unavoidable Injury; offer Success at Cost | 287 | Reference | `falling` entry | |
| Cover: a zone or a feature (within Reach) gives Cover, a location trait; ranged attacks against you become opposed | 287 | Reminder | attack.js Attack dialog: "Opposed" checkbox with the hint "in cover"; `cover-prone` entry | The GM ticks it by hand. Cover is not tracked per character. |
| Interactive objects: usually a minor action; complex ones a major action with a task | 288 | Reference | `cover-prone` details | |
| Prone: ranged attacks from Medium or further +1 Difficulty against you; in Cover +1 Protection; melee and Close ranged attacks gain 2 bonus Momentum; no movement major actions; bonus Momentum cannot be saved | 288 | Reference | `cover-prone` details | Not a state on the card. A Defeated character is shown as Defeated, not Prone. The +1 Protection and the 2 bonus Momentum are not applied. |

### Personal Conflict: minor actions (p. 288)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| One minor action per turn; a second costs 1 Momentum (Immediate) | 288 | Reference | `minor-actions` entry; sheet "Spending Momentum and Threat" lists "an extra minor action (1)" | Not counted per turn. |
| Aim: re-roll one d20 on the next Attack this turn | 288 | Reminder | roller.js re-roll note ("Determination, talents, or Aim") | Re-roll works for any chosen die. Aim is not tracked as taken. |
| Draw Item | 288 | Reference | `minor-actions` entry | |
| Interact | 288 | Reference | `minor-actions` entry | |
| Movement: up to one zone within Medium range; not with a Movement major action; not with an enemy in Reach | 288 | Reference | `movement-terrain` details | |
| Prepare: set up for a task; some items and actions need it | 288 | Reminder | attack.js "Charged: took the Prepare minor action first" for Charge weapons | Charge is the only use. Other items that need Prepare are described in the weapon text. |
| Stand / Drop Prone (not both in one turn) | 288 | Reference | `cover-prone` details | |

### Personal Conflict: major actions (pp. 289 to 291)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| One major action per turn; a second costs 2 Momentum with +1 Difficulty on its task; at most two per round | 289 | Reference | `major-actions` entry; sheet "Spending Momentum and Threat" | Not tracked. |
| A second major action also comes from being the target of Direct | 289 | Reference | `major-actions` details | |
| Assist: a character who has not acted can assist at the moment the other rolls, giving up their later turn | 289, 291 | Automated, see notes | roller.js "Who assists" (own attribute, department, focus) and assist die; `major-actions` entry | The "give up your turn" is by hand: the Ready/Acted tap. |
| Attack | 289 | Automated | attack.js `attackDlg` | See "Attempting an Attack" below. |
| Create Trait: Difficulty 2, attribute + department + focus fitting the act; create, change or remove a trait, or change its Potency | 289 | Tracked | roller.js (set Difficulty 2); scene trait box with Potency in the scene | The roller does the task. Applying the trait is by hand. No dedicated flow. |
| Direct: one leader per side; spend 1 Momentum; an ally who can hear takes one task with no +1 Difficulty, and you assist with Control + Command | 289 | Reference | `major-actions` details | Roller can model the assist. The Momentum is spent by hand. |
| First Aid: revive a Defeated character in Reach (Daring + Medicine, Difficulty 2), or treat an Injury (Difficulty equals severity) | 289, 292 | Tracked | roster.js card "revive" button (clears Defeated and Stun Injuries); sheet "Someone gets hit" step 6; `healing` entry | The roll uses the general roller. A treated (not removed) Injury state is not tracked. |
| Guard: Insight + Security, Difficulty 0; success adds 1 Difficulty to attacks against you until your next turn; for an ally in Reach Difficulty 1 | 289 | Reference | `major-actions` details | Not tracked on the card. Talent reminders cover Guard-related talents (talentfx.js role "guard"). |
| Other Tasks | 289 | Automated | roller.js | General roll. |
| Pass | 289 | Not app material | none | No state to hold. |
| Ready: interrupt the current turn when the trigger happens; lost if unused by your next turn | 289 | Reference | `major-actions` details | |
| Sprint: two zones to anywhere in Long range; optional Fitness + Conn task, Difficulty 0, to generate Momentum for terrain | 289 | Reference | `movement-terrain` details | |

### Attempting an Attack (p. 290)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Choose weapon and target; choose Stun or Deadly | 290 | Automated | attack.js `attackDlg`, `injuryOpts` (limits to what the weapon allows) | |
| Choosing Deadly adds 1 Threat | 290 | Automated | attack.js, `attackInput` message | Crew attackers add 1 Threat. An NPC attacker pays 1 Threat and is stopped at 0 Threat (CHANGELOG F6). Unsure whether paying rather than adding is the book's meaning for NPCs: the book text on p. 290 says add. Chapter 9 is outside this range. |
| Melee: any target within Reach; Ranged: any target you can see | 290 | Reference | attack.js summary line ("target must be within Reach" / "must be visible") | Not enforced. |
| Melee roll: Daring + Security, Difficulty 1; opposed by target's Daring + Security if aware and able to defend | 290 | Automated | attack.js: Difficulty 1, Opposed ticked by default for melee, "Roll for the target" with their focus and dice | |
| Ranged roll: Control + Security, Difficulty 2; opposed by Control + Security if the target has Cover | 290 | Automated, see notes | attack.js (Difficulty 2, Opposed box) | Cover is a manual tick. |
| Success inflicts an Injury | 290 | Automated | attack.js `attackBox`, `onDlg("r=applyhit")` opens hitDlg with severity, type and name | |
| Opposed attack won by the target: step out of Reach (melee) or spend 2 Momentum to Counterattack | 290 | Automated, see notes | attack.js `oppWinBox`, `r=counter` | Counterattack picks weapon and Stun/Deadly (Deadly costs Threat); extra Momentum goes to the pool, or to Threat for NPCs. Stepping out of Reach is by hand. |
| A target may Avoid Injury | 290 | Automated | roster.js `hitDlg` and `applyHit` | See below. |

### Injuries, Defeat, Stun and Deadly, Protection (pp. 290 to 292)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Injury is a trait named for its cause; severity usually 1 to 5; GM has the final say on the name | 290 | Tracked | roster.js `injuries` chips (name, type, severity), hitDlg "Name of the injury" | |
| Hazards (fall, fire, environment) can also cause Injury | 290 | Automated | roster.js "Hit on ..." dialog accepts any severity | GM sets the severity. |
| Increase severity: 2 Momentum per +1, Repeatable, at most +2 | 290, 292 | Automated | attack.js `attackBox` (select +0 to +2) | Intense weapons cost 1 Momentum each (weapon quality, p. 241). |
| Suffering an Injury means Defeated: falls prone, no actions for the rest of the scene | 292 | Tracked | roster.js `c.defeated`, "Defeated" chip, roll and attack buttons off; `injuries` entry | Prone itself not applied. |
| Stun Injuries last only while Defeated and are removed at the end of your next turn once you recover | 292 | Tracked | roster.js "revive" clears Stun Injuries | The end-of-next-turn timing is by hand. |
| Deadly attack adds 1 Threat | 292 | Automated | attack.js | Same as the row above. |
| Defeated with a Deadly Injury is Dying: dies at end of scene without medical attention | 292 | Automated, see notes | rules.js `isDying`; roster.js "Dying" chip; endScene logs anyone Dying | The app flags but does not kill. |
| Avoid Injury: take Stress equal to the severity, ignore the Injury, and no Defeat | 292 | Automated | roster.js `hitDlg` (Avoid button, amount shown), `applyHit` | Fatigued characters cannot avoid; the dialog says so. |
| Protection reduces Injury severity, to a minimum of 1 | 292 | Automated, see notes | roster.js `hitSev`, `protOf` (armour value, species and talent Protection, Piercing ignores it) | Protection against Stun only is handled for species that have it. |
| Injury complications (minor Injuries): do not Defeat or count towards the total; treated like severity 1; can add 1 to an existing Injury | 292 | Reference | `minor-injuries` entry | Added as a trait or complication by hand. |
| Recovery and healing: First Aid revives or treats; treated Injury has no penalty but remains; complications can re-open it | 292 | Reference | `healing` entry | No "treated" flag. The card chip removal is the only change. |
| Full treatment out of combat: Control + Medicine, Difficulty X and X hours (X = severity); +1 Difficulty and complication range if untreated | 292 to 293 | Reference | `healing` details | Matches the book. No time or roll helper. |
| Several Injuries at once: challenge or extended task with track 3 x Injuries | 293 | Reference | `healing` details; tracker.js can build the extended task | |

### NPCs and Injury, Assistance in Combat (p. 291)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Minor NPC or supporting character with no values: no Injuries; any hit Defeats; Stun leaves them unconscious, Deadly kills | 291 | Automated | roster.js `hitDlg` (Defeated button only) and `applyHit` "down" adds "Unconscious" or "Killed" | |
| Notable NPC, or supporting character with values: suffers Injuries; supporting characters avoid with Stress at half the amount; Notable spends Threat equal to severity once per scene | 291 | Automated | roster.js (`usesThreat`, `c.avoided`); support.js half Stress | |
| Major NPC: Injuries normally; avoids by spending Threat equal to severity | 291 | Automated | roster.js | Personal Threat is spent first, then the pool. |
| Assist works as a reaction: declare when the task is named, only if you have not acted, and it uses up your turn | 291 | Reference | `major-actions` details | |

### Personal Conflict Momentum Spends (p. 293)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Immediate spends can be paid with Threat; Repeatable can be bought repeatedly; others once per turn | 293 | Reference | `combat-momentum` entry; tasks.json `momentum-spends` | Roller button "Momentum spends" opens the right table. |
| Added Severity: 2 Momentum per +1 (Repeatable) | 293 | Automated | attack.js hit box | |
| Alter Trait: 2 Momentum | 293 | Reference | `momentum-spends` (as Create a trait); `combat-momentum` | |
| Extra Minor Action: 1 Momentum | 293 | Reference | sheet "Spending Momentum and Threat" | |
| Keep the Initiative: 2 Momentum (Immediate) | 293 | Automated | play.js init bar | See Conflict Structure. |
| Obtain Information: 1 Momentum, Repeatable | 293 | Reference | `momentum-spends`; talent reminders mention it (talentfx.js) | |
| Extra Major Action: 2 Momentum, +1 Difficulty | 293 | Reference | `major-actions` entry | |
| Disarm: target drops a weapon in Reach; 1 Momentum one-handed, 2 two-handed | 293 | Automated, see notes | attack.js `disarmOpts`, hit box "Disarm"; `dropped` chip on the card, "picked up" button | Pick-up needs a Draw Item minor action by hand. |
| Buy d20s: 1, 2, 3 Momentum for the first three bonus dice; no more than 5d20 | 293 | Automated | roller.js, common.js `BUY` (0, 1, 3, 6) | |

### Starship Conflict: environment, vessels, distances (pp. 294 to 295)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Starship combat uses the same action order; each character (not ship) has a turn operating the ship | 294 | Tracked | play.js turn board; ship card; `ship-combat-basics` entry; sheet "Starship combat: a round" | |
| Environment divided into zones by objects and phenomena; 3 to 5 zones simple; may be three-dimensional; zone size and shape vary | 294 | Reference | `ship-range` entry | |
| Zones can carry terrain effects (concealment, interference, hindering movement, hazards) | 295 | Reference | `ship-terrain`, `ship-cover` entries; scene traits | |
| Track which zone each vessel is in (words, map, tokens) | 295 | Missing | Searched HANDOFF "Not built", CHANGELOG ("ship positions", "zones"), src/ships.js, roster.js. Refreshed 2026-12-18: still missing. | No zone or position on a ship card and no map. Listed in HANDOFF as not built and not decided. |
| Distances: Contact, Close (0), Medium (1), Long (2), Extreme (3+) | 295 | Reference | `ship-range` entry and table | Weapon range is read in the Fire dialog (a Close-range weapon warns). |
| Contact: entering a zone or leaving contact; moving into Contact too fast can cause damage | 295 | Reference | `ship-range` details; Thrusters in `helm-actions` | |
| Communication in a starship fight is instant unless interference | 295 | Reference | `ship-range` details | |

### Going to Warp (p. 295)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Needs Reserve Power rerouted to engines and the Prepare minor action in combat | 295 | Reminder | stations.js Warp row (Roll button off with no Reserve Power, and using it clears Reserve Power); `going-to-warp` steps | The Prepare minor action is not tracked. |
| Helm rolls Control + Conn, Difficulty 1, assisted by Engines + Conn; a major action in combat | 295 | Automated | stations.js `STATION_ACTS` "warp" (attribute, department, Difficulty, ship assist all preset) | |
| Success: move up to the Engines score in zones, or leave the battlefield | 295 | Reference | stations.js row text; `going-to-warp` entry | The result is not applied (no positions). |
| Pursuit: each pursuer must go to warp and score more successes than the fleeing ship | 295 | Reference | `going-to-warp` details | The pursuer's roll is done in the general roller. |
| The task may Succeed at Cost; on failure the ship stays or moves with a complication | 296 | Reference | `going-to-warp` entry | |

### NPCs and Starship Operations (p. 296)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| NPC ships have no individual crew; Crew Quality sets attribute and department, always with a focus | 296 | Automated | ships.js `CREWQ` and ship editor; shipfire.js NPC fire roll uses `crewAttribute` and `crewDepartment` with focus | |
| Crew Quality table: Basic 8/1, Proficient 9/2, Talented 10/3, Exceptional 11/4 | 296 | Automated | ships.js `CREWQ`; `npc-ships` entry table | |
| NPC ship takes one turn per point of Scale each round | 296 | Automated | roster.js `c.turns` of Scale ("turns 1 of 3"), ticks per turn; shipfire.js warns when all turns are used | |
| Each NPC ship may make only one task assisted by each system per round; further ones cost 1 Threat | 296 | Automated | shipfire.js `sysUsed`, `npcSysUse`, "1 more Threat" notice; cleared each round | |
| NPC ships have no Reserve Power | 296 | Automated | ships.js `fromShip` (`reserve: side !== "gm"`) | |
| Sensors: detail depends on distance; no hard rules | 296 | Not app material | none | The book gives none. |

### Movement and terrain in space (pp. 296 to 297)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Movement is controlled at the helm: thrusters, impulse, warp | 296 | Reference | `helm-actions` entry | |
| Difficult terrain: Momentum to leave the zone (Immediate), otherwise cannot leave | 297 | Reference | `ship-terrain` entry | |
| Terrain costs: 1 (planet gravity well, dust cloud, debris), 2 (stellar well, dense nebula, comet tail), 3 (singularity, strange anomaly) | 297 | Reference | `ship-terrain` table | |
| Maneuver major action (Control + Conn, Difficulty 0) generates Momentum for terrain | 297 | Automated, see notes | stations.js "maneuver" (roll preset, assisted by Engines + Conn) | Momentum is paid by hand. |
| Hazardous terrain: paying with Threat is spent at once for damage or a negative trait | 297 | Reference | `ship-terrain` details | |

### Starship actions: structure, positions, talking (pp. 298 to 299)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| One major and one minor action per turn; extra minor action costs 1 Momentum | 298 | Reference | `ship-combat-basics` steps | |
| Second major action by Direct or 2 Momentum (+1 Difficulty); no more than two per round | 298 | Reference | `ship-combat-basics` steps | |
| Talking is a free action; ship-wide communication unless comms is damaged | 298 | Reference | `ship-combat-basics` steps | |
| Very large adversaries (Scale 7+): take all turns, take as many as the players, or as many as you like | 298 | Reference | `npc-ships` details | The turn counter still follows Scale. |
| Bridge positions: command, communications, flight controller / helm, navigator, operations, sensor operations, tactical | 299 | Reference | `stations` entry and table | |
| Merged stations by bridge layout; second seat for command / ops / sensors / tactical at department 4+ | 299, 301, 303, 304, 305 | Reference | `stations` entry | |
| One station per character per turn; a station cannot be used by two characters | 299 | Reference | `ship-combat-basics` steps | The station dialog picks "who takes the action" only. |

### Standard minor and major actions (p. 300)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Change Position (including leaving the bridge; arrival next turn) | 300 | Reference | `standard-ship-actions` entry | |
| Interact | 300 | Reference | `standard-ship-actions` | |
| Prepare | 300 | Reference | `standard-ship-actions`; see Tactical Prepare below | |
| Restore (minor repairs after disruption) | 300 | Reference | `standard-ship-actions` | |
| Assist: nominate an ally to assist their next task; give up your turn to assist immediately | 300 | Automated | roller.js "Ship assisting" and "Who assists" | Ship systems assist with their own number and a focus. |
| Create Trait: Difficulty 2, attribute + department + focus | 300 | Tracked | roller.js (Difficulty set by hand); scene trait box | Same as personal Create Trait. |
| Other Tasks | 300 | Automated | roller.js | |
| Override: act from another position at +1 Difficulty (not the commanding officer's) | 300 | Reference | `standard-ship-actions` | |
| Pass | 300 | Not app material | none | |
| Ready | 300 | Reference | `standard-ship-actions` | |

### Command and Communications (p. 301)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Command: second command seat (executive officer) at Command 4+, who cannot contradict the captain | 301 | Reference | `command-actions` entry | |
| Assist from command: may assist two characters | 301 | Reference | `command-actions` table | |
| Create Trait from command | 301 | Reference | `command-actions` table | |
| Direct: spend 1 Momentum; an ally on the bridge takes a major action at once; you assist with 1d20 on Control + Command | 301 | Reference | `command-actions` entry (it notes the 2 Momentum example on p. 313 and follows the table) | Momentum is paid by hand. |
| Rally: Presence + Command, Difficulty 0, to generate Momentum | 301 | Automated | stations.js "rally" (roll preset) | |
| Opening internal comms, sending or answering a hail: free actions | 301 | Reference | `comms-actions` entry | |
| Interference and jamming are traits; encryption and interception use Create Trait or Difficulty 0 tasks | 301 | Reference | `comms-actions` entry | |
| Damage Control (from communications as printed): Presence + Engineering, Difficulty 2, +1 per extra potency; patches a breach | 301 | Automated | stations.js `breachDlg` ("Roll Damage Control" or "Patched"), `shipActApply` kind "patch", `breachDiff` | Also tied to operations (p. 303). |
| Transport from the bridge: transporter rules +1 Difficulty | 301, 303 | Reference | `transporters` entry (p. 190), `comms-actions` table | |

### Helm (p. 302)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Impulse (minor): up to 2 zones within Long range; moving 1 zone cuts terrain cost by 1 | 302 | Reference | `helm-actions` table | |
| Thrusters (minor): fine moves in the zone; safe Contact (dock, land) | 302 | Reference | `helm-actions` table | |
| Attack Pattern: helm may Assist each attack with Control + Conn until next turn; attacks against the ship are 1 easier | 302 | Automated, see notes | stations.js "pattern" condition; shipfire.js `pat` and `helm` assist (a second assist) | Ends when the round turns over, not at the helm's own next turn (HANDOFF ruling). Marked as an approximation, not a conflict with the book. |
| Create Trait from helm | 302 | Reference | `helm-actions` | |
| Evasive Action: attacks on the ship are opposed by Daring + Conn, assisted by Structure + Conn; winner may move 1 zone; own attacks +1 Difficulty; not with Defensive Fire | 302 | Automated, see notes | stations.js "evasive" condition (blocks Defensive Fire); shipfire.js opposed roll for the ship ("Roll for the target"), own attacks +1 (`fEva`) | The 1-zone move is by hand. Ends at the round turnover, not the helm's next turn (HANDOFF ruling). |
| Maneuver: Control + Conn, Difficulty 0, assisted by Engines + Conn | 302 | Automated | stations.js | |
| Ram: Attack, Daring + Conn, Difficulty 2, assisted by Engines + Conn; target within Close range; inflicts the ship's collision damage with Intense and suffers the target's | 302 | Automated, see notes | shipfire.js `ramWeapon`, "Ram" option in Fire, `back` damage on the rammer | Reserve Power not required (HANDOFF ruling: the book's "Requires Reserve Power" line belongs to Warp). |
| Warp (major): Reserve Power and a Prepare minor action; Control + Conn, Difficulty 1 | 302 | Automated | stations.js "warp" | See Going to Warp. |

### Navigator, Operations/Engineering (p. 303)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Navigator: assists the helm; Create Trait for courses or terrain | 303 | Reference | `ops-actions` entry | |
| Operations Create Trait (modifications to systems) | 303 | Reference | `ops-actions` | |
| Damage Control: choose a breach; Presence + Engineering, Difficulty 2, +1 per extra potency; the breach is patched, no penalties | 303 | Automated | stations.js `breachDlg`, `patched` count; shipHit un-patches on a new breach on that system | Roll can be run or the patch recorded directly. |
| Regain Power: Control + Engineering, Difficulty 1; may Succeed at Cost; +1 Difficulty each time this scene | 303 | Automated | stations.js "regain" (`regainTries`, Succeed at Cost button, the "Losing Power" +1) | Resets at End scene. |
| Regenerate Shields: needs Reserve Power; Control + Engineering Difficulty 2, assisted by Structure + Engineering; +1 Difficulty at 0 shields; regain shields equal to Engineering, +2 per Momentum (Repeatable) | 303 | Automated | stations.js "regen" and `shipActApply` | Capped at the maximum. |
| Reroute Power: needs Reserve Power; the chosen system gains power for the next action using it | 303 | Reference | `reserve-power` entry (p. 185); Reserve toggle on the ship card | The system bonus is applied by hand (the assist die). Reserve Power itself is tracked. |
| Transport from operations (+1 Difficulty from the bridge) | 303 | Reference | `transporters` entry | |

### Sensor Operations (p. 304)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Second sensor seat at Science 4+ | 304 | Reference | `stations` entry | |
| Calibrate Sensors (minor): next sensor action ignores a trait or re-rolls 1d20 | 304 | Reference | `sensor-actions` table | |
| Launch Probe (minor): probe to a zone within Long range; counts as a small craft; destroyed by any damage | 304 | Reference | `sensor-actions` table | |
| Sensor tasks +1 Difficulty per range category beyond Close | 304 | Reference | `sensor-actions` entry; the Sweep row says so | Not added automatically. |
| Create Trait from sensors | 304 | Reference | `sensor-actions` table | |
| Reveal: Reason + Science, assisted by Sensors + Science, Difficulty 3; reveals one hidden vessel in Long range; attacks against it +2 Difficulty until it moves | 304 | Automated, see notes | stations.js "reveal" (roll and assist preset) | The +2 on attacks is in the row text only. The Fire dialog has no hidden-target box. |
| Scan for Weakness: Control + Science, Difficulty 2, assisted by Sensors + Security; next attack gets +2 damage or Piercing | 304 | Automated | stations.js "scan"; marks the target `weak`; shipfire.js `weak` choice applied and cleared on the hit | |
| Sensor Sweep: Reason + Science, assisted by Sensors + Science, Difficulty 1; GM gives basic information | 304 | Automated | stations.js "sweep" (roll preset) | |

### Tactical (p. 305)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Second tactical seat at Security 4+ | 305 | Reference | `stations` entry | |
| Calibrate Weapons (minor): +1 damage on the next attack | 305 | Automated, see notes | shipfire.js Fire dialog "Calibrate Weapons was used this turn: +1 damage" | Ticked by hand, not tracked as taken. |
| Prepare at tactical: raise or lower shields (lowered shields maximum 0; raised restores the previous total); arm or disarm weapons | 305 | Reference | `tactical-actions` entry and table | No shields-up state and no armed state: firing never checks. |
| Targeting Solution (minor): lock onto an enemy in Long range; next attack re-rolls a d20 or chooses the system | 305 | Automated | shipfire.js Fire dialog "Targeting Solution" system choice and re-roll note (Fast Targeting Systems note) | |
| Create Trait from tactical | 305 | Reference | `tactical-actions` | |
| Defensive Fire: choose an energy weapon; attacks on the ship are opposed by Daring + Security assisted by Weapons + Security; win and spend 2 Momentum to counterattack; not with Evasive Action | 305 | Automated, see notes | stations.js "dfire" (blocks Evasive Action); shipfire.js opposed roll and "shipback" counterattack with the ship's energy weapon | Ends at the round turnover, not the officer's next turn: roster.js clears mod, pattern, evasive and dfire together (HANDOFF names only Modulate Shields and Attack Pattern; the same approximation applies). |
| Fire: choose one energy weapon or one torpedo; torpedo adds 1 Threat | 305 | Automated | shipfire.js Fire dialog (Threat added; NPC pays) | |
| Modulate Shields: not at 0 shields; +2 Resistance until next turn | 305 | Automated | stations.js "mod" condition; shipfire.js adds +2 Resistance against a modulated target. Refreshed 2026-12-04: Phase 2 and item 7: not at 0 shields; until the taker's next turn (stations.js) | The "not at 0 shields" limit is not checked: the Mark button stays enabled at 0 shields. Round-end expiry is a HANDOFF ruling (approximation). |
| Tractor Beam: Control + Security, assisted by Structure + Security, Difficulty 2, target in Close range; target immobilised until it breaks free at Difficulty equal to the beam strength | 305 | Automated, see notes | stations.js "tractor" (roll preset, marks `tractor`, reads Strength from the weapon) | Break-free roll is done by hand. |

### Attacks, hazards and damage (pp. 306 to 307)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Evasive Action and Defensive Fire turn attacks into opposed tasks; the reactive side rolls first and its successes set the Difficulty (no fixed Difficulty to roll against) | 306 | Automated | shipfire.js "Roll for the target" (`defroll`): ship's crew roll, system and department chosen by the action; `fOS` sets the Difficulty | |
| Only one of Evasive Action and Defensive Fire may be active at a time | 306 | Automated | stations.js `not` link; both buttons disable each other | |
| Hazards and environment can also damage ships (gravity, radiation, gas, micro-meteors, heat, ionic discharge) | 306 | Automated | ships.js damage dialog (`damageDlg`: damage, Resistance, Piercing, system) | The GM sets the damage. |
| Damage works like an extended task against a shields track | 306 | Automated | rules.js `shipHit`; ship card shield bar | |
| Damage rating usually 1 to 6; ships have shields and Resistance | 306 | Automated | ship data (`ships.json`, `starships.json`), ships.js | |
| Maximum shields = Structure + Scale + Security | 306 | Automated | rules.js `shipShields` | |
| Starship attack step 1 and 2: pick the weapon (energy or torpedo) and a visible target in the weapon's range | 307 | Automated | shipfire.js Fire dialog: weapon list, target list, warning for Close-range weapons | |
| Attack roll: Control + Security, assisted by Weapons + Security; Difficulty 2 energy, 3 torpedoes, 2 Ram | 307 | Automated | shipfire.js (`base` 2 / 3, ram 2); Ram uses Daring + Conn per p. 302 | A player's phone can send the roll (CHANGELOG, phone shots). |
| Resolve: roll a system on the Random System Hit table | 307 | Automated | rules.js `SYSHIT` (1 comms, 2 computers, 3-6 engines, 7-9 sensors, 10-17 structure, 18-20 weapons) | Table matches. A Targeting Solution lets the attacker choose. |
| Added Damage: 2 Momentum per +1 (Repeatable) | 307 | Automated | shipfire.js hit box ("Extra damage" select) | |
| Devastating Attack: 2 Momentum; roll another system, which takes half the damage rounded up | 307 | Automated | shipfire.js hit box ("Devastating Attack"), `Math.ceil(total / 2)` per extra hit | The cost drops to 1 for weapons with the Spread quality (rules.js `devCostOf`). |
| Other Momentum uses (standard and personal combat) still available | 307 | Reference | `ship-momentum` entry | |

### Cover and concealment, shields track, shaken (p. 308)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Cover interferes with attacks; concealment with detection and targeting; zones give them as traits; may widen the complication range | 308 | Reference | `ship-cover` entry; scene traits (Difficulty) in the roller | Complication range is a roller field. |
| Shields return to maximum at the start of a new scene | 308 | Automated | roster.js `endScene` (shields back to max, logged in the End scene summary) | |
| Shields have breakthrough points at half (rounded up) and three-quarters of the track | 308 | Automated | rules.js `shipHit` (below half, below a quarter of the maximum) | Book wording is "below" half and "below one quarter" on p. 309; the app uses those. |
| Resistance reduces damage; derived from Scale and Structure and from talents | 308 | Automated | rules.js `shipResistance`; ships.js; card Resistance | |
| Shaken: the captain (or highest-ranking character) chooses or rolls on the table; NPC ships always Brace | 308 | Automated | ships.js `shakenPickHtml`, "Shaken" chip, `onDlg("sk")` (Roll again on 19 to 20 re-rolls); NPC ships get the `brace` condition | |
| Brace for Impact (1-6): no major action on the next turn of anyone aboard | 308 | Tracked | `brace` condition on the card; notices in Fire and on turn tick; cleared when the ship's turn ticks | Not enforced. A warning appears if a braced NPC ship fires. |
| Losing Power (7-12): lose Reserve Power; next Regain Power +1 Difficulty | 308 | Automated | ships.js `shakenApply` (Reserve off, `regain` condition); stations.js adds +1 | |
| Casualties and Minor Damage (13-18): the ship suffers a complication | 308 | Reminder | ships.js message "name it and add it as a trait" | |

### Starship damage (p. 309)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Damage = weapon rating plus modifiers; reduce by Resistance, minimum 1 | 309 | Automated | rules.js `shipHit` | Piercing ignores Resistance (weapon quality). |
| A complication on the attack reduces damage by 1 each | 309 | Automated | shipfire.js hit box "Complications: take 1 off the damage for each" | |
| Apply damage to shields; at 0 shields the hit is a breach instead | 309 | Automated | rules.js `shipHit` | |
| Shields below half: shaken | 309 | Automated, see notes | rules.js `shipHit` | Triggers only on crossing the line (was at or above, now below). |
| Shields below a quarter: shaken again, or a breach if this hit already shook it | 309 | Automated | rules.js `shipHit` | |
| Shields reach 0: shields down and a breach | 309 | Automated | rules.js `shipHit` | One hit can cause two breaches (a quarter-line breach and 0). |
| Collision damage: Scale + half the zones moved first; Devastating and Piercing; the ramming ship also has Intense; each ship takes the other's collision damage | 309 | Automated, see notes | shipfire.js `ramWeapon` (floor of half the zones), `back`; `collision` entry for accidents | Rounding of half is not stated in the book: the app rounds down. Accidental collisions (docking complication) are by hand: use the Damage dialog. |

### Breaches, destroyed systems, critical damage (pp. 310 to 311)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| A breach is a trait tied to the system hit; it raises Difficulty of tasks or makes some impossible | 310 | Automated, see notes | rules.js `shipHit` (`breaches` by system); roller.js (breach counted as +1 Difficulty per breach on the assisting system) | The roller can be set to no effect. |
| Potent traits: identical traits combine with a Potency rating | 310 | Tracked | `breaches` count per system; scene traits (Potency, see Create Trait) | |
| Repair time is multiplied by Potency, or becomes an extended task | 310 | Reference | `repairs` entry details | |
| A system with breaches equal to or above half the ship's Scale is destroyed; tasks it assists fail | 311 | Automated, see notes | rules.js `shipHit` (rounds half up); roller.js blocks a destroyed system | Book does not say how to round half of an odd Scale; the app rounds up. |
| Breaches above the ship's Scale: critical damage, no further actions; any further breach destroys the ship | 311 | Automated | rules.js `shipHit` (`defeated`, messages); shipfire.js "critical damage" warning | |
| NPC ships at critical damage may be destroyed at GM discretion | 311 | Reminder | rules.js message "You may rule an NPC ship destroyed" | |
| Warp core breach: critical damage plus destroyed Engines; d20 at the end of each round, above Engineering means the reactor explodes (ship destroyed, Scale + 1 Piercing damage to ships in Close range) | 311 | Reminder | rules.js `shipHit` message "roll for a reactor breach each round"; `reactor-breach` entry | The d20 is not rolled and no round-end prompt. Searched src for "reactor", "eject", "stabilize": no code. |
| Stabilize the Reactor: extended task, track equal to Engines, Difficulty 3 | 311 | Reference | `reactor-breach` entry table | |
| Eject the Reactor: Daring + Engineering, Difficulty 2; the ejected core still explodes and damages ships in Close range | 311 | Reference | `reactor-breach` entry table | |
| Abandon ship: order from the commanding officer; escape pod needs Change Position and Daring + Conn, Difficulty 0; 4 per pod (6 at most); half the crew away in the first round, rest in the next | 311 | Reference | `abandon-ship` entry | |

### Repairing damage (pp. 311 to 312)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Repairs in battle are not full repairs; Damage Control patches a breach | 311 | Automated | stations.js `breachDlg`, `patched` | |
| Damage Control removes the penalty but not the breach; a new breach on the system brings patched ones back | 312 | Automated | stations.js `shipActApply` "patch"; rules.js `shipHit` (patches give way) | |
| Breaches cannot be fully repaired in combat or an adventure; they take days | 312 | Reminder | stations.js breach dialog ("Proper repairs, out of battle") | |
| Repair Difficulty: 2, +1 for each additional breach on the same system | 312 | Automated | rules.js `breachDiff` | |
| Long-term repairs: one breach in about 6 hours; no roll if undisturbed; under pressure Control + Engineering at Difficulty 3 (2 if patched) | 312 | Automated | stations.js `breachDlg` (Difficulty shown, "Roll a repair", "Repaired" removes one breach) | |
| Engineering rating sets the number of simultaneous repairs | 312 | Reminder | `breachDlg` text | Not counted. |
| Docked at a station: Difficulty 2 lower, half the time | 312 | Reminder | `breachDlg` text | The Difficulty shown does not change automatically. |
| Repair in person: Change Position to the damage, then Daring + Engineering | 312 | Reminder | `breachDlg` text | |
| Starship Combat examples 1 and 2 | 312, 313 | Not app material | none | Worked examples. They show NPC Threat spends for extra dice, extra turns, torpedoes and Keeping the Initiative, all of which the app supports. |

## Summary
Counts (242 rows): Automated 90, Tracked 14, Reminder 11, Reference 116, Missing 2, Differs 1, Not app material 8.

Gaps that matter most at the table (Missing or Differs, then near-gaps that sit in Reference):
1. Missing, p. 284 and 295: no zone or position for characters or ships, and no map (HANDOFF lists ship positions as not built and undecided).
2. Differs, p. 305: Modulate Shields can be marked at 0 shields; the book forbids it. Small fix in stations.js (disable the button when shields are 0).
3. Reference only, p. 286: the +1 Difficulty for any non-melee task while an enemy is within Reach is not applied or offered in the roll dialog.
4. Reference only, p. 288: Prone is not a state on the card, so its +1 Protection in cover, +1 Difficulty for ranged attacks and 2 bonus Momentum for close attackers are not applied.
5. Reference only, p. 311: Warp core breach is a message only. The end-of-round d20 against Engineering is not prompted or rolled, and Stabilize and Eject have no tracker.
6. Reference only, p. 305: shields raised or lowered and weapons armed (Tactical Prepare) are not tracked, so firing with lowered shields or unarmed weapons is never flagged.
7. Reference only, p. 278: Stress recovery (Momentum at 2 per Stress, max 3 per task; breather 4, break 8, sleep all) has a table but no button; End scene does not restore Stress.
8. Reference only, pp. 289 and 298: second major action, extra minor action and Direct are not counted per turn, and the Momentum for them is paid by hand.
9. Unsure, p. 290: an NPC's Deadly attack costs 1 Threat in the app; the book says "add 1 Threat" without distinguishing NPCs. Checked only Core pp. 290 and 292; Chapter 9 is outside this range.
10. Reference only, pp. 280 to 283: social tools (lie, evidence, intimidation, offer) have no mechanics beyond the rules entries and the sheet. The +1 Stress per lie or evidence is described but not applied.

Notes on rulings: Glancing Impact, Ramming (no Reserve Power) and Strafing Run are outside this range's rows or already match the book (Ram row marked Automated). Modulate Shields and Attack Pattern ending at the round turnover is an approximation in HANDOFF; the same clearing also covers Evasive Action and Defensive Fire in roster.js. I marked those Automated with a note, not Differs, except the missing 0-shields check on Modulate Shields.

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Checked against the book and the code: Modulate Shields at 0 shields (p. 305) confirmed, Differs. Stress recovery (p. 278) confirmed, Reference only. The "Unsure" NPC Deadly attack is settled: p. 264 says an NPC spends the Threat a player character would add, so attack.js is right: Automated.

## Core Rulebook coverage: Gamemastering (pp. 315 to 334)
Checked by Sonnet 5.5, 2026-12-02. Status counts at the end.

Abbreviations: gm.json = data/gm.json entry id; "Threat dialog" = spendDlg in src/push.js, built from the tables of gm.json entries spending-threat and narrative-threat (it deducts the cost from the pool and logs it); EndScene = endScene in src/roster.js; EndMission = endMissionDlg in src/roster.js.

### Managing the Rules: narrative flowchart and framing (pp. 316 to 317)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Scene flow: describe, establish traits, act, resolve, narrate, repeat, end | 316 | Reference | gm.json scene-flow; sheetdata.js guide "Starting a mission" | Pure procedure; scenes exist in state.js and traits can be added to them. |
| Five scene questions (what, when, where, who, why) | 317 | Reference | gm.json scene-flow (explain) | Advice only. |
| Describe a few scene traits; most should favour neither side | 317 | Tracked | Scene traits list (roster.js, ~l.800-836) | App stores traits but gives no hint about neutrality. |
| Threat need not be paid for things introduced when establishing a scene; plan Threat uses (alarm, unstable terrain) | 317 | Reference | gm.json scene-flow details | Advice. |
| Players lead in a scene; GM uses NPC actions and Threat spends to respond | 317 | Not app material | none | Table judgement. |

### Scene framing tricks (p. 318)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Why are you here / framing after arrival / in medias res | 318 | Reference | gm.json scene-flow details | Advice. |
| Scene ends when nothing worthwhile is left, group leaves, players only wait, or split group needs focus elsewhere; call a new scene | 318 | Tracked | End scene button (roster.js endSceneDlg); "Add a scene alongside" for split groups; prepared scenes (prepBar/startPrepared) | App offers next scene here or somewhere new; judgement stays with the GM. |
| Reversal can end a scene early (rare, costly) | 318 | Reference | gm.json narrative-threat | See p. 328 row. |
| Describe the state of things as the scene ends, then ask what players do next | 318 | Not app material | none | Narration. |

### Wrapping things up: end-of-scene upkeep (pp. 318 to 319)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Remove 1 from the Momentum pool at scene end (if any) | 319 | Automated | EndScene: `state.momentum = max(0, had-1)`; dialog previews it | |
| Restore ship Shields to full at scene end | 319 | Automated | EndScene sets `c.shields = c.shieldsMax` for ships in the scene | Also clears Persistent damage, station use, Regain Power tries, some ship conditions. |
| Ship regains use of Reserve Power at scene end | 319 | Automated | EndScene does not touch `c.reserve`; it is only set back by the Regain Power station action (stations.js ~l.186) or the manual toggle (ships.js l.63). Refreshed 2026-12-04: roster.js endScene resets Reserve Power | Book says Reserve Power comes back when the scene ends. Searched CHANGELOG ("Reserve Power", "End scene"), src/roster.js, ships.js: no reset at scene end, and the End scene dialog does not list it. Players' ships stay "used" until toggled. |
| Remind players to end effects that last until end of scene (most complications) | 319 | Reminder | EndScene note: "Remove traits that no longer apply"; "Traits: you choose which to keep" in the dialog | Traits are not removed automatically and complications are not distinguished by duration. |
| Consider long-term consequences and unresolved threads from the scene | 319 | Not app material | Notes view only | Judgement. |
| Scenes can be short, partial-cast, rollless | 319 | Not app material | none | Advice. |

### Tasks: Difficulty (pp. 319 to 320)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Most basic tasks are Difficulty 1 or 2; GM sets the final Difficulty | 319 | Reference | gm.json gm-difficulty | |
| Traits (hazards, obscure info, missing tools) can raise Difficulty | 319 | Tracked | Roll dialog "Scene traits that affect this task": each trait set to easier/harder, times its Potency (roller.js ~l.40-46) | |
| Avoid opening a scene with Difficulty 4 or 5; keep story-critical tasks low or allow Success at Cost; split very hard tasks into a challenge | 320 | Reference | gm.json gm-difficulty; Tracks "Challenge" type (tracker.js) | |
| Environmental traits can help one action and hinder another | 320 | Reference | gm.json gm-difficulty details | The per-task trait selector lets GM decide each time. |
| Ease off when players are on a cold streak or after a tense fight | 320 | Not app material | none | |
| Risks, costs and consequences: define what goes wrong on failure | 320 | Reference | gm.json risk-cost-consequence | |
| Threat spend to raise Difficulty must come before the player decides to buy bonus d20s | 320 | Reference | gm.json gm-difficulty details | No "increase Difficulty" row in the Threat dialog tables, and nothing enforces the order. Unsure how the NPC/Threat Difficulty raise is handled elsewhere (outside this range, Core p. 264 area). |

### Traits (pp. 321 to 322)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Traits are true things about the situation; if the thing stops being true, the trait changes or vanishes | 321 | Tracked | Scene traits add/remove (roster.js ~l.800-836) | |
| Trait effects: easier (-1 Difficulty), harder (+1 or requires a roll), possible, impossible | 321 | Reference | gm.json gm-traits; roll dialog offers harder/easier only (roller.js l.44) | "Possible/impossible" are not modelled; GM rules them. |
| Other trait effects (damage effects, Protection/Resistance, complication range, consequences) | 321 | Reference | gm.json gm-traits details | Roll dialog has a complication-range field the GM sets by hand. |
| Adjudicate by finishing the "Because of X, this activity is..." sentence | 321 | Reference | gm.json gm-traits explain; roll dialog hint "Ask: because of this trait..." | |
| Traits created at scene start; last while true, generally to end of scene; location traits may persist, situational ones vanish; temporary character traits fade | 321 | Reminder | EndScene: "Remove traits that no longer apply" / "you choose which to keep" | Not automatic. |
| Potent traits: a number after the name is the Potency (Dense Smoke 2 = twice the effect) | 321 | Tracked | Trait chip with +/- Potency buttons (roster.js l.807, 835-836); shown on phones (player.js l.165); roll dialog multiplies by Potency (data-pot) | |
| Removing a trait that blocks a task, or creating one that enables it, to handle unusual approaches | 321 | Not app material | Traits can be added or removed by hand | |
| Optional beneficial/detrimental trait marking (cheaper Momentum spends, extended-task special effects, group of subordinates; blocks Keep the Initiative or assisting, lowers Protection or Resistance) | 322 | Reference | gm.json gm-traits details | App does not mark traits beneficial or detrimental. |

### Values and Directives (pp. 322 to 323)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| GM keeps a list of the PCs' values and reviews it before the adventure; look for conflicts, close bonds, tests, clashes with Directives | 322 | Reference | gm.json gm-values; the characters' values are on each card | No GM prompt or conflict finder; the list is visible per character. |
| Use specific/returning NPCs and factions to pressure values | 323 | Not app material | none | Advice. |
| Directives: Objectives (extra way to spend Determination) and Prohibitions (extra way to earn it: take a complication, or challenge it) | 323 | Tracked | state.directives (state.js l.32); phone "Values and Directives" Use button (player.js ~l.295); GM-side value use (play.js ~l.315-330: challenge, or give in and add a complication trait); gm.json gm-values | Directives are not hard restrictions: the app lets players use or challenge them like values. |
| Directives signal the shape of the adventure (not hard rules) | 323 | Not app material | none | |

### Threat: overview and foreshadowing (pp. 323 to 324)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Threat pool exists, hidden from players, grows and shrinks across scenes | 323 | Tracked | Threat pool in header (state.js l.149-167), tap to spend (push.js POOL.t); GM-only (not in phone view) | |
| Threat is one of two ways GM influences a scene (the other is NPC actions); an NPC can use Threat wherever a PC could use Momentum | 324 | Reference | gm.json spending-threat | |
| Foreshadow ways Threat could be gained or spent (describe a trait or hazard first) | 324 | Reference | gm.json spending-threat explain; gm.json scene-flow details | Advice. |

### Gaining Threat (p. 325)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Start each adventure with 2 Threat per player, adjustable by the adventure | 325 | Automated | startingThreat (rules.js l.699); "Starting Threat" row in the Threat dialog (push.js ~l.324-330); guide.js "Set starting Threat"; End the mission has a "Set Threat to 2 per PC" option (off by default) | Counts PCs in the current scene (or all PCs); GM can type any other number. |
| Immediate Momentum spends can be paid partly or fully with Threat | 325 | Tracked | Roll dialog "Pay for bought dice with Momentum first, then add Threat" (roller.js); play.js keep-the-initiative; sheetdata.js "Immediate spends can be paid with Threat" | |
| Complication: a player or the GM may add 2 Threat to buy it off | 325 | Automated | roller.js `data-a="comp"` (l.~628-640): players' button adds Threat; GM-side spends Threat and logs it | Also noted in sheetdata.js Momentum and Threat sheet. |
| Altering complication range shifts the Threat trickle | 325 | Tracked | Roll dialog complication-range field (roller.js `rRange`) | |
| Escalation: an action that risks escalation adds 1 Threat; GM should declare it first | 325 | Reference | gm.json gaining-threat; sheetdata.js Momentum and Threat sheet | No button or prompt. Threat can be added with the pool + button (state.js l.162). |
| Adversary unspent Momentum adds 1 Threat each | 325 | Automated, see notes | attack.js l.256 "Leftover Momentum goes to Threat" (default on, NPC hits); roller.js l.488 | Only on attacks; other NPC tasks are manual. |
| Dithering: warn the group, then add 2 Threat if they still stall | 325 | Reference | gm.json gaining-threat | No timer or button. |
| Threatening circumstances: 1 or 2 Threat when a threatening scene begins | 325 | Reference | gm.json gaining-threat | Manual: no field on scene creation. |
| Menacing NPCs add Threat when they appear | 325 | Reference | Special ability text on NPC cards (npcgen.js l.871; data/npcs*.json); gm.json gaining-threat | Not applied when the NPC is added to the roster; searched roster.js, library.js, CHANGELOG for "Menacing". |
| Environmental actions (e.g. fire adds 2 Threat each round) | 325 | Reference | gm.json spending-threat details ("Optional: environment its own turn") | See p. 328. |

### Spending Threat (p. 326)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Adversary Momentum: NPCs spend Threat the way PCs spend Momentum | 326 | Tracked | Threat dialog; attack.js and shipfire.js NPC Momentum spends paid from Threat; Personal Threat (c.pthreat) for NPC stress | |
| Adversary Threat costs: NPC doing what costs a player Threat pays the same | 326 | Tracked | Weapons "costs N Threat to equip" (roster.js l.45); Threat dialog; gm.json spending-threat | Not enforced by dialogs. |
| Buy off an NPC's complication for 2 Threat | 326 | Reference | gm.json spending-threat; Threat dialog "Other amount" | |
| Create a complication for 2 Threat | 326 | Automated | Threat dialog row; push.js ~l.384 opens "Name the complication" and adds it as a scene trait | |
| Reinforcements: Minor NPC 1, Notable NPC 2, starship = Scale; arrive at start of a round | 326 | Automated, see notes | Threat dialog "Reinforcement" rows open the NPC picker (push.js ~l.377); adding a ship with "Arriving during the scene" checked charges its Scale (roster.js ~l.540-551) | Not applied to NPCs added from the library without the spend. |
| Other adversary spends listed (NPC acts first 1, escalation option 1, extra ship task 1) | 326 | Tracked | gm.json spending-threat rows; Threat dialog | These rows come from the app's data, partly from other pages. |
| Incidental effects: 1 Threat per affected character (+1 complication range, Difficulty 1 task) | 326 | Tracked | Threat dialog row (spends a flat 1 per tap; use "Other amount" for more) | |
| Change of circumstances: 2 Threat per trait changed, added or removed | 326 | Tracked | Threat dialog row; traits edited by hand | Spends a flat 2 per tap, with no link to the trait list. |

### Spending Threat: hazards, reveal, divide, reversal (pp. 327 to 328)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Immediate hazard: Stress inflicted on one character; cost set by severity/damage and effects; resistible, cheaper if easier to avoid (min 1) | 327 | Reference | gm.json narrative-threat and hazard-costs; roster.js hit dialog (hitDlg, severity field labelled "attack or hazard") applies the resulting Injury | No cost calculator. |
| Lingering hazard: effect on one zone, Injury/damage at the start of each round; pay when players first notice | 327 | Reference | gm.json narrative-threat | No per-round zone damage tracker; Persistent damage exists for ships only. |
| Divide the group: split into two parts; cost = number of PCs in the larger part | 327 | Reference | gm.json narrative-threat; "Add a scene alongside" can host the second group | Cost not computed. |
| Reveal costs 4 Threat | 328 | Tracked | Threat dialog row (flat 4) | |
| Reversal: once per adventure; 2 Threat per PC in the scene; ends scene at once; cannot directly harm or kill PCs | 328 | Reference | gm.json narrative-threat | No cost-per-PC or once-per-adventure memory. |
| Environmental actions: reserve a turn each round for the environment to add or spend Threat | 328 | Reference | gm.json spending-threat details | Initiative tracker has no environment slot (searched roster.js, CHANGELOG for "environment"). |
| Hazard Severity (Personal) table: base severity 1 Injury = 2; +2 per extra severity; x2 for whole zone (Immediate only); +3 more than one zone (Lingering only); +3 does not affect adversaries (Area/Lingering) | 328 | Reference | gm.json hazard-costs (with a worked example) | Table is correct; no calculator. |
| Hazard Damage (Starships) table: base 3 damage = 2; +1 per extra damage; x2 Area (Immediate only); Persistent +3; Piercing +2; +3 more than one zone; +3 does not affect adversaries | 328 | Reference | gm.json hazard-costs | Matches book. |

### Extended tasks (pp. 329 to 330)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| When to use an extended task (deadline, delicate work, hazardous environment, technical work in a fight); avoid it when there is no peril or consequence; warn players of the risks | 329 | Reference | gm.json gm-extended-tasks | |
| Extended task as Progress track with Difficulty and Resistance, Breakthrough boxes | 329 | Tracked | tracker.js (marks(), renderTracks, recordOn); Tracks panel; sheetdata.js "Extended tasks" | Mechanics themselves (Impact, Momentum for progress) are from Core pp. 271 to 272, outside this range. |
| Breakthrough effects: Difficulty, Hindrance (Resistance +/-1, min 0), Progress (+2 Impact next roll), Effect on the scene, Create a trait, Event | 330 | Reference | gm.json gm-extended-tasks table; alert "Breakthrough reached... change something" with "See typical effects" (tracker.js l.114, l.331) | App flags the breakthrough but does not apply any effect. Breakthrough positions are fixed at the half and three-quarters marks (marks()), the GM cannot place them freely. |
| Social extended tasks: a failed task blocks that side from trying again until the context changes | 330 | Reference | gm.json gm-extended-tasks details | |

### Extended consequences (pp. 331 to 332)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Consequence = Trouble track (not Progress track), may have Resistance, Setbacks instead of Breakthroughs, no basic Difficulty, Impact rating (3 or 4) | 331 | Tracked | tracker.js kind "consequence" (isC): Impact and Resistance fields, setback marks, "Record trigger" | |
| Trigger fills spaces equal to Impact (less Resistance, min 1) | 331 | Automated | recordOn calc: `max(1, impact - res)` (+ Threat) | |
| Define worsening conditions when creating the consequence | 331 | Reference | gm.json extended-consequences | No field for the trigger list. |
| Setback results: uncertainty, difficulty, instability, escalation (+2 Threat), create trait, event | 331 | Reference | gm.json extended-consequences table; alert "Setback reached... change something" | Not applied by the app (including the +2 Threat for escalation). |
| Spend Threat to raise Impact: +1 per Threat, max 3; players cannot use Momentum on it | 331 | Automated | recordOn: "Threat spent to worsen it (0 to 3, from the pool)", deducted from the Threat pool and logged (tracker.js l.240-262, 291-294) | |
| Use sparingly; good uses (unnoticed, unstable terrain, hostile social, restricted tech) | 331 to 332 | Reference | gm.json extended-consequences details | |
| Combine with an extended task: successes add progress, failures add trouble | 332 | Tracked | Two separate tracks side by side | No link between them. |

### Challenges (pp. 332 to 333)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Challenge = series of key tasks, each completable independently by default | 332 | Tracked | tracker.js kind "challenge": key tasks with Difficulty, Mark done, "x of y done" | |
| Linear challenge: tasks in order | 332 | Automated | `t.linear` locks later tasks until the earlier one is done (tracker.js challengeHtml) | |
| Gated challenge: tasks unlock only after specific others are done | 332 | Missing | Only "linear" or free order exists. Searched tracker.js for "gate", CHANGELOG for "gated" and "linear"; gm.json challenge-structures describes it as reference. Refreshed 2026-12-18: still missing (tracker.js:20: in order or free order only). | Book allows branching prerequisites; the app cannot lock one task behind a chosen subset. |
| Non-key tasks: prep tasks that create or remove a trait | 332 | Reference | gm.json challenge-structures; traits and rolls available | Not modelled in the challenge. |
| Key tasks can themselves be extended tasks | 332 | Reference | gm.json challenge-structures details | Challenge tasks are simple marks; a separate extended-task track can run alongside. |
| Timed challenge: count intervals (about 2 to 3 per key task); each attempt takes 2 intervals; Momentum reduces to 1, complications add intervals; prep also costs time | 333 | Automated, see notes | tracker.js timed clock: intervals available, unit, "Attempt (+per)" (default 2), "Save time (-1)", "Complication (+1)"; "Time is up" alert | Save-time cost is shown as 2 Momentum after a success or 2 Threat after a failure (tracker.js l.36, the latter from Core p. 271 not this range). The pools are not deducted automatically for it. Intervals default to 6 and do not auto-suggest 2 to 3 per key task. |
| Always have a consequence in mind if time runs out; tell players how much time is left | 333 | Reminder | Alert "Time is up: the consequence happens." (tracker.js challengeCheck) | |

## Summary
Rows: 81.
- Automated: 11
- Tracked: 19
- Reminder: 3
- Reference: 38
- Missing: 2
- Differs: 0
- Not app material: 8

Gaps that matter most at the table:
1. Ship Reserve Power is not restored at the end of a scene, though the End scene dialog restores shields and Momentum (p. 319; roster.js endScene never sets `reserve`).
2. Gated challenges (key tasks unlocked by chosen other tasks) cannot be built; only linear or free order (p. 332; tracker.js).
3. Breakthroughs and setbacks are flagged but no effect is applied, including the +2 Threat for an Escalation setback (pp. 330 to 331); placement is fixed at the half and three-quarter marks.
4. Menacing NPCs do not add their Threat when added to the roster or scene (p. 325); GM must remember.
5. Lingering hazards have no per-round zone tracker and hazard cost has no calculator (pp. 327 to 328); the cost tables are reference only.
6. Reversal's once-per-adventure limit and 2-per-PC cost, and Divide the Group's cost, are not computed (pp. 327 to 328); the dialog spends a flat amount.
7. Incidental effect and Change of circumstances spend a flat 1 or 2 per tap, not per character or per trait (p. 326).
8. Threat-to-Difficulty ordering (raise before bought dice) is not enforced or prompted (p. 320).
9. Environment turn each round has no slot in the turn tracker (p. 328).
10. Timed challenge: Save time does not deduct the Momentum or Threat it costs (p. 333; tracker.js).

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Confirmed against the book and the code: Menacing adds Threat when the NPC enters (p. 325); the app has it only as the NPC's rule text (npcgen.js), nothing adds the Threat. Raising Difficulty with Threat comes before bought dice (p. 320): the app doesn't order these. Reserve Power at scene start: confirmed in the Starships spot-check.

## Core Rulebook coverage: Allies and Adversaries (pp. 345 to 370)
Checked by Sonnet 5.5, 2026-12-02. Status counts at the end.

Short names: gm.json = data/gm.json, roster = src/roster.js, npcgen = src/npcgen.js, attack = src/attack.js, talentfx = src/talentfx.js.

### Non-Player Characters: categories and Personal Threat (p. 346)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Three NPC categories (Minor, Notable, Major) and what each has (focuses, values) | 346 | Automated | roster.js KIND/usesThreat, NPC card badges; gm.json "npc-categories"; npcgen/library keep the split | Library, Describe-an-NPC (gen.js) and the maker all build per category. |
| Minor NPCs cannot Avoid Injury | 346 | Automated | roster.js hitDlg: Minor gets only "Defeated" | |
| Notable NPCs Avoid Injury once per scene by spending Threat | 346 | Automated | roster.js hitDlg/applyHit (`c.avoided`, reset in endScene) | Button hidden once used; shows "Already avoided once this scene". |
| Major NPCs Avoid Injury any number of times by spending Threat | 346 | Automated | roster.js hitDlg/applyHit | Offered while Threat suffices. |
| Personal Threat: a separate pool usable only on that NPC's own options | 346 | Tracked | roster.js stepper (`pthreat`, `pt+`/`pt-`); statBlockHtml shows it | The "only on abilities affecting that NPC" limit is left to the GM. |
| Spending: from Personal Threat, the GM pool, or both in any mix | 346 | Automated (Avoid Injury only) | roster.js applyHit: Personal first, remainder from pool | Other Threat spends (abilities, extra dice) are done by hand on the stepper and pool. |
| Personal Threat cannot be refilled mid-scene, except by values; refills at the start of each scene the NPC is in | 346 | Automated | roster.js endScene (`c.pthreat = c.pthreatMax`); end-scene dialog says Personal Threat refills | Refill is at scene end, which gives the same state at the next scene's start. |
| Typical Personal Threat: Notable 3, Major 6 or more | 346 | Automated | roster.js addNpc (`pthreat`); npcgen `pt` (3, or 6 + values) | Custom NPC form defaults to 3 / 6 and allows 0 to 12. |
| NPCs have no Determination | 346 | Reference | gm.json "npc-categories" details; NPC cards show no Determination | Not tracked, correctly. |
| NPC value working against them: GM adds 3 to its Personal Threat | 346 | Reference | gm.json "npc-categories" (details line) | No button. Could be added via the Personal Threat stepper by hand. Not a gap that blocks play. |
| NPC value helping them: spend 3 Threat for a Determination effect | 346 | Reference | gm.json "npc-categories" | No button, no prompt on the NPC card. |

### Escalation, the cast of adversaries, NPCs on either side (p. 347)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Escalation: 1 Threat when an NPC enters a scene adds one Escalation option to one NPC of that type | 347 | Reminder | roster.js statBlockHtml shows "(costs N Threat to equip)" on Escalation weapons; gm.json "npc-escalation" (cost 1 Threat) | Spending the Threat and turning the option on are manual. Non-weapon Escalation options only via `escalation_options` text. |
| Minor NPC is defeated by any Injury; Stun means unconscious, Deadly means dead | 347 | Automated | roster.js applyHit "down" logs "Unconscious" or "Killed" by injury type | Minor groups share one card with a tick per member. |
| NPCs have no Stress and cannot Avoid Injury by Stress | 347 | Automated | roster.js usesStress is PC/crew only | |
| Notable avoids once per scene at Threat equal to severity; Major unlimited | 347 | Automated | see p. 346 rows | Severity is shown after Protection. |
| NPC tasks and combat work as for PCs | 347 | Automated | roller and attack.js treat NPCs as attackers or targets | |
| Adversary NPC: pays Immediate Momentum spends from Threat; surplus Momentum becomes Threat; player Threat-adding actions cost Threat instead | 347 | Automated | attack.js: bought dice cost Threat for NPCs, leftover Momentum to Threat ("kToT"), Deadly costs 1 Threat, Counterattack; guidetext.js | Covered for attacks and counterattacks. |
| NPC abilities that cost Threat remove from the pool | 347 | Reminder | Rule text on stat blocks and talentfx hints | No automatic deduction when an ability is used. |
| Ally NPC: uses group Momentum and adds Threat as a PC would; Notable/Major may spend Personal Threat instead | 347 | Reference | gm.json "npc-allies" | Missing as a mode: no ally/adversary flag on an NPC card, so attack.js treats every NPC as an adversary (checked roster.js, state.js, attack.js for "ally"). The GM would use the PC/support card kinds instead. |
| Changing allegiance: an NPC is one side or the other per scene | 347 | Reference | gm.json "npc-allies" | Table judgement. |

### NPC Starships (p. 348)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| NPC ship defeated after more breaches than Scale, or more than half Scale to one system | 348 | Automated | rules.js sysDamage: total breaches > Scale gives the "Critical damage: no actions" chip (ships.js); one system at breaches >= half Scale (rounded up) is "destroyed" for tasks. Refreshed 2026-12-04: built 2026-12-02 (rules.js npcShipBeaten in shipHit) | The chip matches the first condition. The second condition is shown as a destroyed system, not as the ship being defeated, and the "Destroyed" chip is only shown if `defeated` is set (nothing in ships.js sets it for ships). Threshold also differs: book p. 348 says more than half, ch. 10 rule used here says half or more. Unsure which the book intends; ch. 10 is the likelier source. |
| NPC ship has no named crew: Crew Quality gives attribute and department; crew always counts a focus | 348 | Automated | ships.js CREWQ, spaceframe.js, shipfire.js (NPC ships roll crew numbers; "always a focus"); data/starships.json NPC ships entry; CHANGELOG 2026-11 "NPC ships built from a spaceframe ask for crew quality" | |
| Crew Quality table: Basic 8/1, Proficient 9/2, Talented 10/3, Exceptional 11/4 | 348 | Automated | ships.js line 229 CREWQ | Values match. |
| Encounter balance by Scale; NPC ship takes as many turns as its Scale | 348 | Tracked | roster.js "turns N of Scale", shipfire.js counts each roll as a turn and warns when used up; gm.json "npc-escalation" balance text | |
| Each ship may attempt one task per system per round; 1 Threat to ignore this | 348 | Automated | shipfire.js `sysUsed`, "again" flag; reset in endScene | Threat cost for repeat use is prompted in the Fire dialog. |

### Threat as Momentum, creating NPCs (p. 348)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Threat pool doubles as NPC Momentum; excess successes bank into Threat one by one | 348 | Automated | attack.js "Leftover Momentum goes to Threat"; guidetext.js | For attacks. Non-attack NPC tasks use the roller's Momentum hint. |
| Create Minor NPC: species trait and rule (skip Stress/Determination rules), role trait, attributes 9,9,8,8,7,7 then species, departments 2,2,1,1,0,0, one or two special rules, gear | 348 | Automated | npcgen.js genPerson (AV/DV tables, `/Stress\|Determination/` filter on species rule, nr = 1 to 2); tools/make_homemade_npcs.py asserts it | Also reference table in gm.json "creating-npcs". |
| Create Notable NPC: value, key attribute 10 then 9,9,8,8,7, departments 3,2,2,1,1,0, two or three focuses, two or three rules, Personal Threat 3 | 348 to 349 | Automated | npcgen.js genPerson | Same asserts. |

### Major NPCs, NPC special rules (p. 349)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Create Major NPC: attributes start 7 plus 14 points (59 with species, cap 12), departments start 1 plus 10 (16 total, cap 5), up to six focuses, four talents or rules, two to four values, Personal Threat 6 + values, three traits | 349 | Automated | npcgen.js (AV 11,10,10,9,8,8 and DV 4,3,3,2,2,2 then species bonus capped at 12; 5 focuses, nr = 4, 2 to 3 values, `pt = 6 + values`); gm.json "creating-npcs" | A maker NPC gets 2 or 3 values (book allows up to 4) and 5 focuses (book allows up to 6): within the limits. Hand-made NPCs can set up to 4 values and 6 focuses. |
| Additional Threat Spent | 349 | Automated (as maker rule) | npcgen.js roleRules (1 Threat for a stated benefit), gen.js prompt list | Text on the NPC card; no roll-dialog effect. |
| Familiarity (Difficulty -2, min 0) | 349 | Reference | npcgen.js roleRules and GF(...) rules; gm.json "npc-special-rules" | Appears as text on cards, no roller hook for homemade rules. |
| Guidance (assist re-roll) | 349 | Reference | npcgen.js; talentfx.js only has the PC talent "Insightful Guidance" | Text only on NPCs. |
| Proficiency (first bonus d20 free) | 349 | Reference | npcgen.js; gm.json | Text only. |
| Substitution (use another department or focus) | 349 | Reference | npcgen.js line 340 (Cover Identity style rules); gm.json | Text only. |
| Threatening (re-roll one d20 when buying with Threat) | 349 | Reference | npcgen.js; gm.json | Text only. |

### Creature and alien special rules (pp. 350 to 352)
All of these are explained in gm.json "creature-rules" (p. 350), "immune-invulnerable" (p. 351) and "npc-abilities-explained"; the NPC maker (npcgen.js GEN_CRULE) writes a subset onto generated creatures as text. None changes the roller or hit dialog. Exceptions are noted.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Amphibious | 350 | Reference | gm.json; maker GEN_CRULE.amphibious | |
| Aquatic / Liquid Environment | 350 | Reference | gm.json; maker | |
| Camouflaged X | 350 | Reference | gm.json; maker ("Camouflaged 2") | Difficulty change not applied by roller. |
| Coordination | 350 | Reference | gm.json; maker | |
| Energy Based | 350 | Reference | gm.json; maker | +2 Protection and touch Injury not automated. |
| Extraordinary Attribute X | 350 | Tracked | roster.js statBlockHtml grid shows `extraordinary` next to the attribute; npcgen sets `{fitness: 1}` | Automatic successes are not added by the roller (no use of `extraordinary` outside roster.js lines 38 and 473). |
| Fast Recovery | 350 | Reference | gm.json; maker | |
| Flight | 351 | Reference | gm.json; maker | |
| Formless | 351 | Reference | gm.json; maker | |
| Hyper-Agile | 351 | Reference | gm.json; maker | Ranged Difficulty +1 not applied in attack.js. |
| Immune to X (cold, disease, fear, heat, pain, poison, vacuum) | 351 | Reference | gm.json "immune-invulnerable"; maker has cold, heat, pain, poison, vacuum; Dominion maker rule "Immune to Fear" | Maker has no Immune to Disease. Not enforced in the hit dialog (a Stun hit on an Immune to Pain NPC still defeats it). Book NPCs Jem'Hadar carry Immune to Fear and Pain as text. |
| Incorporeal | 351 | Reference | gm.json; maker | +3 Protection must be entered in the Protection field by hand. |
| Initiative X | 351 | Reference | gm.json; maker ("Initiative 2") | Turn bar for NPC characters is one turn; extra turns not tracked (ships track turns by Scale). |
| Intensive Training | 351 | Reference | gm.json "npc-special-rules"; book NPCs print "See page 351"; their departments already include the 1s | No generator hook (maker never adds it). |
| Invulnerable (Specific Weakness, Staggered, Wrathful) | 351 | Reference | gm.json "immune-invulnerable" | Not in the maker; no hit-dialog support. |
| Machine | 352 | Reference | gm.json "creature-rules" | |
| Menacing X (add X Threat on entering a scene) | 352 | Reference | gm.json; maker ("Menacing 2") | No automatic Threat add when the NPC is placed in a scene. |
| Mimicry | 352 | Reference | gm.json; maker | |
| Multi-Limbed (add 1 Threat on a hit) | 352 | Reference | gm.json; maker | Not applied in attack.js. |
| Multidimensional | 352 | Reference | gm.json | |
| Natural Protection X | 352 | Tracked | NPC Protection field, applied by roster.js protOf in the hit dialog | Protection is real; the rule itself is just that number. |
| Night Vision | 352 | Reference | gm.json | |
| Ram | 352 | Reference | gm.json | Intense on melee after Prepare not applied. |
| Resilient (d20 at or under Fitness ignores an Injury) | 352 | Reference | gm.json; maker | Roll not offered in hit dialog. |
| Sense Spectrum | 352 | Reference | gm.json; maker | |
| Sturdy | 352 | Reference | gm.json; maker | |
| Threat Gesture | 352 | Reference | gm.json; maker | |
| Tool User | 352 | Reference | gm.json; maker | |
| Toxic, Poisonous, Venomous | 352 | Reference | gm.json; maker writes a "Venomous (homemade)" rule | |
| Creature qualities use weapon quality list on p. 241 | 352 | Reference | gm.json weapon qualities entries; attacks show qualities as text | |

### Characters: stat blocks (pp. 353 to 362)
All 19 present in data/npcs.json with the right category, group and page; the library, NPC picker and roster card (statBlockHtml) show traits, values, focuses, Personal Threat, Protection, attributes, departments, attacks (Escalation flagged) and special rules. "Special rules" column: how they are handled.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Starfleet Officer (Minor) | 353 | Reference | npcs.json `starfleet-officer` | Intensive Training: text; departments already printed. |
| Section 31 Operative (Notable) | 353 | Reference | npcs.json | Adaptable (2 Threat for a focus), Covert (extra d20), Intensive Training: text only. |
| Captain T'Mek (Major) | 354 | Reference | npcs.json | Nerve Pinch is a real attack option (rules.js speciesWeapons builds it if the talent is present; the stat block lists it as an attack) and attack.js lets it use Science or Medicine. Considered Every Outcome: text. |
| Rear Admiral Thy'ran (Major) | 354 | Reference | npcs.json | Proud and Honorable matches a talentfx hint, but that hint is the PC talent wording (adds Threat) rather than the NPC wording (spend Threat equal to Difficulty). Accomplished Strategist and Counter-Ploy: text. |
| Klingon Warrior (Minor) | 355 | Reference | npcs.json | Warrior's Spirit: applied (attack.js defTalent, talentfx re-roll when buying dice with Threat). |
| Klingon Veteran (Notable) | 355 | Reference | npcs.json | Warrior's Spirit applied; Lead by Example text. |
| Moq'var, Son of Koloth (Major) | 356 | Reference | npcs.json | Hardy: Personal Threat +2 already in the 8. Warrior's Spirit applied; Lead by Example text. |
| Romulan Uhlan (Minor) | 356 | Reference | npcs.json | The book prints four focuses on this Minor (it breaks the "Minors have no focuses" rule, probably a print error copied from T'Mek); app follows the print. Guile and Cunning and Wary: applied as roll-dialog hints (talentfx). |
| Romulan Centurion (Notable) | 357 | Reference | npcs.json | Group Ambush text. Guile and Wary applied as hints. |
| Major Verohk, Tal Shiar Agent (Major) | 357 | Reference | npcs.json | Supreme Authority text. Guile and Wary applied as hints. |
| Cardassian Soldier (Minor) | 358 | Reference | npcs.json | Healthy Suspicions, Loyal: text. |
| Cardassian Glinn (Notable) | 358 | Reference | npcs.json | Healthy Suspicions, Expects Success, Loyal: text. |
| Gul Tremak (Major) | 359 | Reference | npcs.json | Cultured, Healthy Suspicions, Loyal, Ruthless: text. |
| Ferengi Menial (Minor) | 359 | Reference | npcs.json | Greed Is Eternal: applied as a roll hint (talentfx, adds 1 Threat to re-roll). |
| Ferengi Salesman (Notable) | 360 | Reference | npcs.json | Greed Is Eternal and Never Place Friendship Above Profit: hints (talentfx). |
| DaiMon Skel (Major) | 360 | Reference | npcs.json | Free Advice Is Seldom Cheap (+2 Difficulty to persuade), You Can't Make a Deal If You're Dead (no Deadly attacks): text only; the attack dialog does not block Deadly. |
| Jem'Hadar Warrior (Minor) | 361 | Reference | npcs.json | Brute Force, The Shroud, Immune to Fear and Pain: text. Unarmed Strike printed as Stun/Deadly with Intense. |
| Jem'Hadar First (Notable) | 361 | Reference | npcs.json | Adds Victory Is Life; text only (no Threat added on Injury). |
| Taris, Vorta Overseer (Major) | 362 | Reference | npcs.json | In the Name of the Founders, Manipulative: text. |

### Starships (pp. 363 to 367)
All 10 present in data/ships.json (names, Scale, Resistance, Shields, systems, departments, crew quality, weapons and ship talents). Add-a-ship flow takes them as NPC ships with Crew Quality set.
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Constitution-class | 363 | Reference | ships.json `constitution-class` | Talents listed as text. Saucer Separation: text (no rule hook; searched src). Resistance printed without talent bonus (CHANGELOG notes this deliberately). |
| Galaxy-class | 363 | Reference | ships.json | Abundant Personnel and Saucer Separation and Reconnection: text. |
| D7 Battlecruiser | 364 | Reference | ships.json | Fast Targeting Systems applied (shipfire.js hasTalent). Cloaking Device: text (rules.js comment says not automated). |
| B'rel-class Bird of Prey | 364 | Reference | ships.json | Fast Targeting applied; Landing Gear text. |
| T'Liss-class Bird of Prey | 365 | Reference | ships.json | Prototype: text. Electronic Warfare, cloak: text. |
| D'Deridex-class Warbird | 365 | Reference | ships.json | Fast Targeting applied; others text. |
| Galor-class Cruiser | 366 | Reference | ships.json | Rugged Design and High-Resolution Sensors: text. The book prints page 213/214 here; the app keeps the prints. |
| D'Kora-class Marauder | 366 | Reference | ships.json | Advanced Shields: text (the Shields 18 is already printed; the +5 mod in rules.js applies only to ships built from a spaceframe). |
| Jem'Hadar Attack Ship | 367 | Reference | ships.json | Anti-Cloak Sensors: text only (no cloak mechanic in the app). |
| Jem'Hadar Battlecruiser | 367 | Reference | ships.json | High-Intensity Energy Weapons and Rapid-Fire Torpedo Launcher applied (shipfire.js); Anti-Cloak, Backup EPS Conduits, Improved Power Systems, Advanced Transporters: text. |

### Creatures (pp. 368 to 370)
All 8 present in data/npcs.json (`creature: true`).
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Berengarian Dragon (Major) | 368 | Reference | npcs.json | Massive (three Injuries to defeat): text. The hit dialog defeats on the first Injury a Major NPC takes without avoiding, so a Massive creature is defeated too early unless the GM waives it. |
| Moopsy (Notable) | 368 | Reference | npcs.json | Bone-Dissolving Venom: text. |
| Mugato (Notable) | 369 | Reference | npcs.json | Venomous (1 Threat for a Poisoned Injury): text. |
| Neural Parasite (Minor) | 369 | Reference | npcs.json | Attach: text. |
| Sehlat (Notable) | 369 | Reference | npcs.json | No special rule in the book. |
| Talarian Hook Spider (Minor) | 370 | Reference | npcs.json | Web: text. |
| Targ (Minor) | 370 | Reference | npcs.json | Rush: text. |
| Tribble (Minor) | 370 | Reference | npcs.json | Klingon Disdain: text. Book says "Attack: none"; app has no attacks. |

## Summary
Counts (one row per rule or stat block; the 29 creature rules counted one by one):
- Automated: 20
- Tracked: 4
- Reminder: 2
- Reference: 75 (includes the 45 stat blocks, which are present in the app with special rules mostly as text)
- Missing: 0 (the ally mode is counted as Reference with a gap noted below)
- Differs: 1
- Not app material: 0

Gaps that matter most at the table (Missing, Differs, or text-only where the app could act):
1. Ally NPC mode (p. 347): no ally/adversary switch, so an allied NPC's Momentum and Threat handling is by hand; every NPC acts as an adversary in attack.js.
2. NPC value spends (p. 346): the +3 Personal Threat for an opposed value and the 3 Threat for a Determination-like benefit have no button, only reference text.
3. Massive (Dragon, p. 368; also the maker's "Massive"): needs three Injuries, but the hit dialog marks a Major NPC defeated on the first Injury taken.
4. NPC ship defeat (p. 348): the "Destroyed" chip is never set by breaches; the more-than-half-Scale-on-one-system condition is shown only as a destroyed system, and the threshold (half or more) differs from the book's "more than half".
5. Escalation (p. 347): costs 1 Threat when an NPC enters a scene, but it is a label only; no spend prompt, no way to switch the Escalation weapon on.
6. Menacing X and Initiative X (pp. 352, 351): no Threat added on entering a scene and no extra turns for NPC characters.
7. Immune to Pain / Resilient / Fast Recovery / Invulnerable (pp. 351, 352): the hit dialog does not apply them; the GM must remember them.
8. Extraordinary Attribute X (p. 350): shown beside the attribute, but the roller does not add the automatic successes.
9. Book NPC special rules (pp. 353 to 362) with Threat effects (Lead by Example, Group Ambush, The Shroud, Victory Is Life, You Can't Make a Deal If You're Dead): text only; only Warrior's Spirit, Wary, Guile and Cunning, Greed Is Eternal and Never Place Friendship hook into the roll dialog.
10. Ship specials on the 10 book ships (Cloaking Device, Anti-Cloak Sensors, Saucer Separation): text only; only Fast Targeting Systems, High-Intensity Energy Weapons and Rapid-Fire Torpedo Launcher change an attack.

## Spot-check by the lead (Opus 5.5, 2026-12-01)
Confirmed: Massive needs three Injuries before the creature is defeated (p. 368); the app has it only as rule text (npcgen.js). The NPC ship finding is the book disagreeing with itself: p. 311 destroys a system at half the Scale or more, p. 348 says more than half. The app follows p. 311 (rules.js). An owner's ruling, not a bug.

