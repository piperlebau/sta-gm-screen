# Redesign steps 1 to 4: fresh review

Reviewer: a fresh Claude subagent with no build context. Read-only: this file is the only change.
Screenshots are in /tmp/review-shots/ (not in the repo). "seen" = seen on screen or in a scripted run. "from code" = read
in the code only. Widths are CSS px.

## Status (kept by the main session)
- 12-16 fixed: GM Must fix 1, 2 and 3; Player Must fix 2; GM Smaller 5 (CHANGELOG 2026-12-16, turn order).
- 12-16 fixed: Designer Must fix 1 (CHANGELOG 2026-12-16, the pop-out card).
- 12-16 fixed: GM Must fix 4, Player Must fix 1 (CHANGELOG 2026-12-16, the opposed defence).
- 12-16 fixed: Designer Must fix 2, 3 and 5 (CHANGELOG 2026-12-16, design-rule fixes). Must fix 4 (the kit) goes with
  step 5.
- 12-16 fixed: Player Must fix 3 (CHANGELOG 2026-12-16, the phone's steppers).
- 12-16 fixed: the smaller findings (CHANGELOG 2026-12-16), except: Designer Smaller 2's "Rolling on phone" and "Goes
  down" marks; Designer Smaller 5's old rule-search panels (step 5) and the rule drawer over In this scene. "Maybe
  intended" items: Piper chose 12-16 (CHANGELOG): 1 ring, 2 keep, 3 keep red (DESIGN rule 15), 4 stop above the bar,
  5 position bar only.

## Test result
`python3 build.py data` then `python3 tools/run.py full`: **ALL OK** (rules 381 checks, ip, smoke, privacy, design,
builder, gm, phone). `git status` after the run was clean, apart from this file.

## What I checked
- Read: HANDOFF.md, DESIGN.md, CHANGELOG.md (12-10 to 12-15), docs/gm-actions-ranked.md, design/kit/README.md and the
  SceneRow part, src/board.js, the turn code in src/play.js and src/roster.js, and parts of src/roller.js and
  src/attack.js.
- GM page from dist/index.html, with no STA_OPEN_ALL, at 1280x670, 1024x768, 1366x768 and 1920x1080.
- Phone page at 390x844 (mobile, touch, 2x), with the GM page on a copy of the table server in /tmp (port 18080), so
  local/campaign.json was not touched.
- Scenario: Gorgon's Gaze, optional village fight (Core pp. 336 to 341). Four PCs (a Saurian, a Klingon, a Vulcan and an
  android) are injected by script. Four Typical Voiced and Dr. Liu are added through the NPC search and "Add to roster".
  Starting Threat is 8.
- Flows:
  - Kurak's ranged attack (hit and miss), Knocked out.
  - The Voiced group's melee attack on Sezrak, opposed, with "Roll for the target", then the hit.
  - A Deadly attack on Dr. Liu (Notable), and his avoid.
  - A whole round with Turn done only.
  - Keep the initiative and Pass the turn.
  - Rules strip and search mid-fight.
  - Pop-out card and its Sheet in the Rules view.
  - Inline Sheet, Scene menu, traits, Notes dialog.
- Phone flows: pick a character, the turn box through a sequence, a roll with a focus, Momentum spends, a failure and a
  Determination re-roll, the Rules tab (strip and search), and an NPC hit sent to the phone as a hail, then Evade.
- Up close: the stepper glyph centring, measured in pixels on the phone and the GM page. Contrast of the key colour
  pairs, worked out from tokens.json.
- Rules: Core 2025 printing, pp. 260 to 262, 277 to 278, 288 to 293, 336 to 341.

## Designer

### Must fix
1. **The pop-out card's buttons spill sideways and get cut off** (seen).
   - Where: src/template.html:986 (`#popCard .cardBtns{flex-wrap:nowrap}`), with the width capped at 640 in
     src/board.js:147.
   - How: open the Rules view at 1280 or 1024 and tap T'Lir (a Vulcan PC, so she also has "Resist an emotion (2
     Stress)"), or tap Dr. Liu (a Notable NPC: Adversary, Reveal to players).
   - The row runs past the card. A sideways scrollbar sits on top of the button labels and cuts off their bottoms.
     Sheet is off the right edge.
   - After Sheet, the card scrolls sideways, so its left side (name, "Stress", "Determination") is cut off.
   - Shots: 31-popcard-tlir-1280.png, 31-popcard-tlir-1024.png, 32-popcard-sheet-1280.png,
     32-popcard-sheet-1024.png, 33-popcard-liu-1280.png.
   - Why it matters: Piper's table has a Vulcan. The CHANGELOG promises "wide enough for its buttons in one row".
     board1215 checks only a plain test PC, so it passes.
