## 2026-12-29 The Player Reference in the players' voice

- 82 rules entries and the 8 Step by step guides now have a player version (data/player_rules.json): "you" is the player,
  the GM is "the GM", and lines only the GM needs are gone. The phone uses the same entries, so it changed too.
- Three entries have player titles: "When you roll", "Difficulty", "If you suspect an NPC is lying". So do "Threat: how you
  add to it", "What the GM spends Threat on", and the guide "Attacking and getting hit".
- tools/player_text.py (in the books suite) fails when a GM version changes and the player version hasn't been reread, or
  when player wording talks to the GM.
- Fixed on the GM screen: Sprint said to pick one task for the table; the player picks (R10).
- Fixed: glossary entries ending in two full stops.
- The design suite checks the page for ragged rows (DESIGN.md, "Rows of facts line up").
- Lines whose meaning differs from the GM version were checked against Core pp. 238, 253, 258, 259, 263, 264, 268, 269,
  277, 282, 287, 292, 295 and 311. The other rewrites keep the GM version's rule and only change who "you" is.
