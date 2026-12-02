// ---- starship station actions and repairs (Core pp. 300 to 305 and 310 to 312), on the ship card. Each action that is a
// task opens the roll dialog set up for it; on a success, its result box (shipActBox) applies the effect. Actions that are
// no task (Modulate Shields, Attack Pattern) mark the ship. "It worked" applies an effect rolled elsewhere (a phone).
// Own-words summaries; numbers from the book.
const STATION_ACTS = [
  {k: "regen", st: "Operations", n: "Regenerate Shields", roll: ["control", "engineering"], assist: ["structure", "engineering"], reserve: true,
    diff: c => 2 + (c.shields === 0 ? 1 : 0), s: "Shields back equal to the roller's Engineering, +2 for each Momentum spent. 1 harder at 0 shields. Uses Reserve Power."},
  {k: "regain", st: "Operations", n: "Regain Power", roll: ["control", "engineering"], diff: c => 1 + (c.regainTries || 0) + (list(c.conds).includes("regain") ? 1 : 0),
    s: "Reserve Power back. 1 harder for each try this scene. It may Succeed at Cost."},
  {k: "dc", st: "Operations", n: "Damage Control", s: "Patch a breach: tap the breach on the card."},
  {k: "mod", st: "Tactical", n: "Modulate Shields", cond: "mod", s: "No roll: +2 Resistance until the next turn of whoever took it. Not at 0 shields."},
  {k: "dfire", st: "Tactical", n: "Defensive Fire", cond: "dfire", not: "evasive",
    s: "No roll now: until its next turn, attacks on this ship are opposed by Daring + Security, assisted by Weapons + Security. Winning lets it spend 2 Momentum to hit back. Not with Evasive Action."},
  {k: "tractor", st: "Tactical", n: "Tractor Beam", roll: ["control", "security"], assist: ["structure", "security"], diff: () => 2, target: true,
    s: "Holds a target within Close range. Breaking free is a task at Difficulty equal to the beam's Strength."},
  {k: "scan", st: "Sensors", n: "Scan for Weakness", roll: ["control", "science"], assist: ["sensors", "security"], diff: () => 2, target: true,
    s: "The next attack on the target gets +2 damage, or Piercing."},
  {k: "sweep", st: "Sensors", n: "Sensor Sweep", roll: ["reason", "science"], assist: ["sensors", "science"], diff: () => 1,
    s: "Basic facts about one zone; Momentum buys more. 1 harder for each range band beyond Close."},
  {k: "reveal", st: "Sensors", n: "Reveal", roll: ["reason", "science"], assist: ["sensors", "science"], diff: () => 3,
    s: "Finds the zone of one hidden ship within Long range; attacks on it are 2 harder."},
  {k: "pattern", st: "Helm", n: "Attack Pattern", cond: "pattern", s: "No roll: until the helm's next turn, the helm assists this ship's attacks (Control + Conn), and attacks on this ship are 1 easier."},
  {k: "evasive", st: "Helm", n: "Evasive Action", cond: "evasive", not: "dfire",
    s: "No roll now: until the helm's next turn, attacks on this ship are opposed by Daring + Conn, assisted by Structure + Conn, and this ship's own attacks are 1 harder. Not with Defensive Fire."},
  {k: "maneuver", st: "Helm", n: "Maneuver", roll: ["control", "conn"], assist: ["engines", "conn"], diff: () => 0, s: "Generates Momentum, usually to cross difficult terrain."},
  {k: "warp", st: "Helm", n: "Warp", roll: ["control", "conn"], assist: ["engines", "conn"], diff: () => 1, reserve: true,
    s: "Moves as many zones as Engines, or leaves the battle. Needs Reserve Power and a Prepare minor action first."},
  {k: "rally", st: "Command", n: "Rally", roll: ["presence", "command"], diff: () => 0, s: "Generates Momentum to use now or save for the group."}
];
Object.assign(SHIP_COND, {
  mod: "Shields modulated: +2 Resistance until its next turn",
  pattern: "Attack Pattern: attacks on it are 1 easier until the helm's next turn",
  evasive: "Evasive Action: attacks on it are opposed tasks, and its own are 1 harder",
  dfire: "Defensive Fire: attacks on it are opposed tasks",
  weak: "Scanned for weakness: the next attack on it gets +2 damage or Piercing",
  tractor: "Held by a tractor beam"
});
// the crew who can take a station action on a players' ship: its crew in the ship's scene
const stationCrew = c => state.chars.filter(x => x.sceneId === c.sceneId && isCrew(x) && !isShip(x) && !x.defeated);
// who took a marked action (Attack Pattern, Evasive Action, Defensive Fire), or null for an NPC ship's crew
const condBy = (c, k) => charById((c && c.condBy && c.condBy[k]) || "") || null;
const condWho = (c, k) => (condBy(c, k) ? " (" + condBy(c, k).name + ")" : "");
// Modulate Shields, Defensive Fire, Attack Pattern and Evasive Action last "until your next turn" (Core pp. 302 and 305):
// they end when the one who took them starts their next turn, so an enemy acting early in the next round still faces them.
// condRound keeps the round each was taken in. An NPC ship's (no one named) ends at the ship's next turn; a players'
// ship's with no one named ends when the round turns over (roster.js nextRoundGo), as before.
const condOld = (s, k) => ((s.condRound || {})[k] || 0) < ((state.scenes.find(x => x.id === s.sceneId) || cur()).round || 1);
function condsTurnStart(who) {
  if (!who) return;
  state.chars.forEach(s => {
    if (!isShip(s) || s.sceneId !== who.sceneId) return;
    if (isShip(who) && s !== who) return;
    const gone = condsEnding(s, isShip(who) ? "" : who.id, (state.scenes.find(x => x.id === s.sceneId) || cur()).round || 1);
    if (!gone.length) return;
    s.conds = s.conds.filter(k => !gone.includes(k));
    addLog(s.name + ": " + gone.map(k => STATION_ACTS.find(a => a.cond === k).n).join(" and ") + " ended (" + who.name + "'s next turn).", s.sceneId);
  });
}
// talents that act when a helm action is taken (Core pp. 158 and 159)
function helmTalents(c, k, by) {
  const sc = state.scenes.find(x => x.id === c.sceneId) || cur();
  if (k === "evasive") {
    // Efficient Evasion: the second Evasive Action in a row in a scene (the round before too) adds 1 Momentum
    if (by && hasTalent(by, "Efficient Evasion") && c.evaLast === sc.round - 1 && c.side !== "gm") {
      state.momentum = Math.min(6, state.momentum + 1);
      addLog(by.name + " kept up the evasive flying (Efficient Evasion): +1 Momentum.", c.sceneId);
    }
    c.evaLast = sc.round;
  }
  // Strafing Run: Keeping the Initiative right after this Attack Pattern costs nothing (play.js), and the next attacker re-rolls a d20
  if (k === "pattern" && by && hasTalent(by, "Strafing Run")) sc.strafe = {by: by.id, round: sc.round};
}
function stationsDlg(c) {
  dlg.stShip = c.id;
  const foes = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && !x.defeated),
    crew = c.side === "gm" ? [] : stationCrew(c),
    by = crew.find(x => x.id === dlg.stBy) || crew[0];
  openDlg(
    "Station actions: " + c.name,
    html`<p class="sub">Major actions from the bridge stations that change the ship's numbers. Firing is in Fire. Core pp. 300 to 305.</p>
      ${crew.length ? html`<label for="stBy">Who takes the action</label><select id="stBy">${crew.map(x => html`<option value="${x.id}"${x === by ? " selected" : ""}>${x.name}</option>`)}</select>` : ""}
      ${foes.length ? html`<label for="stT">Target, for actions that need one</label><select id="stT">${foes.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>` : ""}
      ${["Operations", "Tactical", "Sensors", "Helm", "Command"].map(
        st => html`<h3>${st}</h3>${STATION_ACTS.filter(a => a.st === st).map(a => {
          const off = a.reserve && c.side !== "gm" && !c.reserve,
            need = a.target && !foes.length;
          return html`<div class="stAct"><p><b>${a.n}</b> ${a.roll ? html`<span class="sub">${cap(a.roll[0])} + ${cap(a.roll[1])}, Difficulty ${a.diff(c)}${a.assist ? ", assisted by " + cap(a.assist[0]) + " + " + cap(a.assist[1]) : ""}</span>` : ""}<br>${a.s}</p><div class="cardBtns">${
            a.roll
              ? html`<button type="button" class="btn" data-sta="${a.k}"${off || need ? " disabled" : ""}>Roll</button>${
                  a.k === "regen" || a.k === "regain" || a.target ? html`<button type="button" class="btn" data-sta="${a.k}" data-ok="1"${need ? " disabled" : ""}>It worked</button>` : ""
                }${a.k === "regen" ? html`</div><div class="two"><span>${field("stEng", "If rolled elsewhere: the roller's Engineering", 2, 0, 5)}</span><span>${field("stM", "Momentum spent, +2 shields each", 0, 0, 6)}</span>` : ""}`
              : a.cond
                ? html`<button type="button" class="btn" data-sta="${a.k}" aria-pressed="${String(list(c.conds).includes(a.cond))}"${(a.not && list(c.conds).includes(a.not)) || (a.cond === "mod" && !c.shields && !list(c.conds).includes("mod")) ? " disabled" : ""}>${list(c.conds).includes(a.cond) ? "Marked" + condWho(c, a.cond) + (condOld(c, a.cond) ? ", last round: take it again" : "") : "Mark it"}</button>`
                : ""
          }</div>${off ? html`<p class="hint">Reserve Power is used: Regain Power first.</p>` : ""}${a.cond === "mod" && !c.shields ? html`<p class="hint">Not at 0 shields.</p>` : ""}${a.not && list(c.conds).includes(a.not) ? html`<p class="hint">Not while it has ${STATION_ACTS.find(x => x.k === a.not).n}.</p>` : ""}</div>`;
        })}`
      )}`,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("sta", b => {
  const c = charById(dlg.stShip),
    a = STATION_ACTS.find(x => x.k === b.dataset.sta);
  if (!c || !a) return;
  const by = $("#stBy") ? charById($("#stBy").value) : null;
  if (by) dlg.stBy = by.id;
  if (a.cond) {
    // taking a station action starts that character's turn: what they took last time ends now (so taking it again renews it)
    condsTurnStart(by || (c.side === "gm" ? c : null));
    const on = !list(c.conds).includes(a.cond);
    if (on && a.not && list(c.conds).includes(a.not)) return;
    if (on && a.cond === "mod" && !c.shields) return; // not at 0 shields (Core p. 305)
    c.conds = on ? list(c.conds).concat(a.cond) : list(c.conds).filter(k => k !== a.cond);
    c.condBy = Object.assign({}, c.condBy, {[a.cond]: on && by ? by.id : ""}); // who flew or fired it: their talents apply (Fire)
    c.condRound = Object.assign({}, c.condRound, {[a.cond]: (state.scenes.find(x => x.id === c.sceneId) || cur()).round || 1});
    addLog(c.name + (on ? ": " + a.n + (by ? " (" + by.name + ")" : "") + "." : ": " + a.n + " ended."), c.sceneId);
    if (on) helmTalents(c, a.cond, by);
    save();
    pools();
    renderRoster();
    return stationsDlg(c);
  }
  const act = {kind: a.k, id: c.id, target: a.target && $("#stT") ? $("#stT").value : ""};
  if (b.dataset.ok) {
    shipActApply(act, a.k === "regen" ? num("stEng", 2) : 0, a.k === "regen" ? num("stM", 0) : 0);
    return stationsDlg(c);
  }
  shipActRoll(c, a, act);
});
// open the roll set up for a station action (or a repair), assisted by the ship where the action says so
function shipActRoll(c, a, act) {
  if (a.reserve && c.side !== "gm") c.reserve = false; // the action uses the ship's Reserve Power
  if (act.kind === "regain") {
    c.regainTries = (c.regainTries || 0) + 1;
    c.conds = list(c.conds).filter(k => k !== "regain");
  }
  const d = typeof a.diff === "function" ? a.diff(c) : a.diff,
    by = c.side === "gm" ? c : charById(dlg.stBy);
  closeDlg();
  openRoll(by && by.sceneId === cur().id ? by : undefined);
  roll.shipAct = act;
  if (c.side !== "gm") {
    $("#rAttr").value = a.roll[0];
    $("#rDept").value = a.roll[1];
  }
  $("#rDiff").value = d;
  if (a.assist && $("#rShip")) {
    $("#rShip").value = c.id;
    rollFill();
    $("#rSys").value = a.assist[0];
    $("#rSDept").value = a.assist[1];
  }
  rollFill();
  rollInput();
  $("#dlgTitle").textContent = a.n + ": " + c.name;
  save();
}
// the result box in the roll dialog: on a success, apply what the action does
function shipActBox(ok, mom) {
  const A = roll && roll.shipAct,
    c = A && charById(A.id),
    a = A && (STATION_ACTS.find(x => x.k === A.kind) || REPAIR_ACTS[A.kind]);
  if (!A || !c || !a) return "";
  if (A.done) return html`<p class="sub">${A.done}</p>`;
  if (!ok)
    return A.kind === "regain"
      ? html`<div class="atkBox"><p>Regain Power may Succeed at Cost: it works, with a complication.</p><button type="button" class="btn" data-sact="cost">Succeed at Cost</button></div>`
      : "";
  const eng = A.kind === "regen" ? (c.side === "gm" ? c.crewDepartment || 2 : clamp(num("rDeptV", 0), 0, 5)) : 0;
  return html`<div class="atkBox"><p><b>${a.n}:</b> ${
    A.kind === "regen" ? "shields +" + eng + ", and +2 for each Momentum spent." : a.done || ""
  }</p>${
    A.kind === "regen" && mom
      ? html`<label for="saM">Momentum spent on more shields (+2 each)</label><select id="saM">${Array.from({length: mom + 1}, (_, i) => html`<option value="${i}">${i}</option>`)}</select>`
      : ""
  }<button type="button" class="btn pri" data-sact="apply">Apply</button></div>`;
}
onDlg("sact", b => {
  const A = roll && roll.shipAct;
  if (!A || A.done) return;
  if (b.dataset.sact === "cost") {
    shipActApply(A, 0, 0, true);
    return rollShow();
  }
  const m = $("#saM") ? +$("#saM").value : 0,
    c = charById(A.id),
    eng = A.kind === "regen" ? (c.side === "gm" ? c.crewDepartment || 2 : clamp(num("rDeptV", 0), 0, 5)) : 0;
  shipActApply(A, eng, m);
  if (m) roll.spentM = (roll.spentM || 0) + m; // Momentum spent on the action doesn't go to the pool
  rollShow();
});
// what each action does once it works; eng = the roller's Engineering, m = Momentum spent on more shields
function shipActApply(A, eng, m, atCost) {
  const c = charById(A.id),
    T = A.target ? charById(A.target) : null;
  if (!c) return;
  let msg = "";
  if (A.kind === "regen") {
    const add = (eng || 0) + 2 * (m || 0),
      was = c.shields;
    c.shields = Math.min(c.shieldsMax, c.shields + add);
    msg = c.name + " regenerated shields: " + was + " to " + c.shields + ".";
  } else if (A.kind === "regain") {
    c.reserve = true;
    msg = c.name + " regained Reserve Power" + (atCost ? ", at a cost: add a complication." : ".");
  } else if (A.kind === "scan" && T) {
    T.conds = [...new Set(list(T.conds).concat("weak"))];
    msg = c.name + " found a weakness in " + T.name + ": the next attack on it gets +2 damage or Piercing.";
  } else if (A.kind === "tractor" && T) {
    T.conds = [...new Set(list(T.conds).concat("tractor"))];
    const st = list(c.weapons).find(w => /tractor/i.test(w.name || "")),
      str = st ? (String(st.qualities || "").match(/Strength (\d+)/) || [])[1] : "";
    msg = c.name + " holds " + T.name + " in a tractor beam" + (str ? ": breaking free is Difficulty " + str : "") + ".";
  } else if (A.kind === "patch") {
    c.patched = c.patched || {};
    c.patched[A.sys] = Math.min((c.breaches || {})[A.sys] || 0, (c.patched[A.sys] || 0) + 1);
    msg = c.name + ": Damage Control patched a " + cap(A.sys) + " breach.";
  } else if (A.kind === "repair") {
    c.breaches[A.sys] = Math.max(0, (c.breaches[A.sys] || 0) - 1);
    if (c.patched && c.patched[A.sys]) c.patched[A.sys] = Math.min(c.patched[A.sys], c.breaches[A.sys]);
    if (c.defeated && totalBreaches(c) <= c.scale) c.defeated = false;
    msg = c.name + ": a " + cap(A.sys) + " breach is repaired.";
  }
  A.done = msg || "Done.";
  if (msg) addLog(msg, c.sceneId);
  save();
  renderRoster();
}
// a breach on the card: patch it in battle, or repair it properly (Core pp. 303 and 312)
const REPAIR_ACTS = {
  patch: {n: "Damage Control", done: "patch the breach: it stops imposing penalties until it's properly repaired."},
  repair: {n: "Repair", done: "remove one breach."}
};
function breachDlg(c, sys) {
  dlg.brShip = c.id;
  dlg.brSys = sys;
  const n = (c.breaches || {})[sys] || 0,
    pt = (c.patched || {})[sys] || 0,
    d = breachDiff(c, sys);
  openDlg(
    cap(sys) + " breach: " + c.name,
    html`<p>${cap(sys)}: ${n} ${n === 1 ? "breach" : "breaches"}${pt ? ", " + pt + " patched" : ""}. Repairs are Difficulty ${d}: 2, +1 for each other breach on this system. Core pp. 303 and 312.</p>
      <h3>In battle: Damage Control</h3>
      <p class="sub">Presence + Engineering from operations or engineering, or Daring + Engineering at the damage after a Change Position minor action. A patch stops the penalties, but the breach stays until proper repairs, and a new breach here brings the patches back.</p>
      <div class="cardBtns"><button type="button" class="btn" data-brd="patch-roll"${pt >= n ? " disabled" : ""}>Roll Damage Control</button><button type="button" class="btn" data-brd="patch"${pt >= n ? " disabled" : ""}>Patched</button></div>
      <h3>Proper repairs, out of battle</h3>
      <p class="sub">About 6 hours a breach. Undisturbed, no roll is needed. Under pressure: Control + Engineering, Difficulty ${Math.max(0, d + 1 - (pt ? 1 : 0))}${pt ? " (patched)" : ""}. Docked at a starbase: 2 easier, in half the time. The crew can work on as many breaches at once as the ship's Engineering.</p>
      <div class="cardBtns"><button type="button" class="btn" data-brd="repair-roll">Roll a repair</button><button type="button" class="btn pri" data-brd="repair">Repaired</button></div>`,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("brd", b => {
  const c = charById(dlg.brShip),
    sys = dlg.brSys,
    k = b.dataset.brd;
  if (!c || !sys) return;
  const act = {kind: k.startsWith("patch") ? "patch" : "repair", id: c.id, sys};
  if (!k.endsWith("-roll")) {
    shipActApply(act);
    closeDlg();
    return;
  }
  const pt = (c.patched || {})[sys] || 0,
    d = breachDiff(c, sys);
  shipActRoll(c, {n: REPAIR_ACTS[act.kind].n + " (" + cap(sys) + ")", roll: act.kind === "patch" ? ["presence", "engineering"] : ["control", "engineering"], diff: act.kind === "patch" ? d : Math.max(0, d + 1 - (pt ? 1 : 0))}, act);
});
