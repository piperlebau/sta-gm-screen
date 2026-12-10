# Fresh check 2: sheet rows 64 to 165

Independent check, 2026-12-10. Book: the 2025 printing (STA2e-Core-Rulebook-Updated-2025-03.pdf, printed page + 4). Every page in this range was read in reading order (pdftotext -raw), plus pp. 186-188, 194, 255-257, 260-261. Code was read, not just searched. Nothing in the app, data or sheet was changed.

## Summary

102 rows. **OK 81 · FIX 15 · ASK 2 · BUILT 4 · CONFLICT 0.**

The 5 most important findings:
1. **The 2025 printing contradicts itself on the extra minor action (row 93).** p. 288 dropped "Immediate", but p. 298 (ship combat, 2025 printing) still says the extra minor action is 1 Momentum, Immediate. pp. 260 and 293 have no label. The CHANGELOG's fix #4 plans to change `starships.json`, but that entry matches p. 298 word for word. The entry that really is out of date is `conflict.json` "minor-actions" (p. 288), and the CHANGELOG doesn't name it. Needs the owner.
2. **Threat can pay for a second major action, against the book (row 93).** Both the GM roller and the phone add the 2 Momentum for a second major action (and the 1 for Direct) to the cost that Threat may cover (roller.js:283-289, 314-315, 329; player.js:606, 678-680). The book gives neither one the Immediate label (pp. 260, 289, 293, 298 say "after a successful task"). Untick "Momentum first" on the phone and Threat pays all of it.
3. **Row 129 is mostly built already, with a bug.** The Threat dialog (push.js:330-334, 343-373) already lists Reveal (a working "Spend 4"), Reversal, Divide the group, Immediate hazard and Lingering hazard (data/gm.json:284). Bug: Reversal shows "Spend 2" because the parser reads "2 per PC present" as 2 (push.js:362). The hazard prices in data/gm.json:346 "hazard-costs" match pp. 327-328 exactly.
4. **Social request mode (rows 68 to 73): the roll order is the other way round in the app.** The opposed box is built for "the resister rolls first" (opposed.js:11). In a social request the ASKER rolls first (p. 280). The labels must flip, and evidence must make the resister's task harder, not easier (row 72). A phone player who asks would need to roll first, which the phone can't do yet. Deception has the same tie problem the owner already ruled on for Pursuit (row 70: rule text "more", Kirk example "3 to see past").
5. **Creature rows that say "automatic" can't be automatic as written.** Machine (156) and Night Vision (159) need the app to know a roll resists heat or cold, or that a trait means darkness; nothing tags that. Sturdy (161) shares its name with the Tellarite species ability (species_core.json:164), and it only stops being KNOCKED prone. Threat Gesture (162) leaves out the result: everyone who ties or fails is knocked prone.

Also worth knowing:
- Row 83 (Sprint) is listed with the zone-tracker rows, but it has a build decision now, and the decision is phone-only (standard 3 needs the GM screen too).
- Row 106 (station seats): Override (p. 300) lets someone use a taken station at +1 Difficulty, so "blocked" is wrong. The app also has no Communications or Navigator station, which rows 105, 113, 115 and 117 assume.
- Row 90 (Ready): "shown on board and phones" would show an NPC's held trigger to players (rule 2).

Questions for the owner (plain words):
- **Q1 (row 93):** In ship combat, can Threat pay for an extra minor action? (a) No, as pp. 260, 288 and 293 say (recommended: one rule everywhere). (b) Yes in ship combat only, as p. 298 still says.
- **Q2 (row 93):** Can Threat pay for Direct's 1 Momentum? (a) No: the book never calls it Immediate (strict, recommended). (b) Yes, as the app does now.
- **Q3 (row 70):** A lie: does the target need MORE successes than the liar to see through it (rule text, p. 280), or the same number (Kirk example, p. 281)? (a) More, like your Pursuit ruling (recommended for consistency). (b) Same number, like other opposed tasks.
- **Q4 (row 106):** Bridge layout default for a new ship: (a) the five stations the app has now (Command, Helm, Operations, Sensors, Tactical), and the group adds or merges; (b) all seven positions as separate stations; (c) by era (22nd/23rd century: separate Comms and Navigator; 24th: Helm and Navigator merged as Conn). And when two positions share one station, does a 4+ rating still give the second seat? The book doesn't say.

