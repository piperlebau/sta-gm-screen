// ---- Learn/Play mode, Directives, values, keeping the initiative, player spends
// Learn, Play and Guide. Learn/Play is per device; Guide is shared with the phones (state.guide)
let playMode = false;
try {
  playMode = localStorage.getItem("sta.mode") === "play";
} catch (e) {}
const MODES = {
  learn: ["Learn", "Rules first, with hints. Tap for Play mode."],
  play: ["Play", "Scene first, hints hidden. Tap for Guide mode."],
  guide: ["Guide", "Instructions instead of math, on every screen. Tap for Learn mode."]
};
const modeNow = () => (state.guide ? "guide" : playMode ? "play" : "learn");
{
  const b = document.createElement("button");
  b.className = "btn";
  b.id = "modeBtn";
  b.type = "button";
  $("#askBtn").after(b);
  b.onclick = () => {
    const next = {learn: "play", play: "guide", guide: "learn"}[modeNow()];
    playMode = next === "play";
    state.guide = next === "guide";
    save();
    try {
      localStorage.setItem("sta.mode", playMode ? "play" : "learn");
    } catch (e) {}
    applyMode();
    if (playMode) $("#scene").scrollIntoView({block: "start"});
  };
}
function applyMode() {
  const m = modeNow();
  document.body.classList.toggle("play", m === "play");
  document.body.classList.toggle("guide", m === "guide");
  const b = $("#modeBtn");
  b.textContent = MODES[m][0];
  b.title = MODES[m][1];
  b.setAttribute("aria-label", "Mode: " + MODES[m][0] + ". " + MODES[m][1]);
  b.setAttribute("aria-pressed", String(m !== "learn"));
  if (m === "play" && state.collapsed) {
    state.collapsed = false;
    save();
    renderScene();
  }
  fitMid();
}
applyMode();

// Directives: the whole mission's, shown to players
function renderDirs() {
  const d = state.directives || [];
  $("#dirs").innerHTML = d.length
    ? d
        .map(
          (x, i) =>
            '<span class="chip">' +
            esc(x) +
            ' <button class="lnk" data-dir="' +
            i +
            '" aria-label="Remove Directive ' +
            esc(x) +
            '">×</button></span>'
        )
        .join(" ")
    : '<span class="sub">None set</span>';
}
$("#dirForm").addEventListener("submit", ev => {
  ev.preventDefault();
  const v = $("#dirIn").value.trim().slice(0, 120);
  if (!v) return;
  state.directives = (state.directives || []).concat(v).slice(0, 8);
  $("#dirIn").value = "";
  save();
  renderDirs();
});
$("#dirs").addEventListener("click", ev => {
  const b = ev.target.closest("[data-dir]");
  if (!b) return;
  state.directives.splice(+b.dataset.dir, 1);
  save();
  renderDirs();
});

// Using a value or Directive for Determination
function valueDlg(c) {
  const det = byId["determination"],
    opts =
      list(c.values)
        .map(v => "<option>" + esc(v) + "</option>")
        .join("") +
      (state.directives || []).map(v => '<option value="Directive: ' + esc(v) + '">Directive: ' + esc(v) + "</option>").join("");
  openDlg(
    c.name + ": use a value",
    (opts
      ? '<label for="vWhich">Value or Directive</label><select id="vWhich">' + opts + "</select>"
      : '<p class="alert">' +
        esc(c.name) +
        " has no values yet, and there are no Directives. Add them on the sheet or in the scene first.</p>") +
      '<p class="hint">To spend Determination, the player names a value or Directive that fits what they are doing. How values and Directives earn Determination, and how they get challenged: Core pp. 261 to 262.</p>' +
      '<label for="vDo">What happens</label><select id="vDo"><option value="spend">Spend 1 Determination</option><option value="gain">Gain 1 Determination</option></select>' +
      '<div id="vSpendWrap"><label for="vHow">Benefit</label><select id="vHow">' +
      (det && det.table
        ? det.table.rows.map(r => '<option value="' + esc(r[0]) + '">' + esc(r[0]) + ": " + esc(r[2]) + "</option>").join("")
        : "<option>Spent</option>") +
      "</select></div>" +
      '<p id="vMsg" class="sub" aria-live="polite">Determination now ' +
      c.det +
      " of 3.</p>" +
      (opts ? '<div class="trkBtns"><button type="button" class="btn pri" data-val="go">Record it</button></div>' : ""),
    null,
    null,
    () => {
      if ($("#vSpendWrap")) $("#vSpendWrap").hidden = $("#vDo").value !== "spend";
    }
  );
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").dataset.valFor = c.id;
}
$("#dlgBody").addEventListener("click", ev => {
  if (!ev.target.closest('[data-val="go"]')) return;
  const c = state.chars.find(x => x.id === $("#dlgBody").dataset.valFor);
  if (!c) return;
  const which = $("#vWhich").value,
    spend = $("#vDo").value === "spend",
    m = $("#vMsg");
  if (spend && c.det < 1) {
    m.textContent = c.name + " has no Determination to spend.";
    m.className = "alert";
    return;
  }
  if (!spend && c.det >= 3) {
    m.textContent = c.name + " already has 3, the most anyone can hold.";
    m.className = "alert";
    return;
  }
  c.det += spend ? -1 : 1;
  const how = $("#vHow").value,
    text =
      c.name +
      (spend ? " spent Determination on “" + which + "”: " + how : " gained Determination from “" + which + "”") +
      ". Now " +
      c.det +
      " of 3.";
  addLog(text, c.sceneId);
  notifyChar(c, text);
  save();
  renderRoster();
  closeDlg();
  if (spend && /inspiration/i.test(how)) pushTo(c, {kind: "reroll"});
});

