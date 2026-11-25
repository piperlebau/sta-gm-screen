// ---- Prep/Play mode, Help, Real dice, Directives, values, keeping the initiative, player spends
// Prep and Play (DESIGN.md decision 2) and Help are per device. Real dice is shared with the phones: it is kept in
// state.guide, the old Guide flag, so saved campaigns carry over. With it on, rolls are typed in from physical dice;
// a roll screen always keeps its Roll button (decision 3). Help shows the hints and the step-by-step instructions.
let playMode = false,
  gmHelp = true;
try {
  playMode = localStorage.getItem("sta.mode") === "play";
  const h = localStorage.getItem("sta.gmHelp");
  gmHelp = h ? h === "1" : true;
} catch (e) {}
const MODES = {
  prep: ["Prep", "Rules, NPCs and scenes, with room to read"],
  play: ["Play", "The scene board"]
};
const modeNow = () => (playMode ? "play" : "prep");
const realDice = () => !!state.guide;
{
  const g = document.createElement("div");
  g.id = "modeSeg";
  g.className = "seg";
  g.setAttribute("role", "group");
  g.setAttribute("aria-label", "Mode");
  g.innerHTML = html`<button type="button" class="segB tog" data-tog="help" aria-pressed="false" title="Hints and step-by-step instructions">Help</button><button type="button" class="segB tog" data-tog="dice" aria-pressed="false" title="Everyone rolls physical dice and types them in; phones too">Real dice</button>${Object.keys(MODES).map(
    m => html`<button type="button" class="segB" data-mode="${m}" title="${MODES[m][1]}">${MODES[m][0]}</button>`
  )}`;
  $("#q").after(g);
  g.onclick = ev => {
    const t = ev.target.closest("[data-tog]");
    if (t) {
      if (t.dataset.tog === "help") {
        gmHelp = !gmHelp;
        try {
          localStorage.setItem("sta.gmHelp", gmHelp ? "1" : "0");
        } catch (e) {}
      } else {
        state.guide = !state.guide;
        addLog(state.guide ? "Real dice on: everyone types in what they roll." : "Real dice off: the screen rolls.", cur().id);
        save();
      }
      return applyMode();
    }
    const b = ev.target.closest("[data-mode]");
    if (!b || b.dataset.mode === modeNow()) return;
    playMode = b.dataset.mode === "play";
    try {
      localStorage.setItem("sta.mode", playMode ? "play" : "prep");
    } catch (e) {}
    applyMode();
    if (playMode) $("#scene").scrollIntoView({block: "start"});
  };
}
function applyMode() {
  const m = modeNow();
  document.body.classList.toggle("play", m === "play");
  document.body.classList.toggle("help", gmHelp);
  document.body.classList.toggle("realdice", realDice());
  document.querySelectorAll("#modeSeg [data-tog]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tog === "help" ? gmHelp : realDice())));
  if (m !== "play") document.body.classList.remove("rulesOpen");
  boardLayout(m === "play");
  renderIncoming();
  renderWalk();
  // in Prep the same block jumps down to the scene
  if ($("#rail .boardNav")) $("#rail .boardNav").textContent = m === "play" ? "Scene board" : "Scene";
  document.querySelectorAll("#modeSeg [data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
  if (m === "play" && state.collapsed) {
    state.collapsed = false;
    save();
    renderScene();
  }
  fitMid();
}
// ---- Play mode board (D2). The scene's own parts move into three columns while Play is on and go back after, so every
// handler keeps working: the traits join the scene bar; Turns and notes on the left; the roster in the middle;
// Incoming, rolls, tracks and Directives on the right.
const boardMarks = new Map();
function boardMove(el, parent, before) {
  if (!el) return;
  if (!boardMarks.has(el)) {
    const m = document.createComment("board");
    el.before(m);
    boardMarks.set(el, m);
  }
  parent.insertBefore(el, before || null);
}
function boardLayout(on) {
  const row = id => $(id) && $(id).closest(".srow");
  if (on) {
    boardMove(row("#traits"), $("#sceneHead"), $("#nextRound"));
    boardMove(row("#turns"), $("#bLeft"));
    boardMove($("#initRow"), $("#bLeft"));
    boardMove($("#sNotesPanel"), $("#bLeft"));
    boardMove($("#sRosterPanel"), $("#bMid"));
    boardMove($("#incoming"), $("#bRight"));
    boardMove(row("#logRow"), $("#bRight"));
    boardMove(row("#tracks"), $("#bRight"));
    boardMove(row("#dirs"), $("#bRight"));
  } else {
    for (const [el, m] of boardMarks) m.replaceWith(el);
    boardMarks.clear();
  }
  $("#board").hidden = !on;
}
// the rules drawer: in Play the reference opens over the board, with every section along its top
function rulesDrawer(open) {
  document.body.classList.toggle("rulesOpen", !!open);
  if (!open) return;
  $("#main").style.setProperty("--topH", $("#top").offsetHeight + "px");
  $("#drawerHead").innerHTML = html`${SECTIONS.map(([s, label]) => html`<button type="button" class="btn" data-ds="${s}" aria-pressed="${String(!tokens.length && s === section)}">${label}</button>`)}
    <span class="grow"></span><button type="button" class="btn" id="drawerClose">Back to the board</button>`;
}
$("#drawerHead").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.id === "drawerClose") return rulesDrawer(false);
  $("#q").value = "";
  tokens = [];
  location.hash = section = b.dataset.ds;
  render();
  rulesDrawer(true);
});
{
  const mk = (cls, s, label) => {
    const b = document.createElement("button");
    b.className = "nav " + cls;
    b.dataset.s = s;
    b.textContent = label;
    return b;
  };
  const first = $("#rail .nav");
  first.before(mk("boardNav", "__board", "Scene board"), mk("rulesNav", "__rules", "Rules"));
  // runs before the rail's own handler: Scene board and Rules are not sections, and in Play a section opens the drawer
  $("#rail").addEventListener(
    "click",
    ev => {
      const b = ev.target.closest(".nav");
      if (!b) return;
      const s = b.dataset.s;
      if (s === "__board") {
        ev.stopPropagation();
        if (modeNow() === "play") return rulesDrawer(false);
        return $("#scene").scrollIntoView({block: "start"});
      }
      if (s === "__rules") {
        ev.stopPropagation();
        if (section === "npcs" || section === "starships") {
          location.hash = section = "tasks";
          tokens = [];
          $("#q").value = "";
          render();
        }
        return rulesDrawer(true);
      }
      if (modeNow() === "play" && secName[s]) setTimeout(() => rulesDrawer(true), 0);
    },
    true
  );
  // a search typed in Play opens the drawer with the results; Escape closes it
  $("#q").addEventListener("input", () => {
    if (modeNow() === "play" && tokens.length) rulesDrawer(true);
  });
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || $("#dlg").open || !document.body.classList.contains("rulesOpen")) return;
    if ($("#detail").classList.contains("open") || $("#pdfPane").classList.contains("open") || $("#q").value) return;
    rulesDrawer(false);
  });
}
// Session clock: time since this session started, and the campaign year, at the top of the rail
function sessionClock() {
  let b = $("#sessClock");
  if (!b) {
    b = document.createElement("button");
    b.type = "button";
    b.id = "sessClock";
    $("#rail h1").after(b);
    b.onclick = () =>
      openDlg(
        "Session clock",
        html`<p>It shows how long this session has been running. Restart it when a new session begins.</p>`,
        "Restart the clock",
        () => {
          state.sessionStart = Date.now();
          save();
          sessionClock();
        }
      );
  }
  const min = Math.max(0, Math.floor((Date.now() - (state.sessionStart || Date.now())) / 60000)),
    t = Math.floor(min / 60) + ":" + String(min % 60).padStart(2, "0"),
    yr = state.campaign && state.campaign.year;
  b.innerHTML = html`<span>Session</span><b>${t}</b><span>${yr ? "Year " + yr : "No year set"}</span>`;
  b.setAttribute("aria-label", "Session time " + t + (yr ? ", campaign year " + yr : "") + ". Tap to restart the clock.");
}
if (!state.sessionStart || Date.now() - state.sessionStart > 16 * 3600000) state.sessionStart = Date.now();
sessionClock();
setInterval(sessionClock, 20000);
applyMode();

