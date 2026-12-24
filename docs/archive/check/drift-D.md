# Accuracy check: set D (gear list, data/gearlist.json, and src/gear.js)
Checked by Claude Opus 5.5 (claude-opus-5-5), 2026-12-18. Books: Core Rulebook pp. 136 to 138, 141, 238 to 247 (plus
index and every other mention found by search); Technical Manual pp. 56, 57 (plus index pp. 128, 129, and p. 86).

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| items[0] Engineering toolkit | core 246 | Correct | | | |
| items[1] Medkit | core 246 | Correct | | | |
| items[2] Monitoring device | core 246 | Correct | | | |
| items[3] Emergency surgical kit | core 246 | Correct | | | |
| items[4] Mass spectrometer | core 246 | Correct | | | |
| items[5] Plasma torch | core 246 | Correct | | | |
| items[6] Anti-grav sled | core 246 | Correct | | | |
| items[7] Beacon | core 246 | Correct | | | |
| items[8] Audio receiver | core 247 | Correct | | | |
| items[9] Holographic imager | core 247 | Correct | | | |
| items[10] Orion multi-key | core 247 | Incomplete | Hard to come by, the GM's call; nothing else. | Not widely available (p. 247; rare items are the GM's call, often via a task, p. 239). The book also says it counts as a bludgeon in combat (p. 247), so a character holding one has a weapon. | Hard to come by: the GM's call. In a fight it counts as a bludgeon. |
| items[11] Pattern enhancers | core 247 | Unclear in the book | A set of three, Opportunity 1. | Core p. 247 prices one pattern enhancer at Opportunity 1 and says at least three are needed (each cell good for two transports); Core p. 240 makes each extra identical item pay its Opportunity again, so a working set reads as Opportunity 3. TM p. 57 prices "Pattern enhancers" at Opportunity 1, says they are used in sets of three, and its box says that once obtained they become one trait (Pattern Enhancer), which reads as the set for 1. | Three are needed to work. Opportunity 1: the Technical Manual (p. 57) prices the set; the Core prices each one (pp. 247, 240), so 3 for a set. The GM's call. |
| items[12] Universal translator | core 247 | Incomplete | A separate unit; communicators have one built in. | Communicators carry one only from the late 23rd century (p. 247); before that a character has none unless they obtain the separate unit (Opportunity 1). Matters in 22nd and early 23rd century games. | A separate unit; communicators have one built in from the late 23rd century on. |
| items[13] Armoured vest | core 244 | Correct | | | |
| items[14] Body armour | core 244 | Correct | | | |
| items[15] Environment suit | core 245 | Correct | | | |
| items[16] Personal forcefield | core 245 | Correct | | | |
| items[17] Command team | core 240 | Correct | | | |
| items[18] Conn team | core 240 | Correct | | | |
| items[19] Engineering team | core 240 | Correct | | | |
| items[20] Security team | core 240 | Correct | | | |
| items[21] Science team | core 240 | Correct | | | |
| items[22] Medical team | core 240 | Correct | | | |
| items[23] Chronometer | tm 56 | Correct | | | |
| items[24] Emergency transponder | tm 56 | Correct | | | |
| items[25] Exocomp | tm 56 | Correct | | | |
| items[26] Isolinear storage | tm 57 | Incomplete | No era, no note: offered in any era. | Isolinear storage became standard around 2329, replacing duotronics (TM p. 57), so the book does give a date; a 23rd-century game should not be offered it. (The panel's era filter reads "24th" as 2300 to 2399, which would wrongly drop it after 2400, so a from-date fits better than era "24th".) | Add note: "Standard from about 2329; not before." and keep it out of games set before then. |
| items[27] Life support belt | tm 57 | Correct | | | |
| items[28] Telefocals | tm 57 | Correct | | | |
| standard (everyone) | core 141 | Incomplete | Everyone has a uniform, a communicator and a tricorder. | Uniforms are issued to Starfleet and military characters (p. 141 text; the summary list at the foot of the page doesn't qualify it). Tricorders: all characters have access; medical staff may use a medical tricorder. Also left out: a character with a trait for a weakness, flaw or disability, or a species that can't easily cope with Earth-standard conditions, gets the equipment to make up for it as standard (p. 141). | Everyone: a communicator and a tricorder (medical staff may take a medical one). Starfleet and military: uniforms. A character whose weakness, disability or species needs it: the gear to make up for it. |
| src/gear.js startingGear, gearDuty, seniorRank (lines 9 to 37) | core 141 | Correct | | | |
| src/gear.js gearLoad, gearOver, worn (lines 5, 39 to 42) | core 240 | Correct | | | |
| src/gear.js gearCost (lines 74 to 111) | core 238 to 240, 245, 246 | Incomplete | Opportunity per item (Momentum or Threat), waived with no hurry; Escalation once per kind; medical devices 1 less in sickbay; suit free in a deadly environment. Nothing else lowers a cost. | All of that matches pp. 238 to 240, 245, 246. But four role benefits also cut Opportunity: Chief Engineer, engineering teams 1 less (p. 136); Chief of Security, weapons and security teams 1 less (p. 136); Chief Medical Officer, medical equipment and medical teams 1 less (p. 137); Merchant, once per adventure, no Opportunity on up to three items other player characters obtain, and may supply items not normally available for 1 Threat each (p. 138). All to a minimum of 0. gearCost and its callers (src/gearpanel.js line 120, src/player.js line 2178) apply none of them. | Comment to add, and apply in gearCost: "Roles lower Opportunity too (Core pp. 136 to 138), to a minimum of 0: Chief Engineer, engineering teams 1 less; Chief of Security, weapons and security teams 1 less; Chief Medical Officer, medical gear and medical teams 1 less; Merchant, once an adventure, waives it on up to three items for others." |

## Summary
Counts: Correct 27, Incomplete 5, Unclear in the book 1, Wrong 0, Page 0, Not in this book 0, Copied 0 (33 rows: 30 items plus 3 code blocks).

- items[10] Orion multi-key (core 247): Incomplete. Leaves out that it counts as a bludgeon in combat.
- items[11] Pattern enhancers (core 247): Unclear in the book. Core prices each enhancer at 1 and needs three, and p. 240 charges each identical item (3 for a set); TM p. 57 prices the set at 1 and makes it one trait.
- items[12] Universal translator (core 247): Incomplete. Communicators have one built in only from the late 23rd century.
- items[26] Isolinear storage (tm 57): Incomplete. The book dates it (standard from about 2329); the entry has no era, so 23rd-century games are offered it.
- standard (core 141): Incomplete. Uniforms are for Starfleet and military characters, not everyone; leaves out the standard equipment that makes up for a weakness, disability or species need; medical staff may take a medical tricorder.
- src/gear.js gearCost (core 136 to 138, 238 to 240): Incomplete. The role benefits that lower Opportunity (Chief Engineer, Chief of Security, Chief Medical Officer, Merchant) aren't applied.

Notes, not verdicts:
- The owner's two rulings stand: nothing in the book contradicts them outright. The p. 238 bullet says gear can be got "for free" when time doesn't press, but it sits in the time discussion; p. 239 says Escalation Threat is added when the item is obtained. "Security personnel" (p. 141) is not defined further.
- Coverage: the Core's PADD (p. 247, no cost) is the only Core p. 246 to 247 or TM p. 56 to 57 item missing from the list (communicator, tricorder and medkit parts are covered by standard issue and the medkit note; cybernetics, p. 245, are traits, not gear).
- Outside the items: src/gearpanel.js lines 11 and 54 call startingGear with major "", so on the GM's panel the department half of the "security staff" ruling (and the engineering and medical majors) never applies; only the role does.
