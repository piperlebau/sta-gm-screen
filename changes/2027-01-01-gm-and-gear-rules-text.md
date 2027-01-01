## 2026-12-31 GM advice and gear: text rewritten
- All 20 GM entries in data/gm.json and 6 in data/gear.json rewritten as instructions and checked against Core pp. 238 to 247,
  316 to 333 and 346 to 352, Allies and Adversaries p. 12, Technical Manual p. 49 and the rulings. The players' gear versions reread.
- Said now, missing before: a Major NPC can't come as a reinforcement (A&A p. 12); an item with an Escalation cost adds Threat
  (p. 239); an item the mission needs costs no Opportunity but keeps its Escalation (R158); which allies take turns (R14, R185);
  Threat gesture's Momentum (R13, R183); a rifle swung as a club and a medkit's hypospray as weapons (p. 242).
- Removed: the remark about where the rifles' Escalation comes from. The Machine misprint note (R116) stays, as an instruction.
- Rules tables that don't fit the space now stack: each row a block, values lined up beside their labels (fitTables and
  table.stack, src/template.html). Before, 9 opened tables ran off a 360 px phone with nothing to show it, and in the Player
  Reference's and the phones' lists the same tables were cut off at the edge. Tested at 360 px in smoke.py.
