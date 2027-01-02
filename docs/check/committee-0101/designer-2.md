# GM screen: the character creator, the checklist, and corrections

Pictures are in /tmp/review/designer/shots/. New GM pictures start with "b-", and creator pictures with "builder-". "Tried", "saw", "measured" and "experience" mean the same as before.

## The answer in short

- **Yes, the creator changes my advice.** I'd now build the GM screen on its three columns: turn order down the left, the person acting in the middle, news and rolls on the right.
- **Keep the big bottom bar, but with strict rules.** As I described it, it could cause wrong presses.
- **Four things I told you need correcting:** the bar, the red alert color, the top frame's height and the 4-tap target.
- **The checklist is thorough about what is on the screen.** It misses most of what passes between the GM and the phones, and doesn't say what matters most.

## 1. The creator and the LCARS pictures

I opened all eleven steps, finished one character, and looked at All at once without filling it in. I did this at 1280 by 670, and saw Species, Career, Limits, Talents and Done at phone width.

### Carry over

| From the creator | On the GM screen |
|---|---|
| **The step list on the left.** Each name has a small word under it (DONE, 2 TO DO), and the current one is white and larger (builder-picked). | This is already a turn order. Use names with "can go" or "acted" under them, and make whoever is acting white and larger. |
| **Ratings as two rows of names and numbers**, the raised ones brighter (builder-limits). | The top of the person's card, always showing. |
| **Tapping a rating to choose it** (builder-all-at-once-2). | Tap Presence and Command on the card to set up a roll. This replaces the two dropdowns and the second grid of 12 buttons. |
| **Three clear states:** lilac can be chosen, white with an orange edge is chosen, dull purple is unavailable (builder-picked). | The same, everywhere. The GM screen's chosen and unchosen are both lilac. |
| **"Left on this step: ..."** in plain words (builder-career). | Why Roll can't be pressed yet. |
| **The picked talents staying at the top of a long list** (builder-talents). | The attack so far: weapon, target, Difficulty. |
| **WHEN, EFFECT, COST, PAGE** for each talent (builder-talents). | Talents on the card, opened one at a time. |
| **Blue for "look something up"**, and for page links. | Rules search, page links and "more". |
| **One big title, and thin lines beside headings.** | Replaces the thick lilac bars. |

From the LCARS pictures:
- **858f51b6, Control Interface.** Each row is a name block, a large number and a thin end piece. That is the best model for a crew row: name, Stress, turn.
- **d129859b, the bridge panels.** Section buttons run along the top, which leaves the left side free for the turn order.
- **The scan screens.** Two stacked frames, a title at top right, and plenty of black.

### Leave behind

- **The page that scrolls.** In the creator the ratings scroll out of sight (builder-events). That's fine for a form, but a GM can't lose Momentum or whose turn it is.
- **The tall top.** The creator's frame ends 183 pixels down and its bottom bar takes 56 more (measured). Together that is over a third of her screen.
- **A bar that is always lit.** NEXT stays bright with things left to do (builder-career). On the finished character the biggest button says BACK TO START, while SAVE CHARACTER FILE is a small pill (builder-done-lower).
- **Bright "done".** Finished steps are bright tan, which feels like progress. In a fight, people who have acted should fade.
- **Explanations under every choice.** They help once, when choosing. In play, put them one tap away.
- **Wide blocks with a number at one end and the name at the other.** They are slow to scan in a fight (experience).
- **From the pictures:** filler numbers, round dials, and a different color for every block.

## 2. Does it change what I told you?

**The layout: yes.**
- **Left, about 210 pixels: the turn order.** Crew, then Against you. I measured the names in the creator's lettering at its step-name size. The longest I tried needs 139 pixels, so the creator's 150-pixel column is slightly too narrow once padding is added.
- **Middle: the person or ship acting**, with their numbers, and the action opening under them.
- **Right: what the players sent, the last result, and one line of notes.** This is where "Your character" sits in the creator.
- **Top: Scene, Rules, NPCs, Notes and Table as blocks**, then Momentum, Threat, search and Undo.
- **The scene name and traits start the middle column.** At 34 pixels, "Bridge of the Calder, off Deep Space 11" needs 497 pixels. At the creator's 52 it needs 760.

The widths should fit, but I haven't drawn it. Sketch this beside my first version, with a full fight on both.

**The bottom bar: keep it, with rules.**
- It changes only after the GM does something. A phone message must never change it, or she'll press one thing and get another.
- With no clear next step, it goes dark. Much of a session is just talking.
- It names the result: "APPLY 7 TO U.S.S. CALDER", not "NEXT".
- The tan block beside it only ever means Back.

**What doesn't change:** actions inside the card instead of windows, rules opening beside the work, one line per person, and fixing the lost ship hit first.

## 3. The checklist

### Missing

**Between the GM and the phones**
- Gear requests: what was asked for, whether time matters, the cost, and decline. (Tried)
- Approving a character a player loads. The creator's last page says the GM does this.
- Asking a player's phone to roll their defense. The list has only "roll for them or type their successes". The app already offers the phone.
- Who is connected, which character has no phone, and who you're waiting on.
- That a request was sent, and a way to take it back. I didn't see one.

