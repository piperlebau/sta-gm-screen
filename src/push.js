// ---- messages from the GM screen to one player's phone (local table server only)
// a hit sent to a player's phone, waiting for them to take it or avoid it (ask), and who it came from (from)
const hitReq = {from: "", ask: null};
// A hit choice or a roll request waiting on a phone is kept in the campaign (state.asks), so neither is lost when the
// phone or the GM page reloads: the server sends a character's open asks again when its phone connects.
function askSave(c, kind, id, push, extra) {
  state.asks = (state.asks || [])
    .filter(x => !(x.kind === kind && x.charId === c.id))
    .concat(Object.assign({id, charId: c.id, kind, push}, extra || {}))
    .slice(-20);
  save();
  if (typeof rowMarks === "function") rowMarks();
}
function askDrop(kind, id, charId) {
  const before = (state.asks || []).length;
  state.asks = (state.asks || []).filter(x => !(x.kind === kind && (id ? x.id === id : x.charId === charId)));
  if (state.asks.length !== before) save();
  if (typeof rowMarks === "function") rowMarks();
}
async function pushTo(c, data) {
  if (!local || !c) return 0;
  try {
    // the server hides the names of hidden NPCs in what reaches a phone, so it needs the latest save first
    if (sync.dirty && !sync.busy) {
      clearTimeout(sync.timer);
      await flush();
    }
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
// keep: it stays on the phone until the player closes it
function notifyChar(c, text, keep) {
  if (c && isCrew(c)) pushTo(c, {kind: "note", text, keep: !!keep});
}

// call for a roll
const lastCall = {};
// the players' ships that can assist c: the ones in c's scene first, then the rest (one in orbit can still help)
const crewShips = c => state.chars.filter(x => isShip(x) && x.side !== "gm" && !x.defeated && x.sceneId === c.sceneId);
const crewShipsAway = c => state.chars.filter(x => isShip(x) && x.side !== "gm" && !x.defeated && x.sceneId !== c.sceneId);
// breaches on the system a call's ship assist uses (Core pp. 310 and 311): +1 Difficulty each when counted, or no roll at all
function callShipDmg() {
  const sh = $("#cShip") ? state.chars.find(x => x.id === $("#cShip").value) : null;
  return sh ? Object.assign(sysDamage(sh, $("#cSys").value), {sh, sys: $("#cSys").value}) : null;
}
// Ask to roll: talents of non-player characters in the scene (Guile and Cunning, The Shroud), the same rows the roller
// shows (talentfx.js role "hider"). GM-only: the phone gets the Difficulty, never the names (council M4)
const callTalRows = c => hiders(c.sceneId, c).flatMap(h => talentRows(h, {crew: true}, "hider"));
function callTalHtml(c) {
  const rows = callTalRows(c);
  return rows.length
    ? html`<div class="talBox" id="cTal"><p class="sub">Their talents that may apply</p>${rows.map(
        r => html`<div class="talRow"><label class="chk"><input type="checkbox" data-ctk="${r.key}"> <span><b>${r.label}</b> <span class="talW">${r.w}:</span> ${r.s}</span></label></div>`
      )}</div>`
    : "";
}
// the ticked rows: {diff, spend, names, pays}. Each NPC pays its own row's Threat: Personal Threat first when it holds some,
// then the pool; an ally adds it instead (Core pp. 346 and 347). spend: what leaves the pool, add: what goes into it.
function callTal() {
  const c = charById(dlg.callFor),
    on = new Set([...document.querySelectorAll("#cTal [data-ctk]:checked")].map(x => x.dataset.ctk)),
    rows = c ? callTalRows(c).filter(r => on.has(r.key)) : [],
    pays = [];
  let pool = state.threat;
  hiders(c ? c.sceneId : "", c).forEach(h => {
    const n = rows.filter(r => r.key.startsWith("hider-" + h.id + "-")).reduce((t, r) => t + (r.e.fx.threat || 0), 0);
    if (!n) return;
    const pay = threatPay(h, n, pool, !!h.ally, ptPays(h));
    pool -= pay.pool;
    pays.push({h, pay});
  });
  return {
    diff: rows.reduce((n, r) => n + (r.e.fx.diff || 0), 0),
    spend: pays.reduce((n, p) => n + p.pay.pool, 0),
    ok: pays.every(p => p.pay.ok),
    pays,
    names: rows.map(r => r.label)
  };
}
const callDiff = () => {
  const d = callShipDmg();
  // the scene's traits count here as on the GM's roll (roller.js sceneTraitsHtml)
  return Math.max(0, clamp(num("cDiff", 1), 0, 9) + sceneTraitMod("#cTraits select")) + (d && $("#cBrOn") && $("#cBrOn").checked && !d.destroyed && !d.critical ? d.n : 0) + callTal().diff;
};
// common starting points for a task (the GM can change either half); our own shortlist, not a book table
const QUICK_ROLLS = [
  ["Repair or modify", "control", "engineering"],
  ["Jury-rig in a hurry", "daring", "engineering"],
  ["Scan or analyze", "reason", "science"],
  ["Spot danger", "insight", "security"],
  ["Pilot carefully", "control", "conn"],
  ["Risky maneuver", "daring", "conn"],
  ["First Aid", "daring", "medicine", 2], // the Difficulty is the book's (Core p. 289)
  ["Read someone", "insight", "command"],
  ["Persuade or lead", "presence", "command"],
  ["Sneak or hide", "control", "security"],
  ["Fight up close", "daring", "security"],
  ["Push through", "fitness", "security"]
];
function quickRollsHtml() {
  return html`<p class="sub" style="margin:8px 0 2px">Quick picks</p>
    <div class="cardBtns">
    ${QUICK_ROLLS.map((q, i) => html`<button type="button" class="chip" data-qr="${i}" title="${cap(q[1])} + ${cap(q[2])}">${raw(q[0])} <span class="sub">${cap(q[1])} + ${cap(q[2])}</span></button>`)}</div>`;
}
// what the phone will show for this call, in the phone's own words (player.js openRoll)
function callPreview() {
  if (!$("#cPrev")) return;
  const a = $("#cAttr").value,
    d = $("#cDept").value,
    w = $("#cWhat").value.trim(),
    f = $("#cFocus").value;
  $("#cPrev").textContent =
    a && d
      ? (w ? w + ": " : "") +
        cap(a) +
        " + " +
        cap(d) +
        ", Difficulty " +
        callDiff() +
        (sceneTraitWhy("#cTraits select") ? " (" + sceneTraitWhy("#cTraits select") + ")" : "") +
        (f ? ", using your " + f + " focus" : "") +
        "."
      : "Choose an attribute and a department.";
  const dm = callShipDmg(),
    br = $("#cBr");
  if (br) {
    const show = !!dm && dm.n > 0 && !dm.destroyed && !dm.critical;
    br.hidden = !show;
    if (show) $("#cBrL").textContent = "Count the " + (dm.n === 1 ? "breach" : dm.n + " breaches") + " on " + cap(dm.sys) + ": +" + dm.n + " Difficulty";
  }
  const stop = $("#cShipStop");
  if (stop) {
    stop.hidden = !dm || !(dm.destroyed || dm.critical);
    if (dm)
      stop.textContent = dm.critical
        ? dm.sh.name + " has critical damage and can take no actions (Core p. 311). Choose None, or another ship."
        : dm.destroyed
          ? cap(dm.sys) + " is destroyed, so a task it would assist fails automatically (Core p. 311)."
          : "";
  }
}
function callRoll(c) {
  const opt = (keys, src) =>
    html`<option value="">Choose</option>${keys.map(k => html`<option value="${k}">${cap(k)} ${(src || {})[k] ?? 0}</option>`)}`;
  const ships = crewShips(c),
    away = crewShipsAway(c),
    sn = id => (state.scenes.find(z => z.id === id) || {}).name || "another scene",
    all = ships.concat(away),
    L = lastCall[c.id] || {};
  openDlg(
    "Ask to roll: " + c.name,
    html`<label for="cWhat">What they are doing (optional)</label>
      <input id="cWhat" type="text" maxlength="120" placeholder="Scan the derelict for life signs"><div class="callTop"><div>${quickRollsHtml()}</div>
      <div class="callDiff">${numStep("cDiff", "Difficulty", 1, 0, 9)}</div></div><div class="two">
      <span><label for="cAttr">Attribute</label><select id="cAttr">${opt(ATTR, c.attributes)}</select></span><span>
      <label for="cDept">Department</label><select id="cDept">${opt(DEPT, c.departments)}</select></span></div><div class="two"><span><label for="cFocus">Focus that applies</label><select id="cFocus">
      <option value="">None, or let them decide</option>${list(c.focuses).map(f => html`<option>${f}</option>`)}</select></span></div>
      ${oppHtml()}${sceneTraitsHtml("cTraits", "ct")}${callTalHtml(c)}
      ${all.length ? html`<label for="cShip">Ship assisting</label><select id="cShip"><option value="">None</option>${ships.map(x => html`<option value="${x.id}">${x.name}</option>`)}${away.map(x => html`<option value="${x.id}">${x.name}, in ${sn(x.sceneId)}</option>`)}</select><div class="two" id="cShipPick" hidden><span><label for="cSys">Ship system</label><select id="cSys"></select></span><span><label for="cSDept">Ship department</label><select id="cSDept"></select></span></div>
        <label class="chk" id="cBr" hidden><input id="cBrOn" type="checkbox" checked> <span id="cBrL"></span></label><p class="alert" id="cShipStop" hidden></p>` : ""}
      <p id="cMsg" class="sub" aria-live="polite"></p>
      <div class="trkBtns callSend"><div class="callPrev"><p class="sub">${c.name}'s phone will show:</p><p class="out" id="cPrev"></p></div><button type="button" class="btn pri" data-call="send">Send to ${c.name}</button></div>`,
    null,
    null,
    ev => {
      oppInput(ev && ev.target ? ev.target.id : ""); // someone resists: their roll sets the Difficulty (opposed.js)
      callPreview();
    }
  );
  $("#dlgCancel").textContent = "Close";
  dlg.callFor = c.id;
  dlg.oppAt = {diff: "cDiff", who: c, side: "crew"};
  if (L.attr) {
    $("#cWhat").value = L.what || "";
    $("#cAttr").value = L.attr;
    $("#cDept").value = L.dept;
    $("#cDiff").value = L.diff;
    $("#cFocus").value = L.focus || "";
  }
  callPreview();
  if ($("#cShip")) {
    const fillShip = () => {
      const sh = state.chars.find(x => x.id === $("#cShip").value);
      $("#cShipPick").hidden = !sh;
      if (!sh) return;
      if (!$("#cSys").options.length) {
        $("#cSys").innerHTML = Object.keys(sh.systems || {})
          .map(k => {
            const d = sysDamage(sh, k);
            return html`<option value="${k}">${cap(k)} ${sh.systems[k]}${d.destroyed ? ", destroyed" : d.n ? ", " + (d.n === 1 ? "1 breach" : d.n + " breaches") : ""}</option>`;
          })
          .join("");
        $("#cSDept").innerHTML = DEPT.map(k => html`<option value="${k}">${cap(k)} ${(sh.departments || {})[k] ?? 0}</option>`).join("");
      }
    };
    $("#cShip").onchange = () => {
      $("#cSys").innerHTML = "";
      fillShip();
      callPreview();
    };
    if (L.ship && all.some(x => x.id === L.ship)) {
      $("#cShip").value = L.ship;
      fillShip();
      $("#cSys").value = L.sys;
      $("#cSDept").value = L.sdept;
      callPreview();
    }
  }
}
onDlg("qr", q => {
  if (!$("#cAttr")) return;
  const r = QUICK_ROLLS[+q.dataset.qr];
  $("#cAttr").value = r[1];
  $("#cDept").value = r[2];
  if (r[3]) $("#cDiff").value = r[3];
  if (!$("#cWhat").value || QUICK_ROLLS.some(x => x[0] === $("#cWhat").value)) $("#cWhat").value = r[0]; // the player sees what the roll is for
  document.querySelectorAll("#dlgBody [data-qr]").forEach(x => {
    x.classList.toggle("on", x === q);
    x.setAttribute("aria-pressed", x === q);
  });
  callPreview();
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
  const dm = callShipDmg();
  if (dm && (dm.destroyed || dm.critical)) {
    m.textContent = $("#cShipStop").textContent;
    m.className = "alert";
    return;
  }
  const ct = callTal();
  if (!ct.ok || ct.spend > state.threat) {
    m.textContent = "Not enough Threat for " + ct.names.join(" and ") + ": it costs " + ct.spend + ", the pool has " + state.threat + ".";
    m.className = "alert";
    return;
  }
  const what = $("#cWhat").value.trim().slice(0, 120),
    diff = Math.min(9, callDiff()),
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
        sdept,
        reroute: rerouteBonus(sh, sys), // Reroute Power (Core p. 185): the phone counts the ship's die as a 1, complications double; not for small craft (p. 232, R96)
        suite: sensorSuites(sh, sys), // Advanced Sensor Suites (Core p. 219): the phone rolls a second ship die
        proto: protoAssist(sh), // Experimental Vessel (p. 216): the ship's die has complication range +2
        hires: hasTalent(sh, "High-Resolution Sensors") // Core p. 223: the phone offers its bonus Momentum (talentfx.js)
      }
    : null;
  lastCall[c.id] = {what, attr, dept, diff: clamp(num("cDiff", 1), 0, 9), focus, ship: sh ? sh.id : "", sys, sdept};
  b.disabled = true;
  const callId = uid(),
    o = oppInfo(), // someone resists: the phone names them, and its result says whether they won (opposed.js)
    res = o ? {name: o.name, side: o.side, set: o.set, tie: !!o.tie} : null,
    tw = sceneTraitWhy("#cTraits select"), // the phone sees which traits changed the Difficulty (they're on its screen anyway)
    callPush = {kind: "call", callId, attr, dept, diff, focus, what: (what + (tw ? (what ? " " : "") + "(" + tw + ")" : "")).slice(0, 160), assist, res},
    sent = await pushTo(c, callPush);
  b.disabled = false;
  if (sent) askSave(c, "call", callId, callPush);
  if (sent && ct.names.length) {
    // the talents' cost is paid now; the line is the GM's only (it names the NPC)
    const notes = ct.pays.map(p => payThreat(p.h, p.pay.personal + (p.pay.link || 0) + p.pay.pool + p.pay.add, !!p.h.ally).note || "").join("");
    threatSpent(ct.pays.reduce((n, p) => n + paySpent(p.pay), 0)); // The Will of the Prophets (play.js)
    const paid = ct.pays.map(p => p.h.name + ": " + payWords(p.pay)).join("; ");
    addLog(c.name + "'s roll: " + ct.names.join(", ") + " (+" + ct.diff + " Difficulty" + (paid ? "; Threat " + paid : "") + ")." + notes, c.sceneId, "", {gm: true});
    save();
    pools();
  }
  if (sent && assist && assist.reroute) {
    // the rerouted power goes with this roll (p. 185), as it does in the GM's roller and ship fire
    rerouteUse(sh, sys);
    addLog(sh.name + ": the power rerouted to " + cap(sys) + " goes with " + c.name + "'s roll: the ship's die counts as a 1, each complication as two.", c.sceneId);
    save();
    renderRoster();
  }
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
      (res ? ", " + res.name + " resisting" : "") +
      ".",
    c.sceneId
  );
  closeDlg();
});

