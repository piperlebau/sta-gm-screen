// ---- starship combat: firing a ship's weapons (Core pp. 226 to 229 and 302 to 307), weapon building, Persistent damage
// Quality notes are short summaries in our own words; the Core Rulebook page has the full rule.
const SHIPQ = {
  "Area": "Hit more ships in the same zone: 1 Momentum for each extra target.",
  "Calibration": "Needs a Prepare minor action earlier in the same turn before it can fire.",
  "Cumbersome": "+1 Difficulty. A Cumbersome torpedo cannot be fired as a salvo.",
  "Dampening": "A hit takes away the target's Reserve Power.",
  "Depleting": "Never makes the target shaken, but extra damage costs only 1 Momentum a point.",
  "Devastating": "Breaches from this weapon are +1 Difficulty to repair.",
  "Hidden": "Concealed from scans; finding it is a scan at the listed Difficulty.",
  "High Yield": "If the hit breaches a system, add one more breach.",
  "Intense": "Extra damage costs only 1 Momentum a point.",
  "Jamming": "Until the round ends, the target's tasks assisted by Comms or Sensors are +1 Difficulty.",
  "Persistent": "Spend 1 to 3 Momentum: for that many rounds, the target takes half the weapon's damage again at the end of each round.",
  "Piercing": "Ignores the target's Resistance.",
  "Slowing": "Until the round ends, the target's crew cannot Keep the Initiative.",
  "Spread": "Devastating Attack costs 1 Momentum instead of 2, and can be bought more than once.",
  "Versatile": "A hit gains that much bonus Momentum, which cannot be saved."
};
// weapon building (Core pp. 226 to 229): energy type and mount, or torpedo type; damage gains the Weapons rating bonus
const ENERGY_T = [["Antiproton Beam","High Yield"],["Disruptor","Intense"],["Electromagnetic","Dampening, Piercing"],["Free Electron Laser",""],["Graviton Beam","Devastating, Piercing"],["Phase Pulse","Versatile 1"],["Phased Polaron Beam","Intense, Piercing"],["Phaser","Versatile 2"],["Proton Beam","Persistent"],["Tetryon Beam","Depleting"]];
const MOUNT_T = [["Cannons","Close",2,""],["Banks","Medium",1,""],["Arrays","Medium",0,"Area or Spread"],["Spinal Lance","Long",3,"Cumbersome"]];
const TORP_T = [["Chroniton","Long",3,"Calibration, Slowing"],["Gravimetric","Long",5,"Calibration, Cumbersome, High Yield, Piercing"],["Neutronic","Long",4,"Calibration, Dampening"],["Nuclear","Medium",3,"Calibration, Intense"],["Photon","Long",3,"High Yield"],["Photonic","Long",2,"High Yield"],["Plasma","Long",5,"Calibration, Cumbersome, Persistent"],["Polaron","Long",3,"Calibration, Piercing"],["Positron","Long",5,"Calibration, Cumbersome, Dampening"],["Quantum","Long",4,"Calibration, High Yield, Intense"],["Spatial","Medium",2,""],["Tetryonic","Long",2,"Depleting, High Yield"],["Transphasic","Long",4,"Calibration, Devastating, Piercing"],["Tricobalt","Long",6,"Area, Calibration, Cumbersome"]];
function buildWeapon(b, s){
  const sc = s.scale || 1, wb = structBonus((s.systems || {}).weapons || 0);
  if(b.kind === "energy"){ const e = ENERGY_T.find(x => x[0] === b.t) || ENERGY_T[7], m = MOUNT_T.find(x => x[0] === b.m) || MOUNT_T[1];
    return {name: e[0] + " " + m[0], type: "Energy", range: m[1], damage: sc + m[2] + wb, qualities: [e[1], m[3]].filter(Boolean).join(", "), build: b}; }
  if(b.kind === "torpedo"){ const t = TORP_T.find(x => x[0] === b.t) || TORP_T[4]; return {name: t[0] + " Torpedoes", type: "Torpedo", range: t[1], damage: t[2] + wb, qualities: t[3], build: b}; }
  return {name: "Tractor Beam", type: "Tractor Beam", range: "", damage: 0, qualities: "Strength " + Math.max(1, sc - 1), build: {kind: "tractor"}};
}
// a book weapon keeps its printed damage, moved by any change to Scale (energy only) or to the Weapons bonus
const wType = w => (w && w.type) || (/tractor/i.test((w && w.name) || "") ? "Tractor Beam" : /torpedo/i.test((w && w.name) || "") ? "Torpedo" : "Energy");
function refitWeapon(w, o, n){
  if(w.build) return buildWeapon(w.build, n);
  if(!o) return w;
  const dw = structBonus((n.systems || {}).weapons || 0) - structBonus((o.systems || {}).weapons || 0);
  if(/energy/i.test(wType(w))) return Object.assign({}, w, {damage: (+w.damage || 0) + (n.scale - o.scale) + dw});
  if(/torpedo/i.test(wType(w))) return Object.assign({}, w, {damage: (+w.damage || 0) + dw});
  return w;
}
const wQual = w => String((w && w.qualities) || "").split(/\s*,\s*/).map(s => s.trim()).filter(Boolean);
const hasQ = (qs, n) => qs.some(q => q.toLowerCase() === n.toLowerCase() || new RegExp("^" + n + " \\d+$", "i").test(q));
const versOf = qs => { const q = qs.find(q => /^versatile \d+$/i.test(q)); return q ? +q.match(/\d+/)[0] : 0; };
const qName = q => /^area or spread$/i.test(q) ? ["Area", "Spread"] : [q.replace(/\s*\d+$/, "")];
function qualityNotes(qs){ const seen = [...new Set(qs.flatMap(qName))].filter(n => SHIPQ[n]); return seen.map(n => '<li><b>' + esc(n) + '</b>: ' + esc(SHIPQ[n]) + '</li>').join(""); }
function fireQuals(w, salvo, aos){
  const raw = wQual(w), choice = raw.some(q => /^area or spread$/i.test(q)) || salvo, qs = raw.filter(q => !/^area or spread$/i.test(q));
  if(choice) qs.push(aos === "Spread" ? "Spread" : "Area");
  return [...new Set(qs)];
}
const shipWeapons = c => list(c && c.weapons).filter(w => /energy|torpedo/i.test(wType(w)));
const charById = id => state.chars.find(x => x.id === id);
const dmgCost = qs => hasQ(qs, "Intense") || hasQ(qs, "Depleting") ? 1 : 2;

