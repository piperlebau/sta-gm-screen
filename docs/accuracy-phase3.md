# Accuracy check, Phase 3: talents, species, builder, character development (2026-12-02)
The talents, species, character builder and character development, read in the data and code and checked against the Core Rulebook in reading order (docs/accuracy-brief.md: whole passages, boxes, pages pointed to, whole-book search before any finding). Checked by Claude Opus 5.5, the lead, in one chat; no subagents. Each area's fixes were made as it was checked.

Verdicts as in Phase 2: **Correct**, **Wrong** (says or does something the book doesn't), **Incomplete** (leaves out a condition or cost that changes play), **Not built** (the book's rule isn't applied; the app leaves it to the GM), **Not checked** (needs a book that wasn't uploaded).

The Species Sourcebook was uploaded afterwards and checked the same day (area E): two Sonnet checkers read the 60 species and 121 talents (docs/accuracy-sourcebook-brief.md; their reports are docs/accuracy-sourcebook-a.md and -b.md), the lead verified every finding against the book and rechecked 8 Correct verdicts (all right), and checked the Sourcebook rules in the code. Rows in areas A and B marked "Not checked" were done in area E.

## A. Talents (data/talents.json; talentfx.js; rules.js speciesWeapons and talentProtection; attack.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Every Core talent present, with its name, requirement and page | 149 to 165 | Correct | | | 164 of 164 |
| General talents (25) | 149, 150 | Correct, apart from Second Wind | | | |
| Second Wind | 150 | Wrong | "Get back Stress until you reach half your maximum" | Recover up to half your maximum Stress; Stress fills a track and recovering clears it (p. 278) | Clears up to half your maximum Stress |
| Species and culture talents (30) | 151 to 154 | Correct | | | |
| Augment and cybernetic talents (4) | 155 | Correct | | | |
| Esoteric talents (5): who may take them | 155 | Incomplete | No requirement: the builder offered them like any talent | Rare, only at the GM's discretion, even for telepathic species | Requirement "Gamemaster's discretion" (Telepathic Projection: Telepathy too); the builder says "Needs GM permission" |
| Psychokinesis | 156 | Incomplete | "Severity 3", no Injury type; Immediate left out | A Stun or Deadly Injury of Severity 3; the Momentum is Immediate; never violent without the Threat | Added |
| Command talents (16) | 156, 157 | Correct, apart from Bolster | | | |
| Bolster | 156 | Wrong (wording) | "Restores 1 Stress to an ally", which reads as giving them Stress | The ally recovers 1 Stress | "Lets one ally ... recover 1 Stress" |
| Conn talents (18) | 158, 159 | Correct, apart from Covering Advance | | | |
| Covering Advance (text and roll reminder) | 158 | Wrong | "An enemy ship nearest to you" attacking any time before your next turn | Your ship must be the closest one to the attacker, and only its next Attack | Fixed in both places |
| Engineering (15), Security (16) and Science (16) talents | 159 to 164 | Correct | | | |
| Medicine talents (19) | 164, 165 | Correct, apart from Stimulant Shot | | | |
| Stimulant Shot | 165 | Wrong (wording) | "Regain Stress" | Recover Stress equal to your Medicine | "Recover Stress" |
| Roll reminders and their maths: 71 Core talents for the roller, 22 held by someone else (talentfx.js; the 4 Species Sourcebook entries not checked) | 149 to 165 | Correct, apart from the rows below | | | |
| Testing a Theory | 163 | Wrong | The hypothesis re-roll came "instead" of the free die | Both apply: the re-roll is in addition | "Also: ..." |
| The Ushaan when defending (HANDOFF item 8) | 151 | Wrong | Re-rolled every defence die | Re-roll any number of the dice | A tick box per die (the ones that scored nothing ticked to start); only the ticked dice are re-rolled (attack.js) |
| Durability | 155 | Not built | Protection 2 never applied | Protection 2 | rules.js talentProtection |
| Martial Artist, Mean Right Hook, Applied Force (Unarmed Strike) | 161, 162 | Not built | The Unarmed Strike was unchanged | Deadly allowed; Intense; Severity +1 | rules.js speciesWeapons |
| Ambush Tactics, Steady Hands | 161, 162 | Not built | No Severity added | Severity +2 (target unaware or weakened), +1 (after Aim) | Tick boxes in the roller; the Severity goes on the attack |
| Applied Force (Fitness for Daring), Saboteur, Doctor's Orders, Baffling Briefing, Interrogation | 161 to 165 | Not built | No reminder | | Reminders in the roll dialog |
| Maximum Stress: Tough +2, Resolute + Command | 150, 152 | Correct | | | |
| Talents with a choice (Bold, Cautious, Collaboration, Augmented Ability, Defensive Training, Dedicated Focus, Fellowship Specialty) | 149 to 165 | Correct | | | |
| Threat and initiative talents: Constantly Watching, Gut Feeling, No Hesitation, Decisive Leadership, Quick to Action, Close-Knit Crew | 149, 150, 157, 162 | Not built (reference) | The GM applies them | | Left for the owner |
| To Battle! | Species Sourcebook p. 65 | Not checked | | | |

