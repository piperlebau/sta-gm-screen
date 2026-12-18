# 23rd Century Campaign Guide coverage (2026-12-10)
Refreshed 2026-12-18: 0 of 50 Missing/Differs rows now built. Nothing from this book has been added since 12-10 (no `c23` book key, data or viewer entry); the counts below are unchanged.

What the app does with each rule, option and piece of game content in the Star Trek Adventures 2nd edition **23rd Century Campaign Guide** (Modiphius, 2025). Read in full by one checker (Claude Opus 5.5, a helper agent), 2026-12-10: every page, PDF pages 1 to 136, with `pdftotext -raw` page by page. **Page numbers are printed pages: PDF page = printed page + 4** (PDF 5 is printed page 1). Each "Where in the app" was checked in the code and data (file and line, or the data id), not by keyword alone. Also read: HANDOFF.md, the top CHANGELOG entries (2026-12-09), and the decision sheet's column F (rows 5 to 198, read with the Docs tool; the read worked). Brief: /home/claude/check/BRIEF-READ.md. Columns and statuses as docs/core-coverage.md: Automated = the app works it out; Tracked = it records the state; Reminder = it points it out when it applies; Reference = only a rules entry or guide; Missing = not in the app at all; Differs = done, but not as the book says; Not app material = setting, fiction or advice.

Ground rules for this book:
- Nothing from this book is in the app yet: no data file, no `book` key, no viewer entry (src/viewer.js BOOKS and src/player.js BOOKS have core, species, c24 and qs only). The one Automated row is a Core rule the book restates, which the app already has.
- The 24th Century Campaign Guide's options are already wired in (data/c24.json; build.py lines 79 to 110 and 191 to 193; builder.js `fromBook(..., "c24")`; rules.js `campEnvOk`, `campCareerOk`, `campEventStatus`). This book has the same three kinds of character option (homeworld environments, one career, dated career events), so most of chapter 1 could follow that pattern. Noted as "c24 pattern" below.
- Sample values, focus lists and trait lists in the book are not copied here (rule 1); rows say what kind of content it is.

| Range | Pages | Automated | Tracked | Reminder | Reference | Missing | Differs | Not app material | Rows |
|---|---|---|---|---|---|---|---|---|---|
| Introduction | 1 to 6 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 2 |
| 1.1 Character options | 8 to 17 | 0 | 0 | 0 | 0 | 27 | 0 | 0 | 27 |
| 1.2 Optional rules | 18 to 21 | 1 | 0 | 0 | 0 | 15 | 0 | 1 | 17 |
| 2 Growth of the Federation | 23 to 38 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 |
| 3 War and the Red Angel | 39 to 52 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 |
| 4 Federation and Empire | 53 to 70 | 0 | 0 | 0 | 0 | 2 | 0 | 4 | 6 |
| 5 Conspiracies and the Thaw | 71 to 86 | 0 | 0 | 0 | 0 | 0 | 0 | 5 | 5 |
| 6 Playing the 23rd century | 87 to 109 | 0 | 0 | 0 | 0 | 5 | 0 | 8 | 13 |
| 7 Gamemastering the 23rd century | 111 to 127 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 |
| Back matter | 128 to 132 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 2 |
| **All** | | **1** | **0** | **0** | **0** | **50** | **0** | **33** | **84** |

What the book is: 14 pages of rules (chapter 1, pp. 8 to 21: ten homeworld environments, the Free Trader career, twelve dated career events, and four optional rules: casualties, fatigue, scars, trauma), one rules sidebar in the history chapters (Command Codes, p. 60), one in the player chapter (Multiple Roles, p. 104), and about 90 pages of history, era advice and GM advice. It has **no** stat blocks, NPCs, creatures, starships, spaceframes, ship talents, character talents, species, gear or weapons.

