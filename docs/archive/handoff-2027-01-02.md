# STA 2e GM Screen: handoff

Writing rules for this file: STE style. Use short sentences, one instruction per sentence, active voice and the
imperative. Use one term for one thing. Put history in CHANGELOG.md, not here.

## 1. The owner
- The owner is Piper (GitHub: piperlebau). She has ADHD.
- Write short, clear replies. Lead with the deliverable. Use short lists.
- Say what you checked and what you guessed. Say what is not tested.
- If context is missing, ask her. Do not guess.
- Push back when you think she is wrong.
- Don't state a fact about the app or the books from memory. Check the code or the page first. (12-25: a reply said
  Gorn, Tholian and Borg had homemade bonuses; Allies and Adversaries prints them.)
- Rules evidence in a reply or question: quote the key words exactly (short, in quotation marks, with book and page).
  Then give your reading, labelled as yours. Always give the page: her page button opens her own PDF.
- In questions, name the person or thing. Do not use a generic "you" (she read "what species did you invent?" as about
  her).
- When she says "I don't understand" or "elaborate", explain the term plainly, with an example.
- When she answers "double check" or "what does the internet say?", do exactly that before you ask again.
- When she asks "are you sure?" or "what's wrong with it?", check before you answer. On 12-17 those questions found
  real errors four times (the cloak ruling, Threat Gesture, the phone Momentum bug, gaps in this file).
- No time estimates, unless she asks for an ETA. If you give one, count the work first (12-25: an estimate of 1 to 2
  hours was for about 600 items).
- Work mode (12-25): finish the work in progress, report briefly, then wait. Ask before anything big.
- She likes a mockup before a build. "The council" means the three fresh-agent seats (designer, GM, player).
- Say "updated" about an artifact, not "published": she reads "published" as shared.
- **A new rule from her goes over every page, the same day** (01-01). Check all of them against it and write what was checked, and what
  wasn't, in docs/page-status.md. The "no invented content" rule of 12-24 never reached the builder, and the "AI feeling" one of 12-28
  only reached the GM screen.
- **A finding that breaks one of her rules is a failure, whatever size it looks** (01-01). The builder's made-up values were found
  twice and filed as "minor".
- **The builder's new look is on branch `builder-look`** (folder /home/claude/builder-look, `git worktree add`), 2027-01-01. Species, Environment and
  Talents were sent to the owner; merge nothing until she says yes. The other steps have the look but their words aren't rewritten yet.
  docs/rules/builder-steps.json `_gaps` lists 16 things the books give that the builder doesn't do; bring them to her after the look.
- **A redesign starts from the real page and a checklist, never a blank one** (01-01; she found three mockups had quietly lost the
  descriptions, a table row and more). DESIGN.md, "A new look keeps everything the old one did"; tools/steps_test.py checks it.
- **docs/page-status.md says what each page has been through.** Read it before saying a page is done, and keep it current.
- **No filler in on-screen text (12-28: she called a mockup line "silly and AI feeling").** Mockups too, on the first
  draft. The test and examples are in DESIGN.md, "On-screen text". Look out for it in every screen you touch, and
  read every new line once more before you show her.
- **Never overclaim (her words, 12-31: "it's really harmful to the project").** She makes rulings on what you tell her was checked.
  - Report a check as: how many of how many, how, and what wasn't covered. Get the numbers from a script or file, not from memory.
  - A lookup that comes back empty, cut short or not found counts as **not checked**. So does anything you only remember reading.
  - "Verified" needs a quote from the page that tools/recheck/full_verify.py (or the like) has matched. Without one, say "I found nothing against it".
  - Say who checked it. Your own second look is not an independent check.
  - Mark what is your inference, and don't say "confident" or "sure" about one unless the page says it. Say what would change your mind.
  - **No shortcuts in a check (her words, 12-31: "you really must stop taking shortcuts").** A ruling counts as checked only when a test covers
    every part of it. Read the whole test uncut (watch for your own `cut`, `head` and truncated output: a clipped printout is not "read"),
    and list each part of the ruling against it: the numbers, both sides, who it leaves out, when it ends, and that it reaches the roller.
    Click every new button in a test. If you skip a step, say so before you give the result, not after she asks.
  - If you find you overclaimed, say so first, and correct the files too, not only the chat.