// Directives: the whole mission's, shown to players
function renderDirs() {
  const d = state.directives || [];
  $("#dirs").innerHTML = d.length
    ? d
        .map(
          (x, i) => html`<span class="chip">${x} <button class="lnk" data-dir="${i}" aria-label="Remove Directive ${x}">×</button></span>`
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
    vals = list(c.values),
    dirs = state.directives || [];
  const any = usableValues(c).length || dirs.length;
  const opt = v =>
    isChallenged(c, v)
      ? html`<option disabled>${v} (challenged: rewrite it at the end of the mission)</option>`
      : html`<option>${v}</option>`;
  openDlg(
    c.name + ": values",
    html`${
      any
        ? html`<label for="vWhich">Value or Directive</label><select id="vWhich">${vals.map(opt)}${dirs.map(v => html`<option value="Directive: ${v}">Directive: ${v}</option>`)}</select>`
        : html`<p class="alert">${c.name} has no values to use${vals.length ? " until the challenged ones are rewritten" : " yet"}, and there are no Directives. Add them on the sheet or in the scene first.</p>`
    }
      <label for="vDo">What happens</label><select id="vDo">
      <option value="spend">It helps: spend 1 Determination</option>
      <option value="challenge">It gets in the way, and they go against it: gain 1 Determination</option>
      <option value="comply">It gets in the way, and they give in to it: gain 1 Determination</option></select>
      <div id="vSpendWrap"><label for="vHow">Benefit</label><select id="vHow">${
        det && det.table ? det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`) : html`<option>Spent</option>`
      }</select></div>
      <div id="vCompWrap"><label for="vComp">The complication (optional: it goes on the scene as a trait)</label>
      <input id="vComp" type="text" maxlength="80"></div>
      <p class="hint" id="vHint"></p>
      <p id="vMsg" class="sub" aria-live="polite">Determination now ${c.det} of 3. Nobody holds more than 3; any extra is lost (Core p. 261).</p>
      ${any ? html`<div class="trkBtns"><button type="button" class="btn pri" data-val="go">Record it</button></div>` : ""}`,
    null,
    null,
    () => {
      const act = $("#vDo").value,
        dir = $("#vWhich") && $("#vWhich").value.startsWith("Directive: ");
      $("#vSpendWrap").hidden = act !== "spend";
      $("#vCompWrap").hidden = act !== "comply";
      $("#vHint").textContent =
        act === "spend"
          ? "Spend when a value or Directive fits what they are doing. Core p. 262."
          : act === "challenge"
            ? (dir
                ? "They knowingly disobey the Directive and accept what follows."
                : "They act against the value: it is crossed out and can't be used until they rewrite it at the end of the mission.") +
              " They gain the point once the task is done. Core p. 263."
            : "They follow the value or Directive and take a complication: the GM says how it gets in the way, or stops them. Core p. 263.";
    }
  );
  $("#dlgCancel").textContent = "Close";
  dlg.valFor = c.id;
}
onDlg("val=go", () => {
  const c = state.chars.find(x => x.id === dlg.valFor);
  if (!c) return;
  const which = $("#vWhich").value,
    act = $("#vDo").value,
    how = $("#vHow").value,
    dir = which.startsWith("Directive: "),
    m = $("#vMsg");
  if (act === "spend" && c.det < 1) {
    m.textContent = c.name + " has no Determination to spend.";
    m.className = "alert";
    return;
  }
  let text;
  if (act === "spend") {
    c.det -= 1;
    text = c.name + " spent Determination on “" + which + "”: " + how + ". Now " + c.det + " of 3.";
  } else {
    const before = c.det;
    c.det = Math.min(3, c.det + 1);
    const now = " Determination now " + c.det + " of 3" + (c.det === before ? ": they already had 3, so the extra point is lost." : ".");
    if (act === "challenge") {
      if (!dir) c.challenged = [...new Set(list(c.challenged).concat(which))];
      text =
        c.name +
        " challenged “" +
        which +
        "”" +
        (dir ? ", knowingly going against it." : ": it is crossed out until they rewrite it at the end of the mission.") +
        now;
    } else {
      const comp = $("#vComp").value.trim().slice(0, 80),
        sc = state.scenes.find(x => x.id === c.sceneId) || cur();
      if (comp) sc.traits.push({id: uid(), name: comp, potency: 1});
      text = c.name + " gave in to “" + which + "” and takes a complication" + (comp ? ": " + comp : "") + "." + now;
    }
  }
  addLog(text, c.sceneId);
  notifyChar(c, text);
  save();
  renderRoster();
  renderScene();
  closeDlg();
  if (act === "spend" && /inspiration/i.test(how)) pushTo(c, {kind: "reroll"});
});

// Keeping the initiative (Core p. 260 Momentum table: 2, Immediate; not again until an opponent has acted)
const sideOf = c => ((isShip(c) ? c.side !== "gm" : isCrew(c)) ? "crew" : "gm");
// who can still take a turn: players' ships don't take turns (their crew do); NPC ships take as many as their Scale (p. 297)
const takesTurns = x => !(isShip(x) && x.side !== "gm");
const left = (sc, side) => state.chars.some(x => x.sceneId === sc.id && !x.defeated && !x.acted && takesTurns(x) && sideOf(x) === side);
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
  let h = html`<span>${i.by}'s turn is done. Next turn goes to ${crew ? "the NPCs" : "the crew"}.</span> `;
  if (again)
    h += html`<span class="sub">
      ${crew ? "The crew" : "The NPCs"} kept it last time, so cannot again until the other side has acted.</span>`;
  else if (crew)
    h += html`${state.momentum >= 2 ? html`<button class="btn" data-init="m">Keep the initiative: 2 Momentum</button>` : ""}
      <button class="btn" data-init="t">Keep it: add 2 Threat</button>`;
  else
    h +=
      state.threat >= 2
        ? '<button class="btn" data-init="g">Keep the initiative: 2 Threat</button>'
        : '<span class="sub">Keeping it needs 2 Threat.</span>';
  h += html`<button class="btn" data-init="pass">${again ? "OK" : "Pass the turn"}</button>
    <span class="hint" style="display:block">Keeping the initiative lets an ally act next instead of an opponent. Core p. 260.</span>`;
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
    // an NPC ship's tick is one of its turns; ticking past its last turn resets it (roster.js runs first)
    const tookTurn = c && (isShip(c) ? (c.turns || 0) > 0 : c.acted),
      undone = c && (isShip(c) ? !(c.turns || 0) : !c.acted);
    if (tookTurn) {
      turnDone(c);
      save();
      renderInit();
    } else if (undone) {
      const sc = state.scenes.find(x => x.id === c.sceneId);
      if (sc && sc.init && sc.init.by === c.name) {
        sc.init = null;
        save();
        renderInit();
      }
    }
  })
);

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
  renderIncoming();
}
function spendAct(how) {
  const l = state.lastSpend;
  if (!l) return;
  if (how === "undo") {
    state.momentum = Math.min(6, state.momentum + (l.n || 0));
    addLog("GM undid: " + l.text, cur().id);
    const c = state.chars.find(x => x.id === l.charId);
    if (c && l.det != null) c.det = l.det;
    if (c && l.unchallenge) c.challenged = list(c.challenged).filter(v => v !== l.unchallenge);
    if (l.inbox) state.inbox = (state.inbox || []).filter(x => x.id !== l.inbox);
    notifyChar(c, "The GM undid your spend: " + l.text);
  }
  state.lastSpend = null;
  save();
  pools();
  renderSpend();
}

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
  renderIncoming();
}
function hitAct(id, how) {
  const h = (state.pendingHits || []).find(x => x.id === id);
  if (!h) return;
  state.pendingHits = state.pendingHits.filter(x => x !== h);
  save();
  renderHits();
  if (how !== "go") return;
  const T = state.chars.find(x => x.id === h.targetId);
  if (!T) return;
  hitDlg(T);
  $("#hSev").value = h.sev;
  $("#hType").value = h.deadly ? "Deadly" : "Stun";
  $("#hName").value = (h.deadly ? "" : "Stunned by ") + h.weapon + (h.deadly ? " wound" : "");
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
}
// Determination spent from a phone
// a player taps a value or Directive on their phone and challenges it or complies with it (Core p. 263): 1 Determination
// either way. A challenged value is crossed out; complying means a complication, which waits in Incoming for the GM.
// Either shows in Incoming with Undo, like a spend.
function playerValue(a, c) {
  if (!c || c.kind !== "pc") return;
  const v = String(a.value || "").slice(0, 160),
    dir = v.startsWith("Directive: "),
    ok = dir ? (state.directives || []).includes(v.slice(11)) : list(c.values).includes(v) && !isChallenged(c, v);
  if (!ok || !["challenge", "comply"].includes(a.act)) return;
  const before = c.det;
  c.det = Math.min(3, c.det + 1);
  const now = " Determination " + c.det + " of 3" + (c.det === before ? ": they already had 3, so the extra point is lost." : ".");
  let text, inbox;
  if (a.act === "challenge") {
    if (!dir) c.challenged = [...new Set(list(c.challenged).concat(v))];
    text = c.name + " challenged \u201c" + v + "\u201d" + (dir ? ", knowingly going against it." : ": crossed out until they rewrite it at the end of the mission.") + now;
  } else {
    inbox = uid();
    text = c.name + " complies with \u201c" + v + "\u201d and takes a complication." + now;
    state.inbox = (state.inbox || [])
      .concat({id: inbox, charId: c.id, title: c.name + ": complies with a value", text: "\u201c" + v + "\u201d gets in their way: say how, or add it as a trait.", comps: 1})
      .slice(-8);
  }
  state.lastSpend = {id: uid(), n: 0, who: c.name, charId: c.id, title: c.name + (a.act === "challenge" ? " challenged a value" : " complied with a value"), text, det: before, unchallenge: a.act === "challenge" && !dir ? v : "", inbox};
  addLog(text, c.sceneId);
  save();
  renderRoster();
  renderSpend();
}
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
    renderWalk();
    if (document.querySelector("#modeSeg [aria-pressed=true]") !== document.querySelector('#modeSeg [data-mode="' + modeNow() + '"]'))
      applyMode();
    sessionClock();
  };
}
