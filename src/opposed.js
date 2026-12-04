// ---- opposed tasks in the GM roller (Core pp. 256 to 258): someone resists, like a guard searching for someone sneaking
// past. The reactive side rolls first and its successes set the Difficulty (rules.js oppSet); then the roller rolls as usual.
// If the roll fails, the reactive side gains 1 Momentum per success short (oppGain). Attacks have their own opposed flow
// (attack.js, shipfire.js), so this part hides for them. What the reactive side rolled lives in dlg.opp (rule 9).
const oppOn = () => !!($("#rOpp") && $("#rOpp").checked && !$("#rOppBox").hidden);
function oppHtml() {
  const opt = arr => html`${arr.map(x => html`<option value="${x}">${cap(x)}</option>`)}`;
  return html`<div id="rOppBox"><label class="chk"><input id="rOpp" type="checkbox"> Someone resists: an opposed task<span class="hint">: they roll first, and their successes set the Difficulty</span></label>
    <div id="rOppW" hidden><label for="rOW">Who resists</label><select id="rOW"></select><div class="two"><span><label for="rOA">Their attribute</label>
    <select id="rOA">${opt(ATTR)}</select></span><span><label for="rOD">Their department</label><select id="rOD">${opt(DEPT)}</select></span></div>
    <div class="two" id="rOTW"><span>${field("rOT", "Their target number", 9, 1, 20)}</span><span>${field("rODv", "Their department rating", 1, 0, 5)}</span></div>
    <label class="chk"><input id="rOF" type="checkbox"> A focus of theirs applies</label><p class="sub" id="rOFL" hidden></p>
    <div class="two"><span>${numStep("rOB", "Extra dice they buy", 0, 0, 3)}</span><span>${numStep("rOC", "Their complication range", 1, 1, 5)}</span></div>
    <label class="chk" id="rOUMW"><input id="rOUM" type="checkbox" checked> They pay with Momentum first, then add Threat</label>
    <div class="two"><span>${numStep("rOM", "Things against them: each 1 less", 0, 0, 5)}</span><span>${numStep("rOP", "In their favour: each 1 more", 0, 0, 5)}</span></div>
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
  const c = rollWho(),
    keep = $("#rOW").value,
    side = rollSide(),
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
  box.hidden = !!(roll.attack || roll.ship);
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
  if (["rOpp", "rOS", "rOM", "rOP", "rWho", "rOW"].includes(id)) $("#rDiff").value = oppSet(num("rOS", 0), num("rOM", 0), num("rOP", 0));
}
// what rollSetup keeps about the resister, for the result
function oppInfo() {
  if (!oppOn()) return null;
  const T = oppWho(),
    r = dlg.opp && dlg.opp.w === $("#rOW").value ? dlg.opp : null;
  return {
    name: T ? T.name : $("#rOW").value === "other-crew" ? "The other side" : "The opposition",
    side: oppSide(),
    set: oppSet(num("rOS", 0), num("rOM", 0), num("rOP", 0)),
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
  if (side === "gm" && db.cost > state.threat) {
    $("#rOR").textContent = "Not enough Threat: " + db.cost + " for " + db.buy + (db.buy === 1 ? " die" : " dice") + ", and you have " + state.threat + ".";
    return;
  }
  state.momentum -= useM;
  state.threat = Math.max(0, state.threat + addT - (side === "gm" ? db.cost : 0));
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
    (s !== rolled ? (shutAttr(T) === at ? " (none: " + cap(at) + " is shut down while Fatigued)" : " (1 less for Fatigued)") : "") +
    (comps ? ", " + comps + (comps === 1 ? " complication" : " complications") + " for the GM to handle after the task" : "") +
    ". Difficulty " +
    oppSet(s, num("rOM", 0), num("rOP", 0)) +
    ".";
  addLog(
    (T ? T.name : "Someone") +
      " resisted: rolled " +
      d.join(", ") +
      ", " +
      s +
      (s === 1 ? " success." : " successes.") +
      (db.cost ? (useM ? " " + useM + " Momentum spent." : "") + (addT ? " " + addT + " Threat added." : "") + (side === "gm" ? " " + db.cost + " Threat spent." : "") : ""),
    cur().id
  );
  save();
  pools();
  rollInput({target: $("#rOS")});
});
// after the roll: a failed roll means the resister won, with 1 Momentum per success short, to spend now as if they had
// succeeded (p. 256). An NPC's goes into Threat (adversary Momentum, p. 325); the players' side saves it to the pool.
function oppBox(ok, total) {
  const o = roll.setup && roll.setup.opp;
  if (!o) return "";
  const gain = ok ? 0 : oppGain(roll.setup.diff, total),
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
