# Changelog

One entry per task, newest first. Whoever does the work fills this in and commits.

Format:
## <date> <task name> (<model that did it>)
- Changed: files and what, in one or two lines
- Tested: exactly what was run and observed
- Not tested: what was not, and why
- Open questions for the owner or reviewer

## 2026-11-16 Builder fixes from the three playtests (Claude Opus 5.5)
- Changed (builder.js): Step 7 split into Limits (final value, points over the limits, +1s), Talents and focuses, and Personal details. Picking a species shows its choices right under it and scrolls there. "What the attributes and departments mean" (our own one-liners) on the Species and Career steps; "major department" explained. Clearer wording for points that came off. Talent requirements: every clause is checked; anything that can't be checked (traits, roles, female, and so on) now shows "Needs GM permission" instead of passing; "main character" counts as met.
- Changed (charcode.js, requests.js): checkCharacter() applies the Core p. 132 final check (totals 56 and 16, caps including Untapped Potential, one at the cap, 6 focuses, 4 talents; blank values noted, not failed). Shown on the GM approval card (tick or warning) and logged when the GM imports a file.
- Tested: builder_test adds checks for the inline species panel, meanings, each Step 7 screen, and trait-gated talents marked for the GM; feature_test adds the approval warning, a legal character passing, and the import log. All suites pass.
- Test edits: builder_test follows the new screens and wording.

## 2026-11-16 Lifepath character builder (Claude Opus 5.5)
- Owner asked for a player character-creation wizard; scope narrowed to the Lifepath (Core pp. 97-141), Core and Species Sourcebook species, usable at home without the GM's computer, with players' own PDFs for page links.
- Data: new data/lifepath.json (environments, upbringings with accept/rebel, careers and tracks, experience and its two talents, 20 career events, roles, ranks, equipment, final limits). Numbers as printed; descriptions and example values in our own words. Checked independently page by page against the book (about 400 facts, no wrong numbers); its small gaps were fixed (Ambassador trait option, Stress note, science officer wording, martial art note, compensating equipment).
- Builder: src/builder.html + src/builder.js build to dist/builder.html and local/public/builder.html (one 1.5 MB file with pdf.js embedded, works offline). Seven steps plus start and review; every bonus applied automatically; d20 rolls where the book has tables (re-rolls 19-20, Starfleet track roll); Career rules (3 attribute points as 1/1/1 or 2/1, required attributes, major +2 and two minors, cap of 4 for Starfleet/Intelligence/Diplomatic, the civilian point move); Finishing Touches works out points over the limits (and the one-at-the-cap rule, Untapped Potential caps) and asks where they go; talents filtered by department and attribute requirements, species talents only for that species, others marked for the GM; ranks limited by Novice/Veteran; draft saved on the device; My rulebooks stores the player's own PDFs in the browser and page links open them. Output: a .sta.json file, a STA2E: code, or Share.
- Table: player join page gets Load my character (file, code, or the character just built on that phone), Build with the Lifepath, and Quick character (the old form). New src/charcode.js reads files and codes on both pages. cleanSheet keeps pronouns, role, rank, pastime and turns talents plus the species ability into card chips (Untapped Potential notes its attribute); a player's later edits keep whatever they don't send. GM Add to roster has "Player character from a builder file or code". Experience talents added to the talent list. Join dialog mentions the builder.
- Found and fixed while testing: leaving a text box redrew the page, so the next box a player tapped lost what they typed; picking +1s cleared points already moved. Typing now only refreshes the checks and summary.
- Tested: new tools/builder_test.py (full phone walk-through; totals 56 and 16; limits; six focuses, four values, four talents; file and code match; draft survives reload; Novice caps and rank limit; rulebook picker). Feature tests: join link, server serves the builder, bad code explained, approval card, talents/role/rank/Untapped kept, arrives on the phone, edits keep talents, GM import. All suites pass.
- Not tested: real phones, opening real PDFs on a phone, iPhone file downloads, GitHub Pages hosting (not set up yet).

