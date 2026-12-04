# Reference rows check

Checked 2026-12-04: the B and C rows of docs/reference-sort.md against src/ and CHANGELOG.md.

| Line | Rule | Page | Was | Built | Evidence or what is missing | Size if not built |
|---|---|---|---|---|---|---|
| 117 | Andorian Intense: bonus Momentum per Threat-bought d20 | 100 | B | Yes | talentfx.js TALENT_FX "Intense" (sp Andorian; bought-with-Threat dice, reminder on success of the bonus Momentum per die, can't be saved) |  |
| 119 | Bajoran Will of the Prophets | 102 | B | No | Only species text; no prompt on 3+ Threat spend and no once-per-adventure tracker. Could do: Prompt when GM spends 3+ Threat; once-per-adventure Determination tracker. | T |
| 121 | Cardassian Healthy Suspicions | 104 | B | No | Only species text; no Threat button. Could do: Button adds 1 Threat with truthful-answer reminder. | T |
| 123 | Ferengi Great Material Continuum | 106 | B | No | Only species text; no once-per-session tracker (the app has no Opportunity Cost or gear dialog). Could do: Once-per-session tracker; lowers Opportunity Cost by 1. | T |
| 124 | Human Faith of the Heart | 107 | B | Yes | play.js valueDlg: "Faith of the Heart" tick box (faithOf, TALENT_MOMENTS "value") adds 1 Momentum to the pool and logs it; CHANGELOG "Batch 2" |  |
| 126 | Orion Never at Face Value | 109 | B | No | Only species text; no once-per-scene button. Could do: Once-per-scene button costing 1 Threat. | T |
| 127 | Romulan Paranoia | 110 | B | Yes | talentfx.js TALENT_MOMENTS "Paranoia" (Romulan, moment "first"): reminder at initiative (play.js roundStartLines) and in the Threat spend dialog (push.js spendTalentNote) |  |
| 129 | Trill Patient | 112 | B | Yes | talentfx.js TALENT_FX "Patient" (sp Trill; Momentum-bought dice, bonus Momentum reminder on success) |  |
| 185 | Untapped Potential | 127 | B | No | Only the builder's lower ceiling (builder.js, charcode.js); no roll-dialog prompt for the bonus d20 after a success with bought dice. Could do: Roller tick: bought-dice success prompts bonus d20 roll. | T |
| 189 | Veteran: Determination spend d20 refund | 128 | B | No | No prompt when Determination is spent (play.js valueDlg); no d20 versus Control reminder. Could do: Reminder on spending Determination: roll d20 vs Control. | R |
| 219 | Derived Reputation 3 | n/a | C | Yes | builder.js ~1460 sets reputation "3" for every new main character; rules.js repOf defaults to 3; roller.js uses it |  |
| 228 | CO: give another character Determination | 135 | B | No | No role benefits in play (HANDOFF lists "role benefits in the dialogs" as a bigger piece, not built); Determination buttons have no give option. Could do: Determination button gives it to another character. | T |
| 229 | XO: 3 Momentum refunds ally Determination | 136 | B | No | Same: no role benefits in play; no Momentum-for-refund button. Could do: Button spends 3 Momentum, refunds ally Determination. | T |
| 230 | Ops Manager: equipment trait re-roll | 136 | B | No | No role benefits in play; roller has no equipment-trait reminder. Could do: Roller reminder when an equipment trait applies. | R |
| 231 | Chief Engineer: teams cheaper, re-roll | 136 | B | No | No role benefits in play; no re-roll tick, team cost not changed. Could do: Roller tick for Momentum re-roll; reduce team cost. | T |
| 232 | Chief of Security: cheaper teams, +1 Difficulty | 136 | B | No | No role benefits in play; no enemy Difficulty button. Could do: Button: 1 Momentum raises enemy next Attack Difficulty. | T |
| 233 | Chief Tactical: damage increase costs 1 | 137 | B | No | No role benefits in play; shipfire.js damage cost does not read the role. Could do: Fire dialog reads role, damage increase cost 1. | T |
| 234 | Flight Controller: bonus Momentum on pilot success | 137 | B | No | No role benefits in play; no pilot-success reminder. Could do: Success reminder on Conn pilot rolls. | R |
| 235 | Navigator: 1 Momentum ignores complication | 137 | B | No | No role benefits in play; no ignore-complication tick. Could do: Roller tick spends Momentum, ignores a complication. | T |
| 236 | Science Officer: extra question | 137 | B | No | No role benefits in play; no sensor-success reminder. Could do: Success reminder on sensor/tricorder tasks. | R |
| 237 | CMO: cheaper medical teams, assist Momentum | 137 | B | No | No role benefits in play; no medicine-assist reminder. Could do: Roller tick for bonus Momentum on assisted Medicine. | T |
| 239 | Counselor: re-roll assist die, rewrite value | 138 | B | No | No role benefits in play; no reminder on assisting. Could do: Reminder on assist for emotional trait. | R |
| 240 | Communications: ship die counts as 1 | 138 | B | No | No role benefits in play; the ship's assist die is not set to 1 for Computers or Communications. Could do: Ship assist die set to 1 for Computers/Comms. | T |
| 241 | Other role benefits (Bodyguard, Merchant...) | 138-139 | C | No | No role benefits in play; roles are only chosen in the builder (builder.js LP.roles) and shown as text. Could do: Mixed rules, some need extra Directive and gear. |  |
| 332 | Close-Knit Crew: +1 Momentum at scene start | 149 | B | Yes | talentfx.js TALENT_MOMENTS "Close-Knit Crew": roster.js startTalents / scene-start note says add 1 when the pool holds fewer than the holders (a reminder, not a button) |  |
| 334 | Constant Presence: no Crew Support, +1 Determination | 149 | B | Yes | support.js backCost (Constant Presence: no Crew Support to bring them back) and the Determination line in the back dialog and log |  |
| 339 | Gut Feeling: GM pays 2 more Threat | 149 | B | Yes | talentfx.js TALENT_MOMENTS "Gut Feeling" (moment "reinf"): reminder in the Threat spend dialog (push.js spendTalentNote); CHANGELOG "Batch 2" |  |
| 341 | No Hesitation: 1 Threat for first turn | 150 | B | Yes | talentfx.js TALENT_MOMENTS "No Hesitation" (moment "round"): reminder at round start (play.js roundStartLines); a reminder only, no Threat button (the owner chose reminders) |  |
| 384 | Kolinahr: Mental Discipline 1 Stress | 154 | B | Yes | rules.js SHRUG emotion and shrugCost (1 Stress with Kolinahr); "Resist an emotion (1 Stress)" button on the GM card and phone (roster.js, player.js, play.js shrugApply); CHANGELOG "Resist an emotion and Shrug off a toxin" |  |
| 430 | Inertia: Momentum for extra zone | 158 | B | No | Needs zones and Impulse; CHANGELOG "Talent coverage, the checks and the last builds" says Inertia waits for zones. Could do: Needs zones and Impulse. | Z |
| 465 | Ambush Tactics: Severity +2 | 161 | B | Yes | talentfx.js TALENT_FX "Ambush Tactics": tick adds Severity +2 (fx sev) on attacks |  |
| 468 | Crisis Management: Direct costs no Momentum | 161 | B | Yes | rules.js directCost (Crisis Management makes Direct cost 0); roller.js Direct line says "no cost (Crisis Management)" |  |
| 472 | Interrogation: free question | 162 | B | Yes | talentfx.js TALENT_FX "Interrogation": reminder of the free question on a coercion success |  |
| 480 | Steady Hands: Aim +1 Severity | 162 | B | Yes | talentfx.js TALENT_FX "Steady Hands": tick adds Severity +1 on ranged attacks (the Aim position is separate, positions.js) |  |
| 486 | Baffling Briefing: Science for Command | 162 | B | Yes | talentfx.js TALENT_FX "Baffling Briefing": reminder to swap in Science for Command |  |
| 511 | Doctor's Orders: Medicine for Command | 164 | B | Yes | talentfx.js TALENT_FX "Doctor's Orders": reminder to swap in Medicine for Command |  |
| 528 | Brak'lul: First Aid re-roll | 108 | B | Yes | sheetview.js brakNote: note beside Defeated and Dying on the sheet, card and phone; HANDOFF "Rulings" (a note, not a roller row) |  |
| 529 | Mental Discipline: 2 Stress avoids emotion | 113 | B | Yes | rules.js SHRUG emotion (2 Stress, 1 with Kolinahr) and emotionPotency (Fatigued raises emotional traits); buttons in roster.js and player.js |  |
| 530 | Superior Metabolism | 102 | C | Yes | rules.js SHRUG toxin; play.js shrugApply "Shrug off a toxin" dialog (Stress 1 to 5); CHANGELOG "Resist an emotion and Shrug off a toxin" |  |
| 585 | Award benefits once per mission | 173 | B | No | rules.js AWARDS and sheetview.js only show each award on the sheet; the roll dialog does not offer them and nothing tracks once per mission. Could do: Offer each award benefit in roll dialog; track once per mission. | T |
| 639 | Location traits on tasks aboard | 178 | B | No | No location picker in the roll dialog; traits go on the scene by hand. Could do: Location picker in roll dialog adds trait. | M |
| 673 | Comms station: Communications 1 easier | 187 | B | No | Not applied by any station or roll (ship locations are data text only). Could do: Station tick lowers Difficulty by 1. | T |
| 674 | Science station: sensor/research 1 easier | 188 | B | No | Not applied by any station or roll. Could do: Station tick lowers Difficulty by 1. | T |
| 675 | Multi-role console trait | 187-188 | B | No | No reminder or console trait helper. Could do: Reminder to create a trait; related tasks 1 easier. | R |
| 676 | Main engineering: -1 Difficulty, +1 complication range | 188 | B | No | Not applied by any roll or station. Could do: Tick applies -1 Difficulty or +1 complication range. | T |
| 679 | Holodeck simulation Threat pool | 189 | B | No | No virtual Threat pool. Could do: Separate virtual Threat pool, one per player. | M |
| 681 | Science labs once per scene, limits | 189 | B | No | No counter. Could do: Counter for once per scene and per mission uses. | T |
| 682 | Shuttlebay rules | 189-190 | B | No | Only Small Craft Readiness maths (rules.js); no shuttlebay doubling or shields-up warning. Could do: Reminder: no takeoff with shields up; readiness doubling. | R |
| 683 | Sickbay: medical tasks 1 easier | 190 | B | No | Not applied; no sickbay tick or ship assist reminder. Could do: Tick lowers Difficulty by 1, ship assist reminder. | T |
| 684 | Transporter Difficulty by pad/site | 190-191 | B | No | No transporter action sets Difficulty by route (stations.js has only the Advanced Transporters line). Could do: Transporter action sets Difficulty from route. | M |
| 685 | Shields block transporting | 191 | B | No | No warning anywhere when shields are up (stations.js transporter line is only Advanced Transporters). Could do: Warning when shields are up. | R |
| 724 | Grappler Cable d20 damage check | 196 | B | No | No Grappler Cable roll; only the special-rule text on the ship card. Could do: Button rolls d20 over Weapons, damages cable. | T |
| 725 | Landing Gear action | 196 | B | No | No Landing Gear action in stations.js STATION_ACTS. Could do: New station action with Reserve Power cost and roll. | M |
| 727 | Saucer Separation halved systems | 196 | B | Yes | rules.js sepSection and stations.js "Emergency saucer separation" (halved systems, Scale -1, a new card for the other section); CHANGELOG "Saucer separation and reconnection" |  |
| 728 | Saucer Separation and Reconnect | 196 | B | Yes | stations.js "Saucer separation" (Control + Conn, Difficulty 3, assisted by Structure + Engineering) and "Reconnect the saucer" (rules.js sepRejoin); CHANGELOG "Saucer separation and reconnection" |  |
| 745 | Dependable Workhorse: Reliable | 216 | B | No | Only the service record text on the card; no roller tick. Could do: Ship roll tick: 1 Momentum ignores complications. | T |
| 746 | Hope Ship: Mission of Mercy | 216 | B | No | Not applied; HANDOFF parks service records in play (the owner's call, her ship has none). Could do: Reminder on first enemy attack: Threat spend. | R |
| 749 | Survivor: Ready for Battle | 216 | B | No | Not applied; HANDOFF parks service records in play (the owner's call). Could do: Reminder at initiative: GM pays 1 more Threat. | R |
| 767 | Adaptable Energy Weapons | 218 | B | No | Only repeatable talent choice in rules.js; no alternate energy type or +1 complication range in the Fire dialog. Could do: Fire dialog option: alternate energy type, +1 complication range. | T |
| 769 | Advanced Emergency Crew Holograms | 219 | C | No | No hologram supporting characters made with the ship. Could do: create them as supporting characters at half Computers, switch on or off (size M). |  |
| 771 | Advanced Research Facilities | 219 | C | No | Text only. Could do: a roll reminder for two more questions on a research task aboard (size R). |  |
| 772 | Advanced Sensor Suites | 219 | B | No | CHANGELOG "Tellarite Sturdy's shrug-off" says it is not built (no second assist die); waiting on the owner. Could do: Roller option for 2d20 assist. | T |
| 775 | Annular Confinement Jacketing | 219 | C | A | Energy weapons at warp at Close range, +1 Difficulty: the app has no ranges or warp positions, so nothing for the app to do. |  |
| 776 | Automated Defenses | 219 | B | No | Not prompted at round end. Could do: end-of-round reminder of the free energy attack (size R). | R |
| 777 | Automatic Return | 219 | C | A | Ship and shuttles fly home after 10 days without orders: a story effect, nothing to track. |  |
| 778 | Backup EPS Conduits | 219 | B | Yes | ships.js shaken handling rolls the d20 against Structure (powerSaved in rules.js); CHANGELOG "Batch 3" |  |
| 780 | Cloaking Device | 220 | B | No | Only shipTalentReq's reminder about the requirement and the Fire dialog's +2 against a hidden target (shipfire.js fHid); no Cloak action or Cloaked trait toggle (size M). Could do: Cloak action and Cloaked trait toggle. | M |
| 781 | Command Ship | 220 | C | A | The roller's ship assist already lets the GM pick any ship system and department (roller.js rSys, rSDept), so a Command task can take Communications + Command. |  |
| 783 | Dedicated Subspace Transceiver Array | 220 | C | No | Text only. Could do: reminder to re-roll the ship's assist dice on message tasks (size R). |  |
| 787 | Electronic Warfare Systems | 221 | C | A | Raising a trait's Potency or covering a second ship is done by hand on the scene trait; the app has no step to add. |  |
| 788 | Emergency Medical Hologram | 222 | C | No | No EMH stat block among the ready NPCs (data/npcs.json has none). Could do: add it as a ready NPC (size M). |  |
| 789 | Expanded Emergency Medical Facilities | 222 | C | No | Text only. Could do: reminder on diagnosis for the patients count and Impact +1 (size R). |  |
| 793 | Extensive Medical Laboratories | 222 | C | No | Text only. Could do: reminder of Impact +1 on extended medical tasks in sickbay (size R); tracker.js has Impact but no talent links. |  |
| 798 | High-Resolution Sensors | 223 | B | No | Text only. Could do: success reminder of 1 bonus Momentum on Sensor-assisted tasks (size R). | R |
| 799 | Improved Damage Control | 223 | C | Yes | stations.js shipActBox: reminder to re-roll one d20 on patching and Impact +1 in an extended repair; CHANGELOG "Batch 3" |  |
| 801 | Improved Impulse Drive | 223 | C | No | No Impulse minor action in the station dialog (stations.js), so nothing to hang the +1 Difficulty on. Could do: a reminder or condition after Impulse (size R). |  |
| 802 | Improved Power Systems | 223 | B | Yes | rules.js regainDiff (Difficulty 1 lower, minimum 1) used by stations.js Regain Power; the 1 Momentum ignore-complications reminder in shipActBox; CHANGELOG "Batch 3" |  |
| 803 | Improved Probe Bay | 223 | C | No | No probes or zone ranges in the app (Launch Probe is also unbuilt). Could do: nothing without zones. |  |
| 804 | Improved Reaction Control System | 223 | C | A | Difficult terrain Momentum costs need zones and terrain, which the app does not have; nothing to do until zones exist. |  |
| 805 | Improved Shield Recharge | 224 | B | Yes | rules.js regenAmount (Engineering +1, +3 per Momentum) and stations.js shipActResult (Improved Shield Recharge); CHANGELOG "Batch 3" |  |
| 806 | Improved Warp Drive | 224 | B | Yes | stations.js shipActRoll rolls the d20 against Engines when going to warp and keeps Reserve Power on success (rules.js powerSaved); CHANGELOG "Batch 3" |  |
| 807 | Modular Laboratories | 224 | C | No | Science labs are not built (see line 681). Could do: counter for labs set up (size T). |  |
| 810 | Reduced Sensor Silhouette | 224 | C | No | Text only. Could do: reminder on Scan and Sensor Sweep against this ship (+1 Difficulty) (size R). |  |
| 811 | Redundant Systems | 224 | B | No | rules.js SHIP_TALENT_CHOICE only stores the chosen system; no once-per-adventure patch button on a breach (size T). Could do: Once-per-adventure breach patch button on breaches. | T |
| 812 | Rugged Design | 225 | C | No | Text only. Could do: reminder on patch and repair rolls (re-roll a d20, second breach) (size R). |  |
| 813 | Secondary Reactors | 225 | C | Yes | stations.js Reroute Power row: "Secondary Reactors: 2 Momentum to keep Reserve Power" tick box, once a scene (c.secUsed) |  |
| 815 | Sophisticated Astrometrics Facilities | 225 | C | No | Text only. Could do: reminder on plotting a course (re-roll a d20) (size R). |  |
| 816 | Transport Inhibitors | 225 | C | A | Transporting is not an action the app runs, so there is nothing to switch off; the GM rules it. |  |
| 817 | Variable Geometry Warp Field | 225 | C | No | Text only. Could do: reminder on the Warp action (ignore one trait) (size R). |  |
| 818 | Wormhole Relay System | 225 | C | No | Text only. Could do: reminder on wormhole science tasks (2 Difficulty easier) (size R). |  |
| 849 | Escaping tractor beam: four escape rolls | 231 | B | Yes | stations.js four "Break free" actions (Operations, Tactical, Sensors, Helm) at Difficulty equal to the holding beam's Strength, offered only while held; CHANGELOG "The small rules from the review list" |  |
| 901 | Equipment trait eases/enables tasks | 238 | B | No | No gear inventory; equipment traits are added as scene traits by hand. Could do: Needs gear inventory to auto-ease. | Z |
| 903 | Fetching items costs Opportunity | 238-239 | B | No | No fetch-item action and no gear list to charge Momentum from. Could do: Fetch-item action charging Momentum; needs gear list. | Z |
| 904 | Opportunity cost by item type | 239 | B | Partly | Escalation shows when a weapon is obtained (attack.js atkEsc reads the weapons table cost); the Opportunity cost is not shown or charged. | Z |
| 907 | Escalation cost of aggressive items | 239 | B | Yes | attack.js atkEsc / escPay and rules.js gearEsc: a character obtaining a weapon adds its Escalation as Threat, once per kind (c.drawn); CHANGELOG "Batch 6" |  |
| 908 | Item with both Opportunity and Escalation | 239 | B | Partly | Escalation half is built (attack.js atkEsc, once per kind); the Opportunity half is not charged. | Z |
| 909 | Carrying capacity, Overburdened | 240 | B | No | No inventory, carry count or Overburdened. Could do: Carry count and Overburdened; needs inventory. | Z |
| 911 | Personnel teams trait | 240 | B | No | No team trait with an Opportunity cost; teams are added as scene traits by hand. Could do: Create a team trait with Opportunity cost. | M |
| 920 | Accurate: re-roll two dice after Aim | 241 | B | Yes | positions.js and rules.js aimRerolls: Accurate lets Aim re-roll two dice (Inaccurate none); the phone does the same (player.js) |  |
| 923 | Cumbersome: needs Prepare | 241 | B | No | No Cumbersome check on personal weapons (only listed in the weapon's qualities text). Could do: Reminder on attack with Cumbersome weapon. | R |
| 924 | Debilitating: treatment +1 Difficulty | 241 | B | No | Injuries do not record the weapon that caused them; no treatment reminder. Could do: Reminder on treating injury from such weapon. | R |
| 925 | Grenade: three attacks | 241 | B | No | No ammunition or gear count for grenades. Could do: Ammo count; needs gear tracking. | Z |
| 927 | Inaccurate: no Aim benefit | 242 | B | Yes | positions.js aimNote and rules.js aimReroll: an Inaccurate weapon gains nothing from Aim (GM roller and phone, player.js) |  |
| 934 | Improvised weapons | 242 | B | No | No improvised weapon builder for the crew; NPC weapons can be typed in by hand. Could do: Builder dialog for improvised weapon, always Cumbersome. | M |
| 952 | Environment suit waives cost | 245 | B | No | No gear inventory or environment to waive the cost against. Could do: Needs gear inventory and environment. | Z |
| 963 | Medical devices in sickbay cost less | 246 | B | No | No gear list or sickbay location. Could do: Needs gear list and location. | Z |
| 965 | Emergency surgical kit single use | 246 | B | No | No gear list; no single-use tracker. Could do: Single-use tracker; needs gear list. | Z |
| 968 | Audio receiver reduces complication range | 247 | B | No | The roller's complication range field is set by hand; no gear list sets it. Could do: Gear tick lowers complication range; needs gear list. | Z |
| 979 | Four trait kinds and durations | 251 | B | No | Scene traits are one list with potency only (roster.js); no kind field or duration note. Could do: Kind field on scene traits with duration note. | M |
| 983 | Changing traits: Difficulty 2 task | 252 | B | No | No create or remove a trait preset in the roller; the GM sets Difficulty 2 by hand. Could do: Roller preset: create/remove trait at Difficulty 2. | T |
| 1007 | Assisting costs assistant's turn | 256 | B | Partly | roller.js shows "assisting uses up their turn" with a note if they already acted; it does not mark the assistant's turn as used. | T |
| 1013 | Opposed: either side can be assisted | 258 | B | No | opposed.js has no assist control for the resister's side (only factors and dice they buy). Could do: Add assist control to defender's roll. | T |
| 1034 | Swift Action: 2 Momentum, extra major action | 260 | B | Yes | roller.js rollExtra and rules.js EXTRA_MAJOR / extraMajorUsed: "A second major action this turn" tick, 2 Momentum, +1 Difficulty, once a round (GM roller and phone); CHANGELOG "Batch 2" |  |
| 1035 | Extra Minor Action: 1 Momentum | 260 | B | No | No per-turn minor action counter and no 1 Momentum extra minor action (only a comment in rules.js). Could do: Per-turn minor action tracker with Momentum spend. | M |
| 1040 | Spends once per task or round unless Repeatable | 261 | B | No | No enforcement; spends are not disabled once used. Could do: Disable spends already used this task or round. | T |
| 1099 | Extended task Difficulty applies to every task | 271 | B | No | tracker.js keeps Difficulty on the track; the roller is not linked to a track. Could do: Link roller to track so Difficulty fills in. | M |
| 1106 | Breakthrough effect applied to track | 272 | B | Partly | tracker.js alerts at a breakthrough box ("Change something about the situation") and "See typical effects" text; no buttons change Difficulty or Resistance. | T |
| 1139 | GM picks who goes first | 277 | B | No | No suggestion of the highest Daring at round start. Could do: reminder naming the PC with the highest Daring (size R). | R |
| 1140 | NPCs go first for 1 Threat | 277 | B | Yes | push.js spend dialog lists "NPC acts first in a conflict: 1" from data/gm.json with a Spend button |  |
| 1155 | Fatigued recovers only by rest | 278 | B | Yes | rules.js recoverOk: a Fatigued character cannot clear their own Stress with Momentum; Rest (positions.js restDlg) is the other way; CHANGELOG "Batch 2" |  |
| 1156 | Recover Stress with Momentum, max 3 | 278 | B | Yes | positions.js recoverBox and rules.js RECOVER (2 Momentum each, 3 at most per task, to self or ally; phone too, playerRecover); CHANGELOG "Batch 2" |  |
| 1157 | Rest: breather 4, break 8, sleep all | 278 | B | Yes | positions.js restDlg and rules.js REST (breather 4, break 8, sleep all; amount can be changed; everyone here option); CHANGELOG "Batch 2" |  |
| 1171 | Asker adds Stress per 2 Momentum | 280 | B | Yes | rules.js socialSeverity (+1 severity per 2 Momentum) and sheets.js resistDlg "Resist with Stress"; CHANGELOG "Batch 6" |  |
| 1180 | Lies add to severity and complication range | 281 | C | Yes | rules.js socialSeverity counts each lie that worked, read as +1 severity (HANDOFF "Resisting a request" ruling); the dialog reminds that each lie widens the liar's complication range |  |
| 1183 | Evidence adds to severity | 282 | C | Yes | rules.js socialSeverity counts each piece of evidence accepted; CHANGELOG "Batch 6" |  |
| 1185 | Players checking every NPC: +1 Threat | 282 | B | No | No button or reminder for Threat when players check every NPC. Could do: quick button adding 1 Threat per check (size R). | R |
| 1199 | Four ranges and Reach | 286 | B | Partly | Reach is built as a position (positions.js posReach, rules.js reachDiff); the four ranges need zones, which the app does not have. | Z |
| 1200 | Reach: non-melee tasks +1 Difficulty | 286 | B | Yes | rules.js reachDiff and roller.js rollSetup: within Reach of an enemy adds +1 Difficulty to any task but a melee attack (GM roller and phone); CHANGELOG "Batch 2" |  |
| 1201 | Movement: minor action up to Medium range | 286 | B | No | Needs zones and ranges; the app has none. Could do: Needs zones and ranges. | Z |
| 1204 | Perception Difficulty by range | 286 | B | No | Needs zones and ranges; the app has none. Could do: Needs zones and ranges. | Z |
| 1210 | Difficult terrain Momentum costs | 287 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1211 | Obstacle costs | 287 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1212 | Leaving terrain costs Momentum | 287 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1218 | Prone effects | 288 | B | Yes | rules.js attackStance and positions.js: Prone chip; +1 Difficulty from Medium range or further, 2 bonus Momentum up close, +1 Protection in cover (attack dialog "From Medium range or further" tick); CHANGELOG "Batch 2" |  |
| 1223 | One minor action per turn | 288 | B | No | No per-turn minor action counter. Could do: Per-turn minor action counter; second costs 1 Momentum. | T |
| 1227 | Movement minor action limits | 288 | B | No | Needs zones and Reach for movement; only Reach as a tick exists. Could do: Needs zones and Reach. | Z |
| 1234 | One major action per turn, max two per round | 289 | B | Yes | roller.js rollExtra, rules.js EXTRA_MAJOR and extraMajorUsed: a second major action once a round costs 2 Momentum and +1 Difficulty; the roller says two is the most; CHANGELOG "Batch 2" |  |
| 1239 | Direct: spend 1 Momentum, ally acts | 289 | B | Yes | roller.js rollDirector / rules.js directCost: Direct spends 1 Momentum (0 with Crisis Management), the leader assists with Control + Command, uses the leader's turn; HANDOFF "Direct" ruling |  |
| 1241 | Guard: Insight + Security, +1 Difficulty to attackers | 289 | B | Yes | positions.js posDlg "Roll Guard" (Insight + Security, Difficulty 0 or 1 for an ally) and rules.js attackStance: attacks on a guarded character are +1 Difficulty; CHANGELOG "Batch 2" |  |
| 1245 | Sprint: two zones | 289 | B | No | Needs zones; the app has none. Could do: Needs zones. | Z |
| 1252 | Melee within Reach, ranged must see | 290 | B | No | Needs zones, Reach and visibility; only the attack dialog's text says "within Reach" or "must be visible". Could do: Needs zones, Reach and visibility. | Z |
| 1272 | Treated injury has no penalty | 292 | B | No | Injury chips have no treated flag. Could do: treated flag on the injury chip (size T). | T |
| 1273 | Full treatment: Control + Medicine, hours | 292-293 | B | No | No treatment helper; only the Revive (First Aid) button for a Defeated character (roster.js). Could do: Difficulty and hours from severity (size T). | T |
| 1282 | Assist as a reaction uses turn | 291 | B | Partly | Same as line 1007: roller.js notes that assisting uses their turn; the turn is not marked used. | T |
| 1290 | Extra Minor Action: 1 Momentum | 293 | B | No | No minor action counter (see line 1035). Could do: Same as per-turn minor action counter. | T |
| 1293 | Extra Major Action: 2 Momentum, +1 Difficulty | 293 | B | Yes | roller.js rollExtra: second major action, 2 Momentum, +1 Difficulty (same as line 1234); CHANGELOG "Batch 2" |  |
| 1305 | Contact between ships | 295 | B | No | Needs zones; the app has none. Could do: Needs zones. | Z |
| 1313 | Go to warp: move Engines in zones | 295 | B | No | Needs zones and positions; the app has none. Could do: Needs zones and positions. | Z |
| 1331 | Starship difficult terrain | 297 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1332 | Starship terrain costs | 297 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1334 | Hazardous terrain paid in Threat | 297 | B | No | Needs zones and terrain; the app has none. Could do: Needs zones and terrain. | Z |
| 1339 | One major and one minor per ship turn | 298 | B | Partly | A second major action is counted per round (roller.js rollExtra, applies to station rolls too); no one-major-and-one-minor counter per ship turn. | T |
| 1340 | Second major action by Direct or 2 Momentum | 298 | B | Yes | roller.js rollExtra: Direct or 2 Momentum with +1 Difficulty, never both, two at most per round (extraMajorUsed); station rolls go through the same roller |  |
| 1345 | One station per character per turn | 299 | B | No | stations.js "Who takes the action" picks a name only; nothing marks a station or the character used this turn. Could do: Mark station used this turn. | T |
| 1357 | Override: +1 Difficulty from another position | 300 | B | No | Override is not a station action (only Multi-tasking's reminder in talentfx.js); no +1 Difficulty tick. Could do: station action tick adding +1 Difficulty (size T). | T |
| 1365 | Assist from command: two characters | 301 | B | Partly | roller.js supports a second assistant (rAsst, "only the first is free"); no reminder tied to the Command station. | R |
| 1367 | Direct: 1 Momentum, ally acts | 301 | B | Yes | roller.js rollDirector / rules.js directCost: Direct spends 1 Momentum and adds the leader's Control + Command assist (same as line 1239) |  |
| 1372 | Transport from bridge +1 Difficulty | 301, 303 | B | No | No transporter action in stations.js; no +1 Difficulty from the bridge. Could do: Transporter action adds +1 from bridge. | T |
| 1377 | Impulse: 2 zones | 302 | B | No | Needs zones; there is no Impulse action in stations.js. Could do: Needs zones. | Z |
| 1378 | Thrusters: fine moves | 302 | B | No | Needs zones; there is no Thrusters action in stations.js. Could do: Needs zones. | Z |
| 1394 | Reroute Power bonus for next action | 303 | B | Yes | rules.js rerouteOn / rerouteUse and roller.js: the ship's assist die counts as 1 and complications count double, used up with the roll; CHANGELOG "Reroute Power in line with the book" |  |
| 1395 | Transport from operations +1 | 303 | B | No | No transporter action; no +1 Difficulty add (same as line 1372). Could do: Same transporter Difficulty add. | T |
| 1401 | Calibrate Sensors | 304 | B | No | No Calibrate Sensors action in stations.js (shipfire.js has Calibrate Weapons only). Could do: tick for the next sensor roll (size T). | T |
| 1402 | Launch Probe | 304 | B | No | No Launch Probe action and no probe as a small craft. Could do: create a probe card (size M). | M |
| 1403 | Sensor tasks +1 per range | 304 | B | No | Needs ranges; the Sensor Sweep row's text mentions it only. Could do: Needs ranges. | Z |
| 1414 | Prepare: shields up/down, arm weapons | 305 | B | Yes | stations.js "Prepare: shields" and "Prepare: weapons" (c.shieldsDown, c.disarmed); shipfire.js refuses to fire while disarmed; CHANGELOG "Batch 3" |  |
| 1466 | Repair time multiplied by Potency | 310 | B | No | No repair time from Potency. Could do: show the repair time on a repair roll (size R). | R |
| 1471 | Stabilize the Reactor extended task | 311 | B | Yes | stations.js core stab: "Start Stabilize the reactor" as an extended task, Progress equal to Engines, Difficulty 3; CHANGELOG "Batch 3" |  |
| 1549 | Threat raises Difficulty before dice bought | 320 | B | No | The Threat dialog (push.js spendDlg) has no raise-Difficulty row and nothing locks the order against bought dice. Could do: Threat dialog row to raise Difficulty, locked once dice bought. | T |
| 1561 | Mark traits beneficial or detrimental | 322 | B | No | Scene traits carry potency only; no beneficial or detrimental flag. Could do: Flag on traits that block assist, Initiative, or change Protection. | M |
| 1585 | Escalation adds 1 Threat | 325 | B | No | No Escalation prompt or button; Threat can be added with the pool controls by hand. Could do: button adding 1 Threat with a declare-first reminder (size T). | T |
| 1588 | Threatening circumstances 1 or 2 Threat | 325 | B | No | No Threat field when a scene is created (roster.js). Could do: Threat field on scene creation. | T |
| 1589 | Menacing NPCs add Threat on appearing | 325 | B | Yes | npcrules.js npcArrivals: Menacing X adds X Threat when the NPC enters the active scene (not while hidden); CHANGELOG "Batch 6", HANDOFF "Menacing" ruling |  |
| 1607 | Immediate hazard cost | 327 | B | No | Hazard costs are text and a table in the rules entries (data/gm.json hazard-costs); no calculator. Could do: hazard cost calculator (size M). | M |
| 1608 | Lingering hazard per round | 327 | B | No | No per-round hazard tracker per scene (size M). Could do: Per-round hazard tracker per scene. | M |
| 1609 | Divide the group cost | 327 | B | No | Listed in the Threat dialog (data/gm.json narrative-threat) with the cost in words; the cost is not computed from the number of PCs in the larger part. Could do: Compute cost from number of PCs in larger part. | T |
| 1611 | Reversal once per adventure, 2 Threat per PC | 328 | B | No | Listed in the Threat dialog in words only; no cost per PC and no once-per-adventure memory. Could do: Button computes cost, remembers once per adventure. | T |
| 1612 | Environment takes a turn each round | 328 | B | No | No environment slot in the turn bar (roster.js, play.js). Could do: Environment slot in initiative tracker. | M |
| 1613 | Hazard Severity table | 328 | B | No | Text table only (data/gm.json hazard-costs); no calculator. Could do: Same hazard cost calculator. | M |
| 1614 | Hazard Damage (starship) table | 328 | B | No | Text table only (data/gm.json hazard-costs); no calculator for ships. Could do: Same hazard cost calculator for ships. | M |
| 1621 | Breakthrough effects | 330 | B | Partly | tracker.js alerts at each breakthrough box and offers "See typical effects" text; no buttons apply Difficulty, Resistance or Progress changes to the track. | T |
| 1630 | Setback results, escalation +2 Threat | 331 | B | Partly | tracker.js alerts at each setback box with typical effects text; no buttons, and the +2 Threat for escalation is not added. | T |
| 1688 | NPC value against them: +3 Personal Threat | 346 | B | Yes | npcrules.js NPC values dialog: "It works against them" adds 3 Personal Threat; CHANGELOG "Batch 6" |  |
| 1689 | NPC value helping: spend 3 Threat | 346 | B | Yes | npcrules.js NPC values dialog: spends 3 Threat (Personal first) for one of Determination's benefits; CHANGELOG "Batch 6" |  |
| 1701 | Ally NPC uses group Momentum | 347 | B | Yes | roster.js Ally/Adversary button (c.ally, crewSide): an ally uses group Momentum and adds Threat; CHANGELOG "Batch 6", HANDOFF "Allies" ruling |  |
| 1725 | NPC rule Familiarity: Difficulty -2 | 349 | B | No | NPC special rules Familiarity, Guidance, Proficiency, Substitution and Threatening are text on the NPC card only (npcrules in rules.js reads none of them); no roller hook. Could do: roller tick from the NPC's rule lowering Difficulty by 2 (size T). | T |
| 1726 | NPC rule Guidance | 349 | B | No | Text only on NPC cards. Could do: reminder on assist for the assist re-roll (size R). | R |
| 1727 | NPC rule Proficiency | 349 | B | No | Text only on NPC cards. Could do: roller tick, first bonus d20 free (size T). | T |
| 1728 | NPC rule Substitution | 349 | B | No | Text only on NPC cards. Could do: roller reminder to swap department or focus (size R). | R |
| 1729 | NPC rule Threatening | 349 | B | No | Text only on NPC cards. Could do: roller tick, re-roll one d20 when buying with Threat (size T). | T |
| 1737 | Camouflaged X | 350 | B | No | CHANGELOG "The small rules from the review list" leaves Camouflaged as text; the roller does not add X to Difficulty. Could do: Roller tick adds X to Difficulty against NPC. | T |
| 1739 | Energy Based | 350 | B | No | CHANGELOG "The small rules from the review list" leaves Energy Based as text; no +2 Protection or touch Injury on the card. Could do: Set +2 Protection and touch Injury on card. | T |
| 1744 | Hyper-Agile: ranged +1 Difficulty | 351 | B | Yes | rules.js attackStance and npcRules hyperAgile: ranged attacks against it are +1 Difficulty (GM attacks only, not phone attacks); CHANGELOG "The small rules from the review list" |  |
| 1745 | Immune to X | 351 | B | Partly | rules.js npcRules immunePain and roster.js hit dialog: Immune to Pain makes a Stun hit "No effect"; other Immune to X (cold, heat, poison, vacuum) are text only. | T |
| 1746 | Incorporeal: +3 Protection | 351 | B | Yes | rules.js creatureProt (Incorporeal +3 Protection) used by roster.js protOf; CHANGELOG "The small rules from the review list" |  |
| 1747 | Initiative X | 351 | B | Yes | rules.js npcRules initiative and play.js: X turns a round, the row says "turns 1 of 2"; CHANGELOG "Batch 6" |  |
| 1749 | Invulnerable | 351 | B | Yes | rules.js npcRules invulnerable and roster.js hit dialog: no Injury unless "uses its weakness" is ticked, Staggered chip, Wrathful adds 2 Threat; CHANGELOG "Batch 6" |  |
| 1751 | Menacing X: Threat on entering scene | 352 | B | Yes | npcrules.js npcArrivals (Menacing X adds X Threat on entering the scene, not while hidden); CHANGELOG "Batch 6", HANDOFF "Menacing" ruling |  |
| 1753 | Multi-Limbed: 1 Threat on a hit | 352 | B | Yes | attack.js applyhit with rules.js npcRules multiLimbed: its hit adds 1 Threat; CHANGELOG "The small rules from the review list" |  |
| 1757 | Ram: Intense after Prepare | 352 | B | No | CHANGELOG "The small rules from the review list" leaves Ram as text. Could do: attack tick applying Intense after Prepare (size T). | T |
| 1758 | Resilient: d20 ignores Injury | 352 | B | Yes | roster.js hit dialog (hitGate): Resilient's d20 against Fitness before any avoid choice, with real-dice buttons; CHANGELOG "Batch 6" |  |
| 1773 | Rear Admiral Thy'ran stat block | 354 | C | Partly | talentfx.js "Proud and Honorable" reminder shows for the NPC but is worded for a player ("adding Threat"); the NPC pays from the pool. Accomplished Strategist and Counter-Ploy stay text. |  |
| 1785 | DaiMon Skel: no Deadly attacks | 360 | B | No | Attack dialog does not warn on a Deadly attack against this NPC. Could do: warning (size R). | R |
| 1787 | Jem'Hadar First: Threat on Injury | 361 | B | No | No Threat prompt when a Jem'Hadar First takes an Injury (size T). Could do: Hit dialog prompts Threat add on Injury. | T |
| 1809 | Berengarian Dragon: Massive | 368 | B | Yes | rules.js npcRules massive and roster.js hit dialog: three Injuries to defeat ("Take the Injury 1 of 3: Massive"); CHANGELOG "Batch 6" |  |

Counts (205 of 205 rows checked): Yes 62, Partly 12, No 125, C rows reclassed as A 6.
