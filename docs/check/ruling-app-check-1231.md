# Does the app follow the older rulings? (2026-12-31)

The active rulings before R173: 130. R173 to R192 were tested as they were built. The earlier checks compared rulings with the books; this one
compares the app with the rulings.

**Two passes.** The first matched 88 rulings to existing tests by the tests' titles. She asked why the tests weren't read in full;
reading them showed 27 covered only part of their ruling (R68's was the wrong test), and testing the missing parts found the two R122 faults below.

**Found and fixed**
- R07: a secret lie counted toward the cost of refusing, but not toward the liar's complication range (social.js soRange).
- R122: "Rifle mode, Out of Necessity" did nothing when tapped (attack.js didn't know the button).
- R122: a lethal attack only had a reminder, and its once-a-mission use wasn't kept. Now a button with the result takes the 1 Threat
  back, on the GM screen and the phone; a re-roll that fails on the GM screen adds it again.

| How it is covered now | Count | Rulings |
|---|---|---|
| New test, `oldrulings1231` | 35 | R05, R07, R10, R11, R12, R16, R18, R20, R22, R41, R43, R44, R48, R50, R62, R85, R95, R99, R100, R101, R107, R108, R109, R111, R112, R113, R116, R117, R119, R120, R126, R145, R159, R166, R170 |
| Its older test read whole; the rest added in `oldrulings1231b` (R140 in rules_test.js) | 27 | R14, R21, R24, R26, R33, R39, R45, R65, R67, R68, R72, R73, R81, R84, R94, R103, R121, R122, R129, R134, R135, R136, R140, R147, R150, R152, R167 |
| Its older test read, and enough as it is | 61 | R08, R09, R13, R15, R17, R19, R23, R31, R35, R38, R40, R42, R46, R51, R52, R53, R54, R60, R61, R63, R64, R66, R80, R83, R86, R87, R90, R91, R96, R97, R98, R102, R106, R114, R118, R123, R124, R125, R127, R128, R130, R131, R132, R137, R139, R141, R142, R143, R144, R146, R148, R149, R154, R155, R156, R158, R161, R162, R163, R164, R165 |
| Read in code at first, tested in the second pass | 2 | R104, R168 |
| Not built, so nothing to check | 2 | R49 (bridge stations), R153 (ship service years) |
| A way of working, not a rule | 3 | R92, R93, R157 |

## What still isn't tested
- Parts that are only words for the GM: an ally who follows the crew needs Direct for a major action (R14); a second major action comes after a
  successful task (R98); an emergency saucer rejoins only at a drydock (R40); repairing a Potent breach (R146).
- Out of Necessity for torpedoes and for breaking a disguise (R122): not built.
- The focus a role grants at creation (R61): the talent and species parts are tested.
- R15: the Founder's and Culluh's exceptions aren't in the app (neither has a card). A GM who adds one by hand, with Menacing in its rules,
  gets the Threat when it is revealed and has to take it back.
- Nine checks only look for the ruling's words in the data: R10, R68, R95, R101, R109, R111, R112, R116, R117.
- Most run on the GM screen. The phone shares rules.js; its own windows were checked only where a phone test does it.
