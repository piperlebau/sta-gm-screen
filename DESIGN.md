# Design rules

Approved by the owner on 2026-11-25 (spec: "GM Screen redesign spec", https://claude.ai/artifact/HJnLzjnVES6aD1WotECd7d).
Every screen follows these. `tools/design_test.py` checks the ones marked [checked]; the rest are judged in review.

1. **Two kinds of text only.** A red warning (`.alert`) when something costs or hurts: Dying, Threat spent, Momentum lost.
   Plain text for everything else. No coloured left-edge boxes. [checked: no element with a left border of 3 px or more
   that is wider than its right border]
2. **Labels in the frame.** Section names sit in the LCARS frame bars. Only buttons are pills, so nothing looks tappable
   that isn't. [checked: no non-interactive element with text and a background whose four corners are fully rounded]
3. **One main button per dialog.** Named for what it does ("Apply hit", not "OK"); the log uses the same words after.
   [checked: at most one visible `.btn.pri` in a dialog, and it isn't OK, Submit or Yes]
4. **One citation per dialog.** "Rules: p. N" at the foot, never inside a label or checkbox.
   [checked: no page number inside a `label`; at most one page reference in a dialog]
5. **Short labels.** Explanations show only when Help is on.
6. **No dead ends.** A control that can't work right now is hidden, not explained.
7. **Thumb-sized.** Touch targets at least 44 px on the phone and in the builder; phone actions sit in the bottom bar.
   [checked: visible buttons, links styled as buttons, selects, text inputs, tabs and checkbox labels are 44 x 44 or more]
8. **Fits the owner's screen.** The GM page is designed for 1280x670 (a maximized browser on the owner's 1280x800
   display, 2560x1600 at 200%) and also fits 1280x800 and 1024x768 without page scroll; dialogs open scrolled to the top.
   Nothing is cut off: content either shows whole or sits in a part that scrolls with a visible scrollbar.
   [checked: page scroll and cut-off content in every view at all three sizes (rule 9 in the check); dialog scroll
   position when it opens; the main button in sight]
9. **Numbers, not adjectives.** "Momentum 3 to 2", "Stress 4 of 10". No emoji, no "Successfully".
10. **Turns in words everywhere.** Ready, Next and Acted on the GM board; "You go next" or "Waiting" on each phone.

Added 2026-12-10 with the parts kit (see "Look"). "[check to add]" marks a rule that design_test.py will check once
step 3 puts the kit into the code.

11. **Built from the kit.** Every control on every screen is a part from the parts kit. A screen that needs something
    the kit doesn't have gets a new part in the kit first, then gets built.
12. **No dropdown for six choices or fewer.** Use tiles (ChoiceTiles). More than six: a search field with a short list.
    [check to add: no visible `select` with 6 or fewer options]
13. **The pick is the bright pill.** Every choice is an LCARS pill (owner's pick, 2026-12-11, mockups H4 and J1): the
    picked one is lilac, the rest the dimmer pill colour, with black text (5.1:1 or better). The picked one also has a
    dark ring inside it, so it shows by shape too (the two fills are only 1.89:1 apart; owner's pick, 2026-12-16).
    Names in capitals at the bottom right; the detail line stays in normal case. Numbers a choice carries sit in a
    block at its left end.
14. **One panel at a time.** Actions open in the docked action panel over the middle of the board. Nothing stacks on
    it, and the rail, the top row and "In this scene" stay in view. [check to add: at most one action panel open, and
    the top row and "In this scene" visible while it is]
15. **Part colours on the frame only.** Combat, ship, social and task colours go on a panel's rail, rules, labels and
    title, never on body text. One exception: the Attack button is filled combat red, the action that matters most in a
    fight (owner's pick, 2026-12-16).
16. **Works offline.** Fonts and everything else load from the app's own files, never from the internet, so the table
    server runs without it. [checked: no request to another host when each page loads, and both typefaces load]

## The new look (branches builder-look and gm-look; Piper, 2027-01-01 and 01-02)

**Colors mean one thing each.** Light purple: you can pick it. Near white: picked. Orange: the next step. Tan: back out. Blue: read. Brick: frame.
Rose: the other side. Peach: notes. An action has its own color: Roll sky blue, Attack red, Request yellow. Where this differs from rule 13, this is the new look's rule.

**The frame is the controls.** One big frame for a page. Its side is the sections or the actions, its second bar the topics, its large title says where you are or who
you're looking at. Nothing is framed inside it. Ask of every page: what does the frame do here?
- Change the layout, not the decoration. A border around a web form, a striped web table, or a small elbow on every column isn't LCARS.
- Names in solid blocks, capitals, lower right, with a separate round end cap. Real numbers in the top frame. Broken bars between frames. Black between.
- Calm comes from plain sentences under the blocks, not from taking the blocks away.
- A table's figures use the display letters. No small loose words.

**One bar for everything with a name** (`.cBarH`): a rule, a ship, a station's action, notes, the last result. The bar holds the name, the gap holds its number with a tiny
label stacked on it, an end cap closes it. Text stands on black under it, never in a box. For a rule the label is the book and the number is the page.
A new kind of thing gets this bar before it gets a new shape.

## The ability template (owner's request, 2026-12-31)

**Use a template wherever the same kind of thing shows up in more than one place** (Piper, 12-31): one record, one look,
one order, on every page. Abilities are the first.
- Every talent, species ability and special rule shows: its name, one label, then always in this order When, Effect, Cost,
  Note, Page. A line that doesn't apply is left out. Nothing else is invented for a single screen.
- **The label** says what kind of thing it is: "Ferengi talent", "General talent", "Species ability", "NPC rule", "Creature
  rule", "Ship talent", "Ship special rule", "Klingon NPCs only", "This NPC only". It is set by hand against the book.
- **When and Cost** are short phrases without a full stop. **Effect** and **Note** are short sentences: what to do.
- **Cost** is kept as the book's amount ("1 Threat"). The screen words it for whoever pays: a player adds Threat, an enemy
  spends it, an ally adds it or pays with Personal Threat (R191).
- **Page** opens the reader's own PDF on the GM screen and in the builder. Our wording explains the rule; the book settles it.
- Accuracy comes before new wording: keep the book's game terms, numbers and short rules phrases as they are (Piper, 12-31).
- One heading: "Talents and abilities" for a person or creature, "Talents and special rules" for a ship.
- Each ability is written once (tools/abil.py says where). A stat block only names it. src/abilities.js shows it everywhere.

## Four checks against dead ends (owner's request, 2026-12-31)

1. **A test.** tools/smoke.py opens every NPC, ship and talent. It fails if an ability has no label, no effect, or only points to a page.
2. **One source for each ability,** so two screens can't say different things.
3. **Found one? Search for all.** When a problem turns up on one screen, look for the same kind on every screen before you call it fixed. Add a test for it.
4. **Fresh reviewers** on the finished screens, before each big update of the live pages.
At every card ask: Can I act on this without the book? Do I know what kind of thing it is? Is it worded the same everywhere?

## Design review: three seats (owner's requests, 2026-12-10 to 2027-01-01)

**The lead's own review,** before she sees a mockup and before building one. Say it is yours, not a separate person's.
- **Designer.** Every control explains itself. The answer comes first, then the detail. Nothing the old screen could do is lost. The rules' edges work (caps, sides, assists, Help and
  Real dice). Long names, many characters, empty lists. Tapping order, Enter, and a disabled button that says why. Buttons say exactly what happens. Phone and GM screen match.
  Zoom in on small parts: misalignment hides at full size.
- **GM at the table,** with players waiting. What is fastest for what happens most, what must stay in sight, what waits on a player.
- **Player.** Their choices stay theirs. They see what each choice costs before they pick.
- **Book check.** Look up every rule the mockup states, in the 2025 printing, and cite its page. Nothing invented.
- **After building,** play a real round end to end, count the taps, and list where it stalls.

**The committee** (also "the council"): three separate Claude agents, no chat or code context, one seat each, on the real app. Only at the end of a redesign step or before a big
live update, and only after you ask her. Say they are Claude agents, not people.
- Tell them who they are. The GM is an experienced gamemaster about to run a campaign. The player is new, on a phone, and hasn't read the book. The designer is an experienced
  UI/UX designer and front-end developer, who looks at usability as well as looks, with her LCARS reference pictures (other people's art, never in this repo: ask her).
- Give them the real thing, the situation they're in, and "what do you think?". Don't list what to check.
- Say nothing about length. Say: tell me what would change something, leave out what wouldn't, and it's fine to have little to say.
- Ground rules: how to open it, what not to touch, say how you know each thing, and what you didn't try.
- A book checker is a separate job with its own brief.
- Afterwards ask each: "What did you leave out, and is anything you told me wrong?"
- Check each finding in the app before you repeat it. Fix the clear ones, search for the same kind, bring her the real choices.
- The lead's list, not theirs, of what should be touched by the end: a fight, a social scene and a ship battle with printed NPCs; phone turns, a supporting character, getting hurt, looking up
  talents; every kind of card, list and window; taps, scrolling, target sizes, contrast, keyboard, screen reader, text at 200 percent, undo. If something wasn't tried, ask a seat to put themselves there.

## Layout of the live GM page (approved 2026-11-26, until the new look replaces it)

- One header row at 1280 px and wider: search, Momentum, Threat, Roll, Undo, and the "need you" count when something
  waits. Below 1100 px it may wrap to two rows.
- The rail picks one main view: Scene, Rules (sections as tabs; NPCs has its own rail item), Notes, Start here (while
  the walkthrough has steps left). Then Help and Real dice as switches, Join code, Campaign (the campaign file is inside).
- "In this scene" is always on the right: round and Next round, the Keep the initiative prompt, Incoming, then one row
  per character with its turn word. Tapping a name opens that character's card under it, one at a time. Requests
  keep at most a third of the column and scroll inside it, so character rows always show; from two requests each card
  folds to its title and main button.
- Help never adds a row to the board; it adds lines inside dialogs and cards.
- Step by step is the Rules view's first tab: cheat sheets whose steps lead with one line to act on, with the detail
  under it in smaller type, and a button that does the step. Practise runs a sheet in a throwaway scene.

## Look

LCARS console, leaned into: elbow frames, colour bars, rounded end caps, Antonio for display type. On phones the frame stays thin so content keeps the width.
The parts kit fixes the details: design/kit/ in this repo, and https://claude.ai/artifact/EXSjhj4BrdkApWsDwo6qBD. Its README says which control to use when.

## On-screen text: no filler (the owner, 2026-12-28)

On-screen text is instructions in short complete sentences. Before a line goes on a screen or a mockup, ask: does a button, title or label already say this? If yes, cut it. Also cut:
- **Repeating the button,** reassurance ("Only you see this"), narration ("The events that shaped you"), explaining the app, and chatty wording.
- **Remarks about the book.** "The book gives no Difficulty for this, so pick one." became "Pick the Difficulty". A house rule still says "House rule".
- **Our ruling numbers.** They belong in code comments and rulings.json.

Keep: costs, limits, who decides when nothing else shows it, why a choice is off, and rules with their page.
On the GM screen say "you" and "your call", not "the GM". Rules tables say "the character". On phones "you" is the player, and shared text keeps "the GM".
On the GM's own screen, don't say the GM may allow something: they always can. tools/screen_text.js lists a file's on-screen words.

## AI fingerprints (the owner, 2027-01-01)

The lead writes this way by default, and passed screens she saw through at a glance. Look for each on purpose:
- **Three in a row, for the rhythm.** Say the one thing the page says. Three is fine when the rule has three.
- **Fragment, colon, list.** "Academy graduate trained to lead: decisions under pressure, diplomacy, protocol."
- **Every item the same shape and length.** Some need one short line.
- **"One", "it" or "this" where a name belongs.** "Choose a different one" became "Choose a different environment". A line should make sense read by itself.
- **Saying it twice.** "Choose an environment" in a box beside the list of environments.
- **Greeting-card lines.** We don't write values, mottos or backstory. Use the book's, labelled as examples.
- **One box for everything.** Each screen gets the layout its job needs.
- **Hiding what matters.** A card that describes a choice but not what it gives.

**Examples** (values, pastimes, anything a player writes): only from a book, labelled "Examples from Core p. 96", plain lines and not buttons, a few at a time, each under 15 words, the full
list a tap away in the reader's PDF. tools/suggest_test.py checks each against its page. tools/habits_test.py counts the habits a pattern can find. It can't judge the rest.

## A new look keeps everything the old one did (the owner, 2027-01-01)

1. **Make the mockup from the real page,** on a branch in its own folder. Nothing is built from it until she says yes.
2. **Write the checklist first,** from the book page and the live page. Have a fresh agent compare it with both. Builder: docs/rules/builder-steps.json. GM screen: docs/rules/gm-windows.json and
   gm-inventory.json. The phones still need theirs.
3. **Run the test before she sees it,** and after it is built: tools/steps_test.py or tools/gm_checklist_test.py, with the page.
4. **Send a list:** removed, moved, added. Nothing leaves the checklist until she agrees.

The tests can't tell whether a page is clear or good-looking, or catch what the checklist doesn't name.

## Say what you see in a picture (the owner, 2027-01-01)

- Name what is wrong in every picture you take, also when it isn't what you were checking. Fix it, or put it on the list and tell her.
- When a page's look changes, look at every section of it and every state, not the two that show it best.
- Numbers and lists with labels are facts, not a paragraph: give the entry `facts` in build.py, and factsHtml (template.html) draws them.
- tools/clutter_test.py reads every rules entry for walls of text. It can't see an ugly page.

## Rows of facts line up (the owner, 2026-12-28)

A stack of label and value chips uses columns: every label one width, every value one width, the notes starting at the same
place (`.castRows` in src/template.html). Chips sized to their own words look ragged.
The GM, phone and builder tests measure this in every window they open and fail on a ragged stack (`RAGGED` in
tools/testkit.py). Tables, wrapped chips and section bars don't count.

## Words about characters (the owner, 2026-12-17)

Characters and NPCs can be any gender. Text about a character the app doesn't know (anything built from a name, every
rules example, mockups, tests) uses their name, "they" or the role ("the officer", "the target"), never he or she. A
named character from the books or the shows keeps the pronouns the source gives them. Book titles stay as printed ("I'm
Giving It All She's Got!").

Names can be long ("Lt. Cmdr. Saavik-Thelin of Vulcan"). Buttons, field labels and other fixed-width spots never carry a
name: they use the role ("the asker", "Roll to resist", "Apply: refuses, 5 Threat"). Names go in panel titles and
sentences, which wrap. Choice tiles that are names may break onto two lines. Tests try a long name on every new panel.

## Running the check

`python3 tools/design_test.py` lists every violation as a to-do and exits 0. `python3 tools/design_test.py phone`
(or `gm`, `builder`) is strict for that surface: it exits 1 on any violation. A rebuilt surface joins the must-pass list
in HANDOFF.md with its strict run.
