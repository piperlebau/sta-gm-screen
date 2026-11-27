# STA 2e GM Screen: handoff

Owner's standing preferences: concise replies, lead with the deliverable, say plainly what is untested, push back when something is wrong, keep token use low. She has ADHD: short lists, no walls of text.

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
- The project is a git repository. The baseline tag is `baseline-nov13`. **Commit after every task** with a plain message; do not rewrite history or move the tag.
- After every task, add an entry to `CHANGELOG.md` (format is at the top of that file).
- Before calling a task done: `python3 tools/run.py full --build` must print ALL OK. New rules maths goes in rules.js (or lifepath.js) with a check in rules_test.js; the screens only call it. Do not edit the tests to make them pass; if a test is wrong, say so in the changelog.
- A reviewer will follow `REVIEW.md`.

## Task queue, in suggested order
**Proposed (2026-11-26): book-completeness gaps, owner said yes to the list.** In suggested order:
1. Breaches and destroyed systems count in rolls and ship assistance.
2. Small craft (Core pp. 232-234): shuttlepod, shuttlecraft, runabout. 0 Resistance, Reroute Power only, +1 Difficulty when a full-size ship attacks them.
3. Ship assistance from a ship in another scene.
4. Talent reminders in the roll dialog. List the roller's talents that match the attribute, department or focus. Each gets a checkbox, and the app does the maths. The GM decides; the app never applies a talent on its own. Caveat: data/talents.json is not audited against the book (see Verified vs not), so check each effect against its page before encoding it.
5. Character development (pp. 166-175): end-of-adventure personal log (prefilled from challenged values), milestones and arcs, Reputation with awards and reprimands.
6. Social conflict step-by-step sheet.
7. Later: repairs as a task (p. 312), station actions that change numbers, starship cheat sheets.

Not doing: auto-detecting talents, adventure text, gear inventories, ship positions on a map. Crew Support is already tracked (support.js); an earlier audit wrongly listed it as missing.
BUILT 2026-11-26: items 1 to 4 (rules.js sysDamage and isSmallCraft, roller.js, push.js, shipfire.js, data/ships.json small craft, src/talentfx.js); see CHANGELOG. Next: 5 to 7 when the owner asks.
**Proposed (2026-11-26): step-by-step cheat sheets.** Mockup canvas "GM screen: step-by-step cheat sheets" (slug fbaf4cd8-a6b5-46b8-bc13-376ff9d95828, source /home/claude/design-sheets/project): A a Step by step tab in Rules (list of 6 sheets, numbered steps with do-it buttons and page refs); B a sheet pinned beside the scene in place of Rolls and notes, tracking the current step; C Practise a hit in a throwaway practice scene. Step text comes from the app's own rule entries (task-roll, attack, injuries, npc-harm, rounds-and-turns). BUILT 2026-11-26: A and C with all six sheets, checked against the book; see CHANGELOG. Next if wanted: B (pin beside the scene), after the owner's next session (about 2026-12-03).

