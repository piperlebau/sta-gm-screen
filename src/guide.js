// ---- Help on the GM screen: injuries, ship damage and extended tasks explained step by step, beside the normal controls
// Help (the top bar, per device) shows the step-by-step instructions beside the normal controls
const guideOn = () => gmHelp;
function guideHit(c) {
  const sevIn = num("hSev", 3),
    p = pierced() ? 0 : protOf(c, hitStun()) + coverProt(),
    from = linkOf(c, state.chars) ? "from " + payOrderWords(c) : c.poolFirst ? "from the pool first, then Personal Threat (" + (c.pthreat || 0) + ")" : "from Personal Threat (" + (c.pthreat || 0) + ") first, then the pool",
    // p. 346: the pool, Personal Threat or both in any mix; the card's Pool first switch sets the order. An ally adds it (p. 347)
    pay = c.ally ? "adding Threat equal to the severity, as an ally, or paying from Personal Threat (" + (c.pthreat || 0) + ")" : "spending Threat equal to the severity, " + from;
  const who =
    c.kind === "minor" || (c.kind === "support" && !c.stressMax)
      ? c.name + " cannot avoid Injuries."
      : uncontrolled(c)
        ? c.name + " is uncontrolled (no player is playing them this scene), so they cannot avoid Injuries."
        : isCrew(c) && c.stress >= c.stressMax
          ? c.name + " is Fatigued, so they cannot avoid it with Stress."
        : isCrew(c)
          ? c.name +
            " can avoid it by marking Stress equal to the severity (Stress now " +
            c.stress +
            " of " +
            c.stressMax +
            "). If that would go past " +
            c.stressMax +
            ", fill the track and take a complication instead."
          : c.kind === "notable"
            ? c.name + " can avoid it once per scene by " + pay + "." + (c.avoided ? " They have already avoided one this scene." : "")
            : usesThreat(c)
              ? c.name + " can avoid it by " + pay + "."
              : c.name + " takes the Injury.";
  const n = list(c.injuries).filter(j => j.sev).length + 1;
  return guideList(
    [
      ["sev", "Severity: " + sevIn + (p ? ", less Protection " + p + " (never below 1)." : pierced() ? " (Piercing: Protection does not count)." : ".")],
      ["avoid", who],
      ["lands", injuryDefeats(c, n)
        ? "If it is not avoided, the " + $("#hType").value + " Injury lands and " + c.name + " is Defeated."
        : "If it is not avoided, the Injury lands. " + c.name + " is Massive: Defeated only by the third Injury. This would be Injury " + n + "."]
    ],
    "" // the dialog has its own page reference (DESIGN.md rule 4): Core pp. 277, 292, 346, 347, 145 and 368
  );
}
function guideShip(c) {
  const half = c.shieldsMax / 2,
    quarter = c.shieldsMax / 4,
    sysDead = Math.ceil(c.scale / 2);
  return guideList(
    [
      ["dmg", "Damage: " +
        num("sdDmg", 1) +
        ", less Resistance " +
        c.resistance +
        (num("sdRes", 0) ? " plus " + num("sdRes", 0) : "") +
        ($("#sdPierce").checked ? " (Piercing: skip this)" : "") +
        ", never below 1."],
      ["shields", "Shields are " +
        c.shields +
        " of " +
        c.shieldsMax +
        ". Subtract the damage." +
        (c.shields === 0 ? " They are already down, so this is a breach instead." : "")],
      ["shaken", "Dropping below " +
        half +
        " (half) makes the ship Shaken. Dropping below " +
        quarter +
        " (a quarter) is Shaken again, or a breach if this hit already Shook it. Reaching 0 is a breach."],
      ["shaken2", c.side === "gm"
        ? "Shaken NPC ships brace for impact: no major action on their next turn."
        : "Shaken: the captain, or the highest-ranking character aboard, picks one of these, or rolls 1d20 for it (re-rolling 19 and 20). 1 to 6: brace for impact. 7 to 12: Reserve Power is lost and the next Regain Power task is +1 Difficulty. 13 to 18: the ship takes a complication."],
      ["breach", "Breach: roll 1d20 for the system. 1 Communications, 2 Computers, 3 to 6 Engines, 7 to 9 Sensors, 10 to 17 Structure, 18 to 20 Weapons."],
      ["destroyed", "A system with " + sysDead + " or more breaches is destroyed. More than " + c.scale + " breaches in total is critical damage."],
      ["self", "Change the shields yourself with the buttons on the ship's card."]
    ],
    "Core pp. 307 to 311."
  );
}
function guideTrack(t) {
  return guideList(
    isC(t)
      ? [
          "Impact is " + t.impact + ", less Resistance " + t.res + ", never below 1.",
          "Add 1 for each Threat spent to worsen it, at most 3.",
          "Fill that many boxes with +."
        ]
      : [
          "Impact is the department rating used (or the ship's, if it assisted and they prefer it), less Resistance " + t.res + ", never below 1.",
          "Add 1 for each 2 Momentum spent on extra progress. Take away 1 for each complication used against it.",
          "Fill that many boxes with +." + (t.bt ? " Reaching a marked box is a breakthrough: decide what changes." : "")
        ],
    isC(t) ? "Core pp. 271 to 272 and 331." : "Core pp. 271 to 272."
  );
}

