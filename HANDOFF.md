# STA 2e GM Screen: handoff

Owner's standing preferences: concise replies, lead with the deliverable, say plainly what is untested, push back when something is wrong, keep token use low. She has ADHD: short lists, no walls of text. Ask her rather than guess when context is missing; if she's short with you, it's frustration with the problem, so keep engaging honestly.

Privacy and permissions:
- Her email addresses are private: never repeat them.
- Don't help share the Claude account login.
- Memory Alpha: she gave permission, in her words, "you have my permission to access any page on memory alpha except an ad".
- The official character sheet artwork is rendered only from the player's own PDF.

## Starting a new chat (read this first)
Each chat has its own empty workspace, so the project moves between chats as files the owner uploads.
1. She uploads `sta-gm-screen-handoff.zip` (this repo with its full git history, plus the design folders) and whichever book PDFs the task needs: Core Rulebook, Species Sourcebook, Quickstart Guide, 24th Century Campaign Guide, GM Guide, Sciences Division, Iconic Villains NPCs.
2. Unzip it into `/home/claude/` so it gives `/home/claude/gm-screen`, `/home/claude/design-batch2` and `/home/claude/design-sheets`. Check `git log --oneline | head` shows the latest commit.
3. Book text, only when checking rules or wording: `sh tools/prepare_books.sh` writes `/tmp/sta/core.txt` and `/tmp/sta/sp.txt` (split on form feeds; printed page N is item N+3 of the split, PDF page N+4). The Quickstart: `pdftotext -layout <its PDF> /tmp/qs/qs.txt`.
4. Install the test tools if missing (Playwright for Python with Chromium; Node). Then `python3 tools/run.py full --build` must print ALL OK before any change.
5. Publish the GM page to the existing artifact (slug below): get_artifact for the live version, then publish_files with `[{as: "index.html", path: "/home/claude/gm-screen/dist/index.html"}]`.
6. Rebuild what she downloads, after each batch:
   - `sta-gm-screen-local.zip`: copy local/server.js, start.bat, README.txt, config.json and public/ into a folder named sta-gm-screen, drop any campaign.json, then zip it.
   - `sta-character-builder.html` = `dist/builder.html`.
   - `sta-gm-screen-handoff.zip` = the repo with .git, plus the design folders.

## What exists
- **Claude-hosted GM page**: artifact slug `43a6f3c8-fc86-40cb-a516-119bc50cb1e6` (files: index.html, pdf.min.js, pdf.worker.min.js; capabilities `db` owner-only + `sample`).
- **Local table server** (`local/`): Node, no dependencies. GM = loopback address, everyone else = player view. Delivered as `sta-gm-screen-local.zip`. This is the version she intends to use, with an Anthropic API key.

## Build
```
cd /home/claude/gm-screen
python3 build.py data        # writes dist/index.html, dist/builder.html, local/public/index.html, local/public/player.html
node tools/rules_test.js     # the rules maths, no browser, under a second; must print RULES OK. Run it first.
# Formatting (dev-only, nothing ships): Prettier 3 with .prettierrc.json, e.g. npx prettier@3 --write "src/*.js" tools/rules_test.js
python3 tools/html_snapshot.py /tmp/a.json  # refactoring screen code: snapshot the ship and campaign screens before and after; the files must match
python3 tools/run.py quick --build  # after every change, about 30 s: rules, join address, smoke, privacy, design (phone, GM and builder strict)
python3 tools/run.py full --build   # before publishing or zipping, about 4.5 min: quick, then builder, gm, phone; must print ALL OK
python3 tools/run.py gm             # one suite; or run a part: python3 tools/gm_test.py board (phone_test.py incoming, ...)
# Suites (logs in /tmp/sta-tests/): rules_test.js, ip_test.js, smoke.py, privacy_test.py, design_test.py (DESIGN.md rules 1-4, 7, 8;
# `phone` strict, no argument = to-do list), builder_test.py, gm_test.py (GM screen), phone_test.py (phone over the table server).
# Shared helpers in tools/testkit.py. Wait with settle() (all pages quiet) or until(page, js), not fixed pauses; a fixed pause
# stays only right after a page load. Tests that need a short fade set window.STA_FADE_MS.
```
Package: copy `local/{server.js,start.bat,README.txt,config.json,public}` into `sta-gm-screen/` and zip. Never include `campaign.json`.