## Introduction (pp. 1 to 6)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Introduction, why the 23rd century matters, supplement structure, using the supplement; sidebars on canon, the eras covered and non-Starfleet campaigns | 1 to 5 | Not app material | none | Setting and advice. |
| This book as a known rulebook (page buttons, PDF viewer) | all | Missing | src/viewer.js BOOKS (core, species, c24, qs); src/player.js BOOKS; builder.js BOOKS line 100 | Needed before any entry can carry `book: "c23"` and a page button. Offset +4, 136 PDF pages. |

## Chapter 1.1: Character options (pp. 8 to 17)
Short names: LP = data/lifepath.json; c24 = data/c24.json; builder = src/builder.js.

### New environment options (pp. 8 to 12)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Homeworld environments: picked in Step 2 instead of a Core environment (Core pp. 115 and 116); open to any species; each gives a value, +1 to one of two attributes, +1 to one of three departments | 8 | Missing | LP.environments has the 6 Core ones; c24 adds 4 (Bajor, Cardassia Prime, Ferenginar, Freecloud) via build.py line 191 | c24 pattern: `{id, name, page, book, summary, attr[2], dept[3], valueHint}`, chosen not rolled, gated by the campaign's `homeworlds` list (campaign.js line 70, rules.js `campEnvOk` line 1085, which only gates `book === "c24"`). |
| Andoria | 8 to 9 | Missing | none | Value, one of two attributes, one of three departments; two sample values (not copied). |
| Betazed | 9 | Missing | none | As above. |
| Denobula | 9 to 10 | Missing | none | As above. |
| Earth | 10 | Missing | none | As above. |
| Qo'noS | 10 | Missing | none | As above. |
| Risa | 11 | Missing | none | As above. |
| Romulus | 11 | Missing | none | As above. |
| Tellar Prime | 11 | Missing | none | As above. |
| Trill | 12 | Missing | none | As above. |
| Vulcan | 12 | Missing | none | Lists FOUR departments to pick from, not three (the only one that breaks the pattern; the c24 `dept` array takes any length, builder reads it as a list). |
| Sidebar "Other Times and Places": these worlds suit any era; the GM can write up other worlds the same way (value, +1 of two attributes, +1 of three departments) | 9 | Missing | none | The builder has no custom environment. Minor. The "any era" line matters for the build: these should not be locked to a 23rd-century campaign year. |

### New career path option (pp. 12 to 13)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Free Trader career: trait Free Trader (styled to taste), a value, 3 attribute points (+2/+1 or +1/+1/+1), Command or Conn +2 and two others +1, may move one point from another department, three focuses, one talent | 12 to 13 | Missing | Closest: LP.careers `trader` (Core Civilian Trader, p. 126: trait Merchant, Command +2 only; its traitNote suggests "Free Trader") | Same shape as Core civilian careers and c24 `vigilante`: `major: ["command", "conn"]`, `swap: true`, no `attrNeed`. Chosen, not rolled (the Core random table has no slot for it). Example focuses not copied. |

