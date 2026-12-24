# Fresh check 1: sheet rows 5 to 63, plus four extra decisions (2026-12-10)

Independent checker. I did not write these decisions. Book = Core Rulebook, 2025 printing, unless I say otherwise (PDF page = printed + 4; I compared every page I used with v1.0.1). Sheet read OK (Approve!A5:F63, revision 62). Code read, not just searched. Nothing edited, no tests run.

## Summary

**Rows 5 to 63 (59 rows):** OK 48 · FIX 10 · BUILT 1 · ASK 0 · CONFLICT 0.
FIX: rows 8, 10, 15, 16, 20, 24, 41, 44, 56, 59. BUILT: row 61.
**Extra decisions:** page buttons OK (the species page button already exists); technobabble button OK; Betazoid free talent OK (with a counting trap); errata 1, 2 and 3 confirmed; erratum 4 half wrong (ASK); erratum 5 has the wrong pages (FIX).

**The 5 most important findings**
1. **Erratum 4 is half wrong.** In 2025, p. 288 dropped "(Immediate)" for an extra minor action. But p. 298 (starship combat) still says "(Immediate)" in the 2025 printing. So data/starships.json:257 already matches the 2025 book. The file that is now out of date is data/conflict.json:70, which says it "can be paid with Threat", plus the comment at rules.js:1045. **Ask the owner:** follow p. 288 in ship combat too, or keep each page as printed?
2. **The gear rows add up to "gear inventories".** Rows 10, 39-41, 43-47, 49 and 59 together build the gear-inventory feature, which HANDOFF still lists as undecided. Characters have no gear list today. They only have c.attacks, c.protection, c.ff (forcefield) and c.drawn (Escalation already paid). Build one carried-gear list first (GM card, phone, builder). Then the Requisition dialog must:
   - allow "no hurry: free" (p. 238);
   - charge Escalation only as Threat (p. 239);
   - reuse c.drawn, so Escalation isn't charged a second time at the first attack (attack.js:35-42);
   - merge with the existing forcefield select (roster.js:799).
3. **Row 41 is wrong.** On p. 239, armour costs no Escalation when it is part of a standard uniform (Klingon or Cardassian forces). That is not true of every Klingon or Cardassian. The armoured vest is already standard issue for everyone. Auto-adding a vest would also double the printed Protection of stat-block NPCs (the Cardassian Soldier already has Protection 1, p. 358). A Klingon in Starfleet uniform does not qualify.
4. **Row 61 is already built.** The Threat dialog's reinforcement rows charge 1 or 2 each and open the NPC picker with the count filled in (push.js:402-406, roster.js:645). Ships have "Arriving during the scene: spend Scale Threat" (ships.js:239, roster.js:700-707). The only gap: the "Starship reinforcement" row has no button.
5. **D'Deridex (erratum 1).** The 2025 stat block (p. 365) says Scale 7, Resistance 7, Shields 22, but keeps Disruptor Banks at damage 9 and six talents. The app's build rules give damage 10 at Scale 7 (Scale + 1 + 2, rules.js:365), and a built ship would want 7 talents. **Ask:** keep the printed 9 on the stat block?

Also worth knowing:
- **Row 24 (Deluxe Galley):** the bonus is not for every Presence or Command roll. It applies only when the Fine Dining trait helps that roll.
- **Row 56:** in the main roll, scene traits don't count automatically. The GM picks no effect, harder or easier for each one (roller.js:46-48).
- **Rows 8 and 9 (Aenar, Betazoid):** p. 155 makes both Telepathy (Aenar) and the Betazoid pick free talents. Don't put the free talent in talentsAuto, or the player only gets 3 picks.
- **Row 10:** type-2 phasers go by security staff and rank, not by role. The builder has no military career.
- **Wrong pages in the sheet's page column:** Automatic Return p. 220 (not 219), Deluxe Galley p. 221, Electronic Warfare p. 222, Improved Reaction Control p. 224. The app's own data has the right pages.

