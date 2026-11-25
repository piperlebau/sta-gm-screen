// ---- dice roller and interpreter
let roll = null;
function rollWho() {
  const v = $("#rWho").value;
  return state.chars.find(c => c.id === v) || null;
}
function rollSide() {
  const c = rollWho();
  return c ? (isCrew(c) ? "crew" : "gm") : $("#rWho").value === "other-gm" ? "gm" : "crew";
}
function openRoll(c) {
  roll = {applied: false, dice: [], assist: null, picked: []};
  const here = state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !(isShip(x) && x.side !== "gm"));
  const ships = state.chars.filter(x => x.sceneId === cur().id && isShip(x) && !x.defeated);
  const opt = (arr, sel) =>
    html`<option value="">Choose</option>
      ${arr.map(x => html`<option value="${raw(x)}"${x === sel ? " selected" : ""}>${cap(x)}</option>`)}`;
  const chk = (id, label, on) => html`<label class="chk"><input id="${id}" type="checkbox"${on ? " checked" : ""}> ${raw(label)}</label>`;
  openDlg(
    "Roll a task",
    html`<div id="rGuide" hidden></div><div id="rForm">${
      // up to six people in the scene: tap buttons; more than that: a dropdown
      here.length <= 6
        ? html`<div class="pickL" id="rWhoL">Who is rolling</div><input type="hidden" id="rWho" value="${c && here.some(x => x.id === c.id) ? c.id : here.length ? here[0].id : "other-crew"}">
          <div class="pick who" role="group" aria-labelledby="rWhoL" data-pickfor="rWho">${here.map(
            x => html`<button type="button" class="pickB" data-pk="${x.id}" aria-pressed="false"><span>${x.name}</span><b></b></button>`
          )}<button type="button" class="pickB" data-pk="other-crew" aria-pressed="false" title="Someone on the players' side, not in the roster"><span>Other crew</span><b></b></button><button type="button" class="pickB" data-pk="other-gm" aria-pressed="false" title="An NPC not in the roster"><span>Other NPC</span><b></b></button></div>`
        : html`<label for="rWho">Who is rolling</label><select id="rWho">
          ${here.map(x => html`<option value="${x.id}"${c && c.id === x.id ? " selected" : ""}>${x.name}</option>`)}
          <option value="other-crew">Someone on the players' side, not in the roster</option>
          <option value="other-gm">An NPC not in the roster</option></select>`
    }<div class="two pickPair" id="rPick"><span>${pickGrid("rAttr", ATTR, "Attribute")}</span>
      <span>${pickGrid("rDept", DEPT, "Department")}</span></div><div class="two"><span>${field("rTarget", "Target number", 10, 1, 20)}</span>
      <span>${field("rDeptV", "Department rating", 2, 0, 5)}</span></div>
      ${chk("rFocus", "A focus applies (dice at or under the department rating count double)", false)}
      <p id="rFocusList" class="sub" style="margin:0 0 6px 34px"></p><div class="two"><span>${numStep("rDiff", "Difficulty", 1, 0, 9)}</span>
      <span>${numStep("rBuy", "Extra dice bought", 0, 0, 3)}</span></div><p class="hint" id="rGroup" hidden></p>${
        cur().traits.length
          ? html`<div id="rTraits"><p class="sub" style="margin:10px 0 0">Scene traits that affect this task</p><p class="hint">Ask: because of this trait, is the task easier or harder? That usually means 1 Difficulty down or up, times its number. Core p. 251.</p>${cur().traits.map(
              (t, i) =>
                html`<div class="rtRow"><label for="rt${i}">${t.name}${t.potency > 1 ? " " + t.potency : ""}</label><select id="rt${i}" data-pot="${t.potency || 1}"><option value="0">No effect</option><option value="1">Makes it harder</option><option value="-1">Makes it easier</option></select></div>`
            )}</div>`
          : ""
      }<div id="rCrewOnly">${chk("rUseM", "Pay for bought dice with Momentum first, then add Threat", true)}</div>
      <details id="rMore"${ships.length ? " open" : ""}><summary>More options: Determination, talents, assists, complication range</summary>
      <div class="two"><span>${numStep("rFree", "Free dice from talents", 0, 0, 3)}</span><span>
      ${numStep("rRange", "Complication range", 1, 1, 5)}</span></div><div id="rCrewOnly2">
      ${chk("rPO", "Spend 1 Determination: one die is set to 1", false)}</div>
      ${ships.length ? html`<label for="rShip">Ship assisting</label><select id="rShip"><option value="">None</option>${ships.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select><div class="two" id="rShipPick" hidden><span><label for="rSys">Ship system</label><select id="rSys">${opt(SYS)}</select></span><span><label for="rSDept">Ship department</label><select id="rSDept">${opt(DEPT)}</select></span></div>` : ""}
      <div class="two"><span>${field("rAT", "Assist: its target number (0 for none)", 0, 0, 20)}</span><span>
      ${field("rAD", "Assist: its department rating", 0, 0, 5)}</span></div>
      ${chk("rAF", "The assist has a focus (a ship always does)", true)}</details><label for="rMode">Dice</label><select id="rMode">
      <option value="digital">Roll for me</option><option value="manual">I will type in what was rolled</option></select>
      <div id="rManual" hidden><label for="rDice">Dice rolled, separated by spaces or commas</label>
      <input id="rDice" type="text" inputmode="numeric" placeholder="3 16 20">${field("rADie", "Assist die, if any", 0, 0, 20)}</div>
      </div>
      <div id="rResult" aria-live="polite"></div><div class="rBar"><div class="rTgtRow"><span class="rTgtL">Target</span><b id="rTgt">–</b>
      <div class="rReadBox"><p id="rRead" class="rRead"></p><p id="rCost" class="sub"></p></div></div><div class="trkBtns">
      <button type="button" class="btn pri" data-r="go" id="rGo">Roll</button>
      <button type="button" class="btn pri" data-r="again" id="rAgain" hidden>Roll again</button>
      <button type="button" class="btn" data-r="edit" id="rEdit" hidden>Change setup</button>
      <button type="button" class="btn" data-r="new" id="rNewG">Start over</button></div></div>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").oninput = rollInput;
  rollFill();
  rollInput();
}
function rollFill() {
  const c = rollWho();
  $("#rPick").hidden = !c || isShip(c);
  $("#rCrewOnly").hidden = $("#rCrewOnly2").hidden = rollSide() !== "crew";
  const sh = $("#rShip") ? state.chars.find(x => x.id === $("#rShip").value) : null;
  if ($("#rShipPick")) $("#rShipPick").hidden = !sh;
  if (sh) {
    $("#rAT").value = (sh.systems[$("#rSys").value] || 0) + (sh.departments[$("#rSDept").value] || 0);
    $("#rAD").value = sh.departments[$("#rSDept").value] || 0;
    $("#rAF").checked = true;
  }
  if (c && isShip(c)) {
    $("#rTarget").value = (c.crewAttribute || 9) + (c.crewDepartment || 2);
    $("#rDeptV").value = c.crewDepartment || 2;
    $("#rFocus").checked = true;
  } else if (c) {
    const a = $("#rAttr").value,
      d = $("#rDept").value;
    $("#rTarget").value = a && d ? (c.attributes[a] || 0) + (c.departments[d] || 0) : "";
    $("#rDeptV").value = d ? c.departments[d] || 0 : "";
  }
  const fl = c && !isShip(c) ? list(c.focuses) : [],
    fp = roll.focusPick && fl.includes(roll.focusPick) ? roll.focusPick : "";
  $("#rFocusList").textContent = fl.length
    ? c.name + "'s focuses: " + fl.join(", ") + (fp ? ". " + fp + " fits this attack, so it is ticked: untick it if it doesn't apply." : "")
    : "";
  $("#rFocusList").hidden = !fl.length;
  const po = $("#rPO");
  if (po) {
    const ok = c && c.kind === "pc" && c.det > 0;
    po.disabled = !ok;
    if (!ok) po.checked = false;
  }
}
function traitMod() {
  return [...document.querySelectorAll("#rTraits select")].reduce(
    (a, el) => a + (parseInt(el.value, 10) || 0) * (parseInt(el.dataset.pot, 10) || 1),
    0
  );
}
function rollSetup() {
  const who = rollWho(),
    fat = fatigueTask(who, $("#rAttr").value, 0),
    db = diceBuy(num("rFree", 0), num("rBuy", 0)),
    buy = db.buy,
    n = db.n,
    side = rollSide(),
    cost = db.cost;
  const useM = side === "crew" && $("#rUseM").checked ? Math.min(state.momentum, cost) : 0;
  return {
    n,
    buy,
    cost,
    side,
    useM,
    addT: side === "crew" ? cost - useM : 0,
    spendT: side === "gm" ? cost : 0,
    target: clamp(num("rTarget", 10), 1, 20),
    dept: clamp(num("rDeptV", 0), 0, 5),
    focus: $("#rFocus").checked,
    diff: Math.max(0, num("rDiff", 1) + traitMod()) + (fat.on ? 1 : 0), // Fatigued: +1 Difficulty (Core p. 278)
    tmod: traitMod(),
    fat,
    range: clamp(num("rRange", 1), 1, 5),
    at: clamp(num("rAT", 0), 0, 20),
    ad: clamp(num("rAD", 0), 0, 5),
    af: $("#rAF").checked,
    manual: $("#rMode").value === "manual",
    po: $("#rPO").checked && !$("#rPO").disabled
  };
}
function rollInput(ev) {
  const id = ev && ev.target ? ev.target.id : "";
  if (["rWho", "rAttr", "rDept", "rShip", "rSys", "rSDept"].includes(id)) rollFill();
  const s = rollSetup(),
    c = rollWho(),
    need = c && !isShip(c) && (!$("#rAttr").value || !$("#rDept").value),
    gn = groupNote(c);
  pickSync("rWho");
  pickSync("rAttr", c && c.attributes && Object.assign({}, c.attributes, shutAttr(c) ? {[shutAttr(c)]: "off"} : {}));
  pickSync("rDept", c && c.departments);
  $("#rGroup").textContent = gn;
  $("#rGroup").hidden = !gn;
  $("#rManual").hidden = !s.manual;
  $("#rGo").textContent = s.manual ? "Interpret" : "Roll";
  $("#rGo").hidden = roll.applied;
  $("#rForm").hidden = roll.applied;
  $("#rGo").disabled = need || s.fat.fails;
  $("#rTgt").textContent = need ? "–" : s.target;
  // the readout beside Roll: dice, Difficulty and complication range, kept on the result (it sits in the pinned bar)
  $("#rRead").textContent = need
    ? ""
    : s.n + " dice, Difficulty " + s.diff + ", complication on " + (s.range > 1 ? 21 - s.range + " to 20" : "20");
  const again = roll.applied && !roll.ship && !s.manual && !$('#rResult [data-r="applyhit"]');
  $("#rAgain").hidden = !again;
  $("#rAgain").textContent = roll.attack ? "Attack again" : "Roll again";
  $("#rEdit").hidden = !roll.applied || !!roll.ship;
  $("#rNewG").hidden = roll.applied && !roll.ship;
  if (need) {
    $("#rCost").textContent = "Choose an attribute and a department for " + c.name + " to roll.";
    return;
  }
  // Creation in Play (Core p. 143): an open department is set the first time a task uses it, not rolled as 0
  const dk = $("#rDept").value;
  if (c && c.open && (c.open.depts || []).length && dk && !(c.departments || {})[dk]) {
    $("#rGo").disabled = true;
    $("#rTgt").textContent = "–";
    $("#rRead").textContent = "";
    $("#rCost").innerHTML = html`${c.name}'s ${cap(dk)} isn't set yet. The player gives it one of the ratings left (Core p. 143):
      ${[...new Set(c.open.depts)].map(n => html` <button type="button" class="btn" data-r="setdept" data-n="${raw(n)}">${raw(n)}</button>`)}`;
    return;
  }
  if (s.fat.fails) {
    $("#rGo").textContent = cap($("#rAttr").value) + " is shut down";
    $("#rCost").textContent =
      cap($("#rAttr").value) +
      " is shut down while " +
      c.name +
      " is Fatigued, so this task fails automatically (Core p. 278). Pick another attribute if the task allows it.";
    return;
  }
  const after = [s.tmod ? "traits" : "", s.fat.on ? "Fatigued +1" : ""].filter(Boolean).join(" and ");
  let t =
    (after ? "Difficulty " + s.diff + " after " + after + ". " : "") +
    (s.fat.needPick ? c.name + " is Fatigued: choose the attribute that shuts down on their card. " : "");
  if (s.cost)
    t +=
      s.side === "gm"
        ? "Costs " + s.cost + " Threat" + (state.threat < s.cost ? " (you only have " + state.threat + ")." : ".")
        : "Costs " + s.cost + ": " + s.useM + " Momentum" + (s.addT ? ", and adds " + s.addT + " Threat." : ".");
  // free dice use up the extra-dice slots, so the stepper stops where a task reaches 5d20
  const mb = diceBuy(num("rFree", 0), 0).maxBuy;
  $("#rBuy").max = String(mb);
  if (num("rBuy", 0) > mb) {
    $("#rBuy").value = String(mb);
    t += " At most " + mb + " more " + (mb === 1 ? "die" : "dice") + " can be bought with your free dice: a task rolls 5d20 at most.";
  }
  const sx = shipRollCost();
  if (sx.text) t += " " + sx.text;
  if (roll.applied)
    t = (after ? "Difficulty " + s.diff + " after " + after + ". " : "") + (s.cost ? "Costs for this roll are already paid." : "");
  $("#rCost").textContent = t.trim();
  const gd = $("#rGuide");
  if (gd) {
    gd.hidden = !guideOn();
    $("#rGo").hidden = $("#rGo").hidden || guideOn();
    $("#rMode").parentElement && ($("#rMode").hidden = guideOn());
    if ($('label[for="rMode"]')) $('label[for="rMode"]').hidden = guideOn();
    if (guideOn()) $("#rManual").hidden = true;
    if (guideOn()) {
      const A = roll.attack,
        T = A ? state.chars.find(x => x.id === A.targetId) : null,
        cw = rollWho(),
        sh = $("#rShip") ? state.chars.find(x => x.id === $("#rShip").value) : null;
      gd.innerHTML = guideRollSteps({
        n: s.n,
        buy: s.buy,
        cost: s.cost,
        crew: s.side === "crew",
        target: s.target,
        tlabel: cw && !isShip(cw) && $("#rAttr").value ? cap($("#rAttr").value) + " + " + cap($("#rDept").value) : "",
        dept: s.dept,
        focus: s.focus,
        diff: s.diff,
        tmod: s.tmod,
        range: s.range,
        at: s.at,
        ad: s.ad,
        af: s.af,
        aname: sh ? sh.name : "",
        po: s.po,
        attack: A
          ? {
              weapon: A.weapon.name,
              sev: +A.weapon.severity || 1,
              deadly: A.deadly,
              intense: /intense/i.test(A.weapon.qualities || ""),
              crew: s.side === "crew",
              target: T ? T.name : "the target"
            }
          : null,
        ship: roll.ship
          ? {
              weapon: roll.ship.weapon.name,
              dmg: roll.ship.dmg,
              cost: hasQ(roll.ship.qs, "Intense") || hasQ(roll.ship.qs, "Depleting") ? 1 : 2,
              vers: versOf(roll.ship.qs),
              target: (charById(roll.ship.targetId) || {name: "the target"}).name,
              extra: sx.text
            }
          : null
      });
    }
  }
}
function rollShow() {
  const s = roll.setup,
    T = rollTally({
      dice: roll.dice,
      target: s.target,
      dept: s.dept,
      focus: s.focus,
      assist: roll.assist,
      at: s.at,
      ad: s.ad,
      af: s.af,
      diff: s.diff,
      range: s.range
    });
  const comp = T.comp,
    lead = T.lead,
    aS = T.aS,
    total = T.total,
    comps = T.comps,
    ok = T.ok,
    mom = T.mom;
  roll.mom = mom;
  {
    const who = rollWho(),
      name = who ? who.name : s.side === "gm" ? "NPC" : "Crew member",
      aname = $("#rAttr") && !$("#rPick").hidden ? cap($("#rAttr").value) + " + " + cap($("#rDept").value) + ", " : "";
    roll.logText =
      name +
      " rolled " +
      roll.dice.join(", ") +
      (roll.assist ? " with assist " + roll.assist : "") +
      (s.side === "crew" ? " (" + aname + "target " + s.target + ")" : "") +
      ": " +
      total +
      (total === 1 ? " success" : " successes") +
      " against Difficulty " +
      s.diff +
      ", " +
      (ok ? "success" + (mom ? ", " + mom + " Momentum" : "") : "failure") +
      (comps ? ", " + comps + (comps === 1 ? " complication" : " complications") : "") +
      ".";
  }
  const die = (v, i, sc, isA) =>
    html`<button type="button" class="die${sc === 2 ? " crit" : sc === 1 ? " hit" : ""}${comp(v) ? " comp" : ""}${roll.picked.includes(i) ? " pick" : ""}" data-r="pick" data-i="${i}"${isA ? " disabled" : ""} aria-label="${isA ? "Assist die " : "Die "}${raw(v)}, ${raw(sc)}${sc === 1 ? " success" : " successes"}${comp(v) ? ", complication" : ""}">
      ${raw(v)}</button>`;
  let h = html`<div class="dice">
    ${roll.dice.map((v, i) => die(v, i, scoreDie(v, s.target, s.dept, s.focus), false))}${roll.assist ? html`<span class="sub">assist</span>${die(roll.assist, -1, aS, true)}` : ""}</div>`;
  h += html`<p class="out">
    ${total}${total === 1 ? " success" : " successes"} against Difficulty ${s.diff}: ${ok ? raw("success" + (mom ? ", with " + mom + " Momentum to spend or save." : ", with no Momentum.")) : "failure, " + (s.diff - total) + " short."}</p>`;
  if (roll.assist && lead === 0 && aS)
    h += '<p class="sub">The assist die succeeded, but it does not count because the leader scored no successes.</p>';
  if (comps)
    h +=
      s.side === "gm"
        ? html`<p class="alert">
          ${comps}${comps === 1 ? " complication" : " complications"}: add a problem as a trait for each, or buy each off for 2 Threat (Core p. 326).${roll.ship ? " On an attack, you can also take 1 off the damage for each (below)." : ""} <button type="button" class="lnk" data-r="comp" data-gm="1"${state.threat < comps * 2 ? " disabled" : ""}>Spend ${comps * 2} Threat to buy ${comps === 1 ? "it" : "them"} off</button>
          ${state.threat < comps * 2 ? html` <span class="sub">(you have ${state.threat})</span>` : ""}</p>`
        : html`<p class="alert">
          ${comps}${comps === 1 ? " complication" : " complications"}: add a problem as a trait for each, or trade each for 2 Threat.${roll.ship ? " On an attack, you can also take 1 off the damage for each (below)." : ""} <button type="button" class="lnk" data-r="comp">Take ${comps * 2} Threat instead</button></p>`;
  if (!ok)
    h +=
      '<p class="sub">If failing would stall the story, you can allow success at cost: it works, with one extra complication and no Momentum.</p>';
  h += '<div class="trkBtns">';
  // an NPC's attack puts its leftover Momentum into Threat from the hit box itself (attack.js), so it can't be lost or paid twice
  if (mom && !roll.ship && !(roll.attack && s.side === "gm"))
    h +=
      s.side === "gm"
        ? html`<button type="button" class="btn pri" data-r="bank">Add ${mom} to Threat</button>`
        : html`<label for="rBank" class="sub">Momentum to save</label>
          <input id="rBank" type="number" inputmode="numeric" min="0" max="${mom}" value="${mom}">
          <button type="button" class="btn pri" data-r="bank">Save to pool</button>`;
  if (!s.manual && !(roll.ship && roll.ship.done)) h += '<button type="button" class="btn" data-r="reroll">Re-roll selected dice</button>';
  h += html`<button type="button" class="btn" data-r="spends">Momentum spends</button></div><p class="sub" id="rNote">
    ${s.manual ? "" : "Tap dice to select them for a re-roll (Determination, talents, or Aim)."}</p>`;
  if (roll.attack) {
    const box = attackBox(ok, mom, oppGain(s.diff, total));
    h = h.replace('<div class="trkBtns">', html`${raw(box)}<div class="trkBtns">`);
  }
  if (roll.ship) {
    dlg.shot = {f: roll.ship, mom, comps, logText: roll.logText, logId: roll.logId, redraw: rollShow};
    const box = shipHitBox(ok, mom, s.diff - total, comps);
    h = h.replace('<div class="trkBtns">', html`${raw(box)}<div class="trkBtns">`);
  }
  $("#rResult").innerHTML = h;
  if (roll.attack) attackCalc();
  if (roll.ship) shipBoxCalc();
}
onDlg("r", b => {
  if (!roll) return;
  const a = b.dataset.r;
  if (a === "new") {
    const c = rollWho();
    closeDlg();
    return openRoll(c);
  }
  if (a === "setdept") {
    const c = rollWho();
    playerDefine({what: "dept", dept: $("#rDept").value, n: +b.dataset.n}, c);
    rollFill();
    return rollInput();
  }
  // same setup again: a fresh roll (it pays its cost again), or the setup reopened to change something first
  if (a === "again" || a === "edit") {
    roll = {
      applied: false,
      dice: [],
      assist: null,
      picked: [],
      attack: roll.attack ? Object.assign({}, roll.attack, {sevAdded: 0, warned: false}) : undefined,
      focusPick: roll.focusPick,
      repeat: a === "again"
    };
    $("#rResult").innerHTML = "";
    rollInput();
    if (a === "again") $("#rGo").click();
    return;
  }
  if (a === "go") {
    const s = rollSetup();
    let dice,
      assist = null;
    if (s.manual) {
      dice = ($("#rDice").value.match(/\d+/g) || [])
        .map(Number)
        .filter(v => v >= 1 && v <= 20)
        .slice(0, 5);
      if (dice.length < 1) {
        $("#rResult").innerHTML = '<p class="alert">Type the numbers that were rolled, for example 3 16 20.</p>';
        return;
      }
      const av = num("rADie", 0);
      if (s.at && av >= 1 && av <= 20) assist = av;
    } else {
      const dT = roll.attack && roll.attack.deadly && s.side === "gm" ? 1 : 0; // an NPC's Deadly attack costs 1 Threat (Core p. 290)
      if (!roll.applied && s.spendT + shipRollCost().spend + dT > state.threat) {
        $("#rResult").innerHTML =
          html`<p class="alert">Not enough Threat for this roll: it needs ${s.spendT + shipRollCost().spend + dT}${dT ? ", including 1 for the Deadly attack" : ""}, and you have ${state.threat}.</p>`;
        return;
      }
      dice = Array.from({length: s.n}, d20);
      if (s.po) dice[0] = 1;
      if (s.at) assist = d20();
    }
    if (!roll.applied) {
      const sx = shipRollCost();
      shipRollPaid();
      shipTurnUsed(rollWho());
      state.momentum -= s.useM;
      state.threat = Math.max(0, state.threat + s.addT - s.spendT + sx.add - sx.spend);
      if (roll.attack && roll.attack.deadly) state.threat = s.side === "gm" ? Math.max(0, state.threat - 1) : state.threat + 1;
      const c = rollWho();
      if (s.po && c) {
        c.det = Math.max(0, c.det - 1);
      }
      roll.applied = true;
      const A = roll.attack && state.chars.find(x => x.id === roll.attack.attackerId);
      if (A && !isShip(A) && !A.acted) {
        if (isCrew(A)) crewActed(A);
        else A.acted = true;
        turnDone(A);
      }
      save();
      pools();
      renderRoster();
      renderScene();
    }
    roll.setup = s;
    roll.dice = dice;
    roll.assist = assist;
    roll.picked = [];
    roll.logId = uid(); // before rollShow, so a ship hit's log line replaces this one instead of repeating it
    rollShow();
    rollInput();
    addLog(roll.logText + (roll.repeat ? " (rolled again, same setup)" : ""), cur().id, roll.logId);
    return;
  }
  if (a === "pick") {
    const i = +b.dataset.i;
    if (i < 0) return;
    roll.picked = roll.picked.includes(i) ? roll.picked.filter(x => x !== i) : roll.picked.concat(i);
    return rollShow();
  }
  if (a === "reroll") {
    if (!roll.picked.length) {
      $("#rNote").textContent = "Tap one or more dice first.";
      return;
    }
    roll.picked.forEach(i => (roll.dice[i] = d20()));
    roll.picked = [];
    rollShow();
    addLog(roll.logText.replace(" rolled ", " re-rolled to "), cur().id, roll.logId);
    return;
  }
  if (a === "comp") {
    const n = +(b.textContent.match(/\d+/) || [0])[0];
    if (b.dataset.gm) {
      if (state.threat < n) return;
      state.threat -= n;
      b.textContent = n + " Threat spent";
      addLog("Spent " + n + " Threat to buy off " + (n > 2 ? "complications." : "a complication."), cur().id);
    } else {
      state.threat += n;
      b.textContent = n + " Threat added";
    }
    save();
    pools();
    b.disabled = true;
    return;
  }
  if (a === "bank") {
    if (roll.setup.side === "gm") {
      state.threat += roll.mom;
      b.textContent = roll.mom + " added to Threat";
    } else {
      const want = clamp(num("rBank", roll.mom), 0, roll.mom),
        room = 6 - state.momentum,
        put = Math.min(want, room);
      state.momentum += put;
      b.textContent = put + " saved" + (put < want ? ", pool is full" : "");
    }
    b.disabled = true;
    save();
    pools();
    return;
  }
  if (a === "spends") {
    closeDlg();
    openDetail(cur() && state.chars.some(c => c.sceneId === cur().id && c.acted) ? "combat-momentum" : "momentum-spends");
  }
});
$("#rollBtn").onclick = () => openRoll(null);
onDlg("pk", pickTap);
onDlg("nudge", nudgeTap);