## 2026-11-16 Guide mode (Claude Opus 5.5)
- Owner asked for a mode that explains how to handle each check and leaves the math to the table. Answers: everything becomes instructions; nothing is recorded; phones follow the GM.
- Changed: the mode button cycles Learn, Play, Guide (Guide uses Learn's layout). Guide is shared through `state.guide` (publicView adds `guide`). New src/guidetext.js (shared by both pages) and src/guide.js. In Guide: the GM and phone rollers show numbered steps with this roll's numbers (dice, target, focus, complication range, assist, Difficulty and traits, Momentum, success at a cost, and for attacks the severity and Deadly cost) at the top of the dialog, with no Roll button; the hit dialog explains Protection and how this character can avoid an Injury, with no apply buttons; ship damage explains Resistance, shields thresholds, Shaken and breach tables with no Apply; Record success on a track explains Impact. Nothing changes state by itself.
- Tested: all suites pass. New checks: mode cycles to Guide and back; roll, attack, hit, ship damage and track show steps and no action buttons; state is unchanged after all of them; a phone follows Guide.
- Test edits: none to existing checks.
- Not tested: real devices.

## 2026-11-16 Session findings 1-4: phone attacks, Determination re-rolls, fewer GM taps, crew notices (Claude Opus 5.5)
- Changed: player.js roller rebuilt (tally/showResult/sendResult). (1) "Attack" on the player card: weapon (own weapons, else the rulebook table), target (opponents in their scene; publicView turns now carry ids), Stun or Deadly, opposed; roll is pre-filled (Daring or Control + Security, Difficulty 1 or 2); Deadly adds 1 Threat with the roll; a hit offers extra severity for Momentum and "Send the hit to the GM", which lands in a new "Hits to resolve" scene row (Resolve opens the hit dialog filled in, Ignore drops it). Player sheet form has a Weapons list; cleanSheet maps names to the rulebook weapons table (unknown names dropped; a player edit replaces the weapon list). (2) After a roll, "Spend Determination to re-roll some dice": pick a value or Directive, tap dice, re-roll; sends `detspend` (logged, Determination -1). GM "Use a value" with Moment of inspiration opens the same picker on the phone, already paid. (3) Call for a roll remembers the last settings per character and can add a crew ship's assist (system + department; the phone rolls the ship's die, which only counts if the player scores a success). Spend rows priced "each" ask how many and charge the total; reinforcement spends open the NPC list with the count filled in. (4) Crew in a scene are told when their ship takes damage; failed rolls on the phone mention success at a cost (Core p. 259).
- Fixed on the way: the new Determination action first reused the name "det", which the phone's Determination -/+ buttons already use, so it only subtracted 1 without logging. Renamed to `detspend`.
- Tested: all suites pass. New live-server checks: phone attack pre-fill, hit sent and resolved, success-at-cost line, Determination re-roll changes the result and is logged, call memory, ship assist in a call and its die, ship damage notice, reinforcement spend opens the NPC list, weapons on sheets and own-weapons-only attack list. Re-ran both scripted sessions: session 1 GM taps 50 to 35 (players now do their own attack and re-roll); 3 reinforcements now cost 3 Threat (was 1).
- Test edits: none to existing checks.
- Not tested: real devices.

## 2026-11-15 Simulated sessions: scene rename bug (Claude Opus 5.5)
- Found in a scripted session (GM screen and two phones on the local server): typing a scene name and then tapping another scene tab did nothing, because the rename re-rendered the tabs mid-tap. Fixed in roster.js: renaming updates the tab label in place on every keystroke.
- Tested: new regression check in feature_test.py; all suites pass. Session scripts are in /tmp/sim (not kept in the repo).

