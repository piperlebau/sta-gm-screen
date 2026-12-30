## 2026-12-29 Recheck of rules that passed before 12-27, first batch (200 of about 1,550)

- Checked: every remaining entry for tasks, conflict, starships, gear and GM rules (113), and 87 rules in src/rules.js.
  135 Correct, 65 not: 58 fixed, 6 need the owner's call, 1 optional rule not built. Results: docs/check/recheck-1229-findings.json; the
  items: recheck-1229-items.json. full_verify.py: 0 failures, so no failing item ids. The lead read the book text for every finding.
- The player versions of the same rules were checked too.
- Play changes: supporting characters can now meet Constant Presence's requirement; a talent that asks only for a species
  is met by that species; Protective Instinct works on the Guard roll (no added Difficulty for an ally, 2 Stress back); an
  uncontrolled supporting character who takes a player character's Deadly Injury shows as Dying (Core p. 145); a toxin
  can cost more than 5 Stress (3 on the phone before).
- Text: dropped qualifiers put back, and wrong lines corrected, such as the ramming example (R99), Damage Control's
  Difficulty (R146) and breakthroughs (the next roll gets +2 Impact, not the next success).
- tools/lookup/build_index.py leaves out data/player_rules.json (tools/player_text.py checks it).
