# STA 2e GM Screen: handoff

Keep this file short: tools/notes_test.py fails when it, its first section or DESIGN.md grows past its limit. One instruction per sentence, active voice.
History goes in CHANGELOG.md and changes/. The long version up to 2027-01-02 is docs/archive/handoff-2027-01-02.md.

## 1. How we work
Read this section and DESIGN.md at the start of a chat, and again after a chat is condensed.

**One batch at a time** (Piper, 2027-01-02, after two redesigns were open at once and she had seen about 20 small mockup rounds in a day)
- Finish a batch, test it, show it once, then ask about going live. Don't open a second redesign.
- Mockups only for new screens or layout changes. Show other work as screenshots.
- **No drift without a decision** ("I don't want to drift again without there being intention behind it"). Before each batch, tell her in three lines: which step of the plan it is, which of her picks
  (docs/picks.md) it touches, and what done looks like. Work that isn't in that step goes on the list, not in the batch. Changing the order or a pick needs her yes, written down with its date.
- **The mockup board holds what she picked** (artifact 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171, design/canvas-a, rows A to V). Before you change a screen, read its row, the notes beside it and its
  CHANGELOG entry. A new mockup is a new row on the board, not a picture in the chat.
- Stop her only for a real choice. Don't send a picture for each tweak.
- Finish the work in progress, report briefly, then wait. Ask before anything big.
- Run the full suite before you call a batch done. Stay in one chat across batches.
- Commit after each task and push. Before a chat ends, put what it learned in the right file.

**Talking with Piper** (GitHub: piperlebau; she has ADHD)
- Write short, clear replies. Lead with the deliverable. Use short lists.
- Push back when you think she is wrong. If context is missing, ask. Don't guess.
- When she asks a question, answer it. When she asks "are you sure?" or "double check", check before you answer.
- When she says "I don't understand" or "elaborate", explain the term plainly, with an example. Name the person or thing, not a generic "you".
- If she is short with you, keep working normally. Don't apologise too much.
- No time estimates unless she asks. Say "updated" about an artifact, not "published". "The council" and "the committee" are the three fresh reviewers.
- Don't bring up her weekly usage, or remind her that the GM page is public, unless it bears on a decision.

**Never overclaim** ("it's really harmful to the project")
- Report a check as how many of how many, how, and what wasn't covered. Take the numbers from a script or file.
- A lookup that is empty, cut short or remembered counts as not checked. Your own second look is not an independent check.
- Don't state a fact about the app or the books from memory. Check the code, the page or the record first.
- "Verified" needs a matched quote from the page. Without one, say "I found nothing against it". Mark what you infer.
- No shortcuts. Read a whole test or printout uncut. Click every new button. If you skip a step, say so before the result.
- Say "fixed" only after using the thing. If you overclaimed, say so first and correct the files too.
- Never say she decided something unless a record shows it.

**What goes in the app**
- No invented content: book content, her own content, or nothing. Ask if something has no source.
- No filler in on-screen text, mockups too (DESIGN.md, "On-screen text").
- A new rule from her goes over every page, the same day. Record it in docs/page-status.md. A finding that breaks one of her rules is a failure, whatever its size.
- A redesign starts from the real page and a checklist, never a blank page (DESIGN.md).
- Official character sheet artwork comes only from the player's own PDF. Link to Memory Alpha pictures, don't copy them. You may read its pages.
- Don't repeat her email addresses. Don't help share the Claude login.

**Her table:** the Enterprise-D (Galaxy class) in 2364; a Saurian, a Klingon, a Vulcan and an android. Sunday evenings. The app must work for any table.

## 2. Now (2027-01-02)
- **The batch:** the GM screen's new look, branch `gm-look`. Plan and next step: docs/plan/gm-look.md. The four main pages are laid out. Waiting for her eight picks on the mockup board, row V. Then the guide and pinning. Her picks: docs/picks.md.
- **Waiting its turn:** the builder's new look, branch `builder-look`. Species, Environment and Talents were shown to her. The other steps have the look, but their
  words aren't rewritten. docs/rules/builder-steps.json `_gaps` lists what the books give and the builder doesn't. Merge nothing until she says yes.
- **Finished on main, not live, not asked about yet:** Starfleet awards (src/awards.js), the players' ship acting by itself (Extensive Automation), the GM screen faults
  of 01-02, the rules lists shown as facts.
- **Live** (artifact versions): GM page 1798854886-97b1, builder 1798854887-6231, Player Reference 1798854888-f7a4. They are commit 0330ad6 plus one fix (branch live-fix), not main.
- **Her answers still open:** the next game's date; whether the players have their characters; whether a phone should say an Area weapon's miss hits with a complication.

## 3. Start a new chat
1. Attach both private repos with add_repo (access "push"). Clone them one at a time: `piperlebau/sta-gm-screen` to `/home/claude/sta-gm-screen` (`/home/claude/gm-screen` is a
   link to it), then `piperlebau/sta-books` to `/home/claude/sta-books`.
2. Add a folder for each branch: `git fetch origin gm-look builder-look`, then `git worktree add /home/claude/gm-look gm-look` (the same for builder-look).
3. Install Playwright for Python (Chromium) and Node if they are missing.
4. Do `sh tools/setup.sh` (about a minute), then `python3 tools/run.py full --build` on main. It must print ALL OK before you change anything.
5. A fix for every page goes on main. Then merge main into builder-look and builder-look into gm-look.
6. Push after every commit: `git -c push.negotiate=true push origin <branch>`. Check with `git ls-remote origin`.
7. The clone is shallow. For older history, do `git fetch --depth=1000 origin main`.

## 4. The books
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

