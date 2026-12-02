# Accuracy check, Phase 1: the rules text (2026-12-01)
The Core rules text the GM and players read most, checked statement by statement against the Core Rulebook in reading order (docs/accuracy-brief.md): 250 items. Five Sonnet checkers; the lead (Opus 5.5) verified every finding against the whole book and rechecked a sample of the Correct verdicts.

| Range | Items | Checker's findings | Confirmed by the lead | Rejected | Correct sample rechecked |
|---|---|---|---|---|---|
| A: tasks, gear, GM chapter | 52 | 2 | 2 | 0 | 5 of 5 right |
| B: conflict, starship rules | 49 | 5 | 4 (+1 book conflict) | 1 | 5 of 5 right |
| C: starship talents | 53 | 1 | 1 | 0 | 8 of 8 right |
| D: spaceframes, profiles, records | 39 | 1 (+1 name) | 2 | 0 | 6 of 6 right |
| E: guides and glossary | 57 | 19 | 17 (14 of them page numbers) | 2 | 4 of 4 right |

**Rejected findings** (the app was right; both came from reading one page instead of the whole book): minor actions once per turn (p. 260 says so; B's checker read only p. 288, and the lead's first verification did the same before a whole-book search caught it); a breach as +1 Difficulty in the starship guide (a breach is a trait, and a trait that makes a task harder is +1 Difficulty, p. 320).

**Fixed:**
- Rounds and turns: more minor actions can be bought, 1 Momentum each, none twice in a turn (pp. 260, 277, 288).
- Social tools: evidence has no stated risk (pp. 281 and 282).
- Ship weapons: energy damage from the mount and Scale, torpedoes fixed by type, both plus the Weapons bonus (pp. 226 to 229).
- Sophisticated Astrometrics: a large region only (p. 225).
- NPC special rules: six need a chosen limit, Intensive Training and Menacing X don't (pp. 349 to 352).
- NPC abilities: "see page X" may be a talent or a special rule; Lead by Example needs a successful attack first (pp. 351 and 356).
- NX: Grappler Cable (Strength 2) (p. 197). The T'Liss rule is named Prototype (p. 208).
- Glossary: Difficulty is reached, not beaten (p. 257); shaken and shields: one hit crossing both lines makes the second a breach, NPC ships always Brace (p. 309); Resistance per successful roll (p. 271); 14 page numbers.
- Step by step, Someone gets hit: the android repair rule now cites its source, the Species Sourcebook p. 10 (official, not Core).

**Not a contradiction after all** (corrected 2026-12-02 by a whole-book search): supporting characters' Stress. p. 278 gives half Fitness with one value and full Stress with two or more; p. 291's "half the amount of initial Stress" fits the one-value start; p. 146 gives a Stress track once they have a value; p. 147 gives a supervisory character full Stress. The app's code (support.js supStress) already follows all of this; the rules text now names the supervisory exception.

