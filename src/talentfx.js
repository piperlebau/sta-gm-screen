// ---- talent reminders in the roll dialogs (GM page and phone). Shared, page-agnostic apart from the panel helpers at the end.
// The roller's talents (c.special) that can bear on this roll are listed; ones that change numbers get a checkbox and the
// dialog does the maths, the rest are reminders. The app never decides that a talent applies: the GM or player ticks it.
// Own-words summaries of Core pp. 149 to 165, checked against the book on 2026-11-26 by an independent agent; each page is in data/talents.json.
// Entry: n (talent name without its bracketed choice), t(ctx, x) (false hides it for this roll; x = the bracketed choice,
// "" when the sheet doesn't say), w(ctx, x) (the situation it needs, "" when the app can tell it fits), s (what it does),
// and fx (what ticking it changes; no fx = a reminder):
//   free: bonus dice that cost nothing (they still count toward the 3 that can be bought), drop: dice removed before rolling,
//   auto: automatic successes, range: complication range added, diff: Difficulty change, floor: the lowest it can take it to,
//   pick: the player picks 1 to pick (diff, range, bonus, cost of "pick" use the number; range "cut" = the Difficulty taken off),
//   cost: Momentum (paid like bought dice),
//   threat: Threat added, bonus: bonus Momentum on a success ("diff" = the Difficulty), crit: dice at or under twice the
//   department score 2, shipCrit: the same for the ship's die, one: one die is set to 1 before rolling, deadlyFree: a Deadly
//   attack adds no Threat, stress: Stress taken afterwards equal to the original Difficulty. on: ticked to start with (for
//   talents that always apply when they fit). res: a reminder shown with the result only on a success ("ok") or a failure.
//   re: a re-roll the talent allows (1 die, "any" number, or the whole "pool"): the phone offers it as a button after rolling.
const DEPT_RE = x => new RegExp("^" + x + "$", "i");
const talIs = (x, v) => !x || x === "X" || DEPT_RE(x).test(v); // the bracketed choice is unknown, or matches
const TALENT_FX = [
  // general (pp. 149 to 150)
  {n: "Back-Up Plans", s: "If the task fails, add 1 Momentum to the group pool (an ally failing while you are here counts too).", t: c => c.crew, res: "fail"},
  {n: "Bold", re: 1, t: (c, x) => c.buyT && talIs(x, c.dept), w: (c, x) => (x && x !== "X" ? "" : "If this is your chosen department"), s: "You bought dice by adding Threat: re-roll one d20."},
  {n: "Cautious", re: 1, t: (c, x) => c.buyM && talIs(x, c.dept), w: (c, x) => (x && x !== "X" ? "" : "If this is your chosen department"), s: "You bought dice with Momentum: re-roll one d20."},
  {n: "Constantly Watching", re: 1, w: () => "Locating a hidden enemy or danger", s: "Re-roll one d20."},
  {n: "Extra Effort", s: "1 Difficulty lower (not below 0). Afterwards, take Stress equal to the original Difficulty.", fx: {diff: -1, floor: 0, stress: 1}},
  {n: "Indefatigable", w: () => "Retrying a task that failed earlier this scene", s: "1 Difficulty lower on the retry, and on each later retry.", fx: {diff: -1, floor: 0}},
  {n: "No Pain, No Gain", t: c => c.attr === "daring" && c.crew, s: "If it fails and isn't an opposed task, you may Succeed at Cost.", res: "fail"},
  {n: "Self-Reliant", t: c => !c.buy, s: "On a success with no bought dice: bonus Momentum equal to the Difficulty, to spend now.", fx: {bonus: "diff"}, on: 1},
  {n: "Technical Expertise", re: 1, t: c => c.shipSys === "computers" || c.shipSys === "sensors", s: "The ship's Computers or Sensors assist: re-roll one of your d20s or the ship's die."},
  // species (pp. 151 to 154) and augments (p. 155)
  {n: "The Ushaan", re: "any", t: c => c.atk === "melee" && c.buyT, s: "A melee attack with dice bought by adding Threat: re-roll any number of dice."},
  {n: "Warrior's Spirit", re: "pool", t: c => c.atk === "melee" && c.buyT, s: "A melee attack with dice bought by adding Threat: re-roll the whole pool."},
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
  {n: "Pheromones", w: () => "Persuading or commanding males of a species your pheromones affect", s: "2 bonus Momentum on a success, to spend now. (With females of those species, complication range +1 instead.)", fx: {bonus: 2}},
  {n: "Wary", re: 1, w: () => "Watching for an enemy or hazard", s: "Re-roll one d20."},
  {n: "Asking the Right Questions", re: 1, w: () => "A task tied to Obtain Information answers from this scene", s: "Re-roll one d20."},
  {n: "Former Initiate", re: "pool", t: c => c.po && (c.attr === "control" || c.attr === "reason"), s: "Determination set a die to 1: after rolling, re-roll the whole pool too."},
  {n: "Augmented Ability", t: (c, x) => talIs(x, c.attr), w: (c, x) => (x && x !== "X" ? "" : "If this is the augmented attribute"), s: "1 automatic success; complication range +2.", fx: {auto: 1, range: 2}, on: 1},
  {n: "Calm and Logical", w: () => "A mood or emotional trait would affect the task", s: "Take 1 Stress to ignore that trait for this task: set it to No effect above."},
  {n: "Neural Interface", re: 1, w: () => "Linked to the computer the task uses", s: "Re-roll one d20."},
  {n: "Sensory Replacement", re: 1, w: () => "Finding something hidden, or a detail your artificial sense picks up", s: "Re-roll one d20."},
  // Command (pp. 156 to 157)
  {n: "Bargain", re: 1, w: () => "Persuading someone you made a Negotiation offer to", s: "Re-roll one d20."},
  {n: "Cold Reading", w: () => "Social conflict", s: "On a success: 1 bonus Momentum for Obtain Information about someone involved.", res: "ok"},
  {n: "Defuse the Tension", w: () => "Persuading someone not to turn to violence", s: "The first die you buy is free.", fx: {free: 1}},
  // Conn (pp. 158 to 159)
  {n: "Hands-On Pilot", t: c => !!c.shipSys, w: () => "Warp, Evasive Action or Attack Pattern", s: "The ship's die scores 2 at up to double its department.", fx: {shipCrit: 1}},
  {n: "Pathfinder", w: () => "Plotting a course through unknown territory", s: "1 to 3 Difficulty lower (not below 1); complication range up 1 for each point taken off.", fx: {diff: "pick", range: "cut", pick: 3, floor: 1, pickLabel: "Difficulty lower by"}},
  {n: "Precision Maneuvering", re: 1, w: () => "Careful maneuvering, or a risk of collision", s: "Re-roll one d20."},
  {n: "Push the Limits", t: c => c.dept === "conn", w: () => "The environment or engine damage made it harder", s: "Add 1 Threat to ignore that increase.", fx: {diff: "pick", pick: 3, floor: 0, threat: 1, pickLabel: "increase ignored"}},
  {n: "Spacewalk", w: () => "Low or zero gravity made it harder", s: "Ignore that increase.", fx: {diff: "pick", pick: 3, floor: 0, pickLabel: "increase ignored"}},
  {n: "Visit Every Star", w: () => "A navigation task", s: "1 bonus Momentum on a success, to spend now.", fx: {bonus: 1}},
  {n: "Starship Expert", t: c => c.dept === "conn", w: () => "Identifying or understanding a type of starship", s: "On a success: 1 bonus Momentum for Obtain Information or a weakness trait.", res: "ok"},
  {n: "Zero-G Combat", t: c => !!c.atk, w: () => "In zero or micro gravity", s: "Use the higher of Conn or Security, and ignore gravity's Difficulty increase."},
  // Engineering (pp. 159 to 161)
  {n: "I Know My Ship", w: () => "Tracking down a technical fault on your ship", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Jury-Rig", t: c => c.dept === "engineering", w: () => "A repair (once per device; repairing it again later is +1 Difficulty)", s: "2 Difficulty lower (not below 0). It lasts one scene, 1 Momentum for each scene more.", fx: {diff: -2, floor: 0}},
  {n: "Maintenance Specialist", t: c => c.dept === "engineering", s: "Ignore the first complication on the task."},
  {n: "Meticulous", w: () => "A timed challenge or extended task", s: "Before rolling, one die counts as a 1. The task takes one interval longer.", fx: {one: 1}},
  {n: "Past the Redline", w: c => (c.shipSys ? "" : "Using advanced technology"), s: "Raise the complication range by 1 to 3; on a success, that much bonus Momentum, to spend now.", fx: {range: "pick", bonus: "pick", pick: 3, pickLabel: "range raised by"}},
  {n: "Percussive Maintenance", t: c => c.dept === "engineering" && c.attr === "daring", w: () => "Control + Engineering, done with Daring instead", s: "Add 1 Threat. On a success, cut one interval without spending Momentum.", fx: {threat: 1}},
  {n: "Procedural Compliance", t: c => c.dept === "engineering", s: "Remove one d20 before rolling for 1 automatic success.", fx: {drop: 1, auto: 1}},
  {n: "Transporter Chief", w: () => "Operating, fixing or altering a transporter", s: "Add 2 Threat: 2 Difficulty lower (not below 0).", fx: {threat: 2, diff: -2, floor: 0}},
  // Security (pp. 161 to 162)
  {n: "Precision Targeting", re: 1, t: c => c.shipAtk && c.aimed, s: "A starship attack at a chosen system: re-roll one d20."},
  {n: "Lead Investigator", re: 1, w: () => "Finding or analysing evidence of a crime", s: "Re-roll one d20."},
  // Science (pp. 162 to 164)
  {n: "Expedition Expert", re: 1, w: () => "You prepared for this away mission (2 Momentum), and the task is crossing terrain or avoiding a hazard", s: "Re-roll one d20 (the team has re-rolls up to your Science in all)."},
  {n: "Applied Research", w: () => "Once a scene: a task tied to Obtain Information from this scene", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Computer Expertise", w: () => "Programming or studying a computer system", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Dedicated Focus", t: (c, x) => c.focus && (!c.focusName || talIs(x, c.focusName)), w: (c, x) => (x && x !== "X" && c.focusName ? "" : "If the focus that applies is your chosen one"), s: "Dice at or under twice the department score 2.", fx: {crit: 1}},
  {n: "Did the Reading", s: "Spend 1 Momentum to use Science instead and count a focus (1 more for each later use this scene)."},
  {n: "Testing a Theory", t: c => c.dept === "engineering" || c.dept === "science", w: () => "You succeeded at a task in this field earlier this adventure", s: "The first die you buy is free. (On a task tied to a hypothesis trait you made, you may re-roll one d20 instead.)", fx: {free: 1}},
  {n: "Theory into Practice", t: c => c.dept === "engineering" || c.dept === "science", w: () => "Using Testing a Theory's free die, or your hypothesis trait", s: "2 bonus Momentum on a success, to spend now.", fx: {bonus: 2}},
  {n: "Learn from Failure", t: c => c.dept === "science", s: "If it fails: 3 Threat, 1 less for each success rolled, creates a trait for what you learned.", res: "fail"},
  {n: "Walking Encyclopedia", s: "Once a session, 2 Momentum: a new focus for the session (its tasks are complication range +1)."},
  // Medicine (pp. 164 to 165)
  {n: "Combat Medic", t: c => c.dept === "medicine", w: () => "In combat", s: "Ignore one trait that makes it harder: set it to No effect above."},
  {n: "Cutting-Edge Medicine", t: c => c.dept === "medicine" && c.diff >= 3, s: "Up to 3 Momentum: that much Difficulty lower (not below 1); complication range up by the same.", fx: {cost: "pick", diff: "pick", range: "pick", pick: 3, floor: 1, pickLabel: "Momentum spent"}},
  {n: "Cyberneticist", w: () => "Working on, fitting or removing a patient's cybernetics", s: "The first die you buy is free.", fx: {free: 1}},
  {n: "Field Medicine", t: c => c.dept === "medicine", s: "Ignore Difficulty or complication range added for lacking the right tools."},
  {n: "First Response", t: c => c.dept === "medicine", w: () => "First Aid in combat", s: "The first die you buy is free. You may always Succeed at Cost: each complication then makes healing that Injury 1 harder later.", fx: {free: 1}},
  {n: "Practice Makes Perfect", t: c => c.dept === "medicine", w: () => "The same kind of injury or illness you treated this scene", s: "1 Difficulty lower.", fx: {diff: -1, floor: 0}},
  {n: "Psychoanalyst", t: c => c.dept === "medicine", w: () => "Social conflict", s: "Raise the complication range by 1 to 3: one Obtain Information question for each.", fx: {range: "pick", pick: 3, pickLabel: "range raised by"}},
  {n: "Quick Study", w: () => "Something unfamiliar: a practice, technique, procedure or species", s: "Ignore Difficulty or complication range added for being unfamiliar."},
  {n: "Diagnostic Expertise", t: c => c.dept === "medicine", w: () => "Diagnosing a medical problem", s: "On a success: one Obtain Information question for each die bought with Momentum.", res: "ok"}
];
const talKey = s =>
  String(s || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]/g, "");
