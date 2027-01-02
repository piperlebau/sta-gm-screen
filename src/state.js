// ---- campaign state and saving
const newScene = name => ({
  id: "s" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
  name: name || "",
  round: 1,
  traits: [],
  tracks: [],
  note: ""
});
const blank = () => ({v: 1, updated: 0, momentum: 0, threat: 0, scenes: [newScene("")], active: 0, collapsed: false, chars: []});
function normalize(s) {
  if (s.scene || !Array.isArray(s.scenes) || !s.scenes.length) {
    const o = s.scene || {};
    const sc = newScene(o.name);
    sc.round = o.round || 1;
    sc.traits = o.traits || [];
    sc.tracks = s.tracks || [];
    s.scenes = [sc];
    s.collapsed = !!o.collapsed;
    delete s.scene;
    delete s.tracks;
  }
  s.scenes.forEach(x => {
    x.traits = x.traits || [];
    x.tracks = x.tracks || [];
    x.notes = x.notes || "";
    x.decisive = Math.max(0, parseInt(x.decisive, 10) || 0); // the round Decisive Leadership was used (play.js freeKeep)
    // a scene made from a published adventure (adventures.js): which one, which of its scenes, and a test's result
    if (x.adv && typeof x.adv === "object" && typeof x.adv.a === "string" && typeof x.adv.s === "string")
      x.adv = {a: x.adv.a, s: x.adv.s, r: x.adv.r === "pass" || x.adv.r === "fail" ? x.adv.r : ""};
    else delete x.adv;
  });
  // the date in the campaign year the stardate is worked out from (rules.js stardateOf)
  s.sdDate = {m: clamp(parseInt((s.sdDate || {}).m, 10) || 1, 1, 12), d: clamp(parseInt((s.sdDate || {}).d, 10) || 1, 1, 31)};
  s.notes = s.notes || "";
  s.log = Array.isArray(s.log) ? s.log.slice(-40) : [];
  s.shareLog = !!s.shareLog;
  s.requests = Array.isArray(s.requests) ? s.requests.slice(-10) : [];
  s.directives = Array.isArray(s.directives) ? s.directives : [];
  s.pendingHits = Array.isArray(s.pendingHits) ? s.pendingHits : [];
  s.oppWins = Array.isArray(s.oppWins) ? s.oppWins.filter(x => x && typeof x === "object") : []; // opposed.js
  s.directs = Array.isArray(s.directs) ? s.directs.filter(x => x && typeof x === "object" && x.id && x.by && x.to).slice(-6) : []; // direct.js
  s.socReqs = Array.isArray(s.socReqs) ? s.socReqs.filter(x => x && typeof x === "object") : []; // social.js
  s.lieChecks = Array.isArray(s.lieChecks) ? s.lieChecks.filter(x => x && typeof x === "object") : []; // social.js
  s.guide = !!s.guide;
  s.castAsks = Array.isArray(s.castAsks) ? s.castAsks.filter(x => x && typeof x === "object" && x.id && x.who && x.sup).slice(-8) : []; // cast.js
  delete s.castPub; // worked out for the phones with each save (cast.js castPublic)
  s.coId = typeof s.coId === "string" ? s.coId : "";
  // Determination choices waiting in Incoming: Veteran's d20 with real dice, the Executive Officer's spend (play.js)
  s.detOffers = Array.isArray(s.detOffers) ? s.detOffers.filter(x => x && typeof x === "object" && x.id && x.charId).slice(-8) : [];
  s.missionTitle = typeof s.missionTitle === "string" ? s.missionTitle : "";
  // which mission this is, counted up by End the mission (roster.js): once-a-mission uses compare with it
  s.missionNo = Math.max(1, parseInt(s.missionNo, 10) || 1);
  // science labs set up this mission (gearpanel.js labOk, Core p. 189): cleared when the mission ends
  s.labs = Array.isArray(s.labs) ? s.labs.filter(x => x && typeof x === "object").map(x => ({sceneId: String(x.sceneId || ""), name: String(x.name || "").slice(0, 40), by: String(x.by || "")})) : [];
  // which session this is, counted up by End the session (roster.js): a scar's Determination is once a session (rules.js)
  s.sessionNo = Math.max(1, parseInt(s.sessionNo, 10) || 1);
  // personal logs stopped part-way, waiting in Incoming (develop.js)
  if (!s.devPending || typeof s.devPending !== "object" || !Array.isArray(s.devPending.ids) || !s.devPending.ids.length) s.devPending = null;
  if (s.crewSupport && typeof s.crewSupport !== "object") s.crewSupport = null;
  if (s.pin && (typeof s.pin !== "object" || typeof s.pin.sheet !== "string")) s.pin = null; // a sheet pinned in the Scene view (sheets.js)
  s.active = Math.max(0, Math.min(s.scenes.length - 1, s.active || 0));
  s.chars = s.chars || [];
  s.chars.forEach(c => {
    // the cast tracker (cast.js): a supporting character or a kept NPC can wait in no scene
    if (c.kind === "support" || c.kept) {
      const mis = m => (m && typeof m === "object" && +m.n > 0 ? {n: parseInt(m.n, 10), t: String(m.t || "").slice(0, 80)} : null);
      c.missions = list(c.missions).map(mis).filter(Boolean).slice(-60);
      if (c.kind === "support") {
        c.introM = c.introM == null ? s.missionNo : Math.max(0, parseInt(c.introM, 10) || 0);
        c.dead = mis(c.dead);
        c.playedBy = typeof c.playedBy === "string" && s.chars.some(x => x.id === c.playedBy && x.kind === "pc") ? c.playedBy : "";
        c.castNote = String(c.castNote || "").slice(0, 2000);
        delete c.kept;
      } else c.kept = c.kind === "pc" || c.kind === "ship" || typeof c.kept !== "object" ? null : Object.fromEntries(["feel", "stand", "notes"].map(k => [k, String(c.kept[k] || "").slice(0, 2000)]));
    }
    if (!s.scenes.some(x => x.id === c.sceneId)) c.sceneId = c.sceneId === "off" && (c.kind === "support" || c.kept) ? "off" : s.scenes[0].id;
    if (c.allGot) c.allGot = String(c.allGot);
    if (c.precUsed) c.precUsed = String(c.precUsed); // the scene they last used Precautions (roster.js) // the scene they last used I'm Giving It All She's Got! (stations.js)
    if (c.challenged) c.challenged = list(c.challenged).filter(v => list(c.values).includes(v));
    // The Spice of Life (Species p. 67): the attribute + department pairs used this mission (roller.js rollGain)
    if (c.pairs) c.pairs = list(c.pairs).filter(p => typeof p === "string" && /^[a-z]+\+[a-z]+$/.test(p)).slice(0, 36);
    // character development (develop.js): personal log, value uses this adventure, call back, awards, Reprimands left over
    if (c.kind === "pc") {
      ["plog", "vuses", "awards"].forEach(k => (c[k] = Array.isArray(c[k]) ? c[k] : []));
      c.reprimands = Math.max(0, +c.reprimands || 0);
      c.arcs = Math.max(0, +c.arcs || 0);
      if (!c.msUp || typeof c.msUp !== "object") c.msUp = {attr: {}, dept: {}};
      if (c.cb && typeof c.cb !== "object") c.cb = null;
      // Trauma and scars, an optional rule (rules.js traumaSync; 23rd Century Campaign Guide pp. 20 and 21)
      c.trauma = list(c.trauma).map(String).filter(v => list(c.values).includes(v));
      c.tcross = list(c.tcross).map(String).filter(v => c.trauma.includes(v));
      c.tdue = list(c.tdue).map(String).filter(v => list(c.values).includes(v) && !c.trauma.includes(v));
      c.tuse = c.tuse && typeof c.tuse === "object" && !Array.isArray(c.tuse) ? Object.fromEntries(Object.entries(c.tuse).filter(([k, n]) => c.trauma.includes(k) && +n > 0).map(([k, n]) => [k, Math.min(20, parseInt(n, 10) || 0)])) : {};
      c.tsm = Math.max(0, parseInt(c.tsm, 10) || 0);
      c.scars = list(c.scars)
        .filter(x => x && typeof x === "object" && typeof x.name === "string" && list(c.traits).includes(x.name))
        .map(x => ({name: x.name.slice(0, 60), kind: SCAR_KINDS.includes(x.kind) ? x.kind : "physical"}));
      c.scarSess = Math.max(0, parseInt(c.scarSess, 10) || 0);
      // Fatigue and Values (23rd Century Campaign Guide p. 19): the tied value, while it is still theirs
      c.fvTie = c.fvTie && typeof c.fvTie === "object" && list(c.values).includes(c.fvTie.value) && ATTR.includes(c.fvTie.attr) ? {value: String(c.fvTie.value), attr: c.fvTie.attr} : null;
      c.fvPaid = !!c.fvPaid;
      traumaSync(c, !!(s.campaign && s.campaign.trauma));
    }
    // once-a-mission and once-an-adventure rules, and the awards used (rules.js detUsed, awards.js): cleared when the mission ends
    c.detUsed = c.detUsed && typeof c.detUsed === "object" && !Array.isArray(c.detUsed) ? c.detUsed : {};
    // positions in a fight (rules.js cleanStance) and the round of an extra major action (rules.js extraMajorUsed)
    // a ship's Reroute Power, Prepare at Tactical, warp core and Secondary Reactors (batch 3, rules.js)
    // an NPC squad (Allies and Adversaries p. 11): the other members, each a Minor NPC object
    if (c.squad) c.squad = c.kind === "minor" && typeof c.squad === "object" ? {members: list(c.squad.members).filter(m => m && typeof m === "object" && m.name).map(m => Object.assign({}, m, {defeated: !!m.defeated}))} : null;
    if (c.kind === "ship") {
      c.sceneBreaches = Math.max(0, parseInt(c.sceneBreaches, 10) || 0); // breaches this scene, for Casualties
      c.rerouted = [...new Set(list(c.rerouted).concat(c.reroute ? [c.reroute] : []))].filter(k => SYS.includes(k)); // Reroute Power (rules.js); c.reroute was one system
      delete c.reroute;
      c.shieldsDown = !!c.shieldsDown;
      c.cloakLow = !!c.cloakLow; // it decloaked and nobody has raised its shields yet (rules.js cloakOff)
      c.powUsed = !!c.powUsed; // an NPC ship's one Reserve Power charge a scene (rules.js powerLeft)
      c.disarmed = !!c.disarmed;
      c.cloaked = !!c.cloaked; // Cloaking Device (Core p. 220)
      c.foundBy = list(c.foundBy);
      c.cloakSeen = !!c.cloakSeen;
      c.protoFixed = !!c.protoFixed; // Experimental Vessel worked out by a milestone refit (p. 216)
      c.foundAnyD = clamp(+c.foundAnyD || 0, 0, 2);
      c.cloakT = +c.cloakT || 0;
      c.cloakGaps = list(c.cloakGaps).filter(g => Array.isArray(g) && g.length === 2); // the ships whose Reveal found it (p. 304); "*" when the GM says anyone has found a way
      c.core = ["stable", "ejected", "gone"].includes(c.core) ? c.core : "";
      c.secUsed = !!c.secUsed;
      c.tractorStr = Math.max(0, parseInt(c.tractorStr, 10) || 0); // the Strength of the beam holding it (stations.js)
      // a separated section's penalties from breaches the other card counts (stations.js saucerSplit; ruling R102)
      c.brFx = Object.fromEntries(SYS.filter(k => +((c.brFx || {})[k]) > 0).map(k => [k, Math.min(9, parseInt(c.brFx[k], 10) || 0)]));
      if (c.sep && (typeof c.sep !== "object" || !c.sep.other)) delete c.sep; // a separated section (stations.js saucerSplit)
      if (c.abandon && !(typeof c.abandon === "object" && c.abandon.round > 0)) c.abandon = null; // the abandon ship order (stations.js)
    }
    if (c.kind !== "ship") {
      c.stance = cleanStance(c.stance);
      c.xMaj = Math.max(0, parseInt(c.xMaj, 10) || 0);
      // batch 6 (Core pp. 239 to 245, 346 to 352): the scene it last entered (Menacing; a save from before counts as
      // entered), an ally, Escalation options added, Staggered, a personal forcefield, gear whose Escalation was paid
      if (typeof c.met !== "string") c.met = c.sceneId;
      c.ally = !!c.ally && !(c.kind === "pc" || c.kind === "support");
      c.esc = list(c.esc).map(String);
      c.stag = c.stag === "own" ? "own" : !!c.stag;
      c.ff = ["on", "out"].includes(c.ff) ? c.ff : "";
      c.drawn = list(c.drawn).map(String);
      c.drawnOn = list(c.drawnOn).map(String);
      // avoiding Injury (rules.js): the scene Familiar with Suffering was used, the mission of Intense Defiance's recovery and
      // of the Karagite Order of Heroism, an uncontrolled supporting character (Core p. 145) and whose Bynar partner they
      // are (support.js), a Personal Force Field that burnt out (A&A p. 75)
      c.fws = typeof c.fws === "string" ? c.fws : "";
      c.defyM = Math.max(0, parseInt(c.defyM, 10) || 0);
      c.oonM = Math.max(0, parseInt(c.oonM, 10) || 0); // the mission Out of Necessity was used in (rules.js oonOk)
      c.payOrder = PAY_ORDERS.includes(c.payOrder) ? c.payOrder : ""; // Interlink Node: which Threat pays first (rules.js npcSpend)
      c.karagite = Math.max(0, parseInt(c.karagite, 10) || 0);
      c.unctl = !!c.unctl && (c.kind === "support" || c.ally); // no turn of their own (rules.js noTurn)
      c.partnerOf = c.kind === "support" && typeof c.partnerOf === "string" ? c.partnerOf : "";
      c.pffOut = !!c.pffOut;
      // the ship's EMH and its crew holograms (support.js, Core pp. 219 and 222): no Crew Support, no automatic improvement when
      // introduced (they can still improve through character advances)
      c.emh = !!c.emh && c.kind === "support";
      c.aech = !!c.aech && c.kind === "support";


      // gear (gear.js gearClean): named standard items and standard weapons, lists when present
      if (c.gear && typeof c.gear === "object") {
        if (c.gear.stdx != null) c.gear.stdx = list(c.gear.stdx).map(String);
        if (c.gear.stdw != null) c.gear.stdw = list(c.gear.stdw).map(String);
      }
    }
    // hidden from players (roster.js hideable): only NPCs and NPC ships; a save without the flag stays visible
    c.hidden = !!c.hidden && c.kind !== "pc" && c.kind !== "support" && !(c.kind === "ship" && c.side !== "gm");
  });
  return s;
}
const cur = () => state.scenes[state.active] || state.scenes[0];
const sceneLabel = (x, i) => x.name || "Scene " + (i + 1);
let state = blank();
try {
  const s = JSON.parse(localStorage.getItem("sta.state") || "null");
  if (s && s.v === 1) state = Object.assign(blank(), s);
} catch (e) {}
normalize(state);
let local = null;
// the copy saved outside this browser (the artifact's storage, or the table server): where to write, a pending
// write, and mode: "device" (this browser only), "pending" or "cloud"
const sync = {doc: null, timer: null, busy: false, dirty: false, mode: "device"};
function setSaveNote() {
  if (typeof joinUI === "function") joinUI();
  const n = $("#saveNote");
  if (n && local) {
    n.textContent =
      (sync.mode === "device" ? "Could not reach the table server. " : "Saved on this computer. ") +
      "Players join at " +
      (local.addrs && local.addrs.length ? local.addrs[0].replace(/http:\/\//, "") : "this computer's network address") +
      (local.players != null ? " (" + local.players + " connected)" : "");
    return;
  }
  if (n)
    n.textContent =
      sync.mode === "cloud" ? "Campaign saved to your account" : sync.mode === "pending" ? "Saving" : "Campaign saved on this device only";
}
async function flush() {
  if (!sync.doc || sync.busy || !sync.dirty) return;
  sync.busy = true;
  sync.dirty = false;
  try {
    await sync.doc.set(JSON.parse(JSON.stringify(state)));
    sync.mode = "cloud";
  } catch (e) {
    sync.mode = "device";
  }
  sync.busy = false;
  setSaveNote();
  if (sync.dirty) flush();
}
// undo: the last 20 saved states, with bursts (typing, quick taps) merged into one step
// stack: earlier states; saved: the state as last saved; time and typingEl: when the last step was added, and the box
// being typed in then, so a burst of typing makes one step
const undo = {stack: [], saved: null, time: 0, typingEl: null};
const snap = () => {
  const c = Object.assign({}, state);
  delete c.updated;
  return JSON.stringify(c);
};
function undoUI() {
  const b = document.getElementById("undoBtn");
  if (b) b.disabled = !undo.stack.length;
}
function save(noHist) {
  // a weapon taken off the sheet is no longer paid for: obtaining it again costs its Escalation again (R181)
  state.chars.forEach(c => {
    if (!list(c.drawn).length) return;
    // only one that was on the sheet and has gone: a weapon picked from the table for one attack never was
    const on = c.drawn.filter(n => list(c.attacks).some(a => a && a.name === n)),
      gone = list(c.drawnOn).filter(n => !on.includes(n));
    c.drawn = c.drawn.filter(n => !gone.includes(n));
    c.drawnOn = on;
  });
  npcArrivals(); // Menacing NPCs entering the active scene add their Threat (npcrules.js)
  if (typeof setLead === "function") setLead(cur()); // who is in charge, for the phones (direct.js)
  state.updated = Date.now();
  const now = snap();
  if (!noHist && undo.saved !== null && undo.saved !== now) {
    const t = Date.now(),
      el = document.activeElement,
      typing =
        el &&
        (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && /^(text|search|number)$/.test(el.type))) &&
        !(document.getElementById("dlg") || {}).open;
    if (!(typing && el === undo.typingEl && t - undo.time < 2500) || !undo.stack.length) {
      undo.stack.push(undo.saved);
      if (undo.stack.length > 20) undo.stack.shift();
    }
    undo.time = t;
    undo.typingEl = typing ? el : null;
  }
  undo.saved = now;
  undoUI();
  try {
    localStorage.setItem("sta.state", JSON.stringify(state));
  } catch (e) {}
  if (sync.doc) {
    sync.dirty = true;
    sync.mode = "pending";
    setSaveNote();
    clearTimeout(sync.timer);
    sync.timer = setTimeout(flush, local ? 250 : 1200);
  }
}
const uid = () => "c" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
// pools
function pools() {
  $("#pips").innerHTML =
    html`${raw(Array.from({length: 6}, (_, i) => html`<span class="pip${i < state.momentum ? " on" : ""}"></span>`).join(""))}
      <span class="sr">${state.momentum} of 6</span><b class="pnum" aria-hidden="true">${state.momentum}</b>`;
  $("#threatN").textContent = state.threat;
}
$("#mUp").onclick = () => {
  state.momentum = clamp(state.momentum + 1, 0, 6);
  pools();
  save();
};
$("#mDown").onclick = () => {
  state.momentum = clamp(state.momentum - 1, 0, 6);
  pools();
  save();
};
$("#tUp").onclick = () => {
  state.threat++;
  pools();
  save();
};
$("#tDown").onclick = () => {
  state.threat = Math.max(0, state.threat - 1);
  pools();
  save();
};
// dialog helper
let dlgDone = null;
// What the open dialog is working on: the ship taking damage (dlg.dmgShip), the Fire setup (dlg.fire), the hit being
// applied (dlg.shot), weapons being edited, the character taking a hit, the support-character wizard, and so on.
// Emptied when the dialog closes, so nothing carries over into the next one. Set it before openDlg when the dialog's
// input handler needs it. ("close" fires after the current task, so an OK handler can still read it.)
// dlg.onClose runs when the dialog really closes (not when another dialog replaces it); dlg.keep stops Escape closing it
// (a walk through several steps, like develop.js).
let dlg = {};
$("#dlg").addEventListener("close", () => {
  if ($("#dlg").open) return;
  const f = dlg.onClose;
  dlg = {};
  if (f) f();
});
$("#dlg").addEventListener("cancel", ev => {
  if (dlg.keep) ev.preventDefault();
});
// The action panel (DESIGN.md rules 11 and 14, the owner's choice B of 2026-12-10): on the GM page the dialog docks over
// the main view instead of covering the whole board, so the rail, the top row (Momentum, Threat) and "In this scene" stay
// in view. One at a time: opening another replaces it. Its frame takes the part of the game's colour: a combat dialog
// (attack, hit) is red, a ship one (fire, stations) blue, a social one gold, everything else the frame lilac. A dialog
// opened while another is open keeps that colour, so a chain (attack, roll, hit) reads as one flow.
const PARTS = ["task", "combat", "ship", "social", "notes"];
let nextPart = null;
function panelPart(p) {
  nextPart = p;
  setTimeout(() => (nextPart = null)); // only for the dialog this call opens, even if it returns early
}
const docked = () => !document.body.classList.contains("player");
function dockDlg() {
  const d = $("#dlg"), top = $("#top"), side = $("#side"), main = $("#main");
  if (!d || !top || !main) return;
  // a phone (12-26): the panel covers the whole screen, like the phone page's dialogs
  if (innerWidth <= 760) return Object.assign(d.style, {left: "0px", top: "0px", width: innerWidth + "px", height: innerHeight + "px"});
  const m = main.getBoundingClientRect(), t = top.getBoundingClientRect(),
    s = side && side.offsetParent ? side.getBoundingClientRect() : null,
    left = Math.max(m.left, t.left),
    beside = s && s.left > left + 400,
    right = beside ? s.left - 16 : Math.min(m.right, innerWidth - 12),
    y = beside ? Math.max(s.top, t.bottom) : Math.max(t.bottom + 10, 8), // level with "In this scene", over the whole view
    bottom = beside ? Math.min(s.bottom, innerHeight - 12) : innerHeight - 12;
  Object.assign(d.style, {left: left + "px", top: y + "px", width: Math.max(320, right - left) + "px", height: Math.max(300, bottom - y) + "px"});
}
addEventListener("resize", () => {
  if ($("#dlg") && $("#dlg").open && docked()) dockDlg();
});
// a docked panel isn't modal, so Esc is ours to handle (a modal dialog gets it from the browser)
addEventListener("keydown", ev => {
  if (ev.key !== "Escape" || !docked() || !$("#dlg").open || dlg.keep || ev.defaultPrevented) return;
  if ($("#detail") && $("#detail").classList.contains("open")) return;
  ev.preventDefault();
  if (typeof rollLeave === "function" && !rollLeave()) return; // like Close: a hit or Momentum not dealt with is said first
  closeDlg();
});
// whichever opened last is on top: the panel over a rule drawer or the rulebook, or a rule or page opened from the panel over it
function panelOnTop(on) {
  if ($("#dlg")) $("#dlg").style.zIndex = on ? 8 : 3;
}
function openDlg(title, body, okLabel, onOk, onInput) {
  const d = $("#dlg"), part = nextPart || (d.open && d.dataset.part) || "task";
  nextPart = null;
  d.dataset.part = part;
  PARTS.forEach(p => d.classList.toggle("k-part-" + p, p === part));
  $("#dlgTitle").textContent = title;
  $("#dlgForm > .trkBtns").hidden = false;
  // the Close button may have been lent to the last dialog's own bar: put it back before that bar goes, after
  // the main button, where the page has it: the row is drawn from the right, so Close stays at the left
  const foot = $("#dlgForm > .trkBtns");
  if ($("#dlgCancel").parentNode !== foot) foot.append($("#dlgCancel"));
  $("#dlgBody").innerHTML = body;
  $("#dlgOk").textContent = okLabel;
  $("#dlgOk").hidden = !onOk;
  $("#dlgOk").disabled = false;
  $("#dlgCancel").textContent = "Cancel";
  dlgDone = onOk;
  $("#dlgBody").oninput = onInput || null;
  if (onInput) onInput();
  watchTiles($("#dlgBody"));
  tileSelects($("#dlgBody"));
  // a dialog with its own bar of buttons (the roll, the attack) uses that bar as the panel's foot, with Cancel in it
  // a dialog with its own bar (the roll, the attack: class k-foot) uses that bar as the panel's foot, and the Close button moves into it
  const bar = docked() && !onOk && ($("#dlgBody .trkBtns.k-foot") || footBar($("#dlgBody")));
  if (bar) {
    foot.hidden = true;
    bar.append($("#dlgCancel"));
  }
  if (docked()) {
    d.classList.add("docked");
    dockDlg();
    panelOnTop(true);
    if (!d.open) d.show();
  } else if (!d.open) d.showModal();
  // a dialog always opens at its top (DESIGN.md rule 8)
  $("#dlg").scrollTop = 0;
  $("#dlgBody").scrollTop = 0;
}
function closeDlg() {
  dlgDone = null;
  if ($("#dlg").open) $("#dlg").close();
}
$("#dlgForm").addEventListener("submit", ev => {
  ev.preventDefault();
  const f = dlgDone;
  closeDlg();
  if (f) f();
});
$("#dlgCancel").onclick = () => (typeof rollLeave === "function" && !rollLeave() ? undefined : closeDlg());
function showDrawer(title, body, foot) {
  panelOnTop(false);
  $("#dtitle").textContent = title;
  $("#dbody").innerHTML = body;
  const pm = /page (\d+)/.exec(foot || "");
  drawerFoot(foot, pm && pm[1]);
  $("#detail").classList.add("open");
  $("#dclose").focus();
}

function doUndo() {
  if (!undo.stack.length) return;
  state = Object.assign(blank(), JSON.parse(undo.stack.pop()));
  normalize(state);
  undo.saved = snap();
  undo.time = 0;
  save(true);
  redraw();
  const b = $("#undoBtn");
  if (b) {
    b.textContent = "Undone";
    setTimeout(() => {
      b.textContent = "Undo";
    }, 1200);
  }
}
document.addEventListener("keydown", ev => {
  if (
    (ev.ctrlKey || ev.metaKey) &&
    !ev.shiftKey &&
    ev.key.toLowerCase() === "z" &&
    !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) &&
    !$("#dlg").open
  ) {
    ev.preventDefault();
    doUndo();
  }
});