## Accuracy check: Tasks, gear and the GM chapter
Checked by Sonnet 5.5, 2026-12-02.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| task-roll | 257 | Correct | | | |
| when-to-roll | 253 | Correct | | | |
| buying-dice | 255 | Correct | | | |
| assistance | 255 | Correct | | | |
| opposed-tasks | 256 | Correct | | | |
| complications | 258 | Correct | | | |
| success-at-cost | 259 | Correct | | | |
| rerolls | 253 | Correct | | | |
| observation | 255 | Correct | | | |
| setting-difficulty | 254 | Correct | | | |
| difficulty-zero | 254 | Correct | | | |
| momentum-basics | 259 | Correct | | | |
| momentum-spends | 260 | Correct | | | |
| paying-with-threat | 264 | Correct | | | |
| determination | 261 | Correct | | | |
| gaining-determination | 263 | Correct | | | |
| directives | 262 | Correct | | | |
| threat-basics | 264 | Correct | | | |
| threat-spends | 265 | Correct | | | |
| traits | 251 | Correct | | | |
| changing-traits | 252 | Correct | | | |
| technobabble | 266 | Correct | | | |
| challenges | 268 | Correct | | | |
| time-pressure | 269 | Correct | | | |
| extended-tasks | 271 | Correct | | | |
| breakthroughs | 272 | Correct | | | |
| obtaining-gear | 238 | Correct | | | |
| carrying-and-teams | 240 | Correct | | | |
| weapon-stats | 241 | Correct | | | |
| weapons-table | 243 | Correct | | | |
| armour | 244 | Correct | | | |
| notable-gear | 245 | Correct | | | |
| scene-flow | 316 | Correct | | | |
| gm-difficulty | 319 | Correct | | | |
| risk-cost-consequence | 320 | Correct | | | |
| gm-traits | 321 | Correct | | | |
| gm-values | 322 | Correct | | | |
| gaining-threat | 325 | Correct | | | |
| spending-threat | 326 | Correct | | | |
| narrative-threat | 326 | Correct | | | |
| hazard-costs | 328 | Correct | | | |
| gm-extended-tasks | 329 | Correct | | | |
| extended-consequences | 331 | Correct | | | |
| challenge-structures | 332 | Correct | | | |
| npc-categories | 346 | Correct | | | |
| npc-allies | 347 | Correct | | | |
| creating-npcs | 348 | Correct | | | |
| npc-escalation | 347 | Correct | | | |
| npc-abilities-explained | 349 | Wrong | Says a stat block "see page X" always points at a talent, and describes the leader ability without its trigger. | "See page X" in a stat block can point to a talent (Warrior's Spirit, p153) or to an NPC special rule (Intensive Training, p351; stat blocks pp353 and following). The Klingon officer's leader ability works only after the NPC makes a successful attack; then it may spend 2 Threat to assist another Klingon's next attack (p356). | Detail 1: "A stat block that says 'see page X' points to the full text of a talent or special rule on that page." Table, Leader ability row: "After a successful attack, spend 2 Threat to assist another NPC's next attack." |
| npc-special-rules | 349 | Wrong | Says there are six general rules, each needing a limit you choose, but the table lists eight, including Intensive training and Menacing X. | Only six rules (Additional Threat spend, Familiarity, Guidance, Proficiency, Substitution, Threatening) are written to be tied to a particular task or way of acting (p349). Intensive training (every department at least 1, p351) and Menacing X (add X Threat when it enters a scene, ally or adversary, p352) are separate special rules with no chosen limit. | Summary: "Six flexible rules you tailor to a particular task or way of acting when building an NPC." Explain: "Each needs a limit that you choose, such as only for Security tasks or only when the NPC is threatened. NPCs can also take ordinary talents. Two further special rules need no limit: Intensive training (page 351) and Menacing X (page 352)." Keep the six table rows; move the Intensive training and Menacing X rows under a note that cites pp. 351 and 352. |
| creature-rules | 350 | Correct | | | |
| immune-invulnerable | 351 | Correct | | | |

## Summary

Correct: 50. Wrong: 2. Incomplete: 0. Page: 0. Unclear in the book: 0. Not Core: 0.

- npc-special-rules (p349): Wrong. Says there are six general rules, each needing a limit you choose, but the table lists eight, including Intensive training and Menacing X.
- npc-abilities-explained (p349): Wrong. Says a stat block "see page X" always points at a talent, and describes the leader ability without its trigger.

Notes (items marked Correct):
- time-pressure: the book's own bomb example says four intervals are used where its rule gives three (two plus one per complication); the app's example follows the rule and is right.
- Several items cite the page where the section starts while some rows sit on the next page (for example scene-flow, gm-values, npc-escalation, notable-gear); judged Correct as section citations.

## Accuracy check: Conflict and starship rules
Checked by Claude Sonnet 5.5, 2026-12-02.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| rounds-and-turns | 277 | Incomplete | A turn is one major action and one minor action | A turn has one major action and one free minor action, but more minor actions can be bought for 1 Momentum (288), and a second major for 2 Momentum (289); 277 says "several" minor actions | Explain: "On a turn a character takes one major action and one minor action (more can be bought with Momentum or Threat; see Actions), then the other side picks who goes next. ..." rest unchanged |
| stress | 277 | Correct | | | |
| fatigue | 278 | Correct | | | |
| recovering-stress | 278 | Correct | | | |
| npc-harm | 291 | Unclear in the book | Supporting character with two or more values: Stress max equals Fitness | p.278 says a supporting character with two or more values has Stress calculated like a player character, one value gets half Fitness (rounded up). p.291 says any supporting character with one or more values avoids Injury as players do "but have only half the amount of initial Stress", which would halve it for two-plus values too | Keep the table row as is but add a note: "Page 291 can be read as halving Stress for any supporting character with one or more values; page 278 gives full Fitness to two or more. Pick one at your table." |
| zones-and-range | 286 | Correct | | | |
| movement-terrain | 286 | Correct | | | |
| distance-perception | 286 | Correct | | | |
| cover-prone | 287 | Correct | | | |
| falling | 287 | Correct | | | |
| minor-actions | 288 | Wrong | Summary: each minor action can be used once per turn | The book has no such limit; the only same-turn limits are Movement vs. Movement major action, Stand and Drop Prone not both in one turn, and no Movement with an enemy in Reach (288). A bought extra minor action can be any listed one | Summary: "Quick supporting activities that need no roll." (delete "Each can be used once per turn."; keep the note that Stand and Drop Prone cannot both be done in one turn) |
| major-actions | 289 | Correct | | | |
| attack | 290 | Correct | | | |
| injuries | 290 | Correct | | | |
| healing | 292 | Correct | | | |
| minor-injuries | 292 | Correct | | | |
| combat-momentum | 293 | Correct | | | |
| persuasion | 279 | Correct | | | |
| social-tools | 280 | Wrong | Evidence table row, Risk column: "Little, unless the evidence is forged" | The book names no risk for evidence and says nothing about forgery as a risk. It says proof may be accepted automatically, but convincing a target who expects deception that it is genuine can need a task with a Difficulty (281-282). Forged documents are mentioned only as a help to a lie | Evidence row, Risk: "Convincing a target who expects lies that the proof is real may need a task." |
| lying-to-players | 282 | Correct | | | |
| talking-in-combat | 283 | Correct | | | |
| ship-assist | 178 | Correct | | | |
| ship-stats | 182 | Correct | | | |
| reserve-power | 185 | Correct | | | |
| ship-locations | 186 | Correct | | | |
| transporters | 190 | Correct | | | |
| ship-combat-basics | 294 | Correct | | | |
| ship-range | 295 | Correct | | | |
| ship-terrain | 296 | Correct | | | |
| going-to-warp | 295 | Correct | | | |
| npc-ships | 296 | Correct | | | |
| stations | 299 | Correct | | | |
| standard-ship-actions | 300 | Correct | | | |
| command-actions | 301 | Correct | | | |
| comms-actions | 301 | Correct | | | |
| helm-actions | 302 | Correct | | | |
| ops-actions | 303 | Correct | | | |
| sensor-actions | 304 | Correct | | | |
| tactical-actions | 305 | Correct | | | |
| ship-attack | 307 | Correct | | | |
| ship-damage | 309 | Correct | | | |
| ship-momentum | 307 | Correct | | | |
| ship-cover | 308 | Correct | | | |
| collision | 309 | Correct | | | |
| breaches | 310 | Correct | | | |
| reactor-breach | 311 | Correct | | | |
| abandon-ship | 311 | Correct | | | |
| repairs | 312 | Correct | | | |
| ship-weapons | 226 | Incomplete | Summary: every ship weapon has a damage rating based on Scale | Only energy weapons take damage from Scale through their mount (cannon, bank, array, lance; 227-228). Torpedoes have a fixed damage rating by type, plus the Weapons-rating bonus (229). The table and details are right | Summary: "A ship weapon has a type, a range, a damage rating, and qualities. Energy weapon damage is set by the mount and Scale; torpedoes have a fixed rating by type." |

## Summary
Counts: Correct 44, Wrong 2, Incomplete 2, Unclear in the book 1, Page 0, Not Core 0 (49 items).

Non-Correct items:
- rounds-and-turns: Incomplete. Says one minor action per turn; extra minor actions can be bought for 1 Momentum (288) and the book says "several" (277).
- npc-harm: Unclear in the book. Supporting character with two or more values: Stress equals Fitness on p.278, but p.291 halves it for one or more values.
- minor-actions: Wrong. "Each can be used once per turn" is not in the book; only Stand/Drop Prone has a same-turn limit, plus the Movement limits.
- social-tools: Wrong. The Evidence "Risk" cell ("Little, unless forged") is not in the book.
- ship-weapons: Incomplete. Summary says damage is based on Scale for every weapon; torpedoes have fixed ratings.

## Accuracy check: Starship talents
Checked by Sonnet 5.5, 2026-12-02.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| shiptal-ablative-armor | 218 | Correct | | | |
| shiptal-adaptable-energy-weapons | 218 | Correct | | | |
| shiptal-adaptive-shield-modulator | 218 | Correct | | | |
| shiptal-advanced-emergency-crew-holograms | 219 | Correct | | | |
| shiptal-advanced-medical-ward | 219 | Correct | | | |
| shiptal-advanced-research-facilities | 219 | Correct | | | |
| shiptal-advanced-sensor-suites | 219 | Correct | | | |
| shiptal-advanced-shields | 219 | Correct | | | |
| shiptal-advanced-transporters | 219 | Correct | | | |
| shiptal-annular-confinement-jacketing | 219 | Correct | | | |
| shiptal-automated-defenses | 219 | Correct | | | |
| shiptal-automatic-return | 220 | Correct | | | |
| shiptal-backup-eps-conduits | 220 | Correct | | | |
| shiptal-captains-yacht | 220 | Correct | | | |
| shiptal-cloaking-device | 220 | Correct | | | |
| shiptal-command-ship | 220 | Correct | | | |
| shiptal-dedicated-personnel | 220 | Correct | | | |
| shiptal-dedicated-subspace-transceiver-array | 220 | Correct | | | |
| shiptal-deluxe-galley | 221 | Correct | | | |
| shiptal-diplomatic-suites | 221 | Correct | | | |
| shiptal-dual-environment | 221 | Correct | | | |
| shiptal-electronic-warfare-systems | 222 | Correct | | | |
| shiptal-emergency-medical-hologram | 222 | Correct | | | |
| shiptal-expanded-emergency-medical-facilities | 222 | Correct | | | |
| shiptal-expanded-munitions | 222 | Correct | | | |
| shiptal-expansive-department | 222 | Correct | | | |
| shiptal-extensive-automation | 223 | Correct | | | |
| shiptal-extensive-medical-laboratories | 223 | Correct | | | |
| shiptal-extensive-shuttlebays | 223 | Correct | | | |
| shiptal-fast-targeting-systems | 223 | Correct | | | |
| shiptal-high-intensity-energy-weapons | 223 | Correct | | | |
| shiptal-high-power-tractor-beam | 223 | Correct | | | |
| shiptal-high-resolution-sensors | 223 | Correct | | | |
| shiptal-improved-damage-control | 223 | Correct | | | |
| shiptal-improved-hull-integrity | 223 | Correct | | | |
| shiptal-improved-impulse-drive | 223 | Correct | | | |
| shiptal-improved-power-systems | 223 | Correct | | | |
| shiptal-improved-probe-bay | 223 | Correct | | | |
| shiptal-improved-reaction-control-system | 224 | Correct | | | |
| shiptal-improved-shield-recharge | 224 | Correct | | | |
| shiptal-improved-warp-drive | 224 | Correct | | | |
| shiptal-modular-laboratories | 224 | Correct | | | |
| shiptal-point-defense-system | 224 | Correct | | | |
| shiptal-rapid-fire-torpedo-launcher | 225 | Correct | | | |
| shiptal-reduced-sensor-silhouette | 225 | Correct | | | |
| shiptal-redundant-systems | 225 | Correct | | | |
| shiptal-rugged-design | 225 | Correct | | | |
| shiptal-secondary-reactors | 225 | Correct | | | |
| shiptal-siphoning-shields | 225 | Correct | | | |
| shiptal-sophisticated-astrometrics | 225 | Incomplete | Any course-plotting or region-mapping task | Applies to plotting a course or mapping a large region of space (225); the 'large' limit is dropped | Plotting a course or mapping a large region of space from stellar cartography or navigation may re-roll a d20, and a trait it creates for the course or region starts a Potency step higher. |
| shiptal-transport-inhibitors | 225 | Correct | | | |
| shiptal-variable-geometry-warp-field | 225 | Correct | | | |
| shiptal-wormhole-relay-system | 225 | Correct | | | |

## Summary
Correct: 52. Wrong: 0. Incomplete: 1. Page: 0. Unclear in the book: 0. Not Core: 0.

- shiptal-sophisticated-astrometrics: Incomplete, drops that the region mapped must be large (p. 225).

## Accuracy check: Spaceframes, mission profiles, service records and special rules
Checked by Sonnet 5.5, 2026-12-02.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| sf-nx | 197 | Incomplete | Weapons list gives Grappler Cable with no Strength | The NX's weapon is Grappler Cable (Strength 2), as the other frames' tractor beams show Strength (p. 197) | Weapons: Phase Cannons, Spatial Torpedoes, Grappler Cable (Strength 2). |
| sf-constitution | 198 | Correct | | | |
| sf-excelsior | 199 | Correct | | | |
| sf-ambassador | 200 | Correct | | | |
| sf-california | 201 | Correct | | | |
| sf-galaxy | 202 | Correct | | | |
| sf-intrepid | 203 | Correct | | | |
| sf-sovereign | 204 | Correct | | | |
| sf-constitution-iii | 205 | Correct | | | |
| sf-d7 | 206 | Correct | | | |
| sf-brel | 207 | Correct | | | |
| sf-tliss | 208 | Correct | | | |
| sf-dderidex | 209 | Correct | | | |
| sf-galor | 210 | Correct | | | |
| sf-dkora | 211 | Correct | | | |
| mp-battlecruiser | 212 | Correct | | | |
| mp-crisis | 213 | Correct | | | |
| mp-espionage | 213 | Correct | | | |
| mp-flagship | 213 | Correct | | | |
| mp-multirole | 214 | Correct | | | |
| mp-pathfinder | 214 | Correct | | | |
| mp-patrol | 214 | Correct | | | |
| mp-science | 215 | Correct | | | |
| mp-strategic | 215 | Correct | | | |
| mp-tactical | 215 | Correct | | | |
| sr-aging-relic | 216 | Correct | | | |
| sr-dependable-workhorse | 216 | Correct | | | |
| sr-legendary | 216 | Correct | | | |
| sr-hope-ship | 216 | Correct | | | |
| sr-prototype | 216 | Correct | | | |
| sr-survivor | 216 | Correct | | | |
| sfr-abundant-personnel | 196 | Correct | | | |
| sfr-compact-vessel | 196 | Correct | | | |
| sfr-grappler-cable | 196 | Correct | | | |
| sfr-landing-gear | 196 | Correct | | | |
| sfr-polarized-hull-plating | 196 | Correct | | | |
| sfr-saucer-separation | 196 | Correct | | | |
| sfr-saucer-separation-and-reconnection | 196 | Correct | | | |
| sfr-prototype-cloak | 208 | Correct | | | |

## Summary
Correct: 38. Incomplete: 1. Wrong 0, Page 0, Unclear 0, Not Core 0.

- sf-nx: Incomplete, Grappler Cable weapon lacks its Strength 2 (p. 197).

Note (no verdict change): sfr-prototype-cloak and sf-tliss call the T'Liss rule "Prototype Cloak"; the book's rule name on p. 208 is just "Prototype". The rule text itself is right.

## Accuracy check: Step-by-step guides and glossary
Checked by Sonnet 5.5, 2026-12-02.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| sheet-task | p. 257 | Correct | | | |
| sheet-hit | pp. 290 to 292 | Not Core | Step 6 says an android is repaired with Engineering instead of Daring + Medicine | Core pp. 292 to 293 give First Aid only as Daring + Medicine, Difficulty 2, within Reach, and no android/Engineering exception appears anywhere in the book. Every other step (Stun/Deadly +1 Threat on Deadly, Daring/Control + Security with Difficulty 1/2, opposed conditions, severity +1 per 2 Momentum up to 2, Protection minimum 1, counterattack, Avoid Injury by Stress, Fatigued, NPC rules, Defeated/Dying) matches pp. 277-278, 290-292. | Step 6: "First Aid: an ally in Reach rolls Daring + Medicine, Difficulty 2. [note] On a success the patient is no longer Defeated." (drop the android parenthetical) |
| sheet-round | p. 277 | Correct | | | |
| sheet-pools | pp. 259 to 265 | Correct | | | |
| sheet-extended | pp. 271 to 272 | Correct | | | |
| sheet-social | pp. 278 to 283 | Correct | | | |
| sheet-start | pp. 259 to 264 and 318 | Correct | | | |
| sheet-det | pp. 261 to 263 | Correct | | | |
| sheet-ship | pp. 294 to 312 | Wrong | Step 5 note: a breach makes tasks the system assists "1 harder" | Core p. 310 says a breach is a negative trait whose usual effect is to raise the Difficulty of tasks (no set amount) or make some tasks impossible. No fixed +1 is given. (Destroyed at breaches equal to or above half Scale, critical damage above Scale, pp. 310-311: correct.) Other steps check out against pp. 296-312. | Step 5 note: "... A breach hits a random system: tasks that system assists get harder (the GM sets how much) or may become impossible; it's destroyed at half the Scale, and past the Scale the ship has critical damage (pp. 310 and 311)." |
| sheet-end | pp. 259 to 264 | Correct | | | |
| term-extended | Core p. 271 | Correct | | | |
| term-consequence | Core pp. 271 and 331 | Correct | | | |
| term-tdiff | Core p. 271 | Wrong | Roll must "beat" the Difficulty | Difficulty is the number of successes needed; scoring equal to or more than it succeeds (p. 257). Only extra successes beyond it become Momentum. | What a task needs: that many successes. Meet it and you succeed; each success beyond it becomes Momentum. Traits in the scene can change it |
| term-tres | Core p. 271 | Correct | | | |
| term-impact | Core p. 271 | Correct | | | |
| term-breakthrough | Core p. 272 | Correct | | | |
| term-setback | Core p. 331 | Correct | | | |
| term-casualty | Core p. 308 | Correct | | | |
| term-brace | Core p. 308 | Correct | | | |
| term-power | Core p. 308 | Correct | | | |
| term-critical | Core p. 310 | Page | Cited p. 310 only | Critical damage (breaches above Scale) is defined at the end of p. 310; "can no longer function" and "any additional breach destroys it" are on p. 311. | Page: Core pp. 310 to 311 |
| term-reserve | Core pp. 184 to 185 | Correct | | | |
| term-regain | Core p. 303 | Correct | | | |
| term-shaken | Core pp. 308 to 309 | Incomplete | Shaken happens below half and again below a quarter, captain picks one result | Also (p. 309): if one hit crosses both thresholds, the second shake becomes a breach instead. The result may be rolled or chosen (p. 308), and NPC ships always choose Brace for Impact. | Minor damage. It happens when a hit drops shields below half, and again below a quarter (if one hit does both, the second is a breach instead). The captain picks or rolls one result: Brace for impact, Losing power, or Casualties and minor damage. NPC ships always brace. |
| term-shields | Core pp. 306 to 309 | Incomplete | Below half and below a quarter the ship is shaken | p. 309: if the same hit already shook the ship at half, passing a quarter is a breach, not a second shake. | The ship's deflectors. Damage comes off them first. Below half the ship is shaken; below a quarter shaken again, or a breach if that same hit already shook it; at 0, a breach, and every hit after is a breach. A new scene starts them at maximum again. |
| term-resistance | Core p. 309 | Correct | | | |
| term-breach | Core pp. 309 to 310 | Correct | | | |
| term-destroyed | Core p. 310 | Correct | | | |
| term-piercing | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-persistent | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-highyield | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-depleting | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-dampening | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-jamming | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-slowing | Core p. 226 | Page | Cited p. 226 | Text is right; the quality is defined on p. 227 (p. 226 ends at Calibration). | Page: Core p. 227 |
| term-devastating | Core pp. 226 and 307 | Page | Cited p. 226 | Quality (repair breaches +1 Difficulty) is on p. 227; Devastating Attack spend (2 Momentum, extra system hit for half damage rounded up) is on p. 307. That spend is open to any attack, not only this quality (Spread cheapens it). | Page: Core pp. 227 and 307 |
| term-complication | Core p. 257 | Page | Cited p. 257 | Text is right; p. 257 only mentions complications. They are defined on p. 258 (20 or range; buy off for 2 Threat) and range table p. 259. | Page: Core pp. 257 to 259 |
| term-stress | Core pp. 290 to 292 | Correct | | | |
| term-injury | Core pp. 290 to 291 | Page | Cited pp. 290-291 | Being Defeated by an Injury is stated on p. 292. | Page: Core pp. 290 to 292 |
| term-defeated | Core p. 291 | Page | Cited p. 291 | Defeated (prone, no actions for rest of scene, First Aid recovers) is on p. 292. | Page: Core p. 292 |
| term-deadly | Core p. 291 | Page | Cited p. 291 | Deadly attacks, Dying and death at end of scene are on p. 292. | Page: Core p. 292 |
| term-stun | Core p. 291 | Page | Cited p. 291 | Stun injuries last only while Defeated and are removed at end of your next turn after: p. 292. | Page: Core p. 292 |
| quality-Area | Core p. 226-227 | Correct | | | |
| quality-Calibration | Core p. 226-227 | Correct | | | |
| quality-Cumbersome | Core p. 227 | Correct | | | |
| quality-Dampening | Core p. 227 | Correct | | | |
| quality-Depleting | Core p. 227 | Correct | | | |
| quality-Devastating | Core p. 227 | Correct | | | |
| quality-Hidden | Core p. 227 | Correct | | | |
| quality-High Yield | Core p. 227 | Correct | | | |
| quality-Intense | Core p. 227 | Correct | | | |
| quality-Jamming | Core p. 227 | Correct | | | |
| quality-Persistent | Core p. 227 | Correct | | | |
| quality-Piercing | Core p. 227 | Correct | | | |
| quality-Slowing | Core p. 227 | Correct | | | |
| quality-Spread | Core p. 227 | Correct | | | |
| quality-Versatile | Core p. 227 | Correct | | | |

## Summary
57 rows. Correct: 38, Not Core: 1, Wrong: 2, Page: 14, Incomplete: 2

- sheet-hit: Not Core - Step 6 says an android is repaired with Engineering instead of Daring + Medicine
- sheet-ship: Wrong - Step 5 note: a breach makes tasks the system assists "1 harder"
- term-tdiff: Wrong - Roll must "beat" the Difficulty
- term-critical: Page - Cited p. 310 only
- term-shaken: Incomplete - Shaken happens below half and again below a quarter, captain picks one result
- term-shields: Incomplete - Below half and below a quarter the ship is shaken
- term-piercing: Page - Cited p. 226
- term-persistent: Page - Cited p. 226
- term-highyield: Page - Cited p. 226
- term-depleting: Page - Cited p. 226
- term-dampening: Page - Cited p. 226
- term-jamming: Page - Cited p. 226
- term-slowing: Page - Cited p. 226
- term-devastating: Page - Cited p. 226
- term-complication: Page - Cited p. 257
- term-injury: Page - Cited pp. 290-291
- term-defeated: Page - Cited p. 291
- term-deadly: Page - Cited p. 291
- term-stun: Page - Cited p. 291

