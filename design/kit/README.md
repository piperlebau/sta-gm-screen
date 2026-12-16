# STA GM Screen parts kit

The parts every screen of the STA 2e GM Screen is built from: the GM page, the phone page, the character builder and
the reference page. It came out of the 2026-12-10 design critique (the inside of the app was a generic dark web form
inside an LCARS frame) and the owner's choice of a docked action panel. New features use these parts. A screen that
needs something the kit doesn't have gets a new part here first, then gets built.

## Principles

1. **LCARS is the frame, not the furniture.** Elbows, bars, end caps and Antonio carry the identity and tell you where
   you are. The surfaces you work on stay quiet: black ground, outlined tiles, plain text.
2. **One action flow for every kind of conflict.** An attack, ship fire, a social request and a plain task are the same
   panel: who acts, what they do, against whom, the roll, the result. Only the part colour changes.
3. **Only the pick is filled.** In a group of choices the selected tile is the one solid shape; the rest are outlines.
4. **Show only what applies** (DESIGN.md rule 6). An option that can't apply isn't greyed out; it isn't there.
5. **Numbers, not adjectives** (rule 9). "Stress 6 of 9", "Momentum 3 to 2", "target 13".
6. **Help teaches the rules, not the buttons** (rule 5). If a control needs a sentence to be understood, fix the
   control.
7. **The table comes first.** What's on screen follows how often it happens at a real table
   (docs/gm-actions-ranked.md in the project), not which chapter of the rulebook it's from.

## Colour

One theme, LCARS, on black. Every colour has a job; a colour never means two things on one screen.

| Token | Job |
| --- | --- |
| `ground` | The page. Black. |
| `surface`, `raised`, `band` | Pools and search; a selected row; quiet buttons. |
| `line` | The edge of a control that isn't picked (3.2:1 on ground). |
| `hairline` | Dividers only, never a control's edge. |
| `ink`, `ink-muted` | Text, and secondary text. |
| `on-color` | Text on any colour block, picked tile or main button: black, never white. |
| `frame`, `frame-deep`, `frame-now` | The rail and bars; filler blocks; the open view's rail item. |
| `pick` | A picked tile (the frame lilac). |
| `action` | The main button, links, search, a success die, keyboard focus. |
| `number` | Counts and targets: Threat, a roll's target. |
| `alert`, `alert-fill` | Something costs or hurts, always with its number (rule 1). |
| `part-combat`, `part-ship`, `part-social`, `part-task` | The frame of an action panel, by the part of the game. Frame only: bars, labels, title, never body text. |
| `side-gm` | The name of a GM-side character in lists. |
| `die-complication` | A die that rolled a complication. |

Colours that must be told apart also differ in lightness: `part-ship` is darker than `action`, so a ship panel's frame
never reads as a button, and `alert` is lighter than `part-combat`, so a warning never reads as a combat label.

## Type

- **Antonio** (display): titles, tile names, buttons, labels, numbers. Sentence case, except inside frame bars and rail
  blocks, where LCARS capitals belong (`frame-label`).
- **Public Sans** (body): running text, results, detail lines.
- Both fonts are in `fonts/` (SIL Open Font License, from Fontsource). Since 2026-12-11 the app builds them into every
  page, so the table server works without the internet (DESIGN.md rule 16, checked by the design test).

## Shape and space

- `radius-tile` (4px) for anything that isn't a button: tiles, dice, status marks, bars.
- `radius-cap` (22px) for LCARS end caps and pill buttons only (rule 2: only buttons are pills).
- `radius-elbow` (40px) for the rail's outer corners.
- Everything you tap is at least `size-target` (44px).
- Spacing steps `space-1` to `space-6` (4 to 32px). Tiles sit `space-2` apart; groups in a panel `space-4` apart.

## Which control

| You need | Use |
| --- | --- |
| One of six options or fewer | ChoiceTiles |
| On or off | A ChoiceTiles tile that stays pressed |
| One of more than six | SearchField, with a short list of tiles under it |
| A number you nudge | Stepper |
| The thing the panel is for | Button, main (one per panel) |
| Cancel or Back | Button, quiet |
| A rare option | Button, link |
| A word of state on a row | StatusMark |
| A section's name | FrameBar |
| Many topics to look through | ColumnStrip: sideways to find, down to read |
| Who is acting, on the board | BoardFocus |
| Who acts next | TurnChooser, its PickPills |
| A character's card beside another view | PopCard |

A dropdown (`select`) is not in the kit. It hides the options and takes two taps.

## The board and the panel

- The rail on the left picks the view (Scene, Rules, NPCs, Notes).
- The top row holds search, Momentum, Threat, Roll and Undo.
- "In this scene" is always on the right: one SceneRow per character.
- The Scene view's middle is BoardFocus: who is acting and their card, then Turn done; with nobody acting, the
  TurnChooser. Beside other views a name pops out a PopCard.
- The Rules view lays each section's topics out as a ColumnStrip.
- An action opens the ActionPanel over the middle of the board. The rail, the top row and "In this scene" stay in view
  and react to the action (Acting, Target, Rolling on phone, Goes down). One panel at a time; nothing stacks.
- Every roll works three ways at once: on a player's phone, rolled on the GM screen, or real dice typed in. The panel's
  Roll step always shows which, and the GM can take a phone roll over.

## Writing

- Name an action for what it does: "Roll the attack", "Apply: Klingon Warrior defeated". The log uses the same words.
- A panel's title says who does what: "T'Lir attacks".
- No emoji, no "Successfully", no exclamation marks.
- At most one page reference in a panel, in its foot: "Rules: p. 290".

## In the app

`build.py` builds the kit into every page: the tokens as CSS custom properties with a `k-` prefix (`--k-ground`,
`--k-action`, `--k-space-2`) and `components/bundle.css` with its properties renamed the same way. The prefix keeps them
apart from the older `--bg`, `--line` and `--ink` while screens move over. A part's class names (`k-tile`, `k-panel`)
are the same in the kit and the app. The design test checks the kit is in every page and lists every dropdown left for
six choices or fewer.

## Not in the kit yet

The rail, the phone's bottom bar and frame, the Rules view's tables, the builder's steps, and the character card. Each
gets its part here before it's rebuilt.