// ---- the Fire dialog: weapon, target, options, then the roller here or the shooter's phone (Core p. 306)
let fire = null;
function fireDlg(c){
  fire = {shipId: c.id};
  const ws = shipWeapons(c), targets = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && !x.defeated);
  if(!ws.length){ openDlg("Fire: " + c.name, '<p>' + esc(c.name) + ' has no weapons that can fire yet.' + (/phaser|torpedo|disruptor|cannon|beam/i.test(c.notes || "") ? ' Weapons written in its notes don\'t count.' : '') + ' Add them in Edit: pick the kind, and the damage is worked out for you.</p><div class="trkBtns"><button type="button" class="btn pri" data-f="edit">Add weapons</button></div>', null, null, null); $("#dlgCancel").textContent = "Close"; return; }
  if(!targets.length){ openDlg("Fire: " + c.name, '<p>Put a target ship in this scene first.</p>', null, null, null); $("#dlgCancel").textContent = "Close"; return; }
  targets.sort((a, b) => (a.side === c.side) - (b.side === c.side));
  const crewOf = ship => state.chars.filter(x => x.sceneId === ship.sceneId && isCrew(x) && !x.defeated);
  const chk = (id, label) => '<label class="chk"><input id="' + id + '" type="checkbox"> ' + label + '</label>';
  openDlg("Fire: " + c.name,
    '<label for="fW">Weapon</label><select id="fW">' + ws.map((w, i) => '<option value="' + i + '">' + esc(w.name) + ' (' + esc([w.damage ? "damage " + w.damage : "", w.range].filter(Boolean).join(", ")) + ')</option>').join("") + '</select>' +
    '<label for="fT">Target</label><select id="fT">' + targets.map(x => '<option value="' + x.id + '">' + esc(x.name) + (x.side === c.side ? " (same side)" : "") + '</option>').join("") + '</select>' +
    (c.side === "gm" ? '' : '<label for="fBy">Who fires, at tactical</label><select id="fBy">' + crewOf(c).map(x => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join("") + '<option value="">Someone not in the roster</option></select>') +
    '<div id="fAoS"><label for="fAoSel">Area or Spread, chosen before rolling</label><select id="fAoSel"><option>Area</option><option>Spread</option></select></div>' +
    '<div id="fSalvoW">' + chk("fSalvo", "Fire a salvo: 3 Threat instead of 1, +1 damage, and Area or Spread") + '</div>' +
    chk("fOpp", "Opposed: the target is taking Evasive Action or using Defensive Fire") +
    '<div id="fOppBox"><label for="fOK">How the target resists</label><select id="fOK"><option value="evasive">Evasive Action: Daring + Conn, ship\'s Structure + Conn</option><option value="dfire">Defensive Fire: Daring + Security, ship\'s Weapons + Security</option></select>' +
      '<div id="fOWrow"><label for="fOW">Who rolls for the target</label><div class="addRow"><select id="fOW"></select><button type="button" class="btn" data-f="oppcall">Send to their phone</button></div></div>' +
      '<div class="two"><span>' + field("fOS", "Target's successes (this sets the Difficulty)", 1, 0, 12) + '</span><span><label>&nbsp;</label><button type="button" class="btn" data-f="defroll" id="fDefRoll" style="width:100%">Roll for the target</button></span></div><p class="sub" id="fOR" aria-live="polite"></p></div>' +
    '<details id="fMore"><summary>Calibrate, this ship\'s evasive action, modulated shields, targeting</summary>' +
      chk("fCal", "Calibrate Weapons was used this turn: +1 damage") + chk("fEva", "This ship is taking Evasive Action: +1 Difficulty") + chk("fMod", "The target modulated its shields: +2 Resistance") +
      '<label for="fSys">System hit</label><select id="fSys"><option value="">Roll for it</option>' + SYS.map(k => '<option value="' + k + '">' + cap(k) + ' (Targeting Solution)</option>').join("") + '</select>' +
    '</details>' +
    '<ul class="fQ" id="fQ"></ul><p class="out" id="fSum"></p><p class="sub" id="fWarn" aria-live="polite"></p><div class="trkBtns"><button type="button" class="btn pri" data-f="go">Continue to the roll</button><button type="button" class="btn" data-f="phone" id="fPhone" hidden>Send to their phone</button></div>',
    null, null, fireInput);
  $("#dlgCancel").textContent = "Cancel";
}
function fireNow(){
  const c = charById(fire.shipId), w = shipWeapons(c)[+$("#fW").value] || {}, T = charById($("#fT").value);
  const torp = /torpedo/i.test(wType(w)), raw = wQual(w), cumb = hasQ(raw, "Cumbersome");
  const salvo = torp && !cumb && $("#fSalvo").checked, aos = raw.some(q => /^area or spread$/i.test(q)) || salvo;
  const qs = fireQuals(w, salvo, $("#fAoSel").value), opp = $("#fOpp").checked, npc = c.side === "gm";
  const mods = (cumb ? 1 : 0) + ($("#fEva").checked ? 1 : 0), base = opp ? Math.max(0, num("fOS", 1)) : (torp ? 3 : 2);
  return {c, w, T, torp, cumb, salvo, aos, qs, opp, npc, diff: base + mods, base, mods, dmg: (+w.damage || 0) + (salvo ? 1 : 0) + ($("#fCal").checked ? 1 : 0), threat: torp ? (salvo ? 3 : 1) : 0};
}
const shotOf = f => ({shipId: f.c.id, targetId: f.T.id, weapon: f.w, side: f.c.side, qs: f.qs, salvo: f.salvo, dmg: f.dmg, threat: f.threat, sys: $("#fSys").value, res: $("#fMod").checked ? 2 : 0, opp: f.opp ? $("#fOK").value : "", torp: f.torp});
function fireInput(){
  if(!fire || !$("#fW")) return;
  const f = fireNow(), again = f.npc && (f.c.sysUsed || {}).weapons, crewT = f.T && f.T.side !== "gm";
  $("#fSalvoW").hidden = !f.torp; $("#fSalvo").disabled = f.cumb; if(f.cumb) $("#fSalvo").checked = false; $("#fSalvoW").hidden = !f.torp || f.cumb;
  $("#fAoS").hidden = !f.aos; $("#fOppBox").hidden = !f.opp;
  $("#fDefRoll").hidden = !f.T || crewT || guideOn();
  $("#fOWrow").hidden = !f.opp || !crewT || !local;
  if(f.opp && crewT && local){ const keep = $("#fOW").value, crew = state.chars.filter(x => x.sceneId === f.T.sceneId && isCrew(x) && !x.defeated);
    $("#fOW").innerHTML = crew.map(x => '<option value="' + x.id + '"' + (x.id === keep ? " selected" : "") + '>' + esc(x.name) + '</option>').join(""); }
  if(!$("#fOR").dataset.done) $("#fOR").textContent = f.opp && crewT ? "The player at " + ($("#fOK").value === "evasive" ? "the helm" : "tactical") + " rolls first" + (local ? ": send it to their phone, or" : ";") + " type their successes here." : "";
  const by = $("#fBy") ? charById($("#fBy").value) : null;
  $("#fPhone").hidden = !local || f.npc || !by; if(by) $("#fPhone").textContent = "Send to " + by.name + "'s phone";
  $("#fQ").innerHTML = qualityNotes(f.qs);
  $("#fSum").textContent = (f.npc ? f.c.name + "'s crew" : "Control + Security") + ", assisted by the ship's Weapons + Security. Difficulty " + f.diff +
    (f.opp ? " (the target's " + f.base + " successes" + (f.cumb ? ", +1 Cumbersome" : "") + ($("#fEva").checked ? ", +1 Evasive Action" : "") + ")" : " (" + (f.torp ? "torpedo 3" : "energy weapon 2") + (f.cumb ? ", +1 Cumbersome" : "") + ($("#fEva").checked ? ", +1 Evasive Action" : "") + ")") +
    ". Damage " + f.dmg + " if it hits." + (f.threat ? (f.npc ? " Costs " + f.threat + " Threat." : " Adds " + f.threat + " Threat.") : "") + (again ? " Weapons already assisted a task this round: 1 more Threat to fire again." : "");
  const warn = [], br = (f.c.breaches || {}).weapons || 0;
  if(f.npc && list(f.c.conds).includes("brace")) warn.push("Braced: its next turn has no major action, so it can't fire on that turn.");
  if(f.npc && (f.c.turns || 0) >= f.c.scale) warn.push("It has used all " + f.c.scale + " of its turns this round.");
  if(br >= Math.ceil(f.c.scale / 2)) warn.push("Weapons is destroyed: tasks it assists fail.");
  if(totalBreaches(f.c) > f.c.scale) warn.push(f.c.name + " has critical damage and can take no actions.");
  if(f.T && f.w.range === "Close") warn.push("Close range only: the target must be in the same zone.");
  $("#fWarn").textContent = warn.join(" ");
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-f]"); if(!b || !fire) return;
  if(b.dataset.f === "edit"){ const c = charById(fire.shipId); fire = null; closeDlg(); if(c) editShip(c); return; }
  if(!$("#fW")) return;
  const f = fireNow(); if(!f.T) return;
  if(b.dataset.f === "defroll"){
    const T = f.T, ev2 = $("#fOK").value === "evasive", dept = ev2 ? "conn" : "security", sys = ev2 ? "structure" : "weapons";
    const tn = (T.crewAttribute || 9) + (T.crewDepartment || 2), dv = T.crewDepartment || 2, d = [d20(), d20()], s = d.reduce((a, v) => a + scoreDie(v, tn, dv, true), 0);
    const at = ((T.systems || {})[sys] || 0) + ((T.departments || {})[dept] || 0), ad = (T.departments || {})[dept] || 0, av = d20(), as = s > 0 ? scoreDie(av, at, ad, true) : 0;
    $("#fOS").value = s + as; $("#fOR").dataset.done = "1";
    $("#fOR").textContent = T.name + " rolled " + d.join(" and ") + " against " + tn + ", and the ship's die " + av + " against " + at + ": " + (s + as) + (s + as === 1 ? " success." : " successes.") + (s === 0 && as === 0 && av <= at ? " The ship's die does not count without a crew success." : "");
    addLog(T.name + " " + (ev2 ? "took evasive action" : "used defensive fire") + ": rolled " + d.join(", ") + " with ship die " + av + ", " + (s + as) + (s + as === 1 ? " success." : " successes."), cur().id);
    fireInput(); return;
  }
  if(b.dataset.f === "oppcall"){
    const P = charById($("#fOW").value), T = f.T; if(!P) return;
    const ev2 = $("#fOK").value === "evasive", dept = ev2 ? "conn" : "security", sys = ev2 ? "structure" : "weapons";
    fire.oid = uid(); b.disabled = true;
    const sent = await pushTo(P, {kind: "call", attr: "daring", dept, diff: 0, focus: "", what: (ev2 ? "Evasive Action" : "Defensive Fire") + " against " + f.c.name + "'s " + f.w.name,
      assist: {name: T.name, at: ((T.systems || {})[sys] || 0) + ((T.departments || {})[dept] || 0), ad: (T.departments || {})[dept] || 0, sys, sdept: dept}, opp: {oid: fire.oid}});
    b.disabled = false; $("#fOR").dataset.done = "1";
    $("#fOR").textContent = sent ? "Sent to " + P.name + "'s phone. Their successes fill in here when they roll." : "Nobody has " + P.name + " open on a phone. Ask them to roll, then type their successes.";
    return;
  }
  if(b.dataset.f === "phone"){
    const P = $("#fBy") ? charById($("#fBy").value) : null; if(!P) return;
    const sid = uid(), sh = Object.assign(shotOf(f), {sid, charId: P.id, by: P.name});
    b.disabled = true;
    const sent = await pushTo(P, {kind: "call", attr: "control", dept: "security", diff: f.diff, focus: "", what: "Fire " + f.w.name + " at " + f.T.name,
      assist: {name: f.c.name, at: ((f.c.systems || {}).weapons || 0) + ((f.c.departments || {}).security || 0), ad: (f.c.departments || {}).security || 0, sys: "weapons", sdept: "security"},
      shot: {sid, weapon: f.w.name, dmg: f.dmg, target: f.T.name, cost: dmgCost(f.qs), vers: versOf(f.qs), dev: hasQ(f.qs, "Spread") ? 1 : 2, devMax: hasQ(f.qs, "Spread") ? 5 : 1, per: hasQ(f.qs, "Persistent"),
        area: hasQ(f.qs, "Area") ? state.chars.filter(x => x.sceneId === f.T.sceneId && isShip(x) && x !== f.T && x !== f.c && !x.defeated).map(x => ({id: x.id, name: x.name})) : []}});
    b.disabled = false;
    if(!sent){ $("#fWarn").textContent = "Nobody has " + P.name + " open on a phone. Use Continue to the roll instead."; return; }
    const keep = Object.entries(state.shots || {}).filter(([, v]) => !v.shot.done).slice(-7);
    state.shots = Object.fromEntries(keep.concat([[sid, {shot: sh, at: Date.now()}]]));
    addLog("Called " + P.name + " to fire " + f.w.name + " at " + f.T.name + ": Control + Security, Difficulty " + f.diff + ", " + f.c.name + " assisting.", f.c.sceneId);
    fire = null; closeDlg(); save(); renderRoster(); return;
  }
  const by = f.npc ? f.c : charById($("#fBy") ? $("#fBy").value : "") || null, sh = shotOf(f);
  fire = null; closeDlg(); openRoll(by);
  if(!by) $("#rWho").value = "other-crew";
  roll.ship = sh;
  if(by && !f.npc){ $("#rAttr").value = "control"; $("#rDept").value = "security"; }
  if($("#rShip")){ $("#rShip").value = f.c.id; $("#rSys").value = "weapons"; $("#rSDept").value = "security"; }
  $("#rDiff").value = f.diff; rollFill(); rollInput();
  $("#dlgTitle").textContent = f.c.name + " fires " + f.w.name + " at " + f.T.name;
});

