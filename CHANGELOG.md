# Changelog

One entry per task, newest first. Whoever does the work fills this in and commits.

Format:
## <date> <task name> (<model that did it>)
- Changed: files and what, in one or two lines
- Tested: exactly what was run and observed
- Not tested: what was not, and why
- Open questions for the owner or reviewer

## 2026-11-13 Task 10: scene traits in the roller (Claude Opus 5.5)
- Changed: src/roller.js. When the scene has traits, the GM roller lists them, each set to No effect, Makes it harder, or Makes it easier. Each counts its potency (Smoke 2 harder = +2). The final Difficulty is shown in the cost line, never goes below 0, and is used for the result and the log.
- Tested: feature_test.py: two traits listed; Smoke 2 harder plus Good light easier on base 1 gives Difficulty 2; the roll result uses it; all easier gives 0, not negative.
- Not tested: the player roller does not have this yet (players see traits but still type the Difficulty the GM gives them).

## 2026-11-13 Task 7: roll log (Claude Opus 5.5)
- Changed: new src/log.js. state.log (last 40 entries, per scene) and state.shareLog (default off), with defaults in normalize(). GM roller logs each roll and updates the same entry on a re-roll; player roll results now go to the log instead of the scene note. Scene strip has a "Rolls" row (last two in this scene) and "All rolls" opens the full list with a share switch and a clear button. server.js publicView sends the last five entries of the player's scene only when sharing is on. NPC roll text never includes the target number.
- Tested: feature_test.py: GM roll and player roll both appear on the GM screen; not shared by default; after switching sharing on, the player sees the entry. privacy_test.py extended: a seeded log entry is not sent while sharing is off.
- Not tested: real phones.

## 2026-11-13 Tasks 5 and 6: player station picker, player ship view (Claude Opus 5.5)
- Committed together because both change the player page.
- Changed: template.html renderSection skips entries with `hide`. player.js: "Bridge station" select on the player's card (remembered per device) hides the other stations' tables in My turn; everyone's actions and starship Momentum spends always stay. server.js: new playerShip() adds the players' ship (side not "gm", preferring the player's scene) to publicView with name, scale, shields, Resistance, Reserve Power, breaches, systems, departments, weapon names and damage; never NPC ships or ship notes. player.js shows it read-only under the character.
- Tested: feature_test.py with the real server, a GM browser and a phone-sized player browser: default shows all stations; Helm hides Command and Tactical but keeps shared tables; choice survives reload; player sees the ship; GM damage (12 vs Resistance 4) updates the player's shields 16 to 8 live. privacy_test.py extended (tests strengthened, not weakened): player gets the players' ship but no NPC ship systems, weapons, or notes.
- Not tested: real phones.
- Notes: players cannot change ship values; the GM still applies damage and toggles Reserve Power. The player roller does not yet offer a ship assist die.

## 2026-11-13 Task 4: QR join code (Claude Opus 5.5)
- Changed: vendor/qrcode.js (qrcode-generator 1.4.4, MIT, unmodified; inlined by build.py, no network requests). New src/join.js: "Show join code" link in the rail, visible only when the table server answers; dialog with a QR code and the address in large type for each network address.
- Tested: feature_test.py: link hidden on the hosted page and shown in local mode; the QR is screenshotted and decoded with OpenCV and reads back the exact address.
- Not tested: scanning with a real phone camera.

## 2026-11-13 Tasks 2 and 3: campaign export and import, undo (Claude Opus 5.5)
- Committed together because both change save() and the boot sequence.
- Changed: new src/backup.js (export to file in local mode, copy to clipboard on the hosted page, import from file or paste with a confirm step). Undo in src/state.js: last 20 states; typing in one box merges into one step, every other action is its own step; Undo button in the top bar and Ctrl+Z (ignored while typing or in a dialog). boot.js: adopt() split into redraw() and adopt(), which resets history on load. Rail link renamed "Rulebook files and backup". Undo button removed from the player page by build.py.
- Tested: tools/feature_test.py (new): undo steps, Ctrl+Z, typing merge, persistence after reload, bad import rejected, import by paste and by file, undo reverses an import, hosted page offers copy only, local mode downloads a file. Smoke and privacy tests pass.
- Not tested: clipboard copy on the hosted page (sandbox may refuse; falls back to selecting the text); download on Windows Edge/Chrome.
- Notes: undo history is in memory only and is cleared on reload. Player actions in local mode are undoable from the GM screen like any other change.

## 2026-11-13 Baseline (Claude Fable 5.2)
- State of the project as described in HANDOFF.md. Tag: baseline-nov13.