// Keeping the initiative (Core p. 260 Momentum table: 2, Immediate; not again until an opponent has acted)
const sideOf = c => ((isShip(c) ? c.side !== "gm" : isCrew(c)) ? "crew" : "gm");
const left = (sc, side) => state.chars.some(x => x.sceneId === sc.id && !x.defeated && !x.acted && sideOf(x) === side);
function turnDone(c) {
  const sc = state.scenes.find(x => x.id === c.sceneId) || cur(),
    side = sideOf(c),
    other = side === "crew" ? "gm" : "crew";
  if (sc.keptBy && sc.keptBy !== side) sc.keptBy = "";
  sc.init = left(sc, other) && left(sc, side) ? {side, by: c.name} : null;
}
function renderInit() {
  const sc = cur(),
    i = sc.init;
  $("#initRow").hidden = !i;
  if (!i) return;
  const crew = i.side === "crew",
    again = sc.keptBy === i.side;
  let h = "<span>" + esc(i.by) + "'s turn is done. Next turn goes to " + (crew ? "the NPCs" : "the crew") + ".</span> ";
  if (again)
    h +=
      '<span class="sub">' +
      (crew ? "The crew" : "The NPCs") +
      " kept it last time, so cannot again until the other side has acted.</span>";
  else if (crew)
    h +=
      (state.momentum >= 2 ? '<button class="btn" data-init="m">Keep the initiative: 2 Momentum</button>' : "") +
      '<button class="btn" data-init="t">Keep it: add 2 Threat</button>';
  else
    h +=
      state.threat >= 2
        ? '<button class="btn" data-init="g">Keep the initiative: 2 Threat</button>'
        : '<span class="sub">Keeping it needs 2 Threat.</span>';
  h +=
    '<button class="btn" data-init="pass">' +
    (again ? "OK" : "Pass the turn") +
    '</button><span class="hint" style="display:block">Keeping the initiative lets an ally act next instead of an opponent. Core p. 260.</span>';
  $("#initBar").innerHTML = h;
}
$("#initBar").addEventListener("click", ev => {
  const b = ev.target.closest("[data-init]");
  if (!b) return;
  const sc = cur(),
    i = sc.init;
  if (!i) return;
  const k = b.dataset.init;
  if (k !== "pass") {
    if (k === "m") state.momentum -= 2;
    else if (k === "t") state.threat += 2;
    else state.threat -= 2;
    sc.keptBy = i.side;
    addLog(
      (i.side === "crew" ? "The crew" : "The NPCs") +
        " kept the initiative after " +
        i.by +
        "'s turn (" +
        (k === "m" ? "2 Momentum" : k === "t" ? "added 2 Threat" : "2 Threat") +
        ").",
      sc.id
    );
  }
  sc.init = null;
  save();
  pools();
  renderInit();
});
["#turns", "#barTurns"].forEach(sel =>
  $(sel).addEventListener("click", ev => {
    const b = ev.target.closest(".turn");
    if (!b) return;
    const c = state.chars.find(x => x.id === b.dataset.id);
    if (c && c.acted && !isShip(c)) {
      turnDone(c);
      save();
      renderInit();
    } else if (c && !c.acted) {
      const sc = state.scenes.find(x => x.id === c.sceneId);
      if (sc && sc.init && sc.init.by === c.name) {
        sc.init = null;
        save();
        renderInit();
      }
    }
  })
);
$("#nextRound").addEventListener("click", () => {
  cur().init = null;
  cur().keptBy = "";
  save();
  renderInit();
});

