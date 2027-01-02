# Where things are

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
| `src/console.js`, `src/console.css` (branch gm-look) | The GM screen's new look. It lays a new page over the old one, which still does the work. |
| `src/guidecard.js` (branch gm-look) | The one guide template: 31 guides, drawn in four sizes. |
| `docs/plan/gm-look.md` | The plan for the GM screen's new look. |
