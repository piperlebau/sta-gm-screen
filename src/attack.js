// ---- attack flow: attacker, weapon, target, then the roller, then the hit (Core Rulebook p. 290)
const fighters = () => state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !isShip(x));
function weaponsFor(c) {
  const own = list(c && c.attacks);
  return own.length ? own : WEAPONS();
}
const isMelee = w => /melee/i.test(w.type || "");
// personal weapon qualities (Core pp. 241 to 242): a Charge adds Area, Intense or Piercing after the Prepare minor action
const pQuals = a => wQual(a.weapon).concat(a.charge ? [a.charge] : []);
const atkBase = a => Math.max(1, (+a.weapon.severity || 1) - (a.charge === "Area" ? 1 : 0));
// what a target could drop when disarmed (Core p. 293): 1 Momentum for a one-handed weapon, 2 for a two-handed one
function disarmOpts(T) {
  const held = list(T && T.attacks).filter(
    w => /^[12]H$/i.test(w.size || "") && !/unarmed/i.test(w.name) && !list(T.dropped).includes(w.name)
  );
  if (held.length) return held.map(w => ({name: w.name, cost: /2H/i.test(w.size) ? 2 : 1, named: true}));
  return T && isCrew(T) && !list(T.attacks).length
    ? [
        {name: "their weapon (one-handed)", cost: 1},
        {name: "their weapon (two-handed)", cost: 2}
      ]
    : [];
}
function attackDlg(c) {
  const f = fighters();
  if (f.length < 2) {
    openDlg("Attack", "<p>Put at least two characters in this scene first: an attacker and a target.</p>", null, null, null);
    $("#dlgCancel").textContent = "Close";
    return;
  }
  const a0 = c && f.includes(c) ? c : f[0];
  openDlg(
    "Attack",
    '<label for="kA">Attacker</label><select id="kA">' +
      f.map(x => '<option value="' + x.id + '"' + (x === a0 ? " selected" : "") + ">" + esc(x.name) + "</option>").join("") +
      "</select>" +
      '<label for="kW">Weapon</label><select id="kW"></select>' +
      '<label for="kT">Target</label><select id="kT"></select>' +
      '<label for="kI">Injury</label><select id="kI"></select>' +
      '<div id="kChW" hidden><label for="kCh">Charged: took the Prepare minor action first (Core p. 241)</label><select id="kCh"><option value="">No</option><option value="Piercing">Yes, Piercing: ignores Protection</option><option value="Intense">Yes, Intense: extra severity costs 1 Momentum each</option><option value="Area">Yes, Area: severity 1 less, and it can hit others nearby</option></select></div>' +
      '<label class="chk"><input id="kO" type="checkbox"> Opposed: the target is defending in melee, or in cover</label>' +
      '<div id="kOpp" hidden><div class="two"><span>' +
      field("kOS", "Target\'s successes (this becomes the Difficulty)", 1, 0, 9) +
      '</span><span><label>&nbsp;</label><button type="button" class="btn" data-k="defroll" style="width:100%">Roll for the target</button></span></div><p class="sub" id="kOR"></p></div>' +
      '<p class="out" id="kSum"></p><div class="trkBtns"><button type="button" class="btn pri" data-k="go">Continue to the roll</button></div>',
    null,
    null,
    attackInput
  );
  $("#dlgCancel").textContent = "Cancel";
  attackFill(true);
  attackInput();
}
function injuryOpts(w) {
  const inj = String((w && w.injury) || "Stun or Deadly");
  return /stun/i.test(inj) && /deadly/i.test(inj) ? ["Stun", "Deadly"] : /deadly/i.test(inj) ? ["Deadly"] : ["Stun"];
}
function attackFill(lists) {
  const A = state.chars.find(x => x.id === $("#kA").value);
  if (lists) {
    const keepT = $("#kT").value,
      f = fighters().filter(x => x !== A);
    $("#kW").innerHTML = weaponsFor(A)
      .map(
        (w, i) =>
          '<option value="' +
          i +
          '">' +
          esc(w.name) +
          " (" +
          esc([w.type, (w.injury || "") + " " + (w.severity ?? ""), w.qualities].filter(x => x && String(x).trim()).join(", ")) +
          ")" +
          (list(A && A.dropped).includes(w.name) ? ", dropped: pick it up first" : "") +
          "</option>"
      )
      .join("");
    $("#kT").innerHTML = f
      .map(x => '<option value="' + x.id + '"' + (x.id === keepT ? " selected" : "") + ">" + esc(x.name) + "</option>")
      .join("");
  }
  $("#kI").innerHTML = injuryOpts(weaponsFor(A)[+$("#kW").value])
    .map(o => "<option>" + o + "</option>")
    .join("");
}
function attackInput(ev) {
  const id = ev && ev.target ? ev.target.id : "";
  if (id === "kA") attackFill(true);
  else if (id === "kW") attackFill(false);
  $("#kOpp").hidden = !$("#kO").checked;
  const A = state.chars.find(x => x.id === $("#kA").value),
    w = weaponsFor(A)[+$("#kW").value] || {},
    charge = hasQ(wQual(w), "Charge");
  $("#kChW").hidden = !charge;
  if (!charge) $("#kCh").value = "";
  ((m = isMelee(w)), (T = state.chars.find(x => x.id === $("#kT").value)));
  const diff = $("#kO").checked ? Math.max(0, num("kOS", 1)) : m ? 1 : 2,
    deadly = $("#kI").value === "Deadly";
  $("#kSum").textContent =
    (m ? "Melee: Daring + Security, target must be within Reach" : "Ranged: Control + Security, target must be visible") +
    ". Difficulty " +
    diff +
    (T ? " against " + T.name : "") +
    "." +
    (deadly ? (A && isCrew(A) ? " Choosing Deadly adds 1 Threat." : " Choosing Deadly costs 1 Threat.") : "");
}
onDlg("k", b => {
  const A = state.chars.find(x => x.id === $("#kA").value),
    T = state.chars.find(x => x.id === $("#kT").value),
    w = weaponsFor(A)[+$("#kW").value];
  if (!A || !T || !w) return;
  const m = isMelee(w);
  if (b.dataset.k === "defroll") {
    const at = m ? "daring" : "control",
      tn = (T.attributes[at] || 0) + (T.departments.security || 0),
      d = [d20(), d20()],
      s = d.reduce((x, v) => x + scoreDie(v, tn, T.departments.security || 0, false), 0);
    $("#kOS").value = s;
    $("#kOR").textContent =
      T.name +
      " rolled " +
      d.join(" and ") +
      " against " +
      tn +
      " (" +
      cap(at) +
      " + Security, no focus assumed): " +
      s +
      (s === 1 ? " success." : " successes.");
    addLog(T.name + " defended: rolled " + d.join(", ") + ", " + s + (s === 1 ? " success." : " successes."), cur().id);
    attackInput();
    return;
  }
  dlg.atk = {
    targetId: T.id,
    attackerId: A.id,
    charge: $("#kChW").hidden ? "" : $("#kCh").value,
    by: A.name,
    weapon: w,
    deadly: $("#kI").value === "Deadly",
    melee: m,
    opposed: $("#kO").checked,
    sevAdded: 0,
    warned: false
  };
  const diff = dlg.atk.opposed ? Math.max(0, num("kOS", 1)) : m ? 1 : 2;
  closeDlg();
  openRoll(A);
  roll.attack = dlg.atk;
  $("#rAttr").value = m ? "daring" : "control";
  $("#rDept").value = "security";
  $("#rDiff").value = diff;
  rollFill();
  rollInput();
  $("#dlgTitle").textContent = A.name + " attacks " + T.name + " with " + w.name;
});
function attackBox(ok, mom, fail) {
  const a = roll.attack;
  if (!a) return "";
  const T = state.chars.find(x => x.id === a.targetId);
  if (!T) return "";
  if (!ok)
    return html`<p class="alert">Miss.${a.opposed && fail > 0 ? " The target won the opposed task and gains " + fail + " Momentum. With 2 of it they can hit back." : ""}</p>`;
  const qs = pQuals(a),
    cost = hasQ(qs, "Intense") ? 1 : 2,
    maxAdd = Math.min(2, Math.floor(mom / cost)),
    others = hasQ(qs, "Area") ? fighters().filter(x => x.id !== T.id && x.id !== a.attackerId) : [],
    dis = disarmOpts(T);
  const notes = [
    hasQ(qs, "Piercing") ? "Piercing: it ignores Protection" : "",
    a.charge === "Area" ? "1 less for the Area charge" : ""
  ].filter(Boolean);
  const areaBox = x => html`<label class="chk"><input class="kArea" type="checkbox" value="${x.id}"> ${x.name}</label>`;
  return html`<div class="atkBox kBox"><p><b>Hit.</b> Severity ${atkBase(a)} (${a.deadly ? "Deadly" : "Stun"}${notes.length ? "; " + notes.join("; ") : ""}).</p>
    ${maxAdd ? html`<label for="kAdd">Spend Momentum on extra severity (${cost} each, at most +2)</label><select id="kAdd">${Array.from({length: maxAdd + 1}, (_, i) => html`<option value="${i}">+${i}${i ? " for " + i * cost + " Momentum" : ""}</option>`)}</select>` : ""}
    ${others.length && mom ? html`<p class="sub" style="margin:8px 0 0">Area: also hit others in the same zone, 1 Momentum each (Core p. 241)</p>${others.map(areaBox)}` : ""}
    ${dis.length && mom ? html`<label for="kDis">Disarm: they drop a weapon within Reach (Core p. 293)</label><select id="kDis"><option value="">No</option>${dis.map((d, i) => html`<option value="${i}">${d.name} for ${d.cost} Momentum</option>`)}</select>` : ""}
    <p class="sub" id="kLeft"></p>
    <div class="trkBtns"><button type="button" class="btn pri" data-r="applyhit">Apply the hit to ${T.name}</button></div><p class="sub" id="kWarn"></p></div>`;
}
// the Momentum this hit's choices cost, and what is left (Core pp. 241 and 293)
function attackSpend(a) {
  const T = state.chars.find(x => x.id === a.targetId),
    cost = hasQ(pQuals(a), "Intense") ? 1 : 2,
    add = $("#kAdd") ? +$("#kAdd").value : 0,
    area = [...document.querySelectorAll(".kArea:checked")].map(el => state.chars.find(x => x.id === el.value)).filter(Boolean),
    dis = $("#kDis") && $("#kDis").value !== "" ? disarmOpts(T)[+$("#kDis").value] : null;
  const spent = add * cost + area.length + (dis ? dis.cost : 0);
  return {T, add, area, dis, spent, left: roll.mom - spent};
}
function attackCalc() {
  if (!roll || !roll.attack || !$("#kLeft")) return;
  const x = attackSpend(roll.attack);
  $("#kLeft").textContent =
    x.left < 0 ? "That is " + -x.left + " Momentum more than you have." : x.spent ? x.left + " Momentum left after these." : "";
  $('[data-r="applyhit"]').disabled = x.left < 0;
}
$("#dlgBody").addEventListener("input", ev => {
  if (ev.target.closest(".kBox")) attackCalc();
});
onDlg("r=applyhit", () => {
  if (!roll || !roll.attack) return;
  const a = roll.attack,
    x = attackSpend(a),
    T = x.T;
  if (!T || x.left < 0) return;
  const banked = !$("#rBank") || ($('[data-r="bank"]') && $('[data-r="bank"]').disabled);
  if (x.left > 0 && !banked && !a.warned) {
    a.warned = true;
    $("#kWarn").textContent = x.left + " Momentum would be left over. Save it or spend it first, or tap Apply again to drop it.";
    return;
  }
  const sev = atkBase(a) + x.add,
    w = a.weapon,
    pierce = hasQ(pQuals(a), "Piercing"),
    wn = w.name.replace(/\s*\(.*\)$/, ""),
    type = a.deadly ? "Deadly" : "Stun",
    name = (a.deadly ? "" : "Stunned by ") + wn + (a.deadly ? " wound" : ""),
    from = (a.by || "") + " hit you with " + wn;
  if (x.dis && x.dis.named) T.dropped = [...new Set(list(T.dropped).concat(x.dis.name))];
  addLog(
    roll.logText.replace(/\.$/, "") +
      ", hitting " +
      T.name +
      " with " +
      w.name +
      " at severity " +
      sev +
      (pierce ? ", Piercing" : "") +
      "." +
      (x.area.length ? " Area: also hits " + x.area.map(c => c.name).join(", ") + "." : "") +
      (x.dis ? " Disarm: " + T.name + " drops " + (x.dis.named ? "their " : "") + x.dis.name + " within Reach." : ""),
    cur().id,
    roll.logId
  );
  roll = null;
  hitDlg(T);
  hitReq.from = from;
  $("#hSev").value = sev;
  $("#hType").value = type;
  $("#hName").value = name;
  if ($("#hPierce")) $("#hPierce").checked = pierce;
  dlg.hitNext = x.area.map(c => ({id: c.id, sev, type, name, pierce, from}));
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
