// ---- starship combat: firing a ship's weapons (Core pp. 226 to 229 and 302 to 307), weapon building, Persistent damage
// Quality notes come from the shared glossary (terms.js, QUALITY).
// weapon tables, buildWeapon, refitWeapon, wType, hasQ, fireQuals and the spend maths are in rules.js
function qualityNotes(qs) {
  const seen = [...new Set(qs.flatMap(qName))].filter(n => QUALITY[n]);
  return seen.length ? html`${seen.map(n => html`<li><b>${n}</b>: ${QUALITY[n]}</li>`)}` : "";
}
const shipWeapons = c => list(c && c.weapons).filter(w => /energy|torpedo/i.test(wType(w)));
const charById = id => state.chars.find(x => x.id === id);

// ---- the Fire dialog: weapon, target, options, then the roller here or the shooter's phone (Core pp. 306 and 307)
function fireDlg(c) {
  panelPart("ship");
  dlg.fire = {shipId: c.id};
  const ws = shipWeapons(c),
    here = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && !x.defeated),
    // a cloaked ship is a target only for a ship that has found it, or has Anti-Cloak Sensors (Core pp. 220, 304, 367)
    targets = here.filter(x => canTarget(c, x));
  // cloaked, a ship can't attack at all, ramming included (p. 220; a ram is an attack, p. 302)
  if (c.cloaked) {
    openDlg("Fire: " + c.name, html`<p>${c.name} is cloaked, so it can't attack (Core p. 220). Decloak first: a minor action at Tactical.</p><div class="trkBtns"><button type="button" class="btn pri" data-tostn="${c.id}">Open Stations</button></div>`, null, null, null);
    $("#dlgCancel").textContent = "Close";
    return;
  }
  if (!ws.length) {
    openDlg(
      "Fire: " + c.name,
      html`<p>${c.name} has no weapons to fire.${/phaser|torpedo|disruptor|cannon|beam/i.test(c.notes || "") ? " Weapons written in its notes don't count." : ""}</p>
        <div class="trkBtns"><button type="button" class="btn pri" data-f="edit">Add weapons</button></div>`,
      null,
      null,
      null
    );
    $("#dlgCancel").textContent = "Close";
    return;
  }
  if (!targets.length) {
    openDlg(
      "Fire: " + c.name,
      here.length
        ? html`<p>The ships here are cloaked and ${c.name} hasn't found them. Reveal (Sensors, in Stations) finds one; then it may attack it, 2 harder.</p>`
        : "<p>Put a target ship in this scene first.</p>",
      null,
      null,
      null
    );
    $("#dlgCancel").textContent = "Close";
    return;
  }
  targets.sort((a, b) => (a.side === c.side) - (b.side === c.side));
  const crewOf = ship => state.chars.filter(x => x.sceneId === ship.sceneId && isCrew(x) && !x.defeated);
  const chk = (id, label) => html`<label class="chk"><input id="${id}" type="checkbox"> ${label}</label>`;
  const wOpt = (w, i) =>
    html`<option value="${i}">${w.name} (${[w.damage ? "damage " + w.damage : "", w.range].filter(Boolean).join(", ")})</option>`;
  openDlg(
    "Fire: " + c.name,
    html`<label for="fW">Weapon</label><select id="fW">${ws.map(wOpt)}<option value="ram">Ram: collision damage (Core p. 302)</option></select>
      <div id="fRamW" hidden>${field("fZones", "Zones it moved this turn before the collision", 0, 0, 9)}</div>
      <div id="fTManW" hidden>${chk("fTMan", "Tactical Maneuvers: +1 damage from the positioning trait, once per trait (unticked, take +1 Resistance while it stands)")}</div>
      <div id="fHiewW" hidden>${chk("fHiew", "Reserve Power is rerouted to Weapons: +2 damage (High-Intensity Energy Weapons)")}</div>
      <label for="fT">Target</label><select id="fT">
      ${targets.map(x => html`<option value="${x.id}">${x.name}${x.side === c.side ? " (same side)" : ""}${x.cloaked ? ", cloaked" + (cloakMod(c, x) ? ": +" + cloakMod(c, x) + " Difficulty" : "") : ""}</option>`)}</select>
      ${c.side === "gm" ? "" : html`<label for="fBy">Who fires, at tactical</label><select id="fBy">${crewOf(c).map(x => html`<option value="${x.id}">${x.name}</option>`)}${autoShip(c) ? html`<option value="${c.id}">The ship, by itself (adds 1 Threat)</option>` : ""}<option value="">Someone not in the roster</option></select>`}
      <div id="fAoS"><label for="fAoSel">Area or Spread, chosen before rolling</label><select id="fAoSel"><option>Area</option>
      <option>Spread</option></select></div>
      <div id="fSalvoW">${chk("fSalvo", "Fire a salvo: 3 Threat instead of 1, +1 damage, and Area or Spread")}</div>
      ${chk("fOpp", "Opposed: the target is taking Evasive Action or using Defensive Fire")}
      <div id="fOppBox"><label for="fOK">How the target resists</label><select id="fOK">
      <option value="evasive">Evasive Action: Daring + Conn, ship's Structure + Conn</option>
      <option value="dfire">Defensive Fire: Daring + Security, ship's Weapons + Security</option></select>
      <div id="fOWrow"><label for="fOW">Who rolls for the target</label><div class="addRow"><select id="fOW"></select>
      <button type="button" class="btn" data-f="oppcall">Send to their phone</button></div></div>
      <div class="two"><span>${field("fOS", "Target's successes (this sets the Difficulty)", 1, 0, 12)}</span><span><label>&nbsp;</label>
      <button type="button" class="btn" data-f="defroll" id="fDefRoll" style="width:100%">Roll for the target</button></span></div>
      <p class="sub" id="fOR" aria-live="polite"></p></div>
      <details id="fMore"><summary>Calibrate, this ship's evasive action, modulated shields, targeting</summary>
      ${chk("fCal", "Calibrate Weapons was used this turn: +1 damage")}
      ${chk("fEva", "This ship is taking Evasive Action: +1 Difficulty")}
      ${chk("fMod", "The target modulated its shields: +2 Resistance")}
      <label for="fSys">System hit</label><select id="fSys"><option value="">Roll for it</option>
      ${SYS.map(k => html`<option value="${k}">${cap(k)} (Targeting Solution)</option>`)}</select></details>
      <label class="chk" id="fTnW" hidden><input id="fTn" type="checkbox"> <span id="fTnL"></span></label>
      <div id="fPSW" hidden><label for="fPS">Piercing Salvo (Core p. 162): the torpedo gains Piercing for 2 Momentum. It's Immediate, so they may add Threat instead (p. 264)</label><select id="fPS"><option value="">Not used</option><option value="2">2 Momentum</option><option value="1">1 Momentum, and add 1 Threat</option><option value="0">Add 2 Threat</option></select></div>
      <div id="fWeakW" hidden><label for="fWeak">The target was scanned for weakness</label><select id="fWeak"><option value="dmg">+2 damage</option><option value="pierce">Piercing</option></select></div>
      <ul class="fQ" id="fQ"></ul><p class="out" id="fSum"></p><div class="trkBtns"><p class="sub btnWhy" id="fWarn" aria-live="polite"></p><button type="button" class="btn" id="fArm" data-tostn="${c.id}" hidden>Arm them in Stations</button>
      ${c.side === "gm" ? html`<button type="button" class="btn pri" data-f="now">Roll now</button><button type="button" class="btn" data-f="go">Set up the roll first</button>` : html`<button type="button" class="btn pri" data-f="go">Continue to the roll</button>`}
      <button type="button" class="btn" data-f="phone" id="fPhone" hidden>Send to their phone</button></div>`,
    null,
    null,
    fireInput
  );
  $("#dlgCancel").textContent = "Cancel";
  if (rerouteBonus(c, "weapons") && $("#fHiew")) $("#fHiew").checked = true; // the power is there (Core p. 185)
}
// Piercing Salvo (Core p. 162): 2, Immediate, paid as the torpedo is fired; the player adds Threat for what they don't pay in Momentum (p. 264)
function psPay(f) {
  if (!f || f.psM < 0 || !f.psBy) return;
  const m = Math.min(f.psM, state.momentum),
    t = 2 - m;
  state.momentum -= m;
  state.threat += t;
  if (t) citeDue(charById(f.psBy.id)); // awards.js
  addLog(f.psBy.name + "'s Piercing Salvo: the torpedo gains Piercing (" + [m ? m + " Momentum" : "", t ? t + " Threat added" : ""].filter(Boolean).join(", ") + ").", f.c.sceneId);
  save();
  pools();
}
// Ram (Core pp. 302 and 309): collision damage is Scale plus half the zones moved first; Devastating and Piercing, and
// Intense for the rammer. The target's collision damage comes back at the rammer if it hits.
const ramWeapon = (c, zones) => ({
  name: "Ram",
  type: "Ram",
  range: "Close",
  damage: (c.scale || 1) + Math.ceil(zones / 2), // half the zones moved, rounded up (Core p. 309)
  qualities: "Intense, Devastating, Piercing"
});
function fireNow() {
  const c = charById(dlg.fire.shipId),
    ram = $("#fW").value === "ram",
    zones = ram ? Math.max(0, num("fZones", 0)) : 0,
    w = ram ? ramWeapon(c, zones) : shipWeapons(c)[+$("#fW").value] || {},
    T = charById($("#fT").value);
  const torp = /torpedo/i.test(wType(w)),
    wq = wQual(w),
    cumb = hasQ(wq, "Cumbersome");
  const salvo = torp && !cumb && $("#fSalvo").checked,
    aos = wq.some(q => /^area or spread$/i.test(q)) || salvo;
  const qs0 = fireQuals(w, salvo, $("#fAoSel").value),
    opp = $("#fOpp").checked,
    npc = c.side === "gm";
  // starship talents that change attacks (Core pp. 218 to 225)
  const fts = hasTalent(c, "Fast Targeting Systems"),
    hiew = !ram && !torp && /energy/i.test(wType(w)) && hasTalent(c, "High-Intensity Energy Weapons"),
    // the +1 damage is part of the salvo benefit: the Jem'Hadar Battlecruiser's printed torpedoes don't have it (p. 367; R161)
    rftl = salvo && hasTalent(c, "Rapid-Fire Torpedo Launcher"),
    pds = !!T && torp && hasTalent(T, "Point Defense System") && !((T.breaches || {}).weapons > 0),
    asm = !!T && hasTalent(T, "Adaptive Shield Modulator");
  // a full-size ship attacking a small craft: +1 Difficulty (Core p. 233)
  // Attack Pattern on the target (Core p. 302): attacks on it are 1 easier. Scan for Weakness (p. 304): +2 damage or Piercing
  // Attack Run (p. 158): the target's helm flew its Attack Pattern without making it easier to hit
  const tPat = !!T && list(T.conds).includes("pattern"),
    aRun = tPat && hasTalent(condBy(T, "pattern"), "Attack Run"),
    pat = tPat && !aRun,
    weak = !!T && list(T.conds).includes("weak") ? $("#fWeak").value : "",
    psBy = torp && !npc && $("#fBy") ? charById($("#fBy").value) : null,
    psOk = !!psBy && hasTalent(psBy, "Piercing Salvo"), // Piercing Salvo (Core p. 162), the one who fires
    psM = psOk && $("#fPS").value !== "" ? +$("#fPS").value : -1, // Momentum paid, the rest of 2 as Threat; -1 = not used
    qs = (weak === "pierce" || psM >= 0) && !hasQ(qs0, "Piercing") ? qs0.concat("Piercing") : qs0;
  // who fires, at tactical: a Chief Tactical Officer pays 1 a point of extra damage (Core p. 137); Calibrated Munitions
  // (TM p. 12) and Measured Strike (c24 p. 22) are theirs
  const firer = !npc && $("#fBy") ? charById($("#fBy").value) : null,
    cto = !!firer && !ram && roleIs(firer, "Chief Tactical Officer"),
    munitions = !!firer && !ram && hasTalent(firer, "Calibrated Munitions"),
    // Tactical Maneuvers (24th Century Campaign Guide p. 22): with a positioning trait, once per trait (ruling R119). It's the
    // ship's next attack, whoever fires
    tman = !npc && !ram && state.chars.some(x => x.sceneId === c.sceneId && isCrew(x) && !isShip(x) && hasTalent(x, "Tactical Maneuvers")),
    // Independent Weapon Power (TM p. 15): an energy weapon ignores one breach on Weapons when it fires
    iwp = !ram && !torp && /energy/i.test(wType(w)) && hasTalent(c, "Independent Weapon Power");
  const sc = !!T && isSmallCraft(T) && !isSmallCraft(c),
    bw = sysDamage(c, ram ? "engines" : "weapons", iwp ? 1 : 0);
  // Thread the Needle (Core p. 159): a pilot on the target ship who used Impulse or Warp makes attacks from a larger ship
  // 1 harder, 2 if the attacker's Scale is double or more
  const tnBy = T && T.side !== "gm" && c.side === "gm" && (c.scale || 1) > (T.scale || 1) ? state.chars.find(x => x.sceneId === T.sceneId && isCrew(x) && !isShip(x) && hasTalent(x, "Thread the Needle")) : null,
    tn = tnBy ? ((c.scale || 1) >= 2 * (T.scale || 1) ? 2 : 1) : 0,
    tnOn = tn && $("#fTn").checked ? tn : 0;
  // this ship's own Evasive Action: +1, but not with Precise Evasion (p. 158). Its Attack Pattern: the helm assists (p. 302).
  // The target's Evasive Action with Glancing Impact (p. 158): +2 Resistance against a hit.
  // an NPC ship's own effects from an earlier round end as this, its next turn, starts (stations.js condsTurnStart)
  const own = k => list(c.conds).includes(k) && !(npc && !(c.condBy || {})[k] && condOld(c, k)),
    ownEva = own("evasive"),
    prec = ownEva && hasTalent(condBy(c, "evasive"), "Precise Evasion"),
    helm = own("pattern") ? condBy(c, "pattern") || (npc ? c : null) : null,
    glance = !!T && glanceOn(T, hasTalent(condBy(T, "evasive"), "Glancing Impact"));
  // a cloaked target: +2 for the ship that found it with Reveal, until it moves (Core p. 304); +1 with Anti-Cloak Sensors
  // (p. 367), never both (rules.js cloakMod)
  const mods = (cumb ? 1 : 0) + cloakMod(c, T) + ($("#fEva").checked && !prec ? 1 : 0) + (pds ? 1 : 0) + (sc ? 1 : 0) + tnOn - (pat ? 1 : 0),
    base = opp ? Math.max(0, num("fOS", 1)) : torp ? 3 : 2;
  return {
    c,
    w,
    T,
    torp,
    cumb,
    salvo,
    psOk,
    psM,
    psBy,
    aos,
    qs,
    opp,
    npc,
    diff: base + mods,
    base,
    mods,
    pat,
    aRun,
    prec,
    helm,
    glance,
    weak,
    sc,
    bw,
    tnBy,
    tn,
    tnOn,
    dmg: (+w.damage || 0) + (salvo ? 1 : 0) + (ram ? 0 : calibrateDmg($("#fCal").checked, munitions, wq)) + (rftl ? 1 : 0) + (hiew && $("#fHiew").checked ? 2 : 0) + (weak === "dmg" ? 2 : 0) + (tman && $("#fTMan").checked ? 1 : 0),
    firer,
    cto,
    munitions,
    tman,
    iwp,
    fts,
    hiew,
    rftl,
    pds,
    asm,
    threat: torp ? (salvo ? 3 : 1) : 0,
    ram,
    zones,
    back: ram && T ? (T.scale || 1) + Math.ceil(zones / 2) : 0
  };
}
const shotOf = f => ({
  shipId: f.c.id,
  targetId: f.T.id,
  weapon: f.w,
  side: f.c.side,
  qs: f.qs,
  firer: f.firer ? f.firer.id : "",
  cto: f.cto,
  iwp: f.iwp,
  salvo: f.salvo,
  dmg: f.dmg,
  weak: f.weak,
  threat: f.threat,
  sys: $("#fSys").value,
  res: ($("#fMod").checked ? modShieldRes(f.T, condBy(f.T, "mod")) : 0) + (f.glance ? 2 : 0),
  opp: f.opp ? $("#fOK").value : "",
  torp: f.torp,
  ram: f.ram,
  back: f.back
});
function fireInput() {
  if (!dlg.fire || !$("#fW")) return;
  // a new target taking Evasive Action or Defensive Fire (Stations): the attack is opposed that way, rolled by whoever took it
  const T0 = charById($("#fT").value);
  if (T0 && dlg.fire.lastO !== T0.id) {
    dlg.fire.lastO = T0.id;
    const ok = ["evasive", "dfire"].find(k => list(T0.conds).includes(k));
    $("#fOpp").checked = !!ok; // the last target's doesn't carry over
    if (ok) {
      $("#fOK").value = ok;
      dlg.fire.oppBy = (condBy(T0, ok) || {}).id || "";
    }
  }
  // this ship's own Evasive Action ticks itself once
  if (!dlg.fire.evaSet) {
    dlg.fire.evaSet = true;
    const A0 = charById(dlg.fire.shipId);
    // not an NPC ship's from an earlier round: this shot is its next turn, so that has ended (ruling R38)
    if (A0 && list(A0.conds).includes("evasive") && !(A0.side === "gm" && !(A0.condBy || {}).evasive && condOld(A0, "evasive"))) {
      $("#fEva").checked = true;
      $("#fMore").open = true;
    }
  }
  const f = fireNow(),
    again = f.npc && (f.c.sysUsed || {}).weapons,
    crewT = f.T && f.T.side !== "gm";
  $("#fSalvoW").hidden = !f.torp;
  $("#fTnW").hidden = !f.tnBy;
  $("#fWeakW").hidden = !(f.T && list(f.T.conds).includes("weak"));
  $("#fPSW").hidden = !f.psOk;
  // a new target: its modulated shields tick themselves (Modulate Shields, p. 305)
  if (f.T && dlg.fire.lastT !== f.T.id) {
    dlg.fire.lastT = f.T.id;
    $("#fMod").checked = list(f.T.conds).includes("mod");
    if ($("#fMod").checked) $("#fMore").open = true; // show why the Resistance went up
  }
  if (f.tnBy) $("#fTnL").textContent = f.tnBy.name + " flew " + f.T.name + " with Impulse or Warp since their last turn (Thread the Needle): +" + f.tn + " Difficulty";
  $("#fSalvo").disabled = f.cumb;
  if (f.cumb) $("#fSalvo").checked = false;
  $("#fSalvoW").hidden = !f.torp || f.cumb;
  $("#fAoS").hidden = !f.aos;
  $("#fRamW").hidden = !f.ram;
  $("#fHiewW").hidden = !f.hiew;
  $("#fTManW").hidden = !f.tman;
  $("#fOppBox").hidden = !f.opp;
  $("#fDefRoll").hidden = !f.T || (crewT && !autoShip(f.T));
  $("#fDefRoll").textContent = crewT ? "The ship rolls by itself (adds 1 Threat)" : "Roll for the target";
  $("#fOWrow").hidden = !f.opp || !crewT || !local;
  if (f.opp && crewT && local) {
    const keep = $("#fOW").value || dlg.fire.oppBy,
      crew = state.chars.filter(x => x.sceneId === f.T.sceneId && isCrew(x) && !x.defeated);
    $("#fOW").innerHTML = html`${crew.map(x => html`<option value="${x.id}"${x.id === keep ? " selected" : ""}>${x.name}</option>`)}`;
  }
  if (!$("#fOR").dataset.done)
    $("#fOR").textContent =
      f.opp && crewT
        ? "The player at " +
          ($("#fOK").value === "evasive" ? "the helm" : "tactical") +
          " rolls first" +
          (local ? ": send it to their phone, or" : ";") +
          " type their successes here."
        : "";
  const by = $("#fBy") ? charById($("#fBy").value) : null;
  $("#fPhone").hidden = !local || f.npc || !by || isShip(by);
  if (by) $("#fPhone").textContent = "Send to " + by.name + "'s phone";
  $("#fQ").innerHTML = qualityNotes(f.qs);
  $("#fSum").textContent =
    (f.firer === f.c ? f.c.name + " by itself" : f.npc ? f.c.name + "'s crew" : f.ram ? "Daring + Conn" : "Control + Security") +
    (f.firer === f.c ? ": " + (f.ram ? "Engines + Conn" : "Weapons + Security") + ". Difficulty " : f.ram ? ", assisted by the ship's Engines + Conn. Difficulty " : ", assisted by the ship's Weapons + Security. Difficulty ") +
    f.diff +
    (f.opp
      ? " (the target's " +
        f.base +
        " successes" +
        (f.cumb ? ", +1 Cumbersome" : "") +
        (cloakMod(f.c, f.T) ? ", +" + cloakMod(f.c, f.T) + " cloaked target" : "") +
        ($("#fEva").checked ? (f.prec ? ", no +1 for Evasive Action (Precise Evasion)" : ", +1 Evasive Action") : "") +
        (f.pds ? ", +1 Point Defense" : "") +
        (f.sc ? ", +1 small craft target" : "") +
        (f.tnOn ? ", +" + f.tnOn + " Thread the Needle" : "") +
        (f.pat ? ", -1 Attack Pattern" : f.aRun ? ", no -1 for its Attack Pattern (Attack Run)" : "") +
        ")"
      : " (" +
        (f.ram ? "ram 2" : f.torp ? "torpedo 3" : "energy weapon 2") +
        (f.cumb ? ", +1 Cumbersome" : "") +
        (cloakMod(f.c, f.T) ? ", +" + cloakMod(f.c, f.T) + " cloaked target" : "") +
        ($("#fEva").checked ? (f.prec ? ", no +1 for Evasive Action (Precise Evasion)" : ", +1 Evasive Action") : "") +
        (f.pds ? ", +1 Point Defense" : "") +
        (f.sc ? ", +1 small craft target" : "") +
        (f.tnOn ? ", +" + f.tnOn + " Thread the Needle" : "") +
        (f.pat ? ", -1 Attack Pattern" : f.aRun ? ", no -1 for its Attack Pattern (Attack Run)" : "") +
        ")") +
    ". Damage " +
    f.dmg +
    (f.ram
      ? " if it hits (Scale " +
        f.c.scale +
        " plus half of " +
        f.zones +
        " zones moved), and " +
        f.c.name +
        " takes " +
        f.back +
        " back from " +
        f.T.name +
        "."
      : " if it hits.") +
    (f.threat ? (f.npc ? " Costs " + f.threat + " Threat." : " Adds " + f.threat + " Threat.") : "") +
    (f.helm && f.helm !== f.firer ? (f.helm === f.c ? " Its helm assists too (Attack Pattern): the crew's numbers." : " " + f.helm.name + " assists too from the helm (Attack Pattern): Control + Conn.") : "") +
    (f.glance ? " " + f.T.name + "'s pilot has Glancing Impact and took Evasive Action: +2 Resistance against this hit." : "") +
    (again ? " Weapons already assisted a task this round: 1 more Threat to fire again." : "") +
    (f.fts ? " Fast Targeting Systems: with a Targeting Solution, also re-roll one d20." : "") +
    (f.rftl ? " Rapid-Fire Torpedo Launcher: +1 damage, and Tactical may re-roll one d20." : "") +
    (f.pds ? " " + f.T.name + "'s Point Defense System gives it Cover against torpedoes." : "") +
    ($("#fMod").checked && (f.asm || modShieldRes(f.T, condBy(f.T, "mod")) !== 2)
      ? " Modulated shields: +" + modShieldRes(f.T, condBy(f.T, "mod")) + " Resistance" + (f.asm ? " (Adaptive Shield Modulator +1)" : "") + (hasTalent(condBy(f.T, "mod"), "Tactical Countermeasures") ? " (2, plus " + condBy(f.T, "mod").name + "'s Security for Tactical Countermeasures)" : "") + "."
      : "") +
    (f.cto ? " " + f.firer.name + " is the Chief Tactical Officer: extra damage costs 1 Momentum a point." : "") +
    (f.munitions && hasQ(wQual(f.w), "Calibration") ? " Calibrated Munitions: +1 damage with a Calibration weapon." : "") +
    (f.iwp && (f.c.breaches || {}).weapons ? " Independent Weapon Power: one Weapons breach is ignored for this shot." : "");
  // Calibrated Munitions (TM p. 12): Calibrate Weapons gives +2 to the one who holds it
  const calL = $("#fCal").closest("label");
  if (calL) calL.lastChild.textContent = " Calibrate Weapons was used this turn: +" + (f.munitions ? "2 damage (Calibrated Munitions)" : "1 damage");
  const warn = [],
    bs = f.ram ? "Engines" : "Weapons";
  if (f.npc && list(f.c.conds).includes("brace")) warn.push("Braced: its next turn has no major action, so it can't fire on that turn.");
  if (f.npc && (f.c.turns || 0) >= f.c.scale) warn.push("It has used all " + f.c.scale + " of its turns this round.");
  if (f.bw.critical) warn.push(f.c.name + " has critical damage and can take no actions.");
  else if (f.bw.destroyed) warn.push(bs + " is destroyed: tasks it assists fail.");
  else if (f.bw.n) warn.push(bs + " has " + (f.bw.n === 1 ? "a breach" : f.bw.n + " breaches") + ": the roll counts +" + f.bw.n + " Difficulty unless you set it to no effect there.");
  if (f.T && f.w.range === "Close") warn.push("Close range only: the target must be in the same zone.");
  // Prepare at Tactical (Core p. 305): weapons attacks need armed weapons; ramming is no weapons attack
  const unarmed = !!f.c.disarmed && !f.ram;
  if (unarmed) warn.push("The weapons aren't armed: take Prepare at Tactical first, in Stations.");
  // set both ways: choosing Ram switches the buttons back on
  document.querySelectorAll('#dlgBody [data-f="go"], #dlgBody [data-f="now"], #dlgBody [data-f="phone"]').forEach(x => (x.disabled = unarmed));
  if (f.opp && f.T) {
    const ds = $("#fOK").value === "evasive" ? "structure" : "weapons",
      dd = sysDamage(f.T, ds);
    if (dd.critical || dd.destroyed)
      warn.push(f.T.name + (dd.critical ? " has critical damage, so it can't oppose: use no opposed roll." : "'s " + cap(ds) + " is destroyed, so that defense fails."));
  }
  $("#fWarn").textContent = warn.join(" ");
  $("#fArm").hidden = !unarmed;
}
onDlg("f", async b => {
  if (!dlg.fire) return;
  if (b.dataset.f === "edit") {
    const c = charById(dlg.fire.shipId);
    dlg.fire = null;
    closeDlg();
    if (c) editShip(c);
    return;
  }
  if (!$("#fW")) return;
  const f = fireNow();
  if (f.c.disarmed && !f.ram && ["go", "now", "phone"].includes(b.dataset.f)) return; // not armed (Core p. 305)
  if (!f.T) return;
  if (b.dataset.f === "defroll") {
    const T = f.T,
      ev2 = $("#fOK").value === "evasive",
      dept = ev2 ? "conn" : "security",
      sys = ev2 ? "structure" : "weapons";
    // a players' ship acting by itself (Core p. 223) rolls its own system + department, and nothing assists it
    const own = autoShip(T),
      tn = own ? ((T.systems || {})[sys] || 0) + ((T.departments || {})[dept] || 0) : (T.crewAttribute || 9) + (T.crewDepartment || 2),
      dv = own ? (T.departments || {})[dept] || 0 : T.crewDepartment || 2,
      d = [d20(), d20()],
      s = d.reduce((a, v) => a + scoreDie(v, tn, dv, true), 0);
    const at = ((T.systems || {})[sys] || 0) + ((T.departments || {})[dept] || 0),
      ad = (T.departments || {})[dept] || 0,
      av = own ? 0 : d20(),
      as = s > 0 && !own ? scoreDie(av, at, ad, true) : 0;
    if (own) autoThreat(T);
    $("#fOS").value = s + as;
    $("#fOR").dataset.done = "1";
    $("#fOR").textContent =
      T.name +
      " rolled " +
      d.join(" and ") +
      " against " +
      tn +
      (own ? "" : ", and the ship's die " + av + " against " + at) +
      ": " +
      (s + as) +
      (s + as === 1 ? " success." : " successes.") +
      (!own && s === 0 && as === 0 && av <= at ? " The ship's die does not count without a crew success." : "");
    addLog(
      T.name +
        " " +
        (ev2 ? "took evasive action" : "used defensive fire") +
        ": rolled " +
        d.join(", ") +
        (own ? " by itself" : " with ship die " + av) +
        ", " +
        (s + as) +
        (s + as === 1 ? " success." : " successes."),
      cur().id
    );
    fireInput();
    return;
  }
  if (b.dataset.f === "oppcall") {
    const P = charById($("#fOW").value),
      T = f.T;
    if (!P) return;
    const ev2 = $("#fOK").value === "evasive",
      dept = ev2 ? "conn" : "security",
      sys = ev2 ? "structure" : "weapons";
    dlg.fire.oid = uid();
    b.disabled = true;
    const sent = await pushTo(P, {
      kind: "call",
      attr: "daring",
      dept,
      diff: 0,
      focus: "",
      what: (ev2 ? "Evasive Action" : "Defensive Fire") + " against " + f.c.name + "'s " + f.w.name,
      assist: {
        name: T.name,
        at: ((T.systems || {})[sys] || 0) + ((T.departments || {})[dept] || 0),
        ad: (T.departments || {})[dept] || 0,
        sys,
        sdept: dept
      },
      opp: {oid: dlg.fire.oid}
    });
    b.disabled = false;
    $("#fOR").dataset.done = "1";
    $("#fOR").textContent = sent
      ? "Sent to " + P.name + "'s phone. Their successes fill in here when they roll."
      : "Nobody has " + P.name + " open on a phone. Ask them to roll, then type their successes.";
    return;
  }
  if (b.dataset.f === "phone") {
    const P = $("#fBy") ? charById($("#fBy").value) : null;
    if (!P) return;
    if (f.bw.critical || f.bw.destroyed) return;
    const sid = uid(),
      sh = Object.assign(shotOf(f), {sid, charId: P.id, by: P.name});
    psPay(f);
    b.disabled = true;
    const sys = f.ram ? "engines" : "weapons",
      sdept = f.ram ? "conn" : "security";
    const sent = await pushTo(P, {
      kind: "call",
      attr: f.ram ? "daring" : "control",
      dept: sdept,
      diff: Math.min(9, f.diff + f.bw.n),
      focus: "",
      what: f.ram ? "Ram " + f.T.name : "Fire " + f.w.name + " at " + f.T.name,
      assist: {
        name: f.c.name,
        at: ((f.c.systems || {})[sys] || 0) + ((f.c.departments || {})[sdept] || 0),
        ad: (f.c.departments || {})[sdept] || 0,
        sys,
        sdept,
        // Reroute Power to this system (Core p. 185): the ship's die counts as a 1, each complication as two
        reroute: rerouteBonus(f.c, sys)
      },
      assist2: f.helm && f.helm !== P && !isShip(f.helm) ? {name: f.helm.name, at: ((f.helm.attributes || {}).control || 0) + ((f.helm.departments || {}).conn || 0), ad: (f.helm.departments || {}).conn || 0, af: true} : null,
      shot: {
        sid,
        weapon: f.w.name,
        torp: f.torp,
        threat: f.threat,
        ps: f.psM >= 0,
        dmg: f.dmg,
        target: f.T.name,
        cost: dmgCost(f.qs, f.cto),
        vers: versOf(f.qs),
        dev: hasQ(f.qs, "Spread") ? 1 : 2,
        devMax: hasQ(f.qs, "Spread") ? 5 : 1,
        per: hasQ(f.qs, "Persistent"),
        area: hasQ(f.qs, "Area")
          ? state.chars
              .filter(x => x.sceneId === f.T.sceneId && isShip(x) && x !== f.T && x !== f.c && !x.defeated)
              .map(x => ({id: x.id, name: x.name}))
          : []
      }
    });
    b.disabled = false;
    if (!sent) {
      $("#fWarn").textContent = "Nobody has " + P.name + " open on a phone. Use Continue to the roll instead.";
      return;
    }
    const keep = Object.entries(state.shots || {})
      .filter(([, v]) => !v.shot.done)
      .slice(-7);
    state.shots = Object.fromEntries(keep.concat([[sid, {shot: sh, at: Date.now()}]]));
    addLog(
      "Called " +
        P.name +
        (f.ram ? " to ram " + f.T.name + ": Daring + Conn" : " to fire " + f.w.name + " at " + f.T.name + ": Control + Security") +
        ", Difficulty " +
        f.diff +
        ", " +
        f.c.name +
        " assisting." +
        (rerouteBonus(f.c, sys) ? " The power rerouted to " + cap(sys) + " goes with it: the ship's die counts as a 1, each complication as two." : ""),
      f.c.sceneId
    );
    if (rerouteBonus(f.c, sys)) rerouteUse(f.c, sys);
    dlg.fire = null;
    closeDlg();
    save();
    renderRoster();
    return;
  }
  // Ram needs no Reserve Power: the table row above it on Core p. 302 belongs to Warp (checked on the page, 2026-11-26)
  const by = f.npc ? f.c : charById($("#fBy") ? $("#fBy").value : "") || null,
    sh = shotOf(f);
  psPay(f);
  dlg.fire = null;
  closeDlg();
  openRoll(by);
  if (!by) $("#rWho").value = "other-crew";
  roll.ship = sh;
  const own = by === f.c && !f.npc; // the ship by itself: its own system + department, with no assist
  if (own) setAuto(f.ram ? "engines" : "weapons", f.ram ? "conn" : "security");
  else if (by && !f.npc) {
    $("#rAttr").value = f.ram ? "daring" : "control";
    $("#rDept").value = f.ram ? "conn" : "security";
  }
  if ($("#rShip") && !own) {
    $("#rShip").value = f.c.id;
    $("#rSys").value = f.ram ? "engines" : "weapons";
    $("#rSDept").value = f.ram ? "conn" : "security";
  }
  $("#rDiff").value = f.diff;
  rollFill();
  // Attack Pattern: the helm's die beside the ship's (Core p. 302); an NPC ship's helm rolls with its crew's numbers
  if (f.helm && (isShip(f.helm) || f.helm !== by)) {
    if (isShip(f.helm)) {
      $("#rAT2").value = (f.helm.crewAttribute || 9) + (f.helm.crewDepartment || 2);
      $("#rAD2").value = f.helm.crewDepartment || 2;
    } else if ($("#rAsst") && [...$("#rAsst").options].some(o => o.value === f.helm.id)) {
      $("#rAsst").value = f.helm.id;
      $("#rAsA").value = "control";
      $("#rAsD").value = "conn";
      rollFill();
    }
  }
  rollInput();
  $("#dlgTitle").textContent = f.ram ? f.c.name + " rams " + f.T.name : f.c.name + " fires " + f.w.name + " at " + f.T.name;
  if (b.dataset.f === "now") $("#rGo").click();
});