// ---- costs the roller adds: torpedoes (p. 228), an NPC ship using one system twice in a round (p. 297); each NPC ship roll is one of its turns
function npcSysUse(){
  const c = rollWho(), sh = $("#rShip") ? charById($("#rShip").value) : null, sys = $("#rSys") ? $("#rSys").value : "";
  return c && sh === c && isShip(c) && c.side === "gm" && sys ? {c, sys, again: !!(c.sysUsed || {})[sys]} : null;
}
function shipRollCost(){
  const u = npcSysUse(), f = roll && roll.ship, t = f ? f.threat : 0, npc = f ? f.side === "gm" : !!u, again = u && u.again ? 1 : 0, txt = [], who = roll && !roll.applied ? rollWho() : null;
  if(t) txt.push((f.salvo ? "Torpedo salvo: " : "Torpedo: ") + (npc ? "costs " : "adds ") + t + " Threat.");
  if(again) txt.push(cap(u.sys) + " already assisted a task this round: 1 Threat to use it again.");
  if(who && isShip(who) && who.side === "gm"){
    if(list(who.conds).includes("brace")) txt.push("Braced: this turn has no major action.");
    txt.push((who.turns || 0) >= who.scale ? "It has used all " + who.scale + " of its turns this round." : "This counts as its turn " + ((who.turns || 0) + 1) + " of " + who.scale + ".");
  }
  return {spend: (npc ? t : 0) + again, add: npc ? 0 : t, text: txt.join(" ")};
}
function shipRollPaid(){ const u = npcSysUse(); if(u) u.c.sysUsed = Object.assign({}, u.c.sysUsed, {[u.sys]: 1}); }
function shipTurnUsed(c){ if(!c || !isShip(c) || c.side !== "gm") return; c.turns = Math.min(c.scale, (c.turns || 0) + 1); c.acted = c.turns >= c.scale; c.conds = list(c.conds).filter(k => k !== "brace"); }

