// ---- Step by step: the sheets' text (shared by the GM page, sheets.js, and the player reference, reference.js).
// Rewritten 12-27 from what the GM does at each moment: short, complete sentences that lead with the action, say who
// decides, and cite pages; no remarks about sources or the book. Each sheet runs one situation in the order it happens, in our own words, checked step by step against
// the Core Rulebook pages it names. A step's button does that step in the app. "Practise" opens a throwaway scene with a
// test character and a Klingon Warrior; finishing removes it and puts Momentum and Threat back.
// Each step leads with one line to act on; "note" holds the detail and exceptions in smaller type.
// "opt": a step for an optional rule, shown on the GM page only while its Campaign switch is on; the player reference
// shows it with its name in front, since players can't see the GM's switches (12-27).
const SHEET_OPT = {
  squads: ["NPC squads", () => typeof squadsOn === "function" && squadsOn()],
  casualties: ["Casualties", () => typeof casualtiesOn === "function" && casualtiesOn()],
  fv: ["Fatigue and Values", () => typeof fvOn === "function" && fvOn()],
  trauma: ["Scars and Trauma", () => typeof traumaOn === "function" && traumaOn()]
};
function sheetSteps(s, labelled) {
  return s.steps
    .filter(st => !st.opt || labelled || SHEET_OPT[st.opt][1]())
    .map(st => (st.opt && labelled ? Object.assign({}, st, {t: "If your GM uses " + SHEET_OPT[st.opt][0] + ": " + st.t}) : st));
}
const SHEETS = [
  {
    id: "task",
    title: "Attempting a task",
    pages: "p. 257",
    page: 257,
    more: ["task-roll", "setting-difficulty", "buying-dice", "assistance", "complications", "momentum-basics"],
    steps: [
      {t: "The player chooses an attribute and a department, and a focus if one applies.", note: "Add the two ratings together: that is the target number.", act: "call"},
      {t: "Set the Difficulty, usually 0 to 5.", note: "The task needs that many successes."},
      {t: "Build the dice pool: 2d20, plus any dice from talents and other effects, and any bought dice.", note: "Up to 3 dice can be bought with Momentum or Threat: the first costs 1, the second 2 more, the third 3 more. The pool is never more than 5d20."},
      {t: "If another character or the ship helps, they assist."},
      {
        t: "Roll. Each die at or under the target number is one success.",
        note: "With a focus that applies, each die at or under the department rating counts as 2 successes; without one, only a 1 does. Each 20 is a complication, and so is any number in a widened complication range.",
        act: "roll",
        try: "Roll for the test character: pick an attribute and a department, set Difficulty 2, and roll."
      },
      {t: "If the successes equal or beat the Difficulty, the task succeeds.", note: "Each success over the Difficulty becomes 1 Momentum.", try: "The roll's result says whether it passed and how much Momentum it made."},
      {t: "Describe what happens.", note: "On a success, the player can then spend Momentum to improve the result. Then apply any complications."}
    ]
  },
  {
    id: "hit",
    title: "Someone gets hit",
    pages: "pp. 290 to 292",
    page: 290,
    more: ["attack", "injuries", "stress", "npc-harm", "healing"],
    steps: [
      {t: "The attacker chooses a weapon, a target, and Stun or Deadly.", note: "Choosing Deadly adds 1 Threat.", act: "attack", try: "Attack with the Klingon Warrior, aimed at the test character."},
      {
        t: "Roll. Melee: Daring + Security, Difficulty 1. Ranged: Control + Security, Difficulty 2.",
        note: "Melee: the target must be in Reach. It is opposed by their Daring + Security if they see it coming and can defend. Ranged: the target must be in sight. It is opposed by their Control + Security if they have cover."
      },
      {
        t: "On a success, the target suffers an Injury at the weapon's severity.",
        note: "Each 2 Momentum adds 1 severity, up to 2 more. Protection lowers it, but not below 1. If the attack was opposed and the defender won, they can step out of Reach (in melee), or spend 2 Momentum to hit back."
      },
      {
        t: "A player character can avoid the Injury by marking Stress equal to the severity.",
        note: "Not enough room left: they fill the track and take a complication. Already at full Stress (Fatigued): they can't avoid it. NPCs have no Stress: a Minor NPC is Defeated at once; a Notable NPC can spend Threat equal to the severity, once per scene; a Major NPC can do so whenever there is Threat.",
        act: "hit",
        try: "Take a hit on the test character, severity 3, and avoid it. Then set their Stress to 9 and take another: there's room for 1, so they fill the track and take a complication. At 10 of 10 they can't avoid at all."
      },
      {t: "An Injury they don't avoid Defeats them: they fall prone and are out for the rest of the scene.", note: "A Deadly Injury also leaves them Dying: they die at the end of the scene unless they get medical attention.", try: "Take one more hit on the test character, and take the Injury."},
      {
        opt: "squads",
        t: "When a squad of Minor NPCs is hit, one member is Defeated. Each 2 Momentum Defeats one more (each 1 with an Area weapon). You choose which (ruling R156).",
        note: "A squad can pay 1 Threat to take an attack aimed at an allied NPC within Reach (Allies and Adversaries p. 11). The Hit dialog on the squad's card counts the losses."
      },
      {t: "To revive them, an ally in Reach gives First Aid: Daring + Medicine, Difficulty 2.", note: "On a success, the patient is no longer Defeated. An android, exocomp or hologram is repaired with Engineering instead (Species Sourcebook pp. 10, 46 and 50).", act: "revive", try: "Revive the test character."},
      {
        opt: "trauma",
        t: "If removing an Injury causes a complication, it can leave a scar.",
        note: "A scar is a permanent trait: physical, emotional or reputational. Name it with the player. You can also give one after torture, long captivity or the loss of a loved one (23rd Century Campaign Guide p. 20)."
      }
    ]
  },
  {
    id: "round",
    title: "A combat round",
    pages: "p. 277",
    page: 277,
    more: ["rounds-and-turns", "major-actions", "minor-actions", "paying-with-threat"],
    steps: [
      {
        t: "Choose who acts first: normally a player character.",
        note: "Pick the one the story points to, or the highest Daring if that is unclear. If the NPCs clearly have the jump, as in an ambush, an NPC can go first. If it's unclear, 1 Threat lets an NPC go first."
      },
      {t: "That character takes one major action and one minor action.", note: "After a successful task, a second minor action costs 1 Momentum (p. 288). When they're done, press Turn done on the board, or tap their turn word in In this scene.", try: "Tap Ready on the test character's row."},
      {
        opt: "squads",
        t: "A squad takes one turn together: the leader rolls, and each member still standing assists with its own ratings.",
        note: "It can buy at most 1 extra die. For every two members standing, leader included, its attacks gain 1 severity and its extended tasks 1 Impact (Allies and Adversaries p. 11; ruling R150)."
      },
      {
        t: "The other side then chooses who goes next, from those who haven't acted.",
        note: "To keep the initiative instead, spend 2 Momentum, or a player adds 2 Threat; NPCs pay 2 Threat. Whoever takes that turn passes the next one to the other side.",
        try: "After Turn done, the board offers it: keep it, or pick someone from the other side."
      },
      {t: "No one acts twice in a round.", note: "When one side has no one left to act, the other side takes its remaining turns.", try: "Tap Ready on the Klingon Warrior's row."},
      {t: "When everyone has acted, start the next round.", act: "next", try: "Start the next round: every row goes back to Ready."}
    ]
  },
  {
    id: "pools",
    title: "Spending Momentum and Threat",
    pages: "pp. 259 to 265",
    page: 259,
    more: ["momentum-basics", "momentum-spends", "paying-with-threat", "threat-basics", "threat-spends"],
    steps: [
      {
        t: "Each success over the Difficulty becomes 1 Momentum.",
        note: "The player spends it one point at a time and sees each result before choosing the next.",
        act: "roll",
        try: "Roll for the test character at Difficulty 1 and watch the extra successes become Momentum."
      },
      {
        t: "Spend Momentum to improve the result.",
        note: "Common spends: buy d20s (1, 2, 3), create a trait (2), keep the initiative (2), obtain information (1 per question), reduce time (2), a swift action (2; its task is 1 harder), an extra minor action (1). Players can suggest others that fit the scene; you can veto ones that don't (p. 261)."
      },
      {t: "Unspent Momentum goes into the group pool, which holds 6.", note: "Anything over 6 is lost unless it is spent at once. On a later success, any player can spend from the pool.", try: "The Momentum bar in the header is the group pool."},
      {t: "A player can pay an immediate spend by adding Threat instead, point for point.", note: "The immediate spends are mainly buying dice and keeping the initiative. After the roll, other spends need Momentum."},
      {
        t: "You gain Threat when the players take risks.",
        note: "2 for each complication a player ignores, 1 for escalation such as lethal force, and 1 for each point paid in place of Momentum. Also 1 for each point of Momentum an NPC chooses to spend on Threat, and 1 or 2 for a dangerous new scene or an NPC raising the alarm. An adventure starts with 2 per player character."
      },
      {
        t: "Spend Threat to cause trouble and to power NPCs.",
        note: "A complication costs 2, and so does cancelling an NPC's complication. Reinforcements cost 1 per Minor NPC, 2 per Notable NPC, or a ship's Scale. NPCs pay Threat wherever players would spend Momentum or add Threat."
      },
      {t: "When a scene ends, remove 1 Momentum from the pool.", note: "Each mission starts with an empty pool."}
    ]
  },
  {
    id: "extended",
    title: "Extended tasks",
    pages: "pp. 271 to 272",
    page: 271,
    more: ["extended-tasks", "breakthroughs", "challenges"],
    steps: [
      {
        t: "Set up the track: the number of boxes, the Difficulty, and any Resistance.",
        note: "Use one for work that would be routine without pressure, but is being done in a hurry or in danger. If you use breakthroughs, they sit at the halfway and three-quarter boxes.",
        act: "track",
        try: "Add a track: 8 boxes, Difficulty 2, Resistance 1."
      },
      {t: "A character attempts a task at that Difficulty.", note: "Succeeding at a cost also counts.", act: "roll", try: "Roll for the test character with Engineering (rating 2) at Difficulty 2."},
      {t: "On a success, Impact equals the rating of the department they used.", note: "If the ship assisted, its department rating can be used instead. Talents and other effects can change it."},
      {
        t: "Subtract the Resistance from Impact (minimum 1) and fill that many boxes.",
        note: "Each 2 Momentum adds 1 Impact (Repeatable); each complication can take 1 away.",
        act: "tracks",
        try: "Record the success on the track: Engineering 2 less Resistance 1 fills 1 box."
      },
      {t: "When a breakthrough box is filled, you decide how the situation changes.", note: "Better, worse or just different: for example, the Difficulty or Resistance changes by 1, a trait is added or removed, or something happens."},
      {t: "When every box is filled, the task is complete."}
    ]
  },
  {
    id: "social",
    title: "Social conflict: making a request",
    pages: "pp. 278 to 283",
    page: 279,
    more: ["persuasion", "social-tools", "lying-to-players", "talking-in-combat"],
    steps: [
      {
        t: "Decide what one side is asking of the other: one request at a time.",
        note: "Break a big goal into smaller requests. No attribute and department pair is fixed: choose what fits what is being said (p. 280). The request panel carries it through every step below.",
        act: "request",
        try: "The Klingon Warrior demands the test character's phaser."
      },
      {
        t: "The other side yields or resists.",
        note: "Yield: they agree as far as is reasonable, with no roll. Resist: it becomes an opposed task. Once refused, a request can't be made again unless it, or the situation, changes (p. 279).",
        try: "The test character resists."
      },
      {
        t: "Before the roll, either side can use a social tool. Each one takes an action and usually leaves a trait.",
        note: "Deception: opposed, and the liar rolls first. The target needs as many successes as the liar to see through it (pp. 256 and 281); a fooled target gains a trait for the lie, and each lie widens the liar's complication range by 1. Evidence: a trait that makes the request possible, or 1 easier. Intimidation: opposed; for either side, it is easier from a position of strength. Success leaves a fear trait; failure makes further threats harder that scene. It breeds hostility either way. Negotiation: an offer trait, and a complication for its cost (pp. 280 to 283).",
        act: "trait",
        try: "Add the trait Outnumbered to the scene: the Klingon's intimidation worked."
      },
      {
        t: "The asker rolls first. Their successes set the Difficulty.",
        note: "Traits from social tools can raise or lower it.",
        act: "roll",
        try: "Roll for the Klingon Warrior: Presence + Command. Note the successes."
      },
      {t: "The resister rolls with whatever attribute and department fit.", note: "They need at least as many successes as the asker scored.", act: "roll", try: "Roll for the test character, with that Difficulty."},
      {t: "If the resister wins, the request is refused. Nothing else happens.", note: "", try: "If the test character won, the phaser stays put."},
      {
        t: "If the asker wins, the resister gives in, or keeps refusing by suffering Stress.",
        note: "The Stress equals the asker's successes, +1 for each 2 Momentum the asker spends, and +1 for each lie that worked and each piece of evidence accepted. NPCs have no Stress: a Notable NPC can spend the same amount in Threat to avoid a consequence once per scene; a Major NPC can do so as long as it has Threat (pp. 278, 280 to 282).",
        act: "stress",
        try: "If the Klingon won, mark the test character's Stress, or hand over the phaser."
      }
    ]
  },
  {
    id: "start",
    title: "Starting a mission",
    pages: "pp. 259 to 264 and 318",
    page: 264,
    noPractice: true,
    more: ["threat-basics", "gaining-threat", "momentum-basics", "determination", "directives"],
    steps: [
      {t: "Name the mission.", note: "The end-of-mission walk-through and the log use the name.", act: "mtitle"},
      {
        t: "Set Threat to 2 for each player character present.",
        note: "Use more for a high-stakes adventure, less for a quiet one (pp. 264 and 325). The Threat panel sets it in one tap.",
        act: "threat"
      },
      {t: "Set Momentum to 0.", note: "Momentum only comes from what the players do (p. 259).", act: "mom0"},
      {t: "Give each player character 1 Determination.", note: "They can hold up to 3; anything over 3 is lost (p. 261).", act: "det1"},
      {
        t: "Choose the mission's Directives.",
        note: "Standing orders such as the Prime Directive, plus this mission's own orders. A published adventure lists its own. Players can use them like values (p. 262).",
        act: "dirs"
      },
      {
        t: "Reset Crew Support: count supporting characters from 0.",
        note: "The ship's Crew Support limits how many supporting characters can join one adventure; a supervisory character counts as 2 (pp. 146 and 147).",
        act: "crew"
      },
      {
        t: "Set the first scene: where they are, with a trait or two for what is there.",
        note: "Starting in the middle of the action (a cold open) works well. A dangerous place can add 1 or 2 Threat as the scene starts (pp. 318 and 325).",
        act: "trait"
      },
      {t: "If it isn't clear why they're there, ask each player.", note: "Their answers give you ideas and tie them into the scene (p. 318)."}
    ]
  },
  {
    id: "det",
    title: "Determination and values",
    pages: "pp. 261 to 263",
    page: 262,
    more: ["determination", "directives", "gm-values"],
    steps: [
      {t: "Each player character starts the mission with 1 Determination, and can hold up to 3.", note: "Anything over 3 is lost at once (p. 261)."},
      {
        t: "To spend 1 Determination, one of their values or a mission Directive must apply to what they are doing.",
        note: "A challenged value is crossed out and can't be used until it is rewritten. They can rewrite it at the end of the mission; if they don't, it stays crossed out (pp. 263 and 167).",
        act: "values",
        try: "Open the test character's values and spend Determination with Here to learn."
      },
      {
        t: "Spend it on one of these: re-roll any of their d20s after rolling; set one d20 to a 1 before rolling; or use a talent they don't have, for the rest of the scene.",
        note: "Set the die to 1 after buying dice. For a borrowed talent, they must meet its requirements, and you can veto one that makes no sense (p. 262).",
        act: "roll",
        try: "Roll for the test character with Spend 1 Determination ticked: one die is a 1."
      },
      {t: "When a value would make things harder, you can offer 1 Determination: they either challenge it or comply with it.", note: "A player can suggest this too (p. 263)."},
      {
        t: "Challenge: they act against the value and cross it out. Once the task is resolved, they gain 1 Determination.",
        note: "At the end of the mission, they can rewrite the value to show how they have changed (pp. 263, 166 and 167). Once per mission, a Ship's Counselor's counselling scene lets them rewrite it straight away, with 1 more Determination (p. 138).",
        act: "values"
      },
      {t: "Comply: they follow the value and take a complication, then gain 1 Determination.", note: "The complication may make what they are attempting harder, or impossible (p. 263).", act: "values"},
      {
        opt: "fv",
        t: "When Fatigue shuts down the attribute a value is tied to, the character gains 1 Determination.",
        note: "Once each time they become Fatigued, with no complication. A player may tie one value to one attribute (23rd Century Campaign Guide p. 19; rulings R148, R149)."
      },
      {
        opt: "trauma",
        t: "At the end of the session, a value challenged while Fatigued or Injured becomes a Trauma.",
        note: "So can a value about a positive relationship with someone who dies, or a positive belief in an organization that betrays them or suffers a disaster they caused. The player rewrites it and marks it (T). Each Trauma lowers maximum Stress by 2 (23rd Century Campaign Guide p. 21)."
      },
      {
        opt: "trauma",
        t: "A Trauma that applies lets them spend Determination, at a cost of 1 Stress, plus 1 for each earlier use this adventure.",
        note: "If a Trauma and an ordinary value both apply, they must use the Trauma. A Fatigued character can't pay the Stress (Core p. 278).",
        act: "values"
      },
      {
        opt: "trauma",
        t: "When a Trauma gets in the way, you can ask them to challenge it or comply with it.",
        note: "Challenge: it is crossed out until the mission ends. Once the task is resolved, their Stress goes to maximum, they become Fatigued, and they gain no Determination (ruling R132). Comply: they take a complication and recover 2 Stress (1 more per point of the trait's potency), then gain 1 Determination.",
        act: "values"
      },
      {
        opt: "trauma",
        t: "The first time each session a scar makes one of their tasks harder or impossible, they gain 1 Determination.",
        note: "23rd Century Campaign Guide p. 20."
      },
      {
        t: "Directives work the same way.",
        note: "A complication from a Directive is reluctance to break orders. Challenging one means knowingly disobeying for a good reason, and accepting the consequences (p. 262)."
      }
    ]
  },
  {
    id: "ship",
    title: "Starship combat: a round",
    pages: "pp. 294 to 312",
    page: 307,
    noPractice: true,
    more: ["ship-combat-basics", "npc-ships", "stations", "ship-attack", "ship-damage", "ship-momentum", "breaches", "repairs"],
    steps: [
      {
        t: "Each player character at a station gets one turn. An NPC ship gets one turn for each point of its Scale.",
        note: "An NPC crew rolls with its crew quality (from Basic, 8 and 1, to Exceptional, 11 and 4) and always counts a focus. An NPC ship can attempt one task assisted by each system per round; each extra task with the same system costs 1 Threat (p. 296)."
      },
      {
        t: "On their turn, the character takes a minor action and a major action from their station.",
        note: "Actions that change the ship's numbers, such as Regenerate Shields, Modulate Shields or Scan for Weakness, are under Stations on the ship's card (pp. 300 to 305).",
        act: "stations"
      },
      {
        t: "Fire: Control + Security, assisted by the ship's Weapons + Security. Difficulty 2 for energy weapons, 3 for torpedoes.",
        note: "Firing a torpedo adds 1 Threat, or 3 for a salvo (p. 229); for an enemy ship, you spend it instead (an allied ship adds it, p. 347). Evasive Action or Defensive Fire makes the attack an opposed task (pp. 302, 305 to 307).",
        act: "fire"
      },
      {
        t: "On a hit, subtract the target's Resistance from the damage (minimum 1) and take the rest off its shields.",
        note: "Each 2 Momentum adds 1 damage (Repeatable). A complication can take 1 off. A hit on a ship already at 0 shields is a breach instead (pp. 307 and 309).",
        act: "shipdmg"
      },
      {
        t: "Below half shields, the ship is shaken. Below a quarter, it is shaken again, or takes a breach if this hit already shook it. At 0, it takes a breach.",
        note: "Shaken: the captain, or the highest-ranking character aboard, chooses or rolls brace for impact, lose Reserve Power, or casualties; NPC ships always brace (p. 308). A breach is a trait on the system hit, rolled on the Random System Hit table unless Targeting Solutions picked it (p. 307); like any trait, it usually makes tasks harder, or some impossible (p. 310). A system with breaches equal to half the ship's Scale or more is destroyed. More breaches in total than the Scale is critical damage (pp. 310 and 311). Patched breaches still count toward both (p. 312). Breaches on one system are Potent only when you combine them (p. 310)."
      },
      {t: "During battle, patch breaches with Damage Control. Full repairs come later.", note: "Difficulty 2, +1 for each additional breach on that system. Tap the breach on the ship's card (pp. 303 and 312)."},
      {t: "When everyone has acted, start the next round.", note: "When the scene ends, shields return to full (p. 308).", act: "next"}
    ]
  },
  {
    id: "end",
    title: "Ending a scene or a mission",
    pages: "pp. 259 to 264",
    page: 261,
    noPractice: true,
    more: ["momentum-basics", "injuries", "determination", "gaining-determination", "threat-basics"],
    steps: [
      {t: "Before ending the scene, check whether anyone is Dying.", note: "A character Defeated by a Deadly Injury dies at the end of the scene unless they get medical attention."},
      {
        t: "End the scene: remove 1 Momentum from the pool.",
        note: "Everyone's turn resets. NPCs' Personal Threat refills, and Notable NPCs can avoid an Injury again. Ships' shields return to full. Situation traits end; location traits and most character traits stay (p. 251). If you spend 2 Threat on No Time to Rest (Game Toolkit p. 38): no Momentum is lost, shields and Reserve Power aren't restored, no Stress is recovered, and lingering effects carry on.",
        act: "endscene"
      },
      {
        opt: "casualties",
        t: "After starship combat, each player rolls a d20 for every breach the ship took. The table shows the crew injured and killed.",
        note: "Each officer reports to the captain, and every crew member killed is named. Writing to their next of kin counts as a positive influence on that officer's next Reputation roll (23rd Century Campaign Guide p. 18). When you end the scene, the app asks for the reports."
      },
      {t: "Choose where the story goes next: the same place, or somewhere new.", note: "Somewhere new opens a new scene and moves the crew there."},
      {t: "Ending a session doesn't reset anything.", note: "Momentum, Threat, Determination and Injuries carry over until the mission ends."},
      {
        opt: "trauma",
        t: "At the end of a session, rewrite each value that became a Trauma, and mark it (T).",
        note: "When you end the session, the app asks for the new wording (23rd Century Campaign Guide p. 21)."
      },
      {
        t: "End the mission: set each player character's Determination to 1, and Momentum to 0.",
        note: "Threat for the next adventure: 2 per player character, more for a tense one, less for a quiet one. Players can rewrite challenged values (p. 167). Anyone still injured needs medical treatment: Control + Medicine, with Difficulty and hours equal to the severity; +1 to the Difficulty and complication range if the Injury wasn't first treated with First Aid (pp. 292 and 293).",
        act: "endmission"
      }
    ]
  }
];