// let the player choose how to take a hit
function hitOptions(c, sev) {
  if (uncontrolled(c)) return {avoid: "", note: "Nobody is playing you this scene, so you cannot avoid it."}; // Core p. 145
  if (c.stress >= c.stressMax) return {avoid: "", note: "You are Fatigued, so you cannot avoid it" + (karagiteOk(c, state.missionNo || 1) ? " with Stress." : "."), extra: hitAwards(c, sev, Infinity)};
  // Familiar with Suffering (Species p. 95) cuts the Stress to 1 once a scene (rules.js stressTaken); Intense Defiance's
  // Threat choice is on the GM screen
  const n = stressTaken(c, sev, {sceneId: c.sceneId, species: speciesName(c)}).n;
  // the phone shows these as the same pills as the GM screen (Trek words, owner 12-11): Evade, then what it costs
  return {
    avoid: c.stress + n <= c.stressMax ? "Evade: take " + n + " Stress" : "Evade: fill your Stress track",
    avoidD: c.stress + n <= c.stressMax ? "Avoid Injury: Stress from " + c.stress + " to " + (c.stress + n) + " of " + c.stressMax + "." : "Avoid Injury, and take a complication.",
    note: "",
    extra: hitAwards(c, sev, n)
  };
}
// the awards that help against an Injury, on the phone too: the Decoration of Gallantry halves the Severity, the Karagite Order avoids it
// for free, Fatigued or not (Core pp. 173 and 174)
function hitAwards(c, sev, n) {
  const h = Math.ceil(sev / 2),
    m = c.stress < c.stressMax && awLeft(c, AW.deco) ? stressTaken(c, h, {sceneId: c.sceneId, species: speciesName(c)}).n : Infinity;
  return [
    m < n ? ["half", c.stress + m <= c.stressMax ? "Evade: take " + m + " Stress" : "Evade: fill your Stress track", AW.deco + ", once a mission: Severity " + h + "."] : null,
    karagiteOk(c, state.missionNo || 1) ? ["kara", "Evade for free", "Karagite Order of Heroism, once a mission. No Stress."] : null
  ].filter(Boolean);
}
async function askHit(c, h) {
  const hid = uid(),
    o = hitOptions(c, h.sev),
    from = hitReq.from;
  const push = {
      kind: "hit",
      hid,
      sev: h.sev,
      type: h.type,
      name: h.name,
      from,
      avoid: o.avoid,
      avoidD: o.avoidD || "",
      extra: o.extra || [],
      note: o.note,
      take: "Take the hit",
      takeD: (h.name ? h.name + " (" + h.type + "). " : h.type + " Injury. ") + (h.type === "Deadly" ? "You're Defeated and dying: you die at the end of the scene without medical attention." : "You're Defeated.")
    },
    sent = await pushTo(c, push);
  const out = $("#hOut");
  if (!sent) {
    if (out) out.textContent = "Nobody has " + c.name + " open on a phone. Choose here instead.";
    return;
  }
  hitReq.ask = {hid, charId: c.id, h: Object.assign({}, h), from};
  askSave(c, "hit", hid, push, {h: Object.assign({}, h), from});
  if (out) out.textContent = "Sent to " + c.name + "'s phone. Wait, or choose here.";
}
function hitAskClear(c) {
  const kept = (state.asks || []).find(x => x.kind === "hit" && x.charId === c.id),
    hid = (hitReq.ask && hitReq.ask.charId === c.id && hitReq.ask.hid) || (kept && kept.id);
  if (hid) pushTo(c, {kind: "hitdone", hid});
  if (hitReq.ask && hitReq.ask.charId === c.id) hitReq.ask = null;
  askDrop("hit", "", c.id);
}
function playerHitAnswer(a, c) {
  // the hit may have been sent before this page reloaded: then it is only in state.asks
  const kept = (state.asks || []).find(x => x.kind === "hit" && x.id === a.hid),
    pend = hitReq.ask && hitReq.ask.hid === a.hid ? hitReq.ask : kept && {hid: kept.id, charId: kept.charId, h: kept.h, from: kept.from};
  if (!pend || !c || c.id !== pend.charId) return;
  hitReq.ask = null;
  askDrop("hit", pend.hid);
  hitReq.from = pend.from;
  const o = hitOptions(c, pend.h.sev);
  applyHit(c, pend.h, a.choice === "avoid" && o.avoid ? "avoid" : list(o.extra).some(x => x[0] === a.choice) ? a.choice : "take");
}
function notifyHit(c, h, a) {
  const who = hitReq.from ? hitReq.from + ". " : "You were hit. ";
  notifyChar(
    c,
    who +
      (a === "avoid"
        ? "Severity " + h.sev + ": you marked Stress and are at " + c.stress + " of " + c.stressMax + "."
        : a === "safe"
          ? "Severity " + h.sev + ": it didn't Injure you."
          : "You took " + (h.name || h.type + " injury") + " (" + h.type + " " + h.sev + ") and are " + (isDying(c) ? "Defeated and dying." : "Defeated.")),
    true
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
    text: "Your pool. It grows when players take risks or add Threat to pay for something. You spend it to make trouble.",
    tables: ["spending-threat", "narrative-threat"]
  }
};
// talents in this scene that change a spend's price (talentfx.js TALENT_MOMENTS): Constantly Watching and Paranoia when an
// NPC goes first, Gut Feeling for reinforcements and a Reversal, the free Keep the Initiative talents
function spendTalentNote(row) {
  const crew = state.chars.filter(x => x.sceneId === cur().id && isCrew(x)),
    m = /acts first/i.test(row) ? "first" : /reinforcement|reversal/i.test(row) ? "reinf" : /keep the initiative/i.test(row) ? "keep" : "";
  if (m === "reinf") return gutWho() ? momentLines(talentMoment([gutWho()], m, speciesName, cur().round)).join(" ") : ""; // wherever they are
  return m ? momentLines(talentMoment(crew, m, speciesName, cur().round)).join(" ") : "";
}
function spendDlg(k) {
  const P = POOL[k],
    have = k === "m" ? state.momentum : state.threat;
  let h = html`<p>${raw(P.text)}</p><p class="out">You have ${have}.</p>`;
  if (k === "t") {
    // starting Threat, 2 per player character present (Core p. 264): one tap at the start of an adventure
    const here = state.chars.filter(c => c.kind === "pc" && c.sceneId === cur().id).length,
      pcs = here || state.chars.filter(c => c.kind === "pc").length,
      n = startingThreat(pcs);
    h += html`<div class="spRow"><div><b>Starting Threat</b> <span class="sub">2 per player character</span><br><span class="sub">
      For the start of an adventure. ${pcs ? html`${pcs} player ${pcs === 1 ? "character" : "characters"}: ${n} Threat. ` : "Add the player characters first. "}Use more for high stakes, less for a quiet story.</span></div>
      <button type="button" class="btn" data-tstart="${n}"${pcs ? "" : raw(" disabled")}>Set Threat to ${n}</button></div>`;
    // the environment's turn (Core p. 328; council M8): a scene that worsens by itself, like a burning building, adds
    // Threat every round, on a turn of its own within the normal order: the turn bar's button (play.js envTurnBtn)
    const ev = +cur().envT || 0;
    h += html`<div class="spRow"><div><b>The environment's turn</b> <span class="sub">this scene, each round</span><br><span class="sub">
      For a scene that worsens by itself, like a burning building. It takes a turn of its own each round (p. 328): a button on the turn bar adds its Threat when you choose.</span></div>
      <span><label class="sr" for="envT">Threat each round</label><select id="envT">${[0, 1, 2, 3].map(v => html`<option value="${v}"${v === ev ? " selected" : ""}>${v ? "+" + v + " a round" : "None"}</option>`)}</select></span></div>`;
  }
  for (const id of P.tables) {
    const e = byId[id];
    if (!e || !e.table) continue;
    h += html`<h3 class="rgroup" style="padding-left:0">${e.title}</h3>
      <div class="spList">`;
    for (const r of e.table.rows) {
      const n = /^\d+$/.test(String(r[1]).split(/\s/)[0]) && !/,|\bor\b/.test(r[1]) ? parseInt(r[1], 10) : 0,
        pick = /,|\bor\b/.test(r[1]) ? (String(r[1]).match(/\d+/g) || []).map(Number) : []; // "1 or 2" (Disarm), "1, 2, 3" (Buy d20s)
      const tn = spendTalentNote(r[0]),
        // "each" or "per" (a count the GM sets): "per PC present" (Reversal, p. 328) starts at the player characters in this
        // scene, "per PC in the larger part" (Divide the group) at the larger half of them, anything else ("per trait") at 1
        multi = /each|\bper\b/i.test(r[1]),
        pcsHere = state.chars.filter(c => c.kind === "pc" && c.sceneId === cur().id).length,
        per = /per PC present/i.test(r[1]) ? clamp(pcsHere, 1, 9) : /larger part/i.test(r[1]) ? clamp(Math.ceil(pcsHere / 2), 1, 9) : 1,
        // a Reversal is once per adventure (Core p. 328): used, its button is off until the mission ends
        usedRev = /^reversal$/i.test(r[0]) && !!state.reversalUsed;
      h += html`<div class="spRow"><div><b>${r[0]}</b> <span class="sub">${r[1]}</span><br><span class="sub">${r[2] || ""}</span>${/ hazard$/i.test(r[0]) ? html` <button type="button" class="lnk" data-hzc="1">What it costs</button>` : ""}${tn ? html`<br><span class="sub">${tn}</span>` : ""}</div>
        ${n ? html`${multi ? html`<span class="spEachW"><label class="sr" for="spE${id}${r[0].length}">How many</label><input class="spEach" id="spE${id}${r[0].length}" type="number" inputmode="numeric" min="1" max="9" value="${per}" aria-label="How many"> ` : html`<span>`}<button type="button" class="btn" data-sp="${n}" data-what="${r[0]}"${n > have || usedRev ? " disabled" : ""}>${usedRev ? "Used this adventure" : html`Spend ${n}${multi ? " each" : ""}`}</button></span>` : pick.length ? html`<span><select class="spAmt" aria-label="How much">${pick.map(v => html`<option${v > have ? " disabled" : ""}>${raw(v)}</option>`)}</select> <button type="button" class="btn" data-sp="pick" data-what="${r[0]}"${pick[0] > have ? " disabled" : ""}>Spend</button></span>` : html`<span></span>`}</div>`;
    }
    h += "</div>";
  }
  h += html`<div class="addRow"><label for="spN">Other amount</label>
    <input id="spN" type="number" inputmode="numeric" min="1" max="${Math.max(1, have)}" value="1">
    <button type="button" class="btn" data-sp="custom">Spend</button></div><p id="spMsg" class="sub" aria-live="polite"></p>`;
  // one citation, at the foot (DESIGN.md rule 4)
  const pgs = [...new Set([k === "t" ? 264 : 0, ...P.tables.map(id => byId[id] && byId[id].page).filter(Boolean)].filter(Boolean))].sort((a, b) => a - b);
  if (pgs.length) h += html`<p class="cite">Rules: Core ${pgs.length > 1 ? "pp. " + pgs.slice(0, -1).join(", ") + " and " + pgs[pgs.length - 1] : "p. " + pgs[0]}.</p>`;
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
  else {
    state.threat -= n;
    threatSpent(n); // The Will of the Prophets (play.js)
  }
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
  // a Reversal ends the scene at once, unresolved, and only once per adventure (Core p. 328): End this scene opens next
  if (k === "t" && /^reversal$/i.test(b.dataset.what || "")) {
    state.reversalUsed = true;
    save();
    closeDlg();
    return endSceneDlg();
  }
  // a complication bought with Threat (Core p. 326) is a trait: name it now, so the Threat and the trait aren't two jobs
  if (k === "t" && /^create a complication$/i.test(b.dataset.what || "")) {
    return threatCompDlg();
  }
  spendDlg(k);
  $("#spMsg").textContent = "Spent " + n + ". Logged in the scene.";
});
// a hazard's Threat is worked out from its severity, area and options (Core p. 328)
onDlg("hzc", () => {
  openDlg("Hazard costs", tableRuleHtml("hazard-costs"), null, null, null);
  $("#dlgCancel").textContent = "Close";
});
function tableRuleHtml(id) {
  const e = byId[id];
  return html`<p>${e.summary}</p><p class="sub">${e.explain}</p>${raw(tableHtml(e.table))}<p class="sub">${e.example}</p><div class="addRow"><label for="hzN">Threat it costs</label><input id="hzN" type="number" inputmode="numeric" min="1" max="99" value="2"><button type="button" class="btn pri" data-hzgo="1">Spend</button></div><p id="hzMsg" class="sub" aria-live="polite"></p><p class="cite">Rules: Core p. ${String(e.page)}.</p>`;
}
onDlg("hzgo", () => {
  const n = clamp(num("hzN", 2), 1, 99);
  if (n > state.threat) return void ($("#hzMsg").textContent = "Not enough Threat: the pool has " + state.threat + ".");
  state.threat -= n;
  threatSpent(n);
  addLog("Spent " + n + " Threat: a hazard.", cur().id);
  save();
  pools();
  $("#hzMsg").textContent = "Spent " + n + ". The pool has " + state.threat + ".";
});
function threatCompDlg() {
  openDlg(
    "Name the complication",
    html`<p class="sub">2 Threat spent. The complication becomes a trait in ${sceneLabel(cur(), state.active)}.</p>
      <label for="tcName">The problem</label><input id="tcName" type="text" maxlength="60" placeholder="Coolant leak">
      <div class="trkBtns"><button type="button" class="btn pri" data-tc="add">Add trait</button></div>`
  );
  $("#dlgCancel").textContent = "Skip";
  setTimeout(() => $("#tcName").focus(), 0);
}
onDlg("tc", () => {
  const v = $("#tcName").value.trim();
  if (!v) return $("#tcName").focus();
  cur().traits.push({id: uid(), name: v.slice(0, 60), potency: 1});
  addLog("Complication from Threat: " + v.slice(0, 60) + " (trait).", cur().id);
  save();
  closeDlg();
  renderScene();
});
// the environment's Threat each round for this scene
document.addEventListener("change", e => {
  if (!e.target || e.target.id !== "envT") return;
  const sc = cur(),
    v = clamp(+e.target.value || 0, 0, 3);
  if ((+sc.envT || 0) === v) return;
  sc.envT = v;
  addLog(v ? "The environment takes a turn each round in this scene: +" + v + " Threat a round (Core p. 328)." : "The environment no longer adds Threat each round.", sc.id, "", {gm: true});
  save();
  renderInit();
});
onDlg("tstart", b => {
  const n = +b.dataset.tstart || 0;
  state.threat = n;
  addLog("Threat set to " + n + " for the start of the adventure (2 per player character).", cur().id);
  save();
  pools();
  spendDlg("t");
  $("#spMsg").textContent = "Threat is now " + n + ".";
});
$("#mInfo").onclick = () => spendDlg("m");
$("#tInfo").onclick = () => spendDlg("t");
