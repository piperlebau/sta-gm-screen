// ---- player view (served by the local table server to everyone except the GM's computer)
const state = {chars: [], scenes: [], notes: ""},
  KIND = {},
  sceneLabel = () => "",
  // the rule drawer (template.html openDetail) names the book under each entry; phones have no PDF viewer (viewer.js)
  BOOKS = {
    core: {title: "Core Rulebook", offset: 4},
    species: {title: "Species Sourcebook", offset: 4},
    c24: {title: "24th Century Campaign Guide", offset: 4}
  };
// Campaign settings are the GM's (year, species, builder options); the builder already reads them from the server, so
// phones have no use for the button
document.getElementById("campBtn").remove();
function askDlg(q) {
  // a search ending in "?" and Enter: ask it as a rules question
  askOpen();
  $("#aQ").value = q || "";
}
function openNotes() {}
function showPdf() {}
function openSheet() {}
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
  es = new EventSource("api/events?char=" + encodeURIComponent(myId) + "&cid=" + cid + (pending && !myId ? "&wait=1" : ""));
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
      const was = pub && pub.momentum;
      pub = JSON.parse(ev.data);
      draw();
      // a result on screen shows the pool as it is now, unless something in it is being filled in
      if (was !== (pub && pub.momentum) && $("#dlg").open && $("#rResult") && $("#rResult").innerHTML && roll && roll.s && roll.applied && !roll.banked && !/^(INPUT|SELECT)$/.test((document.activeElement || {}).tagName || "")) showResult();
      poolRefresh();
    } catch (e) {}
  });
  es.onopen = () => conn("");
  es.onerror = () => conn("Reconnecting to the GM screen.");
}
function draw() {
  if (!pub) return;
  $("#pips").innerHTML =
    html`${raw(Array.from({length: 6}, (_, i) => html`<span class="pip${i < pub.momentum ? " on" : ""}"></span>`).join(""))}
      <span class="sr">${pub.momentum} of 6</span><b class="pnum" aria-hidden="true">${pub.momentum}</b>`;
  $("#threatN").textContent = pub.threat;
  // Ask only when the GM's screen can answer (a rules model is set up); otherwise it would be a dead end (DESIGN.md rule 6)
  $("#pAsk").hidden = !pub.ask;
  helpSync();
  if (castSync()) return; // the phone changes to a supporting character, or back (playercast.js)
  const c = pub.me;
  if (!c) {
    $("#rollBtn").hidden = true; // nothing to roll for until a character is picked (rule 6; review 12-16)
    $("#me").innerHTML = html`<div class="pHd"><h2>Your character</h2></div>${
      pub.pcs.length
        ? html`<p>Which character is yours?</p><div class="pEnd">${pub.pcs.map(p => html`<button type="button" class="btn pri" data-me="${p.id}">${p.name}</button>`)}</div>`
        : html`<p>No player characters yet. Pick yours when the GM adds it, or make one.</p>`
    }${
      pending
        ? html`<p class="dim" aria-live="polite">${pending} is waiting for the GM to approve it.</p>`
        : html`<div class="pEnd"><a class="btn${pub.pcs.length ? "" : " pri"}" href="builder.html">Make a character</a><button type="button" class="btn" data-load="1">Load my character</button></div>
          <p class="dim">Making one takes about 5 minutes all at once, or 20 with a backstory.</p>`
    }`;
    return;
  }
  document.body.dataset.alert = (pub.ship && !pub.ship.defeated && pub.ship.alert !== "none" && pub.ship.alert) || "";
  $("#rollBtn").hidden = false;
  $("#rollBtn").disabled = !!c.defeated; // a Defeated character can't take actions (Core p. 292); the turn block says so
  $("#me").innerHTML = html`${turnHtml(c)}${pImpHtml(c)}${helpOn() ? helpHtml() : ""}${whoHtml(c)}${condHtml(c)}${adHtml(c)}${valuesHtml(c)}${focusHtml(c)}${talentHtml(c)}${awardsHtml(c)}${moreHtml(c)}${gearPHtml(c)}${shipHtml(pub.ship)}${logHtml()}<details class="pStation">
    <summary>Bridge station: ${(STATIONS.find(s => s[0] === myStation) || STATIONS[0])[1]}</summary>
    <label for="pStation" class="sub">Which station you sit at, for the On your turn list in Rules</label><select id="pStation" class="pSel">
    ${STATIONS.map(s => html`<option value="${raw(s[0])}"${s[0] === myStation ? " selected" : ""}>${raw(s[1])}</option>`)}</select>
    </details><div class="pEnd">${pCastBtns(c)}${castHomeId ? "" : html`<button type="button" class="btn" data-pa="edit">Edit my character</button><button type="button" class="btn" data-pa="switch">Not my character</button>`}</div>`;
}
// the turn block (DESIGN.md rule 10): Your turn, Waiting, Acted or Defeated, with the scene and round
function turnHtml(c) {
  const sc = pub.scene;
  if (!sc) return html`<div class="pTurn wait" role="status"><small id="pScene">No scene yet.</small><b>Waiting</b></div>`;
  const where = sc.name + ". Round " + sc.round + ".",
    act = sc.acting;
  // Your turn only on the phone of the character the GM picked; the crew's side decides together who goes (Core p. 277)
  let k = "wait",
    word = "Ready",
    sub = where;
  if (c.defeated) [k, word, sub] = ["out", "Defeated", where];
  else if (pDirected()) [k, word, sub] = ["", "Your turn", where + " " + pDirected().name + " directs you."];
  else if (c.acted) [k, word, sub] = ["done", "Acted", where + " Wait for the next round."];
  else if (act && act.id === c.id) [k, word, sub] = ["", "Your turn", where];
  else if (act) [k, word, sub] = ["wait", "Waiting", where + " " + act.name + " is acting."];
  else if (sc.next === "crew") [k, word, sub] = ["side", "Crew's turn", where + " Decide together who goes next."];
  else if (sc.next === "npc") [k, word, sub] = ["wait", "Waiting", where + " The NPCs go next."];
  const tr = sc.traits.map(t => t.name + (t.potency > 1 ? " " + t.potency : "")),
    tu = sc.turns.filter(t => t.crew && !t.noTurn).map(t => t.name + (t.id === c.id ? " (you)" : "") + ": " + (t.acted ? "acted" : "ready")),
    // the NPCs on their own line, numbered ones grouped (Typical Voiced × 4, 2 ready), so it stays short (review 12-16)
    grp = {};
  for (const t of sc.turns.filter(t => !t.crew && !t.noTurn)) (grp[t.name.replace(/\s+\d+$/, "")] = grp[t.name.replace(/\s+\d+$/, "")] || []).push(t);
  const nu = Object.entries(grp).map(([n, g]) => {
    const r = g.filter(t => !t.acted).length;
    return (g.length > 1 ? n + " × " + g.length : g[0].name) + ": " + (!r ? "acted" : g.length > 1 && r < g.length ? r + " ready" : "ready");
  });
  return html`<div class="pTurn ${raw(k)}" role="status"><small id="pScene">${sub}</small><b>${word}</b></div>${
    tu.length || nu.length ? html`<p class="pSceneT" id="pTurns">${tu.length ? "Turns: " + tu.join(", ") + "." : ""}${nu.length ? html`${tu.length ? raw("<br>") : ""}NPCs: ${nu.join(", ")}.` : ""}</p>` : ""
  }${list(sc.down)
    .filter(t => t.id !== c.id)
    .map(t => html`<p class="pBad"><b>${t.name} is ${t.dying ? "dying" : "Defeated"}.</b> ${t.dying ? "They die at the end of the scene without medical attention. " : ""}First Aid, within Reach: Daring + ${healDept(t, speciesName(t))}, Difficulty 2.</p>`)}${tr.length ? html`<p class="pSceneT">Scene traits: ${tr.join(", ")}.</p>` : ""}`;
}
const pSeg = (n, max) => html`<span class="pSeg" aria-hidden="true">${Array.from({length: max}, (_, i) => (i < n ? raw('<i class="on"></i>') : raw("<i></i>")))}</span>`;
function whoHtml(c) {
  const out = c.defeated ? raw(" disabled") : "",
    sub = [speciesName(c), c.role].filter(Boolean).join(", ") + (pProtTxt(c) ? ". " + pProtTxt(c) : ""),
    step = (label, val, max, key) =>
      html`<div class="pStep"><span>${raw(label)} <b>${raw(val)}</b> of ${raw(max)}</span>${pSeg(val, max)}<button type="button" class="sm" data-pa="${raw(key)}-" aria-label="Less ${raw(label)}">−</button><button type="button" class="sm" data-pa="${raw(key)}+" aria-label="More ${raw(label)}">+</button></div>`;
  // the PADD header (mockup J3): rank and name, the ship, a cap in the department's uniform colour for the era
  const dc = uniformColour(c, pub.year),
    on = [pub.ship && pub.ship.name, pub.stardate && "Stardate " + pub.stardate].filter(Boolean).join(". ");
  return html`<div class="pWho"${dc ? raw(' style="--dept:' + dc + '"') : ""}><div><h1>${rankName(c)}</h1>${sub ? html`<p>${sub}</p>` : ""}${on ? html`<p class="pOn">${on}</p>` : ""}</div><button type="button" class="btn" data-pa="attack"${out}>Attack</button></div>
    ${c.stressMax > 0 ? step("Stress", c.stress, c.stressMax, "stress") : ""}${holdsDet(c) ? step("Determination", c.det, 3, "det") : ""}${
      c.kind === "pc" && c.det > 0 && hasRole(c, "co") && pCoTargets().length ? html`<p><button type="button" class="lnk" data-pa="give"${out}>Give 1 Determination (Commanding Officer)</button></p>` : ""
    }${pDirectHtml(c)}${pShrugHtml(c)}${pLieHtml(c)}`;
}
// Direct (Core p. 289; ruling R190), on the phone of whoever is in charge: the GM screen carries it out (direct.js)
const pDirWho = () => ((pub.scene && pub.scene.turns) || []).filter(t => (t.crew || t.ally) && !t.ship && t.id !== pub.me.id);
const pDirected = () => (d => (d && d.id !== pDirUsed && d.round === ((pub.scene && pub.scene.round) || 1) ? d : null))(pub.me && pub.me.directed);
let pDirUsed = "";
function pDirectHtml(c) {
  const sc = pub.scene,
    d = pDirected();
  return html`${d && !c.defeated ? html`<p class="pBad pDird">${d.name} directs you: take one major action now. Their die is added to your next roll.</p>` : ""}${
    sc && sc.lead === c.id && !c.defeated && !c.acted && pDirWho().length
      ? html`<div class="pRow"><span>You are in charge. Order one ally to act now: it is your major action.</span><button type="button" class="btn go" data-pa="direct">Direct an ally</button></div>`
      : ""
  }`;
}
function pDirectDlg() {
  const cost = directCost(pub.me),
    short = pub.momentum < cost;
  openDlg(
    "Direct an ally",
    html`<label for="pDirT">Who acts</label><select id="pDirT" class="pSel" data-tile-max="8">${pDirWho().map(t => html`<option value="${t.id}">${t.name}${t.noTurn ? " (your GM rolls)" : ""}</option>`)}</select>
      <p class="sub">They must be able to hear you. They take one major action now, and you assist with Control + Command: your die against ${String(((pub.me.attributes || {}).control || 0) + ((pub.me.departments || {}).command || 0))}.</p>
      <p class="${short ? "alert" : "sub"}" id="pDirMsg">${short ? "It costs 1 Momentum, and the group has none. Threat can't pay for it." : cost ? "It costs 1 Momentum. The group has " + pub.momentum + "." : "It costs nothing (" + freeDirect(pub.me) + ")."}</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-pdir="go"${short ? " disabled" : ""}>Direct them</button></div><p class="cite">Rules: Core p. 289.</p>`,
    "combat"
  );
}
onDlg("pdir", async b => {
  b.disabled = true;
  if (await send({t: "direct", to: $("#pDirT").value})) return $("#dlg").close();
  $("#pDirMsg").textContent = "Not sent: the GM screen isn't open.";
  $("#pDirMsg").className = "alert";
  b.disabled = false;
});
// always there while someone not of the crew is in the scene (mockup Q7; Core p. 282): it never says whether anyone lied
function pLieHtml(c) {
  const sc = pub.scene;
  if (!sc || !sc.talk || c.defeated) return "";
  return html`<div class="pRow"><span>Doubt what you hear? Your GM calls for a roll; it never says whether anyone lied.${sc.lieCost ? " Each check adds 1 Threat (Core p. 282)." : ""}</span><button type="button" class="btn go" data-pa="lie">Is someone lying?</button></div>
    <div class="pRow"><span>Ask someone here for something: you roll first, then they resist.</span><button type="button" class="btn go" data-pa="req">Make a request</button></div>`;
}
// asking from the phone (mockup Q8; Core p. 280): who, what for, then the usual roll (real dice too). The GM screen
// carries it on: the one asked resists there or on their phone.
function pReqDlg() {
  const sc = pub.scene,
    who = ((sc && sc.turns) || []).filter(t => t.id !== pub.me.id && !(t.ship && t.crew)); // not your own ship
  openDlg(
    "Make a request",
    html`<label for="pQT">Who you ask</label><select id="pQT" class="pSel" data-tile-max="8">${who.map(t => html`<option value="${t.id}">${t.name}</option>`)}<option value="">Someone not listed</option></select>
      <label for="pQ">What you ask for</label><input id="pQ" type="text" maxlength="120" placeholder="Let us through to engineering">
      <p class="sub">Lies they believe and evidence they accept make it harder to refuse; your GM tracks those, and may add a trait.</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-preq="roll">Roll for it</button></div><p class="cite">Rules: Core p. 280.</p>`,
    "social"
  );
}
onDlg("preq", () => {
  const tgt = $("#pQT").value,
    text = $("#pQ").value.trim().slice(0, 120),
    t = ((pub.scene && pub.scene.turns) || []).find(x => x.id === tgt);
  if (!text) return $("#pQ").focus();
  openRoll({callId: "", attr: "", dept: "", diff: 0, focus: "", assist: null, what: "Your request" + (t ? " of " + t.name : "") + ": \u201c" + text + "\u201d", soc: {role: "a", req: {tgt, text}}});
});
// Mental Discipline and Superior Metabolism (rules.js SHRUG): the player takes Stress to shrug something off; the GM screen
// applies it. Not while Fatigued (Core p. 278)
function pShrugHtml(c) {
  const ks = c.stressMax > 0 && !isFatigued(c) ? shrugsOf(c, speciesName(c)) : [];
  return ks.length
    ? html`<div class="pRow">${ks.map(k => html`<button type="button" class="btn" data-pa="shrug:${k}">${SHRUG[k].label}${k === "emotion" ? html` (${String(hasTalent(c, "Kolinahr") ? 1 : 2)} Stress)` : k === "hinder" ? " (1 Stress)" : ""}</button>`)}</div>`
    : "";
}
function pToxin() {
  openDlg(
    "Shrug off a toxin",
    html`<p>Superior Metabolism: take Stress to shrug off a toxin's effects. Most toxins need 1; the GM may rule a potent one needs more. Species Sourcebook p. 102.</p>
      <div class="pRow">${[1, 2, 3, 4, 5, 6].map(n => html`<button type="button" class="btn" data-pshrug="${String(n)}">${String(n)} Stress</button>`)}</div><p class="sub" id="pShMsg" aria-live="polite"></p>`
  );
}
onDlg("pshrug", async el => {
  $("#pShMsg").textContent = (await send({t: "shrug", what: "toxin", n: +el.dataset.pshrug})) ? "Sent: the GM screen takes the Stress." : "Not sent: the GM screen isn't open.";
});
// Defeated, Dying, Fatigued and injuries: red text, the one kind of call-out (DESIGN.md rule 1)
function condHtml(c) {
  const shut = shutNames(c);
  return html`${conditionHtml(c)}${list(c.injuries).map(j => html`<p class="pBad">Injury: ${j.name} (${j.type} ${j.sev}).</p>`)}${
    isFatigued(c)
      ? html`<div class="pRow"><span>${shut ? shut + (shutAttrs(c).length > 1 ? " are" : " is") + " shut down while you are Fatigued." : shutCount(c) > 1 ? "Choose the two attributes that shut down while you are Fatigued (Cortical Node)." : "Choose the attribute that shuts down while you are Fatigued."}</span><button type="button" class="btn go" data-pa="shut">${shut ? "Change" : "Choose"}</button></div>`
      : ""
  }${stanceHtml(c)}`;
}
// positions the GM has marked (Core pp. 286 to 289), in plain words with what they do
function stanceHtml(c) {
  const s = stanceOf(c),
    out = [
      s.prone ? "Prone: ranged attacks on you from Medium range or further are +1 Difficulty, and in cover you have +1 Protection; melee and Close attacks gain 2 bonus Momentum (it can't be saved). No movement major actions." : "",
      s.reach ? "Within Reach of an enemy: +1 Difficulty to anything but a melee attack." : "",
      s.aim && s.aim === pRound() ? "Aimed: re-roll one d20 on an attack this turn." : "",
      s.guard ? "Guarded: attacks on you are +1 Difficulty until your next turn." : ""
    ].filter(Boolean);
  return html`${out.map(t => html`<p class="sub">${t}</p>`)}`;
}
const pRound = () => (pub && pub.scene && pub.scene.round) || 1;
// attributes beside departments, like the paper sheet; a department left open shows a dash and is set in place (Core p. 143)
function adHtml(c) {
  const od = c.open && (c.open.depts || []).length,
    shut = shutAttrs(c),
    A = c.attributes || {},
    D = c.departments || {};
  return html`<div class="pHd"><h2>Attributes and departments</h2></div><div class="pAD">${ATTR.map((a, i) => {
    const d = DEPT[i],
      open = od && !D[d];
    return html`<div><span>${cap(a)}${shut.includes(a) ? ", shut down" : ""}</span><b>${A[a] ?? 0}</b></div>${
      open
        ? html`<div class="open"><span>${cap(d)}<small class="notSet">not set yet</small></span><b aria-hidden="true">–</b><button type="button" class="btn go" data-def="dept" data-pre="${d}">Set</button></div>`
        : html`<div><span>${cap(d)}</span><b>${D[d] ?? 0}</b></div>`
    }`;
  })}</div>`;
}
function shipHtml(s) {
  if (!s) return "";
  const grid = (keys, src) => html`<div class="grid6 pShipN">${keys.map(k => html`<span>${cap(k)} <b>${(src || {})[k] ?? 0}</b></span>`)}</div>`,
    br = SYS.filter(k => (s.breaches || {})[k]);
  const pct = s.shieldsMax ? Math.round((100 * s.shields) / s.shieldsMax) : 0;
  return html`<div class="card"><h3 class="rgroup" style="padding-left:0">Our ship</h3><div class="cardTop"><b style="font-size:17px">
    ${s.name}</b><span class="sub">Scale ${s.scale}, Resistance ${s.resistance}</span></div><div class="stp"><span>${s.down ? "Shields down" : html`Shields <b>${s.shields} of ${s.shieldsMax}</b>`}</span></div><div class="shBar" role="img" aria-label="Shields ${pct} percent">
    <i style="width:${pct}%"></i></div><div data-tips="1"><div class="chips">
    <button type="button" class="chip${s.reserve ? "" : " bad"}" data-term="reserve">Reserve Power: ${s.reserve ? "available" : "used"}
    </button>${s.defeated ? html`<button type="button" class="chip bad" data-term="destroyed">Destroyed</button>` : ""}${br.map(k => html`<button type="button" class="chip bad" data-term="breach">${cap(k)} breach${s.breaches[k] > 1 ? " " + s.breaches[k] : ""}</button>`)}${s.shaken ? html`<button type="button" class="chip bad" data-term="shaken">Shaken: the captain is choosing a result</button>` : ""}${list(s.conds).map(k => (k === "brace" ? html`<button type="button" class="chip bad" data-term="brace">Braced: next turn has no major action</button>` : k === "regain" ? html`<button type="button" class="chip bad" data-term="regain">Next Regain Power +1 Difficulty</button>` : ""))}
    </div><p class="termTip" hidden></p></div><h3 class="rgroup" style="padding-left:0">Systems</h3>${grid(SYS, s.systems)}
    <h3 class="rgroup" style="padding-left:0">Departments</h3>
    ${grid(DEPT, s.departments)}${list(s.weapons).length ? html`<p class="sb"><b>Weapons:</b> ${raw(s.weapons.map(w => html`${w.name}${w.damage ? html` (${w.damage})` : ""}`).join(", "))}</p>` : ""}</div>`;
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
  const df = ev.target.closest("[data-def]");
  if (df && pub && pub.me) return defineDlg(df.dataset.def, df.dataset.pre);
  const uv = ev.target.closest("[data-useval]");
  if (uv && pub && pub.me) return valueSheet(uv.dataset.useval);
  if (ev.target.closest("[data-help]")) return helpSet(false);
  const b = ev.target.closest("[data-pa]");
  if (!b || !pub || !pub.me) return;
  const a = b.dataset.pa;
  if (a === "edit") return sheetForm(pub.me);
  if (a === "gear") return gearAskDlg();
  if (a === "cast") return pCastDlg(); // playercast.js
  if (a === "castback") return castGoBack();
  if (a === "improve") return pImproveDlg();
  if (a === "attack") return atkDlg();
  if (a === "shut") return shutPick();
  if (a === "shrug:toxin") return pToxin();
  if (a === "req") return pReqDlg();
  if (a === "direct") return pDirectDlg();
  if (a === "give") return pGiveDlg();
  if (a === "lie") {
    b.disabled = true;
    return send({t: "liecheck"}).then(ok => {
      b.disabled = false;
      noteBar(ok ? "Your GM knows you doubt someone. Wait for their roll." : "Not sent: the GM screen isn't open.");
    });
  }
  if (a === "shrug:emotion") return send({t: "shrug", what: "emotion"});
  if (a === "switch") {
    myId = "";
    try {
      localStorage.removeItem("sta.me");
    } catch (e) {}
    connect();
  } else if (a === "roll") openRoll();
  else send({t: a.slice(0, -1), d: a.endsWith("+") ? 1 : -1});
});
// the Commanding Officer's gift (Core p. 135): 1 Determination to another character they can communicate with who holds it,
// no value needed
const pCoTargets = () => list(pub && pub.pcs).filter(x => x.id !== pub.me.id && x.det);
function pGiveDlg() {
  openDlg(
    "Give 1 Determination",
    html`<p class="sub">Commanding Officer: spend 1 of yours so someone you can communicate with gains 1. It needn't come from a value. You have ${raw(pub.me.det)}.</p>
      <label for="pGiveTo">Who</label><select id="pGiveTo">${pCoTargets().map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>
      <div class="trkBtns"><button type="button" class="btn pri" data-give="go">Give it</button></div><p id="pGiveMsg" class="alert" hidden></p><p class="pCite">Rules: Core p. 135.</p>`
  );
}
onDlg("give", async b => {
  b.disabled = true;
  if (await send({t: "detgive", to: $("#pGiveTo").value})) return $("#dlg").close();
  $("#pGiveMsg").textContent = "The GM screen is not open, so it wasn't sent.";
  $("#pGiveMsg").hidden = false;
  b.disabled = false;
});
// armour plus the species ability (Core p. 292; Klingon Brak'lul p. 108)
// a phone attack's Severity: the weapon's, plus a talent's once rolled (To Battle!)
const pSev = a => (+a.weapon.severity || 1) + ((roll && roll.s && roll.s.tm && roll.s.tm.sev) || 0);
const pProt = c => crewProtection(c, c.protection || 0, speciesName(c), false);
// shown as "Protection 1, 2 against Stun" when they differ (an android's species ability)
const pProtTxt = c => {
  const a = pProt(c),
    s = crewProtection(c, c.protection || 0, speciesName(c), true);
  return !a && !s ? "" : !a ? "Protection " + s + " against Stun" : "Protection " + a + (s !== a ? ", " + s + " against Stun" : "");
};
// ---- the help shows once, with Got it; after that it folds into How this screen works
const HELP = [
  "The block at the top says when it's your turn.",
  "Roll is at the bottom, beside Momentum and Threat. Tap Momentum or Threat to see what they do and spend Momentum.",
  "Change your own Stress and Determination with − and +. The GM sees every change.",
  "Tap Use beside a value or Directive to spend Determination, challenge it or comply with it.",
  "Rules has search and every rules section, starting with On your turn. Help, beside it, turns these notes on and off."
];
// Help (the top bar): on for a first visit, then the player's choice. Explanations show only while it is on (DESIGN.md rule 5)
function helpOn() {
  try {
    const v = localStorage.getItem("sta.help");
    return v ? v === "1" : !localStorage.getItem("sta.helpSeen");
  } catch (e) {
    return false;
  }
}
function helpSync() {
  const on = helpOn();
  document.body.classList.toggle("help", on);
  if ($("#pHelp")) $("#pHelp").setAttribute("aria-pressed", String(on));
}
function helpSet(on) {
  try {
    localStorage.setItem("sta.help", on ? "1" : "0");
  } catch (e) {}
  helpSync();
  draw();
}
function helpHtml() {
  return html`<div class="pHd"><h2>How this screen works</h2></div><ul class="pHelpList">${HELP.map(t => html`<li>${t}</li>`)}</ul>
    <div class="pEnd"><button type="button" class="btn" data-help="ok">Got it, hide help</button></div>`;
}
// values and Directives: tap one to use it (Core pp. 262 and 263)
function valuesHtml(c) {
  if (c.kind !== "pc") return "";
  const vs = list(c.values),
    dr = (pub.directives || []).map(d => "Directive: " + d),
    ov = (c.open && c.open.values) || 0;
  if (!vs.length && !dr.length && !ov) return "";
  // Trauma, when the GM uses that optional rule (23rd Century Campaign Guide p. 21): marked, with what drawing on it costs
  const tOn = !!pub.trauma;
  return html`<div class="pHd lil"><h2>Values and Directives</h2></div>${vs.map(v =>
    isChallenged(c, v)
      ? html`<div class="pRow"><span class="dim"><s>${v}</s>, ${tOn && isTrauma(c, v) ? "a Trauma, challenged: it comes back when the mission ends" : "challenged: rewrite it when the mission ends"}</span></div>`
      : html`<div class="pRow"><span><i>${v}</i>${tOn && isTrauma(c, v) ? html` <span class="dim">${traumaTag(c, v, true)}</span>` : ""}</span><button type="button" class="btn use" data-useval="${v}">Use</button></div>`
  )}${openRow(ov, "A value you haven't named yet", " values you haven't named yet", "value", "Name it", "Name one")}${dr.map(
    v => html`<div class="pRow"><span>${v}</span><button type="button" class="btn use" data-useval="${v}">Use</button></div>`
  )}`;
}
// a slot left open by Creation in Play, named where it belongs (Core p. 143)
const openRow = (n, one, many, what, b1, bn) =>
  n ? html`<div class="pRow"><span class="dim">${n === 1 ? one : n + many}</span><button type="button" class="btn go" data-def="${raw(what)}">${n === 1 ? b1 : bn}</button></div>` : "";