// ---- costs the roller adds: torpedoes (p. 229), an NPC ship using one system twice in a round (p. 296); each NPC ship roll is one of its
// turns, unless it is a second major action in the turn it just took (p. 298)
function npcSysUse() {
  const c = rollWho(),
    sh = $("#rShip") ? charById($("#rShip").value) : null,
    sys = $("#rSys") ? $("#rSys").value : "";
  return c && sh === c && isShip(c) && c.side === "gm" && sys ? {c, sys, again: !!(c.sysUsed || {})[sys]} : null;
}
function shipRollCost() {
  const u = npcSysUse(),
    f = roll && roll.ship,
    t = f ? f.threat : 0,
    npc = f ? f.side === "gm" : !!u,
    again = u && u.again ? 1 : 0,
    txt = [],
    who = roll && !roll.applied ? rollWho() : null;
  if (t) txt.push((f.salvo ? "Torpedo salvo: " : "Torpedo: ") + (npc ? "costs " : "adds ") + t + " Threat.");
  if (again) txt.push(cap(u.sys) + " already assisted a task this round: 1 Threat to use it again.");
  if (who && isShip(who) && who.side === "gm") {
    if (list(who.conds).includes("brace")) txt.push("Braced: this turn has no major action.");
    const s2 = $("#rXMaj") && $("#rXMaj").checked && shipSecondOk(who);
    txt.push(
      s2
        ? "A second major action in its turn " + who.turns + " of " + who.scale + "."
        : (who.turns || 0) >= who.scale
        ? "It has used all " + who.scale + " of its turns this round."
        : "This counts as its turn " + ((who.turns || 0) + 1) + " of " + who.scale + "."
    );
  }
  const auto = autoShip(rollWho()) ? 1 : 0; // a ship acting by itself adds 1 Threat before the task (Core p. 223)
  if (auto && who) txt.push("The ship acts by itself: adds 1 Threat." + (autoFights(who) ? (who.turns ? " It has had its turn this round." : " This is its turn this round.") : ""));
  return {spend: (npc ? t : 0) + again, add: (npc ? 0 : t) + auto, text: txt.join(" ")};
}
// a weakness found by a scan serves the next attack on that ship, hit or miss (Core p. 304)
function weakUsed(f) {
  const T = f && charById(f.targetId);
  if (T) T.conds = list(T.conds).filter(k => k !== "weak");
}
function shipRollPaid() {
  const u = npcSysUse();
  if (u) u.c.sysUsed = Object.assign({}, u.c.sysUsed, {[u.sys]: 1});
  weakUsed(roll && roll.ship);
}
// an NPC ship's second major action (Core p. 298): 2 Threat after a successful task, +1 Difficulty, in the turn it has just
// taken, once a turn (c.xMajT: the round and turn it was used in)
const shipTurnKey = c => cur().round + ":" + (c.turns || 0);
const shipSecondOk = c => !!c && isShip(c) && (c.side === "gm" || autoShip(c)) && (c.turns || 0) > 0 && c.xMajT !== shipTurnKey(c);
// a players' ship acting by itself has turns to keep only while there is someone to fight
const autoFights = c => autoShip(c) && !c.defeated && inFight(state.scenes.find(x => x.id === c.sceneId) || cur());
// the Threat it adds for a task rolled outside the roller
function autoThreat(c) {
  state.threat += 1;
  addLog(c.name + " acts by itself (Extensive Automation): 1 Threat added (Core p. 223).", c.sceneId);
  save();
  pools();
}
function shipTurnUsed(c, second) {
  if (!c || !isShip(c) || (c.side !== "gm" && !autoFights(c))) return;
  if (second) {
    c.xMajT = shipTurnKey(c);
    return;
  }
  condsTurnStart(c); // its station effects from an earlier round end as its next turn starts (stations.js)
  c.turns = Math.min(shipTurns(c), (c.turns || 0) + 1);
  c.acted = c.turns >= shipTurns(c);
  c.conds = list(c.conds).filter(k => k !== "brace");
  turnDone(c); // the crew may keep the initiative after it (p. 260)
  renderInit();
}

