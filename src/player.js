// ---- player view (served by the local table server to everyone except the GM's computer)
const state = {chars: [], scenes: [], notes: ""},
  KIND = {},
  sceneLabel = () => "";
function askDlg() {}
function openNotes() {}
function showPdf() {}
function openSheet() {}
{
  const od = openDetail;
  openDetail = function (id) {
    od(id);
    $("#dfoot").textContent = $("#dfoot").textContent.replace(/^Open /, "");
  };
}
let pub = null,
  myId = "",
  es = null,
  roll = null,
  askRid = "";
const STATIONS = [
  ["", "All stations"],
  ["command-actions", "Command"],
  ["comms-actions", "Communications"],
  ["helm-actions", "Helm"],
  ["ops-actions", "Navigator, operations, or engineering"],
  ["sensor-actions", "Sensors"],
  ["tactical-actions", "Tactical"]
];
let myStation = "";
try {
  myStation = localStorage.getItem("sta.station") || "";
} catch (e) {}
function applyStation() {
  DATA.forEach(e => {
    if (e.section === "turn" && STATIONS.some(s => s[0] && "turn-" + s[0] === e.id)) e.hide = !!myStation && e.id !== "turn-" + myStation;
  });
  if (section === "turn" && !tokens.length) render();
}
applyStation();
document.addEventListener("change", ev => {
  if (ev.target.id !== "pStation") return;
  myStation = ev.target.value;
  try {
    localStorage.setItem("sta.station", myStation);
  } catch (e) {}
  applyStation();
});
let cid = "";
try {
  cid = localStorage.getItem("sta.cid") || "";
} catch (e) {}
if (!cid) {
  cid = "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  try {
    localStorage.setItem("sta.cid", cid);
  } catch (e) {}
}
let pending = "";
try {
  pending = localStorage.getItem("sta.pending") || "";
} catch (e) {}
try {
  myId = localStorage.getItem("sta.me") || "";
} catch (e) {}
const conn = t => {
  $("#pConn").textContent = t || "";
};
function send(a) {
  return fetch("api/action", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(Object.assign({charId: myId, cid}, a))
  })
    .then(r => {
      if (!r.ok) throw 0;
      conn("");
      return true;
    })
    .catch(() => {
      conn("The GM screen is not open, so that was not sent.");
      return false;
    });
}
function connect() {
  if (es) es.close();
  es = new EventSource("api/events?char=" + encodeURIComponent(myId) + "&cid=" + cid);
  es.addEventListener("answer", ev => {
    try {
      const d = JSON.parse(ev.data);
      if (d && d.kind === "pc") pcAnswer(d);
      else showAnswer(d);
    } catch (e) {}
  });
  es.addEventListener("push", ev => {
    try {
      onPush(JSON.parse(ev.data));
    } catch (e) {}
  });
  es.addEventListener("state", ev => {
    try {
      pub = JSON.parse(ev.data);
      draw();
    } catch (e) {}
  });
  es.onopen = () => conn("");
  es.onerror = () => conn("Reconnecting to the GM screen.");
}
function draw() {
  if (!pub) return;
  $("#pips").innerHTML =
    Array.from({length: 6}, (_, i) => '<span class="pip' + (i < pub.momentum ? " on" : "") + '"></span>').join("") +
    '<span class="sr">' +
    pub.momentum +
    " of 6</span>";
  $("#threatN").textContent = pub.threat;
  const sc = pub.scene;
  $("#pScene").textContent = sc ? (sc.name || "Unnamed scene") + ", round " + sc.round : "No scene yet";
  $("#traits").innerHTML =
    sc && sc.traits.length
      ? sc.traits.map(t => '<span class="chip">' + esc(t.name) + (t.potency > 1 ? " " + t.potency : "") + "</span>").join("")
      : '<span class="sub">None</span>';
  $("#turns").innerHTML =
    sc && sc.turns.length
      ? sc.turns
          .map(
            t =>
              '<span class="turn ' +
              (t.crew ? "crew" : "npc") +
              (t.acted ? " done" : "") +
              '" style="display:inline-flex;align-items:center">' +
              esc(t.name) +
              "</span>"
          )
          .join("")
      : '<span class="sub">Nobody yet</span>';
  const dr = pub.directives || [];
  $("#pDirRow").hidden = !dr.length;
  $("#pDirs").innerHTML = dr.map(x => '<span class="chip">' + esc(x) + "</span>").join(" ");
  const lg = pub.log || [];
  $("#pLogRow").hidden = !lg.length;
  $("#logRow").innerHTML = lg
    .slice(-2)
    .reverse()
    .map(x => '<span class="logItem">' + esc(x.text) + "</span>")
    .join("");
  const c = pub.me,
    grid = (keys, src) =>
      '<div class="grid6">' + keys.map(k => "<span>" + cap(k) + " <b>" + esc((src || {})[k] ?? 0) + "</b></span>").join("") + "</div>";
  if (!c) {
    $("#me").innerHTML =
      (pub.pcs.length
        ? '<div class="empty">Which character is yours?</div><div class="cardBtns" style="padding:0 14px 14px">' +
          pub.pcs.map(p => '<button class="btn" data-me="' + esc(p.id) + '">' + esc(p.name) + "</button>").join("") +
          "</div>"
        : '<div class="empty">No player characters yet. Pick yours when the GM adds it, or make one.</div>') +
      (pending
        ? '<p class="sub" style="padding:0 14px" aria-live="polite">' + esc(pending) + " is waiting for the GM to approve it.</p>"
        : '<div class="cardBtns" style="padding:0 14px 14px"><button class="btn pri" data-load="1">Load my character</button><a class="btn" href="builder.html" style="display:inline-flex;align-items:center;text-decoration:none">Build with the Lifepath</a><button class="btn" data-new="1">Quick character</button></div>');
    return;
  }
  const fat = c.stressMax > 0 && c.stress >= c.stressMax,
    step = (label, val, max, key) =>
      '<div class="stp"><span>' +
      label +
      " <b>" +
      val +
      " / " +
      max +
      '</b></span><button class="sm" data-pa="' +
      key +
      '-" aria-label="Lower ' +
      label +
      '">−</button><button class="sm" data-pa="' +
      key +
      '+" aria-label="Raise ' +
      label +
      '">+</button></div>';
  $("#me").innerHTML =
    '<div class="card"><div class="cardTop"><b style="font-size:18px">' +
    esc(c.name) +
    "</b>" +
    (c.protection ? '<span class="sub">Protection ' + c.protection + "</span>" : "") +
    "</div>" +
    (c.stressMax > 0 ? step("Stress", c.stress, c.stressMax, "stress") : "") +
    (c.kind === "pc" ? step("Determination", c.det, 3, "det") : "") +
    '<div class="chips">' +
    (c.defeated ? '<span class="chip bad">Defeated</span>' : "") +
    (fat ? '<span class="chip bad">Fatigued</span>' : "") +
    list(c.injuries)
      .map(j => '<span class="chip bad">' + esc(j.name) + " (" + esc(j.type) + " " + esc(j.sev) + ")</span>")
      .join("") +
    "</div>" +
    '<div class="cardBtns"><button class="btn pri" data-pa="roll">Roll</button><button class="btn" data-pa="attack">Attack</button><button class="btn" data-pa="edit">Edit my character</button></div>' +
    '<p class="hint">You can change your own Stress and Determination with the buttons, roll, and edit your sheet. The GM sees every change. Momentum and Threat are shared: tap their names to see what they do.</p>' +
    sheetViewHtml(c, {top: false}) +
    "</div>" +
    shipHtml(pub.ship) +
    '<details class="pStation"><summary>Bridge station: ' +
    esc((STATIONS.find(s => s[0] === myStation) || STATIONS[0])[1]) +
    '</summary><label for="pStation" class="sub">Which station you sit at, for the My turn list</label><select id="pStation" class="pSel">' +
    STATIONS.map(s => '<option value="' + s[0] + '"' + (s[0] === myStation ? " selected" : "") + ">" + s[1] + "</option>").join("") +
    "</select></details>" +
    '<p style="margin:14px 0 0"><button class="lnk" data-pa="switch">This is not my character: switch</button></p>';
}
function shipHtml(s) {
  if (!s) return "";
  const grid = (keys, src) =>
      '<div class="grid6">' + keys.map(k => "<span>" + cap(k) + " <b>" + esc((src || {})[k] ?? 0) + "</b></span>").join("") + "</div>",
    br = SYS.filter(k => (s.breaches || {})[k]);
  const pct = s.shieldsMax ? Math.round((100 * s.shields) / s.shieldsMax) : 0;
  return (
    '<div class="card"><h3 class="rgroup" style="padding-left:0">Our ship</h3><div class="cardTop"><b style="font-size:17px">' +
    esc(s.name) +
    '</b><span class="sub">Scale ' +
    esc(s.scale) +
    ", Resistance " +
    esc(s.resistance) +
    "</span></div>" +
    '<div class="stp"><span>Shields <b>' +
    esc(s.shields) +
    " / " +
    esc(s.shieldsMax) +
    '</b></span></div><div class="shBar" role="img" aria-label="Shields ' +
    pct +
    ' percent"><i style="width:' +
    pct +
    '%"></i></div>' +
    '<div data-tips="1"><div class="chips"><button type="button" class="chip' +
    (s.reserve ? "" : " bad") +
    '" data-term="reserve">Reserve Power: ' +
    (s.reserve ? "available" : "used") +
    "</button>" +
    (s.defeated ? '<button type="button" class="chip bad" data-term="destroyed">Destroyed</button>' : "") +
    br
      .map(
        k =>
          '<button type="button" class="chip bad" data-term="breach">' +
          cap(k) +
          " breach" +
          (s.breaches[k] > 1 ? " " + s.breaches[k] : "") +
          "</button>"
      )
      .join("") +
    (s.shaken ? '<button type="button" class="chip bad" data-term="shaken">Shaken: the captain is choosing a result</button>' : "") +
    list(s.conds)
      .map(k =>
        k === "brace"
          ? '<button type="button" class="chip bad" data-term="brace">Braced: next turn has no major action</button>'
          : k === "regain"
            ? '<button type="button" class="chip bad" data-term="regain">Next Regain Power +1 Difficulty</button>'
            : ""
      )
      .join("") +
    '</div><p class="termTip" hidden></p></div>' +
    '<h3 class="rgroup" style="padding-left:0">Systems</h3>' +
    grid(SYS, s.systems) +
    '<h3 class="rgroup" style="padding-left:0">Departments</h3>' +
    grid(DEPT, s.departments) +
    (list(s.weapons).length
      ? '<p class="sb"><b>Weapons:</b> ' +
        s.weapons.map(w => esc(w.name) + (w.damage ? " (" + esc(w.damage) + ")" : "")).join(", ") +
        "</p>"
      : "") +
    "</div>"
  );
}
$("#me").addEventListener("click", ev => {
  const pick = ev.target.closest("[data-me]");
  if (pick) {
    myId = pick.dataset.me;
    try {
      localStorage.setItem("sta.me", myId);
    } catch (e) {}
    connect();
    return;
  }
  if (ev.target.closest("[data-new]")) return sheetForm(null);
  if (ev.target.closest("[data-load]")) return loadDlg();
  const b = ev.target.closest("[data-pa]");
  if (!b || !pub || !pub.me) return;
  const a = b.dataset.pa;
  if (a === "edit") return sheetForm(pub.me);
  if (a === "attack") return atkDlg();
  if (a === "switch") {
    myId = "";
    try {
      localStorage.removeItem("sta.me");
    } catch (e) {}
    connect();
  } else if (a === "roll") openRoll();
  else send({t: a.slice(0, -1), d: a.endsWith("+") ? 1 : -1});
});
function openDlg(title, html) {
  $("#dlgTitle").textContent = title;
  $("#dlgBody").innerHTML = html;
  $("#dlgOk").hidden = true;
  $("#dlgCancel").textContent = "Close";
  if (!$("#dlg").open) $("#dlg").showModal();
}
$("#dlgForm").addEventListener("submit", ev => ev.preventDefault());
$("#dlgCancel").onclick = () => $("#dlg").close();
const PWEAPONS = () => {
  const e = DATA.find(x => x.id === "weapons-table");
  return e && e.table ? e.table.rows.map(r => ({name: r[0], type: r[1], injury: r[2], severity: +r[3], size: r[4], qualities: r[5]})) : [];
};
let detCredit = false;
function openRoll(call, atk) {
  const c = pub.me;
  roll = {
    applied: false,
    dice: [],
    assist: null,
    mom: 0,
    used: 0,
    call: call || null,
    atk: atk || null,
    picked: [],
    rerolling: false,
    rerolled: false,
    hitSent: false,
    banked: false
  };
  const fsel = list(c.focuses).length
    ? '<label for="rFocusSel">Focus</label><select id="rFocusSel"><option value="">No focus applies</option>' +
      c.focuses.map(f => "<option" + (call && call.focus === f ? " selected" : "") + ">" + esc(f) + "</option>").join("") +
      '</select><p class="sub" style="margin:4px 0 0">A focus applies when it fits what you are doing. Dice at or under your department rating then count twice.</p><input id="rFocus" type="checkbox" hidden>'
    : "";
  const opt = arr =>
    '<option value="">Choose</option>' +
    arr
      .map(x => '<option value="' + x + '">' + cap(x) + " " + ((c.attributes || {})[x] ?? (c.departments || {})[x] ?? 0) + "</option>")
      .join("");
  const chk = (id, label, on, dis) =>
    '<label class="chk"><input id="' +
    id +
    '" type="checkbox"' +
    (on ? " checked" : "") +
    (dis ? " disabled" : "") +
    "> " +
    label +
    "</label>";
  const as = call && call.assist;
  const head = atk
    ? '<p class="out">' +
      esc(call.what) +
      ". " +
      cap(call.attr) +
      " + Security, Difficulty " +
      call.diff +
      "." +
      (atk.deadly ? " Choosing Deadly adds 1 Threat." : "") +
      "</p>"
    : call && call.opp
      ? '<p class="out">' +
        esc(call.what) +
        ": " +
        cap(call.attr) +
        " + " +
        cap(call.dept) +
        "." +
        (as ? " " + esc(as.name) + " assists with one die against " + as.at + "." : "") +
        '</p><p class="sub">Count your successes: they become the attacker\'s Difficulty. Tap Roll.</p>'
      : call && call.shot
        ? '<p class="out">' +
          esc(call.what) +
          ": " +
          cap(call.attr) +
          " + " +
          cap(call.dept) +
          ", Difficulty " +
          call.diff +
          "." +
          (as ? " " + esc(as.name) + " assists with one die against " + as.at + "." : "") +
          '</p><p class="sub">If it hits: damage ' +
          call.shot.dmg +
          ". Everything is filled in. Tap Roll.</p>"
        : call
          ? '<p class="out">' +
            (call.what ? esc(call.what) + ": " : "") +
            cap(call.attr) +
            " + " +
            cap(call.dept) +
            ", Difficulty " +
            call.diff +
            (call.focus ? ", using your " + esc(call.focus) + " focus" : "") +
            "." +
            (as ? " " + esc(as.name) + " assists with one die against " + as.at + "." : "") +
            '</p><p class="sub">Everything is filled in. Tap Roll, or change anything first.</p>'
          : '<p class="sub">Not sure which attribute and department? Ask the GM what to roll.</p>';
  openDlg(
    atk ? "Attack " + atk.targetName : call ? "The GM asks for a roll" : "Roll for " + c.name,
    head +
      '<div id="rGuide" hidden></div><div id="rForm"><div class="two"><span><label for="rAttr">Attribute</label><select id="rAttr">' +
      opt(ATTR) +
      '</select></span><span><label for="rDept">Department</label><select id="rDept">' +
      opt(DEPT) +
      "</select></span></div>" +
      (fsel || chk("rFocus", "A focus applies", false)) +
      '<div class="two"><span>' +
      field("rDiff", "Difficulty (ask the GM)", 1, 0, 9) +
      "</span><span>" +
      field("rBuy", "Extra dice bought", 0, 0, 3) +
      "</span></div>" +
      chk("rUseM", "Pay with Momentum first, then add Threat", true) +
      '<details id="rMore"><summary>More options: Determination, talents, complication range</summary><div class="two"><span>' +
      field("rFree", "Free dice from talents", 0, 0, 3) +
      "</span><span>" +
      field("rRange", "Complication range", 1, 1, 5) +
      "</span></div>" +
      chk("rPO", "Spend 1 Determination: one die is set to 1", false, !(c.kind === "pc" && c.det > 0)) +
      "</details>" +
      '<label for="rMode">Dice</label><select id="rMode"><option value="digital">Roll for me</option><option value="manual">I will type in what I rolled</option></select>' +
      '<div id="rManual" hidden><label for="rDice">Dice rolled, separated by spaces</label><input id="rDice" type="text" inputmode="numeric" placeholder="3 16 20">' +
      (as
        ? '<label for="rADie">' +
          esc(as.name) +
          '\'s assist die</label><input id="rADie" type="number" inputmode="numeric" min="1" max="20">'
        : "") +
      "</div>" +
      '<p id="rCost" class="sub"></p></div><div id="rResult" aria-live="polite"></div><div class="trkBtns"><button type="button" class="btn pri" data-r="go" id="rGo">Roll</button><button type="button" class="btn" data-r="new" id="rNew" hidden>New roll</button></div>'
  );
  if (call) {
    $("#rAttr").value = call.attr;
    $("#rDept").value = call.dept;
    $("#rDiff").value = call.diff;
    if (call.focus && !$("#rFocusSel")) $("#rFocus").checked = true;
  }
  if (call && call.opp) {
    $("#rDiff").value = 0;
    $("#rDiff").parentElement.hidden = true;
  }
  $("#dlgBody").oninput = rollInfo;
  rollInfo();
}
const focusOn = () => ($("#rFocusSel") ? !!$("#rFocusSel").value : $("#rFocus").checked);
function setup() {
  const c = pub.me,
    buy = clamp(num("rBuy", 0), 0, 3),
    cost = BUY[buy],
    useM = $("#rUseM").checked ? Math.min(pub.momentum, cost) : 0;
  return {
    n: Math.min(5, 2 + buy + clamp(num("rFree", 0), 0, 3)),
    cost,
    useM,
    addT: cost - useM,
    target: ((c.attributes || {})[$("#rAttr").value] || 0) + ((c.departments || {})[$("#rDept").value] || 0),
    dept: (c.departments || {})[$("#rDept").value] || 0,
    focus: focusOn(),
    diff: Math.max(0, num("rDiff", 1)),
    range: clamp(num("rRange", 1), 1, 5),
    manual: $("#rMode").value === "manual",
    po: $("#rPO").checked && !$("#rPO").disabled
  };
}
function rollInfo() {
  const s = setup(),
    need = !$("#rAttr").value || !$("#rDept").value;
  $("#rManual").hidden = !s.manual;
  $("#rGo").textContent = s.manual ? "Interpret" : "Roll";
  $("#rGo").hidden = roll.applied;
  $("#rForm").hidden = roll.applied;
  $("#rNew").hidden = !roll.applied;
  $("#rGo").disabled = need;
  const g = !!(pub && pub.guide);
  $("#rGuide").hidden = !g || need;
  $("#rMode").hidden = g;
  $('label[for="rMode"]').hidden = g;
  if (g) {
    $("#rGo").hidden = true;
    $("#rManual").hidden = true;
  }
  if (need) {
    $("#rCost").textContent = "Choose an attribute and a department" + (g ? " to see the steps." : " to roll.");
    return;
  }
  $("#rCost").textContent =
    s.n +
    " dice against target " +
    s.target +
    ". " +
    (s.cost ? "Costs " + s.cost + ": " + s.useM + " Momentum" + (s.addT ? ", and adds " + s.addT + " Threat." : ".") : "");
  if (g) {
    const as = roll.call && roll.call.assist,
      a = roll.atk;
    $("#rGuide").innerHTML = guideRollSteps({
      n: s.n,
      buy: clamp(num("rBuy", 0), 0, 3),
      cost: s.cost,
      crew: true,
      target: s.target,
      tlabel: cap($("#rAttr").value) + " + " + cap($("#rDept").value),
      dept: s.dept,
      focus: s.focus,
      diff: s.diff,
      tmod: 0,
      range: s.range,
      at: as ? as.at : 0,
      ad: as ? as.ad : 0,
      af: true,
      aname: as ? as.name : "",
      po: s.po,
      attack: a
        ? {
            weapon: a.weapon.name,
            sev: +a.weapon.severity || 1,
            deadly: a.deadly,
            intense: /intense/i.test(a.weapon.qualities || ""),
            crew: true,
            target: a.targetName
          }
        : null
    });
  }
}
function tally() {
  const s = roll.s,
    as = roll.call && roll.call.assist;
  return rollTally({
    dice: roll.dice,
    target: s.target,
    dept: s.dept,
    focus: s.focus,
    assist: roll.assist,
    at: as ? as.at : 0,
    ad: as ? as.ad : 0,
    af: true,
    diff: s.diff,
    range: s.range
  });
}
function lineOf(t) {
  if (roll.call && roll.call.opp) return t.total + (t.total === 1 ? " success" : " successes") + ": that is the attacker's Difficulty.";
  return (
    t.total +
    (t.total === 1 ? " success" : " successes") +
    " against Difficulty " +
    roll.s.diff +
    ": " +
    (t.ok
      ? "success" + (t.mom ? ", with " + t.mom + " Momentum." : ", with no Momentum.")
      : "failure, " + (roll.s.diff - t.total) + " short.")
  );
}
function showResult() {
  const s = roll.s,
    t = tally(),
    c = pub.me,
    a = roll.atk,
    as = roll.call && roll.call.assist;
  roll.mom = t.mom;
  roll.comps = t.comps;
  const left = Math.max(0, t.mom - roll.used);
  const die = (v, i, sc, cls) =>
    roll.rerolling && i >= 0
      ? '<button type="button" class="die pick' +
        (roll.picked.includes(i) ? " on" : "") +
        '" data-pick="' +
        i +
        '" aria-pressed="' +
        roll.picked.includes(i) +
        '" aria-label="Die showing ' +
        v +
        '. Tap to re-roll it.">' +
        v +
        "</button>"
      : '<span class="die' +
        (sc === 2 ? " crit" : sc === 1 ? " hit" : "") +
        (t.comp(v) ? " comp" : "") +
        (cls || "") +
        '" style="display:inline-flex;align-items:center;justify-content:center">' +
        v +
        "</span>";
  let h =
    '<div class="dice">' +
    roll.dice.map((v, i) => die(v, i, scoreDie(v, s.target, s.dept, s.focus))).join("") +
    (roll.assist ? ' <span class="sub">' + esc(as.name) + "</span> " + die(roll.assist, -1, t.aS) : "") +
    '</div><p class="out">' +
    lineOf(t) +
    '</p><p id="rSent" aria-live="polite"></p>';
  if (roll.assist && t.lead === 0 && t.aS)
    h += '<p class="sub">The ship\'s die succeeded, but it only counts when you score at least one success yourself.</p>';
  if (t.comps)
    h +=
      '<p class="alert">' +
      t.comps +
      (t.comps === 1 ? " complication" : " complications") +
      '. Tell the GM. <button type="button" class="lnk" data-r="comp">Trade for ' +
      t.comps * 2 +
      " Threat</button></p>";
  const sh = roll.call && roll.call.shot,
    op = roll.call && roll.call.opp;
  if (!t.ok && !op) h += '<p class="sub">The GM may offer success at a cost: you succeed, but something goes wrong too. Core p. 259.</p>';
  if (sh)
    h += !t.ok
      ? '<p class="alert">Miss.</p>'
      : roll.hitSent
        ? '<p class="out">' + esc(roll.spendText || "Hit sent to the GM.") + "</p>"
        : shotSpendHtml(sh, t.mom);
  if (a) {
    if (!t.ok) h += '<p class="alert">Miss.</p>';
    else if (roll.hitSent) h += '<p class="out">Hit sent to the GM.</p>';
    else {
      const intense = /intense/i.test(a.weapon.qualities || ""),
        cost = intense ? 1 : 2,
        maxAdd = Math.min(2, Math.floor(left / cost));
      h +=
        '<div class="atkBox"><p><b>Hit.</b> ' +
        esc(a.weapon.name) +
        ", " +
        (a.deadly ? "Deadly" : "Stun") +
        " severity " +
        (+a.weapon.severity || 1) +
        ".</p>" +
        (maxAdd
          ? '<label for="pAdd">Spend Momentum on extra severity (' +
            cost +
            ' each, at most +2)</label><select id="pAdd">' +
            Array.from(
              {length: maxAdd + 1},
              (_, i) => '<option value="' + i + '">+' + i + (i ? " for " + i * cost + " Momentum" : "") + "</option>"
            ).join("") +
            "</select>"
          : "") +
        '<div class="trkBtns"><button type="button" class="btn pri" data-r="hit">Send the hit to the GM</button></div></div>';
    }
  }
  if (left && !roll.banked && !sh && !op)
    h +=
      '<div class="trkBtns"><label for="rBank" class="sub">Momentum to save</label><input id="rBank" type="number" inputmode="numeric" min="0" max="' +
      left +
      '" value="' +
      left +
      '"><button type="button" class="btn" data-r="bank">Save to pool</button></div>';
  if (roll.rerolling)
    h +=
      '<div class="atkBox"><p><b>Moment of inspiration.</b> Tap the dice you want to re-roll.</p>' +
      (roll.detPaid
        ? ""
        : '<label for="rVal">Value or Directive you are drawing on</label><select id="rVal">' +
          list(c.values)
            .concat((pub.directives || []).map(d => "Directive: " + d))
            .map(v => "<option>" + esc(v) + "</option>")
            .join("") +
          "</select>") +
      (s.manual
        ? '<label for="rReDice">New numbers for those dice</label><input id="rReDice" type="text" inputmode="numeric" placeholder="7 12">'
        : "") +
      '<div class="trkBtns"><button type="button" class="btn pri" data-r="redo">Re-roll the chosen dice</button></div></div>';
  else if (
    !roll.rerolled &&
    !roll.banked &&
    !roll.hitSent &&
    c.kind === "pc" &&
    (c.det > 0 || detCredit) &&
    (list(c.values).length || (pub.directives || []).length || detCredit)
  )
    h +=
      '<p><button type="button" class="lnk" data-r="det">Spend Determination to re-roll some dice' +
      (detCredit ? " (already paid)" : "") +
      "</button></p>";
  $("#rResult").innerHTML = h;
  paintSent();
  shotCalc();
}
// spending Momentum on a ship hit, on the phone (the GM applies it): extra damage, Devastating Attack, Persistent, Area (Core pp. 226 and 307)
function shotSpendHtml(sh, mom) {
  const avail = mom + (sh.vers || 0),
    sel = (id, label, n, opt) =>
      n < 1
        ? ""
        : '<label for="' +
          id +
          '">' +
          label +
          '</label><select id="' +
          id +
          '">' +
          Array.from({length: n + 1}, (_, i) => '<option value="' + i + '">' + (i ? opt(i) : "None") + "</option>").join("") +
          "</select>";
  return (
    '<div class="atkBox shotBox"><p><b>Hit.</b> ' +
    esc(sh.weapon) +
    ", damage " +
    sh.dmg +
    ". You have " +
    mom +
    " Momentum" +
    (sh.vers ? ", plus " + sh.vers + " from Versatile that can't be saved" : "") +
    ". Choose how to spend it, then send it to the GM.</p>" +
    (avail
      ? sel(
          "pxAdd",
          "Extra damage, " + sh.cost + " Momentum a point",
          Math.floor(avail / sh.cost),
          i => "+" + i + " damage for " + i * sh.cost + " Momentum"
        ) +
        sel(
          "pxDev",
          "Devastating Attack: another system takes half damage",
          sh.dev === 1 ? Math.min(avail, sh.devMax || 5) : Math.min(1, Math.floor(avail / 2)),
          i => i + (i === 1 ? " extra system hit" : " extra system hits") + " for " + i * (sh.dev || 2) + " Momentum"
        ) +
        (sh.per
          ? sel(
              "pxPer",
              "Persistent: half damage again at the end of each round",
              Math.min(3, avail),
              i => i + (i === 1 ? " round" : " rounds") + " for " + i + " Momentum"
            )
          : "") +
        (list(sh.area).length
          ? '<p class="sub" style="margin:8px 0 0">Area: also hit ships in the same zone, 1 Momentum each</p>' +
            sh.area
              .map(x => '<label class="chk"><input class="pxArea" type="checkbox" value="' + esc(x.id) + '"> ' + esc(x.name) + "</label>")
              .join("")
          : "")
      : "") +
    '<p class="sub" id="pxLeft"></p><div class="trkBtns"><button type="button" class="btn pri" data-r="shotsend">Send the hit to the GM</button></div></div>'
  );
}
function shotPick() {
  const sh = roll.call.shot,
    mom = roll.mom || 0,
    v = id => ($("#" + id) ? +$("#" + id).value : 0),
    area = [...document.querySelectorAll(".pxArea:checked")].map(el => el.value);
  const add = v("pxAdd"),
    dev = v("pxDev"),
    per = v("pxPer"),
    t = spendTotals({dmg: sh.dmg, mom, vers: sh.vers, cost: sh.cost, devCost: sh.dev || 2, add, dev, per, area: area.length});
  return {add, dev, per, area, left: t.left, keep: t.keep, dmg: t.total};
}
function shotLine(x) {
  const names = x.area.map(id => ((roll.call.shot.area || []).find(a => a.id === id) || {}).name).filter(Boolean);
  return [
    x.add ? "+" + x.add + " damage (" + x.dmg + " in all)" : "damage " + x.dmg,
    x.dev ? x.dev + (x.dev === 1 ? " extra system hit" : " extra system hits") : "",
    x.per ? "Persistent for " + x.per + (x.per === 1 ? " round" : " rounds") : "",
    names.length ? "Area: " + names.join(", ") : ""
  ]
    .filter(Boolean)
    .join(", ");
}
function shotCalc() {
  if (!$("#pxLeft") || !roll || !roll.call || !roll.call.shot) return;
  const x = shotPick();
  $("#pxLeft").textContent =
    x.left < 0
      ? "That is " + -x.left + " Momentum more than you have."
      : "Damage " +
        x.dmg +
        ". " +
        (x.keep ? x.keep + " Momentum left over goes to the pool when the GM applies it." : "Nothing left over.");
  $('[data-r="shotsend"]').disabled = x.left < 0;
}
$("#dlgBody").addEventListener("input", ev => {
  if (ev.target.closest(".shotBox")) shotCalc();
});
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest('[data-r="shotsend"]');
  if (!b || !roll || !roll.call || !roll.call.shot) return;
  const x = shotPick();
  if (x.left < 0) return;
  b.disabled = true;
  if (await send({t: "shotspend", sid: roll.call.shot.sid, add: x.add, dev: x.dev, per: x.per, area: x.area})) {
    roll.hitSent = true;
    roll.spendText = "Sent to the GM: " + shotLine(x) + ". The GM applies the hit.";
    showResult();
  } else b.disabled = false;
});
function sendResult(verb) {
  const t = tally(),
    s = roll.s,
    r = roll;
  r.sent = "wait";
  paintSent();
  if (roll.call && roll.call.opp) send({t: "oppres", oid: roll.call.opp.oid, total: t.total});
  if (roll.call && roll.call.shot)
    send({
      t: "shotres",
      sid: roll.call.shot.sid,
      ok: t.ok,
      mom: t.mom,
      comps: t.comps,
      text:
        pub.me.name +
        " " +
        verb +
        " " +
        roll.dice.join(", ") +
        (roll.assist ? " with " + roll.call.assist.name + " assisting " + roll.assist : "") +
        ": " +
        lineOf(t)
    });
  send({
    t: "result",
    text:
      pub.me.name +
      " " +
      verb +
      " " +
      roll.dice.join(", ") +
      (roll.assist ? " with " + roll.call.assist.name + " assisting " + roll.assist : "") +
      " (" +
      cap($("#rAttr").value) +
      " + " +
      cap($("#rDept").value) +
      (s.focus && $("#rFocusSel") ? ", focus " + $("#rFocusSel").value : "") +
      ", target " +
      s.target +
      "): " +
      lineOf(t) +
      (t.comps ? " " + t.comps + " complication" + (t.comps === 1 ? "." : "s.") : "")
  }).then(ok => {
    r.sent = ok ? "ok" : "fail";
    if (roll === r) paintSent();
  });
}
function paintSent() {
  const el = $("#rSent");
  if (!el || !roll) return;
  el.textContent =
    roll.sent === "ok"
      ? "✓ Sent to the GM."
      : roll.sent === "fail"
        ? "Not sent: the GM screen isn't reachable. Tell the GM your result."
        : roll.sent === "wait"
          ? "Sending to the GM…"
          : "";
  el.className = roll.sent === "fail" ? "alert" : "sub sentOk";
}
$("#dlgBody").addEventListener("click", async ev => {
  const pk = ev.target.closest("[data-pick]");
  if (pk && roll && roll.rerolling) {
    const i = +pk.dataset.pick;
    roll.picked = roll.picked.includes(i) ? roll.picked.filter(x => x !== i) : roll.picked.concat(i);
    showResult();
    return;
  }
  const b = ev.target.closest("[data-r]");
  if (!b || !roll) return;
  const a = b.dataset.r;
  if (a === "new") return openRoll();
  if (a === "go") {
    const s = setup(),
      as = roll.call && roll.call.assist;
    let dice,
      assist = null;
    if (s.manual) {
      dice = ($("#rDice").value.match(/\d+/g) || [])
        .map(Number)
        .filter(v => v >= 1 && v <= 20)
        .slice(0, 5);
      if (!dice.length) {
        $("#rResult").innerHTML = '<p class="alert">Type the numbers you rolled, for example 3 16 20.</p>';
        return;
      }
      if (as) {
        const v = num("rADie", 0);
        if (v >= 1 && v <= 20) assist = v;
      }
    } else {
      dice = Array.from({length: s.n}, d20);
      if (s.po) dice[0] = 1;
      if (as) assist = d20();
    }
    if (!roll.applied) {
      roll.applied = true;
      const dt = roll.atk && roll.atk.deadly ? 1 : 0;
      if (s.cost || s.po || dt) await send({t: "roll", useM: s.useM, addT: s.addT + dt, po: s.po});
    }
    roll.s = s;
    roll.dice = dice;
    roll.assist = assist;
    showResult();
    sendResult("rolled");
    rollInfo();
    return;
  }
  if (a === "det") {
    roll.rerolling = true;
    roll.picked = [];
    roll.detPaid = detCredit;
    showResult();
    return;
  }
  if (a === "redo") {
    if (!roll.picked.length) {
      return;
    }
    let fresh = roll.picked.map(() => d20());
    if (roll.s.manual) {
      const v = ($("#rReDice").value.match(/\d+/g) || []).map(Number).filter(x => x >= 1 && x <= 20);
      if (v.length < roll.picked.length) return;
      fresh = v;
    }
    if (!roll.detPaid) {
      b.disabled = true;
      if (!(await send({t: "detspend", value: $("#rVal") ? $("#rVal").value : "", how: "Moment of inspiration"}))) {
        b.disabled = false;
        return;
      }
    }
    detCredit = false;
    roll.picked.forEach((i, k) => {
      roll.dice[i] = fresh[k];
    });
    roll.rerolling = false;
    roll.rerolled = true;
    roll.picked = [];
    showResult();
    sendResult("re-rolled to");
    return;
  }
  if (a === "hit") {
    const w = roll.atk.weapon,
      intense = /intense/i.test(w.qualities || ""),
      add = $("#pAdd") ? +$("#pAdd").value : 0;
    b.disabled = true;
    if (await send({t: "atkhit", targetId: roll.atk.targetId, weapon: w.name, sev: (+w.severity || 1) + add, deadly: roll.atk.deadly})) {
      roll.used += add * (intense ? 1 : 2);
      roll.hitSent = true;
      showResult();
    } else b.disabled = false;
    return;
  }
  if (a === "bank") {
    const left = Math.max(0, roll.mom - roll.used),
      n = clamp(num("rBank", left), 0, left);
    b.disabled = true;
    if (await send({t: "bank", n})) {
      roll.banked = true;
      b.textContent = n + " sent to the pool";
    }
    return;
  }
  if (a === "comp") {
    b.disabled = true;
    if (await send({t: "comp", n: roll.comps * 2})) b.textContent = roll.comps * 2 + " Threat added";
  }
});
// attacking from the phone
function atkDlg() {
  const c = pub.me,
    own = list(c.attacks),
    ws = own.length ? own : PWEAPONS(),
    foes = ((pub.scene || {}).turns || []).filter(t => !t.crew && t.id);
  if (!foes.length) return openDlg("Attack", "<p>There is nobody to attack in your scene right now.</p>");
  openDlg(
    "Attack",
    (own.length ? "" : '<p class="sub">Your sheet has no weapons yet, so this lists every weapon. Add yours with Edit my character.</p>') +
      '<label for="pW">Weapon</label><select id="pW">' +
      ws
        .map(
          (w, i) =>
            '<option value="' +
            i +
            '">' +
            esc(w.name) +
            " (" +
            esc([w.type, w.injury + " " + w.severity, w.qualities].filter(x => x && String(x).trim()).join(", ")) +
            ")</option>"
        )
        .join("") +
      "</select>" +
      '<label for="pT">Target</label><select id="pT">' +
      foes.map(t => '<option value="' + esc(t.id) + '">' + esc(t.name) + "</option>").join("") +
      "</select>" +
      '<label for="pI">Injury</label><select id="pI"></select>' +
      '<label class="chk"><input id="pO" type="checkbox"> Opposed: the target is defending in melee or in cover</label><div id="pOpp" hidden>' +
      field("pOS", "Their successes (the GM tells you)", 1, 0, 9) +
      "</div>" +
      '<p class="out" id="pSum"></p><div class="trkBtns"><button type="button" class="btn pri" data-pa2="go">Continue to the roll</button></div>'
  );
  const upd = () => {
    const w = ws[+$("#pW").value] || {},
      m = /melee/i.test(w.type || ""),
      inj = String(w.injury || "Stun"),
      keep = $("#pI").value;
    $("#pI").innerHTML = (/stun/i.test(inj) && /deadly/i.test(inj) ? ["Stun", "Deadly"] : /deadly/i.test(inj) ? ["Deadly"] : ["Stun"])
      .map(o => "<option" + (o === keep ? " selected" : "") + ">" + o + "</option>")
      .join("");
    $("#pOpp").hidden = !$("#pO").checked;
    $("#pSum").textContent =
      (m ? "Melee: Daring + Security. The target must be within reach." : "Ranged: Control + Security. The target must be in sight.") +
      " Difficulty " +
      ($("#pO").checked ? num("pOS", 1) : m ? 1 : 2) +
      "." +
      ($("#pI").value === "Deadly" ? " Choosing Deadly adds 1 Threat." : "");
  };
  $("#dlgBody").oninput = upd;
  upd();
  $("#dlgBody").dataset.ws = own.length ? "own" : "all";
}
$("#dlgBody").addEventListener("click", ev => {
  if (!ev.target.closest('[data-pa2="go"]')) return;
  const c = pub.me,
    own = list(c.attacks),
    ws = own.length ? own : PWEAPONS(),
    w = ws[+$("#pW").value],
    tSel = $("#pT"),
    m = /melee/i.test(w.type || "");
  const atk = {targetId: tSel.value, targetName: tSel.options[tSel.selectedIndex].text, weapon: w, deadly: $("#pI").value === "Deadly"};
  openRoll(
    {
      attr: m ? "daring" : "control",
      dept: "security",
      diff: $("#pO").checked ? Math.max(0, num("pOS", 1)) : m ? 1 : 2,
      what: "Attack " + atk.targetName + " with " + w.name
    },
    atk
  );
});

