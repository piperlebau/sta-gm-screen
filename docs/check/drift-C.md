# Accuracy check: set C (24th Century Campaign Guide options used by the character builder)
Checked by Claude (claude-opus-5-5), 2026-12-18. Book: 24th Century Campaign Guide (c24); Core Rulebook for the Lifepath rules.

| Item | Page | Verdict | What the app says | What the book says (pages) | Corrected text (own words) |
|---|---|---|---|---|---|
| c24.json.environments[0] (Bajor) | 8 | Correct | | | |
| c24.json.environments[1] (Cardassia Prime) | 9 | Correct | | | |
| c24.json.environments[2] (Ferenginar) | 10 | Correct | | | |
| c24.json.environments[3] (Freecloud) | 10 | Correct | | | |
| c24.json.careers[0] (Vigilante) | 11 | Correct | | | |
| c24.json.careerEvents[0] (The Tomed Incident) | 13 | Correct | | | |
| c24.json.careerEvents[1] (Klingon-Romulan Conflict) | 14 | Correct | | | |
| c24.json.careerEvents[2] (Great Monetary Collapse) | 14 | Correct | | | |
| c24.json.careerEvents[3] (Occupation of Bajor) | 14 | Correct | | | |
| c24.json.careerEvents[4] (Federation-Cardassian Wars) | 15 | Correct | | | |
| c24.json.careerEvents[5] (Battle of Wolf 359) | 15 | Correct | | | |
| c24.json.careerEvents[6] (Klingon Civil War) | 16 | Correct | | | |
| c24.json.careerEvents[7] (Discovery of the Bajoran Wormhole) | 16 | Correct | | | |
| c24.json.careerEvents[8] (Dominion War) | 16 | Correct | | | |
| c24.json.careerEvents[9] (Battle of Sector 001) | 17 | Correct | | | |
| c24.json.careerEvents[10] (Reman Coup) | 17 | Correct | | | |
| c24.json.careerEvents[11] (Living Construct Crisis) | 18 | Correct | | | |
| c24.json.careerEvents[12] (Attack on Mars) | 19 | Correct | | | |
| c24.json.careerEvents[13] (Romulan Supernova) | 19 | Correct | | | |
| c24.json.talents[0] (Controlled Force) | 22 | Correct | | | |
| c24.json.talents[1] (Emergency Response) | 22 | Correct | | | |
| c24.json.talents[2] (Friends in Low Places) | 22 | Correct | | | |
| c24.json.talents[3] (Gunship Diplomacy) | 22 | Correct | | | |
| c24.json.talents[4] (Measured Strike) | 22 | Correct | | | |
| c24.json.talents[5] (Tactical Maneuvers) | 22 | Correct | | | |
| c24.json.talents[6] (Throw Out the Manual) | 22 | Correct | | | |
| c24.json.shipTalents[0] (Advanced Targeting Systems) | 23 | Correct | | | |
| c24.json.shipTalents[1] (Astrometrics Lab) | 23 | Correct | | | |
| c24.json.shipTalents[2] (Bio-Neural Computing) | 23 | Correct | | | |
| c24.json.shipTalents[3] (Enhanced Impulse Thrust) | 23 | Correct | | | |
| c24.json.shipTalents[4] (High-Gain Transceivers) | 23 | Correct | | | |
| c24.json.shipTalents[5] (Regenerative Shielding) | 23 | Correct | | | |

## What was checked
- Every number, choice list, requirement, year range and page in the 32 entries against c24 pp. 8 to 23. The checks covered the section intros (p. 8 environments, p. 11 career, p. 13 events, p. 22 talents, p. 23 ship talents), the "Other Times and Places" and "Other Events" boxes (pp. 9, 13), the index (p. 128) and the back-cover counts (pp. 4, 132: 4 environments, 1 career, 14 events, 7 talents, 6 ship talents). All 32 are in the app; nothing is missing.
- The Core rules these plug into: Environment (pp. 115 to 116), Career Path (p. 120), the civilian move-a-point rule (p. 125), Career Events (pp. 128 to 129) and talents (p. 148).
- No 12-word (or even 8-word) run matches the book's text.
- History summaries: each is consistent with the book's entry. A few add canon detail that the entry doesn't print, but nothing contradicts it: Bajor "spiritual", Picard "assimilated" at Wolf 359, the "first" stable wormhole. "Billions died" in the Dominion War is backed by p. 2. The Tomed entry says "deadly", while p. 13 says the real event cost very few lives. The app's next sentence says it was staged, so this was not flagged.

## How the builder applies these options (src/lifepath.js, src/builder.js, src/rules.js, build.py)
Each of these matches the book:
- Environments: +1 to one of the two listed attributes, +1 to one of the three listed departments and a value (lifepath.js 91-102). The builder lists them as chosen only, never rolled (rollFor uses `roll`, which c24 entries lack). It calls them open to any species, as p. 8 says.
- Vigilante: 3 points as +1/+1/+1 or +2/+1, with at least one in Daring (lifepath.js 117-123). +2 goes to Security or Conn, and +1 to two other departments of the player's choice. The optional move takes 1 from a department this step didn't raise and gives it to another the step didn't raise (lines 131-139), which matches p. 12 and Core p. 125. The builder also asks for three focuses, a trait, a value and a talent.
- Career events: +1 to one of the two attributes, +1 to one of the two departments and one free focus (lifepath.js 154-171), as pp. 13 and 129 say. They can be chosen but never rolled. The same event can't fill both slots.
- Talents: the requirements parse correctly as two stat checks joined by "and" (rules.js talentReq 516). That includes Throw Out the Manual, whose book wording uses a comma.

Small points, none of them a rule change:
1. The app gives each c24 talent a department label (Security, Command, Conn, Engineering), and the builder shows it next to the requirement (builder.js 744). The book has no categories for these talents and says any character can use them (p. 22). The labels follow the requirements, so play is the same. They could read "24th Century Campaign Guide" instead, to avoid suggesting the book prints a category.
2. The "old enough to have been there" check (rules.js 1165) uses the character's age at the event's end, or at the campaign year if that comes first. The default minimum of 18 is a GM setting (campaign.js 64), not a book number. The book only says the character must be old enough to have taken part (p. 13), so this is an allowed reading. One wording glitch: the builder says "by its end" (builder.js 499) even when the campaign year falls before the event ends, as with a 2374 campaign and the Dominion War. In that case the age shown is the age in the campaign year.
3. The "After the TNG era ... (ask your GM)" group label and its hint (builder.js 105, 502) are the app's own advice. The book doesn't limit these events.
4. The c24 starship talents appear only in the library and in stat-block lookups (build.py 124, ships.js). The spaceframe builder offers only Core ship talents (spaceframe.js 5-8, group "Starship talents"). Page 23 says these six can be used at starship creation. This is a missing feature, not a misapplied rule.

## Summary
- Correct: 32
- Wrong: 0
- Incomplete: 0
- Page: 0
- Unclear in the book: 0
- Not in this book: 0
- Copied: 0

No non-Correct items. The builder applies all 32 options as the book does. Four small notes, none of which changes a rule: the invented talent categories, the "by its end" wording, the app's own after-TNG advice, and the spaceframe builder not offering the six c24 ship talents.
