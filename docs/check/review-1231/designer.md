# Designer's review: GM screen, player phone, Player Reference, builder

Pictures are in /tmp/review/designer/shots/ (add .png). "GM" = the GM page at 1280 by 670 unless a size is given. I saw no script errors reported, but the shortcut I drove the pages with may have hidden some.

## Part 1: findings

### Must fix

**1. Closing a roll on the GM screen throws away its Momentum without a word**
- Where: GM > Roll > a character, attribute, department > Roll > succeed with Momentum left > Close.
- Saw: the window closes and the pool doesn't change. The log still says "2 Momentum". Seen twice. The phone does it right: "2 Momentum isn't saved yet. Tap Done to keep it, or Close again to let it go."
- Why: points the players earned vanish, and the log suggests they were banked.
- Picture: v_close1, v_close2; the phone's warning is in strip_q.

**2. "What can it buy?" destroys the roll you are deciding on**
- Where: same result window > What can it buy?
- Saw: the rule opens and the result window is gone. Closing the rule returns to the scene. Roll opens a blank setup. The Momentum is lost. Seen twice.
- Why: the help link for spending Momentum costs you the Momentum.
- Picture: gm_buy, v_help2.

**3. Cancelling "Resolve hit" loses the hit**
- Where: a player sends a hit from the phone > GM, To handle > Resolve hit > Escape.
- Saw: the card left To handle, and the Klingon was neither hit nor marked as having evaded. I used Escape; I did not test the Cancel button separately.
- Why: a GM who looks away from the window drops a player's success.
- Picture: gm_phonehit2, gm_resolve, gm_lying.

**4. Phaser type-2 has two severities**
- Where: GM > Rules > Gear > Weapons says 4. The NPC maker gives 4. Sova's sheet, phone and Attack window say 3.
- Why: it changes who is Defeated. I'm unsure of the cause: it may be only the sample character's data. Check it either way.
- Picture: gm_weaponsrule, gm_sheet4, strip_m.

**5. Practice covers its own instructions**
- Where: GM > Rules > Step by step > Someone gets hit > Practise with a test character.
- Saw: the test character's card opens on top of step 1, hiding "Try it: Attack with the Klingon Warrior" and the Attack button. In the list, the test character's row sits over the Klingon Warrior's name. Escape clears it.
- Why: this is the feature for people who don't yet know what to do.
- Picture: gm_practice (covered), gm_practice2 (clear).

**6. Player Reference, My character, is a bare web form**
- Where: Reference > My character.
- Saw: white boxes, the browser's own "Choose File / No file chosen", the word "Or" stranded at the end of one line with "paste a character code" on the next, and "Ship code" hanging off a corner.
- Why: it's the one page that looks unfinished, and it's for players.
- Picture: strip_ref, second screen.

**7. A phone window can scroll right off the screen**
- Where: phone > Momentum, or a roll result > keep scrolling past the end.
- Saw: the window slides off the top. What remains is a dimmed page with nothing to tap. Seen in two windows.
- Unsure: I could only test with a mouse wheel. Try it with a finger; if touch does the same, it's a Must fix.
- Picture: strip_roll (fourth), strip_q (right).

### Should fix

**8. "Is someone lying?" gives no sign that it worked**
- Where: phone, with an NPC revealed > Is someone lying?
- Saw: nothing changes on the phone, even after 1.5 seconds. The GM did get the request.
- Why: players will tap it again and again. Picture: strip_rules (first two), gm_lying.

**9. The GM's lie card asks for a roll but doesn't offer one**
- Where: GM > To handle > Lie check.
- Saw: "Call for a roll anyway, so they can't tell", with only a Done button. Add Ask to roll. Picture: gm_lying.

**10. Opening any phone window loses your place**
- Where: phone > scroll to the bottom > Ask for gear or Supporting cast > close.
- Saw: the page behind jumps to the top as the window opens, and stays there. Picture: strip_cast, strip_use.

**11. Shields say two things at once**
- Where: GM, at no alert > the ship's card.
- Saw: the card says "Shields lowered 0 of 0"; the list beside it says "Shields 0 of 18" with an empty bar. An empty Stress bar means healthy, so an empty Shields bar reads as either "fine" or "gone". The phone writes "18 / 18".
- Fix idea: "Shields down (18 when raised)". Picture: gm_shipcard, gm_battle.

