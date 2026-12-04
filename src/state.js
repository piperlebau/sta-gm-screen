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
  s.notes = s.notes || "";
  s.log = Array.isArray(s.log) ? s.log.slice(-40) : [];
  s.shareLog = !!s.shareLog;
  s.requests = Array.isArray(s.requests) ? s.requests.slice(-10) : [];
  s.directives = Array.isArray(s.directives) ? s.directives : [];
  s.pendingHits = Array.isArray(s.pendingHits) ? s.pendingHits : [];
  s.oppWins = Array.isArray(s.oppWins) ? s.oppWins.filter(x => x && typeof x === "object") : []; // opposed.js
  s.guide = !!s.guide;
  s.coId = typeof s.coId === "string" ? s.coId : "";
  s.missionTitle = typeof s.missionTitle === "string" ? s.missionTitle : "";
  // personal logs stopped part-way, waiting in Incoming (develop.js)
  if (!s.devPending || typeof s.devPending !== "object" || !Array.isArray(s.devPending.ids) || !s.devPending.ids.length) s.devPending = null;
  if (s.crewSupport && typeof s.crewSupport !== "object") s.crewSupport = null;
  if (s.pin && (typeof s.pin !== "object" || typeof s.pin.sheet !== "string")) s.pin = null; // a sheet pinned in the Scene view (sheets.js)
  s.active = Math.max(0, Math.min(s.scenes.length - 1, s.active || 0));
  s.chars = s.chars || [];
  s.chars.forEach(c => {
    if (!s.scenes.some(x => x.id === c.sceneId)) c.sceneId = s.scenes[0].id;
    if (c.allGot) c.allGot = String(c.allGot);
    if (c.precUsed) c.precUsed = String(c.precUsed); // the scene they last used Precautions (roster.js) // the scene they last used I'm Giving It All She's Got! (stations.js)
    if (c.challenged) c.challenged = list(c.challenged).filter(v => list(c.values).includes(v));
    // character development (develop.js): personal log, value uses this adventure, call back, awards, Reprimands left over
    if (c.kind === "pc") {
      ["plog", "vuses", "awards"].forEach(k => (c[k] = Array.isArray(c[k]) ? c[k] : []));
      c.reprimands = Math.max(0, +c.reprimands || 0);
      c.arcs = Math.max(0, +c.arcs || 0);
      if (!c.msUp || typeof c.msUp !== "object") c.msUp = {attr: {}, dept: {}};
      if (c.cb && typeof c.cb !== "object") c.cb = null;
    }
    // positions in a fight (rules.js cleanStance) and the round of an extra major action (rules.js extraMajorUsed)
    // a ship's Reroute Power, Prepare at Tactical, warp core and Secondary Reactors (batch 3, rules.js)
    if (c.kind === "ship") {
      c.rerouted = [...new Set(list(c.rerouted).concat(c.reroute ? [c.reroute] : []))].filter(k => SYS.includes(k)); // Reroute Power (rules.js); c.reroute was one system
      delete c.reroute;
      c.shieldsDown = !!c.shieldsDown;
      c.disarmed = !!c.disarmed;
      c.core = ["stable", "ejected", "gone"].includes(c.core) ? c.core : "";
      c.secUsed = !!c.secUsed;
      c.tractorStr = Math.max(0, parseInt(c.tractorStr, 10) || 0); // the Strength of the beam holding it (stations.js)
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
      c.stag = !!c.stag;
      c.ff = ["on", "out"].includes(c.ff) ? c.ff : "";
      c.drawn = list(c.drawn).map(String);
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
  npcArrivals(); // Menacing NPCs entering the active scene add their Threat (npcrules.js)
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
function openDlg(title, body, okLabel, onOk, onInput) {
  $("#dlgTitle").textContent = title;
  $("#dlgBody").innerHTML = body;
  $("#dlgOk").textContent = okLabel;
  $("#dlgOk").hidden = !onOk;
  $("#dlgOk").disabled = false;
  $("#dlgCancel").textContent = "Cancel";
  dlgDone = onOk;
  $("#dlgBody").oninput = onInput || null;
  if (onInput) onInput();
  if (!$("#dlg").open) $("#dlg").showModal();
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
$("#dlgCancel").onclick = closeDlg;
function showDrawer(title, body, foot) {
  $("#dtitle").textContent = title;
  $("#dbody").innerHTML = body;
  const pm = /page (\d+)/.exec(foot || "");
  $("#dfoot").textContent = foot ? (pm ? "Open " : "") + foot : "";
  $("#dfoot").disabled = !pm;
  $("#dfoot").style.textDecoration = pm ? "" : "none";
  $("#dfoot").style.color = pm ? "" : "var(--dim)";
  $("#dfoot").dataset.page = pm ? pm[1] : "";
  $("#dfoot").dataset.book = "core";
  $("#dfoot").hidden = !foot;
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