**Nothing gets lost**
- Applying a ship's hit, and a warning if you leave without doing so.
- A half-filled form surviving Escape, Join code and Campaign.
- Undo naming what it undid, and clearing it from the phones.
- Whether the game is saved, and a clear sign if that fails.

**Already on screen but not listed**
- The NPCs' handover: keep the initiative for 2 Threat, or pass. Also any talent that makes keeping it free.
- A group of minor NPCs: how many stand, and which have acted. Turn done marks only the one you tapped. (Tried; b-groupdone)
- Hidden or shown, visible in the list and not only as a button.
- Who is acting, who is the target, and who is rolling.
- Ships: weapons armed or not, Shaken, and systems used this round.
- Red alert showing, and the yellow and no alert states.
- Switching between scenes, bringing someone across, and removing a scene.
- Rest and Move.
- Search finding NPCs and ships, and opening without covering the work.
- Help and Real dice switches, and the join code.

**To check:** I didn't see where an injury, a complication, being prone or an aim shows on a person's card. All of these need a place.

### Merge

- **Ready, Next and Acted** into "can go" and "acted", with "Crew's turn" or "GM's turn" as the heading. Keep words as well as color.
- **Latest rolls and what waits** into one news column.
- **Rolling, both kinds of attack, firing and asking for a roll** into one pattern: who, with what, at whom, roll, apply.
- **The short numbers and the full sheet.** Numbers stay on the card. Everything else is one sheet.
- **The three Roll buttons** (top bar, card, window) into one on the card, plus "Someone else" in the list.
- **Use a value** moves beside Determination.

### Move out of the way

- **"Any Injury defeats a minor NPC"**: once on the group's card. Now it repeats on every soldier's row.
- **Who goes first, and 1 Threat for an NPC**: only before the first turn.
- **The price of keeping the initiative**: only at the handover, as buttons.
- **Starting Threat and the environment's turn**: out of the Threat window. They push every spend below the fold (b-threat).
- **Battle stations**: on the ship's card.
- **Edit, duplicate and remove**: inside the full sheet, away from live actions.
- **The ten guides**: under Rules, apart from a pinned one.
- **Campaign settings, saving and the NPC library**: under Table.

### Drop

- **The session clock and stardate from the main screen.** They aren't on your list, and I agree.
- I wouldn't drop anything else outright.

### One change to the list itself

Mark each line **always showing**, **one tap**, or **tucked away**. Without that, a screen could pass every line and still be as crowded as this one.

## 4. What was wrong in my first report

1. **The bar "always holds the next step."** Wrong, as explained above.
2. **Red alert in #DD4444.** It works against black, but it is almost the same brightness as the creator's rust (1.05 to 1, measured). On a rust frame, nobody would notice. Turn every frame block red, including the orange and tan, and show RED ALERT in large letters.
3. **Yellow for enemies.** Too close to the creator's orange. Try the pink in her pictures, and rely on the "Against you" heading, not the color.
4. **Blue for the ship and successes.** The creator already uses blue for looking things up. Keep that.
5. **A top frame of about 95 pixels with the title and traits in it.** Too small for all that. Move the title and traits down, as above.
6. **"4 taps" for an enemy shot.** That works only if the right weapon is already chosen. Otherwise it's 5. My 8 included changing the weapon and the target.
7. **The hit going to the phone by itself.** Only for players with a phone. T'Resh had none, so the GM must get that choice.
8. **Filled and outlined blocks for turns.** Not enough alone. Your list is right to ask for words.
9. **Sova's attack offering only crewmates.** True, but the only enemy there was a hidden ship. It was a narrow test.
10. **Three soldiers on one line.** Still right, but each number must show its own turn.

**Checked again, and they hold**
- **The lost ship hit.** It happened a second time (b-hit1, b-hitclosed).
- **The lost request.** My first test was muddled, because I had pressed other things too. Tested one at a time, Join code, Campaign and Escape each lose it (b-join1, b-join2).
- **The long Stations list.** It scrolls 2,500 pixels, about seven windows. The Helm button does only jump down it (b-helm).

## 5. What I left out

- **Ask to roll reopens with the last request filled in, even in a new scene.** Torrak's form still said "Talk the customs officer into opening the bay", one tap from sending (b-draft). So old text is kept and new text is lost. This belongs with the early fixes.
- **People in other scenes look more important than people here.** Their names are larger and each has a big button (b-groupdone).
- **The card keeps its scroll position.** You can come back to find the name and traits out of sight (v2-gm-sova).
- **The phones will look like a different app.** They are lilac and blue like the current GM screen. Plan their colors now, even if they change later.

## Still not tried

- All at once filled in, and most of the creator's choices.
- An opposed attack to the end, tracks, First Aid, ending a mission, making an NPC, and supporting cast.
- Approving a player's character.
- Any of my suggested layouts. The sizes come from measuring parts, not from a drawing.
