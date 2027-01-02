# GM screen: design review before the redesign

Pictures are in /tmp/review/designer/shots/. "Tried" means I did it in the app, "saw" means it is in a picture, "measured" means I counted pixels at 1280 by 670, and "experience" means my judgment.

## The short version

The app knows the game very well. The screen doesn't yet know what the GM is doing right now. Two things cause most of the trouble:

1. **The next button moves, and is sometimes out of sight.** In one case that loses a hit.
2. **Every job opens a window over the middle.** While it is open, rules search and the left-hand buttons seem dead.

The look has the right shapes but the wrong emphasis. Headings and frames are brighter than the information, and it doesn't look related to the builder she likes. I'd fix that by taking the builder's layout as well as its colors.

## Fix before the next game, even if the redesign waits

**1. A ship's hit can vanish.** (Tried; v2-gm-fire3, v2-gm-closedhit)
The cruiser hit the Calder for 7. The bottom of the window offered only Close and Start over. "Apply the hit" was below the fold. I pressed Close. The Calder stayed at 18 of 18 shields, the cruiser's turn was used, and nothing warned me. The roll log says "success" but not that a hit is waiting. The same step for a person's attack does have Apply at the bottom (v2-gm-atk4), so copy that. Closing with a hit unapplied should also leave a "hit to resolve" card.

**2. Rules search and the left-hand buttons do nothing you can see while a window is open.** (Tried; v2-gm-interrupt, v2-gm-rail-dead)
With Ask to roll open, I typed "cover" in the search box. Rules lit up on the left, but the results were hidden behind the window. Notes did the same. Pressing Enter does open the first rule in a side panel and keeps the form, which is the right behavior. It should happen as you type.

**3. Opening Join code throws away a half-written request.** (Tried; v2-gm-join)
I had typed a task into Ask to roll, then opened Join code. After that the request was gone, with no warning.

**4. Undo doesn't reach the phones' messages.** (Tried; v2-ph2-turn)
I applied 20 damage by hand and undid it. Shields went back to 18 everywhere. The player's phone still said the ship was hit, with 2 breaches, and that message covered "Crew's turn". On the GM side, Undo only says "Undone" (v2-gm-undo). It should say what it undid.

**5. Names are cut off.** (Saw; v2-gm-start, v2-gm-battle2)
T'Resh's button reads "IEUTENANT (JUNIOR GRADE) T'RESH". The scene title reads "BRIDGE OF THE CALDER, OFF DEEP S", with about 280 empty pixels beside it. Use short names on buttons, as the phones already do.

**6. "Take the hit" is below the fold when a player is hit.** (Saw; v2-gm-atk5)
The GM sees only "Evade" under "Or choose for them". Three numbered lines of explanation, which give the severity twice more, push the other choice off. Cut them.

## How usable it is

**The main actions never stay put.** (Measured) The top edge of the Attack button sat at 248, 392, 394, 418, 440, 469 and 519 pixels down in seven pictures. It depends on who is selected, whether a turn prompt is showing and how far the page is scrolled. The top bar's Roll and Undo also slide 18 pixels left when "need you" appears (v2-gm-rolled, v2-gm-two). A GM should be able to hit these without looking.

**A simple enemy shot took me 8 taps.** (Tried; v2-gm-atk1 to v2-gm-hail) Soldier, Attack, rifle, target, "Roll to hit", Roll, Apply, Hail.
- "Roll to hit" doesn't roll. It opens a second form that asks who is rolling again.
- The ship's Fire window already has "Roll now". Give people the same.
- The attacker and target lists repeat the crew list beside them.
- I'd aim for 4: soldier, Attack, tap the target in the crew list, Roll. The hit would go to that player's phone by itself, with an easy way for the GM to step in.

**Whose turn it is gets said many ways, and not clearly.**
- READY, NEXT and ACTED are one-word buttons, and READY and NEXT don't explain themselves (v2-gm-npcsin).
- After "Pass the turn" the middle still showed the soldiers, not "crew's turn" (v2-gm-passed).
- "Pass the turn" and "Turn done" appear on the same card (v2-gm-evaded).
- After Sova's shot, the soldiers' card held the crew's choices about keeping the initiative (v2-gm-two).

**When it gets busy, the useful things leave.** (Saw; v2-gm-two) With two player messages waiting, the second was cut off, all three soldiers and the ship were pushed off the list, and notes and rolls shrank to slivers. That was with only three soldiers.

**A character's numbers aren't on their card.** (Saw; v2-gm-torrak, v2-gm-sheet) You get talent names but not attributes or departments. Pressing Sheet puts the numbers below the fold on her laptop. The soldiers' card doesn't show theirs either.

**One group is shown as three.** Three soldiers are one card in the middle and three two-line rows on the right (v2-gm-soldier).

**News has three homes.** One roll appears as "Just in", then in Rolls, and a hit goes to "To handle". In all three it is a sentence, with no dice and no large result (v2-gm-rolled). The phone shows the same roll beautifully (v2-ph-rolled).

**Ship fights bury the choices.**
- Stations is one list about 7 windows long, and the station buttons only jump down it (measured by scrolling; v2-gm-stations).
- "Arm them in Stations" lands with the arming button still below the fold (v2-gm-arm).
- Sova's Attack offers only her own crewmates as targets and never points to the ship's weapons (v2-gm-pcattack).
- The bright Battle stations button, pressed mid-round, leads to a page saying you can't (v2-gm-battle).