**Next (2026-11-26): fresh look at the GM layout.** The owner's real screen: 2560x1600 at 200% scale = 1280x800 CSS px; a maximized browser leaves about 1280x670. Tests mostly ran at 1504x1003, and DESIGN rule 8 only checked page scroll, so the board is crammed and clips inside panels (walkthrough cut off, folded Roster keeps an empty block, turn chips run off the bar). In Play at 1280x670 the header rows take about 265 px. Mockup published: canvas "GM screen at 1280×670: fresh layout" (slug b1886d75-80d1-4a61-95c0-ed6fb8e4cade, source /home/claude/design-fresh/project). Proposal: one header row (search, pools, Roll, Undo, needs-you count); rail = Scene, Rules, NPCs, Notes, then Start here, Join code, Campaign, Help and Real dice toggles; one main view at a time (Rules sections become tabs); an 'In this scene' column always at the right that merges Turns and Roster (Ready/Acted per character, tap to expand actions) with To-handle cards on top; Prep/Play toggle retired (the rail picks the view); no scene bar; help adds no rows. APPROVED 2026-11-26 with all three recommendations (retire Prep/Play, merge Turns into the roster column, Campaign file inside Campaign). Build order: 1 tests and design check at 1280x670 and 1280x800 (clipping inside panels too); 2 one header row, Help and Real dice to the rail; 3 shorter rail, Rules sections as tabs, one main view; 4 In this scene column; 5 Scene view, scene bar and walkthrough panel removed; 6 independent check, publish, packages. Progress is ticked in CHANGELOG under 'Fresh layout'. Status (2026-11-26): built, independently checked (1 blocker, 8 should-fix fixed; see CHANGELOG), merged to main, published and packaged. Open: the owner's look at the real screen; the real-phone check. The approved LCARS mockup (design-deai/project/LcarsBoard.dc.html) had one header row and six rail items; the build drifted to three rows and twelve.

**Now: the redesign** (spec approved 2026-11-25: https://claude.ai/artifact/HJnLzjnVES6aD1WotECd7d; rules in DESIGN.md). Order: fuller-LCARS mockup (approved), phone (done 2026-11-25, src/phone.css), test regrouping (done), then the GM board (done: 1 Prep/Play/Help/Real dice, 2 dialog design rules, 3 rail names and Revive, 4 Join and Threat complications, 5 Ask to roll, 6 Incoming split and folding, 7 LCARS details (turn caps, Incoming labels, card names); independent review done and its fixes in; frame bars and 1024 layout done 2026-11-26; Prep strip shows whole panels; open: a real-phone check by the owner), then the builder (done 2026-11-25: rating tap, Next to place, used-up department ratings, Send clear of the bars, Lifepath timing, 44 px targets; design_test builder strict); each surface joins the must-pass list with `design_test.py <surface>`. Then a small rules batch (bat'leth escalation p. 326, Human Faith of the Heart, combat carry-over).

Tasks 2-10 were done on 2026-11-13 by Claude Opus 5.5 (see CHANGELOG.md, commits after `baseline-nov13`). Remaining:

| # | Task | Notes | Difficulty |
|---|---|---|---|
| 1 | Fix whatever the first real Windows run turns up | Join address fixed 2026-11-15; wait for the next report | varies |
| 11 | Data audit | Compare NPC, ship, talent, species entries with the books page by page | needs the strongest model available, or the owner |
| 12 | Spaceframes, ship talents, starship weapon tables | Core pp. 192-231; needs reading the book | needs a careful model |

Tasks 11-12 depend on reading rules accurately: do not give them to a small model unchecked.

Round-table tiers 1 and 2 done 2026-11-15. Remaining from it: prep scenes, starship combat (task 12), data audit (task 11). Earlier playtest follow-ups: "Value challenged" button on crew cards (adds Determination, logs it); Directives box in the scene, visible to players; plain-language hints for Resistance and tracker marks; trait hints in the roller.

Smaller follow-ups noted in CHANGELOG.md: ship assist and trait effects in the player roller; ship-to-ship attack flow; Piercing personal weapons; group-challenge rule.

## Running two test suites at once
phone_test.py, gm_test.py, builder_test.py, privacy_test.py and design_test.py start the table server on fixed ports (8821, 8811, 8831, 8841-8846, 8851, 8861). run.py runs suites one at a time because they share local/campaign.json. Set PORT_OFFSET (for example PORT_OFFSET=100) to move them, so two copies of the repo can be tested at the same time.

## How the work is organised
Claude is project manager, designer and developer in one session, under the owner's direction. Separate agents are used only for playtest rounds (see tools/playtest/README.md) and the occasional independent check. Mockups only for big new screens or layout changes; everything else is built directly and shown as screenshots. Pending designs awaiting the owner's decisions: "GM Screen: Batch 2 designs for review" (artifact), source in /home/claude/design-batch2.