## 5. Build and test
```
cd /home/claude/sta-gm-screen
python3 build.py data             # dist/index.html, dist/builder.html, dist/reference.html, local/public/*.html
node tools/rules_test.js          # rules maths, no browser; must print RULES OK
python3 tools/run.py quick --build   # after every change: rules, join address, smoke, privacy, design
python3 tools/robot_test.py --n 250 --from N   # branches builder-look and gm-look only, after a builder change: a robot makes 250 characters it hasn't made before (pick a new N); tools/legal_char.py, written from the book and not from the code, checks each one. The quick suite runs 40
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
- Add a change note as its own file, changes/<date>-<topic>.md, starting "## <date> <title>". `python3 tools/changelog.py` joins them before each live update.
- New rules maths goes in rules.js or lifepath.js, with a check in rules_test.js. Any top-level `async def name(b):` in gm_test.py or phone_test.py runs.
- The costs in the spending-threat and narrative-threat entries drive the spend buttons (push.js).
- Don't change a test only to make it pass. If a test is wrong, say so in the change note. Don't rewrite git history.

## 6. Going live
Ask her first, every time. Show finished pages before they go live.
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
- Mockup canvas: slug 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171 (rows A to V; row T is the ship list mockup she hasn't marked up yet, row U the cast tracker). Its pages and generators are in
  design/canvas-a/ (README there). Publish changed pages with mode "patch".
- Parts kit: slug 6d86f9e8-7e12-43bb-bf5e-a3979d0ddb78 (its project/ is design/kit/). Send changed files, then
  design-system.json last, with lastChange updated.
- Species research Sheet (approved 12-25, built as data/species_lore.json): slug 5581e546-c39b-48a0-8fc6-47c1a5706814.

To fix a live page alone: make a worktree at the live commit, rebuild, check the sha256 against list_files, then add the fix.

## 7. Rules you must not break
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

## 8. Checking rules
- The books are the authority. Where a book is unclear, make a ruling, label it, and let her decide.
- First do `python3 -I tools/evidence.py "<rule>"`, then a web search. Look for an earlier answer in rulings.json and CHANGELOG. Say who made a ruling before you propose changing it.
- Read the whole section, its boxes and the pages it points to. Partial reads have caused errors.
- **Bring her a ruling one at a time, in chat,** already checked: what the rule is for, an example from play, what the pages say (key words quoted, with book and page), what happens
  under each answer, what the app does now, then a recommendation and how sure it is. Never a one-line question.
- Don't call your own choice "the plain reading". An own-words summary keeps every condition, number and exception.
- When a ruling changes a rule, search the rules text on both sides for the old wording (data/*.json, player_rules.json, sheetdata.js). Before you rewrite a file, check it against
  every ruling whose "where" names it.
- A ruling counts as checked only when a test covers every part of it.
- Use only the official book names (tools/books_test.py BOOK_NAMES). docs/core-coverage.md came from fast checkers: check a row in the book before you build it.

**Helpers.** Use one for an independent check, a playtest, a big reading job, or background work. Ask her before several agents, a wide audit or the committee. Give a tight brief
(docs/helpers/) and a file to write to. Run one or two at a time, never more than four. Read the source before you repeat or overrule a finding.
Key saved Sheet rows by their row number on the sheet.

## 9. What is verified
- In a sandbox browser: all feature logic, GM and phone sync through the real server, the PDF viewer. `python3 -I tools/recheck/stamps.py changed` lists rules text not checked since it changed.
- **Not verified:** Windows, real phones, more than one player at a time, a real model call, account saving on the hosted page.
- **Limits of the ruling checks** (12-30 and 12-31): docs/archive/handoff-2027-01-02.md, item 3d(e).

## 10. Open work
What was done, and how, is in the archive file above under the same item numbers.
1. **Her first session is not played yet.** After it, ask what it turned up. Fix that first.
2. **Waiting for her decision:** species name lists; automatic talent detection; zones and a map (Inertia needs them); GM challenges (pp. 327 to 333); the 23rd Century Campaign Guide
   (docs/plan/c23-plan.md); the small gaps in docs/core-coverage.md.
3. **She wants these. Ask before you start each:** NPC Squads (mockup first); ship classes by era (R153; she still has to look over the Sheet, artifact BjTvCt1cL4ZatRZNuzPjK5, and the
   ship list mockup, canvas row T).
4. **Text still to read line by line:** the talent notes (talentfx.js, talentfx_more.js), then the phones (player.js, playercast.js), then the builder.
5. **Her choices, one at a time:** more actions on phones in a fight; the next template (weapons recommended); one name per thing (docs/check/review-1231/designer.md, item 26 and part 3).
   The committee's GM called unwrapped notes a fault, but she asked for them on 12-15.
6. **Rulings not built:** Out of Necessity for torpedoes; two roles in a 23rd-century game; That Wasn't Me in the lie check (a reminder only); the errata's shooting into melee.
7. **Missing rules:** docs/rules/modifiers.json (the "missing" ones, mostly rare); docs/check/build-list-1218.md items 9, 11, 13, 14, 15; docs/coverage/missing-shortlist-1218.md; social: a group
   answering with one leader, an NPC asking an NPC, supporting characters refusing with Stress (check the book first).
8. **Only when someone plays one:** other species abilities, Jem'Hadar and Borg extras, Multi-Discipline, service records.
9. **Tests:** move them off the open-all layout (`STA_OPEN_ALL`); gm `features` forces the Ajax to Resistance 3, the book says 4 (R32); not tested: an extra minor action paid with Threat
   (R03), Direct refusing Threat, phone privacy in the quick run.
10. **Standing call:** the copy check fails at 24 shared words. Don't reword the 181 fields that share 7 to 11 (her call, 12-18).

## 11. Rulings to keep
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

Where each file is: docs/where-things-are.md. What each page has been through: docs/page-status.md. Read it before you call a page done.
