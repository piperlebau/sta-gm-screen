// ---- the glossary, shared by the GM screen and the phone: weapon qualities (shown on ship sheets and in the Fire dialog)
// and the tap-to-explain words in phone notes and ship tags. Short summaries in our own words, with the page for the full rule.
const QUALITY = {
  Area: "Hit more ships in the same zone: 1 Momentum for each extra target. The attack may Succeed at Cost.",
  Calibration: "Needs a Prepare minor action earlier in the same turn before it can fire.",
  Cumbersome: "+1 Difficulty. A Cumbersome torpedo cannot be fired as a salvo.",
  Dampening: "A hit drains the target's Reserve Power.",
  Depleting: "Never makes the target shaken, but extra damage costs only 1 Momentum a point.",
  Devastating: "Breaches from this weapon are +1 Difficulty to repair.",
  Hidden: "Concealed from scans; finding it is a scan at the listed Difficulty.",
  "High Yield": "If the hit breaches a system, the attacker picks: one more breach, or +1 Potency on a breach it caused.",
  Intense: "Extra damage costs only 1 Momentum a point.",
  Jamming: "Until the round ends, the target's tasks assisted by Comms or Sensors are +1 Difficulty.",
  Persistent: "Spend 1 to 3 Momentum: for that many rounds, the target takes half the weapon's damage (rounded up) again at the end of each round.",
  Piercing: "The weapon ignores the target's Resistance.",
  Slowing: "Until the round ends, the target's crew can't Keep the Initiative.",
  Spread: "Devastating Attack costs 1 Momentum instead of 2, and can be bought more than once.",
  Versatile: "A hit gains that much bonus Momentum, which cannot be saved."
};
// [key, pattern (non-capturing groups only), title, explanation, page]
const TERMS = [
  // tracker words (Core pp. 271, 272, 331): never matched in free text ((?!) can't match), only tapped on tracker cards
  [
    "extended",
    /(?!)/,
    "Extended task",
    "A job too big for one roll, done under pressure. Each success fills boxes on its track, and it is done when the track is full",
    "Core p. 271"
  ],
  [
    "consequence",
    /(?!)/,
    "Extended consequence",
    "The reverse: a danger that fills up as things go wrong, with setbacks instead of breakthroughs. When it is full, the bad thing happens",
    "Core pp. 271 and 331"
  ],
  ["tdiff", /(?!)/, "Difficulty", "How many successes each roll at this job needs. Traits in the scene can change it", "Core p. 271"],
  ["tres", /(?!)/, "Resistance", "How stubborn the job is: each successful roll fills this many fewer boxes, but always at least 1", "Core p. 271"],
  [
    "impact",
    /(?!)/,
    "Impact",
    "How many boxes a success fills: the department rating used (or the ship's, if it assisted), less Resistance, plus 1 for every 2 Momentum; each complication may take 1 away. On a consequence, the boxes each trigger fills",
    "Core p. 271"
  ],
  [
    "breakthrough",
    /(?!)/,
    "Breakthrough",
    "A marked box, halfway and three-quarters along. Filling it changes the situation: better, worse or just different, as the GM decides",
    "Core p. 272"
  ],
  ["setback", /(?!)/, "Setback", "A marked box on a consequence. Reaching it makes things worse in a way the GM decides", "Core p. 331"],
  [
    "casualty",
    /\bcasualties and minor damage\b/,
    "Casualties and minor damage",
    "One shaken result: the ship takes a complication, a problem the GM describes, like a fire on deck 5.",
    "Core p. 308"
  ],
  [
    "brace",
    /\bbrace for impact\b|\bbraced\b/,
    "Brace for impact",
    "One shaken result: the next turn taken aboard the ship has no major action.",
    "Core p. 308"
  ],
  [
    "power",
    /\blosing power\b/,
    "Losing power",
    "One shaken result: the ship loses its Reserve Power, and the next Regain Power task is 1 harder.",
    "Core p. 308"
  ],
  [
    "critical",
    /\bcritical damage\b/,
    "Critical damage",
    "More breaches than the ship's Scale. The ship can't act, and one more breach destroys it. The GM may rule an NPC vessel destroyed at once.",
    "Core p. 311"
  ],
  [
    "reserve",
    /\breserve power\b/,
    "Reserve Power",
    "Spare power the ship starts each scene with. Reroute Power, Regenerate Shields and Warp use it up; the Regain Power action gets it back. NPC ships have none, but count as having it to go to warp (Core p. 296; Technical Manual p. 19).",
    "Core p. 185"
  ],
  ["regain", /\bregain power\b/, "Regain Power", "A major action that gets the ship's Reserve Power back.", "Core p. 303"],
  [
    "shaken",
    /\bshaken\b/,
    "Shaken",
    "Minor damage. It happens when the shields drop below half, and again below a quarter; if one hit does both, the second is a breach instead. The captain, or the highest-ranking character aboard, picks or rolls one result: Brace for impact, Losing power, or Casualties and minor damage. NPC ships always pick Brace for impact. A Depleting weapon never makes a ship shaken.",
    "Core pp. 308 to 309"
  ],
  [
    "shields",
    /\bshields\b/,
    "Shields",
    "The ship's deflectors. Damage comes off them first. Below half and below a quarter the ship is shaken (if one hit does both, the second is a breach instead); a hit that takes them to 0 also causes a breach, and so does every hit after that. A new scene starts them at maximum again.",
    "Core pp. 306 to 309"
  ],
  [
    "resistance",
    /\bresistance\b/,
    "Resistance",
    "Hull strength. It comes off every hit's damage, but a hit always does at least 1.",
    "Core p. 309"
  ],
  [
    "breach",
    /\bbreach(?:es)?\b/,
    "Breach",
    "Serious damage to one system. It makes tasks with that system harder, or impossible. A system with breaches equal to or more than half the ship's Scale is destroyed.",
    "Core pp. 309 to 311"
  ],
  [
    "destroyed",
    /\bdestroyed\b/,
    "Destroyed",
    "A destroyed system can't help: any task it would assist fails. A destroyed ship is out of the fight.",
    "Core p. 311"
  ],
  ["piercing", /\bpiercing\b/, "Piercing", QUALITY["Piercing"], "Core p. 227"],
  ["persistent", /\bpersistent\b/, "Persistent", QUALITY["Persistent"], "Core p. 227"],
  [
    "devastating",
    /\bdevastating(?: attack)?\b/,
    "Devastating",
    "A Devastating Attack (a Momentum spend) hits a second system for half the damage. " + QUALITY["Devastating"],
    "Core pp. 227 and 307"
  ],
  ["highyield", /\bhigh yield\b/, "High Yield", QUALITY["High Yield"], "Core p. 227"],
  ["depleting", /\bdepleting\b/, "Depleting", QUALITY["Depleting"], "Core p. 227"],
  ["dampening", /\bdampening\b/, "Dampening", QUALITY["Dampening"], "Core p. 227"],
  ["jamming", /\bjamming\b/, "Jamming", QUALITY["Jamming"], "Core p. 227"],
  ["slowing", /\bslowing\b/, "Slowing", QUALITY["Slowing"], "Core p. 227"],
  [
    "complication",
    /\bcomplications?\b/,
    "Complication",
    "A problem from a roll of 20 (or another number in the complication range). The GM turns it into trouble, such as a new trait, unless it is bought off: a player character adds 2 Threat (p. 258); for an NPC, the GM spends 2 Threat (p. 326).",
    "Core pp. 258 to 259"
  ],
  [
    "stress",
    /\bstress\b/,
    "Stress",
    "Strain your character can take. Marking Stress equal to a hit's severity lets you avoid an Injury.",
    "Core pp. 290 to 292"
  ],
  ["injury", /\binjur(?:y|ies)\b/, "Injury", "A wound. Taking one leaves your character Defeated.", "Core pp. 290 to 292"],
  ["defeated", /\bdefeated\b/, "Defeated", "Down and unable to act for the rest of the scene, unless someone revives you.", "Core p. 292"],
  [
    "deadly",
    /\bdeadly\b/,
    "Deadly",
    "An attack meant to kill. Defeated with a Deadly injury, your character dies at the end of the scene unless someone treats them.",
    "Core p. 292"
  ],
  [
    "stun",
    /\bstun(?:ned)?\b/,
    "Stun",
    "An attack meant to knock out. The injury fades soon after your character is no longer Defeated.",
    "Core p. 292"
  ]
];
const TERM_RE = new RegExp(TERMS.map(t => "(" + t[1].source + ")").join("|"), "gi");
// escape the text, then turn the first use of each known word into a button
function termify(text) {
  const used = new Set();
  return esc(text).replace(TERM_RE, (m, ...g) => {
    const i = g.findIndex((x, k) => k < TERMS.length && x !== undefined);
    if (i < 0) return m;
    const key = TERMS[i][0];
    if (used.has(key)) return m;
    used.add(key);
    return html`<button type="button" class="term" data-term="${raw(key)}">${raw(m)}</button>`;
  });
}
function termTip(key) {
  const t = TERMS.find(x => x[0] === key);
  return t ? html`<b>${t[2]}.</b> ${t[3]} <span class="sub">${t[4]}.</span>` : "";
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-term]");
  if (!b) return;
  const box = b.closest("[data-tips]"),
    tip = box && box.querySelector(".termTip");
  if (!tip) return;
  const same = !tip.hidden && tip.dataset.key === b.dataset.term;
  tip.hidden = same;
  tip.dataset.key = same ? "" : b.dataset.term;
  tip.innerHTML = same ? "" : termTip(b.dataset.term);
  box.querySelectorAll("[data-term]").forEach(x => x.setAttribute("aria-expanded", String(!same && x === b)));
});