## B. Species (data/species_core.json; sheetview.js; talentfx.js; rules.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| The 14 Core species: attributes, trait, species ability | 100 to 113 | Correct | | | 14 of 14 |
| Brak'lul's and Sturdy's Protection; Mental Discipline's Stress on Control | 108, 111, 113 | Correct | | | |
| Intense (Andorian), Patient (Trill): bonus Momentum per die bought | 100, 112 | Not built | Nothing in the roller | | A reminder with the result, player characters only |
| Brak'lul: whoever gives First Aid may re-roll a d20 (HANDOFF item 8) | 108 | Not built | | | Said where a Klingon is Defeated or Dying: their sheet, the GM's card, the phone |
| Mental Discipline and Kolinahr: 2 Stress (1) to avoid an emotional trait; Fatigued: +1 Potency | 113, 154 | Not built | | | Built after the check at the owner's request: a button on the card and the phone, and the Fatigued reminder (rules.js SHRUG) |
| Paranoia (Romulan), Healthy Suspicions, Never at Face Value, The Will of the Prophets, Great Material Continuum | 102 to 110 | Not built (reference) | The GM applies them | | Left for the owner |
| Mixed heritage: two species traits, the primary's attributes and ability, both species' talents | 99 | Not built | The builder takes one species | | Left for the owner |
| Species Sourcebook species (about 60) and their talents | Sourcebook | Not checked | | | Needs the Species Sourcebook |