**12. Ships in the scene have no sheet**
- Where: GM > U.S.S. Calder or the Warbird in the list.
- Saw: characters and NPCs have Sheet. Ships don't, and tapping the ship's name on the card did nothing. I found no way from there to systems, weapons or talents. Players can see the Calder's systems on their phones.
- Picture: gm_shipcard, gm_enemyship.

**13. Greyed-out buttons hide their reason**
- Where: GM > ship card, weapons not armed > Fire.
- Saw: Continue to the roll is grey. The reason ("The weapons aren't armed: take Prepare") is further down, out of sight. Put the reason beside the button.
- Picture: gm_fire.

**14. The main button moves from side to side**
- Where: GM windows. Left: Save, Add to roster, Add, Obtain, Continue. Right: Roll to hit, Send, Roll Guard, Record it, Apply damage. Close is at left before a roll and in the right-hand group after it.
- Why: a GM in a hurry works by position. Picture: gm_edit against gm_attack2; gm_atk4 against gm_atk5.

**15. Two stacked footers eat the window**
- Where: GM > Ask to roll, Position, Use a value, Gear, Describe an NPC, Take damage, Fire; most phone windows.
- Saw: a bar with the action, then a line, then another row with only Close. On Ask to roll they take about 200 of 530 pixels, so attribute and department are out of sight. In Position, "In charge here" continues beneath the bar.
- Picture: gm_ask, gm_position, strip_roll.

**16. Choices and endings cut off at the fold**
- End scene says "Or stop here:" and shows nothing under it; End the session and End the mission are below.
- Take a hit shows Evade, but Take the hit is a sliver.
- Picture: gm_endscene, gm_hit.

**17. Whole sentences in narrow capitals on buttons**
- Where: GM > Use a value; Attack with a Charge weapon.
- Saw: "IT GETS IN THE WAY, AND THEY GIVE IN TO IT: GAIN 1 DETERMINATION" over four lines. Other buttons already solve this with a short title and a small line of normal text.
- Picture: gm_value, gm_attack2.

**18. Defeated makes the needed button look dead**
- Where: GM > Sova after Take the hit.
- Saw: the whole card dims, including Revive (First aid), the one thing to press. Measured contrast: Take a hit 2.5 to 1, the name in the list 3.4, Revive 4.5. Dim the card, not the buttons.
- Picture: gm_hit2.

**19. Builder warning has unreadable buttons**
- Where: builder > Species > Next without choosing.
- Saw: "Show me" and "Next anyway" are black on navy, 2.0 to 1. Picture: b1.

**20. White default box in the NPC maker**
- Where: GM > NPCs > Make an NPC > Species, "Type to find a species". Picture: gm_make3.

**21. Default file picker in Campaign file**
- Where: GM > Campaign > Campaign file.
- Saw: the app's button and the browser's "Choose File / No file chosen" side by side. A space is missing in "not included:set up your rulebook PDFs".
- Picture: gm_campfile.

**22. Ability chips have no inside margin**
- Where: GM > any character's card.
- Saw: the words touch the border on both sides. "Keep", one row up, is spaced properly. This is the most visible flaw on the most used screen.
- Picture: gm_sheet, gm_npclive2.

**23. Two different cards for the same NPC**
- Where: GM > NPCs page > tap an NPC in the list, against the same tap on the Scene page.
- Saw: a navy pop-over with square filled chips against a black framed card with outlined chips. In the pop-over, Reveal to players breaks through the dashed border.
- Picture: gm_npclive against gm_npclive2.

**24. The sheet on the card shows one strip at a time**
- Where: GM > Sova > Sheet.
- Saw: about 130 pixels are left for the sheet, and the attribute numbers are cut in half. Then there is a third level, Full sheet.
- Picture: gm_sheet, gm_sheet2.

**25. Describe an NPC leads nowhere on this setup**
- Where: GM > NPCs > Describe an NPC > type > Write the NPC.
- Saw: only after you type does it say no AI model is set up and to see README.txt. Say so first, or hide the button. Picture: gm_describe2.