## Row 93: every spend the app offers, with its book label

Labels: I = Immediate (Threat may pay), R = Repeatable, none = once per turn, Momentum only. "Follows" = does the app obey the label.

| Spend | Book label (page) | Where in the app | Follows? |
|---|---|---|---|
| Buy d20s | I, R (pp. 260, 293) | GM roller (roller.js:51, 314-315); phone roll (player.js:600, 679); opposed resister's dice (opposed.js:94-103) | Yes: Momentum first, then Threat; NPCs pay Threat |
| Buy d20s, from the pool dialogs | I, R | GM Momentum dialog (push.js:358-373); phone pool sheet has no button | Partly: Momentum only here, no Threat option. Minor (the roller is the real path) |
| Keep the initiative | I (pp. 260, 277, 293) | GM turn bar (play.js:407-470) | Yes: 2 Momentum or 2 Threat; not twice before the other side acts. Small gap: can't split 1 Momentum + 1 Threat (p. 325 allows "some or all") |
| Keep the initiative, from the pool dialogs | I | GM Momentum dialog; phone pool sheet (player.js:1814-1852) | Partly: Momentum only, and it only logs; it doesn't hand over the turn |
| Second major action (Swift Action) | none (pp. 260, 289, 293, 298) | GM roller (roller.js:283-289, 314-315, 329); phone (player.js:606, 678-680) | **No: Threat can cover it.** Once a round is enforced (rules.js:1046-1048) |
| Direct, 1 Momentum | none: an action cost, not a listed spend (pp. 289, 301) | GM roller (roller.js:288) | **Unclear: Threat can cover it.** Q2 |
| Extra minor action | none (pp. 260, 288, 293); **I on p. 298** | No real purchase; only rows in the GM and phone pool dialogs (Momentum only). Text: conflict.json:70 says Immediate (out of date for p. 288); starships.json:249 says Immediate (matches p. 298); rules.js:1045 comment says Immediate | Q1. Fix the conflict.json text either way |
| Extra assistant | 1 Momentum or 1 Threat (p. 255) | GM roller (roller.js:313-315) | Yes |
| Create a Trait / Alter Trait | none (pp. 260, 293) | GM and phone pool dialogs: logs only, makes no trait | Yes on payment; row 94 adds the trait |
| Obtain Information | R (pp. 260, 293) | GM and phone pool dialogs: 1 per tap | Yes. Mental Repository makes it I (talentfx.js:122, reminder only) |
| Reduce Time | none (p. 260) | Pool dialogs | Yes |
| Added Severity | R, max +2 (pp. 292, 293) | GM attack box (attack.js:300-345); phone (player.js:905-912) | Yes. Small gap: only the roll's Momentum, not the group pool (p. 261 lets the pool add after a success) |
| Disarm | none, 1 or 2 (p. 293) | attack.js:12-27, 323 | Yes |
| Counterattack | 2 (p. 290) | attack.js:421-490 | Yes |
| Recover Stress | R, max 3 a task (p. 278) | GM (positions.js:172-234); phone (player.js:1040-1055) | Yes. Same small pool gap as Added Severity |
| Added Damage (ships) | R (p. 307) | shipfire.js:650-656; phone player.js:966-972 | Yes |
| Devastating Attack | none (p. 307); Spread makes it 1, R (p. 227) | shipfire.js:657-663 | Yes: one, or up to 5 with Spread |
| Persistent, Area (ship qualities) | pp. 226-227 | shipfire.js:664-673 | Not checked against the book |
| Regenerate Shields bonus | +2 per 1 Momentum, R (p. 303) | stations.js:340-354 | Yes |
| Defensive Fire counterattack | 2 (p. 305) | shipfire.js:620-626, 707-730 | Yes |
| Piercing Salvo (talent) | 2, I | shipfire.js:66, 78 | Yes: Threat may pay |
| Social severity | +1 per 2 Momentum, R (p. 280) | resist dialog (sheets.js:96-101) | Yes, but it only counts; it doesn't take the Momentum from the pool |
| Extended task progress / consequence Threat | 2 a box, R; Threat 1 to 3 (pp. 271, 331) | tracker.js:243-290 | Yes |
| Timed challenge: save time | 2 Momentum after success, or 2 Threat after failure (p. 269) | tracker.js:37-38, 318-320 | Yes (p. 269 not re-read) |
| Difficult terrain | I (pp. 287, 297) | Not built (zone tracker later). The zone tracker must let Threat pay; hazardous ship terrain spends that Threat at once on the ship (p. 297) | n/a |
| Gear Opportunity | I (gear.json text) | Text only | n/a |
| NPC spends | Threat as Momentum; Personal Threat first (pp. 326, 347) | rules.js:1176-1180 npcSpend | Yes |
| GM Threat spends | pp. 277, 326-328, 347, 296 | push.js:330-401 | Mostly. Reversal button wrong (row 129). "1 per character" and "2 per trait" rows have no count box |