// ---- after the roll: Momentum spends and the hit (Core pp. 226, 228, 307 and 309). "shot" is the hit being worked on, from this screen's roller or a player's phone.
let shot = null;
function shipSpendCalc(){
  const f = shot.f, mom = shot.mom || 0, v = versOf(f.qs), cost = dmgCost(f.qs), devCost = hasQ(f.qs, "Spread") ? 1 : 2;
  const add = $("#xAdd") ? +$("#xAdd").value : 0, dev = $("#xDev") ? +$("#xDev").value : 0, per = $("#xPer") ? +$("#xPer").value : 0, cut = $("#xComp") ? +$("#xComp").value : 0;
  const area = [...document.querySelectorAll(".xArea:checked")].map(el => charById(el.value)).filter(Boolean);
  const avail = mom + v, spent = add * cost + dev * devCost + area.length + per, left = avail - spent;
  return {mom, v, cost, devCost, add, dev, per, cut, area, avail, spent, left, keep: Math.max(0, Math.min(mom, left)), total: Math.max(1, f.dmg + add - cut)};
}
function shipHitBox(ok, mom, fail, comps){
  const f = shot && shot.f; if(!f) return "";
  if(f.done) return f.html + list(f.hit).map(id => shakenPickHtml(charById(id))).join("");
  const T = charById(f.targetId), A = charById(f.shipId); if(!T || !A) return "";
  if(!ok){
    let t = "Miss.", btn = "";
    if(f.opp && fail > 0){
      if(f.opp === "evasive") t += " " + T.name + " won the opposed task and may move 1 zone.";
      else { const back = shipWeapons(T).find(w => /energy/i.test(wType(w))); t += " " + T.name + " won the opposed task with " + fail + " Momentum." + (back && fail >= 2 ? " For 2 of it, it can fire back." : "");
        if(back && fail >= 2) btn = '<div class="trkBtns"><button type="button" class="btn" data-r="shipback">' + esc(T.name) + ' fires back: ' + esc(back.name) + ', damage ' + esc(back.damage) + '</button></div>'; }
    }
    return '<div class="atkBox"><p class="alert">' + esc(t) + '</p>' + btn + '</div>';
  }
  const v = versOf(f.qs), cost = dmgCost(f.qs), devCost = hasQ(f.qs, "Spread") ? 1 : 2, avail = mom + v;
  const others = hasQ(f.qs, "Area") ? state.chars.filter(x => x.sceneId === T.sceneId && isShip(x) && x !== T && x !== A && !x.defeated) : [];
  const sel = (id, label, n, opt) => n < 1 ? "" : '<label for="' + id + '">' + label + '</label><select id="' + id + '">' + Array.from({length: n + 1}, (_, i) => '<option value="' + i + '">' + (i ? opt(i) : "None") + '</option>').join("") + '</select>';
  return '<div class="atkBox shipBox"><p><b>Hit.</b> Damage ' + f.dmg + ' before Momentum. ' + (f.side === "gm" ? "The attacker has " : "You have ") + mom + ' Momentum' + (v ? ' and ' + v + ' bonus from Versatile, which cannot be saved' : '') + '.</p>' +
    (avail ? sel("xAdd", "Extra damage, " + cost + " Momentum a point", Math.floor(avail / cost), i => "+" + i + " damage for " + i * cost + " Momentum") +
      sel("xDev", "Devastating Attack: another system takes half damage", devCost === 1 ? Math.min(avail, 5) : Math.min(1, Math.floor(avail / 2)), i => i + (i === 1 ? " extra system hit" : " extra system hits") + " for " + i * devCost + " Momentum") +
      (hasQ(f.qs, "Persistent") ? sel("xPer", "Persistent: half damage again at the end of each round", Math.min(3, avail), i => i + (i === 1 ? " round" : " rounds") + " for " + i + " Momentum") : "") +
      (others.length ? '<p class="sub" style="margin:8px 0 0">Area: also hit ships in the same zone, 1 Momentum each</p>' + others.map(x => '<label class="chk"><input class="xArea" type="checkbox" value="' + x.id + '"> ' + esc(x.name) + '</label>').join("") : "") : "") +
    sel("xComp", "Complications: take 1 off the damage for each (the GM's choice, Core p. 309)", Math.min(5, comps || 0), i => "−" + i + " damage") +
    '<p class="sub" id="xLeft"></p>' +
    '<div class="trkBtns"><button type="button" class="btn pri" data-r="shiphit">Apply the hit to ' + esc(T.name) + '</button></div></div>';
}
function shipBoxCalc(){
  if(!shot || !shot.f || !$("#xLeft")) return;
  const x = shipSpendCalc(), gm = shot.f.side === "gm";
  $("#xLeft").textContent = x.left < 0 ? "That is " + (-x.left) + " Momentum more than you have." :
    "Damage " + x.total + ". " + (x.keep ? x.keep + " Momentum left over will be " + (gm ? "added to Threat" : "saved to the pool") + " when you apply." : "Nothing left over.") + (x.left > x.keep ? " Unused bonus Momentum is lost." : "");
  $('[data-r="shiphit"]').disabled = x.left < 0;
}
$("#dlgBody").addEventListener("input", ev => { if(ev.target.closest(".shipBox")) shipBoxCalc(); });
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest('[data-r="shiphit"], [data-r="shipback"]'); if(!b || !shot || !shot.f || shot.f.done) return;
  const f = shot.f, T = charById(f.targetId), A = charById(f.shipId); if(!T || !A) return;
  const out = [], hitIds = [];
  const hit = (ship, dmg, sys, qs, label, hy) => { const r = shipHit(ship, {dmg, res: ship === T ? f.res : 0, pierce: hasQ(qs, "Piercing"), sys, depleting: hasQ(qs, "Depleting"), hy}); out.push(label + r.out.join(" ")); shipNotify(ship, r.out); hitIds.push(ship.id); return r; };
  if(b.dataset.r === "shipback"){
    const w = shipWeapons(T).find(x => /energy/i.test(wType(x))); if(!w) return;
    hit(A, +w.damage || 1, "", wQual(w), A.name + " takes the return fire: ", {left: hasQ(wQual(w), "High Yield")});
    addLog(T.name + " fired back at " + A.name + " with " + w.name + ". " + out.join(" "), cur().id);
  } else {
    const x = shipSpendCalc(); if(x.left < 0) return;
    const total = x.total, hy = {left: hasQ(f.qs, "High Yield")};
    hit(T, total, f.sys, f.qs, T.name + ": ", hy);
    for(let i = 0; i < x.dev; i++) hit(T, Math.ceil(total / 2), "", f.qs, "Devastating Attack (" + Math.ceil(total / 2) + " damage): ", hy);
    x.area.forEach(s => hit(s, total, "", f.qs, s.name + " (Area): ", hy));
    if(hasQ(f.qs, "Dampening")) [T].concat(x.area).filter(s => s.side !== "gm" && s.reserve).forEach(s => { s.reserve = false; out.push("Dampening: " + s.name + " loses Reserve Power."); });
    if(x.per){ const pd = Math.max(1, Math.ceil((+f.weapon.damage || 0) / 2)); T.persist = list(T.persist).concat({id: uid(), name: f.weapon.name, dmg: pd, rounds: x.per, pierce: hasQ(f.qs, "Piercing")}); out.push("Persistent: " + T.name + " takes " + pd + " damage at the end of each round for " + x.per + (x.per === 1 ? " round." : " rounds.")); }
    if(hasQ(f.qs, "Jamming")) out.push("Jamming: until the round ends, " + T.name + "'s tasks assisted by Comms or Sensors are +1 Difficulty.");
    if(hasQ(f.qs, "Slowing")) out.push("Slowing: until the round ends, " + T.name + "'s crew cannot Keep the Initiative.");
    if(hasQ(f.qs, "Devastating") && out.some(t => /breach/.test(t))) out.push("Devastating: repairing these breaches is +1 Difficulty.");
    if(x.keep){ if(f.side === "gm"){ state.threat += x.keep; out.push(x.keep + " Momentum left over added to Threat."); } else { const put = Math.min(x.keep, 6 - state.momentum); state.momentum += put; out.push(put + " Momentum saved to the pool" + (put < x.keep ? ", which is full." : ".")); } }
    addLog(String(shot.logText || "").replace(/\.$/, "") + (shot.logText ? ", hitting " : "Hit ") + T.name + " with " + f.weapon.name + " for " + total + " damage. " + out.join(" "), A.sceneId, shot.logId || undefined);
  }
  f.done = true; f.hit = [...new Set(hitIds)]; f.html = '<div class="atkBox"><p class="alert">' + out.map(esc).join("<br>") + '</p></div>';
  if(f.charId && f.sid){ const P = charById(f.charId); if(P) pushTo(P, {kind: "shotdone", sid: f.sid, text: "The GM applied your hit. " + out.join(" ")}); }
  save(); pools(); renderRoster(); if(shot.redraw) shot.redraw();
});
function shipNotify(ship, out){ if(ship.side !== "gm") state.chars.filter(x => x.kind === "pc" && x.sceneId === ship.sceneId).forEach(x => notifyChar(x, ship.name + " was hit. " + out.join(" "))); }

