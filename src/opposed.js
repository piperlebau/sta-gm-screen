// ---- opposed tasks in the GM roller (Core pp. 256 to 258): someone resists, like a guard searching for someone sneaking
// past. The reactive side rolls first and its successes set the Difficulty (rules.js oppSet); then the roller rolls as usual.
// If the roll fails, the reactive side gains 1 Momentum per success short (oppGain). Attacks have their own opposed flow
// (attack.js, shipfire.js), so this part hides for them. What the reactive side rolled lives in dlg.opp (rule 9).
const oppTie = () => !!($("#rOTie") && $("#rOTie").checked);
const oppOn = () => !!($("#rOpp") && $("#rOpp").checked && !$("#rOppBox").hidden);
// where the part sits: the roller, or Call for a roll (push.js callRoll sets dlg.oppAt: its Difficulty field, who is asked)
// (openDlg runs the input handler before callRoll can set it, so with no roller on screen this asks nothing of it)
// dlg.oppAt can be left from a Call for a roll that another dialog took over (12-31), so it counts only while its field is there
const oppAt = () => (dlg.oppAt && $("#" + dlg.oppAt.diff) ? dlg.oppAt : null) || ($("#rWho") ? {diff: "rDiff", who: rollWho(), side: rollSide(), roller: true} : {diff: "cDiff", who: null, side: "crew"});
function oppHtml() {
  const opt = arr => html`${arr.map(x => html`<option value="${x}">${cap(x)}</option>`)}`;
  return html`<div id="rOppBox"><label class="chk"><input id="rOpp" type="checkbox"> Someone resists: an opposed task<span class="hint">: they roll first, and their successes set the Difficulty</span></label>
    <div id="rOppW" hidden><label for="rOW">Who resists</label><select id="rOW"></select><div class="two"><span><label for="rOA">Their attribute</label>
    <select id="rOA">${opt(ATTR)}</select></span><span><label for="rOD">Their department</label><select id="rOD">${opt(DEPT)}</select></span></div>
    <div class="two" id="rOTW"><span>${field("rOT", "Their target number", 9, 1, 20)}</span><span>${field("rODv", "Their department rating", 1, 0, 5)}</span></div>
    <label class="chk"><input id="rOF" type="checkbox"> A focus of theirs applies</label><p class="sub" id="rOFL" hidden></p>
    <div class="two"><span>${numStep("rOB", "Extra dice they buy", 0, 0, 3)}</span><span>${numStep("rOC", "Their complication range", 1, 1, 5)}</span></div>
    <label class="chk" id="rOUMW"><input id="rOUM" type="checkbox" checked> They pay with Momentum first, then add Threat</label>
    <div class="two"><span>${numStep("rOM", "Things against them: each 1 less", 0, 0, 5)}</span><span>${numStep("rOP", "In their favour: each 1 more (a lie that worked, evidence accepted)", 0, 0, 5)}</span></div>
    <label class="chk"><input id="rOTie" type="checkbox"> A tie goes to them<span class="hint">: your call. The roller then needs more successes than they scored.</span></label>
    <div class="trkBtns"><button type="button" class="btn" data-op="roll">Roll for them</button></div>
    ${field("rOS", "Their successes (type them in if you rolled real dice)", 0, 0, 9)}<p class="sub" id="rOR" aria-live="polite"></p>
    <p class="cite">Rules: Core pp. 256 to 258.</p></div></div>`;
}
// who can resist: anyone in the scene but the roller and ships; the other side first. Two choices for someone not listed.
function oppWho() {
  return $("#rOW").value.startsWith("other-") ? null : charById($("#rOW").value);
}
const oppSide = () => (oppWho() ? (crewSide(oppWho()) ? "crew" : "gm") : $("#rOW").value === "other-crew" ? "crew" : "gm");
function oppFill(whoChanged) {
  const at = oppAt(),
    c = at.who,
    keep = $("#rOW").value,
    side = at.side,
    all = state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !isShip(x) && x !== c),
    them = all.filter(x => (crewSide(x) ? "crew" : "gm") !== side),
    us = all.filter(x => !them.includes(x)),
    other = side === "crew" ? ["other-gm", "An NPC not in the roster"] : ["other-crew", "Someone on the players' side, not in the roster"],
    same = side === "crew" ? ["other-crew", "Someone on the players' side, not in the roster"] : ["other-gm", "An NPC not in the roster"];
  $("#rOW").innerHTML = html`${them.concat(us).map(x => html`<option value="${x.id}">${x.name}</option>`)}<option value="${other[0]}">${other[1]}</option><option value="${same[0]}">${same[1]}</option>`;
  if ([...$("#rOW").options].some(o => o.value === keep) && !whoChanged) $("#rOW").value = keep;
  oppStats();
}
// the resister's target number and department rating: from the roster (the GM can still change them), or typed in
function oppStats() {
  const T = oppWho(),
    fs = T ? list(T.focuses) : [];
  if (T) {
    $("#rOT").value = ((T.attributes || {})[$("#rOA").value] || 0) + ((T.departments || {})[$("#rOD").value] || 0);
    $("#rODv").value = (T.departments || {})[$("#rOD").value] || 0;
  }
  $("#rOUMW").hidden = oppSide() !== "crew";
  $("#rOFL").hidden = !fs.length;
  $("#rOFL").textContent = fs.length ? "Their focuses: " + fs.join(", ") : "";
}
// called by rollInput: shows the part, keeps the lists right, and puts the Difficulty they set into the roller
function oppInput(id) {
  const box = $("#rOppBox");
  if (!box) return;
  box.hidden = !!(oppAt().roller && roll && (roll.attack || roll.ship));
  $("#rOppW").hidden = !oppOn();
  if (!oppOn()) return;
  // a new resister: the successes typed or rolled were someone else's
  if (id === "rWho" || id === "rOW") {
    $("#rOS").value = 0;
    $("#rOR").textContent = "Roll for them first, or type in their successes.";
    dlg.opp = null;
  }
  if (id === "rOpp" || id === "rWho" || !$("#rOW").options.length) oppFill(id === "rWho");
  if (id === "rOpp" && !dlg.opp) $("#rOR").textContent = "Roll for them first, or type in their successes.";
  else if (["rOW", "rOA", "rOD"].includes(id)) oppStats();
  if (["rOpp", "rOS", "rOM", "rOP", "rOTie", "rWho", "rOW"].includes(id)) $("#" + oppAt().diff).value = oppSet(num("rOS", 0), num("rOM", 0), num("rOP", 0), oppTie());
}
// what rollSetup keeps about the resister, for the result
function oppInfo() {
  if (!oppOn()) return null;
  const T = oppWho(),
    r = dlg.opp && dlg.opp.w === $("#rOW").value ? dlg.opp : null;
  return {
    name: T ? T.name : $("#rOW").value === "other-crew" ? "The other side" : "The opposition",
    side: oppSide(),
    set: oppSet(num("rOS", 0), num("rOM", 0), num("rOP", 0), oppTie()),
    tie: oppTie(),
    comps: r ? r.comps : 0
  };
}
// "Roll for them": dice bought are paid now, the way an attack's defender pays (attack.js): the players' side spends
// Momentum, then adds Threat, or only adds Threat (unticked); an NPC spends Threat (Core pp. 255 and 256)
onDlg("op", () => {
  if (!oppOn()) return;
  const T = oppWho(),
    side = oppSide(),
    at = $("#rOA").value,
    tn = clamp(num("rOT", 9), 1, 20),
    dv = clamp(num("rODv", 0), 0, 5),
    foc = $("#rOF").checked,
    db = diceBuy(0, num("rOB", 0)),
    useM = side === "crew" && $("#rOUM").checked ? Math.min(state.momentum, db.cost) : 0,
    range = clamp(num("rOC", 1), 1, 5),
    addT = side === "crew" ? db.cost - useM : 0;
  const pay = threatPay(T, side === "crew" ? addT : db.cost, state.threat, side === "crew", !!T && ptPays(T));
  if (!pay.ok) {
    $("#rOR").textContent = "Not enough Threat: " + db.cost + " for " + db.buy + (db.buy === 1 ? " die" : " dice") + ", and you have " + state.threat + (pay.personal ? " and " + pay.personal + " Personal Threat" : "") + ".";
    return;
  }
  state.momentum -= useM;
  if (T) npcPay(T, pay);
  else state.threat = Math.max(0, state.threat - pay.pool) + pay.add;
  const d = Array.from({length: db.n}, d20),
    rolled = d.reduce((x, v) => x + scoreDie(v, tn, dv, foc), 0) + (T ? extraOf(T, at) : 0),
    s = T ? defendSuccesses(rolled, T, at) : rolled, // Fatigued sets 1 less, or none with the shut-down attribute (pp. 256 and 278)
    comps = d.filter(v => v >= 21 - range).length, // their complication range, wider for each lie in a Deception (p. 281)
    name = T ? T.name : "They";
  dlg.opp = {w: $("#rOW").value, comps};
  $("#rOS").value = s;
  $("#rOR").textContent =
    name +
    " rolled " +
    d.join(" and ") +
    " against " +
    tn +
    (foc ? " with a focus" : "") +
    ": " +
    s +
    (s === 1 ? " success" : " successes") +
    (s !== rolled ? (shutAttrs(T).includes(at) ? " (none: " + cap(at) + " is shut down while Fatigued)" : " (1 less for Fatigued)") : "") +
    (comps ? ", " + comps + (comps === 1 ? " complication" : " complications") + " for the GM to handle after the task" : "") +
    ". Difficulty " +
    oppSet(s, num("rOM", 0), num("rOP", 0), oppTie()) +
    ".";
  addLog(
    (T ? T.name : "Someone") +
      " resisted: rolled " +
      d.join(", ") +
      ", " +
      s +
      (s === 1 ? " success." : " successes.") +
      (db.cost ? (useM ? " " + useM + " Momentum spent." : "") + (pay.personal || pay.pool || pay.add ? " Threat: " + payWords(pay) + "." : "") : ""),
    cur().id
  );
  save();
  pools();
  if (oppAt().roller) return rollInput({target: $("#rOS")});
  oppInput("rOS");
  callPreview();
});
// after the roll: a failed roll means the resister won, with 1 Momentum per success short, to spend now as if they had
// succeeded (p. 256). An NPC's goes into Threat (adversary Momentum, p. 325); the players' side saves it to the pool.
function oppBox(ok, total) {
  const o = roll.setup && roll.setup.opp;
  if (!o) return "";
  const gain = ok ? 0 : oppGain(roll.setup.diff, total, o.tie),
    comp = o.comps ? html` ${o.name} also rolled ${String(o.comps)}${o.comps === 1 ? " complication" : " complications"}: handle ${o.comps === 1 ? "it" : "them"} now (p. 256).` : "";
  roll.oppGain = gain;
  if (ok) return html`<div class="atkBox kBox"><p>Won the opposed task: ${o.name} set Difficulty ${String(o.set)}.${comp}</p></div>`;
  return html`<div class="atkBox kBox"><p><b>Failed.</b> ${o.name} won the opposed task and gains ${String(gain)} Momentum, to spend now as if they had succeeded (p. 256).${comp}</p>${
    gain
      ? html`<div class="trkBtns"><button type="button" class="btn pri" data-op="win">${o.side === "gm" ? "Add " + gain + " to Threat" : "Save " + gain + " to the Momentum pool"}</button></div>`
      : ""
  }</div>`;
}
onDlg("op=win", b => {
  const o = roll && roll.setup && roll.setup.opp;
  if (!o || b.disabled) return;
  const gain = roll.oppGain || 0;
  if (o.side === "gm") {
    state.threat += gain;
    b.textContent = gain + " added to Threat";
  } else {
    const put = Math.min(gain, 6 - state.momentum);
    state.momentum += put;
    b.textContent = put + " saved" + (put < gain ? ", pool is full" : "");
  }
  b.disabled = true;
  addLog(o.name + " won the opposed task: " + gain + " Momentum" + (o.side === "gm" ? " to Threat." : " to the Momentum pool."), cur().id);
  save();
  pools();
});
// ---- a called roll on a player's phone that someone resists. callRoll sends {name, side, set} as the call's res; the
// phone shows it and sends back ok, its total and the Difficulty. A failure waits in Incoming as the resister's Momentum
// until the GM adds it or drops it. A later result for the same call (a re-roll) replaces it.
function oppPhoneResult(c, a) {
  const id = String(a.callId || "");
  if (!id) return;
  const ask = (state.asks || []).find(x => x.kind === "call" && x.id === id),
    old = state.oppWins.find(x => x.callId === id),
    kept = list(state.callKeep).find(x => x.id === id),
    res = (ask && ask.push && ask.push.res) || (kept && kept.res) || old;
  if (!res || res.soc) return; // a request's resist roll: the social panel settles the Momentum (social.js)
  state.oppWins = state.oppWins.filter(x => x.callId !== id);
  // a Threat Gesture (p. 352): a failure (a tie included) knocks them prone; beating it is the reactive side winning, 1
  // Momentum per success the creature fell short (p. 256). set is the creature's successes + 1
  // the call is remembered, so a re-roll of it counts (the ask itself goes with the first result)
  if (!kept) state.callKeep = list(state.callKeep).concat({id, res: Object.assign({}, res)}).slice(-8);
  const mem = list(state.callKeep).find(x => x.id === id).res;
  if (res.gesture && c && a.ok && mem.felled) {
    c.stance = Object.assign({}, stanceOf(c));
    delete c.stance.prone;
    mem.felled = false;
    addLog(c.name + " re-rolled and isn't knocked prone after all.", c.sceneId);
  }
  if (res.gesture && c && !a.ok && !stanceOf(c).prone) {
    mem.felled = true;
    c.stance = Object.assign({}, stanceOf(c), {prone: true});
    addLog(c.name + " is knocked prone by " + res.name + "'s Threat Gesture.", c.sceneId);
  }
  if (res.gesture && c && a.ok && !mem.firm) {
    mem.firm = true;
    const put = gestureGain((parseInt(a.tot, 10) || 0) - ((parseInt(a.diff, 10) || +res.set || 1) - 1));
    addLog(c.name + " stands firm against " + res.name + "'s Threat Gesture" + (put ? ": +" + put + " Momentum (p. 256)." : "."), c.sceneId);
  }
  const gain = a.ok ? 0 : clamp(oppGain(parseInt(a.diff, 10) || 0, parseInt(a.tot, 10) || 0, res.tie), 0, 9);
  if (gain)
    state.oppWins = state.oppWins
      .concat({id: uid(), callId: id, charId: c ? c.id : "", name: String(res.name), side: res.side === "crew" ? "crew" : "gm", gain, ...(res.gesture && res.from ? {gest: String(res.from), scene: c ? c.sceneId : ""} : {})})
      .slice(-8);
}
function oppWinItems() {
  return state.oppWins.map(x => {
    const c = charById(x.charId);
    return {
      type: "Roll",
      need: true,
      title: x.name + " won the opposed task",
      text: (c ? c.name + " failed, so " : "") + x.name + " gains " + x.gain + " Momentum, to spend now as if they had succeeded (Core p. 256).",
      btns: [[x.side === "gm" ? "Add " + x.gain + " to Threat" : "Save " + x.gain + " to the Momentum pool", "ow", "ok", x.id, 1], ["Drop it", "ow", "no", x.id]]
    };
  });
}
function oppWinAct(id, how) {
  const x = state.oppWins.find(y => y.id === id);
  if (!x) return;
  state.oppWins = state.oppWins.filter(y => y !== x);
  if (how === "ok") {
    // a Threat Gesture gains once: only what beats the margin already banked (R183; npcrules.js)
    const k = x.gest ? charById(x.gest) : null;
    if (k) x.gain = gestureBank(k, x.scene, x.gain);
    else if (x.side === "gm") state.threat += x.gain;
    else state.momentum = Math.min(6, state.momentum + x.gain);
    addLog(x.name + " won the opposed task: " + x.gain + " Momentum" + (x.side === "gm" ? " to Threat." : " to the Momentum pool."), cur().id);
  }
  save();
  pools();
  renderIncoming();
}
