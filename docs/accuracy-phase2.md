# Accuracy check, Phase 2: the rules code (2026-12-02)
The rules the app works out for itself (dice, conflict, starships, spends), read in the code and checked against the Core Rulebook in reading order (docs/accuracy-brief.md: whole passages, boxes, pages pointed to, whole-book search before any finding). Checked by Claude Opus 5.5, the lead, in one chat; no subagents. Each area's fixes were made as it was checked.

Verdicts as in the brief, for code: **Correct**, **Wrong** (does something the book doesn't say), **Incomplete** (leaves out a condition or cost that changes play), **Not built** (the book's rule isn't applied; the app leaves it to the GM).

## A. Dice and tasks (rules.js scoreDie, rollTally, diceBuy; roller.js; player.js setup)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Successes: at or under the target 1; with a focus, at or under the department 2; without, a 1 is 2 | 257 | Correct | | | |
| Assistants' successes count only if the leader scores one | 256 | Correct | | | |
| Assistant: own target number and own focus | 255 | Incomplete | A character picked to assist had their focus ticked by default (the leader's is unticked) | Their own focus, if one applies | Unticked when the assistant is picked; their focuses are listed so the GM can tick one |
| Each assistant after the first costs 1 Momentum or 1 Threat | 255 | Not built | Two assist dice cost nothing | p. 255; a ship's own assist is not an extra assistant (p. 178: the ship and up to one character) | Two characters assisting now cost 1, paid like bought dice; the cost line says why (rules.js extraAssists) |
| Complication range | 258 | Wrong | Talents could push it past 5 (up to 20) | Never more than 5 (16 to 20) | Capped at 5 on the GM roller and the phone (rules.js MAX_RANGE) |
| Buying dice: 1, 2, 3; free dice use up the slots; 5d20 at most | 255, 257, 260 | Correct | | | |
| GM buys NPC dice with Threat | 255 | Correct | | | |
| Perfect Opportunity: after buying dice, one die set to 1; player characters only | 255, 262 | Correct | | | |
| Moment of Inspiration: re-roll any number | 262 | Correct (tracked) | Re-roll of chosen dice; the Determination is taken off the card by hand | | |
| Difficulty 0: no roll, no Momentum unless the GM lets them roll | 254 | Not built | Rolled like any task | p. 254 | The cost line says so when the Difficulty is 0 |
| Momentum: successes over the Difficulty; pool of 6, the rest lost; 1 lost at the end of each scene | 259, 261 | Correct | | | |
| Complications: a player may add 2 Threat instead; an NPC's bought off for 2 Threat | 258, 264, 326 | Correct | | | |
| NPC Momentum goes to Threat, 1 for 1 | 265 | Correct | | | |
| Success at Cost: one more complication, no Momentum | 259 | Correct | | | |
| Starting Threat 2 per player character; Determination 1 a mission, 3 at most | 261, 264 | Correct | | | |

## B. Personal conflict (attack.js, roster.js hits, rules.js Stress and Fatigue)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Melee: Daring + Security, Difficulty 1, opposed by Daring + Security if the target can defend | 290 | Correct | | | |
| Ranged: Control + Security, Difficulty 2, opposed by Control + Security in cover | 290 | Correct | | | |
| Opposed: the defender's successes set the Difficulty; each factor against them lowers it by 1 (Fatigued) | 256, 278 | Correct | | | |
| Defender wins: 1 Momentum per success short; 2 to Counterattack; the rest to the pool (crew) or Threat (NPCs) | 256, 265, 290 | Correct | | | |
| Deadly: the attacker adds 1 Threat; an NPC spends 1 | 290, 326 | Correct | | | |
| Extra severity: 2 Momentum each (1 with Intense), at most +2 | 242, 292 | Correct | | | |
| Area: more targets in the zone, 1 Momentum each; Charge (Area) severity 1 lower; Piercing ignores Protection | 241, 242 | Correct | | | |
| Protection lowers severity, not below 1 | 292 | Correct | | | |
| Avoid Injury: Stress equal to severity; over the maximum, fill the track and take a complication; Fatigued can't | 277, 278, 292 | Correct | | | |
| Minor NPCs and supporting characters without values: Defeated by any hit, no avoiding | 291 | Correct | | | |
| Notable NPC avoids with Threat once a scene; Major as often as they can pay | 278, 291 | Correct | | | |
| Deadly Injury and Defeated: Dying | 292 | Correct | | | |
| A Stun Injury lasts while Defeated, then until the end of the character's next turn | 292 | Wrong | Revive removed Stun Injuries at once | Removed at the end of their next turn | Revive marks them; they go when that character's next turn ends (play.js turnDone); the chip says so |
| Fatigued: +1 Difficulty, one attribute shut down (its tasks fail), no more Stress | 278 | Correct | | | |
| Stress recovery: 2 Momentum each, 3 at most per task; breather 4, break 8, sleep all | 278 | Not built (tracked) | The spend is in the Momentum list; Stress is moved by hand | p. 278 | Left for the owner (coverage priority 9) |
| Guard, Aim, Prone, Reach | 286 to 289 | Not built (reference) | The GM sets the Difficulty or re-rolls by hand | | Left for the owner (coverage priority 10) |

## C. Starship combat (rules.js shipHit and helpers; shipfire.js; stations.js; ships.js; roster.js scene and round ends)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Attack: Control + Security with the ship's Weapons + Security; energy 2, torpedo 3 (adds 1 Threat), ram 2 | 302, 305, 307 | Correct | | | |
| Damage less Resistance, not below 1; Piercing ignores it | 309 | Correct | | | |
| Shields below half: shaken; below a quarter: shaken, or a breach if already shaken by that hit; 0: breach; already 0: breach | 309 | Correct | | | |
| Shaken: the captain picks or rolls; NPC ships always brace | 308 | Correct | | | |
| Random system hit table | 307 | Correct | | | |
| System destroyed at breaches of half the Scale or more; critical damage past the Scale; any breach after that destroys the ship | 311 | Correct | | | |
| An NPC ship is defeated past its Scale, or past half its Scale on one system | 348 | Not built | Never marked an NPC ship defeated | p. 348 | shipHit marks it defeated and says so (rules.js npcShipBeaten) |
| Added damage 2 Momentum (1 with Intense or Depleting); Devastating Attack 2 (1 with Spread), half damage rounded up | 227, 228, 307 | Correct | | | |
| Qualities: Depleting (never shaken), High Yield, Persistent, Dampening, Jamming, Slowing, Devastating, Cumbersome | 227, 228 | Correct | | | |
| Collision: Scale plus half the zones moved; Devastating and Piercing; the rammer's is Intense | 309 | Correct | | | |
| Modulate Shields, Defensive Fire, Attack Pattern, Evasive Action last until the taker's next turn | 302, 305 | Wrong | Ended when the round turned over, so an enemy acting early next round didn't face them | Until that character's next turn | They end when the one who took them starts their next turn (stations.js condsTurnStart, rules.js condsEnding); an NPC ship's at its next turn. Taking it again renews it |
| Modulate Shields can't be taken at 0 shields | 305 | Wrong | Allowed | p. 305 | Disabled at 0 shields, with the reason |
| Reserve Power back at the start of each scene | 185, 319 | Not built | End the scene left it used | pp. 185 and 319 | End the scene restores it (crew's ship) |
| Glancing Impact | 158 | Wrong (the owner's ruling) | +2 Resistance on every hit while evading | +2 Resistance once the pilot wins an opposed Evasive Action roll, until their next turn | Recorded when the pilot wins (shipfire.js); a re-roll that turns it into a hit takes it back (rules.js glanceOn) |
| Shields full at a new scene; Losing Power takes Reserve Power | 308 | Correct | | | |
| Warp core breach roll each round; Reroute Power; shield breakthrough marks | 185, 308, 311 | Not built (reminder) | Named when it applies | | Left for the owner (coverage priority 14) |

## D. Spends, turns, extended tasks and challenges (play.js, push.js, tracker.js)
| Rule | Pages | Verdict | What the code did | What the book says | Fix |
|---|---|---|---|---|---|
| Keep the Initiative: 2 Momentum or 2 Threat (crew), 2 Threat (NPCs); not again until the other side acts | 260, 277 | Correct | | | |
| Combat Momentum spends: severity +1 for 2 (+2 at most), Disarm, extra major action (+1 Difficulty), extra minor action, Recover Stress (3 at most), Counterattack | 289, 292, 293 | Correct | | | |
| Assisting in a fight takes the assistant's turn | 291 | Not built | Nothing said | p. 291 | The roll's cost line says so, and if they have already acted |
| Extended task: Impact = department less Resistance (not below 1), +1 per 2 Momentum, -1 per complication | 271 | Correct | | | |
| Breakthroughs at half and three-quarters, rounded up | 185, 272 | Correct | | | |
| Extended consequence: Impact less Resistance, +1 per Threat (3 at most) | 331 | Correct | | | |
| Timed challenge: each task 2 intervals; a complication adds 1 | 269 | Correct | | | |
| Saving time: 2 Momentum after a success, or add 2 Threat after a failure; not below 1 interval | 269, 333 | Wrong | "Save time" took 1 off for nothing, as often as tapped | p. 269 | Two buttons, one per case, each paid and logged; stops at 1 interval for the last task |

## Summary
| Area | Rules checked | Correct | Wrong | Incomplete | Not built |
|---|---|---|---|---|---|
| A. Dice and tasks | 15 | 11 | 1 | 1 | 2 |
| B. Personal conflict | 16 | 13 | 1 | 0 | 2 |
| C. Starship combat | 16 | 10 | 3 | 0 | 3 |
| D. Spends, turns, extended tasks | 8 | 6 | 1 | 0 | 1 |

Fixed: complication range past 5; the second assistant's cost; the assistant's focus default; the Difficulty 0 note; Stun Injuries after revival; station effects until the taker's next turn; Modulate Shields at 0 shields; Reserve Power each scene; Glancing Impact after a win; NPC ships defeated (p. 348); paid Save time; the assistant's turn in a fight.

Left for the owner (not built; the GM does them by hand): Stress recovery by rest (p. 278); Guard, Aim, Prone and Reach (pp. 286 to 289); the warp core breach roll, Reroute Power and shield breakthrough marks (pp. 185, 308, 311).

Not checked in Phase 2 (they belong to Phase 3): talent maths (talentfx.js), species abilities, the builder, character development. Phase 4: NPC and ship data.
