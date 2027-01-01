# GM seat report: one session run in the app
Pictures are in /tmp/review/gm/shots/. GM window 1280 x 670, phones 390 x 844.

## MUST FIX

1. **Reviving a dying character needs no roll, no medic and no turn**
   - Where: a player character takes a Deadly hit. Tap their name, then REVIVE (FIRST AID).
   - Saw: the card says "Dying: dies at the end of the scene without medical attention." One tap and Ilen was READY at once. Nothing went in the roll log. The app's own rule says "Revive a Defeated character: Daring + Medicine, within Reach, Difficulty 2, Major action".
   - Hurt: I expected a roll window. The tensest moment of the fight vanished. The medic's card and phone have no First Aid button, so I built the roll by hand in Ask to roll, and its success did nothing to Ilen.
   - Pictures: 93.png, 94.png, 97.png

2. **Rules search hides the real answers off the right edge**
   - Where: search "first aid", "breach", "cover" or "Keep the Initiative".
   - Saw: a wide STEP BY STEP block with one to three titles and a large black space. The matching rules are a strip about 20 pixels wide at the edge.
   - Hurt: it looks as if there is no rule. Three of my first lookups failed this way. Searches with no step-by-step match ("D'Deridex", "phaser type-2") look fine.
   - Pictures: 96.png, 20-breach.png, 20-cover.png, 22.png

3. **A phone can create Momentum from nothing**
   - Where: on a phone, roll with bought dice paid from Momentum. On the result, tap + beside "Use the group pool too", then "Done: 1 to the pool".
   - Saw: "The pool has 4" while the footer showed MOMENTUM 0. After +: "The pool has 0", yet "1 left: the pool goes from 0 to 1 of 6". The GM pool then really rose to 1.
   - Hurt: the shared pool can't be trusted. The GM window has the same out-of-date line ("Threat has 6" when it was 10). I did not test whether that one also creates points.
   - Pictures: 104-ph2.png, 105-ph2.png, 106.png, 152.png

4. **After ship damage, the breach and the Shaken choice are out of sight**
   - Where: ship card, TAKE DAMAGE, type 17, Apply damage. Also Apply the hit, after a Warbird shot.
   - Saw: the button goes grey and the line still reads "Shields 11 of 18 would drop to 0." Below the fold: "2 breaches to Structure (rolled 13)" and "U.S.S. Calder is shaken. The captain ... picks one". After the second shot, "1 breach to Engines (rolled 4)" was hidden too.
   - Hurt: I would have closed the window and missed the most important result of the battle.
   - Pictures: 175.png, 176.png, 185.png

## SHOULD FIX

5. **Ending a scene says shields are full, but they show 0**
   - Where: END SCENE, either choice.
   - Saw: "ship shields back to full", with "U.S.S. CALDER Shields 0 of 18" beside it. The Warbird's card says "Shields lowered 0 of 0" while the list says "0 of 22". A new NPC ship also arrives at 0, and Battle stations raises only the Calder's. Probably it means "lowered, full when raised", but no screen says so.
   - Pictures: 26.png, 145.png, 146.png

6. **Actions taken on the GM screen don't always mark the character as acted**
   - Where: STATIONS, Reveal rolled by T'Resh; Damage Control by Ilen; torpedoes fired by Ilen from the Calder's FIRE.
   - Saw: all stayed NEXT or READY. Next round then said "Ilen Torrak, T'Resh haven't acted this round." Sova, who fired from her phone, was marked ACTED. That warning also left out the Warbird, which had used 2 of its 7 turns.
   - Hurt: I had to remember who had gone, so players could act twice.
   - Pictures: 161.png, 181.png, 183.png

7. **NPC talents are described but not applied or offered**
   - Greed Is Eternal: the Request window never offers it. In the Roll window I re-rolled "because of: a talent" twice and its "Spend 1 Threat" was never taken. "Re-roll the whole pool" also means tapping each die. Pictures: 30-resist.png, 55.png, 62.png
   - Lead by Example ("After a successful attack", 2 Threat): not shown on the Veteran's hit screen. Picture: 131.png
   - Warrior's Spirit: "Tick one to use it", with no box to tick. Picture: 115.png
   - Dauntless (against intimidation) does appear after Ilen's phaser shot and his Damage Control roll, where it can't apply. Pictures: 121.png, 180.png

