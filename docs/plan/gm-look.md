# The GM screen's new look: the plan

Branch `gm-look`, folder /home/claude/gm-look. What was removed, moved and reworded: docs/check/gm-look-changes.md.
How each choice was made: docs/archive/handoff-2027-01-02.md, item 3e.

**How it works:** the crew stands down the left edge and the other side down the right. What the GM is doing is between them. Four pages share one
frame: Scene, Rules, NPCs, Notes. Looking at someone doesn't give them the turn. The orange block in the foot is the one next step.

**Her earlier picks, back in the new look (2027-01-02).** The new look had undone these; the lead hadn't read the mockup board before drawing. All but the sixth are back in the code. Each
is a pair on the board, row V: a = her December pick, b = how the new look had it. **Waiting for her picks:**
1. Rules: a thin topic bar (a) or a row of topic buttons (b). In the code: a.
2. Notes: one width and no wrapping (a) or wrapped (b). In the code: a, with a Wrap lines button. The lead recommends wrapping unless the notes hold a table.
3. Scene: the last roll, earlier rolls, running tracks and Directives in sight (a) or only the last roll (b). In the code: a. A card from a phone takes the room of the rolls and Directives.
4. Action buttons: Roll blue, Attack red, Request yellow (a) or all purple (b). In the code: a.
5. A name tapped on a page to read: a small card (a) or the whole card (b). In the code: a. A ship still opens its whole card.
6. The attack window: a row of targets (a) or the names at the sides (b). In the code: b.
7. Talents and special rules: on the card (a) or behind More (b). In the code: a.
8. Stress and Shields: a number and a bar (a) or a number (b). In the code: a.

**Also different from the December screen,** seen side by side on 2027-01-02, not decided: Position, Use a value (for an NPC) and Adversary are behind More; no Roll button that is always in sight; Help, Real dice and the session clock are under Table; Momentum is a number with no blocks.

Compared with the new look: the notes on every row, pictures of 18 of the 81 frames (rows E, G, J, K, N, P, Q, R, S), and the CHANGELOG entries for rows C, E, H, J, K and N to P. Not compared: the phones (F, T, U).

**The batches.** Finish one before the next. Each ends with tests, one set of pictures, and a list of what was removed or moved.
1. **The guide and pinning.** A picked guide stays on its step through windows, scenes and closing, until it is unpinned. Every guide has a Pin
   button, gamemaster advice too. The blue line shows the pinned guide's name. "Back to now" shows the current step without losing the pin.
   The blue line doesn't repeat the orange button. Guide lines name the new screen's buttons, and say "the character" when an NPC rolls.
2. **The windows,** most used first: a roll, an attack, someone is hit, ask to roll, ship fire, a request, Threat and Momentum, the rest. They still open
   under the old thin band, with the old number row. The whole card (More) has its old look and cuts off its name.
3. **The parts that are only for show:** a station's roll to a phone (offered in its window), who sits where, who has a phone,
   search beside a window, Undo's label, screens narrower than 1280.
4. **Loose ends.** Lists drop an ability's "When" ("Succeed at the task without rolling."). The Starships topics take four lines with a rule open, and the NPC
   filters four with an NPC open. A column part way across is cut off at the left. Ten species lines run three facts together (LATER in
   tools/clutter_test.py). A ship battle has no notes beside it. With the guide open, a person's facts scroll in three or four lines.
5. **Ready to go live.** Rewrite smoke.py and design_test.py, which press the old page's buttons. Run the robot and the full tests. Ask her about
   the committee. A practice run of a whole session. Then ask her about going live.

After that: the builder's new look, then the phones the same way. The phones need a checklist first.

**Tests:** tools/gm_fit_test.py (guides, windows, a round by its buttons, no words cut off in 36 states), tools/gm_checklist_test.py (101 of 107 items on 2027-01-02;
the other six are reworded). The scenes for tests and pictures are in tools/gm_scenes.py.
