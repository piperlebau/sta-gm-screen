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
  });
  s.notes = s.notes || "";
  s.log = Array.isArray(s.log) ? s.log.slice(-40) : [];
  s.shareLog = !!s.shareLog;
  s.requests = Array.isArray(s.requests) ? s.requests.slice(-10) : [];
  s.directives = Array.isArray(s.directives) ? s.directives : [];
  s.pendingHits = Array.isArray(s.pendingHits) ? s.pendingHits : [];
  s.guide = !!s.guide;
  if (s.crewSupport && typeof s.crewSupport !== "object") s.crewSupport = null;
  s.active = Math.max(0, Math.min(s.scenes.length - 1, s.active || 0));
  s.chars = s.chars || [];
  s.chars.forEach(c => {
    if (!s.scenes.some(x => x.id === c.sceneId)) c.sceneId = s.scenes[0].id;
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
let dbDoc = null,
  dbTimer = null,
  dbBusy = false,
  dbDirty = false,
  saveMode = "device";
function setSaveNote() {
  if (typeof joinUI === "function") joinUI();
  const n = $("#saveNote");
  if (n && local) {
    n.textContent =
      (saveMode === "device" ? "Could not reach the table server. " : "Saved on this computer. ") +
      "Players join at " +
      (local.addrs && local.addrs.length ? local.addrs[0].replace(/http:\/\//, "") : "this computer's network address") +
      (local.players != null ? " (" + local.players + " connected)" : "");
    return;
  }
  if (n)
    n.textContent =
      saveMode === "cloud" ? "Campaign saved to your account" : saveMode === "pending" ? "Saving" : "Campaign saved on this device only";
}
async function flush() {
  if (!dbDoc || dbBusy || !dbDirty) return;
  dbBusy = true;
  dbDirty = false;
  try {
    await dbDoc.set(JSON.parse(JSON.stringify(state)));
    saveMode = "cloud";
  } catch (e) {
    saveMode = "device";
  }
  dbBusy = false;
  setSaveNote();
  if (dbDirty) flush();
}
// undo: the last 20 saved states, with bursts (typing, quick taps) merged into one step
let undoStack = [],
  lastSaved = null,
  lastPush = 0,
  lastEl = null;
const snap = () => {
  const c = Object.assign({}, state);
  delete c.updated;
  return JSON.stringify(c);
};
function undoUI() {
  const b = document.getElementById("undoBtn");
  if (b) b.disabled = !undoStack.length;
}
function save(noHist) {
  state.updated = Date.now();
  const now = snap();
  if (!noHist && lastSaved !== null && lastSaved !== now) {
    const t = Date.now(),
      el = document.activeElement,
      typing =
        el &&
        (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && /^(text|search|number)$/.test(el.type))) &&
        !(document.getElementById("dlg") || {}).open;
    if (!(typing && el === lastEl && t - lastPush < 2500) || !undoStack.length) {
      undoStack.push(lastSaved);
      if (undoStack.length > 20) undoStack.shift();
    }
    lastPush = t;
    lastEl = typing ? el : null;
  }
  lastSaved = now;
  undoUI();
  try {
    localStorage.setItem("sta.state", JSON.stringify(state));
  } catch (e) {}
  if (dbDoc) {
    dbDirty = true;
    saveMode = "pending";
    setSaveNote();
    clearTimeout(dbTimer);
    dbTimer = setTimeout(flush, local ? 250 : 1200);
  }
}
const uid = () => "c" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
// pools
function pools() {
  $("#pips").innerHTML =
    Array.from({length: 6}, (_, i) => '<span class="pip' + (i < state.momentum ? " on" : "") + '"></span>').join("") +
    '<span class="sr">' +
    state.momentum +
    " of 6</span>";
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
let dlg = {};
$("#dlg").addEventListener("close", () => {
  if (!$("#dlg").open) dlg = {};
});
function openDlg(title, body, okLabel, onOk, onInput) {
  $("#dlgTitle").textContent = title;
  $("#dlgBody").innerHTML = body;
  $("#dlgOk").textContent = okLabel;
  $("#dlgOk").hidden = !onOk;
  $("#dlgCancel").textContent = "Cancel";
  dlgDone = onOk;
  $("#dlgBody").oninput = onInput || null;
  if (onInput) onInput();
  if (!$("#dlg").open) $("#dlg").showModal();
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
  if (!undoStack.length) return;
  state = Object.assign(blank(), JSON.parse(undoStack.pop()));
  normalize(state);
  lastSaved = snap();
  lastPush = 0;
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
