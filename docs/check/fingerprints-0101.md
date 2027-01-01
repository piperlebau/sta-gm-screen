# AI fingerprints, 2027-01-01

Checked on a build of the working tree from 08:23. Line numbers are from the repo after commit f88be87. Counts marked (hand) I counted by reading. The rest are searches.

## Builder

1. "Seven steps that tell your backstory: species, where you grew up, career and the events that shaped you."
   `src/builder.js:296`
   Use: "Seven steps." Keep the sentences after it about rolling, Jem'Hadar, Vorta and Lanthanites. The step tabs already name the steps.
2. "A colony at the edge of known space or on a tense border. Frontier folk are tough, stubborn and ready for trouble."
   `data/lifepath.json:68`
   Use: "A colony at the edge of known space, or on a tense border."
3. "One of your people's oldest, most successful colonies: proud, independent, used to managing on its own."
   `data/lifepath.json:49`
   Use: "An old, successful colony of your own people. It runs its own affairs."
4. "A home full of art and creativity, with every chance to express yourself and learn the great works of many cultures."
   `data/lifepath.json:181`
   Use: "Your home was full of art from many cultures."
5. "A researcher or engineer chasing the next big discovery, usually in one specialist field."
   `data/lifepath.json:585`
   Use: "A civilian researcher or engineer, usually in one field."
6. "Precision, discipline and self-control."
   `src/builder.js:258`
   Use: "Careful work and keeping calm. Ranged attacks use it." The other 11 lines in this box have the same build. Rewrite them as what you would roll each one for.
7. "Your family, education and early influences, and whether you accepted them or rebelled."
   `src/builder.js:388`
   Use: "Choose an upbringing, then accept it or rebel." Keep the sentence after it with the points.
8. "Two turning points in your career."
   `src/builder.js:459`
   Use: "Roll or choose two career events." Keep the sentence after it with the points.
9. "Who your character is. Role and rank are often decided with the rest of the group."
   `src/builder.js:583`
   Use: "Groups often decide roles and ranks together." The Role label then loses "(often decided with the group)".
10. "Three more values, six focuses, four talents and the other departments. Anything you skip stays open."
   `src/builder.js:635`
   Use: "All optional: three more values, six focuses, four talents, four departments."

Look:

- Every step has one layout: orange title, grey paragraph, stack of boxes, right-hand panel, Back, Next. Four of them add a round Roll button. Species, Career and Talents need different screens.
- The Species step is 74 navy boxes with thin outlines. Each has a bold name and three grey or orange lines. Nothing looks different when you scroll.
- "Seen in" is orange and runs to 26 titles for Vulcan. It is the brightest and longest line in the box, and the least useful. The +1s are grey.
- Environment, Upbringing and Career boxes hide what each choice gives. You see the attributes and departments only after you pick.
- After a pick, the name shows twice within four lines: once in the box, once as a purple heading. This happens on 4 steps.
- A finished step says so three times: purple tab, green "This step is complete." box, orange "ALL SET FOR THIS PICK".
- The LCARS part is a fixed elbow and three thin bars. No number or control sits in it except "STA 2E". Below it is a web form with full-width fields.
- "My rulebooks" and "Roll a d20" are round. Attribute buttons are square. Tabs are square with round ends. Back and Next are half round. Shape means nothing.
- At 1280 wide, All at once and Done leave the right third of the screen empty.
- "My rulebooks" shows the browser's own white Choose File buttons.

## Phone

1. "The block at the top says when it's your turn."
   `src/player.js:406`
   Use: Cut it. The block says READY.
2. "Rules has search and every rules section, starting with On your turn. Help, beside it, turns these notes on and off."
   `src/player.js:410`
   Use: Cut it. Both are tabs in plain view.
3. "Change your own Stress and Determination with − and +. The GM sees every change."
   `src/player.js:408`
   Use: Cut it. The buttons sit beside the numbers.
4. "Doubt what you hear? Your GM calls for a roll; it never says whether anyone lied."
   `src/player.js:235`
   Use: "The GM calls for a roll. The roll won't show whether anyone lied." The button already asks the question.
5. "Ask someone here for something: you roll first, then they resist."
   `src/player.js:236`
   Use: "You roll first. Then they resist."
6. "The crew's shared pool, up to 6. You earn it with extra successes on a roll, and spend it to buy dice or do more. Spend it here: the GM sees each spend."
   `src/player.js:2304`
   Use: "Shared by the crew. Maximum 6. Each success over the Difficulty adds 1."
7. "The GM's pool. It grows when the crew takes risks or pays with it, and the GM spends it to make trouble for you."
   `src/player.js:2309`
   Use: "The GM's pool. Some risky actions add to it. So does adding Threat to pay for something."
8. "The GM has your roll. Now send the hit, below."
   `src/player.js:1463`
   Use: "Hit not sent yet."