// ---- a shot rolled on a player's phone: waiting, hit (the GM applies it here) or miss
function shotChips(c){
  return Object.entries(state.shots || {}).filter(([, p]) => p.shot.shipId === c.id && !p.shot.done).map(([sid, p]) => {
    const T = charById(p.shot.targetId), tn = T ? T.name : "the target";
    return !p.res ? '<button class="chip" data-c="shotx-' + sid + '" aria-label="Stop waiting for ' + esc(p.shot.by) + '">Waiting for ' + esc(p.shot.by) + ' to fire ×</button>'
      : p.res.ok ? '<button class="chip on" data-c="shot-' + sid + '">' + esc(p.shot.by) + ' hit ' + esc(tn) + (p.spend ? ': apply' : ': choosing spends') + '</button>'
      : '<button class="chip" data-c="shotx-' + sid + '" aria-label="Clear">' + esc(p.shot.by) + ' missed ' + esc(tn) + ' ×</button>';
  }).join("");
}
function openShotDlg(sid){
  const p = (state.shots || {})[sid]; if(!p || !p.res) return;
  const f = p.shot, T = charById(f.targetId);
  shot = {f, mom: p.res.mom, comps: p.res.comps, logText: p.res.text, logId: null, redraw: () => openShotDlg(sid)};
  const sp = !f.done && p.spend;
  openDlg(f.by + " fires " + f.weapon.name + " at " + (T ? T.name : "the target"), '<p class="sub">' + esc(p.res.text || "") + '</p>' +
    (sp ? '<p class="out">' + esc(f.by) + ' chose: ' + esc(spendLine(sp, f)) + '.</p>' : !f.done ? '<p class="sub">' + esc(f.by) + ' is still choosing how to spend the Momentum. You can wait, or set it here.</p>' : '') + shipHitBox(p.res.ok, p.res.mom, 0, p.res.comps), null, null, null);
  $("#dlgCancel").textContent = "Close";
  if(sp){ const set = (id, v) => { const el = $("#" + id); if(el && [...el.options].some(o => +o.value === v)) el.value = String(v); };
    set("xAdd", sp.add); set("xDev", sp.dev); set("xPer", sp.per); document.querySelectorAll(".xArea").forEach(el => { el.checked = sp.area.includes(el.value); }); }
  shipBoxCalc();
}
function playerShot(a, c){
  const p = (state.shots || {})[a.sid]; if(!p || !c || c.id !== p.shot.charId || p.shot.done) return;
  if(!p.paid && p.shot.threat){ state.threat += p.shot.threat; addLog(c.name + "'s torpedo " + (p.shot.salvo ? "salvo adds " : "adds ") + p.shot.threat + " Threat.", c.sceneId); }
  p.paid = true; p.res = {ok: !!a.ok, mom: clamp(parseInt(a.mom, 10) || 0, 0, 20), comps: clamp(parseInt(a.comps, 10) || 0, 0, 5), text: String(a.text || "").slice(0, 400)};
  save(); pools(); renderRoster();
}
function spendLine(sp, f){
  const names = sp.area.map(id => (charById(id) || {}).name).filter(Boolean);
  return [sp.add ? "+" + sp.add + " damage" : "no extra damage", sp.dev ? sp.dev + (sp.dev === 1 ? " extra system hit" : " extra system hits") : "", sp.per ? "Persistent for " + sp.per + (sp.per === 1 ? " round" : " rounds") : "", names.length ? "Area: " + names.join(", ") : ""].filter(Boolean).join(", ");
}
function playerShotSpend(a, c){
  const p = (state.shots || {})[a.sid]; if(!p || !c || c.id !== p.shot.charId || p.shot.done || !p.res || !p.res.ok) return;
  const n = v => clamp(parseInt(v, 10) || 0, 0, 20);
  p.spend = {add: n(a.add), dev: n(a.dev), per: Math.min(3, n(a.per)), area: (Array.isArray(a.area) ? a.area : []).map(String).filter(id => { const x = charById(id); return x && isShip(x); }).slice(0, 6)};
  addLog(c.name + " chose how to spend the Momentum on the hit: " + spendLine(p.spend, p.shot) + ".", c.sceneId);
  save(); renderRoster();
}
function playerOpp(a, c){
  const n = clamp(parseInt(a.total, 10) || 0, 0, 20);
  if(fire && fire.oid && fire.oid === a.oid && $("#fOS")){ $("#fOS").value = n; $("#fOR").dataset.done = "1"; $("#fOR").textContent = (c ? c.name : "They") + " rolled " + n + (n === 1 ? " success" : " successes") + ": that is the Difficulty now."; fireInput(); }
}