## C. Builder (data/lifepath.json; lifepath.js; builder.js; inplay.js; charcode.js; sheetfrom.js; support.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Start at 7 and 1; final limits 12 and 5, one at each | 99, 132 | Correct | | | |
| Environments (6): attribute, department, value, roll | 115, 116 | Correct | | | |
| Upbringings (6): accepted or rebelled, department, focus, talent (now or at the end) | 117 to 119 | Correct | | | |
| Career paths (10): trait, value, 3 attribute points, departments, no department above 4 at this step, three focuses | 120 to 126 | Correct | | | |
| Civilian careers: move 1 point between departments this step didn't raise | 125, 126 | Incomplete | A move picked earlier still applied after the player changed the major or minors to include those departments | Only departments not raised in this step | lifepath.js asks for the move again |
| Experience: Novice, Experienced, Veteran; Untapped Potential and Veteran | 127, 128 | Correct | | | |
| Untapped Potential: several attributes at 11 or departments at 4 (the owner's ruling, HANDOFF) | 127, 132 | Wrong (by the ruling) | Only one allowed at 11 or 4 | The book only lowers the ceiling; the owner ruled several may sit at it | lifepath.js, the builder screen, charcode.js and inplay.js |
| Career events (20): attribute, department, focus, optional trait; two in all | 128 to 131 | Correct | | | |
| Finishing touches: over-limit points moved, +2 attributes, +2 departments, value, 4 talents | 132 | Correct | | | |
| Focuses: six, plus any from the species, talents or role (Breadth of Study +2, Visit Every Star +1, Ship's Doctor +2) | 105, 132, 137, 143, 159 | Wrong | The builder never asked for the extra focuses; the GM's check flagged a Denobulan's 8 as wrong; imports were cut at 8 | Six plus the extras, in both methods | rules.js extraFocuses, used by the builder, Creation in Play and the GM's check; imports keep up to 12 |
| Roles (19) and their benefits | 135 to 139 | Correct | | | |
| Expert role: one more value | 138 | Not built | No place to write it | | A field under the role, in the character's values |
| Ranks: Untapped Potential at most Lt (jg) or Petty Officer; Veteran at least Lt Cmdr or Chief Petty Officer | 127, 128, 140 | Correct | | | |
| Equipment | 141 | Correct | | | |
| Maximum Stress at creation | 132, 277 | Correct | | | |
| Talent requirements: attributes and departments checked, the rest shown for the GM | 149 to 165 | Correct | | | |
| Creation in Play: 10, 10, 9, 9, 8, 7; 5 and 3 or 4 and 4; 3, 2, 2, 1 later; 3 values, 6 focuses, 4 talents open | 142, 143 | Correct, apart from the extra focuses above | | | |
| Supporting characters: ratings, focuses, rank, supervisory, improvements | 146, 147 | Correct | | | |
| Bringing one back: a different talent each time; their own species' talents | 146 | Incomplete | Talents already held were offered again; species talents never | A different talent each time, any they meet the requirement for | The list leaves out held talents and adds their species' own |
| Constant Presence: no Crew Support to bring them back | 149 | Not built | Charged as usual | | Free, and the log notes the Determination |
| Augments and cyborgs; unusual species | 114 | Not built (reference) | | GM's discretion | Left for the owner |

## D. Character development (develop.js; rules.js repTally, arcLength, callBackable, devChange, AWARDS)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Personal log: values used +, - or challenged; a challenged value rewritten at the end | 166, 167 | Correct | | | |
| Adjustment when any value was used: swap attribute points (7 to 11), department points (1 to 4), a focus, a talent, or a supporting character's | 167 | Correct | | | |
| Call back: once an adventure, using a value, to an unused entry with that value (or its rewrite); +1 Determination, 3 at most | 167 | Correct | | | |
| Milestone: attribute +1 (11, once each), department +1 (4, once each), a focus, a talent, ship systems and departments swapped, a ship talent replaced | 167 | Correct | | | |
| Milestone training a supporting character: up to six focuses and four talents | 167 | Wrong | The species ability on their sheet counted as a talent, so training stopped at three | Four talents; the species ability isn't one | rules.js supTalents; new supporting characters' abilities are marked |
| Character arcs: three adventures on one value, one more for each arc done; the arc's change instead of a milestone change | 168, 169 | Correct | | | |
| Arc changes: attribute to 12, department to 5, a value, ship system +1 (once each), ship department to 5 (once each), a ship talent | 169 | Incomplete | Untapped Potential was ignored | Untapped Potential keeps attributes at 11 and departments at 4 (p. 127) | devChange caps an arc at 11 and 4 for them |
| Reputation 3 at the start; the influence questions (7 and 10); the roll: target 7 + Reputation, Difficulty = negatives, a die per positive, at or under Reputation scores 2 | 169 to 171 | Correct | | | |
| Complication range from Reprimands left over: 20 widening to 15 to 20; Reprimands on a fail | 171, 172 | Correct | | | |
| Bedside Manner: one more positive influence | 164 | Not built | Not counted | | One more die, said beside the questions |
| Acclaim: spent at once; commend (CO, 1), elevation (3), favor (1 to 5), Reputation +1 (the new rating, once an adventure), promotion (3), status (3) | 172 | Correct, apart from Status | | | |
| Status from Acclaim or Reprimands: add a trait, remove one, or the commanding officer gives the ship the trait (HANDOFF item 4) | 172, 175 | Incomplete | Always added a trait to the character | Add or remove; a commanding officer may give the ship the trait | A choice beside the trait: give, remove, or the ship (commanding officer only) |
| Awards (11): cost, condition, benefit | 173 to 175 | Correct | | | |
| Reprimands: at least one option bought; court martial 5, demotion 3, detention 2, antipathy 1 to 3, Reputation -1 (the old rating, once), shame 2 (CO), status 3, stripped of an award | 175 | Correct | | | |
| Reputation in place of a department, with people who know you only by reputation | 169 | Not built | | | Left for the owner (the roller and the phone) |

## E. Species Sourcebook (data/species_a.json, species_b.json; rules.js SPECIES_PROT, speciesWeapons, talentProtection, healDept; talentfx.js; play.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Android to Ktarian: 30 species, 60 talents (checker A, 90 rows) | 10 to 69 | Correct, apart from the rows below | | | 84 of 90 |
| Benzite: Meticulous Analysis | 17 | Incomplete | The extra roll's attribute left out (HANDOFF's old lead) | Reason + the same department and focus | Added |
| Efrosian: Visual Spectrum | 42 | Incomplete | Low-light traits "don't affect your tasks" | They don't raise the Difficulty | Reworded |
| Human Augment | 55 | Incomplete | Nothing on complications | The GM may roll on the Random Augment Complications table | In the notes |
| Illyrian: Augmented Immunity | 57 | Incomplete | Requires the Augment trait | Illyrian and the Augment trait | Requirement fixed |
| Jem'Hadar: Hatcheries | 59 | Incomplete | Only named | A Hatchery replaces Environment and Upbringing, with its value, attributes, departments, focus and talent | In the notes; the builder doesn't offer them (left for the owner). The ability now says the unarmed strike "may" be Deadly |
| Klingon QuchHa': treatment | 65 | Incomplete | Left out the talent swap | QuchHa' talents are swapped for ones they now qualify for | Added |
| Kwejian to Zakdorn: 30 species, 61 talents (checker B, 91 rows) | 70 to 129 | Correct, apart from the rows below | | | 81 of 91 |
| Liberated Borg: Borg Implants | 76, 77 | Wrong | "Remove one implant at each milestone"; no implant list | Removing one is optional, on top of the milestone's change; Medicine Difficulty and social complication range rise by the implant count; the list is on p. 77 | Reworded, pointing to p. 77 |
| Nanokin: Lifelike Conveyance; Talaxian: Infectious Nature; Terran: Doppelganger; Vau N'Akat: Heirloom | 83, 107, 109, 111 | Incomplete | Dropped: Difficulty 4 even with technology and scrutiny for odd behavior; what counts as resting together; the counterpart made with the GM, alive and active; touching it, off-turn Momentum, the forms' numbers | | Each completed |
| Vorta: The Voice of the Founders; Overseer | 112, 113 | Incomplete | Who counts as a Dominion servant, and "command", left out; Telepathy and Psychokinesis not mentioned; Overseer's Determination rules | | Completed |
| Xindi-Primate: A Mind for Design; Yridian: Don't Look Threatening, See All, Admit Nothing | 123, 127 | Incomplete | Resistance ignored on any roll; the Threat not "on top of" a Deadly Attack's; the Momentum optional, and "earlier in the mission" | Only after a success; in addition; optional and earlier | Completed |
| Talent requirements and pages | 11 to 129 | Incomplete | Empty for most of the 121 talents: the builder said "<Species> only" and cited the entry's page; the Changeling pair didn't exclude each other | Each talent's requirement on the page after its species | Requirements and pages filled from the book (232 fields); the Changeling talents exclude each other in the builder |
| Species Protection (15 species) | 10 to 124 | Correct | | | |
| The roller: Synthetic Life-Form, Duranium Polyalloy Construction, Hunter's Senses, To Battle!, Patience Before Aggression, Saurian claws, android healing | 10, 11, 65, 102, 103 | Correct | | | |
| Exocomps and holograms heal with Engineering | 46, 50 | Not built | First Aid named Medicine | Engineering | rules.js healDept; the step-by-step sheet says so |
| Unarmed Strike: Caitian and Kzinti claws, Jem'Hadar (Intense), Rigellian Chelon (Severity 3, Debilitating) | 28, 58, 72, 96 | Not built | Only the Saurian's claws | Stun or Deadly, with the extras named | rules.js SPECIES_UNARMED |
| Protection from talents: Ablative Hide, Feral Aggression, Regenerative Healing (Stun only), Defensive Posture | 25, 29, 55, 97 | Not built | Not applied | | rules.js talentProtection, now with a Stun-only part |
| Liberated Borg implants' Protection (Cortical Node, Exo-Plating) | 77 | Not built | | | Left to the GM: implants aren't recorded |
| Superior Metabolism: Stress to shrug off a toxin (HANDOFF item 8); Jem'Hadar can't take Stun Injuries; other species abilities that change rolls | 58, 102 and others | Not built (reference) | | | Superior Metabolism built after the check (a button on the card and the phone); the rest left for the owner |

## Summary
| Area | Rules checked | Correct | Wrong | Incomplete | Not built | Not checked |
|---|---|---|---|---|---|---|
| A. Talents | 25 | 11 | 6 | 2 | 5 | 1 |
| B. Species | 8 | 2 | 0 | 0 | 5 | 1 |
| C. Builder | 21 | 14 | 2 | 2 | 3 | 0 |
| D. Character development | 15 | 10 | 1 | 2 | 2 | 0 |
| E. Species Sourcebook | 20 | 4 | 1 | 10 | 5 | 0 |

Rows group many items: talents 164 of 164 present and read, 14 Core species, 6 environments, 6 upbringings, 10 careers, 20 career events, 19 roles, 11 awards; in E, 60 species and 121 talents (181 checker rows: 165 Correct, 1 Wrong, 15 Incomplete, all 16 confirmed by the lead). The "Not checked" rows in A and B are covered by E.

Fixed:
- Talent text: Second Wind, Covering Advance, Bolster, Stimulant Shot, Psychokinesis; the five Esoteric talents need the GM's say.
- Talent maths: Testing a Theory's re-roll is "also"; Covering Advance's reminder; The Ushaan re-rolls only the ticked defence dice; Durability's Protection 2; Martial Artist, Mean Right Hook and Applied Force on the Unarmed Strike; Ambush Tactics and Steady Hands add Severity; reminders for Applied Force, Saboteur, Doctor's Orders, Baffling Briefing and Interrogation.
- Species: Intense and Patient reminders; Brak'lul's First Aid re-roll beside Defeated and Dying.
- Builder: extra focuses from Breadth of Study, Visit Every Star and the Ship's Doctor role (builder, Creation in Play, the GM's check, imports); the Expert role's value; a civilian's moved department point checked again; Untapped Potential lets several sit at 11 or 4 (the owner's ruling); bringing a supporting character back offers a new talent each time, their species' talents too, and Constant Presence costs no Crew Support.
- Development: supporting characters train to four talents; arcs respect Untapped Potential; Bedside Manner's extra positive influence; Status can remove a trait or go to the ship.

Built after the check, at the owner's request: Mental Discipline and Kolinahr's Stress to resist an emotion with the Fatigued Potency reminder, and Superior Metabolism's Stress to shrug off a toxin (HANDOFF item 8).

Left for the owner (not built; the GM does them by hand): the Threat and initiative talents (Constantly Watching, Gut Feeling, No Hesitation, Decisive Leadership, Quick to Action, Close-Knit Crew) and species abilities of the same kind (Paranoia and others); mixed heritage in the builder; augments, cyborgs and unusual species; Reputation in place of a department; the Expert role's extra value in Creation in Play.

- Species Sourcebook: the 16 findings above fixed in the data; requirements and pages for its talents; exocomps and holograms heal with Engineering; four more species' unarmed strikes; four Protection talents.

Left for the owner from E: Jem'Hadar Hatcheries in the builder; the Jem'Hadar's immunity to Stun Injuries; Borg implants; other Sourcebook abilities that change rolls (the GM applies them).
