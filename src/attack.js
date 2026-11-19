// ---- attack flow: attacker, weapon, target, then the roller, then the hit (Core Rulebook p. 290)
let atk = null;
const fighters = () => state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !isShip(x));
function weaponsFor(c) {
  const own = list(c && c.attacks);
  return own.length ? own : WEAPONS();
}
const isMelee = w => /melee/i.test(w.type || "");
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
          ")</option>"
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
    m = isMelee(w),
    T = state.chars.find(x => x.id === $("#kT").value);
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
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-k]");
  if (!b) return;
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
  atk = {
    targetId: T.id,
    by: A.name,
    weapon: w,
    deadly: $("#kI").value === "Deadly",
    melee: m,
    opposed: $("#kO").checked,
    sevAdded: 0,
    warned: false
  };
  const diff = atk.opposed ? Math.max(0, num("kOS", 1)) : m ? 1 : 2;
  closeDlg();
  openRoll(A);
  roll.attack = atk;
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
    return (
      '<p class="alert">Miss.' +
      (a.opposed && fail > 0 ? " The target won the opposed task and gains " + fail + " Momentum. With 2 of it they can hit back." : "") +
      "</p>"
    );
  const intense = /intense/i.test(a.weapon.qualities || ""),
    cost = intense ? 1 : 2,
    maxAdd = Math.min(2, Math.floor(mom / cost)),
    base = +a.weapon.severity || 1;
  return (
    '<div class="atkBox"><p><b>Hit.</b> Base severity ' +
    base +
    " (" +
    (a.deadly ? "Deadly" : "Stun") +
    ").</p>" +
    (maxAdd
      ? '<label for="kAdd">Spend Momentum on extra severity (' +
        cost +
        ' each, at most +2)</label><select id="kAdd">' +
        Array.from(
          {length: maxAdd + 1},
          (_, i) => '<option value="' + i + '">+' + i + (i ? " for " + i * cost + " Momentum" : "") + "</option>"
        ).join("") +
        "</select>"
      : "") +
    '<div class="trkBtns"><button type="button" class="btn pri" data-r="applyhit">Apply the hit to ' +
    esc(T.name) +
    '</button></div><p class="sub" id="kWarn"></p></div>'
  );
}
$("#dlgBody").addEventListener("click", ev => {
  if (!ev.target.closest('[data-r="applyhit"]') || !roll || !roll.attack) return;
  const a = roll.attack,
    T = state.chars.find(x => x.id === a.targetId);
  if (!T) return;
  const intense = /intense/i.test(a.weapon.qualities || ""),
    cost = intense ? 1 : 2,
    add = $("#kAdd") ? +$("#kAdd").value : 0,
    left = roll.mom - add * cost;
  const banked = !$("#rBank") || ($('[data-r="bank"]') && $('[data-r="bank"]').disabled);
  if (left > 0 && !banked && !a.warned) {
    a.warned = true;
    $("#kWarn").textContent = left + " Momentum would be left over. Save it or spend it first, or tap Apply again to drop it.";
    return;
  }
  const sev = (+a.weapon.severity || 1) + add,
    w = a.weapon;
  addLog(roll.logText.replace(/\.$/, "") + ", hitting " + T.name + " with " + w.name + " at severity " + sev + ".", cur().id, roll.logId);
  roll = null;
  hitDlg(T);
  hitFrom = (a.by || "") + " hit you with " + w.name.replace(/\s*\(.*\)$/, "");
  $("#hSev").value = sev;
  $("#hType").value = a.deadly ? "Deadly" : "Stun";
  $("#hName").value = (a.deadly ? "" : "Stunned by ") + w.name.replace(/\s*\(.*\)$/, "") + (a.deadly ? " wound" : "");
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