// ---- end of a round: Persistent damage lands; NPC ships may use each system again (Core pp. 226 and 297)
function shipRoundEnd(sid){
  const out = [];
  state.chars.filter(c => c.sceneId === sid && isShip(c)).forEach(c => {
    c.sysUsed = {};
    if(c.defeated || !list(c.persist).length) return;
    c.persist.forEach(p => { const r = shipHit(c, {dmg: p.dmg, pierce: p.pierce}); p.rounds--; shipNotify(c, r.out);
      out.push(c.name + ", Persistent damage from " + p.name + ": " + r.out.join(" ") + (p.rounds > 0 ? " " + p.rounds + (p.rounds === 1 ? " round" : " rounds") + " left." : " That was the last round.")); });
    c.persist = c.persist.filter(p => p.rounds > 0);
  });
  out.forEach(t => addLog(t, sid));
  return out.join(" ");
}

// ---- the weapon builder inside Edit ship
let editW = null, editWFrom = null;
function shipFormNow(){ return {scale: clamp(num("sScale", 4), 1, 12), systems: {weapons: num("sS_weapons", 8)}}; }
function newWeaponNow(){ const v = $("#sWT").value; return buildWeapon(v === "tractor" ? {kind: "tractor"} : v.startsWith("e:") ? {kind: "energy", t: v.slice(2), m: $("#sWM").value} : {kind: "torpedo", t: v.slice(2)}, shipFormNow()); }
const weaponLine = w => esc([w.type, w.range, w.damage ? "damage " + w.damage : "", w.qualities].filter(x => x && String(x).trim()).join(", "));
function weaponFormHtml(){
  return '<h3>Weapons</h3><div id="sWList"></div>' +
    '<div class="two"><span><label for="sWT">Add a weapon</label><select id="sWT"><optgroup label="Energy weapons">' + ENERGY_T.map(e => '<option value="e:' + e[0] + '"' + (e[0] === "Phaser" ? " selected" : "") + '>' + e[0] + '</option>').join("") + '</optgroup><optgroup label="Torpedoes">' + TORP_T.map(t => '<option value="t:' + t[0] + '">' + t[0] + ' torpedoes</option>').join("") + '</optgroup><option value="tractor">Tractor beam</option></select></span>' +
    '<span id="sWMs"><label for="sWM">Mounted as</label><select id="sWM">' + MOUNT_T.map(m => '<option' + (m[0] === "Arrays" ? " selected" : "") + '>' + m[0] + '</option>').join("") + '</select></span></div>' +
    '<p class="sub" id="sWPrev"></p><div class="trkBtns"><button type="button" class="btn" data-w="add">Add this weapon</button></div>';
}
function weaponFormInput(){
  if(!editW || !$("#sWList")) return;
  const n = shipFormNow(), now = editW.map(w => refitWeapon(w, editWFrom, n));
  $("#sWList").innerHTML = now.length ? '<ul class="wList">' + now.map((w, i) => '<li><span><b>' + esc(w.name) + '</b>: ' + weaponLine(w) + '</span><button type="button" class="lnk" data-w="del" data-i="' + i + '" aria-label="Remove ' + esc(w.name) + '">Remove</button></li>').join("") + '</ul>' : '<p class="sub">No weapons yet.</p>';
  $("#sWMs").hidden = !$("#sWT").value.startsWith("e:");
  const w = newWeaponNow(); $("#sWPrev").textContent = w.name + ": " + [w.type, w.range, w.damage ? "damage " + w.damage + " at Scale " + n.scale + " and Weapons " + n.systems.weapons : "", w.qualities].filter(Boolean).join(", ") + ".";
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-w]"); if(!b || !editW) return;
  if(b.dataset.w === "add") editW.push(newWeaponNow()); else editW.splice(+b.dataset.i, 1);
  weaponFormInput();
});