**26. Same thing, different names**
- Add a character opens "Add to roster"; the panel is "In this scene".
- "Describe an NPC" is "Generate an NPC" there.
- Attack / Fire; Take a hit / Take damage.
- Adversary / Hostile, Ally / Friendly, on one card.
- Turn done / Next: the players' turn.
- "What can it buy?" / "Momentum spends", for one button.
- "Someone gets hit" (GM guide) / "Attacking and getting hit" (Reference).
- GM: "It gets in the way, and they go against it / give in to it". Phone: "Challenge it / Comply with it".
- "Lt.", "Cmdr." but "Lieutenant (junior grade)", which takes three lines on a phone.
- Tab Words, heading Glossary.
- Pictures: gm_addchar, gm_adversary, strip_use, strip_ref2.

**27. The Momentum list shows the same spends twice**
- Where: GM > the word Momentum.
- Saw: one list for common, one for combat. Create a trait / Alter trait and Swift action / Extra major action are pairs with different words. Four more spends are in both lists. Picture: gm_momword.

**28. Species cards repeat themselves**
- Where: GM or Reference > Species > Andorian.
- Saw: the description is printed twice in a row, the attribute bonuses twice, and everything else sits under "Also", including the species ability as a plain bullet. Fourteen titles are listed. Picture: gm_andorian, strip_ref2.

**29. Talent list doesn't use the template**
- Where: GM > Rules > Talents.
- Saw: Proud and Honorable runs on as "When: ... Effect: ... Cost: ..." in one grey paragraph; its neighbours are plain prose. "Andorian, or gamemaster's permission" squeezes the name to three lines. Picture: gm_talents.

**30. Rules pages scroll sideways with no signposts**
- Where: GM > Rules. Phone and Reference too.
- Saw: a cut-off column at the right edge and an unlabelled bar of segments below. Starships and Talents have 12 columns each. The segments could carry their topic names.
- Picture: gm_rstar, g1024_e.

**31. Stripes hide where a rule ends**
- Where: GM > Rules > Tasks, Difficulty column.
- Saw: a table's last striped row runs into the next rule's stripe, so "Difficulty 0 and rounding" looks like part of row 5. Picture: gm_rules2.

**32. Searching "phaser" doesn't find a phaser**
- Where: GM > search "phaser".
- Saw: 48 results; first is Pulse Phaser Cannons, and the table with the phasers is fifth, named only "Weapons". Picture: gm_search.

**33. Rows that open look the same as rows that don't**
- Phone: talents open when tapped but look just like focuses, which don't. Gear categories (Items, Armour, Teams, Weapons) have no arrow, yet the page says "Tick what you want."
- GM ship card: Reserve Power is tappable; the two orange chips beside it aren't.
- Builder start: the two big choices look like notices.
- Pictures: strip_ph2, strip_use, gm_shipcard, b0.

**34. "Success", then "Miss, Miss"**
- Where: phone > attack with 0 opposing successes > roll high.
- Saw: a big "Success, 0 successes against Difficulty 0" above two dice marked "Miss", then "Hit". Use "No success" for a die and keep Miss for attacks. Picture: strip_roll.

**35. The player isn't told what the roll is for**
- Where: GM > Ask to roll > quick pick "Scan or analyse" > Send.
- Saw: the phone says only "Reason + Science, Difficulty 1." A white outline also boxes the window. Picture: strip_ask.

**36. Phone rule pages drop the LCARS frame**
- Where: phone or Reference > any rule.
- Saw: a plain navy sheet; rail, colour and heading bar are gone. Picture: strip_s1 (first), strip_ref2.

**37. Ship numbers fall out of line on the phone**
- Where: phone > Our ship.
- Saw: "Communications" with its 9 on the next line, in uneven columns. The attribute list higher up is exactly right; use it. Picture: strip_ph2, strip_s1.

**38. The Scene menu stays open over the card**
- Where: GM > the Scene button beside the title > tap another character.
- Saw: it still covers Attack, Request and Take a hit. The rail also has a Scene button, so one word does two jobs. Picture: gm_hit3.

**39. Turn message printed inside the wrong card**
- Where: after T'Resh's turn, with the Klingon's card open.
- Saw: "T'Resh's turn is done" and three wide buttons inside the Klingon's card, pushing Notes and Rolls off the screen. Picture: gm_phonehit.

**40. 1024 by 768 wastes a row**
- Saw: Roll and Undo wrap to a nearly empty line of their own, and with an NPC open Notes and Rolls are off the screen. The rest holds up. Picture: g1024_b.

**41. Join code has almost no white margin**
- Where: GM > Join code.
- Measured: 6 pixels, about half a square, on black. QR codes are meant to have four squares. Some cameras may struggle; I couldn't test one. Picture: gm_join.

