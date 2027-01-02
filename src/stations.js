// ---- starship station actions and repairs (Core pp. 300 to 305 and 310 to 312), on the ship card. Each action that is a
// task opens the roll dialog set up for it; on a success, its result box (shipActBox) applies the effect. Actions that are
// no task (Modulate Shields, Attack Pattern) mark the ship. "It worked" applies an effect rolled elsewhere (a phone).
// Own-words summaries; numbers from the book.
// range bands for sensor actions (Core p. 304): Difficulty +1 for each band beyond Close
const SENSOR_RANGES = ["Close", "Medium", "Long", "Extreme"];
// the start of a fight: round 1 and nobody in the scene has taken a turn yet (for the alert status, Game Toolkit p. 29)
const fightStart = c => {
  const sc = state.scenes ? state.scenes.find(s => s.id === c.sceneId) : null;
  return (!sc || (sc.round || 1) === 1) && !state.chars.some(x => x.sceneId === c.sceneId && (x.acted || x.turns));
};
// small craft (Core p. 232): Reroute Power only enables what needs power, and gives no other benefit (ruling R96, the
// literal reading, replacing R47). Warp needs power rerouted to Engines, Regenerate Shields to Structure; the roll uses
// it up, and the ship's die is rolled as usual. A Sublight craft (the Shuttlepod, p. 233) has no warp at all.
const SC_POWER = {warp: "engines", regen: "structure"};
const isSublight = c => list(c && c.traits).some(t => /^sublight$/i.test(String(t).trim()));
const scPowerOff = (c, a) => isSmallCraft(c) && !!SC_POWER[a.k] && ((a.k === "warp" && isSublight(c)) || (c.side !== "gm" && !rerouteOn(c, SC_POWER[a.k])));
const scPowerNote = (c, a) =>
  isSmallCraft(c) && SC_POWER[a.k] && (c.side !== "gm" || (a.k === "warp" && isSublight(c)))
    ? a.k === "warp" && isSublight(c)
      ? " A sublight craft can't go to warp (p. 233)."
      : " A small craft needs power rerouted to " + cap(SC_POWER[a.k]) + " first (p. 232)" + (rerouteOn(c, SC_POWER[a.k]) ? ": it is." : ".")
    : "";