// ---- after the roll: Momentum spends and the hit (Core pp. 226 to 228, 307 and 309). dlg.shot is the hit being worked on, from this screen's roller or a player's phone.
function shipSpendCalc() {
  const f = dlg.shot.f,
    mom = dlg.shot.mom || 0,
    v = versOf(f.qs) + (f.aw || 0), // f.aw: an award's bonus Momentum (awards.js)
    cost = dmgCost(f.qs, f.cto),
    devCost = devCostOf(f.qs);
  const add = $("#xAdd") ? +$("#xAdd").value : 0,
    dev = $("#xDev") ? +$("#xDev").value : 0,
    per = $("#xPer") ? +$("#xPer").value : 0,
    cut = $("#xComp") ? +$("#xComp").value : 0;
  const area = [...document.querySelectorAll(".xArea:checked")].map(el => charById(el.value)).filter(Boolean),
    meas = !!$("#xMeas") && $("#xMeas").checked; // Measured Strike (c24 p. 22): 2 less damage for a complication
  return Object.assign(
    {mom, v, cost, devCost, add, dev, per, cut, area, meas},
    spendTotals({dmg: f.dmg, mom, vers: v, cost, devCost, add, dev, per, cut: cut + (meas ? 2 : 0), area: area.length})
  );
}
// Measured Strike (c24 p. 22): the one who fired holds it, and aimed at one system (Targeting Solution)
const measuredBy = f => {
  const x = f && f.firer && f.sys ? charById(f.firer) : null;
  return x && hasTalent(x, "Measured Strike") ? x : null;
};
function shipHitBox(ok, mom, fail, comps) {
  const f = dlg.shot && dlg.shot.f;
  if (!f) return "";
  if (f.done) return html`${raw(f.html)}${list(f.hit).map(id => shakenPickHtml(charById(id)))}`; // f.html was built with html`` when the hit was applied
  const T = charById(f.targetId),
    A = charById(f.shipId);
  if (!T || !A) return "";
  if (!ok) {
    let t = "Miss.",
      btn = "";
    if (f.opp && fail > 0) {
      f.won = fail;
      if (f.opp === "evasive") {
        t += " " + T.name + " won the opposed task and may move 1 zone.";
      }
      else {
        const back = dfWeapon(T),
          canBack = fail + (T.side === "gm" ? state.threat : state.momentum) >= 2; // its Momentum and the pool's (Core p. 261; Threat, p. 265)
        t +=
          " " + T.name + " won the opposed task with " + fail + " Momentum." + (back && canBack ? " For 2, it can fire back." : "");
        if (back && canBack)
          btn = html`<div class="trkBtns">
            <button type="button" class="btn" data-r="shipback">${T.name} fires back: ${back.name}, damage ${back.damage}</button></div>`;
      }
    }
    return html`<div class="atkBox"><p class="alert">${t}</p>${btn}</div>`;
  }
  const v = versOf(f.qs) + (f.aw || 0),
    cost = dmgCost(f.qs, f.cto),
    devCost = hasQ(f.qs, "Spread") ? 1 : 2,
    avail = mom + v;
  const others = hasQ(f.qs, "Area")
    ? state.chars.filter(x => x.sceneId === T.sceneId && isShip(x) && x !== T && x !== A && !x.defeated && canTarget(A, x))
    : [];
  const sel = (id, label, n, opt) =>
    n < 1
      ? ""
      : html`<label for="${id}">${label}</label><select id="${id}">${Array.from({length: n + 1}, (_, i) => html`<option value="${i}">${i ? opt(i) : "None"}</option>`)}</select>`;
  const many = (i, one, more) => i + (i === 1 ? one : more);
  const areaBox = x => html`<label class="chk"><input class="xArea" type="checkbox" value="${x.id}"> ${x.name}</label>`;
  const spends = [
    sel(
      "xAdd",
      "Extra damage, " + cost + " Momentum a point",
      Math.floor(avail / cost),
      i => "+" + i + " damage for " + i * cost + " Momentum"
    ),
    sel(
      "xDev",
      "Devastating Attack: another system takes half damage",
      devCost === 1 ? Math.min(avail, 5) : Math.min(1, Math.floor(avail / 2)),
      i => many(i, " extra system hit", " extra system hits") + " for " + i * devCost + " Momentum"
    ),
    hasQ(f.qs, "Persistent")
      ? sel(
          "xPer",
          "Persistent: half damage again at the end of each round",
          Math.min(3, avail),
          i => many(i, " round", " rounds") + " for " + i + " Momentum"
        )
      : "",
    others.length
      ? html`<p class="sub" style="margin:8px 0 0">Area: also hit ships in the same zone, 1 Momentum each</p>${others.map(areaBox)}`
      : ""
  ];
  const compSel = sel(
    "xComp",
    "Complications: take 1 off the damage for each (your choice, Core p. 309)",
    Math.min(5, comps || 0),
    i => "−" + i + " damage"
  );
  return html`<div class="atkBox shipBox">
    <p><b>Hit.</b> Damage ${f.dmg} before Momentum. ${f.side === "gm" ? "The attacker has " : "You have "}${mom} Momentum${v ? " and " + v + " bonus from " + [versOf(f.qs) ? "Versatile" : "", f.aw ? "an award" : ""].filter(Boolean).join(" and ") + ", which cannot be saved" : ""}.</p>
    ${avail ? spends : ""}
    ${compSel}
    ${measuredBy(f) ? html`<label class="chk"><input id="xMeas" type="checkbox"> Measured Strike: 2 less damage, and a complication on its ${cap(f.sys)}</label>` : ""}
    <p class="sub" id="xLeft"></p>
    ${precShipChk(T, "fPrec")}<div class="trkBtns"><button type="button" class="btn pri" data-r="shiphit">Apply the hit to ${T.name}</button></div></div>`;
}
function shipBoxCalc() {
  if (!dlg.shot || !dlg.shot.f || !$("#xLeft")) return;
  const x = shipSpendCalc(),
    gm = dlg.shot.f.side === "gm";
  $("#xLeft").textContent =
    x.left < 0
      ? "That is " + -x.left + " Momentum more than you have."
      : "Damage " +
        x.total +
        ". " +
        (x.keep
          ? x.keep + " Momentum left over will be " + (gm ? "added to Threat" : "saved to the pool") + " when you apply."
          : "Nothing left over.") +
        (x.left > x.keep ? " Unused bonus Momentum is lost." : "");
  document.querySelectorAll('[data-r="shiphit"]').forEach(b => (b.disabled = x.left < 0));
}
$("#dlgBody").addEventListener("input", ev => {
  if (ev.target.closest(".shipBox")) shipBoxCalc();
});
onDlg(["r=shiphit", "r=shipback"], b => {
  if (!dlg.shot || !dlg.shot.f || dlg.shot.f.done) return;
  const f = dlg.shot.f,
    T = charById(f.targetId),
    A = charById(f.shipId);
  if (!T || !A) return;
  const out = [],
    hitIds = [];
  const hit = (ship, dmg, sys, qs, label, hy) => {
    const o = {dmg, res: ship === T ? f.res : 0, pierce: hasQ(qs, "Piercing"), sys, depleting: hasQ(qs, "Depleting"), hy, prevent: ship === T && $("#fPrec") && $("#fPrec").checked && precShipWho(T).length ? 1 : 0, karagite: ship === T && karaShipOn("fPrec") && karaShipWho(T).length > 0},
      r = shipHit(ship, o);
    precShipDone(ship, o);
    out.push(label + r.out.join(" "));
    shipNotify(ship, r.out);
    hitIds.push(ship.id);
    return r;
  };
  if (b.dataset.r === "shipback") {
    const w = dfWeapon(T);
    if (!w) return;
    hit(A, +w.damage || 1, "", wQual(w), A.name + " takes the return fire: ", {left: hasQ(wQual(w), "High Yield")});
    // it costs 2: the Momentum they won first, then the pool (or Threat); what's left of the win is kept
    const net = (f.won || 0) - 2;
    if (T.side === "gm") state.threat = Math.max(0, state.threat + net);
    else state.momentum = clamp(state.momentum + net, 0, 6);
    if (net) out.push(Math.abs(net) + (net > 0 ? " Momentum left over " + (T.side === "gm" ? "added to Threat." : "saved to the pool.") : (T.side === "gm" ? " Threat" : " Momentum from the pool") + " spent as well."));
    addLog(T.name + " fired back at " + A.name + " with " + w.name + ". " + out.join(" "), cur().id);
  } else {
    const x = shipSpendCalc();
    if (x.left < 0) return;
    const total = x.total,
      hy = {left: hasQ(f.qs, "High Yield")};
    hit(T, total, f.sys, f.qs, T.name + ": ", hy);
    if (x.meas && measuredBy(f)) out.push("Measured Strike (" + measuredBy(f).name + "): 2 less damage, and " + T.name + " takes a complication to do with its " + cap(f.sys) + "."), compDue(T, "Measured Strike: a complication to do with its " + cap(f.sys) + ".");
    for (let i = 0; i < x.dev; i++)
      hit(T, Math.ceil(total / 2), "", f.qs, "Devastating Attack (" + Math.ceil(total / 2) + " damage): ", hy);
    x.area.forEach(s => hit(s, total, "", f.qs, s.name + " (Area): ", hy));
    if (f.ram && f.back > 0)
      hit(A, f.back, "", ["Devastating", "Piercing"], A.name + " takes the collision back (" + f.back + " damage): ", {left: false});
    if (hasQ(f.qs, "Dampening"))
      [T]
        .concat(x.area)
        .filter(powerLeft)
        .forEach(s => {
          powerUse(s);
          out.push("Dampening: " + s.name + " loses Reserve Power.");
        });
    if (x.per) {
      const pd = Math.max(1, Math.ceil((+f.weapon.damage || 0) / 2));
      T.persist = list(T.persist).concat({id: uid(), name: f.weapon.name, dmg: pd, rounds: x.per, pierce: hasQ(f.qs, "Piercing")});
      out.push(
        "Persistent: " + T.name + " takes " + pd + " damage at the end of each round for " + x.per + (x.per === 1 ? " round." : " rounds.")
      );
    }
    if (/energy/i.test(wType(f.weapon)) && hasTalent(T, "Siphoning Shields"))
      out.push("Siphoning Shields: " + (T.side === "gm" ? "spending" : "adding") + " 2 Threat restores " + ((T.departments || {}).security || 0) + " of " + T.name + "'s shields.");
    if (hasQ(f.qs, "Jamming"))
      out.push("Jamming: until the round ends, " + T.name + "'s tasks assisted by Comms or Sensors are +1 Difficulty.");
    if (hasQ(f.qs, "Slowing")) {
      // Slowing (Core p. 227): the target's crew can't Keep the Initiative this round (play.js turnDone)
      T.slowed = cur().round;
      out.push("Slowing: until the round ends, " + T.name + "'s crew cannot Keep the Initiative.");
    }
    if (hasQ(f.qs, "Devastating") && out.some(t => /breach/.test(t))) out.push("Devastating: repairing these breaches is +1 Difficulty.");
    if (x.keep) {
      if (f.side === "gm") {
        state.threat += x.keep;
        out.push(x.keep + " Momentum left over added to Threat.");
      } else {
        const put = Math.min(x.keep, 6 - state.momentum);
        state.momentum += put;
        out.push(put + " Momentum saved to the pool" + (put < x.keep ? ", which is full." : "."));
      }
    }
    addLog(
      String(dlg.shot.logText || "").replace(/\.$/, "") +
        (dlg.shot.logText ? ", hitting " : "Hit ") +
        T.name +
        " with " +
        f.weapon.name +
        " for " +
        total +
        " damage. " +
        out.join(" "),
      A.sceneId,
      dlg.shot.logId || undefined
    );
  }
  f.done = true;
  if (roll && roll.ship === f) roll.drawn = 0; // spent, or saved with the rest
  f.hit = [...new Set(hitIds)];
  // saved with the game, so stored as a plain string
  f.html = String(html`<div class="atkBox"><p class="alert">${out.map((t, i) => (i ? html`<br>${t}` : t))}</p></div>`);
  if (f.charId && f.sid) {
    const P = charById(f.charId);
    if (P) pushTo(P, {kind: "shotdone", sid: f.sid, text: "The GM applied your hit. " + out.join(" ")});
  }
  save();
  pools();
  renderRoster();
  renderIncoming();
  if (dlg.shot.redraw) dlg.shot.redraw();
});
function shipNotify(ship, out) {
  if (ship.side !== "gm")
    state.chars
      .filter(x => x.kind === "pc" && x.sceneId === ship.sceneId)
      .forEach(x => notifyChar(x, ship.name + " was hit. " + out.join(" "), true));
}

