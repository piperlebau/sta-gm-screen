# STA 2e GM Screen: handoff

Writing rules for this file: STE style. Use short sentences, one instruction per sentence, active voice and the
imperative. Use one term for one thing. Put history in CHANGELOG.md, not here.

## 1. The owner
- The owner is Piper (GitHub: piperlebau). She has ADHD.
- Write short, clear replies. Lead with the deliverable. Use short lists.
- Say what you checked and what you guessed. Say what is not tested.
- If context is missing, ask her. Do not guess.
- Push back when you think she is wrong.
- When she asks "are you sure?" or "what's wrong with it?", check before you answer. On 12-17 those questions found
  real errors four times (the cloak ruling, Threat Gesture, the phone Momentum bug, gaps in this file).
- No time estimates, unless she asks for an ETA.
- Don't pause between tasks unless you need her input. Keep her updated as work lands.
- She likes a mockup before a build. "The council" means the three fresh-agent seats (designer, GM, player).
- Say "updated" about an artifact, not "published": she reads "published" as shared.
- If she is short with you, keep working normally. Do not apologise too much.
- Do not repeat her email addresses. Do not help share the Claude account login.
- Memory Alpha: she gives permission to read any page that is not an ad.
- The official character sheet artwork comes only from the player's own PDF.
- Do not remind her that the GM page is public.
- Her table: the Enterprise-D (Galaxy class) in 2364. Players: a Saurian, a Klingon, a Vulcan and an android.
- Her game runs on Sunday evenings. Her weekly usage limit resets on Tuesday at 6 pm.

## 2. Start a new chat
1. Attach the two private repos with add_repo (access "push"). Clone them one at a time:
   - `piperlebau/sta-gm-screen` to `/home/claude/gm-screen` (this repo).
   - `piperlebau/sta-books` to `/home/claude/sta-books` (her book PDFs).
2. Do `git log --oneline | head` to see the latest commit.
3. Install Playwright for Python (Chromium) and Node if they are missing.
4. Do `python3 tools/run.py full --build`. It must print ALL OK before you change anything.
5. Push after every commit: `git -c push.negotiate=true push origin main`.
6. The clone is shallow. For older history, do `git fetch --depth=1000 origin main`. The tag `baseline-nov13` is
   commit 4dbe699. It is not on GitHub: do `git tag baseline-nov13 4dbe699` after a deep fetch.

## 3. The books
- The books are in sta-books. Keep that repo private. Never copy a book, or text from a book, into this repo.
- The rulebook is the Core Rulebook, 2025 printing. Where printings differ, use the 2025 printing.
- Other books in sta-books: Species Sourcebook, Quickstart Guide v1.1.1, 23rd and 24th Century Campaign Guides,
  Allies and Adversaries, Technical Manual, Game Toolkit, Reference Sheets, 2e Game Screen. Read only the pages a task
  needs.
- Put a new book in sta-books: one book for each commit and push.
- Core and Species Sourcebook: PDF page = printed page + 4. Quickstart: PDF page = printed page.
- To get the text: `sh tools/prepare_books.sh`. It writes `/tmp/sta/core.txt` and `/tmp/sta/sp.txt`.
  Printed page N is item N + 3 of the text split on form feeds.
- To read in reading order: `pdftotext -raw -f N -l N book.pdf -`. The `-layout` text mixes the two columns.
- Never pass on a checker's claim about a rule without reading the page yourself. For an accuracy check, require exact
  book words per statement and run tools/recheck/quote_check.py (12-23).
- To find copied text, use `tools/copy_scan.py 24 <file>` (reading-order text; 24 words is her bar). The `-layout`
  text hides most copies.

