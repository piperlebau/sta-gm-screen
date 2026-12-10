# ActionPanel

The docked panel where every action happens: an attack, ship fire, a social request, a plain task. It covers the middle
of the board and leaves the rail, the top row (search, Momentum, Threat) and "In this scene" in view.

- Set the part of the game once on the panel: `k-part-combat`, `k-part-ship`, `k-part-social` or `k-part-task`. The rail,
  the title, the group labels and the two rules follow it.
- Title: who does what, in words ("T'Lir attacks", "Venture fires"), not the name of a form.
- Head: the title, then a StepTrail when the action has steps.
- Body: groups of choices (ChoiceTiles, Stepper), then one result or summary line.
- Foot: quiet buttons on the left, the one main button on the right, and at most one page reference ("Rules: p. 290").
- One panel at a time. Opening another action replaces it; nothing stacks.
- With Help off the panel shows controls and numbers only (DESIGN.md rule 5).