function askOpen() {
  openDlg(
    "Ask about the rules",
    '<label for="aQ">Your question</label><textarea id="aQ" rows="3" placeholder="Can I aim and still move this turn?"></textarea><p class="sub">Your question goes to the GM\'s screen, which answers from the rulebook. The GM can see what you asked.</p><p id="aMsg" class="alert" hidden></p><div class="trkBtns"><button type="button" class="btn pri" data-ask="go">Ask</button></div>'
  );
  $("#dlgBody").oninput = null;
}
function showAnswer(d) {
  if (!d || d.rid !== askRid) return;
  const m = $("#aMsg");
  if (d.held) {
    if (m) {
      m.textContent = "Sent. The GM will answer it from their screen.";
      m.hidden = false;
    }
    return;
  }
  if (d.error) {
    if (m) {
      m.textContent = d.error;
      m.hidden = false;
    } else conn(d.error);
    return;
  }
  let h = '<p class="meta">' + esc(d.q || "") + "</p>",
    inList = false;
  for (const l of String(d.answer || "")
    .split(/\n+/)
    .map(x => x.trim())
    .filter(Boolean)) {
    const b = /^[-*•]\s+/.test(l);
    if (b && !inList) {
      h += "<ul>";
      inList = true;
    }
    if (!b && inList) {
      h += "</ul>";
      inList = false;
    }
    h += b ? "<li>" + esc(l.replace(/^[-*•]\s+/, "")) + "</li>" : "<p>" + esc(l) + "</p>";
  }
  if (inList) h += "</ul>";
  if (d.covered === false) h += '<p class="alert">The rulebook pages that were read do not fully settle this. Ask the GM.</p>';
  if ((d.pages || []).length)
    h += '<p class="sub">From the Core Rulebook, page' + (d.pages.length > 1 ? "s " : " ") + d.pages.map(esc).join(", ") + ".</p>";
  h += '<p class="sub">Written by an AI model reading the GM\'s rulebook. The GM has the final say.</p>';
  if ($("#dlg").open) $("#dlg").close();
  $("#dtitle").textContent = "Answer";
  $("#dbody").innerHTML = h;
  $("#dfoot").textContent = "";
  $("#dfoot").hidden = true;
  $("#detail").classList.add("open");
  $("#dclose").focus();
}
$("#dlgBody").addEventListener("click", async ev => {
  if (!ev.target.closest('[data-ask="go"]')) return;
  const q = $("#aQ").value.trim(),
    m = $("#aMsg");
  if (!q) {
    m.textContent = "Type a question first.";
    m.hidden = false;
    return;
  }
  askRid = "r" + Date.now().toString(36);
  m.textContent = "Sent to the GM's screen. Waiting for the answer.";
  m.hidden = false;
  const ok = await send({t: "ask", q, rid: askRid});
  if (!ok) {
    m.textContent = "The GM screen is not open, so the question was not sent.";
  } else lastQ = q;
});
let lastQ = "";
{
  const sa = showAnswer;
  showAnswer = function (d) {
    if (d && !d.q) d.q = lastQ;
    sa(d);
  };
}
$("#pAsk").onclick = askOpen;
$("#rollBtn").onclick = () => {
  if (pub && pub.me) openRoll();
  else document.body.classList.add("rv");
};
// ---- a character from the Lifepath builder: file, code, or the builder on this same device
function loadDlg() {
  let built = null;
  try {
    built = JSON.parse(localStorage.getItem("sta.built") || "null");
  } catch (e) {}
  openDlg(
    "Load my character",
    (built && built.name
      ? "<p>From the builder on this device: <b>" +
        esc(built.name) +
        '</b></p><div class="trkBtns"><button type="button" class="btn pri" data-ld="built">Send ' +
        esc(built.name) +
        ' to the GM</button></div><h3 class="rgroup" style="padding-left:0">Or another character</h3>'
      : "") +
      '<label for="ldFile">Character file</label><input type="file" id="ldFile" accept=".json,application/json"><label for="ldCode">Or paste a character code</label><textarea id="ldCode" rows="4" placeholder="STA2E:..."></textarea>' +
      '<p id="ldMsg" class="sub" aria-live="polite">The GM approves it before it joins the game.</p><div class="trkBtns"><button type="button" class="btn' +
      (built ? "" : " pri") +
      '" data-ld="go">Send to the GM</button></div>'
  );
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-ld]");
  if (!b) return;
  const m = $("#ldMsg");
  let r;
  if (b.dataset.ld === "built") {
    try {
      r = {sheet: JSON.parse(localStorage.getItem("sta.built"))};
    } catch (e) {
      r = {error: "The builder's character could not be read."};
    }
  } else r = await readCharacterInput($("#ldFile"), $("#ldCode"));
  if (r.error) {
    m.textContent = r.error;
    m.className = "alert";
    return;
  }
  b.disabled = true;
  if (await send({t: "newpc", sheet: r.sheet})) {
    pending = r.sheet.name;
    try {
      localStorage.setItem("sta.pending", pending);
    } catch (e) {}
    $("#dlg").close();
    draw();
  } else {
    m.textContent = "The GM screen is not open, so it was not sent.";
    m.className = "alert";
    b.disabled = false;
  }
});
// ---- make or edit your own character
function sheetForm(c) {
  const sp = DATA.filter(e => e.section === "species")
    .map(e => e.title)
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort();
  const v = c || {attributes: {}, departments: {}},
    at = v.attributes || {},
    dp = v.departments || {},
    joinL = (x, j) => esc(list(x).join(j));
  const nums = (keys, src, pre, d, lo, hi) =>
    '<div class="grid6">' +
    keys
      .map(
        k =>
          '<span><label for="' +
          pre +
          k +
          '">' +
          cap(k) +
          '</label><input id="' +
          pre +
          k +
          '" type="number" inputmode="numeric" min="' +
          lo +
          '" max="' +
          hi +
          '" value="' +
          esc(src[k] ?? d) +
          '"></span>'
      )
      .join("") +
    "</div>";
  openDlg(
    c ? "Edit my character" : "Make a new character",
    '<label for="sName">Name</label><input id="sName" maxlength="60" value="' +
      esc(v.name || "") +
      '">' +
      '<label for="sSpecies">Species</label><input id="sSpecies" list="sSpList" maxlength="60" value="' +
      esc(v.species || "") +
      '"><datalist id="sSpList">' +
      sp.map(x => '<option value="' + esc(x) + '">').join("") +
      "</datalist>" +
      '<h3 class="rgroup" style="padding-left:0">Attributes, 7 to 12</h3>' +
      nums(ATTR, at, "sa-", 8, 6, 13) +
      '<h3 class="rgroup" style="padding-left:0">Departments, 0 to 5</h3>' +
      nums(DEPT, dp, "sd-", 1, 0, 5) +
      '<label for="sStress">Stress maximum (usually your Fitness)</label><input id="sStress" type="number" inputmode="numeric" min="0" max="20" value="' +
      esc(v.stressMax ?? "") +
      '" placeholder="Same as Fitness">' +
      '<label for="sFoc">Focuses, separated by commas</label><input id="sFoc" value="' +
      joinL(v.focuses, ", ") +
      '">' +
      '<label for="sVal">Values, one per line</label><textarea id="sVal" rows="3">' +
      joinL(v.values, "\n") +
      "</textarea>" +
      '<label for="sTr">Traits, separated by commas</label><input id="sTr" value="' +
      joinL(v.traits, ", ") +
      '">' +
      '<details id="sWeap"><summary>Weapons (' +
      list(v.attacks).length +
      " chosen)</summary>" +
      PWEAPONS()
        .map(
          (w, i) =>
            '<label class="chk"><input type="checkbox" data-wpn="' +
            esc(w.name) +
            '"' +
            (list(v.attacks).some(a => a.name === w.name) ? " checked" : "") +
            "> " +
            esc(w.name) +
            ' <span class="sub">' +
            esc(w.type) +
            ", " +
            esc(w.injury) +
            " " +
            esc(w.severity) +
            "</span></label>"
        )
        .join("") +
      "</details>" +
      '<label for="sNotes">Notes</label><textarea id="sNotes" rows="3">' +
      esc(v.notes || "") +
      "</textarea>" +
      '<p class="sub">' +
      (c ? "Changes show on the GM\'s screen straight away." : "The GM approves new characters before they join the game.") +
      '</p><p id="sMsg" class="alert" hidden></p>' +
      '<div class="trkBtns"><button type="button" class="btn pri" data-sheet="' +
      (c ? "edit" : "new") +
      '">' +
      (c ? "Save changes" : "Send to the GM") +
      "</button></div>"
  );
  $("#dlgBody").oninput = null;
}
function readSheet() {
  const n = (id, lo, hi, d) => clamp(num(id, d), lo, hi),
    split = (id, re) =>
      $("#" + id)
        .value.split(re)
        .map(x => x.trim())
        .filter(Boolean);
  const attributes = {},
    departments = {};
  ATTR.forEach(k => (attributes[k] = n("sa-" + k, 6, 13, 8)));
  DEPT.forEach(k => (departments[k] = n("sd-" + k, 0, 5, 1)));
  const sm = $("#sStress").value.trim();
  return {
    name: $("#sName").value.trim(),
    species: $("#sSpecies").value.trim(),
    attributes,
    departments,
    stressMax: sm === "" ? attributes.fitness : n("sStress", 0, 20, attributes.fitness),
    focuses: split("sFoc", /,/),
    values: split("sVal", /\n/),
    traits: split("sTr", /,/),
    notes: $("#sNotes").value.trim(),
    weapons: [...document.querySelectorAll("[data-wpn]:checked")].map(x => x.dataset.wpn)
  };
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-sheet]");
  if (!b) return;
  const sheet = readSheet(),
    m = $("#sMsg");
  if (!sheet.name) {
    m.textContent = "Give your character a name.";
    m.hidden = false;
    return;
  }
  b.disabled = true;
  if (b.dataset.sheet === "edit") {
    if (await send({t: "editpc", sheet})) $("#dlg").close();
    else {
      m.textContent = "The GM screen is not open, so nothing was saved.";
      m.hidden = false;
      b.disabled = false;
    }
    return;
  }
  if (await send({t: "newpc", sheet})) {
    pending = sheet.name;
    try {
      localStorage.setItem("sta.pending", pending);
    } catch (e) {}
    $("#dlg").close();
    draw();
  } else {
    m.textContent = "The GM screen is not open, so it was not sent.";
    m.hidden = false;
    b.disabled = false;
  }
});
function pcAnswer(d) {
  pending = "";
  try {
    localStorage.removeItem("sta.pending");
  } catch (e) {}
  if (d.ok && d.id) {
    myId = d.id;
    try {
      localStorage.setItem("sta.me", myId);
    } catch (e) {}
    connect();
    conn(d.name ? d.name + " is in the game." : "Your character is in the game.");
  } else {
    draw();
    conn("The GM did not add " + (d.name || "your character") + ". Talk to them, then try again.");
  }
}
// ---- messages pushed from the GM screen
let hitShown = "";
function onPush(d) {
  if (!d || !pub || !pub.me) return;
  if (d.kind === "call") {
    if (roll && roll.applied === false && $("#dlg").open) $("#dlg").close();
    openRoll(d);
    return;
  }
  if (d.kind === "note") return noteBar(d.text);
  if (d.kind === "shotdone") {
    if (roll && roll.call && roll.call.shot && roll.call.shot.sid === d.sid) {
      roll.hitSent = true;
      roll.spendText = "The GM applied your hit.";
      if ($("#dlg").open) showResult();
    }
    return noteBar(d.text || "The GM applied your hit.");
  }
  if (d.kind === "reroll") {
    if ($("#dlg").open && roll && roll.applied && roll.s) {
      roll.rerolling = true;
      roll.detPaid = true;
      roll.picked = [];
      showResult();
    } else {
      detCredit = true;
      noteBar(
        "Determination spent on a Moment of inspiration. After your next roll, tap \u201cSpend Determination to re-roll\u201d: it is already paid."
      );
    }
    return;
  }
  if (d.kind === "hitdone") {
    if (hitShown === d.hid && $("#dlg").open) $("#dlg").close();
    hitShown = "";
    return;
  }
  if (d.kind === "hit") {
    hitShown = d.hid;
    openDlg(
      "You are hit",
      '<p class="out">' +
        (d.from ? esc(d.from) + ". " : "") +
        "Severity " +
        esc(d.sev) +
        " (" +
        esc(d.type) +
        ").</p>" +
        '<p class="sub">Choose how your character takes it. Avoiding uses Stress, which you recover by resting. Taking the Injury puts you out of the action.</p>' +
        (d.note ? '<p class="alert">' + esc(d.note) + "</p>" : "") +
        '<div class="trkBtns" style="flex-direction:column;align-items:stretch">' +
        (d.avoid ? '<button type="button" class="btn pri" data-hit="avoid">' + esc(d.avoid) + "</button>" : "") +
        '<button type="button" class="btn" data-hit="take">' +
        esc(d.take) +
        "</button></div>"
    );
    $("#dlgBody").dataset.hid = d.hid;
  }
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-hit]");
  if (!b) return;
  b.disabled = true;
  const ok = await send({t: "hitans", hid: $("#dlgBody").dataset.hid, choice: b.dataset.hit});
  if (ok) {
    hitShown = "";
    $("#dlg").close();
  } else b.disabled = false;
});
function noteBar(text) {
  let n = $("#pNoteBar");
  if (!n) {
    n = document.createElement("div");
    n.id = "pNoteBar";
    n.setAttribute("role", "status");
    $("#mePanel").before(n);
  }
  n.innerHTML =
    '<div data-tips="1" style="flex:1"><span>' +
    termify(text) +
    '</span><p class="termTip" hidden></p></div><button type="button" class="sm" aria-label="Dismiss">×</button>';
  n.hidden = false;
  n.querySelector("button").onclick = () => {
    n.hidden = true;
  };
}
// what the pools mean, for players
const POOLTXT = {
  m: [
    "Momentum",
    "The crew's shared pool, up to 6. You earn it with extra successes on a roll, and spend it to buy dice or do more. Ask the GM when you want to spend some.",
    "momentum-spends"
  ],
  t: [
    "Threat",
    "The GM's pool. It grows when the crew takes risks or pays with it, and the GM spends it to make trouble for you.",
    "threat-spends"
  ]
};
function poolInfo(k) {
  const [name, text, id] = POOLTXT[k],
    e = (typeof byId !== "undefined" && byId[id]) || DATA.find(x => x.id === id);
  const can = k === "m" && pub && pub.me,
    have = pub ? pub.momentum : 0;
  openDlg(
    name,
    "<p>" +
      text +
      "</p>" +
      (can ? '<p class="out">The pool has ' + have + ". Spending takes it straight away and the GM sees it.</p>" : "") +
      (e && e.table
        ? '<h3 class="rgroup" style="padding-left:0">' +
          esc(e.title) +
          "</h3>" +
          e.table.rows
            .map(r => {
              const n = /^\d+$/.test(String(r[1]).split(/\s/)[0]) && !/,/.test(r[1]) ? parseInt(r[1], 10) : 0;
              return (
                '<div class="spRow"><div><b>' +
                esc(r[0]) +
                '</b> <span class="sub">' +
                esc(r[1]) +
                '</span><br><span class="sub">' +
                esc(r[2] || "") +
                "</span></div>" +
                (can && n
                  ? '<button type="button" class="btn" data-psp="' +
                    n +
                    '" data-what="' +
                    esc(r[0]) +
                    '"' +
                    (n > have ? " disabled" : "") +
                    ">Spend " +
                    n +
                    "</button>"
                  : "<span></span>") +
                "</div>"
              );
            })
            .join("")
        : "") +
      '<p id="pspMsg" class="sub" aria-live="polite"></p>'
  );
  $("#dlgBody").dataset.pool = k;
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-psp]");
  if (!b) return;
  b.disabled = true;
  const ok = await send({t: "spend", n: +b.dataset.psp, what: b.dataset.what});
  $("#pspMsg").textContent = ok
    ? "Spent " + b.dataset.psp + " on " + b.dataset.what + ". Tell the table what you do with it."
    : "The GM screen is not open, so nothing was spent.";
  if (!ok) b.disabled = false;
});
$("#mInfo").onclick = () => poolInfo("m");
$("#tInfo").onclick = () => poolInfo("t");
document.body.classList.add("rv");
connect();