## Rows

| Row | Rule | Verdict | Book (page, own words) | App now (file:line) | Note / correction | Size |
|---|---|---|---|---|---|---|
| 5 | Values sample list | OK | p. 96 is a whole page of about 80 sample values. | No button to 96. Eight own-words chips (data/lifepath.json sampleValues; builder.js:522, :628). pg() helper at builder.js:200. | Put the button beside the value fields (Environment, Career, Experience, Final, All at once). | tiny |
| 6 | Attribute suggested uses | OK | The "suggested uses" table runs over **pp. 88 and 89** (Control and Daring on 88, the other four on 89). | No button. One-line glosses only (builder.js:253-270). | Label it "pp. 88-89". The viewer has Next (builder.js:149). | tiny |
| 7 | Sample focuses table | OK | Six-department table on p. 94, continued on p. 95. | No button. Chips per step (builder.js:398, 436, 509). | Label it "pp. 94-95". | tiny |
| 8 | Aenar Telepathic | FIX | p. 101: Aenar telepathy works as the Telepathy talent (p. 156). p. 155: species that have Empathy or Telepathy as their ability use the talent without a talent slot. | Text only (species_core.json). hasTalent (rules.js:532) can't find "Telepathy", so the reminder (talentfx.js:42) never shows. | Corrected: "Aenar get the Telepathy talent free (no slot, p. 155), listed with their talents, as for Betazoids (row 9)." Text alone doesn't make it count. | small |
| 9 | Betazoid Telepathic | OK | p. 103: every Betazoid has Telepathy or Empathy; part-Betazoids usually Empathy. p. 155 says no slot is used, so "free" is right (2025 fixed a typo there; same meaning). | Text only. The builder counts 4 minus Experience talents (lifepath.js:223) and outputs Experience talents plus picks (builder.js:750-753). | Build trap: keep the free talent out of talentsAuto (that would cut the picks to 3). Add it on its own to sheetOut, the record (builder.js:1436-1445) and All at once. Default to Empathy for a part-Betazoid (p. 99 mix). | small |
| 10 | Starting equipment | FIX | p. 141: every Starfleet officer gets a type-1. **All security staff** and lieutenant commanders and up get a type-2. Military: type-2 or disruptor (GM may swap). Civilians: none. Engineers may carry a toolkit, medical staff a medkit. | Text only (builder.js:646, 1446-1451; :1449 is dead code because "sf-intelligence" already matches /^sf-/). The builder outputs no weapons (sheetOut, builder.js:763-795). cleanSheet takes weapon names (sheetfrom.js:32-36). | Corrected: "type-2 for security staff (career major Security, lifepath.js:124, or a security role) or lieutenant commander and up; otherwise type-1". There is **no military career** in the builder: p. 120 makes "military" a Starfleet career used for e.g. the Klingon Defense Force. Needs a "non-Starfleet military" tick. Output names must match gear.json ("Phaser type-1"). | small |
| 11 | 20 roles list | OK | pp. 135-139: **19** roles (13 service, 6 other). Confirmed. | All 19 in lifepath.json. GM characters keep c.role (sheetview.js:37). Only the Ship's Doctor is automated (rules.js:883). | The core-coverage.md:227 label fix is right. Fit: the Chief Engineer, Chief of Security and CMO cut team and gear costs by 1 (pp. 136-137), so the Requisition dialog (row 44) needs the roles. | medium-large |
| 12 | Personal Effects | OK | p. 150: an uncommon item that is not standard issue; can be taken again, a different item each time. | Taking it again works (rules.js:135 TAL_AGAIN). No choice box (TALENT_CHOICE rules.js:112-120). The text-box branch is focus-only (builder.js:710). | Needs a plain text kind of choice, then show it on the GM card and phone. | small |
| 13 | Reputation meaning | OK | p. 170: 0 to 5, with **two columns** (Starfleet or similar, and civilian). | Number only. | Use the civilian wording for civilian characters. | small |
| 14 | System uses | OK | pp. 180-181: suggested uses for each system. | The ship-assist table already has "Use it for" (data/starships.json "ship-assist"). | A "usual department" column is our own invention. Label it "common", not "only". | tiny |
| 15 | System x department matrices | FIX | pp. 183-184 give a use for **every** pair: 6 systems x 6 departments = 36. | Only the station actions' pairs (stations.js STATION_ACTS). | One column (row 14) can't cover 36 pairs. Corrected: "a small own-words grid (one short use per pair), or a per-department list under the ship-assist table". | small |
| 16 | Cargo bay conversion | FIX | p. 188: 2 Momentum, Immediate; converted from the start of the next scene, with a fitting trait. p. 189: a shuttlebay can be converted too, and then can't launch craft. | Text only (starships.json ship-locations). | Corrected: "converted **from the next scene on** (it stays converted); payable with Momentum or Threat; shuttlebays too". "Trait for the next scene" reads like one scene only. | small |
| 17 | Programming a simulation | OK | p. 189: Control + Engineering, assisted by the ship's Computers + Engineering. GM sets the Difficulty by complexity; it may be an extended task. | The holodeck row doesn't name the roll (starships.json ship-locations). | Add "Difficulty: GM, by complexity". | tiny |
| 18 | Transporter failures | OK (text) | p. 191: no accidents by chance; only from Threat or the plot. | Already in the transporters entry. | — | — |
| 19 | Prestigious Posting | OK | p. 216: a new supporting character gets one improvement at once, like a milestone. | A spaceframe-built ship gets the special "Prestigious Posting (Legendary)" (rules.js:682-686). Free-improvement hooks exist (support.js:206-207, 366-367). | Library ships have no service record: the GM must add it by hand. | small |
| 20 | Annular Confinement | FIX | p. 219: **energy weapons** can fire at warp, Close range only, +1 Difficulty. | Not built. The Fire dialog knows the weapon type and warns about Close range (shipfire.js:325). | Corrected: "a 'Firing at warp' tick, **energy weapons only** (not torpedoes): Close range, +1 Difficulty". | small |
| 21 | Automatic Return | OK (text) | **p. 220** (the sheet says 219). | ship_talents.json has the right page. | — | — |
| 22 | Captain's Yacht | OK | p. 220: one extra craft that doesn't count against capacity or launch from the shuttlebay. p. 235: Scale 2, Diplomatic Suites, two weapons. | Not in ships.json (only Shuttlepod, Shuttlecraft, Runabout). | It's Scale 2, but erratum 5 (Scale 1 only) doesn't apply: it has its own port. The Attack Fighter (same page) is missing too. | small |
| 23 | Command Ship | OK | p. 220: matches. | The roller has no "creating a trait" marker (roller.js). | Needs that marker to know when to fill in the assist. | small |
| 24 | Deluxe Galley | FIX | **p. 221**: once per adventure, a free Fine Dining trait for an important guest. A Presence or Command task **that benefits from the trait** gets 1 bonus Momentum. | The app text is right (ship_talents.json). Scene traits are chosen per roll (roller.js:46-48). | Corrected: "+1 bonus Momentum when Fine Dining is set to 'makes it easier' on a Presence or Command roll; a once-per-adventure button adds the trait free". "Every Presence/Command roll in the scene" is wrong, and goes against "people decide". | small |
| 25 | Diplomatic Suites | OK | p. 221: matches. | The roller has ship and pair pickers (roller.js:61). | Phone called rolls need the same option (standard 3). | small |
| 26 | Dual Environment | OK (text) | p. 221. | True: "Who assists" lists everyone (roller.js:63). | — | — |
| 27 | Electronic Warfare | OK | **p. 222**: matches. | There is no comms station in the station dialog (stations.js:171). Scene traits are only name and potency (roster.js:1000). | Nothing "creates a comms trait", so there is nothing to hook into. Use a button on the ship card: "1 Momentum: +1 Potency to a trait, or a second ship (logged)". | small-medium |
| 28 | Improved Reaction Control | OK | **p. 224**: difficult terrain costs 1 less Momentum, minimum 0. | The Maneuver action exists (stations.js, k "maneuver"). | — | tiny |
| 29 | Transport Inhibitors | OK | p. 225: matches. Such tasks just fail. | No transporter roll type and no Transport station action. | Needs a way to mark a roll as a transport. | small |
| 30 | Hidden X (ship) | OK | p. 227: hidden unless a specific scan at Difficulty X. | No Core ship has one. Phones only get the crew's own ship (local/server.js:68-72). | "Left out where players see it" means mainly log lines. | small |
| 31 | Small craft power | OK (ruling) | p. 232: small craft power things only through Reroute Power. p. 185: Warp and Regenerate Shields need Reserve Power. | Warp and Regen are gated on c.reserve (stations.js:6, 54, 147). | Matches the owner's ruling. A Shuttlepod is Sublight (p. 233): no Warp at all. | small |
| 32 | Pilot and Operations | OK | p. 232: matches. One operator combines the two. | Actions are grouped by bridge station (stations.js:171). | — | medium |
| 33 | Landing without gear | OK | p. 233: matches. | Landing Gear is a spaceframe special (spaceframes.json). | — | tiny |
| 34 | Shuttlecraft options | OK | p. 233: phaser bank (Medium, damage 2, Versatile 2) removes Unarmed, **Escalation 1**. Escape transporter **Opportunity 1**. | Text only (ships.json shuttlecraft). | Charge those costs. The Weapons 5 ruling fits the book: Scale 1 + Banks 1 + Weapons bonus 0 = the printed damage 2 (rules.js:162, 365). Weapons 7 would give 3. | small |
| 35 | Runabout modules | OK | p. 234: one module, **Opportunity 1** (Combat also **Escalation 1**). Only when prepared at a starbase, a surface facility or a ship with Extensive Shuttlebays. Combat: +1 damage, +2 Shields. Sensor: +1 Computers and Sensors, **plus the High-Resolution Sensors talent**. | Text only (ships.json runabout). | The build needs the costs, the condition and the talent. | small |
| 36 | Standard gear carried | OK (text) | p. 238: matches. | — | — | — |
| 37 | Teams | OK | p. 240: about six people from one department; a trait; Opportunity 1; Security also Escalation 1. | Not built. | Free when there's no hurry (p. 238). Role discounts (row 11). Part of row 44's dialog. | small |
| 38 | Hidden X (gear) | OK | p. 242: a minor action conceals it; finding it is Insight or Reason + Security at Difficulty X. | Only the knife and type-1 phaser have Hidden 1 (gear.json weapons-table). Weapons live in c.attacks. | The Search must open the roller (Help, Real dice, phone call). | small |
| 39 | Hypospray with medkit | OK | p. 242: medkit carriers have a sedative hypospray. p. 243: Stun 3, Cumbersome, Intense. | The weapon row exists (gear.json). There is no medkit to check. | Depends on a gear list (finding 2). | small |
| 40 | Armour table | OK | p. 244: numbers match gear.json. One piece of protective gear at a time. | c.protection is a free number; the forcefield select is at roster.js:799 (c.ff, roster.js:396). | Merge with the forcefield select. Don't add on top of a stat block's printed Protection. | medium |
| 41 | Klingon/Cardassian armour | FIX | p. 239: Escalation 0 when armour is **part of your standard uniform** (Klingon and Cardassian forces). p. 244: the vest is standard issue anyway. | — | Corrected: "a 'part of my uniform' tick (default on for Klingon or Cardassian military NPCs and characters): no Escalation for body armour. Not by species." Don't auto-add a vest to stat blocks: Protection is already printed (Cardassian Soldier p. 358). A Klingon's Protection 1 may be Brak'lul. | small |
| 42 | Tricorders | OK (text) | p. 245. | — | — | — |
| 43 | Toolkit for engineers | OK | p. 246: standard issue for engineers, Opportunity 1 otherwise. | No gear list. No "division" in the builder. | Use career major Engineering (lifepath.js:124) or the Chief Engineer role; in All at once, the first department. | small |
| 44 | Opportunity 1 devices | FIX | pp. 238-239, 246-247: costs apply **only when time matters**; otherwise gear is free. Opportunity costs are per identical item; Escalation is paid once per kind (p. 240). In sickbay, medical devices cost 1 less (p. 246). | Not built. Escalation-once already exists (c.drawn; attack.js:35-42). | Corrected: "one Requisition dialog: 'no hurry: free' or pay; quantity; sickbay -1; role discounts; reuse c.drawn". | medium |
| 45 | Medkit | OK | p. 246: standard issue for medical staff, Opportunity 1 for others; contents as stated. | No gear list. | — | small |
| 46 | Anti-grav sled | OK | p. 246: Opportunity 2. | gear.json has it. | — | tiny |
| 47 | Communicator | OK | p. 246: standard issue. | Not built. | Needs to be on the GM card and the phone. | small |
| 48 | PADD | OK (text) | p. 247. | — | — | — |
| 49 | Universal translator | OK | p. 247: built into communicators since the late 23rd century. Without one, no talk with other-language speakers. Separate unit: Opportunity 1. | gear.json has it. | Era: earlier communicators have none. It's "can't talk", not "harder". | small |
| 50 | Treknobabble as traits | OK | p. 252 matches. Tables: see extra decision B. | Traits stay with the scene. "Next scene, same place" keeps them; a new scene doesn't (roster.js:1085-1125). | — | small |
| 51 | Only roll when in doubt | OK (text) | p. 253. | — | — | — |
| 52 | Example Difficulties | OK | p. 254: a table for 0 to 5. | An own-words guide already exists: data/tasks.json "setting-difficulty". | Just link to it. | tiny |
| 53 | Round up | OK (text) | p. 254: always round up. | **Bug confirmed** at shipfire.js:95 and :184 (Math.floor). No other rule rounding found. | The formula is on **p. 309** (collision sidebar), not p. 302. | tiny |
| 54 | Observation | OK (text) | p. 255: matches. | — | — | — |
| 55 | Missing tools | OK (text) | p. 256: matches. | — | — | — |
| 56 | Opposed: outside factors | FIX | pp. 256-258: each factor that hinders the resister lowers the Difficulty they set by 1 (minimum 0). Example: one in their favour adds 1. | The steppers exist (opposed.js:18). | Corrected: "list the scene's traits for the resister **with the main roll's choice** (no effect / against them / for them; potency counts), named in the log". Main-roll traits are never automatic (roller.js:46-48). | small |
| 57 | Task procedure | OK (text) | p. 257. | Step sheet at sheetdata.js:9. | — | — |
| 58 | Momentum one at a time | OK (text) | p. 259. | The spend dialog stays open (push.js:412). | — | — |
| 59 | Paying for items | FIX | p. 239: Opportunity is Immediate (Momentum or Threat). **Escalation is always Threat.** | — | Corrected: "Opportunity from Momentum, Threat or a mix; Escalation always adds Threat". | (row 44) |
| 60 | Dangerous scene | OK | p. 265: 1 or 2 Threat automatically. | Not built; only the +/− buttons (template.html:716). | Add it to prepared scenes too. | small |
| 61 | Threat spends | BUILT | p. 265: Minor 1, Notable 2, ship = its Scale. | push.js:402-406; roster.js:645, 672; ships.js:239; roster.js:700-707. | Gap: the "Starship reinforcement" row has no button (push.js:362). | tiny |
| 62 | Key task failure | OK | pp. 268-269: the GM sets each key task's failure (retry, or succeed at cost with a trait). | Challenge tracker with "Mark done" (tracker.js:15-45). | Better to set the failure type in the editor (tracker.js:169). | small |
| 63 | Long-term tracks | OK | p. 273: across several missions, one attempt per mission. | Tracks belong to the scene (tracker.js:2-4). | Needs a state-level list and a normalize() default (rule 5). Check the Technical Manual's project rule first. | medium |