// ---- First session walkthrough (D6): shown while Guide is on, until every step is done. Each step has a button that
// does it, and Show me points at the control. Steps tick themselves off from what is in the campaign.
function walkSteps() {
  const pcs = state.chars.filter(c => c.kind === "pc" && !c.practice),
    sc = cur(),
    n = startingThreat(pcs.filter(c => c.sceneId === sc.id).length || pcs.length),
    gd = state.guideDone || {};
  return [
    local && {
      id: "join",
      title: "Let the players join",
      text: "Show the join code. Each player scans it with their phone.",
      done: !!(local.players || pcs.length || gd.join),
      act: ["Show the join code", () => ((gd.join = true), $("#joinBtn").click())],
      show: "#joinBtn"
    },
    {
      id: "pcs",
      title: "Players make characters",
      text: local ? "They build one on their phone and send it; it arrives in Incoming for you to add." : "Add each player's character to the roster.",
      done: pcs.length > 0,
      act: ["Add a character yourself", () => $("#addChar").click()],
      show: local ? "#needBtn" : "#addChar"
    },
    {
      id: "threat",
      title: "Set starting Threat",
      text: "2 for each player character" + (pcs.length ? ": " + n + " for this table" : "") + ". Core p. 264.",
      done: state.threat > 0 || !!gd.threat,
      act: pcs.length ? ["Set Threat to " + n, () => ((state.threat = n), (gd.threat = true), pools())] : null,
      show: "#tInfo"
    },
    {
      id: "scene",
      title: "Name the scene, add a trait",
      text: 'Where are we, and what is in the way? "Darkness" makes seeing harder.',
      done: !!(sc.name && sc.traits.length),
      act: ["Go to the scene", () => (setView("scene"), $("#sceneName").focus())],
      show: "#sceneName"
    },
    {
      id: "roll",
      title: "Ask for a roll",
      text: local ? "Tap Ask to roll on a character's card: their phone fills itself in." : "Tap Roll and pick who is rolling.",
      done: (state.log || []).some(x => / rolled /.test(x.text)) || !!gd.roll,
      act: ["Roll", () => ((gd.roll = true), $("#rollBtn").click())],
      show: local && pcs.length ? "#roster .whoName" : "#rollBtn"
    },
    {
      id: "npc",
      title: "Bring in trouble",
      text: "Add an NPC from the NPC list, then use Attack on its card.",
      done: state.chars.some(c => !isCrew(c) && !isShip(c)),
      act: ["Open the NPC list", () => openNpcPicker()],
      show: '#rail [data-s="npcs"]'
    },
    {
      id: "end",
      title: "End the scene",
      text: "It wraps this scene up and starts the next one.",
      done: !!gd.ended,
      act: ["End scene", () => endSceneDlg()],
      show: "#newScene"
    }
  ].filter(Boolean);
}
function renderWalk() {
  const p = $("#walk");
  if (!p) return;
  const steps = walkSteps(),
    left = steps.filter(s => !s.done).length,
    on = gmHelp && left > 0 && !(state.guideDone || {}).hidden;
  p.hidden = !on;
  // the walkthrough is the Start here view; its rail button shows while there are steps left
  $("#startBtn").hidden = !on;
  if (!on) {
    if (view === "start") setView("scene");
    return;
  }
  const first = steps.findIndex(s => !s.done);
  $("#walkList").innerHTML = steps
    .map(
      (s, i) => html`<div class="wStep${s.done ? " done" : ""}${i === first ? " now" : ""}"><span class="wNum" aria-hidden="true">${s.done ? "✓" : String(i + 1)}</span>
        <div><p class="wTitle">${s.title}${s.done ? html`<span class="sr">: done</span>` : ""}</p>${s.done ? "" : html`<p class="sub">${s.text}</p>
        <div class="cardBtns">${s.act ? html`<button type="button" class="btn pri" data-walk="do" data-i="${i}">${s.act[0]}</button>` : ""}<button type="button" class="btn" data-walk="show" data-i="${i}">Show me</button></div>`}</div></div>`
    )
    .join("");
}
$("#walkList").addEventListener("click", ev => {
  const b = ev.target.closest("[data-walk]");
  if (!b) return;
  const s = walkSteps()[+b.dataset.i];
  if (!s) return;
  if (b.dataset.walk === "show") return showMe(s.show, s.text, b.closest(".wStep"));
  state.guideDone = state.guideDone || {};
  s.act[1]();
  state.guideDone = Object.assign({}, state.guideDone);
  save();
  renderWalk();
});
$("#walkHide").onclick = () => {
  state.guideDone = Object.assign({}, state.guideDone, {hidden: true});
  save();
  renderWalk();
};
// Show me: the control gets a bright ring and a short note beside it, until the next tap
function showMe(sel, text, fallback) {
  let el = document.querySelector(sel);
  // a control in another view: switch to that view first (Start here is a view of its own)
  const v = el && el.closest(".view, #content");
  if (v && v.hidden) setView(Object.keys(VIEWS).find(k => $(VIEWS[k]) === v));
  if (!el || !el.getClientRects().length) el = fallback; // the control isn't on screen yet (say, nothing waiting in Incoming)
  document.querySelectorAll(".showMe").forEach(x => x.classList.remove("showMe"));
  const old = $("#showNote");
  if (old) old.remove();
  if (!el) return;
  el.scrollIntoView({block: "nearest"});
  el.classList.add("showMe");
  const r = el.getBoundingClientRect(),
    n = document.createElement("div");
  n.id = "showNote";
  n.setAttribute("role", "status");
  n.textContent = text;
  n.style.top = Math.min(innerHeight - 90, r.bottom + 10) + "px";
  n.style.left = Math.max(12, Math.min(innerWidth - 332, r.left)) + "px";
  document.body.appendChild(n);
  setTimeout(
    () =>
      document.addEventListener(
        "click",
        () => {
          el.classList.remove("showMe");
          n.remove();
        },
        {once: true}
      ),
    0
  );
}
