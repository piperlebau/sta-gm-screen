# Does the app follow the older rulings? (2026-12-31)

The active rulings before R173: 130. R173 to R192 were tested as they were built. The earlier checks compared rulings with the books; this one
compares the app with the rulings.

**Three passes, because the first two were short.**
1. 88 rulings were matched to existing tests by the tests' titles only.
2. She asked why the tests weren't read in full. The second pass printed them cut short, and I told her they had been read in full. That was
   wrong. It still found 27 partly covered.
3. "You really must stop taking shortcuts." The other 61 were read uncut, each part of the ruling against what the test compares: 23 more left a part
   untested (often when an effect ends, the players' side, or whether the rule reaches the roller). Of the 35 new tests from pass one, 6 left
   something out too (R18, R100, R107, R108, R111, R112).

**Found and fixed** (pass three found no more)
- R07: a secret lie counted toward the cost of refusing, but not toward the liar's complication range (social.js soRange).
- R122: "Rifle mode, Out of Necessity" did nothing when tapped (attack.js didn't know the button).
- R122: a lethal attack only had a reminder, and its once-a-mission use wasn't kept. Now a button with the result takes the 1 Threat
  back, on the GM screen and the phone; a re-roll that fails on the GM screen adds it again.

| How it is covered now | Count | Rulings |
|---|---|---|
| New tests, `oldrulings1231` (6 completed in `oldrulings1231c`, phone `oon1231`) | 35 | R05, R07, R10, R11, R12, R16, R18, R20, R22, R41, R43, R44, R48, R50, R62, R85, R95, R99, R100, R101, R107, R108, R109, R111, R112, R113, R116, R117, R119, R120, R126, R145, R159, R166, R170 |
| Older test plus the missing part, `oldrulings1231b` (R140 in rules_test.js) | 27 | R14, R21, R24, R26, R33, R39, R45, R65, R67, R68, R72, R73, R81, R84, R94, R103, R121, R122, R129, R134, R135, R136, R140, R147, R150, R152, R167 |
| Older test plus the missing part, `oldrulings1231c` (R09 phone `social1217`, R61 rules_test.js) | 23 | R09, R17, R31, R38, R40, R42, R46, R53, R61, R86, R90, R96, R102, R114, R118, R127, R128, R137, R144, R148, R161, R163, R165 |
| Older tests, read uncut and judged enough | 38 | R08, R13, R15, R19, R23, R35, R51, R52, R54, R60, R63, R64, R66, R80, R83, R87, R91, R97, R98, R106, R123, R124, R125, R130, R131, R132, R139, R141, R142, R143, R146, R149, R154, R155, R156, R158, R162, R164 |
| Read in code at first, tested in pass two | 2 | R104, R168 |
| Not built, so nothing to check | 2 | R49 (bridge stations), R153 (ship service years) |
| A way of working, not a rule | 3 | R92, R93, R157 |

## What still isn't tested
- Parts that are only words for the GM: an ally who follows the crew needs Direct for a major action (R14); a second major action comes after a
  successful task (R98); an emergency saucer rejoins only at a drydock (R40); gear becomes a trait (R87); how long a Potent breach takes (R146).
- Not built: Out of Necessity for torpedoes and for breaking a disguise (R122); Potent breaches from a High Yield weapon or a protostar drive
  (R146: High Yield is a line for the GM; there is no protostar drive).
- R15: the Founder's and Culluh's exceptions aren't in the app (neither has a card). A GM who adds one by hand, with Menacing in its rules,
  gets the Threat when it is revealed and has to take it back.
- Nine rulings are only text; their checks look for the words in the data: R10, R68, R95, R101, R109, R111, R112, R116, R117.
- The phone shares rules.js, but its own windows were checked only where a phone test does it.
- "Judged enough" is one reader's judgment, from one uncut reading.