## 4. Build, test, publish
```
cd /home/claude/gm-screen
python3 build.py data             # dist/index.html, dist/builder.html, dist/reference.html, local/public/*.html
node tools/rules_test.js          # rules maths, no browser; must print RULES OK
python3 tools/run.py quick --build   # after every change: rules, join address, smoke, privacy, design
python3 tools/run.py full --build    # before you publish or zip: quick, then builder, gm, phone; must print ALL OK
python3 tools/gm_test.py <part>      # one part (also phone_test.py, builder_test.py, design_test.py)
```
- Must-pass design list: the quick run checks design strictly for the phone, GM and builder surfaces.
- Test logs go to /tmp/sta-tests/. Shared test helpers are in tools/testkit.py.
- In tests, wait with settle() or until(page, js). Use a fixed pause only right after a page load.
- Tests that use the real page (not the open-all test layout) set `window.STA_OPEN_ALL = false` first.
- Tests use fixed ports. To run two copies at once, set PORT_OFFSET (for example 100).
- Prettier 3 (.prettierrc.json) is for new code only. Do not run it on whole files.
- Refactoring screen code: do `python3 tools/html_snapshot.py /tmp/a.json` before and after. The files must match.
- Screenshots: Playwright with /usr/bin/google-chrome.

dist/index.html isn't in git, so git status never shows a GM page change: any change to src/ or data/ means the GM
page changed. To check the live page, rebuild a commit and compare its sha256 with list_files.

Publish and deliver after each batch:
1. GM page: artifact slug `43a6f3c8-fc86-40cb-a516-119bc50cb1e6`. Do get_artifact for the live version. Then do
   publish_files with `[{as: "index.html", path: "/home/claude/gm-screen/dist/index.html"}]`, shared_live "public"
   and artifact_title "STA 2e GM Screen".
2. Local server zip `sta-gm-screen-local.zip`: copy local/server.js, start.bat, README.txt, config.json, OFL-*.txt and
   public/ into a folder `sta-gm-screen`. Remove every campaign.json. Zip the folder. Send it.
3. Character builder: `dist/builder.html`, delivered as `sta-character-builder.html`.
4. Player reference: artifact slug `8a2cac54-6af2-4d68-aa89-7abd1652acc2`. She shares it herself.
   It must hold no GM data (smoke.py checks).

## 5. Rules you must not break
1. **No book text in shipped files.** Write data in your own words, with page numbers. The user loads her PDFs in her
   own browser only. Do not embed, host or preload them. Check with `tools/overlap_check.py`.
2. **Players never get GM data.** The gates are `publicView()` in server.js and `playerAnswer()` in ask.js. Player
   questions read Core pages up to 314 only. Hidden NPCs and their log lines do not go to players. `/api/push`
   replaces their names with "someone unseen".
3. **2e only.** No Challenge Dice.
4. **One state object.** Save `state` through `save()`. Give each new field a default in `normalize()`.
5. **Make screen markup with `html```** (common.js). Use `raw(...)` only for trusted markup. Put arrays in directly; do
   not `.join()` them. Write `${cond ? html`...` : ""}`, not `cond && ...`. Write attribute flags as strings.
6. **Register dialog and drawer buttons** with `onDlg("key", fn)` or `onDrawer(...)`. Do not add click listeners to
   `#dlgBody` or `#dbody`. Register each key one time only.
7. **Keep dialog working state in `dlg`.** Set it before `openDlg`. Other named state: `state`, `roll`, `sync`, `undo`,
   `pdf`, `hitReq`, `playerQs`.
8. **One name for each page.** build.py refuses a top-level name that is declared two times.
9. **The app must work for any table:** any crew, ship, era and adventure. Her table is the test case, not the spec.
10. **Every feature works with the Help and Real dice switches, and from the GM screen** for players without phones.
11. **Design:** follow DESIGN.md (the LCARS kit, rules 1 to 16). On anything with a screen, do the three-seat review in
    DESIGN.md (the designer, the GM, a player).

