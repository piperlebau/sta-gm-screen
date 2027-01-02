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

An NPC card said only "See page 152" for months. The checks at the time asked "does it match the book?" and "does it
open?", never "can I use this without the book?". So:
1. **A test.** tools/smoke.py opens every NPC, ship and talent and fails if an ability has no label, no effect, or only
   points to a page; it also reads every rule and table for page pointers.
2. **One source for each ability** (above), so two screens can't say different things.
3. **Found one? Search for all.** When a problem turns up on one screen, look for the same kind on every screen (GM,
   phone, Player Reference, builder) before calling it fixed, and add a test for it.
4. **A fresh three-seat review of the finished screens** (below), before each big update of the live pages.
At every card ask: Can I act on this without the book? Do I know what kind of thing it is? Is it worded the same everywhere?

## Design review: three seats (owner's requests, 2026-12-10 and 12-11)
Before showing Piper a mockup, and again before building one, review it from three seats and show her the review with it.
The reviewer is Claude, not a separate person: say so. A fresh subagent (no build context) reviews only at significant
intervals (Piper, 12-11): the end of a redesign step, not each mockup; ask her before running one.
- **The designer:** an experienced UI/UX and front-end developer, passionate about this project and about gaming.
- **The GM at the table:** running a fight or a scene for players who are waiting. What's fastest for what happens
  most (NPCs acting, players asking), what must be in sight mid-scene, what waits on a player.
- **A player:** whose character it is. Their choices stay theirs (the GM screen sends them to the phone when it can);
  they see what each choice costs before they pick; the phone and the GM screen say the same thing.
Every time, also:
- **Book check:** every rule the mockup states is looked up in the Core book (2025 printing) and its page cited.
  Nothing is invented: no metres where the game uses range bands, no feature the app doesn't have.
- **Table questions:** two or three quick questions to Piper about how her table plays, instead of guessing.
- **Table run, after building:** script a real turn or round end to end, count the taps, and list where it stalls.
What the designer checks:
1. **Every control explains itself.** If it needs a sentence on how to tap it, the control is wrong.
2. **The answer first.** The result or state in plain words, then the detail.
3. **Nothing lost.** Every path the old screen had still exists (re-rolls, assists, Change setup).
4. **The rules' edges.** Caps (the pool holds 6), side (players' or GM's), assists, Help and Real dice on and off.
5. **Any table.** Long names, many characters, empty lists, an NPC rolling.
6. **The flow.** Typing and tapping order, Enter, and a disabled button that says why.
7. **Names.** A button says exactly what happens and can't be mistaken for another action.
8. **Phone and GM screen match.** A change to one is checked on the other.
9. **Up close.** Crop and zoom on small parts (dice, steppers, icons, button labels): misalignment hides at full size.
   The owner caught off-centre dice numbers on the phone that this review missed (2026-12-11).
How each seat is briefed: "Briefing the council", below.