**42. Attack picks a crewmate as the target**
- Where: GM > Sova > Attack, before any enemy was in the scene.
- Saw: Ilen Torrak is chosen, with no remark. Seen in gm_attack2, where his row is tagged Target.

**43. Stations is one very long page**
- Where: GM > ship > Stations.
- Saw: about 20 actions in one scroll. "Reroute" is jammed against the next heading. The five groups should be tabs. Picture: gm_stations, gm_stations2.

### Small

44. Trait window: + is on the left and − on the right, the reverse of everywhere else; it doesn't say what potency does (gm_trait).
45. The roster tag "On phone" overlaps the name and Stress line (gm_ask3). "Rolling" stays after the roll is done (gm_atk5).
46. Two lines under the title with nothing between: Position, Trait, Campaign settings (gm_position, gm_trait).
47. Row labels are about 8 pixels taller than their choices: Type, Time, Kind, Weapon (gm_make, gm_fire). In Edit they match.
48. The ring around a chosen button, and the white focus outline, are clipped at the left edge (gm_attack2, gm_notes).
49. Filler or repeats: Take a hit gives the severity three times and ends "Choose below how it is taken"; "security of the Starfleet (Human). Made with the NPC maker."; "Plain equipment traits."; "Type them in.." with two full stops; "1 need you" (gm_hit, strip_atk, gm_newchar).
50. Proofreading notes shown as NPC descriptions: "Focuses as printed (p. 356), though they match T'Mek's list word for word". They belong in a footnote on the card (gm_npcs).
51. Notes boxes use typewriter text and neutral grey, unlike anything else. The guides list shares that grey (gm_allnotes, gm_steps).
52. NPCs page: "Showing 47 of 47" sits high, Book only is a different button, and the left half goes blank beside Starships (gm_npcs, gm_creature2). Filters: the Group row wraps under its label (gm_npcfilters).
53. The NPC maker's Rank is a drop-down for Starfleet and buttons for Klingons, so the page jumps (gm_make, gm_make2).
54. An enemy ship is red in the list but blue on its card; an ally keeps the enemy red (gm_enemyship, gm_adversary).
55. The Warbird's shields bar is one flat strip; other bars have segments (gm_shipadded).
56. Gear and Full sheet touch (gm_sheet4). "More" sits high in its button (gm_newchar).
57. Spelling is mixed: armor and armour; "dishonorably" in the talent, "dishonourably" in the roll window.
58. Phone: My turn and Help both turn white, so both look chosen; Help on the Rules page changes nothing you can see (strip_rules).
59. Phone: after a good roll, Recover Stress comes first although nobody listed had any Stress (strip_res).
60. Phone: "Traits and weapons" lists only weapons. T'Resh's Nerve Pinch is in the attack list but not there (strip_atk, strip_ph2).
61. Who is yours? "Make a character" is brighter than the names, and the note explains two choices that aren't on that page (ph_pick).
62. Glossary isn't in alphabetical order (strip_ref2).
63. Reference: an empty band at the foot of every page (strip_ref).
64. Builder: the step bar is cut at "7C PERS"; lines spread apart wherever a page link falls in text; a collapsed panel leaves an empty strip (b0, b1).
65. Builder: three screens are titled "Step 7"; tab "7A Limits" opens "Finishing Touches"; six bare boxes are all labelled "Focus" with no suggestions, though values and pastimes have them (grid_b2).
66. Builder, All at once: the tally bar floats over the choices, and you never see the finished character before sending (ba1, ba5).
67. Session at the top of the rail looks like a display but is a button (gm_sheet).

## Part 2: templates

### The ability template
**It works. Keep it.** When, Effect, Cost and Page can be scanned in about a second. It is already on GM cards, the full sheet, NPC and ship cards, the NPC maker, the phone and the builder. What to finish:
- **Sort the text, don't just box it.** Mental Discipline puts two abilities and a cost ("take 2 Stress") under Effect. Intense starts "After a successful task..." and Back-Up Plans "Whenever you or an ally fails...": both belong in When.
- **Use it where it's missing:** the species card, the Talents list, and the roll window, which has an older one-line wording.
- **Add Needs as a row.** The builder puts it in the heading; the rule card puts it in orange above.
- **One label, one page link.** The rule card says "Talents, General" then "General talent", and links the page twice.
- **Fix the Page row in the builder:** the link hangs about 12 pixels below its label, on every talent (b7b2).
- **Order:** When, Cost, Effect is how a player decides. I'd try Cost second; that is taste, not a fault.
- For lists: name, label and the Effect line only. Tap for the rest.