9. "Lies they believe and evidence they accept make it harder to refuse; your GM tracks those, and may add a trait."
   `src/player.js:247`
   Use: "Each lie they believe makes refusing harder. So does each piece of evidence they accept. The GM adds these, and any traits."
10. "No gear list yet: your GM can fill in your standard issue."
   `src/player.js:2401`
   Use: "No gear yet. The GM adds your standard issue."

Look:

- Rules, Species: the +1s print on top of the names. Andorian, Betazoid, Cardassian and Denobulan can't be read at 390 wide.
- The roll window has small label pills in different widths: ATTRIBUTE and DEPARTMENT are wide, FOCUS and DICE are narrow. The attack window does the same with WEAPON, TARGET and INJURY.
- The sheet has grey, blue and orange buttons. Orange marks "Is someone lying?" and "Make a request", with no reason given.
- "Is someone lying?" and "Make a request" each carry a caption of two or three lines beside the button.
- The result screen stacks three panels: a filled box, an outlined box, and a plain field. All three are about Momentum.
- "Our ship" has no section bar. Every other section on the sheet has one.

## Player Reference

1. "summary: PGUIDES[s.id].steps[0],"
   `src/reference.js:21`
   Use: No summary. This line copies step 1 of each guide into the list and into bold text above the steps. On an open guide, step 1 appears twice on one screen.
2. "Every uncertain action uses this roll. The GM gives you the Difficulty before you roll, so you can decide what to spend."
   `data/player_rules.json:7`
   Use: "The GM tells you the Difficulty before you roll."
3. "Spend it for a powerful boost when one of your values, or a mission Directive, supports what you're doing."
   `data/player_rules.json:159`
   Use: "Spend it when one of your values, or a mission Directive, supports what you're doing."
4. "The standard spends, plus extra severity, disarming and more."
   `data/player_rules.json:481`
   Use: "Momentum spends you can use in a fight." The table below lists them.
5. "A marked box, halfway and three-quarters along. Filling it changes the situation: better, worse or just different, as the GM decides"
   `src/terms.js:50`
   Use: "A marked box at the halfway or three-quarter point of the track. When it is filled, the GM decides what changes."
6. "Blue-skinned, passionate people from a frozen moon, with strong traditions of honor and ritual."
   `data/species_core.json:6`
   Use: "They come from Andoria, a frozen moon. Their skin is blue and they have two antennae. Honor and ritual matter to them."
7. "Agile, cat-like people from Cait with a proud martial past and a deep love of art, philosophy and family."
   `data/species_a.json:303`
   Use: "They look like cats and come from Cait. Their past was martial. They value art, philosophy and family."
8. "Disciplined, honorable warriors with mineral-laced bones, famed as mercenaries who keep contracts to the letter and avoid cruelty."
   `data/species_a.json:142`
   Use: "Known as mercenaries. They keep a contract exactly and avoid cruelty. Their bones contain minerals."
9. "Open, generous people of the Federation's famed pleasure planet, with a ceremonial culture and a patient, peaceful outlook."
   `data/species_b.json:605`
   Use: "They come from Risa, the Federation's pleasure planet. Their culture is ceremonial. They are generous and patient, and avoid conflict."
10. "Sociable, long-lived and endlessly curious people from Denobula, with large communal families."
   `data/species_core.json:87`
   Use: "They come from Denobula and live a long time. Large families share a home. They are sociable and very curious."

Look:

- The Species overlap is here too.
- The bar of segments under the search box has no label and no numbers. On Starships it has about a dozen pieces.
- The next column shows as a cut-off strip at the right edge. It looks like a fault.
- Every open entry has one layout: title, grey path, orange note, bold sentence, plain paragraph, blue "Also" with bullets, navy Example box.
- Talents open to a nearly empty screen. The list could show When and Effect.
- My character is two web forms on black.

## GM screen

1. "Make most tasks Difficulty 1 or 2. Save 4 and 5 for when the scene demands it, and ease off when the dice run cold."
   `data/gm.json:38`
   Use: "Use Difficulty 1 or 2 for most tasks. Use 4 and 5 only when the scene needs it. Lower it when the players keep rolling badly."
2. "Seven ways to change the scene with Threat, from flickering lights to ending it outright."
   `data/gm.json:293`
   Use: "Seven ways to spend Threat on the scene. One ends it."
3. "It suits staying unnoticed, crossing unstable ground, touchy negotiations, and tampering with secured technology."
   `data/gm.json:504`
   Use: "Use it for stealth, unstable ground, tense negotiations, or tampering with secured technology."
4. "Where are we, and what is in the way? "Darkness" makes seeing harder."
   `src/guide.js:129`
   Use: "Name the place. Add a trait that changes what people can do there."
5. "Bring in trouble"
   `src/guide.js:144`
   Use: "Add an NPC and attack". Keep the line under it.
6. "It wraps this scene up and starts the next one."
   `src/guide.js:153`
   Use: Cut it. The title and the button both say End the scene.