8. **The social windows don't show anyone's scores**
   - Where: an NPC's REQUEST, then the attribute and department buttons, also in Tell a lie and Intimidate.
   - Saw: plain CONTROL, FITNESS, PRESENCE. The Roll window and the phones show "9 CONTROL".
   - Hurt: I had to close the window and open the sheet to choose, for both sides of every roll.
   - Pictures: 16-lie.png, 28-askroll.png; compare 53.png

9. **Promised complications never arrive**
   - Saw: "Found out: the trait goes and the liar takes a complication", and an offer "Costs: Thin margins". Neither was added to the scene or the Salesman. "Casualties and minor damage ... Name it and add it as a trait" appears only in the log, under the fold.
   - Pictures: 27-after-offer.png, 35.png (the scene and the Salesman afterwards, no complication), 177.png

10. **Buttons refuse without a visible reason**
    - Warrior's attack with 3 bought dice: Roll did nothing. The footer said "Costs 6 Threat (you only have 6)". The true reason was below the fold: "it needs 7 from the pool, including 1 for the Deadly attack". Picture: 115.png
    - Warbird FIRE: both buttons grey; "The weapons aren't armed" is below the fold. Picture: 169.png
    - Bring them in: "Write it in first." is below the fold. Picture: 196.png

11. **ADVERSARY turns the enemy into an ally with one tap**
    - Where: Klingon Veteran's card, ADVERSARY.
    - Saw: I expected information about adversaries. He became "Friendly" and lost his turn. The log note is long and ends cut off: "(A&A p. 19, Core p. 145). For".
    - Pictures: 80.png, 83.png

12. **A player's ATTACK in a ship battle offers a hand phaser against the Warbird**
    - Where: Sova's phone, ATTACK, during the ship fight.
    - Saw: "PHASER TYPE-2", target "D'DERIDEX-CLASS WARBIRD", "STUN / DEADLY". I found no ship action on the phone; the GM has to send the shot.
    - Picture: 162-ph.png

13. **Two different answers for treating an injury**
    - Where: ASK TO ROLL, quick pick "Treat an injury Control + Medicine", Difficulty 1.
    - Saw: the rule card says Daring + Medicine at the Injury's severity (5 here). Control is for full healing out of a fight.
    - Pictures: 100.png, 97.png