## 6. How to work
- Commit after each task. Write a plain message. End it with the attribution lines your session gives you. Add an entry to CHANGELOG.md. Do not rewrite history.
- Put new rules maths in rules.js (or lifepath.js), with a check in rules_test.js. The screens only call it.
- Do not change a test only to make it pass. If a test is wrong, say so in CHANGELOG.
- Before you call a task done, run the full suite.
- Publish one time for each batch. Send a short update as each piece lands.
- Stay in one chat across batches.
- Before a chat ends, put everything it learned here or in CHANGELOG: rulings, approximations, work in progress.
- Mockups only for new screens or layout changes. Show other work as screenshots.

Rulings and checks:
- The books are the authority. Where a book is unclear, make a ruling, label it, and let her decide.
- An own-words summary must be as accurate as the rule. Do not drop a condition, a number or an exception.
- Before asking her a rules question or writing a ruling here, search CHANGELOG ("answer", "her", "owner"), this
  section and the Sheet's F and G columns for an earlier answer. On 12-16 her answer 8 (12-10) was missed, asked again
  and recorded the other way round.
- No names in buttons or labels: use the role. Names go in titles and sentences. Test each new panel with a long
  name (DESIGN.md, "Words about characters").
- No he or she for characters the app doesn't know: their name, "they" or the role (DESIGN.md, "Words about characters").
- Don't call your own choice "the plain reading". If the book doesn't say, say so, and label the choice a ruling.
- Before you call something a conflict, a ruling or a fix, read the whole section, its boxes and the pages it points
  to. Search the whole book for every mention. Partial reads caused three errors on 2026-12-01.
- docs/core-coverage.md was written by fast checkers. Check each Missing or Differs row in the book before you build.

Subagents (your judgment):
- Use one for an independent check of your own work, a playtest (tools/playtest/README.md), a big reading job, or work
  that can run in the background.
- Do not use one when the job needs this chat's context, when the check is small, or when each finding shapes the
  next step.
- Give each a tight brief: files, pages, read-only or not, output file. Make it write findings to a file as it goes.
- Run one or two at a time, never more than four.
- Ask her before anything big (several agents or a wide audit).
- A fresh-agent design review runs only at the end of a redesign step, and only after you ask her.
- Name a row of a Sheet by its row number on the sheet, never by its place in a list you read. When you save rows to
  a file, key them by row number. (12-16: a list index read as a row number made a correct finding look wrong.)
- Before you overrule a finding, read its source (the cited page, the row, the earlier check). A mismatch can be your
  own error.