**Finished screens** (Piper, 12-31): before a big update of the live pages, three separate Claude agents with no chat and no
code context use the real app, one job each. Say they are Claude agents, not people.
What the three should have touched between them by the end (the lead's checklist, not theirs: if something here wasn't tried, ask a seat to put
themselves in that situation): a fight, a social scene and a ship battle with players waiting, printed NPCs; on a phone, taking turns, playing a
supporting character, getting hurt, looking up talents; every kind of card, list and window, real tasks measured in taps and scrolling, target
sizes, contrast, keyboard and screen reader, text at 200 percent, the on-screen keyboard, undo. The designer gets the owner's LCARS reference
pictures (other people's art, never in this repo: ask her for them).

**Briefing the council** (the owner, 2027-01-01; for every seat, every time, mockups and finished screens alike)
- Who they are: the GM is an experienced gamemaster about to run a campaign; the player is new, on a phone, and hasn't read the book; the
  designer is an experienced UI/UX designer and front-end developer, who looks at usability as well as looks.
- The real thing, the situation they're in, and "what do you think?". Let them spend their time where they think it matters. A GM told which
  characters to build, which steps to check and what not to report was "overly constraining", and handed the lead's own list back.
- Nothing about length, either way. A word limit or "at most five" cut real findings; "no limits" invites padding. Say instead: tell me what
  would change something, leave out what wouldn't, and it's fine to have little to say. The lead does the shortening.
- Ground rules only: how to open it, what not to touch, say how you know each thing (saw it, tried it, read the page, experience), and what
  you didn't try.
- Checking rules against pages is a separate job for a book checker, with its own brief.
- Afterwards ask each one: "What did you leave out, and is anything you told me wrong?" On 01-01 that produced the worst findings, and several corrections to what they had said.
- The lead checks each finding in the app before repeating it to her.
Then fix the clear ones, search every screen for the same kind (check 3), and bring her the real choices.

## Layout (fresh layout, approved 2026-11-26: canvas "GM screen at 1280×670: fresh layout")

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

LCARS console, leaned into: elbow frames, colour bars and rounded end caps, Antonio for display type. On phones the
frame stays thin so content keeps the width.

The details are fixed by the parts kit, made 2026-12-10: a Design System artifact,
https://claude.ai/artifact/EXSjhj4BrdkApWsDwo6qBD. Its source is kept in design/kit/ in this repo.
- Tokens: colours by job and by part of the game, type, spacing, radius and sizes.
- Antonio and Public Sans, as local files.
- 13 parts, each with a preview and its rules.
- `components/bundle.css` holds every part as a `k-` class.

Its README says which control to use when. The older mockups (2026-11-25 spec, 2026-11-26 canvas) still set the board's
layout above.

## On-screen text: no filler (the owner, 2026-12-28)

Before a line goes on a screen or a mockup, ask: does a button, title or label already say this? If yes, cut it. If not,
write it as a label or a short instruction. Cut:

- **Repeating the button.** "Pick someone who could be in the scene that is starting. Your GM says yes first." above a
  button that says "Ask to play". Cut.
- **Reassurance and narration.** "Only you see this list." became "(private)" in the title. "Your GM said yes. Choose
  one improvement for Tolan." became "Choose one".
- **Explaining the app.** "The app fills in the missions; you write the rest." "After you tap Keep, it reads Kept." Cut.
- **Chatty wording.** "Okafor's player has them this scene" became "Played by Okafor's player".

- **Remarks about the book.** "The book gives no Difficulty for this, so pick one." became "Pick the Difficulty". "Step by step as in the
  book." Cut. A house rule still says "House rule".
- **Our own ruling numbers.** "(ruling R156)" means nothing to another GM. They belong in code comments and rulings.json
  (books_test.py fails on one in screen text).

Keep: costs, limits, who decides when nothing else shows it, why a choice is off, and rules with their page.

On the GM screen, say "you" and "your call", not "the GM". Text the phones share keeps "the GM".
To list a file's on-screen words, use tools/screen_text.js; it parses the code, so nothing is skipped.

## AI fingerprints (the owner, 2027-01-01)

She glanced at the builder and saw them at once; the lead and four reviewers had looked at the same screens and passed them. The
lead writes this way by default, so look for each of these on purpose. Before and after, from the builder:

- **Three in a row, for the rhythm.** "Frontier folk are tough, stubborn and ready for trouble." became "A colony on the edge of
  uncharted space, or on the border with another civilization." Say the one thing the page says. Three is fine when the rule has three.
- **Fragment, colon, list.** "Academy graduate trained to lead: decisions under pressure, diplomacy, protocol and flying the ship."
- **Every item the same shape and length.** If six descriptions in a list all scan alike, rewrite them. Some need one short line.
- **Narrating.** "The events that shaped you." "A few things still need choosing." Say what to do, or nothing.
- **"One", "it" or "this" where a name belongs.** "Choose a different one" became "Choose a different environment" (the owner, 2027-01-01).
  "Pick one" in a menu became "Pick an attribute". A line or a button should make sense read by itself.
- **Saying it twice.** "Choose an environment" in a box beside the list of environments.
- **Greeting-card lines.** "Duty first, myself second." We don't write values, mottos or backstory. Use the book's, labelled as examples.
- **One box for everything.** Outlined navy cards with a bold line and a grey line under it. Each screen gets the layout its job needs.
- **Quiet until it isn't LCARS.** Asked to calm the builder, the lead made names plain text and controls dark brown, and the owner said "it's
  not very lcars" (2027-01-01). Keep: names in solid blocks, capitals, lower right, a separate rounded end cap; real numbers in the top
  frame; broken bars between frames; every control a solid colour. Calm comes from plain sentences under the blocks and one meaning for each
  colour (listed at the top of src/builder.html), not from taking the blocks away.
- **LCARS as a border.** A frame around a web form isn't LCARS. Solid blocks, real numbers in the frame, black between.
  Again on 2027-01-01, twice: the GM mockup's Rules page had the frame and a striped web table inside it ("insufficiently themed"); then a small elbow on every
  column ("I think you could do better"). What worked was changing the layout, not the decoration: one big frame whose parts are the controls (the side is the
  sections, the second bar the topics, the title says where you are), nothing framed inside it, each rule a solid bar with its name and its book, split by
  its page as a big number, then an end cap (she likes the number splitting the bar; the book is a small, dim line stacked on the
  number in its color, as tall as the bar together, so the gap is no wider than the number. Tried and turned down: gray lines beside it, a block of its own, inside the bar, in front on one line, 2027-01-02), table figures in the display letters. Ask of every page: what does the frame do here?
- **One bar for everything with a name** (2027-01-02): a rule, a ship, a station's action, notes, the last result. The bar holds the name, the gap holds its number with a tiny label above it, an end cap closes it.
  Text stands on black under it, never in a box. A new kind of thing gets this bar (`.cBarH`) before it gets a new shape.
- **Hiding what matters.** A card that describes a choice but not what it gives.

**Examples** (values, pastimes, anything a player writes): only from a book, labelled "Examples from Core p. 96", plain lines and not
buttons, a few at a time, each under 15 words, with the full list a tap away in the reader's PDF. tools/suggest_test.py checks each
against its page. tools/habits_test.py counts the habits a pattern can find and fails when a count goes up; it can't judge the rest.

**A new look starts as a mockup she has seen.** Nothing is built from it until she says yes.

## A new look keeps everything the old one did (the owner, 2027-01-01)

Three builder mockups were drawn by hand from the look. They lost the species descriptions, the "19 to 20" row, the search boxes,
mixed heritage, implants and more, and the lead didn't notice: a picture looks finished with half the page missing. She did.

1. **Make the mockup from the real page.** Put the new look on a copy of the real code (a git branch in its own folder), never on a
   page typed out from scratch. Then everything is there until somebody takes it out.
2. **Write the checklist first.** docs/rules/builder-steps.json lists what each step must show and let you do, from the book page and
   the live page, table rows included. Have a fresh agent compare it with both: the first one found about 20 things the lead had missed.
3. **Run the test on the mockup before she sees it**, and on the built page after: `python3 tools/steps_test.py page.html`. It fails on
   anything missing and on any button that does nothing. It reads the page's data- hooks and its words, so it works for any look.
4. **Send a list with every mockup:** removed, moved, added. `tools/steps_test.py --changes old.html new.html` starts it. Nothing is
   removed from the checklist until she agrees.

It can't tell whether a page is clear or good-looking, or catch what the checklist doesn't name. The GM screen has its own
checklist since 2027-01-01 (docs/rules/gm-windows.json and gm-inventory.json, run by tools/gm_checklist_test.py page.html, for a mockup too).
The phones still need theirs before they are redesigned.

## Say what you see in a picture (the owner, 2027-01-01)

The spaceframes were a wall of text. The lead had the picture open and didn't say so; she found it in the work log. So:
- **Name what is wrong in every picture you take, also when it isn't what you were checking.** Fix it, or put it on the list and tell her.
- **When a page's look changes, look at every section of it,** not the two that show it best.
- Numbers and lists with labels are facts, not a paragraph: give the entry `facts` in build.py and factsHtml (template.html) draws them.
- On the GM's own screen, don't say the GM may allow something: they always can. `tools/clutter_test.py` (quick tests) reads every rules entry on the GM page, the
  Player Reference and the phone page, in the list and opened, and fails on long blocks, labelled lists run together, and that phrase. It can't see an ugly page.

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