// ---- a shot rolled on a player's phone: waiting, hit (the GM applies it here) or miss
function shotChips(c) {
  const chip = (sid, p) => {
    const T = charById(p.shot.targetId),
      tn = T ? T.name : "the target",
      by = p.shot.by;
    return !p.res
      ? html`<button class="chip" data-c="shotx-${sid}" aria-label="Stop waiting for ${by}">Waiting for ${by} to fire ×</button>`
      : p.res.ok
        ? html`<button class="chip on" data-c="shot-${sid}">${by} hit ${tn}${p.spend ? ": apply" : ": choosing spends"}</button>`
        : html`<button class="chip" data-c="shotx-${sid}" aria-label="Clear">${by} missed ${tn} ×</button>`;
  };
  return html`${Object.entries(state.shots || {})
    .filter(([, p]) => p.shot.shipId === c.id && !p.shot.done)
    .map(([sid, p]) => chip(sid, p))}`;
}
function openShotDlg(sid) {
  const p = (state.shots || {})[sid];
  if (!p || !p.res) return;
  const f = p.shot,
    T = charById(f.targetId);
  dlg.shot = {f, mom: p.res.mom, comps: p.res.comps, logText: p.res.text, logId: null, redraw: () => openShotDlg(sid)};
  const sp = !f.done && p.spend;
  openDlg(
    f.by + " fires " + f.weapon.name + " at " + (T ? T.name : "the target"),
    html`<p class="sub">${p.res.text || ""}</p>
      ${sp ? html`<p class="out">${f.by} chose: ${spendLine(sp, f)}.</p>` : !f.done ? html`<p class="sub">${f.by} is choosing how to spend the Momentum. Wait, or set it here.</p>` : ""}
      ${shipHitBox(p.res.ok, p.res.mom, 0, p.res.comps)}`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  // Apply goes to the foot of the window, with Close, so it is always in sight (2027-01-01)
  const row = $("#dlgBody .shipBox > .trkBtns"),
    foot = $("#dlgForm > .trkBtns");
  if (row && docked()) {
    $("#dlgBody").append(row);
    row.classList.add("k-foot");
    row.append($("#dlgCancel"));
    foot.hidden = true;
  }
  if (sp) {
    const set = (id, v) => {
      const el = $("#" + id);
      if (el && [...el.options].some(o => +o.value === v)) el.value = String(v);
    };
    set("xAdd", sp.add);
    set("xDev", sp.dev);
    set("xPer", sp.per);
    document.querySelectorAll(".xArea").forEach(el => {
      el.checked = sp.area.includes(el.value);
    });
  }
  shipBoxCalc();
}
function playerShot(a, c) {
  const p = (state.shots || {})[a.sid];
  if (!p || !c || c.id !== p.shot.charId || p.shot.done) return;
  if (!p.paid && p.shot.threat) {
    state.threat += p.shot.threat;
    addLog(c.name + "'s torpedo " + (p.shot.salvo ? "salvo adds " : "adds ") + p.shot.threat + " Threat.", c.sceneId);
  }
  if (!p.paid) weakUsed(p.shot);
  p.paid = true;
  p.res = {
    ok: !!a.ok,
    mom: clamp(parseInt(a.mom, 10) || 0, 0, 20),
    comps: clamp(parseInt(a.comps, 10) || 0, 0, 5),
    text: String(a.text || "").slice(0, 400)
  };
  save();
  pools();
  renderRoster();
  renderIncoming();
}
function spendLine(sp, f) {
  const names = sp.area.map(id => (charById(id) || {}).name).filter(Boolean);
  return [
    sp.add ? "+" + sp.add + " damage" : "no extra damage",
    sp.dev ? sp.dev + (sp.dev === 1 ? " extra system hit" : " extra system hits") : "",
    sp.per ? "Persistent for " + sp.per + (sp.per === 1 ? " round" : " rounds") : "",
    names.length ? "Area: " + names.join(", ") : ""
  ]
    .filter(Boolean)
    .join(", ");
}
function playerShotSpend(a, c) {
  const p = (state.shots || {})[a.sid];
  if (!p || !c || c.id !== p.shot.charId || p.shot.done || !p.res || !p.res.ok) return;
  const n = v => clamp(parseInt(v, 10) || 0, 0, 20);
  p.res.mom += Math.min(6, n(a.draw)); // added from the pool on the phone, already taken from it (boot.js)
  p.spend = {
    add: n(a.add),
    dev: n(a.dev),
    per: Math.min(3, n(a.per)),
    area: (Array.isArray(a.area) ? a.area : [])
      .map(String)
      .filter(id => {
        const x = charById(id);
        return x && isShip(x);
      })
      .slice(0, 6)
  };
  addLog(c.name + " chose how to spend the Momentum on the hit: " + spendLine(p.spend, p.shot) + ".", c.sceneId);
  save();
  renderRoster();
  renderIncoming();
}
function playerOpp(a, c) {
  const n = clamp(parseInt(a.total, 10) || 0, 0, 20);
  // a personal attack's defence, rolled on the defender's phone (attack.js defCall)
  if (dlg.atkOid && dlg.atkOid === a.oid && $("#kOS")) {
    $("#kOS").value = Math.min(9, n);
    $("#kOR").textContent = (c ? c.name : "They") + " rolled " + n + (n === 1 ? " success" : " successes") + " on their phone: that is the Difficulty now.";
    dlg.atkOid = "";
    attackInput({target: $("#kOS")});
    return;
  }
  if (dlg.fire && dlg.fire.oid && dlg.fire.oid === a.oid && $("#fOS")) {
    $("#fOS").value = n;
    $("#fOR").dataset.done = "1";
    $("#fOR").textContent =
      (c ? c.name : "They") + " rolled " + n + (n === 1 ? " success" : " successes") + ": that is the Difficulty now.";
    fireInput();
  }
}

// ---- end of a round: Persistent damage lands; NPC ships may use each system again (Core pp. 227 and 296)
function shipRoundEnd(sid) {
  const out = [];
  state.chars
    .filter(c => c.sceneId === sid && isShip(c))
    .forEach(c => {
      c.sysUsed = {};
      if (c.defeated || !list(c.persist).length) return;
      c.persist.forEach(p => {
        const r = shipHit(c, {dmg: p.dmg, pierce: p.pierce, notAttack: true});
        p.rounds--;
        shipNotify(c, r.out);
        out.push(
          c.name +
            ", Persistent damage from " +
            p.name +
            ": " +
            r.out.join(" ") +
            (p.rounds > 0 ? " " + p.rounds + (p.rounds === 1 ? " round" : " rounds") + " left." : " That was the last round.")
        );
      });
      c.persist = c.persist.filter(p => p.rounds > 0);
    });
  // a warp core breach (Core p. 311): a d20 at the end of each round (stations.js coreTurn)
  state.chars.filter(c => c.sceneId === sid && coreBreach(c)).forEach(c => out.push(coreTurn(c)));
  out.forEach(t => addLog(t, sid));
  return out.join(" ");
}

// ---- the weapon builder inside Edit ship (dlg.editW: the list being edited; dlg.editWFrom: the ship as it was)
function shipFormNow() {
  return {scale: clamp(num("sScale", 4), 1, 12), systems: {weapons: num("sS_weapons", 8)}};
}
function newWeaponNow() {
  const v = $("#sWT").value;
  return buildWeapon(
    v === "tractor"
      ? {kind: "tractor"}
      : v.startsWith("e:")
        ? {kind: "energy", t: v.slice(2), m: $("#sWM").value}
        : {kind: "torpedo", t: v.slice(2)},
    shipFormNow()
  );
}
const weaponLine = w => [w.type, w.range, w.damage ? "damage " + w.damage : "", w.qualities].filter(x => x && String(x).trim()).join(", ");
function weaponFormHtml() {
  // in LCARS rows, as the rest of Edit ship (common.js eRow; 12-16)
  return html`<div class="eRows">${eRow("Weapons", html`<div id="sWList" style="flex:1;min-width:0;align-self:center"></div>`)}
    ${eRow(
      "Add a weapon",
      html`<select id="sWT" class="eText" style="flex:1"><optgroup label="Energy weapons">
    ${ENERGY_T.map(e => html`<option value="e:${e[0]}"${e[0] === "Phaser" ? " selected" : ""}>${e[0]}</option>`)}</optgroup>
    <optgroup label="Torpedoes">${TORP_T.map(t => html`<option value="t:${t[0]}">${t[0]} torpedoes</option>`)}</optgroup>
    <option value="tractor">Tractor beam</option></select>`,
      "sWT"
    )}<div id="sWMs">${eRow("Mounted as", html`<select id="sWM" aria-label="Mounted as">${MOUNT_T.map(m => html`<option${m[0] === "Arrays" ? " selected" : ""}>${m[0]}</option>`)}</select>`)}</div>
    <p class="eWhy" id="sWPrev"></p><p class="eWhy"><button type="button" class="btn" data-w="add">Add this weapon</button></p></div>`;
}
function weaponFormInput() {
  if (!dlg.editW || !$("#sWList")) return;
  const n = shipFormNow(),
    now = dlg.editW.map(w => refitWeapon(w, dlg.editWFrom, n));
  $("#sWList").innerHTML = now.length
    ? html`<ul class="wList">
      ${now.map((w, i) => html`<li><span><b>${w.name}</b>: ${weaponLine(w)}</span><button type="button" class="lnk" data-w="del" data-i="${i}" aria-label="Remove ${w.name}">Remove</button></li>`)}</ul>`
    : html`<p class="sub">No weapons yet.</p>`;
  $("#sWMs").hidden = !$("#sWT").value.startsWith("e:");
  const w = newWeaponNow();
  $("#sWPrev").textContent =
    w.name +
    ": " +
    [w.type, w.range, w.damage ? "damage " + w.damage + " at Scale " + n.scale + " and Weapons " + n.systems.weapons : "", w.qualities]
      .filter(Boolean)
      .join(", ") +
    ".";
}
onDlg("w", b => {
  if (!dlg.editW) return;
  if (b.dataset.w === "add") dlg.editW.push(newWeaponNow());
  else dlg.editW.splice(+b.dataset.i, 1);
  weaponFormInput();
});
