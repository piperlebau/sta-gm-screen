# The GM screen's new look: the plan

Branch `gm-look`, folder /home/claude/gm-look. What was removed, moved and reworded: docs/check/gm-look-changes.md.
How each choice was made: docs/archive/handoff-2027-01-02.md, item 3e.

**How it works:** the crew stands down the left edge and the other side down the right. What the GM is doing is between them. Four pages share one
frame: Scene, Rules, NPCs, Notes. Looking at someone doesn't give them the turn. The orange block in the foot is the one next step.

**Her earlier picks that the new look changes** (found 2027-01-02, when she asked about the mockup board; the lead hadn't read it before drawing). Ask her about each before building on it:
- Rules: a row of topic buttons. She cut it as clutter on 12-11 (row C). Her own idea of 12-15 took its place (rows K3 and K4): a thin bar under the columns, and a topic's name shows when you
  press or point at its part. The new look has the buttons again, in one to four rows.
- Notes: she asked for a monospaced font and no wrapping on 12-15, for ASCII tables. The new look wraps, with a Line up tables button.
- Attack: filled red, her pick of 12-16 (DESIGN.md, rule 15). In the new look it is light purple like the rest.
- The board (row N, 12-15) kept running tracks, recent rolls and the Directives in sight. The new look has the last result, tracks as chips at the top, and the Directives behind a button.
- Tapping a name on Rules (row P2): a small card with the buttons in one row. In the new look the whole card opens at the right, and its buttons are low on it.
Compared: the notes on all rows, pictures of N1 to N3, K3 and P2, and the CHANGELOG entries for rows C, H, J, K and N to P. Not compared yet: the window rows (D, E, G, Q, R, S) and the phones (F, T, U).

**The batches.** Finish one before the next. Each ends with tests, one set of pictures, and a list of what was removed or moved.
1. **The guide and pinning.** A picked guide stays on its step through windows, scenes and closing, until it is unpinned. Every guide has a Pin
   button, gamemaster advice too. The blue line shows the pinned guide's name. "Back to now" shows the current step without losing the pin.
   The blue line doesn't repeat the orange button. Guide lines name the new screen's buttons, and say "the character" when an NPC rolls.
2. **The windows,** most used first: a roll, an attack, someone is hit, ask to roll, ship fire, a request, Threat and Momentum, the rest. They still open
   under the old thin band, with the old number row. The whole card (More) has its old look and cuts off its name.
3. **The parts that are only for show:** a station's roll to a phone (offered in its window), who sits where, who has a phone, the last result (sample data),
   search beside a window, Undo's label, screens narrower than 1280.
4. **Loose ends.** Lists drop an ability's "When" ("Succeed at the task without rolling."). The Starships topics take four lines with a rule open, and the NPC
   filters four with an NPC open. A column part way across is cut off at the left. Ten species lines run three facts together (LATER in
   tools/clutter_test.py). A ship battle has no notes beside it. With the guide open, a person's facts scroll in three or four lines.
5. **Ready to go live.** Rewrite smoke.py and design_test.py, which press the old page's buttons. Run the robot and the full tests. Ask her about
   the committee. A practice run of a whole session. Then ask her about going live.

After that: the builder's new look, then the phones the same way. The phones need a checklist first.

**Tests:** tools/gm_fit_test.py (guides, windows, a round by its buttons, no words cut off in 36 states), tools/gm_checklist_test.py (101 of 107 items on 2027-01-02;
the other six are reworded). The scenes for tests and pictures are in tools/gm_scenes.py.
