// ---- talent reminders in the roll dialogs (GM page and phone). Shared, page-agnostic apart from the panel helpers at the end.
// The roller's talents (c.special) that can bear on this roll are listed; ones that change numbers get a checkbox and the
// dialog does the maths, the rest are reminders. The app never decides that a talent applies: the GM or player ticks it.
// Own-words summaries of Core pp. 149 to 165, checked against the book on 2026-11-26 by an independent agent and again in
// the Phase 3 accuracy check (docs/accuracy-phase3.md); each page is in data/talents.json.
// Entry: n (talent name without its bracketed choice), t(ctx, x) (false hides it for this roll; x = the bracketed choice,
// "" when the sheet doesn't say), w(ctx, x) (the situation it needs, "" when the app can tell it fits), s (what it does),
// and fx (what ticking it changes; no fx = a reminder):
//   free: bonus dice that cost nothing (they still count toward the 3 that can be bought), drop: dice removed before rolling,
//   auto: automatic successes, range: complication range added, diff: Difficulty change, floor: the lowest it can take it to,
//   pick: the player picks 1 to pick (diff, range, bonus, cost of "pick" use the number; range "cut" = the Difficulty taken off),
//   cost: Momentum (paid like bought dice),
//   threat: Threat added, bonus: bonus Momentum on a success ("diff" = the Difficulty), crit: dice at or under twice the
//   department score 2, shipCrit: the same for the ship's die, one: one die is set to 1 before rolling, deadlyFree: a Deadly
//   attack adds no Threat, atkThreat: Threat the attacker pays (a target's row), stress: Stress taken afterwards equal to the original Difficulty. on: ticked to start with (for
//   talents that always apply when they fit). res: a reminder shown with the result only on a success ("ok") or a failure.
//   re: a re-roll the talent allows (1 die, "any" number, or the whole "pool"): the phone offers it as a button after rolling.
//   refund: an NPC gets back the Threat spent on bought dice if the task fails (a button with the result), colony: that
//   many free dice (Colony X), freeAssist: the second assistant costs nothing.
// More entry fields: holder "npc" (never for a player character), text (the sheet's text must match: a same-named rule
// from another book), xOf(holder) (the bracketed choice read from the character when the sheet's name has none), job (a
// role's benefit: the holder's role, not a talent), more(ctx, holder) (text added to s), fx.gain (Momentum into the group pool
// before the dice: the roller adds it).
// NPC_TYPE_FX: special rules matched by their kind rather than their name ("Marksman (Proficiency)", "Colony 3").
const DEPT_RE = x => new RegExp("^" + x + "$", "i");
const talIs = (x, v) => !x || x === "X" || DEPT_RE(x).test(v); // the bracketed choice is unknown, or matches
const isPC = h => !!h && (h.kind === "pc" || h.kind === "support");
// Divergent Physiology (Species p. 98): the attributes each choice covers; unknown covers all four
const DIVERGENT = x => (/^endosex$/i.test(x) ? ["insight", "reason"] : /^exosex$/i.test(x) ? ["daring", "fitness"] : ["insight", "reason", "daring", "fitness"]);
// Telepathy (Core p. 156), shared by the rows that work as it
const TELE_W = "Picking out one mind in a crowd, searching a mind for thoughts or memories, or blocking out minds nearby",
  TELE_S = "Harder if the situation is stressful, many beings are present, or the target resists telepathy.";
// the Telepathic ability's holder: "listed" (Telepathy or Empathy is on the sheet), "pick" (a Betazoid, who has one of the
// two), or "Telepathy" (an Aenar, or anyone else)
const teleOf = h =>
  ["Telepathy", "Empathy", "Empath"].some(n => hasTalent(h, n)) ? "listed" : /^betazoid$/i.test(typeof speciesName === "function" ? String(speciesName(h) || "").trim() : "") ? "pick" : "Telepathy";