### What else should share one
In order of value.

**1. Weapon.** Name; severity as a number block; Melee or Ranged; Stun, Deadly or both; size; qualities, each tappable; cost. The best version exists already in the Gear list.
- GM sheet: bullet, "Phaser type-2 Ranged, Stun/Deadly 3, 1H, Charge"
- NPC card: the same with a colon; cost in brackets
- Phone: a sentence with a full stop
- GM Attack: number block, "Ranged, Charge"
- Phone Attack: no number block, "Melee, Stun 2"
- Gear list: labelled grid
- Ships: "damage 8, Medium" / "Energy, Medium range, damage 9" / "Phaser Arrays (8)"
- Wording: "Stun/Deadly 3" and "Stun or Deadly 5" on one sheet; "Unarmed Strike" and "strike"; "Opp. 1" and "Escalation 2" in one table

**2. Attributes and departments (and ship systems).** One grid, one number style.
- Card sheet: orange numbers under labels
- Full sheet: blue typewriter numbers at the right
- NPC and ship cards: bold in plain text
- Edit: black on purple, number top left
- GM roll: number block at left; phone roll: number top left
- Phone sheet: two ruled columns (the clearest to read)
- Builder: three ruled columns

**3. Dice result.** Outcome, successes against Difficulty, dice, then one "what now" area, in that order. GM and phone are close. Differences: the GM shows the target as blocks and the phone as an orange sentence; only the phone warns about unsaved Momentum.

**4. Window.** Title, body, one footer: Close at left, main action at right, reason for a grey button between them. Titles follow five patterns now: "Sova th'Rahn opens fire", "Ask to roll: Sova th'Rahn", "Sova th'Rahn: position", "Lt. Sova th'Rahn's gear", "Lieutenant Sova th'Rahn is hit".

**5. Combatant card.** Same card on every page; the same button order for people and ships; Sheet always present; Attack always red.

**6. Hit.** Number block, what it is, two choices. People have it; ships get four form boxes and a page of text.

**7. Trait.** Number block and name on the GM scene; plain words on the phone; "No effect / +1 / −1" rows in the roll window.

**8. Gear.** Name, Cost, Note in the Gear list; a bare name in Obtain; a tick list on the phone; one sentence on the sheet. "Plasma torch, mass spectrometer, beacon, holo-imager, medical monitor" is one entry in the list but separate items, two with other names, in Obtain.

**9. Tracks.** "Stress 0 of 9", "Shields 18 / 18" and "Shields lowered 0 of 0". Always "now of most", with one bar.

**10. Station action.** Name, roll, Difficulty, assisted by, effect. It's the ability template with a Roll row.

**11. Species.** Trait, Attributes, Ability (the template), Looks, Seen in. Now three layouts.

**12. Value and Determination.** One wording for the three choices on GM and phone.

**13. Guide step.** The GM has numbered steps with buttons; the Reference has a long plain list.

**14. Page link.** "p. 254", "Core p. 262", "Core Rulebook p. 153", "Open Core Rulebook, page 355", "Rules: Core pp. 260 and 293."

## Part 3: the look

### What the 19 pictures do that the app doesn't
- **Warm colours lead.** Orange, gold, tan and brick red carry most frames; lavender and blue are accents. The app is mostly one lavender, with navy behind the controls.
- **Neighbours differ.** Blocks next to each other change colour and height. The app's rail is mostly equal blocks in two colours.
- **Two frames meet.** A top frame and a lower one turn away from each other with a pair of thin, broken bars between (16419bd8, 3f5b949d, 858f51b6, b45e0b35). The app has one frame around everything.
- **The title is the brightest thing:** large, capitals, top right, often with a number: NAME • 4253. The app's window titles are mid-weight, sentence case, at left.
- **Numbers live in the structure.** A bar, a big bright number, a short cap at the end (858f51b6, 75f8ac86, 78e0fca8).
- **One thing is framed for attention,** with brackets (37b1ad0b, 3f5b949d, 639d0149).
- **No outlines and no panels.** Solid colour or black. The app's outlined pills, bordered boxes and navy cards are where it turns back into a web app.
- **Density sits beside calm.** Small number columns next to a big quiet area.