## Row 106: what station seats need (p. 194 read)

p. 194 says only that the group decides the bridge: which stations exist and which positions share one. p. 186 has more, and p. 299 says it is the basis. The feature would need:
1. **A bridge layout per players' ship**, set by the group: a list of stations, each holding one or more of the 7 positions (Command, Communications, Helm, Navigator, Operations, Sensors, Tactical). p. 299's own example is Helm + Navigator as one Conn station. p. 188 says Ops can include comms and sensors. NPC ships have no stations (p. 296), so this is for players' ships only.
2. **Seats**: 1 per station, plus a second seat at Command, Operations, Sensors or Tactical if the ship's Command, Engineering, Science or Security is 4+ (pp. 301, 303, 304, 305). Merged stations: the book doesn't say (Q4).
3. **Places off the bridge**: Main Engineering (Ops actions can be taken there, p. 303) and "elsewhere" (Change Position arrives next turn, p. 300).
4. **Override** (p. 300): a major action from another position (not Command) at +1 Difficulty. So a taken station isn't fully closed, and the station dialog would offer Override.
5. **Who may act**: one station per character per turn; no acting from a station someone else holds (p. 299). Direct picks an ally on the bridge (p. 301).
6. **Station bonuses that could ride along later**: Comms -1 on communications tasks, Science -1, Main Engineering -1 (pp. 187-188), and multi-role consoles set up by a trait (p. 188).
7. **App gap**: stations.js has no Communications or Navigator station (stations.js `st` values: Anyone, Command, Helm, Operations, Sensors, Tactical). The comms actions (Damage Control, Transport) sit under Operations.

## Row 129: hazard prices (pp. 327-328)

Personal: an Injury of severity 1 costs 2 Threat; each +1 severity +2; the whole zone doubles the total (immediate hazards only, applied last); more than one zone +3 (lingering only); sparing adversaries +3 (area or lingering only).
Starship: 3 damage costs 2; each +1 damage +1; the whole zone doubles the total (immediate only, last); Persistent +3; Piercing +2; more than one zone +3 (lingering only); sparing adversaries +3 (area or lingering only).
Also: a hazard that is easier to avoid costs less, at least 1 (no number given). A lingering hazard is paid when the players first notice it, and harms everyone in the zone at the start of each round. data/gm.json:346 already has all of this, correctly.

## Zone-tracker rows (78-84, 96-98, 124, 152, 154)

Nothing in them needs building now, **except row 83**: it has a build decision (a Sprint roll), and that roll needs no zones. When the zone tracker comes, note: terrain costs are Immediate, so Threat may pay (pp. 287, 297); traits can cut a cost by 1 (p. 287); a flying creature in gravity must move each turn or fall (p. 351).

## Rows

