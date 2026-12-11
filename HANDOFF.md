# STA 2e GM Screen: handoff

Owner's standing preferences: concise replies, lead with the deliverable, say plainly what is untested, push back when something is wrong, keep token use low. She has ADHD: short lists, no walls of text. Ask her rather than guess when context is missing; if she's short with you, it's frustration with the problem, so keep engaging honestly.

Privacy and permissions:
- Her email addresses are private: never repeat them.
- Don't help share the Claude account login.
- Memory Alpha: she gave permission, in her words, "you have my permission to access any page on memory alpha except an ad".
- The official character sheet artwork is rendered only from the player's own PDF.

## Starting a new chat (read this first)
Each chat has its own empty workspace. Since 2026-12-02 the project lives on the owner's GitHub, so she uploads nothing.
1. Attach both private repos with add_repo (access "push"), then clone each, one at a time:
   - `piperlebau/sta-gm-screen` to `/home/claude/gm-screen`: this repo, with the design folders `design-batch2/` and `design-sheets/`.
   - `piperlebau/sta-books` to `/home/claude/sta-books`: her own book PDFs (Core Rulebook, Species Sourcebook, and since 2026-12-03 the Quickstart Guide v1.1.1, whose printed page = PDF page; "The Celestial Algorithm" is pp. 29 to 39). Since 2026-12-04 also: the Core Rulebook's updated printing (March 2025; same pages as v1.0.1; **since 2026-12-09 the owner's rulebook**: where the printings differ, follow the 2025 one; CHANGELOG 2026-12-09), the 24th and 23rd Century Campaign Guides, Allies and Adversaries, the Technical Manual, the Game Toolkit (updated), the Reference Sheets and the 2e Game Screen (offsets of the new books not checked). Not read yet: the owner wants to circle back to them; read only the pages a task needs.
   - Check `git log --oneline | head` shows the latest commit. Push after every commit: `git -c push.negotiate=true push origin main`.
   - The clone is shallow: for older history, `git fetch --depth=1000 origin main`. The tag `baseline-nov13` is commit 4dbe699 and is not on GitHub (the session's proxy refuses tag pushes): `git tag baseline-nov13 4dbe699` after a deep enough fetch.
2. **sta-books stays private.** Never copy a book, or text from one, into this repo (rule 1). A book she uploads later (Quickstart Guide, 24th Century Campaign Guide, GM Guide, Sciences Division, Iconic Villains NPCs) goes into sta-books: one book per commit and push (a 65 MB push works; GitHub's limit is 100 MB a file).
3. Book text for the Phase 3 checks was made with `pdftotext -raw` per page into /tmp/sta/raw/bN.txt (Core) and /tmp/sp/raw/bN.txt (Sourcebook), plus whole-book.txt in each; both books are printed page + 4 = PDF page. Book text, only when checking rules or wording: `sh tools/prepare_books.sh` (reads the PDFs from the uploads or /home/claude/sta-books) writes `/tmp/sta/core.txt` and `/tmp/sta/sp.txt` (split on form feeds; printed page N is item N+3 of the split, PDF page N+4). The Quickstart: `pdftotext -layout <its PDF> /tmp/qs/qs.txt`.
4. Install the test tools if missing (Playwright for Python with Chromium; Node). Then `python3 tools/run.py full --build` must print ALL OK before any change.
5. Publish the GM page to the existing artifact (slug below): get_artifact for the live version, then publish_files with `[{as: "index.html", path: "/home/claude/gm-screen/dist/index.html"}]`.
6. Rebuild what she downloads, after each batch that changes them:
   - `sta-gm-screen-local.zip`: copy local/server.js, start.bat, README.txt, config.json and public/ into a folder named sta-gm-screen, drop any campaign.json, then zip it.
   - `sta-character-builder.html` = `dist/builder.html`.
   - `sta-gm-screen-handoff.zip` is no longer needed (GitHub replaces it). If GitHub can't be reached, fall back to it: she uploads the zip and the PDFs, as before 2026-12-02.
7. **What's left to do is one list: "Next tasks, in order", item 4** (under Guidance from the owner). Read it before answering "what's next" or "what's left".

## What exists
- **Claude-hosted GM page**: artifact slug `43a6f3c8-fc86-40cb-a516-119bc50cb1e6` (files: index.html, pdf.min.js, pdf.worker.min.js; capabilities `db` owner-only + `sample`).
- **Local table server** (`local/`): Node, no dependencies. GM = loopback address, everyone else = player view. Delivered as `sta-gm-screen-local.zip`. This is the version she intends to use, with an Anthropic API key.

## Build
```
cd /home/claude/gm-screen
python3 build.py data        # writes dist/index.html, dist/builder.html, local/public/index.html, local/public/player.html
node tools/rules_test.js     # the rules maths, no browser, under a second; must print RULES OK. Run it first.
# Formatting (dev-only, nothing ships): Prettier 3 with .prettierrc.json, on NEW code only. The files are not Prettier-clean on purpose
# (tables such as TALENT_FX keep one entry per line); a whole-file run rewrites hundreds of lines. If that happens, merge it back:
# git merge-file <formatted file> <prettier(HEAD version)> <HEAD version> keeps your edits and the old layout (done 2026-12-02).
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
| `docs/core-coverage.md` | The Core Rulebook coverage check (2026-12-01): what the app does with each rule, the priorities, and the brief the checkers used (docs/core-coverage-brief.md). Re-run a range with that brief after big changes |
| `src/rules.js` | Shared by all three pages, no DOM or page state: dice (scoreDie, rollTally), ships (shipHit is the one place a hit is resolved; pass a die function to test it), weapon tables, buildWeapon and refitWeapon, quality helpers, spendTotals, campaign checks (campSpeciesOk, campEventStatus and so on). Tested by tools/rules_test.js |
| `src/sheetdata.js` | The step-by-step sheets' text (SHEETS), shared by the GM page (sheets.js: buttons, pinning, practice) and the player reference |
| `src/sheetfrom.js` | cleanSheet, talentSpecial and WEAPONS: a builder character made ready for the sheets. GM page and player reference |
| `src/reference.js` | The player reference page (dist/reference.html): guides and glossary added to the rules, My character from a builder code, the phone's frame without the table's parts |
| `src/lifepath.js` | Builder only, no DOM: makeLifepath(LP, SPECIES) gives derive(draft, camp), limits, species bonuses. builder.js wraps it with its own draft |
| `src/terms.js` | GM and player pages: the glossary. QUALITY (one wording per weapon quality, used by ship sheets, the Fire dialog and the phone) and the phone's tap-to-explain words (TERMS, termify). Any element with data-tips holding a .termTip shows the explanation for a [data-term] button inside it |
| `src/state.js` | Campaign state, save, pools, dialog and drawer helpers |
| `src/roster.js` | Characters, hits, sheets, scenes, turns, notes panel |
| `src/ships.js` | Starship cards, the damage dialog, the captain's shaken choice, ship editor (the damage maths is shipHit in rules.js) |
| `src/campaign.js` | Campaign settings for the builder (year, species, guide options), the campaign code, and the campaign check on arriving characters. The rules themselves are in rules.js, shared with the builder; the server exposes them at GET /api/campaign |
| `src/stations.js` | Station actions (Reroute Power and Prepare at Tactical among them), breaches and repairs, the warp core breach (coreTurn at round end, coreDlg on the chip, coreAfterRound for the blast) |
| `src/shipfire.js` | Starship combat: Fire dialog, torpedo and system-use Threat, NPC turns, Momentum spends after a hit (the `shot` context serves the roller and phone shots), quality summaries, Persistent damage at round end, phone shots (`state.shots`) and opposed calls, weapon builder. Ships carry `conds` (brace, regain) and `shakenPending` for the captain's choice (ships.js) |
| `src/tracker.js` | Extended task and consequence tracks |
| `src/roller.js` | GM dice roller, scene traits in Difficulty, ship damage as traits (breaches) or a block (destroyed, critical) |
| `src/talentfx.js` | GM and phone: talent reminders in the roll dialog (TALENT_FX, own words, checked against Core pp. 149-165) and their maths |
| `src/attack.js` | Attack flow (uses the roller, then hitDlg); the target's position (atkStance) |
| `src/adventures.js`, `data/adventures.json` | GM: "Prepare from an adventure" (beside Prepare a scene). Makes prepared scenes from a published adventure the owner has (so far the Quickstart's "The Celestial Algorithm"): own-words notes in sc.notes, its NPCs hidden, sc.adv = {a, s, r}. The Scene view's Adventure row opens her own PDF at the scene's pages (viewer.js BOOKS.qs, kept out of rules searches) and records a test as passed or failed, with the running count. The notes are checked with tools/overlap_check.py against the book's text (N = 6), so no book text: the read-aloud passages stay in her PDF |
| (scene notes, End scene) | The Scene view's notes sit near the top for every scene, about four lines with Show all (roster.js noteFit). End scene offers "Next scene, one you prepared" and, in an adventure's test, the result (roster.js endSceneDlg, dlg.endFrom). From three prepared scenes, a single "Prepared (N)" menu replaces their tabs (roster.js PREP_MENU, #prepPick; the owner's choice, 2026-12-03); one or two stay tabs |
| `src/npcrules.js` | GM: batch 6 NPC rules. Menacing as an NPC enters the active scene (npcArrivals, called by save(); c.met), NPC values (npcValueDlg), Fast Recovery (fastRecDlg). The rules are in rules.js (npcRules, npcSpend, fastRecover, socialSeverity, resistStress); the hit dialog's part is roster.js hitGate and applyHit; allies are roster.js crewSide (c.ally) |
| `src/opposed.js` | "Someone resists" (Core pp. 256 to 258), in the GM roller and in Call for a roll (dlg.oppAt says which: rDiff or cDiff). The resister's roll sets the Difficulty (rules.js oppSet); what they rolled is in dlg.opp. Roller: oppBox after a failure. Phone: the call carries res, the result comes back with ok, total and Difficulty, and a failure waits in Incoming (state.oppWins, oppPhoneResult, oppWinAct). Hidden for attacks and ship fire |
| `src/positions.js` | GM: positions in a fight (Position dialog, chips, Guard roll, Aim note), Rest, Recover Stress after a roll (GM and from a phone: playerRecover). Rules in rules.js (stanceOf, attackStance, aimReroll, guardEnds, repTask, RECOVER, REST, EXTRA_MAJOR, directCost) |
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
- **Data audited against the books:** every data file, through the four accuracy phases (docs/accuracy-phase1.md to -phase4.md): the rules text (Phase 1), talents, species and the Lifepath (Phase 3), NPCs, NPC ships and ship building (Phase 4).

## Working agreement (so the work can be reviewed later)
- **Token efficiency (agreed 2026-12-01):**
  - Subagents: your judgment (the owner, 2026-12-01). See "Guidance from the owner" below.
  - One publish per batch of work. Progress: a short update as each piece of a batch lands (the owner, 2026-12-02: she likes the insight; this replaces "one progress message per batch").
  - Stay in one chat across batches; start a fresh one only when the chat gets long (the owner, 2026-12-02: bringing a new chat up to speed is a pain). With GitHub, a fresh chat needs no uploads.
  - Run single test parts while building, and the full suite once per batch.
  - Read only the lines you need.
- **Careful-handoff rule:** before a chat ends, everything it learned goes here or in CHANGELOG.md. That includes rulings, approximations and work in progress. Nothing should live only in the chat.
- The project is a git repository. The baseline tag is `baseline-nov13`. **Commit after every task** with a plain message; do not rewrite history or move the tag.
- After every task, add an entry to `CHANGELOG.md` (format is at the top of that file).
- Before calling a task done: `python3 tools/run.py full --build` must print ALL OK. New rules maths goes in rules.js (or lifepath.js) with a check in rules_test.js; the screens only call it. Do not edit the tests to make them pass; if a test is wrong, say so in the changelog.
- A reviewer will follow `REVIEW.md`.

## Guidance from the owner (2026-12-01)
Folded in from the review doc "STA 2e GM Screen: my understanding, for review". It replaces the old rule "No agents unless she asks". That rule was a mistake: a talk about saving tokens was turned into a ban. The owner's words: she doesn't know when subagents are best, so **it's your judgment**.

### The spirit of the project
- **Purpose:** help Piper run STA 2e at her table with less page-flipping. The app does the bookkeeping (Momentum, Threat, Stress, ships, turns), and players roll on their phones.
- **The books are the authority.** Own words, page numbers, 2e only. Where the book is unclear, make a ruling, label it as a ruling, and let her decide. Her words (2026-12-01): "everything should be in line with the books". Known approximations (see Rulings below) are candidates to bring in line.
- **General, not tuned to her table:** any crew, ship, era or adventure. Her table is the test case, not the spec.
- **Teach while playing:** step-by-step sheets, practice, plain words. She is learning to GM.
- **She owns the decisions.** Claude is project manager, designer and developer, and brings her options with their risks and costs. Say plainly what's untested.
- **Don't break the table.** Full tests before shipping. Players never see GM data. Ship when it's ready: no deadlines around the game (the owner loosened the old Friday cut-off on 2026-12-02); just say plainly when a change is big. Rank work by importance, not by the game's date.
- **Short and clear,** in the app and in chat (ADHD-friendly).

### Estimates vs actual (owner, 12-11: "pretty unreliable")
Estimate from what takes the time: full test runs (about 7 min each) and screenshot-and-fix rounds (about 3 min
each), not "developer hours". Log each job here, estimate then actual, so the numbers calibrate.
| Job | Estimate | Actual |
|---|---|---|
| Roll redesign, GM (12-10) | 3 to 4 h | about 40 min |
| Phone roll (12-10) | 1.5 to 2 h | about 30 min |
| Determination re-roll fix | 20 min | about 10 min |
| Perfect Opportunity fix | 15 min | about 30 min |
| LCARS look in the kit and app (12-11) | 45 min | 16 min |
| Attack and hit, LCARS and Trek words (12-11) | 1 to 1.5 h | 34 min |
| Frame extras: Red Alert, ranks, PADD, stardate (12-11) | 45 min | about 30 min, plus 20 min table run and fixes |

### The design review (2026-12-10, three seats from 12-11)
On anything with a screen, run the review in DESIGN.md ("Design review: three seats": the designer, the GM at the
table, a player; plus the book check, table questions to Piper, and a table run after building) before showing a
mockup and before building it.

### When to use subagents (your judgment)
Use one when it's clearly worth it:
- **An independent check,** where you'd be marking your own work: a data audit against the books, or a rules check of a new feature before a session.
- **A playtest:** a fresh agent plays the GM or a player through the screens (tools/playtest/README.md).
- **A big reading job** that would flood this chat's context, such as 80 species. An agent can keep it out of the main chat, which is cheaper in the long run.
- **Work that can run in the background** while you build something else.

Skip it when:
- the job needs this chat's context (design decisions, code conventions), because an agent starts cold and has to rebuild it;
- the check is small (a few pages): do it yourself;
- each finding shapes the next step.

How to keep agents cheap and safe:
- Give each a tight brief: the files, the page ranges, read-only or not, and the output file and format.
- Have them **write findings to a file as they go**. The four checkers on 2026-11-27 were cut off by the weekly limit and lost everything.
- Prefer one or two at a time, in batches; never more than 4.
- For mechanical comparisons, consider a cheaper model, and spot-check what it finds. The original data was extracted by a smaller model, which is why it needs auditing.
- **Before anything big** (several agents, or a wide audit), tell her the rough cost in plain words and ask. She is on a weekly limit. Her game runs on Sunday evenings.

### Player reference (2026-12-01)
- dist/reference.html, built from the template like the phone page (build.py), with src/reference.js. Published as its own artifact: slug 8a2cac54-6af2-4d68-aa89-7abd1652acc2 (private until the owner shares it). The owner shares it with players herself, and decides whether the GM page goes back to private (it holds the NPC library, including the Quickstart's).
- Keep it free of GM data: smoke.py checks the built file for NPC and GM sections and Quickstart names.

### Next tasks, in order
1. Fix whatever her first session turns up. Ask her after it.
2. Her open decision: Q6 (the hosted GM page is public; it holds the NPC library). Hers to change on claude.ai; she asked (2026-12-02) not to be reminded. Settled, checked in the code 2026-12-02: Q2, the end-of-mission walk is ticked by default and a stopped walk waits in Incoming (state.devPending); Q3, challenged values stay crossed out until rewritten; Q7, an arc counts once the chain is long enough (Rulings below).
3. The build plan, agreed with the owner 2026-12-02. Each batch built, fully tested and published once; batches may follow each other in the same chat (the owner, 2026-12-02). Her decisions:
   - Threat and initiative talents (Gut Feeling, Constantly Watching, Quick to Action, Decisive Leadership, Close-Knit Crew, No Hesitation, Romulan Paranoia): REMINDERS shown at the right moment, not automated.
   - Abundant Personnel (p. 196; her Galaxy): BUILD, as an option in the new supporting character dialog.
   - Older features, all four wanted: the crew's ship on the player reference; call back from the phone (p. 167); Reputation on the official sheet artwork; NPC names hidden in players' logs (low priority).
   - Rules applied by hand today, all four groups to build: Stress recovery (p. 278) and Guard, Aim, Prone, Reach (pp. 286 to 289); a second major action, an extra minor action and Direct (pp. 289, 298); warp core breach rolls, Reroute Power, shield breakthrough marks (pp. 185, 308, 311); NPC special rules (Menacing, Resilient and others, pp. 350 to 352), gear (forcefields, heavy weapons' Escalation, pp. 239 to 245) and social-conflict Stress (pp. 280 to 283).
   The batches, in order (the "bigger pieces" in docs/core-coverage.md wait until she asks):
   1. DONE 2026-12-02: docs/core-coverage.md "Priorities" refreshed. Each item is marked DONE or OPEN with its batch. The owner then added the open items that had no batch (2026-12-02): item 7 and Supervisor to batch 4, the ship talents and Prepare to batch 3, Faith of the Heart to batch 2. The other species abilities wait until someone plays one.
   2. DONE 2026-12-02 (CHANGELOG "Batch 2"). Roller and phone: Reputation in place of a department (p. 169); Guard, Aim, Prone, Reach; Stress recovery; extra actions and Direct; the Threat and initiative talent reminders; a Faith of the Heart reminder (Human, p. 107). Untested on a real phone, like everything else.
   3. DONE 2026-12-02 (CHANGELOG "Batch 3"). Ship combat: warp core breach, Reroute Power, shield breakthroughs; the five ship talents whose roll the app has (Improved Shield Recharge, Improved Power Systems, Improved Damage Control, Backup EPS Conduits, Improved Warp Drive, pp. 223 and 224) and Tactical's Prepare (p. 305).
   4. DONE 2026-12-02 (CHANGELOG "Batch 4"). Characters and builder: mixed heritage (p. 99); Abundant Personnel; Reputation on the sheet artwork; the Expert role's extra value in Creation in Play; the builder's talent limits (core-coverage item 7: Bold and Cautious per department, Augmented Ability per attribute, Personal Effects several times, Former Initiate not with Joined); Supervisor's +1 Crew Support (p. 157, doubled with Abundant Personnel).
   5. DONE 2026-12-02 (CHANGELOG "Batch 5"). Player side: call back from the phone; the crew's ship on the player reference; NPC names hidden in logs.
   6. DONE 2026-12-02 (CHANGELOG "Batch 6"). Leftovers: NPC special rules (Menacing, Initiative X, Massive, Immune to Pain, Resilient, Fast Recovery, Invulnerable, Extraordinary), NPC values, Escalation options, allies; gear (forcefield, one hand, Escalation as obtained); resisting a request with Stress. All three rulings (forcefield, Menacing while hidden, allies' turns) are settled, 2026-12-03; see Rulings.
   Whatever her first session (Sunday 2026-12-13) turns up goes to the top. Jem'Hadar and Borg extras only if someone plays one. No more helper agents needed: the reading-heavy checks are done.
4. **What's left, as of 2026-12-03** (the one list; the owner asked for it here after a new chat couldn't find it). Everything below is optional and hers to pick; ask her what's next. Don't invent features beyond this list. The build plan, batches 1 to 6, the data audit (all four accuracy phases) and the rulings are all done.
   - **State on 2026-12-10 (read this bullet first).** A REDESIGN is under way, and new features wait until its step 4.
     See CHANGELOG "Redesign", docs/design-critique.md and docs/gm-actions-ranked.md.
     - Steps 1 and 2 are done. She chose a docked action panel; the canvas is
       https://claude.ai/artifact/ALugPeNZQHyjsAWqi94EaC.
     - Step 3 is done. The parts kit is https://claude.ai/artifact/EXSjhj4BrdkApWsDwo6qBD, with its source in design/kit/.
       It has 14 parts, among them ColumnStrip for the Rules view. build.py puts it in every page with a k- prefix. The
       typefaces are built in, and DESIGN.md rules 11 to 16 apply. design_test lists rule 12's dropdowns as KIT TO DO.
     - Step 4 is under way (each piece: mockup, the designer's review, her OK, build). Done: the docked action panel,
       tiles for short dropdowns, and the roll (mockups E1 to E4 on the canvas; CHANGELOG 2026-12-11). Also the phone's
       roll (mockups F1 to F4). Next: attack and hit in the panel, the column strip in the Rules view, the old
       colours moved to the kit tokens, then the board. Then step 5: move the rest over.
     - After that, the big build: the book read's content, the sheet's F/G decisions, the cloak feature (answers 7 to
       9), bridge stations (answer 5), optional rules as switches, the gear list.
     - The bug-fix batch is DONE and published.
     - Every feature works with Help and Real dice, and from the GM screen for players without phones.
   - **Next up (the owner, 2026-12-03): talent coverage, in batches.** Recount the text-only talents first (docs/core-coverage.md "Reference" rows against talentfx.js TALENT_FX), then add the most common Core ones as tick boxes, the same way as today (people decide; the app never applies a talent on its own). Own words, each read in full in the book. Commit after each talent group; stop a batch early if usage runs low.
     - Recount DONE 2026-12-04 (script, not the coverage rows): 100 of 163 Core talents in TALENT_FX; of the other 63, about 16 are handled elsewhere. Group 1 DONE 2026-12-04 (CHANGELOG): the six General talents. Group 2 (Engineering) and Reroute Power DONE 2026-12-04; GM page republished and the local zip rebuilt after a full suite (ALL OK).
     - Group 3 (Command) DONE 2026-12-04, except Call to Action (no characters' Prepare minor action to hook into), Multi-Discipline (a second role in the builder) and Precautions on a ship's Breach. Group 4 (Conn) DONE 2026-12-04 except Inertia (no zones) (CHANGELOG). Group 5 (Security) DONE 2026-12-04. Groups 4 and 5 published with the zip after a full suite. Groups 6 (Science), 7 (Medicine) and 8 (species, except That Wasn't Me) DONE 2026-12-04, published with the zip after a full suite. Bedside Manner and Triage: listed as partly done from a code search only; check them. Still text only, by group: Group 9 (esoteric) DONE 2026-12-04.
     - **Talent coverage: DONE 2026-12-04** (CHANGELOG "the checks and the last builds"). Left: Multi-Discipline (a second role in the builder, when someone takes it) and Inertia (needs zones, a bigger piece). Sourcebook species talents stay parked until someone plays that species. Verify each in the code before building: a talent may be handled outside talentfx.js.
   - **First: whatever Sunday's session (2026-12-13) turns up.** Still untested: Windows, real phones, several players at once, a real model call.
   - **Owner's usage (2026-12-03):** weekly limit resets Tuesday 6pm; spare usage does not carry over, so use what is left before the reset on small, committed-as-you-go work.
   - **Small items: DONE 2026-12-03** (CHANGELOG "The small rules"): the mission title, the creature rules with a mechanic (the rest stay text, listed there).
   - **Bigger pieces, her call** (docs/core-coverage.md items 19 to 23): zones, positions and a map (pp. 284, 295); GM challenges, i.e. gated challenges, breakthroughs and setbacks, a hazard cost calculator, the environment's turn (pp. 327 to 333); character extras, i.e. supporting characters nobody plays (pp. 144, 145) and role benefits in the dialogs (pp. 135 to 139); starship extras, i.e. Captain's Yacht and Attack Fighter (p. 235), saucer separation (DONE 2026-12-03, stations.js, CHANGELOG; in the Emergency manoeuvres box with the ram and abandon ship, the owner's choice: rare moments, not everyday actions), silent running (p. 219, a normal action if built), landing gear, grappler, silent running, small craft in use (the best fit for her Galaxy-class campaign); own-words tables, i.e. treknobabble and medical-babble (pp. 266, 267) and the attribute and department pairs (pp. 91, 92).
   - **Undecided ideas, her call:**
     - **Automatic talent detection** (her name for it). Today the roll dialog lists the roller's talents that match the attribute, department or focus as tick boxes, with the maths done once ticked (talentfx.js TALENT_FX; people decide, the app never applies a talent on its own). Undecided: the app working out by itself when a talent applies. A 2026-11-27 chat advised against full automation (most talents trigger on the story, and a wrong number goes unnoticed) and built the reminders instead; ask her what she wants before building. Talents that still show only as text: about 60 Core character talents and about 30 of the 53 ship talents (status Reference in docs/core-coverage.md, counts as of 2026-12-01, so recount), plus the Sourcebook ones parked until someone plays that species.
     - **Gear inventories.**
   - **Coverage refresh DONE 2026-12-04** (CHANGELOG): 24 Missing, 0 Differs left in docs/core-coverage.md. Small rules after it: Tellarite Sturdy and Advanced Transporters DONE (published 2026-12-08); Advanced Sensor Suites DONE 2026-12-08 (the owner chose the second die; CHANGELOG). Species name lists: book text, so not copied; the owner is choosing between a page button and our own version (CHANGELOG 2026-12-08). The 194 "text by decision" rows: ALL DECIDED with her on 2026-12-09; the sheet's note column is the decision list (CHANGELOG 2026-12-09: standards, rulings, later projects). Next: a fresh, independent check of every decision against the book and the code, then the build. Reference rows sorted and checked 2026-12-04 (two Sonnet helpers; spot-checked by the lead): docs/reference-sort.md (A nothing to do 196, B could do 177, C unsure 28) and docs/reference-check.md (the B and C rows against the code: 62 built, 12 partly, 125 not built, 6 C rows are A). Split 2026-12-04 into docs/reference-split.md: 69 built (evidence named) and 194 "text by decision" awaiting the owner's approval (not done until she approves and the 34 copied sentences are reworded). Earlier wording, superseded: nothing more to do = the 196 A rows minus Multi-Discipline (waiting, a second role) plus the 6 = 201, brought to the owner to approve as a batch; several A rows are built already (Saboteur, Fast Recovery, the resister wins, eject the core, abandon ship), which is still nothing more to do. Next: update docs/core-coverage.md's status for the built rows (evidence in reference-check.md), then the owner decides the 125 not built (by size: 48 tick box or tracked, 20 reminders, 17 moderate, 25 need zones or gear, 15 ship talents unsized) and the 12 partly. Extra minor action: a 1-Momentum spend in the spend list, no per-turn counter (reference-check says No).
   - **Small gaps never put on any list** (found 2026-12-03 in docs/core-coverage.md's tables, still Missing): Augment and Cyborg traits (p. 114); cybernetics as gear (p. 245); several identical items, Opportunity per item and Escalation once (p. 240; Escalation once per kind is done, c.drawn); the Orion multi-key as a bludgeon (p. 247); variable time limits (p. 270); pastimes (p. 143); the other mission profiles a spaceframe suggests (pp. 197 to 211). Ask her before building any.
   - **Only if someone plays one:** the other species abilities; Jem'Hadar and Borg extras.
   - **Found by a review on 2026-12-04, on no list until then** (from docs/core-coverage.md's partly automated rows, the phase reports' leftovers and a copied-text scan; rows date from 2026-12-01, so verify each in the code and the whole book before building):
     - **Rule 1, own words:** 34 rule sentences in data/species_a.json, species_b.json and talents.json match the books word for word for 12 to 22 words (3 added on 2026-12-02, the rest older). Reword them. Stat-block lists, names and NPC value phrases also match, as data must.
     - **General opposed tasks** (p. 256): DONE 2026-12-03, in the GM roller and in Call for a roll on a phone (opposed.js, CHANGELOG).
     - **Service records in play** (pp. 216 and 217, Phase 4's leftovers): the Prototype's Experimental Vessel (the ship's assist die complicates on 18 to 20), Legendary, Hope Ship and Survivor of X; and the Starfleet Officer's GM note. PARKED 2026-12-03 by the owner: her Enterprise-D has no service record yet. Build the one she picks, when she picks one.
     - **Talents gained in play: DONE 2026-12-03** (CHANGELOG): requirements flagged, not blocked (rules.js talentReq, shared with the builder); Tough's +2 Stress worked out for main characters.
     - **Smaller, by hand today: DONE 2026-12-03** (CHANGELOG "The small rules"): Special Technique, Reveal's +2, breaking free of a tractor beam, Crew Support after a change of ship, the Cadet rank; NPC leftover Momentum was already there.
   - **Dropped by her (2026-12-03):** one-tap rolls from adventure notes (her own adventures would never have them). **Done 2026-12-03:** adventure notes and page buttons (no book text: she asked for direct quotes and was told no), notes on top, starting a prepared scene from End scene, a test's result, the Prepared menu, and the three batch 6 rulings.

## Task queue, in suggested order (tidied 2026-11-26)
Done and recorded in CHANGELOG.md, no longer listed here: the redesign and fresh layout, step-by-step sheets, the book-completeness items 1 to 4 (ship damage in rolls, small craft, ships elsewhere, talent reminders), talents with a choice and talents held by others, the melee defence, the Ship builder rules, and spaceframes, ship talents and weapon tables (the old task 12; a 2364 Galaxy build was checked against Core pp. 192 to 231).

The owner's table (Sunday evenings, first session 2026-12-13; moved from 2026-12-06 by the owner on 2026-12-03): the Enterprise-D (Galaxy class) in 2364, running "The Celestial Algorithm" (Quickstart Guide). Players are a Saurian, a Klingon, a Vulcan and an android. Prep doc: "The Celestial Algorithm on the Enterprise-D: GM prep" (a Docs artifact).

### Order of work (agreed with the owner 2026-12-01)
The owner's standard: everything built for the Core rules rests on the official rules with no mistakes, and every own-words summary is as accurate as the rule it restates (no dropped condition, number or exception). Where the book is unclear or contradicts itself, read the whole passage and the pages it points to, then bring her both readings.
1. Before her first session (Sunday 2026-12-13, evening; the game runs every Sunday evening, corrected by the owner 2026-12-02): Phase 1 of the accuracy check, DONE. The owner chose to SKIP the trial run (2026-12-02): Windows, real phones and the network are untested going into the session, so ask first about setup problems. Setup problems to ask about: Node.js, firewall, Wi-Fi set to Private, campaign.json location (README.txt covers them). The old rule "risky things ship by Friday, nothing on a Sunday" was loosened by the owner on 2026-12-02: ship when ready and fully tested. Fallback she was given: the GM screen alone, real dice, the player page for rules. Glancing Impact: ruled, confirmed and built (Rulings below).
2. After the session: fix what it turns up.
3. Accuracy check phases 2 to 4, each followed by that area's fixes from the list below. Phase 2: the rules code. Phase 3: talents, species, builder, development. Phase 4: NPCs, ships, creatures, spaceframes and species numbers, and homemade NPCs against the NPC rules (this replaces the paused data audit, item 10). Method: docs/accuracy-brief.md; results in docs/accuracy-*.md. Phase 1 (the rules text) DONE 2026-12-01: docs/accuracy-phase1.md. Phase 2 (the rules code) DONE 2026-12-02, before the first session at the owner's request: docs/accuracy-phase2.md (55 rules, 12 fixes; what's left is listed there). Phase 3 (talents, species, builder, development) DONE 2026-12-02 at the owner's request: docs/accuracy-phase3.md (69 rows; fixes and what's left listed there). The Species Sourcebook was then checked the same day (area E: two Sonnet checkers, every finding verified by the lead). Phase 4 (NPCs, NPC ships, the NPC rules for homemade NPCs and the maker, ship building) DONE 2026-12-02: docs/accuracy-phase4.md (one Sonnet checker for the stat blocks; NPC rules and ship code by the lead, with scripts). All four phases are done. That build list was then done in batches 2 to 6 (Next tasks, item 3); Jem'Hadar and Borg extras wait until someone plays one. Lesson from it: verify every finding with a whole-book search (/tmp/sta/raw/whole-book.txt, made with pdftotext -raw); both rejected findings came from reading only the cited page.
4. New features once the rules under them are checked (items 1 to 6 below).
5. The owner's call, any time: the undecided features and the "bigger pieces" in docs/core-coverage.md.

### To do for feature completion (one list, 2026-12-01)
**Start with docs/core-coverage.md** (the Core Rulebook check, 2026-12-01: 1,157 rules, each marked Automated, Tracked, Reminder, Reference, Missing or Differs). Its "Priorities" section is the to-do list for rules, refreshed 2026-12-02: each item says DONE or OPEN and its build batch, with a by-batch list on top. The items below are the ones that check didn't produce. Item 8 here is priority 12 there.

Features to build (none touch the table server unless noted):
1. DONE 2026-12-02 (batch 5): **Our ship on the player reference.** Players can look up their ship's class, but not the crew's ship as the GM screen tracks it (mission profile, talents, damage). Needs a ship code exported from the GM screen, read by the reference page like the character code. About an hour. Asked for 2026-12-01.
2. DONE 2026-12-02 (batch 5): **A call back from the phone.** The book says the player decides (p. 167); today the GM does it from the value dialog. Touches player.js.
3. DONE 2026-12-02 (batch 4): **Reputation on the official sheet artwork** (the builder), the box at x 488, y 163.
4. DONE 2026-12-02 (Phase 3): Status from Acclaim or Reprimands can add a trait, remove one, or (commanding officer) go to the ship (develop.js).
5. DONE 2026-12-02 (batch 5): **Personal log text through the veil:** an NPC name the GM types into a log entry isn't hidden from that player. Low priority.
6. DONE 2026-12-03: the Starting a mission sheet names the mission (sheets.js ACTS.mtitle).

In line with the books (the owner's rule):
7. DONE 2026-12-02: Evasive Action, Defensive Fire, Attack Pattern and Modulate Shields last until the taker's next turn (stations.js condsTurnStart).
8. **Talents left to the GM, which the app could do** (checked 2026-12-01; three of the four affect the owner's players):
    - Brak'lul (Klingon, p. 108): DONE 2026-12-02 as a note beside Defeated and Dying (sheet, GM card, phone; sheetview.js brakNote). Not in the roller: "ally" rows leave out Defeated characters, and the server sends no talents for them.
    - Mental Discipline and Kolinahr (Vulcan, pp. 113 and 154) and Superior Metabolism (Saurian, Species Sourcebook p. 102): DONE 2026-12-02. "Resist an emotion" (2 Stress, 1 with Kolinahr) and "Shrug off a toxin" (the GM picks 1 to 5 on the card, the player 1 to 3 on the phone) on the GM card and the phone; hidden while Fatigued (no more Stress, p. 278); past the maximum the track fills and the log names the complication (p. 277). The phone sends action "shrug" (boot.js applyAction, play.js shrugApply; the rule is rules.js SHRUG and shrugStress). A Fatigued Vulcan's sheet, card and phone say emotional traits are +1 Potency (not with Kolinahr). Other species with Stress shrug-offs (Tellarite Sturdy, Lurian, Borg Cortical Node) could join SHRUG in a line each; not done.
    - The Ushaan (p. 151) when defending: DONE 2026-12-02, only the ticked dice are re-rolled (attack.js).
    - Already done 2026-11-27 (an older CHANGELOG note still lists them as missing): Warrior's Spirit and The Ushaan when defending, talents that help someone else, Hands-On Pilot's drawback for other pilots.

Not decided: the owner's call (see the line under Rulings): auto-detecting talents (partly there), gear inventories, ship positions on a map. (Adventure text: BUILT 2026-12-03 as own-words notes and page buttons, adventures.js; the owner asked for direct quotes and was told no, as book text.)

Not features, but needed before calling it done:
9. **Fix whatever the first real session turns up.** Ask the owner after it (Sunday 2026-12-13, evening).
10. **Data audit: DONE through the accuracy checks (Phase 4 closed it on 2026-12-02).** The old note, kept for history: Checked: roll-affecting talents (Core pp. 149 to 165), the Galaxy build, the four players' species, the Quickstart NPCs. Unchecked: the other 27 book NPCs and 13 NPC ships (Core pp. 353 to 370, 233 and 234), the other 14 spaceframes, mission profiles and ship talents (pp. 180 to 231), and whether the 101 homemade NPCs follow the NPC rules. Four checker agents were started on 2026-11-27 and cut off by the weekly usage limit with no reports written. Don't restart them without asking her. (The Benzite lead was confirmed and fixed in Phase 3.)
11. **Real hardware:** never tried on real phones, on Windows, with several players at once, or with a real model call; the player reference never tried in Claude's viewer on a phone.

Character development is done (2026-12-02, CHANGELOG). Rank changes from Acclaim and Reprimands only go in the log: there's no rank ladder, so rank stays free text (nothing more planned).

### Character development (done 2026-12-02)
- src/develop.js: the walk lives in `dlg.dev` with `dlg.keep` (Escape ignored) and `dlg.onClose`. devStart moves each character's vuses and cb into the walk (`d.notes`), so the next mission starts clean. Stop or a close saves the rest in `state.devPending`, shown in Incoming (Continue or Drop); finishing or skipping clears it. One waiting walk at a time: End the mission warns while one waits. `devRelease()` must run before opening the next dialog, or the session dialog inherits the guard.
- Character fields: plog (log entries: id, title, text, uses, rewrote, ms = entry called back to, cbv, arc, arcDone, changes), vuses (this adventure's uses), cb (this adventure's call back), awards, reprimands, rep (missing = 3), arcs, msUp. Ships: arcUp.

### Before calling anything a conflict, a ruling or a fix (2026-12-01)
Read the whole section, its boxes and sidebars, and the pages it points to: never a grep hit or one sentence. Before bringing the owner any ruling, search the whole book for every mention: on 2026-12-01 two "rulings" (supporting characters' Stress, Glancing Impact) were settled by passages elsewhere in the book. Three errors on 2026-12-01 came from partial reads: "the book contradicts itself" on ship damage (pp. 311 and 348 describe different events: a system destroyed, then the ship defeated); Reprimands posed as unclear (the box beside the step settles it); a gap list built from an older CHANGELOG note that later entries had closed. docs/core-coverage.md was written by checkers who read quickly: verify each Missing or Differs row this way before building it. Read the book in reading order: `pdftotext -raw -f N -l N book.pdf -` (PDF page = book page + 4). The `-layout` text the checkers used interleaves the two columns.

### Rulings and approximations to keep (decided in chat)
- **Glancing Impact** (p. 158), the owner's ruling 2026-12-01, confirmed by a whole-book reading: the talents next to it say "attempt" (Efficient Evasion) and "use" (Precise Evasion) Evasive Action where they mean taking it, and the book's Defiant example has the pilot "win" the opposed task. So "succeed at" means winning: the +2 Resistance comes only after the pilot wins an opposed Evasive Action roll, and lasts until the start of the pilot's next turn. BUILT 2026-12-02 (rules.js glanceOn; the win is recorded in shipfire.js shipHitBox).
- **Ship damage** (pp. 311 and 348), agreed with the owner 2026-12-01: no conflict. p. 311: a system is destroyed at breaches of half the Scale or more (all ships; rules.js does this). p. 348: an NPC ship is defeated when one system goes past half (one breach after it was destroyed) or total breaches exceed the Scale. BUILT 2026-12-02 (rules.js npcShipBeaten, in shipHit).
- **Reprimands from a failed Reputation roll** (pp. 174 and 175), agreed 2026-12-01: every die in the complication range adds one (the box beside the step: complications cause Reprimands; leftovers widen the range). The app does this already.
- **Untapped Potential** (pp. 127 and 132), the owner's ruling 2026-12-01: only the ceiling drops (attributes 11, departments 4); several may sit at the ceiling. BUILT 2026-12-02 (lifepath.js limits, builder.js, charcode.js, inplay.js). An arc also stops at 11 and 4 for them (rules.js devChange).
- **Station effects that last "until your next turn"** (Evasive Action, Defensive Fire, Attack Pattern, Modulate Shields; pp. 302 to 305): BUILT 2026-12-02. They end as the taker's next turn starts (a station action) or, failing that, ends (crewActed, turnDone); an NPC ship's at its next turn; on a players' ship with no one named, at the round's end (the old approximation, kept so nothing lingers). Ruling: the end of the taker's next turn stands in for its start when they take no station action, so an effect can last through their own turn.
- **Ramming** doesn't need Reserve Power. On p. 302 that rule belongs to Warp (reread in full 2026-12-01: right).
- **Strafing Run** (p. 159): the free Keep the Initiative is offered only right after the helm's own Attack Pattern turn. The re-roll lasts one turn. Reread 2026-12-01: right. The talent says "succeed at the Attack Pattern task", but Attack Pattern has no task in 2e, so it means taking the action.
- **Efficient Evasion** (p. 158): "in a row" means Evasive Action in consecutive rounds. Reread 2026-12-01: right. The app remembers the ship's last Evasive Action, not the pilot's: a change of pilot could count wrongly (rare).
- **Brak'lul's re-roll** is a note beside Defeated and Dying, not a roller row.
- **Focuses at creation** (pp. 132 and 143): six plus any a species ability, talent or role grants; a focus gained "for the rest of" an adventure or session doesn't count (rules.js extraFocuses reads the texts). Roles aren't on the GM page, so charcode.js uses ROLE_FOCUSES for the Ship's Doctor.
- **Supporting characters trained by milestones:** their species ability (marked `ability: true` on new ones, known by name on old ones) isn't one of their four talents (rules.js supTalents).
- **Character arcs:** an arc counts as soon as the chain is long enough, whatever change the player takes (p. 169, the owner's rule: in line with the books). An entry that completed an arc (arcDone) starts the next chain: the book doesn't say, so this is a ruling.
- **Supporting characters trained by milestones:** up to 12 and 5 (the book gives no maximum).
- **Saurian claws:** the Species Sourcebook p. 102 confirms an unarmed strike can be Stun or Deadly.
- **Reputation in place of a department** (p. 169): the book says only "to create your target number". Ruling (batch 2): Reputation stands in for the department everywhere in the task, so with a focus dice at or under it count twice. Confirmed by the owner 2026-12-02.
- **Guard** (p. 289): lasts "until the start of your next turn". Ruling, as for the station effects: it ends when the guarded character starts (a roll for them) or finishes a turn in a later round; an ally guarded before their turn this round loses it at that turn.
- **Prone and range** (p. 288): the app has no zones, so the Attack dialog asks "From Medium range or further" when the target is prone (ticked to start with). Prone in cover's +1 Protection applies to ranged attacks made opposed for cover.
- **Opposed attacks and positions** (p. 256): Guard, prone and Reach change the attacker's final Difficulty on top of the defender's successes ("adjust the final Difficulty up or down as normal").
- **Quick to Action and Decisive Leadership:** the owner chose reminders; the app shows them as a "Keep the initiative: free" button beside the paid ones (my call, batch 2). Decisive Leadership once a round (scene.decisive). The owner chose to keep the button (2026-12-02).
- **Prepare at Tactical** (p. 305): shields count as raised and weapons as armed until someone takes Prepare (batch 3 ruling). Lowered shields stay lowered into the next scene (their maximum is 0, p. 305). Rerouted power not used by the scene's end is gone (Reserve Power is a scene's, p. 185).
- **Shield marks** (pp. 185, 308, 309): drawn where "below half" and "below a quarter" begin, the damage rule the app has always used; for an even maximum the book's breakthrough points (rounded up) are one cell earlier. Not raised with the owner as a ruling: the damage rule is explicit.
- **Former Initiate and Joined** (p. 154): the book says Former Initiate can't be taken with Joined; the builder also stops Joined after Former Initiate (batch 4 ruling).
- **Mixed heritage** (p. 99): the second species is kept as `heritage` on the sheet and the GM's character; only the builder uses it for talent requirements (the GM screen's development dialog doesn't check species requirements anyway).
- **Personal forcefield** (p. 245), batch 6 ruling, SETTLED 2026-12-03: the owner chose reading A, as built. The book ties the sacrifice to avoiding an Injury and says the Injury turns to Stun, which only matters if the Injury lands. Read as used instead of avoiding: a Deadly Injury becomes Stun (Defeated, not Dying), no Stress or Threat, and the field burns out. Offered only for Deadly hits. The other reading (sacrificed while avoiding with Stress) changes nothing the app tracks. One button in roster.js hitDlg (data-h="ff").
- **Menacing** (p. 352): SETTLED 2026-12-03 by the owner: a hidden NPC hasn't entered yet, so its Threat is added when it is revealed in the active scene (npcrules.js npcArrivals skips c.hidden). Each scene it enters counts again, as the book says; hiding and revealing it in the same scene doesn't.
- **Allies** (p. 347): SETTLED 2026-12-03 by the owner. The book's ally rules cover only Momentum and Threat and the turn order (p. 277) is silent, but Modiphius's 2e blog "Example of Play: The Jem'Hadar" counts the NPC-crewed Odyssey's turns on the Federation side, using Momentum. So an ally takes its turns on the players' side (play.js sideOf uses crewSide) and is not among a phone's attack targets (server turns carry ally: true).
- **Resisting a request** (pp. 280 to 282): the book's lie wording mixes Difficulty and severity; read as +1 severity, as the rules entry had it; a Notable NPC's resist shares its once-a-scene avoid (p. 278).
- **Rejoining after saucer separation** (p. 196, 2026-12-03, not yet raised with the owner): the book doesn't say what happens to damage taken while apart; what either section took stays (rules.js sepRejoin).
- **Natural Protection X** (p. 352): Protection becomes at least X, not X more, so a stat block that already counts it isn't doubled (2026-12-03, not raised with the owner).
- **Opposed tasks** (pp. 256 to 258): factors in the resister's favour add 1 each, read from the Chapel example (the text names only factors against them); a tie is a success for the active side (the usual task rule).
- **Advanced Sensor Suites** (p. 219), 2026-12-08, confirmed by the owner 2026-12-09: a patched breach to Sensors doesn't stop the second die (Damage Control, p. 303, ends a patched breach's effects). Other reading: any breach stops it (rules.js sensorSuites).
- **Direct** (p. 289; the book's sentence drops a word: "attempt a single [major action]", as p. 298 says): the GM roller only; a phone player is Directed by the GM setting up the roll. It uses the leader's turn.

Done (see CHANGELOG): the social conflict and starship step-by-step sheets; station actions, breach patches and repairs; the five ship-combat Conn talents; other player characters' talents on the phone; department-only Crew Support; the pinned sheet (board B); the Starting a mission and Determination sheets; scenes prepared ahead.

Not built, and not decided: auto-detecting talents, gear inventories, ship positions on a map. A chat set these aside on 2026-11-26 (commit 26cbad8); the owner never decided them. Ask her before treating any as out of scope.

## Running two test suites at once
phone_test.py, gm_test.py, builder_test.py, privacy_test.py and design_test.py start the table server on fixed ports (8821, 8811, 8831, 8841-8849, 8851, 8853, 8861). run.py runs suites one at a time because they share local/campaign.json. Set PORT_OFFSET (for example PORT_OFFSET=100) to move them, so two copies of the repo can be tested at the same time.

## How the work is organised
Claude is project manager, designer and developer in one session, under the owner's direction. Separate agents are used only for playtest rounds (see tools/playtest/README.md) and the occasional independent check. Mockups only for big new screens or layout changes; everything else is built directly and shown as screenshots. The Batch 2 designs (design-batch2/) were built on 2026-11-20 (CHANGELOG "Batch 2: the design review built"); none are pending.
