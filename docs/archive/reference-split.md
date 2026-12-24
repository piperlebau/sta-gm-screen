# Reference rows split: built, and text by decision

Split 2026-12-04 from docs/reference-sort.md and docs/reference-check.md. **Built**: the app already does it (evidence named). **Text by decision**: nothing was built; the rule is shown in our own words with its page, and that is the final form only if the owner approves. Not done until then, and until the 34 copied sentences in the data files are reworded (rule 1). The sort was by a helper, spot-checked (about 20 rows), not checked row by row. Multi-Discipline (line 415) is in neither: it waits for a second role in the builder.

## Built (69)

| Line | Rule | Page | Evidence |
|---|---|---|---|
| 117 | Andorian Intense: bonus Momentum per Threat-bought d20 | 100 | talentfx.js TALENT_FX "Intense" (sp Andorian; bought-with-Threat dice, reminder on success of the bonus Momentum per die, can't be saved) |
| 124 | Human Faith of the Heart | 107 | play.js valueDlg: "Faith of the Heart" tick box (faithOf, TALENT_MOMENTS "value") adds 1 Momentum to the pool and logs it; CHANGELOG "Batch 2" |
| 127 | Romulan Paranoia | 110 | talentfx.js TALENT_MOMENTS "Paranoia" (Romulan, moment "first"): reminder at initiative (play.js roundStartLines) and in the Threat spend dialog (push.js spendTalentNote) |
| 129 | Trill Patient | 112 | talentfx.js TALENT_FX "Patient" (sp Trill; Momentum-bought dice, bonus Momentum reminder on success) |
| 219 | Derived Reputation 3 | n/a | builder.js ~1460 sets reputation "3" for every new main character; rules.js repOf defaults to 3; roller.js uses it |
| 332 | Close-Knit Crew: +1 Momentum at scene start | 149 | talentfx.js TALENT_MOMENTS "Close-Knit Crew": roster.js startTalents / scene-start note says add 1 when the pool holds fewer than the holders (a reminder, not a button) |
| 334 | Constant Presence: no Crew Support, +1 Determination | 149 | support.js backCost (Constant Presence: no Crew Support to bring them back) and the Determination line in the back dialog and log |
| 339 | Gut Feeling: GM pays 2 more Threat | 149 | talentfx.js TALENT_MOMENTS "Gut Feeling" (moment "reinf"): reminder in the Threat spend dialog (push.js spendTalentNote); CHANGELOG "Batch 2" |
| 341 | No Hesitation: 1 Threat for first turn | 150 | talentfx.js TALENT_MOMENTS "No Hesitation" (moment "round"): reminder at round start (play.js roundStartLines); a reminder only, no Threat button (the owner chose reminders) |
| 384 | Kolinahr: Mental Discipline 1 Stress | 154 | rules.js SHRUG emotion and shrugCost (1 Stress with Kolinahr); "Resist an emotion (1 Stress)" button on the GM card and phone (roster.js, player.js, play.js shrugApply); CHANGELOG "Resist an emotion and Shrug off a toxin" |
| 459 | Saboteur: Engineering for personal attacks | 161 | talentfx.js reminder |
| 465 | Ambush Tactics: Severity +2 | 161 | talentfx.js TALENT_FX "Ambush Tactics": tick adds Severity +2 (fx sev) on attacks |
| 468 | Crisis Management: Direct costs no Momentum | 161 | rules.js directCost (Crisis Management makes Direct cost 0); roller.js Direct line says "no cost (Crisis Management)" |
| 472 | Interrogation: free question | 162 | talentfx.js TALENT_FX "Interrogation": reminder of the free question on a coercion success |
| 480 | Steady Hands: Aim +1 Severity | 162 | talentfx.js TALENT_FX "Steady Hands": tick adds Severity +1 on ranged attacks (the Aim position is separate, positions.js) |
| 486 | Baffling Briefing: Science for Command | 162 | talentfx.js TALENT_FX "Baffling Briefing": reminder to swap in Science for Command |
| 511 | Doctor's Orders: Medicine for Command | 164 | talentfx.js TALENT_FX "Doctor's Orders": reminder to swap in Medicine for Command |
| 528 | Brak'lul: First Aid re-roll | 108 | sheetview.js brakNote: note beside Defeated and Dying on the sheet, card and phone; HANDOFF "Rulings" (a note, not a roller row) |
| 529 | Mental Discipline: 2 Stress avoids emotion | 113 | rules.js SHRUG emotion (2 Stress, 1 with Kolinahr) and emotionPotency (Fatigued raises emotional traits); buttons in roster.js and player.js |
| 530 | Superior Metabolism | 102 | rules.js SHRUG toxin; play.js shrugApply "Shrug off a toxin" dialog (Stress 1 to 5); CHANGELOG "Resist an emotion and Shrug off a toxin" |
| 727 | Saucer Separation halved systems | 196 | rules.js sepSection and stations.js "Emergency saucer separation" (halved systems, Scale -1, a new card for the other section); CHANGELOG "Saucer separation and reconnection" |
| 728 | Saucer Separation and Reconnect | 196 | stations.js "Saucer separation" (Control + Conn, Difficulty 3, assisted by Structure + Engineering) and "Reconnect the saucer" (rules.js sepRejoin); CHANGELOG "Saucer separation and reconnection" |
| 778 | Backup EPS Conduits | 219 | ships.js shaken handling rolls the d20 against Structure (powerSaved in rules.js); CHANGELOG "Batch 3" |
| 799 | Improved Damage Control | 223 | stations.js shipActBox: reminder to re-roll one d20 on patching and Impact +1 in an extended repair; CHANGELOG "Batch 3" |
| 802 | Improved Power Systems | 223 | rules.js regainDiff (Difficulty 1 lower, minimum 1) used by stations.js Regain Power; the 1 Momentum ignore-complications reminder in shipActBox; CHANGELOG "Batch 3" |
| 805 | Improved Shield Recharge | 224 | rules.js regenAmount (Engineering +1, +3 per Momentum) and stations.js shipActResult (Improved Shield Recharge); CHANGELOG "Batch 3" |
| 806 | Improved Warp Drive | 224 | stations.js shipActRoll rolls the d20 against Engines when going to warp and keeps Reserve Power on success (rules.js powerSaved); CHANGELOG "Batch 3" |
| 813 | Secondary Reactors | 225 | stations.js Reroute Power row: "Secondary Reactors: 2 Momentum to keep Reserve Power" tick box, once a scene (c.secUsed) |
| 849 | Escaping tractor beam: four escape rolls | 231 | stations.js four "Break free" actions (Operations, Tactical, Sensors, Helm) at Difficulty equal to the holding beam's Strength, offered only while held; CHANGELOG "The small rules from the review list" |
| 907 | Escalation cost of aggressive items | 239 | attack.js atkEsc / escPay and rules.js gearEsc: a character obtaining a weapon adds its Escalation as Threat, once per kind (c.drawn); CHANGELOG "Batch 6" |
| 920 | Accurate: re-roll two dice after Aim | 241 | positions.js and rules.js aimRerolls: Accurate lets Aim re-roll two dice (Inaccurate none); the phone does the same (player.js) |
| 927 | Inaccurate: no Aim benefit | 242 | positions.js aimNote and rules.js aimReroll: an Inaccurate weapon gains nothing from Aim (GM roller and phone, player.js) |
| 1034 | Swift Action: 2 Momentum, extra major action | 260 | roller.js rollExtra and rules.js EXTRA_MAJOR / extraMajorUsed: "A second major action this turn" tick, 2 Momentum, +1 Difficulty, once a round (GM roller and phone); CHANGELOG "Batch 2" |
| 1140 | NPCs go first for 1 Threat | 277 | push.js spend dialog lists "NPC acts first in a conflict: 1" from data/gm.json with a Spend button |
| 1155 | Fatigued recovers only by rest | 278 | rules.js recoverOk: a Fatigued character cannot clear their own Stress with Momentum; Rest (positions.js restDlg) is the other way; CHANGELOG "Batch 2" |
| 1156 | Recover Stress with Momentum, max 3 | 278 | positions.js recoverBox and rules.js RECOVER (2 Momentum each, 3 at most per task, to self or ally; phone too, playerRecover); CHANGELOG "Batch 2" |
| 1157 | Rest: breather 4, break 8, sleep all | 278 | positions.js restDlg and rules.js REST (breather 4, break 8, sleep all; amount can be changed; everyone here option); CHANGELOG "Batch 2" |
| 1171 | Asker adds Stress per 2 Momentum | 280 | rules.js socialSeverity (+1 severity per 2 Momentum) and sheets.js resistDlg "Resist with Stress"; CHANGELOG "Batch 6" |
| 1172 | Resister wins, request refused | 280 | opposed.js (the resister's roll sets the Difficulty; a failure waits) |
| 1180 | Lies add to severity and complication range | 281 | rules.js socialSeverity counts each lie that worked, read as +1 severity (HANDOFF "Resisting a request" ruling); the dialog reminds that each lie widens the liar's complication range |
| 1183 | Evidence adds to severity | 282 | rules.js socialSeverity counts each piece of evidence accepted; CHANGELOG "Batch 6" |
| 1200 | Reach: non-melee tasks +1 Difficulty | 286 | rules.js reachDiff and roller.js rollSetup: within Reach of an enemy adds +1 Difficulty to any task but a melee attack (GM roller and phone); CHANGELOG "Batch 2" |
| 1218 | Prone effects | 288 | rules.js attackStance and positions.js: Prone chip; +1 Difficulty from Medium range or further, 2 bonus Momentum up close, +1 Protection in cover (attack dialog "From Medium range or further" tick); CHANGELOG "Batch 2" |
| 1234 | One major action per turn, max two per round | 289 | roller.js rollExtra, rules.js EXTRA_MAJOR and extraMajorUsed: a second major action once a round costs 2 Momentum and +1 Difficulty; the roller says two is the most; CHANGELOG "Batch 2" |
| 1235 | Second major action from being Direct target | 289 | Direct, roller.js and rules.js directCost (batch 2) |
| 1239 | Direct: spend 1 Momentum, ally acts | 289 | roller.js rollDirector / rules.js directCost: Direct spends 1 Momentum (0 with Crisis Management), the leader assists with Control + Command, uses the leader's turn; HANDOFF "Direct" ruling |
| 1241 | Guard: Insight + Security, +1 Difficulty to attackers | 289 | positions.js posDlg "Roll Guard" (Insight + Security, Difficulty 0 or 1 for an ally) and rules.js attackStance: attacks on a guarded character are +1 Difficulty; CHANGELOG "Batch 2" |
| 1293 | Extra Major Action: 2 Momentum, +1 Difficulty | 293 | roller.js rollExtra: second major action, 2 Momentum, +1 Difficulty (same as line 1234); CHANGELOG "Batch 2" |
| 1340 | Second major action by Direct or 2 Momentum | 298 | roller.js rollExtra: Direct or 2 Momentum with +1 Difficulty, never both, two at most per round (extraMajorUsed); station rolls go through the same roller |
| 1367 | Direct: 1 Momentum, ally acts | 301 | roller.js rollDirector / rules.js directCost: Direct spends 1 Momentum and adds the leader's Control + Command assist (same as line 1239) |
| 1394 | Reroute Power bonus for next action | 303 | rules.js rerouteOn / rerouteUse and roller.js: the ship's assist die counts as 1 and complications count double, used up with the roll; CHANGELOG "Reroute Power in line with the book" |
| 1414 | Prepare: shields up/down, arm weapons | 305 | stations.js "Prepare: shields" and "Prepare: weapons" (c.shieldsDown, c.disarmed); shipfire.js refuses to fire while disarmed; CHANGELOG "Batch 3" |
| 1471 | Stabilize the Reactor extended task | 311 | stations.js core stab: "Start Stabilize the reactor" as an extended task, Progress equal to Engines, Difficulty 3; CHANGELOG "Batch 3" |
| 1472 | Eject the Reactor | 311 | stations.js, the warp core breach dialog |
| 1473 | Abandon ship | 311 | stations.js Emergency manoeuvres (c.abandon) |
| 1589 | Menacing NPCs add Threat on appearing | 325 | npcrules.js npcArrivals: Menacing X adds X Threat when the NPC enters the active scene (not while hidden); CHANGELOG "Batch 6", HANDOFF "Menacing" ruling |
| 1688 | NPC value against them: +3 Personal Threat | 346 | npcrules.js NPC values dialog: "It works against them" adds 3 Personal Threat; CHANGELOG "Batch 6" |
| 1689 | NPC value helping: spend 3 Threat | 346 | npcrules.js NPC values dialog: spends 3 Threat (Personal first) for one of Determination's benefits; CHANGELOG "Batch 6" |
| 1701 | Ally NPC uses group Momentum | 347 | roster.js Ally/Adversary button (c.ally, crewSide): an ally uses group Momentum and adds Threat; CHANGELOG "Batch 6", HANDOFF "Allies" ruling |
| 1741 | Fast Recovery | 350 | npcrules.js fastRecDlg (batch 6) |
| 1744 | Hyper-Agile: ranged +1 Difficulty | 351 | rules.js attackStance and npcRules hyperAgile: ranged attacks against it are +1 Difficulty (GM attacks only, not phone attacks); CHANGELOG "The small rules from the review list" |
| 1746 | Incorporeal: +3 Protection | 351 | rules.js creatureProt (Incorporeal +3 Protection) used by roster.js protOf; CHANGELOG "The small rules from the review list" |
| 1747 | Initiative X | 351 | rules.js npcRules initiative and play.js: X turns a round, the row says "turns 1 of 2"; CHANGELOG "Batch 6" |
| 1748 | Intensive Training | 351 | rules.js npcRules intensive (p. 351) |
| 1749 | Invulnerable | 351 | rules.js npcRules invulnerable and roster.js hit dialog: no Injury unless "uses its weakness" is ticked, Staggered chip, Wrathful adds 2 Threat; CHANGELOG "Batch 6" |
| 1751 | Menacing X: Threat on entering scene | 352 | npcrules.js npcArrivals (Menacing X adds X Threat on entering the scene, not while hidden); CHANGELOG "Batch 6", HANDOFF "Menacing" ruling |
| 1753 | Multi-Limbed: 1 Threat on a hit | 352 | attack.js applyhit with rules.js npcRules multiLimbed: its hit adds 1 Threat; CHANGELOG "The small rules from the review list" |
| 1758 | Resilient: d20 ignores Injury | 352 | roster.js hit dialog (hitGate): Resilient's d20 against Fitness before any avoid choice, with real-dice buttons; CHANGELOG "Batch 6" |
| 1809 | Berengarian Dragon: Massive | 368 | rules.js npcRules massive and roster.js hit dialog: three Injuries to defeat ("Take the Injury 1 of 3: Massive"); CHANGELOG "Batch 6" |

## Text by decision (194): awaiting the owner's approval

| Line | Rule | Page |
|---|---|---|
| 94 | Values sample list | 96 |
| 97 | Attribute suggested uses | 88-89 |
| 104 | Sample focuses table | 94-95 |
| 118 | Aenar Telepathic | 101 |
| 120 | Betazoid Telepathic | 103 |
| 216 | Starting equipment | 141 |
| 227 | 20 roles list | 135-139 |
| 343 | Personal Effects: uncommon item | 150 |
| 569 | Reputation table meaning | 170 |
| 646 | System uses matrix | 180-181 |
| 648 | System/department interaction matrices | 183-184 |
| 678 | Cargo bay conversion | 188 |
| 680 | Programming a simulation | 189 |
| 686 | Transporter failures story driven | 191 |
| 747 | Legendary: Prestigious Posting | 216 |
| 775 | Annular Confinement Jacketing | 219 |
| 777 | Automatic Return | 219 |
| 779 | Captain's Yacht | 220 |
| 781 | Command Ship | 220 |
| 784 | Deluxe Galley | 220 |
| 785 | Diplomatic Suites | 221 |
| 786 | Dual Environment | 221 |
| 787 | Electronic Warfare Systems | 221 |
| 804 | Improved Reaction Control System | 223 |
| 816 | Transport Inhibitors | 225 |
| 832 | Hidden X quality | 227 |
| 857 | Power only via Reroute Power | 232 |
| 858 | Pilot and Operations positions | 232 |
| 860 | Small craft landing without gear | 233 |
| 862 | Shuttlecraft options | 233 |
| 863 | Runabout modules | 234 |
| 902 | Standard issue gear always carried | 238 |
| 912 | Teams differ from supporting characters | 240 |
| 926 | Hidden X concealment and search | 242 |
| 937 | Anesthetic hypospray with medkit | 242 |
| 951 | Armour table | 244 |
| 954 | Armour standard for Klingons/Cardassians | 239 |
| 959 | Tricorders standard issue | 245 |
| 961 | Multi-tool/toolkit standard for engineers | 246 |
| 962 | Opportunity 1 devices | 246-247 |
| 964 | Medkit contents | 246 |
| 966 | Anti-grav sled | 246 |
| 967 | Communicator standard issue | 246 |
| 970 | PADD | 247 |
| 971 | Universal translator | 247 |
| 982 | Treknobabble as traits | 252 |
| 989 | Only roll when in doubt | 253 |
| 994 | Example Difficulties | 254 |
| 996 | Round up | 254 |
| 998 | Observation tasks | 255 |
| 1009 | Missing tools harder | 256 |
| 1012 | Opposed: external factors on Difficulty | 256-258 |
| 1019 | 7-step task procedure | 257 |
| 1025 | Spend Momentum one at a time | 259 |
| 1038 | Immediate spends include item costs | 239, 260 |
| 1068 | Threatening circumstances add Threat | 265 |
| 1069 | Threat spends table | 265 |
| 1092 | Key task failure effects | 269 |
| 1107 | Long-term project tracks | 273 |
| 1151 | Other Stress sources | 277 |
| 1166 | Social conflict is a request | 279 |
| 1167 | Resisted request not repeated | 279 |
| 1168 | Break goals into small requests | 279 |
| 1169 | Resisting is an opposed task | 280 |
| 1173 | Scale negotiation with challenges | 280 |
| 1178 | Deception opposed task | 280 |
| 1181 | Complications while lying expose flaws | 281 |
| 1182 | Evidence traits ease Persuasion | 281 |
| 1184 | Deceiving player characters | 282 |
| 1186 | Intimidation | 282 |
| 1188 | Negotiation offer trait | 283 |
| 1189 | Negotiation drawbacks | 283 |
| 1190 | Social conflict in combat | 283 |
| 1196 | Battlefield zones | 284 |
| 1198 | Zones carry terrain effects | 285 |
| 1202 | Difficult terrain | 286 |
| 1203 | Communication by distance | 286 |
| 1205 | Other senses by distance | 286 |
| 1213 | Sprint task generates Momentum | 287, 289 |
| 1214 | Traits reduce terrain cost | 287 |
| 1215 | Falling | 287 |
| 1217 | Interactive objects | 288 |
| 1225 | Draw Item | 288 |
| 1226 | Interact | 288 |
| 1229 | Stand / Drop Prone | 288 |
| 1244 | Ready | 289 |
| 1271 | Injury complications | 292 |
| 1274 | Several Injuries: extended task track | 293 |
| 1287 | Immediate spends payable with Threat | 293 |
| 1289 | Alter Trait: 2 Momentum | 293 |
| 1292 | Obtain Information: 1 Momentum | 293 |
| 1301 | Starship zones | 294 |
| 1302 | Starship zone terrain effects | 295 |
| 1304 | Starship distances | 295 |
| 1306 | Starship communication instant | 295 |
| 1314 | Pursuit | 295 |
| 1315 | Warp task may Succeed at Cost | 296 |
| 1330 | Helm controls movement | 296 |
| 1341 | Talking is free | 298 |
| 1342 | Scale 7+ adversaries take turns | 298 |
| 1343 | Bridge positions | 299 |
| 1344 | Merged stations, second seat | 299-305 |
| 1350 | Change Position | 300 |
| 1351 | Interact | 300 |
| 1352 | Prepare | 300 |
| 1353 | Restore | 300 |
| 1359 | Ready | 300 |
| 1364 | Second command seat | 301 |
| 1366 | Create Trait from command | 301 |
| 1369 | Free comms actions | 301 |
| 1370 | Interference and jamming traits | 301 |
| 1380 | Create Trait from helm | 302 |
| 1389 | Navigator assists helm | 303 |
| 1390 | Operations Create Trait | 303 |
| 1400 | Second sensor seat | 304 |
| 1404 | Create Trait from sensors | 304 |
| 1412 | Second tactical seat | 305 |
| 1416 | Create Trait from tactical | 305 |
| 1436 | Other Momentum uses available | 307 |
| 1441 | Cover and concealment in space | 308 |
| 1516 | Scene flow | 316 |
| 1517 | Five scene questions | 317 |
| 1519 | Threat not paid for scene setup | 317 |
| 1525 | Scene framing | 318 |
| 1527 | Reversal can end a scene | 318 |
| 1543 | Basic tasks Difficulty 1 or 2 | 319 |
| 1545 | Avoid Difficulty 4-5 opening scene | 320 |
| 1546 | Environmental traits help and hinder | 320 |
| 1548 | Risks, costs, consequences | 320 |
| 1555 | Trait effects easier/harder/impossible | 321 |
| 1556 | Other trait effects | 321 |
| 1557 | Adjudicate with "Because of X..." sentence | 321 |
| 1566 | GM reviews PC values before adventure | 322 |
| 1575 | Threat is how GM influences scenes | 324 |
| 1576 | Foreshadow Threat uses | 324 |
| 1587 | Dithering adds 2 Threat | 325 |
| 1590 | Environmental actions add Threat | 325 |
| 1597 | Buy off NPC complication for 2 Threat | 326 |
| 1619 | When to use extended task | 329 |
| 1622 | Failed social task blocks retry | 330 |
| 1629 | Worsening conditions for consequence | 331 |
| 1632 | Use consequences sparingly | 331-332 |
| 1641 | Non-key challenge tasks | 332 |
| 1642 | Key tasks can be extended | 332 |
| 1687 | NPCs have no Determination | 346 |
| 1702 | Changing allegiance | 347 |
| 1735 | Amphibious | 350 |
| 1736 | Aquatic / Liquid Environment | 350 |
| 1738 | Coordination | 350 |
| 1742 | Flight | 351 |
| 1743 | Formless | 351 |
| 1750 | Machine | 352 |
| 1752 | Mimicry | 352 |
| 1754 | Multidimensional | 352 |
| 1756 | Night Vision | 352 |
| 1759 | Sense Spectrum | 352 |
| 1760 | Sturdy | 352 |
| 1761 | Threat Gesture | 352 |
| 1762 | Tool User | 352 |
| 1763 | Toxic, Poisonous, Venomous | 352 |
| 1764 | Creature qualities use p. 241 list | 352 |
| 1770 | Starfleet Officer stat block | 353 |
| 1771 | Section 31 Operative stat block | 353 |
| 1772 | Captain T'Mek stat block | 354 |
| 1774 | Klingon Warrior stat block | 355 |
| 1775 | Klingon Veteran stat block | 355 |
| 1776 | Moq'var stat block | 356 |
| 1777 | Romulan Uhlan stat block | 356 |
| 1778 | Romulan Centurion stat block | 357 |
| 1779 | Major Verohk stat block | 357 |
| 1780 | Cardassian Soldier stat block | 358 |
| 1781 | Cardassian Glinn stat block | 358 |
| 1782 | Gul Tremak stat block | 359 |
| 1783 | Ferengi Menial stat block | 359 |
| 1784 | Ferengi Salesman stat block | 360 |
| 1786 | Jem'Hadar Warrior stat block | 361 |
| 1788 | Taris, Vorta Overseer stat block | 362 |
| 1794 | Constitution-class | 363 |
| 1795 | Galaxy-class | 363 |
| 1796 | D7 Battlecruiser | 364 |
| 1797 | B'rel-class Bird of Prey | 364 |
| 1798 | T'Liss-class Bird of Prey | 365 |
| 1799 | D'Deridex-class Warbird | 365 |
| 1800 | Galor-class Cruiser | 366 |
| 1801 | D'Kora-class Marauder | 366 |
| 1802 | Jem'Hadar Attack Ship | 367 |
| 1803 | Jem'Hadar Battlecruiser | 367 |
| 1810 | Moopsy | 368 |
| 1811 | Mugato: Venomous | 369 |
| 1812 | Neural Parasite | 369 |
| 1813 | Sehlat | 369 |
| 1814 | Talarian Hook Spider | 370 |
| 1815 | Targ | 370 |
| 1816 | Tribble | 370 |