## 7. Where things are
| Path | Purpose |
|---|---|
| `src/template.html` | HTML, CSS and core script. Keep the `<!--SIDE-->`, `<!--BAR-->`, `<!--SCENE-->` markers: build.py uses them for the player page. Tests target `#roster2`. |
| `src/common.js` | Shared by all pages: helpers, share codes, `html`/`raw`, `onDlg`/`onDrawer`, the tiles enhancer, dice boxes, ranks (rankName) and uniform colours (uniformColour). |
| `src/rules.js` | Rules maths, no DOM. Tested by tools/rules_test.js. shipHit is the one place a ship hit is resolved. |
| `src/state.js` | Campaign state, save, pools, dialog and drawer helpers. |
| `src/roster.js` | Characters, hits (hitDlg), scenes, turns, notes, the frame (frameAlert, Battle stations). |
| `src/roller.js`, `src/attack.js`, `src/opposed.js`, `src/positions.js` | GM roll, attacks, opposed tasks, positions and Stress recovery. |
| `src/ships.js`, `src/shipfire.js`, `src/stations.js` | Starship cards and damage, ship combat, station actions and breaches. |
| `src/tracker.js` | Extended tasks, consequence tracks, group challenges. |
| `src/talentfx.js`, `src/npcrules.js` | Talent reminders and maths; NPC special rules. |
| `src/play.js` | Learn and Play mode, the board, Directives, values, the session clock and stardate. |
| `src/board.js` | The board: the character in focus, who acts next, Sheet under the buttons, the pop-out card in other views, the Scene menu, traits, the notes panel. |
| `src/push.js`, `src/incoming.js`, `src/requests.js` | GM to phone (rolls, hits, notices); the Incoming tray; player-made characters. |
| `src/player.js`, `src/phone.css` | The phone page. |
| `src/reference.js` | The player reference page. |
| `src/builder.js`, `src/lifepath.js`, `src/charcode.js` | The character builder; builder codes. |
| `src/gear.js`, `src/gearpanel.js`, `data/gearlist.json` | Gear: the list, starting gear, carrying (all pages); the GM's Gear panel. |
| `src/develop.js`, `src/support.js` | Character development; supporting characters. |
| `src/campaign.js`, `src/adventures.js` | Campaign settings (year, species); prepared scenes from published adventures. |
| `src/viewer.js`, `src/backup.js`, `src/log.js`, `src/join.js` | PDF viewer, export and import, roll log, join code. |
| `src/gen.js`, `src/ask.js`, `src/npcgen.js`, `src/library.js`, `src/tags.js` | AI NPCs and rules questions, the NPC maker, the NPC library. |
| `src/terms.js`, `src/sheetdata.js`, `src/sheetfrom.js`, `src/sheetview.js`, `src/guide*.js`, `src/inplay.js` | Glossary, step-by-step sheets, crew sheets, Guide mode, Creation in Play. |
| `design/kit/` | The parts kit: tokens.json and components. build.py embeds it with a k- prefix. |
| `data/*.json` | Rules entries, NPCs (npcs.json and npcs_homemade*.json), ships, species, talents, gear. |
| `local/server.js` | Table server: state, SSE, actions, model proxy. The GM is the loopback address. |
| `docs/` | Coverage checks, accuracy phases, design critique, mockups. |

## 8. What is verified
- Verified in a sandbox browser: all feature logic, GM and phone sync through the real server, the PDF viewer.
- Data checked against the books in four accuracy phases (docs/accuracy-phase1.md to -phase4.md).
- **Not verified:** Windows, real phones, more than one player at one time, a real model call, account saving on the
  hosted page.