## 2026-11-15 Round-table 6-12 (Claude Opus 5.5)
- Changed: new src/play.js. (6) Learn/Play button in the top bar, saved per device: Play puts the scene first, drops the right column, shrinks the rule columns and hides every `.hint`. (7) "Use a value" on PC cards: pick a value or Directive, spend (with the three Determination benefits from the data) or gain 1 Determination, logged and sent to the player; Directives row in the scene (state.directives), shown on players' phones (publicView adds `directives`). The data does not state how values earn Determination in 2e, so the dialog points to Core pp. 261-262 instead of automating it. (8) Players tap Momentum on their phone and spend from the table; the GM screen shows a "Player spend" row with Undo (player is told). (9) Marking a turn done offers "Keep the initiative" for 2 Momentum (or add 2 Threat) for the crew, 2 Threat for NPCs, blocked after a keep until the other side acts; only offered when both sides have someone left; cleared by Next round. (10) Player card: "Switch character" moved to a link at the bottom, plus a line on what players can change. (11) One-line hints with page numbers in the tracker dialog (boxes, Difficulty, Resistance, breakthroughs), roller traits, Directives. (12) Two or more Minor NPCs from the same rulebook entry share one card: tap numbered ticks to mark defeated, ability chips, Roll/Attack/Hit one act on the first one standing.
- Tested: all suites pass. New feature checks for groups and ticks, initiative keep and the repeat block, Directives local and on the phone, value spend, Learn/Play and its memory, player spend and GM undo.
- Test edits: none to existing checks.
- Not tested: real devices; 1280px wide screens wrap the top bar onto two lines (as before).

## 2026-11-15 Round-table tier 1: call for a roll, player hit choice, notices, spends (Claude Opus 5.5)
- Changed: server.js new GM-only POST /api/push (sends a "push" event to phones showing that character). New src/push.js: "Call for a roll" on PC cards (local server only): attribute, department, Difficulty, focus, what they are doing; opens pre-filled on the player's phone and is logged. Hit dialog for PCs gets "Let the player choose": the phone shows avoid-with-Stress or take-the-Injury; the answer is applied on the GM screen (the GM can still choose; the phone dialog closes if so). After any hit on a crew member, their phone shows a notice (who hit them, Stress now, or the Injury). Momentum and Threat labels are buttons: GM gets the spend tables with Spend buttons (subtract and log) plus any amount; players get what the pool means and the spend list. roster.js: hit logic moved into applyHit(); attack.js passes the attacker name. Rollers (GM and player): setup folds away after rolling so the result is on top; GM roller lists the character's focuses; player roller has a focus picker and an "ask the GM what to roll" hint.
- Tested: smoke, privacy (new: players get 403 on /api/push), features (new, on the live server: call arrives filled in, result first, result in GM log, hit choice appears and is applied, notice shown, pool spend logged, player pool info), ip_test. Screenshots of call dialog, phone roll, hit choice, notice, spend list.
- Test edits: the trait test now uses Start over before changing traits, because the form folds away after a roll.
- Not tested: real phones; two phones on the same character (both get the call; the first hit answer wins).

## 2026-11-15 Playtest fixes 1-5 (Claude Opus 5.5)
- Changed: roller.js and player.js rollers: attribute and department start on "Choose" and Roll stays disabled until both are picked (ships and off-roster rollers unaffected); "Roll again (no new cost)" removed (GM keeps Re-roll selected dice and Start over; player gets New roll); Determination, free talent dice, assists, ship assist and complication range folded under "More options" (opens by itself when a ship is in the scene). roster.js: scene tab counts refresh on every roster render (was stale after adding from the NPC list); NPC special abilities show as chips on roster cards, tap for the text.
- Tested: smoke, privacy, features, ip_test all pass. New checks: roll blocked until chosen (GM and player), no free re-roll, options folded, ability chip and text, tab count. Screenshot of the roller at 1504x1003: fits without scrolling.
- Test edits: rolls in smoke and feature tests now pick an attribute and department first, because the roller requires it.
- Next from the playtest (not done): Threat spend list, "Value challenged" button, Directives box, tracker jargon hints, trait hints in the roller.