### New career events (pp. 13 to 17)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Historical career events: chosen, not rolled; each has a date or range; the character must be old enough to have taken part; each gives a choice of two attributes and two departments (+1 each) and a focus | 13 | Missing | Machinery exists for c24 events: rules.js `campEventStatus` (line 1089: campaign year, `history` switch, minimum age 18), builder.js lines 75 and 100 to 105 (groups "24th Century history" and "After the TNG era"), campaign.js line 144 | c24 pattern (`start`, `end`, `attr[2]`, `dept[2]`, `focuses[3]`). Needs a third builder group label for 2200 to 2299. Ranges given as decades ("2230s to 2250s") need numeric start and end (for example 2230 and 2259). The three questions to ask (impact, involvement, incidents) are advice. |
| Sidebar "Other Events": the GM may invent events (+1 attribute, +1 department, a focus) | 13 | Missing | none | No custom career event in the builder. Minor. |
| Invention of Duotronic Computing (2243) | 14 | Missing | none | Attribute, department and focus choices as the intro row. |
| Logic Extremist Attacks (2230s to 2250s) | 14 | Missing | none | Decade range. |
| Tarsus IV Massacre (2246) | 15 | Missing | none | |
| Gorn Conflict (2240s to 2260s) | 15 | Missing | none | Decade range. |
| Federation-Klingon War (2256 to 2257) | 15 | Missing | none | The book's own example: a character too young for it can't take it (age check, as `campEventStatus`). |
| Romulan Border Skirmishes (2260s) | 15 | Missing | none | Decade range. |
| Treaty of Organia (2267) | 16 | Missing | none | |
| Establishment of Nimbus III Colony (2267) | 16 | Missing | none | |
| The Babel Conference (2268) | 16 | Missing | none | |
| Memory Alpha Disaster (2269) | 16 | Missing | none | |
| Whale Probe Crisis (2286) | 17 | Missing | none | |
| Destruction of Praxis and the Khitomer Accords (2293) | 17 | Missing | none | |