function focusHtml(c) {
  const fs = list(c.focuses),
    of = (c.open && c.open.focuses) || 0;
  if (!fs.length && !of) return "";
  return html`<div class="pHd"><h2>Focuses</h2></div>${fs.map(f => html`<div class="pRow s"><span>${f}</span></div>`)}${openRow(
    of,
    "A focus you haven't named yet",
    " focuses you haven't named yet",
    "focus",
    "Name it",
    "Name one"
  )}`;
}
function talentHtml(c) {
  const sp = list(c.special),
    ot = (c.open && c.open.talents) || 0;
  if (!sp.length && !ot) return "";
  return html`<div class="pHd"><h2>${AB_HEAD}</h2></div>${sp.map(x => abFold(x, c))}${openRow(
    ot,
    "A talent you haven't taken yet",
    " talents you haven't taken yet",
    "talent",
    "Take it",
    "Take one"
  )}`;
}
function moreHtml(c) {
  const sp = speciesName(c).toLowerCase(),
    tr = list(c.traits).filter(t => t.toLowerCase() !== sp),
    atk = speciesWeapons(c, list(c.attacks), speciesName(c)); // the ones Attack offers
  if (!tr.length && !atk.length && !c.notes) return "";
  return html`<div class="pHd"><h2>Traits and weapons</h2></div>${tr.length ? html`<p>Traits: ${(speciesName(c) ? [speciesName(c)] : []).concat(tr).map(t => (scarsOf(c).some(x => x.name === t) ? t + " (scar)" : t)).join(", ")}.</p>` : ""}${atk.map(
    a => html`<p><b>${a.name}</b>: ${[a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities].filter(x => x && String(x).trim()).join(", ")}.</p>`
  )}${c.notes ? html`<p class="svNotes">${c.notes}</p>` : ""}`;
}
function logHtml() {
  const lg = (pub.log || []).slice(-3).reverse();
  return lg.length ? html`<div id="pLog"><div class="pHd"><h2>Recent rolls</h2></div>${lg.map(x => html`<p class="pLog">${x.text}</p>`)}</div>` : "";
}
// "Set a die to 1 on my next roll" (Perfect Opportunity, Core p. 262) waits for the next roll the player opens, attack or not
let poPending = "";
function poApply() {
  if (!poPending || !$("#rPO")) return;
  if ($("#rMore")) $("#rMore").open = true;
  $("#rPO").checked = true;
  if ($("#rVal")) $("#rVal").value = poPending;
  $("#rPO").dispatchEvent(new Event("input", {bubbles: true}));
}
function valueSheet(v) {
  const c = pub.me,
    tal = DATA.filter(e => e.section === "talents").map(e => e.title).sort(),
    tr = !!pub.trauma && isTrauma(c, v), // a Trauma (23rd Century Campaign Guide p. 21)
    ts = tr ? traumaSpend(c, v) : {ok: true},
    can = c.det > 0 && ts.ok,
    // the call back (Core p. 167): once an adventure, to an earlier log entry with this value; the player's to make
    cbs = !v.startsWith("Directive: ") && !c.cb ? callBackable(c, v) : [];
  openDlg(
    v.startsWith("Directive: ") ? "Your Directive" : tr ? "Your Trauma" : "Your value",
    html`<p class="valName">${v}</p><div class="valPick">
      <div class="valOpt spend"><b>Spend 1 Determination</b><p class="sub">${
        !ts.ok ? ts.why : can ? html`It helps right now. You have ${raw(c.det)}.${tr ? html` It costs you ${raw(ts.cost)} Stress, and 1 more each time this adventure. If one of your ordinary values fits too, you must use this Trauma.` : ""}` : "You have no Determination to spend."
      }</p>
        ${can ? html`<div class="cardBtns"><button type="button" class="btn" data-vu="po">Set a die to 1 on my next roll</button><button type="button" class="btn" data-vu="mi">Re-roll after I roll</button><button type="button" class="btn" data-vu="st">Borrow a talent for this scene</button></div>
        <div id="vuTal" hidden><label for="vuTalIn">The talent (you must meet its requirements)</label><input id="vuTalIn" list="vuTalL" maxlength="60"><datalist id="vuTalL">${tal.map(t => html`<option value="${t}">`)}</datalist>
        <div class="trkBtns"><button type="button" class="btn pri" data-vu="stgo">Spend it</button></div></div>` : ""}</div>
      <button type="button" class="valOpt challenge" data-vu="challenge"><b>Challenge it</b><span class="sub">${
        tr
          ? "Push past it. It's crossed out until the mission ends. Once this is resolved, your Stress fills up and you're Fatigued. No Determination for it."
          : html`${v.startsWith("Directive: ") ? "Knowingly go against it and accept what follows." : "Act against it. It's crossed out now, and you rewrite it at the end of the mission."} You gain 1 Determination once this is done.`
      }</span></button>
      <button type="button" class="valOpt comply" data-vu="comply"><b>Comply with it</b><span class="sub">${
        tr ? "Give in to it and take a complication: agree with the GM how it plays out. " + (isFatigued(pub.me) ? "You gain 1 Determination, but recover no Stress while Fatigued." : "You recover 2 Stress, and gain 1 Determination.") : "Let it hold you back and take a complication: agree with the GM how it plays out. You gain 1 Determination."
      }</span></button>${
        cbs.length
          ? html`<div class="valOpt"><b>Call back</b><p class="sub">Once an adventure, as you use this value: say how an earlier adventure with it shapes what's happening now. You gain 1 Determination, and a milestone when this adventure ends.</p>
            <label for="vuCb">The earlier adventure</label><select id="vuCb">${cbs.map(e => html`<option value="${e.id}">${e.title}</option>`)}</select>
            <div class="trkBtns"><button type="button" class="btn" data-vu="cb">Call back</button></div></div>`
          : c.cb && !v.startsWith("Directive: ")
            ? html`<p class="sub">You've called back this adventure already (${c.cb.title}).</p>`
            : ""
      }</div>
      <p class="sub">The GM sees your choice and can undo it.</p><p id="vuMsg" class="alert" hidden></p><p class="pCite">Rules: ${tr ? "23rd Century Campaign Guide p. 21" : "Core pp. 167 and 262 to 263"}.</p>`
  );
  valueSheet.v = v;
}
onDlg("vu", async b => {
  const k = b.dataset.vu,
    v = valueSheet.v,
    m = $("#vuMsg");
  if (k === "st") {
    $("#vuTal").hidden = false;
    return $("#vuTalIn").focus();
  }
  if (k === "po" || k === "mi") {
    $("#dlg").close();
    openRoll();
    if ($("#rVal")) $("#rVal").value = v;
    if (k === "po") poPending = v;
    poApply();
    if (k === "mi") $("#rResult").innerHTML = html`<p class="sub">After you roll, tap <b>Spend Determination to re-roll some dice</b> and pick ${v}.</p>`;
    return;
  }
  // challenge and comply change the character: the first tap picks, a second button does it
  if ((k === "challenge" || k === "comply") && !b.dataset.sure) {
    document.querySelectorAll("#dlgBody .valGo").forEach(x => x.remove());
    b.insertAdjacentHTML("afterend", html`<div class="trkBtns valGo"><button type="button" class="btn pri" data-vu="${k}" data-sure="1">${k === "challenge" ? "Yes, challenge it" : "Yes, comply with it"}</button></div>`);
    return b.nextElementSibling.querySelector("button").focus();
  }
  let a;
  if (k === "stgo") {
    const t = $("#vuTalIn").value.trim();
    if (!t) return $("#vuTalIn").focus();
    a = {t: "detspend", value: v, how: "Special technique: " + t.slice(0, 40), tal: t.slice(0, 60)};
  } else if (k === "cb") a = {t: "callback", value: v, entry: $("#vuCb").value};
  else a = {t: "valuse", act: k, value: v};
  b.disabled = true;
  if (await send(a)) $("#dlg").close();
  else {
    m.textContent = "The GM screen is not open, so it wasn't sent.";
    m.hidden = false;
    b.disabled = false;
  }
});
// ---- Creation in Play: what this character still has open, named when it first matters (Core p. 143)
function defineDlg(what, pre) {
  const c = pub.me,
    o = c.open || {},
    tal = DATA.filter(e => e.section === "talents").map(e => e.title).sort();
  const body = {
    value: html`<label for="defText">The value</label><input id="defText" maxlength="160">
      <p class="sub">A belief that fits what your character is doing right now. You gain 1 Determination, and can use it with this value straight away. Core pp. 96 (examples) and 143.</p>`,
    focus: html`<label for="defText">The focus</label><input id="defText" maxlength="60" placeholder="Astrophysics">
      <p class="sub">A specialty that fits the task in front of you; the task then uses it. Core p. 143.</p>`,
    talent: html`<label for="defText">The talent</label><input id="defText" list="defTal" maxlength="60"><datalist id="defTal">${tal.map(t => html`<option value="${t}">`)}</datalist>
      <p class="sub">You must meet its requirements, and it doesn't change what has already happened. Core p. 143.</p>`,
    dept: html`<div class="pickL">Department</div><div class="pick" role="group">${DEPT.filter(k => !(c.departments || {})[k]).map(k => html`<button type="button" class="pickB" data-dk="${k}" aria-pressed="${String(k === pre)}"><span>${cap(k)}</span><b>–</b></button>`)}</div>
      <div class="pickL">Rating, from what's left</div><div class="pick" role="group">${[...new Set(o.depts || [])].map(n => html`<button type="button" class="pickB" data-dn="${raw(n)}" aria-pressed="false"><span>Rating</span><b>${raw(n)}</b></button>`)}</div>
      <p class="sub">Choose it when a task calls for it; the task then uses the new rating. Core p. 143.</p>`
  }[what];
  openDlg({value: "Name a value", focus: "Name a focus", talent: "Take a talent", dept: "Set a department"}[what],
    html`${body}<p id="defMsg" class="alert" hidden></p><div class="trkBtns"><button type="button" class="btn pri" data-defgo="${what}">Save</button></div>`);
  const t = $("#defText");
  if (t) t.focus();
}
onDlg("dk", b => {
  document.querySelectorAll("[data-dk]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
});
onDlg("dn", b => {
  document.querySelectorAll("[data-dn]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
});
onDlg("defgo", async b => {
  const what = b.dataset.defgo,
    m = $("#defMsg"),
    k = $('[data-dk][aria-pressed="true"]'),
    n = $('[data-dn][aria-pressed="true"]'),
    text = $("#defText") ? $("#defText").value.trim() : "";
  if (what === "dept" ? !k || !n : !text) {
    m.textContent = what === "dept" ? "Choose a department and a rating." : "Write it in first.";
    m.hidden = false;
    return;
  }
  b.disabled = true;
  if (await send({t: "define", what, text, dept: k && k.dataset.dk, n: n && +n.dataset.dn})) $("#dlg").close();
  else b.disabled = false;
});
// the panel's frame takes the part of the game's colour, as on the GM screen: combat red for an attack or a hit, the frame
// lilac for everything else (step 5, 12-16)
function openDlg(title, body, part) {
  pWarn("");
  $("#dlgBody").classList.remove("hitDue");
  const d = $("#dlg");
  ["task", "combat", "ship", "social"].forEach(p => d.classList.toggle("k-part-" + p, p === (part || "task")));
  $("#dlgBody").oninput = null;
  $("#dlgTitle").textContent = title;
  const foot = $("#dlgForm > .trkBtns");
  foot.hidden = false;
  if ($("#dlgCancel").parentNode !== foot) foot.prepend($("#dlgCancel")); // lent to the last window's own row
  $("#dlgBody").innerHTML = body;
  const bar = $("#dlgBody .rBar .trkBtns") || footBar($("#dlgBody"));
  if (bar) {
    foot.hidden = true;
    bar.append($("#dlgCancel"));
  }
  $("#dlgOk").hidden = true;
  $("#dlgCancel").textContent = "Close";
  watchTiles($("#dlgBody"));
  tileSelects($("#dlgBody"));
  if (!$("#dlg").open) $("#dlg").showModal();
  $("#dlg").scrollTop = 0;
  $("#dlgBody").scrollTop = 0;
}
$("#dlgForm").addEventListener("submit", ev => ev.preventDefault());
// a warning beside Close, where it is always in sight
function pWarn(text) {
  const old = $("#pWarn");
  if (old) old.remove();
  if (!text) return;
  const w = document.createElement("p");
  w.id = "pWarn";
  w.className = "alert";
  w.setAttribute("role", "alert");
  w.textContent = text;
  $("#dlgBody").after(w);
}
$("#dlgCancel").onclick = () => {
  if (pHitDue() && !roll.hitWarned && $("#dlg").open && $("#rResult")) {
    roll.hitWarned = true;
    return pWarn("You haven't sent the hit. Tap Send the hit to the GM, or Close again to drop it.");
  }
  // Momentum not yet saved: the save row (an attack), or what Done would save (a plain roll)
  const left = roll && roll.applied && !roll.banked ? ($("#rBank") ? num("rBank", 0) : $("#rDone") && !$("#rDone").hidden ? pLeft().put : 0) : 0;
  if (left > 0 && !roll.leftWarned && $("#dlg").open && $("#rResult")) {
    roll.leftWarned = true;
    return pWarn(left + " Momentum isn't saved yet. Tap " + ($("#rBank") ? "Save to pool" : "Done") + " to keep it, or Close again to let it go.");
  }
  $("#dlg").close();
};
// Fatigued (Core p. 278): the player picks the attribute that is shut down; the GM's screen keeps it
function shutPick() {
  const c = pub.me;
  openDlg(
    "You are Fatigued",
    html`<p>Your Stress track is full. Every task is +1 Difficulty, and you pick one attribute: any task using it fails until you recover Stress. Core p. 278.</p>
      ${pickGrid("pShut", ATTR, "Shut down")}${shutCount(c) > 1 ? pickGrid("pShut2", ATTR, "And (Cortical Node)") : ""}<p class="sub" id="pShutMsg" aria-live="polite"></p>`
  );
  const two = shutCount(c) > 1;
  $("#pShut").value = c.shut || "";
  pickSync("pShut", c.attributes);
  if (two) ($("#pShut2").value = c.shut2 || ""), pickSync("pShut2", c.attributes);
  $("#dlgBody").oninput = async () => {
    const v = $("#pShut").value,
      v2 = two ? $("#pShut2").value : "";
    pickSync("pShut", c.attributes);
    if (two) pickSync("pShut2", c.attributes);
    if (two && (!v || !v2 || v === v2)) return ($("#pShutMsg").textContent = "Pick two different attributes.");
    $("#pShutMsg").textContent = (await send({t: "shut", attr: v, attr2: v2}))
      ? cap(v) + (v2 ? " and " + cap(v2) + " are" : " is") + " shut down. The GM sees it."
      : "Not sent: the GM screen isn't open.";
  };
}
// a weapon's Escalation cost (Core p. 239) still to pay: from the weapons table, once per kind of weapon (c.drawn)
const pGearEsc = (c, w) => (w && !list(c && c.drawn).includes(w.name) && !stdIssueWpn(c, w) ? gearEsc(w.cost || (PWEAPONS().find(x => x.name === w.name) || {}).cost) : 0);
const PWEAPONS = () => {
  const e = DATA.find(x => x.id === "weapons-table");
  return e && e.table ? e.table.rows.map(r => ({name: r[0], type: r[1], injury: r[2], severity: +r[3], size: r[4], qualities: r[5], cost: r[6] || ""})) : [];
};
let detCredit = false;
// what is left to do on a roll the GM filled in
const pFocusAsk = (c, call) => (!call.focus && list(c.focuses).length ? "Pick a focus below if one fits, then tap Roll." : "Everything is filled in. Tap Roll.");
function openRoll(call, atk) {
  const c = pub.me,
    // ordered by the leader (direct.js): their die joins this roll, unless the roll already has a second assist
    dirBy = call && (call.assist2 || call.opp || call.soc) ? null : pDirected();
  roll = {
    applied: false,
    dice: [],
    assist: null,
    mom: 0,
    used: 0,
    call: dirBy ? Object.assign({callId: ""}, call, {assist2: {name: dirBy.name, at: dirBy.at, ad: dirBy.ad, af: false}}) : call || null,
    dir: dirBy ? dirBy.id : "",
    atk: atk || null,
    picked: [],
    rerolling: false,
    rerolled: false,
    hitSent: false,
    banked: false,
    tal: {}
  };
  const fsel = list(c.focuses).length
    ? html`<label for="rFocusSel">Focus</label><select id="rFocusSel"><option value="">No focus applies</option>
      ${c.focuses.map(f => html`<option${call && call.focus === f ? " selected" : ""}>${f}</option>`)}${
        c.open && c.open.focuses ? html`<option value="__new">A new focus (name it)</option>` : ""
      }</select>
      <p class="sub" style="margin:4px 0 0">A focus applies when it fits what you are doing. Dice at or under your department rating then count twice.</p>
      <input id="rFocus" type="checkbox" hidden>`
    : "";
  const opt = arr =>
    html`<option value="">Choose</option>
      ${arr.map(x => html`<option value="${raw(x)}">${cap(x)} ${(c.attributes || {})[x] ?? (c.departments || {})[x] ?? 0}</option>`)}`;
  const chk = (id, label, on, dis) =>
    html`<label class="chk"><input id="${id}" type="checkbox"${on ? " checked" : ""}${dis ? " disabled" : ""}> ${raw(label)}</label>`;
  const as = call && call.assist,
    as2 = roll.call && roll.call.assist2,
    asT = (as ? " " + as.name + " assists with " + (as.suite ? "two dice (Advanced Sensor Suites)" : "one die") + " against " + as.at + "." + (as.reroute ? " Its power is rerouted: " + (as.suite ? "one of them" : "that die") + " counts as a 1, and each complication counts as two." : "") : "") + (as2 ? " " + as2.name + " assists too, against " + as2.at + "." : "");
  const head = atk
    ? html`<p class="out">
      ${call.what}. ${cap(call.attr)} + ${cap(call.dept)}.${atk.deadly ? " Choosing Deadly adds 1 Threat." : ""}</p>`
    : call && call.opp
      ? html`<p class="out">
        ${call.what}: ${cap(call.attr)} + ${cap(call.dept)}.${asT}</p>
        <p class="sub">Count your successes: they become the attacker's Difficulty. Tap Roll.</p>`
      : call && call.soc
        ? html`<p class="out">${call.what || "A request"}${/[.\u201d]$/.test(call.what || "") ? "" : "."}${call.attr ? html` Suggested: ${cap(call.attr)}${call.dept ? html` + ${cap(call.dept)}` : ""}.` : ""}</p>
          <p class="sub">${call.soc.role === "a" || call.soc.role === "l"
            ? "You roll first. Pick the attribute and department that fit how you go about it. Your successes set what the other side must match."
            : html`Their roll set the Difficulty: ${String(call.diff)}. Pick what fits how you hold out. Matching it is enough: a tie goes to you (Core p. 256).`}</p>`
      : call && call.shot
        ? html`<p class="out">
          ${call.what}: ${cap(call.attr)} + ${cap(call.dept)}, Difficulty ${call.diff}.${asT}
          </p><p class="sub">If it hits: damage ${call.shot.dmg}.${call.shot.threat ? html` Firing adds ${String(call.shot.threat)} Threat.` : ""} ${pFocusAsk(c, call)}</p>${call.shot.torp && hasTalent(c, "Piercing Salvo") ? html`<p class="sub">${call.shot.ps ? "Piercing Salvo is used: the torpedo has Piercing." : "You have Piercing Salvo: for 2 Momentum (Immediate) the torpedo gains Piercing. Tell the GM before you roll."}</p>` : ""}`
        : call
          ? html`<p class="out">
            ${call.what ? html`${call.what}: ` : ""}${cap(call.attr)} + ${cap(call.dept)}, Difficulty ${call.diff}${call.focus ? html`, using your ${call.focus} focus` : ""}.${asT}
            </p>${call.res ? html`<p class="sub">${call.res.name} is resisting: their roll set the Difficulty. If you fail, they gain Momentum (Core p. 256).</p>` : ""}<p class="sub">${pFocusAsk(c, call)}</p>`
          : html`${dirBy ? html`<p class="out">${dirBy.name} directs you: their die assists, against ${String(dirBy.at)}.</p>` : ""}<p class="sub hint">Not sure which attribute and department? Ask the GM what to roll.</p>`;
  openDlg(
    atk ? "Attack " + atk.targetName : call && call.soc && call.soc.req ? "Make a request" : call ? "The GM asks for a roll" : c.name + " rolls",
    html`<div id="rHeadW">${raw(head)}</div><div id="rGuide" hidden></div><div id="rForm"><div class="two pickPair"><span>${pickGrid("rAttr", ATTR, "Attribute")}</span>
      <span>${pickGrid("rDept", DEPT, "Department")}</span></div>${raw(fsel || chk("rFocus", "A focus applies", false))}${
        c.kind === "pc" && !(call && (call.opp || call.shot)) && !atk
          ? html`${raw(chk("rRep", "Reputation " + repOf(c) + " instead of a department", false))}<p class="sub" style="margin:4px 0 0">Only with someone who knows you by reputation alone, and never in disguise.</p>`
          : ""
      }<div class="two"><span>
      ${numStep("rDiff", "Difficulty (ask the GM)", 1, 0, 9)}</span><span>${numStep("rBuy", "Extra dice bought", 0, 0, 3)}</span></div>
      ${chk("rUseM", "Pay with Momentum first, then add Threat", true)}<div id="rTal" hidden></div><div id="rPalmW" hidden>${chk("rPalm", '<span id="rPalmL"></span>', false)}</div><details id="rMore">
      <summary>More options: Determination, talents, complication range</summary><div class="two"><span>
      ${numStep("rFree", "Free dice from talents", 0, 0, 3)}</span><span>${numStep("rRange", "Complication range", (call && call.range) || 1, 1, 5)}</span></div>
      ${chk("rPO", "Spend 1 Determination on a value or Directive that fits: one die is set to 1", false, !(holdsDet(c) && c.det > 0 && (detUsable(c, !!pub.trauma).length || (pub.directives || []).length)))}${
        call && call.opp
          ? ""
          : chk("rXMaj", "A second major action this turn: 2 Momentum after a successful task, +1 Difficulty", false, extraMajorUsed(c, pRound()) || pub.momentum < extraMajorCost(c, pAtk()))
      }</details>
      <label for="rMode">Dice</label><select id="rMode"><option value="digital">Roll for me</option>
      <option value="manual">I will type in what I rolled</option></select></div><div id="rResult" aria-live="polite"></div><div class="rBar"><div id="rManual" class="rRaw" hidden>
      <label for="rDice">Dice you rolled, with spaces</label><input id="rDice" type="text" inputmode="numeric" placeholder="3 16 20">
      ${as ? html`<label for="rADie">${as.name}'s assist die</label><input id="rADie" type="number" inputmode="numeric" min="1" max="20">` : ""}
      ${as && as.suite ? html`${chk("rSuite", as.name + " rolls a second die (Advanced Sensor Suites: optional)", true)}<label for="rADie3">${as.name}'s second die</label><input id="rADie3" type="number" inputmode="numeric" min="1" max="20">` : ""}
      ${as2 ? html`<label for="rADie2">${as2.name}'s assist die</label><input id="rADie2" type="number" inputmode="numeric" min="1" max="20">` : ""}
      </div><div class="rReadBox"><p id="rChip" class="rChip"></p><p id="rRead" class="rRead"></p><p id="rCost" class="sub"></p></div><div id="rBoxes" class="rBoxes" hidden></div><div class="trkBtns">
      <button type="button" class="btn pri" data-r="go" id="rGo">Roll</button>
      <button type="button" class="btn pri" data-r="again" id="rAgain" hidden>Roll again</button>
      <button type="button" class="btn" data-r="new" id="rNew" hidden>New roll</button><button type="button" class="btn pri" data-r="done" id="rDone" hidden>Done</button></div></div>`, atk || (call && call.opp) ? "combat" : "task"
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
  // real dice (the GM's switch): the player rolls at the table and types the dice in; Roll still sends it (DESIGN.md decision 3)
  if (pub.guide) $("#rMode").value = "manual";
  $("#dlgBody").oninput = rollInfo;
  poApply();
  rollInfo();
}
// this roll's attribute + department, as The Spice of Life counts them ("" with Reputation in place of a department)
// Advanced Sensor Suites (Core p. 219): the ship may roll two dice; the player can turn the second off
const pSuite = as => !!(as && as.suite && !($("#rSuite") && !$("#rSuite").checked));
// this roll is an Attack: in person, or a ship's from their station
const pAtk = () => !!(roll && (roll.atk || (roll.call && roll.call.shot)));
const pPair = () => ($("#rAttr") && $("#rDept") && !pRepOn() ? $("#rAttr").value + "+" + $("#rDept").value : "");
const focusOn = () => ($("#rFocusSel") ? !!$("#rFocusSel").value : $("#rFocus").checked);
function setup() {
  const c = pub.me,
    call = roll && roll.call,
    as = call && call.assist,
    palm = !!($("#rPalm") && $("#rPalm").checked), // the Palm Leaf (awards.js): no dice, Momentum equal to the Difficulty
    buy0 = palm ? 0 : num("rBuy", 0),
    db0 = diceBuy(num("rFree", 0), buy0),
    po = $("#rPO").checked && !$("#rPO").disabled,
    xmaj = !!($("#rXMaj") && $("#rXMaj").checked && !$("#rXMaj").disabled && (roll.applied || pub.momentum >= extraMajorCost(c, pAtk()))), // Momentum only, never Threat (pp. 260, 264; ruling R184)
    xmC = xmaj ? extraMajorCost(c, pAtk()) : 0,
    useM0 = $("#rUseM").checked ? Math.min(Math.max(0, pub.momentum - xmC), db0.cost) : 0,
    melee = !!(roll.atk && /melee/i.test((roll.atk.weapon || {}).type || "")),
    // Fatigued +1 (Core p. 278); within Reach of an enemy +1 unless it's a melee attack (p. 286); a second major action +1 (p. 289)
    base =
      Math.max(0, num("rDiff", 1)) + (call && (call.opp || call.soc) ? 0 : (isFatigued(c) ? 1 : 0) + reachDiff(c, melee) + (xmaj ? EXTRA_MAJOR.diff : 0)); // a request's number holds the resister's Reach already (social.js soFat)
  roll.tal = roll.tal || {};
  if ($("#rTal")) talentRead(roll.tal);
  // the player's talents that bear on this roll (talentfx.js): ticked ones change the numbers here
  const ctx = {
      crew: true,
      attr: $("#rAttr").value,
      dept: pRepOn() ? "" : $("#rDept").value,
      focus: focusOn(),
      focusName: $("#rFocusSel") ? $("#rFocusSel").value : "",
      diff: base,
      buy: db0.buy,
      buyT: db0.cost > useM0,
      buyM: useM0 > 0,
      ...diceBy(db0.free, db0.buy, useM0),
      shipSys: as ? as.sys || "" : "",
      shipAtk: !!(call && call.shot),
      aimed: false,
      atk: roll.atk ? (/melee/i.test((roll.atk.weapon || {}).type || "") ? "melee" : "ranged") : "",
      deadly: !!(roll.atk && roll.atk.deadly),
      oonUsed: !oonOk(c, pub.mission || 1),
      po,
      strafe: !!(pub.scene && pub.scene.strafe),
      assisted: !!as, // the ship assists (the Chief Medical Officer's benefit, Core p. 137)
      newPair: !!pPair() && !list(c.pairs).includes(pPair()) // The Spice of Life (Species p. 67)
    },
    // the player's own talents, then the other player characters' that bear on this roll (pub.pcs: talent names only)
    rows = talentRows(c, ctx).concat(
      ...list(pub.pcs)
        .filter(x => x.id !== c.id && Array.isArray(x.tal) && x.tal.length)
        .map(x => talentRows({id: x.id, name: x.name, kind: "pc", special: x.tal.map(n => ({name: n})), departments: x.departments || {}}, ctx, "ally")),
      // the assisting ship's High-Resolution Sensors (Core p. 223), sent with the GM's call (push.js)
      as && as.hires ? talentRows({id: "ship", name: as.name || "The ship", kind: "ship", special: [{name: "High-Resolution Sensors"}]}, ctx, "ship") : []
    ),
    tm = talentMods(rows, roll.tal, base),
    db = diceBuy(num("rFree", 0) + tm.free, buy0),
    // bonus Momentum with no success condition pays for bought dice first (Core p. 260; talentfx.js pre)
    bon = $("#rUseM").checked ? Math.min(tm.pre, db.cost) : 0,
    palmC = palm ? tm.diff : 0,
    cost = db.cost - bon + tm.cost + xmC + palmC,
    useM = Math.min(pub.momentum, $("#rUseM").checked ? cost : xmC + palmC),
    rep = pRepOn() ? repOf(c) : null, // Reputation in place of the department (Core p. 169)
    dept = tm.collab != null ? clamp(tm.collab, 0, 5) : rep != null ? rep : (c.departments || {})[$("#rDept").value] || 0; // Collaboration: the ally's rating
  // Aim before this attack (p. 288): a re-roll like a talent's, one die (two with Accurate, none with Inaccurate)
  const aim = roll.atk ? aimReroll(c, pRound(), roll.atk.weapon) : 0;
  if (aim && !(tm.re || []).some(r => r.name === "Aim")) tm.re = (tm.re || []).concat({name: "Aim", n: aim});
  if ($("#rBuy")) {
    $("#rBuy").max = String(db.maxBuy);
    if (num("rBuy", 0) > db.maxBuy) $("#rBuy").value = String(db.maxBuy);
  }
  return {
    n: palm ? 0 : Math.max(1, db.n - tm.drop),
    palm,
    cost,
    bon,
    useM,
    addT: cost - useM + tm.threat,
    gain: tm.gain, // The Spice of Life: 1 Momentum into the pool before the dice (the GM screen adds it, boot.js)
    pair: hasTalent(c, "The Spice of Life") ? pPair() : "",
    target: ((c.attributes || {})[$("#rAttr").value] || 0) + dept,
    dept,
    sdept: tm.crit ? dept * 2 : dept, // Dedicated Focus: dice at or under twice the department count 2
    focus: focusOn() || tm.collab != null,
    attr: $("#rAttr").value,
    fat: fatigueTask(c, $("#rAttr").value, 0),
    diff: tm.diff,
    base,
    range: clamp(num("rRange", 1) + tm.range, 1, MAX_RANGE),
    manual: $("#rMode").value === "manual",
    po,
    one: tm.one,
    auto: palm ? tm.diff : tm.auto,
    buyT: db.cost > 0 && cost > useM, // dice bought by adding Threat (the Citation, awards.js)
    xmaj,
    reach: call && (call.opp || call.soc) ? 0 : reachDiff(c, melee),
    tm,
    rows
  };
}
const pRepOn = () => !!($("#rRep") && $("#rRep").checked);
// the Palm Leaf (awards.js): offered on a plain task when the group has the Momentum its Difficulty asks for (never Threat: it isn't an Immediate spend)
function pPalmSync() {
  const w = $("#rPalmW"),
    call = roll && roll.call,
    was = $("#rPalm").checked;
  $("#rPalm").checked = false;
  const s = !roll.applied && !roll.atk && !(call && (call.opp || call.soc || call.shot || call.aid)) && palmOk(pub.me, $("#rAttr").value, pRepOn() ? "" : $("#rDept").value) ? setup() : null,
    ok = !!s && s.diff > 0 && !s.fat.fails && pub.momentum >= s.diff + (s.xmaj ? extraMajorCost(pub.me, pAtk()) : 0);
  w.hidden = !ok;
  $("#rPalm").checked = ok && was;
  if (ok) $("#rPalmL").textContent = palmText(s.diff);
}
function rollInfo() {
  pPalmSync();
  const s = setup(),
    need = !$("#rAttr").value || (!$("#rDept").value && !pRepOn());
  talentSync(need ? [] : s.rows, roll.tal);
  $("#rChip").textContent = s.po ? "Spending 1 Determination" + (poPending ? " on \u201c" + poPending + "\u201d" : "") + ": one die is set to 1." : "";
  const me = pub.me || {};
  pickSync("rAttr", me.attributes && Object.assign({}, me.attributes, Object.fromEntries(shutAttrs(me).map(a => [a, "off"]))));
  // a department left open shows a dash, never 0 (Core p. 143)
  pickSync(
    "rDept",
    me.open && (me.open.depts || []).length ? Object.fromEntries(DEPT.map(k => [k, (me.departments || {})[k] || "–"])) : me.departments
  );
  $("#rManual").hidden = !s.manual;
  // real dice (mockup F2): a box per die in the foot; the button says how many are still to type
  const bw = $("#rBoxes"),
    ca = roll.call && roll.call.assist,
    ca2 = roll.call && roll.call.assist2;
  let miss = {lead: 0, as: ""};
  if (s.manual && !s.palm && !roll.applied && !need) {
    const slots = [];
    if (ca && $("#rADie")) slots.push(["rADie", ca.name]);
    if (pSuite(ca) && $("#rADie3")) slots.push(["rADie3", ca.name + ", second"]);
    if (ca2 && $("#rADie2")) slots.push(["rADie2", ca2.name]);
    miss = paintDiceBoxes(bw, s.n, slots);
  } else {
    bw.hidden = true;
    bw.dataset.sig = "";
    bw.innerHTML = "";
  }
  $("#rGo").textContent = s.manual ? (miss.lead ? miss.lead + (miss.lead === 1 ? " die" : " dice") + " to go" : miss.as ? "Count without " + miss.as + "'s die" : "Count my dice") : "Roll";
  if (s.palm) $("#rGo").textContent = "Spend " + s.diff + " Momentum: you succeed";
  const plain = !roll.atk && !(roll.call && (roll.call.shot || roll.call.opp));
  $("#rDone").hidden = !roll.applied || !plain || !!roll.rerolling;
  if (roll.applied && plain) $("#rDone").textContent = pDoneText();
  $("#rGo").hidden = roll.applied;
  $("#rForm").hidden = roll.applied;
  $("#rNew").hidden = !roll.applied;
  $("#rAgain").hidden = true; // no Roll again on the phone: players used it to fish for results (DESIGN.md decision 4)
  $("#rAgain").textContent = roll.atk ? "Attack again" : "Roll again";
  $("#rGo").disabled = need || s.fat.fails;
  const g = !!(pub && pub.guide);
  $("#rGuide").hidden = !g || need;
  $("#rMode").hidden = g;
  $('label[for="rMode"]').hidden = g;
  $("#rRead").textContent =
    need || s.fat.fails ? "" : s.n + (s.n === 1 ? " die" : " dice") + " against " + s.target + (socFirst() ? ", counting successes" : ", Difficulty " + s.diff) + ", complication on " + (s.range > 1 ? 21 - s.range + " to 20" : "20");
  if (need) {
    $("#rCost").textContent = "Choose an attribute and a department" + (g ? " to see the steps." : " to roll.");
    return;
  }
  // Creation in Play (Core p. 143): an open department or focus is named the first time a task uses it, not rolled as 0
  const op = me.open,
    dk = pRepOn() ? "" : $("#rDept").value,
    openDept = !!(op && dk && !(me.departments || {})[dk] && (op.depts || []).length),
    openFocus = !!(
      op &&
      op.focuses &&
      (($("#rFocusSel") && $("#rFocusSel").value === "__new") || (!$("#rFocusSel") && $("#rFocus").checked && !list(me.focuses).length))
    );
  if (openDept || openFocus) {
    $("#rGo").disabled = true;
    $("#rRead").textContent = "";
    $("#rCost").innerHTML = openDept
      ? html`${cap(dk)} isn't set yet. Give it one of the ratings you have left:
        ${[...new Set(op.depts)].map(n => html` <button type="button" class="btn" data-r="setdept" data-n="${raw(n)}">${raw(n)}</button>`)}`
      : html`<label for="rNewFocus">Name the focus you are using</label><input id="rNewFocus" maxlength="60" placeholder="Astrophysics">
        <button type="button" class="btn" data-r="setfocus">Name it</button>`;
    return;
  }
  if (s.fat.fails) {
    $("#rGo").textContent = cap(s.attr) + " is shut down";
    $("#rCost").textContent =
      cap(s.attr) +
      " is shut down while you are Fatigued, so this task fails automatically. Pick another attribute if the task allows it.";
    $("#rGuide").hidden = true;
    return;
  }
  $("#rCost").textContent =
    (s.fat.on && socFirst() ? "Fatigued: 1 success less (Core p. 256). " : "") +
    (socFirst() && reachDiff(me, false) ? "Within Reach of an enemy: 1 success less (Core p. 286). " : "") +
    (s.fat.on && !(roll.call && (roll.call.opp || roll.call.soc)) ? "Fatigued: Difficulty " + s.diff + " includes +1. " : "") +
    (s.reach ? "Within Reach of an enemy: +1. " : "") +
    (s.xmaj ? "Second major action: +1, and " + extraMajorCost(me, pAtk()) + " Momentum" + (swiftOne(me, pAtk()) ? " (Fire at Will, if the first was also an Attack)" : "") + ". " : "") +
    (s.diff !== s.base ? "Difficulty " + s.diff + " after talents. " : "") +
    (s.fat.needPick ? "Choose the attribute that shuts down: tap Fatigued on your card. " : "") +
    (s.cost ? "Costs " + s.cost + ": " + s.useM + " Momentum" + (s.addT ? ", and adds " + s.addT + " Threat." : ".") : "") +
    (s.bon ? " " + s.bon + " bonus Momentum pays for dice." : "");
  if (roll.applied) $("#rCost").textContent = s.cost ? "Costs for this roll are already paid." : "";
  if (g) {
    const as = roll.call && roll.call.assist,
      a = roll.atk;
    $("#rGuide").innerHTML = guideRollSteps({
      n: s.n,
      buy: diceBuy(num("rFree", 0), num("rBuy", 0)).buy,
      cost: s.cost,
      crew: true,
      target: s.target,
      tlabel: cap($("#rAttr").value) + " + " + (pRepOn() ? "Reputation" : cap($("#rDept").value)),
      dept: s.sdept,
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
            sev: pSev(a),
            deadly: a.deadly,
            intense: /intense/i.test(a.weapon.qualities || ""),
            crew: true,
            target: a.targetName
          }
        : null
    });
  }
  // typed dice: Count my dice waits for the dice, with the reason in the pinned bar (independent review)
  if (s.manual && !s.palm && !roll.applied && !/\d/.test($("#rDice").value)) {
    $("#rGo").disabled = true;
    $("#rCost").textContent = "Type the dice you rolled to count them." + (s.cost ? " " + $("#rCost").textContent : "");
  }
}
function tally() {
  const s = roll.s,
    as = roll.call && roll.call.assist;
  const t = rollTally({
    dice: roll.dice,
    target: s.target,
    dept: s.sdept ?? s.dept,
    focus: s.focus,
    assist: roll.assist,
    at: as ? as.at : 0,
    ad: as ? as.ad * (s.tm && s.tm.shipCrit ? 2 : 1) : 0, // Hands-On Pilot: the ship's die scores 2 at up to double
    af: true,
    // Advanced Sensor Suites (Core p. 219): the ship's second die scores like its first
    more: (roll.assist3 && as ? [{v: roll.assist3, at: as.at, ad: as.ad * (s.tm && s.tm.shipCrit ? 2 : 1), af: true, range: as.proto ? s.range + 2 : 0}] : []).concat(
      roll.assist2 && roll.call && roll.call.assist2 ? [{v: roll.assist2, at: roll.call.assist2.at, ad: roll.call.assist2.ad, af: roll.call.assist2.af !== false}] : []
    ),
    diff: s.diff,
    range: s.range,
    arange: as && as.proto ? s.range + 2 : 0, // Experimental Vessel (p. 216): the ship's die 2 wider
    auto: s.auto || 0
  });
  if (roll.awComp) t.comps = Math.max(0, t.comps * (as && as.reroute ? 2 : 1) - roll.awComp); // the Legion of Honor ignores one (awards.js)
  else if (as && as.reroute) t.comps *= 2; // Reroute Power: each complication counts as two (Core p. 185)
  // defending in an opposed task while Fatigued: 1 less success, or none with the shut-down attribute (Core pp. 256 and 278)
  if (roll.call && roll.call.opp) t.total = defendSuccesses(t.total, pub.me, s.attr);
  if (socFirst()) t.total = Math.max(0, defendSuccesses(t.total, pub.me, s.attr) - reachDiff(pub.me, false)); // and 1 less within Reach (p. 286)
  // Wrote the Book (Technical Manual p. 11): Determination spent on a successful Engineering task doubles its Momentum
  if (detRoll(pub.me, {spent: !!roll.detSpent, ok: t.ok, dept: pDeptKey()}).double) t.mom *= 2;
  if (socRole()) t.mom = 0;
  return t;
}
// a request's rolls (social.js): the asker's or liar's roll sets the bar like the defence in an opposed task (no Difficulty,
// Fatigued takes a success off, p. 256); the one resisting rolls against the GM's number, which already counts their
// Fatigue. Momentum from either is worked out and added on the GM screen when the GM applies it, so the phone banks none.
const socRole = () => (roll && roll.call && roll.call.soc ? roll.call.soc.role : "");
const socFirst = () => socRole() === "a" || socRole() === "l";
function lineOf(t) {
  if (socFirst()) return t.total + (t.total === 1 ? " success" : " successes") + ": that's what they must match.";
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
// after a success, Momentum from the pool may be spent with the roll's own (Core p. 261). It leaves the pool as it is added;
// what isn't spent goes back (free: what is unspent now)
function pDrawHtml(free) {
  const n = roll.drawn || 0,
    have = (pub && pub.momentum) || 0;
  if (!have && !n) return "";
  return html`<div class="rSec"><div class="rSpend${n ? " on" : ""}"><span><b>Use the group pool too</b><small>The pool has ${have}. What you don't spend goes back.</small></span><button type="button" class="stepB" data-r="draw" data-d="-1" aria-label="One less from the pool"${n && free > 0 ? "" : " disabled"}>−</button><output aria-label="From the pool">${n}</output><button type="button" class="stepB" data-r="draw" data-d="1" aria-label="One more from the pool"${have ? "" : " disabled"}>+</button></div></div>`;
}
function pDrawBack() {
  const n = roll && roll.drawn && !roll.banked ? Math.min(roll.drawn, Math.max(0, (roll.mom || 0) - (roll.used || 0))) : 0;
  if (roll) roll.drawn = 0;
  if (n) send({t: "draw", d: -n});
}
$("#dlg").addEventListener("close", pDrawBack);
// Momentum spends after a task (Core p. 260), as on the GM screen (roller.js SPENDS): [key, name, cost each, what it does]
const PSPENDS = [
  ["info", "Obtain Information", 1, "1 each: a question for the GM"],
  ["trait", "Create a trait", 2, "2: add a trait that follows from this task, or change, strengthen or remove one; tell the GM. Once per task, and once a round in a conflict (pp. 260, 261)", 1],
  ["other", "Something else", 1, "1 each: any other spend"]
];
const pSpent = () => PSPENDS.reduce((a, [k, , each]) => a + ((roll.spend || {})[k] || 0) * each, 0);
// what's left after spends goes to the group pool, which holds 6 (Core p. 261)
// bonus Momentum from talents is spent first, and can't be saved
const pBonus = () => (roll && roll.s ? bonusMom(roll.s.tm, tally().ok, roll.s.diff, roll.s.bon) : 0);
function pLeft() {
  const left = Math.max(0, (roll.mom || 0) - (roll.used || 0) - Math.max(0, pSpent() - pBonus())),
    put = Math.min(left, Math.max(0, 6 - ((pub && pub.momentum) || 0)));
  return {left, put, lost: left - put};
}
function pDoneText() {
  const m = pLeft();
  return m.left && !roll.banked ? "Done: " + m.put + " to the pool" + (m.lost ? ", " + m.lost + " lost" : "") : "Done";
}
// a hit that is rolled but not sent: the GM has the roll, not the hit
const pHitDue = () => !!(roll && roll.applied && roll.dice && roll.dice.length && (roll.atk || (roll.call && roll.call.shot)) && !roll.hitSent && roll.s && tally().ok);
// the awards this result can use (awards.js awardAfter): the bonus Momentum only where this screen can spend it
function pAwards(t) {
  const c = pub.me,
    call = roll.call,
    d = roll.dir && c.directed && c.directed.id === roll.dir ? c.directed : roll.dirWho;
  if (d) roll.dirWho = d;
  if (roll.rerolling || roll.hitSent || roll.banked || socRole()) return [];
  return awardAfter(c, {
    ok: t.ok,
    comps: t.comps,
    mom: !(call && call.opp),
    honored: !!roll.awHonor,
    threat: !!roll.s.buyT,
    pike: !!(d && d.pike && !roll.awPike),
    dirName: d ? d.name : "",
    dirDie: roll.assist2 || 0
  });
}
async function pAward(k, b) {
  const x = pAwards(tally()).find(y => y.k === k);
  if (!x) return;
  const v = k === "cite" ? d20() : 0,
    sid = roll.call && roll.call.shot ? roll.call.shot.sid : "";
  b.disabled = true;
  if (!(await send({t: "award", n: x.n, k: k === "cite" || k === "pike" ? k : "use", v, sid, by: k === "pike" ? roll.dirWho.by : ""}))) {
    b.disabled = false;
    return;
  }
  if (k === "cite") {
    const dar = (pub.me.attributes || {}).daring || 0;
    roll.awSay = "You rolled " + v + " against Daring " + dar + ": " + (v <= dar ? "1 Threat is taken out." : "no Threat is taken out.");
  } else if (k === "pike") {
    roll.assist2 = 1;
    roll.awPike = true;
  } else if (k === "legcomp") roll.awComp = (roll.awComp || 0) + 1;
  else {
    awBonus(roll.s.tm, x.n);
    roll.awB = list(roll.awB).concat(x.n);
    if (k === "honor") roll.awHonor = true;
    if (sid) roll.call.shot.vers = (roll.call.shot.vers || 0) + 2;
  }
  awMark(pub.me, k === "pike" ? "" : x.n, 1); // the next update says the same
  showResult();
  if (k === "pike" || k === "legcomp") sendResult("used " + x.n + ", after rolling");
}
// a re-roll turned the success into a failure: the bonus Momentum was never gained, so the award isn't used
function pAwardBack() {
  if (!list(roll.awB).length || tally().ok) return;
  roll.awB.forEach(n => {
    send({t: "award", n, k: "back"});
    awMark(pub.me, n, -1);
  });
  awUnbonus(roll.s.tm);
  roll.awB = [];
  roll.awHonor = false;
}
// the sheet's own buttons: mark an award used, or not used after all
async function awardTap(c, n, k, b) {
  const v = k === "cite" ? d20() : 0;
  b.disabled = true;
  if (!(await send({t: "award", n, k: k === "cite" ? "cite" : "mark", d: k === "back" ? -1 : 1, v}))) {
    b.disabled = false;
    return noteBar("Not sent: the GM screen isn't open.");
  }
  if (k === "cite") noteBar("You rolled " + v + " against Daring " + ((c.attributes || {}).daring || 0) + ": " + (v <= ((c.attributes || {}).daring || 0) ? "1 Threat is taken out." : "no Threat is taken out."));
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-awt]");
  if (b && pub && pub.me) awardTap(pub.me, b.dataset.n, b.dataset.awt, b);
});
const awardsHtml = c => (list(c.awards).length ? html`<div class="pHd"><h2>Awards</h2></div>${awardFolds(c, "ab abF")}` : "");
function showResult() {
  const s = roll.s,
    t = tally(),
    c = pub.me,
    a = roll.atk,
    as = roll.call && roll.call.assist;
  if (!t.ok) pDrawBack();
  roll.mom = t.mom + (roll.drawn || 0); // with what was added from the pool (Core p. 261)
  roll.comps = t.comps;
  const left = Math.max(0, roll.mom - roll.used);
  // the answer first (mockups F3 and F4): the verdict, then each die with what it scored and why
  // ship: the ship's die, whose range is 2 wider on a prototype (Experimental Vessel, p. 216)
  const capOf = (v, tg, d, f, ship) => {
    const sc = scoreDie(v, tg, d, f),
      r = ship && as && as.proto ? Math.min(MAX_RANGE, s.range + 2) : s.range;
    let x = sc === 2 ? "2 successes" : sc === 1 ? "1 success" : "No success",
      y = sc === 2 ? (v === 1 ? "a 1 counts twice" : "a focus, and " + v + " is at or under " + d) : sc === 1 ? v + " is at or under " + tg : v + " is over " + tg;
    if ((ship ? t.compA : t.comp)(v)) {
      x += " and a complication";
      y = r > 1 ? 21 - r + " to 20 are complications" + (r !== s.range ? " (a prototype ship)" : "") : "every 20 is one";
    }
    return [x, y];
  };
  const die = (v, i, tg, d, f, who, ship) => {
    const sc = scoreDie(v, tg, d, f),
      [x, y] = capOf(v, tg, d, f, ship),
      on = roll.picked.includes(i),
      face =
        roll.rerolling && i >= 0 && !rrGone(roll, i)
          ? html`<button type="button" class="die pick${on ? " on" : ""}" data-pick="${i}" aria-pressed="${String(on)}" aria-label="Die showing ${raw(v)}. Tap to re-roll it.">${raw(v)}</button>`
          : html`<span class="die${sc === 2 ? " crit" : sc === 1 ? " hit" : ""}${(ship ? t.compA : t.comp)(v) ? " comp" : ""}">${raw(v)}</span>`;
    return html`<div class="rDie"><span class="rDieWho">${who || ""}</span>${raw(face)}<span class="rCap">${roll.rerolling && on ? "Picked to re-roll" : roll.rerolling && i >= 0 && rrGone(roll, i) ? "Already re-rolled" : x}<small>${y}</small></span></div>`;
  };
  const op0 = roll.call && (roll.call.opp || socFirst()),
    sd = (s.tm && s.tm.shipCrit ? 2 : 1),
    tagged = !!(roll.assist || roll.assist2),
    word = op0 ? t.total + (t.total === 1 ? " success" : " successes") : t.ok ? "Success" : "Failure",
    line = op0 ? lineOf(t) : t.total + (t.total === 1 ? " success" : " successes") + " against Difficulty " + s.diff + (t.ok ? "." : ": " + (s.diff - t.total) + " short.");
  const dice =
    roll.dice.map((v, i) => die(v, i, s.target, s.sdept ?? s.dept, s.focus, tagged && i === 0 ? c.name : "")).join("") +
    (roll.assist ? die(roll.assist, -1, as.at, as.ad * sd, true, as.name, true) : "") +
    (roll.assist3 ? die(roll.assist3, -1, as.at, as.ad * sd, true, as.name + ", second", true) : "") +
    (roll.assist2 ? die(roll.assist2, -1, roll.call.assist2.at, roll.call.assist2.ad, roll.call.assist2.af !== false, roll.call.assist2.name) : "");
  let h = html`<div class="rHead"><div class="rVerdict"><p class="rWord ${op0 ? "cost" : t.ok ? "ok" : "bad"}">${word}</p><p class="rWhy">${line}</p><p id="rSent" aria-live="polite"></p></div><div class="dice rDice">${raw(dice)}</div></div>`;
  if ((roll.assist || roll.assist2) && t.lead === 0 && t.aS)
    h += '<p class="sub">The ship\'s die succeeded, but it only counts when you score at least one success yourself.</p>';
  if (s.tm) h += talentResult(s.tm, t.ok, s.diff, s.bon);
  h += awardBox(pAwards(t)) + (roll.awSay ? html`<p class="sub">${roll.awSay}</p>` : "");
  if (t.comps) {
    roll.ctraded = roll.ctraded || [];
    h += html`<div class="rSec"><p class="k-group-label">${t.comps}${t.comps === 1 ? " complication: something goes wrong" : " complications: things go wrong"}</p><p class="sub">The GM names the problem, and it becomes a trait. Or trade it: the GM gains 2 Threat instead.</p>${Array.from(
      {length: t.comps},
      (_, i) =>
        html`<button type="button" class="k-tile k-small" data-r="comp" data-i="${i}" aria-pressed="${roll.ctraded[i] ? "true" : "false"}"${roll.ctraded[i] ? " disabled" : ""}><b>${t.comps > 1 ? "Complication " + (i + 1) + ": " : ""}${roll.ctraded[i] ? "Traded for Threat" : "Trade it for Threat"}</b><small>${roll.ctraded[i] ? "The GM gained 2" : "The GM gains 2"}</small></button>`
    )}</div>`;
  }
  const sh = roll.call && roll.call.shot,
    op = roll.call && roll.call.opp;
  if (!t.ok && !op && !socRole()) h += '<p class="sub">The GM may offer success at a cost: you succeed, but something goes wrong too.</p>';
  if (socRole()) h += html`<p class="sub">${socRole() === "r" && t.ok ? "You hold out: the request is refused." : (socFirst() ? "The other side rolls next." : t.ok ? "You hold out." : "You fall short: comply, or refuse at a cost.") + " The GM screen works out any Momentum."}</p>`;
  // someone resisted this call (the GM's Call for a roll, opposed.js): they won if it failed, 1 Momentum per success short
  const rs = roll.call && roll.call.res;
  if (rs && !rs.soc && !t.ok && oppGain(s.diff, t.total, rs.tie))
    h += html`<p class="alert">${rs.name} won the opposed task and gains ${oppGain(s.diff, t.total, rs.tie)} Momentum: ${rs.side === "gm" ? "the GM may spend it now, and the rest goes to Threat" : "they may spend it now, and the rest goes to the Momentum pool"} (Core p. 256).</p>`;
  if (sh)
    h += !t.ok
      ? '<p class="alert">Miss.</p>'
      : roll.hitSent
        ? html`<p class="out">${roll.spendText || "Hit sent to the GM."}</p>`
        : roll.rerolling
          ? ""
          : pDrawHtml(left) + shotSpendHtml(sh, roll.mom);
  if (a) {
    if (!t.ok)
      h +=
        a.opposed && oppGain(s.diff, t.total)
          ? html`<p class="alert">Miss. ${a.targetName} won the opposed roll and gains ${oppGain(s.diff, t.total)} Momentum: the GM adds it to Threat${oppGain(s.diff, t.total) >= 2 ? ", or spends 2 to hit you back" : ""}. In melee, they may instead move out of Reach (Core p. 290).</p>`
          : '<p class="alert">Miss.</p>';
    else if (roll.hitSent) h += '<p class="out">Hit sent to the GM.</p>';
    else if (!roll.rerolling) {
      const intense = /intense/i.test(a.weapon.qualities || ""),
        cost = intense ? 1 : 2,
        prone = (a.st && a.st.mom) || 0, // a prone target hit up close: bonus Momentum for this hit only (Core p. 288)
        bonus = prone + pBonus(),
        maxAdd = Math.min(2, Math.floor((left + bonus) / cost));
      h += html`<div class="atkBox"><p>
        <b>Hit.</b> ${a.weapon.name}, ${a.deadly ? "Deadly" : "Stun"} severity ${pSev(a)}.${prone ? " They are prone: " + prone + " bonus Momentum for this hit, never saved." : ""}</p>${
          maxAdd
            ? html`<label for="pAdd">Spend Momentum on extra severity (${cost} each, at most +2)</label><select id="pAdd">${raw(
                Array.from(
                  {length: maxAdd + 1},
                  (_, i) => html`<option value="${i}">+${i}${i ? " for " + i * cost + " Momentum" : ""}</option>`
                ).join("")
              )}</select>`
            : ""
        }<div class="trkBtns"><button type="button" class="btn pri" data-r="hit">Send the hit to the GM</button></div></div>`;
    }
  }
  if (t.ok && !sh && !op && !socRole() && !roll.banked && !roll.rerolling) h += pDrawHtml(left - (a ? 0 : pSpent()));
  h += pRecoverHtml(t.ok, left) + pDetHtml(t);
  const bm = pBonus();
  if (left + bm && !roll.banked && !sh && !op && !a && !roll.rerolling) {
    const sp = (roll.spend = roll.spend || {info: 0, trait: 0, other: 0});
    while (pSpent() > left + bm) {
      const k = sp.other ? "other" : sp.info ? "info" : "trait";
      sp[k]--;
    }
    const spent = pSpent(),
      m = pLeft();
    h += html`<div class="rSec rMom"><div class="rMomHead"><span class="k-group-label">${left} Momentum${bm ? ", and " + bm + " bonus to spend now" : ""}</span><span class="k-pips">${raw(
      '<span class="k-pip rSpent"></span>'.repeat(spent) + '<span class="k-pip" data-full></span>'.repeat(Math.max(0, left + bm - spent))
    )}</span></div><p class="sub" style="margin:0">${(spent ? spent + " spent. " : "") +
      (m.left ? m.left + " left: the pool goes from " + (pub.momentum || 0) + " to " + ((pub.momentum || 0) + m.put) + " of 6." + (m.lost ? " " + m.lost + " lost: the pool is full." : "") : "None left to save.")}</p><div class="rSpends">${PSPENDS.map(
      ([k, n, each, d, mx]) =>
        html`<div class="rSpend${sp[k] ? " on" : ""}"><span><b>${n}</b><small>${d}</small></span><button type="button" class="stepB" data-r="sp" data-k="${k}" data-d="-1" aria-label="One less ${n}"${sp[k] ? "" : " disabled"}>−</button><output aria-label="${n}">${sp[k]}</output><button type="button" class="stepB" data-r="sp" data-k="${k}" data-d="1" aria-label="One more ${n}"${left + bm - spent >= each && !(mx && sp[k] >= mx) ? "" : " disabled"}>+</button></div>`
    )}</div></div>`;
  } else if (left && !roll.banked && !sh && !op && a)
    h += html`<div class="trkBtns"><label for="rBank" class="sub">Momentum to save</label>
      <input id="rBank" type="number" inputmode="numeric" min="0" max="${left}" value="${left}">
      <button type="button" class="btn" data-r="bank">Save to pool</button></div>`;
  if (roll.rerolling && roll.reTal)
    h += html`<div class="atkBox"><p><b>${roll.reTal.name}.</b> ${roll.reTal.n === 1 ? "Tap the die you want to re-roll." : "Tap the dice you want to re-roll."}</p>${
      s.manual ? html`<label for="rReDice">New numbers for those dice</label><input id="rReDice" type="text" inputmode="numeric" placeholder="7 12">` : ""
    }<div class="trkBtns">${pRedoBtn()}</div></div>`;
  else if (roll.rerolling)
    h += html`<div class="atkBox"><p><b>Moment of inspiration.</b> Tap the dice you want to re-roll.</p>${
      roll.detPaid
        ? ""
        : html`<label for="rVal">Value or Directive you are drawing on</label><select id="rVal">${detUsable(c, !!pub.trauma)
            .concat((pub.directives || []).map(d => "Directive: " + d))
            .map(v => html`<option value="${v}"${v === roll.rerollVal ? " selected" : ""}>${v}${traumaTag(c, v, !!pub.trauma) ? " (" + traumaTag(c, v, true) + ")" : ""}</option>`)}</select>`
    }${s.manual ? html`<label for="rReDice">New numbers for those dice</label><input id="rReDice" type="text" inputmode="numeric" placeholder="7 12">` : ""}
      <div class="trkBtns">${pRedoBtn()}</div></div>`;
  else if (
    !roll.rerolled &&
    rrLeft(roll) &&
    !roll.banked &&
    !roll.hitSent &&
    holdsDet(c) &&
    (c.det > 0 || detCredit) &&
    (detUsable(c, !!pub.trauma).length || (pub.directives || []).length || detCredit)
  )
    h += html`<p><button type="button" class="lnk" data-r="det">Spend Determination to re-roll some dice${detCredit ? " (already paid)" : ""}
      </button></p>`;
  // talents that allow a re-roll: one button each, used once per roll (talentfx.js re)
  const tre = ((s.tm && s.tm.re) || []).filter(r => !r.t);
  if (!roll.rerolling && rrLeft(roll) && tre.some(r => !(roll.talUsed || []).includes(r.name)))
    h += html`<div class="cardBtns">${tre.map((r, i) =>
      (roll.talUsed || []).includes(r.name)
        ? ""
        : html`<button type="button" class="btn" data-r="talre" data-i="${i}">${r.name}: re-roll ${r.n === 1 ? "one die" : r.n === "pool" ? "all the dice" : "some dice"}</button>`
    )}</div>`;
  $("#rResult").innerHTML = h;
  $("#dlgBody").classList.toggle("hitDue", pHitDue());
  pWarn("");
  paintSent();
  shotCalc();
  const plain = !a && !sh && !op;
  $("#rDone").hidden = !plain || !!roll.rerolling;
  if (plain) $("#rDone").textContent = pDoneText();
  // the result needs no "what to roll" hint (Close stays: it leaves without saving, as in every phone dialog)
  $("#rHeadW").hidden = true;
}
const pDeptKey = () => ($("#rDept") && !pRepOn() ? $("#rDept").value : "");
// after the roll (rules.js detRoll): Wrote the Book's doubled Momentum, Unyielding Resolve, Deep Determination
// what this roll can put toward Deep Determination: its Momentum not yet spent or saved
const pDeepOwn = () => (roll.banked ? 0 : Math.min(DEEP_COST, Math.max(0, (roll.mom || 0) - (roll.used || 0) - pSpent())));
function pDetHtml(t) {
  const c = pub.me,
    dr = detRoll(c, {spent: !!roll.detSpent, ok: t.ok, canSpend: c.det > 0 && (detUsable(c, !!pub.trauma).length || (pub.directives || []).length) > 0, dept: pDeptKey()});
  // Out of Necessity (Species p. 61; ruling R122): the Threat this Deadly attack added comes back, once a mission
  const oon = !roll.oonDone && !roll.rerolling && t.ok && roll.deadT && oonOk(c, pub.mission || 1);
  return html`${oon ? html`<p class="sub">Out of Necessity: the attack succeeded. Once you won't re-roll, you can take back the 1 Threat it added, once a mission (Species p. 61).</p><div class="cardBtns"><button type="button" class="btn" data-r="oon">Take back the 1 Threat</button></div>` : ""}${dr.double ? html`<p class="sub">Wrote the Book: you spent Determination on this Engineering task and it succeeded, so its Momentum is doubled (Technical Manual p. 11).</p>` : ""}${
    dr.unyielding && !roll.uyDone && !roll.rerolling
      ? html`<p class="sub">Unyielding Resolve: you spent Determination and the task still failed. Once you won't re-roll, you regain the point (Species p. 14).</p><div class="cardBtns"><button type="button" class="btn" data-r="uy">Regain the point</button></div>`
      : ""
  }${
    dr.deep && !roll.deepDone && pDeepOwn() + (pub.momentum || 0) >= DEEP_COST
      ? html`<p class="sub">Deep Determination: you could have spent Determination here and didn't. Once a mission, ${DEEP_COST} Momentum buys 1, from this roll first, then the pool (Species p. 68).</p><div class="cardBtns"><button type="button" class="btn" data-r="deep">${DEEP_COST} Momentum for 1 Determination</button></div>`
      : ""
  }`;
}
// spending Momentum on a ship hit, on the phone (the GM applies it): extra damage, Devastating Attack, Persistent, Area (Core pp. 226, 227 and 307)
function shotSpendHtml(sh, mom) {
  const avail = mom + (sh.vers || 0),
    sel = (id, label, n, opt) =>
      n < 1
        ? ""
        : html`<label for="${id}">${raw(label)}</label><select id="${id}">
          ${raw(Array.from({length: n + 1}, (_, i) => html`<option value="${i}">${i ? raw(opt(i)) : "None"}</option>`).join(""))}</select>`;
  return html`<div class="atkBox shotBox"><p>
    <b>Hit.</b> ${sh.weapon}, damage ${sh.dmg}. You have ${mom} Momentum${sh.vers ? ", plus " + sh.vers + " from Versatile that can't be saved" : ""}. Choose how to spend it, then send it to the GM.</p>${
      avail
        ? html`${sel(
            "pxAdd",
            "Extra damage, " + sh.cost + " Momentum a point",
            Math.floor(avail / sh.cost),
            i => "+" + i + " damage for " + i * sh.cost + " Momentum"
          )}${sel(
            "pxDev",
            "Devastating Attack: another system takes half damage",
            sh.dev === 1 ? Math.min(avail, sh.devMax || 5) : Math.min(1, Math.floor(avail / 2)),
            i => i + (i === 1 ? " extra system hit" : " extra system hits") + " for " + i * (sh.dev || 2) + " Momentum"
          )}${
            sh.per
              ? sel(
                  "pxPer",
                  "Persistent: half damage again at the end of each round",
                  Math.min(3, avail),
                  i => i + (i === 1 ? " round" : " rounds") + " for " + i + " Momentum"
                )
              : ""
          }${list(sh.area).length ? html`<p class="sub" style="margin:8px 0 0">Area: also hit ships in the same zone, 1 Momentum each</p>${sh.area.map(x => html`<label class="chk"><input class="pxArea" type="checkbox" value="${x.id}"> ${x.name}</label>`)}` : ""}`
        : ""
    }<p class="sub" id="pxLeft"></p><div class="trkBtns">
    <button type="button" class="btn pri" data-r="shotsend">Send the hit to the GM</button></div></div>`;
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
onDlg("r=shotsend", async b => {
  if (!roll || !roll.call || !roll.call.shot) return;
  const x = shotPick();
  if (x.left < 0) return;
  b.disabled = true;
  if (await send({t: "shotspend", sid: roll.call.shot.sid, add: x.add, dev: x.dev, per: x.per, area: x.area, draw: roll.drawn || 0})) {
    roll.drawn = 0; // spent, or saved with the rest as the GM applies the hit
    roll.hitSent = true;
    roll.spendText = "Sent to the GM: " + shotLine(x) + ". The GM applies the hit.";
    showResult();
  } else b.disabled = false;
});
// recovering Stress with this roll's Momentum (Core p. 278): 2 each, 3 at most for the task, for you or a crewmate who can
// hear you; not your own while you are Fatigued. The GM's screen applies it (play.js playerRecover).
function pRecoverHtml(ok, left) {
  const c = pub.me,
    done = roll.recov || 0,
    op = roll.call && (roll.call.opp || roll.call.shot || roll.call.soc);
  if (!ok || op || roll.banked || done >= RECOVER.max) return "";
  const attr = String((roll.s && roll.s.attr) || ($("#rAttr") && $("#rAttr").value) || ""),
    ally = recoverCost(c, "ally", attr, speciesName(c)); // Amiable: 1 for an ally's (Species p. 20)
  const who = (recoverOk(c, c) && c.stress > 0 && left >= RECOVER.cost ? [{id: c.id, name: "You"}] : []).concat(
    left >= ally ? ((pub.scene || {}).turns || []).filter(t => t.crew && t.hurt && t.id !== c.id) : [] // only those with Stress to recover
  );
  if (!who.length) return "";
  const most = Math.min(RECOVER.max - done, Math.floor(left / ally));
  return html`<div class="atkBox"><label for="pRecW">Recover Stress, for you or an ally who can hear you: 2 Momentum each${ally < RECOVER.cost ? " (Amiable: 1 each for an ally)" : ""}</label><select id="pRecW">${who.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>
    <label for="pRecN">How much</label><select id="pRecN">${Array.from({length: most}, (_, i) => html`<option value="${i + 1}">${i + 1}${ally < RECOVER.cost ? "" : " for " + (i + 1) * RECOVER.cost + " Momentum"}</option>`)}</select>
    <div class="trkBtns"><button type="button" class="btn" data-r="recover">Recover Stress</button></div></div>`;
}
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
        (roll.assist ? " with " + roll.call.assist.name + " assisting " + roll.assist + (roll.assist3 ? " and " + roll.assist3 : "") : "") +
        (roll.assist2 ? " and " + roll.call.assist2.name + " " + roll.assist2 : "") +
        ": " +
        lineOf(t)
    });
  if (roll.dir) pDirUsed = roll.dir;
  send({
    t: "result",
    callId: (roll.call && roll.call.callId) || "",
    // a resisted call: the GM works out the resister's Momentum from these (opposed.js oppPhoneResult)
    ...(roll.call && (roll.call.res || roll.call.soc || roll.call.aid) ? {ok: !!t.ok, tot: t.total, diff: s.diff} : {}),
    // a request made from the phone: the GM screen opens it at the resist step (social.js socialFromPhone)
    ...(roll.call && roll.call.soc && roll.call.soc.req ? {socReq: roll.call.soc.req} : {}),
    ...(roll.dir ? {dir: roll.dir} : {}),
    atk: !!(roll.atk || (roll.call && roll.call.shot)),
    comps: t.comps || 0,
    text:
      (roll.repeat ? "(Rolled again, same setup.) " : "") +
      pub.me.name +
      " " +
      verb +
      " " +
      roll.dice.join(", ") +
      (roll.assist ? " with " + roll.call.assist.name + " assisting " + roll.assist + (roll.assist3 ? " and " + roll.assist3 : "") : "") +
      (roll.assist2 ? " and " + roll.call.assist2.name + " " + roll.assist2 : "") +
      " (" +
      cap($("#rAttr").value) +
      " + " +
      cap($("#rDept").value) +
      (s.focus && $("#rFocusSel") ? ", focus " + $("#rFocusSel").value : "") +
      ", target " +
      s.target +
      "): " +
      lineOf(t) +
      (t.comps ? " " + t.comps + " complication" + (t.comps === 1 ? "." : "s.") : "") +
      usedWords(s.tm)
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
      ? pHitDue()
        ? "The GM has your roll. Now send the hit, below."
        : "✓ Sent to the GM."
      : roll.sent === "fail"
        ? "Not sent: the GM screen isn't reachable. Tell the GM your result."
        : roll.sent === "wait"
          ? "Sending to the GM…"
          : "";
  el.className = roll.sent === "fail" ? "alert" : "sub sentOk";
}
// the re-roll button says what's still needed, as on the GM screen: off until a die is picked (review 12-16)
const pRedoBtn = () =>
  roll.picked.length
    ? html`<button type="button" class="btn pri" data-r="redo">Re-roll ${String(roll.picked.length)} ${roll.picked.length === 1 ? "die" : "dice"}</button>`
    : html`<button type="button" class="btn pri" data-r="redo" disabled>Tap the dice to re-roll</button>`;
onDlg("pick", pk => {
  if (!roll || !roll.rerolling) return;
  if ($("#rVal")) roll.rerollVal = $("#rVal").value;
  const i = +pk.dataset.pick;
  if (rrGone(roll, i)) return;
  roll.picked = roll.picked.includes(i)
    ? roll.picked.filter(x => x !== i)
    : roll.reTal && typeof roll.reTal.n === "number"
      ? roll.picked.concat(i).slice(-roll.reTal.n)
      : roll.picked.concat(i);
  showResult();
});
onDlg("r", async b => {
  if (!roll) return;
  const a = b.dataset.r;
  // Change setup keeps every choice and reopens them; Roll again also rolls straight away (paying its cost again)
  // naming an open department or focus from inside the roll (Creation in Play, Core p. 143)
  if (a === "setdept" || a === "setfocus") {
    const me = pub.me,
      dk = $("#rDept").value,
      n = +b.dataset.n,
      text = a === "setfocus" ? $("#rNewFocus").value.trim() : "";
    if (a === "setfocus" && !text) return $("#rNewFocus").focus();
    b.disabled = true;
    if (!(await send(a === "setdept" ? {t: "define", what: "dept", dept: dk, n} : {t: "define", what: "focus", text}))) {
      b.disabled = false;
      return;
    }
    // the GM's copy follows with the next update; this one changes now so the roll can go ahead
    if (a === "setdept") {
      me.departments = Object.assign({}, me.departments, {[dk]: n});
      me.open.depts.splice(me.open.depts.indexOf(n), 1);
    } else {
      me.focuses = list(me.focuses).concat(text);
      me.open.focuses--;
      const sel = $("#rFocusSel");
      if (sel) {
        const o = document.createElement("option");
        o.textContent = text;
        sel.querySelector('option[value="__new"]').before(o);
        sel.value = text;
      }
    }
    return rollInfo();
  }
  if (a === "aw") return pAward(b.dataset.k, b);
  if (a === "new") return openRoll();
  if (a === "again") {
    roll = Object.assign(roll, {applied: false, dice: [], assist: null, assist2: null, assist3: null, mom: 0, picked: [], repeat: a === "again", detSpent: false, uyDone: false, deepDone: false});
    $("#rResult").innerHTML = "";
    rollInfo();
    if (a === "again") $("#rGo").click();
    return;
  }
  if (a === "go") {
    const s = setup(),
      as = roll.call && roll.call.assist,
      as2 = roll.call && roll.call.assist2;
    let dice,
      assist = null,
      assist2 = null,
      assist3 = null; // Advanced Sensor Suites: the ship's second die
    if (s.palm) dice = []; // the Palm Leaf: no roll
    else if (s.manual) {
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
        if (as.reroute) assist = 1; // Reroute Power (Core p. 185)
        const v3 = num("rADie3", 0);
        if (pSuite(as) && v3 >= 1 && v3 <= 20) assist3 = v3;
      }
      if (as2) {
        const v = num("rADie2", 0);
        if (v >= 1 && v <= 20) assist2 = v;
      }
    } else {
      dice = Array.from({length: s.n}, d20);
      if (s.po) dice[0] = 1;
      if (s.one) dice[s.po && dice.length > 1 ? 1 : 0] = 1; // Meticulous: one die counts as a 1
      if (as) assist = as.reroute ? 1 : d20(); // Reroute Power: the ship's die counts as a 1 (Core p. 185)
      if (pSuite(as)) assist3 = d20(); // Advanced Sensor Suites: the second ship die is rolled, rerouted power or not
      if (as2) assist2 = d20();
    }
    if (!roll.applied) {
      roll.applied = true;
      if (roll.call) pWait.call = null;
      const dt = roll.atk && roll.atk.deadly && !(s.tm && s.tm.deadlyFree) ? 1 : 0, // Killer's Instinct: no Threat for Deadly
        et = (roll.atk && roll.atk.esc) || 0;
      roll.deadT = dt; // Out of Necessity can take it back
      const aw = s.tm.aw.concat(s.palm ? [AW.palm] : []); // awards used with this roll
      if (s.cost || s.addT || s.po || dt || s.xmaj || et || s.gain || s.pair || aw.length)
        await send({
          t: "roll",
          aw,
          gain: s.gain || 0,
          pair: s.pair || "",
          useM: s.useM,
          addT: s.addT + dt + et,
          drawn: et ? String(roll.atk.weapon.name || "") : "",
          po: s.po,
          diff: s.diff, // Cold-Blooded Supremacy reads the Difficulty of a task Determination is spent on
          xmaj: s.xmaj,
          poValue: s.po ? poPending || ($("#rVal") ? $("#rVal").value : "") : ""
        });
      if (s.po) poPending = "";
      if (s.po) roll.detSpent = true; // rules.js detRoll: Wrote the Book, Unyielding Resolve
    }
    roll.s = s;
    roll.dice = dice;
    roll.assist = assist;
    roll.assist2 = assist2;
    roll.assist3 = assist3;
    showResult();
    sendResult(s.palm ? "succeeds for " + s.diff + " Momentum (the Palm Leaf), with no dice" : "rolled");
    rollInfo();
    return;
  }
  if (a === "oon") {
    b.disabled = true;
    if (!(await send({t: "detroll", k: "oon"}))) {
      b.disabled = false;
      return;
    }
    roll.oonDone = true;
    return showResult();
  }
  if (a === "uy" || a === "deep") {
    b.disabled = true;
    const own = a === "deep" ? pDeepOwn() : 0;
    if (!(await send({t: "detroll", k: a === "uy" ? "unyielding" : "deep", own}))) {
      b.disabled = false;
      return;
    }
    roll.used = (roll.used || 0) + own;
    roll[a === "uy" ? "uyDone" : "deepDone"] = true;
    return showResult();
  }
  if (a === "det") {
    roll.rerolling = true;
    roll.picked = [];
    roll.detPaid = detCredit;
    showResult();
    return;
  }
  // a talent's re-roll (talentfx.js re): no Determination; the whole pool goes at once, otherwise the player picks
  if (a === "talre") {
    const r = (roll.s.tm.re || []).filter(x => !x.t)[+b.dataset.i];
    if (!r || (roll.talUsed || []).includes(r.name)) return;
    roll.reTal = r;
    roll.picked = r.n === "pool" ? roll.dice.map((_, i) => i).filter(i => !rrGone(roll, i)) : [];
    roll.rerolling = true;
    if (r.n !== "pool" || roll.s.manual) {
      showResult();
      return;
    }
  }
  // the whole pool from a talent goes straight on to the re-roll below
  if (a === "redo" || a === "talre") {
    if (!roll.picked.length) {
      return;
    }
    let fresh = roll.picked.map(() => d20());
    if (roll.s.manual) {
      const v = ($("#rReDice").value.match(/\d+/g) || []).map(Number).filter(x => x >= 1 && x <= 20);
      if (v.length < roll.picked.length) return;
      fresh = v;
    }
    const tr = roll.reTal;
    if (!tr && !roll.detPaid) {
      b.disabled = true;
      if (!(await send({t: "detspend", value: $("#rVal") ? $("#rVal").value : "", how: "Moment of inspiration", diff: roll.s.diff}))) {
        b.disabled = false;
        return;
      }
    }
    if (!tr) {
      detCredit = false;
      roll.detSpent = true;
    }
    roll.picked.forEach((i, k) => {
      roll.dice[i] = fresh[k];
    });
    rrMark(roll, roll.picked);
    roll.rerolling = false;
    if (tr) roll.talUsed = (roll.talUsed || []).concat(tr.name);
    else roll.rerolled = true;
    roll.reTal = null;
    roll.picked = [];
    pAwardBack();
    showResult();
    sendResult(tr ? "used " + tr.name + " and re-rolled to" : "re-rolled to");
    return;
  }
  if (a === "recover") {
    const who = $("#pRecW").value,
      each = recoverCost(pub.me, who, String((roll.s && roll.s.attr) || ""), speciesName(pub.me)),
      n = Math.min(clamp(+$("#pRecN").value || 1, 1, RECOVER.max - (roll.recov || 0)), Math.floor(Math.max(0, roll.mom - roll.used) / each));
    if (n < 1) return;
    b.disabled = true;
    if (!(await send({t: "recover", who, n, cost: n * each}))) {
      b.disabled = false;
      return;
    }
    roll.used += n * each;
    roll.recov = (roll.recov || 0) + n;
    showResult();
    return;
  }
  if (a === "hit") {
    const w = roll.atk.weapon,
      intense = /intense/i.test(w.qualities || ""),
      add = $("#pAdd") ? +$("#pAdd").value : 0;
    b.disabled = true;
    if (
      await send({
        t: "atkhit",
        targetId: roll.atk.targetId,
        weapon: w.name,
        sev: pSev(roll.atk) + add,
        deadly: roll.atk.deadly,
        cover: !!(roll.atk.st && roll.atk.st.prot)
      })
    ) {
      roll.used += Math.max(0, add * (intense ? 1 : 2) - ((roll.atk.st && roll.atk.st.mom) || 0) - pBonus()); // bonus Momentum is spent first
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
      roll.drawn = 0;
      b.textContent = n + " sent to the pool";
    }
    return;
  }
  if (a === "comp") {
    const i = +b.dataset.i || 0;
    b.disabled = true;
    if (await send({t: "comp", n: 2})) {
      roll.ctraded = roll.ctraded || [];
      roll.ctraded[i] = true;
      showResult();
    } else b.disabled = false;
    return;
  }
  if (a === "draw") {
    const d = +b.dataset.d;
    if (d < 0 ? !(roll.drawn > 0) : !(pub && pub.momentum > 0)) return showResult();
    b.disabled = true;
    if (!(await send({t: "draw", d}))) return (b.disabled = false);
    roll.drawn = (roll.drawn || 0) + d;
    pub.momentum = clamp(((pub && pub.momentum) || 0) - d, 0, 6); // the next update from the GM's page says the same
    return showResult();
  }
  if (a === "sp") {
    const sp = (roll.spend = roll.spend || {info: 0, trait: 0, other: 0});
    sp[b.dataset.k] = Math.max(0, (sp[b.dataset.k] || 0) + +b.dataset.d);
    return showResult();
  }
  // Done: what the Momentum bought goes to the GM's log, the rest to the pool, and the roll closes
  if (a === "done") {
    const sp = roll.spend || {},
      m = pLeft(),
      what = PSPENDS.filter(([k]) => sp[k]).map(([k, n]) => n + (sp[k] > 1 ? " ×" + sp[k] : "")).join(", ");
    if (!roll.banked && (m.put || what)) {
      b.disabled = true;
      if (!(await send({t: "bank", n: m.put, what, lost: m.lost}))) {
        b.disabled = false;
        b.textContent = "Not sent: try again";
        return;
      }
      roll.banked = true;
    }
    return $("#dlg").close();
  }
});
// attacking from the phone
const lastAtkKey = () => "sta.lastAtk." + ((pub && pub.me && pub.me.id) || "");
function lastAtk() {
  try {
    return JSON.parse(localStorage.getItem(lastAtkKey()) || "{}") || {};
  } catch (e) {
    return {};
  }
}
// a target's position as the GM marked it (Core pp. 288 and 289): guarded, prone (rules.js attackStance)
const pAtkStance = (t, m) =>
  attackStance(
    {stance: Object.assign({}, t.prone ? {prone: true} : {}, t.guard ? {guard: {round: 0}} : {}), hard: !!t.hard},
    {melee: m, far: !!($("#pFar") && $("#pFar").checked), cover: !m && $("#pO").checked}
  );
const pAtkAttr = (w, m) => w.attr || (m ? "daring" : "control"); // Telepathic Projection uses Presence (rules.js speciesWeapons)
// Nerve Pinch may use Science or Medicine instead of Security (Core p. 154): the best of the three
const pAtkDept = (c, w) => (w.nerve ? ["security", "science", "medicine"].reduce((a, k) => ((c.departments || {})[k] > (c.departments || {})[a] ? k : a), "security") : "security");
function atkDlg() {
  const c = pub.me,
    own = list(c.attacks),
    ws = speciesWeapons(c, own.length ? own : PWEAPONS(), speciesName(c)),
    foes = ((pub.scene || {}).turns || []).filter(t => !t.crew && !t.ally && t.id && !t.ship), // an ally NPC is no target (Core p. 347)
    ships = ((pub.scene || {}).turns || []).some(t => t.ship && !t.crew);
  if (!foes.length)
    return openDlg("Attack", html`<p>The GM hasn't shown anyone here you can attack.${ships ? " To fire your ship's weapons, tell the GM who is at tactical: the roll comes to their phone." : ""}</p>`, "combat");
  openDlg(
    "Attack",
    html`${own.length ? "" : html`<p class="sub">Your sheet has no weapons yet, so this lists every weapon. Add yours with Edit my character.</p>`}
      <label for="pW">Weapon</label><select id="pW">
      ${ws.map((w, i) => html`<option value="${i}">${w.name} (${[w.type, w.injury + " " + w.severity, w.qualities].filter(x => x && String(x).trim()).join(", ")})</option>`)}
      </select><label for="pT">Target</label><select id="pT">${foes.map(t => html`<option value="${t.id}">${t.name}</option>`)}</select>
      <label for="pI">Injury</label><select id="pI"></select><label class="chk" id="pOneW" hidden>
      <input id="pOne" type="checkbox"> Used in one hand: two-handed, so the roll adds 1</label><label class="chk" id="pEscW" hidden>
      <input id="pEsc" type="checkbox"> <span id="pEscL"></span></label><label class="chk">
      <input id="pO" type="checkbox"> Opposed: the target is defending in melee or in cover</label>
      <label class="chk" id="pFarW" hidden><input id="pFar" type="checkbox" checked> From Medium range or further: they are prone</label><div id="pOpp" hidden>
      ${field("pOS", "Their successes (the GM tells you)", "", 0, 9)}</div><p class="out" id="pSum"></p><div class="trkBtns">
      <button type="button" class="btn pri" data-pa2="go">Continue to the roll</button></div>`, "combat"
  );
  // start on the last weapon, injury and target this character used (kept on this phone)
  const last = lastAtk(),
    wi = ws.findIndex(w => w.name === last.w);
  if (wi >= 0) {
    $("#pW").value = String(wi);
    $("#pW").options[wi].textContent += ", last used";
  }
  if (foes.some(t => t.id === last.t)) $("#pT").value = last.t;
  let firstI = wi >= 0 ? last.i : "";
  const upd = ev => {
    const w = ws[+$("#pW").value] || {},
      m = /melee/i.test(w.type || ""),
      inj = String(w.injury || "Stun"),
      keep = firstI || $("#pI").value;
    firstI = "";
    if (!ev || ev.target.id === "pW") $("#pO").checked = m; // melee is opposed when the target can defend (Core p. 290)
    // a two-handed weapon in one hand, Difficulty +1 (Core p. 241); Escalation the first time this weapon is obtained (p. 239)
    const esc = pGearEsc(c, w);
    $("#pOneW").hidden = !/^2H$/i.test(String(w.size || "").trim());
    if (!ev || ev.target.id === "pW") {
      $("#pOne").checked = false;
      $("#pEsc").checked = !!esc;
    }
    $("#pEscW").hidden = !esc;
    $("#pEscL").textContent = esc ? "Just obtained: Escalation " + esc + ", adds " + esc + " Threat" : "";
    $("#pI").innerHTML = (/stun/i.test(inj) && /deadly/i.test(inj) ? ["Stun", "Deadly"] : /deadly/i.test(inj) ? ["Deadly"] : ["Stun"])
      .map(o => html`<option${o === keep ? " selected" : ""}>${raw(o)}</option>`)
      .join("");
    $("#pOpp").hidden = !$("#pO").checked;
    const tg = foes.find(t => t.id === $("#pT").value) || {},
      st = pAtkStance(tg, m);
    $("#pFarW").hidden = !(tg.prone && !m);
    // opposed: the target defends first and their successes are the Difficulty (Core p. 290); nothing is assumed (12-16)
    const wait = $("#pO").checked && $("#pOS").value.trim() === "";
    $('[data-pa2="go"]').disabled = wait;
    $("#pSum").textContent =
      (m ? "Melee: " : "Ranged: ") + cap(pAtkAttr(w, m)) + " + " + cap(pAtkDept(c, w)) + (m ? ". The target must be within Reach." : ". The target must be in sight.") +
      (wait
        ? " " + (tg.name || "The target") + " defends first: the GM rolls for them and tells you their successes. Type them in"
        : " Difficulty " + (($("#pO").checked ? num("pOS", 0) : m ? 1 : 2) + st.diff + oneHandDiff(w, $("#pOne").checked))) +
      (st.why.length ? " (" + tg.name + " " + st.why.join("; ") + ")" : "") +
      "." +
      (reachDiff(c, m) ? " You are within Reach of an enemy: the roll adds 1." : "") +
      cumbNote(w) +
      ($("#pI").value === "Deadly" ? " Choosing Deadly adds 1 Threat." : "");
  };
  $("#dlgBody").oninput = upd;
  upd();
  $("#dlgBody").dataset.ws = own.length ? "own" : "all";
}
onDlg("pa2=go", () => {
  const c = pub.me,
    own = list(c.attacks),
    ws = speciesWeapons(c, own.length ? own : PWEAPONS(), speciesName(c)),
    w = ws[+$("#pW").value],
    tSel = $("#pT"),
    m = /melee/i.test(w.type || "");
  if ($('[data-pa2="go"]').disabled) return; // an opposed attack waits for the defence
  try {
    localStorage.setItem(lastAtkKey(), JSON.stringify({w: w.name, i: $("#pI").value, t: tSel.value}));
  } catch (e) {
    /* private mode: just not remembered */
  }
  const st = pAtkStance(((pub.scene || {}).turns || []).find(t => t.id === tSel.value) || {}, m),
    atk = {
      targetId: tSel.value,
      targetName: tSel.options[tSel.selectedIndex].text,
      weapon: w,
      deadly: $("#pI").value === "Deadly",
      opposed: $("#pO").checked,
      st,
      // Escalation paid as the weapon is obtained (Core p. 239): sent with the roll, so the GM screen adds the Threat once
      esc: pGearEsc(c, w) && $("#pEsc").checked ? pGearEsc(c, w) : 0
    };
  openRoll(
    {
      attr: pAtkAttr(w, m),
      dept: pAtkDept(c, w),
      diff: ($("#pO").checked ? Math.max(0, num("pOS", 0)) : m ? 1 : 2) + st.diff + oneHandDiff(w, $("#pOne").checked),
      focus: focusFor(c.focuses, {weapon: w, melee: m}), // e.g. Hand Phasers for a phaser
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
  let h = html`<p class="meta">${d.q || ""}</p>`,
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
    h += b ? html`<li>${l.replace(/^[-*•]\s+/, "")}</li>` : html`<p>${l}</p>`;
  }
  if (inList) h += "</ul>";
  if (d.covered === false) h += '<p class="alert">The rulebook pages that were read do not fully settle this. Ask the GM.</p>';
  if ((d.pages || []).length)
    h += html`<p class="sub">From the Core Rulebook, page${d.pages.length > 1 ? "s " : " "}${d.pages.join(", ")}.</p>`;
  h += '<p class="sub">Written by an AI model reading the GM\'s rulebook. The GM has the final say.</p>';
  if ($("#dlg").open) $("#dlg").close();
  $("#dtitle").textContent = "Answer";
  $("#dbody").innerHTML = h;
  $("#dfoot").textContent = "";
  $("#dfoot").hidden = true;
  $("#detail").classList.add("open");
  $("#dclose").focus();
}
onDlg("ask=go", async () => {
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
  if (pub && pub.me && pub.me.defeated) {
    openDlg(
      "You are Defeated",
      "<p>A Defeated character can't take actions for the rest of the scene (Core p. 292). An ally can try First Aid to get you back up.</p>", "combat"
    );
    return;
  }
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
    html`${built && built.name ? html`<p>From the builder on this device: <b>${built.name}</b></p><div class="trkBtns"><button type="button" class="btn pri" data-ld="built">Send ${built.name} to the GM</button></div><h3 class="rgroup" style="padding-left:0">Or another character</h3>` : ""}
      <label for="ldFile">Character file</label><input type="file" id="ldFile" accept=".json,application/json">
      <label for="ldCode">Or paste a character code</label><textarea id="ldCode" rows="4" placeholder="STA2E:..."></textarea>
      <p id="ldMsg" class="sub" aria-live="polite">The GM approves it before it joins the game.</p><div class="trkBtns">
      <button type="button" class="btn${built ? "" : " pri"}" data-ld="go">Send to the GM</button></div>`
  );
}
onDlg("ld", async b => {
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
  // Edit my character in LCARS rows, as the GM's Edit is (common.js eRow; phone.css stacks the cap over the row)
  const nums = (keys, src, pre, d, lo, hi) => keys.map(k => eNum(pre + k, cap(k), src[k] ?? d, lo, hi));
  openDlg(
    c ? "Edit my character" : "Make a new character",
    html`<div class="eRows">${eText("sName", "Name", v.name || "", "", ' maxlength="60"')}${eText("sSpecies", "Species", v.species || "", "", ' list="sSpList" maxlength="60"')}<datalist id="sSpList">
      ${sp.map(x => html`<option value="${x}">`)}</datalist>${eRow("Attributes", nums(ATTR, at, "sa-", 8, 6, 13))}<p class="eWhy">Attributes go from 7 to 12.</p>
      ${eRow("Departments", nums(DEPT, dp, "sd-", 1, 0, 5))}<p class="eWhy">Departments go from 0 to 5.</p>
      ${eRow("Stress", eNum("sStress", "Maximum", v.stressMax != null ? v.stressMax + (v.tsm || 0) : null, 0, 20, true, "Auto"))}<p class="eWhy">Leave it empty: Fitness, or Control for a Vulcan.${v.tsm ? html` Your Traumas take ${raw(v.tsm)} off it in play.` : ""}</p>
      ${eText("sFoc", "Focuses", raw(joinL(v.focuses, ", ")), "Separated by commas")}${eArea("sVal", "Values", raw(joinL(v.values, "\n")), "One per line")}
      ${eText("sTr", "Traits", raw(joinL(v.traits, ", ")), "Separated by commas")}</div><details id="sWeap">
      <summary>Weapons (${list(v.attacks).length} chosen)</summary>
      ${PWEAPONS().map((w, i) => html`<label class="chk"><input type="checkbox" data-wpn="${w.name}"${list(v.attacks).some(a => a.name === w.name) ? " checked" : ""}> ${w.name} <span class="sub">${w.type}, ${w.injury} ${w.severity}</span></label>`)}
      </details><div class="eRows">${eArea("sNotes", "Notes", v.notes || "", "")}</div><p class="sub">
      ${c ? html`Changes show on the GM's screen straight away.` : "The GM approves new characters before they join the game."}</p>
      <p id="sMsg" class="alert" hidden></p><div class="trkBtns"><button type="button" class="btn pri" data-sheet="${c ? "edit" : "new"}">
      ${c ? "Save changes" : "Send to the GM"}</button></div>`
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
  const sm = $("#sStress").value.trim(),
    // maximum Stress from the species: Fitness, or Control for a Vulcan (Mental Discipline, Core p. 113)
    auto = stressMaxOf({attributes, departments}, stressTexts({species: $("#sSpecies").value.trim()}));
  return {
    name: $("#sName").value.trim(),
    species: $("#sSpecies").value.trim(),
    attributes,
    departments,
    stressMax: sm === "" ? auto : n("sStress", 0, 20, auto),
    focuses: split("sFoc", /,/),
    values: split("sVal", /\n/),
    traits: split("sTr", /,/),
    notes: $("#sNotes").value.trim(),
    weapons: [...document.querySelectorAll("[data-wpn]:checked")].map(x => x.dataset.wpn)
  };
}
onDlg("sheet", async b => {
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
// what the GM waits for (a hit, a roll, a request's answer). Closing its window leaves a button above the sheet.
const pWait = {};
const WAIT_TXT = {
  hit: d => ["You're hit", d.type + ", severity " + d.sev],
  call: d => [d.shot ? "Your shot" : "The GM asks for a roll", d.what || cap(d.attr) + " + " + cap(d.dept)],
  socpick: d => ["A request", d.asker + " waits for your answer"]
};
function pWaitDraw() {
  let n = $("#pWaitBox");
  if (!n) {
    n = document.createElement("div");
    n.id = "pWaitBox";
    $("#mePanel").before(n);
  }
  const open = $("#dlg").open;
  n.innerHTML = open ? "" : Object.entries(pWait).map(([k, d]) => d ? html`<button type="button" class="btn hAct pri" data-wait="${k}"><b>${WAIT_TXT[k](d)[0]}</b><small>${WAIT_TXT[k](d)[1]}</small></button>` : "").join("");
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-wait]");
  if (b && pWait[b.dataset.wait]) onPush(pWait[b.dataset.wait]);
});
$("#dlg").addEventListener("close", pWaitDraw);
let hitShown = "";
function onPush(d) {
  if (!d || !pub || !pub.me) return;
  if (WAIT_TXT[d.kind]) pWait[d.kind] = d;
  if (d.kind === "call") {
    if (d.callId && roll && roll.call && roll.call.callId === d.callId && $("#dlg").open) return;
    if (roll && roll.applied === false && $("#dlg").open) $("#dlg").close();
    openRoll(d);
    return;
  }
  if (d.kind === "note") return noteBar(d.text, !!d.keep);
  if (d.kind === "shotdone") {
    if (roll && roll.call && roll.call.shot && roll.call.shot.sid === d.sid) {
      roll.hitSent = true;
      roll.spendText = "The GM applied your hit.";
      if ($("#dlg").open) showResult();
    }
    return noteBar(d.text || "The GM applied your hit.", true);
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
        "Moment of inspiration, already paid: roll first, look at the dice, then tap \u201cSpend Determination to re-roll\u201d and pick which.",
        true
      );
    }
    return;
  }
  if (d.kind === "socpick") return socPickShow(d);
  if (d.kind === "socdone") {
    pWait.socpick = null;
    if (socShown === d.sid && $("#dlg").open) $("#dlg").close();
    socShown = "";
    pWaitDraw();
    return;
  }
  if (d.kind === "hitdone") {
    pWait.hit = null;
    if (hitShown === d.hid && $("#dlg").open) $("#dlg").close();
    hitShown = "";
    pWaitDraw();
    return;
  }
  if (d.kind === "hit") {
    if (hitShown === d.hid && $("#dlg").open) return;
    hitShown = d.hid;
    // an incoming hail (mockup J3): the same words and pills as the GM screen
    openDlg(
      "You're hit",
      html`<p class="hailBar">Incoming hail from the GM</p>
        <div class="hHead"><span class="hSevN">${String(d.sev)}<i>Sev</i></span><span class="hSevT"><b>${d.type}${d.name ? ": " + d.name : ""}</b></span></div>
        ${d.from ? html`<p class="out">${d.from}.</p>` : ""}
        ${d.note ? html`<p class="alert">${d.note}</p>` : ""}<div class="hOpts">
        ${d.avoid ? html`<button type="button" class="btn hAct pri" data-hit="avoid"><b>${d.avoid}</b>${d.avoidD ? html`<small>${d.avoidD}</small>` : ""}</button>` : ""}${list(d.extra).map(([k, n, t]) => html`<button type="button" class="btn hAct" data-hit="${k}"><b>${n}</b><small>${t}</small></button>`)}
        <button type="button" class="btn hAct" data-hit="take"><b>${d.take}</b>${d.takeD ? html`<small>${d.takeD}</small>` : ""}</button></div>
        <p class="sub">To avoid the Injury costs Stress equal to the severity. Any Injury you take defeats you (Core p. 292).</p>`, "combat"
    );
    $("#dlgBody").dataset.hid = d.hid;
  }
}
// a request went against them: comply, or refuse at a cost (mockup Q4; Core pp. 279 and 280). Picked, then sent.
let socShown = "",
  socAsk = null;
function socPickShow(d) {
  socShown = d.sid;
  socAsk = d;
  socPickDraw("");
}
function socPickDraw(pick) {
  const d = socAsk,
    o = d.opts.find(x => x.k === pick);
  openDlg(
    "A request",
    html`<p class="out">${d.asker} asks${d.text ? html`: “${d.text}”` : "."}</p>
      <div class="soBig"><span class="n">${String(d.succ)}<small>of ${String(d.diff)}</small></span><span class="t"><b>The request stands</b><span>You rolled ${String(d.succ)} against Difficulty ${String(d.diff)}.</span></span></div>
      <p class="sub">Stress ${String(d.stress)} of ${String(d.max)}.</p>
      <div class="soPick" role="radiogroup" aria-label="What you do">${d.opts.map(
        x => html`<button type="button" role="radio" class="btn soOpt${pick === x.k ? " on" : ""}" aria-checked="${String(pick === x.k)}" data-socp="${x.k}"${x.why ? " disabled" : ""}><b>${x.label}</b><small>${x.why || x.detail}</small></button>`
      )}</div>
      <div class="trkBtns"><button type="button" class="btn pri" data-socgo="${pick}"${o ? "" : " disabled"}>${
        !o ? "Pick what you do" : o.k === "refuse" ? "Refuse: " + o.short : "Comply"
      }</button></div><p class="sub" id="socMsg" hidden></p><p class="cite">Rules: Core pp. 277, 280.</p>`,
    "social"
  );
}
onDlg("socp", b => socPickDraw(b.dataset.socp));
onDlg("socgo", async b => {
  b.disabled = true;
  if (await send({t: "socans", sid: socShown, choice: b.dataset.socgo})) {
    socShown = "";
    pWait.socpick = null;
    $("#dlg").close();
  } else {
    b.disabled = false;
    $("#socMsg").hidden = false;
    $("#socMsg").textContent = "Not sent: the GM screen isn't open.";
  }
});
onDlg("hit", async b => {
  b.disabled = true;
  const ok = await send({t: "hitans", hid: $("#dlgBody").dataset.hid, choice: b.dataset.hit});
  if (ok) {
    hitShown = "";
    pWait.hit = null;
    $("#dlg").close();
  } else b.disabled = false;
});
// a notice above the sheet. Routine ones fade after a few seconds (NOTE_MS); keep = the player still has to act on it,
// so it stays until they close it. Touching a notice (to read a term in it, say) also keeps it.
const NOTE_MS = 6000;
let noteTimer = 0;
function noteBar(text, keep) {
  let n = $("#pNoteBar");
  if (!n) {
    n = document.createElement("div");
    n.id = "pNoteBar";
    n.setAttribute("role", "status");
    $("#mePanel").before(n);
  }
  n.innerHTML = html`<div data-tips="1" style="flex:1"><span>${raw(termify(text))}</span><p class="termTip" hidden></p></div>
    <button type="button" class="sm pNoteX" aria-label="Dismiss">×</button>`;
  n.hidden = false;
  n.classList.remove("fade");
  n.dataset.keep = keep ? "1" : "";
  clearTimeout(noteTimer);
  // count only the time it is on screen (not while the rules are showing, the phone is asleep, or a finger is on it)
  let seen = 0;
  const step = Math.min(1000, (window.STA_FADE_MS || NOTE_MS) / 4);
  const tick = () => {
    if (n.dataset.keep || n.hidden) return;
    if (n.offsetParent !== null && !document.hidden && !n.matches(":hover") && !n.contains(document.activeElement)) seen += step;
    if (seen < (window.STA_FADE_MS || NOTE_MS)) return (noteTimer = setTimeout(tick, step)); // STA_FADE_MS: tests use a short fade
    n.classList.add("fade");
    noteTimer = setTimeout(() => {
      if (n.classList.contains("fade")) n.hidden = true;
    }, 600);
  };
  if (!keep) noteTimer = setTimeout(tick, step);
  n.onpointerdown = () => {
    n.dataset.keep = "1";
    n.classList.remove("fade");
  };
  n.querySelector(".pNoteX").onclick = () => {
    clearTimeout(noteTimer);
    n.hidden = true;
  };
}
// what the pools mean, for players
const POOLTXT = {
  m: [
    "Momentum",
    "The crew's shared pool, up to 6. You earn it with extra successes on a roll, and spend it to buy dice or do more. Spend it here: the GM sees each spend.",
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
    html`<p>${raw(text)}</p>
      ${can ? html`<p class="out" id="pspHave">The pool has ${have}. Spending takes it straight away and the GM sees it.</p>` : ""}${
        e && e.table
          ? html`<h3 class="rgroup" style="padding-left:0">${e.title}</h3>${e.table.rows.map(r => {
              const n = /^\d+$/.test(String(r[1]).split(/\s/)[0]) && !/,/.test(r[1]) ? parseInt(r[1], 10) : 0;
              return html`<div class="spRow"><div><b>${r[0]}</b> <span class="sub">${r[1]}</span><br><span class="sub">${r[2] || ""}</span></div>${can && n ? html`<button type="button" class="btn" data-psp="${n}" data-what="${r[0]}"${n > have ? " disabled" : ""}>Spend ${n}</button>` : html`<span></span>`}</div>`;
            })}`
          : ""
      }<p id="pspMsg" class="sub" aria-live="polite"></p>`
  );
  $("#dlgBody").dataset.pool = k;
}
// an open pool dialog follows the pool as the GM or another player changes it (called on every update from the GM)
function poolRefresh() {
  if (!pub || !$("#dlg").open || !$("#pspMsg") || $("#dlgBody").dataset.pool !== "m") return;
  const have = pub.momentum;
  if ($("#pspHave")) $("#pspHave").textContent = "The pool has " + have + ". Spending takes it straight away and the GM sees it.";
  document.querySelectorAll("#dlgBody [data-psp]").forEach(b => {
    if (!b.dataset.busy) b.disabled = +b.dataset.psp > have;
  });
}
onDlg("psp", async b => {
  b.disabled = true;
  b.dataset.busy = "1";
  const ok = await send({t: "spend", n: +b.dataset.psp, what: b.dataset.what});
  delete b.dataset.busy;
  b.closest(".spRow").after($("#pspMsg"));
  $("#pspMsg").className = "out";
  $("#pspMsg").textContent = ok
    ? "Spent " + b.dataset.psp + " on " + b.dataset.what + ". Tell the table what you do with it."
    : "The GM screen is not open, so nothing was spent.";
  if (ok) poolRefresh();
  else b.disabled = false;
});
$("#mInfo").onclick = () => poolInfo("m");
$("#tInfo").onclick = () => poolInfo("t");
// the frame (DESIGN.md): a top elbow holding My turn, Rules and Help (it stays at the top), a thin rail down the left,
// and the bottom bar (#top) with Momentum, Threat, Ask and Roll. The search sits at the top of Rules.
{
  const top = document.createElement("div");
  top.id = "pTop";
  top.innerHTML = html`<span class="pElb" aria-hidden="true"></span><div id="pTabs" role="tablist" aria-label="Views"><span class="pExt" aria-hidden="true"></span><button type="button" role="tab" class="ptab" data-ptab="me">My turn</button><button type="button" role="tab" class="ptab" data-ptab="rules">Rules</button><button type="button" id="pHelp" aria-pressed="false">Help</button></div><span class="pIn" aria-hidden="true"></span>`;
  $("#app").prepend(top);
  const strip = document.createElement("div");
  strip.id = "pStrip";
  strip.setAttribute("aria-hidden", "true");
  strip.innerHTML = "<i></i><i></i><i></i>";
  document.body.append(strip);
  const qw = document.createElement("div");
  qw.id = "qWrap";
  qw.append($("#q"));
  $("#content").prepend(qw);
  top.addEventListener("click", ev => {
    if (ev.target.closest("#pHelp")) return helpSet(!helpOn());
    const b = ev.target.closest("[data-ptab]");
    if (!b) return;
    document.body.classList.toggle("rv", b.dataset.ptab === "me");
    if (b.dataset.ptab === "rules") render(), railShow(true);
    scrollTo(0, 0);
  });
  const sync = () =>
    top.querySelectorAll("[data-ptab]").forEach(b => b.setAttribute("aria-selected", String(document.body.classList.contains("rv") === (b.dataset.ptab === "me"))));
  new MutationObserver(sync).observe(document.body, {attributes: true, attributeFilter: ["class"]});
  sync();
  helpSync();
}
document.body.classList.add("rv");
connect();
onDlg("pk", pickTap);
onDlg("nudge", nudgeTap);

// ---- My gear and Ask for gear (mockup R3; gear.js). The costs are the group's Momentum and the GM's Threat, so the GM
// decides in Incoming whether time matters; the phone shows what it would cost if it does.
function gearPHtml(c) {
  const g = c.gear,
    w = g && gearWorn(g);
  return html`<div class="pHd"><h2>My gear</h2></div>${
    g
      ? html`<p><b>Standard:</b> ${gearStdNames(g).join(", ")}.</p><p><b>Carried ${String(gearLoad(g))} of 2:</b> ${list(g.carried).length ? g.carried.map(e => gearName(e)).join(", ") : "nothing"}. <b>Worn:</b> ${w ? w.name + ", Protection " + w.prot : "nothing"}.</p>${
          gearOver(g) ? html`<p class="pBad">Overburdened: ${String(gearOver(g))} more than you can carry.</p>` : ""
        }`
      : html`<p class="dim">No gear list yet: your GM can fill in your standard issue.</p>`
  }<div class="pEnd"><button type="button" class="btn" data-pa="gear">Ask for gear</button></div>`;
}
function gearAskDlg() {
  const c = pub.me,
    std = list(c.gear && c.gear.std),
    it = GEARLIST.items.filter(x => !std.includes(x.id) && !x.gm),
    grp = (label, rows) =>
      html`<details class="pGear"><summary>${label}</summary>${rows.map(
        ([k, v, name, note]) => html`<label class="chk"><input type="checkbox" data-gk="${k + ":" + v}"> ${name}${note ? html` <span class="sub">${note}</span>` : ""}</label>`
      )}</details>`;
  openDlg(
    "Ask for gear",
    html`<p class="sub">Your GM decides whether time matters. If it does, each item costs Momentum or Threat.</p>
      ${grp("Items", it.filter(x => x.kind === "item" || x.kind === "trait").map(x => ["g", x.id, x.name, x.era === "23rd" ? "23rd century" : ""]))}
      ${grp("Armor and suits", it.filter(x => x.kind === "worn").map(x => ["g", x.id, x.name, "Protection " + x.prot + (x.era === "23rd" ? ", 23rd century" : "")]))}
      ${grp("Teams", it.filter(x => x.kind === "team").map(x => ["g", x.id, x.name, ""]))}
      ${grp("Weapons", obtainableWeapons(PWEAPONS()).map(w => ["w", w.name, w.name, /^2H$/i.test(String(w.size || "").trim()) ? "two-handed" : ""]))}
      <p id="pGearCost" class="sub" aria-live="polite"></p><p id="pGearOver" class="pBad" hidden></p>
      <div class="pRow"><button type="button" class="btn pri" data-pgear="send" disabled>Ask for gear</button></div><p class="sub" id="pGearMsg" aria-live="polite"></p><p class="cite">Rules: Core pp. 238 to 240.</p>`
  );
  $("#dlgBody").oninput = gearAskCount;
  gearAskCount();
}
const gearAskPicks = () =>
  [...document.querySelectorAll("#dlgBody [data-gk]:checked")].map(x => {
    const [k, ...r] = x.dataset.gk.split(":");
    return k === "w" ? {k, name: r.join(":")} : {k, id: r.join(":")};
  });
function gearAskCount() {
  const c = pub.me,
    picks = gearAskPicks(),
    cost = gearCost(picks, {wt: PWEAPONS(), now: true, role: rolesOf(c)}),
    add = picks.map(p => gearPickInfo(p, PWEAPONS())).filter(i => i && (i.kind === "item" || i.kind === "weapon")),
    over = gearOverList(list(c.gear && c.gear.carried).concat(add.map(i => ({large: !!i.large, count: i.count})))),
    b = $('#dlgBody [data-pgear="send"]');
  $("#pGearCost").textContent = picks.length
    ? "If time matters: Opportunity " + cost.opp + ", from Momentum or Threat" + (cost.esc ? "; Escalation " + cost.esc + ", adds Threat" : "") + ". With no hurry, " + (cost.esc ? "only the Escalation is paid." : "it's free.")
    : "Tick what you want.";
  $("#pGearOver").hidden = !over;
  $("#pGearOver").textContent = over ? "Too much to carry: " + over + " over. You'd be Overburdened unless you put something down." : "";
  b.disabled = !picks.length;
  b.textContent = picks.length ? "Ask for " + picks.length + (picks.length === 1 ? " thing" : " things") : "Ask for gear";
}
onDlg("pgear", async () => {
  const picks = gearAskPicks();
  if (!picks.length) return;
  const ok = await send({t: "gearask", picks});
  $("#pGearMsg").textContent = ok ? "Sent. Your GM will decide." : "Not sent: the GM screen isn't open.";
  if (ok) $('#dlgBody [data-pgear="send"]').disabled = true;
});
