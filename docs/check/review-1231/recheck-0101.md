# The 12-31 findings, checked again on 2027-01-01

Checked by using main (commit e322b05) in a sample game (tools/gm_tour.py, and a real table server with an emulated phone), or by reading the code where it says so. Screens at 1280 by 670 unless noted. No real phone, camera or screen reader.

| Fixed | Fixed today | Partly fixed | Open | Builder | Nothing to fix or not checked |
|---|---|---|---|---|---|
| 59 | 3 | 13 | 18 | 4 | 4 |

## Designer

| No. | Finding | Now | How, or what is left |
|---|---|---|---|
| 1 | Closing a roll on the GM screen throws away its Momentum without a word | Fixed | used: warns, asks twice |
| 2 | "What can it buy?" destroys the roll you are deciding on | Fixed today | was marked fixed; the rule opened behind the roll window, out of sight |
| 3 | Cancelling "Resolve hit" loses the hit | Fixed | used: Escape and Cancel both leave the hit in To handle |
| 4 | Phaser type-2 has two severities | Nothing to fix or not checked | the 3 was the sample character's; the weapons table and the NPC maker say 4 |
| 5 | Practice covers its own instructions | Fixed | looked |
| 6 | Player Reference, My character, is a bare web form | Fixed | looked: file button and boxes match the rest |
| 7 | A phone window can scroll right off the screen | Fixed | swiped in an emulated phone, not on a real one |
| 8 | "Is someone lying?" gives no sign that it worked | Fixed today | the phone answered above the visible page when scrolled down; it applied to every phone message |
| 9 | The GM's lie card asks for a roll but doesn't offer one | Fixed | Ask to roll is there |
| 10 | Opening any phone window loses your place | Fixed | used |
| 11 | Shields say two things at once | Fixed | Shields down |
| 12 | Ships in the scene have no sheet | Fixed | Sheet is on every ship card |
| 13 | Greyed-out buttons hide their reason | Fixed | the reason is beside the button, with Arm them in Stations |
| 14 | The main button moves from side to side | Fixed today | right until a roll or an attack had been opened once; after that 14 windows had the main button at the left |
| 15 | Two stacked footers eat the window | Fixed | measured: one row of buttons in all but Position, which has three |
| 16 | Choices and endings cut off at the fold | Partly fixed | Take the hit shows in full; End the session and End the mission are still cut at the fold |
| 17 | Whole sentences in narrow capitals on buttons | Partly fixed | short titles now, but Commanding Officer on Use a value is still a sentence in capitals over five lines |
| 18 | Defeated makes the needed button look dead | Fixed | buttons keep full color |
| 19 | Builder warning has unreadable buttons | Builder | the builder has a new look since; its own checklist covers it |
| 20 | White default box in the NPC maker | Fixed | looked |
| 21 | Default file picker in Campaign file | Fixed | looked |
| 22 | Ability chips have no inside margin | Partly fixed | fixed on the Scene page; still no margin in the pop-over on the other pages |
| 23 | Two different cards for the same NPC | Open | two different cards for one NPC |
| 24 | The sheet on the card shows one strip at a time | Open | about one row of the sheet shows at a time |
| 25 | Describe an NPC leads nowhere on this setup | Fixed | says so before you type |
| 26 | Same thing, different names | Partly fixed | Describe an NPC, Ally and Adversary agree now; Add a character still opens Add to roster, the list says Hostile where the card says Adversary, Attack/Fire and Take a hit/Take damage stay, and a log line says Incoming for To handle |
| 27 | The Momentum list shows the same spends twice | Open | four spends are in both lists, two pairs have different names |
| 28 | Species cards repeat themselves | Partly fixed | uses the template; the attributes and trait are still given twice |
| 29 | Talent list doesn't use the template | Partly fixed | effect only now; long requirements still squeeze the name |
| 30 | Rules pages scroll sideways with no signposts | Open | the segments have no words until pressed |
| 31 | Stripes hide where a rule ends | Open | stripes run on from a table into the next rule |
| 32 | Searching "phaser" doesn't find a phaser | Fixed | Weapons is second and lists the phasers |
| 33 | Rows that open look the same as rows that don't | Open | talents open and focuses don't, and they look alike on the phone |
| 34 | "Success", then "Miss, Miss" | Fixed | No success |
| 35 | The player isn't told what the roll is for | Fixed | the phone says what the roll is for |
| 36 | Phone rule pages drop the LCARS frame | Open | a rule on the phone is still a plain navy page |
| 37 | Ship numbers fall out of line on the phone | Fixed | looked |
| 38 | The Scene menu stays open over the card | Fixed | used |
| 39 | Turn message printed inside the wrong card | Fixed | it has its own frame |
| 40 | 1024 by 768 wastes a row | Open | Roll and Undo still wrap to their own row at 1024 |
| 41 | Join code has almost no white margin | Fixed | 4 squares in the code; not tried with a camera |
| 42 | Attack picks a crewmate as the target | Fixed | says the target is on the same side |
| 43 | Stations is one very long page | Fixed | a button for each station |
| 44 | Trait window: + is on the left and − on the right, the reverse of everywhere else; it doesn't s | Fixed | minus then plus, and it says what potency is |
| 45 | The roster tag "On phone" overlaps the name and Stress line (gm_ask3). "Rolling" stays after th | Fixed | no mark left after a roll; On phone not tried |
| 46 | Two lines under the title with nothing between: Position, Trait, Campaign settings (gm_position | Open | Position and Campaign settings |
| 47 | Row labels are about 8 pixels taller than their choices: Type, Time, Kind, Weapon (gm_make, gm_ | Open | row labels a little taller than their buttons |
| 48 | The ring around a chosen button, and the white focus outline, are clipped at the left edge (gm_ | Open | the ring is cut off at the left in 11 windows |
| 49 | Filler or repeats: Take a hit gives the severity three times and ends "Choose below how it is t | Open | Take a hit says the severity three times; Plain equipment traits |
| 50 | Proofreading notes shown as NPC descriptions: "Focuses as printed (p. 356), though they match T | Fixed | no proof notes left in the NPC texts |
| 51 | Notes boxes use typewriter text and neutral grey, unlike anything else. The guides list shares  | Open | notes use typewriter letters |
| 52 | NPCs page: "Showing 47 of 47" sits high, Book only is a different button, and the left half goe | Open | Showing 47 of 47 sits high; the Group row wraps under its label |
| 53 | The NPC maker's Rank is a drop-down for Starfleet and buttons for Klingons, so the page jumps ( | Open | Rank is a list for Starfleet and buttons for Klingons |
| 54 | An enemy ship is red in the list but blue on its card; an ally keeps the enemy red (gm_enemyshi | Partly fixed | the crew's ship was framed in the enemy's color, fixed today; an ally keeps the enemy's color |
| 55 | The Warbird's shields bar is one flat strip; other bars have segments (gm_shipadded). | Fixed | segments |
| 56 | Gear and Full sheet touch (gm_sheet4). "More" sits high in its button (gm_newchar). | Partly fixed | More still sits high in To handle |
| 57 | Spelling is mixed: armor and armour; "dishonorably" in the talent, "dishonourably" in the roll  | Fixed | searched |
| 58 | Phone: My turn and Help both turn white, so both look chosen; Help on the Rules page changes no | Open | My turn and Help both white |
| 59 | Phone: after a good roll, Recover Stress comes first although nobody listed had any Stress (str | Fixed | only offered when someone has Stress (read in the code) |
| 60 | Phone: "Traits and weapons" lists only weapons. T'Resh's Nerve Pinch is in the attack list but  | Fixed | Nerve Pinch is listed |
| 61 | Who is yours? "Make a character" is brighter than the names, and the note explains two choices  | Fixed | looked |
| 62 | Glossary isn't in alphabetical order (strip_ref2). | Fixed | in order |
| 63 | Reference: an empty band at the foot of every page (strip_ref). | Nothing to fix or not checked | not looked at |
| 64 | Builder: the step bar is cut at "7C PERS"; lines spread apart wherever a page link falls in tex | Builder | the builder has a new look since; its own checklist covers it |
| 65 | Builder: three screens are titled "Step 7"; tab "7A Limits" opens "Finishing Touches"; six bare | Builder | the builder has a new look since; its own checklist covers it |
| 66 | Builder, All at once: the tally bar floats over the choices, and you never see the finished cha | Builder | the builder has a new look since; its own checklist covers it |
| 67 | Session at the top of the rail looks like a display but is a button (gm_sheet). | Open | Session looks like a display but is a button |

## GM

| No. | Finding | Now | How, or what is left |
|---|---|---|---|
| 1 | Reviving a dying character needs no roll, no medic and no turn | Fixed | First Aid sets up the roll |
| 2 | Rules search hides the real answers off the right edge | Fixed | first aid, breach, cover, Keep the Initiative: answers in sight |
| 3 | A phone can create Momentum from nothing | Fixed | used: no Momentum from nothing |
| 4 | After ship damage, the breach and the Shaken choice are out of sight | Fixed | both are in sight after Apply damage |
| 5 | Ending a scene says shields are full, but they show 0 | Fixed | shields full at the next scene |
| 6 | Actions taken on the GM screen don't always mark the character as acted | Fixed | the round warning counts ship turns; marks covered by gm_test |
| 7 | NPC talents are described but not applied or offered | Partly fixed | Greed Is Eternal and Warrior's Spirit are offered (gm_test, code); Lead by Example isn't |
| 8 | The social windows don't show anyone's scores | Fixed | all four tools show the numbers |
| 9 | Promised complications never arrive | Fixed | complications wait in To handle (gm_test) |
| 10 | Buttons refuse without a visible reason | Fixed | Fire gives the reason beside the button; the other two read in the code |
| 11 | ADVERSARY turns the enemy into an ally with one tap | Open | one tap still makes an enemy an ally; Undo puts it back |
| 12 | A player's ATTACK in a ship battle offers a hand phaser against the Warbird | Fixed | the phone says how to fire the ship's weapons |
| 13 | Two different answers for treating an injury | Fixed | First Aid, Daring + Medicine |
| 14 | The same phaser has two severities | Nothing to fix or not checked | same as designer 4 |
| 15 | The hit window contradicts itself for a Fatigued character | Fixed | one answer |
| 16 | Stations is one long list that always opens at the top | Fixed | station buttons, stays in place |
| 17 | The Warbird's card in the scene has no sheet and no talents | Fixed | Sheet with talents |
| 18 | Nothing says what a breach does | Fixed | says what a breach does |
| 19 | Bringing in a supporting character stops the game | Partly fixed | an improvement can wait; Crew Support still shows 0 of 0 for a ship added from the book |
| 20 | New NPCs are hidden, and the phone blames an empty room | Fixed | the phone says the GM hasn't shown anyone |
| 21 | Hazard costs are missing where you spend Threat | Fixed | What it costs |
| 22 | Buttons cover each other on result screens | Fixed | one row of buttons |
| 23 | Notes about the book appear in NPC descriptions.** "Focuses as printed (p. 356), though they ma | Fixed | one number, with the book's in a note |
| 24 | One thing, several names.** "Evade" and "Avoid Injury"; "Ask Sova's phone", "Send to Ilen's pho | Partly fixed | see designer 26 |
| 25 | Wording that misleads. | Partly fixed | the repair lines are clear now; the Personal Threat lines weren't looked at |
| 26 | Nerve Pinch names the wrong department.** The phone says "Daring + Security" but rolled Science | Partly fixed | with Nerve Pinch picked not tried |
| 27 | Reveal difficulty.** Stations says the Warbird's talent makes detection "1 harder", but the rol | Fixed | says why |
| 28 | Lie check.** A good card, but "Call for a roll anyway, so they can't tell" has only Done and do | Fixed | Ask to roll |
| 29 | All the Klingons were down, and the app still said** "Next turn goes to the NPCs" and offered t | Fixed | the players carry on |
| 30 | The people list hides bad news.** It shows "Defeated" but not Dying, and no breaches. Defeated  | Fixed | Dying and breaches show |
| 31 | SOMEWHERE NEW** puts its name box below the fold. Picture: 64.png | Fixed | in sight |
| 32 | The top Roll button** opens for Ilen even with the Menial's card on screen. Picture: 51.png | Fixed | opens for the character in focus |
| 33 | Searching "grapple"** finds only a ship's cable. I don't know if the book has a grapple rule. P | Nothing to fix or not checked | the Core Rulebook's text has only the grappler cable, no grapple rule |
| 34 | White, unstyled species box** in the NPC maker. Picture: 190.png | Fixed | same as designer 20 |

## Found today, not in the reports

- The crew's ship was framed in the enemy's color (fixed).
- "2 breaches" in the list printed as large capitals (fixed).
- A long rank is cut off on the Scene page's tiles: "ieutenant (Junior Grade) T'Resh" (open).
- Everyone is listed twice on the Scene page (open).