const STATION_ACTS = [
  {k: "regen", st: "Operations", n: "Regenerate Shields", roll: ["control", "engineering"], assist: ["structure", "engineering"], reserve: true,
    diff: c => Math.max(0, 2 + (c.shields === 0 ? 1 : 0) - (hasTalent(c, "Regenerative Shielding") ? 1 : 0)), s: "Shields back equal to the roller's Engineering, +2 for each Momentum spent. 1 harder at 0 shields. Uses Reserve Power."},
  {k: "regain", st: "Operations", n: "Regain Power", roll: ["control", "engineering"], diff: c => regainDiff(c, 1 + (c.regainTries || 0) + (list(c.conds).includes("regain") ? 1 : 0)),
    show: c => c.side !== "gm", s: "Reserve Power back. 1 harder for each try this scene. It may Succeed at Cost."},
  {k: "freeO", st: "Operations", n: "Break free: modulate the shields", held: true, roll: ["insight", "engineering"], assist: ["structure", "security"], diff: c => c.tractorStr || 2,
    s: "This ship is held by a tractor beam. Success frees it.", done: "the ship breaks free of the tractor beam."},
  // saucer separation (Core p. 196): the Galaxy's kind is a roll, the emergency kind isn't; rejoining is a major action, no roll
  {k: "sepR", st: "Operations", n: "Saucer separation", rare: true, roll: ["control", "conn"], assist: ["structure", "engineering"], diff: () => 3, show: c => sepKind(c) === "reconnect" && !c.sep, noStruct: true,
    s: "The ship parts into two, each Scale 1 less with the same systems, talents and weapons; the saucer can't go to warp. Not with a Structure breach.", done: "the saucer separates."},
  {k: "sepE", st: "Operations", n: "Emergency saucer separation", rare: true, go: "Separate", show: c => sepKind(c) === "emergency" && !c.sep,
    s: "No roll. Two ships of Scale 1 less with systems halved; the saucer can't go to warp or launch small craft. They rejoin only at a drydock."},
  {k: "join", st: "Operations", n: "Reconnect the saucer", go: "Reconnect", show: c => !!c.sep, noStruct: true,
    s: "A major action, no roll. Not with a Structure breach in either section. After an emergency separation: only at a drydock, and a breach doesn't matter. Damage either section took stays."},
  // two more for the Emergency manoeuvres box: ramming (p. 309; Fire works it out) and abandoning ship (p. 311)
  {k: "ram", st: "Helm", n: "Ram another ship", rare: true, go: "Set up the ram", show: c => state.chars.some(x => x.sceneId === c.sceneId && isShip(x) && x !== c && !x.defeated),
    s: "Both ships take the other's collision damage: Scale, plus half the zones moved first (rounded up), Devastating and Piercing; the rammer's is Intense too."},
  {k: "abandon", st: "Command", n: "Abandon ship", rare: true, go: c => (c.abandon ? "Cancel the order" : "Give the order"),
    s: "The commanding officer's order. At least half the crew are off by the end of this round, the rest the next round."},
  {k: "pod", st: "Anyone", n: "Launch an escape pod", rare: true, roll: ["daring", "conn"], diff: () => 0, show: c => !!c.abandon,
    s: "A Change Position minor action, then the roll. A pod holds 4, at most 6.", done: "an escape pod gets away."},
  {k: "dc", st: "Operations", n: "Damage Control", s: "Patch a breach: tap the breach on the card."},
  {k: "reroute", st: "Operations", n: "Reroute Power", reserve: true, sys: true,
    s: "No roll: Reserve Power to one system. The next task it assists, the ship's die counts as a 1 and each complication counts as two. Uses Reserve Power."},
  {k: "alert", st: "Tactical", n: "Alert status", alert: true, show: c => fightStart(c),
    s: "Before anyone's first turn of a ship fight. A ship that is hit goes to Red."},
  {k: "shields", st: "Tactical", n: "Prepare: shields", minor: true, s: "A minor action. Lowered, the maximum is 0; raised, they come back to what they were."},
  {k: "arm", st: "Tactical", n: "Prepare: weapons", minor: true, s: "A minor action. Weapons attacks need the weapons armed, and enemies can tell."},
  // Cloaking Device (Core p. 220; rules.js cloakOn): only for a ship that has one
  {k: "cloak", st: "Tactical", n: "Cloak", roll: ["control", "engineering"], assist: ["engines", "security"], diff: c => cloakDiff(c), reserve: true, show: c => hasCloak(c) && !c.cloaked, done: "the ship cloaks.",
    s: "A major action. Cloaked, it can't attack and can't be attacked unless found; its shields are down. Uses Reserve Power (an NPC ship needs none)."},
  {k: "decloak", st: "Tactical", n: "Decloak", minor: true, show: c => !!c.cloaked,
    s: "A minor action. The shields stay down until someone raises them: Prepare, another minor action."},
  {k: "found", st: "Tactical", n: "Found some other way", go: c => (list(c.foundBy).includes("*") ? "Hidden again" : "They can target it"), show: c => !!c.cloaked,
    s: "Your call, for any other way of detecting it (p. 220): every ship may target it. Pick the Difficulty: +2 like Reveal, +1 like Anti-Cloak Sensors, or none."},
  {k: "mod", st: "Tactical", n: "Modulate Shields", cond: "mod", s: "No roll: +2 Resistance until the next turn of whoever took it (Tactical Countermeasures: plus their Security). Not at 0 shields."},
  {k: "dfire", st: "Tactical", n: "Defensive Fire", cond: "dfire", not: "evasive",
    s: "Choose one energy weapon. No roll now: until the next turn of whoever took it, attacks on this ship are opposed by their Daring + Security, assisted by the ship's Weapons + Security. Winning lets them spend 2 Momentum to hit back with that weapon. Not with Evasive Action."},
  {k: "tractor", st: "Tactical", n: "Tractor Beam", roll: ["control", "security"], assist: ["structure", "security"], diff: () => 2, target: true,
    s: "Holds a target within Close range. Breaking free is a task at Difficulty equal to the beam's Strength."},
  // breaking free of a tractor beam (Core p. 231): four of the book's ways, each at Difficulty equal to the beam's Strength;
  // offered only while this ship is held (held: true)
  {k: "freeW", st: "Tactical", n: "Break free: disable the emitter", held: true, roll: ["control", "security"], assist: ["weapons", "security"], diff: c => c.tractorStr || 2,
    s: "This ship is held by a tractor beam. Success frees it.", done: "the ship breaks free of the tractor beam."},
  {k: "scan", st: "Sensors", n: "Scan for Weakness", roll: ["control", "science"], assist: ["sensors", "security"], diff: () => 2, target: true, range: true,
    s: "The next attack on the target gets +2 damage, or Piercing."},
  {k: "sweep", st: "Sensors", n: "Sensor Sweep", roll: ["reason", "science"], assist: ["sensors", "science"], diff: () => 1, range: true,
    s: "Basic facts about one zone; Momentum buys more."},
  {k: "reveal", st: "Sensors", n: "Reveal", roll: ["reason", "science"], assist: ["sensors", "science"], diff: () => 3, range: true, done: "find one hidden ship within Long range.",
    s: "Finds the zone of one hidden ship within Long range (one at random if there are more; all of them with Tachyon Detection Field). Until it moves, this ship may attack it, 2 harder."},
  {k: "freeS", st: "Sensors", n: "Break free: disrupt the emitter", held: true, roll: ["reason", "science"], assist: ["sensors", "science"], diff: c => c.tractorStr || 2,
    s: "This ship is held by a tractor beam. Success frees it.", done: "the ship breaks free of the tractor beam."},
  {k: "freeH", st: "Helm", n: "Break free: raw power", held: true, roll: ["daring", "conn"], assist: ["engines", "conn"], diff: c => c.tractorStr || 2,
    s: "This ship is held by a tractor beam. Success frees it.", done: "the ship breaks free of the tractor beam."},
  {k: "pattern", st: "Helm", n: "Attack Pattern", cond: "pattern", s: "No roll: until the helm's next turn, the helm assists this ship's attacks (Control + Conn), and attacks on this ship are 1 easier."},
  {k: "evasive", st: "Helm", n: "Evasive Action", cond: "evasive", not: "dfire",
    s: "No roll now: until the helm's next turn, attacks on this ship are opposed by Daring + Conn, assisted by Structure + Conn, and this ship's own attacks are 1 harder. Not with Defensive Fire."},
  {k: "maneuver", st: "Helm", n: "Maneuver", roll: ["control", "conn"], assist: ["engines", "conn"], diff: () => 0, s: "Generates Momentum, usually to cross difficult terrain."},
  {k: "moved", st: "Helm", n: "It moved", go: "It moved", show: c => !!c.cloaked && list(c.foundBy).some(x => x !== "*"),
    s: "This cloaked ship has moved: the ships that found it with Reveal lose it (p. 304)."},
  {k: "warp", st: "Helm", n: "Warp", roll: ["control", "conn"], assist: ["engines", "conn"], diff: () => 1, reserve: true,
    s: "Moves as many zones as Engines, or leaves the battle. Needs a Prepare minor action first, and uses Reserve Power or power already rerouted to Engines (an NPC ship needs neither)."},
  {k: "rally", st: "Command", n: "Rally", roll: ["presence", "command"], diff: () => 0, s: "Generates Momentum to use now or save for the group."}
];
Object.assign(SHIP_COND, {
  mod: "Shields modulated: extra Resistance until the next turn of whoever took it",
  pattern: "Attack Pattern: attacks on it are 1 easier until the helm's next turn",
  evasive: "Evasive Action: attacks on it are opposed tasks, and its own are 1 harder",
  dfire: "Defensive Fire: attacks on it are opposed tasks",
  weak: "Scanned for weakness: the next attack on it gets +2 damage or Piercing",
  tractor: "Held by a tractor beam"
});
// a ship's energy weapons, and the one chosen for Defensive Fire (Core p. 305)
const energyWeps = c => shipWeapons(c).filter(w => /energy/i.test(wType(w)));
const dfWeapon = c => energyWeps(c).find(w => w.name === c.dfW) || energyWeps(c)[0];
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
    const gone = condsEnding(s, isShip(who) && who.side === "gm" ? "" : who.id, (state.scenes.find(x => x.id === s.sceneId) || cur()).round || 1);
    if (!gone.length) return;
    s.conds = s.conds.filter(k => !gone.includes(k));
    addLog(s.name + ": " + gone.map(k => STATION_ACTS.find(a => a.cond === k).n).join(" and ") + " ended (" + who.name + "'s next turn).", s.sceneId);
  });
}
// talents that act when a helm action is taken (Core pp. 158 and 159)
function helmTalents(c, k, by) {
  const sc = state.scenes.find(x => x.id === c.sceneId) || cur();
  if (k === "evasive") {
    // Efficient Evasion (p. 158): the pilot's own second Evasive Action in a row in a scene (the round before too) adds 1
    // Momentum. Counted per pilot (rulings audit 12-17): a pilot who takes over the helm starts a new streak
    const pid = by ? by.id : "";
    if (by && hasTalent(by, "Efficient Evasion") && c.evaLast === sc.round - 1 && c.evaBy === pid && c.side !== "gm") {
      state.momentum = Math.min(6, state.momentum + 1);
      addLog(by.name + " kept up the evasive flying (Efficient Evasion): +1 Momentum.", c.sceneId);
    }
    c.evaLast = sc.round;
    c.evaBy = pid;
  }
  // Strafing Run: Keeping the Initiative right after this Attack Pattern costs nothing (play.js), and the next attacker re-rolls a d20
  if (k === "pattern" && by && hasTalent(by, "Strafing Run")) sc.strafe = {by: by.id, round: sc.round};
}
// I'm Giving It All She's Got! (Core p. 159): once a scene, a holder at a station with no Reserve Power left adds 2 Threat
// to get it back. Offered on the Regain Power row; the GM or player decides when it's the start of the holder's turn.
const allGotWho = (c, crew) => (c.side === "gm" || c.reserve ? [] : crew.filter(x => hasTalent(x, "I'm Giving It All She's Got!") && x.allGot !== c.sceneId));
function allGotBtn(c, crew) {
  return allGotWho(c, crew).map(
    x => html`<div class="cardBtns"><button type="button" class="btn" data-sta="allgot" data-who="${x.id}">I'm Giving It All She's Got! (${x.name}): add 2 Threat, Reserve Power back</button></div><p class="sub">Once a scene, at the start of their turn. Core p. 159.</p>`
  );
}
onDlg("sta=allgot", b => {
  const c = charById(dlg.stShip),
    x = c && allGotWho(c, stationCrew(c)).find(y => y.id === b.dataset.who);
  if (!x) return;
  c.reserve = true;
  x.allGot = c.sceneId;
  state.threat += 2;
  addLog(x.name + ": I'm Giving It All She's Got! 2 Threat, " + c.name + " has Reserve Power again.", c.sceneId);
  save();
  pools();
  renderRoster();
  stationsDlg(c);
});
// More Power! (Core p. 160): with Reroute Power, 2 Momentum sends Reserve Power to a second system too. Only when its
// holder takes the action: ticking it makes them the one who does
function moreBtn(crew, c) {
  const who = crew.filter(x => hasTalent(x, "More Power!"));
  return who.length && state.momentum >= 2
    ? html`<label class="chk"><input id="stMore" type="checkbox"> More Power! (${who.map(x => x.name).join(" or ")} takes this action): 2 Momentum, and a second system</label><label class="sr" for="stSys2">Second system</label><select id="stSys2">${rerouteSys(c).map(k => html`<option value="${k}">${cap(k)}</option>`)}</select>`
    : "";
}
// the systems Reserve Power can go to: a small craft's two (p. 232); never Weapons with Independent Weapon Power (TM p. 15)
const rerouteSys = c => (isSmallCraft(c) ? Object.values(SC_POWER) : SYS).filter(k => !(k === "weapons" && hasTalent(c, "Independent Weapon Power")));
// no power for this action: a players' ship needs Reserve Power (Warp also takes power already rerouted to Engines, Core pp.
// 295 and 302; R180); an NPC ship needs its charge for two of them only (R179)
// Regenerative Shielding (24th Century Campaign Guide p. 23): Regenerate Shields needs none and is 1 easier
const stFree = (c, a) => a.k === "regen" && hasTalent(c, "Regenerative Shielding");
const stPowerOff = (c, a) => !!a.reserve && !stFree(c, a) && (c.side === "gm" ? POWER_GM.includes(a.k) && !powerLeft(c) : !c.reserve && !(a.k === "warp" && rerouteOn(c, "engines")));
function stationsDlg(c) {
  // redrawn after an action: it stays where the GM was
  const stay = $("#dlg").open && dlg.stShip === c.id && document.querySelector("#dlgBody .stJump") ? $("#dlgBody").scrollTop : 0;
  panelPart("ship");
  dlg.stShip = c.id;
  const foes = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && !x.defeated),
    crew = c.side === "gm" ? [] : stationCrew(c),
    who = crew.concat(autoShip(c) ? c : []), // Extensive Automation: the ship by itself
    by = who.find(x => x.id === dlg.stBy) || who[0];
  openDlg(
    "Station actions: " + c.name,
    html`<p class="sub">To attack, use Fire on the ship's card. Core pp. 300 to 305.</p>${
      hasTalent(c, "Advanced Transporters") && rerouteOn(c, "sensors")
        ? html`<p class="hint">Advanced Transporters (Core p. 219): with power rerouted to Sensors, a transporter task ignores one trait that makes it harder; one that makes it impossible adds 1 Difficulty instead.</p>`
        : ""
    }
      ${who.length ? html`<label for="stBy">Who takes the action</label><select id="stBy">${who.map(x => html`<option value="${x.id}"${x === by ? " selected" : ""}>${x === c ? "The ship, by itself (1 Threat a task)" : x.name}</option>`)}</select>` : ""}
      <label for="stRange">Sensor range</label><select id="stRange">${SENSOR_RANGES.map((r, i) => html`<option value="${String(i)}"${i === (dlg.stRange || 0) ? " selected" : ""}>${r}${i ? ": +" + i + " Difficulty" : ""}</option>`)}</select>
      ${foes.length ? html`<label for="stT">Target, for actions that need one</label><select id="stT">${foes.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>` : ""}
      ${(() => {
          // one action's row; the rare, drastic ones (saucer separation, ramming, abandon ship) fold into one "Emergency
          // manoeuvres" box under all the stations, each named with its station
          const row = (a, rare) => {
          // an NPC ship has no Reserve Power but may still Warp, unless its Engines have an unpatched breach (Technical
          // Manual p. 19, the owner's answer 7 of 2026-12-10)
          const protoWarp = a.k === "warp" && c.cloaked && cloakProto(c), // the T'Liss's early cloak (p. 208)
            off = protoWarp || (a.k === "warp" && c.side === "gm" && sysDamage(c, "engines").n > 0) || (isSmallCraft(c) && SC_POWER[a.k] ? scPowerOff(c, a) : stPowerOff(c, a)),
            upOff = a.k === "shields" && c.cloaked && c.shieldsDown, // down while cloaked (p. 220)
            need = (a.target && !foes.length) || (a.noStruct && sepBlocked(c));
          return html`<div class="stAct"><p><b>${rare ? a.st + ": " + a.n : a.n}</b> ${a.roll ? html`<span class="sub">${by === c ? (a.assist ? cap(a.assist[0]) + " + " + cap(a.assist[1]) : "A system + " + cap(a.roll[1])) : cap(a.roll[0]) + " + " + cap(a.roll[1])}, Difficulty ${a.diff(c)}${by !== c && a.assist ? ", assisted by " + cap(a.assist[0]) + " + " + cap(a.assist[1]) : ""}</span>` : ""}<br>${a.s}${scPowerNote(c, a)}</p><div class="cardBtns">${
            a.go
              ? html`${
                  a.k === "found" && !list(c.foundBy).includes("*")
                    ? html`<label class="sr" for="stFoundD">Difficulty added</label><select id="stFoundD"><option value="2">+2, like Reveal</option><option value="1">+1, like Anti-Cloak Sensors</option><option value="0">No change</option></select>`
                    : ""
                }<button type="button" class="btn" data-sta="${a.k}"${need ? " disabled" : ""}>${typeof a.go === "function" ? a.go(c) : a.go}</button>${
                  a.k === "abandon" && c.abandon ? html`<p class="sub">Ordered in round ${String(c.abandon.round)}: half the crew off by its end, everyone by the end of round ${String(c.abandon.round + 1)}.</p>` : ""
                }`
              : a.roll
              ? html`<button type="button" class="btn" data-sta="${a.k}"${off || need ? " disabled" : ""}>Roll</button>${
                  a.k === "regen" || a.k === "regain" || a.target ? html`<button type="button" class="btn" data-sta="${a.k}" data-ok="1"${need ? " disabled" : ""}>It worked</button>` : ""
                }${a.k === "regen" ? html`</div><div class="two"><span>${field("stEng", "If rolled elsewhere: the roller's Engineering", by === c ? (c.departments || {}).engineering || 0 : 2, 0, 5)}</span><span>${field("stM", "Momentum spent, +2 shields each", 0, 0, 6)}</span>` : ""}`
              : a.sys
                ? html`<label class="sr" for="stSys">System</label><select id="stSys">${rerouteSys(c).map(k => html`<option value="${k}">${cap(k)}</option>`)}</select>${isSmallCraft(c) ? html`<p class="hint">A small craft reroutes power only to enable Warp (Engines) or Regenerate Shields (Structure), with no other benefit (p. 232).</p>` : ""}<button type="button" class="btn" data-sta="${a.k}"${off ? " disabled" : ""}>Reroute</button>${moreBtn(crew, c)}${
                    hasTalent(c, "Secondary Reactors") && !c.secUsed
                      ? c.side === "gm"
                        ? state.threat >= 2
                          ? html`<label class="chk"><input id="stSecG" type="checkbox"> Secondary Reactors (once a scene): spend 2 Threat, keep Reserve Power</label>`
                          : ""
                        : html`${immSel("stSec", 2, "Secondary Reactors (once a scene): keep Reserve Power")}`
                      : ""
                  }`
                : a.alert
                  ? html`<label class="sr" for="stAlert">Alert status</label><select id="stAlert">${ALERTS.map(([k, n]) => html`<option value="${k}"${k === (c.alert || "none") ? " selected" : ""}>${n}</option>`)}</select><button type="button" class="btn" data-sta="alert">Declare</button>`
                : a.minor
                  ? html`<button type="button" class="btn" data-sta="${a.k}"${upOff ? " disabled" : ""}>${a.k === "decloak" ? "Decloak" : a.k === "shields" ? (c.shieldsDown ? "Raise shields" : "Lower shields") : c.disarmed ? "Arm weapons" : "Disarm weapons"}</button>${a.k === "decloak" ? (c.side === "gm" ? (state.threat >= 1 ? html`<label class="chk" style="margin:0;flex-basis:100%"><input id="stUpG" type="checkbox"> Raise shields too: an extra minor action, 1 Threat</label>` : "") : html`${immSel("stUp", 1, "Raise shields too (an extra minor action)")}`) : ""}${upOff ? html`<p class="hint">Not while cloaked: the shields are down.</p>` : ""}`
                  : a.cond
                ? html`${a.cond === "dfire" && !list(c.conds).includes("dfire") && energyWeps(c).length > 1 ? html`<label class="sr" for="stDfW">Energy weapon</label><select id="stDfW">${energyWeps(c).map(w => html`<option>${w.name}</option>`)}</select>` : ""}<button type="button" class="btn" data-sta="${a.k}" aria-pressed="${String(list(c.conds).includes(a.cond))}"${(a.not && list(c.conds).includes(a.not)) || (a.cond === "mod" && !c.shields && !list(c.conds).includes("mod")) || (a.cond === "dfire" && !energyWeps(c).length) ? " disabled" : ""}>${list(c.conds).includes(a.cond) ? "Marked" + condWho(c, a.cond) + (condOld(c, a.cond) ? ", last round: take it again" : "") : "Mark it"}</button>`
                : ""
          }</div>${protoWarp ? html`<p class="hint">Its early cloak can't be used at warp (p. 208): decloak first.</p>` : a.k === "warp" && c.side === "gm" && sysDamage(c, "engines").n > 0 ? html`<p class="hint">An unpatched Engines breach stops an NPC ship going to warp (Technical Manual p. 19).</p>` : off && !(isSmallCraft(c) && SC_POWER[a.k]) ? html`<p class="hint">${c.side === "gm" ? "Reserve Power is used: an NPC ship has one charge a scene (house rule)." : "Reserve Power is used: Regain Power first."}</p>` : ""}${
            a.k === "reveal" && state.chars.some(x => x.sceneId === c.sceneId && x.cloaked && x !== c && hasTalent(x, "Reduced Sensor Silhouette"))
              ? html`<p class="hint">A hidden ship here has Reduced Sensor Silhouette: detecting it is 1 harder (p. 225). The roll adds it when every hidden ship here has it.</p>`
              : a.k === "scan" && foes.some(x => hasTalent(x, "Reduced Sensor Silhouette"))
                ? html`<p class="hint">Reduced Sensor Silhouette (${foes.filter(x => hasTalent(x, "Reduced Sensor Silhouette")).map(x => x.name).join(", ")}): scanning it is 1 harder too (p. 225). The roll adds it.</p>`
                : ""
          }${a.k === "regain" ? allGotBtn(c, crew) : ""}${a.noStruct && sepBlocked(c) ? html`<p class="hint">Not with a Structure breach.</p>` : ""}${a.cond === "mod" && !c.shields ? html`<p class="hint">Not at 0 shields.</p>` : ""}${a.cond === "dfire" && !energyWeps(c).length ? html`<p class="hint">It needs an energy weapon.</p>` : ""}${a.not && list(c.conds).includes(a.not) ? html`<p class="hint">Not while it has ${STATION_ACTS.find(x => x.k === a.not).n}.</p>` : ""}</div>`;
          };
          const acts = STATION_ACTS.filter(a => (!a.held || list(c.conds).includes("tractor")) && (!a.show || a.show(c))),
            rare = acts.filter(a => a.rare);
          const sts = ["Operations", "Tactical", "Sensors", "Helm", "Command"];
          return html`<div class="stJump" role="group" aria-label="Go to a station">${sts.map(st => html`<button type="button" class="btn" data-stj="${st}">${st}</button>`)}</div>${sts.map(st => html`<h3 data-st="${st}">${st}</h3>${acts.filter(a => a.st === st && !a.rare).map(a => row(a, false))}`)}${
            rare.length ? html`<details class="rare"><summary>Emergency maneuvers</summary>${rare.map(a => row(a, true))}</details>` : ""
          }`;
        })()}`,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  if (stay) $("#dlgBody").scrollTop = stay;
}
function stJump(st) {
  const h = document.querySelector('#dlgBody [data-st="' + st + '"]'),
    bar = document.querySelector("#dlgBody .stJump");
  // twice: the first time the jump row may not be at its sticky place yet
  if (h) [0, 1].forEach(() => ($("#dlgBody").scrollTop += h.getBoundingClientRect().top - bar.getBoundingClientRect().bottom - 8));
}
onDlg("stj", b => stJump(b.dataset.stj));
// Fire on a cloaked or unarmed ship: straight to the action that fixes it
onDlg("tostn", b => {
  const c = charById(b.dataset.tostn);
  if (!c) return;
  stationsDlg(c);
  stJump("Tactical");
});
// the ship by itself rolls other numbers than its crew: the list is redrawn for who is picked, keeping the range and target
$("#dlgBody").addEventListener("change", ev => {
  const c = ev.target.id === "stBy" && charById(dlg.stShip);
  if (!c || !autoShip(c)) return;
  const t = $("#stT") && $("#stT").value;
  dlg.stBy = ev.target.value;
  dlg.stRange = +$("#stRange").value || 0;
  stationsDlg(c);
  if (t) $("#stT").value = t;
  $("#stBy").focus();
});
onDlg("sta", b => {
  const c = charById(dlg.stShip),
    a = STATION_ACTS.find(x => x.k === b.dataset.sta);
  if (!c || !a) return;
  let by = $("#stBy") ? charById($("#stBy").value) : null;
  // More Power! works only when its holder takes the action (Core p. 160)
  if (a.k === "reroute" && $("#stMore") && $("#stMore").checked && !(by && hasTalent(by, "More Power!"))) by = stationCrew(c).find(x => hasTalent(x, "More Power!")) || by;
  if (by) dlg.stBy = by.id;
  // separating without a roll, or reconnecting (Core p. 196)
  if (a.go) {
    if (a.noStruct && sepBlocked(c)) return;
    // ramming is worked out in Fire (shipfire.js), set to Ram
    if (a.k === "ram") {
      closeDlg();
      fireDlg(c);
      if (!$("#fW")) return; // no weapons yet: Fire says what to do
      $("#fW").value = "ram";
      $("#fW").dispatchEvent(new Event("input", {bubbles: true}));
      return;
    }
    condsTurnStart(by || (c.side === "gm" ? c : null));
    if (a.k === "abandon") {
      const sc = state.scenes.find(x => x.id === c.sceneId) || cur();
      c.abandon = c.abandon ? null : {round: sc.round || 1};
      addLog(
        c.abandon
          ? (by && by !== c ? by.name : "The commanding officer") + " orders all hands to abandon " + c.name + ": at least half the crew off by the end of round " + c.abandon.round + ", everyone by the end of round " + (c.abandon.round + 1) + " (Core p. 311)."
          : c.name + ": the order to abandon ship is canceled.",
        c.sceneId
      );
      save();
      renderRoster();
      return stationsDlg(c);
    }
    if (a.k === "found" || a.k === "moved") {
      // the GM's "they found some other way" (p. 220), or the ship moved and the ships that revealed it lose it (p. 304)
      if (a.k === "moved") c.foundBy = list(c.foundBy).filter(x => x === "*");
      else {
        const on = !list(c.foundBy).includes("*");
        c.foundBy = on ? list(c.foundBy).concat("*") : list(c.foundBy).filter(x => x !== "*");
        c.foundAnyD = on ? clamp(+(($("#stFoundD") || {}).value || 0), 0, 2) : 0; // the GM's pick (the owner, 12-17)
      }
      addLog(
        a.k === "moved" ? c.name + " moved: the ships that found it lose it." : list(c.foundBy).includes("*") ? c.name + " is cloaked, but it has been found: any ship may target it" + (c.foundAnyD ? ", +" + c.foundAnyD + " Difficulty." : ".") : c.name + " is hidden again.",
        c.sceneId,
        "",
        {gm: true} // the GM's bookkeeping: who has found a cloaked ship isn't the players' to see
      );
      save();
      renderRoster();
      return stationsDlg(c);
    }
    const p = sepParts(c),
      after = a.k === "join" && p ? p.s : c, // the saucer's card is the whole ship again
      msg = a.k === "join" ? saucerJoin(c) : saucerSplit(c);
    if (msg) addLog(msg + (by ? byWord(c, by) : ""), after.sceneId);
    save();
    pools();
    renderRoster();
    return stationsDlg(after);
  }
  if (a.alert) {
    const lvl = ($("#stAlert") && $("#stAlert").value) || "none";
    setAlert(c, lvl);
    addLog(c.name + ": " + (ALERTS.find(x => x[0] === lvl) || ALERTS[0])[1].replace(/^(\w+)/, "$1 alert") + ".", c.sceneId);
    save();
    pools();
    renderRoster();
    return stationsDlg(c);
  }
  // Reroute Power and Prepare (Core pp. 185, 303 and 305): no roll
  if (a.sys || a.minor) {
    condsTurnStart(by || (c.side === "gm" ? c : null));
    const who = by ? byWord(c, by) : "";
    if (a.k === "reroute") {
      if (!powerLeft(c)) return;
      if (!rerouteSys(c).includes($("#stSys").value)) return;
      const sys = $("#stSys").value,
        more = !!($("#stMore") && $("#stMore").checked && state.momentum >= 2) && $("#stSys2").value !== sys ? $("#stSys2").value : "", // More Power! (p. 160)
        sec = immOn("stSec"), // Secondary Reactors, once a scene (p. 225): Immediate, so the player may add Threat (p. 264)
        secM = immM("stSec"),
        secG = c.side === "gm" && !!$("#stSecG") && $("#stSecG").checked && state.threat >= 2;
      let secT = "";
      rerouteAdd(c, sys);
      if (more) {
        rerouteAdd(c, more);
        state.momentum -= 2;
      }
      if (c.side !== "gm") c.reserve = sec;
      else if (secG) {
        threatSpent(2);
        state.threat -= 2;
        c.secUsed = true;
        secT = "2 Threat";
      } else c.powUsed = true;
      if (sec) {
        secT = immPay(2, secM);
        c.secUsed = true;
      }
      addLog(
        c.name + ": Reserve Power rerouted to " + cap(sys) + who + (more ? " and " + cap(more) + " (More Power!: 2 Momentum)" : "") + (isSmallCraft(c) ? ", to enable " + (sys === "engines" ? "Warp" : "Regenerate Shields") + " (a small craft, p. 232)." : ". The next task each assists: the ship's die counts as a 1, each complication as two.") + (secT ? " Secondary Reactors: " + secT + ", Reserve Power back." : ""),
        c.sceneId
      );
    } else if (a.k === "decloak") {
      const upG = !!$("#stUpG") && $("#stUpG").checked && state.threat >= 1,
        up = upG || immOn("stUp"),
        upM = immM("stUp");
      cloakOff(c);
      let paid = "";
      if (up && c.shieldsDown) {
        if (upG) {
          threatSpent(1);
          state.threat -= 1;
          paid = "1 Threat";
        } else paid = immPay(1, upM);
        shieldsToggle(c);
      }
      addLog(c.name + " decloaks" + who + ". " + (paid ? "An extra minor action (" + paid + ") raises its shields: " + c.shields + " of " + c.shieldsMax + "." : "Its shields are down until someone raises them: Prepare at Tactical (Core pp. 220 and 305)."), c.sceneId);
    } else if (a.k === "shields") {
      if (c.cloaked && c.shieldsDown) return; // down while cloaked (p. 220)
      addLog(c.name + (shieldsToggle(c) ? " lowers its shields" : " raises its shields, " + c.shields + " of " + c.shieldsMax) + who + ".", c.sceneId);
    } else {
      c.disarmed = !c.disarmed;
      addLog(c.name + (c.disarmed ? " disarms its weapons" : " arms its weapons") + who + ".", c.sceneId);
    }
    save();
    pools();
    renderRoster();
    return stationsDlg(c);
  }
  if (a.cond) {
    // taking a station action starts that character's turn: what they took last time ends now (so taking it again renews it)
    condsTurnStart(by || (c.side === "gm" ? c : null));
    const on = !list(c.conds).includes(a.cond);
    if (on && a.not && list(c.conds).includes(a.not)) return;
    if (on && a.cond === "mod" && !c.shields) return; // not at 0 shields (Core p. 305)
    // Defensive Fire: a single energy weapon, chosen now (p. 305)
    if (on && a.cond === "dfire") {
      const w = energyWeps(c).find(x => x.name === ($("#stDfW") || {}).value) || energyWeps(c)[0];
      if (!w) return;
      c.dfW = w.name;
    }
    c.conds = on ? list(c.conds).concat(a.cond) : list(c.conds).filter(k => k !== a.cond);
    c.condBy = Object.assign({}, c.condBy, {[a.cond]: on && by ? by.id : ""}); // who flew or fired it: their talents apply (Fire)
    c.condRound = Object.assign({}, c.condRound, {[a.cond]: (state.scenes.find(x => x.id === c.sceneId) || cur()).round || 1});
    addLog(c.name + (on ? ": " + a.n + (by ? byWord(c, by) : "") + (a.cond === "dfire" ? ", with " + c.dfW : "") + "." : ": " + a.n + " ended."), c.sceneId);
    if (on) helmTalents(c, a.cond, by);
    if (on) actDone(by);
    save();
    pools();
    renderRoster();
    return stationsDlg(c);
  }
  const act = {kind: a.k, id: c.id, target: a.target && $("#stT") ? $("#stT").value : ""};
  if (b.dataset.ok) {
    // rolled elsewhere: it costs the same as a roll here (shipActRoll)
    if (a.k === "regen" && !stFree(c, a)) {
      if (isSmallCraft(c) && c.side !== "gm") rerouteUse(c, SC_POWER.regen);
      else powerUse(c);
    }
    if (a.k === "regain") {
      c.regainTries = (c.regainTries || 0) + 1;
      c.conds = list(c.conds).filter(k => k !== "regain");
    }
    if (by === c && autoShip(c)) autoThreat(c);
    shipActApply(act, a.k === "regen" ? num("stEng", 2) : 0, a.k === "regen" ? num("stM", 0) : 0);
    actDone(by);
    return stationsDlg(c);
  }
  shipActRoll(c, a, act);
});
// who did it, for the log: a name, or the ship acting by itself
const byWord = (c, by) => (by === c ? " by itself" : " (" + by.name + ")");
// open the roll set up for a station action (or a repair), assisted by the ship where the action says so
function shipActRoll(c, a, act) {
  if (a.reserve && c.side !== "gm" && isSmallCraft(c) && SC_POWER[a.k]) {
    // a small craft uses the power rerouted for it (p. 232); used up first, so the ship's die is rolled as usual
    rerouteUse(c, SC_POWER[a.k]);
    addLog(c.name + ": the power rerouted to " + cap(SC_POWER[a.k]) + " goes to " + a.n + " (a small craft); the ship's die is rolled as usual.", c.sceneId);
  } else if (stFree(c, a)) {
    // no power needed
  } else if (a.reserve && c.side === "gm") {
    if (POWER_GM.includes(a.k)) powerUse(c);
  } else if (a.k === "warp" && rerouteOn(c, "engines")) {
    // the charge was spent on Reroute Power; it goes on the warp, and the ship's die is rolled as usual (R180)
    rerouteUse(c, "engines");
    addLog(c.name + ": the power rerouted to Engines goes to Warp; the ship's die is rolled as usual.", c.sceneId);
  } else if (a.reserve) {
    // the action uses the ship's Reserve Power; Improved Warp Drive (Core p. 224): going to warp, a d20 at or under
    // Engines keeps it
    const v = a.k === "warp" && hasTalent(c, "Improved Warp Drive") ? d20() : 0;
    if (v) addLog(c.name + ", Improved Warp Drive: rolled " + v + " against Engines " + ((c.systems || {}).engines || 0) + (powerSaved(c, "Improved Warp Drive", "engines", v) ? ": no Reserve Power used." : ": Reserve Power used."), c.sceneId);
    if (!v || !powerSaved(c, "Improved Warp Drive", "engines", v)) c.reserve = false;
  }
  if (act.kind === "regain") {
    c.regainTries = (c.regainTries || 0) + 1;
    c.conds = list(c.conds).filter(k => k !== "regain");
  }
  // sensor major actions are 1 harder for each range band beyond Close (Core p. 304)
  const rb = a.range && $("#stRange") ? clamp(+$("#stRange").value || 0, 0, SENSOR_RANGES.length - 1) : 0;
  if (a.range) dlg.stRange = rb;
  // Reduced Sensor Silhouette (Core p. 225): detecting or scanning that ship is 1 harder. Reveal finds one at random, so it
  // counts when every hidden ship here has it
  const hid = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && x.cloaked && !x.defeated),
    sil = x => hasTalent(x, "Reduced Sensor Silhouette"),
    sl = (a.k === "reveal" && hid.length && hid.every(sil)) || (a.k === "scan" && charById(act.target) && sil(charById(act.target))) ? 1 : 0;
  const d = (typeof a.diff === "function" ? a.diff(c) : a.diff) + rb + sl,
    by = c.side === "gm" ? c : charById(dlg.stBy);
  closeDlg();
  openRoll(by && by.sceneId === cur().id ? by : undefined);
  roll.shipAct = act;
  const own = by === c && autoShip(c);
  // by itself, the ship rolls the system and department it would have assisted with; an action with no assist leaves the system to the GM
  if (own) setAuto(a.assist ? a.assist[0] : "", a.assist ? a.assist[1] : a.roll[1]);
  else if (c.side !== "gm") {
    $("#rAttr").value = a.roll[0];
    $("#rDept").value = a.roll[1];
  }
  $("#rDiff").value = d;
  if (a.assist && $("#rShip") && !own) {
    $("#rShip").value = c.id;
    rollFill();
    $("#rSys").value = a.assist[0];
    $("#rSDept").value = a.assist[1];
  }
  rollFill();
  rollInput();
  $("#dlgTitle").textContent = a.n + (rb ? " (" + SENSOR_RANGES[rb] + " range)" : "") + ": " + c.name + (sl ? ", +1 for Reduced Sensor Silhouette" : "");
  save();
}
// the result box in the roll dialog: on a success, apply what the action does; first, the ship talents that bear on it
// (Core p. 223): Improved Power Systems on Regain Power, Improved Damage Control on patching and repairs
function shipActBox(ok, mom) {
  const A = roll && roll.shipAct,
    c = A && charById(A.id),
    tn =
      c && A.kind === "regain" && hasTalent(c, "Improved Power Systems")
        ? "Improved Power Systems: 1 Momentum (Immediate: you may add Threat instead) ignores the complications on this roll."
        : c && A.kind === "patch" && hasTalent(c, "Improved Damage Control")
          ? "Improved Damage Control: re-roll one d20 if it helps."
          : c && A.kind === "repair" && hasTalent(c, "Improved Damage Control")
            ? "Improved Damage Control: in an extended repair, each person working on it gets Impact +1."
            : "";
  return html`${tn ? html`<p class="sub">${tn}</p>` : ""}${shipActResult(ok, mom)}`;
}
function shipActResult(ok, mom) {
  const A = roll && roll.shipAct,
    c = A && charById(A.id),
    a = A && (STATION_ACTS.find(x => x.k === A.kind) || REPAIR_ACTS[A.kind]);
  if (!A || !c || !a) return "";
  if (A.done) return html`<p class="sub">${A.done}</p>`;
  if (!ok)
    return A.kind === "regain"
      ? html`<div class="atkBox"><p>Regain Power may Succeed at Cost: it works, with a complication.</p><button type="button" class="btn" data-sact="cost">Succeed at Cost</button></div>`
      : "";
  const eng = A.kind === "regen" ? (c.side === "gm" ? c.crewDepartment || 2 : clamp(num("rDeptV", 0), 0, 5)) : 0,
    isr = hasTalent(c, "Improved Shield Recharge"), // Core p. 224
    per = isr ? 3 : 2;
  return html`<div class="atkBox"><p><b>${a.n}:</b> ${
    A.kind === "regen" ? "shields +" + regenAmount(c, eng, 0) + ", and +" + per + " for each Momentum spent" + (isr ? " (Improved Shield Recharge)." : ".") : a.done || ""
  }</p>${
    A.kind === "regen" && mom
      ? html`<label for="saM">Momentum spent on more shields (+${per} each)</label><select id="saM">${Array.from({length: mom + 1}, (_, i) => html`<option value="${i}">${i}</option>`)}</select>`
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
// ---- saucer separation (rules.js sepKind, sepSection, sepRejoin). The ship's own card becomes the saucer, so the crew's
// ship, Crew Support and development still find it; the other section is a new card beside it. c.sep keeps what rejoining
// needs: {part: "saucer", other, snap} on the saucer, {part: "drive", other} on the other section.
function sepParts(c) {
  if (!c || !c.sep) return null;
  const o = charById(c.sep.other),
    s = c.sep.part === "saucer" ? c : o,
    d = c.sep.part === "saucer" ? o : c;
  return s && d && s.sep && s.sep.snap ? {s, d} : null;
}
// the Structure-breach limit is the Reconnect kind's alone (p. 196)
const structHit = c => !!c && ((c.breaches || {}).structure || 0) > 0;
function sepBlocked(c) {
  const p = sepParts(c);
  if (p ? p.s.sep.snap.kind === "emergency" : sepKind(c) === "emergency") return false;
  return p ? structHit(p.s) || structHit(p.d) : structHit(c);
}
function saucerSplit(c) {
  const kind = sepKind(c);
  if (!kind || c.sep || sepBlocked(c)) return "";
  const half = kind === "emergency",
    sec = sepSection(c, half),
    snap = {
      kind,
      name: c.name,
      scale: c.scale,
      systems: Object.assign({}, c.systems),
      resistance: c.resistance,
      shieldsMax: c.shieldsMax,
      shields: c.shields,
      weapons: JSON.parse(JSON.stringify(list(c.weapons))),
      breaches: Object.assign({}, c.breaches),
      once: true, // those count on the saucer's card only (rules.js sepRejoin)
      traits: list(c.traits).slice(),
      secShields: sec.shields
    },
    d = JSON.parse(JSON.stringify(c));
  Object.assign(c, sec, {name: snap.name + " (saucer)", traits: snap.traits.concat(half ? "Saucer section: no warp, no small craft launches" : "Saucer section: no warp")});
  Object.assign(d, JSON.parse(JSON.stringify(sec)), {
    id: uid(),
    name: snap.name + (half ? " (secondary hull)" : " (engineering section)"),
    crewSupport: 0, // the crew's Crew Support stays with the ship's own card
    traits: snap.traits.concat("Commanded from main engineering")
  });
  // Saucer Separation and Reconnect: the ongoing effects of earlier breaches apply to both sections (p. 196), but the
  // breaches count once toward a destroyed system or critical damage, on the saucer's card (the original); the other card
  // has their penalties (d.brFx; a patched breach has none). The emergency kind says nothing, so they stay on the saucer's
  // card for the GM to move (ruling R102)
  d.brFx = half ? {} : Object.fromEntries(SYS.map(k => [k, sysDamage(c, k).n]).filter(([, n]) => n > 0));
  d.breaches = {};
  d.patched = {};
  d.bpot = {};
  c.sep = {part: "saucer", other: d.id, snap};
  d.sep = {part: "drive", other: c.id};
  state.chars.splice(state.chars.indexOf(c) + 1, 0, d);
  return snap.name + " separates into " + c.name + " and " + d.name + ", each Scale " + c.scale + (half ? " with systems halved" : "") + (totalBreaches(c) ? (half ? "; breaches from before stay on the saucer's card (move them if you like)" : "; breaches from before are on the saucer's card, and their effects apply to both") : "") + " (Core p. 196).";
}
function saucerJoin(c) {
  const p = sepParts(c);
  if (!p || sepBlocked(c)) return "";
  const snap = p.s.sep.snap,
    m = sepRejoin(snap, p.s, p.d);
  Object.assign(p.s, {name: snap.name, scale: snap.scale, systems: snap.systems, resistance: snap.resistance, shieldsMax: snap.shieldsMax, shields: m.shields, weapons: snap.weapons, breaches: m.breaches, traits: snap.traits});
  p.s.patched = Object.fromEntries(Object.entries(p.s.patched || {}).map(([k, v]) => [k, Math.min(v, m.breaches[k] || 0)]));
  p.s.brFx = {};
  delete p.s.sep;
  state.chars = state.chars.filter(x => x !== p.d);
  return snap.name + " is whole again" + (snap.kind === "emergency" ? " (at a drydock)" : "") + ": shields " + m.shields + " of " + snap.shieldsMax + ", " + totalBreaches(p.s) + (totalBreaches(p.s) === 1 ? " breach" : " breaches") + " (Core p. 196).";
}
function shipActApply(A, eng, m, atCost) {
  const c = charById(A.id),
    T = A.target ? charById(A.target) : null;
  if (!c) return;
  let msg = "";
  if (A.kind === "regen") {
    const add = regenAmount(c, eng, m), // Improved Shield Recharge changes it (Core p. 224)
      was = c.shields;
    c.shields = Math.min(shieldMax(c), c.shields + add);
    msg = c.name + " regenerated shields: " + was + " to " + c.shields + ".";
  } else if (A.kind === "regain") {
    c.reserve = true;
    msg = c.name + " regained Reserve Power" + (atCost ? ", at a cost." : ".");
    if (atCost) compDue(c, "Regain Power succeeded at a cost.");
  } else if (A.kind === "scan" && T) {
    T.conds = [...new Set(list(T.conds).concat("weak"))];
    msg = c.name + " found a weakness in " + T.name + ": the next attack on it gets +2 damage or Piercing.";
  } else if (A.kind === "tractor" && T) {
    T.conds = [...new Set(list(T.conds).concat("tractor"))];
    const st = list(c.weapons).find(w => /tractor/i.test(wType(w) + " " + (w.name || ""))),
      str = st ? (String(st.qualities || "").match(/Strength (\d+)/) || [])[1] : "";
    T.tractorStr = parseInt(str, 10) || 0;
    msg = c.name + " holds " + T.name + " in a tractor beam" + (str ? ": breaking free is Difficulty " + str : "") + ".";
  } else if (A.kind === "cloak") {
    cloakOn(c);
    msg = c.name + " cloaks: the Cloaked trait. It can't attack, nor be attacked unless found, and its shields are down.";
  } else if (A.kind === "reveal") {
    // one hidden ship within Long range, at random if there are several (p. 304); the GM confirms the range
    // Tachyon Detection Field (Game Toolkit p. 29): every one of them, not just one
    const hid = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && x !== c && x.cloaked && !x.defeated),
      all = hasTalent(c, "Tachyon Detection Field"),
      got = all ? hid : hid.length ? [hid[Math.floor(Math.random() * hid.length)]] : [],
      F = got[0] || null;
    got.forEach(x => (x.foundBy = [...new Set(list(x.foundBy).concat(c.id))]));
    const names = got.map(x => x.name).join(" and ");
    msg = got.length
      ? c.name + " found " + names + (got.length > 1 ? "' zones (Tachyon Detection Field)" : "'s zone") + ": until " + (got.length > 1 ? "they move" : "it moves") + ", " + c.name + " may attack " + (got.length > 1 ? "them" : "it") + ", 2 harder. (Only if within Long range.)"
      : c.name + " finds no hidden ship.";
    if (got.some(x => x.hidden)) {
      // a ship veiled from the players: the line is the GM's, and the players hear what the GM tells them
      A.done = msg + " It's still hidden from the players' screens: show it on its card if they should see it.";
      addLog(msg, c.sceneId, "", {gm: true});
      save();
      renderRoster();
      return;
    }
  } else if (A.kind === "warp" && c.cloaked) {
    c.foundBy = list(c.foundBy).filter(x => x === "*"); // it moved: the ships that found it lose it (p. 304)
    msg = c.name + " goes to warp: the ships that found it lose it.";
  } else if (A.kind === "pod") {
    msg = c.name + ": an escape pod gets away.";
  } else if (A.kind === "sepR") {
    msg = saucerSplit(c) || c.name + " can't separate now.";
  } else if (/^free[WSHO]$/.test(A.kind)) {
    c.conds = list(c.conds).filter(k => k !== "tractor");
    c.tractorStr = 0;
    msg = c.name + " broke free of the tractor beam.";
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
  if (A.kind === "cloak") c.cloakT = Date.now(); // the cloak's own line is before this: players who saw the ship keep it
  save();
  renderRoster();
}
// a breach on the card: patch it in battle, or repair it properly (Core pp. 303 and 312)
const REPAIR_ACTS = {
  patch: {n: "Damage Control", done: "patch the breach. It gives no more penalties, but it isn't repaired."},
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
    html`<p>${cap(sys)}: ${n} ${n === 1 ? "breach" : "breaches"}${pt ? ", " + pt + " patched" : ""}. A breach is a trait: each one not patched makes tasks with this system 1 harder, or some of them impossible (your call). Damage Control is Difficulty ${d}: 2, +1 for each additional breach on this system, and +1 more if a breach here came from a Devastating attack (including a ram or collision; add it in the roller). Core pp. 227, 301, 310 and 312.</p>${
      n >= 2
        ? html`<label for="brPot">Combined into one Potent breach (your choice)</label><select id="brPot"><option value="0">No: separate breaches</option>${Array.from({length: n - 1}, (_, i) => i + 2).map(p => html`<option value="${String(p)}"${breachPot(c, sys) === p ? " selected" : ""}>Yes, Potency ${String(p)}</option>`)}</select>`
        : ""
    }
      <h3>In battle: Damage Control</h3>
      <p class="sub">Presence + Engineering from operations, engineering or communications, or Daring + Engineering at the damage after a Change Position minor action. A patch stops the penalties, but the breach stays until proper repairs, and a new breach here undoes the patches.</p>
      <div class="cardBtns"><button type="button" class="btn" data-brd="patch-roll"${pt >= n ? " disabled" : ""}>Roll Damage Control</button><button type="button" class="btn" data-brd="patch"${pt >= n ? " disabled" : ""}>Patched</button></div>
      <h3>Proper repairs, out of battle</h3>
      <p class="sub">Not in combat or during an adventure: days or more, usually between adventures. As a guide, one breach takes about 6 hours (p. 312).${breachPot(c, sys) ? " A Potent breach: multiply the time by its Potency, or make the repair an extended task (p. 310)." : ""} Undisturbed, no roll is needed. Under pressure: Control + Engineering, Difficulty ${pt ? "2 (patched)" : "3"}, +1 for a breach from a Devastating attack. Docked at a starbase: 2 easier, in half the time. The crew can work on as many breaches at once as the ship's Engineering.</p>
      <div class="cardBtns"><button type="button" class="btn" data-brd="repair-roll">Roll a repair</button><button type="button" class="btn pri" data-brd="repair">Repaired</button></div>`,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  // the GM combines this system's breaches into one Potent breach, or not (p. 310; ruling R146)
  const ps = $("#brPot");
  if (ps)
    ps.onchange = () => {
      const x = charById(c.id);
      if (!x) return;
      x.bpot = Object.assign({}, x.bpot, {[sys]: +ps.value || 0});
      addLog(x.name + ": " + cap(sys) + " breaches " + (+ps.value ? "combined into one Potent breach, Potency " + ps.value : "kept separate") + ".", x.sceneId);
      save();
      renderRoster();
      breachDlg(x, sys);
    };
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
  // long-term repairs (p. 312): Difficulty 3, 2 if patched; for a Potent one the GM multiplies the time or makes it an
  // extended task (p. 310; ruling R146)
  shipActRoll(c, {n: REPAIR_ACTS[act.kind].n + " (" + cap(sys) + ")", roll: act.kind === "patch" ? ["presence", "engineering"] : ["control", "engineering"], diff: act.kind === "patch" ? d : pt ? 2 : 3}, act);
});

// ---- warp core breach (Core p. 311; rules.js coreBreach, coreRoll). At the end of each round (shipRoundEnd) the app
// rolls the d20, or with real dice asks for it on the chip. An explosion opens a dialog for the ships within Close range.
let coreBooms = [];
function coreTurn(c) {
  const eng = ((c.departments || {}).engineering || 0),
    what = c.core === "ejected" ? c.name + "'s ejected reactor" : c.name + "'s reactor";
  if (realDice()) return what + ": roll a d20; over Engineering " + eng + ", it explodes. Record it on the warp core chip.";
  return coreResult(c, d20());
}
// a d20 for the reactor: it holds, or it explodes (the ship destroyed unless the reactor was ejected)
function coreResult(c, v) {
  const r = coreRoll(c, v),
    ej = c.core === "ejected",
    what = ej ? c.name + "'s ejected reactor" : c.name + "'s reactor";
  if (!r.boom) return what + " held: rolled " + v + " against Engineering " + r.eng + ".";
  c.core = "gone";
  if (!ej) c.defeated = true;
  coreBooms.push({id: c.id, dmg: r.dmg, ej});
  return what + " explodes: rolled " + v + " against Engineering " + r.eng + "." + (ej ? "" : " " + c.name + " is destroyed with everyone aboard.") + " Every ship within Close range takes " + r.dmg + " damage, Piercing.";
}
// after the round: the explosion's damage, to the ships the GM says are within Close range
function coreAfterRound() {
  const b = coreBooms.shift(),
    c = b ? charById(b.id) : null;
  if (!c) return;
  const near = state.chars.filter(x => x.sceneId === c.sceneId && isShip(x) && !x.defeated && (x !== c || b.ej));
  dlg.coreBoom = b;
  openDlg(
    "The reactor explodes",
    html`<p class="alert">${b.ej ? c.name + "'s ejected reactor" : c.name + "'s reactor"} explodes: ${b.dmg} damage, Piercing, to every ship within Close range.</p>${
      near.length
        ? html`<p class="sub">Untick the ships further away.</p>${near.map(x => html`<label class="chk"><input class="coreNear" type="checkbox" value="${x.id}" checked> ${x.name}</label>`)}
          <div class="trkBtns"><button type="button" class="btn pri" data-core="boom">Apply the damage</button></div>`
        : html`<p class="sub">No other ships here.</p>`
    }<p class="cite">Rules: Core p. 311.</p>`
  );
  $("#dlgCancel").textContent = near.length ? "Skip" : "Close";
}
function coreDlg(c) {
  dlg.coreFor = c.id;
  const eng = (c.departments || {}).engineering || 0;
  openDlg(
    c.name + ": warp core",
    c.core === "stable"
      ? html`<p>The reactor is stabilized: no more rolls.</p><div class="trkBtns"><button type="button" class="btn" data-core="undo">It isn't</button></div><p class="cite">Rules: Core p. 311.</p>`
      : html`<p>${c.core === "ejected" ? "The reactor was ejected. It is still rolled for: when it explodes, ships within Close range take the damage, this one included." : "Critical damage with Engines destroyed: the reactor may explode."} At the end of each round, a d20 over Engineering ${eng} sets it off.</p>
        ${field("coreDie", "Die rolled (blank: roll for me)", "", 1, 20)}<div class="trkBtns"><button type="button" class="btn pri" data-core="roll">Count the roll</button></div>${
          c.core === "ejected"
            ? ""
            : html`<p class="sub">Stop it, from Engineering: stabilize the reactor (an extended task, Progress ${(c.systems || {}).engines || 0}, Difficulty 3, often Daring or Control + Engineering), or eject it if this ship can (Daring + Engineering, Difficulty 2). Or abandon ship.</p>
              <div class="cardBtns"><button type="button" class="btn" data-core="stab">Start Stabilize the reactor</button><button type="button" class="btn" data-core="eject">Roll Eject the reactor</button>
              <button type="button" class="btn" data-core="stable">It's stabilized</button><button type="button" class="btn" data-core="ejected">It's ejected</button></div>`
        }<p class="cite">Rules: Core p. 311.</p>`
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("core", b => {
  const k = b.dataset.core;
  if (k === "boom") {
    const B = dlg.coreBoom,
      src = B ? charById(B.id) : null;
    if (!B) return;
    [...document.querySelectorAll(".coreNear:checked")].forEach(el => {
      const T = charById(el.value);
      if (!T) return;
      const r = shipHit(T, {dmg: B.dmg, pierce: true, notAttack: true});
      shipNotify(T, r.out);
      addLog(T.name + ", caught in the explosion of " + (src ? src.name + "'s reactor" : "a reactor") + ": " + r.out.join(" "), T.sceneId);
    });
    dlg.coreBoom = null;
    save();
    renderRoster();
    closeDlg();
    return coreAfterRound();
  }
  const c = charById(dlg.coreFor);
  if (!c) return;
  if (k === "roll") {
    const v = num("coreDie", 0) >= 1 && num("coreDie", 0) <= 20 ? num("coreDie", 0) : d20();
    addLog(coreResult(c, v), c.sceneId);
  } else if (k === "stab") {
    const sc = state.scenes.find(x => x.id === c.sceneId) || cur();
    sc.tracks.push({id: "t" + Date.now(), done: 0, alert: null, name: c.name + ": stabilize the reactor", kind: "task", size: Math.max(1, (c.systems || {}).engines || 1), diff: 3, res: 0, impact: 4, bt: false});
    addLog(c.name + ": the crew start to stabilize the reactor (extended task, Progress " + ((c.systems || {}).engines || 1) + ", Difficulty 3).", c.sceneId);
    if (sc === cur()) renderTracks();
  } else if (k === "eject") {
    closeDlg();
    openRoll(stationCrew(c)[0]);
    roll.core = {id: c.id};
    $("#rAttr").value = "daring";
    $("#rDept").value = "engineering";
    $("#rDiff").value = 2;
    rollFill();
    rollInput();
    $("#dlgTitle").textContent = "Eject the reactor: " + c.name;
    return;
  } else if (k === "stable" || k === "ejected" || k === "undo") {
    c.core = k === "undo" ? "" : k;
    addLog(c.name + (k === "stable" ? ": the reactor is stabilized." : k === "ejected" ? ": the reactor is ejected, still rolled for each round." : ": the reactor isn't stabilized after all."), c.sceneId);
  }
  save();
  renderRoster();
  closeDlg();
  coreAfterRound();
});
// the Eject roll's result (roller.js): on a success, the reactor is out
function coreBox(ok) {
  const c = roll && roll.core ? charById(roll.core.id) : null;
  if (!c || !ok) return "";
  return roll.core.done
    ? html`<p class="out">The reactor is ejected.</p>`
    : html`<div class="trkBtns"><button type="button" class="btn pri" data-r="core">Eject the reactor</button></div>`;
}
onDlg("r=core", () => {
  const c = roll && roll.core ? charById(roll.core.id) : null;
  if (!c || roll.core.done) return;
  c.core = "ejected";
  roll.core.done = true;
  addLog(c.name + ": the reactor is ejected, still rolled for each round.", c.sceneId);
  save();
  renderRoster();
  rollShow();
});
