# Batch 2 design: mockups for approval

Static mockups at real size: open the `.html` files (they need the Antonio and Public Sans web fonts) or see `shots/`. They use the app's own tokens: black ground; panel `#1D2740`; apricot, sky and lilac blocks; Antonio for labels, Public Sans for body text. The sample crew is Okafor, T'Lir and Sorel against Klingon Warriors. Accessibility was checked by script. Every button and field is at least 44px, except the existing Learn/Guide rail on a 768px-tall screen (38px, see D2). All text pairs are 4.5:1 or better (lowest 5.8:1, disabled buttons aside). Every colour cue also has a text label.

## D1 GM alerts (`d1-alerts.html`)
- **Problem:** "I can't see my friends' rolls… Sorel's complication was never flagged" (new-gm.md, shots 30, 33). Incoming hits were "only in the scene block… no alert" (veteran-gm.md, 52 and 53).
- **Design:** an **Incoming** tray at the top of the right column. Each item has a type block labelled HIT, NEW CREW or ROLL, and the words "needs you" when it does. A "3 need you" counter sits beside Roll.
- **Interaction:** items that need you (a hit to resolve, a character to approve, a roll with a complication) stay until handled, and their buttons do the job in place. A routine roll moves to the roll log after 6 s on screen; Keep holds it. New items are announced politely to screen readers.
- **Files:** new `src/incoming.js`; `boot.js` (applyAction feeds it); `requests.js`, `push.js`; `template.html`; `state.js` (needs-you items are saved).
- **Open:** should routine rolls appear in the tray at all? Is 6 s right?

## D2 Play mode on one screen (`d2-play.html`)
- **Problem:** "Play mode isn't a dashboard… never fit on one screen," and "Go to scene didn't bring me back" (veteran-gm.md, shots 33 to 38).
- **Design:** a fixed board at 1366x768: pools and Roll; a scene bar (name, round, traits, Next round, End scene); columns for **Turns**, **In this scene** (one row per character) and **Incoming**.
- **Interaction:** a **Scene board** block always tops the rail. In Play, the reference sections fold into one Rules block and open in the drawer over the board, so nothing scrolls the board away. Turn chips say Acted, Next or Ready in words. A Defeated row offers First aid in place of Roll and Attack.
- **Files:** `template.html` (layout, rail); `play.js`; `roster.js` (row renderer).
- **Open:** in Learn and Guide, the rail's 38px buttons can't grow to 44px at 768px tall. Fold those sections too?

## D3 Player phone (`d3-phone.html`)
- **Problem:** tabs "run off the screen"; Roll and options sit below the fold; "Values can't be tapped on the phone"; help text is always shown (new-player.md shots 66 and 67; veteran-player.md shot 43).
- **Design:** two tabs, **My turn** and **Rules** (search plus every section). A bottom bar holds the pools readout, Ask and Roll. The help shows once, then folds into "How this screen works".
- **Interaction:** tapping a value or Directive opens a sheet: **Spend 1 Determination** (p. 262), **Challenge it** or **Comply with it** (p. 263). The GM sees the choice and can undo it, as with spends today.
- **Files:** `build.py` (player sections); `player.js`; `boot.js` (value actions); `template.html`.
- **Open:** the old "My turn" action list moves under Rules > On your turn. Is that acceptable?

## D4 Roll dialog (`d4-roll.html`)
- **Problem:** "Target number and cost are hidden… below the fold"; "New roll clears everything"; the attack dialog "defaults back to Unarmed/Stun" (veteran-player.md, shots 18, 16, 20 and 29).
- **Design:** a pinned readout beside Roll shows Target, Dice, Difficulty and Complication, with the cost in words underneath. The result keeps the same readout above the dice. Number fields become − and + steppers (no phone keyboard).
- **Interaction:** **Roll again / Attack again** repeats the setup and **Change setup** reopens it. The attack dialog starts on the last weapon, injury and target, tagged "Last used". The matching focus is ticked (done in batch 1).
- **Files:** `roller.js`, `player.js`, `attack.js`, `common.js` (stepper), `template.html`.
- **Open:** where is the last weapon remembered? Per phone in browser storage, or per character in the saved state (it then follows the player to another device)?

## D5 Lifepath (`d5-lifepath.html`)
- **Problem:** follow-up choices "sit below the long list… Next skips them"; the last page "has no way to send the character" and copying failed (new-player.md, shots 08 to 12 and 33 to 36).
- **Design:** the picked option opens in place, with its follow-ups right under it ("2 more choices for this pick"); the other options fold away. The step tab counts what is left ("2 to do"). The last page leads with **Send T'Lara to the table**.
- **Interaction:** Next on an unfinished step shows "Environment isn't finished" with **Show me** (scrolls to the dashed groups) and **Next anyway**. If copying is blocked, the code appears pre-selected with Select all and Save file. The end button reads **Player page**.
- **Files:** `builder.js`, `builder.html`. Sending uses the existing `newpc` action, so the server is unchanged.
- **Open:** keep "Next anyway", or block until the step is finished?

## D6 First-time GM (`d6-newgm.html`)
- **Problem:** Guide "looks the same" as Learn; Threat unexplained; "New scene vs Add scene… no end scene" (new-gm.md, shots 03, 04, 55, 56).
- **Design:** in Guide, a **First session** checklist (join, characters, starting Threat, scene, a roll, an NPC, end the scene). Each step has a button that does it and a **Show me** callout. One-line meanings sit under Momentum, Threat, Stress and Determination.
- **Interaction:** **End scene** lists what happens (Momentum −1, Personal Threat and shields refill), warns about anyone Dying (p. 292), then asks: next scene here, or somewhere new. "Add scene" becomes **Add a scene alongside**.
- **Files:** `guide.js`, `guidetext.js`, `terms.js`, `roster.js` (replaces the `#newScene` handler), `template.html`.
- **Open:** walkthrough only in the first session, or whenever Guide is on? Does a Dying character die automatically at scene end, or is it only flagged?

## D7 All at once (`d7-allatonce-phone.html`, `d7-allatonce-laptop.html`)
- **Problem:** a new player quit the Lifepath at step 4; Quick character is "a blank form with 18 fields… no point totals" (new-gm.md; veteran-player.md shot 08).
- **Design:** Creation in Play (pp. 142 and 143) on one screen: role and trait; ratings 10, 10, 9, 9, 8, 7 (tap a rating, then an attribute); species with its bonuses; two departments at **5 and 3** or **4 and 4**; one value. Totals stay pinned.
- **Interaction:** **Leave the rest for play** lists what stays open (3 values, each worth 1 Determination when named; 6 focuses; 4 talents; departments 3, 2, 2, 1). **Fill in everything now** adds them, checked against the `final` limits.
- **Start page:** **All at once** first, marked "good for a first session", because newcomers stalled in the Lifepath; the Lifepath sits beside it for players who want a backstory.
- **Files:** new pure `src/inplay.js` (tested in `rules_test.js`); `builder.js`; `requests.js`, `sheetview.js`, `player.js` (open slots).
- **Open:** may characters join with open slots, filled in on the phone during play? Should this replace the phone's Quick character?

## Decisions the owner most needs to make
1. **D2:** Play becomes a fixed one-screen board, with the rules opening in a drawer instead of the long scrolling page.
2. **D7:** All at once goes first on the builder's start page, and characters may join with open slots that are filled in during play. This touches the phone and the GM's sheets.
3. **D1 and D6:** routine rolls file themselves away after 6 s. "New scene" becomes **End scene**, which applies the end-of-scene effects and warns about Dying characters.
