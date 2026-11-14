# STA 2e GM Screen: handoff

Owner's standing preferences: concise replies, lead with the deliverable, say plainly what is untested, push back when something is wrong, keep token use low. She has ADHD: short lists, no walls of text.

## What exists
- **Claude-hosted GM page**: artifact slug `43a6f3c8-fc86-40cb-a516-119bc50cb1e6` (files: index.html, pdf.min.js, pdf.worker.min.js; capabilities `db` owner-only + `sample`).
- **Local table server** (`local/`): Node, no dependencies. GM = loopback address, everyone else = player view. Delivered as `sta-gm-screen-local.zip`. This is the version she intends to use, with an Anthropic API key.

## Build
```
cd /home/claude/gm-screen
python3 build.py data        # writes dist/index.html, local/public/index.html, local/public/player.html
python3 tools/smoke.py       # must print ALL OK before publishing or zipping
python3 tools/privacy_test.py  # must print PRIVACY OK
python3 tools/feature_test.py  # checks for features added after the baseline; must print FEATURES OK
```
Package: copy `local/{server.js,start.bat,README.txt,config.json,public}` into `sta-gm-screen/` and zip. Never include `campaign.json`.

## Layout
| Path | Purpose |
|---|---|
| `src/template.html` | HTML, CSS, and core script (sections, search, detail drawer). `/*DATA*/[]` and `/*APP*/` are filled by the build. |
| `src/state.js` | Campaign state, save, pools, dialog and drawer helpers |
| `src/roster.js` | Characters, hits, sheets, scenes, turns, notes panel |
| `src/ships.js` | Starship cards, damage, ship editor |
| `src/tracker.js` | Extended task and consequence tracks |
| `src/roller.js` | GM dice roller, scene traits in Difficulty |
| `src/attack.js` | Attack flow (uses the roller, then hitDlg) |
| `src/viewer.js` | PDF viewer (user's own file, IndexedDB), text index, book setup |
| `src/backup.js` | Campaign export and import |
| `src/log.js` | Roll log |
| `src/join.js`, `vendor/qrcode.js` | Join code for players (QR library is MIT, inlined) |
| `src/gen.js`, `src/ask.js` | NPC generator; rules questions (GM and player) |
| `src/boot.js` | Startup, Claude `db` sync, local-server mode, player actions |
| `src/player.js` | Player page app (separate build target) |
| `data/*.json` | Rule entries, NPCs, ships, species, talents |
| `local/server.js` | Table server: state, SSE, actions, model proxy |
| `tools/overlap.py` | Flags sentences too close to the books' wording (needs `/tmp/sta` text, may be gone) |

## Rules that must not be broken
1. **No book text in shipped files.** Entries are own-words summaries with page numbers. The PDFs are loaded by the user into her browser only. Never embed, host, or preload them or their extracted text.
2. **Players never receive GM data.** `publicView()` in server.js and `playerAnswer()` in ask.js are the gates. Player questions read Core Rulebook pages up to 314 only.
3. **2e only.** No Challenge Dice. The uploaded GM screen PDF is 1st edition and was used for layout ideas only.
4. **Design**: hybrid D (dark navy, Antonio headings, Public Sans body, apricot/sky/lilac strips, banded tables). No emoji, no gradient cards, sentence case, touch targets 44px.
5. **State is one object** (`state`), saved through `save()`. New fields need defaults in `normalize()`.
6. Printed page + 4 = PDF page, for both books.

## Verified vs not
- Verified in a sandbox browser: every feature's logic, including sync between a GM and a player browser through the real server, and the PDF viewer and index with the real Core Rulebook.
- **Never verified**: anything on Windows or real phones; a real model call (API, Claude Code, Ollama, or the artifact `sample`); account saving on the hosted page; more than one player at once.
- **Data not audited against the books**: talents, species, NPC and ship stat blocks (extracted by a smaller model; counts and structure checked only). Rule summaries in tasks/conflict/starships/gear/gm were written from the chapters directly.

## Working agreement (so the work can be reviewed later)
- The project is a git repository. The baseline tag is `baseline-nov13`. **Commit after every task** with a plain message; do not rewrite history or move the tag.
- After every task, add an entry to `CHANGELOG.md` (format is at the top of that file).
- Before calling a task done: `python3 build.py data && python3 tools/smoke.py && python3 tools/privacy_test.py && python3 tools/feature_test.py` must all pass. Do not edit the tests to make them pass; if a test is wrong, say so in the changelog.
- A reviewer will follow `REVIEW.md`.

## Task queue, in suggested order
Each task: build, run smoke, test the new behaviour in a browser, then publish/zip. Report what was and was not tested.

| # | Task | Notes | Difficulty |
|---|---|---|---|
| 1 | Fix whatever the first real Windows run turns up | Wait for the owner's report | varies |
| 2 | Campaign export and import | Button under "Rulebook files": download/upload the `state` JSON. Hosted page cannot trigger downloads: offer copy-to-clipboard there | easy |
| 3 | Undo last change | Keep the previous 20 `state` snapshots in memory inside `save()`; one Undo button | easy |
| 4 | QR code for the join address | Must be generated locally (no external requests) | easy |
| 5 | Player station picker | Player picks a bridge station; "My turn" shows only that station's table | easy |
| 6 | Player ship view | Add the players' ship (shields, breaches, Reserve Power) to `publicView()` and the player page | medium |
| 7 | Roll log | List of recent rolls in GM scene strip; optional to players | medium |
| 8 | Attack flow | Attacker, weapon, target in one dialog: roll, severity, then the existing hit logic | medium |
| 9 | Challenge tracker | Key tasks and timed intervals beside extended tasks (rules: data/tasks.json `challenges`, `time-pressure`) | medium |
| 10 | Trait effects in the roller | Tick applicable scene traits to adjust Difficulty | easy |
| 11 | Data audit | Compare NPC, ship, talent, species entries with the books page by page | needs the strongest model available, or the owner |
| 12 | Spaceframes, ship talents, starship weapon tables | Core pp. 192-231; needs reading the book | needs a careful model |

Tasks 2-10 are self-contained UI work with clear acceptance checks. Tasks 11-12 depend on reading rules accurately: do not give them to a small model unchecked.