## Extra decisions

### A. Book-page buttons in the builder: OK (one part already built)
- **The pages:** p. 96 is the sample values. pp. 88-89 are the attribute uses. pp. 94-95 are the focuses. In the Core book, each of the 14 species pages (100-113) holds its own name list and sample values. Klingon's names are on p. 108 under a different heading.
- **Species Sourcebook:** each species takes two pages. Sample values are always on the first page. For about 26 species the name list is wholly or partly on the second page. Six have no name list at all: Exocomp, Hologram, Human Augment, Klingon QuchHa', Liberated Borg, Blue Orion.
- **Opening the PDF:** yes, the builder can open the player's own PDF at a page. openPage (builder.js:141-160) loads the PDF from browser storage with the bundled pdf.js and adds 4 to the page. That is right for Core and the Sourcebook.
- **Already built:** the species panel already has a page button to the species' page (builder.js:307; All at once :621).
- **What's left:** label it "names and sample values", point to the second page where needed, and say "no name list" for the six.

### B. Technobabble roll button: OK
- **p. 266:** five columns (Action, Descriptor, Source, Effect, Device). Each column takes its own d20, so 5d20.
- **p. 267:** four columns (Illness or injury, Cause, Primary treatment, Secondary treatment), so 4d20.
- Both books allow ignoring or rerolling a result.
- **Build notes:** the output should name a row per column (for example "Action: row 7"). Real dice means typing 5 or 4 numbers. There is no roller today, only text (tasks.json "technobabble").

