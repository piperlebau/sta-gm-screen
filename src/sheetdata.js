// ---- Step by step: the sheets' text (shared by the GM page, sheets.js, and the player reference, reference.js).
// boards A and C). Each sheet runs one situation in the order it happens, in our own words, checked step by step against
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
      {t: "The player picks an attribute and a department, plus a focus if one fits.", note: "The two ratings added together are the target number.", act: "call"},
      {t: "You set the Difficulty, usually 0 to 5.", note: "It's how many successes the task needs."},
      {t: "The pool is 2d20, plus any dice from talents and bought dice.", note: "Up to 3 more can be bought with Momentum or Threat: the first costs 1, the second 2 more, the third 3 more. Never more than 5d20."},
      {t: "Optional: another character or the ship assists."},
      {
        t: "Roll. Each die at or under the target number is a success.",
        note: "With a fitting focus, each die at or under the department rating counts 2; without one, only a 1 does. Each 20 causes a complication (and any number in a widened complication range).",
        act: "roll",
        try: "Roll for the test character: pick an attribute and a department, set Difficulty 2, and roll."
      },
      {t: "Successes at or above the Difficulty: the task succeeds.", note: "Each success beyond the Difficulty becomes 1 Momentum.", try: "The roll's result says whether it passed and how much Momentum it made."},
      {t: "You describe what happens.", note: "On a success the player can spend Momentum; then apply any complications."}
    ]
  },
  {
    id: "hit",
    title: "Someone gets hit",
    pages: "pp. 290 to 292",
    page: 290,
    more: ["attack", "injuries", "stress", "npc-harm", "healing"],
    steps: [
      {t: "The attacker picks a weapon, a target, and Stun or Deadly.", note: "Deadly adds 1 Threat.", act: "attack", try: "Attack with the Klingon Warrior, aimed at the test character."},
      {
        t: "Roll. Melee: Daring + Security, Difficulty 1. Ranged: Control + Security, Difficulty 2.",
        note: "Melee needs the target in Reach, and is opposed by their Daring + Security if they see it coming and can defend. Ranged needs them in sight, and is opposed by their Control + Security if they have cover."
      },
      {
        t: "On a success the target suffers an Injury; the weapon sets its severity.",
        note: "Each 2 Momentum adds 1 severity, up to 2 more. Protection lowers it, to no less than 1. If the attack was opposed and the defender won, they can step out of Reach, or spend 2 Momentum to hit back."
      },
      {
        t: "A player character can avoid it by marking Stress equal to the severity.",
        note: "Without that much room left: fill the track and take a complication. At full Stress (Fatigued): no avoiding. NPCs have no Stress: a Minor one is Defeated at once; a Notable one can spend that much Threat, once per scene; a Major one whenever there's Threat.",
        act: "hit",
        try: "Take a hit on the test character, severity 3, and avoid it. Then set their Stress to 9 and take another: there's room for 1, so they fill the track and take a complication. At 10 of 10 they can't avoid at all."
      },
      {t: "An Injury that lands Defeats them: prone, and out for the rest of the scene.", note: "With a Deadly Injury they're also Dying, and die at the end of the scene without medical attention.", try: "Take one more hit on the test character, and take the Injury."},
      {
        opt: "squads",
        t: "A squad of Minor NPCs hit: one member is Defeated, and each 2 Momentum Defeats one more (1 with an Area weapon). Members fall first, the leader last.",
        note: "A squad can pay 1 Threat to step in front of an attack aimed at an allied NPC within Reach (Allies and Adversaries p. 11). The Hit dialog on the squad's card counts it."
      },
      {t: "First Aid: an ally in Reach rolls Daring + Medicine, Difficulty 2 (an android, exocomp or hologram is repaired with Engineering instead: Species Sourcebook pp. 10, 46 and 50).", note: "On a success the patient is no longer Defeated.", act: "revive", try: "Revive the test character."},
      {
        opt: "trauma",
        t: "A complication when an Injury is removed can leave a scar.",
        note: "A scar is a permanent trait: physical, emotional or reputational, named with the player. You can also give one after torture, long captivity or a great loss (23rd Century Campaign Guide p. 20)."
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
        t: "You pick who goes first: normally a player character.",
        note: "The one the story points to, or the highest Daring if unclear. If the NPCs clearly have the jump, as in an ambush, an NPC can go first; if it's unclear, 1 Threat lets one."
      },
      {t: "That character takes one major action and one minor action (a second minor action costs 1 Momentum, p. 288).", note: "Press Turn done on the board when they're done, or tap their turn word in In this scene.", try: "Tap Ready on the test character's row."},
      {
        opt: "squads",
        t: "A squad takes one turn together: the leader rolls, and each member standing assists with its own ratings.",
        note: "It buys at most 1 extra die. Its attacks gain 1 severity, and its extended tasks 1 Impact, for every two standing, the leader counted (Allies and Adversaries p. 11; ruling R150)."
      },
      {
        t: "The other side picks who goes next, from those who haven't acted.",
        note: "To keep the initiative instead: 2 Momentum (a player can add 2 Threat instead; NPCs pay 2 Threat). Whoever gets the turn then hands the next one to the other side.",
        try: "After Turn done, the board offers it: keep it, or pick someone from the other side."
      },
      {t: "Nobody acts twice in a round.", note: "When one side has nobody left, the other side finishes its turns.", try: "Tap Ready on the Klingon Warrior's row."},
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
        t: "A task's extra successes become Momentum.",
        note: "Each success beyond the Difficulty is 1. The player spends it a point at a time, seeing each result before the next.",
        act: "roll",
        try: "Roll for the test character at Difficulty 1 and watch the extra successes become Momentum."
      },
      {
        t: "Spend it to improve the result.",
        note: "The common spends: buy d20s (1, 2, 3), create a trait (2), keep the initiative (2), obtain information (1 a question), reduce time (2), a swift action (2), an extra minor action (1). Players can propose others that fit the scene."
      },
      {t: "What's left goes into the group pool, up to 6.", note: "Anything that won't fit is lost unless spent right away. On a later success, any player can spend from the pool as well.", try: "The Momentum bar in the header is the group pool."},
      {t: "Immediate spends can be paid with Threat instead, point for point.", note: "In practice, buying dice and keeping the initiative. Once the dice are rolled, only Momentum pays for anything else."},
      {
        t: "You gain Threat when players take risks.",
        note: "2 for each complication a player ignores, 1 for escalation such as lethal force, and whatever is paid in place of Momentum. Also 1 per leftover NPC Momentum, and 1 or 2 for a dangerous new scene or an NPC raising the alarm. An adventure starts with 2 per player character."
      },
      {
        t: "You spend Threat to make trouble and to power NPCs.",
        note: "A complication costs 2, cancelling an NPC's complication 2. Reinforcements: 1 per Minor NPC, 2 per Notable, a ship's Scale. NPCs pay Threat wherever players would spend Momentum or add Threat."
      },
      {t: "When a scene ends, 1 Momentum leaves the pool.", note: "A mission starts with none."}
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
        t: "You set the track: how many boxes, the Difficulty, and any Resistance.",
        note: "For work that would be routine without pressure, done in a hurry or in danger. Breakthroughs, if you use them, sit at the halfway and three-quarter boxes.",
        act: "track",
        try: "Add a track: 8 boxes, Difficulty 2, Resistance 1."
      },
      {t: "A character rolls a task against that Difficulty.", note: "A success at cost counts too.", act: "roll", try: "Roll for the test character with Engineering (rating 2) at Difficulty 2."},
      {t: "On a success, Impact is the rating of the department they used.", note: "If the ship assisted, its department can be used instead. Talents and other things can change it."},
      {
        t: "Take the Resistance off Impact, never below 1, and fill that many boxes.",
        note: "Each 2 Momentum adds 1 Impact (Repeatable); each complication can take 1 away.",
        act: "tracks",
        try: "Record the success on the track: Engineering 2 less Resistance 1 fills 1 box."
      },
      {t: "Reaching a breakthrough box changes the situation; you decide how.", note: "Better, worse, or just different: for example the Difficulty or Resistance moves by 1, a trait appears or goes, or something happens."},
      {t: "When every box is filled, the job is done."}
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
        t: "Say what one side asks of the other: one request.",
        note: "Split a big goal into smaller requests. There are no set attribute and department pairs: pick what fits what is being said (p. 280). The request panel carries it through every step below.",
        act: "request",
        try: "The Klingon Warrior demands the test character's phaser."
      },
      {
        t: "The other side yields or resists.",
        note: "Yield: they agree as far as is reasonable, with no roll. Resist: it becomes an opposed task. A refused request can't be asked again unless it, or the situation, changes (p. 279).",
        try: "The test character resists."
      },
      {
        t: "Either side may use a social tool first. Each is an action and usually leaves a trait.",
        note: "Deception: opposed, the liar rolls first; the target needs as many successes as the liar to see through it (pp. 256, 281), and a fooled target gains a trait for the lie. Evidence: a trait that makes asking possible or 1 easier. Intimidation: opposed, easier from strength; it leaves a fear trait, or makes later threats harder, and breeds hostility. Negotiation: an offer trait and a complication for its cost (pp. 280 to 283).",
        act: "trait",
        try: "Add the trait Outnumbered to the scene: the Klingon's intimidation worked."
      },
      {
        t: "The asker rolls first: their successes set the Difficulty.",
        note: "Traits from the social tools can make it harder or easier.",
        act: "roll",
        try: "Roll for the Klingon Warrior: Presence + Command. Note the successes."
      },
      {t: "The resister rolls whatever attribute and department fit.", note: "They need as many successes as the asker scored.", act: "roll", try: "Roll for the test character, with that Difficulty."},
      {t: "Resister wins: the request is refused, and nothing else happens.", note: "", try: "If the test character won, the phaser stays put."},
      {
        t: "Asker wins: the resister gives in, or keeps refusing by taking Stress.",
        note: "Stress equal to the asker's successes, +1 for each 2 Momentum the asker spends, +1 for each lie that worked and each piece of evidence accepted. NPCs have no Stress: a Notable NPC may spend Threat instead to avoid a consequence once a scene, a Major NPC as often as it has Threat (pp. 278 and 280).",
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
      {t: "Name the mission.", note: "The end-of-mission walk shows it, and the log records it.", act: "mtitle"},
      {
        t: "Threat starts at 2 for each player character present.",
        note: "Use more for a high-stakes adventure, less for a quiet one (pp. 264 and 325). The Threat panel sets it in one tap.",
        act: "threat"
      },
      {t: "Momentum starts at 0: it only comes from what the players do.", note: "p. 259.", act: "mom0"},
      {t: "Each player character starts with 1 Determination.", note: "Never more than 3; anything over that is lost (p. 261).", act: "det1"},
      {
        t: "Choose the mission's Directives.",
        note: "Standing orders such as the Prime Directive, plus this mission's orders. A written adventure lists its own. Players can use them like values (p. 262).",
        act: "dirs"
      },
      {
        t: "Crew Support starts fresh: count supporting characters from 0 again.",
        note: "The ship's Crew Support caps how many supporting characters come into one adventure; a supervisory one counts as 2 (pp. 146 and 147).",
        act: "crew"
      },
      {
        t: "Frame the first scene: where they are, and a trait or two for what's there.",
        note: "Starting in the middle of the action (a cold open) works well. A dangerous place can add 1 or 2 Threat as the scene begins (pp. 318 and 325).",
        act: "trait"
      },
      {t: "Ask each player why their character is there.", note: "Their answers give you ideas and tie them into the scene (p. 318)."}
    ]
  },
  {
    id: "det",
    title: "Determination and values",
    pages: "pp. 261 to 263",
    page: 262,
    more: ["determination", "directives", "gm-values"],
    steps: [
      {t: "Each player character starts the mission with 1 Determination, up to 3.", note: "Anything over 3 is lost at once (p. 261)."},
      {
        t: "To spend 1, one of their values or a mission Directive has to fit what they're doing.",
        note: "A challenged value is crossed out and can't be used until it's rewritten; they may rewrite it at the end of the mission (pp. 263 and 166).",
        act: "values",
        try: "Open the test character's values and spend Determination with Here to learn."
      },
      {
        t: "Spend it on one: re-roll any of their d20s after rolling; or before rolling, set one d20 to a 1; or use a talent they don't have for the rest of the scene.",
        note: "Set to a 1: after buying dice. The borrowed talent: they must meet its requirements, and you can veto one that makes no sense (p. 262).",
        act: "roll",
        try: "Roll for the test character with Spend 1 Determination ticked: one die is a 1."
      },
      {t: "When a value would make things harder, you can offer 1 Determination: they challenge it or comply with it.", note: "A player can suggest it too (p. 263)."},
      {
        t: "Challenge: they go against the value and cross it out. Once the task is done, they gain 1 Determination.",
        note: "At the end of the mission they rewrite the value to show how they've changed (pp. 263 and 166). Once a mission, a Ship's Counselor's counselling scene lets them rewrite it straight after, with 1 more Determination (p. 138).",
        act: "values"
      },
      {t: "Comply: they give in to the value and take a complication. Then they gain 1 Determination.", note: "The complication may make what they're trying harder, or rule it out (p. 263).", act: "values"},
      {
        opt: "fv",
        t: "When Fatigue shuts down the attribute a value is tied to, the character gains 1 Determination.",
        note: "Once each time they're Fatigued, with no complication. The player ties one value to one attribute (23rd Century Campaign Guide p. 19; rulings R148, R149)."
      },
      {
        opt: "trauma",
        t: "A value challenged while Fatigued or Injured becomes a Trauma at the end of the session.",
        note: "So can a value about someone who dies, or an organization that betrays them. The player rewrites it and marks it (T); each Trauma takes 2 off maximum Stress (23rd Century Campaign Guide p. 21)."
      },
      {
        opt: "trauma",
        t: "A Trauma that fits lets them spend Determination, at a cost of 1 Stress, 1 more each time it's used this adventure.",
        note: "If a Trauma and an ordinary value both fit, the Trauma must be used. A Fatigued character can't pay the Stress.",
        act: "values"
      },
      {
        opt: "trauma",
        t: "A Trauma that gets in the way: you can ask them to challenge it or comply.",
        note: "Challenge: crossed out until the mission ends; afterwards Stress to the maximum and Fatigued, and no Determination (ruling R132). Comply: a complication, 2 Stress back (1 more per potency of its trait), then 1 Determination.",
        act: "values"
      },
      {
        opt: "trauma",
        t: "A scar that makes one of their tasks harder or impossible gives 1 Determination, the first time each session.",
        note: "23rd Century Campaign Guide p. 20."
      },
      {
        t: "Directives work the same way.",
        note: "A complication from a Directive is reluctance to break orders; challenging one is knowingly disobeying for a good reason, and accepting what follows (p. 262)."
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
        t: "Each player character at a station gets a turn. An NPC ship gets one turn for each point of its Scale.",
        note: "An NPC crew rolls with its crew quality (Basic 8 and 1 to Exceptional 11 and 4) and always counts a focus. Each NPC ship uses each system once a round; 1 Threat for each repeat (p. 296)."
      },
      {
        t: "On a turn: a minor action and a major action, from that character's station.",
        note: "Actions that change the ship's numbers, such as Regenerate Shields, Modulate Shields or Scan for Weakness, are under Stations on its card (pp. 300 to 305).",
        act: "stations"
      },
      {
        t: "Fire: Control + Security, assisted by the ship's Weapons + Security. Difficulty 2 for energy weapons, 3 for torpedoes.",
        note: "A torpedo adds 1 Threat. Evasive Action or Defensive Fire turns the attack into an opposed task (pp. 305 to 307).",
        act: "fire"
      },
      {
        t: "A hit: its damage, minus the target's Resistance (to a minimum of 1), comes off the shields.",
        note: "2 Momentum: +1 damage (Repeatable). A complication can take 1 off. A hit on a ship already at 0 shields is a breach instead (pp. 307 and 309).",
        act: "shipdmg"
      },
      {
        t: "Below half shields the ship is shaken. Below a quarter, shaken again, or a breach if this hit already shook it. At 0, a breach.",
        note: "Shaken: brace for impact, lose Reserve Power, or casualties (p. 308). A breach hits a random system: tasks it assists are 1 harder; it's destroyed at half the Scale, and past the Scale the ship has critical damage (pp. 310 and 311). Breaches on one system are Potent only when you combine them (ruling R146)."
      },
      {t: "Patch breaches in battle with Damage Control; proper repairs come later.", note: "Tap the breach on the ship's card (pp. 303 and 312)."},
      {t: "When everyone has acted, start the next round.", note: "When the scene ends, shields go back to full (p. 308).", act: "next"}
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
      {t: "Before the scene ends, check for anyone Dying.", note: "A character Defeated with a Deadly Injury dies at the end of the scene without medical attention."},
      {
        t: "End the scene: 1 Momentum leaves the pool.",
        note: "Turns start again. NPCs' Personal Threat refills, and a Notable NPC can avoid an Injury again. Ships' shields come back to full. You decide which traits stay. Someone with No Time to Rest keeps their position and Special Technique (ruling R147).",
        act: "endscene"
      },
      {
        opt: "casualties",
        t: "After starship combat, each player rolls a d20 for every breach the ship took: the table gives crew injured and killed.",
        note: "Each officer reports to the captain, and every crew member killed is named. Writing to their next of kin counts as a positive influence on that officer's next Reputation roll (23rd Century Campaign Guide p. 18). Ending the scene asks for the reports."
      },
      {t: "Pick where the story goes: the same place, or somewhere new.", note: "Somewhere new opens a new scene and brings the crew over."},
      {t: "Ending a session changes nothing by the rules.", note: "Momentum, Threat, Determination and injuries carry on until the mission ends."},
      {
        opt: "trauma",
        t: "At the end of a session, values challenged while Fatigued or Injured are rewritten as Trauma.",
        note: "The app asks for the new wording when the session ends (23rd Century Campaign Guide p. 21)."
      },
      {
        t: "End the mission: Determination back to 1 for each player character, Momentum to 0.",
        note: "Threat for the next adventure: 2 per player character, more for a tense one, less for a quiet one. Challenged values get rewritten. Anyone still injured: decide with the players what treatment happened.",
        act: "endmission"
      }
    ]
  }
];