## Chapter 1.2: Optional rules (pp. 18 to 21)
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Optional rules for lasting harm; agree with the group before using them | 18 | Not app material | none | Table-safety advice. The four rules below are each optional; a campaign switch would be the natural home (campaign.js has the builder's options only). |
| Casualties: after starship combat, each player rolls a d20 per breach the ship suffered and reads the Random Casualties table; each officer reports, the dead are named | 18 | Missing | Breaches are tracked per system (ships.js, rules.js `shipHit`); nothing rolls casualties | Optional rule. A "Casualty report" button at the end of a ship combat could count the scene's breaches and roll. Ship-level "Casualties and minor damage" (Core p. 308, ships.js line 90) is a different rule. |
| Random Casualties table (d20: injured and killed crew) | 18 | Missing | none | A table the GM rolls on. Not copied. |
| An officer who writes to the families of crew killed gets one more positive influence at their next Reputation roll | 18 | Missing | develop.js REP_POS (lines 6 to 14) has the 7 Core questions only; Bedside Manner adds one (line 439) | **CHANGES CORE** (optional rule): adds a positive influence to Core p. 171's fixed list. Would be one more optional question, shown when the casualties rule is on. Note: rolled deaths also feed Core's existing negative influence "people under their command were killed" (develop.js REP_NEG line 19), which the book doesn't mention. |
| Fatigue restated: at maximum Stress, +1 Difficulty, no more Stress, one chosen attribute shut down (its tasks fail), Stress back only by rest or another character | 18 to 19 | Automated | rules.js `isFatigued`, `shutAttr` (lines 943 to 945), `recoverOk` (line 1033); roller.js lines 298 and 414 to 419; attack.js line 221; sheetview.js line 83; player.js lines 200 to 203 | Same as Core p. 278 (checked against the 2025 printing). No change. |
| What each shut-down attribute feels like (one line of description per attribute) | 19 | Missing | sheetview.js line 83 and player.js line 203 name the attribute only | Flavour for the shut-down pick. Minor; own words if built. |
| Optional rule: Fatigue and Values. Tie a value to an attribute; on becoming Fatigued it counts as used negatively, so the player gains Determination | 19 | Missing | play.js value dialog (lines 246 to 338) has challenge and comply only; the shut-down pick is rules.js `shutAttr` and boot.js line 66 | **CHANGES CORE** (optional rule): a value earns Determination without the Core challenge-or-comply choice (Core p. 263). Unclear: the rule text says on becoming Fatigued, the example ties it to the linked attribute being the one shut down. Read in full; ask the owner which. |
| Scars: gained by rewriting a Trauma through an arc, a complication while an Injury is removed, spending Reprimands on Status (then a reputational scar), or a harsh experience at the GM's call | 20 | Missing | develop.js REPRIMAND `status` (line 44) adds a plain trait | **CHANGES CORE** (optional rule): with scars in use, Core's Reprimand Status trait (p. 175) becomes a reputational scar, removable only with Acclaim. |
| Scar effect: a permanent trait; the first time each session it makes your task harder or impossible, gain 1 Determination | 20 | Missing | Traits are tracked (sheet traits, roller trait choices) but none gives Determination | **CHANGES CORE** (optional rule): a new way to gain Determination; Core gives it only for values and Directives (p. 263). Needs a per-session "used" mark per scar. |
| Scar kinds and removal: physical (may add Cyborg, almost never removed), emotional (removed by an arc with proper care), reputational (removed only by spending Acclaim) | 20 | Missing | develop.js ACCLAIM `status` (line 35) can remove a negative trait | Removal hooks exist (Acclaim Status, arcs in develop.js) but know nothing of scars. |
| Sidebar: starting play with a scar | 20 | Missing | builder has no scar field; traits can be typed | Optional. A scar is a personal trait, so a builder note would do. |
| Trauma: gained by challenging a value while Fatigued or Injured, or when a value's person dies, or a value's institution betrays you or suffers disaster you caused; at session end the value is rewritten and marked (T) | 21 | Missing | play.js challenge flow (lines 334 to 338, 645) crosses out a value; nothing marks Trauma | Optional rule. The "challenged while Fatigued or Injured" trigger is checkable (rules.js `isFatigued`, injuries on the card). |
| Trauma lowers maximum Stress by 2 each | 21 | Missing | rules.js `stressMaxOf` / sheetview.js `stressTexts` (Core sources only) | **CHANGES CORE** (optional rule): a new Stress-maximum modifier on top of Core p. 93. |
| Using a helpful Trauma: spend Determination as with a value, but take 1 Stress, +1 more each further use in the same adventure; must use the Trauma if a value also applies | 21 | Missing | play.js "Use a value" (`playerValue`, value dialog) | **CHANGES CORE** (optional rule): Core p. 263 value use costs no Stress, and you choose which value. |
| Trauma against you: challenge (cross it out, then take Stress up to the maximum and become Fatigued; restored, not rewritten, at mission end) or comply (complication, recover 2 Stress, gain 1 Determination; a trait from it may take Potency for 1 more Stress back each) | 21 | Missing | play.js challenge/comply (lines 258, 294 to 338; phone lines 632 to 646) | **CHANGES CORE** (optional rule): challenging a Trauma gives NO Determination and is not rewritten (Core p. 263: challenge gives 1 and the value is rewritten); comply also recovers Stress. |
| Trauma and development: counts as a value for arcs; an arc calling back to a Trauma you challenged each time lets you turn it back into a value, but you gain a scar; all values Traumas means the character retires | 21 | Missing | develop.js arcs (rules.js `arcLength`, `callBackable`) | Optional. |
| Sidebar: starting play with a Trauma (one starting value is a Trauma) | 21 | Missing | builder values step (LP.final.values) | Optional. |

## Chapter 2: Growth of the Federation, 2200 to 2255 (pp. 23 to 38)
Read in full: setting only. No stat blocks, gear statistics, talents or rules in this chapter.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 2.1 State of the Galaxy: the late 22nd century, 2200 to 2255 by decade, Starfleet captain profiles, sidebars on worlds joining the Federation (Izar, Terra Nova, Valakis, Delta IV, Mantilles, Risa) | 24 to 29 | Not app material | none | History and campaign hooks. |
| Rank pips chart, 2150s to 2240s (art) | 28 | Not app material | none | Uniform art; no rule. |
| 2.2 Technology: Operation Next Step, integrated-circuit computers, four-nacelle warp designs, duotronics (D1, D2), cybernetics as emergency care, Hur'q starships, the D7's origin, Romulan espionage | 30 to 33 | Not app material | none | Prose only; no game numbers. |
| 2.3 Politics: major polities (Federation, Klingons, Romulans, Vulcan) and minor ones (Cardassian First Republic, Denobula, Ferengi, Gorn, Orion Syndicate, Tholians, Trill), with in-world log sidebars | 34 to 37 | Not app material | none | Setting. |

## Chapter 3: War and the Red Angel crisis, 2256 to 2258 (pp. 39 to 52)
Read in full: setting only. No stat blocks, gear statistics, talents or rules.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 3.1 State of the Galaxy: prelude to the Federation-Klingon War, the war, Discovery and the Red Angel, Control, the aftermath; captain profiles and personal-log sidebars | 40 to 44 | Not app material | none | History and campaign hooks. |
| 3.2 Technology: Operation Ural, propulsion and time travel, the DOT repair drones, Control, subspace holograms, Klingon and Romulan development (plasma weapons, cloaks) | 45 to 47 | Not app material | none | Prose only; the cloaking and plasma-torpedo mentions carry no game numbers. |
| 3.3 Politics: the Federation, Klingons, Romulans, Cardassian First Republic, Ferengi, Tholians, Tzenkethi | 48 to 51 | Not app material | none | Setting. |
| Starfleet insignia chart, 2250s (art) | 51 | Not app material | none | Uniform art. |

## Chapter 4: Federation and Empire, 2259 to 2269 (pp. 53 to 70)
Read in full. Setting, except one rules sidebar (Command Codes, p. 60).

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 4.1 State of the Galaxy: rebuilding after the war, exploration and colonies, the Gorn crisis, the Romulan threat, advanced species (Thasians, Talosians), Coridan, Organia, the Guardian of Forever, the Mirror Universe, the Aegis, Klingon machinations, the Klingon-Romulan technology swap; captain profiles | 54 to 60 | Not app material | none | History and campaign hooks. |
| Starfleet delta and rank braid charts, 2258 to 2264 and 2260s (art) | 58, 62, 66 | Not app material | none | Uniform art. |
| Command Codes: a Starfleet ship with a captain-rank (or higher) officer can send a captured Starfleet ship's code; on a match, the captured ship's shields, navigational deflectors and weapons go offline and are fused until repaired | 60 | Missing | No code, ship condition or station action for it (searched src and data for "command code", "prefix code", "commandeer") | No task needed to use it. Not usable by a ship whose captain is of lower rank than the other ship's (the book's wording is loose on which ship; read in full). The fused systems are repaired as normal repairs (stations.js repairs). A GM button on a ship card ("Command codes: systems offline") would cover it. |
| Command Codes: disabling or changing them on a captured ship is Insight + Engineering, Difficulty 6, and takes time; failing can lock out more systems, up to a full shipwide shutdown | 60 | Missing | Nothing names it; the roll itself can be made by hand: the GM roller and the phone take Difficulty 0 to 9 (roller.js line 43, player.js line 599) | Difficulty 6 is above Core's example table (0 to 5, Core p. 254), which sets no ceiling. The lockout on failure is the GM's call. |
| 4.2 Technology: accessible consoles, the Daystrom Institute and the M5, long missions (food cubes, early holodecks), the D7 build-up and the Romulan cloak trade, Romulan plasma weapons and singularity power | 61 to 63 | Not app material | none | Prose; no game numbers. |
| 4.3 Politics: the shifting stage, Federation, Klingons, Romulans, Cardassian First Republic, Gorn, Tholians, Orion Syndicate; log and essay sidebars | 64 to 69 | Not app material | none | Setting. |