## Layout
| Path | Purpose |
|---|---|
| `src/template.html` | HTML, CSS, and core script (sections, search, detail drawer). `/*DATA*/[]` and `/*APP*/` are filled by the build. GM-only markup sits between `<!--SIDE-->`, `<!--BAR-->`, `<!--SCENE-->` markers; build.py cuts or replaces those for the player page, so keep them. Roster and notes render twice (right column and scene section, `#roster`/`#roster2`); tests target `#roster2`. |
| `src/common.js` | Shared by all three pages, loaded first: ATTR, DEPT, SYS, cap, clamp, list, d20, BUY, num, field, packCode and unpackCode (share codes), the `html` / `raw` helpers for safe screen markup (rule 7), and `onDlg` / `onDrawer` for dialog and drawer buttons (rule 8). Each page brings its own `$` and `esc` |
| `src/rules.js` | Shared by all three pages, no DOM or page state: dice (scoreDie, rollTally), ships (shipHit is the one place a hit is resolved; pass a die function to test it), weapon tables, buildWeapon and refitWeapon, quality helpers, spendTotals, campaign checks (campSpeciesOk, campEventStatus and so on). Tested by tools/rules_test.js |
| `src/lifepath.js` | Builder only, no DOM: makeLifepath(LP, SPECIES) gives derive(draft, camp), limits, species bonuses. builder.js wraps it with its own draft |
| `src/terms.js` | GM and player pages: the glossary. QUALITY (one wording per weapon quality, used by ship sheets, the Fire dialog and the phone) and the phone's tap-to-explain words (TERMS, termify). Any element with data-tips holding a .termTip shows the explanation for a [data-term] button inside it |
| `src/state.js` | Campaign state, save, pools, dialog and drawer helpers |
| `src/roster.js` | Characters, hits, sheets, scenes, turns, notes panel |
| `src/ships.js` | Starship cards, the damage dialog, the captain's shaken choice, ship editor (the damage maths is shipHit in rules.js) |
| `src/campaign.js` | Campaign settings for the builder (year, species, guide options), the campaign code, and the campaign check on arriving characters. The rules themselves are in rules.js, shared with the builder; the server exposes them at GET /api/campaign |
| `src/shipfire.js` | Starship combat: Fire dialog, torpedo and system-use Threat, NPC turns, Momentum spends after a hit (the `shot` context serves the roller and phone shots), quality summaries, Persistent damage at round end, phone shots (`state.shots`) and opposed calls, weapon builder. Ships carry `conds` (brace, regain) and `shakenPending` for the captain's choice (ships.js) |
| `src/tracker.js` | Extended task and consequence tracks |
| `src/roller.js` | GM dice roller, scene traits in Difficulty, ship damage as traits (breaches) or a block (destroyed, critical) |
| `src/talentfx.js` | GM and phone: talent reminders in the roll dialog (TALENT_FX, own words, checked against Core pp. 149-165) and their maths |
| `src/attack.js` | Attack flow (uses the roller, then hitDlg) |
| `src/viewer.js` | PDF viewer (user's own file, IndexedDB), text index, book setup |
| `src/backup.js` | Campaign export and import |
| `src/log.js` | Roll log |
| `src/join.js`, `vendor/qrcode.js` | Join code for players (QR library is MIT, inlined) |
| `src/gen.js`, `src/ask.js` | Describe an NPC (Claude, or the table server's model, writes one from the GM's description; always reviewed before it is added); rules questions (GM and player) |
| `src/requests.js` | Player-made characters: GM approval queue (`state.requests`), player self-edits, input clamping, open slots named in play (`playerDefine`) |
| `src/push.js` | GM to one phone: call for a roll, player hit choice, notices (`/api/push`); Momentum/Threat spend dialogs |
| `src/play.js` | Learn/Play mode, the Play board (`boardLayout` moves the scene's parts into columns and back) and its rules drawer, Directives, Use a value, phone value choices (`playerValue`), keep-the-initiative prompt, player spend undo; wraps renderScene() |
| `src/incoming.js` | The Incoming tray: hits, new crew, spends and value choices, phone rolls; the "need you" counter beside Roll |
| `src/inplay.js` | Creation in Play (Core pp. 142-143), pure: `cipDerive`, `cipOpenText`, `CIP`. Builder (All at once), GM page and phone (open slots); tested in rules_test |
| `src/guidetext.js`, `src/guide.js` | Guide mode: step-by-step instructions instead of math (guidetext is shared with the player page) |
| `src/builder.html`, `src/builder.js`, `data/lifepath.json` | Lifepath character builder, built to dist/builder.html (standalone, pdf.js embedded) |
| `src/charcode.js` | Reads builder files and STA2E: codes (GM and player pages) |
| `src/support.js` | Supporting characters step by step, Bring back improvements, Crew Support counter |
| `src/library.js`, `data/npcs_homemade.json`, `tools/make_homemade_npcs.py` | My NPCs library (browser storage); homemade TNG NPCs, rebuilt and checked by the script |
| `src/npcgen.js`, `src/tags.js`, `tools/make_more_npcs.js`, `data/npcs_homemade2.json` | NPC maker (pure genNpc plus dialog), NPC tags and filters, 34 maker-built homemade NPCs (rebuild with `node tools/make_more_npcs.js`) |
| `src/sheetview.js` | Readable crew sheet, shared by the GM page and the phone page; also a character's species (speciesName: the species field, or a trait naming one), the texts that change maximum Stress (stressTexts), and Fatigued/Defeated/Dying in words (conditionHtml) |
| `data/species_era.json`, `tools/ma_species_era.js` | Where each book species is seen on screen (Memory Alpha, via the built-in browser); drives the builder's and maker's TNG-era grouping. The shell can't reach Memory Alpha: re-run the JS in a Memory Alpha tab |
| `tools/make_tng_npcs.js`, `data/npcs_homemade3.json` | 46 TNG NPCs (29 named) built from Memory Alpha facts; rebuild with `node tools/make_tng_npcs.js` |
| `data/c24.json`, `tools/overlap_check.py` | 24th Century Campaign Guide options (builder environments, Vigilante, historical career events, talents, starship talents) in our own words; `overlap_check.py data/c24.json book.txt` flags copied runs of 7+ words |
| `src/boot.js` | Startup, Claude `db` sync, local-server mode, player actions |
| `src/player.js` | Player page app (separate build target) |
| `data/*.json` | Rule entries, NPCs, ships, species, talents |
| `local/server.js` | Table server: state, SSE, actions, model proxy |
| `tools/overlap.py` | Flags sentences too close to the books' wording (needs `/tmp/sta` text, may be gone) |

## Rules that must not be broken
1. **No book text in shipped files.** Entries are own-words summaries with page numbers. The PDFs are loaded by the user into her browser only. Never embed, host, or preload them or their extracted text.
2. **Players never receive GM data.** `publicView()` in server.js and `playerAnswer()` in ask.js are the gates. Player questions read Core Rulebook pages up to 314 only. NPCs and NPC ships with `hidden` set (new ones start hidden; roster.js `hideable`, `veilToggle`) are left out of `publicView()` (turns, so also attack targets), log lines naming them are dropped, and `/api/push` replaces their names with "someone unseen" (server.js `veilMatcher`). `pushTo()` saves first so the server knows the latest flags.
3. **2e only.** No Challenge Dice. The uploaded GM screen PDF is 1st edition and was used for layout ideas only.
4. **Design**: hybrid D (dark navy, Antonio headings, Public Sans body, apricot/sky/lilac strips, banded tables). No emoji, no gradient cards, sentence case, touch targets 44px.
5. **State is one object** (`state`), saved through `save()`. New fields need defaults in `normalize()`.
6. Printed page + 4 = PDF page, for both books.
7. **Screen markup goes through `html```** (common.js). It escapes every `${value}`, so names typed by players or the GM can't become markup. Rules: values that are already markup must be `html``` too, or `raw(...)` for trusted markup built elsewhere (search for `raw(` when reviewing); embed arrays directly, never `.join()` them first (a joined string gets escaped); write `${cond ? html`...` : ""}`, not `cond && ...` (0 would print); attribute flags as strings, `aria-pressed="${String(on)}"`; anything saved in `state` must be `String(...)` first. Line breaks and the indentation after them are dropped, so break lines only between tags, never before a space that matters. Every page uses it now: GM screen, phones and the character builder. `raw(` marks every spot that inserts markup built elsewhere: review those when you touch them.
8. **Buttons in the dialog and the drawer are registered, not listened for.** `onDlg("key", (el, ev) => ...)` / `onDrawer(...)` (common.js) answer clicks on elements with `data-key`; `"key=value"` answers one value ahead of a plain `"key"`. Never add another click listener to `#dlgBody` or `#dbody`. A key can be registered once: a second registration throws when the page loads, and the smoke test fails. Pick a new attribute name for a new feature (the old shared `data-bk` let the Crew Support button fire during backups).
9. **What the open dialog is working on lives in `dlg`** (state.js): set it before `openDlg` if the dialog's input handler needs it. It is emptied when the dialog closes. Don't keep dialog state in new globals or on `#dlgBody.dataset`. Other named state: `state` (the saved game), `roll` (the roller), `sync` (saving outside this browser), `undo`, `pdf` (viewer), `hitReq` (a hit waiting on a phone), `playerQs` (players' rules questions).
10. **One name per page.** Every page is a single script, so build.py refuses to build if a top-level name is declared twice (a second `function x` would silently replace the first; that is how the AI NPC generator in gen.js was unreachable from 2026-11-16 until it was restored on 2026-11-19).

## Verified vs not
- Verified in a sandbox browser: every feature's logic, including sync between a GM and a player browser through the real server, and the PDF viewer and index with the real Core Rulebook.
- **Never verified**: anything on Windows or real phones; a real model call (API, Claude Code, Ollama, or the artifact `sample`); account saving on the hosted page; more than one player at once.
- **Data not audited against the books**: talents, species, NPC and ship stat blocks (extracted by a smaller model; counts and structure checked only). Rule summaries in tasks/conflict/starships/gear/gm were written from the chapters directly.

## Working agreement (so the work can be reviewed later)
- **Token efficiency (agreed 2026-12-01):**
  - No agents unless she asks. When she does, at most 4 at once.
  - One publish and one progress message per batch of work.
  - Start a fresh chat after each big piece of work, using this file.
  - Run single test parts while building, and the full suite once per batch.
  - Read only the lines you need.
- **Careful-handoff rule:** before a chat ends, everything it learned goes here or in CHANGELOG.md. That includes rulings, approximations and work in progress. Nothing should live only in the chat.
- The project is a git repository. The baseline tag is `baseline-nov13`. **Commit after every task** with a plain message; do not rewrite history or move the tag.
- After every task, add an entry to `CHANGELOG.md` (format is at the top of that file).
- Before calling a task done: `python3 tools/run.py full --build` must print ALL OK. New rules maths goes in rules.js (or lifepath.js) with a check in rules_test.js; the screens only call it. Do not edit the tests to make them pass; if a test is wrong, say so in the changelog.
- A reviewer will follow `REVIEW.md`.

## Task queue, in suggested order (tidied 2026-11-26)
Done and recorded in CHANGELOG.md, no longer listed here: the redesign and fresh layout, step-by-step sheets, the book-completeness items 1 to 4 (ship damage in rolls, small craft, ships elsewhere, talent reminders), talents with a choice and talents held by others, the melee defence, the Ship builder rules, and spaceframes, ship talents and weapon tables (the old task 12; a 2364 Galaxy build was checked against Core pp. 192 to 231).

The owner's table: the Enterprise-D (Galaxy class) in 2364, running "The Celestial Algorithm" (Quickstart Guide). Players are a Saurian, a Klingon, a Vulcan and an android. Prep doc: "The Celestial Algorithm on the Enterprise-D: GM prep" (a Docs artifact).

| # | Task | Notes |
|---|---|---|
| 1 | Fix whatever the first real session turns up | Ask the owner after the session (around 2026-12-03) |
| 2 | Character development (Core pp. 166 to 175): IN PROGRESS, see below | Personal log, milestones and arcs, Reputation with Acclaim, awards and Reprimands |
| 3 | Data audit: PAUSED by the owner on 2026-12-01 to save tokens | Checked: roll-affecting talents (Core pp. 149 to 165), the Galaxy build, the four players' species, the Quickstart NPCs. Unchecked: the other 27 book NPCs and 13 NPC ships (Core pp. 353 to 370, 233 and 234), the other 14 spaceframes, mission profiles and ship talents (pp. 180 to 231), the other ~80 species, and whether the 101 homemade NPCs follow the NPC rules. Four checker agents were started on 2026-11-27 and cut off by the weekly usage limit with no reports written. Don't restart them without asking her. One small lead from the species checker: Benzite's Meticulous Analysis summary may leave out that the extra roll uses Reason |

### Character development: where it stands (2026-12-01)
Committed but not wired in: nothing of it is in a build yet, and the full suite passes with it present.
- **rules.js** (built, but no tests yet; add checks to rules_test.js):
  - `repOf` (default 3) and `repRange` (the complication range from Reprimands left over: 0 gives 20 only, 5 or more gives 15 to 20).
  - `repTally({dice, rep, left, diff})`: target 7 + Reputation; a die at or under the Reputation scores 2. A pass gives Acclaim = successes − Difficulty. A fail gives Reprimands = shortfall + complications.
  - `arcNeed` (3 + arcs done) and `arcLength(log, backId, v)`.
  - `callBackable(c, v)`: unused log entries with that value, or a value rewritten that adventure.
  - `devChange(c, ch, mode, ship, sup)`, with three modes:
    - adjust: swaps, attributes 7 to 11, departments 1 to 4.
    - milestone: attribute up to 11 and department up to 4, each once per milestone (c.msUp); ship system and department swaps at 6 to 11 and 1 to 4.
    - arc: attribute up to 12, department up to 5, a new value, ship system +1 once each (ship.arcUp).
- **src/develop.js** (NOT in build.py yet; untested):
  - The awards (11, own words), the Reputation questions (7 positive, 10 negative), and the Acclaim and Reprimand options.
  - `noteValueUse` / `unnoteValueUse` (c.vuses, with marks + used, - complied, ! challenged).
  - `callBackHtml` / `callBack` (c.cb, +1 Determination, once an adventure; marks the entry called).
  - The end-of-mission walk (dlg.dev):
    1. Intro: the adventure's title and the commanding officer, who rolls first.
    2. Per character, log: what happened, the uses, challenged values to rewrite, milestone or arc.
    3. Changes: an adjustment if any value was used, plus a milestone or arc change.
    4. Reputation: the questions, roll or typed dice, then spend Acclaim at once or buy Reprimands (at least one option; the rest carry over in c.reprimands).
    5. Commend and shame by association change the later characters' rolls.
- **Still to do:**
  1. Add "develop.js" to the GM list in build.py.
  2. play.js: call `noteValueUse` in valueDlg's "val=go" (spend +, comply -, challenge !), playerValue and playerDet (when a value is named). Keep the id in state.lastSpend so spendAct's undo can remove it.
  3. valueDlg: show `callBackHtml(c, chosen value)` and redraw it when the value changes.
  4. roster.js end-of-mission ("endx"): take a copy of each character's challenged values before they're cleared; add a ticked option "Personal logs and Reputation (pp. 166 to 175)" that calls `devStart(copy)` instead of `endSessionDlg()`. Clear c.cb when the mission ends either way.
  5. **Pitfall:** `dlg` is emptied on the dialog's close event, which fires after the current task. Opening the walk right after closing another dialog would lose dlg.dev. Keep the walk in its own variable, or start it after the close.
  6. state.js `normalize()`: defaults for plog, vuses, awards, reprimands, arcs, msUp, state.coId, state.missionTitle.
  7. sheetview.js (used on the GM screen and the phone): Reputation, Reprimands left, awards with their benefits, the personal log.
  8. The builder's printed record shows Reputation 3.
  9. Tests: rules_test checks, a gm_test part "develop", and the design check at 3 sizes.
  10. A CHANGELOG entry.
- **Review notes on develop.js:**
  - In devApplyChanges, `sub.what` has a ternary that does nothing.
  - devSpendList filters "others" by name: use ids.
  - The support-character fields always show one "Goes up" list.
  - "Once per adventure" for Reputation ±1 is keyed by the adventure's title.

### Rulings and approximations to keep (decided in chat)
- **Glancing Impact** (p. 158): "succeed at Evasive Action" is read as "while the ship is taking Evasive Action", because in 2e Evasive Action is an opposed roll. The result: +2 Resistance on a hit. The owner was told and may rule otherwise.
- **Modulate Shields and Attack Pattern** end when the round turns over, not at the ship's own next turn: an approximation.
- **Ramming** doesn't need Reserve Power. On p. 302 that rule belongs to Warp.
- **Strafing Run:** the free Keep the Initiative is offered only right after the helm's own Attack Pattern turn. The re-roll lasts one turn.
- **Efficient Evasion:** "in a row" means Evasive Action in consecutive rounds.
- **Not automated, on purpose:** Brak'lul's First Aid re-roll for the healer; the Stress costs of Mental Discipline, Kolinahr and Superior Metabolism.
- **Saurian claws:** the Species Sourcebook p. 102 confirms an unarmed strike can be Stun or Deadly.

Done (see CHANGELOG): the social conflict and starship step-by-step sheets; station actions, breach patches and repairs; the five ship-combat Conn talents; other player characters' talents on the phone; department-only Crew Support; the pinned sheet (board B); the Starting a mission and Determination sheets; scenes prepared ahead.

Not doing: auto-detecting talents, adventure text, gear inventories, ship positions on a map.

## Running two test suites at once
phone_test.py, gm_test.py, builder_test.py, privacy_test.py and design_test.py start the table server on fixed ports (8821, 8811, 8831, 8841-8846, 8851, 8861). run.py runs suites one at a time because they share local/campaign.json. Set PORT_OFFSET (for example PORT_OFFSET=100) to move them, so two copies of the repo can be tested at the same time.

## How the work is organised
Claude is project manager, designer and developer in one session, under the owner's direction. Separate agents are used only for playtest rounds (see tools/playtest/README.md) and the occasional independent check. Mockups only for big new screens or layout changes; everything else is built directly and shown as screenshots. Pending designs awaiting the owner's decisions: "GM Screen: Batch 2 designs for review" (artifact), source in /home/claude/design-batch2.