14. **The same phaser has two severities**
    - Saw: phaser type-2 is 3 on the player characters and 4 in the Weapons table and on the NPC maker's Starfleet guard. I don't know which the book says, or whether the characters' 3 is just sample data.
    - Pictures: 162-ph.png (Sova's phaser, 3), 27-weapons.png (the table, 4)

15. **The hit window contradicts itself for a Fatigued character**
    - Saw: "Fatigued, so the Injury cannot be avoided." then "Sova th'Rahn can avoid it by marking Stress", then "Evading or taking the hit is the player's call".
    - Picture: 139.png

16. **Stations is one long list that always opens at the top**
    - Saw: FIRE says "Decloak first: a minor action at Tactical, in Stations", with only Close. Tactical is about two screens down, and the list jumps back to the top after each action. Decloak, arm and fire took three trips.
    - Pictures: 147.png, 165.png, 168.png

17. **The Warbird's card in the scene has no sheet and no talents**
    - Saw: no SHEET button and no mention of Cloaking Device. I had to search the NPC list to learn it could cloak.
    - Picture: 146.png

18. **Nothing says what a breach does**
    - Saw: "A patch stops the penalties", but not what they are. The rule card says only "harder, or impossible". A player would ask this first.
    - Picture: 178.png

19. **Bringing in a supporting character stops the game**
    - Where: NPCs, Supporting cast, Bree Calloway, Bring in.
    - Saw: "MISSIONS None yet", but the next window is "Bring back Bree Calloway" and demands an improvement. "Crew Support this adventure: 0 used of 0", yet she came in anyway. There is a "New adventure" button with no explanation.
    - Hurt: with players waiting I had to invent a value for her.
    - Pictures: 194.png, 195.png

20. **New NPCs are hidden, and the phone blames an empty room**
    - Saw: I added three Klingons and Sova's phone said "There is nobody to attack in your scene right now." I had to reveal each from its own card.
    - Picture: 71-ph.png

21. **Hazard costs are missing where you spend Threat**
    - Where: tap Threat, scroll to Immediate hazard and Lingering hazard.
    - Saw: "See hazard costs", with no number, link or button.
    - Picture: 127.png

22. **Buttons cover each other on result screens**
    - Saw: "Apply the hit to U.S.S. Calder" sits over Start over and Close. After a station action the Momentum box pushes Close out of view.
    - Pictures: 171.png, 160.png

## SMALL

23. **Notes about the book appear in NPC descriptions.** "Focuses as printed (p. 356), though they match T'Mek's list word for word and the book says Minor NPCs never have focuses". The Warbird's describes two sets of weapon numbers. I need one number. Pictures: 03-npcs.png, 144.png
24. **One thing, several names.** "Evade" and "Avoid Injury"; "Ask Sova's phone", "Send to Ilen's phone" and "Hail Lt. Sova"; "Describe an NPC" and "Generate an NPC"; "Type" and "Category". "Keep" is a tag on NPCs, a button on rolls and part of "Keep the initiative". Pictures: 118.png, 67.png, 190.png, 193.png, 103.png
25. **Wording that misleads.**
    - "REFUSE Spend 1 Threat: 7 to 7" (it came from Personal Threat). 47.png
    - "pays 3 of this roll's Threat, the Deadly attack's 1 counted, from Personal Threat, 1 from the pool". 89.png
    - "it stops imposing penalties until it's properly repaired" sounds as if penalties return after repair. 180.png
    - "a new breach here brings the patches back" should say it undoes them. 178.png
    - "security of the Starfleet (Human). Made with the NPC maker." 190.png
    - "Type them in.." with two full stops. 134-ph2.png
26. **Nerve Pinch names the wrong department.** The phone says "Daring + Security" but rolled Science, as her talent allows. Seen in the screen text and the log; no picture of that window.
27. **Reveal difficulty.** Stations says the Warbird's talent makes detection "1 harder", but the roll opened at Difficulty 3 without mentioning it. Unsure if the app expects me to add it. Pictures: 158.png, 159.png
28. **Lie check.** A good card, but "Call for a roll anyway, so they can't tell" has only Done and doesn't say which roll. Picture: 25.png
29. **All the Klingons were down, and the app still said** "Next turn goes to the NPCs" and offered to sell the players the initiative. Picture: 142.png
30. **The people list hides bad news.** It shows "Defeated" but not Dying, and no breaches. Defeated Klingons in another scene aren't marked. Pictures: 93.png, 177.png, 24.png
31. **SOMEWHERE NEW** puts its name box below the fold. Picture: 64.png
32. **The top Roll button** opens for Ilen even with the Menial's card on screen. Picture: 51.png
33. **Searching "grapple"** finds only a ship's cable. I don't know if the book has a grapple rule. Picture: 20-grapple.png
34. **White, unstyled species box** in the NPC maker. Picture: 190.png

## WORKED WELL
- The turn prompts: whose turn, who is next, what keeping the initiative costs.
- "Your character is hit" on the phone: two clear choices with the exact Stress.
- Cloak rules: can't fire cloaked, can't be shot until found, +2 added by itself.
- Undo worked both times I used it, and typing real dice is quick.
- The NPC maker gave a playable Orion in about six taps.

## NOT OPENED, NOT FINISHED, OR FORCED
- The fight reached round 3, but that round was one attack. The ship battle had two rounds and no ship was destroyed.
- I typed in chosen dice to force some hits, the cloak, Reveal and the repair. I typed 0 successes for the Salesman's refusal, entered 17 damage by hand, and reset Threat with "Set Threat to 6".
- The Menial only made one plain roll; I never ran a negotiation with him. I didn't try Show evidence, a secret lie, or a request with no roll.
- Never used: Warrior's Spirit, Lead by Example, Adversary's other effects, Use a value, Guard, Move, hazards, reinforcements, Regenerate Shields, Tractor Beam, Evasive Action, Ram, and the proper-repairs roll.
- Not opened: Notes, Campaign, Join code, Real dice mode, Recurring NPCs, NPC filters, End the session, End the mission, the Player Reference page and the character builder. "Describe an NPC" was opened but I didn't have it write one.
- I didn't make a new supporting character, only brought in an existing one.
- Not tried: Jem'Hadar, the Galor, and a dying character left untreated at the end of a scene.
- I had no rulebook, so "wrong" here means the app disagrees with itself, not with the book.
- While looking for TOOL.md I listed the names of files in the project folder. I opened none of them.