## 9. Open work
1. **Her first session is not played yet** (2026-12-13 was skipped). After it, ask her what it turned up. Fix that first.
2. **The redesign** (CHANGELOG "Redesign", docs/design-critique.md, docs/gm-actions-ranked.md). New features wait
   until step 4 is done.
   - Mockup canvas: slug 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171 (rows A to R). Its pages and generators are in
     design/canvas-a/ (README there). Publish changed pages with mode "patch".
   - Parts kit artifact: slug 6d86f9e8-7e12-43bb-bf5e-a3979d0ddb78 (its project/ is design/kit/). Send changed files,
     then design-system.json last, with lastChange updated.
   - Step 4 done: docked panel, tiles, the roll (GM and phone), the LCARS look, attack and hit, the frame extras,
     the Rules view's column strip (K1 to K4).
   - Step 4 is DONE (12-15): the colours in the kit, the board (focus, pop-out card, Sheet, Scene menu).
   - Fresh review of steps 1 to 4: docs/review/step4-fresh-review.md (12-16). Fix order agreed with her: 1 turn
     order (DONE 12-16), 2 the pop-out card's buttons (DONE 12-16), 3 the opposed melee defence (and to the phone) (DONE 12-16), 4 the
     design-rule breaks (list stripe, dropdowns, keyboard focus) (DONE 12-16), 5 the phone steppers (DONE 12-16). Then the smaller findings (DONE 12-16, see the review's Status).
     The kit's missing step-4 parts go with step 5.
   - Step 5 (started 12-16), in this order: B phone attack (DONE), A phone panel frame (DONE), C phone edit fields
     (DONE), E GM End scene and Add to roster tiles (DONE), D GM rule search, NPC list and Start here to frame bars
     (DONE), F the kit's board parts (DONE), G the On phone mark and the rule drawer beside In this scene (DONE).
     Step 5 is done 12-16; features can resume (the list below).
2b. **Social request mode is DONE (12-18)**, mockup row Q, src/social.js (CHANGELOG). Later, not built: a group
   answering with one leader roll plus assists (p. 255); NPC asking NPC; whether supporting characters refuse with
   Stress like player characters (check the book first). No "social scene" setting (her answer, section 10).
3. **After the redesign:** the book read's content, the sheet's F and G decisions, the cloak feature, bridge stations,
   optional rules as switches, the gear list. Also: "next NPC attacks", a mission report, ship status bars, re-rolling
   typed real dice on the GM screen.
4. **The 194 "text by decision" rows** (CHANGELOG 2026-12-09): decided with her. Checked twice: the 12-10 fresh checks
   (docs/check/fresh-check-1 to -3.md, results in the Sheet's column G) and the 12-16 council
   (docs/review/decisions-council-review.md; M1 to M11 done, M12 and M13 open). Next: list the build rows not yet
   built, grouped into features, and let her pick: docs/check/build-list-1218.md (12-18). Item 1 (gear) is DONE (12-18, both
   parts, CHANGELOG). Item 13's Stress to the group is DONE. Small items left: 9, 11, 13 (the starship
   reinforcement button), 14, 15. Her six calls are DONE (12-23, docs/check/recheck-1223.md, which also has the proof recheck). Open: the coverage shortlist
   docs/coverage/missing-shortlist-1218.md. Gear inventories: BUILD
   (her answer 1, 12-10). The rows are in docs/check/decision-rows.json.
5. **Rule 1 clean-up is DONE (12-18, 43 texts, CHANGELOG).** Her standard (12-18): the copy check fails at 24
   shared words (`python3 tools/copy_scan.py 24 <file>`). Rule 1 is unchanged: write rule text in your own words.
   Do not reword the 181 fields that share 7 to 11 words (her call).
6. **Waiting for her decision:** species name lists (a page button or our own version); automatic talent detection;
   zones and a map; GM challenges (pp. 327 to 333); the small gaps in docs/core-coverage.md (Augment
   and Cyborg traits, cybernetics, identical items, the Orion multi-key, variable time limits, pastimes, other mission
   profiles). Do not build these without asking.
7. **Only when someone plays one:** other species abilities, Jem'Hadar and Borg extras, Sourcebook species talents,
   Multi-Discipline (a second role), service records (her Enterprise-D has none yet).
8. **Leftovers:** Inertia needs zones. Check Bedside Manner and Triage in the code.

## 10. Rulings to keep
Each line: the rule, the page, the ruling. "Hers" means she decided it.
- **Cloaked shields** (pp. 220 and 305, hers 12-16: "go by the book", replaces her earlier "number not set to 0"): while
  cloaked, shields are down, which is the lowered state of Prepare (p. 305): the maximum is 0, so the track shows 0 and a
  hit on a revealed cloaked ship goes straight to breaches. At decloak they come back by p. 305's raise rule: to the
  maximum, or to what was left if the ship took damage this scene (the app's existing shieldsToggle). After decloaking
  they stay down until someone takes Prepare to raise them (her answer 8 of 12-10, confirmed 12-16: p. 305 is the
  book's only way to raise lowered shields, and the setting's ships are exposed as they decloak). Built 12-16.
- **Cloak, the rest** (pp. 208, 220, 304, 367; her answers 7 and 9 of 12-10): NPC ships cloak without Reserve Power; the
  T'Liss's early cloak is Difficulty 3 and can't go to warp. A cloaked ship can't attack (ram included). Only a ship that
  found it with Reveal (+2, until it moves) or has Anti-Cloak Sensors (+1, never both) may target it. The GM's "They can
  target it" covers the book's other ways; the book gives no number, so the GM picks +2, +1 or none when pressing it
  (hers 12-17). The lowest that applies counts, never added together. Players' phones: see CHANGELOG 12-17.
- **Her 12-10 answers** (CHANGELOG 2026-12-10, "fresh check"; all built unless said):
  - Extra minor and extra major actions: REPLACED 12-17 (hers): players may add Threat for them, as p. 288 opens with
    extra actions coming from Momentum or Threat. Direct (p. 289) is no extra action: still Momentum only (answer 3).
  - A lie (p. 280): the target needs more successes than the liar to see through it (answer 4).
  - Bridge stations (p. 194): 7 positions, merged per ship; a merged station keeps a second seat if any part qualifies;
    Override a taken station at +1 (p. 300) (answer 5). Not built yet (the big build).
  - Ship talents that change printed numbers are added on top for the book's NPC ships too (answer 6).
  - Cloak: answers 7 to 9 (see Cloak above).
  - Moq'var's Personal Threat 10 (answer 10); the Romulan Uhlan has no focuses (answer 11); D'Deridex at Scale 7 with
    Disruptor Banks 10 and Tractor 6 (answer 12).
  - Alert status at the start of a ship fight (Toolkit p. 29): Red by default, Yellow or No alert; a hit sends it to Red
    (decision a).
- **Threat Gesture** (p. 352): the creature is the active side (p. 256): a tie or less knocks a target prone; a target
  who beats it gains 1 Momentum per success it fell short. The targets roll whatever fits, the GM's pick, none preset
  (pp. 89, 256, 280; checked 12-17 when she asked).
- **Social requests** (pp. 251, 256, 277 to 283; her 12-17 answers; built 12-18, social.js): the asker rolls first,
  no pair preset; each lie believed or piece of evidence accepted is +1 to the Difficulty and +1 to the cost;
  intimidation and offer traits are the GM's +1/-1/0 and add nothing to the cost. The resister rolls second; a tie
  resists. The side that falls short gives the other 1 Momentum per success (an NPC side's goes to Threat). A player
  character may refuse after losing by taking Stress equal to the cost; overflow fills the track, a complication, and
  Fatigued; a Fatigued character can only comply. NPCs have no Stress: a Notable refuses once a scene for Threat equal
  to the cost, a Major as often as Threat allows, a Minor can't. A refused request is remembered: asking the same
  again, with nothing new, warns (p. 279). Secret lies (p. 282, her pick): the phone always offers "Is someone
  lying?" while someone not of the crew is in the scene; the GM can make each check cost 1 Threat for the scene.
  No "social scene" setting (her 12-17 answer): a switch would hint that a lie is coming. Revisit only if the button
  clutters the phone in play (then move it lower during combat rounds, no setting).
- **Experimental Vessel** (p. 216; her answer 9 for the T'Liss, whose stat block points there, p. 365): the ship's
  assist die is a complication at 18 to 20 (2 wider than the roll's range) until Edit ship's "Problems worked out (a
  milestone refit)". The T'Liss frame's own "Prototype" rule is the p. 208 cloak limits, not this.
- **Tachyon Detection Field** (Game Toolkit p. 29): Reveal finds every hidden ship within Long range. The first ship
  talent from outside the Core: ship_talents.json "book", page in the text, no page button.
- **Small craft power** (p. 185, hers 12-16, replaces the 12-09 reading): no Reroute Power bonus on Warp or Regenerate
  Shields, and a shuttlepod can't go to warp.
- **Warrior's Spirit for NPCs** (pp. 153 and 347, 12-16): an NPC's dice bought by spending Threat, on attack or
  defence, count as "adding Threat" (roller.js and attack.js both do this).
- **Glancing Impact** (p. 158, hers): +2 Resistance only after the pilot wins an opposed Evasive Action roll, until the
  start of the pilot's next turn (rules.js glanceOn).
- **Ship damage** (pp. 311, 348, agreed): a system is destroyed at breaches of half the Scale or more. An NPC ship is
  defeated when one system goes past half, or total breaches exceed the Scale (rules.js npcShipBeaten).
- **Reprimands** (pp. 174 and 175, agreed): each die in the complication range adds one.
- **Untapped Potential** (pp. 127, 132, hers): only the ceiling drops (attributes 11, departments 4).
- **"Until your next turn" station effects** (pp. 302 to 305): they end when the taker's next turn starts or, if they
  take no station action, ends. With no taker named on a players' ship, they end at the round's end. An NPC ship's
  effect lasts until its first turn of the next round, since each of its turns is a different crew member's (p. 296;
  hers 12-17).
- **Ramming** (p. 302): it does not need Reserve Power.
- **Strafing Run** (p. 159): the free Keep the Initiative comes only right after the helm's own Attack Pattern turn.
- **Efficient Evasion** (p. 158): "in a row" means consecutive rounds, the pilot's own (fixed 12-17; it counted the ship).
- **Brak'lul**: a note beside Defeated and Dying, not a roller row.
- **Focuses at creation** (pp. 132, 143): six, plus any that a species ability, talent or role grants.
- **Supporting characters**: the species ability is not one of the four talents; milestones train up to 11 and 4, a
  main character's milestone limits (p. 167; hers 12-17, replacing 12 and 5).
- **Character arcs** (p. 169, hers): an arc counts when the chain is long enough. None of a finished arc's adventures
  count again: the next arc starts fresh (hers 12-17, replacing "the completing entry starts the next chain").
- **Saurian claws** (Species Sourcebook p. 102): an unarmed strike can be Stun or Deadly.
- **Reputation for a department** (p. 169, hers): it replaces the department for the whole task.
- **Guard** (p. 289): it ends when the guarded character starts or finishes a turn in a later round.
- **Prone and range** (p. 288): no zones, so the Attack dialog asks "From Medium range or further".
- **Opposed attacks** (p. 256): Guard, prone and Reach change the final Difficulty after the defender's successes.
- **Quick to Action, Decisive Leadership** (hers): reminders, shown as a free Keep the initiative button.
- **Prepare at Tactical** (p. 305): settled by her alert decision (a) (Game Toolkit p. 29): Red alert by default, so
  shields raised and weapons armed until someone takes Prepare.
- **Shield marks** (pp. 185, 308, 309): drawn at "below half" and "below a quarter".
- **Former Initiate and Joined** (p. 154, hers 12-17): only as the book says: no Former Initiate with Joined; a former
  Initiate may later be Joined.
- **Mixed heritage** (p. 99): the second species is kept as `heritage`. Only the builder uses it.
- **Personal forcefield** (p. 245, hers): used instead of avoiding, a Deadly Injury becomes Stun and the field burns
  out. Deadly hits only.
- **Menacing** (p. 352, hers): a hidden NPC adds its Threat when it is revealed in the active scene.
- **Allies** (p. 347, hers): allies take their turns on the players' side.
- **Resisting a request** (pp. 279 to 282, hers 12-17): a lie that worked or evidence accepted counts as an extra success
  for the asker: +1 to the Difficulty to resist (p. 279, the p. 282 example) and +1 Stress if they resist after losing.
  A Notable NPC's resist uses its one avoid a scene.
- **Saucer rejoin** (p. 196, hers 12-17): the breaches and lost shields of both sections add up.
- **Natural Protection X** (p. 352): the book settles it: the creature has X Protection, a value, not a bonus. With armour
  too, the higher counts.
- **Opposed tasks** (pp. 256 to 258): factors for the resister add 1 each. A tie is a success for the active side.
- **Advanced Sensor Suites** (p. 219, hers): a patched Sensors breach does not stop the second die.
- **Direct** (p. 289): GM roller only. It uses the leader's turn.
- **Weapon injury setting** (12-11): a ranged weapon with both shows "Setting" (stun or kill); a melee weapon with
  both shows "Injury"; a weapon with one shows a readout.
- **Uniform colours** (12-11, approximate): from 2350, or no year: command red, operations gold, sciences blue. Before
  2270: command gold, operations red, sciences blue. Between: none.
- **Stardate** (12-11): the GM types it. The app does not calculate it.
