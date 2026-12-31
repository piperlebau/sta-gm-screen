// ---- talent rows (talentfx.js reads them): species abilities, other books' talents (Species Sourcebook, Allies and
// Adversaries, Technical Manual, the campaign guides) and non-player characters' special rules. Split from talentfx.js on
// 12-25 so changes to the Core rows and to these don't collide. Order matters: for a name with several rows, the first
// that fits wins, and these sit between the Core's esoteric talents and its department talents.
const TALENT_FX_MORE = [
  // species abilities that change a roll (sp: the species, so it counts even when the sheet doesn't list the ability)
  {n: "Synthetic Life-Form", sp: "Android", t: c => c.attr === "reason", s: "A Reason task: 1 automatic success.", fx: {auto: 1}, on: 1},
  {n: "Duranium Polyalloy Construction", t: c => c.attr === "fitness", s: "A Fitness task: 1 automatic success.", fx: {auto: 1}, on: 1},
  {n: "Hunter's Senses", w: () => "Detecting hidden creatures, or whether creatures passed through recently", s: "One die counts as a 1. Tracking in an extended task: Impact +1.", fx: {one: 1}},
  {n: "Acute Senses", re: 1, w: () => "Detecting something hidden or hard to perceive", s: "Re-roll one d20."},
  {n: "Chosen Speaker", re: 1, w: () => "Talking telepathically with a willing being", s: "Re-roll one d20."},
  {n: "Strong Pagh", w: () => "Resisting coercion or threats", s: "Succeed automatically by taking Stress equal to the Difficulty."},
  {n: "Proud and Honorable", w: () => "Resisting pressure to break a promise, betray allies or act dishonourably", s: "Succeed automatically by adding Threat equal to the Difficulty."},
  {n: "Abrupt Insights", w: () => "A social conflict task", s: "Raise the complication range by 1 to 3; on a success, that much bonus Momentum, to spend now.", fx: {range: "pick", bonus: "pick", pick: 3, pickLabel: "range raised by"}},
  {n: "Regimented Mind", w: () => "One later task tied to what you learned by spending Momentum on Obtain Information this scene", s: "1 Difficulty lower.", fx: {diff: -1, floor: 0}},
  {n: "Cultural Flexibility", re: 1, w: () => "Learning about an unfamiliar culture, or behaving well toward its people", s: "Re-roll one d20."},
  {n: "Parent Figure", w: () => "Two or more other characters are involved", s: "Ignore the first complication on the task."},
  {n: "Greed Is Eternal", w: () => "You stand to gain personally from a negotiation", s: v => "You may " + v + " 1 Threat to re-roll the whole pool."},
  {n: "Killer's Instinct", t: c => !!c.atk && c.deadly, s: "Your Deadly attack adds no Threat.", fx: {deadlyFree: 1}, on: 1},
  // Deadly attacks without the Threat (Core p. 290 sets the cost; rules.js deadlyFreeBy names them for the attack dialog).
  // A talent may have two rows, told apart by t: only one fits a given roll.
  {n: "Accustomed to Violence", sp: "Terran", t: c => !!c.atk && c.deadly && c.po, s: "Determination spent on a Deadly attack (Species p. 108): it adds no Threat.", fx: {deadlyFree: 1}, on: 1},
  {n: "Predatory Posture", t: c => !!c.atk && c.deadly, w: () => "You took the predatory stance this scene, adding 2 Threat", s: "Your Deadly attacks add no Threat for the rest of the scene (Species p. 73).", fx: {deadlyFree: 1}},
  {n: "Predatory Posture", re: 1, t: c => !c.atk, w: () => "Threatening, coercing or intimidating someone, after taking the predatory stance this scene (2 Threat)", s: "Re-roll one d20 (Species p. 73)."},
  {n: "Out of Necessity", t: c => !!c.atk && c.deadly && !c.oonUsed, w: () => "Once a mission: you insist that lethal force is necessary", s: "If the attack succeeds, the 1 Threat for Deadly can come back off the pool: the button is with the result (Species p. 61)."},
  {n: "Out of Necessity", re: 1, t: c => !c.atk, w: () => "Using intimidation or threats to make an enemy back down from a fight", s: "Re-roll one d20 (Species p. 61)."},
  {n: "Controlled Force", t: c => !!c.atk && c.deadly && !(c.pcs > 0 && !(c.pool > c.pcs)), w: c => (c.pcs > 0 ? "" : "The Threat pool holds more Threat than there are player characters"), s: "With more Threat in the pool than there are player characters, your Deadly attack adds none (24th Century Campaign Guide p. 22).", fx: {deadlyFree: 1}, on: 1},
  // NPC special rules from Allies and Adversaries (keyed on the NPC's special rules list, so a same-named value doesn't count)
  {n: "Choose to Live", t: c => !!c.atk && c.deadly, s: "Their Deadly attacks cost no Threat (A&A p. 91).", fx: {deadlyFree: 1}, on: 1},
  {n: "No Idle Threat", t: c => !!c.atk && c.deadly, w: () => "Last round, their intimidation with bought dice failed", s: "Their Deadly attacks cost no Threat this round (A&A p. 67).", fx: {deadlyFree: 1}},
  {n: "Deltan Pheromones", w: () => "Persuading a creature your pheromones affect (the GM decides which species resist)", s: "3 bonus Momentum on this task; complication range +2.", fx: {bonus: 3, pre: 1, range: 2}},
  {n: "Pheromones", w: () => "Persuading or commanding males of a species your pheromones affect", s: "2 bonus Momentum on this task. (Females of those species often get headaches: then complication range +1 instead.)", fx: {bonus: 2, pre: 1}},
  {n: "Wary", re: 1, w: () => "Watching for an enemy or hazard", s: "Re-roll one d20."},
  {n: "Asking the Right Questions", re: 1, w: () => "A task tied to Obtain Information answers from this scene", s: "Re-roll one d20."},
  {n: "Intense", sp: "Andorian", t: c => c.crew && c.buyT, s: "Dice bought by adding Threat: on a success, 1 bonus Momentum for each of them, to spend now (it can't be saved).", res: "ok"},
  {n: "Patient", sp: "Trill", t: c => c.crew && c.buyM, s: "Dice bought with Momentum: on a success, 1 bonus Momentum for each of them, to spend now (it can't be saved).", res: "ok"},
  {n: "Former Initiate", re: "pool", t: c => c.po && (c.attr === "control" || c.attr === "reason"), s: "Determination set a die to 1: after rolling, re-roll the whole pool too."},
  {n: "Augmented Ability", t: (c, x) => talIs(x, c.attr), w: (c, x) => (x && x !== "X" ? "" : "If this is the augmented attribute"), s: "1 automatic success; complication range +2.", fx: {auto: 1, range: 2}, on: 1},
  {n: "Calm and Logical", w: () => "A mood or emotional trait would affect the task", s: "Take 1 Stress to ignore that trait for this task: set it to No effect above.", ns: v => cap(v) + " 1 Threat to ignore that trait for this task: set it to No effect above."},
  {n: "Neural Interface", re: 1, w: () => "Linked to the computer the task uses", s: "Re-roll one d20."},
  {n: "Sensory Replacement", re: 1, w: () => "Finding something hidden, or a detail your artificial sense picks up", s: "Re-roll one d20."},
  // Klowahkan talent (Species p. 67): ctx.newPair, the first time this mission the holder rolls this attribute + department
  // (c.pairs, cleared as the mission ends); ticked, the roll adds 1 Momentum to the pool before the dice
  {n: "The Spice of Life", t: c => c.crew && !!c.dept && !!c.newPair, s: "The first time this mission you use this attribute + department: 1 Momentum into the group pool before you roll.", fx: {gain: 1}, on: 1},
  // a role's benefit (job: the holder's role, Core p. 137): a Medicine task with assistance
  {n: "Chief Medical Officer", job: "Chief Medical Officer", t: c => c.dept === "medicine" && !!c.assisted, s: "Role benefit: a Medicine task with assistance gains 1 bonus Momentum (it can't be saved).", fx: {bonus: 1, pre: 1}, on: 1},
  // the first bought die free: Species Sourcebook abilities and talents, other books' talents, and non-player characters'
  // special rules (read against each page on 2026-12-25)
  {n: "Feline Form", sp: "Caitian", w: () => "Keeping your balance, or climbing", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 28
  {n: "Horn-Sense", w: () => "Detecting or analysing sound or vibration of any kind", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 49
  {n: "Let No Challenge Stand", w: (c, x, h) => "Intimidating or attacking someone who intimidated or attacked you earlier" + (isPC(h) ? " this scene" : ""), s: "The first die you buy is free. While someone who threatened or attacked you is here in an action scene, each turn of yours that ends without striking back at them costs 1 Threat (a player character adds it, an NPC spends it).", fx: {free: 1}}, // Species p. 85; the Nausicaan Heavy, A&A p. 74 (no scene limit)
  {n: "Quick Learner", w: () => "A task you saw an ally attempt earlier this adventure", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 87
  {n: "Unreadable Face", sp: "Osnullus", w: () => "Misleading or lying to someone of another species", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 90
  // Species p. 98: the choice is in brackets on the sheet, or the Endosex or Exosex trait
  {n: "Divergent Physiology", sp: "Rigellian Jelna", xOf: h => ((Array.isArray(h && h.traits) ? h.traits.join(" ") : String((h && h.traits) || "")).match(/\b(endo|exo)sex\b/i) || [""])[0], t: (c, x) => DIVERGENT(x).includes(c.attr), w: (c, x) => (/^(endo|exo)sex$/i.test(x) ? "" : "If this attribute is your physiology's (Endosex: Insight or Reason; Exosex: Daring or Fitness)"), s: "The first die you buy is free, and 1 bonus Momentum on a success (it can't be saved).", fx: {free: 1, bonus: 1}},
  {n: "Peaceful Existence", w: () => "Talking a person or group out of turning to conflict", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 101
  {n: "Particle Engineering", w: () => "Studying or manipulating radiation or exotic particles", s: "The first die you buy is free, and you may ignore one trait for radiation or exotic particles: set it to No effect above.", fx: {free: 1}}, // Species p. 105
  {n: "Master Strategist", w: () => "Creating a trait about strategy or tactics", s: "The first die you buy is free. With such a trait of yours in play, whenever a hostile NPC gets a complication, another player character who hasn't acted yet this round may take an extra minor action straight away (your pick).", fx: {free: 1}}, // Species p. 129
  // two rules share this name (Species pp. 55 and 132): the custom species ability says its die is free; the Human Augment
  // talent, the only one in the app's data, is the default
  {n: "Heightened Senses", text: /\bfree\b|costs? nothing/i, w: (c, x) => "Detecting something hidden, or making out details, with " + (x && x !== "X" ? x.toLowerCase() : "your species' keen sense"), s: "The first die you buy is free. Obtain Information with that sense can tell you things others couldn't detect.", fx: {free: 1}},
  {n: "Heightened Senses", notText: /\bfree\b|costs? nothing/i, w: (c, x) => "Perceiving or detecting something with " + (x && x !== "X" ? x.toLowerCase() : "your chosen sense"), s: "2 Difficulty lower (not below 0). You can also detect things with it that a normal Human couldn't.", fx: {diff: -2, floor: 0}},
  {n: "Gunship Diplomacy", w: () => "Talking down an enemy to force a ceasefire, after their side lost 1 Notable or Major NPC or 2 Minor NPCs, or their ship took a Breach", s: "The first die you buy is free.", fx: {free: 1}}, // 24th Century Campaign Guide p. 22
  {n: "The Power of Math", w: () => "A task that needs precise calculations", s: "Ignore Difficulty added for lacking tools, and the first die you buy is free.", fx: {free: 1}}, // Technical Manual p. 12
  // Technical Manual p. 11: the team the holder named for a project they began (up to their Command) assists at no extra cost
  {n: "Project Manager", t: c => !!c.xa, w: () => "A technical project you began, and the assistants are on your team", s: "No Momentum or Threat for the extra assistant. (Each team member's Impact is 1 higher on its extended task. The team is up to your Command rating in characters.)", fx: {freeAssist: 1}},
  {n: "Meticulous Analysis", w: () => "Scanning or studying unidentified phenomena", s: "On a success, you may spend 2 Momentum for an extra roll at once: Reason + the same department and focus, Difficulty 0, no dice bought. Each success is 1 more Momentum for this task.", res: "ok"}, // Species p. 17
  // non-player characters' special rules (holder npc means never a player character; Healthy Suspicions is also the
  // Cardassian species ability, Core p. 104, which works differently)
  {n: "Healthy Suspicions", holder: "npc", w: () => "Working out whether someone is lying", s: "The first die you buy is free.", fx: {free: 1}}, // Core pp. 358, 359; A&A p. 46
  {n: "You Can't Make a Deal If You're Dead", w: () => "Making a deal with, or persuading, an enemy they incapacitated earlier or who clearly outmatches them", s: "The first die you buy is free. (They never make a Deadly attack.)", fx: {free: 1}}, // Core p. 360; A&A p. 58
  {n: "Dom-Jot Shark", w: () => "A task to do with the game of Dom-Jot", s: "The first die you buy is free.", fx: {free: 1}}, // Quickstart p. 33
  {n: "Stealth Proficiency", t: c => c.dept === "security", w: () => "Staying hidden or unnoticed", s: "The first die you buy is free.", fx: {free: 1}}, // Quickstart p. 33
  {n: "Temptation of the Queen", t: c => !!c.focus, w: () => "Tempting someone to aid or join the Collective, with the Persuasion focus", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 40
  {n: "Every Man Has His Price", w: () => "Intimidating with the threat of fines or heavy financial penalties, or angling for a bribe", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 58
  {n: "No Idle Threat", holder: "npc", t: c => !c.atk && !c.shipAtk && c.buy > 0, w: () => "Intimidating or coercing someone with a threat of violence", s: "If it fails, the Threat spent on bought dice comes back (a button with the result), and the Pirates' Deadly attacks cost no Threat next round.", fx: {refund: 1}}, // A&A pp. 67, 82
  {n: "Learning Through Adversity", t: c => c.dept === "science", w: () => "A Science task of theirs failed earlier this scene", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 88
  {n: "First Responder", w: () => "The First Aid action", s: "The first die you buy is free, and the task may always Succeed at Cost.", fx: {free: 1}}, // A&A p. 98
  {n: "Specialist Research", t: c => c.dept === "science" && !!c.focus, w: (c, x) => "If the focus is one of their research fields" + (x && x !== "X" ? " (" + x + ")" : ""), s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 101
];