7. "Where does the story go next?"
   `src/roster.js:1640`
   Use: "Next scene". The line for End the session, "The story carries on next time.", becomes "Momentum, Threat, Determination and injuries stay as they are."
8. "How much they have suffered. They can take more, up to the maximum, to avoid an Injury."
   `src/roster.js:313`
   Use: "Take Stress, up to the maximum, to avoid an Injury."
9. "A tired Romulan customs officer who takes bribes but hates being lied to"
   `src/gen.js:84`
   Use: "Species, job, what they want". We made this example up.
10. "Dominion's primary fighter, a fast and fearsome attack craft"
   `data/ships.json:709`
   Use: "The Dominion's main fighter. Fast."

Look:

- The Scene view lists everyone twice: tiles in the middle and rows on the right, with the same Stress or Shields numbers.
- With no characters, the same advice and an Add a character button each appear twice on one screen.
- A character's card has seven actions in five styles: blue, red, yellow, purple, outline. Use a value is outlined and Position is solid, with no reason you can see. All the widths differ. Turn done drops to a line of its own.
- The hit window gives the severity three times above the buttons: in the red strip, as "Severity 3." and as "1. Severity: 3."
- Campaign settings, NPC maker, spaceframe builder, rulebooks and backup are stacked web form fields under a pink line.
- End the mission puts sentences inside full-width purple bars with checkboxes. They look like buttons.
- The made NPC repeats one phrase, "Attempting Security tasks in combat", in three of its four rules. The fourth changes only the first word.
- First session has two buttons on each step, one of them always "Show me".
- The Momentum window shows a grey, disabled Spend button on every row when the pool is 0.
- Notes uses a typewriter font found nowhere else.

NPC and ship descriptions: 31 of 31 NPC lines start with a fragment and no verb. "Ferengi captain-businessman, cunning in trade and command." (`data/npcs.json:1182`) could be "Ferengi captain. Runs the ship as a business." "Dated but capable main Cardassian battle cruiser" (`data/ships.json:555`) could be "The main Cardassian battle cruiser. An old design."

## Patterns

| Pattern | Count | Where |
|---|---|---|
| Description whose first sentence is a fragment | 182 of 197 (hand) | species 73, spaceframes 32, NPCs 31, builder picks 24, ships 16, 24th century entries 6 |
| Description that opens with two or three adjectives in a row | 49 of 74 | species |
| Three or more items in a row, for rhythm or by habit | 54 of 209 (hand) | species 22, builder picks 11, attribute and department meanings 8, spaceframes 6, 24th century entries 3, NPCs 2, ships 2 |
| One-sentence species line, 11 to 33 words, middle value 18 | 72 of 74 | species |
| Fragment, colon, list | 12 | builder picks 7, 24th century entries 3, species 1, ships 1 |
| "The GM screen isn't open" worded differently | 9 wordings in 18 lines | phone 17, builder 1 |
| "Leave it for later", "as you play", "stays open" | 14 lines | builder |
| "Pick what fits", "whatever fits" and close variants | 21 lines | all pages |
| "Attributes start at 7 and departments at 1. Raised ones are highlighted." | 10 screens | builder |
| The player is told that the GM sees it or has it | 8 lines | phone |
| Promise about safety or privacy | 7 lines | builder 2, GM 4, reference 1 |
| Step 1 of a guide printed as its own summary | 8 of 8 guides | Player Reference |
| "You also gain a talent" or "picked in Step 7" on its own line | 3 steps | builder |
| Invented example | 6 found | "Ensign T'Lara", "U.S.S. Calloway", "Let us through to engineering", the Romulan customs officer, "Lt. Oyelaran", "Ensign T'Lir" |

"Not X, but Y" is rare. I found no closing morals on the rules pages.

## Ranking, most to least AI-looking

1. Builder
2. Player Reference, species lists
3. GM screen: set-up windows (campaign settings, NPC maker, spaceframe, rulebooks, backup)
4. Phone: sheet and help
5. GM screen: NPC and ship descriptions, First session
6. Player Reference, rules and words
7. GM screen: Scene and character cards
8. GM screen: rules pages and Step by step
9. GM screen: attack, fire, social request and roll windows

## Not opened

- Phone: supporting cast with anyone in it (I saw only an empty window), ship roll, resist roll, being hit, the join page.
- Player Reference: My character and Our ship with something loaded. I opened one entry in each tab.
- GM screen: NPC squads, creature maker, editing a character or ship, First Aid, Trauma, recurring NPCs, practice scenes, personal logs, Reputation, Ask Claude answers, the adventure after preparing it, a second roll after a complication. I opened one entry in each rules tab.
- Builder: official sheet, printed record, mixed heritage, Borg implants, historical events with a campaign year, Send to the table.
- Talents: I read the lists and a few entries, not all 171.
- I read the words of windows I did not open from the code only where the search found them. I did not check any of this against the books.