- If she is short with you, keep working normally. Do not apologise too much.
- Do not repeat her email addresses. Do not help share the Claude account login.
- Memory Alpha: she gives permission to read any page that is not an ad.
- The official character sheet artwork comes only from the player's own PDF.
- Do not remind her that the GM page is public, except when it bears on a decision (12-25: putting book text in it).
- No invented content in the app (12-24 and 12-25: homemade NPCs, 28 invented species, the NPC maker's invented rules
  and values were removed). Book content, her own content, or nothing. Ask her if something has no source.
- Memory Alpha pictures: link to the page only. Do not copy pictures.
- Her table: the Enterprise-D (Galaxy class) in 2364. Players: a Saurian, a Klingon, a Vulcan and an android.
- Her game runs on Sunday evenings. Don't bring up or plan around her weekly usage unless she says to (her words, 12-30).

## 2. Start a new chat
1. Attach the two private repos with add_repo (access "push"). Clone them one at a time:
   - `piperlebau/sta-gm-screen` to `/home/claude/sta-gm-screen` (this repo; `/home/claude/gm-screen` is a link to it).
   - `piperlebau/sta-books` to `/home/claude/sta-books` (her book PDFs).
2. Do `git log --oneline | head` to see the latest commit.
3. Install Playwright for Python (Chromium) and Node if they are missing.
4. Do `sh tools/setup.sh` (book text, page files and the lookup table in /tmp, about a minute), then
   `python3 tools/run.py full --build`. It must print ALL OK before you change anything.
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
- Book text: `sh tools/setup.sh` writes printed page N of each book to `/tmp/chk/<book>/bN.txt`, in reading order.
  Books: core, species, qs, c23, c24, aa, toolkit, tm, screen, sheets. The `-layout` text mixes the two columns.
- `python3 -I tools/evidence.py "<rule>"`: every mention of a rule in every book, with the lines around it, plus the
  rulings, registers and code. `python3 -I tools/lookup/lookup.py <term> --heads`: every page a term is on.
- Never pass on a checker's claim about a rule without reading the page yourself. For an accuracy check, require exact
  book words per statement and run tools/recheck/quote_check.py (12-23).
- To find copied text, use `tools/copy_scan.py 24 <file>` (reading-order text; 24 words is her bar). The `-layout`
  text hides most copies.