## Chapter 5: Conspiracies and the Thaw, 2270 to 2299 (pp. 71 to 86)
Read in full: setting only. No stat blocks, gear statistics, talents or rules.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 5.1 State of the Galaxy: end of Orion neutrality, the Klingon-Romulan split, V'Ger, Genesis, the Whale Probe, Sha Ka Ree, the Khitomer Accords, Kirk's loss on the Enterprise-B; log sidebars | 72 to 77 | Not app material | none | History and campaign hooks. |
| 5.2 Technology: the integrated fleet, the Genesis Device, transwarp and the Great Experiment, Klingon home-built cloaks, Romulan plasma bolts and singularity power | 78 to 80 | Not app material | none | Prose; no game numbers. |
| Sidebar "Warp Drive": slingshot time travel needs about warp 8.5; how warp bubbles work | 80 | Not app material | none | Story guidance with no task, Difficulty or cost. |
| 5.3 Politics: the Federation's refits and new classes (Excelsior, Constellation, Centaur), Klingons (K't'inga refit), Romulans, Cardassian Union, Ferengi, Orions, Tholians, Tzenkethi | 81 to 85 | Not app material | none | Setting. The new classes are named only; no spaceframe numbers in this book. |
| Starfleet rank insignia chart, 2270s to 2340s (art) | 85 | Not app material | none | Uniform art. |

