## 2026-12-31 Combat rules: text rewritten
- All 21 GM entries in data/conflict.json (personal and social conflict) rewritten as instructions and checked against Core
  pp. 277 to 293, 145, 327, 328, Allies and Adversaries p. 17 and the rulings. The players' versions reread.
- Rules the app followed but the text left out: a resister who wins a request still gains Momentum (R114); an uncontrolled
  supporting character can't avoid an Injury and can take a player character's (p. 145); a Notable NPC's one use a scene
  covers refusing a request too (p. 278); only an enemy NPC spends the Threat for Deadly, an ally adds it (R191).
- Fixed: players read the GM's notes under Falling ("A fall you cause with Threat"). tools/player_text.py now fails when a
  players' entry falls back to GM text that talks to the GM.
- An opened rules entry (GM screen, phones, Player Reference) now starts with its summary, in bold. It was left out whenever
  the entry had an explanation, so a point made only in the summary never showed. Ask about the rules reads it too.
