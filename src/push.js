// ---- messages from the GM screen to one player's phone (local table server only)
// a hit sent to a player's phone, waiting for them to take it or avoid it (ask), and who it came from (from)
const hitReq = {from: "", ask: null};
async function pushTo(c, data) {
  if (!local || !c) return 0;
  try {
    const r = await fetch("api/push", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(Object.assign({charId: c.id}, data))
    });
    return r.ok ? (await r.json()).sent || 0 : 0;
  } catch (e) {
    return 0;
  }
}
function notifyChar(c, text) {
  if (c && isCrew(c)) pushTo(c, {kind: "note", text});
}

// call for a roll
const lastCall = {};
const crewShips = c => state.chars.filter(x => isShip(x) && x.side !== "gm" && x.sceneId === c.sceneId);
// common starting points for a task (the GM can change either half); our own shortlist, not a book table
const QUICK_ROLLS = [
  ["Repair or modify", "control", "engineering"],
  ["Jury-rig in a hurry", "daring", "engineering"],
  ["Scan or analyse", "reason", "science"],
  ["Spot danger", "insight", "security"],
  ["Pilot carefully", "control", "conn"],
  ["Risky manoeuvre", "daring", "conn"],
  ["Treat an injury", "control", "medicine"],
  ["Read someone", "insight", "command"],
  ["Persuade or lead", "presence", "command"],
  ["Sneak or hide", "control", "security"],
  ["Fight up close", "daring", "security"],
  ["Push through", "fitness", "security"]
];
function quickRollsHtml() {
  return (
    '<p class="sub" style="margin:8px 0 2px">Quick picks (common choices; change either half if it fits better)</p><div class="cardBtns">' +
    QUICK_ROLLS.map(
      (q, i) =>
        '<button type="button" class="chip" data-qr="' +
        i +
        '" title="' +
        cap(q[1]) +
        " + " +
        cap(q[2]) +
        '">' +
        q[0] +
        ' <span class="sub">' +
        cap(q[1]) +
        " + " +
        cap(q[2]) +
        "</span></button>"
    ).join("") +
    "</div>"
  );
}
function callRoll(c) {
  const opt = (keys, src) =>
    '<option value="">Choose</option>' +
    keys.map(k => '<option value="' + k + '">' + cap(k) + " " + ((src || {})[k] ?? 0) + "</option>").join("");
  const ships = crewShips(c),
    L = lastCall[c.id] || {};
  openDlg(
    "Call for a roll: " + c.name,
    '<label for="cWhat">What they are doing (optional)</label><input id="cWhat" type="text" maxlength="120" placeholder="Scan the derelict for life signs">' +
      quickRollsHtml() +
      '<div class="two"><span><label for="cAttr">Attribute</label><select id="cAttr">' +
      opt(ATTR, c.attributes) +
      '</select></span><span><label for="cDept">Department</label><select id="cDept">' +
      opt(DEPT, c.departments) +
      "</select></span></div>" +
      '<div class="two"><span>' +
      field("cDiff", "Difficulty", 1, 0, 9) +
      '</span><span><label for="cFocus">Focus that applies</label><select id="cFocus"><option value="">None, or let them decide</option>' +
      list(c.focuses)
        .map(f => "<option>" + esc(f) + "</option>")
        .join("") +
      "</select></span></div>" +
      (ships.length
        ? '<label for="cShip">Ship assisting</label><select id="cShip"><option value="">None</option>' +
          ships.map(x => '<option value="' + x.id + '">' + esc(x.name) + "</option>").join("") +
          '</select><div class="two" id="cShipPick" hidden><span><label for="cSys">Ship system</label><select id="cSys"></select></span><span><label for="cSDept">Ship department</label><select id="cSDept"></select></span></div>'
        : "") +
      '<p id="cMsg" class="sub" aria-live="polite">It appears on ' +
      esc(c.name) +
      "'s phone with these settings filled in. They tap Roll and the result shows in your roll log.</p>" +
      '<div class="trkBtns"><button type="button" class="btn pri" data-call="send">Send to ' +
      esc(c.name) +
      "</button></div>",
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  dlg.callFor = c.id;
  if (L.attr) {
    $("#cWhat").value = L.what || "";
    $("#cAttr").value = L.attr;
    $("#cDept").value = L.dept;
    $("#cDiff").value = L.diff;
    $("#cFocus").value = L.focus || "";
  }
  if ($("#cShip")) {
    const fillShip = () => {
      const sh = state.chars.find(x => x.id === $("#cShip").value);
      $("#cShipPick").hidden = !sh;
      if (!sh) return;
      if (!$("#cSys").options.length) {
        $("#cSys").innerHTML = Object.keys(sh.systems || {})
          .map(k => '<option value="' + k + '">' + cap(k) + " " + sh.systems[k] + "</option>")
          .join("");
        $("#cSDept").innerHTML = DEPT.map(
          k => '<option value="' + k + '">' + cap(k) + " " + ((sh.departments || {})[k] ?? 0) + "</option>"
        ).join("");
      }
    };
    $("#cShip").onchange = () => {
      $("#cSys").innerHTML = "";
      fillShip();
    };
    if (L.ship && ships.some(x => x.id === L.ship)) {
      $("#cShip").value = L.ship;
      fillShip();
      $("#cSys").value = L.sys;
      $("#cSDept").value = L.sdept;
    }
  }
}
onDlg("qr", q => {
  if (!$("#cAttr")) return;
  const r = QUICK_ROLLS[+q.dataset.qr];
  $("#cAttr").value = r[1];
  $("#cDept").value = r[2];
  if (!$("#cWhat").value) $("#cWhat").placeholder = r[0];
  document.querySelectorAll("#dlgBody [data-qr]").forEach(x => {
    x.classList.toggle("on", x === q);
    x.setAttribute("aria-pressed", x === q);
  });
});
onDlg("call=send", async b => {
  const c = state.chars.find(x => x.id === dlg.callFor),
    m = $("#cMsg");
  if (!c) return;
  const attr = $("#cAttr").value,
    dept = $("#cDept").value;
  if (!attr || !dept) {
    m.textContent = "Choose an attribute and a department first.";
    m.className = "alert";
    return;
  }
  const what = $("#cWhat").value.trim().slice(0, 120),
    diff = clamp(num("cDiff", 1), 0, 9),
    focus = $("#cFocus").value;
  const sh = $("#cShip") ? state.chars.find(x => x.id === $("#cShip").value) : null,
    sys = sh ? $("#cSys").value : "",
    sdept = sh ? $("#cSDept").value : "";
  const assist = sh
    ? {
        name: sh.name,
        at: ((sh.systems || {})[sys] || 0) + ((sh.departments || {})[sdept] || 0),
        ad: (sh.departments || {})[sdept] || 0,
        sys,
        sdept
      }
    : null;
  lastCall[c.id] = {what, attr, dept, diff, focus, ship: sh ? sh.id : "", sys, sdept};
  b.disabled = true;
  const sent = await pushTo(c, {kind: "call", attr, dept, diff, focus, what, assist});
  b.disabled = false;
  if (!sent) {
    m.textContent =
      "Nobody has " + c.name + " open on a phone right now. Ask them to pick the character on the join page, or roll for them here.";
    m.className = "alert";
    return;
  }
  addLog(
    "Called for a roll from " +
      c.name +
      ": " +
      (what ? what + ", " : "") +
      cap(attr) +
      " + " +
      cap(dept) +
      ", Difficulty " +
      diff +
      (focus ? ", focus " + focus : "") +
      (assist ? ", " + assist.name + " assisting with " + cap(sys) + " + " + cap(sdept) : "") +
      ".",
    c.sceneId
  );
  closeDlg();
});

// let the player choose how to take a hit
function hitOptions(c, sev) {
  if (c.stress >= c.stressMax) return {avoid: "", note: "You are Fatigued, so you cannot avoid it."};
  return {
    avoid:
      c.stress + sev <= c.stressMax
        ? "Avoid it: mark " + sev + " Stress (you would be at " + (c.stress + sev) + " of " + c.stressMax + ")"
        : "Avoid it: fill your Stress track and take a complication",
    note: ""
  };
}
async function askHit(c, h) {
  const hid = uid(),
    o = hitOptions(c, h.sev),
    from = hitReq.from;
  const sent = await pushTo(c, {
    kind: "hit",
    hid,
    sev: h.sev,
    type: h.type,
    name: h.name,
    from,
    avoid: o.avoid,
    note: o.note,
    take: "Take the Injury" + (h.name ? ": " + h.name : "") + " (" + h.type + " " + h.sev + "). You are Defeated."
  });
  const out = $("#hOut");
  if (!sent) {
    if (out) out.textContent = "Nobody has " + c.name + " open on a phone. Choose here instead.";
    return;
  }
  hitReq.ask = {hid, charId: c.id, h: Object.assign({}, h), from};
  if (out) out.textContent = "Sent to " + c.name + "'s phone. Waiting for them to choose. You can still choose here.";
}
function hitAskClear(c) {
  if (hitReq.ask && hitReq.ask.charId === c.id) {
    pushTo(c, {kind: "hitdone", hid: hitReq.ask.hid});
    hitReq.ask = null;
  }
}
function playerHitAnswer(a, c) {
  if (!hitReq.ask || !c || a.hid !== hitReq.ask.hid || c.id !== hitReq.ask.charId) return;
  const pend = hitReq.ask;
  hitReq.ask = null;
  hitReq.from = pend.from;
  applyHit(c, pend.h, a.choice === "avoid" && hitOptions(c, pend.h.sev).avoid ? "avoid" : "take");
}
function notifyHit(c, h, a) {
  const who = hitReq.from ? hitReq.from + ". " : "You were hit. ";
  notifyChar(
    c,
    who +
      (a === "avoid"
        ? "Severity " + h.sev + ": you marked Stress and are at " + c.stress + " of " + c.stressMax + "."
        : "You took " + (h.name || h.type + " injury") + " (" + h.type + " " + h.sev + ") and are Defeated.")
  );
}

let npcPickCount = 0;
// tap a pool to spend it
const POOL = {
  m: {
    name: "Momentum",
    text: "The crew's shared pool, up to 6. Players earn it with extra successes and spend it to do more.",
    tables: ["momentum-spends", "combat-momentum"]
  },
  t: {
    name: "Threat",
    text: "The GM's pool. It grows when players take risks or pay with it, and the GM spends it to make trouble.",
    tables: ["spending-threat", "narrative-threat"]
  }
};
function spendDlg(k) {
  const P = POOL[k],
    have = k === "m" ? state.momentum : state.threat;
  let h = "<p>" + P.text + '</p><p class="out">You have ' + have + ".</p>";
  for (const id of P.tables) {
    const e = byId[id];
    if (!e || !e.table) continue;
    h +=
      '<h3 class="rgroup" style="padding-left:0">' +
      esc(e.title) +
      (e.page ? ' <span class="sub">p. ' + e.page + "</span>" : "") +
      '</h3><div class="spList">';
    for (const r of e.table.rows) {
      const n = /^\d+$/.test(String(r[1]).split(/\s/)[0]) && !/,|\bor\b/.test(r[1]) ? parseInt(r[1], 10) : 0,
        pick = /,|\bor\b/.test(r[1]) ? (String(r[1]).match(/\d+/g) || []).map(Number) : []; // "1 or 2" (Disarm), "1, 2, 3" (Buy d20s)
      h +=
        '<div class="spRow"><div><b>' +
        esc(r[0]) +
        '</b> <span class="sub">' +
        esc(r[1]) +
        '</span><br><span class="sub">' +
        esc(r[2] || "") +
        "</span></div>" +
        (n
          ? (/each/i.test(r[1])
              ? '<span class="spEachW"><label class="sr" for="spE' +
                esc(id) +
                r[0].length +
                '">How many</label><input class="spEach" id="spE' +
                esc(id) +
                r[0].length +
                '" type="number" inputmode="numeric" min="1" max="9" value="1" aria-label="How many"> '
              : "<span>") +
            '<button type="button" class="btn" data-sp="' +
            n +
            '" data-what="' +
            esc(r[0]) +
            '"' +
            (n > have ? " disabled" : "") +
            ">Spend " +
            n +
            (/each/i.test(r[1]) ? " each" : "") +
            "</button></span>"
          : pick.length
            ? '<span><select class="spAmt" aria-label="How much">' +
              pick.map(v => "<option" + (v > have ? " disabled" : "") + ">" + v + "</option>").join("") +
              '</select> <button type="button" class="btn" data-sp="pick" data-what="' +
              esc(r[0]) +
              '"' +
              (pick[0] > have ? " disabled" : "") +
              ">Spend</button></span>"
            : "<span></span>") +
        "</div>";
    }
    h += "</div>";
  }
  h +=
    '<div class="addRow"><label for="spN">Other amount</label><input id="spN" type="number" inputmode="numeric" min="1" max="' +
    Math.max(1, have) +
    '" value="1"><button type="button" class="btn" data-sp="custom">Spend</button></div><p id="spMsg" class="sub" aria-live="polite"></p>';
  openDlg(P.name, h, null, null, null);
  $("#dlgCancel").textContent = "Close";
  dlg.pool = k;
}
onDlg("sp", b => {
  const k = dlg.pool,
    P = POOL[k];
  if (!P) return;
  const each = b.parentElement.querySelector(".spEach"),
    times = each ? clamp(parseInt(each.value, 10) || 1, 1, 9) : 1;
  const amt = b.parentElement.querySelector(".spAmt"),
    n =
      b.dataset.sp === "custom" ? clamp(num("spN", 1), 1, 99) : b.dataset.sp === "pick" ? +(amt && amt.value) || 1 : +b.dataset.sp * times,
    have = k === "m" ? state.momentum : state.threat;
  if (n > have) {
    $("#spMsg").textContent = "Not enough " + P.name + ".";
    return;
  }
  if (k === "m") state.momentum -= n;
  else state.threat -= n;
  addLog(
    "Spent " + n + " " + P.name + (b.dataset.what ? ": " + b.dataset.what + (times > 1 ? " \u00d7 " + times : "") : "") + ".",
    cur().id
  );
  save();
  pools();
  if (/reinforce/i.test(b.dataset.what || "")) {
    closeDlg();
    npcPickCount = times;
    openNpcPicker();
    return;
  }
  spendDlg(k);
  $("#spMsg").textContent = "Spent " + n + ". Logged in the scene.";
});
$("#mInfo").onclick = () => spendDlg("m");
$("#tInfo").onclick = () => spendDlg("t");
