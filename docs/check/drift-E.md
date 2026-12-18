# Accuracy check: drift E (rule text in code since 12-02)
Checked by Claude Opus 5.5, 2026-12-18.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| src/inplay.js:6-7, 59, 86 (Expert role: four more values in creation in play) | 138, 143 | Correct | | | |
| src/sheetdata.js:65, 69 (Turn done / keep the initiative, UI wording) | 277 | Correct | | | |
| src/sheetdata.js:139 (request panel note) | 280 | Correct | | | |
| src/sheetdata.js:150 (Deception: the target needs more successes than the liar to see through it) | 280 | Correct | | | |
| src/sheetdata.js:178 (Name the mission, recorded in the log) | 166 | Correct | | | |
| src/talentfx.js:26 Dauntless | 149 | Correct | | | |
| src/talentfx.js:29 No Pain, No Gain (now hidden on opposed tasks) | 150 | Correct | | | |
| src/talentfx.js:30 Reassuring | 150 | Correct | | | |
| src/talentfx.js:37 Joined | 154 | Correct | | | |
| src/talentfx.js:38 Incisive Scrutiny | 154 | Correct | | | |
| src/talentfx.js:39 Mind Meld | 154 | Correct | | | |
| src/talentfx.js:41 Empathy | 155 | Correct | | | |
| src/talentfx.js:42 Telepathy | 156 | Correct | | | |
| src/talentfx.js:43 Telepathic Projection | 156 | Incomplete | Shown on a ranged attack: 1 Difficulty higher per range band beyond Close. | The attack is Presence + Security (not the ranged attack's usual Control + Security), Difficulty 2 plus 1 per band beyond Close; Stun or Deadly, Severity 3, Piercing (p. 156; ranged attack p. 290). | "Presence + Security instead of Control: pick Presence above. Difficulty 2, +1 for each range band beyond Close; Severity 3, Piercing." |
| src/talentfx.js:44 Psychokinesis | 156 | Correct | | | |
| src/talentfx.js:70 Bolster | 156 | Correct | | | |
| src/talentfx.js:82 Starship Expert (changed: "success or not") | 159, 259, 260, 264 | Wrong | 1 bonus Momentum, success or not, only for Obtain Information or a weakness trait. | The talent itself names no success condition (p. 159), but both uses it allows need a success: Momentum is spent only after a true success (p. 259), Create a Trait must come from the task you passed (p. 260), and Obtain Information is not Immediate, so it can't be used on a failure (p. 264). On a failure the bonus does nothing. The 12-02 text ("On a success") matched this. | "On a success: 1 bonus Momentum, only for Obtain Information or toward a trait naming the ship's weakness." (restore res: "ok") |
| src/talentfx.js:84 Fly-By | 158 | Correct | | | |
| src/talentfx.js:85 Multi-tasking | 158 | Correct | | | |
| src/talentfx.js:95 In the Nick of Time | 159 | Correct | | | |
| src/talentfx.js:96 Miracle Worker | 160 | Correct | | | |
| src/talentfx.js:97 Right Tool for the Right Job | 161 | Correct | | | |
| src/talentfx.js:98 Repair Team Leader | 161 | Correct | | | |
| src/talentfx.js:100 Fire at Will | 161 | Correct | | | |
| src/talentfx.js:120 Intense Scrutiny | 163 | Correct | | | |
| src/talentfx.js:121 Lab Rat | 163 | Correct | | | |
| src/talentfx.js:122 Mental Repository | 163, 260, 264 | Incomplete | Obtain Information is Immediate for you, so Threat may pay; shown only after a success (res: "ok"). | Immediate spends can be used at any point, not only after a successful task, and may be paid by adding Threat (pp. 260, 264). So the talent lets the character ask from memory without succeeding at a task; answers only from what they already know (p. 163). Showing it only on a success hides its main use. | "Obtain Information is Immediate for you: ask at any time, even without a success, paying Momentum or adding Threat; answers come only from what you already know." (drop res: "ok") |
| src/talentfx.js:123 Rapid Analysis | 163 | Correct | | | |
| src/talentfx.js:124 Rapid Hypothesis | 163 | Correct | | | |
| src/talentfx.js:126 Don't You Die on Me! | 164 | Correct | | | |
| src/talentfx.js:127 Positive Reinforcement | 165 | Correct | | | |
| src/talentfx.js:128 Stimulant Shot | 165 | Correct | | | |
| src/talentfx.js:129 Bedside Manner | 164 | Correct | | | |
| src/talentfx.js:130 Triage | 165 | Correct | | | |
| src/talentfx.js:131 Surgery Savant | 165 | Correct | | | |
| src/talentfx.js:175 comment: The Shroud "(Jem'Hadar, p. 153): 1 Threat as a minor action" | 361 | Page | Cites p. 153; 1 Threat turns it on. | Core p. 153 is Klingon/Orion/Romulan talents. The Shroud is on the Jem'Hadar NPC blocks, p. 361: 1 Threat for the Warrior, 2 Threat for the Jem'Hadar First; 3 Difficulty to observe, locate or target; ends on an Attack or a minor action to end it. | "The Shroud (Jem'Hadar NPCs, p. 361): 1 Threat as a minor action turns it on (2 for a Jem'Hadar First); it ends when they attack or choose to." |
| src/talentfx.js:176, 179 The Shroud (foe and hider rows): 3 Difficulty harder | 361 | Correct | | | |
| src/talentfx.js:178 Guile and Cunning (hider): an NPC spends 1 Threat | 153, 347 | Correct | | | |
| src/talentfx.js:186 Constantly Watching (moment) | 149 | Correct | | | |
| src/talentfx.js:187 Paranoia (Romulan) | 110 | Correct | | | |
| src/talentfx.js:188 No Hesitation | 150 | Correct | | | |
| src/talentfx.js:189 Quick to Action (round one only) | 162 | Correct | | | |
| src/talentfx.js:190 Decisive Leadership | 157 | Correct | | | |
| src/talentfx.js:191 Close-Knit Crew | 149 | Correct | | | |
| src/talentfx.js:192-198 scene-start reminders (Quick Survey, Well-Informed, Open Book, Extrasensory Perception, That Wasn't Me, Studious) | 150, 151, 153, 155 | Page | Comment "as a scene starts (Core p. 150)"; header lists pp. 107, 110, 149, 150, 157, 162. Each statement is correct. | Quick Survey, Well-Informed and Studious are p. 150, but Open Book is p. 151, That Wasn't Me p. 153, Extrasensory Perception p. 155. | Comment: "as a scene starts (Core pp. 150, 151, 153 and 155)"; add 151, 153, 155 to the header's page list. |
| src/talentfx.js:199 Gut Feeling | 149 | Correct | | | |
| src/talentfx.js:200 Faith of the Heart (Human) | 107 | Correct | | | |
| src/talentfx.js:204-219 talentMoment / hiders (who holds the talent; Quick to Action filtered after round one) | 149 to 162 | Correct | | | |
| src/npcrules.js:4-19 Menacing X: X Threat as the NPC enters a scene, ally or adversary; a hidden NPC counts when revealed (ruling) | 352 | Correct | | | |
| src/npcrules.js:21-61 NPC values: against them +3 Personal Threat; for them 3 Threat (Personal first, then the pool; an ally adds) for one Determination benefit | 346, 347, 262 | Page | Cites "Core pp. 261 and 346". The rules themselves are right. | The Determination Spends table the dialog offers is on p. 262 (p. 261 only introduces Determination); NPC values p. 346; allies p. 347. | "Rules: Core pp. 262 and 346" (and 347 for an ally). |
| src/npcrules.js:63-95 Fast Recovery: at the start of each turn with Injuries, d20 at or under Fitness removes one; none left, no longer Defeated | 350 | Correct | | | |
| src/npcrules.js:97-239 Threat Gesture: once per encounter, opposed Presence + Command or Security; a tie or failure knocks the target prone; a target who beats it gains Momentum per success the creature fell short | 352, 256 | Correct | | | |
| src/rules.js:268-277 alert statuses (Red: shields up, weapons armed; Yellow: shields up only; none: Core p. 305, Prepare needed); no choice = Red (ruling) | Toolkit 29; Core 305 | Correct | | | |
| src/rules.js:383-387 a ship at Yellow or no alert that is hit goes to Red | Toolkit 29 | Wrong | Any damage shipHit processes sends the ship to Red: also Persistent damage at a round's end (shipfire.js:947) and a neighbouring reactor's explosion (stations.js:685), which raises its shields. | A ship enters red alert when it is hit by an attack (Toolkit p. 29). A warp core blast is not an attack. | Only switch to Red when the damage comes from an Attack (pass a flag from the attack paths, not from the reactor blast); comment: "a ship hit by an attack goes to Red at once (Game Toolkit p. 29)". |
| src/stations.js:7-11 fightStart: the alert status is declared before anyone in the fight has acted | Toolkit 29 | Correct | | | |
| src/stations.js:525-545 Tachyon Detection Field: a successful Reveal finds every hidden ship within Long range, not one | Toolkit 29; Core 304 | Correct | | | |
| src/roster.js:1037-1056 Battle stations / Stand down button: Red alert (shields up, weapons armed) or none, at any moment | Toolkit 29; Core 305 | Incomplete | The button switches the ship to Red or stands down whenever the ship is in the scene, mid-fight included, at no cost. | An alert status is declared at the start of a conflict, before anyone takes a turn (Toolkit p. 29). Once the fight is under way, raising or lowering shields and arming or disarming weapons each take the Prepare minor action at tactical (Core p. 305). The station's own Alert status is limited by fightStart; this button is not. | Show Battle stations / Stand down only outside a fight or before its first turn (fightStart); otherwise the hint: "Mid-fight: tactical takes Prepare to raise shields or arm weapons (Core p. 305)." |
| src/stations.js:182-185 an NPC ship may Warp without Reserve Power unless its Engines have an unpatched breach (ruling: "unpatched") | TM 19; Core 303, 312 | Correct | | | |

## Summary
Counts (58 items): Correct 50, Wrong 2, Incomplete 3, Page 3, Unclear in the book 0, Not in this book 0, Copied 0, Ruling 0.

- src/talentfx.js:82 Starship Expert, Wrong: the changed "success or not" lets the bonus seem usable on a failure; both allowed uses need a success (pp. 159, 259, 260, 264). Restore "On a success".
- src/rules.js:383-387 alert to Red on a hit, Wrong (minor): fires on any damage, including Persistent damage and a reactor blast; the Toolkit (p. 29) says hit by an attack.
- src/talentfx.js:43 Telepathic Projection, Incomplete: omits that the attack is Presence + Security (Severity 3, Piercing) (p. 156).
- src/talentfx.js:122 Mental Repository, Incomplete: Immediate means usable at any time, even without a success; shown only after a success (pp. 163, 260, 264).
- src/roster.js:1037-1056 Battle stations button, Incomplete: works mid-fight for free; the Toolkit's alert is at the fight's start, and later changes take Prepare (Toolkit p. 29, Core p. 305).
- src/talentfx.js:175 The Shroud comment, Page: p. 153 should be p. 361; the Jem'Hadar First pays 2 Threat, not 1.
- src/talentfx.js:192 scene-start reminders comment, Page: Open Book p. 151, That Wasn't Me p. 153, Extrasensory Perception p. 155, not all p. 150.
- src/npcrules.js:35 NPC values cite, Page: the Determination Spends table is p. 262, not 261.

Rulings checked and not contradicted by the book: Menacing counted when a hidden NPC is revealed; no alert choice = Red; an NPC ship's Warp blocked only by an unpatched Engines breach (Core p. 303: a patched breach has no effects).
