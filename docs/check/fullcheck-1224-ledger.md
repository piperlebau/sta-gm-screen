# Lead's ledger: findings read in the book (2026-12-23)
CONFIRMED fix:
- D43 conflict.json[0]: "more minor actions" -> one extra (p288, p293 once per turn).
- D663 Circumspect: Difficulty cut chosen before rolling; bonus Momentum on success (species p117).
- D470 Born Near a Warp Core: ignore one complication per scene; roll not limited (species p21).
- D469 Amiable: meaningful = whole breather, half a break, an hour of a longer rest (species p20).
- D604 Blue Orion: may take Orion talents too (species p8 Species Variants: general for dual-trait variants) -> builder.
- D204 Skel: free d20 only on a task to make a deal / persuade such an enemy (core p360).
- D68 armour: armour that's part of standard uniform (Klingon, Cardassian) Escalation 0 (p239).
- D77 environment suit: TM p43 Starfleet uniforms (32nd c.) count as an environmental suit.
- D73 multi-key: Blue Orion Piratical Understanding gives one as standard issue (species p89).
- D163/D160 Counter-Ploy: Threat Difficulty raises before player buys d20s (core p320 box).
- D393/D394 Galor: book misprints pages 213/214; rules on 223/225 (core p366 vs D'Kora p366 line 72).
KNOWN/RULED: D61 tie (ruled A2); D353 Constitution Resistance (her 12-10 ruling); D170/171 Moq'var Hardy (noted); D213 Shroud 2 (noted); D69/D74 enhancers (pending her call).
TO READ: D16, D19, D24, D28 (c24 flavour); D67 Not available; D206/D211 Jem'Hadar weapons; D174 Uhlan focuses; D271/272; D378, D384, D395 ships; D428 Member World trait; D682 Eidetic.
- D428 Constitution spaceframe: third trait "Member World Starship (depending on species crewing)" (core p198) -> add.
- D174 Romulan Uhlan: CALL. Printed focuses (p356) are word for word T'Mek's (p354): likely a copy error; Minor NPC steps (p348) give none. Literal = add; app leaves out.
BOOK INCONSISTENT, app follows the specific stat block (note only?): D206/D211 Jem'Hadar plasma rifle Deadly 4 in blocks (p361) vs 5 in table (p243).
- D927 Spending Threat reinforcements: in a conflict, arrive at the start of a round and can act that round (core p326) -> add.
- D932 Time pressure: GM "may" add an interval per complication (core p269) -> make optional.
- D916 Re-rolls: core p253 silent on re-rolling a die twice; Species p125 says not "as normal" -> add a one-line note (both books literal).
- D67 Weapons: Warrior's Spirit (core p153) bat'leth or mek'leth standard issue; TM p43 32nd c. rifle mode = Prepare, Escalation 2, no Opportunity; improvised weapon may need a trait first (p242). "Not available" gloss -> GM's discretion, usually a task (p239).
  GEAR CODE: startingGear should give Warrior's Spirit's blade and Piratical Understanding's multi-key as standard issue.
- D94 Challenges: timed challenge lacks p269's options: on success 2 Momentum to cut an interval; on a failure add 2 Threat to cut one.
- D95 NPC categories: Notable/Major avoid consequences as well as injuries (p278); Notable once per scene covers both.
- D69 Tools row says "Opportunity 1, three needed" vs D74's 3 for the set -> make consistent with her enhancer call.
CODE (batch 14):
- C962 counterattack: winner may instead move out of Reach (p290) -> add option. VERIFIED.
- C942 NPC Escalation option: added when brought into the scene for 1 Threat (p347), not at first attack. VERIFIED. (A&A p79 "Escalation 2" variant: to read.)
- C997/C1006 Orb Experience: +1 value (p151) not counted in value slots. VERIFIED.
- C1029 favor: "+1 ship, or 2 if admiral" are alternatives (p172 example max 4) -> cap 4, not 5. VERIFIED (literal "or").
- C949/C950 pages: Reach +1 on p286; opposed on p256. TO READ quickly.
- C954 Cortical Node two attributes (species p77); C965 free-Deadly talents (Killer's Instinct p153 etc.); C968 NPC keep initiative (p260); C975 Ready for Battle (p216) not surfaced; C982 lifepath steps 5 and 7 can't be rolled (p127, p132); C993/C1035 talent standard-issue items (p153 Warrior's Spirit, p151 Ushaan-tor, sp108 Terran dagger, sp89 multikey, sp111 heirloom); C1009 Reputation extra questions (p170, c23 p18); C1019 milestones species extras (sp76, sp91). TO READ. VERIFIED: Killer's Instinct, Cortical Node, Ready for Battle, steps 5 and 7, Ushaan.
- C983/984/1004 Untapped Potential 11s/4s: her earlier ruling; qs Kemal supports. No change.
CODE (batch 16), all verified unless marked:
- rules.js:1125 comment still lists "seeing through a lie" as tie-to-first-roller -> fix comment (A2).
- C1221/C1222 environment turn: p328 a turn within the normal order, not at the start of the round. FEATURE-SIZED.
- C1176 etc. Reroute Power: small craft only to enable actions that need power (p232) -> no assist benefit for small craft.
- C1179 Create a Trait not Repeatable: once per task (p261) -> phone and roller labels/limits.
- C1148 phone Prone text: +1 Protection in Cover while prone; no movement major actions (p288).
- C1183 phone: winner may move out of Reach (p290) (same as C962).
- C1166/1167/1248/1249: extra major action by Threat: her 12-17 ruling (p288); comments out of date -> fix comments only.
- Pages: C1185 Persistent p227; C1202 costs p239; C1208 Inaccurate p242; C949 Reach p286; C950 opposed p256.
- C1146 Defeated blocks Mental Discipline/Superior Metabolism: app's own call (book silent) -> keep, label as ruling.
- C1202 also argues Escalation not waived with no hurry: she ruled B1 12-23. No change.
CODE (batch 15):
- C1073 stressMaxOf misses Resolute (+Command, p152), Paranoia (+Security, sp109), Calm Under Pressure (Control for Fitness, sp118), Cold-Blooded Supremacy (+3, sp125). WRONG (check at fix time by running it).
- C1079 Sense Spectrum (p352): no darkness/disguise effect in the book -> drop the app's added line. VERIFIED.
- C1085 NPC Threat: pool, Personal Threat or both in any combination (p346); app forces Personal first. VERIFIED.
- C1134 Patience Before Aggression: +1 Momentum when your turn begins (sp103); app adds when ticked done. VERIFIED.
- C1045 Merchant: others' unavailable items +1 Threat each (p138). C1049 standalone hypospray (Opp 1, p243) wrongly removed with no medkit. C1051 Great Material Continuum (p106), Expert Quartermaster (sp15) cut Opportunity. C1097 GM-side Threat Gesture win gives no Momentum-to-Threat. C1118 Superior Ambition (sp64) not offered. C1125 Slowing (p227) doesn't block Keep the Initiative.
- Pages: C1057 consequence track p331; C1076/1077 A&A pages are PDF pages (+4): Gorn 64, Tholian 96, Borg 40; C1113/1122/1124 Spirit of Discovery p152; C1126 NPC ship turns p296.
CODE (batch 17):
- C1333/1340/1343/1344 Toolkit p38 No Time to Rest: 2 Threat at scene end: no rest/Stress recovery, no shield or Reserve Power reset, lingering effects stay, no Momentum loss -> FEATURE. VERIFIED.
- C1308 Durable (A&A p20): some Minor NPCs may spend Threat to Avoid Injury -> app lacks Durable. VERIFIED.
- C1290 Escalation chip only when NPC brought in (p347) (= C942).
- C1254/C1315 NPC Threat any combination (= C1085).
- C1279 GM-side Deadly cost exceptions (= C965).
- C1276 Succeed at Cost: GM may raise complications (p259); Area attacks may SaC (p241).
- C1252 one assist "except with GM's permission" (p178) -> wording.
- C1303 Get Down! p161.
CALLS (book ambiguous): C1307/1316 forcefield sacrifice reading (p245 vs A&A p79); C1253/1260 extra major action Threat and "after a successful task" (p288 vs 260/264/298; her 12-17 ruling); C1262 undefined open department; C1295 ally Escalation; C1347 Reserve Power end point; C1352 "Protection 2" stacking.
CODE (batch 18):
- C1447/C1446 stressRule: confirmed by two checkers running the regex (Resolute, Paranoia, Cold-Blooded Supremacy, Calm Under Pressure). FIX.
- C1362 Telepathic Projection: +1 Difficulty per range band past Close (p156) shown in talentfx but not in rules; Mind-Shielded NPCs immune (A&A p20).
- C1371 Multi-Discipline (p157) choice not recorded; C1413 Adaptable Energy Weapons (p218) choice not recorded; C1416 GM year exception (p218).
- C1445 Ship's Counselor (p138) mid-mission value rewrite after counseling, +1 Determination.
- rules.js:593 Special Technique: prerequisites must be met (p262), app says GM's call -> fix comment/behaviour.
- Pages: C1426 awards pp173-175; C1456 Inaccurate p242.
- KNOWN rulings: C1377 Glancing Impact (12-01), C1391 Red default, C1411 patched breach (12-09). C1380 patched breach counting: book silent.
CODE (batch 19):
- C1499 sheetdata: Notable NPC avoids consequences once per scene (p278); sheets.js right, sheetdata missing limit.
- C1510/C1513/C1534 challenged value: crossing out p263; Ship's Counselor p138 mid-mission; rewrite optional p167.
- C1460 starship second major action "after a successful task" (p298) vs p289 none -> CALL (with C1260).
- C1498 sheetdata: now A2 (matching sees through) — consistent with ruling; rules.js 1125 comment to fix.
- C1521 breach +1 to tasks it assists: p310 "usual effect is to increase the Difficulty" as a trait -> app's reading OK; label as reading.
- C1548 shields down after decloak until Prepare: book silent (p220) -> app's call, label.
- Pages: C1468 focus p93/p257; C1535 awards to p175; C1545 attack p307.
DATA (batch 03):
- D247/D257/D258 homemade Cardassians: use the NPC Healthy Suspicions (first d20 free to tell if someone lies, p358), not the player one (p104). VERIFIED.
- D244/D243 Bolster on adversary NPCs does nothing (NPCs have no Stress, p347); NPC pays Threat. Homemade "Supreme Authority" shares Verohk's rule name (p357) with a different effect; homemade "Counter-Ploy" shares Thy'ran's (p354).
- D275 Hugh: Borg Implants needs 1-3 named implants (sp76-77) and a pre-assimilation species.
- D253 Rogue Hologram: Protection 0 vs Photonic 2; "Hologram" trait twice.
- CALL D170/171 Moq'var Personal Threat 8 vs 10 (already noted; app uses 10 with explanation).
DATA (batch 05):
- D353 Constitution: Resistance 4 = 3 + Improved Hull Integrity (her 12-10 ruling); card should say the talent is included, so a GM doesn't add it twice -> wording.
- CALL D378 T'Liss Bird of Prey: Disruptor Banks range Close (block p365) vs Medium (table p228). Damage fits the banks formula.
- D384 D'Deridex: app follows formula (her 12-10 ruling). No change.
CODE (batch 20):
- C1606/C1599 social.js soPayDice: VERIFIED BUG. Charges the dice count (3 dice = 3), not BUY[n] (3 dice = 6); ally pays like a player (p347).
- C1591/C1598 social panel uses isCrew, so an ally's Momentum goes to Threat (p347 says group pool).
- C1584 reinforcements ignore Gut Feeling (+2 Threat, p149). C1592/1607/1608 refusal cost ignores Vorta Manipulative (+1 Severity, sp113).
- Pages: C1571 torpedo p229, NPC system limit p296; C1576 Persistent p227; C1596 focus p257; C1597 Fatigued +1 p278/p258; C1633 Prototype p216.
- MISSING CONTENT: TM pp14-15 five service records and ten ship talents not in the spaceframe builder.
- KNOWN: C1610/1613 tie (ruled); C1644/45/48 small craft reroute system (her 12-16 ruling); C1590 resister Momentum (p280 vs p256) -> CALL.
- D497 Changeling: 'immune to telepathy' -> telepaths and empaths can't detect thoughts or emotions (sp34).
DATA (batch 04):
- D271/D272 NPCs given the player species ability (p104) -> same as D247 (Cardassian NPC version p358).
- D323 Expanded Munitions: TM p16 Minelayer adds mine types. Minor.
- D327 Extensive Shuttlebays: "Captain's Yacht doesn't count" is the app's inference -> label; p234 runabout modules fitted only at starbase/facility/ship with this talent -> add.
- D339 Improved Warp Drive: TM p20 not with protostar drive; trigger "Warp major action" (p302) -> wording.
DATA (batch 11b):
- D758 No Hesitation: "adds 1 Threat" (p150), app says "paying". D879 Expedition Expert: "or circumvent a hazard or obstacle" (p163). D891 Chief of Staff: each assisting character re-rolls when you Assist a Medicine task (p164).
CODE (batch 21):
- C1673 Secondary Reactors 2 Momentum Immediate -> may be paid by Threat (p225, p264). C1688 Devastating breaches +1 to repair (p227). C1699 Ship's Doctor: no Crew Support for medical supporting characters (p137). C1725 player Shroud (sp59) differs from NPC row. C1729 talent row ignores Personal Threat. C1735 complication "may" reduce Impact (p271). C1741 GM may rule NPC ship destroyed at critical damage (p311). C1757 complication bought off with 2 Threat (p258).
- Pages: C1713 To Battle! sp65; C1723 Insightful Guidance p165; C1742 Reserve Power p185; C1747/1748 destroyed p311 and "equal to or greater than half"; C1771 p331.
- CALLS: C1681 earlier breaches count for both in emergency separation? (p196 only for Saucer Separation); C1700 one-value supporting Stress: halve before or after talent bonuses (p278 silent).
- D439 D'Deridex frame tractor 6 vs printed 5 (p209): same as her 12-10 formula ruling (D384) if it covers the frame; check CHANGELOG. D449 Synthetic Life-Form page -> species p10.
- D518 Listener: 'observed or conversed with' (sp45). D521 Exocomp replicator: 'for your own use' (sp46).
- D709 Romulan: sensors tell Vulcan from Romulan only 'with difficulty' (p110). D585 Lurian: 'may' recover from first Defeat (wording).
DATA (batch 11a):
- D719/D725/D726 text: NPC ships count as having Reserve Power for Warp unless Engines breached (TM p19; code already does this); Losing Power: next Regain Power +1 (p308); A&A p17 commander may take one of the ship's turns.
- D721 cargo transporters: not without significant modification (p188); emergency conversion to 10 people (p18).
- D846 Jury-Rig: "may" reduce by 2, temporary repair only if used; Engineering repair tasks only.