2. **Keyboard and screen reader on the board** (seen).
   - Focus is lost: after you pick a character in the chooser, press Turn done or press Next, focus drops to `<body>`.
     focusOn() re-renders and never moves focus (src/board.js:16 to 21). A keyboard user starts again from the top
     every turn.
   - The pop-out card comes after the whole list in the DOM (src/template.html:1027). Tab from T'Lir's name goes
     through Ready, Juno, Ready, Typical Voiced 1... before it reaches the card.
   - The card has no role or label. The name's aria-expanded has no aria-controls.
   - `#focus` is labelled "Acting" even when it shows "Who acts?" (src/template.html:1037).
   - Why it matters: DESIGN asks for keyboard use, and the GM drives the board every turn.
3. **The scene list still has a coloured left stripe** (seen).
   - Where: src/template.html:719 to 721 (`#roster .who::before`, 6 px, lilac, coral or sky).
   - DESIGN rule 1 and the kit's SceneRow README ("No coloured left edge") both ban it.
   - tools/design_test.py:22 checks only `border-left`, so a pseudo-element stripe passes the [checked] rule.
   - Shot: 07-scene-set-up-1280.png (any board shot shows it).
4. **Step 4's new parts are not in the kit** (from code; rule 11, "a new part in the kit first").
   - The parts: the focus frame with its joined rail and state cap, the "who acts" pick pills, the pop-out card, the
     trait pill with its Potency block, the Scene menu's outline buttons, and Turn done.
   - design/kit/README.md:105 to 108 still lists "the character card" as not in the kit.
   - Its Type section (lines 48 to 49) still says capitals only in frame bars and the rail. Rule 13 now puts capitals
     on every pill, and the scene list names are in capitals too.
   - DESIGN.md says "13 parts", but components/ has 15.
   - Why it matters: the next screen built "from the kit" will copy the README and not the board.
5. **The attack and roll panels fall back to dropdowns in a normal-sized fight** (seen).
   - Where: the Attacker, Target, "Who is rolling" and "Who assists" lists.
   - With 6 characters they are tiles (p15-gm-attack-tlir-phone.png).
   - With the Gorgon's Gaze fight (4 PCs, 4 Voiced, Dr. Liu) they are `select`s with 8 to 11 options: two in the
     attack, two in the roll. Shots: 11-attack-open-1280.png, 12-attack-roll-1280.png.
   - The kit says "A dropdown is not in the kit" and uses SearchField with tiles. Rule 11 applies.
   - Why it matters: picking a target is the most frequent choice in a fight.

### Smaller
1. **A hidden NPC's dashed outline runs through the focus buttons** (seen).
   - The help line also touches the dashed edge, because `#focus .fBody .card{padding:0}`.
   - Shots: 19-voiced-group-focus-1280.png, 19z-dashed-box-zoom.png.
2. **"In this scene" does not react while a panel is open** (seen, and from code).
   - Kit README "The board and the panel" promises Acting, Target, Rolling on phone and Goes down marks on the rows.
   - During an attack, only the focus underline shows; there is no Target mark on Sezrak (20-npc-attack-open-1280.png).
   - No code in src/ draws these marks.
