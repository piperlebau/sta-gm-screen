// ---- dice roller and interpreter
let roll = null;
function rollWho() {
  const v = $("#rWho").value;
  return state.chars.find(c => c.id === v) || null;
}
// an NPC whose value can be used (Core p. 346): Notable or Major, with a value
const npcValueOn = c => !!c && usesThreat(c) && usableValues(c).length > 0;
// an NPC value's cost: 3 Threat, or 1 in a Bargain over valuables with More Latinum Than You Can Imagine (rules.js)
const nvCost = c => npcValueCost(c, !!($("#rLat") && $("#rLat").checked && !$("#rLatW").hidden));
// Extraordinary Attribute X (Core p. 350), for an NPC rolling with that attribute
const extraOf = (c, attr) => (c && !isCrew(c) && !isShip(c) ? npcRules(c).extra[attr] || 0 : 0);
function rollSide() {
  const c = rollWho();
  return c ? (crewSide(c) || autoShip(c) ? "crew" : "gm") : $("#rWho").value === "other-gm" ? "gm" : "crew";
}
const rrTals = () => ((roll && roll.setup && roll.setup.tm && roll.setup.tm.re) || []).filter(x => !(roll.talUsed || []).includes(x.name));
const rrTal = () => (/^tal\d+$/.test((roll && roll.rrWhy) || "") ? rrTals()[+roll.rrWhy.slice(3)] : null);
function openRoll(c) {
  drawBack();
  roll = {applied: false, dice: [], assist: null, picked: [], tal: {}};
  const here = state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !(isShip(x) && x.side !== "gm" && !autoShip(x)));
  const ships = state.chars.filter(x => x.sceneId === cur().id && isShip(x) && !x.defeated),
    // a ship in another scene can still help, such as sensors or communications from orbit (the GM decides if it fits)
    away = state.chars.filter(x => x.sceneId !== cur().id && isShip(x) && !x.defeated),
    others = here.filter(x => !isShip(x)); // who can assist: their talents come into the roll (talentfx.js)
  const opt = (arr, sel) =>
    html`<option value="">Choose</option>
      ${arr.map(x => html`<option value="${raw(x)}"${x === sel ? " selected" : ""}>${cap(x)}</option>`)}`;
  const chk = (id, label, on) => html`<label class="chk"><input id="${id}" type="checkbox"${on ? " checked" : ""}> ${raw(label)}</label>`;
  openDlg(
    "Roll a task",
    html`<div id="rForm">${
      // up to twelve people in the scene: tap buttons (a Gorgon's Gaze fight has nine); more than that: a dropdown
      here.length <= 12
        ? html`<div class="k-row pickRow"><div class="pickL k-cap" id="rWhoL">Who rolls</div><div class="k-row-col"><input type="hidden" id="rWho" value="${c && here.some(x => x.id === c.id) ? c.id : here.length ? here[0].id : "other-crew"}">
          <div class="pick who" role="group" aria-labelledby="rWhoL" data-pickfor="rWho">${here.map(
            x => html`<button type="button" class="pickB" data-pk="${x.id}" aria-pressed="false"><span>${x.name}</span><b></b></button>`
          )}<button type="button" class="pickB" data-pk="other-crew" aria-pressed="false" title="Someone on the players' side, not in the roster"><span>Other crew</span><b></b></button><button type="button" class="pickB" data-pk="other-gm" aria-pressed="false" title="An NPC not in the roster"><span>Other NPC</span><b></b></button></div></div></div>`
        : html`<label for="rWho">Who is rolling</label><select id="rWho">
          ${here.map(x => html`<option value="${x.id}"${c && c.id === x.id ? " selected" : ""}>${x.name}</option>`)}
          <option value="other-crew">Someone on the players' side, not in the roster</option>
          <option value="other-gm">An NPC not in the roster</option></select>`
    }<div class="two pickPair" id="rPick"><span>${pickGrid("rAttr", ATTR, "Attribute")}</span>
      <span>${pickGrid("rDept", DEPT, "Department")}</span></div><div class="two pickPair" id="rAutoP" hidden><span>${pickGrid("rAuS", SYS, "System")}</span>
      <span>${pickGrid("rAuD", DEPT, "Department")}</span></div><div class="two" id="rManT"><span>${field("rTarget", "Target number", 10, 1, 20)}</span>
      <span>${field("rDeptV", "Department rating", 2, 0, 5)}</span></div>
      <div class="rMain"><div class="rL">
<div id="rFocusW" hidden><label for="rFocusSel">Focus</label><select id="rFocusSel" data-tile-max="9"></select></div>
      <div id="rFocusC">${chk("rFocus", "A focus applies (dice at or under the department rating count double)", false)}</div>
      <p id="rFocusList" class="sub" style="margin:0 0 6px 34px"></p><div id="rRepW" hidden>${chk("rRep", "Reputation instead of a department", false)}<p class="hint" id="rRepH"></p></div>${
        others.length
          ? html`<label for="rAsst">Who assists</label><select id="rAsst" data-tile-max="12"><option value="">Nobody</option>${others.map(
              x => html`<option value="${x.id}">${x.name}</option>`
            )}</select><div class="two" id="rAsstPick" hidden><span><label for="rAsA">Their attribute</label><select id="rAsA">${opt(ATTR)}</select></span><span><label for="rAsD">Their department</label><select id="rAsD">${opt(DEPT)}</select></span></div><p class="sub" id="rAsFoc" hidden></p>`
          : ""
      }</div>
      <div class="rR"><span>${numStep("rDiff", "Difficulty", 1, 0, 9)}</span><span>${numStep("rBuy", "Buy dice", 0, 0, 3)}</span></div></div>
      <p class="hint" id="rGroup" hidden></p>${oppHtml()}${
        sceneTraitsHtml("rTraits", "rt")
      }<div id="rTal" hidden></div><div id="rPalmW" hidden>${chk("rPalm", '<span id="rPalmL"></span>', false)}</div><div id="rCrewOnly">${chk("rUseM", "Pay for bought dice with Momentum first, then add Threat", true)}</div>
      <div id="rGuide" hidden></div>
      <div id="rMore"><h3 class="fbar rLess">Less often</h3>
      <div class="two" id="rSqW" hidden><span><label for="rSqA">Squad assists with</label><select id="rSqA"><option value="">The leader's attribute</option>${opt(ATTR)}</select></span><span><label for="rSqD">Department</label><select id="rSqD"><option value="">The leader's department</option>${opt(DEPT)}</select></span></div>
      <div id="rXW">${chk("rXMaj", "A second major action this turn", false)}${
        others.length > 1
          ? html`<label for="rDir">Directed by</label><select id="rDir"><option value="">Nobody</option>${others.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>`
          : ""
      }<p class="hint" id="rXH"></p></div>
      <div class="two"><span>${numStep("rFree", "Free dice from talents", 0, 0, 3)}</span><span>
      ${numStep("rRange", "Complication range", 1, 1, 5)}</span></div><div id="rCrewOnly2">
      ${chk("rPO", '<span id="rPOL">Spend 1 Determination: one die is set to 1</span>', false)}<div id="rOldW" hidden>${chk("rOld", "Old as Dirt: spend 1 Determination to succeed without rolling (a focus applies, Difficulty under the department; Species p. 53)", false)}</div><div id="rLatW" hidden>${chk("rLat", "More Latinum Than You Can Imagine: a Bargain over valuable items in a social conflict, so a value costs 1 Threat (A&amp;A p. 75)", false)}</div><div id="rPOV" hidden><p class="k-group-label">Drawing on</p><div class="k-choice" id="rPOVals"></div></div></div>
      ${ships.length || away.length ? html`<label for="rShip">Ship assisting</label><select id="rShip">${raw(shipOpts(ships, away))}</select><div class="two" id="rShipPick" hidden><span><label for="rSys">Ship system</label><select id="rSys">${opt(SYS)}</select></span><span><label for="rSDept">Ship department</label><select id="rSDept">${opt(DEPT)}</select></span></div><div id="rBreach"></div>` : ""}
      <div id="rSuiteW" hidden>${chk("rSuite", "The ship rolls a second die (Advanced Sensor Suites: optional)", true)}</div>
      <div class="two"><span>${field("rAT", "Assist: its target number (0 for none)", 0, 0, 20)}</span><span>
      ${field("rAD", "Assist: its department rating", 0, 0, 5)}</span></div>
      ${chk("rAF", "The assist has a focus (a ship always does)", true)}
      <p class="sub" style="margin:10px 0 0">A second assist: a character helping alongside the ship, such as the helm after Attack Pattern</p><div class="two"><span>${field("rAT2", "Second assist: its target number (0 for none)", 0, 0, 20)}</span><span>
      ${field("rAD2", "Second assist: its department rating", 0, 0, 5)}</span></div>
      ${chk("rAF2", "The second assist has a focus", true)}</div>
      </div>
      <div id="rResult" aria-live="polite"></div><div class="rBar"><div class="rRaw"><label for="rMode">Dice</label><select id="rMode">
      <option value="digital"${realDice() ? "" : " selected"}>Roll for me</option><option value="manual"${realDice() ? " selected" : ""}>Type in what was rolled</option></select>
      <div id="rManual" hidden><label for="rDice">Dice rolled, separated by spaces or commas</label>
      <input id="rDice" type="text" inputmode="numeric" placeholder="3 16 20"><div id="rSqW" hidden><label for="rSqDice">The squad's assist dice, one per member</label><input id="rSqDice" type="text" inputmode="numeric" placeholder="7 12"></div>${field("rADie", "Assist die, if any", 0, 0, 20)}${field("rADie2", "Second assist die, if any", 0, 0, 20)}<div id="rSuiteW" hidden>${field("rADie3", "Ship's second die (Advanced Sensor Suites)", 0, 0, 20)}</div></div></div><div class="rTgtRow"><span class="rTgtL">Target</span><b id="rTgt">–</b><span id="rRoA" class="rRoW" hidden></span><span id="rRoD" class="rRoW" hidden></span>
      <div class="rReadBox"><p id="rRead" class="rRead"></p><p id="rCost" class="sub"></p></div></div><p id="rBoxSay" class="rBoxSay" hidden></p><div id="rBoxes" class="rBoxes" hidden></div><div class="trkBtns k-foot">
      <button type="button" class="btn pri" data-r="applyhit" id="rApply" hidden>Apply the hit</button><button type="button" class="btn pri" data-r="shiphit" id="rHitS" hidden>Apply the hit</button><button type="button" class="btn pri" data-r="done" id="rDone" hidden>Done</button><button type="button" class="btn pri" data-r="reroll" id="rRR" hidden>Re-roll</button>
      <button type="button" class="btn pri" data-r="go" id="rGo">Roll</button><button type="button" class="lnk rModeL" data-r="mode" id="rModeL"></button>
      <button type="button" class="btn pri" data-r="again" id="rAgain" hidden>Roll again</button>
      <button type="button" class="btn" data-r="edit" id="rEdit" hidden>Change setup</button>
      <button type="button" class="btn" data-r="new" id="rNewG">Start over</button><button type="button" class="btn" data-r="rrcancel" id="rRRX" hidden>Keep these dice</button></div></div>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").oninput = rollInput;
  rollFill();
  rollInput();
}
// what a player character can draw on to spend Determination: their values not challenged, and the mission's Directives
// a Trauma they can't pay the Stress for right now is left out (rules.js detUsable; 23rd Century Campaign Guide p. 21)
const detValues = c => detUsable(c, traumaOn()).concat((state.directives || []).map(d => "Directive: " + d));
// a value tile's detail: what drawing on a Trauma costs
const detTag = (c, v) => (t => (t ? html`<small>${t}</small>` : ""))(traumaTag(c, v, traumaOn()));
// Reputation in place of a department (Core p. 169), and the leader who Directs this roll (p. 289)
const repOn = () => !!($("#rRep") && $("#rRep").checked && !$("#rRepW").hidden);
const rollDirector = () => {
  const d = $("#rDir") ? charById($("#rDir").value) : null;
  return d && d !== rollWho() ? d : null;
};
// a players' ship rolling by itself (Core p. 223): its own system + department
function setAuto(sys, dept) {
  if (!$("#rAuS")) return;
  $("#rAuS").value = sys;
  $("#rAuD").value = dept;
  rollFill();
}
function rollFill() {
  const c = rollWho(),
    auto = autoShip(c);
  $("#rAutoP").hidden = !auto;
  // it can't assist itself
  if ($("#rShip")) {
    for (const o of $("#rShip").options) o.disabled = !!o.value && auto && o.value === c.id;
    if (auto && $("#rShip").value === c.id) {
      $("#rShip").value = "";
      $("#rAT").value = $("#rAD").value = 0;
    }
  }
  $("#rPick").hidden = !c || isShip(c);
  $("#rSqW").hidden = !(c && c.squad); // an assistant needn't use the leader's ratings (Core p. 256)
  $("#rCrewOnly").hidden = rollSide() !== "crew";
  // an NPC's value (Core p. 346): 3 Threat for Determination's benefit, so a Notable or Major NPC with values sees it too
  $("#rCrewOnly2").hidden = rollSide() !== "crew" && !npcValueOn(rollWho());
  const sh = $("#rShip") ? state.chars.find(x => x.id === $("#rShip").value) : null;
  if ($("#rShipPick")) $("#rShipPick").hidden = !sh;
  if (sh) {
    $("#rAT").value = (sh.systems[$("#rSys").value] || 0) + (sh.departments[$("#rSDept").value] || 0);
    $("#rAD").value = sh.departments[$("#rSDept").value] || 0;
    $("#rAF").checked = true;
  }
  // Direct (Core p. 289): the leader assists with Control + Command
  const dir = rollDirector();
  if (dir && $("#rAsst") && roll.dirId !== dir.id) {
    $("#rAsst").value = dir.id;
    $("#rAsA").value = "control";
    $("#rAsD").value = "command";
  } else if (!dir && roll.dirId && $("#rAsst") && $("#rAsst").value === roll.dirId) $("#rAsst").value = "";
  roll.dirId = dir ? dir.id : "";
  // a character assisting: their own attribute and department (the leader's to start with), their own focus (Core p. 255)
  // nobody assists themselves: the roller isn't offered as an assist
  if ($("#rAsst")) for (const o of $("#rAsst").options) o.disabled = !!o.value && !!c && o.value === c.id;
  let as = $("#rAsst") ? charById($("#rAsst").value) : null;
  if (as && as === c) {
    $("#rAsst").value = ""; // nobody assists themselves
    as = null;
  }
  if ($("#rAsstPick")) $("#rAsstPick").hidden = !as;
  if ($("#rAsFoc")) {
    const af = as ? list(as.focuses) : [];
    $("#rAsFoc").textContent = af.length ? as.name + "'s focuses: " + af.join(", ") + ". Tick the assist's focus below if one fits." : "";
    $("#rAsFoc").hidden = !af.length;
  }
  if (as) {
    if (!$("#rAsA").value) $("#rAsA").value = $("#rAttr").value || "";
    if (!$("#rAsD").value) $("#rAsD").value = $("#rDept").value || "";
    const a2 = $("#rAsA").value,
      d2 = $("#rAsD").value;
    // beside a ship assisting, the character is the second assist die; on their own, the first
    const k = sh ? "2" : "";
    $("#rAT" + k).value = a2 && d2 ? ((as.attributes || {})[a2] || 0) + ((as.departments || {})[d2] || 0) : 0;
    $("#rAD" + k).value = d2 ? (as.departments || {})[d2] || 0 : 0;
    if (!sh && roll.as2) $("#rAT2").value = $("#rAD2").value = 0;
    roll.as2 = !!sh;
    // a character's focus applies only when it fits what they do (Core p. 255): unticked when they are picked, like the
    // leader's; the GM ticks it if one of their focuses fits
    if (roll.asId !== as.id + k) {
      roll.asId = as.id + k;
      $("#rAF" + k).checked = false;
    }
  } else if (roll.as2) {
    $("#rAT2").value = $("#rAD2").value = 0;
    roll.as2 = false;
  }
  if (!as) roll.asId = "";
  // breaches on the assisting system are traits (Core p. 310): shown like a scene trait, set to harder to start with
  const sys = sh ? $("#rSys").value : "",
    bsh = auto ? c : sh, // its own system's breaches, when it rolls by itself
    bsys = auto ? $("#rAuS").value : sys,
    key = bsh ? bsh.id + ":" + bsys : "";
  if ($("#rSuiteW")) $("#rSuiteW").hidden = !sensorSuites(sh, sys);
  if ($("#rBreach") && roll.brKey !== key) {
    roll.brKey = key;
    const d = sysDamage(bsh, bsys, shotIgnore(bsh, bsys));
    $("#rBreach").innerHTML =
      d.n && !d.destroyed && !d.critical
        ? html`<div class="rtRow"><label for="rBr">${cap(bsys)} ${d.n === 1 ? "breach" : d.n + " breaches"} on ${bsh.name}</label><select id="rBr" data-pot="${d.n}"><option value="1">+${d.n} Difficulty</option><option value="0">No effect</option></select></div>
          <p class="hint">A breach is a trait. It usually makes a task that uses the system harder: 1 Difficulty for each breach.</p>`
        : "";
  }
  if (auto) {
    const a = $("#rAuS").value,
      d = $("#rAuD").value;
    $("#rTarget").value = a && d ? ((c.systems || {})[a] || 0) + ((c.departments || {})[d] || 0) : "";
    $("#rDeptV").value = d ? (c.departments || {})[d] || 0 : "";
    $("#rFocus").checked = true; // a ship always counts as having one (p. 178)
  } else if (c && isShip(c)) {
    $("#rTarget").value = (c.crewAttribute || 9) + (c.crewDepartment || 2);
    $("#rDeptV").value = c.crewDepartment || 2;
    $("#rFocus").checked = true;
  } else if (c) {
    const a = $("#rAttr").value,
      d = $("#rDept").value;
    $("#rTarget").value = a && d ? (c.attributes[a] || 0) + (c.departments[d] || 0) : "";
    $("#rDeptV").value = d ? c.departments[d] || 0 : "";
    // Reputation in place of the department (Core p. 169): main characters only
    if (repOn()) {
      const t = repTask(c, a);
      $("#rTarget").value = a ? t.target : "";
      $("#rDeptV").value = t.dept;
    }
  }
  // a character in the roster: the target and department come from their sheet, so the typed fields step aside
  $("#rManT").hidden = !!c;
  $("#rRepW").hidden = !(c && c.kind === "pc");
  if ($("#rRepW").hidden) $("#rRep").checked = false;
  $("#rRepH").textContent =
    c && c.kind === "pc" ? "Reputation " + repOf(c) + ": with someone who knows " + c.name + " only by reputation, never in disguise." : "";
  const fl = c && !isShip(c) ? list(c.focuses) : [],
    fp = roll.focusPick && fl.includes(roll.focusPick) ? roll.focusPick : "";
  // a character's focuses are tiles (No focus, or the one that fits); anyone else gets the plain switch
  const fs = $("#rFocusSel"),
    fsig = fl.join("|");
  if (fs.dataset.sig !== fsig) {
    fs.dataset.sig = fsig;
    fs.innerHTML = html`<option value="">No focus</option>${fl.map(f => html`<option value="${f}">${f}</option>`)}`;
    roll.focusName = fp;
  }
  if (fp && roll.focusName !== fp && !roll.focusSet) roll.focusName = fp;
  fs.value = $("#rFocus").checked && fl.includes(roll.focusName) ? roll.focusName : "";
  if (fl.length && !fs.value) $("#rFocus").checked = false;
  $("#rFocusW").hidden = !fl.length;
  $("#rFocusC").hidden = !!fl.length;
  $("#rFocusList").textContent = fp ? fp + " fits this attack, so it is picked: pick No focus if it doesn't apply." : "";
  $("#rFocusList").hidden = !fp;
  // More Latinum Than You Can Imagine (A&A p. 75): the NPC's Bargain tick
  if ($("#rLatW")) {
    $("#rLatW").hidden = !(npcValueOn(c) && hasSpecial(c, "More Latinum Than You Can Imagine"));
    if ($("#rLatW").hidden) $("#rLat").checked = false;
  }
  const po = $("#rPO");
  if (po) {
    // Determination needs a value of theirs, or a mission Directive, that fits what they're doing (Core p. 262)
    const nv = npcValueOn(c),
      pcDet = holdsDet(c) && c.det > 0,
      dv = holdsDet(c) ? detValues(c) : [],
      ok = (pcDet && dv.length > 0) || (nv && npcSpend(c, nvCost(c), state.threat, !!c.ally).ok);
    po.disabled = !ok;
    if (!ok) po.checked = false;
    $("#rPOL").textContent = nv
      ? "Use a value: " + nvCost(c) + " Threat, one die is set to 1"
      : "Spend 1 Determination: one die is set to 1" + (pcDet && !dv.length ? " (no value or Directive to draw on)" : "");
  }
}
// the Cochrane Medal of Excellence (Core p. 173): once a mission, Determination spent on a task with the medal's focus
// gives two benefits. The roller offers the second as a re-roll after Perfect Opportunity, when a focus is ticked (the GM
// confirms it is the medal's).
const cochReroll = (c, s) => !!c && c.kind === "pc" && !!roll.poPaid && !!(s && s.focus) && list(c.awards).includes("Cochrane Medal of Excellence") && !detUsed(c, "cochrane");
// Old as Dirt (Horta, Species p. 53): offered when a focus applies and the Difficulty is under the department, with a
// value or Directive to draw on; it and Perfect Opportunity are two ways to spend the same point, so one at a time
function oldAsDirtSync(id) {
  const w = $("#rOldW");
  if (!w) return;
  if (id === "rOld" && $("#rOld").checked) $("#rPO").checked = false;
  if (id === "rPO" && $("#rPO").checked) $("#rOld").checked = false;
  const c = rollWho(),
    s0 = c && c.kind === "pc" && !roll.applied && hasSpecial(c, "Old as Dirt") ? rollSetup() : null,
    ok = !!s0 && oldAsDirt(c, s0.focus, s0.diff, s0.dept) && detValues(c).length > 0;
  w.hidden = !ok;
  if (!ok) $("#rOld").checked = false;
}
// the Palm Leaf (awards.js): offered on a plain task when the group has the Momentum its Difficulty asks for (Momentum only: not an Immediate spend)
function palmSync() {
  const w = $("#rPalmW");
  if (!w) return;
  const c = rollWho(),
    fits = !roll.applied && !roll.attack && !roll.ship && !roll.shipAct && !roll.aid && palmOk(c, $("#rAttr").value, repOn() ? "" : $("#rDept").value),
    was = $("#rPalm").checked;
  $("#rPalm").checked = false;
  const s = fits ? rollSetup() : null,
    ok = !!s && s.diff > 0 && !s.fat.fails && state.momentum >= s.diff + s.xm.cost;
  w.hidden = !ok;
  $("#rPalm").checked = ok && was;
  if (ok) $("#rPalmL").textContent = palmText(s.diff);
}
// the Ship assisting list: ships here first, then ships in other scenes, each marked if it can't act
function shipOpts(here, away) {
  const o = x => html`<option value="${x.id}">${x.name}${sysDamage(x, "").critical ? " (critical damage)" : ""}</option>`,
    sn = id => (state.scenes.find(z => z.id === id) || {}).name || "another scene";
  return (
    html`<option value="">None</option>` +
    (away.length
      ? html`<optgroup label="In this scene">${here.map(o)}</optgroup><optgroup label="In another scene">${away.map(
          x => html`<option value="${x.id}">${x.name}, ${sn(x.sceneId)}${sysDamage(x, "").critical ? " (critical damage)" : ""}</option>`
        )}</optgroup>`
      : here.map(o).join(""))
  );
}
// Independent Weapon Power (TM p. 15): the energy weapon being fired ignores one breach on its ship's Weapons
const shotIgnore = (sh, sys) => (roll && roll.ship && roll.ship.iwp && sh && roll.ship.shipId === sh.id && sys === "weapons" ? 1 : 0);
// a ship that can't help: critical damage, or the chosen system destroyed (Core p. 311). The task can't be rolled.
function shipBlock() {
  const own = autoShip(rollWho()) ? rollWho() : null,
    sh = own || ($("#rShip") ? charById($("#rShip").value) : null),
    sys = own ? $("#rAuS").value : sh ? $("#rSys").value : "";
  if (!sh) return null;
  const d = sysDamage(sh, sys, shotIgnore(sh, sys));
  if (d.critical)
    return {btn: sh.name + " can't act", text: sh.name + " has critical damage and can take no actions (Core p. 311). Choose None, or another ship."};
  if (d.destroyed)
    return {
      btn: cap(sys) + " is destroyed",
      text: cap(sys) + " on " + sh.name + " is destroyed, so a task it would assist fails automatically (Core p. 311). Choose another system if the task allows it."
    };
  return null;
}
function traitMod() {
  return sceneTraitMod("#rTraits select, #rBreach select");
}
// the scene's traits, each easier, harder or no effect on this task: one block for the GM's roll and for a roll asked of a
// phone, so a roll comes out the same with or without a phone (council review M4, 12-16)
function sceneTraitsHtml(boxId, pre) {
  return cur().traits.length
    ? html`<div id="${boxId}"><p class="sub" style="margin:10px 0 0">Scene traits that affect this task</p><p class="hint">Ask: because of this trait, is the task easier or harder? That usually means 1 Difficulty down or up, times its Potency.</p>${cur().traits.map(
        (t, i) =>
          html`<div class="rtRow"><label for="${pre}${i}">${t.name}${t.potency > 1 ? " " + t.potency : ""}</label><select id="${pre}${i}" data-pot="${t.potency || 1}" data-trait="${t.name}"><option value="0">No effect</option><option value="1">+${t.potency || 1} Difficulty</option><option value="-1">−${t.potency || 1} Difficulty</option></select></div>`
      )}</div>`
    : "";
}
function sceneTraitMod(sel) {
  return [...document.querySelectorAll(sel)].reduce((a, el) => a + (parseInt(el.value, 10) || 0) * (parseInt(el.dataset.pot, 10) || 1), 0);
}
// the traits that changed it, for the log and the phone: "Darkness +1, Good light −1"
function sceneTraitWhy(sel) {
  return [...document.querySelectorAll(sel)]
    .filter(el => +el.value)
    .map(el => el.dataset.trait + " " + (+el.value > 0 ? "+" : "−") + (parseInt(el.dataset.pot, 10) || 1))
    .join(", ");
}
// what the roller's talents need to know about this roll (talentfx.js)
function talCtx(side, base, buy, buyT, buyM) {
  const sh = $("#rShip") ? charById($("#rShip").value) : null,
    as = $("#rAsst") ? charById($("#rAsst").value) : null,
    A = roll.attack,
    F = roll.ship;
  return {
    crew: side === "crew",
    attr: $("#rAttr").value,
    dept: repOn() ? "" : $("#rDept").value,
    focus: $("#rFocus").checked,
    focusName: "", // the GM's dialog only knows a focus applies, not which (an attack's pick is a guess)
    diff: base,
    buy,
    buyT,
    buyM,
    shipSys: sh ? $("#rSys").value : "",
    act: roll.shipAct ? roll.shipAct.kind : "", // a station or breach action (stations.js): "patch" is Damage Control
    shipAtk: !!F,
    aimed: !!(F && F.sys),
    atk: A ? (A.melee ? "melee" : "ranged") : "",
    opp: !!((A && A.opposed) || (F && F.opp) || oppOn()), // an opposed task (No Pain, No Gain doesn't work on one, p. 150)
    deadly: !!(A && A.deadly),
    oonUsed: !oonOk(rollWho(), state.missionNo || 1),
    po: $("#rPO").checked && !$("#rPO").disabled,
    asAttr: as ? $("#rAsA").value : "",
    asDept: as ? $("#rAsD").value : "",
    assisted: !!(as || sh), // someone or the ship assists (the Chief Medical Officer's benefit, Core p. 137)
    strafe: side === "crew" && !!(cur().strafeRe && cur().strafeRe.round === cur().round), // Strafing Run (play.js)
    xa: extraAssists(!!sh, num("rAT", 0), num("rAT2", 0)), // a second assistant who would cost 1 (Project Manager)
    // Controlled Force (24th Century Campaign Guide p. 22): the pool before this roll, and the number of player characters
    pool: state.threat,
    pcs: state.chars.filter(x => x.kind === "pc" && !x.practice).length
  };
}
// talents held by others in the scene that bear on this roll: the assistant, allies, the attack's target, and for a GM
// roll the player characters (Close Protection, Guile and Cunning)
function talOthers(who, side) {
  const T = roll.attack ? charById(roll.attack.targetId) : null,
    as = $("#rAsst") ? charById($("#rAsst").value) : null,
    near = state.chars.filter(x => x.sceneId === cur().id && !isShip(x) && !x.defeated && x !== who && isCrew(x)),
    // the other player characters, wherever they are: Collaboration and Methodical Planning need no presence (Core pp. 149 and 150)
    pcs = state.chars.filter(x => x.kind === "pc" && !x.defeated && x !== who && (!x.practice || x.sceneId === cur().id)),
    sh = $("#rShip") ? charById($("#rShip").value) : null,
    out = as ? [{c: as, role: "assist"}] : [];
  if (sh) out.push({c: sh, role: "ship"}); // the ship that assists (High-Resolution Sensors, Core p. 223)
  if (side === "crew") pcs.forEach(c => out.push({c, role: "ally"}));
  // a non-player character here who is hard to find (Guile and Cunning, The Shroud): GM-only, like this roller
  if (side === "crew") hiders(cur().id, who).forEach(c => out.push({c, role: "hider"}));
  if (T && !isShip(T)) out.push({c: T, role: "target"});
  if (side === "gm")
    near.forEach(c => {
      if (T && isCrew(T) && c !== T) out.push({c, role: "guard"});
      out.push({c, role: "foe"});
    });
  return out;
}
// a second major action or a Direct for this roll (Core p. 289): once a round, never both. Neither is an Immediate spend,
// so the crew pay both with Momentum only (pp. 260, 264, 289; rulings R184 and R98 in docs/rules/rulings.json)
const rollAtk = () => !!(roll.attack || roll.ship); // an Attack, in person or a ship's
function rollExtra(who, side) {
  const used = !!who && (isShip(who) ? !shipSecondOk(who) : extraMajorUsed(who, cur().round)),
    pool = side === "crew" ? state.momentum : Infinity,
    d0 = used ? null : rollDirector(),
    dShort = !!d0 && directCost(d0) > pool,
    dir = dShort ? null : d0,
    xc = extraMajorCost(who, rollAtk()),
    sShort = !used && !dir && xc > pool,
    second = !used && !dir && !sShort && !!($("#rXMaj") && $("#rXMaj").checked);
  return {used, dir, second, dShort, sShort, cost: second ? xc : dir ? directCost(dir) : 0};
}
const rSuiteCan = () => !!($("#rShip") && sensorSuites(charById($("#rShip").value), $("#rSys").value));
function rollSetup() {
  const who = rollWho(),
    fat = fatigueTask(who, $("#rAttr").value, 0),
    side = rollSide(),
    // a squad buys one die at most; its assist dice don't count (Allies and Adversaries p. 11)
    buy0 = $("#rPalm") && $("#rPalm").checked ? 0 : who && who.squad ? Math.min(1, num("rBuy", 0)) : num("rBuy", 0),
    db0 = diceBuy(num("rFree", 0), buy0),
    xm = rollExtra(who, side),
    // the Momentum left for dice once a Direct or a second major action is paid
    // the Palm Leaf: no dice, so none are bought
    palm = !!($("#rPalm") && $("#rPalm").checked && !$("#rPalmW").hidden),
    useM0 = side === "crew" && $("#rUseM").checked ? Math.min(Math.max(0, state.momentum - xm.cost), db0.cost) : 0,
    // Fatigued +1 (Core p. 278); within Reach of an enemy +1 unless it's a melee attack (p. 286); a second major action +1 (p. 289)
    base =
      Math.max(0, num("rDiff", 1) + traitMod()) +
      (fat.on ? 1 : 0) +
      reachDiff(who, !!(roll.attack && roll.attack.melee)) +
      (xm.second ? extraMajorDiff(who) : 0);
  roll.tal = roll.tal || {};
  if ($("#rTal")) talentRead(roll.tal);
  // talents can add free dice, remove one, change the Difficulty and complication range, and cost Momentum or Threat
  const tc = Object.assign(talCtx(side, base, db0.buy, db0.cost > useM0, useM0 > 0), diceBy(db0.free, db0.buy, useM0), {
      // The Spice of Life (Species p. 67): this attribute + department not yet used this mission
      newPair: !!who && !isShip(who) && !list(who.pairs).includes(rollPair()),
      // the minds here that telepathy can't reach, for the telepathy rows (rules.js telepathyMind)
      minds: rollMinds(who)
    }),
    rows = (who && !isShip(who) ? talentRows(who, tc) : []).concat(...talOthers(who, side).map(o => talentRows(o.c, tc, o.role))),
    tm = talentMods(rows, roll.tal, base),
    db = diceBuy(num("rFree", 0) + tm.free, buy0),
    // one assistant is free; each one after it costs 1 Momentum or adds 1 Threat (Core p. 255). A ship's assist doesn't
    // count: a ship action is helped by the ship and up to one character, unless the GM allows more (p. 178)
    // Project Manager (Technical Manual p. 11): the holder's project team assists at no extra cost
    xa = tm.freeAssist ? 0 : extraAssists(!!($("#rShip") && $("#rShip").value), num("rAT", 0), num("rAT2", 0)),
    // bonus Momentum with no success condition pays for bought dice first (Core p. 260; talentfx.js pre): it can't be saved
    bon = side !== "crew" || $("#rUseM").checked ? Math.min(tm.pre, db.cost) : 0,
    palmC = palm ? tm.diff : 0,
    cost = db.cost - bon + tm.cost + (palm ? 0 : xa) + xm.cost + palmC,
    // a Direct or a second major action comes out of Momentum and never becomes Threat (pp. 264, 289; ruling R184); the
    // rest from Momentum first only when "Pay with Momentum first" is ticked
    dirC = xm.cost + palmC,
    useM = side === "crew" ? Math.min(state.momentum, dirC + ($("#rUseM").checked ? cost - dirC : 0)) : 0,
    dept0 = clamp(num("rDeptV", 0), 0, 5),
    dept = tm.collab != null ? clamp(tm.collab, 0, 5) : dept0, // Collaboration: the ally's department rating
    ad = clamp(num("rAD", 0), 0, 5),
    // an NPC's value: 3 Threat, Personal first (Core p. 346)
    nvPay = $("#rPO").checked && !$("#rPO").disabled && npcValueOn(who) ? npcSpend(who, nvCost(who), state.threat, !!who.ally) : {personal: 0, pool: 0, add: 0},
    // a Deadly attack: 1 Threat, spent by an adversary or added by the crew or an ally (Core p. 290), unless a talent waives it
    dT = roll.attack && roll.attack.deadly && !tm.deadlyFree ? 1 : 0,
    // the roller's own Threat: bought dice and the like, its own talents' Threat, the Deadly cost and what a target's talent
    // makes the attacker pay (Don't Look Threatening). An NPC with Personal Threat may pay it from there (Core pp. 346 and
    // 347); everyone else spends it from the pool (an adversary) or adds it (the crew, an ally)
    pt = ptPays(who),
    own = (side === "gm" ? cost : cost - useM) + tm.ownT + dT + tm.atkT,
    pay = threatPay(pt ? Object.assign({}, who, {pthreat: Math.max(0, (who.pthreat || 0) - nvPay.personal), linkSpent: nvPay.link || 0}) : who, own, state.threat - nvPay.pool, side === "crew", pt),
    // Old as Dirt (Species p. 53): Determination for a success with no dice
    old = !!($("#rOld") && $("#rOld").checked && !$("#rOldW").hidden && !$("#rPO").checked);
  return {
    n: old || palm ? 0 : Math.max(1, db.n - tm.drop),
    old,
    palm,
    deptKey: repOn() ? "" : $("#rDept").value,
    buy: db.buy,
    cost,
    bon,
    xa,
    xm,
    side,
    useM,
    // Threat other people's talents add always goes into the pool (a target's Killer's Instinct, say)
    addT: (side === "crew" ? tm.threat - tm.ownT : tm.threat) + nvPay.add + pay.add,
    spendT: (side === "gm" ? tm.spendT - tm.ownT : tm.spendT) + nvPay.pool + pay.pool,
    // the Threat spent from the pool on bought dice alone (No Idle Threat gives it back)
    diceT: side === "gm" ? Math.min(db.cost - bon, pay.pool) : 0,
    nvPay,
    pay,
    dT,
    target: clamp(num("rTarget", 10) - dept0 + dept, 1, 20),
    dept,
    sdept: tm.crit ? dept * 2 : dept, // Dedicated Focus: dice at or under twice the department count 2
    focus: $("#rFocus").checked || tm.collab != null,
    diff: tm.diff,
    base,
    tmod: traitMod(),
    fat,
    range: clamp(num("rRange", 1) + tm.range, 1, MAX_RANGE),
    // Experimental Vessel (p. 216): the assisting ship's die has complication range +2; it is the first assist die when a
    // ship is picked (with a character too, the character's is the second)
    arange: (sh => (sh && protoAssist(sh) && (roll.as2 || !($("#rAsst") && $("#rAsst").value)) ? clamp(num("rRange", 1) + tm.range + 2, 1, MAX_RANGE) : 0))(
      $("#rShip") && charById($("#rShip").value)
    ),
    at: palm ? 0 : clamp(num("rAT", 0), 0, 20),
    ad,
    sad: tm.shipCrit ? ad * 2 : ad, // Hands-On Pilot: the same for the ship's die
    af: $("#rAF").checked,
    at2: palm ? 0 : clamp(num("rAT2", 0), 0, 20),
    ad2: clamp(num("rAD2", 0), 0, 5),
    af2: $("#rAF2").checked,
    as2: !!roll.as2, // the character assisting has the second die (Voice of Authority makes that one a 1)
    // Reroute Power to the system the ship assists with (Core p. 185): its die counts as a 1, complications count double
    reroute: !!($("#rShip") && rerouteBonus(charById($("#rShip").value), $("#rSys").value)),
    // Advanced Sensor Suites (Core p. 219): the ship may roll a second die when its Sensors assist, not with a breach there
    suite: rSuiteCan() && $("#rSuite").checked,
    manual: $("#rMode").value === "manual",
    po: $("#rPO").checked && !$("#rPO").disabled,
    one: tm.one,
    // Extraordinary Attribute X (Core p. 350): X automatic successes on tasks using that attribute
    auto: old || palm ? tm.diff : tm.auto + extraOf(who, $("#rAttr").value),
    ex: extraOf(who, $("#rAttr").value),
    assistOne: tm.assistOne,
    // the squad's members standing assist the leader, each with its own ratings (Allies and Adversaries p. 11)
    sq: who && who.squad && $("#rAttr").value && $("#rDept").value ? sqAssists(who, ($("#rSqA") && $("#rSqA").value) || $("#rAttr").value, ($("#rSqD") && $("#rSqD").value) || $("#rDept").value) : [],
    opp: oppInfo(), // someone resists (opposed.js)
    tm,
    rows
  };
}
// the attribute + department of this roll, as The Spice of Life counts them ("" with Reputation in place of a department)
const rollPair = () => ($("#rAttr") && $("#rDept") && !repOn() ? $("#rAttr").value + "+" + $("#rDept").value : "");
// the others in the scene whose minds telepathy can't reach (rules.js telepathyMind): [{name, m}]
const rollMinds = who =>
  state.chars
    .filter(x => x !== who && x.sceneId === cur().id && !isShip(x) && !x.defeated)
    .map(x => ({name: x.name, m: telepathyMind(x, speciesName(x))}))
    .filter(x => x.m);
// real dice (mockup E1): one box per die, in the foot so they never scroll away (common.js paintDiceBoxes)
function diceBoxes(s, c) {
  const sw = $("#rSqW");
  if (sw) sw.hidden = !(s.manual && !roll.applied && list(s.sq).length); // a squad's assist dice (Allies and Adversaries p. 11)
  const wrap = $("#rBoxes");
  if (!wrap) return {lead: 0, as: "", names: []};
  if (!s.manual || roll.applied) {
    wrap.hidden = true;
    wrap.dataset.sig = "";
    wrap.innerHTML = "";
    return {lead: 0, as: "", names: []};
  }
  const nm = x => (x ? (charById(x) || {}).name : "") || "",
    asC = $("#rAsst") ? nm($("#rAsst").value) : "",
    shC = $("#rShip") ? nm($("#rShip").value) : "",
    slots = [];
  // an assist die that counts as a 1 by itself (Voice of Authority, Reroute Power) needs no box
  if (s.at && !((s.assistOne && !s.as2) || s.reroute)) slots.push(["rADie", (!s.as2 && asC) || shC || "The assist"]);
  if (s.at && s.suite) slots.push(["rADie3", (shC || "The ship") + ", second"]);
  if (s.at2 && !(s.assistOne && s.as2)) slots.push(["rADie2", (s.as2 && asC) || "Second assist"]);
  return paintDiceBoxes(wrap, s.n, slots);
}
function rollInput(ev) {
  const id = ev && ev.target ? ev.target.id : "";
  if (id === "rCostN" && roll && roll.cost) {
    roll.costN = clamp(num("rCostN", 1), 1, 5);
    rollShow();
    addLog(roll.logText, cur().id, roll.logId);
    return;
  }
  rowMarks(); // the roller's row says Rolling (board.js)
  // a ship and a character can both assist: the character's die is then the second (rollFill)
  if ((id === "rAsst" || id === "rShip") && !($("#rShip") && $("#rShip").value) && !($("#rAsst") && $("#rAsst").value)) {
    $("#rAT").value = 0;
    $("#rAD").value = 0;
  }
  if (id === "rFocusSel") {
    roll.focusName = $("#rFocusSel").value;
    roll.focusSet = true;
    $("#rFocus").checked = !!roll.focusName;
  }
  if (["rWho", "rAttr", "rDept", "rShip", "rSys", "rSDept", "rAsst", "rAsA", "rAsD", "rDir", "rRep", "rLat", "rAuS", "rAuD"].includes(id)) rollFill();
  oppInput(id); // an opposed task: the resister's successes set the Difficulty (opposed.js)
  oldAsDirtSync(id);
  palmSync();
  const s = rollSetup(),
    c = rollWho(),
    need = autoShip(c) ? !$("#rAuS").value || !$("#rAuD").value : c && !isShip(c) && (!$("#rAttr").value || (!$("#rDept").value && !repOn())),
    gn = groupNote(c);
  talentSync(need ? [] : s.rows, roll.tal);
  pickSync("rWho");
  pickSync("rAttr", c && c.attributes && Object.assign({}, c.attributes, Object.fromEntries(shutAttrs(c).map(a => [a, "off"]))));
  pickSync("rDept", c && c.departments);
  if (autoShip(c)) {
    pickSync("rAuS", c.systems);
    pickSync("rAuD", c.departments);
  }
  $("#rGroup").textContent = gn;
  $("#rGroup").hidden = !gn;
  $("#rManual").hidden = !s.manual;
  if (id === "rSpT") roll.spTrait = $("#rSpT").value;
  if (id === "rGrank") roll.grank = $("#rGrank").checked;
  // Perfect Opportunity (Core p. 262): a player character's Determination names what they draw on before the roll
  const poPC = !!((($("#rPO") && $("#rPO").checked && !$("#rPO").disabled) || s.old) && c && c.kind === "pc"),
    poVals = poPC ? detValues(c) : [];
  if (roll.poVal && !poVals.includes(roll.poVal)) roll.poVal = null;
  $("#rPOV").hidden = !poPC;
  $("#rPOVals").style.setProperty("--k-cols", Math.min(3, poVals.length || 1));
  $("#rPOVals").innerHTML = poVals
    .map(v => html`<button type="button" class="k-tile k-small" data-r="poval" data-v="${v}" aria-pressed="${roll.poVal === v ? "true" : "false"}"><b>${v}</b>${detTag(c, v)}</button>`)
    .join("");
  const poNeed = poPC && !roll.poVal && !roll.applied;
  const miss = diceBoxes(s, c);
  $("#rGo").textContent = poNeed ? "Pick what they draw on" : s.manual ? (miss.lead ? miss.lead + (miss.lead === 1 ? " die" : " dice") + " to go" : miss.as ? "Count without " + miss.as + "'s die" : "Count the dice") : "Roll";
  if (s.palm && !poNeed) $("#rGo").textContent = "Spend " + s.diff + " Momentum: it succeeds";
  $("#rModeL").textContent = s.manual ? "Roll here" : "Type real dice";
  $("#rModeL").hidden = roll.applied;
  $("#rGo").hidden = roll.applied;
  $("#rForm").hidden = roll.applied;
  $("#rGo").disabled = need || s.fat.fails || (s.manual && miss.lead > 0) || poNeed;
  $("#rTgt").textContent = need ? "–" : s.target;
  // the summary names what is rolled: "Reason + Science, target 15"
  const au = autoShip(c),
    sa = au ? $("#rAuS").value : $("#rAttr").value,
    sd = au ? $("#rAuD").value : repOn() ? "Reputation" : $("#rDept").value;
  // the summary is a console readout (mockup J1): TARGET 15, then the attribute and department
  $(".rTgtL").textContent = "Target";
  const roOn = !!(c && (au || !isShip(c)) && sa && sd);
  $("#rRoA").hidden = $("#rRoD").hidden = !roOn;
  $("#rRoA").textContent = roOn ? cap(sa) : "";
  $("#rRoD").textContent = roOn ? cap(sd) : "";
  // real dice: the line over the boxes says exactly what to roll (mockup E1)
  const say = s.manual && !roll.applied && !need;
  $("#rBoxSay").hidden = !say;
  $("#rBoxSay").textContent = say ? "Roll " + s.n + (s.n === 1 ? " die" : " dice") + " for " + (c ? c.name : "the roller") + miss.names.map(n => ", 1 for " + n).join("") + ", then type what they show." : "";
  // the panel is named for who rolls, unless the roll was opened for something with its own title (an attack, a guard)
  const ttl = $("#dlgTitle"),
    want = c ? c.name + " rolls" : "Roll a task";
  if (ttl.textContent === "Roll a task" || ttl.textContent === roll.autoTitle) ttl.textContent = roll.autoTitle = want;
  // the readout beside Roll: dice, Difficulty and complication range, kept on the result (it sits in the pinned bar)
  $("#rRead").textContent = need
    ? ""
    : s.n + (s.n === 1 ? " die" : " dice") + ", Difficulty " + s.diff + ", complication on " + (s.range > 1 ? 21 - s.range + " to 20" : "20");
  const again = roll.applied && !roll.ship && !s.manual && !$("#rResult .atkBox");
  $("#rAgain").hidden = !again;
  $("#rAgain").textContent = roll.attack ? "Attack again" : "New roll, same setup";
  $("#rEdit").hidden = !roll.applied || !!roll.ship;
  $("#rNewG").hidden = roll.applied && !roll.ship;
  // after a plain task: Done saves what's left and closes; picking dice to re-roll has its own pair of buttons
  const rs = roll.setup,
    plainR = roll.applied && !!rs && !roll.attack && !roll.ship && !rs.opp && !roll.shipAct,
    rrOn = !!roll.rr;
  $("#rDone").hidden = !plainR || rrOn;
  // an attack that hit: applying it is the foot's main button (mockup G2)
  $("#rApply").hidden = !roll.applied || rrOn || !$("#rResult .atkHit"); // a hit only: an opposed miss has its own box
  shipFoot();
  if (plainR) $("#rDone").textContent = momLeft(rs.side, gLeft(spendOf(roll.spend || {}))).done;
  // a second attack this turn is a second major action (Core p. 289): Attack again is there, but not the main button
  $("#rAgain").classList.toggle("pri", !plainR && !roll.attack);
  $("#rAgain").title = roll.attack ? "A second attack this turn is a second major action: 2 " + (rs && rs.side === "gm" ? "Threat" : "Momentum") + " after a successful task, Difficulty +1 (Core pp. 289, 298)" : "";
  $("#rRR").hidden = $("#rRRX").hidden = !rrOn;
  // the button says what's still needed: a die, then (for Determination) the value drawn on
  const valNeed = roll.rrWhy === "det" && !roll.rrVal;
  // real dice: each re-rolled die needs its new value, 1 to 20
  roll.rrTyped = roll.rrTyped || {};
  document.querySelectorAll("#dlgBody [data-rrv]").forEach(x => (roll.rrTyped[x.dataset.rrv] = x.value));
  const typedNeed = !!(rs && rs.manual) && roll.picked.some(i => !(+roll.rrTyped[i] >= 1 && +roll.rrTyped[i] <= 20));
  $("#rRR").textContent = !roll.picked.length
    ? "Tap the dice to re-roll"
    : valNeed
      ? "Pick what they draw on"
      : typedNeed
        ? "Type the new values"
        : "Re-roll " + roll.picked.length + (roll.picked.length === 1 ? " die" : " dice");
  $("#rRR").disabled = !roll.picked.length || valNeed || typedNeed;
  if (rrOn) $("#rAgain").hidden = $("#rEdit").hidden = $("#rNewG").hidden = true;
  if (need) {
    $("#rCost").textContent = "Choose " + (au ? "a system" : "an attribute") + " and a department for " + c.name + " to roll.";
    return;
  }
  // Creation in Play (Core p. 143): an open department is set the first time a task uses it. The book says the player
  // may define it then, and gives no rating for one left blank, so the app asks for it (ruling R165)
  const dk = repOn() ? "" : $("#rDept").value;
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
  const sb = shipBlock();
  if (sb) {
    $("#rGo").disabled = true;
    $("#rGo").textContent = sb.btn;
    $("#rCost").textContent = sb.text;
    return;
  }
  const rch = reachDiff(c, !!(roll.attack && roll.attack.melee)),
    after = [
      s.tmod ? "traits" : "",
      s.fat.on ? "Fatigued +1" : "",
      rch ? "Reach +1" : "",
      s.xm.second && extraMajorDiff(c) ? "second major action +1" : "",
      s.diff !== s.base ? "talents" : ""
    ]
      .filter(Boolean)
      .join(" and ");
  // extra actions (Core p. 289): once a round; a Direct gives a major action without the +1
  if ($("#rXMaj")) {
    $("#rXMaj").disabled = s.xm.used || !!s.xm.dir || s.xm.sShort;
    if ($("#rXMaj").disabled) $("#rXMaj").checked = false;
  }
  if ($("#rDir")) $("#rDir").disabled = s.xm.used;
  $("#rXH").textContent = s.xm.used
    ? c.name + " has had a second major action this round: two is the most."
    : s.xm.dir
      ? s.xm.dir.name +
        " Directs: " +
        (s.xm.cost ? "1 Momentum" : "no cost (" + freeDirect(s.xm.dir) + ")") +
        ", and assists with Control + Command. No +1 Difficulty."
      : s.xm.dShort
        ? "Direct costs " + directCost(rollDirector()) + " Momentum and the group has " + state.momentum + ". It can't be paid with Threat."
        : s.xm.second
          ? s.xm.cost + (s.side === "gm" ? " Threat" : " Momentum") + ", after a successful task" + (extraMajorDiff(c) ? ", and +1 Difficulty." : ". No +1 Difficulty for them.") + (hasTalent(c, "Tactical Voice") ? " Tactical Voice: 1 less, if this one is Assist or Direct." : "") + (/^edosian$/i.test(String(speciesName(c) || "")) ? " An Edosian may take 1 Stress to skip the +1 (Species p. 40)." : "") + (swiftOne(c, rollAtk()) ? " Fire at Will: 1 less, if the first major action was also an Attack." : "")
          : s.xm.sShort && c
            ? "A second major action costs " + extraMajorCost(c, rollAtk()) + " Momentum and the group has " + state.momentum + ". It can't be paid with Threat."
            : "";
  $("#rXW").hidden = !c || (isShip(c) && !roll.applied && !shipSecondOk(c));
  let t =
    (after ? "Difficulty " + s.diff + " after " + after + ". " : "") +
    (s.ex ? "Extraordinary " + cap($("#rAttr").value) + " " + s.ex + ": " + s.ex + " automatic success" + (s.ex > 1 ? "es" : "") + " (Core p. 350). " : "") +
    (s.fat.needPick ? c.name + " is Fatigued: choose the attribute that shuts down on their card. " : "") +
    // Difficulty 0 (Core p. 254): no roll is needed and no Momentum comes of it, unless the GM chooses to roll
    (s.diff === 0 ? "Difficulty 0: it succeeds without a roll, with no Momentum. You may ask for a roll anyway: then every success is Momentum. " : "");
  if (s.cost)
    t +=
      (s.side === "gm"
        ? "Costs " + (s.cost + (s.dT || 0)) + " Threat" + (s.dT ? ", 1 of it for the Deadly attack" : "") + "." + (state.threat < s.spendT ? " Not enough: " + s.spendT + " must come from the pool, and it has " + state.threat + "." : "")
        : "Costs " + s.cost + ": " + s.useM + " Momentum" + (s.addT ? ", and adds " + s.addT + " Threat." : ".")) +
      (s.xa ? " That includes 1 for the second assistant: only the first is free (Core p. 255)." : "") +
      (s.xm.cost ? " That includes " + s.xm.cost + " for " + (s.xm.dir ? "Direct." : "the second major action.") : "");
  if (s.bon) t += " " + s.bon + " bonus Momentum pays for dice.";
  // Personal Threat pays first, unless the card's switch says the pool does (Core pp. 346 and 347: any combination)
  if (s.pay.personal && c)
    t +=
      " " + c.name + " pays " + s.pay.personal + " from Personal Threat" + (s.pay.pool ? " and " + s.pay.pool + " from the pool" : "") + (s.pay.add ? ", and adds " + s.pay.add + " to the pool" : "") + ".";
  if (s.arange && !roll.applied) t += " The ship is a prototype (p. 216): its die is a complication at " + (21 - s.arange) + " to 20.";
  if (s.reroute && !roll.applied) t += " Reserve Power is rerouted to " + cap($("#rSys").value) + ": the ship's die counts as a 1, and each complication counts as two.";
  if (s.suite && s.at && !roll.applied) t += " Advanced Sensor Suites: the ship rolls two dice" + (s.reroute ? ", and only one of them counts as a 1." : ".");
  // in a fight, assisting takes the assistant's turn (Core p. 291)
  const asw = $("#rAsst") && charById($("#rAsst").value);
  if (asw && !isShip(asw))
    t +=
      s.xm.dir === asw
        ? " Directing is " + asw.name + "'s major action this turn (Core p. 289)" + (asw.acted ? "; they have already acted." : ".")
        : noTurn(asw)
          ? " In a fight, " + asw.name + " has no turn of their own, but may assist once a round (Core p. 145)."
          : " In a fight, assisting uses up " +
          asw.name +
          "'s turn this round (Core p. 291)" +
          (asw.acted ? "; they have already acted." : ".");
  // free dice use up the extra-dice slots, so the stepper stops where a task reaches 5d20
  const mb = Math.min(diceBuy(num("rFree", 0) + ((s.tm && s.tm.free) || 0), 0).maxBuy, rollWho() && rollWho().squad ? 1 : 9);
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
    // Help shows the steps beside the controls; Roll stays (DESIGN.md decision 3)
    gd.hidden = !guideOn() || roll.applied;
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
        tlabel:
          cw && !isShip(cw) && $("#rAttr").value ? cap($("#rAttr").value) + " + " + (repOn() ? "Reputation" : cap($("#rDept").value)) : "",
        dept: s.sdept,
        focus: s.focus,
        diff: s.diff,
        tmod: s.tmod,
        range: s.range,
        at: s.at,
        ad: s.sad,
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
// Momentum spends offered after a task (Core p. 260): [key, name, cost each, what it does]
const SPENDS = [
  ["info", "Obtain Information", 1, "1 each: a question for the GM"],
  ["trait", "Create a trait", 2, "2: add a trait that follows from this task, or change, strengthen or remove one; once per task, and once a round in a conflict (pp. 260, 261)", 1],
  ["other", "Something else", 1, "1 each: any other spend"]
];
const spendOf = sp => SPENDS.reduce((a, [k, , each]) => a + (sp[k] || 0) * each, 0);
// bonus Momentum the roll's ticked talents give (talentfx.js): spent first, never saved
const gBonus = ok => (roll && roll.setup ? bonusMom(roll.setup.tm, ok !== false, roll.setup.diff, roll.setup.bon) : 0);
// the roll's own Momentum left after what is spent
const gLeft = spent => Math.max(0, (roll.mom || 0) - Math.max(0, spent - gBonus()));
// what the leftover Momentum does: the players' pool, allies' too, holds 6 (Core pp. 261 and 347); an adversary's goes to Threat
function momLeft(side, left) {
  if (side === "gm") return {put: left, lost: 0, text: left ? left + " left: Threat goes from " + state.threat + " to " + (state.threat + left) + "." : "None left.", done: left ? "Done: " + left + " to Threat" : "Done"};
  const put = Math.min(left, Math.max(0, 6 - state.momentum)),
    lost = left - put;
  return {
    put,
    lost,
    text: left ? left + " left: the pool goes from " + state.momentum + " to " + (state.momentum + put) + " of 6." + (lost ? " " + lost + " lost: the pool is full." : "") : "None left to save.",
    done: left ? "Done: " + put + " to the pool" + (lost ? ", " + lost + " lost" : "") : "Done"
  };
}
// a ship's hit: its button sits at the foot of the window, in sight, not under the spends (2027-01-01); gone once applied
function shipFoot() {
  const f = $("#rHitS"),
    b = $('#rResult .shipBox [data-r="shiphit"]');
  if (!f) return;
  f.hidden = !roll || !roll.applied || !!roll.rr || !b;
  if (!b) return;
  f.textContent = b.textContent;
  f.disabled = b.disabled;
  b.parentNode.hidden = true;
}
function rollShow() {
  const s = roll.setup,
    T = rollTally({
      dice: roll.dice,
      target: s.target,
      dept: s.sdept ?? s.dept,
      focus: s.focus,
      assist: roll.assist,
      at: s.at,
      ad: s.sad ?? s.ad,
      af: s.af,
      more: (roll.assist3 ? [{v: roll.assist3, at: s.at, ad: s.sad ?? s.ad, af: s.af, range: s.arange || 0}] : []).concat(roll.assist2 ? [{v: roll.assist2, at: s.at2, ad: s.ad2, af: s.af2}] : [], list(roll.sqDice)),
      diff: s.diff,
      range: s.range,
      arange: s.arange || 0,
      auto: s.auto || 0
    });
  const comp = T.comp,
    compA = T.compA || comp,
    lead = T.lead,
    aS = T.aS,
    total = T.total,
    comps = Math.max(0, T.comps * (s.reroute ? 2 : 1) - (roll.awComp || 0)), // the Legion of Honor ignores one (awards.js); Reroute Power: each complication counts as two (Core p. 185)
    ok = (roll.ok = T.ok),
    // Determination and the rules that read it after the roll (rules.js detRoll): Wrote the Book doubles the Momentum
    rw = rollWho(),
    dr = (roll.dr = detRoll(rw, {spent: !!roll.detSpent, ok, canSpend: !!rw && rw.det > 0 && detValues(rw).length > 0, dept: s.deptKey})),
    drawn = ok && !roll.cost ? roll.drawn || 0 : drawBack(), // added from the pool to spend with it (p. 261)
    mom = Math.max(0, T.mom * (dr.double ? 2 : 1) + drawn - (roll.spentM || 0)); // Momentum already spent on a station action's effect
  roll.mom = mom;
  {
    const who = rollWho(),
      name = who ? who.name : s.side === "gm" ? "NPC" : "Crew member",
      aname =
        autoShip(who) ? cap($("#rAuS").value) + " + " + cap($("#rAuD").value) + ", " : $("#rAttr") && !$("#rPick").hidden ? cap($("#rAttr").value) + " + " + (repOn() ? "Reputation" : cap($("#rDept").value)) + ", " : "";
    roll.logText =
      name +
      " rolled " +
      roll.dice.join(", ") +
      (roll.assist ? " with " + ((!s.as2 && $("#rAsst") && (charById($("#rAsst").value) || {}).name) || ($("#rShip") && (charById($("#rShip").value) || {}).name) || "assist") + " " + roll.assist + (roll.assist3 ? " and " + roll.assist3 : "") : "") +
      (roll.assist2 ? (roll.assist ? " and " : " with ") + ((s.as2 && $("#rAsst") && (charById($("#rAsst").value) || {}).name) || "a second assist") + " " + roll.assist2 : "") +
      (s.side === "crew" ? " (" + aname + "target " + s.target + ")" : "") +
      ": " +
      total +
      (total === 1 ? " success" : " successes") +
      " against Difficulty " +
      s.diff +
      ", " +
      (ok ? "success" + (mom > drawn ? ", " + (mom - drawn) + " Momentum" : "") : "failure") +
      (comps ? ", " + comps + (comps === 1 ? " complication" : " complications") : "") +
      "." +
      usedWords(s.tm) +
      (s.xm && s.xm.second ? " A second major action." : s.xm && s.xm.dir ? " Directed by " + s.xm.dir.name + "." : "") +
      (repOn() ? " Reputation in place of a department." : "");
  }
  if (s.palm) roll.logText = (rollWho() || {name: "The crew member"}).name + " succeeds without a roll, for " + s.diff + " Momentum: the Palm Leaf, used this mission (Core p. 174)." + usedWords(s.tm);
  // the result, answer first (mockups E2 to E4): the verdict, then each die with what it scored and why, then what to decide
  const who = rollWho(),
    pname = who ? who.name : s.side === "gm" ? "The NPC" : "The crew member",
    plain = !roll.attack && !roll.ship && !s.opp && !roll.shipAct,
    // a failure that may Succeed at a Cost (p. 259): a plain task if the GM allows it; an Area attack (pp. 226, 241), Warp (p. 296),
    // and a Daring task that isn't opposed with No Pain, No Gain (p. 150) always may
    canCost =
      (plain && s.side === "crew") ||
      (!!roll.attack && hasQ(pQuals(roll.attack), "Area")) ||
      (!!roll.ship && hasQ(roll.ship.qs, "Area")) ||
      (!!roll.shipAct && roll.shipAct.kind === "warp") ||
      (!!roll.attack && !roll.attack.opposed && roll.attack.melee && hasTalent(rw, "No Pain, No Gain")),
    cost = !ok && canCost && !!roll.cost, // succeed at a cost (Core p. 259): it works, with 1 more complication, or
    // more if the GM says so when offering it (p. 259; Technical Manual p. 27)
    costN = cost ? clamp(+roll.costN || 1, 1, 5) : 0,
    costSay = costN + (costN === 1 ? " more complication" : " more complications"),
    nComp = comps + costN,
    // typed real dice can be re-rolled too: the new values are typed in (12-16, council review M2)
    canRR = !(roll.ship && roll.ship.done),
    rr = !!roll.rr && canRR;
  if (cost) roll.logText += " It succeeds at a cost: " + costSay + ", no Momentum.";
  const capOf = (v, t, d, f, isComp) => {
    const sc = scoreDie(v, t, d, f);
    let a = sc === 2 ? "2 successes" : sc === 1 ? "1 success" : "No success",
      b = sc === 2 ? (v === 1 ? "a 1 counts twice" : "a focus, and " + v + " is at or under " + d) : sc === 1 ? v + " is at or under " + t : v + " is over " + t;
    if (isComp) {
      a += " and a complication";
      b = s.range > 1 ? 21 - s.range + " to 20 are complications" : "every 20 is one";
    }
    return [a, b];
  };
  const asName = x => (x ? (charById(x) || {}).name : "") || "";
  const as1 = (!s.as2 && $("#rAsst") && asName($("#rAsst").value)) || ($("#rShip") && asName($("#rShip").value)) || "Assist",
    as2n = (s.as2 && $("#rAsst") && asName($("#rAsst").value)) || "Second assist",
    tagged = !!(roll.assist || roll.assist2);
  const dcol = (v, i, t, d, f, label, cf) => {
    const isC = (cf || comp)(v),
      sc = scoreDie(v, t, d, f),
      [a, b] = capOf(v, t, d, f, isC),
      isA = i < 0;
    return html`<div class="rDie${rr && !isA ? " rrOn" : ""}"><span class="rDieWho">${label || ""}</span><button type="button" class="die${sc === 2 ? " crit" : sc === 1 ? " hit" : ""}${isC ? " comp" : ""}${roll.picked.includes(i) ? " pick" : ""}" data-r="pick" data-i="${i}"${isA || !canRR || rrGone(roll, i) ? " disabled" : ""} aria-pressed="${roll.picked.includes(i) ? "true" : "false"}" aria-label="${isA ? label + "'s die " : "Die "}${raw(v)}: ${a}">${raw(v)}</button><span class="rCap">${rr && roll.picked.includes(i) ? "Picked to re-roll" : a}<small>${b}</small></span></div>`;
  };
  const dice =
    roll.dice.map((v, i) => dcol(v, i, s.target, s.sdept ?? s.dept, s.focus, tagged && i === 0 ? pname : "")).join("") +
    (roll.assist ? dcol(roll.assist, -1, s.at, s.sad ?? s.ad, s.af, as1, compA) : "") +
    (roll.assist3 ? dcol(roll.assist3, -1, s.at, s.sad ?? s.ad, s.af, as1 + ", second die", compA) : "") +
    (roll.assist2 ? dcol(roll.assist2, -1, s.at2, s.ad2, s.af2, as2n) : "") +
    list(roll.sqDice).map(m => dcol(m.v, -1, m.at, m.ad, false, m.name)).join("");
  const pa = roll.attack && !roll.ship ? roll.attack : null,
    word = pa ? (ok ? "Hit" : "Miss") : ok ? "Success" : cost ? "Success, at a cost" : "Failure",
    line =
      total + (total === 1 ? " success" : " successes") + " against Difficulty " + s.diff +
      (ok ? (pa ? ": severity " + atkBase(pa) + ", " + (pa.deadly ? "Deadly." : "Stun.") : ".") : cost ? ". It works anyway: " + costSay + ", no Momentum." : ": " + (s.diff - total) + " short.");
  let h = html`<div class="rHead"><div class="rVerdict"><p class="rWord ${ok ? "ok" : cost ? "cost" : "bad"}">${word}</p><p class="rWhy">${line}</p>${
    canRR && !rr && rrLeft(roll) ? raw('<button type="button" class="btn rRRin" data-r="rrmode">Re-roll some dice</button>') : ""
  }</div><div class="dice rDice">${raw(dice)}</div></div>`;
  if ((roll.assist || roll.assist2) && lead === 0 && aS)
    h += '<p class="sub">The assist die succeeded, but it does not count because the leader scored no successes.</p>';
  if (rr) {
    // picking dice to re-roll (Core p. 262 Moment of Inspiration; talents; Aim): the reason is optional, Determination is paid
    // Determination needs a value of theirs, or a mission Directive, that fits what they're doing (Core p. 262)
    const pc = holdsDet(who),
      nv = npcValueOn(who),
      dvals = pc ? detValues(who) : [],
      why = [
        pc ? ["det", "Determination", !(who.det > 0) ? who.name + " has none" : dvals.length ? who.name + " has " + who.det : "no value or Directive to draw on", !(who.det > 0) || !dvals.length] : null,
        nv ? ["value", "A value", nvCost(who) + " Threat", !npcSpend(who, nvCost(who), state.threat, !!who.ally).ok] : null,
        cochReroll(who, s) ? ["coch", "Cochrane Medal", "Second benefit, once a mission", false] : null,
        // the talents that allow a re-roll on this roll, by name, each once; then any other the app doesn't know about
        ...rrTals().map((x, i) => ["tal" + i, x.name, (x.n === 1 ? "One die" : x.n === "pool" ? "The whole pool" : "Any dice") + (x.t ? ", " + x.t + " Threat" : ""), !!x.t && !npcSpend(who, x.t, state.threat, !!who.ally).ok]),
        ["talent", rrTals().length ? "Another talent" : "A talent", "", false],
        ["aim", "Aim", "", false]
      ].filter(Boolean);
    h += html`<div class="rSec"><p class="k-group-label">Pick the dice to re-roll${roll.dice.some((_, i) => rrGone(roll, i)) ? ": each die once" : ""}</p><p class="k-group-label">Re-rolled because of</p><div class="k-choice" style="--k-cols:${why.length}">${why.map(
      ([k, n, d, off]) =>
        html`<button type="button" class="k-tile" data-r="rrwhy" data-v="${k}" aria-pressed="${roll.rrWhy === k ? "true" : "false"}"${off ? " disabled" : ""}><b>${n}</b>${d ? html`<small>${d}</small>` : ""}</button>`
    )}</div>${
      roll.rrWhy === "det"
        ? html`<p class="k-group-label">Drawing on</p><div class="k-choice" style="--k-cols:${Math.min(3, dvals.length)}">${dvals.map(
            v => html`<button type="button" class="k-tile k-small" data-r="rrval" data-v="${v}" aria-pressed="${roll.rrVal === v ? "true" : "false"}"><b>${v}</b>${detTag(who, v)}</button>`
          )}</div>`
        : ""
    }${
      // real dice: the re-rolled dice are rolled at the table, and their new values typed here
      s.manual && roll.picked.length
        ? html`<p class="k-group-label">Real dice: the new values</p><div class="rRRTyped">${roll.picked.map(
            (i, k) =>
              html`<label>Die ${String(k + 1)} (was ${String(roll.dice[i])})<input type="number" inputmode="numeric" min="1" max="20" data-rrv="${String(i)}" value="${(roll.rrTyped || {})[i] || ""}"></label>`
          )}</div>`
        : ""
    }</div>`;
  } else {
    if (s.tm) h += talentResult(s.tm, ok, s.diff, s.bon);
    // No Idle Threat (A&A pp. 67, 82): on a failure, the Threat spent on bought dice comes back
    if (s.tm && s.tm.refund && !ok && s.diceT && roll.applied)
      h += roll.refunded
        ? html`<p class="sub">No Idle Threat: the ${s.diceT} Threat for bought dice came back.</p>`
        : html`<div class="rSec"><button type="button" class="btn" data-r="refund">No Idle Threat: get back the ${s.diceT} Threat spent on dice</button></div>`;
    // Out of Necessity (Species p. 61; ruling R122): a Deadly attack that succeeded gives its 1 Threat back, once a mission
    if (roll.applied && s.dT && ok && (roll.oonBack || (rollWho() && isCrew(rollWho()) && oonOk(rollWho(), state.missionNo || 1))))
      h += roll.oonBack
        ? html`<p class="sub">Out of Necessity: the 1 Threat for this Deadly attack came back. Used for this mission.</p>`
        : html`<div class="rSec"><button type="button" class="btn" data-r="oon">Out of Necessity: take back the 1 Threat for Deadly (once a mission)</button></div>`;
    h += awardBox(rollAwards(ok, comps));
    if (roll.shipAct) h += shipActBox(ok || cost, mom);
    if (roll.aid) h += aidBox(ok || cost);
    // the failure first: succeeding at a cost adds a complication below
    if (canCost && !ok)
      h += html`<div class="rSec"><p class="k-group-label">The failure</p><div class="k-choice" style="--k-cols:2"><button type="button" class="k-tile" data-r="cost" data-v="0" aria-pressed="${cost ? "false" : "true"}"><b>It fails</b></button><button type="button" class="k-tile" data-r="cost" data-v="1" aria-pressed="${cost ? "true" : "false"}"><b>Succeed at a cost</b><small>If failing would stall the story: ${cost ? costSay : "1 or more complications"}, no Momentum</small></button></div>${cost ? html`<label for="rCostN">Complications it costs (say how many when you offer it)</label><select id="rCostN">${[1, 2, 3, 4, 5].map(n => html`<option${n === costN ? " selected" : ""}>${String(n)}</option>`)}</select>` : ""}</div>`;
    // each complication is its own decision: a trait in the scene, or Threat (the players' side trades it, the GM buys it off)
    if (nComp) {
      roll.cdec = (roll.cdec || []).slice(0, nComp);
      const gm = s.side === "gm";
      h += html`<div class="rSec"><p class="k-group-label">${nComp}${nComp === 1 ? " complication: something goes wrong" : " complications: things go wrong"}</p>${
        roll.ship ? html`<p class="sub">On an attack, you can also take 1 off the damage for each (below).</p>` : ""
      }${Array.from({length: nComp}, (_, i) => {
        const d = roll.cdec[i] || {};
        return html`<div class="rComp"><span class="rCompN">Complication ${i + 1}<small>${cost && i >= comps ? "the cost" : comps > 1 ? "" : ""}</small></span>
          <button type="button" class="k-tile k-small" data-r="ctrait" data-i="${i}" aria-pressed="${d.k === "trait" ? "true" : "false"}"><b>Add it as a trait</b><small>${d.done ? "Added: " + d.name : "Name the problem"}</small></button>
          <button type="button" class="k-tile k-small" data-r="comp" data-i="${i}" data-n="2"${gm ? ' data-gm="1"' : ""} aria-pressed="${d.k === "threat" ? "true" : "false"}"${gm && d.k !== "threat" && state.threat < 2 ? " disabled" : ""}><b>${gm ? "Buy it off" : "Trade it for Threat"}</b><small>${gm ? "2 Threat (you have " + state.threat + ")" : "The GM gains 2"}</small></button>
          ${d.k === "trait" && !d.done ? html`<div class="rCompT"><input id="rCt${i}" type="text" maxlength="60" placeholder="The problem, such as Coolant leak" aria-label="Complication ${i + 1}: the problem"><button type="button" class="btn" data-r="ctadd" data-i="${i}">Add to the scene</button></div>` : ""}</div>`;
      })}</div>`;
    }
    if (nComp) h += seeAllBox(nComp);
    h += drawBox(ok, mom);
    // positions.js: the Guard it was for, Aim before an attack, Stress recovered with this roll's Momentum
    h += html`${guardBox(ok)}${aimNote()}${recoverBox(ok, mom)}${coreBox(ok)}${detBox(dr, mom)}`;
    // a plain task's Momentum: spends with − and +, the rest to the pool (or Threat), all shown before Done (mockup E2)
    const bm = plain ? gBonus(ok) : 0;
    if (plain && mom + bm) {
      const sp = (roll.spend = roll.spend || {info: 0, trait: 0, other: 0});
      let spent = spendOf(sp);
      while (spent > mom + bm) {
        const k = sp.other ? "other" : sp.info ? "info" : "trait";
        sp[k]--;
        spent = spendOf(sp);
      }
      const left = mom + bm - spent,
        m = momLeft(s.side, gLeft(spent));
      h += html`<div class="rSec rMom"><div class="rMomHead"><span class="k-group-label">${mom} Momentum${drawn ? ", " + drawn + " from the pool" : " from this roll"}${bm ? ", and " + bm + " bonus to spend now" : ""}</span><span class="k-pips">${raw(
        '<span class="k-pip rSpent"></span>'.repeat(spent) + '<span class="k-pip" data-full></span>'.repeat(left)
      )}</span><span class="sub">${(spent ? spent + " spent. " : "") + m.text}</span><button type="button" class="lnk" data-r="spends">What can it buy?</button></div><div class="rSpends">${SPENDS.map(
        ([k, n, each, d, mx]) =>
          html`<div class="rSpend${sp[k] ? " on" : ""}"><span><b>${n}</b><small>${d}</small></span><button type="button" class="stepB" data-r="sp" data-k="${k}" data-d="-1" aria-label="One less ${n}"${sp[k] ? "" : " disabled"}>−</button><output aria-label="${n}">${sp[k]}</output><button type="button" class="stepB" data-r="sp" data-k="${k}" data-d="1" aria-label="One more ${n}"${left >= each && !(mx && sp[k] >= mx) ? "" : " disabled"}>+</button></div>`
      )}</div>${sp.trait ? html`<input id="rSpT" type="text" maxlength="60" placeholder="The new trait, such as Sensor lock" aria-label="The trait Momentum creates" value="${roll.spTrait || ""}">${s.side === "crew" && awLeft(who, AW.grankite) ? html`<label class="chk"><input id="rGrank" type="checkbox"${roll.grank ? " checked" : ""}> Grankite Order of Tactics: the trait is a strategy or tactic, so 1 more Potency. Once a mission.</label>` : ""}` : ""}</div>`;
    }
  }
  h += '<div class="trkBtns">';
  // an NPC's attack puts its leftover Momentum into Threat from the hit box itself (attack.js), so it can't be lost or paid twice
  if (!rr && !plain && mom && !roll.ship && !roll.attack && !roll.bankDone)
    h +=
      s.side === "gm"
        ? html`<button type="button" class="btn pri" data-r="bank">Add ${mom} to Threat</button>`
        : html`<label for="rBank" class="sub">Momentum to save</label>
          <input id="rBank" type="number" inputmode="numeric" min="0" max="${mom}" value="${mom}">
          <button type="button" class="btn pri" data-r="bank">Save to pool</button>`;
  if (!rr && !plain) h += '<button type="button" class="btn" data-r="spends">Momentum spends</button>';
  h += '</div><p class="sub" id="rNote"></p>';
  if (s.opp) h = h.replace('<div class="trkBtns">', html`${oppBox(ok, total)}<div class="trkBtns">`);
  if (roll.attack) {
    const box = attackBox(ok || cost, mom, oppGain(s.diff, total));
    h = h.replace('<div class="trkBtns">', html`${raw(box)}<div class="trkBtns">`);
  }
  if (roll.ship) {
    dlg.shot = {f: roll.ship, mom, comps, logText: roll.logText, logId: roll.logId, redraw: rollShow};
    const box = shipHitBox(ok || cost, mom, s.diff - total, comps);
    h = h.replace('<div class="trkBtns">', html`${raw(box)}<div class="trkBtns">`);
  }
  $("#rResult").innerHTML = h;
  if (roll.attack) attackCalc();
  if (roll.ship) shipBoxCalc();
  shipFoot();
}
// the awards this result can use (awards.js awardAfter)
function rollAwards(ok, comps) {
  const s = roll.setup,
    c = rollWho(),
    dir = s.xm && s.xm.dir,
    die = dir ? (s.as2 ? roll.assist2 : roll.assist) || 0 : 0;
  if (!roll.applied || s.side !== "crew" || roll.bankDone || (roll.ship && roll.ship.done)) return [];
  return awardAfter(c, {ok, comps, mom: !roll.cost, honored: !!roll.awHonor, threat: s.cost > s.useM && s.buy > 0, pike: awLeft(dir, AW.pike) > 0, dirName: dir ? dir.name : "", dirDie: die});
}
// one of them is used. k: awardAfter's
function rollAward(k) {
  const s = roll.setup,
    c = rollWho(),
    x = rollAwards(roll.ok, 9).find(y => y.k === k);
  if (!x) return;
  if (k === "cite") {
    citeRoll(c, d20());
    return rollShow();
  }
  awMark(k === "pike" ? s.xm.dir : c, x.n, 1);
  if (k === "pike") {
    if (s.as2) roll.assist2 = 1;
    else roll.assist = 1;
  } else if (k === "legcomp") roll.awComp = (roll.awComp || 0) + 1;
  else {
    awBonus(s.tm, x.n);
    roll.awB = list(roll.awB).concat(x.n);
    if (k === "honor") roll.awHonor = true;
    if (roll.ship) roll.ship.aw = (roll.ship.aw || 0) + 2;
  }
  addLog((k === "pike" ? s.xm.dir.name : c.name) + ": " + x.n + ", used this mission. " + (k === "pike" ? "The assisting die counts as a 1." : k === "legcomp" ? "One complication is ignored." : "2 bonus Momentum, to spend now.") + " (Core p. " + (k === "pike" ? 173 : 174) + ")", cur().id);
  save();
  renderRoster();
  rollShow();
  rollInput();
  addLog(roll.logText, cur().id, roll.logId);
}
// a re-roll turned the success into a failure: the bonus Momentum was never gained, so the award isn't used
function rollAwardBack() {
  if (roll.ok || !list(roll.awB).length) return;
  roll.awB.forEach(n => awMark(rollWho(), n, -1));
  awUnbonus(roll.setup.tm);
  if (roll.ship) roll.ship.aw = 0;
  roll.awB = [];
  roll.awHonor = false;
  save();
}
// after a success, Momentum from the pool may be spent with the roll's own (Core p. 261), and an adversary's side may use
// Threat (p. 265). It is taken as it is added; what isn't spent goes back when the roll ends (drawBack)
function drawBox(ok, mom) {
  const gm = roll.setup.side === "gm",
    n = roll.drawn || 0,
    have = gm ? state.threat : state.momentum;
  if (!ok || roll.cost || roll.bankDone || (roll.ship && roll.ship.done) || (!have && !n)) return "";
  return html`<div class="rSec"><div class="rSpend${n ? " on" : ""}"><span><b>${gm ? "Use Threat too" : "Use the group pool too"}</b><small>${gm ? "Threat" : "The pool"} has ${have}. What you don't spend goes back.</small></span><button type="button" class="stepB" data-r="draw" data-d="-1" aria-label="One less from ${gm ? "Threat" : "the pool"}"${n && mom - spendOf(roll.spend || {}) > 0 ? "" : " disabled"}>−</button><output aria-label="From ${gm ? "Threat" : "the pool"}">${n}</output><button type="button" class="stepB" data-r="draw" data-d="1" aria-label="One more from ${gm ? "Threat" : "the pool"}"${have ? "" : " disabled"}>+</button></div></div>`;
}
// the roll ends, or stops being a success: what was drawn and not spent goes back. Gives 0, what is left drawn
function drawBack() {
  const n = roll && roll.drawn ? Math.min(roll.drawn, roll.mom || 0) : 0;
  if (roll) roll.drawn = 0;
  if (n) {
    if (roll.setup && roll.setup.side === "gm") state.threat += n;
    else state.momentum = Math.min(6, state.momentum + n);
    save();
    pools();
  }
  return 0;
}
$("#dlg").addEventListener("close", drawBack);
// after the roll: Wrote the Book's doubled Momentum, Unyielding Resolve's point back, Deep Determination's purchase
function detBox(dr, mom) {
  const c = rollWho(),
    left = mom - spendOf(roll.spend || {});
  if (!c || !(dr.double || dr.unyielding || dr.deep)) return "";
  return html`<div class="rSec">${dr.double ? html`<p class="sub">Wrote the Book: Determination was spent on this Engineering task and it succeeded, so its Momentum is doubled (Technical Manual p. 11).</p>` : ""}${
    dr.unyielding && !roll.uyDone && !roll.cost
      ? html`<p class="sub">Unyielding Resolve: Determination was spent on this task and it failed. Once nothing more will change the result, ${c.name} regains the point (Species p. 14).</p><div class="cardBtns"><button type="button" class="btn" data-r="detx" data-v="uy">Regain the point</button></div>`
      : ""
  }${
    dr.deep && left + state.momentum >= DEEP_COST
      ? html`<p class="sub">Deep Determination: ${c.name} succeeded without spending Determination. Once a mission, ${DEEP_COST} Momentum then buys 1 (Species p. 68).</p><div class="cardBtns"><button type="button" class="btn" data-r="detx" data-v="deep">${DEEP_COST} Momentum${left >= DEEP_COST ? " from this roll" : left ? " (" + left + " from this roll, " + (DEEP_COST - left) + " from the pool)" : " from the pool"} for 1 Determination</button></div>`
      : ""
  }</div>`;
}
// The Spice of Life (Species p. 67): the holder's attribute + department pair counts as used this mission, and a ticked row
// puts 1 Momentum into the pool before the dice (roster.js clears c.pairs as the mission ends)
function rollGain(c, s) {
  const pr = rollPair();
  if (c && !isShip(c) && pr && hasTalent(c, "The Spice of Life") && !list(c.pairs).includes(pr)) c.pairs = list(c.pairs).concat(pr);
  if (!(s.tm && s.tm.gain)) return;
  const was = state.momentum;
  state.momentum = Math.min(6, state.momentum + s.tm.gain);
  addLog((c ? c.name : "The crew") + ": The Spice of Life, 1 Momentum into the pool before rolling (now " + state.momentum + (state.momentum === was ? ": the pool is full" : "") + ").", cur().id);
}
// See All, Admit Nothing (Species p. 127): whenever a non-player character suffers a complication, a holder may add 1
// Momentum. One the GM buys off counts too: the NPC suffers it, then it is bought off (Core pp. 265, 326; ruling R145).
// Any player
// character may hold it, Defeated or not: the talent sets no such condition.
const seeAllWho = () => state.chars.filter(x => x.kind === "pc" && !x.practice && hasTalent(x, "See All, Admit Nothing"));
function seeAllBox(nComp) {
  const who = rollWho(),
    h = seeAllWho()[0];
  if (!h || (who ? isCrew(who) || isShip(who) : roll.setup.side !== "gm")) return ""; // an allied NPC counts too
  const n = nComp;
  if (roll.seeAll) return html`<p class="sub">See All, Admit Nothing (${h.name}): ${String(roll.seeAll)} Momentum added.</p>`;
  return n > 0 ? html`<div class="rSec"><button type="button" class="btn" data-r="seeall" data-n="${String(n)}">See All, Admit Nothing: add ${String(n)} Momentum</button><p class="sub">${h.name}'s talent: 1 Momentum for each complication the NPC suffers (Species p. 127), bought off or not.</p></div>` : "";
}
// complication i as Threat (dir 1) or taken back (dir -1)
function compThreat(i, dir) {
  const gm = roll.setup.side === "gm";
  state.threat = Math.max(0, state.threat + (gm ? -2 : 2) * dir);
  addLog(dir > 0 ? (gm ? "Spent 2 Threat to buy off a complication." : "A complication traded for 2 Threat.") : "Complication " + (i + 1) + ": the Threat is taken back.", cur().id);
  save();
  pools();
}
onDlg("r", b => {
  if (!roll) return;
  const a = b.dataset.r;
  if (a === "new") {
    const c = rollWho();
    closeDlg();
    return openRoll(c);
  }
  if (a === "aw") return rollAward(b.dataset.k);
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
      assist2: null,
      assist3: null,
      as2: roll.as2,
      picked: [],
      tal: roll.tal,
      attack: roll.attack ? Object.assign({}, roll.attack, {sevAdded: 0, warned: false}) : undefined,
      focusPick: roll.focusPick,
      poVal: roll.poVal,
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
      assist = null,
      assist2 = null,
      assist3 = null; // Advanced Sensor Suites: the ship's second die
    if (s.old || s.palm) dice = []; // Old as Dirt and the Palm Leaf: no dice, the success is automatic (rollSetup's auto)
    else if (s.manual) {
      dice = ($("#rDice").value.match(/\d+/g) || [])
        .map(Number)
        .filter(v => v >= 1 && v <= 20)
        .slice(0, 5);
      if (dice.length < 1) {
        $("#rResult").innerHTML = '<p class="alert">Type the numbers that were rolled, for example 3 16 20.</p>';
        return;
      }
      const av = num("rADie", 0),
        av2 = num("rADie2", 0);
      if (s.at && av >= 1 && av <= 20) assist = av;
      if (s.at2 && av2 >= 1 && av2 <= 20) assist2 = av2;
      if (s.at && ((s.assistOne && !s.as2) || s.reroute)) assist = 1;
      if (s.at2 && s.assistOne && s.as2) assist2 = 1;
      const av3 = num("rADie3", 0);
      if (s.at && s.suite && av3 >= 1 && av3 <= 20) assist3 = av3;
    } else {
      // an NPC's Deadly attack costs 1 Threat (Core p. 290): in s.spendT, unless its Personal Threat pays it (rollSetup)
      const need = s.spendT + shipRollCost().spend;
      if (!roll.applied && need > state.threat) {
        $("#rResult").innerHTML =
          html`<p class="alert">Not enough Threat for this roll: it needs ${need} from the pool${s.dT && s.side === "gm" ? ", including 1 for the Deadly attack" : ""}${s.pay.personal ? " after " + s.pay.personal + " Personal Threat" : ""}, and you have ${state.threat}.</p>`;
        return;
      }
      dice = Array.from({length: s.n}, d20);
      if (s.po) dice[0] = 1;
      if (s.one) dice[s.po && dice.length > 1 ? 1 : 0] = 1; // Meticulous: one die counts as a 1
      if (s.at) assist = (s.assistOne && !s.as2) || s.reroute ? 1 : d20(); // Voice of Authority, or Reroute Power: the die counts as a 1
      if (s.at2) assist2 = s.assistOne && s.as2 ? 1 : d20();
      if (s.at && s.suite) assist3 = d20(); // the second ship die is rolled even with rerouted power (p. 219)
    }
    if (!roll.applied) {
      const sx = shipRollCost();
      shipRollPaid();
      shipTurnUsed(rollWho(), s.xm.second);
      state.momentum -= s.useM;
      state.threat = Math.max(0, state.threat + s.addT - s.spendT + sx.add - sx.spend);
      rollGain(rollWho(), s);
      s.tm.aw.forEach(n => awMark(rollWho(), n, 1)); // the awards ticked before the roll (awards.js)
      if (s.palm) awMark(rollWho(), AW.palm, 1);
      if (roll.attack) roll.attack.talSev = (s.tm && s.tm.sev) || 0; // To Battle!
      if (roll.attack) roll.attack.sqSev = rollWho() && rollWho().squad ? sqBonus(rollWho()) : 0; // a squad (A&A p. 11)
      // the Deadly cost is in s.addT or s.spendT (Killer's Instinct and the like waive it: rollSetup)
      const c = rollWho();
      if (c && s.pay.personal) {
        c.pthreat = Math.max(0, (c.pthreat || 0) - s.pay.personal);
        addLog(c.name + " pays " + s.pay.personal + " of the roll's Threat from Personal Threat (Core p. " + (s.side === "crew" ? "347" : "346") + ").", cur().id);
      }
      // the Adjunct Drone's share (Interlink Node); Nalok's rule looks at the roll's whole spend, below
      const lk = c && !isCrew(c) ? npcPaid(c, s.pay, {nalok: false}) : "";
      if (lk) addLog(c.name + "'s roll:" + lk, cur().id);
      if (s.po && c && npcValueOn(c)) {
        c.pthreat = Math.max(0, (c.pthreat || 0) - s.nvPay.personal);
        addLog(c.name + " uses a value: " + nvCost(c) + " Threat (" + payWords(s.nvPay) + "), one die set to 1 (Core p. 346)." + npcPaid(c, s.nvPay, {nalok: false}), cur().id);
      } else if ((s.po || s.old) && c && c.det > 0) {
        c.det -= 1;
        roll.detSpent = true; // Unyielding Resolve, Wrote the Book, Deep Determination read it (rules.js detRoll)
        roll.poPaid = !!s.po; // the Cochrane Medal's second benefit can be a re-roll
        if (roll.poVal) noteValueUse(c, roll.poVal, "+"); // a value used: it counts at the end of the mission (develop.js)
        addLog(
          c.name +
            " spends 1 Determination" +
            (roll.poVal ? ", drawing on \u201c" + roll.poVal + "\u201d" : "") +
            (s.old ? ": the task succeeds without a roll (Old as Dirt, Species p. 53)." : ": one die is set to 1 (Perfect Opportunity, Core p. 262).") +
            (roll.poVal ? traumaPaid(c, roll.poVal) : "") + // a Trauma's Stress (play.js)
            detChanged(c, -1, {task: {diff: s.diff}}).text,
          cur().id
        );
      }
      // The Will of the Prophets (play.js): the Threat the GM paid in one go for this roll
      // (the Deadly 1 is in spendT or pay.personal now; Personal Threat counts as Threat the GM spent)
      const spentAll = s.spendT + sx.spend + ((s.pay && s.pay.personal + (s.pay.link || 0)) || 0) + ((s.po && c && npcValueOn(c) && s.nvPay.personal + (s.nvPay.link || 0)) || 0);
      if (s.side === "gm") threatSpent(spentAll);
      // Nalok's rule (A&A p. 59, R124): the roll's Threat spent at once; back to Personal Threat if any of it came from there
      if (s.side === "gm" && c && !isCrew(c)) {
        const nk = nalokCheck(c, spentAll, ((s.pay && s.pay.personal) || 0) + ((s.po && npcValueOn(c) && s.nvPay.personal) || 0));
        if (nk) addLog(c.name + ":" + nk, cur().id);
      }
      roll.applied = true;
      if (s.reroute) {
        const rs = charById($("#rShip").value),
          sys = $("#rSys").value;
        addLog(rs.name + ": the power rerouted to " + cap(sys) + " is used on this roll: the ship's die counts as a 1, each complication as two.", cur().id);
        rerouteUse(rs, sys);
      }
      if (c && !isShip(c)) {
        stanceTurn(c, false); // a turn in a later round: their Guard has ended (positions.js)
        if (s.xm.second || s.xm.dir) c.xMaj = cur().round;
        // Direct is the leader's major action, so it is their turn (Core p. 289)
        if (s.xm.dir && !s.xm.dir.acted) {
          if (isCrew(s.xm.dir)) crewActed(s.xm.dir);
          else s.xm.dir.acted = true;
          turnDone(s.xm.dir);
        }
      }
      const A = roll.attack && !s.xm.dir && state.chars.find(x => x.id === roll.attack.attackerId);
      if (A && !isShip(A) && !A.acted && takesTurns(A)) {
        if (isCrew(A)) crewActed(A);
        else A.acted = true;
        turnDone(A);
      }
      if ((roll.shipAct && roll.shipAct.kind !== "repair") || roll.ship || (roll.aid && roll.aid.k !== "heal")) actDone(c);
      save();
      pools();
      renderRoster();
      renderScene();
    }
    roll.setup = s;
    roll.dice = dice;
    // the squad's assist dice (Allies and Adversaries p. 11): rolled, or typed with real dice
    const typed = s.manual ? ($("#rSqDice").value.match(/\d+/g) || []).map(Number).filter(v => v >= 1 && v <= 20) : [];
    roll.sqDice = list(s.sq).map((m, i) => Object.assign({}, m, {v: s.manual ? typed[i] || 0 : d20(), range: s.range})).filter(m => m.v);
    roll.assist = assist;
    roll.assist2 = assist2;
    roll.assist3 = assist3;
    roll.picked = [];
    roll.logId = uid(); // before rollShow, so a ship hit's log line replaces this one instead of repeating it
    rollShow();
    rollInput();
    $("#dlgBody").scrollTop = 0; // the answer first
    addLog(roll.logText + (roll.repeat ? " (rolled again, same setup)" : ""), cur().id, roll.logId);
    return;
  }
  // picking dice to re-roll (mockup E4): tapping a die starts it with that die picked
  if (a === "pick") {
    const i = +b.dataset.i;
    if (i < 0 || rrGone(roll, i)) return; // each die once (R175)
    roll.rr = true;
    roll.picked = roll.picked.includes(i) ? roll.picked.filter(x => x !== i) : roll.picked.concat(i);
    rollShow();
    return rollInput();
  }
  if (a === "rrmode" || a === "rrcancel") {
    roll.rr = a === "rrmode";
    roll.picked = [];
    roll.rrTyped = {};
    roll.rrWhy = roll.rrVal = null;
    rollShow();
    return rollInput();
  }
  if (a === "rrwhy") {
    roll.rrWhy = roll.rrWhy === b.dataset.v ? null : b.dataset.v;
    roll.rrVal = null;
    const T = rrTal();
    if (T && T.n === "pool") roll.picked = roll.dice.map((_, i) => i).filter(i => !rrGone(roll, i)); // the whole pool goes
    rollShow();
    return rollInput();
  }
  if (a === "poval") {
    roll.poVal = roll.poVal === b.dataset.v ? null : b.dataset.v;
    return rollInput();
  }
  if (a === "rrval") {
    roll.rrVal = roll.rrVal === b.dataset.v ? null : b.dataset.v;
    rollShow();
    return rollInput();
  }
  if (a === "reroll") {
    if (!roll.rr) {
      roll.rr = true;
      rollShow();
      return rollInput();
    }
    if (!roll.picked.length) {
      $("#rNote").textContent = "Tap one or more dice first.";
      return;
    }
    // real dice: nothing is paid until every re-rolled die has its new value
    const typed = roll.setup && roll.setup.manual;
    if (typed && roll.picked.some(i => !(+(roll.rrTyped || {})[i] >= 1 && +(roll.rrTyped || {})[i] <= 20))) {
      $("#rNote").textContent = "Type each re-rolled die's new value, 1 to 20.";
      return;
    }
    // Moment of Inspiration (Core p. 262): 1 Determination re-rolls any number of your dice; an NPC's value costs 3 Threat (p. 346)
    const c = rollWho(),
      n = roll.picked.length,
      dn = n + (n === 1 ? " die" : " dice");
    if (roll.rrWhy === "det") {
      if (!(c && c.det > 0 && roll.rrVal)) return;
      c.det--;
      roll.detSpent = true;
      noteValueUse(c, roll.rrVal, "+"); // a value used: it counts at the end of the mission (develop.js)
      addLog(c.name + " spends 1 Determination, drawing on \u201c" + roll.rrVal + "\u201d, to re-roll " + dn + " (Moment of Inspiration, Core p. 262)." + traumaPaid(c, roll.rrVal) + detChanged(c, -1, {task: {diff: roll.setup.diff}}).text, cur().id);
    } else if (roll.rrWhy === "coch") {
      // the Cochrane Medal (Core p. 173): the one point spent on Perfect Opportunity also buys this re-roll
      if (!cochReroll(c, roll.setup)) return;
      detUse(c, "cochrane");
      addLog(c.name + " re-rolls " + dn + ": the Cochrane Medal of Excellence's second benefit for the Determination already spent (once a mission, Core p. 173).", cur().id);
    } else if (roll.rrWhy === "value" && c && npcValueOn(c)) {
      const cost = nvCost(c),
        pay = npcSpend(c, cost, state.threat, !!c.ally);
      if (!pay.ok) return;
      const pn = npcPay(c, pay); // Interlink Node, Nalok's rule, The Will of the Prophets (roster.js)
      addLog(c.name + " uses a value (" + cost + " Threat) to re-roll " + dn + (cost < NPC_VALUE ? " (More Latinum Than You Can Imagine, A&A p. 75)." : " (Core p. 346).") + pn, cur().id);
    } else if (rrTal()) {
      const T = rrTal(),
        pay = T.t ? npcSpend(c, T.t, state.threat, !!c.ally) : null;
      if (pay && !pay.ok) return;
      if (T.n === 1 && n > 1) return void ($("#rNote").textContent = T.name + " re-rolls one die.");
      const pn = pay ? npcPay(c, pay) : "";
      roll.talUsed = (roll.talUsed || []).concat(T.name);
      addLog((c ? c.name : "The roller") + " re-rolls " + dn + ": " + T.name + (T.t ? " (" + T.t + " Threat)" : "") + "." + pn, cur().id);
    } else if (roll.rrWhy === "talent" || roll.rrWhy === "aim") addLog((c ? c.name : "The roller") + " re-rolls " + dn + (roll.rrWhy === "aim" ? " (Aim)." : " (a talent)."), cur().id);
    roll.picked.forEach(i => (roll.dice[i] = typed ? +roll.rrTyped[i] : d20()));
    rrMark(roll, roll.picked);
    roll.rrTyped = {};
    roll.picked = [];
    roll.rr = false;
    roll.rrWhy = roll.rrVal = null;
    save();
    pools();
    renderRoster();
    rollShow();
    rollAwardBack();
    // No Idle Threat: the attempt succeeded after all, so the Threat that came back is spent again (R143)
    if (roll.refunded && roll.ok) {
      roll.refunded = false;
      state.threat = Math.max(0, state.threat - roll.setup.diceT);
      save();
      pools();
    }
    // Out of Necessity: the attack failed after all, so its Threat is added and the use comes back (R122)
    if (roll.oonBack && !roll.ok) {
      const c = rollWho();
      roll.oonBack = false;
      if (c) c.oonM = 0;
      state.threat += 1;
      save();
      pools();
    }
    rollInput();
    addLog(roll.logText.replace(" rolled ", " re-rolled to "), cur().id, roll.logId);
    return;
  }
  if (a === "mode") {
    $("#rMode").value = $("#rMode").value === "manual" ? "digital" : "manual";
    $("#rMode").dispatchEvent(new Event("input", {bubbles: true}));
    const first = $("#rBoxes input");
    if (first) first.focus();
    return;
  }
  // succeed at a cost (Core p. 259): the GM's offer to a player character on a failed task
  // No Idle Threat (A&A pp. 67, 82): the failed intimidation's bought dice give their Threat back, once
  if (a === "oon") {
    const c = rollWho();
    if (roll.oonBack || !roll.ok || !oonTake(c)) return;
    roll.oonBack = true;
    rollShow();
    return rollInput();
  }
  if (a === "refund") {
    const s = roll.setup,
      c = rollWho();
    if (roll.refunded || !s || !s.diceT) return;
    roll.refunded = true;
    state.threat += s.diceT;
    addLog((c ? c.name : "The NPC") + ": No Idle Threat. The intimidation failed, so the " + s.diceT + " Threat spent on bought dice comes back (A&A p. 82).", cur().id);
    save();
    pools();
    rollShow();
    return rollInput();
  }
  // See All, Admit Nothing (Species p. 127): 1 Momentum for each complication the NPC suffered, once for this roll
  if (a === "seeall") {
    const h = seeAllWho()[0],
      n = clamp(+b.dataset.n || 0, 0, 5);
    if (roll.seeAll || !h || !n) return;
    roll.seeAll = n;
    state.momentum = Math.min(6, state.momentum + n);
    addLog(h.name + ": See All, Admit Nothing. The NPC's " + (n === 1 ? "complication adds" : n + " complications add") + " " + n + " Momentum (now " + state.momentum + ").", cur().id);
    save();
    pools();
    return rollShow();
  }
  if (a === "cost") {
    roll.cost = b.dataset.v === "1";
    roll.costN = 1;
    rollShow();
    rollInput();
    addLog(roll.logText, cur().id, roll.logId);
    return;
  }
  if (a === "ctrait") {
    const i = +b.dataset.i,
      d = (roll.cdec[i] = roll.cdec[i] || {});
    if (d.k === "threat") compThreat(i, -1);
    d.k = "trait";
    rollShow();
    const inp = $("#rCt" + i);
    if (inp) inp.focus();
    return;
  }
  if (a === "ctadd") {
    const i = +b.dataset.i,
      d = roll.cdec[i] || {},
      name = ($("#rCt" + i).value || "").trim() || "Complication";
    cur().traits.push({id: uid(), name: name.slice(0, 60), potency: 1});
    Object.assign(d, {k: "trait", done: true, name});
    roll.cdec[i] = d;
    addLog("Complication: " + name + " is now a trait in the scene.", cur().id);
    save();
    renderScene();
    return rollShow();
  }
  // a Momentum spend: − and + (mockup E2)
  if (a === "detx") {
    const c = rollWho(),
      dr = roll.dr || {};
    if (!c) return;
    if (b.dataset.v === "uy" && dr.unyielding && !roll.uyDone) {
      roll.uyDone = true;
      detGain(c, "Unyielding Resolve: the task failed, Species p. 14");
    } else if (b.dataset.v === "deep" && dr.deep) {
      // the roll's own first, the rest from the pool (p. 261)
      const own = Math.min(DEEP_COST, Math.max(0, (roll.mom || 0) - spendOf(roll.spend || {})));
      if (own + state.momentum < DEEP_COST) return;
      roll.spentM = (roll.spentM || 0) + own;
      state.momentum -= DEEP_COST - own;
      detUse(c, "deep");
      detGain(c, "Deep Determination: " + DEEP_COST + " Momentum, once a mission, Species p. 68");
    } else return;
    save();
    pools();
    renderRoster();
    rollShow();
    return rollInput();
  }
  // Momentum from the pool to spend with the roll's own (Core p. 261); an adversary draws on Threat (p. 265)
  if (a === "draw") {
    const d = +b.dataset.d,
      k = roll.setup.side === "gm" ? "threat" : "momentum";
    if (roll.bankDone || (d > 0 ? state[k] < 1 : !(roll.drawn > 0 && (roll.mom || 0) - spendOf(roll.spend || {}) > 0))) return;
    state[k] -= d;
    roll.drawn = (roll.drawn || 0) + d;
    save();
    pools();
    rollShow();
    return rollInput();
  }
  if (a === "sp") {
    const sp = (roll.spend = roll.spend || {info: 0, trait: 0, other: 0}),
      k = b.dataset.k;
    sp[k] = Math.max(0, (sp[k] || 0) + +b.dataset.d);
    rollShow();
    return rollInput();
  }
  if (a === "done") {
    const s = roll.setup,
      sp = roll.spend || {},
      spent = spendOf(sp),
      m = momLeft(s.side, gLeft(spent)),
      c = rollWho(),
      name = c ? c.name : s.side === "gm" ? "The NPC" : "The crew";
    if (spent)
      addLog(name + " spends " + spent + " Momentum: " + SPENDS.filter(([k]) => sp[k]).map(([k, n]) => n + (sp[k] > 1 ? " ×" + sp[k] : "")).join(", ") + ".", cur().id);
    const tn = (roll.spTrait || "").trim();
    if (sp.trait && tn) {
      const gk = !!roll.grank && awLeft(c, AW.grankite) > 0; // the Grankite Order (Core p. 173)
      cur().traits.push({id: uid(), name: tn.slice(0, 60), potency: gk ? 2 : 1});
      if (gk) awMark(c, AW.grankite, 1);
      addLog(tn + " is now a trait in the scene" + (gk ? ", Potency 2: " + c.name + "'s Grankite Order of Tactics, used this mission." : "."), cur().id);
    }
    if (s.side === "gm" && m.put) {
      state.threat += m.put;
      addLog(m.put + " Momentum added to Threat.", cur().id);
    } else if (m.put || m.lost) {
      state.momentum += m.put;
      addLog(m.put + " Momentum saved to the pool" + (m.lost ? "; " + m.lost + " lost, the pool is full." : "."), cur().id);
    }
    roll.drawn = 0; // what was left of it has just gone back
    save();
    pools();
    renderScene();
    return closeDlg();
  }
  // a complication as Threat: the GM buys it off (2 Threat), or the players' side trades it (the GM gains 2); tap again to undo
  if (a === "comp") {
    const i = +b.dataset.i,
      d = (roll.cdec[i] = roll.cdec[i] || {});
    if (d.k === "threat") {
      compThreat(i, -1);
      d.k = null;
    } else {
      if (roll.setup.side === "gm" && state.threat < 2) return;
      compThreat(i, 1);
      d.k = "threat";
    }
    rollShow();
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
    roll.drawn = 0;
    roll.bankDone = true;
    b.disabled = true;
    save();
    pools();
    return;
  }
  if (a === "spends") {
    // the roll stays open: the list opens over it
    openDetail(cur() && state.chars.some(c => c.sceneId === cur().id && c.acted) ? "combat-momentum" : "momentum-spends");
  }
});
// leaving a roll with Momentum that Done would save: the first Close says so, the second lets it go (as on the phones)
function rollLeave() {
  // a hit nobody has taken yet: the first Close says so, the second drops it
  if ($("#dlg").open && $("#rApply") && roll && !roll.hitWarned && (!$("#rApply").hidden || !$("#rHitS").hidden)) {
    roll.hitWarned = true;
    const n = $("#rNote");
    if (n) {
      n.className = "alert";
      n.textContent = "The hit isn't applied yet. Press " + ($("#rApply").hidden ? $("#rHitS") : $("#rApply")).textContent + ", or Close again to drop it.";
      n.scrollIntoView({block: "nearest"});
      return false;
    }
  }
  if (!$("#dlg").open || !$("#rResult") || !roll || roll.bankDone || roll.leftWarned || !$("#rDone") || $("#rDone").hidden) return true;
  const m = momLeft(roll.setup && roll.setup.side, gLeft(spendOf(roll.spend || {})));
  if (!m.put) return true;
  roll.leftWarned = true;
  const n = $("#rNote");
  if (n) {
    n.className = "alert";
    n.textContent = m.put + " Momentum isn't saved yet. Press Done to keep it, or Close again to let it go.";
    n.scrollIntoView({block: "nearest"});
  }
  return !n;
}
$("#rollBtn").onclick = () => {
  const c = charById(boardView() === "scene" ? focusId : openCard);
  openRoll(c && c.sceneId === cur().id && !c.defeated && !isShip(c) ? c : null);
};
onDlg("pk", pickTap);
onDlg("nudge", nudgeTap);
