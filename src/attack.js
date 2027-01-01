// ---- attack flow: attacker, weapon, target, then the roller, then the hit (Core Rulebook p. 290)
const fighters = () => state.chars.filter(x => x.sceneId === cur().id && !x.defeated && !isShip(x));
function weaponsFor(c) {
  const own = list(c && c.attacks);
  return isCrew(c) ? speciesWeapons(c, own.length ? own : WEAPONS(), speciesName(c)) : own.length ? own : WEAPONS();
}
const isMelee = w => /melee/i.test(w.type || "");
// personal weapon qualities (Core pp. 241 to 242): a Charge adds Area, Intense or Piercing after the Prepare minor action
const pQuals = a => wQual(a.weapon).concat(a.charge ? [a.charge] : []);
// talSev: Severity a talent adds to this attack once rolled (To Battle!, Species Sourcebook p. 65)
// sqSev: a squad's +1 for every two members standing (Allies and Adversaries p. 11; R150)
const atkBase = a => Math.max(1, (+a.weapon.severity || 1) - (a.charge === "Area" ? 1 : 0) + (a.talSev || 0) + (a.sqSev || 0));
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
// the defender's talent for re-rolling a melee defence, if any (Core pp. 151 and 153)
const defTalent = T => (hasTalent(T, "Warrior's Spirit") ? "Warrior's Spirit" : hasTalent(T, "The Ushaan") ? "The Ushaan" : "");
// the target's position for this attack (rules.js attackStance): a ranged attack opposed is one into cover (p. 287)
const atkStance = (T, m) => attackStance(T, {melee: m, far: !!($("#kFar") && $("#kFar").checked), cover: !m && $("#kO").checked});
// Escalation for this weapon, if any is still to pay: gear a crew member obtains (Core p. 239: Esc. N from the weapons table,
// each time it is obtained, R181), or an NPC's Escalation option, which the GM adds as the NPC enters
// the scene (p. 347: 1 Threat, or its number, R128; kept in c.esc)
function atkEsc(A, w) {
  if (!A || !w) return null;
  if (isCrew(A)) {
    const n = gearEsc(w.cost || (WEAPONS().find(x => x.name === w.name) || {}).cost);
    return n && !list(A.drawn).includes(w.name) && !stdIssueWpn(A, w) ? {gear: true, n, label: "Just obtained: Escalation " + n + ", adds " + n + " Threat"} : null;
  }
  const k = escCost(A, w.name);
  return escAdded(A, w.name) ? null : {gear: false, n: k, label: "An Escalation option not added yet: " + (A.ally ? "adds " : "") + k + " Threat, as they enter the scene (Core p. 347)"};
}
function escPay(A, w, esc) {
  if (esc.gear) {
    state.threat += esc.n;
    A.drawn = list(A.drawn).concat(w.name);
    addLog(A.name + " obtains " + w.name + ": Escalation " + esc.n + ", +" + esc.n + " Threat (Core p. 239).", A.sceneId);
  } else {
    const how = escTake(A, esc.n); // roster.js: an ally's adds Threat (R191)
    A.esc = list(A.esc).concat(w.name);
    addLog(A.name + " gets " + w.name + " (Escalation, " + how + ", Core p. 347).", A.sceneId);
  }
  pools();
}
// what a Deadly attack by A costs, in words, and whether it is free (Core p. 290; rules.js deadlyFreeBy): Killer's Instinct
// and the like make it free; Predatory Posture and the like may, ticked in the roller. An NPC with Personal Threat may pay
// from that (pp. 346 and 347).
function deadlyWords(A) {
  const f = deadlyFreeBy(A, state.threat, state.chars.filter(x => x.kind === "pc" && !x.practice).length),
    crewA = !!(A && crewSide(A)),
    pt = ptPays(A) && (A.pthreat || 0) > 0,
    may = f.maybe.length ? " (none with " + f.maybe.join(" or ") + ", ticked in the roll)" : "";
  return {
    free: !!f.auto,
    maybe: f.maybe,
    text: f.auto
      ? "costs no Threat (" + f.auto + ")"
      : crewA
        ? "adds 1 Threat" + (pt ? " or takes 1 Personal Threat" : "") + may
        : "costs 1 Threat" + (pt ? ", Personal Threat first (" + A.pthreat + ")" : " (" + state.threat + " left)") + may
  };
}
function attackDlg(c) {
  panelPart("combat");
  const f = fighters();
  if (f.length < 2) {
    openDlg("Attack", "<p>Put at least two characters in this scene first: an attacker and a target.</p>", null, null, null);
    $("#dlgCancel").textContent = "Close";
    return;
  }
  const a0 = c && f.includes(c) ? c : f[0];
  openDlg(
    "Attack",
    html`<label for="kA">Attacker</label><select id="kA" data-tile-max="12">
      ${f.map(x => html`<option value="${x.id}"${x === a0 ? " selected" : ""}>${x.name}</option>`)}</select><label for="kW">Weapon</label>
      <select id="kW"></select><div id="kRifle" class="cardBtns" hidden></div><label for="kT">Target</label><select id="kT" data-tile-max="12"></select><p class="sub" id="kSame" hidden></p><label for="kI" id="kIL">Injury</label><select id="kI">
      </select><div id="kIRo" class="k-row" hidden><span class="k-cap">Injury</span><p class="k-readout"><span class="k-ro-key" id="kIRoK"></span><span class="k-ro-txt" id="kIRoT"></span></p></div><div id="kChW" hidden><label for="kCh">Charged: took the Prepare minor action first</label><select id="kCh">
      <option value="">No</option><option value="Piercing">Yes, Piercing: ignores Protection</option>
      <option value="Intense">Yes, Intense: extra severity costs 1 Momentum each</option>
      <option value="Area">Yes, Area: severity 1 less, and it can hit others in the same zone for 1 Momentum each</option></select></div><label class="chk" id="kOneW" hidden>
      <input id="kOne" type="checkbox"> Used in one hand<span class="hint">: a two-handed weapon, Difficulty +1</span></label>
      <label class="chk" id="kEscW" hidden><input id="kEsc" type="checkbox"> <span id="kEscL"></span></label><label class="chk">
      <input id="kO" type="checkbox"> Opposed<span class="hint">: the target is aware and defending in melee, or is in cover</span></label>
      <label class="chk" id="kFarW" hidden><input id="kFar" type="checkbox" checked> From Medium range or further<span class="hint">: the target is prone</span></label><div id="kOpp" hidden>
      <label for="kDF">Target's focus for the defense</label><select id="kDF"></select><div class="two">
      <span>${field("kOS", "Target\'s successes (this becomes the Difficulty)", "", 0, 9)}</span><span>${numStep("kDB", "Extra dice the target buys", 0, 0, 3)}</span></div>
      <label class="chk" id="kDMW"><input id="kDM" type="checkbox" checked> Pay with Momentum first, then add Threat</label>
      <p class="hint" id="kTal" hidden></p><div class="trkBtns"><button type="button" class="btn" data-k="defroll">Roll for the target</button><button type="button" class="btn" data-k="defcall" id="kDefCall" hidden></button>
      <button type="button" class="btn" data-k="defre" id="kDefRe" hidden></button></div><div id="kDefDice"></div>
      <p class="sub" id="kOR"></p></div><div class="rBar"><p class="k-readout kRo" id="kRo"></p><p class="out" id="kSum"></p><div class="trkBtns k-foot">
      <button type="button" class="btn pri" data-k="go">Roll to hit</button></div></div><p class="cite">Rules: Core pp. 239, 241, 290 to 293 and 347.</p>`,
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
      .map((w, i) => {
        const io = injuryOpts(w),
          inj = io.length > 1 ? "" : io[0] + " only",
          dropped = list(A && A.dropped).includes(w.name);
        return html`<option value="${i}" data-name="${w.name}" data-num="${w.severity ?? ""}" data-unit="Sev" data-detail="${[w.type, inj, w.qualities, dropped ? "dropped: pick it up first" : ""].filter(x => x && String(x).trim()).join(", ")}">
            ${w.name} (${[w.type, (w.injury || "") + " " + (w.severity ?? ""), w.qualities].filter(x => x && String(x).trim()).join(", ")})${dropped ? ", dropped: pick it up first" : ""}</option>`;
      })
      .join("");
    const last = (A && A.lastAtk) || {},
      wi = weaponsFor(A).findIndex(w => w.name === last.w),
      foe = A && f.find(x => crewSide(x) !== crewSide(A) && !x.defeated),
      tPick = keepT || (f.some(x => x.id === last.t) ? last.t : foe ? foe.id : "");
    if (wi >= 0) {
      $("#kW").value = String(wi);
      $("#kW").options[wi].textContent += ", last used";
    }
    $("#kT").innerHTML = f
      .map(x => {
        const sm = x.stressMax || 0;
        return html`<option value="${x.id}"${x.id === tPick ? " selected" : ""} data-num="${sm ? x.stress || 0 : ""}" data-unit="Stress" data-detail="${sm ? "Out of " + sm : cap(x.kind === "pc" ? "player character" : x.kind || "")}">${x.name}</option>`;
      })
      .join("");
  }
  // 32nd century: the Prepare switch between pistol and rifle (Technical Manual p. 43; R129)
  const ro = rifleOpts(A, campYear(), WEAPONS()),
    adv = A && !crewSide(A);
  $("#kRifle").hidden = !ro.length;
  $("#kRifle").innerHTML = ro
    .map((o, i) =>
      o.toRifle
        ? html`<button type="button" class="btn" data-k="${"rifle" + i}"${adv && state.threat < 2 ? " disabled" : ""}>Rifle mode: ${o.rifle} (Prepare, ${adv ? "spend 2 Threat" : "+2 Threat"})</button>${oonOk(A, state.missionNo || 1) ? html`<button type="button" class="btn" data-k="${"rifle" + i + "n"}">Rifle mode, Out of Necessity: no Threat (once a mission)</button>` : ""}`
        : html`<button type="button" class="btn" data-k="${"rifle" + i}">Back to ${o.pistol} (Prepare)</button>`
    )
    .join("");
  const lastI = A && A.lastAtk && weaponsFor(A)[+$("#kW").value] && weaponsFor(A)[+$("#kW").value].name === A.lastAtk.w ? A.lastAtk.i : "";
  const wNow = weaponsFor(A)[+$("#kW").value],
    io = injuryOpts(wNow),
    setting = io.length > 1 && !isMelee(wNow || {}),
    dCost = deadlyWords(A).text;
  $("#kI").innerHTML = io
    .map(o => {
      const word = setting ? (o === "Stun" ? "Set to stun" : "Set to kill") : o,
        det = o === "Deadly" ? (setting ? "Deadly: " : "") + dCost : setting ? "Stun" : "";
      return html`<option value="${o}" data-detail="${det}"${o === lastI ? raw(" selected") : ""}>${word}</option>`;
    })
    .join("");
  $("#kIL").textContent = setting ? "Setting" : "Injury";
  // one injury only: no choice, a readout that says what it does and costs
  // the row once tiles have wrapped it; the select itself before that (reset first: an earlier weapon may have hidden it)
  $("#kI").hidden = false;
  ($("#kI").closest(".k-row") || $("#kI")).hidden = io.length < 2;
  $("#kIL").hidden = io.length < 2;
  $("#kIRo").hidden = io.length > 1;
  if (io.length < 2) {
    $("#kIRoK").textContent = io[0];
    $("#kIRoT").textContent = io[0] === "Deadly" ? "This weapon only kills. It " + dCost + "." : "This weapon only stuns.";
  }
}
function attackInput(ev) {
  const id = ev && ev.target ? ev.target.id : "";
  if (id === "kA") attackFill(true);
  else if (id === "kW") attackFill(false);
  if (id === "kA" || id === "kT" || id === "kW") {
    // the defence belongs to the target that rolled it, with that weapon's attribute: a new one is rolled
    $("#kDefDice").innerHTML = "";
    $("#kDefRe").hidden = true;
    $("#kOS").value = "";
    $("#kOR").textContent = "";
    dlg.atkOid = "";
  }
  const A = state.chars.find(x => x.id === $("#kA").value),
    w = weaponsFor(A)[+$("#kW").value] || {},
    charge = hasQ(wQual(w), "Charge"),
    m = isMelee(w),
    T = state.chars.find(x => x.id === $("#kT").value);
  $("#kSame").hidden = !(A && T && crewSide(A) === crewSide(T));
  $("#kSame").textContent = T ? T.name + " is on the same side." : "";
  // a melee attack is opposed when the target can defend itself, so that is the default (Core p. 290); the GM can untick it
  if (!ev || id === "kA" || id === "kW") $("#kO").checked = m;
  if (!ev || ["kA", "kW", "kT"].includes(id)) {
    const fs = list(T && T.focuses),
      pick = focusFor(fs, {melee: m, defend: true});
    $("#kDF").innerHTML =
      html`<option value="">None applies</option>${fs.map(f => html`<option${f === pick ? " selected" : ""}>${f}</option>`)}`;
    $("#kDF").disabled = !fs.length;
  }
  $("#kOpp").hidden = !$("#kO").checked;
  // a player character on the players' side rolls their own defence on their phone, when one is connected (DESIGN, the
  // player's seat); the result fills in the successes (shipfire.js playerOpp)
  $("#kDefCall").hidden = !(local && T && crewSide(T) && isCrew(T));
  if (T) $("#kDefCall").textContent = "Ask " + T.name + "'s phone";
  // the defender's own melee talents (Core pp. 151 and 153): Warrior's Spirit and The Ushaan re-roll when they buy dice by adding Threat
  const dt = T && m ? defTalent(T) : "";
  $("#kDMW").hidden = !T || !crewSide(T);
  $("#kTal").hidden = !dt;
  if (dt)
    $("#kTal").textContent =
      T.name +
      " has " +
      dt +
      (crewSide(T) ? ": when they buy dice by adding Threat to defend, they may re-roll " : ": when they buy dice by spending Threat to defend, they may re-roll ") +
      (dt === "The Ushaan" ? "any of their dice." : "the whole pool.") +
      " If they roll real dice, type their successes after it.";
  $("#kChW").hidden = !charge;
  if (!charge) $("#kCh").value = "";
  // batch 6: a two-handed weapon in one hand (Core p. 241); Escalation, as gear (p. 239) or an NPC's option (p. 347)
  const esc = atkEsc(A, w);
  $("#kOneW").hidden = !/^2H$/i.test(String(w.size || "").trim());
  if (!ev || id === "kA" || id === "kW") {
    $("#kOne").checked = false;
    $("#kEsc").checked = !!esc && esc.gear; // gear is paid as it is obtained: ticked the first time; an NPC's option is the GM's choice
  }
  $("#kEscW").hidden = !esc;
  $("#kEscL").textContent = esc ? esc.label : "";
  // the target's position (Core pp. 288 and 289): guarded, prone; the attacker within Reach adds 1 in the roll itself (p. 286)
  $("#kFarW").hidden = !(T && stanceOf(T).prone && !m);
  // opposed: the defender rolls first and their successes are the Difficulty (Core pp. 256 and 290); nothing is assumed
  const wait = $("#kO").checked && $("#kOS").value.trim() === "",
    st = atkStance(T, m),
    one = oneHandDiff(w, $("#kOne").checked),
    diff = ($("#kO").checked ? Math.max(0, num("kOS", 0)) : m ? 1 : 2) + st.diff + one,
    deadly = $("#kI").value === "Deadly",
    escT = esc && $("#kEsc").checked && !esc.gear && !(A && A.ally) ? esc.n : 0,
    dw = deadlyWords(A),
    // an adversary needs the Threat for a Deadly attack, from Personal Threat or the pool in the order set on the card (Core p. 346); the Escalation option is the pool's
    // (ruling R191). A rule that may make it free is the roller's to tick, so it doesn't block here.
    dNeed = deadly && !dw.free && !dw.maybe.length ? 1 : 0,
    broke = A && (state.threat < escT || (!crewSide(A) && !threatPay(A, dNeed, state.threat - escT, false, ptPays(A)).ok));
  $("#kSum").textContent =
    "Difficulty " +
    diff +
    (T ? " against " + T.name : "") +
    (m ? ": the target must be within Reach" : ": the target must be in line of sight") +
    (st.why.length ? " (" + T.name + " " + st.why.join("; ") + ")" : "") +
    "." +
    (A && reachDiff(A, m) ? " " + A.name + " is within Reach of an enemy: the roll adds 1." : "") +
    (one ? " In one hand: +1." : "") +
    (deadly ? " Deadly " + dw.text + "." : "");
  // Trek words (owner, 12-11): a ranged attacker opens fire, a melee one closes in
  if (A) $("#dlgTitle").textContent = A.name + (m ? " closes in" : " opens fire");
  $("#kRo").innerHTML = html`<span class="k-ro-key">${m ? "Melee" : "Ranged"}</span><span>${m ? "Daring" : "Control"}</span><span>Security</span><span class="k-ro-key">Difficulty</span><span class="k-ro-num">${wait ? "?" : String(diff)}</span>`;
  if (wait)
    $("#kSum").textContent =
      "Opposed: " + (T ? T.name : "the target") + " defends first. Roll for them" + ($("#kDefCall").hidden ? "" : ", ask their phone") + ", or type their successes (real dice). Their successes are the Difficulty.";
  $("#kSum").textContent += cumbNote(w);
  // Telepathic Projection can't reach a mind immune to telepathy (Core p. 156; A&A p. 16); the others are the GM's call
  const tmind = T && /telepathic projection/i.test(w.name || "") ? telepathyMind(T, speciesName(T)) : null;
  if (tmind)
    $("#kSum").textContent +=
      " " + T.name + ": " + tmind.why + " (" + tmind.p + ")" +
      (tmind.k === "immune" ? ", so Telepathic Projection has no effect on them." : tmind.k === "unread" ? ". Whether Telepathic Projection harms them is your call." : ". You may make it harder.");
  $("#kSum").className = broke || (tmind && tmind.k === "immune") ? "alert" : "out";
  if (broke) $("#kSum").textContent += " You have " + state.threat + " Threat: " + (escT ? "not enough to add " + w.name + (deadly ? " and attack Deadly" : "") + "." : "choose Stun, or add Threat first.");
  $('[data-k="go"]').disabled = !!broke || wait;
  rowMarks();
}
// the rifle-mode switch (Technical Manual p. 43; R129): Escalation 2 each time to rifle mode, paid now; back is free
function rifleDo(b) {
  const A = state.chars.find(x => x.id === $("#kA").value),
    o = rifleOpts(A, campYear(), WEAPONS())[parseInt(b.dataset.k.slice(5), 10)];
  if (!A || !o) return;
  const adv = !crewSide(A),
    // Out of Necessity (Species p. 61; ruling R122): no Escalation, once a mission
    oon = o.toRifle && /n$/.test(b.dataset.k) && oonOk(A, state.missionNo || 1);
  if (o.toRifle && !oon && adv && state.threat < 2) return;
  const w = rifleSwitch(A, o, WEAPONS());
  if (oon) A.oonM = state.missionNo || 1;
  else if (o.toRifle) state.threat = adv ? state.threat - 2 : state.threat + 2;
  addLog(A.name + (o.toRifle ? " switches to rifle mode: " + w.name + " (Prepare minor action; " + (oon ? "Out of Necessity, used for this mission: no Escalation, Species p. 61" : "Escalation, " + (adv ? "2 Threat spent" : "+2 Threat")) + ")." : " switches back to the " + w.name + " (Prepare minor action)."), A.sceneId);
  save();
  pools();
  renderRoster();
  attackFill(true);
  const wi = weaponsFor(A).findIndex(x => x.name === w.name);
  if (wi >= 0) $("#kW").value = String(wi);
  attackFill(false);
}
onDlg("k", b => {
  if (/^rifle\d+n?$/.test(b.dataset.k)) return rifleDo(b); // n: Out of Necessity (R122)
  const A = state.chars.find(x => x.id === $("#kA").value),
    T = state.chars.find(x => x.id === $("#kT").value),
    w = weaponsFor(A)[+$("#kW").value];
  if (!A || !T || !w) return;
  const m = isMelee(w);
  if (b.dataset.k === "defcall") return defCall(A, T, w, b);
  if (b.dataset.k === "defroll" || b.dataset.k === "defre") {
    const at = m ? "daring" : "control",
      tn = (T.attributes[at] || 0) + (T.departments.security || 0),
      foc = $("#kDF").value,
      again = b.dataset.k === "defre" && dlg.def && dlg.def.t === T.id,
      db = diceBuy(0, num("kDB", 0)),
      crew = crewSide(T),
      useM = crew && $("#kDM").checked ? Math.min(state.momentum, db.cost) : 0,
      addT = crew ? db.cost - useM : 0,
      // bought dice: a player or an ally pays Momentum or adds Threat, an adversary spends Threat (Core pp. 255 and 347); an NPC with Personal
      // Threat may pay from that, ally or adversary, in the order set on its card (pp. 346 and 347)
      tPay = threatPay(T, crew ? addT : db.cost, state.threat, crew, ptPays(T));
    if (!again && !tPay.ok) {
      $("#kOR").textContent =
        "Not enough Threat: " + db.cost + " for " + db.buy + (db.buy === 1 ? " die" : " dice") + ", and you have " + state.threat + (tPay.personal ? " and " + tPay.personal + " Personal Threat" : "") + ".";
      return;
    }
    // The Ushaan re-rolls any number of the dice (Core p. 151): only the ticked ones; Warrior's Spirit re-rolls the pool (p. 153)
    const ush = again && defTalent(T) === "The Ushaan" && list(dlg.def.d).length,
      pick = ush ? [...document.querySelectorAll("#kDefDice [data-dd]")].filter(x => x.checked).map(x => +x.dataset.dd) : [];
    if (ush && !pick.length) {
      $("#kOR").textContent = "Tick the dice to re-roll first.";
      return;
    }
    if (!again) {
      state.momentum -= useM;
      const pn = npcPay(T, tPay, {prophets: false}); // Interlink Node, Nalok's rule (roster.js)
      if (pn) addLog(T.name + " buys defense dice:" + pn, cur().id);
      // an NPC spends Threat where a player character would add it (Core p. 347), so its bought dice count too (p. 153)
      dlg.def = {t: T.id, n: db.n, threat: addT > 0 || (!crew && db.cost > 0), used: false};
    } else dlg.def.used = true;
    const d = ush ? dlg.def.d.map((v, i) => (pick.includes(i) ? d20() : v)) : Array.from({length: again ? dlg.def.n : db.n}, d20),
      rolled = d.reduce((x, v) => x + scoreDie(v, tn, T.departments.security || 0, !!foc), 0) + extraOf(T, at),
      s = defendSuccesses(rolled, T, at), // Fatigued sets 1 less, or none with the shut-down attribute (Core pp. 256 and 278)
      fat = s !== rolled ? (shutAttrs(T).includes(at) ? ", none: " + cap(at) + " is shut down while Fatigued" : ", 1 less for Fatigued") : "";
    $("#kOS").value = s;
    $("#kOR").textContent =
      T.name +
      " rolled " +
      d.join(" and ") +
      " against " +
      tn +
      " (" +
      cap(at) +
      " + Security, " +
      (foc ? "focus " + foc : "no focus") +
      "): " +
      rolled +
      (rolled === 1 ? " success" : " successes") +
      fat +
      ". Difficulty " +
      s +
      ".";
    addLog(
      T.name +
        (again ? " re-rolled their defense with " + defTalent(T) + ": " : " defended: rolled ") +
        d.join(", ") +
        (foc ? " with " + foc : "") +
        ", " +
        s +
        (s === 1 ? " success." : " successes.") +
        (!again && db.cost ? (useM ? " " + useM + " Momentum spent." : "") + (payWords(tPay) ? " Threat: " + payWords(tPay) + "." : "") : ""),
      cur().id
    );
    // Warrior's Spirit or The Ushaan: one re-roll of the defence, when the dice were bought by adding Threat
    const dt = m ? defTalent(T) : "",
      can = !!dt && dlg.def.threat && !dlg.def.used,
      sec = T.departments.security || 0;
    dlg.def.d = d;
    $("#kDefRe").hidden = !can;
    $("#kDefRe").textContent = dt + ": re-roll " + (dt === "The Ushaan" ? "the ticked dice" : "the whole pool");
    // The Ushaan: the dice that scored nothing are ticked to start with; the player may change that
    $("#kDefDice").innerHTML =
      can && dt === "The Ushaan"
        ? html`<p class="sub">Dice to re-roll:</p><div class="row">${d.map((v, i) => html`<label class="chk"><input type="checkbox" data-dd="${String(i)}"${scoreDie(v, tn, sec, !!foc) ? "" : " checked"}> ${String(v)}</label>`)}</div>`
        : "";
    save();
    pools();
    attackInput({target: $("#kOS")}); // as if the successes were typed: keeps Opposed and the defender's focus as they are
    return;
  }
  // an NPC's Deadly attack needs 1 Threat, and an Escalation option 1 more; an opposed attack waits for the defence
  if ($('[data-k="go"]').disabled) return attackInput();
  const esc = atkEsc(A, w);
  if (esc && $("#kEsc").checked) escPay(A, w, esc);
  dlg.atk = {
    targetId: T.id,
    attackerId: A.id,
    charge: $("#kChW").hidden ? "" : $("#kCh").value,
    by: A.name,
    weapon: w,
    deadly: $("#kI").value === "Deadly",
    melee: m,
    opposed: $("#kO").checked,
    st: atkStance(T, m),
    sevAdded: 0,
    warned: false
  };
  A.lastAtk = {w: String(w.name || ""), i: String($("#kI").value), t: String(T.id)}; // remembered for the next attack (saved with the character)
  const diff = (dlg.atk.opposed ? Math.max(0, num("kOS", 0)) : m ? 1 : 2) + dlg.atk.st.diff + oneHandDiff(w, $("#kOne").checked);
  closeDlg();
  panelPart("combat");
  openRoll(A);
  roll.attack = dlg.atk;
  roll.focusPick = focusFor(A.focuses, {weapon: w, melee: m}); // e.g. Hand Phasers for a phaser, Hand-to-Hand for a bat'leth
  $("#rFocus").checked = !!roll.focusPick;
  $("#rAttr").value = w.attr || (m ? "daring" : "control"); // Telepathic Projection uses Presence (rules.js speciesWeapons)
  // Nerve Pinch may use Science or Medicine instead of Security (Core p. 154): start on the best of the three
  $("#rDept").value = w.nerve ? ["security", "science", "medicine"].reduce((a, k) => ((A.departments || {})[k] > (A.departments || {})[a] ? k : a), "security") : "security";
  $("#rDiff").value = diff;
  rollFill();
  rollInput();
  $("#dlgTitle").textContent = A.name + (m ? " strikes at " : " fires on ") + T.name; // Trek words (owner, 12-11)
});
function attackBox(ok, mom, fail) {
  const a = roll.attack;
  if (!a) return "";
  const T = state.chars.find(x => x.id === a.targetId);
  if (!T) return "";
  if (!ok) return a.opposed && fail > 0 ? oppWinBox(a, T, fail) : "";
  const qs = pQuals(a),
    cost = hasQ(qs, "Intense") ? 1 : 2,
    bonus = ((a.st && a.st.mom) || 0) + gBonus(), // a prone target hit in melee or at Close range: bonus Momentum, never saved (p. 288)
    avail = mom + bonus,
    maxAdd = Math.min(2, Math.floor(avail / cost)),
    others = hasQ(qs, "Area") ? fighters().filter(x => x.id !== T.id && x.id !== a.attackerId) : [],
    dis = disarmOpts(T),
    ms = measuredOn(a);
  const notes = [
    hasQ(qs, "Piercing") ? "Piercing: it ignores Protection" : "",
    a.charge === "Area" ? "1 less for the Area charge" : "",
    bonus ? (gBonus() ? "talents" + (a.st && a.st.mom ? " and a prone target" : "") : "the target is prone") + ": " + bonus + " bonus Momentum to spend on this hit, never saved" : ""
  ].filter(Boolean);
  const areaBox = x => html`<label class="chk"><input class="kArea" type="checkbox" value="${x.id}"> ${x.name}</label>`;
  return html`<div class="atkBox atkHit kBox rSec">${notes.length ? html`<p class="sub">${notes.join("; ")}.</p>` : ""}
    ${maxAdd ? html`<label for="kAdd">Spend Momentum on extra severity (${cost} each, at most +2)</label><select id="kAdd">${Array.from({length: maxAdd + 1}, (_, i) => html`<option value="${i}">+${i}${i ? " for " + i * cost + " Momentum" : ""}</option>`)}</select>` : ""}
    ${others.length && avail ? html`<p class="sub" style="margin:8px 0 0">Area: also hit others in the same zone, 1 Momentum each (Core p. 241)</p>${others.map(areaBox)}` : ""}
    ${dis.length && avail ? html`<label for="kDis">Disarm: they drop a weapon within Reach</label><select id="kDis"><option value="">No</option>${dis.map((d, i) => html`<option value="${i}" data-name="${d.name}" data-detail="${d.cost} Momentum">${d.name} for ${d.cost} Momentum</option>`)}</select>` : ""}
    ${ms ? html`<label class="chk"><input id="kMeas" type="checkbox"> Measured Strike: 2 less Severity, and a complication on the target</label>` : ""}
    <p class="sub" id="kLeft"></p>${
      roll.setup && roll.setup.side === "gm"
        ? html`<label class="chk"><input id="kToT" type="checkbox" checked> Leftover Momentum goes to Threat<span class="hint"> when the hit is applied (an NPC can't save Momentum)</span></label>`
        : ""
    }
    <p class="sub" id="kWarn"></p></div>`;
}
// the Momentum this hit's choices cost, and what is left (Core pp. 241 and 293)
function attackSpend(a) {
  const T = state.chars.find(x => x.id === a.targetId),
    cost = hasQ(pQuals(a), "Intense") ? 1 : 2,
    add = $("#kAdd") ? +$("#kAdd").value : 0,
    area = [...document.querySelectorAll(".kArea:checked")].map(el => state.chars.find(x => x.id === el.value)).filter(Boolean),
    dis = $("#kDis") && $("#kDis").value !== "" ? disarmOpts(T)[+$("#kDis").value] : null;
  const spent = add * cost + area.length + (dis ? dis.cost : 0),
    meas = !!$("#kMeas") && $("#kMeas").checked && !!measuredOn(a);
  // bonus Momentum goes first and can't be saved, so only the roll's own Momentum is ever left over
  const bonus = ((a.st && a.st.mom) || 0) + gBonus();
  return {T, add, area, dis, meas, spent, left: Math.min(roll.mom, roll.mom + bonus - spent)};
}
// Measured Strike (c24 p. 22): the attacker aimed this turn before attacking; the Severity drops by 2 for a complication
function measuredOn(a) {
  const A = a && charById(a.attackerId);
  return !!A && hasTalent(A, "Measured Strike") && !!stanceOf(A).aim && stanceOf(A).aim === charRound(A);
}
const measSev = (base, x) => Math.max(1, base + x.add - (x.meas ? 2 : 0));
function attackCalc() {
  if (!roll || !roll.attack || !$("#kLeft")) return;
  const x = attackSpend(roll.attack);
  const crew = roll.setup && roll.setup.side !== "gm",
    put = crew ? Math.min(x.left, Math.max(0, 6 - state.momentum)) : x.left;
  $("#kLeft").textContent =
    x.left < 0
      ? "That is " + -x.left + " Momentum more than you have."
      : (x.spent ? x.spent + " spent. " : "") +
        (x.left > 0
          ? x.left + " left: " + (crew ? "it goes to the pool (" + state.momentum + " to " + (state.momentum + put) + " of 6" + (put < x.left ? ", " + (x.left - put) + " lost" : "") + ")" : "it can go to Threat") + " when you apply the hit."
          : x.spent ? "None left." : "");
  const ap = $('[data-r="applyhit"]');
  if (!ap) return;
  ap.disabled = x.left < 0;
  if ($("#kToT")) $("#kToT").closest("label").hidden = x.left <= 0;
  ap.textContent = "Apply severity " + measSev(atkBase(roll.attack), x) + " to " + x.T.name + ($("#kToT") && $("#kToT").checked && x.left > 0 ? ", " + x.left + " to Threat" : "");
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
  const toThreat = $("#kToT") && $("#kToT").checked && x.left > 0 ? x.left : 0,
    crewLeft = roll.setup && roll.setup.side !== "gm" && x.left > 0 ? x.left : 0,
    toPool = Math.min(crewLeft, Math.max(0, 6 - state.momentum)); // the players' leftover is saved as the hit lands (pool of 6, Core p. 261)
  const sev = measSev(atkBase(a), x),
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
      (x.dis ? " Disarm: " + T.name + " drops " + (x.dis.named ? "their " : "") + x.dis.name + " within Reach." : "") +
      (x.meas ? " Measured Strike: 2 less Severity, and " + T.name + " takes a complication." : "") +
      (toThreat ? " " + toThreat + " Momentum left over added to Threat." : "") +
      (crewLeft ? " " + toPool + " Momentum saved to the pool" + (crewLeft > toPool ? "; " + (crewLeft - toPool) + " lost, the pool is full." : ".") : ""),
    cur().id,
    roll.logId
  );
  // Multi-Limbed (p. 352): a successful attack adds 1 Threat
  const A = charById(a.attackerId),
    limbs = !!A && !isCrew(A) && npcRules(A).multiLimbed;
  if (limbs) addLog(A.name + " is Multi-Limbed: the hit adds 1 Threat.", cur().id);
  if (toThreat || limbs || toPool) {
    state.threat += toThreat + (limbs ? 1 : 0);
    state.momentum += toPool;
    save();
    pools();
  }
  roll = null;
  hitDlg(T);
  hitReq.from = from;
  $("#hSev").value = sev;
  $("#hType").value = type;
  $("#hName").value = name;
  if ($("#hPierce")) $("#hPierce").checked = pierce;
  if ($("#hCover")) $("#hCover").checked = !!(a.st && a.st.prot); // prone in cover: +1 Protection (p. 288)
  dlg.hitNext = x.area.map(c => ({id: c.id, sev, type, name, pierce, from}));
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
// the defender won an opposed attack (Core pp. 256 and 290): they gain 1 Momentum per success short. They may spend 2 to
// Counterattack, hitting the attacker with one of their weapons, or spend it on anything else, as if they had succeeded (p. 256);
// what isn't spent is saved (crew: the Momentum pool; NPCs: Threat)
function oppWinBox(a, T, gain) {
  const A = state.chars.find(x => x.id === a.attackerId),
    crew = crewSide(T),
    ws = weaponsFor(T).filter(w => !list(T.dropped).includes(w.name)),
    first = Math.max(
      0,
      ws.findIndex(w => isMelee(w) === a.melee)
    ),
    // 2 for the Counterattack: what they won first, the rest from the pool (Core p. 261), or Threat for an adversary (p. 265)
    can = gain + (crew ? state.momentum : state.threat) >= 2,
    save = crew ? "Save " + gain + " to the Momentum pool" : "Add " + gain + " to Threat";
  roll.oppN = gain;
  if (roll.oppDone) return html`<p class="alert">Miss. ${roll.oppDone}</p>`;
  return html`<div class="atkBox kBox"><p><b>Miss.</b> ${T.name} won the opposed task and gains ${gain} Momentum (Core p. 256).</p>${
    can && A && ws.length
      ? html`<p class="sub" style="margin:8px 0 0">Counterattack: ${T.name} spends 2${gain < 2 ? " (" + gain + " of it, and " + (2 - gain) + (crew ? " from the pool" : " Threat") + ")" : " of it"} to hit ${A.name} back (Core p. 290)${gain > 2 ? html`; the other ${gain - 2} ${crew ? "go to the Momentum pool" : "go to Threat"}` : ""}.</p>
        <div class="two"><span><label for="kCW">Weapon</label><select id="kCW">${ws.map((w, i) => html`<option value="${i}"${i === first ? " selected" : ""}>${w.name} (${w.injury || ""} ${w.severity ?? ""})</option>`)}</select></span>
        <span><label for="kCI">Injury</label><select id="kCI"><option>Stun</option><option>Deadly</option></select></span></div>
        <div class="trkBtns"><button type="button" class="btn pri" data-r="counter">Counterattack ${A.name}</button>`
      : html`<div class="trkBtns">`
  }<button type="button" class="btn${can && A && ws.length ? "" : " pri"}" data-r="oppbank">${save}</button></div><p class="sub">In melee, ${T.name} may instead move out of Reach (Core p. 290). The Momentum can also go on any other spend: save it first, then spend it (p. 256).</p><p class="sub" id="kCWarn"></p></div>`;
}
function oppKeep(T, n) {
  if (n <= 0) return "";
  if (!crewSide(T)) {
    state.threat += n;
    return n + " added to Threat.";
  }
  const put = Math.min(n, 6 - state.momentum);
  state.momentum += put;
  return put + " saved to the Momentum pool" + (put < n ? " (it is full)." : ".");
}
onDlg("r=oppbank", () => {
  if (!roll || !roll.attack || roll.oppDone) return;
  const T = state.chars.find(x => x.id === roll.attack.targetId),
    gain = roll.oppN || 0;
  if (!T) return;
  roll.oppDone = T.name + " won: " + oppKeep(T, gain);
  addLog(T.name + " won the opposed attack: " + roll.oppDone.replace(/^.*?won: /, ""), cur().id);
  save();
  pools();
  rollShow();
});
onDlg("r=counter", () => {
  if (!roll || !roll.attack || roll.oppDone) return;
  const a = roll.attack,
    T = state.chars.find(x => x.id === a.targetId),
    A = state.chars.find(x => x.id === a.attackerId),
    gain = roll.oppN || 0;
  const more = Math.max(0, 2 - gain), // from the pool or Threat
    crewT = crewSide(T);
  if (!T || !A || (crewT ? state.momentum : state.threat) < more) return;
  const w = weaponsFor(T).filter(x => !list(T.dropped).includes(x.name))[+$("#kCW").value],
    type = $("#kCI").value,
    deadly = type === "Deadly";
  if (!w) return;
  if (deadly && !injuryOpts(w).includes("Deadly")) return ($("#kCWarn").textContent = w.name + " can only Stun.");
  // Deadly: crew and allies add 1 Threat, adversaries spend 1 (Core p. 290), from Personal Threat or the pool in the order set on the card (pp. 346 and 347);
  // Killer's Instinct and the like make it free (p. 153, for NPCs too, p. 349; rules.js deadlyFreeBy)
  const dCost = deadly && !deadlyWords(T).free ? 1 : 0,
    dPay = threatPay(T, dCost, state.threat - (crewT ? 0 : more), crewSide(T), ptPays(T));
  if (!dPay.ok) return ($("#kCWarn").textContent = "A Deadly counterattack costs 1 Threat, and you have " + (state.threat - (crewT ? 0 : more)) + ".");
  if (crewT) state.momentum -= more;
  else state.threat -= more;
  const dNote = dCost ? payThreat(T, dCost, crewSide(T)).note || "" : "";
  const kept = oppKeep(T, gain - 2),
    wn = w.name.replace(/\s*\(.*\)$/, "");
  addLog(T.name + " won the opposed attack and counterattacks " + A.name + " with " + wn + (dCost ? " (Deadly: " + payWords(dPay) + ")" : "") + (more ? " (" + more + (crewT ? " Momentum from the pool" : " Threat") + ")" : "") + (kept ? ". " + kept : ".") + dNote, cur().id);
  save();
  pools();
  roll = null;
  hitDlg(A);
  hitReq.from = T.name + " counterattacked with " + wn;
  $("#dlgTitle").textContent = "Counterattack: " + T.name + " hits " + A.name;
  $("#hSev").value = +w.severity || 1;
  $("#hType").value = type;
  $("#hName").value = (deadly ? "" : "Stunned by ") + wn + (deadly ? " wound" : "");
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});

// the defence on the defender's phone: Daring (melee) or Control (ranged) + Security, with the focus picked here; the phone
// rolls it like a called roll and sends back its successes (Core p. 290)
async function defCall(A, T, w, b) {
  const m = isMelee(w),
    oid = uid();
  dlg.atkOid = oid;
  b.disabled = true;
  const sent = await pushTo(T, {
    kind: "call",
    attr: m ? "daring" : "control",
    dept: "security",
    diff: 0,
    focus: $("#kDF").value,
    what: "Defend against " + A.name + "'s " + (w.name || "attack"),
    opp: {oid}
  });
  b.disabled = false;
  $("#kOR").textContent = sent
    ? "Sent to " + T.name + "'s phone. Their successes fill in here when they roll."
    : "Nobody has " + T.name + " open on a phone. Roll for them, or ask them to roll and type their successes.";
  if (sent) addLog("Asked " + T.name + "'s phone to roll their defense against " + A.name + ".", cur().id);
  rowMarks();
}