const TALENT_BY = Object.fromEntries(TALENT_FX.map(e => [talKey(e.n), e]));
// the talents of c that bear on a roll with context ctx: [{key, name, x, e, w}]. ctx = {crew, attr, dept, focus, focusName,
// diff, buy, buyT, buyM, shipSys, shipAtk, aimed, atk ("melee" | "ranged" | ""), deadly, po}
function talentRows(c, ctx) {
  const seen = new Set();
  return list(c && c.special)
    .map(sp => {
      const name = String(sp.name || ""),
        e = TALENT_BY[talKey(name)],
        m = name.match(/\(([^)]*)\)/),
        x = m ? m[1].trim() : "";
      if (!e || seen.has(e.n) || (e.t && !e.t(ctx, x))) return null;
      seen.add(e.n);
      return {key: talKey(e.n), name, x, e, w: e.w ? e.w(ctx, x) : ""};
    })
    .filter(Boolean);
}
// what the ticked rows change. st = {key: {on, pick}}; base = the Difficulty before talents (traits and Fatigued included)
function talentMods(rows, st, base) {
  const m = {free: 0, drop: 0, auto: 0, range: 0, cost: 0, threat: 0, crit: false, shipCrit: false, one: false, deadlyFree: false, bonus: 0, stress: 0, diff: base, used: [], after: [], re: []};
  rows.forEach(r => {
    const f = r.e.fx;
    if (!f) {
      m.after.push({on: r.e.res || "", text: r.name + ": " + (r.w ? r.w + ". " : "") + r.e.s});
      if (r.e.re) m.re.push({name: r.name, n: r.e.re});
      return;
    }
    const o = st[r.key] || {},
      on = o.on ?? (!!r.e.on && !r.w); // ticked to start with only when the app can tell it fits
    if (!on) return;
    const p = clamp(+o.pick || 1, 1, f.pick || 1),
      v = k => (f[k] === "pick" ? p : f[k] || 0);
    m.used.push(r.name);
    m.free = Math.min(1, m.free + v("free")); // every such talent frees the same first bought die
    m.drop += v("drop");
    m.auto += v("auto");
    if (f.range !== "cut") m.range += v("range");
    m.cost += v("cost");
    m.threat += v("threat");
    m.crit = m.crit || !!f.crit;
    m.shipCrit = m.shipCrit || !!f.shipCrit;
    m.one = m.one || !!f.one;
    m.deadlyFree = m.deadlyFree || !!f.deadlyFree;
    if (f.diff) {
      const d = f.diff === "pick" ? -p : f.diff,
        fl = f.floor || 0;
      const was = m.diff;
      m.diff = Math.max(Math.min(m.diff, fl), m.diff + d);
      if (f.range === "cut") m.range += was - m.diff; // Pathfinder: range up only by the points taken off
    }
    if (f.stress) m.stress = Math.max(m.stress, base);
    if (f.bonus) m.after.push({on: "ok", text: r.name + ": ", bonus: f.bonus === "diff" ? "diff" : v("bonus")});
    if (f.stress) m.after.push({on: "", text: r.name + ": take " + base + " Stress."});
  });
  return m;
}
// the panel's markup: checkboxes for talents that change numbers, plain lines for reminders
function talentPanel(rows, st) {
  if (!rows.length) return "";
  return html`<div class="talBox"><p class="sub">Talents that may apply. Tick one to use it: the numbers update.</p>${rows.map(r => {
    const f = r.e.fx,
      o = st[r.key] || {},
      lead = html`<b>${r.name}</b> ${r.w ? html`<span class="talW">${r.w}:</span> ` : ""}${r.e.s}`;
    if (!f) return html`<p class="talR">${lead}</p>`;
    const on = o.on ?? (!!r.e.on && !r.w),
      pk = f.pick
        ? html` <select data-tp="${r.key}" aria-label="${r.name}: ${f.pickLabel || "how many"}">${[1, 2, 3]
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
  const sig = rows.map(r => r.key + ":" + r.w).join("|");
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