// the minds here that telepathy can't reach (ctx.minds: [{name, m}], rules.js telepathyMind), for the telepathy rows
const mindsMore = c => (c && list(c.minds).length ? " Here: " + mindsLine(c.minds) + "." : "");
const TALENT_FX = [
  // general (pp. 149 to 150)
  {n: "Back-Up Plans", s: "If the task fails, add 1 Momentum to the group pool (an ally failing while you are here counts too).", t: c => c.crew, res: "fail"},
  {n: "Bold", re: 1, t: (c, x) => c.buyT && talIs(x, c.dept), w: (c, x) => (x && x !== "X" ? "" : "If this is your chosen department"), s: "You bought dice by adding Threat: re-roll one d20."},
  {n: "Cautious", re: 1, t: (c, x) => c.buyM && talIs(x, c.dept), w: (c, x) => (x && x !== "X" ? "" : "If this is your chosen department"), s: "You bought dice with Momentum: re-roll one d20."},
  {n: "Constantly Watching", re: 1, w: () => "Locating a hidden enemy or danger", s: "Re-roll one d20."},
  {n: "Dauntless", w: () => "Someone is trying to intimidate or threaten you", s: "Take 2 Stress to ignore the attempt."},
  {n: "Extra Effort", s: "1 Difficulty lower (not below 0). Afterwards, take Stress equal to the original Difficulty.", fx: {diff: -1, floor: 0, stress: 1}},
  {n: "Indefatigable", w: () => "Retrying a task that failed earlier this scene", s: "1 Difficulty lower on the retry, and on each later retry.", fx: {diff: -1, floor: 0}},
  {n: "No Pain, No Gain", t: c => c.attr === "daring" && c.crew && !c.opp, s: "If it fails and isn't an opposed task, you may Succeed at Cost.", res: "fail"},
  {n: "Reassuring", t: c => c.attr === "presence" && c.crew, s: "On a success: each 1 Momentum spent lets one ally who can see and hear you recover 1 Stress (at most 3 for each ally).", res: "ok"},
  {n: "Self-Reliant", t: c => !c.buy, s: "On a success with no bought dice: bonus Momentum equal to the Difficulty, to spend now.", fx: {bonus: "diff"}, on: 1},
  {n: "Technical Expertise", re: 1, t: c => c.shipSys === "computers" || c.shipSys === "sensors", s: "The ship's Computers or Sensors assist: re-roll one of your d20s or the ship's die."},
  // species (Core pp. 151 to 154; To Battle! is Species p. 65) and augments (p. 155)
  {n: "The Ushaan", re: "any", t: c => c.atk === "melee" && c.buyT, s: "A melee attack with dice bought by adding Threat: re-roll any number of dice."},
  {n: "Warrior's Spirit", re: "pool", t: c => c.atk === "melee" && c.buyT, s: "A melee attack with dice bought by adding Threat: re-roll the whole pool."},
  // Tactical Maneuvers (24th Century Campaign Guide p. 22): once per positioning trait (ruling R119); the Protection choice is a reminder
  {n: "Tactical Maneuvers", t: c => !!c.atk, w: () => "You have a trait for an advantageous position and haven't used its benefit", s: "Severity +1 on this attack (or take +1 Protection instead, while the trait stands). Once per trait.", fx: {sev: 1}},
  {n: "To Battle!", t: c => c.atk === "melee" && c.buyT, s: "A melee attack with dice bought by adding Threat: Severity +1.", fx: {sev: 1}, on: 1},
  {n: "Joined", w: () => "A past host had expertise in this field (twice an adventure)", s: "Gain that focus for the rest of the adventure: tick Focus."},
  {n: "Incisive Scrutiny", t: c => c.attr === "control" || c.attr === "insight", s: "On a success: ask one question, as if you had spent Momentum on Obtain Information.", res: "ok"},
  {n: "Mind Meld", w: () => "A mind meld (touch; an unwilling subject may oppose it)", s: "Difficulty at least 1. Success links both minds, sharing thoughts and memories; Momentum buys more. Complications can mean Stress, pain, disorientation or lasting effects."},
  // esoteric (pp. 155 and 156)
  // more(ctx): added to s, here the minds in the scene that telepathy can't reach (ctx.minds, rules.js telepathyMind)
  {n: "Empathy", w: () => "Picking out one person's emotions in a crowd, or blocking out those nearby", s: "Harder if the situation is stressful, many beings are present, or the target resists telepathy.", more: c => mindsMore(c)},
  {n: "Empath", w: () => "Picking out one person's emotions in a crowd, or blocking out those nearby", s: "Harder if the situation is stressful, many beings are present, or the target resists telepathy.", more: c => mindsMore(c)}, // the Deltan ability grants Empathy (Species p. 39)
  // a Medusan has Telepathy and Telepathic Projection from its species ability, listed or not (Species p. 80)
  {n: "Telepathy", sp: "Medusan", w: () => TELE_W, s: TELE_S, more: c => mindsMore(c)},
  // the Telepathic species ability (Core pp. 101, 103): an Aenar's works as Telepathy; each Betazoid has Telepathy or
  // Empathy, so when the sheet lists either, that talent's own line shows instead (x: what xOf read from the holder)
  {n: "Telepathic", sp: "Aenar", xOf: h => teleOf(h), t: (c, x) => x === "Telepathy", w: () => TELE_W, s: "Your species ability works as the Telepathy talent (Core pp. 101, 156). " + TELE_S, more: c => mindsMore(c)},
  {n: "Telepathic", sp: "Betazoid", xOf: h => teleOf(h), t: (c, x) => x === "pick", w: () => "Picking out one mind (Telepathy) or one person's emotions (Empathy) in a crowd, blocking out those nearby, or with Telepathy searching a mind for thoughts or memories", s: "Each Betazoid has Telepathy or Empathy (Core p. 103): add the one this character has to the sheet. " + TELE_S, more: c => mindsMore(c)},
  // Species p. 73: as Telepathy, with a cost
  {n: "Kzinti Telepath", w: () => TELE_W, s: "Works as Telepathy (Core p. 156), but each attempt to read a creature's thoughts costs you 1 Stress. An enemy whose mind you try to read may take 2 Stress (an NPC spends 2 Threat) to force you out. " + TELE_S, more: c => mindsMore(c)},
  // Species p. 71: needs Empathy
  {n: "Natural Bond", t: c => c.attr === "presence" && c.dept === "command", w: () => "Influencing an animal by projecting emotions into it, or stirring a plant's behaviour or responses", s: "The GM sets the Difficulty by how complex the influence is and how cooperative the creature is."},
  {n: "Telepathic Projection", sp: "Medusan", t: c => c.atk === "ranged", w: () => "Attacking with Telepathic Projection", s: "Presence + Security, Difficulty 2, 1 higher for each range band beyond Close; a Stun or Deadly Injury, Severity 3, Piercing (p. 156). It can't reach a mind immune to telepathy."},
  {n: "Psychokinesis", t: c => c.atk === "ranged", w: () => "Striking with psychokinesis", s: "Using it violently adds 1 Threat: Control + Security, Difficulty 2, a Stun or Deadly Injury, Severity 3 (p. 156).", fx: {threat: 1}},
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
  {n: "Greed Is Eternal", w: () => "You stand to gain personally from a negotiation", s: "Add 1 Threat to re-roll the whole pool."},
  {n: "Killer's Instinct", t: c => !!c.atk && c.deadly, s: "Your Deadly attack adds no Threat.", fx: {deadlyFree: 1}, on: 1},
  // Deadly attacks without the Threat (Core p. 290 sets the cost; rules.js deadlyFreeBy names them for the attack dialog).
  // A talent may have two rows, told apart by t: only one fits a given roll.
  {n: "Accustomed to Violence", sp: "Terran", t: c => !!c.atk && c.deadly && c.po, s: "Determination spent on a Deadly attack (Species p. 108): it adds no Threat.", fx: {deadlyFree: 1}, on: 1},
  {n: "Predatory Posture", t: c => !!c.atk && c.deadly, w: () => "You took the predatory stance this scene, adding 2 Threat", s: "Your Deadly attacks add no Threat for the rest of the scene (Species p. 73).", fx: {deadlyFree: 1}},
  {n: "Predatory Posture", re: 1, t: c => !c.atk, w: () => "Threatening, coercing or intimidating someone, after taking the predatory stance this scene (2 Threat)", s: "Re-roll one d20 (Species p. 73)."},
  {n: "Out of Necessity", t: c => !!c.atk && c.deadly, w: () => "Once a mission: you insist that lethal force is necessary", s: "If the attack succeeds, its Deadly Threat doesn't count: take it back off the pool (Species p. 61).", res: "ok"},
  {n: "Out of Necessity", re: 1, t: c => !c.atk, w: () => "Using intimidation or threats to make an enemy back down from a fight", s: "Re-roll one d20 (Species p. 61)."},
  {n: "Controlled Force", t: c => !!c.atk && c.deadly && !(c.pcs > 0 && !(c.pool > c.pcs)), w: c => (c.pcs > 0 ? "" : "The Threat pool holds more Threat than there are player characters"), s: "With more Threat in the pool than there are player characters, your Deadly attack adds none (24th Century Campaign Guide p. 22).", fx: {deadlyFree: 1}, on: 1},
  // NPC special rules from Allies and Adversaries (keyed on the NPC's special rules list, so a same-named value doesn't count)
  {n: "Choose to Live", t: c => !!c.atk && c.deadly, s: "Their Deadly attacks cost no Threat (A&A p. 95).", fx: {deadlyFree: 1}, on: 1},
  {n: "No Idle Threat", t: c => !!c.atk && c.deadly, w: () => "Last round, their intimidation with bought dice failed", s: "Their Deadly attacks cost no Threat this round (A&A p. 71).", fx: {deadlyFree: 1}},
  {n: "Deltan Pheromones", w: () => "Persuading a creature your pheromones affect (the GM decides which species resist)", s: "3 bonus Momentum on a success, to spend now; complication range +2.", fx: {bonus: 3, range: 2}},
  {n: "Pheromones", w: () => "Persuading or commanding males of a species your pheromones affect", s: "2 bonus Momentum on a success, to spend now. (With females of those species, complication range +1 instead.)", fx: {bonus: 2}},
  {n: "Wary", re: 1, w: () => "Watching for an enemy or hazard", s: "Re-roll one d20."},
  {n: "Asking the Right Questions", re: 1, w: () => "A task tied to Obtain Information answers from this scene", s: "Re-roll one d20."},
  {n: "Intense", sp: "Andorian", t: c => c.crew && c.buyT, s: "Dice bought by adding Threat: on a success, 1 bonus Momentum for each of them, to spend now (it can't be saved).", res: "ok"},
  {n: "Patient", sp: "Trill", t: c => c.crew && c.buyM, s: "Dice bought with Momentum: on a success, 1 bonus Momentum for each of them, to spend now (it can't be saved).", res: "ok"},
  {n: "Former Initiate", re: "pool", t: c => c.po && (c.attr === "control" || c.attr === "reason"), s: "Determination set a die to 1: after rolling, re-roll the whole pool too."},
  {n: "Augmented Ability", t: (c, x) => talIs(x, c.attr), w: (c, x) => (x && x !== "X" ? "" : "If this is the augmented attribute"), s: "1 automatic success; complication range +2.", fx: {auto: 1, range: 2}, on: 1},
  {n: "Calm and Logical", w: () => "A mood or emotional trait would affect the task", s: "Take 1 Stress to ignore that trait for this task: set it to No effect above."},
  {n: "Neural Interface", re: 1, w: () => "Linked to the computer the task uses", s: "Re-roll one d20."},
  {n: "Sensory Replacement", re: 1, w: () => "Finding something hidden, or a detail your artificial sense picks up", s: "Re-roll one d20."},
  // Klowahkan talent (Species p. 67): ctx.newPair, the first time this mission the holder rolls this attribute + department
  // (c.pairs, cleared as the mission ends); ticked, the roll adds 1 Momentum to the pool before the dice
  {n: "The Spice of Life", t: c => c.crew && !!c.dept && !!c.newPair, s: "The first time this mission you use this attribute + department: 1 Momentum into the group pool before you roll.", fx: {gain: 1}, on: 1},
  // a role's benefit (job: the holder's role, Core p. 137): a Medicine task with assistance
  {n: "Chief Medical Officer", job: "Chief Medical Officer", t: c => c.dept === "medicine" && !!c.assisted, s: "Role benefit: a Medicine task with assistance gains 1 bonus Momentum on a success (it can't be saved).", fx: {bonus: 1}, on: 1},
  // the first bought die free: Species Sourcebook abilities and talents, other books' talents, and non-player characters'
  // special rules (read against each page on 2026-12-25)
  {n: "Feline Form", sp: "Caitian", w: () => "Keeping your balance, or climbing", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 28
  {n: "Horn-Sense", w: () => "Detecting or analysing sound or vibration of any kind", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 49
  {n: "Let No Challenge Stand", w: (c, x, h) => "Intimidating or attacking someone who intimidated or attacked you earlier" + (isPC(h) ? " this scene" : ""), s: "The first die you buy is free. While someone who threatened or attacked you is here in an action scene, each turn of yours that ends without striking back at them costs 1 Threat (a player character adds it, an NPC spends it).", fx: {free: 1}}, // Species p. 85; the Nausicaan Heavy, A&A p. 78 (no scene limit)
  {n: "Quick Learner", w: () => "A task you saw an ally attempt earlier this adventure", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 87
  {n: "Unreadable Face", sp: "Osnullus", w: () => "Misleading or lying to someone of another species", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 90
  // Species p. 98: the choice is in brackets on the sheet, or the Endosex or Exosex trait
  {n: "Divergent Physiology", sp: "Rigellian Jelna", xOf: h => ((Array.isArray(h && h.traits) ? h.traits.join(" ") : String((h && h.traits) || "")).match(/\b(endo|exo)sex\b/i) || [""])[0], t: (c, x) => DIVERGENT(x).includes(c.attr), w: (c, x) => (/^(endo|exo)sex$/i.test(x) ? "" : "If this attribute is your physiology's (Endosex: Insight or Reason; Exosex: Daring or Fitness)"), s: "The first die you buy is free, and 1 bonus Momentum on a success (it can't be saved).", fx: {free: 1, bonus: 1}},
  {n: "Peaceful Existence", w: () => "Talking a person or group out of turning to conflict", s: "The first die you buy is free.", fx: {free: 1}}, // Species p. 101
  {n: "Particle Engineering", w: () => "Studying or manipulating radiation or exotic particles", s: "The first die you buy is free, and you may ignore one trait for radiation or exotic particles: set it to No effect above.", fx: {free: 1}}, // Species p. 105
  {n: "Master Strategist", w: () => "Creating a trait about strategy or tactics", s: "The first die you buy is free. With such a trait of yours in play, whenever a hostile NPC gets a complication, a player character who hasn't acted yet this round may take an extra minor action straight away (your pick).", fx: {free: 1}}, // Species p. 129
  // two rules share this name (Species pp. 55 and 132): the custom species ability says its die is free; the Human Augment
  // talent, the only one in the app's data, is the default
  {n: "Heightened Senses", text: /\bfree\b|costs? nothing/i, w: (c, x) => "Detecting something hidden, or making out details, with " + (x && x !== "X" ? x.toLowerCase() : "your species' keen sense"), s: "The first die you buy is free. Obtain Information with that sense can tell you things others couldn't detect.", fx: {free: 1}},
  {n: "Heightened Senses", notText: /\bfree\b|costs? nothing/i, w: (c, x) => "Perceiving or detecting something with " + (x && x !== "X" ? x.toLowerCase() : "your chosen sense"), s: "2 Difficulty lower (not below 0). You can also detect things with it that a normal Human couldn't.", fx: {diff: -2, floor: 0}},
  {n: "Gunship Diplomacy", w: () => "Talking down an enemy to force a ceasefire, after their side lost 1 Notable or Major NPC or 2 Minor NPCs, or their ship took a Breach", s: "The first die you buy is free.", fx: {free: 1}}, // 24th Century Crew p. 22
  {n: "The Power of Math", w: () => "A task that needs precise calculations", s: "Ignore Difficulty added for lacking tools, and the first die you buy is free.", fx: {free: 1}}, // Technical Manual p. 12
  // Technical Manual p. 11: the team the holder named for a project they began (up to their Command) assists at no extra cost
  {n: "Project Manager", t: c => !!c.xa, w: () => "A technical project you began, and the assistants are on your team", s: "No Momentum or Threat for the extra assistant. (Each team member's Impact is 1 higher on its extended task.)", fx: {freeAssist: 1}},
  {n: "Meticulous Analysis", w: () => "Scanning or studying unidentified phenomena", s: "On a success, you may spend 2 Momentum for an extra roll at once: Reason + the same department and focus, Difficulty 0, no dice bought. Each success is 1 more Momentum for this task.", res: "ok"}, // Species p. 17
  // non-player characters' special rules (holder npc means never a player character; Healthy Suspicions is also the
  // Cardassian species ability, Core p. 104, which works differently)
  {n: "Healthy Suspicions", holder: "npc", w: () => "Working out whether someone is lying", s: "The first die you buy is free.", fx: {free: 1}}, // Core pp. 358, 359; A&A p. 50
  {n: "You Can't Make a Deal If You're Dead", w: () => "Making a deal with, or persuading, an enemy they incapacitated earlier or who clearly outmatches them", s: "The first die you buy is free. (They never make a Deadly attack.)", fx: {free: 1}}, // Core p. 360; A&A p. 62
  {n: "Dom-Jot Shark", w: () => "A task to do with the game of Dom-Jot", s: "The first die you buy is free.", fx: {free: 1}}, // Quickstart p. 33
  {n: "Stealth Proficiency", t: c => c.dept === "security", w: () => "Staying hidden or unnoticed", s: "The first die you buy is free.", fx: {free: 1}}, // Quickstart p. 33
  {n: "Temptation of the Queen", t: c => !!c.focus, w: () => "Tempting someone to aid or join the Collective, with the Persuasion focus", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 44
  {n: "Every Man Has His Price", w: () => "Intimidating with the threat of fines or heavy financial penalties, or angling for a bribe", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 62
  {n: "No Idle Threat", holder: "npc", t: c => !c.atk && !c.shipAtk && c.buy > 0, w: () => "Intimidating or coercing someone with a threat of violence", s: "If it fails, the Threat spent on bought dice comes back (a button with the result), and their side's Deadly attacks cost no Threat next round.", fx: {refund: 1}}, // A&A pp. 71, 86
  {n: "Learning Through Adversity", t: c => c.dept === "science", w: () => "A Science task of theirs failed earlier this scene", s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 92
  {n: "First Responder", w: () => "The First Aid action", s: "The first die you buy is free, and the task may always Succeed at Cost.", fx: {free: 1}}, // A&A p. 102
  {n: "Specialist Research", t: c => c.dept === "science" && !!c.focus, w: (c, x) => "If the focus is one of their research fields" + (x && x !== "X" ? " (" + x + ")" : ""), s: "The first die you buy is free.", fx: {free: 1}}, // A&A p. 105
  // Command (pp. 156 to 157)
  {n: "Bolster", t: c => c.dept === "command" && c.crew, w: () => "An action scene", s: "On a success: each 1 Momentum spent lets one ally who can see and hear you recover 1 Stress (each ally only 1 Stress each time).", res: "ok"},
  {n: "Bargain", re: 1, w: () => "Persuading someone you made a Negotiation offer to", s: "Re-roll one d20."},
  {n: "Cold Reading", w: () => "Social conflict", s: "On a success: 1 bonus Momentum for Obtain Information about someone involved.", res: "ok"},
  {n: "Defuse the Tension", w: () => "Persuading someone not to turn to violence", s: "The first die you buy is free.", fx: {free: 1}},
  // Conn (pp. 158 to 159)
  {n: "Hands-On Pilot", t: c => !!c.shipSys, w: () => "Warp, Evasive Action or Attack Pattern", s: "The ship's die scores 2 at up to double its department.", fx: {shipCrit: 1}},
  {n: "Pathfinder", w: () => "Plotting a course through unknown territory", s: "1 to 3 Difficulty lower (not below 1); complication range up 1 for each point taken off.", fx: {diff: "pick", range: "cut", pick: 3, floor: 1, pickLabel: "Difficulty lower by"}},
  {n: "Precision Maneuvering", re: 1, w: () => "Careful maneuvering, or a risk of collision", s: "Re-roll one d20."},
  {n: "Push the Limits", t: c => c.dept === "conn", w: () => "The environment or engine damage made it harder", s: "Add 1 Threat to ignore that increase.", fx: {diff: "pick", pick: 3, floor: 0, threat: 1, pickLabel: "increase ignored"}},
  {n: "Spacewalk", w: () => "Low or zero gravity made it harder", s: "Ignore that increase.", fx: {diff: "pick", pick: 3, floor: 0, pickLabel: "increase ignored"}},
  {n: "Covering Advance", w: () => "A task to maneuver your ship", s: "On a success: 2 Momentum. The next enemy ship to attack before your next turn, if your ship is the closest to it and it targets someone else, has that attack's Difficulty equal to your ship's Scale.", res: "ok"},
  {n: "Visit Every Star", w: () => "A navigation task", s: "1 bonus Momentum on a success, to spend now.", fx: {bonus: 1}},
  {n: "Starship Expert", t: c => c.dept === "conn", w: () => "Identifying a type of starship, or understanding an unknown one", s: "On a success: 1 bonus Momentum, only for Obtain Information or a weakness trait (an unknown kind of ship, or identifying one)."},
  {n: "Zero-G Combat", t: c => !!c.atk, w: () => "In zero or micro gravity", s: "Use the higher of Conn or Security, and ignore gravity's Difficulty increase."},
  {n: "Fly-By", w: () => "The second task of a Swift Action, when one of the two tasks is piloting a vessel", s: "Don't add the usual +1 Difficulty to the second task."},
  {n: "Multi-tasking", notText: /additional minor action/i, w: () => "The Override major action at a station with the helm or navigator position", s: "Use your Conn instead of the usual department: pick Conn above."},
  // Engineering (pp. 159 to 161)
  {n: "I Know My Ship", w: () => "Tracking down a technical fault on your ship", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Jury-Rig", t: c => c.dept === "engineering", w: () => "A repair (once per device; repairing it again later is +1 Difficulty)", s: "2 Difficulty lower (not below 0). It lasts one scene, 1 Momentum for each scene more.", fx: {diff: -2, floor: 0}},
  {n: "Maintenance Specialist", t: c => c.dept === "engineering", s: "Ignore the first complication on the task."},
  {n: "Meticulous", w: () => "A timed challenge or extended task", s: "Before rolling, one die counts as a 1. The task takes one interval longer.", fx: {one: 1}},
  {n: "Past the Redline", w: c => (c.shipSys ? "" : "Using advanced technology"), s: "Raise the complication range by 1 to 3; on a success, that much bonus Momentum, to spend now.", fx: {range: "pick", bonus: "pick", pick: 3, pickLabel: "range raised by"}},
  {n: "Percussive Maintenance", t: c => c.dept === "engineering" && c.attr === "daring", w: () => "Control + Engineering, done with Daring instead", s: "Add 1 Threat. On a success, cut one interval without spending Momentum.", fx: {threat: 1}},
  {n: "Procedural Compliance", t: c => c.dept === "engineering", s: "Remove one d20 before rolling for 1 automatic success.", fx: {drop: 1, auto: 1}},
  {n: "Transporter Chief", w: () => "Operating, fixing or altering a transporter", s: "Add 2 Threat: 2 Difficulty lower (not below 0).", fx: {threat: 2, diff: -2, floor: 0}},
  {n: "In the Nick of Time", t: c => c.dept === "engineering" || c.dept === "science", w: () => "Part of an extended task", s: "On a success: your Impact is 1 higher.", res: "ok"},
  {n: "Miracle Worker", t: c => c.dept === "engineering", w: () => "Overcoming an extended task", s: "On a success: you may raise your Impact by 1 for 1 Momentum instead of 2.", res: "ok"},
  {n: "Right Tool for the Right Job", w: () => "Using an engineering tool you obtained with an Opportunity Cost", s: "Its trait is 1 Potency higher (usually Potency 2). In an extended task, whoever uses it has Impact 1 higher."},
  {n: "Repair Team Leader", t: c => c.dept === "engineering", w: c => (c.act === "patch" ? "" : "Damage Control"), s: "On a success: each 2 Momentum patches one more breach (mark it Patched on that breach).", res: "ok"},
  // Security (pp. 161 to 162)
  {n: "Fire at Will", t: c => !!c.atk || c.shipAtk, s: "Swift Action costs 1 Momentum instead of 2, if the second major action is also an Attack."},
  {n: "Ambush Tactics", t: c => !!c.atk, w: () => "The target is unaware of you, or has a trait or complication that is a weakness", s: "On a hit: Severity +2.", fx: {sev: 2}},
  {n: "Steady Hands", t: c => c.atk === "ranged", w: () => "You took the Aim minor action before this attack", s: "Severity +1, on top of what aiming does.", fx: {sev: 1}},
  {n: "Applied Force", t: c => c.atk === "melee", s: "You may use Fitness instead of Daring: change the attribute above. (Your Unarmed Strike's Severity already includes its +1.)"},
  {n: "Saboteur", t: c => !!c.atk, w: () => "Attacking a structure, machine or stationary vehicle", s: "You may use Engineering instead of Security: change the department above."},
  {n: "Interrogation", w: () => "Coercing someone to reveal information in social conflict", s: "On a success: one free Obtain Information question.", res: "ok"},
  {n: "Close Protection", t: c => !!c.atk && c.crew, s: "On a hit: 1 Momentum to protect an ally within Close range, so the next attack on them before your next turn is 1 harder.", res: "ok"},
  {n: "Precision Targeting", re: 1, t: c => c.shipAtk && c.aimed, s: "A starship attack at a chosen system: re-roll one d20."},
  {n: "Lead Investigator", re: 1, w: () => "Finding or analysing evidence of a crime", s: "Re-roll one d20."},
  // Science (pp. 162 to 164)
  {n: "Expedition Expert", re: 1, w: () => "You prepared for this away mission (2 Momentum), and the task is crossing terrain or avoiding a hazard", s: "Re-roll one d20 (the team has re-rolls up to your Science in all)."},
  {n: "Applied Research", w: () => "Once a scene: a task tied to Obtain Information from this scene", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Computer Expertise", w: () => "Programming or studying a computer system", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Dedicated Focus", t: (c, x) => c.focus && (!c.focusName || talIs(x, c.focusName)), w: (c, x) => (x && x !== "X" && c.focusName ? "" : "If the focus that applies is your chosen one"), s: "Dice at or under twice the department score 2.", fx: {crit: 1}},
  {n: "Baffling Briefing", t: c => c.dept === "command", w: () => "Deceiving someone in social conflict with your technical knowledge", s: "You may use Science instead of Command: change the department above."},
  {n: "Did the Reading", s: "Spend 1 Momentum to use Science instead and count a focus (1 more for each later use this scene)."},
  {n: "Testing a Theory", t: c => c.dept === "engineering" || c.dept === "science", w: () => "You succeeded at a task in this field earlier this adventure", s: "The first die you buy is free. (Also: on a task tied to a hypothesis trait you made, you may re-roll one d20.)", fx: {free: 1}},
  {n: "Theory into Practice", t: c => c.dept === "engineering" || c.dept === "science", w: () => "Using Testing a Theory's free die, or your hypothesis trait", s: "2 bonus Momentum on a success, to spend now.", fx: {bonus: 2}},
  {n: "Learn from Failure", t: c => c.dept === "science", s: "If it fails: 3 Threat, 1 less for each success rolled, creates a trait for what you learned.", res: "fail"},
  {n: "Walking Encyclopedia", s: "Once a session, 2 Momentum: a new focus for the session (its tasks are complication range +1)."},
  {n: "Intense Scrutiny", t: c => c.attr === "reason" || c.attr === "control", w: () => "Part of an extended task", s: "On a success: ignore the extended task's Resistance.", res: "ok"},
  {n: "Lab Rat", w: () => "An extended task, using a laboratory", s: "Your Impact is 1 higher."},
  {n: "Mental Repository", t: c => c.crew, w: () => "Obtain Information answered from what you already know and remember", s: "Obtain Information is an Immediate spend for you: any time, success or not, and Threat may pay for it."},
  {n: "Rapid Analysis", t: c => c.dept === "science", s: "On a success: Reduce Time costs 1 Momentum.", res: "ok"},
  {n: "Rapid Hypothesis", t: c => c.crew, w: () => "Asking two or more Obtain Information questions (once a scene)", s: "Create a trait for your theoretical understanding of the subject.", res: "ok"},
  // Medicine (pp. 164 to 165)
  {n: "Don't You Die on Me!", t: c => c.attr === "daring" && c.dept === "medicine", w: () => "Reviving someone who was killed: in that scene if an attack killed them, by the end of the next scene if they died untreated", s: "Spend Determination for one attempt, Difficulty 3. Success: they live, Defeated for the rest of the adventure. Failure: they die."},
  {n: "Positive Reinforcement", t: c => c.attr === "presence" && c.dept === "medicine", w: () => "Emotional or mental treatment for another character, once a mission", s: "Difficulty 3. Success: the patient gains the trait Boosted Confidence until the mission ends, and once before then may re-roll their dice pool as if spending Determination; if that task fails, the trait goes."},
  {n: "Stimulant Shot", t: c => c.dept === "medicine", w: () => "First Aid to revive a Defeated ally (each ally once an adventure)", s: "On a success, you may add 1 Threat: the ally recovers Stress equal to your Medicine.", res: "ok"},
  {n: "Bedside Manner", t: c => c.dept === "medicine", w: () => "Healing an Injury", s: "On a success: you may also remove one negative trait from the patient, even one unrelated to the Injury.", res: "ok"},
  {n: "Triage", t: c => c.dept === "medicine", w: () => "Identifying Injuries or illnesses, or how serious a patient's condition is", s: "Each 1 Momentum: diagnose one more patient.", res: "ok"},
  {n: "Surgery Savant", t: c => c.dept === "medicine", w: () => "An extended task relating to surgery", s: "Your Impact is 1 higher."},
  {n: "Doctor's Orders", t: c => c.dept === "command", w: () => "Coordinating others, or pressing someone to take or avoid a course of action", s: "You may use Medicine instead of Command: change the department above."},
  {n: "Combat Medic", t: c => c.dept === "medicine", w: () => "In combat", s: "Ignore one trait that makes it harder: set it to No effect above."},
  {n: "Cutting-Edge Medicine", t: c => c.dept === "medicine" && c.diff >= 3, s: "Up to 3 Momentum: that much Difficulty lower (not below 1); complication range up by the same.", fx: {cost: "pick", diff: "pick", range: "pick", pick: 3, floor: 1, pickLabel: "Momentum spent"}},
  {n: "Cyberneticist", w: () => "Working on, fitting or removing a patient's cybernetics", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Field Medicine", t: c => c.dept === "medicine", s: "Ignore Difficulty or complication range added for lacking the right tools."},
  {n: "First Response", t: c => c.dept === "medicine", w: () => "First Aid in combat", s: "The first die you buy is free. You may always Succeed at Cost: each complication then makes healing that Injury 1 harder later.", fx: {free: 1}},
  {n: "Practice Makes Perfect", t: c => c.dept === "medicine", w: () => "The same kind of injury or illness you treated this scene", s: "1 Difficulty lower.", fx: {diff: -1, floor: 0}},
  {n: "Psychoanalyst", t: c => c.dept === "medicine", w: () => "Social conflict", s: "Raise the complication range by 1 to 3: one Obtain Information question for each.", fx: {range: "pick", pick: 3, pickLabel: "range raised by"}},
  {n: "Quick Study", w: () => "Something unfamiliar: a practice, technique, procedure or species", s: "Ignore Difficulty or complication range added for being unfamiliar."},
  {n: "Fellowship Specialty", t: (c, x) => c.dept === "medicine" && c.focus && (!c.focusName || talIs(x, c.focusName)), w: (c, x) => (x && x !== "X" && c.focusName ? "" : "If the focus that applies is your chosen one"), s: "On a success: creating a trait with Momentum costs only 1.", res: "ok"},
  {n: "Diagnostic Expertise", t: c => c.dept === "medicine", w: () => "Diagnosing a medical problem", s: "On a success: one Obtain Information question for each die bought with Momentum.", res: "ok"}
];
// talents held by someone else that bear on this roll. role: "assist" (the holder is the assistant), "ally" (another player
// character, here or not: Collaboration and Methodical Planning need no presence), "target" (the holder is the target of this
// attack), "guard" (the holder is on the target's side), "foe" (the holder is on the other side of a GM roll), "hider" (a
// non-player character in the scene, on a player's roll: shown to the GM only, in the roller and in Ask to roll). Same fields
// as above. Checked against the book on 2026-11-26 by an independent agent.
const TALENT_OTHER = [
  // the assistant (Core pp. 150 to 165)
  {n: "Advisor", role: "assist", re: 1, t: c => c.asDept === "command", s: "They assist with Command: you may re-roll one d20."},
  {n: "Call Out Targets", role: "assist", t: c => !!c.atk || c.shipAtk, s: "They assist your attack: 2 bonus Momentum if it succeeds, to spend now.", fx: {bonus: 2}, on: 1},
  {n: "Pack Tactics", role: "assist", w: c => (c.atk ? "" : "In combat"), s: "1 bonus Momentum on a success, to spend now.", fx: {bonus: 1}, on: 1},
  {n: "Student of War", role: "assist", re: 1, w: c => (c.atk ? "" : "You are using the Guard action in combat"), s: "Re-roll one d20."},
  {n: "Voice of Authority", role: "assist", t: c => c.asAttr === "presence", s: "They add 2 Threat: their assist die counts as a 1 without rolling.", fx: {threat: 2, assistOne: 1}},
  {n: "Parent Figure", role: "assist", w: () => "Two or more other characters are involved", s: "Ignore the first complication on the task."},
  {n: "Coordinated Efforts", role: "assist", w: () => "An extended task", s: "Your Impact is 1 higher."},
  {n: "Insightful Guidance", role: "assist", w: () => "Social conflict, drawing on psychology or emotions", s: "You also gain a Psychological Profile trait."},
  {n: "Never Place Friendship Above Profit", role: "assist", s: "If complications come up, they may add 1 Threat to avoid any ill effects to themselves."},
  {n: "Chief of Staff", role: "assist", t: c => c.dept === "medicine", s: "On a Medicine task they assist, every assistant may re-roll their assist die."},
  // Species p. 101 (Risian): ticked, the re-roll is offered too
  {n: "Open and Insightful", role: "assist", re: 1, t: c => c.asAttr === "insight" || c.asAttr === "reason", s: "They assist with Insight or Reason: you may re-roll one d20, and 1 bonus Momentum on a success (it can't be saved).", fx: {bonus: 1}, on: 1},
  // the Starfleet Engineer's rule (A&A p. 101): ticked to start with only when both the task and the assist use Engineering
  {n: "Technical Teamwork", role: "assist", holder: "npc", t: c => c.dept === "engineering" || c.asDept === "engineering", w: c => (c.dept === "engineering" && c.asDept === "engineering" ? "" : "If this counts as assisting on an Engineering task"), s: "They assist with Engineering: 1 bonus Momentum on a success (on an Engineering extended task, Impact +1 instead: leave this unticked).", fx: {bonus: 1}, on: 1},
  // the ship that assists (Core p. 223)
  {n: "High-Resolution Sensors", role: "ship", t: c => c.shipSys === "sensors", w: () => "The ship isn't in combat", s: "Its Sensors assist: 1 bonus Momentum on a success (it can't be saved).", fx: {bonus: 1}},
  // another player character (pp. 149 to 165)
  {n: "Collaboration", role: "ally", t: (c, x) => talIs(x, c.dept), w: (c, x) => (x && x !== "X" ? "" : "If this is their chosen department"), s: "They spend 1 Momentum: you use their department rating and one of their focuses.", fx: {cost: 1, collab: 1}},
  {n: "Teacher", role: "ally", re: 1, w: () => "A trait they made for their advice helps this task", s: "Re-roll one d20 (once for that trait)."},
  {n: "Plan of Action", role: "ally", w: () => "Their plan or strategy trait makes this task possible or easier", s: "2 bonus Momentum on a success, to spend now.", fx: {bonus: 2}},
  {n: "Methodical Planning", role: "ally", w: () => "Their plan or strategy trait helps this task", s: "They may assist even if they aren't here; in combat it doesn't use their turn."},
  {n: "Follow My Lead", role: "ally", w: () => "They spent Determination after a success to direct you", s: "This task counts as assisted by their Presence + Command, the die counting as a 1."},
  {n: "Expedition Expert", role: "ally", re: 1, w: () => "They prepared for this away mission (2 Momentum), and the task is crossing terrain or avoiding a hazard", s: "Re-roll one d20 (the team has re-rolls up to their Science in all)."},
  {n: "Strafing Run", role: "ally", re: 1, on: 1, t: c => !!c.strafe && (!!c.atk || c.shipAtk), s: "They flew Attack Pattern and the crew kept the initiative for free: re-roll one d20 on this attack."},
  {n: "Hands-On Pilot", role: "ally", t: c => c.dept === "conn", w: () => "Piloting their ship", s: "Complication range +1 when anyone else pilots it.", fx: {range: 1}},
  {n: "Project Manager", role: "ally", t: c => !!c.xa, w: () => "A technical project they began, and you and the assistants are on their team", s: "No Momentum or Threat for the extra assistant (Technical Manual p. 11).", fx: {freeAssist: 1}},
  // the target of the attack, and the target's side
  {n: "Defensive Training", role: "target", t: (c, x) => !!c.atk && talIs(x, c.atk), w: (c, x) => (x && x !== "X" ? "" : "If they trained against this kind of attack"), s: "1 Difficulty harder.", fx: {diff: 1}, on: 1},
  {n: "Killer's Instinct", role: "target", t: c => !!c.atk && c.deadly, s: "They may add 1 Threat to make this Deadly attack 1 Difficulty harder.", fx: {diff: 1, threat: 1}},
  {n: "Accustomed to Violence", role: "target", sp: "Terran", t: c => !!c.atk && c.deadly, s: "They may add 1 Threat to make this Deadly attack 1 Difficulty harder (Species p. 108).", fx: {diff: 1, threat: 1}},
  {n: "Choose to Live", role: "target", t: c => !!c.atk && c.deadly, s: "They may spend 1 Threat to make this Deadly attack 1 Difficulty harder (A&A p. 95).", fx: {diff: 1, threat: 1}},
  // Yridian talent (Species p. 127): the attacker pays 1 Threat more. Only for an attacker on the GM's side: what a player
  // character attacking a holder pays is a question for the owner
  // a player character who attacks the holder adds the 1 Threat instead (Core p. 347 mirror; ruling R121)
  {n: "Don't Look Threatening", role: "target", t: c => !!c.atk, w: () => "Another ally of theirs without this talent is within Close range, and any weapon they carry has Hidden", s: "The attacker pays 1 Threat to attack them (a player character adds it), on top of any Deadly cost.", fx: {atkThreat: 1}},
  {n: "Close Protection", role: "guard", t: c => !!c.atk, w: () => "They protected the target after a successful attack, and this is the first attack on the target since, before their next turn", s: "1 Difficulty harder.", fx: {diff: 1}},
  {n: "Guile and Cunning", role: "foe", w: () => "Detecting them or uncovering their actions", s: "They may add 1 Threat: 1 Difficulty harder.", fx: {diff: 1, threat: 1}},
  // The Shroud (Jem'Hadar, p. 361; the Jem'Hadar First pays 2): 1 Threat as a minor action turns it on; it ends when they attack or choose to
  {n: "The Shroud", role: "foe", w: () => "Observing, locating or targeting them while they're shrouded", s: "3 Difficulty harder.", fx: {diff: 3}},
  // the same two held by a non-player character, on a player character's roll (council M4, 2026-12-17)
  {n: "Guile and Cunning", role: "hider", w: () => "Detecting them or uncovering their actions", s: "1 Threat, spent by an adversary or added by an ally (p. 347): 1 Difficulty harder.", fx: {diff: 1, threat: 1}},
  {n: "The Shroud", role: "hider", w: () => "Observing, locating or targeting them while they're shrouded", s: "3 Difficulty harder.", fx: {diff: 3}}
];
// ---- talents and species abilities that bear on initiative and Threat (Core pp. 107, 110, 149, 150, 157 and 162). The
// owner's choice (2026-12-02): reminders at the moment they apply, not automated. m is the moment: "first" (who acts first
// in a conflict), "round" (a round begins), "keep" (keeping the initiative), "scene" (a scene begins), "reinf" (Threat
// spent on reinforcements or a Reversal), "value" (a value used to gain or spend Determination). sp: a species ability.
const TALENT_MOMENTS = [
  {n: "Constantly Watching", m: "first", s: "an NPC going first costs 2 more Threat"},
  {n: "Paranoia", sp: "Romulan", m: "first", s: "an adversary going first costs 1 more Threat"},
  {n: "No Hesitation", m: "round", s: "they may add 1 Threat to act first this round"},
  {n: "Quick to Action", m: "keep", first: true, s: "in round one, the crew keep the initiative at no cost"},
  {n: "Decisive Leadership", m: "keep", s: "once each round, they or an ally keep the initiative at no cost"},
  // when(o, who): shown only then; o = {momentum, threat, players} as the scene begins (roster.js closeKnit)
  {n: "Close-Knit Crew", m: "scene", when: (o, who) => o.momentum < who.length, s: "if the pool holds fewer Momentum than the characters here with this talent, add 1"},
  // Kelpien talent (Species p. 63); players: the player characters in the campaign
  {n: "Threat Awareness", m: "scene", when: o => o.threat > 2 * o.players, s: "the Threat pool holds more than twice the number of players: add 1 Momentum to the group pool"},
  // as a scene starts (Core pp. 150, 151, 153, 155): shown in the new scene's note
  {n: "Quick Survey", m: "start", s: "they may ask one Obtain Information question for free now, answered only from what their own senses tell them"},
  {n: "Well-Informed", m: "start", s: "they may add 1 Threat now to ask two Obtain Information questions about the situation or place, answered from contacts and rumours"},
  {n: "Open Book", m: "start", s: "when a character enters the scene, they may spend 1 Momentum (Immediate) to ask one question about that character's emotions or surface thoughts (not someone immune to telepathy)"},
  {n: "Extrasensory Perception", m: "start", s: "at any time they may ask for hints about the situation, and the GM may offer some: each hint they accept adds 1 Threat"},
  {n: "That Wasn't Me", m: "start", s: "when someone tests whether they can trust them: 2 Momentum if sincere, or 2 Threat if lying, and they are believed with no roll"},
  {n: "Studious", m: "start", s: "whenever they spend Momentum on Obtain Information, they ask one more question"},
  // 24th Century Crew p. 22
  {n: "Emergency Response", m: "start", s: "roll 1d20 now: at or under the Threat in the GM's pool, add 2 Momentum to the group pool"},
  {n: "Gut Feeling", m: "reinf", s: "reinforcements or a Reversal cost 2 more Threat in total"},
  {n: "Faith of the Heart", sp: "Human", m: "value", s: "they may also put 1 Momentum into the group pool"},
  // the Tamarian ability (Species p. 36; the species is Child of Tama in the data)
  {n: "Sokath, His Eyes Uncovered", sp: "Child of Tama", m: "value", s: "when they refer back to an earlier use of one of their values, they may also put 1 Momentum into the group pool"}
];
// who among chars holds a moment's talents: [{n, s, who: [names]}]. spOf(c) gives a character's species (sheetview.js).
// round: the scene's round, for Quick to Action (round one only). o: the pools as the scene begins, for the rows with a
// when (left out: those rows show whenever someone holds them)
function talentMoment(chars, m, spOf, round, o) {
  return TALENT_MOMENTS.filter(e => e.m === m && !(e.first && round > 1))
    .map(e => {
      const who = list(chars)
        .filter(c => c && !c.defeated && (hasTalent(c, e.n) || (e.sp && spOf && spOf(c) === e.sp)))
        .map(c => c.name);
      return who.length && !(o && e.when && !e.when(o, who)) ? {n: e.n, s: e.s, who} : null;
    })
    .filter(Boolean);
}
// one line per talent: "Constantly Watching (Worf): an NPC going first costs 2 more Threat."
const momentLines = rows => rows.map(r => r.n + " (" + r.who.join(", ") + "): " + r.s + ".");
// the non-player characters in a scene whose talents make them hard to find (TALENT_OTHER role "hider")
const hiders = (sceneId, who) =>
  state.chars.filter(x => x.sceneId === sceneId && x !== who && !isShip(x) && !isCrew(x) && !x.defeated && (hasTalent(x, "Guile and Cunning") || hasTalent(x, "The Shroud")));
const ROLE_WORD = {assist: "assisting", ship: "assisting", ally: "", target: "the target", guard: "", foe: "", hider: ""};
const talKey = s =>
  String(s || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]/g, "");
// each name keys a list of rows: the first whose text, holder and t tests pass applies (Predatory Posture has two,
// told apart by t: a Deadly attack, or intimidation)
const TALENT_BY = {};
TALENT_FX.forEach(e => (TALENT_BY[talKey(e.n)] = TALENT_BY[talKey(e.n)] || []).push(e));
const TALENT_OTHER_BY = {};
TALENT_OTHER.forEach(e => {
  const by = (TALENT_OTHER_BY[e.role] = TALENT_OTHER_BY[e.role] || {});
  (by[talKey(e.n)] = by[talKey(e.n)] || []).push(e);
});
// NPC special rules known by their kind (Core p. 349; A&A p. 116). m(name) gives the match; make(match, text) the entry
const NPC_TYPE_FX = [
  // Proficiency: "Proficiency", or a named one such as "Marksman (Proficiency)" (npcgen.js); the text names its task
  {
    m: n => /^\s*proficiency\s*$/i.test(n) || /\(\s*proficiency\s*\)\s*$/i.test(n),
    make: (mt, text, name) => ({n: name, w: () => "If this is the task it names", s: text || "On its named task, the first die it buys is free (Core p. 349).", fx: {free: 1}})
  },
  // Colony X (the Tuscadian pyrosome): X free dice on every task, within the usual 3; the rating starts at 3 and drops
  // as it sheds Injuries, so the number in the rule's name is the current rating
  {
    m: n => n.match(/^\s*colony\s+(\d+|x)\b/i),
    make: mt => {
      const x = /^\d+$/.test(mt[1]) ? Math.min(3, +mt[1]) : 3;
      return {n: "Colony", t: () => x > 0, s: "Colony " + x + ": " + x + (x === 1 ? " free die" : " free dice") + " on every task roll, no Threat (A&A p. 116). Lower the number in the rule's name as the rating drops.", fx: {colony: x}, on: 1};
    }
  }
];
function npcTypeFx(name, text) {
  for (const k of NPC_TYPE_FX) {
    const mt = k.m(name);
    if (mt) return Object.assign(k.make(mt, text, name.trim()), {holder: "npc"});
  }
  return null;
}
// the talents of c that bear on a roll with context ctx: [{key, name, label, x, e, w}]. role: "" for the roller, or the
// holder's part (TALENT_OTHER). ctx = {crew, attr, dept, focus, focusName, diff, buy, buyT, buyM, shipSys, shipAtk, aimed,
// atk ("melee" | "ranged" | ""), deadly, po, asAttr, asDept (the assistant's)}
function talentRows(c, ctx, role) {
  const seen = new Set(),
    listed = new Set(),
    by = role ? TALENT_OTHER_BY[role] || {} : TALENT_BY,
    sp = typeof speciesName === "function" ? String(speciesName(c) || "").trim() : "",
    // notText and text: a same-named rule from another book (Edosian Multi-Tasking, the two Heightened Senses); holder
    // npc: a special rule that a player character's same-named ability doesn't share (Healthy Suspicions)
    fits = (e, text) => !(e.notText && e.notText.test(text)) && !(e.text && !e.text.test(text)) && !(e.holder === "npc" && isPC(c));
  return list(c && c.special)
    .map(it => {
      const name = String(it.name || ""),
        text = String(it.text || ""),
        m = name.match(/\(([^)]*)\)/),
        x0 = m ? m[1].trim() : "",
        cands = (by[talKey(name)] || []).filter(e => fits(e, text)),
        typed = !role && !cands.length ? npcTypeFx(name, text) : null; // "Marksman (Proficiency)", "Colony 3"
      cands.forEach(e => listed.add(e.n));
      const xs = e => x0 || (e.xOf ? e.xOf(c) : ""),
        e = (typed && fits(typed, text) ? [typed] : cands).find(e => !e.t || e.t(ctx, xs(e)));
      if (!e || seen.has(e.n)) return null;
      seen.add(e.n);
      return talRow(c, ctx, role, e, name, xs(e));
    })
    .concat(
      // a species ability the sheet doesn't list still counts (an android imported from a PDF, say)
      (role ? TALENT_OTHER.filter(e => e.role === role) : TALENT_FX)
        .filter(e => sp && e.sp && e.sp.toLowerCase() === sp.toLowerCase() && !listed.has(e.n) && !seen.has(e.n) && (!e.t || e.t(ctx, e.xOf ? e.xOf(c) : "")) && seen.add(e.n))
        .map(e => talRow(c, ctx, role, e, e.n, e.xOf ? e.xOf(c) : "")),
      // a role's benefit (job): the holder's role, not a talent on the sheet
      TALENT_FX.filter(e => !role && e.job && c && String(c.role || "").trim().toLowerCase() === e.job.toLowerCase() && (!e.t || e.t(ctx, ""))).map(e => talRow(c, ctx, role, e, e.n, ""))
    )
    .filter(Boolean);
}
function talRow(c, ctx, role, e, name, x) {
  return {
    key: (role ? role + "-" + c.id + "-" : "") + talKey(e.n),
    name,
    label: role ? name + " (" + c.name + ")" : name,
    who: role ? c.name + (ROLE_WORD[role] ? ", " + ROLE_WORD[role] : "") : "",
    x,
    e,
    w: e.w ? e.w(ctx, x, c) : "",
    s: e.s + (e.more ? e.more(ctx, c) : ""), // what it does, with more(ctx) added (the minds here telepathy can't reach)
    collab: e.fx && e.fx.collab ? (c.departments || {})[ctx.dept] || 0 : 0,
    own: !role, // the roller's own talent: an NPC roller may pay its Threat from Personal Threat (roller.js rollSetup)
    // an adversary NPC (or GM ship) pays Threat from the pool where a player adds it; an ally adds it like a player (Core p. 347)
    npc: !!c && !c.ally && (c.side === "gm" || (!isShip(c) && c.kind !== "pc" && c.kind !== "support"))
  };
}
// what the ticked rows change. st = {key: {on, pick}}; base = the Difficulty before talents (traits and Fatigued included)
function talentMods(rows, st, base) {
  const m = {gain: 0, free: 0, colony: 0, freeAssist: false, refund: false, drop: 0, auto: 0, range: 0, cost: 0, threat: 0, crit: false, shipCrit: false, one: false, deadlyFree: false, assistOne: false, collab: null, spendT: 0, ownT: 0, atkT: 0, sev: 0, bonus: 0, stress: 0, diff: base, used: [], after: [], re: []};
  // increases first, so a floor applies to the final Difficulty
  const up = r => (r.e.fx && r.e.fx.diff > 0 ? 1 : 0);
  rows.slice().sort((a, b) => up(b) - up(a)).forEach(r => {
    const f = r.e.fx;
    if (!f) {
      m.after.push({on: r.e.res || "", text: r.label + ": " + (r.w ? r.w + ". " : "") + (r.s || r.e.s)});
      if (r.e.re) m.re.push({name: r.label, n: r.e.re});
      return;
    }
    const o = st[r.key] || {},
      on = o.on ?? (!!r.e.on && !r.w); // ticked to start with only when the app can tell it fits
    if (!on) return;
    const p = clamp(+o.pick || 1, 1, f.pick || 1),
      v = k => (f[k] === "pick" ? p : f[k] || 0);
    m.used.push(r.label);
    if (r.e.re) m.re.push({name: r.label, n: r.e.re}); // a re-roll that comes with the numbers (Open and Insightful)
    m.gain += v("gain"); // Momentum into the pool before the dice (The Spice of Life)
    m.free = Math.min(1, m.free + v("free")); // every such talent frees the same first bought die
    m.colony = Math.max(m.colony, v("colony")); // Colony X: X more free dice (A&A p. 116)
    m.freeAssist = m.freeAssist || !!f.freeAssist; // Project Manager: the extra assistant costs nothing
    m.refund = m.refund || !!f.refund; // No Idle Threat: the dice's Threat back on a failure
    m.drop += v("drop");
    m.auto += v("auto");
    if (f.range !== "cut") m.range += v("range");
    m.cost += v("cost");
    if (r.npc) m.spendT += v("threat");
    else m.threat += v("threat");
    if (r.own) m.ownT += v("threat");
    m.atkT += v("atkThreat"); // Don't Look Threatening: the attacker pays (Species p. 127)
    m.sev += v("sev"); // To Battle!: the melee attack's Severity
    m.crit = m.crit || !!f.crit;
    m.shipCrit = m.shipCrit || !!f.shipCrit;
    m.one = m.one || !!f.one;
    m.deadlyFree = m.deadlyFree || !!f.deadlyFree;
    m.assistOne = m.assistOne || !!f.assistOne; // Voice of Authority: the assist die counts as a 1
    if (f.collab) m.collab = r.collab; // Collaboration: the ally's department rating, and a focus
    if (f.diff) {
      const d = f.diff === "pick" ? -p : f.diff,
        fl = f.floor || 0,
        was = m.diff;
      // a talent on the other side makes it harder; ours make it easier, down to their floor
      m.diff = d > 0 ? m.diff + d : Math.max(Math.min(m.diff, fl), m.diff + d);
      if (f.range === "cut") m.range += was - m.diff; // Pathfinder: range up only by the points taken off
    }
    if (f.stress) m.stress = Math.max(m.stress, base);
    if (f.bonus) m.after.push({on: "ok", text: r.label + ": ", bonus: f.bonus === "diff" ? "diff" : v("bonus")});
    if (f.stress) m.after.push({on: "", text: r.label + ": take " + base + " Stress."});
  });
  // Colony's dice come on top of a first-die-free talent; diceBuy keeps the total within the 3 extra dice
  m.free += m.colony;
  return m;
}
// the panel's markup: checkboxes for talents that change numbers, plain lines for reminders
function talentPanel(rows, st) {
  if (!rows.length) return "";
  return html`<div class="talBox"><p class="sub">Talents that may apply. Tick one to use it: the numbers update.</p>${rows.map(r => {
    const f = r.e.fx,
      o = st[r.key] || {},
      lead = html`<b>${r.name}</b>${r.who ? html` <span class="talW">(${r.who})</span>` : ""} ${r.w ? html`<span class="talW">${r.w}:</span> ` : ""}${r.s || r.e.s}`;
    if (!f) return html`<p class="talR">${lead}</p>`;
    const on = o.on ?? (!!r.e.on && !r.w),
      pk = f.pick
        ? html` <select data-tp="${r.key}" aria-label="${r.label}: ${f.pickLabel || "how many"}">${[1, 2, 3]
            .slice(0, f.pick)
            .map(n => html`<option${+o.pick === n ? " selected" : ""}>${n}</option>`)}</select>`
        : "";
    return html`<div class="talRow"><label class="chk"><input type="checkbox" data-tk="${r.key}"${on ? " checked" : ""}> <span>${lead}</span></label>${pk}</div>`;
  })}</div>`;
}
// read the panel's ticks into st (kept on the roll, so they survive re-renders and Change setup)
function talentRead(st) {
  document.querySelectorAll("#rTal [data-tk]").forEach(el => (st[el.dataset.tk] = Object.assign(st[el.dataset.tk] || {}, {on: el.checked})));
  document.querySelectorAll("#rTal [data-tp]").forEach(el => (st[el.dataset.tp] = Object.assign(st[el.dataset.tp] || {}, {pick: +el.value})));
}
// redraw the panel only when the list of rows changes, so a tick keeps its focus
function talentSync(rows, st) {
  const box = $("#rTal");
  if (!box) return;
  const sig = rows.map(r => r.key + ":" + r.w + ":" + (r.s || "")).join("|");
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig;
  box.innerHTML = talentPanel(rows, st);
  box.hidden = !rows.length;
}
// what to show with the result: reminders (re-rolls and the like), and what ticked talents mean now that the dice are in
function talentResult(m, ok, diff) {
  const lines = m.after
    .filter(a => (!a.on || (a.on === "ok") === ok) && !(a.bonus === "diff" && !diff))
    .map(a => (a.bonus ? a.text + (a.bonus === "diff" ? diff : a.bonus) + " bonus Momentum, to spend now (it can't be saved)." : a.text));
  if (m.auto) lines.unshift("Includes " + m.auto + (m.auto === 1 ? " automatic success" : " automatic successes") + " from talents.");
  return lines.length ? html`<div class="talOut"><p class="sub">Talents</p>${lines.map(t => html`<p>${t}</p>`)}</div>` : "";
}