## 4. Build, test, publish
```
cd /home/claude/sta-gm-screen
python3 build.py data             # dist/index.html, dist/builder.html, dist/reference.html, local/public/*.html
node tools/rules_test.js          # rules maths, no browser; must print RULES OK
python3 tools/run.py quick --build   # after every change: rules, join address, smoke, privacy, design
python3 tools/robot_test.py --n 250 --from N   # after a builder change: a robot makes 250 characters it hasn't made before (pick a new N); tools/legal_char.py, written from the book and not from the code, checks each one. The quick suite runs 40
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

Built pages aren't in git (dist/*.html and local/public/*.html, since 12-25: they conflicted in every merge); build.py
makes them and refuses to finish if a page's script doesn't parse. The browser suites (builder, gm, phone) run side by
side in the full tier (about 6 minutes), each with its own ports and campaign file (testkit Server, STA_SAVE): tests
never touch a real local/campaign.json. `run.py full --serial` runs them in turn.

dist/index.html isn't in git, so git status never shows a GM page change: any change to src/ or data/ means the GM
page changed. To check the live page, rebuild a commit and compare its sha256 with list_files.

Publish and deliver after each batch:
1. GM page: artifact slug `43a6f3c8-fc86-40cb-a516-119bc50cb1e6`. Do get_artifact for the live version. Then do
   publish_files with `[{as: "index.html", path: "/home/claude/sta-gm-screen/dist/index.html"}]`, shared_live "public"
   and artifact_title "STA 2e GM Screen".
2. Local server zip `sta-gm-screen-local.zip`: `sh tools/make_zip.sh` (one top folder, sta-gm-screen/, no
   campaign.json). Send it once, when you report finished work, not after every step (her call, 12-26).
3. Character builder: artifact slug `2848afa4-0f7f-4991-8f31-26279ad59004` (private; she shares the link). Publish
   `dist/builder-hosted.html` as index.html; pdf.min.js and pdf.worker.min.js sit beside it. It declares downloads
   (character file and sheet image go through the viewer's save). Don't send the builder file any more (12-26).
   `dist/builder.html` stays the single-file version, with the PDF reader built in.
4. Player reference: artifact slug `8a2cac54-6af2-4d68-aa89-7abd1652acc2`. She shares it herself.
   It must hold no GM data (smoke.py checks).

Other artifacts:
- Mockup canvas: slug 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171 (rows A to U; row T is the ship list mockup she hasn't marked up yet, row U the cast tracker). Its pages and generators are in
  design/canvas-a/ (README there). Publish changed pages with mode "patch".
- Parts kit: slug 6d86f9e8-7e12-43bb-bf5e-a3979d0ddb78 (its project/ is design/kit/). Send changed files, then
  design-system.json last, with lastChange updated.
- Species research Sheet (approved 12-25, built as data/species_lore.json): slug 5581e546-c39b-48a0-8fc6-47c1a5706814.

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
12. **Abilities use one template** (DESIGN.md, "The ability template"): one record each, found by tools/abil.py and shown
    by src/abilities.js. Never write an ability's text on a stat block or a screen. Use a template wherever the same kind
    of thing shows in more than one place.
13. **The four checks against dead ends** (DESIGN.md): the smoke test, one source, search every screen for the same kind
    of problem, and the three fresh reviewers before each big update of the live pages.

## 6. How to work
- Commit after each task. Write a plain message. End it with the attribution lines your session gives you. Add a change
  note as its own file, changes/<date>-<topic>.md, starting "## <date> <title>" (not an edit to the top of CHANGELOG.md);
  `python3 tools/changelog.py` joins the notes into CHANGELOG.md before each published batch. Do not rewrite history.
- Before any rules question to her: `python3 -I tools/evidence.py "<rule>"` (every book mention in full, the rulings,
  the registers, the code), then a web search. Her standard (12-25): questions arrive already checked. Put the evidence
  in the question, with a recommendation.
- Book names: only the official ones (tools/books_test.py BOOK_NAMES); the books suite fails on anything else.
- Test parts: any top-level `async def name(b):` in gm_test.py or phone_test.py runs (no list to edit); rules_test.js
  exposes every top-level name of the sources it loads. Helper briefs to reuse: docs/helpers/.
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
- Her method (R157, 12-28): where a specific rule is silent, apply the book's general rule unless something actually
  contradicts it. Check every such inference critically and label it as one. Use it yourself before asking her.
- Before stating what has been done, checked or decided, read the record (HANDOFF, docs/check, rulings.json, git
  log). Rulings made on facts you gave her are only as good as those facts (the 12-27 audit changed 45).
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
| `data/*.json` | Rules entries, NPCs (npcs.json, npcs_quickstart.json; the homemade lists were removed 12-24), ships, species, talents, gear. Stat blocks only name their abilities; abilities.json, talents.json and ship_talents.json hold them (tools/abil.py). |
| `local/server.js` | Table server: state, SSE, actions, model proxy. The GM is the loopback address. |
| `docs/rules/` | The rule registers: rulings.json, book-issues.json, modifiers.json (what changes each mechanic, and whether the app handles it), verified.json (stamps), page-exceptions.json. Checked by `python3 tools/run.py books`. limits.json: a decision (built, said, yours, ask) for every rule docs/core-coverage.md says isn't enforced; a row without one fails. build.py stops when two different talents share a name (NAME_TWINS), and tools/names_test.py checks each talent shows its own text on all four pages. |
| `docs/lookup/` | The lookup table: every term to every page in all ten books, headings and boxes, the app map (pages only). `python3 -I tools/lookup/lookup.py <term> --heads`. |
| `tools/setup.sh`, `tools/lookup/`, `tools/recheck/` | Session setup; the lookup table and page check; the full-check brief, verifier, modifier brief and stamps. |
| `docs/` | Coverage, design critique, mockups, checks (docs/check). Superseded reports: docs/archive (with an index). |

## 8. What is verified
- Verified in a sandbox browser: all feature logic, GM and phone sync through the real server, the PDF viewer.
- Data checked against the books in four accuracy phases (docs/archive/accuracy-phase1.md to -phase4.md; superseded by the 12-24 full check).
- 12-24 full check of all rule text; 12-25 recheck of text added since (docs/check/recheck-1225.md, stamps in
  docs/rules/verified.json). `python3 -I tools/recheck/stamps.py changed` lists what is unchecked now.
- **Not verified:** Windows, real phones, more than one player at one time, a real model call, account saving on the
  hosted page.

## 9. Open work
History is in CHANGELOG.md. This list holds only what is open.
1. **Her first session is not played yet.** After it, ask her what it turned up. Fix that first.
2. **Waiting for her decision (do not build without asking):** species name lists (a page button or our own
   version); automatic talent detection; zones and a map; GM challenges (pp. 327 to 333); the small gaps in
   docs/core-coverage.md (Augment and Cyborg traits, cybernetics, identical items, the Orion multi-key, variable time
   limits, pastimes, other mission profiles).
3. **She wants these; ask before you start each:** NPC Squads (big: mockup first); ship class service years (the Sheet
   "Ship class service years", artifact BjTvCt1cL4ZatRZNuzPjK5, has final "Use" columns N to Q by R153; waiting on
   her to look over the Memory Beta and inferred rows; then era filters for NPC ships and spaceframes). Done 12-26: R129, R130, Casualties,
   Fatigue and Values, NPC squads, the Game Toolkit's 17 spaceframes, pods, 5 profiles and 4 talents (R152).
3b. **12-26:** done: the era setting (R154) and species by first era seen (R155). Waiting on her: the 23rd Century
   Campaign Guide plan (docs/plan/c23-plan.md: she picks what to build); her changes to the ship list mockup (canvas
   row T); then ship classes by era using the service years (R153).
3c. **12-27:** done: Bedside Manner wording; Step by step sheets updated (optional-rule steps carry `opt` and show
   only while that switch is on; sheetSteps(s, labelled) in src/sheetdata.js). Page citations in code comments
   checked (tools/cite_check.py; 3 wrong pages and 3 unclear books fixed).
3d. **12-27/28: full claim check, Part 1 done; ruling audit done.** Read docs/check/claimcheck-1227.md, gap-1227.md
   and addendum-1227.md first. Part 1 checked the 1,286 items never or not recently claim-checked (including the code
   comments citing pages): 1,092 Correct, 194 not (docs/check/fullcheck-1227-findings.json, notes and pages, no book
   quotes; the items are in fullcheck-1227-items.json). The ruling audit (docs/check/ruling-audit-1227.json) checked
   all 127 active rulings and 39 book issues; she decided every flagged one 12-27/28: 45 rulings changed or
   confirmed, each with an audit_1227 field saying what and why.
   **Next, in this order:**
   a. Done 12-28: the code follows the revised rulings (changes/2026-12-28-revised-rulings.md), published with (b).
      A new ally starts Uncontrolled: R172. R90's year 2270: Memory Alpha search extracts put the tunics' end in the early 2270s, a
      grey uniform in the mid-2270s and maroon by 2278; the page itself wasn't read.
   b. Done 12-28: the 194 findings (changes/2026-12-28-findings-194.md; each has an `outcome` in the findings file).
      Published 12-28 (GM page, builder and player reference, her yes; from commit 16d0bc8). She went through R158 to R169 on
      12-28: all kept but R169, now R171 (one lab a scene for the whole crew). All live on the GM page. review-notes-1227.txt is
      worked through. full_verify.py can't be rerun: the helpers' raw answers (/tmp/fc/out-*.jsonl) were not kept, so
      the 12 items it still failed can't be named. The 16 'Correct' notes that mention another page or 'handled
      elsewhere' were read, and seven of their pages checked; none needed a change.
      Next time, record the failing item ids in the repo
      (not the raw answers: they quote the books).
   c. Done 12-28: supporting characters' Stress. Core p. 278 governs (R170, her answer); the app already did this.
   d. Done 12-28: second pass on the 84 items: 4 small gaps fixed (Translator, Counselor, replacing a talent, a refused
      promotion), the rest unchanged; `second_pass` in the findings file. Live on all three pages 12-28.
   e. Done 12-30: Part 2, the recheck of the 1,472 items that passed before 12-27, in six batches (changes/2026-12-29-recheck-batch-1.md,
      changes/2026-12-30-recheck-batches.md; docs/check/recheck-12*-findings.json). Every fix is in and tested. Not on the live pages:
      ask her. **Next: her answers to docs/check/rulings-to-ask-1230.md** (12 changes, 4 to confirm), then build them.
      **How to bring her a ruling (her direction 12-30):** never as a one-line question. She needs a really clear idea of what she
      is ruling on; thin questions have caused problems before. One at a time, in chat: what the rule is for, a worked example
      from play, what the pages say (and what they don't), what happens in the example under each answer, what the app does now,
      then a recommendation and how sure it is. Reread the whole page first, not the finding's note.
      Live pages updated 12-31 with her OK ("you can touch the live pages"): GM page 1798773216-0482, builder 1798773217-70e5, Player Reference 1798773219-a902 (fourth update that day, with the GM windows' text; she said yes to each). Zip sent then too.
      **All answered and built 12-31.** The 12 answers of 12-30 and the 14 questions of 12-31 are R173 to R191 in docs/rules/rulings.json, with R08, R14, R26, R40, R113 and others reworded; the
      replaced ones point to them. Evidence and how each was asked: docs/check/ruling-questions-1231.md (its small list and app checks are what is left), ruling-check-1231.json,
      fullread/hits.json, errata-2026-08.md. Tests: rulings1231 (tools/gm_test.py), direct1231 (tools/phone_test.py), rules_test.js. New file: src/direct.js (Direct from a phone).
      House rules, labelled as hers in the app: one Reserve Power charge a scene for an NPC ship (R179), one type per squad (R187).
      How the checks were done, and their limits: second check by four helpers, 153 rulings, quotes matched by script (that doesn't prove a right reading); full read of 1,121 pages with
      text, one reading each. Neither covered whether the app follows every ruling. App checks done 12-31 by reading the code, not tested: QuchHa' and Brak'lul, Override and command,
      Reprimands only on a failure, a challenged Trauma past Familiar with Suffering, No Time to Rest with alerts and rerouted power, homeworlds and species open in every era.
      Not done: Out of Necessity for torpedoes; two roles in a 23rd-century game; That Wasn't Me in the lie check (a reminder only); the errata FAQ's shooting into melee; the small list
      is done too (12-31: 3 questions answered, R39, R127 and R143 built, 9 left as they are); T'Liss is R192. 
      Before proposing a change to a ruling, look up who made it (CHANGELOG, rulings.json `by`) and say so.
   Method: helpers (her OK, 12-27) with tools/recheck/full_brief.md + the addendum; full_verify.py checks quotes;
   the lead reads the page for every finding before changing anything. Mind the 5-hour usage limit: run at most
   4 helpers at once; a stopped helper keeps its work, so resume it with SendMessage after the reset.
3d2. **12-31: the app checked against the 130 older rulings.** Read docs/check/ruling-app-check-1231.md (counts, method, what isn't tested).
   Three faults, fixed: a secret lie's complication range (R07); Out of Necessity's rifle button and lethal attacks (R122). On the live
   pages since 12-31 (she said yes).
3e. **Text rewrite (her direction 12-26/27):** on-screen text should be instructions, not conversation or
   disclaimers. Rewrite from first principles ('what does the GM need to do here?'), short complete sentences,
   keep who decides, keep what the app does for you; cut source remarks, remarks about the book and reassurance.
   Done: the Step by step sheets (claim-checked twice). Done 12-29: the Player Reference (and the phone's
   rules) in the player's voice: data/player_rules.json, checked by tools/player_text.py
   (changes/2026-12-29-player-reference-text.md); on the live pages. **Done 12-31: the GM screen's own windows and cards** (every on-screen line in
   src/ but the phone's and builder's files was read; CHANGELOG.md, 12-31). On the live pages since 12-31. The talent notes (talentfx.js,
   talentfx_more.js) were only searched for filler, not read line by line: read them with the rules pages.
   The GM's rules pages are done (12-31): all 102 entries in data/tasks, conflict, starships, gm, gear .json, each compared once with
   its pages and the rulings. All of it and the table fix (fitTables) are on the live pages.
   An opened entry shows its summary first, then explain: write them to follow on, not repeat. GM tables say "the character", not
   "you". Before rewriting a file, list the rulings whose "where" names it and check each against the new text: R116 and part of
   R101 were dropped this way and caught late. Costs in spending-threat and narrative-threat drive the spend buttons (push.js).
   Next: read the talent notes (talentfx.js, talentfx_more.js) line by line, then the phones' own text (player.js, playercast.js), then the builder.
   When a ruling changes a rule, search the rules text on both sides (data/*.json, player_rules.json, sheetdata.js) for the old
   wording: on 12-31 R173, R175, R180 and R181 were in the app but not in its written rules.
   Lessons from 12-27/28 (her feedback): read the records before stating what has been done or checked; when she
   asks a question, answer it and apply R157 to reach a conclusion before asking her anything; bring her only real
   choices, each with a thought-through recommendation, quotes and pages. Never say she decided something unless a
   record shows it.
   **12-31: one template for every ability, and four fresh reviewers** (GM, player, designer, book checker): reports in docs/check/review-1231/.
   Every "Must fix" and most "Should fix" items are done and live since 01-01 with her OK: GM page 1798854886-97b1, builder 1798854887-6231,
   Player Reference 1798854888-f7a4; zip sent. Those are commit 0330ad6 plus one fix (branch live-fix), not main: main and builder-look hold changes she hasn't been asked about going live. To fix a live page alone: a worktree at the live commit, rebuild, check the sha256 against list_files, then the fix. New: src/awards.js (Starfleet awards, 2027-01-01, not live yet: what can be offered and when; GM side in play.js, phone side in player.js), autoShip (rules.js, Extensive Automation, 2027-01-02, not live yet: the players' ship rolls, fires, defends, takes station actions and one turn a round by itself), src/aid.js (First Aid), compDue (incoming.js), footBar (common.js), actDone (roster.js).
   **01-01: every one of those findings checked again** (docs/check/review-1231/recheck-0101.md: fixed, open or partly, and how each was checked).
   Three marked fixed weren't. Say "fixed" only after using the thing. New: tools/gm_tour.py opens all 84 GM views and windows in a sample game and takes
   pictures; docs/rules/gm-windows.json is the GM screen's checklist and gm-inventory.json every button and field (tools/gm_checklist_test.py, in the quick tests).
   **01-01, the committee on the GM screen before the redesign** (docs/check/committee-0101, two rounds each; gm-windows.json `_committee` lists what they need and where).
   Main points: give the middle a face for talking (notes, traits, cast) and one for a fight; looking at someone must not give them the turn; one tray for everything
   from phones; numbers on the card; attacks inside the card; send to phone from Stations; the creator's look, three columns. The GM called unwrapped notes a fault, but
   she asked for that on 12-15 (ASCII tables): ask her. The phones come after; leave room for what they will send.
   **01-01, the mockup of the new GM screen: branch gm-look** (worktree /home/claude/gm-look; src/console.js and console.css lay a new page over the old one, which
   still does the work underneath). She said the character creator's layout shouldn't hold it back, so: the crew down the left edge, the other side down the right, what the
   GM is doing between them, in three faces (talking, a fight, two ships); one tray for what phones send; numbers on the card are the picks for a roll; the foot's
   orange block is the one next step. Not real yet: sending a station roll to a phone, who sits where, who has a phone, the last result (sample data), search
   beside a window, Undo's label, tracks, narrow screens. gm_checklist_test.py hasn't been run on it. 01-02: she said "that looks very good".
   **01-02, one guide template** (her direction: templated, and the layout need not copy the old one so long as it is well laid out and the committee is happy).
   src/guidecard.js turns the step by step sheets, all 20 gamemaster advice pages and the first session walkthrough into one record and draws it in four sizes (line, band, every
   step, every guide); kit part design/kit/components/Guide. Lines with this roll's numbers are tagged in guidetext.js and guide.js and shown beside their step. The blue line in the
   foot shows the current step (`cGuideNow()` in console.js); tapping it opens the band above it, and the trays fold to one line. Rules, every step, a person's whole card, tracks
   and Directives open at the right edge, beside the work. tools/gm_fit_test.py: every step shows, windows scroll no more than the old page, a round played by its buttons.
   docs/check/gm-look-changes.md: removed, moved, reworded, added, not real yet. "Start taking turns" is now "Start round 1", "Stop taking turns" is "End the rounds".
   Known: smoke.py and design_test.py press the old page's buttons and stop on this branch, so rewrite them when it is built; the walkthrough and the practice lines still name
   the old screen's buttons; the task guide says "the player" when an NPC rolls. The committee hasn't seen it: ask her before running them.
   **01-02, the order, agreed with her** after she said the work felt out of order: (1) lay out every main page roughly (Scene, Rules, NPCs, Notes) and show them together;
   (2) settle how the guide fits across them, pinning included (the mockup dropped it: a picked guide must stay until unpinned); (3) the detail, window by window; (4) the committee.
   "The scrolling of the original app" meant the Rules page: side by side columns, each scrolled by itself. Rules is laid out (`.page` in console.css): nothing under the columns, a bar
   that names and jumps to each topic, a rule opens beside them, and what waits shows in the foot by name. Columns show 396 px at 1280x670 (old page 398; the first mockup 200). Then she found it
   insufficiently themed, and the first answer not good enough: it is one frame now (`.rules` in console.css, `#cPB`, `cRules()`). On a page to read, both sides stand in the left list.
   Scrolling through Tasks, Conflict, Starships and Gamemaster: 172.7 screenfuls in all, 171.3 in the old page. NPCs and Notes stand on the same frame now (`cFrame()`; rose and peach): all four
   pages are laid out and shown to her together. All four now share one frame (Scene redone 01-02, after Rules, NPCs and Notes).
   **Scene:** the title is who you are looking at and the side is what they can do; in a ship battle the side is the five stations. Orange = crew, rose = the other side, peach = nobody picked. Scene states for
   pictures and tests are in `tools/gm_scenes.py`; `tools/gm_fit_test.py` checks that no words are cut off there in 36 states at 1280x670. Next: her changes to the four, then step 2 (the guide and pinning).
   **Scene, left for the detail step:** windows still open under the old thin band and the old number row; the whole card (More) keeps its old look and cuts off its name; a ship battle has no notes beside it;
   with the guide open, a person's facts scroll in three or four lines; a ship action is one tap to its window, where "to the phone" has to be offered.
   **Seen on the Rules page, left for the detail step:** lists drop an ability's "When", so "Succeed at the task without rolling." stands alone; with a rule open, the Starships topic bar
   takes four lines; a column part way across shows cut off at the left; the species' "In Star Trek" line runs three facts together (LATER in clutter_test.py).
   **01-02, she asked whether the lead had drifted, and it had.** Rereading this file and DESIGN.md against the mockup found: the guide was hand-made in console.js, with no
   shared template and no kit parts (StepTrail exists); the guide opens on top of a window (rule 14); colored left edges (rule 1); the mockup was shown without running the
   checklist or sending a removed, moved, added list; and the lead told her the app had no advice on running a session without looking (data/gm.json has 20 entries).
   Since then: one guide template, and layouts only place it (above). After a chat is condensed, reread section 1 of this file and all of DESIGN.md before working.
   Next (her yes 01-01; she doesn't mind relearning the layout): a mockup of the new look on the real GM screen, on its own branch: Scene page, a character's card,
   the roll window, an attack. Then build, a robot, the text, fresh reviews, then the phones the same way.
   Left: the small looks items, and her choices, one at a time: more actions on phones in a fight; which template next (weapons
   recommended); one name per thing (Evade / Avoid Injury and others in designer.md 26); the designer's LCARS ideas (designer.md part 3).
3f. **Cast tracker: built 12-28** (changes/2026-12-28-cast-tracker.md; docs/plan/cast-tracker.md; src/cast.js,
   castlib.js, playercast.js; tests cast1228 in gm_test and phone_test). On the live GM page since 2026-12-29 (zip sent); builder and reference not updated since 12-28. Different
   from the mockup: on a phone a tap opens the sheet at once, and Keep is a chip on the NPC card (a button made the
   card's buttons wrap at 1024).
4. **Rule modifiers:** 75 entries in docs/rules/modifiers.json are still "missing", mostly rare (play 1).
5. **Build list leftovers** (docs/check/build-list-1218.md): items 9, 11, 13 (the starship reinforcement button), 14,
   15. The coverage shortlist: docs/coverage/missing-shortlist-1218.md.
6. **Social mode, not built:** a group answering with one leader roll plus assists (p. 255); NPC asking NPC; whether
   supporting characters refuse with Stress (check the book first).
7. **Only when someone plays one:** other species abilities, Jem'Hadar and Borg extras, Sourcebook species talents,
   Multi-Discipline (a second role), service records.
8. **Leftovers:** Inertia needs zones.
9. **Test suite follow-ups (audit 12-24):** move tests off the open-all layout (`STA_OPEN_ALL`) to a helper that
   focuses the character first. gm `features` forces the Ajax to Resistance 3; move it to the book's 4 (R32). Not yet
   tested: an extra minor action paid with Threat (R03), Direct refusing Threat, and phone_test's privacy checks in the
   quick tier. About 100 s of fixed pauses could become settle()/until() waits.
10. **Rule 1 standing calls:** the copy check fails at 24 shared words. Do not reword the 181 fields that share 7 to 11
   words (her call, 12-18).

## 10. Rulings to keep
The rulings live in **docs/rules/rulings.json** (one source; read it before judging any rule). Each has the question,
the ruling, the pages, the date, who made it, and its basis: the book says so, is silent, contradicts itself, or her
choice over the literal text. Replaced rulings stay, marked, with what replaced them.
- docs/rules/book-issues.json: where the books contradict themselves, misprint or leave a gap; each links to a ruling
  or is open (a call for the owner).
- A flag from any check that matches an active ruling is not a finding.
- New ruling: add it to rulings.json (and stale_markers on the one it replaces), then run `python3 tools/run.py books`.
  The books suite fails if code, data or tests still use a replaced ruling's wording.
- Her standard (R93): follow the literal text; where it is ambiguous or contradicts itself, ask, and record the answer.
- Her standard (R157, 12-28): where a specific rule is silent, apply the book's general rule unless something
  actually contradicts it; silence isn't a contradiction. Check every such inference critically and label it.
