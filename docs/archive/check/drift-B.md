# Accuracy check: drift and never-read set B (Quickstart adventure, changed Core entries, toolkit/A&A items)
Checked by Claude (Opus 5.5), 2026-12-18.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| adventures.json[0] The Celestial Algorithm (blurb) | qs | Correct | | | |
| adventures.json[0].scenes[0] Act 1: Inside the machine | qs 29-31 | Correct | | | |
| adventures.json[0].scenes[1] Act 1: The Sapphire Nexus | qs 31-32 | Wrong | Radiation Spike "blocks transporters and comms" | The spike makes transporting on and off the freighter harder and jams all comms until the leak is contained; it does not stop transport outright (qs 32) | "...It makes people aboard sick (cure: an inoculation, Reason + Medicine, Difficulty 2), makes transporting harder and jams comms (fix: tune the ship's sensors to see through it, Reason + Science, Difficulty 2)." |
| adventures.json[0].scenes[2] Test 1: Translate the signal | qs 34-35 | Correct | | | |
| adventures.json[0].scenes[3] Test 2: Navigate the debris | qs 35 | Correct | | | |
| adventures.json[0].scenes[4] Test 3: The growing chamber | qs 36 | Correct | | | |
| adventures.json[0].scenes[5] Test 4: Sick gormaganders | qs 36 | Correct | | | |
| adventures.json[0].scenes[6] Test 5: The dwarf planet | qs 36-37 | Correct | | | |
| adventures.json[0].scenes[7] Test 6: Indoor ion storm | qs 37 | Correct | | | |
| adventures.json[0].scenes[8] Test 7: What is your purpose? | qs 37 | Correct | | | |
| adventures.json[0].scenes[9] Act 3: The Celestial Algorithm | qs 34, 38-39 | Correct | | | |
| conflict.json[1] Stress | 277 | Correct | | | |
| conflict.json[10] Minor actions | 288 | Correct | | | |
| conflict.json[12] Making an attack | 290 | Correct | | | |
| conflict.json[13] Injuries, Defeat, Stun, and Deadly | 290 | Correct | | | |
| conflict.json[17] Social conflict: making a request | 279 | Correct | | | |
| conflict.json[18] Social tools (changed: table row 0, details 0-1) | 280 | Unclear in the book | (a) Deception: the target needs more successes than the liar, "a tie means it's believed". (b) Each lie or accepted piece of evidence "counts as an extra success for the asker": +1 to what the target must roll to resist and +1 Stress if they lose. The old note that the book is unclear was dropped. | (a) p280 says the target sees through the lie only with more successes than the liar, but the Kirk example on p281 says the Romulans need to roll 3 against Kirk's 3 (a tie sees through), which also matches the general opposed-task rule on p256 (meeting the Difficulty succeeds). (b) p281 (lies) and p282 (evidence) say each one adds 1 to the "severity" after the Persuade task is rolled, which reads as +1 Stress only; but p280 says these traits alter the Difficulty, p281 literally says "adds 1 Difficulty ... to the severity", the p282 Nuria example turns that severity into successes Picard must roll, and p281 says evidence "decreasing the Difficulty by 1". The app's both-at-once reading is one way to reconcile these, not something the book states. | Row 0: "Opposed task: the liar rolls first and the target tries to match or beat it (p280 says the target needs more successes; the p281 example lets a tie see through: GM's call). Success creates a trait for the lie the target now believes." Details 0: "Each successful lie adds 1 to the severity after the Persuade roll (most readings: +1 Stress to resist; the book also calls it +1 Difficulty, so the GM may raise what the target must roll). It also widens the liar's complication range by 1. The book's wording is unclear." Details 1: "Each piece of evidence the target accepts adds 1 the same way (p282)." |
| gm.json[7] Spending Threat on the scene itself | 326 | Correct | | | |
| lifepath.json.roles[8] Science Officer | 137 | Correct | | | |
| npcs.json[6].special[0] Hardy (Moq'var) | 356 | Unclear in the book | Personal Threat 10: Hardy's +2 is "included in the 10 here; the book's printed 8 leaves it out" | p356 prints Personal Threat 8 and says Hardy's +2 is "included above". But the Major NPC build rule (p349: 6, plus 1 per value) gives Moq'var, with 2 values, 8 before Hardy, so 10 with it; every other 2-value Major NPC in the chapter also prints 8. Reading 1: 8 is right and includes Hardy. Reading 2: the 8 omits Hardy and 10 is right. The app states reading 2 as fact. | "Shrugs off wounds; Personal Threat +2. The book prints 8 and says the +2 is included, but its Major NPC rule (6 + 1 per value) already gives 8 before Hardy, so this app uses 10." |
| npcs.json[27] Typical Voiced | 339 | Correct | | | |
| npcs.json[27].special[0] Agrarian | 339 | Correct | | | |
| npcs.json[27].special[1] Community Minded | 339 | Correct | | | |
| npcs.json[28] Dr. Liu Yen-Chang | 339 | Correct | | | |
| npcs.json[28].special[0] Applied Research | 339 | Correct | | | |
| npcs.json[28].special[1] Indefatigable | 339 | Correct | | | |
| ship_talents.json[28] Extensive Shuttlebays | 223 | Correct | | | |
| ship_talents.json[53] Tachyon Detection Field | toolkit 29 | Correct | | | |
| starships.json[1] Scale, Resistance, shields, and other ship numbers | 182 | Correct | | | |
| starships.json[5] How starship combat runs | 294 | Correct | | | |
| tasks.json[0] How to roll a task | 257 | Correct | | | |
| npcs_quickstart.json[0] Zara Khethex | qs 33 | Correct | | | |
| npcs_quickstart.json[1] Orion Free Trader | qs 33 | Correct | | | |
| data/npcs_homemade2.json[21] Gorn Mercenary (A&A statements only) | aa | Correct | | | |
| data/npcs_homemade2.json[22] Tholian Envoy (A&A statements only) | aa | Correct | | | |
| data/npcs_homemade3.json[10] The Borg Queen (A&A statements only) | aa | Correct | | | |
| ship_talents.json Tachyon Detection Field (entry) | toolkit 29 | Correct | | | |

## Summary
37 items checked. Correct 34, Wrong 1, Unclear in the book 2, Incomplete 0, Page 0, Not in this book 0, Copied 0. (The only 12-word match with a book is Khethex's list of value names in her stat block, which isn't prose and isn't counted as Copied.)

- adventures.json[0].scenes[1] Act 1: The Sapphire Nexus: **Wrong**. The note says Radiation Spike "blocks transporters". The Quickstart (p32) says it makes transporting harder and jams comms until the leak is contained.
- conflict.json[18] Social tools: **Unclear in the book**. (a) Deception tie: p280 says the target needs more successes, but the p281 Kirk example and the general opposed-task rule (p256) let a tie see through. The app says a tie means the lie is believed. (b) Lies and evidence: p281 and p282 say each one adds 1 to the "severity" after the Persuade roll, which reads as +1 Stress. But p280, p281 and the p282 example treat it as Difficulty, and p281 says evidence "decreasing" the Difficulty. The app applies both effects, states that as fact, and dropped its old note that the book is unclear.
- npcs.json[6].special[0] Hardy (Moq'var): **Unclear in the book**. p356 prints Personal Threat 8 and says Hardy's +2 is included. The Major NPC rule (p349: 6 + 1 per value) already gives 8 before Hardy. The app uses 10 and says outright that the book leaves the +2 out; it should say the book contradicts itself.

Observation (no verdict change): Allies and Adversaries has an official Borg Queen Major NPC (A&A p44: Personal Threat 10, Protection 3, The One Who Is Many, Temptation of the Queen). The homemade Borg Queen (npcs_homemade3.json[10]) is accurate about what it cites from the book (Borg pick any three attributes for +1). But the owner may want to point to or use the official one.