### C. Betazoid free talent: OK
- p. 103 plus p. 155 back "free": no talent slot is used.
- The counting trap is in row 9: keep it out of talentsAuto.
- Aenar should get the same (row 8).
- Put it in c.special so the reminders (talentfx.js:41-42) work.

### D. The five 2025 errata (checked in both printings)
1. **D'Deridex:** confirmed. Scale 7, Resistance 7, Shields 22 on pp. 365 and 209. The app has 6/6/21 (ships.json) and Scale 6 (spaceframes.json). **ASK:** the 2025 stat block keeps damage 9 and six talents, but the build rules give 10 and 7.
2. **Crisis and Emergency Response:** confirmed. Medicine 3, Science 2 (p. 213, layout read). The app has medicine 2, science 3 (spaceframes.json).
3. **Attack Run, Starship Expert, Strafing Run:** confirmed. "Succeed" became "take" (p. 158, p. 159).
   - The code for Attack Run and Strafing Run already acts on taking (stations.js:98-99; shipfire.js:120-122).
   - Only the talents.json texts say "succeed".
   - Starship Expert is also gated on success at talentfx.js:82.
4. **Extra minor action:** **half wrong, ASK.** p. 288 changed, but p. 298 still says Immediate in the 2025 printing.
   - Out of date: data/conflict.json:70 and the comment at rules.js:1045.
   - starships.json:257 matches p. 298.
5. **Scale 1 small craft only, without Extensive Shuttlebays:** **FIX the pages:** it's **pp. 223 and 232**, not 219 and 228.
   - The 2025 change on p. 219 is only Advanced Transporters wording, with the same meaning.
   - The Captain's Yacht is exempt.
   - The app has no hangar list, so this is a text change only (ship_talents.json Extensive Shuttlebays; the ships.json small-craft note).

Not checked: the c24 book's page offset; whether players can see the Hidden X weapons of a crew ship in the player reference ship code.