| Row | Rule | Verdict | Book (page, own words) | App now (file:line) | Note / correction | Size |
|---|---|---|---|---|---|---|
| 64 | Other Stress sources | OK | p. 277: heat, cold, thin air, hunger, poison, radiation and so on can cause Stress, at the GM's call. No amounts given. | No group Stress button. Resist dialog has the overflow logic (rules.js:1211-1216) | Build must handle: past the maximum, fill the track and give a complication (p. 277). A Fatigued character can't take more Stress (p. 278), so they get the complication; don't reuse resistStress as is, it refuses Fatigued characters. NPCs and supporting characters without a track: skip and say so. Could share code with row 129's hazards | small |
| 65 | Social conflict is a request | OK | p. 279: the other side yields (no roll) or resists | Step sheet exists (sheetdata.js:127-170) | Reason true | - |
| 66 | Resisted request not repeated | OK | p. 279 | text | - | - |
| 67 | Break goals into small requests | OK | p. 279 | text | - | - |
| 68 | Resisting is an opposed task | FIX | p. 280: the asker rolls first and sets the Difficulty; the resister rolls next. If the asker wins: give in, or resist by taking Stress equal to the asker's successes, +1 per 2 Momentum (R). If the resister wins: refused, nothing else | Partly built: opposed box (opposed.js), resist dialog with severity, lies and evidence (sheets.js:92-140; rules.js:1203-1208). Asker's Momentum on a resister's failure: oppBox (opposed.js:144-156) | Corrected wording: "...opens the roller with the ASKER in the opposed box (rolls first) and the RESISTER as the roller; relabel the box ('The asker rolls first'). When the resister fails, the asker's Momentum (1 per success short, p. 256) feeds the +1 severity per 2 Momentum; then Give in / Resist with X Stress, or X Threat for a Notable or Major NPC." Phone gap: a phone player who ASKS must roll first, which Call for a roll can't do yet (standard 3) | medium |
| 69 | Scale negotiation with challenges | OK | p. 280 | Challenges and tracks exist (tracker.js:15-75) | Reason true | - |
| 70 | Deception opposed task | ASK | p. 280: the liar rolls first; the target sees through it if they score MORE. p. 281 Kirk example: the Romulans "must roll 3" against 3. A lie that works makes a trait; each working lie adds +1 severity and +1 to the liar's complication range; a lie found out loses the trait and gives a complication | Range hint only (sheets.js:101); lieRange (rules.js:1208) | Q3 (tie). Decision also misses: the lie becomes a trait; +1 complication range per lie for the liar | small (part of 68) |
| 71 | Complications while lying expose flaws | OK | p. 281 | text | - | - |
| 72 | Evidence traits ease Persuasion | FIX | p. 281: each accepted piece is a trait that makes the Persuade task possible or 1 easier; p. 282: each also adds 1 to severity | Resist dialog already counts evidence for severity (sheets.js:100, 112) | With the asker rolling first (row 68), "1 easier for the asker" means the Difficulty the asker SETS goes up by 1 (a factor in their favour, oppSet rules.js:1055). Corrected: "each accepted piece adds 1 to the Difficulty the asker sets and 1 to the severity". Note: the Nuria example (p. 282) has the other roll order; the book mixes them | small |
| 73 | Deceiving player characters | FIX | p. 282: two ways. Play it straight (offer Determination through a value), or keep lies secret and let players ask to check; if they check too often, each check adds 1 Threat | Not built | Add: a "+1 Threat for this check" option (GM's call). The secret lie must stay out of publicView (rule 2) | small |
| 74 | Intimidation | OK | p. 282: opposed; easier from a position of strength; success leaves a fear trait; failure makes later threats this scene harder; it breeds hostile tension traits | Not built | Also: block targets with Immune to Fear (p. 351; npcgen.js:411), and show Dauntless (talentfx.js:26) | small |
| 75 | Negotiation offer trait | OK | p. 283: offer = trait + cost complication; each new offer is a change of circumstances; no roll by itself | Not built | - | small |
| 76 | Negotiation drawbacks | OK | p. 283 | text | - | - |
| 77 | Social conflict in combat | OK | p. 283 | text | Reason relies on row 68 being built | - |
| 78 | Battlefield zones | OK | p. 284 | text | Zone tracker later | - |
| 79 | Zones carry terrain effects | OK | p. 285 | text; scene traits work in the roller (roller.js:46-48) | - | - |
| 80 | Difficult terrain | OK | pp. 286-287: leaving difficult terrain or crossing an obstacle costs 1 to 3 Momentum, Immediate | text | Zone tracker must allow Threat (Immediate) | - |
| 81 | Communication by distance | OK | p. 286 | text | - | - |
| 82 | Other senses by distance | OK | p. 286 | text | - | - |
| 83 | Sprint task generates Momentum | FIX | p. 287: Difficulty 0 Fitness + Security; p. 289: Difficulty 0 Fitness + Conn; successes become Momentum for terrain; move 2 zones | Not built (only text: conflict.json:45-47) | Corrected: "a Sprint roll on the phone AND in the GM roller (for a player with no phone)". Not zone-dependent, so it can be built now | small |
| 84 | Traits reduce terrain cost | OK | p. 287 | text | - | - |
| 85 | Falling | OK | p. 287 | text | - | - |
| 86 | Interactive objects | OK | p. 288 | text | - | - |
| 87 | Draw Item | OK | p. 288 | text | - | - |
| 88 | Interact | OK | p. 288 | text | - | - |
| 89 | Stand / Drop Prone | OK | p. 288 | Prone built (positions.js:42, 69-72) | Reason true | - |
| 90 | Ready | FIX | p. 289: choose a major action and a trigger; it interrupts when the trigger happens; lost if not used by your next turn | Not built | Corrected: "shown on the GM screen; on phones only for the players' side". An NPC's trigger is GM information (rule 2). Also works for ship Ready (row 111) | small |
| 91 | Injury complications | OK | p. 292: minor injuries are complications; no Defeat, not counted in the Injury total; treated as severity 1; a complication can add 1 severity to an existing Injury or minor injury | Not built | Minor injuries must be left out of the counts in roster.js:449, 565 (Defeat, Massive) | small |
| 92 | Several Injuries: extended task | OK | p. 293: treat all at once as a challenge or an extended task, track 3 x Injuries, GM's choice | Not built | Count real Injuries only, not minor ones (row 91) | small |
| 93 | Immediate / Repeatable / once per turn | ASK | pp. 260, 293: I = any time in your turn, Threat may pay; R = as often as you can pay; others once per turn | See the spend table above | Q1, Q2. Gaps to fix regardless: second major action payable by Threat (roller.js, player.js); conflict.json:70 text; Reversal button; pool not offered for Added Severity and Recover Stress | medium |
| 94 | Alter Trait: 2 Momentum | FIX | p. 293: 2 Momentum, once per turn; create, change or remove a scene trait tied to the task. p. 260 adds potency | GM Momentum dialog row only logs (push.js:358-373) | Add the same form on the GM screen (standard 3), e.g. in the roll result. Include "change potency". Fellowship Specialty makes it 1 (talentfx.js:141) | small |
| 95 | Obtain Information: 1 Momentum | FIX | pp. 260, 293: 1 per question, R; tied to the task; truthful but maybe incomplete; if they couldn't know, say so and refund | Pool rows only | Add a "They can't know: refund 1" button on the GM side. Mental Repository makes it Immediate (talentfx.js:122) | small |
| 96 | Starship zones | OK | p. 294 | text | - | - |
| 97 | Starship zone terrain | OK | pp. 295, 297 | text | - | - |
| 98 | Starship distances | OK | p. 295 | Fire warns for Close-range weapons (shipfire.js:325) | Example true | - |
| 99 | Communication instant | OK | p. 295 | text | - | - |
| 100 | Pursuit | OK | p. 295: each pursuer goes to warp and needs more successes; p. 296 example says "at least" | Warp exists (stations.js:54-55) | Ruling noted. A players' ship pursuing needs Reserve Power and Prepare; an NPC ship has no Reserve Power (p. 296; the app already skips it, stations.js:147, 279) but its Engines task counts toward the one-task-per-system limit | small |
| 101 | Warp may Succeed at Cost | OK | p. 296: on a failure, stay put, or move and take a complication | Regain Power's button to copy: stations.js:333-334 | - | tiny |
| 102 | Helm controls movement | OK | p. 296 | text | - | - |
| 103 | Talking is free | OK | p. 298 | text | - | - |
| 104 | Scale 7+ adversaries | OK | p. 298: all its turns; as many as the players took (extra turns become dice, 1 for 1, as assists); or as many as the GM wants | Turns follow Scale (shipfire.js:569-576) | Build must say how spare dice are spread over the ship's rolls and whether the 5-dice limit (p. 257) applies (they act as assists, so probably not) | small |
| 105 | Bridge positions | FIX | p. 299: seven positions | Station dialog has five plus "Anyone" (stations.js) | Text stays, but the reason is partly false: no Communications or Navigator station | - |
| 106 | Merged stations, second seat | FIX | pp. 194, 186-188, 299-305 (see section above) | Not built | Corrected: "a taken station can still be used through Override at +1 Difficulty (p. 300)"; layout per ship; Q4 | large |
| 107 | Change Position | OK | p. 300 | Not built | Part of 106 | - |
| 108 | Interact | OK | p. 300 | text | - | - |
| 109 | Prepare | OK | p. 302: Warp needs Reserve Power and a Prepare minor action | Warp text only (stations.js:55); weapons do block (shipfire.js:327, 350) | Prepare must be in the same turn; clear it at the turn's end | tiny |
| 110 | Restore | OK | p. 300 | text | - | - |
| 111 | Ready (ship) | OK | p. 300 | - | Covered by 90 | - |
| 112 | Second command seat | OK | p. 301: Command 4+; the XO can't contradict the captain | - | Covered by 106 | - |
| 113 | Create Trait from command | OK | p. 300: Create Trait is a standard action at every station, Difficulty 2, pair by what you do; p. 301 Command usually Control, Insight or Reason + Command | No Create Trait action anywhere (grep) | Needs Communications and Navigator stations added (rows 115, 117) | medium |
| 114 | Free comms actions | OK | p. 301 | text | - | - |
| 115 | Interference and jamming | OK | p. 301 | - | Needs a Communications station | - |
| 116 | Create Trait from helm | OK | p. 302 | - | - | - |
| 117 | Navigator assists helm | OK | p. 303 | Roller assist exists | Needs a Navigator station | - |
| 118 | Operations Create Trait | OK | p. 303 | - | - | - |
| 119 | Second sensor seat | OK | p. 304: Science 4+ | - | Covered by 106 | - |
| 120 | Create Trait from sensors | OK | p. 304 | - | - | - |
| 121 | Second tactical seat | OK | p. 305: Security 4+ | - | Covered by 106 | - |
| 122 | Create Trait from tactical | OK | p. 305 | - | - | - |
| 123 | Other Momentum uses | OK | p. 307 | text | - | - |
| 124 | Cover and concealment in space | OK | p. 308 | text | - | - |
| 125 | Scene flow | OK | pp. 316-318 (light check) | text | - | - |
| 126 | Five scene questions | OK | p. 317 (not checked in detail) | text | - | - |
| 127 | No Threat for scene setup | OK | p. 317 | text | - | - |
| 128 | Scene framing | OK | p. 318 | text | - | - |
| 129 | Reversal can end a scene | FIX | p. 318: Reversal can end a scene early, rarely. pp. 327-328: Reveal 4; Reversal 2 per PC in the scene, once an adventure, ends the scene, can't harm PCs directly; Divide = PCs in the larger part; hazard prices above | Already listed in the Threat dialog (push.js:330-334, 358-373; gm.json:284, 346). Reveal's "Spend 4" works | Corrected: "fix the Threat dialog: Reversal = 2 x PCs in the scene (button wrong now, push.js:362), once per adventure, then End scene; a count for Divide; a hazard cost builder from gm.json:346 (prices already right)" | small |
| 130 | Basic tasks Difficulty 1 or 2 | OK | p. 319 | text | Row 52 not checked | - |
| 131 | Avoid Difficulty 4-5 opening | OK | p. 320 | text | - | - |
| 132 | Traits help and hinder | OK | p. 320 | Roller: no effect / harder / easier, times potency (roller.js:46-48, 230-235) | Reason true | - |
| 133 | Risks, costs, consequences | OK | p. 320 | text | - | - |
| 134 | Trait effects | OK | p. 321: easier, harder (or needs a roll), possible, impossible; also damage, Protection, Resistance, complication range, consequences; potency multiplies | Roller has easier/harder only | Call for a roll has no trait list (push.js), so phone rolls get none of this: put the same choices in Call for a roll (standard 3). Multiply range by potency | small |
| 135 | Other trait effects | FIX | p. 321 | - | "Covered by 134" is only partly true: 134 has no damage, Protection or Resistance choice. Add them, or say they stay manual | tiny |
| 136 | "Because of X" sentence | OK | p. 321 | text | - | - |
| 137 | Review PC values | OK | p. 322 | text | - | - |
| 138 | Threat is how the GM influences scenes | BUILT | p. 324 | npcSpend (rules.js:1176-1180) | True | - |
| 139 | Foreshadow Threat | OK | p. 324 | text | - | - |
| 140 | Dithering adds 2 Threat | OK | p. 325: warn first, then +2 | Threat +/- (template.html:716) | Reason true | - |
| 141 | Environmental actions | OK | p. 328: a turn for the environment; example +2 Threat a round | Threat buttons; Menacing automatic (npcrules.js:4-16) | Reason true | - |
| 142 | Buy off NPC complication | BUILT | p. 326: 2 Threat | roller.js:787-795 | True | - |
| 143 | When to use extended task | OK | p. 329 | text | - | - |
| 144 | Failed social task blocks retry | OK | p. 330 | text | - | - |
| 145 | Worsening conditions | OK | p. 331 | Consequence tracks exist (tracker.js:13, 243-265) | Reason true | - |
| 146 | Use consequences sparingly | OK | pp. 331-332 | text | - | - |
| 147 | Non-key challenge tasks | OK | p. 332: non-key tasks make or remove a trait; key tasks can be extended; linear and gated; pairing an extended task with a consequence | Challenge with linear order, time limit, group rule exists (tracker.js:15-75) | Linear is built; gating is new | medium |
| 148 | Key tasks can be extended | OK | p. 332 | - | Covered by 147 | - |
| 149 | NPCs have no Determination | BUILT | p. 346: none; values cost or add 3 Threat instead | Determination only on PCs (roster.js:139) | True | - |
| 150 | Changing allegiance | OK | p. 347 | Ally toggle (roster.js:122, 285) | - | - |
| 151 | Amphibious | OK | p. 350 | text | - | - |
| 152 | Aquatic | OK | p. 350 | text | - | - |
| 153 | Coordination | OK | p. 350 | text | - | - |
| 154 | Flight | OK | p. 351 | text | Zone tracker later | - |
| 155 | Formless | OK | p. 351 | text | - | - |
| 156 | Machine | FIX | p. 352: tasks to resist heat or cold are 2 easier (book says "cost", a misprint, noted in gm.json); immune to suffocation, vacuum, starvation, thirst | Not in npcRules (rules.js:1112-1148) | Not automatic: nothing tells the app a roll resists heat or cold. Corrected: "a tick in the roll dialog for Machine NPCs: resisting heat or cold, -2". Add vacuum, starvation, thirst | tiny |
| 157 | Mimicry | OK | p. 352 | text | - | - |
| 158 | Multidimensional | OK | p. 352 | text | - | - |
| 159 | Night Vision | FIX | p. 352: darkness and poor-light traits don't affect it | Not built | The app can't tell which traits mean darkness. Corrected: "the GM marks a trait as darkness once; that trait starts at No effect in its rolls" | small |
| 160 | Sense Spectrum | OK | p. 352 | text | - | - |
| 161 | Sturdy | FIX | p. 352: can't be KNOCKED prone | Not built; no effect knocks anyone prone yet | It may still drop prone itself. Corrected: "anything that knocks prone (Threat Gesture, row 162) skips it". Key it on creatures only: the Tellarite ability is also "Sturdy" (species_core.json:164) | tiny |
| 162 | Threat Gesture | FIX | p. 352: once an encounter, opposed, Presence + Command or Security; each character who ties or fails is knocked prone | Not built (2 homemade creatures have it: npcs_homemade2.json:2161, 2323) | Corrected: "...opens the roll for the creature, then each target rolls against it; a tie or less sets them prone (not a Sturdy one)". Note the tie goes against the target, unlike other opposed tasks | small |
| 163 | Tool User | OK | p. 352 | text | - | - |
| 164 | Toxic, Poisonous, Venomous | OK | p. 352 | text | - | - |
| 165 | Creature qualities | BUILT | p. 352: use the p. 241 list | Creature attacks use the same wQual (attack.js:9); data has them (npcs.json) | True | - |

## Not checked
- p. 241, 226-227 (weapon qualities) and p. 269 (timed challenges): used as stated, not re-read.
- Rows 23, 27, 47, 52 (outside this range), referred to by decisions here.
- Talent spends one by one (More Power!, Secondary Reactors and others).
- Nothing was run: no build, no tests.