## 2026-11-15 Task 1 and owner requests: join address, scene layout, player characters (Claude Opus 5.5)
- Changed: local/server.js ranks join addresses (Wi-Fi/LAN first; drops loopback, link-local and virtual adapters such as WSL, Hyper-V, VirtualBox, VPNs; prefers the default-route address and any address a player actually reached; `joinAddress` in config.json overrides). Join dialog shows one address, others behind "Other addresses". GM layout: page scrolls; scene is a full section below the tables (collapsible), with its own collapsible Roster and Notes; right column keeps Roster and Notes and folds to a slim strip; a slim sticky scene bar (collapsible, "Go to scene") replaces the ribbon and hides while the scene section is on screen; phone header no longer sticky. Players: "Make a new character" (GM approves via a top-bar button: add, add and open sheet, or decline) and "Edit my character" (all sheet fields, applied straight away, logged). New src/requests.js; player id now kept per device.
- Tested: smoke, privacy (now with a seeded pending request), features (new: create, clamp, approve, arrive on device, edit reaches GM, decline and retry), new tools/ip_test.js with a fake Windows adapter list. Screenshots at 1504x1003 and 390x844.
- Test edits: smoke and feature locators now target `#roster2 .card`, because every card renders in both rosters; the checks themselves are unchanged.
- Not tested: real Windows networking, real phones, QR scan on a phone camera.
- Open: undo after accepting a request restores the request too (accepting again would add a duplicate).

## 2026-11-13 Task 9: challenge tracker (Claude Opus 5.5)
- Changed: src/tracker.js. New track kind "challenge" in the same Add dialog (button renamed "Add a track or challenge"): key tasks typed one per line with a Difficulty after a bar, optional "in order" (later tasks locked until the previous one is done), optional time pressure with intervals available, a name for the interval, and intervals per attempt (default 2). Card buttons: Mark done per task, Attempt (+2), Save time (−1, with the Momentum or Threat cost shown), Complication (+1). Alerts for completion and for running out of time; editing keeps task progress by name. Rules from Core pp. 268-269 and 332.
- Tested: feature_test.py: field switching, task list and Difficulty shown, locking, clock arithmetic (attempt, complication, save time), time-up alert, edit keeps progress and clears the alert, completion, undo, reload. Visual check by screenshot.
- Not covered: group challenge rule (each further task by the same character +1 Difficulty), non-key preparation tasks, pushing a deadline back. The GM can handle these with Edit and the scene traits.

## 2026-11-13 Task 8: attack flow (Claude Opus 5.5)
- Changed: new src/attack.js; Attack button on every character card. Dialog: attacker, weapon (the attacker's own attacks, or the full weapons table for characters with none), target, Stun or Deadly (limited by the weapon), and an optional opposed task with "Roll for the target" (Daring or Control + Security, two dice, no focus assumed). It then opens the normal roller set to Daring + Security, Difficulty 1 (melee) or Control + Security, Difficulty 2 (ranged), or the defender's successes. On a hit it offers extra severity (2 Momentum each, 1 if Intense, at most +2), warns once about leftover Momentum, logs the attack, and opens the existing "Take a hit" dialog on the target with severity, type and name filled in. Deadly adds 1 Threat for the crew, costs 1 Threat for NPCs. roller.js: hooks for the attack box and the Deadly cost.
- Tested: feature_test.py: PC ranged Stun attack on a Minor NPC (Difficulty 2, target 13, severity 4, NPC defeated, no Threat change, logged); NPC Deadly Intense attack on a PC (Threat 3 to 2, +2 severity for 2 Momentum, severity 6, avoided with 6 Stress, undo reverses it); opposed attack with a defender roll and a miss that reports the defender's Momentum.
- Not tested: real play.
- Not covered: ship-to-ship attacks (use the existing Take damage button on ship cards), Piercing personal weapons ignoring Protection, the defender's counterattack (apply it as a separate attack), Disarm and other combat spends.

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