// Player spends from their phones: shown here with Undo
function playerSpend(a, c) {
  const n = clamp(parseInt(a.n, 10) || 0, 1, 6),
    what = String(a.what || "").slice(0, 80);
  if (!c) return;
  if (state.momentum < n) {
    notifyChar(c, "Not enough Momentum for that. The pool has " + state.momentum + ".");
    return;
  }
  state.momentum -= n;
  const id = uid(),
    text = c.name + " spent " + n + " Momentum" + (what ? ": " + what : "") + ".";
  addLog(text, c.sceneId, id);
  state.lastSpend = {id, n, who: c.name, charId: c.id, text};
  save();
  pools();
  renderSpend();
}
function renderSpend() {
  const l = state.lastSpend;
  $("#spendRow").hidden = !l;
  if (!l) return;
  $("#spendBar").innerHTML =
    "<span>" + esc(l.text) + '</span> <button class="btn" data-spu="undo">Undo</button><button class="btn" data-spu="ok">OK</button>';
}
$("#spendBar").addEventListener("click", ev => {
  const b = ev.target.closest("[data-spu]");
  const l = state.lastSpend;
  if (!b || !l) return;
  if (b.dataset.spu === "undo") {
    state.momentum = Math.min(6, state.momentum + l.n);
    addLog("GM undid: " + l.text, cur().id);
    const c = state.chars.find(x => x.id === l.charId);
    notifyChar(c, "The GM undid your spend: " + l.text);
  }
  state.lastSpend = null;
  save();
  pools();
  renderSpend();
});

// Hits players land from their phones: the GM resolves the NPC side
function playerAttackHit(a, c) {
  const T = state.chars.find(x => x.id === a.targetId);
  if (!c || !T || isCrew(T) || T.sceneId !== c.sceneId) return;
  const w = String(a.weapon || "a weapon").slice(0, 60),
    sev = clamp(parseInt(a.sev, 10) || 1, 1, 20),
    deadly = !!a.deadly;
  state.pendingHits = (state.pendingHits || []).concat({id: uid(), by: c.name, targetId: T.id, weapon: w, sev, deadly}).slice(-8);
  addLog(c.name + " hit " + T.name + " with " + w + " at severity " + sev + " (" + (deadly ? "Deadly" : "Stun") + ").", c.sceneId);
  save();
  renderHits();
}
function renderHits() {
  const hs = (state.pendingHits || []).filter(h => state.chars.some(x => x.id === h.targetId));
  $("#hitRow").hidden = !hs.length;
  $("#hitBar").innerHTML = hs
    .map(h => {
      const T = state.chars.find(x => x.id === h.targetId);
      return (
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0"><span>' +
        esc(h.by) +
        " hit " +
        esc(T.name) +
        ": " +
        esc(h.weapon) +
        ", " +
        (h.deadly ? "Deadly" : "Stun") +
        " " +
        h.sev +
        '.</span><button class="btn pri" data-ph="go" data-id="' +
        h.id +
        '">Resolve</button><button class="btn" data-ph="no" data-id="' +
        h.id +
        '">Ignore</button></div>'
      );
    })
    .join("");
}
$("#hitBar").addEventListener("click", ev => {
  const b = ev.target.closest("[data-ph]");
  if (!b) return;
  const h = (state.pendingHits || []).find(x => x.id === b.dataset.id);
  if (!h) return;
  state.pendingHits = state.pendingHits.filter(x => x !== h);
  save();
  renderHits();
  if (b.dataset.ph !== "go") return;
  const T = state.chars.find(x => x.id === h.targetId);
  if (!T) return;
  hitDlg(T);
  $("#hSev").value = h.sev;
  $("#hType").value = h.deadly ? "Deadly" : "Stun";
  $("#hName").value = (h.deadly ? "" : "Stunned by ") + h.weapon + (h.deadly ? " wound" : "");
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
// Determination spent from a phone
function playerDet(a, c) {
  if (!c || c.kind !== "pc" || c.det < 1) return;
  c.det -= 1;
  const v = String(a.value || "").slice(0, 160),
    how = String(a.how || "Moment of inspiration").slice(0, 60);
  addLog(c.name + " spent Determination" + (v ? " on \u201c" + v + "\u201d" : "") + ": " + how + ". Now " + c.det + " of 3.", c.sceneId);
  save();
  renderRoster();
}
{
  const rs = renderScene;
  renderScene = function () {
    rs();
    renderDirs();
    renderInit();
    renderSpend();
    renderHits();
    if ($("#modeBtn") && $("#modeBtn").textContent !== MODES[modeNow()][0]) applyMode();
  };
}