The app already gets these right: black ground, block buttons with the label at bottom right, pill-ended headings, severity blocks, the phone frame, red alert.

### Ideas, ranked by how much they'd add

| # | Idea | Where exactly | Cost |
|---|---|---|---|
| 1 | **Rebalance to warm.** Orange and tan for the frame and headings; lavender for player characters and choices; blue for ships and the main action; red for enemies and danger only. | GM rail and top bar, all headings, builder | None in space. Yellow Request and orange warnings need to stay distinct. |
| 2 | **Drop outlines and navy panels.** Solid blocks or plain black. | Scene buttons, Use a value, Adversary, Battle stations, filter chips, builder cards, NPC pop-over | None in space. Text boxes need a fill so they still look typeable. |
| 3 | **Number rows:** coloured label bar, large number, short cap. | Attributes, departments, ship systems, Resistance, Scale, Protection, severity; GM, phone, builder | Saves space. Keep labels at 13 pixels or more. |
| 4 | **Second frame for the open window.** The thin double bar splits tools from content and carries the window's colour. | GM, between Momentum/Threat and the scene or window | About 16 pixels of height. Skip under 700 pixels tall, or take it from the double lines now under titles. |
| 5 | **Stronger titles:** capitals, right-aligned, colour of the section, with a real number: LT. SOVA TH'RAHN • STRESS 0/10, ROUND • 2. | Scene title, windows, phone top block, Reference | None. Never invent digits: every number should mean something. |
| 6 | **Uneven rail:** heights and shades by use, Scene tallest, the empty block shorter and warm. | GM rail; the phone's side strip | None, if buttons stay 44 pixels tall. |
| 7 | **Brackets on the one that matters.** | The character whose turn it is, the chosen target, the dice | 8 pixels each side. Only one at a time, or it's noise. |
| 8 | **Stepper blocks:** minus, number, plus joined in one shape. | Stress, Determination, Momentum, Threat, Difficulty | Should save a little width each (a guess: 30 to 40 pixels); may let Roll and Undo fit at 1024. |
| 9 | **Full red alert:** rail goes red too, with a slow fade on the top bar only. | GM and phone | No flashing; respect reduced motion. Enemies must still stand out. |
| 10 | **Labelled segment bar** in place of the blank one. | Rules pages, builder steps | 12 pixels taller. |
| 11 | **A ship diagram with call-outs,** drawn fresh: six systems, breaches lit. | The ship's missing sheet; Stations | The most work, and it needs about 300 by 200 pixels. Only on the sheet, never in the turn flow. |

**Leave out:** decorative number columns, the circular dial, slanted keypads, and capitals for reading text. They look right on the show because nobody has to read them. Here a GM does, with players waiting.

If you do only three: 1, 2 and 3.

## What works well
- To handle: requests from phones arrive with the answer button attached.
- The dice result: each die says why it counted.
- The phone's turn block, red-alert frame and always-visible Roll.
- The builder's to-do counts and running sheet.
- Attack setup with severity blocks.

## What I did NOT open
- **Campaign flow:** a second scene, preparing a scene or adventure, actually ending a scene, session or mission. Add a track was opened but no track made.
- **GM makers:** creature maker, custom starship, custom NPCs, both supporting-character forms, bringing in a supporting character, Recurring NPCs with someone in it.
- **Combat:** resolving a ship attack, a breach, First aid, Guard, a social request to its end, buying off a complication, re-rolls, typing in real dice, NPC squads. Most station actions I read but didn't use.
- **Reference:** a loaded character or ship, and most rule tabs. I couldn't get a code across.
- **Builder:** a finished Lifepath, "Fill in everything now", My rulebooks, saving a file. Phone width: only three screens.
- **Phone:** loading a character, bridge station choices, using any talent except Nerve Pinch. At 360 by 740 I saw only the sheet and the roll window.
- **Rule cards:** about ten of several hundred; of 47 NPCs and ships, five cards (Klingon Veteran, Sehlat, Zara Khethex, Warbird, Runabout).
- **Rulebook pages:** I had no PDF, so I saw only the "choose your PDF" screen.
- **Real touch, real phones, screen readers, other browsers.** None tested.
- I did not check the rules against the book.
- TOOL.md didn't exist for my first minute, so I read the review tool's own scripts to learn how to drive it. I opened no app code.
