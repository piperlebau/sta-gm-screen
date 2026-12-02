# Accuracy check, Phase 4: NPCs, NPC ships, the NPC rules and ship building (2026-12-02)
The book's NPCs and NPC starships, the homemade NPCs and the NPC maker against the NPC rules, and the code that builds a ship from a spaceframe, checked against the Core Rulebook (docs/accuracy-brief.md). The owner chose the method: one Sonnet checker read the 40 stat blocks (brief: docs/accuracy-phase4-brief.md; report: docs/accuracy-phase4-npcs.md), the lead (Claude Opus 5.5) verified its findings, rechecked 6 of its Correct verdicts (all right), and checked the NPC rules and the ship-building code directly, with scripts run over every NPC.

Already done elsewhere, not repeated: the 15 spaceframes, 10 mission profiles, 6 service records, spaceframe special rules and 53 ship talents (Phase 1, their text and numbers); the 2 Quickstart NPCs (the data audit, 2026-11-27); species numbers (Phase 3).

Verdicts as in Phases 2 and 3: **Correct**, **Wrong**, **Incomplete**, **Not built** (the app leaves it to the GM), **Unclear in the book**.

## A. The book's NPCs and NPC ships (data/npcs.json, data/ships.json)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| 27 NPCs and creatures: traits, values, focuses, Personal Threat, Protection, attributes, departments, attacks, special rules | 353 to 362, 368 to 370 | Correct, apart from The Shroud | | | 25 of 27; rechecked by the lead: Moq'var, the Romulan Centurion, Major Verohk, the Berengarian Dragon, the Moopsy |
| Escalation options | 353 to 361 | Correct | | | 15 in the book, 15 in the data |
| The Shroud (Jem'Hadar Warrior, Jem'Hadar First) | 361 | Incomplete | Left out "locate", and when it ends | It ends when they make an Attack or use a minor action to end it | Added to both |
| 13 NPC starships: Scale, systems, departments, Resistance, Shields, crew quality, weapons, talents | 233, 234, 363 to 367 | Correct | | | 13 of 13; rechecked by the lead: the D7 |
| The Galor's "see page" for two talents | 366 | Unclear in the book | The data copies the printed pp. 213 and 214 | The talents are on pp. 223 and 225 | None needed: the ship card swaps "see page" for the talent's summary and its real page |
| The Starfleet Officer's GM note (+1 to two departments for different jobs) | 353 | Not built | | | Left for the owner: the GM adds it by hand |

## B. The NPC rules: homemade NPCs and the NPC maker (data/npcs_homemade*.json; src/npcgen.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Minor NPCs: attributes 9, 9, 8, 8, 7, 7 plus species; departments 2, 2, 1, 1, 0, 0; no focuses or values; 1 or 2 special rules; Personal Threat 0 | 346, 348 | Correct | | | |
| Notable NPCs: 10, 9, 9, 8, 8, 7 plus species; 3, 2, 2, 1, 1, 0; one value; 2 or 3 focuses; 2 or 3 special rules; Personal Threat 3 | 346, 349 | Correct | | | |
| Major NPCs: attributes from 7 plus 14 (59 with species, 12 at most); departments from 1 plus 10 (16, 5 at most); up to six focuses; four talents or special rules; 2 to 4 values; Personal Threat 6 + values | 349 | Correct | | | |
| A species rule about Stress or Determination doesn't apply to NPCs | 348 | Correct | | | |
| The 101 homemade NPCs | 346 to 349 | Correct | | | Every number and count fits its category (a script, run over all 101) |
| The NPC maker: every faction, role and tier, 6 seeds each (3,510 NPCs); 11 creature types, every size and tier (495) | 346 to 349 | Correct | | | None outside the rules |
| Traits beyond species and role (rank, a keyword) | 348, 349 | Correct | 64 homemade NPCs have 3 to 5 | The recipe names two (three for a major), but the book's own NPCs have up to four | |
| 23 homemade NPCs of species with no 2e stats (Kazon, Hirogen, Talarian and others) | 348 | Correct (a labelled guess) | +1 to three attributes, said in each NPC's notes | Species modifiers "from other sources" | Totals checked: all right |
| NPC special rule types: Additional Threat Spent, Familiarity, Guidance, Proficiency, Substitution, Threatening | 349 | Correct | The maker's wording | | |

## C. Building a ship (rules.js frameShip, buildWeapon, refitWeapon, refitsDue, shipTalentReq, shipTalentMods; spaceframe.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Resistance: half Scale rounded up, plus the Structure bonus (0 to 4) | 185, 194 | Correct | | | |
| Shields: Structure + Scale + Security; Polarized Hull Plating: Structure only, no modifiers | 185, 194, 196 | Correct | | | |
| Crew Support: Scale; Aging Relic +1; Extensive Automation halves it (round up); Abundant Personnel doubles it after the rest, and doubles anything that adds Crew Support | 194, 196, 216, 222 | Correct | | | |
| Small Craft Readiness: Scale - 1; Extensive Shuttlebays adds Scale - 1; Compact Vessel none | 186, 196, 223 | Correct | | | |
| Mission profile: +1 to its system | 193, 212 to 215 | Correct | | | |
| Refits: one per full 10 years; Prototype two more; none twice to a system; no system raised past 12 (the builder asks for another) | 193, 194, 216, 217 | Correct | | | |
| Departments: frame + profile, 5 at most | 194 | Correct | | | No Core frame and profile go over 5 |
| Talents: as many as Scale, at least one from the profile; requirements by year and rating; one each, except the two the book lets you repeat | 194, 218 to 225 | Correct | | | |
| Talent numbers: Ablative Armor +2 and Improved Hull Integrity +1 Resistance; Advanced Shields +5; High-Power Tractor Beam Strength +2; Dedicated Personnel +2 and Advanced Medical Ward +1 Crew Support for one department | 218 to 224 | Correct | | | |
| Weapons damage bonus from the Weapons rating (0 to 4) | 226 | Correct | | | |
| Energy weapons: 10 types and their qualities; 4 mounts with range, damage (Scale +2, +1, +0, +3) and qualities | 227, 228 | Correct | | | |
| Torpedoes: 14 types with range, damage and qualities | 228 to 230 | Correct | | | |
| Service records: 6, with their traits and rules | 216 | Correct | | | |
| Abundant Personnel: 1 more Crew Support gives a new supporting character an improvement at once (the Galaxy and D'Deridex) | 196 | Not built | | | Left for the owner; it bears on her Galaxy |
| Legendary, Hope Ship, Survivor of X in play | 216 | Not built (reference) | The rule shows on the ship | | Left to the GM |

## Summary
| Area | Rules checked | Correct | Wrong | Incomplete | Not built | Unclear in the book |
|---|---|---|---|---|---|---|
| A. Book NPCs and ships | 6 | 3 | 0 | 1 | 1 | 1 |
| B. NPC rules | 9 | 9 | 0 | 0 | 0 | 0 |
| C. Building a ship | 15 | 13 | 0 | 0 | 2 | 0 |

Rows group many items: 27 NPCs, 13 ships, 101 homemade NPCs, 4,005 generated NPCs, 24 weapon types and 4 mounts.

Fixed: The Shroud on both Jem'Hadar blocks (p. 361).

Left for the owner (not built): Abundant Personnel's supporting-character improvement (her Galaxy has it); the Starfleet Officer's GM note; Legendary, Hope Ship and Survivor of X applied in play.

Phase 4 closes the paused data audit (HANDOFF item 10): every data file has now been checked against the books.
