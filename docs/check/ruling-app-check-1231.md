# Does the app follow the older rulings? (2026-12-31)

The active rulings before R173: 130. R173 to R192 were tested as they were built. (The earlier checks compared rulings with the books; this one
compares the app with the rulings.)

**One mismatch, fixed:** R07. A secret lie counted toward the cost of refusing, but not toward the liar's complication range (social.js soRange).

| How | Count | Rulings |
|---|---|---|
| New test, `oldrulings1231` in gm_test.py | 35 | R05, R07, R10, R11, R12, R16, R18, R20, R22, R41, R43, R44, R48, R50, R62, R85, R95, R99, R100, R101, R107, R108, R109, R111, R112, R113, R116, R117, R119, R120, R126, R145, R159, R166, R170 |
| A test that already named the ruling | 41 | R14, R39, R42, R66, R73, R81, R83, R87, R90, R91, R94, R96, R97, R102, R103, R106, R114, R118, R121, R122, R123, R124, R125, R127, R128, R129, R130, R131, R143, R144, R146, R147, R148, R149, R150, R152, R154, R155, R156, R158, R163 |
| A test of the same rule, matched to the ruling today | 47 | R08, R09, R13, R15, R17, R19, R21, R23, R24, R26, R31, R33, R35, R38, R40, R45, R46, R51, R52, R53, R54, R60, R61, R63, R64, R65, R67, R68, R72, R80, R84, R86, R98, R132, R134, R135, R136, R137, R139, R140, R141, R142, R161, R162, R164, R165, R167 |
| Code read only, no test | 2 | R104, R168 |
| Not built, so nothing to check | 2 | R49, R153 (bridge stations; ship service years) |
| A way of working, not a rule | 3 | R92, R93, R157 |

## What this doesn't show
- The 88 older tests were matched by their title and what they compare, not each reread line by line against the ruling.
- Eight of the new checks only look for the ruling's words in the data: R10, R95, R101, R109, R111, R112, R116, R117.
- The new tests run on the GM screen. The phone shares rules.js, but its own windows were checked only where a phone test already did.
- R119: tested for ships; the personal attack part is a reminder in the roller, read only.
- R15: the Founder's and Culluh's exceptions aren't in the app (neither has a card). A GM who adds one by hand, with Menacing in its rules,
  gets the Threat when it is revealed and has to take it back.