## Chapter 6: Playing the 23rd century (pp. 87 to 109)
Read in full. Mostly advice; each era has sample traits, focuses and values (not copied), and one rules sidebar (Multiple Roles, p. 104). The chapter opener's page numbers (90, 94, 98, 102, 106) don't match the pages; the rows use the real ones.

Short names: LP = data/lifepath.json.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 6.1 Characters in 2200 to 2255: the Federation, Klingons (QuchHa' and HemQuch), Romulans, other polities; questions to ask your character | 88 to 90 | Not app material | none | Character-building prompts. |
| 6.1 Sample traits, focuses and values for 2200 to 2255 (three lists, about 10 to 20 entries each) | 90 to 91 | Missing | LP.sampleValues (8, Core) as builder chips; focus hints per lifepath step; no era lists | Book lists: not copied (rule 1). The owner's decision for Core's lists was a page button (sheet rows 5 to 7); the same would fit here once this book is a known rulebook. A campaign year could pick the era (campaign.js has `year`). |
| Sidebars: player knowledge vs character knowledge; character death | 90 to 91 | Not app material | none | Advice. |
| 6.2 Characters in 2256 to 2258: the war years, Klingons, Romulans (sleeper agents), other polities; questions | 92 to 94 | Not app material | none | Prompts. |
| 6.2 Sample traits, focuses and values for 2256 to 2258 | 94 to 95 | Missing | as above | Not copied. |
| Sidebar "Using Reputation and Awards": the war years suit Core's Reputation (pp. 169 to 172, 175) and awards (pp. 173 to 175) | 95 | Not app material | Core rules it names are built: develop.js (Reputation roll, Acclaim, Reprimands, awards) | Advice only; no new rule. |
| 6.3 Characters in 2259 to 2269: the five-year-mission era, Klingons, Romulans, other polities; questions | 96 to 98 | Not app material | none | Prompts. |
| 6.3 Sample traits, focuses and values for 2259 to 2269 | 99 | Missing | as above | Not copied. |
| Sidebars: being in the centre of the action; how strictly to follow canon | 98 to 99 | Not app material | none | Advice. |
| 6.4 Characters in 2270 to 2299: refits, V'Ger, the Whale Probe, Khitomer; Klingons, Romulans, other polities; questions; veterans mixed with young crews (points to Core pp. 127 and 128) | 100 to 103 | Not app material | Core's Veteran is built (LP.experience, LP.experienceTalents) | Prompts. |
| 6.4 Sample traits, focuses and values for 2270 to 2299 | 103 | Missing | as above | Not copied. |
| 6.5 Roles in the 23rd century: how the Commanding Officer, Communications Officer, Chief Engineer, Chief Tactical Officer and Chief of Security, and Science Officer change by era; Intelligence Agent, Merchant and Political Liaison; Klingon and Romulan roles by era | 104 to 109 | Not app material | LP.roles (19 Core roles; builder.js line 581) | Story emphasis only: no role benefit changes. |
| Sidebar "Multiple Roles": in the 23rd century a character without Multi-Discipline may still hold two roles (neither commanding officer), but at the start of each mission picks which one role benefit applies for that mission | 104 | Missing | builder.js line 581 takes one role (`fin.role`); Multi-Discipline is text only (data/talents.json `multi-discipline`; HANDOFF lists the second role as waiting) | **CHANGES CORE** (era option): in Core a character gets one role benefit, a second only through Multi-Discipline (Core p. 157), and a second-in-command who isn't the Executive Officer gets no XO benefit (p. 136). Here two roles are held without the talent, and the one benefit can change each mission. Would ride on the planned second-role field for Multi-Discipline, plus a per-mission choice. |

## Chapter 7: Gamemastering the 23rd century (pp. 111 to 127)
Read in full: GM advice only (themes, tones, styles of play, campaign structures per era). No rules, stat blocks or tables. The chapter opener's page numbers (114, 118, 122, 126) don't match the pages; the rows use the real ones.

| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| 7.1 Gamemastering 2200 to 2255: themes (action, countdown, exploration, horror, introspection), tones, styles of play (deep space, far from home, station), campaign structures (episodic, cinematic, serialized); "what we know" sidebar | 112 to 115 | Not app material | none | Advice. The countdown theme suggests extended tasks with consequence tracks, which the app has (tracker.js). |
| 7.2 Gamemastering 2256 to 2258: themes (action, countdown, espionage, morality play, suspense), tones, styles (admiralty, close to home, political), structures; Session 0 and a safety checklist | 116 to 119 | Not app material | none | Advice. |
| 7.3 Gamemastering 2259 to 2269: themes (colonization, divine, metahuman, nationalism, social impact), tones, styles (close to home, deep space, frontier colonies, spice of life), structures | 120 to 123 | Not app material | none | Advice. |
| 7.4 Gamemastering 2270 to 2299: themes (cold war, planetary defence, religious, search and rescue, temporal), tones, cinematic style, structures; sidebar on using or avoiding the films' events | 124 to 127 | Not app material | none | Advice. |

## Back matter
| Rule | Page | Status | Where in the app | Notes |
|---|---|---|---|---|
| Index, acknowledgements, back-page advert | 128 to 129 | Not app material | none | |
| Endpapers: Starfleet uniform progression art (front); Prime, Mirror and Kelvin timelines (back) | unnumbered (PDF 2 to 3, 134 to 135) | Not app material | none | The Prime timeline's dates match the career event dates above (useful for `start`/`end` values, not checked one by one). |

## 1. Summary
84 rows: **Automated 1, Tracked 0, Reminder 0, Reference 0, Missing 50, Differs 0, Not app material 33.**
- Nothing from this book is in the app. The one Automated row is the book restating Core's Fatigued rule (p. 278), which the app already does.
- 42 of the 50 Missing rows are chapter 1: 27 character options and 15 optional-rule rows. The character options fit the pattern already built for the 24th Century Campaign Guide (data/c24.json), so they are mostly data work. The other 8: the book in the viewer, Command Codes (2), Multiple Roles, and the four era lists of sample traits, focuses and values.
- No Differs: the book changes nothing the app already does. Its Core changes (8, below) are all in optional or era rules the app doesn't have.
- Not checked: whether each career event's year matches the endpaper timeline; the uniform and rank art; the Kelvin and Mirror timelines.

## 2. Top gaps
The 10 most useful Missing rows for any STA 2e table (no Differs exist):
1. **The book as a known rulebook** (viewer.js and player.js BOOKS): needed before any page button or `book: "c23"` entry.
2. **Ten homeworld environments** (pp. 8 to 12): c24 pattern; open to any species and any era (don't lock them to a 23rd-century campaign); Vulcan lists four departments.
3. **Twelve historical career events** (pp. 13 to 17): c24 pattern with `campEventStatus` (year and age checks already built); needs a 2200s builder group and numeric years for the decade ranges.
4. **Free Trader career** (pp. 12 to 13): Command or Conn +2, civilian swap; one data entry.
5. **Multiple Roles** (p. 104): two roles without Multi-Discipline, one benefit chosen per mission. Shares the second-role field that Multi-Discipline is waiting for.
6. **Casualties and the Random Casualties table** (p. 18): d20 per breach after ship combat; the app already counts breaches. Plus the next-of-kin positive influence (develop.js REP_POS).
7. **Command Codes** (p. 60): a ship-card action that takes a captured ship's shields, deflectors and weapons offline; Insight + Engineering, Difficulty 6, to change them.
8. **Trauma** (p. 21): optional; touches values, Stress maximum, Fatigued and arcs. The biggest piece in the book.
9. **Scars** (p. 20): optional; a trait with a once-a-session Determination, tied to Reprimands, Acclaim and arcs.
10. **Era sample traits, focuses and values** (pp. 90 to 103): page buttons, as decided for Core's lists (sheet rows 5 to 7).

## 3. Touches today's decisions
- Row 5 (Values sample list, page button) and row 7 (sample focuses, page button): the four era lists of traits, focuses and values (pp. 90 to 103) would take the same page-button treatment once this book is in viewer.js.
- Row 11 (reminders for each role's ability): the Multiple Roles sidebar (p. 104) means a 23rd-century character may hold two roles with one active benefit per mission; the reminders should follow the active one.
- Row 44 (one Requisition dialog for all gear): nothing to add; this book has no gear.
- Rows 91 and 92 (injury complications; treating several Injuries): with the optional scars rule, a complication while an Injury is removed can give a scar (p. 20).
- Row 64 (other Stress sources, "Stress to the group"): Trauma adds per-character Stress costs (using a Trauma, challenging one) that the group button wouldn't cover (p. 21).
- Row 147 (challenge tracker: extended task paired with a consequence track): the book's countdown advice (pp. 112 and 117) recommends exactly that pairing; advice only, no new rule.
- Rows 166 to 198 (stat-block special rules) and rows 184 to 191 (cloaking device, anti-cloak sensors): nothing to add; the book mentions cloaks and ships in prose only, with no numbers.
- No sheet row: Command Codes (p. 60) is a new ship rule outside today's list; it would sit with the ship-card actions in stations.js.

## 4. Changes to Core rules
Every CHANGES CORE row. All are optional rules or era options; none applies unless the group adopts it.
1. Casualties, p. 18: writing to the next of kin adds a positive influence to Core's fixed list for the Reputation roll (Core p. 171).
2. Fatigue and Values, p. 19: a value tied to an attribute earns Determination when the character becomes Fatigued, without Core's challenge-or-comply step (Core p. 263).
3. Scars, p. 20: spending Reprimands on Status gives a reputational scar instead of a plain trait (Core p. 175); it can only be removed with Acclaim.
4. Scars, p. 20: a scar gives 1 Determination the first time each session it makes a task harder or impossible; Core gives Determination only through values and Directives (Core p. 263).
5. Trauma, p. 21: each Trauma lowers maximum Stress by 2 (on top of Core p. 93).
6. Trauma, p. 21: using a helpful Trauma for Determination costs Stress (1, rising by 1 each use per adventure), and a Trauma must be used over a value when both apply (Core p. 263 has no cost and free choice).
7. Trauma, p. 21: challenging a Trauma gives no Determination, fills Stress to the maximum and makes you Fatigued, and the Trauma comes back unchanged at mission end; complying also recovers 2 Stress (Core p. 263: challenge gives 1 Determination and the value is rewritten).
8. Multiple Roles, p. 104: in the 23rd century a character may hold two roles (not commanding officer) without Multi-Discipline, choosing which one role benefit applies at the start of each mission (Core: one role benefit, a second only through Multi-Discipline, p. 157; see also p. 136).
