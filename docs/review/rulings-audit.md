# Rulings audit (fresh review, 2026-12-17)

Scope: every ruling in HANDOFF.md section 10 that is not marked "hers" or "agreed", plus the `ruling` comments in
src/*.js that are not credited to the owner. Checked against the Core Rulebook 2025 printing (page numbers are the printed
ones; PDF page = printed + 4), the Game Toolkit, the Species Sourcebook and the other books where they touch the rule.
Book text is described in my own words.

## Summary

23 entries (some HANDOFF lines split in two because their halves fall in different groups).

| Group | Count |
|---|---|
| BOOK COVERS IT, MATCHES | 13 |
| BOOK COVERS IT, DIFFERS | 1 |
| REAL GAP | 8 (one already answered by her decision a) |
| CHOICE DRESSED AS READING | 1 |

**DIFFERS (change needed)**
1. Efficient Evasion (p. 158): the talent counts the holder's own Evasive Actions ("you attempt"). The app counts the
   ship's, so a pilot who takes over the helm gets the Momentum on their first Evasive Action. Fix: key `evaLast` to the
   pilot, not the ship (stations.js:122). Edge case only.

**Questions for the owner (one line each)**
1. Cloak, "found some other way" (p. 220): add nothing, as now, or add a Difficulty like Reveal's +2 (p. 304)?
2. "Until your next turn" on an NPC ship that takes several turns a round (p. 296): does it end at the ship's next turn
   in the same round, or at its first turn next round, as now?
3. Supporting characters trained by milestones (p. 167): cap them at 12 and 5 (the arc limits, p. 169), as now, or 11
   and 4 (the main character's milestone limits, p. 167)?
4. Character arcs (pp. 168 and 169): can the adventure that finished an arc be the first link of the next one, as now,
   or must the next arc start from a new adventure?
5. Former Initiate and Joined (p. 154): the book only bars taking Former Initiate after Joined. May a former Initiate
   later take Joined, or block both ways, as now?
6. Lies and evidence in a request (pp. 281 and 282): +1 to the Stress needed to resist, as now, or +1 to the Difficulty
   the asker must beat (the p. 282 Nuria example uses "severity" that way)?
7. Saucer rejoin (p. 196): add up the breaches both sections took, as now, or keep the worse of the two per system?
8. Natural Protection X (p. 352): Protection is at least X, as now, or X on top of the stat block's Protection?

**Wording to fix (no rule change)**
- rules.js:1245 says the lie bonus "is read as +1 severity, as the rules entry has it". The rules entry
  (data/conflict.json:126) itself says the book is unclear, so this is a choice, not a reading. Say "ruling" and name
  the p. 282 example that points the other way.
- HANDOFF "Prepare at Tactical" calls it a ruling; her decision a (Red alert by default, Toolkit p. 29) now settles it.
  Point the line at decision a.
- HANDOFF "Warrior's Spirit for NPCs" mentions only defence dice; p. 347 covers attack dice too, and the app already
  does both (roller.js:353). Say "an NPC's dice bought with Threat, attacking or defending".

## Status (12-17)
- Fixed: Efficient Evasion per pilot. Wording: the lie comment, HANDOFF Prepare and Warrior's Spirit.
- Her answers: Threat for extra minor and major actions (p. 288, replacing answers 2 and 3; Direct stays Momentum only);
  cloak other way, the GM picks +2, +1 or none; NPC ship turns, next round (as now); supporting characters 11 and 4;
  arcs start fresh; Former Initiate one way only; lies and evidence +1 Difficulty and +1 Stress; saucer rejoin, add
  both (as now).
- Natural Protection: rechecked; not a gap. p. 352 sets a value ("has X"), and the app matches.
- Built 12-17: Experimental Vessel, the Prototype record's assist range 18 to 20 (p. 216; the T'Liss stat block too,
  answer 9), with a milestone-refit switch in Edit ship; Tachyon Detection Field (Game Toolkit p. 29).

## Entries

### 1. Cloak: a cloaked ship can't attack, ramming included
- Pages: Core 220, 302.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: p. 220 says a cloaked vessel can't attempt any attacks. p. 302 calls Ram an Attack in so many words.
- App: shipfire.js:19 to 23 refuses the Fire dialog (weapons and Ram) for a cloaked ship.

### 2. Cloak: who may target it (Reveal +2 until it moves, Anti-Cloak Sensors +1)
- Pages: Core 220, 304, 367 (Anti-Cloak Sensors on the Jem'Hadar ships). Game Toolkit p. 29 (Tachyon Detection Field).
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: p. 304 Reveal (Reason + Science, Difficulty 3, assisted by Sensors + Science): finds one hidden ship within Long
  range, at random if several; until it moves, the revealing ship may attack it at +2 Difficulty. Anti-Cloak Sensors:
  those ships may always attack cloaked ships at +1. The book does not say what happens if one ship has both; using the
  +1 (the app's "never both") is the only sensible combination and needs no question.
- App: rules.js:227 canTarget, rules.js:230 cloakMod; stations.js:521 to 535 (Reveal), 538 and 256 (moving clears it).
- Side note: the Game Toolkit's Tachyon Detection Field (Reveal finds every hidden ship, not one) is not in the app.

### 3. Cloak: the GM's "They can target it" (some other way), no Difficulty added
- Pages: Core 220, 304, 367.
- Group: REAL GAP. Confidence: high.
- Book: p. 220 lets an attacker target a cloaked ship if it has found some way of detecting it, and gives no number.
- Reading A (app): no Difficulty added; the GM adds a trait if they want. Support: p. 220 gives none.
- Reading B: the same +2 as Reveal (p. 304), since both describe finding a cloaked ship with sensors; even dedicated
  anti-cloak gear still adds +1 (p. 367).
- App: rules.js:226 to 230 ("*" in foundBy, cloakMod 0); stations.js:57.
- The HANDOFF line and the comment already say "ruling"; no wording fix.

### 4. Warrior's Spirit for NPCs
- Pages: Core 153, 347.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: p. 153 needs dice bought by adding Threat on a melee attack or defence. p. 347: wherever a player character would
  add to Threat, an adversary NPC spends from Threat instead (an ally NPC adds, like a player). Several Klingon NPCs carry
  the talent (pp. 355 and 356), so it is meant to work for them.
- App: attack.js:26, 177 to 188, 298 (defence); roller.js:353 and talentfx.js:35 (attack: `buyT` is true whenever an
  NPC buys dice). Both directions are covered; only the HANDOFF line is narrower than the code.

### 5. "Until your next turn" station effects
- Pages: Core 296, 302, 305.
- Group: REAL GAP (for NPC ships only). Confidence: medium.
- Book: Attack Pattern, Evasive Action, Modulate Shields and Defensive Fire last until the taker's next turn (Evasive's
  own attack penalty until the start of it). For a character that is settled, and the app matches (it ends them when the
  taker's next turn is marked, or at their next station action). p. 296: an NPC ship takes one turn per point of Scale
  each round, each standing for a different crew member.
- Reading A (app): an NPC ship's effect ends at the ship's first turn in a later round. Support: p. 296, each turn is a
  different crew member, so "your next turn" is that crew's turn next round.
- Reading B: it ends at the ship's very next turn, even in the same round. Support: the ship is the one acting, and
  p. 302 / 305 speak of "your" next turn.
- App: rules.js:166 to 171 (condsEnding, earlier round only); stations.js:98 to 116; roster.js:1106 and 1149 to 1152
  (players' ship with no taker named: ends at the round's end, a practical fallback, not a rules question).

### 6. Ramming needs no Reserve Power
- Pages: Core 295, 302.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: on p. 302 the line about Reserve Power and Prepare sits between the Ram and Warp rows, but p. 295 (Going to
  Warp) puts exactly those two requirements on Warp. Ram's own row needs neither.
- App: shipfire.js:518 and 343 to 344 (Ram also ignores armed weapons, since it is not a Weapons attack: also right).

### 7. Strafing Run
- Pages: Core 159, 260, 277.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: the free Keep the Initiative comes when you take Attack Pattern and then Keep the Initiative; only the character
  who has just finished a turn can Keep the Initiative (pp. 260 and 277). So it is the helm's own Attack Pattern turn.
- App: stations.js:128 to 129; play.js:417 to 418, 478 to 479; roller.js:301.

### 8. Efficient Evasion
- Pages: Core 158, 277.
- Group: BOOK COVERS IT. DIFFERS. Confidence: medium.
- Book: the holder gains 1 Momentum when they attempt Evasive Action for the second or later time in a row in a scene.
  With one turn per round (p. 277), "in a row" is consecutive rounds: that half matches. The subject is the holder ("you").
- App: stations.js:122 keys the streak to the ship (`c.evaLast`), so a talented pilot who takes over gets the bonus on
  their first Evasive Action. Change: store the round per pilot (for example `by.evaLast`).

### 9. Focuses at creation
- Pages: Core 132, 137, 143.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: six focuses, plus any granted by species or talents (p. 132; p. 143 adds "etc."). Roles that grant focuses say so
  in their own benefit (for example the ship's doctor, p. 137).
- App: lifepath.js:217 to 222, rules.js:913 to 916, builder.js:566 to 570.

### 10. Supporting characters (species ability; training limits)
- Pages: Core 146, 147, 167, 169.
- Group: REAL GAP (the limits). Confidence: medium.
- Book: the species ability is noted in step two of creation (p. 147), separately from the up to four talents gained on
  reintroduction (p. 146): that half is settled and the app matches (rules.js:822 supTalents). The milestone option to
  train a supporting character (p. 167) caps focuses at six and talents at four but gives no attribute or department cap.
  Introductions alone can already take them to 12 and 5 (10 plus a species bonus plus the one attribute improvement;
  4 plus the one department improvement).
- Reading A (app): 12 and 5, the arc limits (p. 169), which is also where introductions top out.
- Reading B: 11 and 4, the limits on the same milestone list for main characters (p. 167).
- App: rules.js:873 to 879. The comment already says "ruling".

### 11. Character arcs: the entry that completes an arc starts the next chain
- Pages: Core 167, 168, 169.
- Group: REAL GAP. Confidence: medium.
- Book: an arc is a chain of adventures linked by one value, at least three, plus one more for each arc already completed
  (p. 169); each log entry can be called back to once (p. 167); arcs should be rare (p. 168). It does not say whether the
  next arc may reuse entries from the last one. Without some rule, every later call back along one chain completes
  another arc.
- Reading A (app): the entry that finished an arc is the first link of the next chain.
- Reading B: none of a finished arc's entries count again; the next arc starts from a fresh adventure (one more
  adventure needed each time).
- App: rules.js:801 to 816 (arcLength stops at an `arcDone` entry and counts it).

### 12. Saurian claws
- Pages: Species Sourcebook 102.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: the Saurian species ability lets Unarmed Strikes inflict Stun or Deadly Injuries.
- App: rules.js:49 to 51 (SPECIES_UNARMED).

### 13. Guard
- Pages: Core 289.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: on yourself it lasts until the start of your next turn; on an ally, until the start of the ally's next turn.
- App: rules.js:1060 to 1064 and positions.js:109. The stored round is set one back when the ally has not acted yet this
  round, so it does end at their turn this round, as the book says. The only slack: the app ends it when the turn is
  marked done rather than when it starts (a Ready reaction during that turn would still see it). Not worth a question.

### 14. Opposed attacks: Guard, prone and Reach adjust the final Difficulty
- Pages: Core 256, 258, 286, 288, 289.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: p. 258 says the active side's other factors adjust the final Difficulty as normal. Guard, Prone and Reach are all
  worded as changing the Difficulty of the attack. (One could call Guard a factor in the defender's favour, which adds 1
  to the Difficulty they set: the number comes out the same.)
- App: attack.js and roller.js, final Difficulty; rules.js:1095 to 1098.

### 15. Prepare at Tactical: shields raised and weapons armed until someone takes Prepare
- Pages: Core 305, 313 (example); Game Toolkit 29.
- Group: REAL GAP, already answered by her decision a (12-10). Confidence: high.
- Book: Core never says what state a ship starts a fight in; the p. 313 example simply has both ships raise shields and
  arm weapons as they close. The Toolkit's alert statuses (p. 29) settle it, and she chose Red by default.
- App: rules.js:199 to 215 (shieldsToggle) and 239 to 251 (setAlert: Red, Yellow, or none = strict p. 305).
- Fix the HANDOFF line to cite decision a instead of calling it a ruling. No question.

### 16. Shield marks at "below half" and "below a quarter"
- Pages: Core 185, 308, 309.
- Group: BOOK COVERS IT. MATCHES. Confidence: medium.
- Book: pp. 185 and 308 put two breakthrough points halfway and three-quarters along the track, rounded up (the p. 308
  sample track has 15 boxes with marks on the 8th and 12th). p. 309, the rule that actually shakes the ship, triggers when
  shields fall below half and below a quarter of the maximum. For an odd maximum the two agree; for an even one p. 309
  triggers one point later. The app follows p. 309 and its comment says why.
- App: rules.js:194 to 199 (shieldMarks).

### 17. Former Initiate and Joined
- Pages: Core 154.
- Group: REAL GAP. Confidence: high.
- Book: Former Initiate can't be taken if you have Joined. Joined says nothing about Former Initiate.
- Reading A: one-way, as printed: a former Initiate may later be Joined.
- Reading B (app): both ways, since the two talents describe opposite histories.
- App: rules.js:152 to 153 (TAL_EXCLUDES both ways). Comment already says "Ruling".

### 18. Resisting a request: each lie (and each piece of evidence) is +1 severity
- Pages: Core 280, 281, 282.
- Group: CHOICE DRESSED AS READING. Confidence: medium.
- Book: p. 281 says a successful lie adds 1 "Difficulty" to the severity after the Persuade task is rolled; p. 282 says
  accepted evidence adds 1 to the severity. But the p. 282 Nuria example adds the trait bonus to the number the asker
  must roll, and evidence also lowers that Difficulty. So the book uses "severity" both ways.
- Reading A (app): +1 to the Stress the target must take to resist. Support: "after the task is rolled" (p. 281) fits the
  Stress cost, which is the only thing still open at that point.
- Reading B: +1 to the Difficulty of the Persuade task. Support: the p. 282 example.
- App: rules.js:1243 to 1250 (socialSeverity); sheets.js:92 to 150.
- Wording: rules.js:1245 calls it the reading "as the rules entry has it", but data/conflict.json:126 itself says the
  book is unclear. Reword as a ruling and cite the p. 282 example.

### 19. Resisting a request: a Notable NPC's resist uses its once-a-scene avoid
- Pages: Core 278, 347.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: p. 278 (NPCs and Stress): NPCs have no Stress; a Notable NPC may spend Threat to avoid a consequence or injury
  once per scene, one allowance for both; a Major NPC as often as there is Threat. p. 347 repeats it for injuries.
- App: sheets.js:122 to 126 and 143 to 148 (Threat equal to severity, `avoided` shared with Avoid Injury).

### 20. Saucer rejoin: damage either section took stays
- Pages: Core 196.
- Group: REAL GAP. Confidence: high.
- Book: breaches from before the split apply to both sections; neither separating nor reconnecting is possible with a
  Structure breach (the app enforces this, stations.js:449 to 456). Nothing on what happens to damage at rejoin.
- Reading A (app): add the breaches each section took (shields: the loss from both).
- Reading B: per system, keep the worse of the two sections, mirroring how pre-split breaches were shared, not split.
- App: rules.js:547 to 561 (sepRejoin). Already marked "not raised with her".

### 21. Natural Protection X
- Pages: Core 108, 111, 244, 292, 351 (Incorporeal), 352.
- Group: REAL GAP. Confidence: medium.
- Book: p. 352 says the creature has X Protection. Gear is one form at a time (p. 244), but species abilities say "gain
  +1 Protection" (pp. 108, 111) and Incorporeal says "gains 3", so the book has both a "set" and an "add" wording. No
  printed stat block uses Natural Protection, so there is no example.
- Reading A (app): Protection is at least X (avoids doubling a stat block that already counts it).
- Reading B: X on top of whatever armour the creature has.
- App: rules.js:1184 and 1192 to 1197 (creatureProt).

### 22. Opposed tasks: factors for the resister add 1 each; a tie goes to the active side
- Pages: Core 256, 257, 258.
- Group: BOOK COVERS IT. MATCHES. Confidence: high.
- Book: the reactive side's successes set the Difficulty (p. 256); success is meeting it (p. 257), so a tie succeeds.
  Factors against the reactive side take 1 off each, to a minimum of 0 (p. 256); the Chapel example (p. 258) shows a
  factor in their favour adding 1.
- App: rules.js:1095 to 1098 (oppSet). It nets favour and against before the floor; the book does not order them, and the
  difference needs a zero roll with factors both ways. Not worth a question.

### 23. Direct uses the leader's turn
- Pages: Core 289, 301, 313.
- Group: BOOK COVERS IT. MATCHES. Confidence: high. ("GM roller only" is a screen choice: skipped.)
- Book: Direct is listed among the major actions (p. 289; at Command in ship combat, p. 301), so taking it is the leader's
  major action for the turn. The p. 313 example plays it that way.
- App: roller.js:95 to 115, 324 to 334, 571 to 590.

## Skipped (hers, agreed, or screen/UI)
- Hers or agreed: Cloaked shields; Cloak NPC Reserve Power and the T'Liss (answers 7 and 9); her 12-10 answers 2 to 12;
  alert status and "a hit sends it to Red" (decision a, also rules.js:242); Small craft power; Glancing Impact; Ship damage;
  Reprimands; Untapped Potential (also charcode.js:44, inplay.js:80, lifepath.js:24); Reputation for a department (also
  rules.js:1067); Quick to Action and Decisive Leadership; Personal forcefield (also rules.js:1240, roster.js:490);
  Menacing (npcrules.js:6); Allies (play.js:391); Advanced Sensor Suites (rules.js:578); character arc length (the
  "(ruling)" half is entry 11).
- Screen/UI: Brak'lul display; Prone and range wording; Mixed heritage storage; Weapon injury setting labels; Uniform
  colours; Stardate; "Direct: GM roller only".

## Not checked, and side notes
- Not checked: whether the players' phones hide cloaked enemy ships. There is uncommitted work on this in
  local/server.js (cloakHid) and src/stations.js; I did not review it. Book point for it: p. 304's Reveal only tells you
  which zone a hidden ship is in, so before that the crew has no fix on it.
- Side note (hers, not audited): the T'Liss NPC block (p. 365) points its Prototype rule to p. 216, the Prototype service
  record (two refits, assist complication range 18 to 20), not to the p. 208 cloak limits. The app applies the p. 208
  limits (answer 9) and not the p. 216 record to that NPC ship.
- Side note (hers, not audited): p. 288 opens personal combat by saying extra actions can be had by spending Momentum
  or adding to Threat. Answers 2 and 3 say no Threat for extra minor or major actions; CHANGELOG shows p. 288 was read
  for the minor action, so this is probably known, but the general sentence covers the major action too.