**Finding an enemy is easy only if you know the trick.** Typing "galor" in "Search the rules" found the ship at once (v2-gm-searchgalor). The NPC page has no name box, and its filters fill the window, so choosing Starship shows no ships until you scroll (v2-gm-filtered). Rename the box "Search rules, NPCs and ships".

## How it looks

**It isn't related to the builder yet.** (Saw; v2-gm-start, builder-species) The builder is rust, orange and peach on black, with one big title, square-edged blocks and lots of black. The GM screen is lilac, pale blue and navy, with no big title.

**The frame shouts and the facts whisper.** (Measured) Capital letters in the crew list's small text are 9 pixels high, against 12 in the builder's reading text. "POT" is 8. Meanwhile, full-strength lilac bars run behind "Who acts?" and "In this scene". In her references the strong color is at the edges, and the numbers stand large on black.

**Too many kinds of button.** In v2-gm-two I count about ten: navy pills, a blue pill, an orange pill, half-rounds, outlined half-rounds, an outlined pill, number boxes, bordered chips, status pills and split card buttons. Navy pills, dashed boxes and rounded cards look like a web app. The references mostly use a block, a block with one round end, and a pill.

**Colors mean several things.** (Saw) Lilac is navigation, headings, players and "selected". Stress is lilac in the list and blue on the card. Salmon is enemies, Threat and red alert, so at red alert the enemy no longer stands out (v2-gm-cruiser). Red alert itself is pale pink, and the left side stays lilac.

## What I'd do with it

**One idea: bring over the builder's big bottom bar.** She already likes BACK and NEXT: SPECIES. Here the wide orange block would always hold the one next step: "ROLL", "APPLY 7 TO U.S.S. CALDER", "PASS TO THE CREW". It replaces the "Saved on this computer" strip. It never moves and never scrolls. That fixes the lost hit, the moving buttons and the two turn buttons together.

Layout for 1280 by 670 (sizes are my estimates):

- **Top frame, about 95 pixels.** Momentum and Threat as large numerals with − and +. Whose turn and which round, in words. The scene name as the big right-hand title. Traits under it.
- **Left side.** Scene, Rules, NPCs and Notes only. Start here, Help, Real dice, Join code and Campaign go behind one "Table" button. They take five blocks now and are rarely needed mid-scene.
- **Middle: one person or ship at a time.** Attributes and departments in two rows, exactly as the builder's header does. Then Stress and Determination, then one row of actions that stays in one place. Attack, Ask to roll and Take a hit open *inside* this card below the numbers, so nothing gets covered.
- **Actions in order of use.** Ask to roll, Roll, Attack and Take a hit as blocks. Position, Rest, Move, Use a value and Request under "More".
- **Right: crew and enemies.** One line each, about 40 pixels, grouped as Crew and Against you. Three soldiers are one line with 1 2 3. A filled block means "can go now" and an outline means "done". While you are attacking, tapping a name picks the target.
- **Above that list: one fixed slot for player news.** The newest item, with the dice drawn and a big result, and a count of the rest. It keeps its height when empty, so the list never jumps.
- **Rules in a side panel** that opens as you type and leaves the card usable.
- **Stations** shows only the chosen station, with "It worked" tucked away as the real-dice option.
- **Notes** folds to one line in a fight and opens fully between fights.

**Style rules**
- Use the builder's colors, lettering and title style. Three shapes only: block, block with one round end, pill.
- One meaning each. My suggestion: orange is the next step, rust is the frame, lilac is a choice, blue is the crew's ship and successes, and one color is for enemies only.
- Red alert turns the whole frame, left side included, a real red. Black lettering on #DD4444 measures 5.0 to 1, which is readable. Enemies then need a different color, such as yellow.
- Nothing she must read in play below the builder's 15 to 16 pixel text. Explanations go behind Help, and page numbers go at the end.
- Use the references for structure: two stacked frames, a title at top right, large numerals beside blocks. Skip the filler numbers, because here every number should be real.

**If I could do only three things:** the bottom bar, actions inside the card instead of windows, and the one-line crew list.

## Keep these

- **The hit message on the phone** (v2-ph2-hail). It is the best screen in the app: one number, two choices, and the cost of each. Copy its style for the GM.
- **The choice blocks with a ring and a running summary** ("Target 12, Control, Security").
- **The End scene window** (v2-gm-endscene). It says what will happen in plain words.
- **TARGET, ACTING and ON PHONE tags** in the crew list, and the preview of what a phone will show.
- **Next round's warning** naming who hasn't acted (v2-gm-nextround), and one Undo reversing a whole hit.

## How to check the new one

Before finishing it, try a clickable version with these, at 1280 by 670:
1. A soldier shoots Sova: 4 taps, no scrolling.
2. Look up "cover" halfway through that attack and come back with nothing lost.
3. Two phones send something at once, and the next enemy is still visible.
4. From across the table, say whose turn it is.

## What I didn't try

- Real dice, NPC creation, supporting cast, the campaign file, ending a session or mission, moving between zones, and the phones' own Stations.
- More than two phones, or more than three enemies and a ship at once.
- A real touch screen, keyboard-only use, color-blind checks, or how it reads on her laptop in a dim room.
- Opposed attacks all the way through.
- Whether "Turn done" on a group marks every soldier.
- The ship-hit problem happened in the one hit I tested. My second ship shot missed, so I couldn't repeat it.
- I saw only the first few builder pages.
- My folder already held an older REPORT.md and notes. I left them unread so this would be a fresh view.