3. **Section tabs use mixed roles** (seen in the DOM).
   - The Rules section buttons are `role=tab` inside `role=group` (#drawerHead), and carry both aria-pressed and
     aria-selected.
   - There is no tablist, so screen readers may not announce them as tabs.
   - The rail mixes aria-current=page (Scene) with aria-pressed on the other items.
4. **The layout at the edge widths.**
   - At 1920, the notes box has no visible edge, and the lower half of the board is plain black
     (34-focus-tlir-1920.png).
   - At 1024, "PHASER TYPE-" breaks onto a second line before "2" (42-attack-panel-1024.png).
   - At 1024, "Stress 0 of 9" wraps to two lines in every scene row.
   - All seen.
5. **Small copy and consistency** (seen).
   - The focus shows "Stress 0 / 11" and the list shows "Stress 0 of 11" (rule 9 uses "of").
   - "All notes : every scene" has a stray space (40-notes-dialog-1280.png).
   - Rule search results still use the old orange header panels, not FrameBars (45-search-first-aid-1280.png).
   - The rule drawer covers "In this scene" (46-search-enter-1280.png).

## GM

### Must fix
1. **The board forgets whose turn it is after "Keep the initiative" or "Pass the turn"** (seen).
   - Where: src/play.js:490 (`sc.init = null` after any init-row button), and src/board.js:12 to 15 and 53 to 83 (the
     chooser reads only `cur().init`).
   - How (1280x670, Gorgon's Gaze):
     1. Kurak attacks.
     2. A Voiced attacks Sezrak.
     3. Tap "Keep the initiative: 2 Threat" or "Pass the turn".
   - The focus then shows "Who acts?" with all nine characters, and "In a fight, you choose who takes the first turn".
     Every "Next" in the list goes back to "Ready".
   - The log meanwhile says "The NPCs kept the initiative".
   - Shots: 24-after-gm-keeps-initiative-1280.png, 25-after-pass-the-turn-1280.png.
   - Why it matters: Core p. 277 is the core loop. After a keep, the same side acts again; after a pass, the other side
     acts. The two buttons that confirm the turn order are the ones that wipe it.
2. **"Round N is over" and "the other side carries on" never show in a real round** (seen).
   - Where: src/play.js:400 sets `sc.init` only while both sides have someone left. src/board.js:70 to 81 needs
     `cur().init` for both of those branches, so they never run.
   - How: play a round with Turn done only (4 PCs, 4 Voiced, Dr. Liu).
     - After the last PC acts, the focus says "Who acts?" with the players greyed out, not "GM's turn".
     - After the last NPC acts, it says "Who acts?" with every pill on "Acted this round", and there is no Next round
       button.
   - Shot: 26-end-of-round-1280.png.
   - Why it matters: the end of a round is where the GM most needs a prompt. The CHANGELOG (12-15) promises it, and
     board1215 never reaches it.
3. **Two turn widgets that disagree** (seen).
   - The old init row in "In this scene" stays up after the next turn has started.
   - With the Voiced in focus on the GM's turn, the row still says "Kurak's turn is done... Keep it: add 2 Threat /
     Pass the turn" (19-voiced-group-focus-1280.png).
   - Tapping it then pays for a keep that no longer applies, and it also triggers Must fix 1.
   - Fix suggestion: one source of truth. Fold Keep and Pass into the focus's Turn done or Next step, and let the
     chooser read the result.
4. **An opposed melee attack goes ahead without the defender's roll** (seen, scripted, no shot).
   - Where: src/attack.js:160 to 164 tick Opposed for melee.
   - "Target's successes" starts at 1, and "Roll to hit" is enabled straight away.
   - The roll then runs at Difficulty 1, as if the defender rolled exactly one success.
   - Core p. 290: melee against an aware target is opposed, so the defender rolls their own Daring + Security first.
   - The CHANGELOG's 7-tap count skips this step. A GM in a hurry never sees that the defence was assumed.
   - Fix suggestion: an empty box that "Roll to hit" waits for ("Defence: roll it or type it").

### Smaller
1. **"Attack again" is the main button after a missed attack** (seen; src/roller.js:484 to 497).
   - It rolls the same attack again at once, and nothing is charged.
   - Core p. 289: a second major action costs 2 Momentum, with +1 Difficulty.
   - Shot: 13-attack-result-1280.png.
2. **Pressing − at Potency 1 deletes the trait without asking** (seen; src/board.js:194).
   - The button's label is "Lower the Potency".
3. **Rule search leaves you in the Rules view** (seen).
   - After you clear the search, the view stays in Rules. Getting back to the board takes one more tap.
   - The rule drawer covers the scene list. Shots: 45, 46.
4. **The inline Sheet is a small window on the owner's screen** (seen).
   - At 1280x670 it gets 160 px, about one row of numbers (35-focus-sheet-1280.png).
   - At 1024x768 it gets 158 px.
5. **Turn guidance outside the board is out of date** (from code).
   - The "Who acts?" text does not say that letting an NPC go first, when it is unclear, costs 1 Threat (Core p. 277).
   - The "A combat round" step-by-step sheet (src/sheetdata.js:62 to 70) still says to tap the turn word in "In this
     scene", and that the keep choice is "at the top of In this scene".

## Player

### Must fix
1. **The defence roll in an opposed attack never reaches the player's phone** (seen).
   - With T'Lir's phone connected, the GM's attack panel offers only "Roll for the target", or typing the successes.
   - The GM picks her defence focus and buys her dice.
   - Only the hit itself is sent to her phone, as a hail (p16-gm-hit-tlir-with-phone.png, p17b-phone-hail.png).
   - DESIGN, the player's seat: the player's choices stay theirs, and the GM screen sends them to the phone when it can.
   - The phone already handles opposed calls (src/player.js:866 to 867).
2. **"YOUR TURN" shows on every phone at once** (seen).
   - At the start of a round and on the players' turn, every ready PC's phone shows a large orange YOUR TURN.
   - It still shows while the GM has Kurak in focus.
   - After the GM taps "Pass the turn", the line "The crew goes next" disappears (Must fix 1 on the GM side).
   - Rule 10 asks for "You go next" or "Waiting".
   - Fix suggestion: "Your side's turn: decide who goes" for the players' side, and "Kurak is acting" while someone
     else is in focus.
   - Shots: p08a-phone-round-start.png, p08c-phone-gm-turn.png, p08d-phone-players-turn.png.
3. **The phone's Stress and Determination − and + sit low** (seen, measured).
   - In the 44 px circles, − is 4.25 px below centre and + is 2.25 px below.
   - The GM page's steppers are within 0.5 px.
   - DESIGN check 9: Piper caught off-centre dice on the phone before.
   - Shots: p02z-steppers-zoom.png, p03-step0.png, p03-step1.png.

### Smaller
1. **"Re-roll the chosen dice" is live before any die is picked** (seen).
   - On the phone's Determination re-roll it is the main button, and tapping it does nothing.
   - The GM screen's version reads "Tap the dice to re-roll" and is disabled (src/roller.js:500 to 501).
   - That breaks designer check 8 (phone and GM match) and rule 6. Shot: p14-phone-det.png.
2. **Roll works before you choose a character** (seen).
   - On "Which character is yours?", the bottom bar's Roll is live and does nothing (p01-phone-pick.png).
   - Rule 6: hide it.
3. **The phone's turn line lists the NPCs** (seen).
   - "Turns: ... Typical Voiced 1 ready, Typical Voiced 2 ready" makes the line run to three rows on a 390 px phone
     (p08c-phone-gm-turn.png).
   - These NPCs were revealed, so this is not a privacy problem. It is just long.

## Maybe intended
1. **A picked tile is told apart from an unpicked one only by fill**: frame #B9A5E8 against pill #7C74BD, a contrast of
   1.89:1, with no other cue (rule 13, the owner's pick). It is hard to see at a glance (12-attack-roll-1280.png). WCAG
   asks for 3:1 for a state change. A thin ring or a darker unpicked pill would fix it.
2. **The phone PADD's 12 px department-colour cap beside the name** (src/phone.css:98) is a coloured left edge under
   rule 1. It was approved with the J3 mockup.
3. **The Attack button is filled with combat red** in the focus row and the pop-out card (src/template.html:931). Rule
   15 keeps part colours on the frame only.
4. **The pop-out card sticks out over the rules, as chosen.** At 1024x768 its Sheet also covers the frame's bottom
   status bar (32-popcard-sheet-1024.png).
5. **The Rules strip shows two "more to the side" signs**: the native sideways scrollbar and the position bar
   (30-rules-conflict-1280.png). This may be on purpose, given no snapping.

## Rules check
Against the Core Rulebook, 2025 printing.
- **p. 277** (turn order, Keep the Initiative):
  - What the screen says is right.
  - The board's state handling is wrong (GM Must fix 1 and 2).
  - A comment at src/roster.js:188 cites p. 260 for "the other side goes next". It should be p. 277; comment only.
- **p. 277** (first turn):
  - 1 Threat to let an NPC go first, when it is unclear, is in the Threat spends and the step-by-step sheet. It is not in
    the chooser (GM Smaller 5).
- **p. 260** (Momentum spends):
  - Keep the Initiative: 2 Momentum, Immediate, payable with Threat. NPCs pay 2 Threat. Not again until the other side
    has acted. All right.
  - Buy d20s at 1, 2 and 3, up to 5d20 in all: right. The pool holds 6: right.
- **p. 262** (Determination): Moment of Inspiration and Perfect Opportunity are right on the phone, with the value drawn
  on.
- **p. 278** (Stress recovery, Fatigue): right in the Rules strip.
- **pp. 288 to 289** (minor and major actions):
  - The texts are right.
  - "Attack again" gets round the cost of a second major action (GM Smaller 1).
- **p. 290** (attacks):
  - Ranged is Control + Security at Difficulty 2; melee is Daring + Security at Difficulty 1. Right.
  - Opposed when the target is aware (melee) or in cover (ranged): right.
  - Deadly adds 1 Threat: seen, 8 to 9.
  - The opposed defence silently defaults to 1 success (GM Must fix 4).
- **p. 291** (NPCs and Injury):
  - A Minor NPC is defeated by any hit, and cannot avoid it. Right.
  - A Notable NPC avoids once a scene for Threat equal to the severity, Personal Threat first. Right (Dr. Liu,
    44-notable-hit-1280.png).
- **pp. 292 to 293** (Injury and healing):
  - Avoid Injury costs Stress equal to the severity. Right.
  - At a full track: fill it and take a complication. Right (with p. 277).
  - Stun and Deadly, and the healing table, including +1 when the Injury was untreated: right.
- **pp. 336 and 339** (The Gorgon's Gaze):
  - Starting Threat is 2 per PC. The Threat info offers "Set Threat to 8".
  - Typical Voiced and Dr. Liu in data/npcs.json match p. 339: numbers, attacks, focuses and value. The talents are in
    own words.
- No mismatch in the rules text I read. The problems are in how the board and the attack panel apply the rules (above).
