# Reference rows sort

**Not yet checked against the code (2026-12-04):** like the Missing rows, many Reference rows are stale. Several B and C rows are already built (Guard, Reach, Direct, extra actions, Recover Stress and Rest, Reroute Power, Menacing, Faith of the Heart, Superior Metabolism, Reputation starting at 3). Check each B and C row against src/ and CHANGELOG.md before bringing them to the owner.
Sorted 2026-12-04 from docs/core-coverage.md Reference rows; A = nothing to do, B = could do (R reminder, T tick box or tracked, M moderate, Z needs zones, gear or another missing system), C = unsure.

| Line | Rule | Page | Class | What it could do | Size |
|---|---|---|---|---|---|
| 94 | Values sample list | 96 | A | | |
| 97 | Attribute suggested uses | 88-89 | A | | |
| 104 | Sample focuses table | 94-95 | A | | |
| 117 | Andorian Intense: bonus Momentum per Threat-bought d20 | 100 | B | Roller tick adds bonus Momentum per d20 bought with Threat | T |
| 118 | Aenar Telepathic | 101 | A | | |
| 119 | Bajoran Will of the Prophets | 102 | B | Prompt when GM spends 3+ Threat; once-per-adventure Determination tracker | T |
| 120 | Betazoid Telepathic | 103 | A | | |
| 121 | Cardassian Healthy Suspicions | 104 | B | Button adds 1 Threat with truthful-answer reminder | T |
| 123 | Ferengi Great Material Continuum | 106 | B | Once-per-session tracker; lowers Opportunity Cost by 1 | T |
| 124 | Human Faith of the Heart | 107 | B | Value-for-Determination dialog offers +1 group Momentum button | T |
| 126 | Orion Never at Face Value | 109 | B | Once-per-scene button costing 1 Threat | T |
| 127 | Romulan Paranoia | 110 | B | Reminder at initiative: adversary first turn costs 1 more Threat | R |
| 129 | Trill Patient | 112 | B | Roller tick: bonus Momentum per Momentum-bought d20 | T |
| 185 | Untapped Potential | 127 | B | Roller tick: bought-dice success prompts bonus d20 roll | T |
| 189 | Veteran: Determination spend d20 refund | 128 | B | Reminder on spending Determination: roll d20 vs Control | R |
| 216 | Starting equipment | 141 | A | | |
| 219 | Derived Reputation 3 | n/a | C | Unsure whether new PCs start at 3 in roster | |
| 227 | 20 roles list | 135-139 | A | | |
| 228 | CO: give another character Determination | 135 | B | Determination button gives it to another character | T |
| 229 | XO: 3 Momentum refunds ally Determination | 136 | B | Button spends 3 Momentum, refunds ally Determination | T |
| 230 | Ops Manager: equipment trait re-roll | 136 | B | Roller reminder when an equipment trait applies | R |
| 231 | Chief Engineer: teams cheaper, re-roll | 136 | B | Roller tick for Momentum re-roll; reduce team cost | T |
| 232 | Chief of Security: cheaper teams, +1 Difficulty | 136 | B | Button: 1 Momentum raises enemy next Attack Difficulty | T |
| 233 | Chief Tactical: damage increase costs 1 | 137 | B | Fire dialog reads role, damage increase cost 1 | T |
| 234 | Flight Controller: bonus Momentum on pilot success | 137 | B | Success reminder on Conn pilot rolls | R |
| 235 | Navigator: 1 Momentum ignores complication | 137 | B | Roller tick spends Momentum, ignores a complication | T |
| 236 | Science Officer: extra question | 137 | B | Success reminder on sensor/tricorder tasks | R |
| 237 | CMO: cheaper medical teams, assist Momentum | 137 | B | Roller tick for bonus Momentum on assisted Medicine | T |
| 239 | Counselor: re-roll assist die, rewrite value | 138 | B | Reminder on assist for emotional trait | R |
| 240 | Communications: ship die counts as 1 | 138 | B | Ship assist die set to 1 for Computers/Comms | T |
| 241 | Other role benefits (Bodyguard, Merchant...) | 138-139 | C | Mixed rules, some need extra Directive and gear | |
| 332 | Close-Knit Crew: +1 Momentum at scene start | 149 | B | Scene-start button counts holders, adds Momentum | T |
| 334 | Constant Presence: no Crew Support, +1 Determination | 149 | B | Reminder; waive Crew Support in support dialog | R |
| 339 | Gut Feeling: GM pays 2 more Threat | 149 | B | Reminder when GM spends Threat on reinforcements | R |
| 341 | No Hesitation: 1 Threat for first turn | 150 | B | Initiative option costing 1 Threat | T |
| 343 | Personal Effects: uncommon item | 150 | A | | |
| 384 | Kolinahr: Mental Discipline 1 Stress | 154 | B | Resist-emotion button costing 1 Stress | T |
| 415 | Multi-Discipline: extra Role Benefit | 157 | A | | |
| 430 | Inertia: Momentum for extra zone | 158 | B | Needs zones and Impulse | Z |
| 459 | Saboteur: Engineering for personal attacks | 161 | A | | |
| 465 | Ambush Tactics: Severity +2 | 161 | B | Attack tick adds +2 Severity | T |
| 468 | Crisis Management: Direct costs no Momentum | 161 | B | Direct action button waives Momentum cost | T |
| 472 | Interrogation: free question | 162 | B | Success reminder on coercion rolls | R |
| 480 | Steady Hands: Aim +1 Severity | 162 | B | Aim position adds +1 Severity tick | T |
| 486 | Baffling Briefing: Science for Command | 162 | B | Roller reminder: substitute department when deceiving | R |
| 511 | Doctor's Orders: Medicine for Command | 164 | B | Roller reminder: substitute department when coordinating | R |
| 528 | Brak'lul: First Aid re-roll | 108 | B | Reminder on First Aid to a Brak'lul patient | R |
| 529 | Mental Discipline: 2 Stress avoids emotion | 113 | B | Resist button costing 2 Stress | T |
| 530 | Superior Metabolism | 102 | C | Rule not in the row; cannot judge | |
| 569 | Reputation table meaning | 170 | A | | |
| 585 | Award benefits once per mission | 173 | B | Offer each award benefit in roll dialog; track once per mission | T |
| 639 | Location traits on tasks aboard | 178 | B | Location picker in roll dialog adds trait | M |
| 646 | System uses matrix | 180-181 | A | | |
| 648 | System/department interaction matrices | 183-184 | A | | |
| 673 | Comms station: Communications 1 easier | 187 | B | Station tick lowers Difficulty by 1 | T |
| 674 | Science station: sensor/research 1 easier | 188 | B | Station tick lowers Difficulty by 1 | T |
| 675 | Multi-role console trait | 187-188 | B | Reminder to create a trait; related tasks 1 easier | R |
| 676 | Main engineering: -1 Difficulty, +1 complication range | 188 | B | Tick applies -1 Difficulty or +1 complication range | T |
| 678 | Cargo bay conversion | 188 | A | | |
| 679 | Holodeck simulation Threat pool | 189 | B | Separate virtual Threat pool, one per player | M |
| 680 | Programming a simulation | 189 | A | | |
| 681 | Science labs once per scene, limits | 189 | B | Counter for once per scene and per mission uses | T |
| 682 | Shuttlebay rules | 189-190 | B | Reminder: no takeoff with shields up; readiness doubling | R |
| 683 | Sickbay: medical tasks 1 easier | 190 | B | Tick lowers Difficulty by 1, ship assist reminder | T |
| 684 | Transporter Difficulty by pad/site | 190-191 | B | Transporter action sets Difficulty from route | M |
| 685 | Shields block transporting | 191 | B | Warning when shields are up | R |
| 686 | Transporter failures story driven | 191 | A | | |
| 724 | Grappler Cable d20 damage check | 196 | B | Button rolls d20 over Weapons, damages cable | T |
| 725 | Landing Gear action | 196 | B | New station action with Reserve Power cost and roll | M |
| 727 | Saucer Separation halved systems | 196 | B | Create two linked ships with halved systems | M |
| 728 | Saucer Separation and Reconnect | 196 | B | Action with Difficulty 3 and assist | M |
| 745 | Dependable Workhorse: Reliable | 216 | B | Ship roll tick: 1 Momentum ignores complications | T |
| 746 | Hope Ship: Mission of Mercy | 216 | B | Reminder on first enemy attack: Threat spend | R |
| 747 | Legendary: Prestigious Posting | 216 | A | | |
| 749 | Survivor: Ready for Battle | 216 | B | Reminder at initiative: GM pays 1 more Threat | R |
| 767 | Adaptable Energy Weapons | 218 | B | Fire dialog option: alternate energy type, +1 complication range | T |
| 769 | Advanced Emergency Crew Holograms | 219 | C | Rule not in row; hologram supporting characters? | |
| 771 | Advanced Research Facilities | 219 | C | Rule not in row | |
| 772 | Advanced Sensor Suites | 219 | B | Roller option for 2d20 assist | T |
| 775 | Annular Confinement Jacketing | 219 | C | Rule not in row | |
| 776 | Automated Defenses | 219 | B | End-of-round reminder: free attack | R |
| 777 | Automatic Return | 219 | C | Rule not in row | |
| 778 | Backup EPS Conduits | 219 | B | Reminder in shaken dialog: roll d20 | R |
| 779 | Captain's Yacht | 220 | A | | |
| 780 | Cloaking Device | 220 | B | Cloak action and Cloaked trait toggle | M |
| 781 | Command Ship | 220 | C | Rule not in row | |
| 783 | Dedicated Subspace Transceiver Array | 220 | C | Rule not in row | |
| 784 | Deluxe Galley | 220 | A | | |
| 785 | Diplomatic Suites | 221 | A | | |
| 786 | Dual Environment | 221 | A | | |
| 787 | Electronic Warfare Systems | 221 | C | Rule not in row | |
| 788 | Emergency Medical Hologram | 222 | C | Ready NPC stat block; unsure | |
| 789 | Expanded Emergency Medical Facilities | 222 | C | Rule not in row | |
| 793 | Extensive Medical Laboratories | 222 | C | Rule not in row | |
| 798 | High-Resolution Sensors | 223 | B | Success reminder: bonus Momentum | R |
| 799 | Improved Damage Control | 223 | C | Rule not in row | |
| 801 | Improved Impulse Drive | 223 | C | Rule not in row | |
| 802 | Improved Power Systems | 223 | B | Regain Power Difficulty -1 tick | T |
| 803 | Improved Probe Bay | 223 | C | Rule not in row | |
| 804 | Improved Reaction Control System | 223 | C | Rule not in row | |
| 805 | Improved Shield Recharge | 224 | B | Regenerate Shields tick for the bonus per Momentum | T |
| 806 | Improved Warp Drive | 224 | B | Reminder to roll d20 to save Reserve Power | R |
| 807 | Modular Laboratories | 224 | C | Rule not in row | |
| 810 | Reduced Sensor Silhouette | 224 | C | Rule not in row | |
| 811 | Redundant Systems | 224 | B | Once-per-adventure breach patch button on breaches | T |
| 812 | Rugged Design | 225 | C | Rule not in row | |
| 813 | Secondary Reactors | 225 | C | Rule not in row | |
| 815 | Sophisticated Astrometrics Facilities | 225 | C | Rule not in row | |
| 816 | Transport Inhibitors | 225 | C | Rule not in row | |
| 817 | Variable Geometry Warp Field | 225 | C | Rule not in row | |
| 818 | Wormhole Relay System | 225 | C | Rule not in row | |
| 832 | Hidden X quality | 227 | A | | |
| 849 | Escaping tractor beam: four escape rolls | 231 | B | List the four escape options at Difficulty = Strength | R |
| 857 | Power only via Reroute Power | 232 | A | | |
| 858 | Pilot and Operations positions | 232 | A | | |
| 860 | Small craft landing without gear | 233 | A | | |
| 862 | Shuttlecraft options | 233 | A | | |
| 863 | Runabout modules | 234 | A | | |
| 901 | Equipment trait eases/enables tasks | 238 | B | Needs gear inventory to auto-ease | Z |
| 902 | Standard issue gear always carried | 238 | A | | |
| 903 | Fetching items costs Opportunity | 238-239 | B | Fetch-item action charging Momentum; needs gear list | Z |
| 904 | Opportunity cost by item type | 239 | B | Show cost when choosing weapon; needs gear list | Z |
| 907 | Escalation cost of aggressive items | 239 | B | Add Threat when a PC draws a weapon | Z |
| 908 | Item with both Opportunity and Escalation | 239 | B | Same as escalation; needs gear list | Z |
| 909 | Carrying capacity, Overburdened | 240 | B | Carry count and Overburdened; needs inventory | Z |
| 911 | Personnel teams trait | 240 | B | Create a team trait with Opportunity cost | M |
| 912 | Teams differ from supporting characters | 240 | A | | |
| 920 | Accurate: re-roll two dice after Aim | 241 | B | Attack tick limits re-roll to two dice if aimed | T |
| 923 | Cumbersome: needs Prepare | 241 | B | Reminder on attack with Cumbersome weapon | R |
| 924 | Debilitating: treatment +1 Difficulty | 241 | B | Reminder on treating injury from such weapon | R |
| 925 | Grenade: three attacks | 241 | B | Ammo count; needs gear tracking | Z |
| 926 | Hidden X concealment and search | 242 | A | | |
| 927 | Inaccurate: no Aim benefit | 242 | B | Reminder on attack with Aim | R |
| 934 | Improvised weapons | 242 | B | Builder dialog for improvised weapon, always Cumbersome | M |
| 937 | Anesthetic hypospray with medkit | 242 | A | | |
| 951 | Armour table | 244 | A | | |
| 952 | Environment suit waives cost | 245 | B | Needs gear inventory and environment | Z |
| 954 | Armour standard for Klingons/Cardassians | 239 | A | | |
| 959 | Tricorders standard issue | 245 | A | | |
| 961 | Multi-tool/toolkit standard for engineers | 246 | A | | |
| 962 | Opportunity 1 devices | 246-247 | A | | |
| 963 | Medical devices in sickbay cost less | 246 | B | Needs gear list and location | Z |
| 964 | Medkit contents | 246 | A | | |
| 965 | Emergency surgical kit single use | 246 | B | Single-use tracker; needs gear list | Z |
| 966 | Anti-grav sled | 246 | A | | |
| 967 | Communicator standard issue | 246 | A | | |
| 968 | Audio receiver reduces complication range | 247 | B | Gear tick lowers complication range; needs gear list | Z |
| 970 | PADD | 247 | A | | |
| 971 | Universal translator | 247 | A | | |
| 979 | Four trait kinds and durations | 251 | B | Kind field on scene traits with duration note | M |
| 982 | Treknobabble as traits | 252 | A | | |
| 983 | Changing traits: Difficulty 2 task | 252 | B | Roller preset: create/remove trait at Difficulty 2 | T |
| 989 | Only roll when in doubt | 253 | A | | |
| 994 | Example Difficulties | 254 | A | | |
| 996 | Round up | 254 | A | | |
| 998 | Observation tasks | 255 | A | | |
| 1007 | Assisting costs assistant's turn | 256 | B | Mark assistant's turn used when assisting | T |
| 1009 | Missing tools harder | 256 | A | | |
| 1012 | Opposed: external factors on Difficulty | 256-258 | A | | |
| 1013 | Opposed: either side can be assisted | 258 | B | Add assist control to defender's roll | T |
| 1019 | 7-step task procedure | 257 | A | | |
| 1025 | Spend Momentum one at a time | 259 | A | | |
| 1034 | Swift Action: 2 Momentum, extra major action | 260 | B | Turn structure with extra action and +1 Difficulty | M |
| 1035 | Extra Minor Action: 1 Momentum | 260 | B | Per-turn minor action tracker with Momentum spend | M |
| 1038 | Immediate spends include item costs | 239, 260 | A | | |
| 1040 | Spends once per task or round unless Repeatable | 261 | B | Disable spends already used this task or round | T |
| 1068 | Threatening circumstances add Threat | 265 | A | | |
| 1069 | Threat spends table | 265 | A | | |
| 1092 | Key task failure effects | 269 | A | | |
| 1099 | Extended task Difficulty applies to every task | 271 | B | Link roller to track so Difficulty fills in | M |
| 1106 | Breakthrough effect applied to track | 272 | B | Buttons change track Difficulty or Resistance | T |
| 1107 | Long-term project tracks | 273 | A | | |
| 1139 | GM picks who goes first | 277 | B | Suggest character with highest Daring at round start | R |
| 1140 | NPCs go first for 1 Threat | 277 | B | Button pays 1 Threat to give NPCs first turn | T |
| 1151 | Other Stress sources | 277 | A | | |
| 1155 | Fatigued recovers only by rest | 278 | B | Reminder when reducing Stress on Fatigued character | R |
| 1156 | Recover Stress with Momentum, max 3 | 278 | B | Roll dialog spend: 2 Momentum per Stress, cap 3 | T |
| 1157 | Rest: breather 4, break 8, sleep all | 278 | B | Rest buttons that reduce Stress | T |
| 1166 | Social conflict is a request | 279 | A | | |
| 1167 | Resisted request not repeated | 279 | A | | |
| 1168 | Break goals into small requests | 279 | A | | |
| 1169 | Resisting is an opposed task | 280 | A | | |
| 1171 | Asker adds Stress per 2 Momentum | 280 | B | Roll dialog spend adds Stress to target | T |
| 1172 | Resister wins, request refused | 280 | A | | |
| 1173 | Scale negotiation with challenges | 280 | A | | |
| 1178 | Deception opposed task | 280 | A | | |
| 1180 | Lies add to severity and complication range | 281 | C | Book wording unclear; rule reading disputed | |
| 1181 | Complications while lying expose flaws | 281 | A | | |
| 1182 | Evidence traits ease Persuasion | 281 | A | | |
| 1183 | Evidence adds to severity | 282 | C | Same unclear wording as lies | |
| 1184 | Deceiving player characters | 282 | A | | |
| 1185 | Players checking every NPC: +1 Threat | 282 | B | Quick button adds 1 Threat per check | R |
| 1186 | Intimidation | 282 | A | | |
| 1188 | Negotiation offer trait | 283 | A | | |
| 1189 | Negotiation drawbacks | 283 | A | | |
| 1190 | Social conflict in combat | 283 | A | | |
| 1196 | Battlefield zones | 284 | A | | |
| 1198 | Zones carry terrain effects | 285 | A | | |
| 1199 | Four ranges and Reach | 286 | B | Needs zones and ranges | Z |
| 1200 | Reach: non-melee tasks +1 Difficulty | 286 | B | Roll tick adds +1 Difficulty when in Reach | T |
| 1201 | Movement: minor action up to Medium range | 286 | B | Needs zones and ranges | Z |
| 1202 | Difficult terrain | 286 | A | | |
| 1203 | Communication by distance | 286 | A | | |
| 1204 | Perception Difficulty by range | 286 | B | Needs zones and ranges | Z |
| 1205 | Other senses by distance | 286 | A | | |
| 1210 | Difficult terrain Momentum costs | 287 | B | Needs zones and terrain | Z |
| 1211 | Obstacle costs | 287 | B | Needs zones and terrain | Z |
| 1212 | Leaving terrain costs Momentum | 287 | B | Needs zones and terrain | Z |
| 1213 | Sprint task generates Momentum | 287, 289 | A | | |
| 1214 | Traits reduce terrain cost | 287 | A | | |
| 1215 | Falling | 287 | A | | |
| 1217 | Interactive objects | 288 | A | | |
| 1218 | Prone effects | 288 | B | Prone toggle applies +1 Protection in Cover and bonus Momentum note | T |
| 1223 | One minor action per turn | 288 | B | Per-turn minor action counter; second costs 1 Momentum | T |
| 1225 | Draw Item | 288 | A | | |
| 1226 | Interact | 288 | A | | |
| 1227 | Movement minor action limits | 288 | B | Needs zones and Reach | Z |
| 1229 | Stand / Drop Prone | 288 | A | | |
| 1234 | One major action per turn, max two per round | 289 | B | Per-turn major action tracker; second costs 2 Momentum, +1 Difficulty | T |
| 1235 | Second major action from being Direct target | 289 | A | | |
| 1239 | Direct: spend 1 Momentum, ally acts | 289 | B | Button spends 1 Momentum and sets assist | T |
| 1241 | Guard: Insight + Security, +1 Difficulty to attackers | 289 | B | Guard success sets position and adds +1 Difficulty to attacks | T |
| 1244 | Ready | 289 | A | | |
| 1245 | Sprint: two zones | 289 | B | Needs zones | Z |
| 1252 | Melee within Reach, ranged must see | 290 | B | Needs zones, Reach and visibility | Z |
| 1271 | Injury complications | 292 | A | | |
| 1272 | Treated injury has no penalty | 292 | B | Treated flag on injury chip | T |
| 1273 | Full treatment: Control + Medicine, hours | 292-293 | B | Treatment helper sets Difficulty and hours from severity | T |
| 1274 | Several Injuries: extended task track | 293 | A | | |
| 1282 | Assist as a reaction uses turn | 291 | B | Mark assistant's turn used on assist | T |
| 1287 | Immediate spends payable with Threat | 293 | A | | |
| 1289 | Alter Trait: 2 Momentum | 293 | A | | |
| 1290 | Extra Minor Action: 1 Momentum | 293 | B | Same as per-turn minor action counter | T |
| 1292 | Obtain Information: 1 Momentum | 293 | A | | |
| 1293 | Extra Major Action: 2 Momentum, +1 Difficulty | 293 | B | Same as per-turn major action counter | T |
| 1301 | Starship zones | 294 | A | | |
| 1302 | Starship zone terrain effects | 295 | A | | |
| 1304 | Starship distances | 295 | A | | |
| 1305 | Contact between ships | 295 | B | Needs zones | Z |
| 1306 | Starship communication instant | 295 | A | | |
| 1313 | Go to warp: move Engines in zones | 295 | B | Needs zones and positions | Z |
| 1314 | Pursuit | 295 | A | | |
| 1315 | Warp task may Succeed at Cost | 296 | A | | |
| 1330 | Helm controls movement | 296 | A | | |
| 1331 | Starship difficult terrain | 297 | B | Needs zones and terrain | Z |
| 1332 | Starship terrain costs | 297 | B | Needs zones and terrain | Z |
| 1334 | Hazardous terrain paid in Threat | 297 | B | Needs zones and terrain | Z |
| 1339 | One major and one minor per ship turn | 298 | B | Per-turn action counter for ship stations | T |
| 1340 | Second major action by Direct or 2 Momentum | 298 | B | Same counter, max two per round | T |
| 1341 | Talking is free | 298 | A | | |
| 1342 | Scale 7+ adversaries take turns | 298 | A | | |
| 1343 | Bridge positions | 299 | A | | |
| 1344 | Merged stations, second seat | 299-305 | A | | |
| 1345 | One station per character per turn | 299 | B | Mark station used this turn | T |
| 1350 | Change Position | 300 | A | | |
| 1351 | Interact | 300 | A | | |
| 1352 | Prepare | 300 | A | | |
| 1353 | Restore | 300 | A | | |
| 1357 | Override: +1 Difficulty from another position | 300 | B | Station action tick adds +1 Difficulty | T |
| 1359 | Ready | 300 | A | | |
| 1364 | Second command seat | 301 | A | | |
| 1365 | Assist from command: two characters | 301 | B | Reminder on command assist | R |
| 1366 | Create Trait from command | 301 | A | | |
| 1367 | Direct: 1 Momentum, ally acts | 301 | B | Button spends 1 Momentum, adds assist die | T |
| 1369 | Free comms actions | 301 | A | | |
| 1370 | Interference and jamming traits | 301 | A | | |
| 1372 | Transport from bridge +1 Difficulty | 301, 303 | B | Transporter action adds +1 from bridge | T |
| 1377 | Impulse: 2 zones | 302 | B | Needs zones | Z |
| 1378 | Thrusters: fine moves | 302 | B | Needs zones | Z |
| 1380 | Create Trait from helm | 302 | A | | |
| 1389 | Navigator assists helm | 303 | A | | |
| 1390 | Operations Create Trait | 303 | A | | |
| 1394 | Reroute Power bonus for next action | 303 | B | Apply system bonus die automatically when ticked | T |
| 1395 | Transport from operations +1 | 303 | B | Same transporter Difficulty add | T |
| 1400 | Second sensor seat | 304 | A | | |
| 1401 | Calibrate Sensors | 304 | B | Tick lets next sensor roll ignore trait or re-roll 1d20 | T |
| 1402 | Launch Probe | 304 | B | Create probe as small craft in ship list | M |
| 1403 | Sensor tasks +1 per range | 304 | B | Needs ranges | Z |
| 1404 | Create Trait from sensors | 304 | A | | |
| 1412 | Second tactical seat | 305 | A | | |
| 1414 | Prepare: shields up/down, arm weapons | 305 | B | Shields-up and armed state checked on fire | M |
| 1416 | Create Trait from tactical | 305 | A | | |
| 1436 | Other Momentum uses available | 307 | A | | |
| 1441 | Cover and concealment in space | 308 | A | | |
| 1466 | Repair time multiplied by Potency | 310 | B | Show repair time from Potency on repair | R |
| 1471 | Stabilize the Reactor extended task | 311 | B | Preset extended task: track = Engines, Difficulty 3 | T |
| 1472 | Eject the Reactor | 311 | A | | |
| 1473 | Abandon ship | 311 | A | | |
| 1516 | Scene flow | 316 | A | | |
| 1517 | Five scene questions | 317 | A | | |
| 1519 | Threat not paid for scene setup | 317 | A | | |
| 1525 | Scene framing | 318 | A | | |
| 1527 | Reversal can end a scene | 318 | A | | |
| 1543 | Basic tasks Difficulty 1 or 2 | 319 | A | | |
| 1545 | Avoid Difficulty 4-5 opening scene | 320 | A | | |
| 1546 | Environmental traits help and hinder | 320 | A | | |
| 1548 | Risks, costs, consequences | 320 | A | | |
| 1549 | Threat raises Difficulty before dice bought | 320 | B | Threat dialog row to raise Difficulty, locked once dice bought | T |
| 1555 | Trait effects easier/harder/impossible | 321 | A | | |
| 1556 | Other trait effects | 321 | A | | |
| 1557 | Adjudicate with "Because of X..." sentence | 321 | A | | |
| 1561 | Mark traits beneficial or detrimental | 322 | B | Flag on traits that block assist, Initiative, or change Protection | M |
| 1566 | GM reviews PC values before adventure | 322 | A | | |
| 1575 | Threat is how GM influences scenes | 324 | A | | |
| 1576 | Foreshadow Threat uses | 324 | A | | |
| 1585 | Escalation adds 1 Threat | 325 | B | Button adds 1 Threat with declare-first reminder | T |
| 1587 | Dithering adds 2 Threat | 325 | A | | |
| 1588 | Threatening circumstances 1 or 2 Threat | 325 | B | Threat field on scene creation | T |
| 1589 | Menacing NPCs add Threat on appearing | 325 | B | Offer Threat add when NPC placed in scene | T |
| 1590 | Environmental actions add Threat | 325 | A | | |
| 1597 | Buy off NPC complication for 2 Threat | 326 | A | | |
| 1607 | Immediate hazard cost | 327 | B | Hazard cost calculator from severity and options | M |
| 1608 | Lingering hazard per round | 327 | B | Per-round hazard tracker per scene | M |
| 1609 | Divide the group cost | 327 | B | Compute cost from number of PCs in larger part | T |
| 1611 | Reversal once per adventure, 2 Threat per PC | 328 | B | Button computes cost, remembers once per adventure | T |
| 1612 | Environment takes a turn each round | 328 | B | Environment slot in initiative tracker | M |
| 1613 | Hazard Severity table | 328 | B | Same hazard cost calculator | M |
| 1614 | Hazard Damage (starship) table | 328 | B | Same hazard cost calculator for ships | M |
| 1619 | When to use extended task | 329 | A | | |
| 1621 | Breakthrough effects | 330 | B | Buttons apply Difficulty, Resistance, Progress changes to track | T |
| 1622 | Failed social task blocks retry | 330 | A | | |
| 1629 | Worsening conditions for consequence | 331 | A | | |
| 1630 | Setback results, escalation +2 Threat | 331 | B | Setback buttons apply changes, add 2 Threat | T |
| 1632 | Use consequences sparingly | 331-332 | A | | |
| 1641 | Non-key challenge tasks | 332 | A | | |
| 1642 | Key tasks can be extended | 332 | A | | |
| 1687 | NPCs have no Determination | 346 | A | | |
| 1688 | NPC value against them: +3 Personal Threat | 346 | B | Button adds 3 to NPC Personal Threat | T |
| 1689 | NPC value helping: spend 3 Threat | 346 | B | Button spends 3 Threat for Determination effect | T |
| 1701 | Ally NPC uses group Momentum | 347 | B | Ally/adversary flag on NPC card | M |
| 1702 | Changing allegiance | 347 | A | | |
| 1725 | NPC rule Familiarity: Difficulty -2 | 349 | B | Roller tick from NPC special rule lowers Difficulty | T |
| 1726 | NPC rule Guidance | 349 | B | Reminder on assist for assist re-roll | R |
| 1727 | NPC rule Proficiency | 349 | B | Roller tick: first bonus d20 free | T |
| 1728 | NPC rule Substitution | 349 | B | Roller reminder to swap department or focus | R |
| 1729 | NPC rule Threatening | 349 | B | Roller tick: re-roll one d20 when buying with Threat | T |
| 1735 | Amphibious | 350 | A | | |
| 1736 | Aquatic / Liquid Environment | 350 | A | | |
| 1737 | Camouflaged X | 350 | B | Roller tick adds X to Difficulty against NPC | T |
| 1738 | Coordination | 350 | A | | |
| 1739 | Energy Based | 350 | B | Set +2 Protection and touch Injury on card | T |
| 1741 | Fast Recovery | 350 | A | | |
| 1742 | Flight | 351 | A | | |
| 1743 | Formless | 351 | A | | |
| 1744 | Hyper-Agile: ranged +1 Difficulty | 351 | B | Attack dialog adds +1 Difficulty for ranged | T |
| 1745 | Immune to X | 351 | B | Hit dialog blocks matching damage type | T |
| 1746 | Incorporeal: +3 Protection | 351 | B | Auto-fill Protection from special rule | T |
| 1747 | Initiative X | 351 | B | Extra NPC turns in turn bar | M |
| 1748 | Intensive Training | 351 | A | | |
| 1749 | Invulnerable | 351 | B | Hit dialog support for specific weakness, staggered | M |
| 1750 | Machine | 352 | A | | |
| 1751 | Menacing X: Threat on entering scene | 352 | B | Offer Threat add when NPC placed in scene | T |
| 1752 | Mimicry | 352 | A | | |
| 1753 | Multi-Limbed: 1 Threat on a hit | 352 | B | Attack result prompts +1 Threat | T |
| 1754 | Multidimensional | 352 | A | | |
| 1756 | Night Vision | 352 | A | | |
| 1757 | Ram: Intense after Prepare | 352 | B | Attack tick applies Intense after Prepare | T |
| 1758 | Resilient: d20 ignores Injury | 352 | B | Hit dialog offers d20 roll vs Fitness | T |
| 1759 | Sense Spectrum | 352 | A | | |
| 1760 | Sturdy | 352 | A | | |
| 1761 | Threat Gesture | 352 | A | | |
| 1762 | Tool User | 352 | A | | |
| 1763 | Toxic, Poisonous, Venomous | 352 | A | | |
| 1764 | Creature qualities use p. 241 list | 352 | A | | |
| 1770 | Starfleet Officer stat block | 353 | A | | |
| 1771 | Section 31 Operative stat block | 353 | A | | |
| 1772 | Captain T'Mek stat block | 354 | A | | |
| 1773 | Rear Admiral Thy'ran stat block | 354 | C | Proud hint uses PC wording, NPC wording differs | |
| 1774 | Klingon Warrior stat block | 355 | A | | |
| 1775 | Klingon Veteran stat block | 355 | A | | |
| 1776 | Moq'var stat block | 356 | A | | |
| 1777 | Romulan Uhlan stat block | 356 | A | | |
| 1778 | Romulan Centurion stat block | 357 | A | | |
| 1779 | Major Verohk stat block | 357 | A | | |
| 1780 | Cardassian Soldier stat block | 358 | A | | |
| 1781 | Cardassian Glinn stat block | 358 | A | | |
| 1782 | Gul Tremak stat block | 359 | A | | |
| 1783 | Ferengi Menial stat block | 359 | A | | |
| 1784 | Ferengi Salesman stat block | 360 | A | | |
| 1785 | DaiMon Skel: no Deadly attacks | 360 | B | Attack dialog warns on Deadly against this NPC | R |
| 1786 | Jem'Hadar Warrior stat block | 361 | A | | |
| 1787 | Jem'Hadar First: Threat on Injury | 361 | B | Hit dialog prompts Threat add on Injury | T |
| 1788 | Taris, Vorta Overseer stat block | 362 | A | | |
| 1794 | Constitution-class | 363 | A | | |
| 1795 | Galaxy-class | 363 | A | | |
| 1796 | D7 Battlecruiser | 364 | A | | |
| 1797 | B'rel-class Bird of Prey | 364 | A | | |
| 1798 | T'Liss-class Bird of Prey | 365 | A | | |
| 1799 | D'Deridex-class Warbird | 365 | A | | |
| 1800 | Galor-class Cruiser | 366 | A | | |
| 1801 | D'Kora-class Marauder | 366 | A | | |
| 1802 | Jem'Hadar Attack Ship | 367 | A | | |
| 1803 | Jem'Hadar Battlecruiser | 367 | A | | |
| 1809 | Berengarian Dragon: Massive | 368 | B | Hit dialog needs three Injuries to defeat | T |
| 1810 | Moopsy | 368 | A | | |
| 1811 | Mugato: Venomous | 369 | A | | |
| 1812 | Neural Parasite | 369 | A | | |
| 1813 | Sehlat | 369 | A | | |
| 1814 | Talarian Hook Spider | 370 | A | | |
| 1815 | Targ | 370 | A | | |
| 1816 | Tribble | 370 | A | | |

Counts: A=196, B=177 (R=33, T=91, M=24, Z=29), C=28
