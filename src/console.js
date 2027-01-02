// ==== The GM screen's new look: MOCKUP (branch gm-look, 2027-01-01). One page over the old one, drawn from the same game: the old page stays
// underneath, and every button here runs the app's own code. Looking at someone doesn't give them the turn; that is its own button.
const con = {look: "", stn: "", open: ""};
const cFace = sc => sc.face || ((sc.round || 1) > 1 || state.chars.some(c => c.sceneId === sc.id && (c.acted || c.turns)) ? "fight" : "talk");
const cHere = () => state.chars.filter(c => c.sceneId === cur().id);
const cOurs = c => (isShip(c) ? c.side !== "gm" : isCrew(c) || !!c.ally);
const cShort = c => (isCrew(c) ? rankName(c) : c.name);
const cSeg = (n, max, big) => html`<span class="seg" aria-hidden="true">${Array.from({length: Math.min(big || 12, max)}, (_, i) => (i < Math.round((n / Math.max(1, max)) * Math.min(big || 12, max)) ? raw('<i class="on"></i>') : raw("<i></i>")))}</span>`;
function cState(c, fight) {
  if (isDying(c)) return ["bad", "Dying"];
  if (c.defeated) return ["out", isShip(c) ? "Destroyed" : "Defeated"];
  const br = isShip(c) ? totalBreaches(c) : 0,
    inj = list(c.injuries).length,
    w = [isShip(c) ? (c.shieldsDown ? "Shields down" : fight && c.side === "gm" ? "" : "Shields") : usesStress(c) ? "Stress" : "", br ? br + (br === 1 ? " breach" : " breaches") : "", inj ? "injured" : "", isShip(c) && fight && c.side === "gm" ? c.scale - (c.turns || 0) + " of " + c.scale + " turns left" : "", c.hidden ? "hidden" : ""];
  if (!isCrew(c) && !isShip(c)) w.unshift(c.kind === "minor" ? "Minor" : c.kind === "notable" ? "Notable" : "Major");
  if (fight && canAct(c) && !(isShip(c) && !c.acted)) w.unshift(c.acted ? "Acted" : "Ready");
  return ["", w.filter(Boolean).join(", ")];
}
function cWho(arr, fight) {
  const c = arr[0],
    alive = arr.filter(x => !x.defeated),
    sc = cur(),
    [cls, line] = cState(arr.length > 1 ? alive[0] || c : c, fight),
    can = fight && alive.some(x => canAct(x) && !x.acted),
    acted = fight && alive.length && alive.some(canAct) && !can,
    turn = fight && arr.some(x => x.id === sc.acting),
    n = isShip(c) ? [c.shieldsDown ? "–" : c.shields, c.shieldsDown ? "" : "of " + c.shieldsMax] : usesStress(c) ? [c.stress, "of " + c.stressMax] : arr.length > 1 ? [alive.length, "up"] : ["", ""];
  return html`<button type="button" class="cWho ${cls}${can ? " can" : ""}${acted ? " acted" : ""}${turn ? " turn" : ""}${arr.some(x => x.id === con.look) ? " look" : ""}${$("#dlg").open && $("#kT") && arr.some(x => x.id === $("#kT").value) ? " tgt" : ""}" data-look="${(alive[0] || c).id}">
    <span class="n">${n[0]}${n[1] ? html`<small>${n[1]}</small>` : ""}</span><span class="t"><b>${arr.length > 1 ? c.name.replace(/\s+\d+$/, "") : cShort(c)}</b>${
      arr.length > 1
        ? html`<span class="pips">${arr.map((x, i) => html`<i class="${x.defeated ? "x" : x.acted ? "d" : ""}">${String(i + 1)}</i>`)}</span>`
        : html`<small>${turn ? "Has the turn" : line}</small>${isShip(c) && !c.shieldsDown ? cSeg(c.shields, c.shieldsMax, 12) : usesStress(c) ? cSeg(c.stress, c.stressMax, 12) : ""}`
    }</span><span class="e"></span></button>`;
}
function cGroups(arr) {
  const g = new Map();
  for (const c of arr) {
    const k = c.kind === "minor" && c.src && !isCrew(c) ? "m:" + c.src : c.id;
    g.set(k, (g.get(k) || []).concat(c));
  }
  return [...g.values()];
}
// the numbers on the card are the picks for an open roll: the two hidden pickers follow them
const cPicks = () => ($("#dlg").open ? [$("#rAttr") || $("#cAttr"), $("#rDept") || $("#cDept")] : []).map(x => x && x.value).filter(Boolean);
const cNum = (o, keys, c) => keys.map(k => html`<button type="button" data-num="${k}" class="${cPicks().includes(k) ? "on" : ""}" aria-label="${cap(k)} ${(o || {})[k] || 0}"><span>${cap(k)}</span><b>${String((o || {})[k] || 0)}</b></button>`);
const cWeapons = c => list(c.attacks).map(w => html`<div class="cWp"><b>${w.name}</b> ${[w.type, (w.injury || "") + " " + (w.severity || ""), w.qualities].map(x => String(x || "").trim()).filter(Boolean).join(", ")}</div>`);
function cSub(c) {
  const ph = isCrew(c) && list(state.conPhones).includes(c.id),
    tracks = html`${usesStress(c) ? html`<div class="cTrack">Stress <b>${String(c.stress)}</b>${cSeg(c.stress, c.stressMax, 12)}<button type="button" data-do="s-" aria-label="Less Stress">−</button><button type="button" data-do="s+" aria-label="More Stress">+</button></div>` : ""}${isCrew(c) && holdsDet(c) ? html`<div class="cTrack">Determination <b>${String(c.det)}</b></div>` : ""}${!isCrew(c) && c.pthreatMax ? html`<div class="cTrack">Personal Threat <b>${String(c.pthreat)}</b></div>` : ""}`;
  return html`<div class="cSubL"><span>${[isCrew(c) ? [speciesName(c), c.role].filter(Boolean).join(", ") : cState(c)[1], c.protection ? "Protection " + c.protection : "", c.kind === "minor" ? "Any Injury defeats them" : ""].filter(Boolean).join(". ")}</span>${isCrew(c) && !ph ? html`<span class="cNoPh">No phone</span>` : ""}${tracks}</div>`;
}
function cCard(c, wide, slim, notes) {
  const fight = cFace(cur()) !== "talk",
    ph = isCrew(c) && list(state.conPhones).includes(c.id);
  return html`<section class="cCard${wide ? " wide" : ""}" aria-label="${c.name}">
    ${
      slim
        ? html`<div class="cName"><span>${c.name}</span><span class="r">${$("#rAttr") || $("#cAttr") ? html`<span class="cHint">${cPicks().length > 1 ? html`Target <b>${String((c.attributes[cPicks()[0]] || 0) + (c.departments[cPicks()[1]] || 0))}</b>` : "Tap an attribute and a department"}</span>` : ""}</span></div>`
        : cSub(c)
    }
    <div class="cNums">${cNum(c.attributes, ATTR)}${cNum(c.departments, DEPT)}</div>
    ${
      slim
        ? ""
        : html`${list(c.special).length ? html`<div class="cTal" role="group" aria-label="Talents and abilities">${c.special.map((x, i) => html`<button type="button" data-talent="${String(i)}">${x.name}</button>`)}</div>` : ""}<div class="cTwo"><div class="cAbout">${!isCrew(c) && !fight ? html`<label class="sr" for="cNoteOn">Notes on ${c.name}</label><textarea id="cNoteOn" rows="2" placeholder="What they want, and what they hide" class="cWrite">${c.notes || ""}</textarea>` : ""}
      <dl class="cFacts">${list(c.injuries).length ? html`<dt>Injuries</dt><dd class="warn">${c.injuries.map(j => j.name).join(", ")}</dd>` : ""}
      ${list(c.focuses).length ? html`<dt>Focuses</dt><dd>${c.focuses.join(", ")}</dd>` : ""}${list(c.values).length ? html`<dt>Values</dt><dd>${c.values.join(". ")}</dd>` : ""}${fight && list(c.attacks).length ? html`<dt>Weapons</dt><dd>${cWeapons(c)}</dd>` : ""}</dl></div>${notes || ""}</div>`
    }</section>`;
}
function cShipCol(c, foe) {
  return html`<section class="cShip${foe ? " foe" : ""}"><button type="button" class="cBarH" data-full="${c.id}" aria-label="More about ${c.name}"><span>${c.name}</span><em><small>${c.shieldsDown ? "Shields" : "Shields, of " + c.shieldsMax}</small>${c.shieldsDown ? "Down" : String(c.shields)}</em><i></i></button>
    <div class="cShd">${cSeg(c.shieldsDown ? 0 : c.shields, c.shieldsMax, 18)}</div><p>Scale ${String(c.scale)}, Resistance ${String(c.resistance || 0)}</p>
    <div class="cSys">${SYS.map(k => {
      const b = (c.breaches || {})[k] || 0;
      return html`<div class="${b ? "hit" : ""}"><span>${cap(k)}${b ? html`<small>${String(b)} ${b === 1 ? "breach" : "breaches"}</small>` : ""}</span><b>${String((c.systems || {})[k] || 0)}</b></div>`;
    })}</div></section>`;
}
const C_RULE = {Command: "command-actions", Helm: "helm-actions", Operations: "ops-actions", Sensors: "sensor-actions", Tactical: "tactical-actions"};
const C_STN = ["Command", "Helm", "Operations", "Sensors", "Tactical"];
const cStnNow = () => (C_STN.includes(con.stn) ? con.stn : "Sensors");
function cShipFace(us, them) {
  const seats = us.seats || {},
    st = cStnNow(),
    who = charById(seats[st]),
    acts = STATION_ACTS.filter(a => a.st === st && !a.rare && !a.held && (!a.show || a.show(us)) && !a.go);
  return html`<section class="cCard wide"><div class="cShips">${cShipCol(us)}${them ? cShipCol(them, true) : ""}</div>
    <h4 class="cStH">${st}<small>${who ? cShort(who) + (who.acted ? ", acted" : "") : "Nobody is at this station"}</small></h4>
    <div class="cSt2">${st === "Tactical" ? html`<button type="button" class="cBarH cAct all atk" data-fire="1"><span>Fire<small>Control + Security, with the ship's Weapons + Security</small></span><i></i></button>` : ""}${acts.map(
      a => html`<button type="button" class="cBarH cAct" data-sact2="${a.k}"><span>${a.n}<small>${a.roll ? cap(a.roll[0]) + " + " + cap(a.roll[1]) : "No roll"}</small></span>${a.roll ? html`<em><small>Difficulty</small>${String(a.diff(us))}</em>` : ""}<i></i></button>`
    )}</div></section>`;
}
// ---- the scene's frame, the same one the other pages have: the title is who you are looking at, the side is what they can do (in a ship battle, the
// five stations), and its color says which side they are on
const cB = (d, v, t, cls, sub) => html`<button type="button" class="btn ${cls || ""}" data-${raw(d)}="${v}">${t}${sub ? html`<small>${sub}</small>` : ""}</button>`;
function cDo(c, fight) {
  const turn = fight && canAct(c) ? (cur().acting === c.id ? cB("do", "done", "Turn done", "go") : cB("do", "give", "Give the turn", "tn")) : "";
  return html`${turn}${isCrew(c) ? html`${cB("do", "ask", "Ask to roll", "phone rl")}${cB("do", "attack", "Attack", "atk")}${cB("do", "request", "Request", "rq")}${cB("do", "hit", "Take a hit")}${cB("do", "value", "Value")}` : html`${cB("do", "attack", "Attack", "atk")}${cB("do", "roll", "Roll", "rl")}${cB("do", "request", "Request", "rq")}${cB("do", "hit", "Take a hit")}${cB("do", "veil", c.hidden ? "Show to players" : "Hide")}`}${cB("full", c.id, "More")}`;
}
// a name tapped on Rules, NPCs or Notes: a small card beside the list, its buttons in one row, the page still in sight (the owner, 12-15, board row P)
function cPop() {
  const c = view !== "scene" && !$("#dlg").open && $("#cFull").hidden ? charById(con.look) : null,
    el = $("#cPop"),
    row = c && document.querySelector('#con [data-look="' + c.id + '"], #con .cWho.look');
  el.hidden = !row || isShip(c);
  if (el.hidden) return;
  el.className = cOurs(c) ? "" : "foe";
  el.innerHTML = html`<h4 class="cBarH"><span>${c.name}</span><i></i></h4>${cSub(c)}<div>${cDo(c, cFace(cur()) !== "talk")}</div>`;
  const t = row.getBoundingClientRect();
  el.style.top = Math.max(124, Math.min(t.top, innerHeight - 60 - el.offsetHeight)) + "px";
}
function cSceneFrame(c, ship, fight) {
  const on = view === "scene" && !$("#dlg").open,
    k = $("#con").classList,
    ours = c && cOurs(c);
  k.toggle("scn", on);
  k.toggle("foe", !!(on && c && !ours));
  k.toggle("ours", !!(on && (ours || ship)));
  if (!on) return $("#cBand").append($("#cNow"));
  $("#cSB").insertBefore($("#cNow"), $("#cSB .cBar2"));
  $("#cSB b.cTt").textContent = ship ? "Starship combat" : c ? c.name : fight ? (turnOf(cur()) === "gm" ? "Your turn" : "Crew's turn") : "Scene";
  $("#cSR").innerHTML = ship
    ? html`${C_STN.map(x => {
        const p = charById((ship.seats || {})[x]);
        return html`<button type="button" class="btn${p && p.acted ? " was" : ""}" data-stn="${x}" aria-current="${String(x === cStnNow())}">${x}<small>${p ? cShort(p) : "Nobody"}${p && p.acted ? html`<span class="ac">, acted</span>` : ""}</small></button>`;
      })}`
    : c
      ? cDo(c, fight)
      : html`${cB("pane", "dirs", "Directives")}${cB("pane", "tracks", "Tracks")}${cB("flat", "1", cFlat() ? "Wrap lines" : "Line up tables")}${cB("view", "notes", "All notes")}`;
}
// ---- the guide (guidecard.js draws it): which one, which step, and who it is about. It follows the window that is open, whose turn it is and
// who is dying. While people talk nothing shows which step it is, so the GM moves it on; the scene keeps its place.
const cStepAt = (id, n) => Math.max(0, guideOf(id).steps.findIndex(x => x.n === n));
function cGuideNow() {
  const sc = cur(),
    here = cHere(),
    f = cFace(sc),
    nm = id => (charById(id) || {}).name || "",
    at = (id, n, who) => ({id, i: cStepAt(id, n), who, live: true});
  if ($("#dlg").open) {
    const q = x => $("#dlg").querySelector(x);
    if (q("#kA")) return at("hit", 1, nm($("#kA").value) + " attacks" + ($("#kT").value ? " " + nm($("#kT").value) : "") + ".");
    if (q("#hSev")) return at("hit", 4);
    if (q("#aidW")) return at("hit", 7);
    if (dlg.so) return {id: "social", i: {set: 0, ask: 2, resist: 3, out: 5}[dlg.so.step] || 0};
    if (q("#fW")) return at("ship", 3);
    if (q("#sdDmg")) return at("ship", 4);
    if (q("#rForm") && roll) return roll.attack ? at("hit", roll.applied ? 3 : 2) : roll.ship ? at("ship", roll.applied ? 4 : 3) : at("task", roll.applied ? 6 : cPicks().length > 1 ? 2 : 1);
    if (q("#cAttr")) return {id: "task", i: cPicks().length > 1 ? 1 : 0};
    if (q("#endNoRest")) return at("end", here.some(isDying) ? 1 : 2);
    if (dlg.trait) return {id: "gm-traits", i: 0};
    if (q(".spRow")) return at("pools", /threat/i.test($("#dlgTitle").textContent) ? 6 : 2);
  }
  const dy = here.find(c => cOurs(c) && isDying(c));
  if (dy && (f === "talk" || turnOf(sc) !== "gm")) return at("hit", 7, dy.name + " is dying.");
  if (f === "talk") {
    const W = walkSteps(),
      w = W.findIndex(x => !x.done);
    // its last step is End the scene: after the first roll that is not what to do now
    return w >= 0 && w < W.length - 1 && !(state.guideDone || {}).hidden ? {id: "first", i: w} : {id: "scene-flow", i: sc.gstep || 0};
  }
  const left = here.filter(c => canAct(c) && !c.acted),
    a = charById(sc.acting),
    id = f === "ships" ? "ship" : "round";
  if (!left.length) return at(id, id === "ship" ? 7 : 6);
  if (f === "ships") return at(id, 2, a ? a.name + " has the turn." : "");
  return a ? at(id, 2, a.name + " has the turn.") : here.some(c => c.acted) ? at(id, 4, turnOf(sc) === "gm" ? "You choose who goes next." : "The crew choose who goes next.") : at(id, 1);
}
// what the line and the band show: the guide the GM picked, or the one for now; and the step the GM tapped, until the moment changes
function cGuide() {
  const now = cGuideNow(),
    key = now.id + now.i;
  if (con.gkey !== key) (con.gkey = key), (con.gn = null), $("#dlg").open && (con.gid = "");
  const own = con.gid && con.gid !== now.id,
    g = guideOf(own ? con.gid : now.id),
    i = clamp(con.gn != null ? con.gn : own ? 0 : now.i, 0, g.steps.length - 1);
  return {g, i, o: {live: !own && now.live && $("#dlg").open, who: !own && i === now.i ? now.who : "", free: !$("#dlg").open, back: !!own, also: g.id === "ship" && i === 1 ? [C_RULE[con.stn] || C_RULE.Sensors] : []}};
}
// everything about one person or ship, in the same place as the reading pane: their whole card, with every button it has
// what stays in sight on Scene (the owner, 12-15, board row N): the tracks that run, the last rolls, the Directives. A card from a phone takes the room of the last two
const cRolls = () => {
  const L = state.conLast,
    a = list(state.log).filter(x => x.sceneId === cur().id && !(L && x.id === L.id)).slice(-3).reverse();
  return html`<section class="cKeep"><button type="button" class="cBarH" data-log="1"><span>Rolls</span><i></i></button>${a.length ? a.map(x => html`<p>${x.gm ? "GM only. " : ""}${x.text.replace(/ \([^()]*target \d+\)/, "")}</p>`) : html`<p>No rolls yet in this scene.</p>`}</section>`;
};
const cDirs = () => html`<section class="cKeep"><button type="button" class="cBarH" data-pane="dirs"><span>Directives</span><i></i></button>${list(state.directives).length ? state.directives.map(x => html`<p>${x}</p>`) : html`<p>None set.</p>`}</section>`;
function cAside() {
  const t = cTracks(),
    wait = incomingItems().some(x => x.need) || cHere().some(x => cOurs(x) && isDying(x));
  return t.length || wait
    ? html`<aside class="cAside">${t.map(x => html`<section class="cKeep"><button type="button" class="cBarH" data-pane="tracks"><span>${x.name}</span>${x.size ? html`<em><small>${"Of " + x.size}</small>${String(x.done || 0)}</em>` : ""}<i></i></button>${x.size ? cSeg(x.done || 0, x.size, 20) : ""}</section>`)}${wait ? cDirs() : ""}</aside>`
    : "";
}
const cFlat = () => state.flatNotes !== false; // notes hold ASCII tables: one width for every letter, no wrapping (the owner, 12-15)
const cTracks = () => list(cur().tracks);
function cPane(k) {
  const p = $("#cFull"),
    off = !p.hidden && p.dataset.pane === k;
  if ($("#detail").classList.contains("open")) closeDetail();
  p.dataset.pane = k;
  p.hidden = off;
  cRedock();
}
function cFull(id) {
  $("#cFull").dataset.pane = "who";
  if (id && $("#detail").classList.contains("open")) closeDetail();
  focusId = id || "";
  $("#cFull").hidden = !id;
  renderRoster();
  cRedock();
}
// the reading pane, at the right edge beside the work: every step of a guide, every guide, or a rules page
function cRead(id) {
  const x = cGuide(),
    g = id === "*" ? null : guideOf(id);
  con.read = id;
  showDrawer(g ? g.title : "All guides", g ? guidePage(g, g.id === x.g.id ? x.i : -1, x.o) : guideIndex(), "");
  if (g && g.page) drawerFoot("Core Rulebook, page " + g.page, g.page);
}
// the next step: the main button of the window that is open, or what the turn needs; dark when there isn't one
function cStep() {
  const d = $("#dlg");
  if (d.open) {
    const all = [...d.querySelectorAll(".trkBtns .btn")].filter(b => !b.hidden && !b.closest("[hidden]") && !b.closest(".atkBox .trkBtns") && !b.parentElement.closest(".trkBtns .trkBtns")),
      main = all.find(b => b.classList.contains("pri") && b.id !== "dlgCancel" && !(b.id === "dlgOk" && b.hidden));
    return {main, back: $("#dlgCancel"), also: all.find(b => b !== main && b.id !== "dlgCancel" && !b.classList.contains("lnk"))};
  }
  return {};
}
function renderConsole() {
  if (!$("#con") || con.busy) return;
  con.busy = true;
  const sc = cur(),
    here = cHere(),
    face = cFace(sc),
    fight = face !== "talk",
    us = here.filter(cOurs),
    them = here.filter(c => !cOurs(c)),
    t = fight ? turnOf(sc) || (charById(sc.acting) ? sideOf(charById(sc.acting)) : "") : "",
    ship = here.find(c => isShip(c) && c.side !== "gm"),
    foe = them.find(c => isShip(c) && !c.hidden),
    d = $("#dlg").open;
  document.body.dataset.face = face;
  $("#cShipCap").textContent = (ship || {name: (state.campaign || {}).name || "STA 2e"}).name;
  $("#cMom").textContent = state.momentum;
  $("#cThr").textContent = state.threat;
  $("#cTrt").innerHTML = html`${list(sc.traits).map(x => html`<button type="button" data-trait="${x.id}">${x.name}${x.potency > 1 ? html`<b>${String(x.potency)}</b>` : ""}</button>`)}${cTracks().map(t => html`<button type="button" class="cTk" data-pane="tracks">${t.name}${t.size ? html`<b>${String(t.done || 0)} of ${String(t.size)}</b>` : ""}</button>`)}`;
  $("#cUndo").disabled = $("#undoBtn").disabled;
  const head = (el, up, a, b) => ((el.className = "cHead" + (up ? " up" : "")), (el.innerHTML = html`<span>${a}</span><small>${b}</small>`));
  const ready = x => x.filter(c => canAct(c) && !c.acted).length;
  head($("#cUs .cHead"), t === "crew", t === "crew" ? "Crew's turn" : "The crew", fight ? ready(us) + " still to act" : "");
  head($("#cThem .cHead"), t === "gm", t === "gm" ? "Your turn" : fight ? "The other side" : "Also here", fight ? ready(them) + " still to act" : "");
  const order = a => [...a.filter(c => !isShip(c)), ...a.filter(isShip)];
  // on a page to read, everyone stands in the one list, so the page gets the other side's room
  const one = view !== "scene" && !d && them.length;
  $("#cUs .cList").innerHTML = html`${cGroups(order(us)).map(g => cWho(g, fight))}${one ? html`<div class="cAlso">${t === "gm" ? "Your turn" : fight ? "The other side" : "Also here"}</div>${cGroups(order(them)).map(g => raw(String(cWho(g, fight)).replace('class="cWho ', 'class="cWho foe ')))}` : ""}`;
  $("#cThem .cList").innerHTML = html`${cGroups(face === "ships" ? [...them.filter(isShip), ...them.filter(c => !isShip(c))] : order(them)).map(g => cWho(g, fight))}`;
  $("#cNow").innerHTML = html`<span id="cAlert">Red alert</span>${fight ? html`<span>Round ${String(sc.round || 1)}</span>` : html`<button type="button" data-start="1">Start round 1</button>`}`;
  if ($("#initRow").parentNode !== $("#cInit")) $("#cInit").append($("#initRow")); // keep the initiative, or pass the turn
  $("#cStage").hidden = view !== "scene" && !d;
  $("#cOther").hidden = view === "scene" || d;
  const c = charById(con.look),
    look = c && c.sceneId === sc.id ? c : null,
    inDlg = d && charById(($("#rWho") || $("#kA") || {}).value), // the card is whoever rolls or attacks
    actor = inDlg || (fight ? look || charById(sc.acting) : look),
    picks = $("#rAttr") || $("#cAttr"),
    notes = html`${here.length ? "" : html`<p class="cEmpty">Add your crew, then the NPCs for this scene.</p>`}<div class="cNotes${cFlat() ? " flat" : ""}"><h4 class="cBarH nt"><span>Notes</span><i></i></h4><label class="sr" for="cNote">Notes for this scene</label><textarea id="cNote" placeholder="Clues, names, what happened here">${sc.notes || ""}</textarea></div>`,
    keep = document.activeElement && document.activeElement.id === "cNote";
  if (!keep)
    $("#cStage").innerHTML = d
      ? html`<div class="cCol">${actor && !isShip(actor) && picks ? cCard(actor, true, true) : ""}</div>`
      : face === "ships" && ship && (!look || isShip(look))
        ? cShipFace(ship, foe)
        : actor && !isShip(actor) ? cCard(actor, false, false, notes) : html`${notes}${cAside()}`;
  const inShips = face === "ships" && ship && (!look || isShip(look));
  cSceneFrame(inShips ? null : actor && !isShip(actor) ? actor : null, inShips ? ship : null, fight);
  if ($("#cFull").dataset.pane === "tracks") $("#tracksBlock").hidden = false;
  // what came in
  const items = incomingItems().filter(x => x.need),
    dying = us.filter(isDying).map(x => ({type: "Dying", title: cShort(x) + " is dying", text: "They need First Aid before the scene ends.", dy: x.id, btns: []})),
    cards = dying.concat(items);
  $("#cIn").innerHTML = cards.length
    ? html`${cards.slice(0, 2).map(
        x => html`<article class="cItem${x.dy ? " dying" : ""}"><h4>${x.title}</h4><p>${x.text || ""}</p><div>${x.dy ? html`<button type="button" data-dy="${x.dy}">First Aid</button>` : x.btns.map(([l, k, v, id]) => html`<button type="button" data-${raw(k)}="${v}" data-id="${id}">${l}</button>`)}</div></article>`
      )}${cards.length > 2 ? html`<button type="button" class="cMore" data-more="1"><b>+${String(cards.length - 2)}</b>more</button>` : ""}`
    : html`${cRolls()}${cDirs()}`;
  const L = state.conLast && state.conLast.sceneId === cur().id ? state.conLast : null;
  $("#cThin").innerHTML = html`<b>${L ? (L.ok ? "Success" + (L.mom ? " +" + L.mom : "") : "Failure") : "No rolls yet"}</b>${cards.map(x => (x.dy ? html`<button type="button" class="dying" data-dy="${x.dy}">${x.title}: First Aid</button>` : html`<button type="button" data-tray="1">${x.title}</button>`))}${cards.length ? "" : html`<span>Nothing waiting for you</span>`}`;
  $("#cLast").innerHTML = L
    ? html`<h4 class="cBarH${L.ok ? "" : " no"}"><span>${L.ok ? "Success" : "Failure"}</span>${L.mom ? html`<em><small>Momentum</small>+${String(L.mom)}</em>` : ""}<i></i></h4><p>${L.text}</p><div class="dice">${list(L.dice).map(x => html`<i class="${x[1] ? "ok" : ""}">${String(x[0])}</i>`)}</div>`
    : html`<h4 class="cBarH none"><span>No rolls yet</span><i></i></h4>`;
  // Rules, NPCs and Notes get the whole middle: nothing under them. What waits goes in the foot, by name, in place of the guide's line
  const page = view !== "scene" && !d;
  $("#con").classList.toggle("page", page);
  cFrame(page);
  $("#cWait").hidden = !(page && cards.length);
  $("#cWait").innerHTML = page ? html`${cards.map(x => (x.dy ? html`<button type="button" class="dying" data-dy="${x.dy}">${x.title}: First Aid</button>` : html`<button type="button" data-towait="1">${x.title}</button>`))}` : "";
  $("#cSay").hidden = page && cards.length > 0;
  // the guide: its line in the foot, and the band above it when it is open
  const G = gmHelp ? cGuide() : null;
  $("#cSay").innerHTML = G ? guideLine(G.g, G.i, state.conGuide && !page) : "";
  $("#cSay").disabled = !G;
  const band = !!(G && state.conGuide && !page);
  $("#cSay").setAttribute("aria-expanded", String(band));
  $("#cGuide").hidden = !band;
  $("#cGuide").innerHTML = band ? guideBand(G.g, G.i, G.o) : "";
  // with a window or the guide open, what came in folds to one line of names; a tap opens it again
  $("#con").classList.toggle("thin", (d || !!(G && state.conGuide)) && !con.tray);
  if ($("#detail").classList.contains("open")) $("#cFull").hidden = true;
  $("#con").classList.toggle("reading", $("#detail").classList.contains("open") || !$("#cFull").hidden);
  document.querySelectorAll("#dlg .inFoot").forEach(x => x.classList.remove("inFoot"));
  const s = cStep(),
    nx = $("#cNext"),
    waiting = fight && !here.some(x => canAct(x) && !x.acted);
  $("#cBack").hidden = !d;
  $("#cBack").textContent = d ? $("#dlgCancel").textContent : "";
  $("#cAlso").hidden = !(d && s.also);
  if (s.also) $("#cAlso").textContent = s.also.textContent;
  // the foot's buttons leave the window; a row with nothing else in it goes too
  if (d)
    [s.main, s.also, $("#dlgCancel"), $("#dlgOk")].filter(Boolean).forEach(x => {
      x.classList.add("inFoot");
      const row = x.closest(".trkBtns");
      if (row && [...row.children].every(y => y.hidden || y.classList.contains("inFoot"))) row.classList.add("inFoot");
    });
  const foeUp = charById(sc.acting) && !cOurs(charById(sc.acting)) && !isShip(charById(sc.acting));
  nx.disabled = !(s.main && !s.main.disabled) && !(!d && (waiting || !fight || foeUp));
  nx.textContent = d ? (s.main ? s.main.textContent : "Choose above") : waiting ? "Start round " + ((sc.round || 1) + 1) : !fight ? "Ask for a roll" : t === "crew" && !sc.acting ? "The crew choose who goes" : foeUp ? "Attack" : sc.acting ? "Waiting for " + (charById(sc.acting) || {}).name : "Choose who goes: tap a name";
  cPop();
  document.querySelectorAll("#cFoot .nav2[data-view]").forEach(b => b.setAttribute("aria-current", (view === "rules" && section === "npcs" ? "npcs" : view) === b.dataset.view ? "page" : "false"));
  con.busy = false;
}
// what a window is used for most comes first, in one view; the rest opens with one button
function cFit() {
  const q = x => $("#dlgBody").querySelector(x),
    more = q("#rMore"),
    head = more && more.querySelector(".rLess"),
    out = q("#hOut");
  if (out) out.hidden = /^Severity \d+\.$/.test([...out.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim()); // the block above says it
  if (head && !head.dataset.more) {
    [q("#rCrewOnly"), q("#rRepW"), q("#rWho") && q("#rWho").closest(".pickRow")].forEach(x => x && head.after(x));
    head.dataset.more = "1";
    head.innerHTML = '<button type="button" class="cMoreB" aria-expanded="false">More options</button>';
    head.firstChild.onclick = ev => ev.target.setAttribute("aria-expanded", String(more.classList.toggle("open")));
  }
}
// a window sits in the stage, under the person's numbers
// the frame of a page to read: an elbow whose side is the page's controls, and a large title. Rules' side is its sections, NPCs' its groups, Notes' which notes
function cFrame(page) {
  const k = !page ? "" : view === "notes" ? "notep" : view !== "rules" ? "" : section === "npcs" && !tokens.length ? "npcp" : "rules",
    c = $("#con").classList;
  c.toggle("fr", !!k);
  ["rules", "npcp", "notep"].forEach(x => c.toggle(x, x === k));
  if (!k) return;
  const host = k === "notep" ? $("#notesView") : $("#content");
  if (!host.querySelector(".cPB")) host.insertAdjacentHTML("afterbegin", '<div class="cPB" aria-hidden="true"><i></i><b></b></div><nav class="cRail"></nav>');
  host.querySelector(".cPB b").textContent = k === "notep" ? "Notes" : k === "npcp" ? "NPCs" : tokens.length ? "Search" : stepsOn ? "Step by step" : secName[section] || "Rules";
  const rail = host.querySelector(".cRail");
  rail.hidden = k === "rules";
  if (k === "notep") {
    const w = con.notes || "";
    c.toggle("flat", cFlat());
    rail.setAttribute("aria-label", "Which notes");
    rail.innerHTML = html`${[["", "Both"], ["scene", "This scene"], ["all", "Campaign"]].map(([v, t]) => html`<button type="button" class="btn" data-nview="${v}" aria-current="${String(w === v)}">${t}</button>`)}<button type="button" class="btn lv" data-flat="1" aria-pressed="${String(!!state.flatNotes)}">Line up tables</button>`;
    const cols = host.querySelectorAll(".notesCol");
    cols[0].hidden = w === "all";
    cols[1].hidden = w === "scene";
    host.querySelector(".notesGrid").classList.toggle("one", !!w);
    $("#noteSceneL").textContent = cur().name || "This scene";
  }
  if (k === "npcp") {
    rail.setAttribute("aria-label", "Groups");
    const g = cGroupsOf();
    rail.innerHTML = html`${g.map((p, i) => html`<button type="button" class="btn" data-ngo="${String(i)}">${p.querySelector("h2").textContent.replace(/ \(.*\)$/, "").replace(/^Quickstart: /, "")}</button>`)}`;
    cSpy();
    const bar = $("#cols .npcBar .pbody"),
      d = bar && bar.querySelector("details");
    if (bar && !bar.querySelector(".cTypes")) {
      // the kinds are picked most, so they stand in the bar; the other filters open under it
      const t = document.createElement("div"),
        m = document.createElement("button");
      t.className = "cTypes";
      bar.querySelectorAll('.frow [data-nf="type"]').forEach(x => t.append(x));
      bar.querySelectorAll(".frow").forEach(x => x.querySelector(".chip") || x.remove());
      m.type = "button";
      m.className = "chip";
      m.textContent = "More filters";
      d.open = !!con.filters; // picking a kind shows who matches, not the whole panel of filters
      m.setAttribute("aria-expanded", String(d.open));
      m.onclick = () => ((d.open = con.filters = !d.open), m.setAttribute("aria-expanded", String(d.open)));
      t.append(m, bar.querySelector("[data-nfbook]"));
      bar.querySelector(".cardBtns").after(t);
    }
  }
}
const cGroupsOf = () => [...document.querySelectorAll("#cols > .panel:not(.npcBar)")];
// the group in sight is the bright one
function cSpy() {
  const top = $("#cols").getBoundingClientRect().top + 130,
    g = cGroupsOf();
  let on = 0;
  g.forEach((p, i) => p.getBoundingClientRect().top <= top && (on = i));
  document.querySelectorAll("#content .cRail .btn").forEach((b, i) => b.setAttribute("aria-current", String(i === on)));
}
// a rules column as a console: each rule is a segment of the side bar with its page on it, beside the rule; a table's short cells are console readouts
function cCells(t) {
  const rows = [...t.querySelectorAll("tbody tr")];
  (rows[0] ? [...rows[0].children] : []).forEach((_, i) => {
    const cells = rows.map(r => r.children[i]).filter(Boolean),
      tx = cells.map(x => x.textContent.trim()),
      short = i === 0 && Math.max(...tx.map(x => x.length)) <= 26;
    cells.forEach((x, j) => x.classList.add(/^[+−-]?\d[\d\u2011–+-]*$/.test(tx[j]) ? "cNumC" : short ? "cKeyC" : "cTxt"));
  });
}
// where a rule is printed, along its bar: its name, then the page as a big number that splits the bar, then the end cap. The book is a small unit on the number itself, in its color (the owner, 2027-01-01: a bare number doesn't say it is a
// page, or of what; she likes the number splitting the bar; the book in the bar read as part of the title)
const C_BOOK = {core: ["Core", "Core Rulebook"], species: ["Spec", "Species Sourcebook"], c24: ["24C", "24th Century Campaign Guide"], c23: ["23C", "23rd Century Campaign Guide"], qs: ["QS", "Quickstart Guide"], tm: ["Tech", "Technical Manual"], kit: ["Kit", "Game Toolkit"], aa: ["A&A", "Allies and Adversaries"]};
function cPageMark(e) {
  const from = e && (e.from || (/\(((?:Game Toolkit|Technical Manual) pp?\. [\d and,]+)\)$/.exec(e.summary || "") || [])[1]),
    n = from ? (/pp?\. (\d+)/.exec(from) || [])[1] : e && (e.page || (e.npc && e.npc.page) || (/page (\d+)/.exec(e.source || (e.npc && e.npc.source) || "") || [])[1]),
    k = from ? (/^Game/.test(from) ? "kit" : "tm") : e && (e.book || (e.npc && e.npc.book) || (/^npc-qs-/.test(e.id) ? "qs" : "core")),
    b = C_BOOK[k];
  return n && b ? html`<span class="cPg" title="${b[1]}, page ${String(n)}"><span aria-hidden="true"><small>${b[0]} p.</small>${String(n)}</span><span class="sr">${b[1]}, page ${String(n)}</span></span><span class="cCap"></span>` : html`<span class="cPg"></span><span class="cCap"></span>`;
}
function cRules() {
  document.querySelectorAll("#cols > .panel:not(.npcBar) .pbody").forEach(b => {
    if (b.dataset.con) return;
    b.dataset.con = "1";
    let ent = null;
    for (const x of [...b.children]) {
      if (x.matches(".row[data-id],.thead[data-id],.row[data-sheethit]")) {
        const e = byId[x.dataset.id] || SHEETS.find(s => s.id === x.dataset.sheethit);
        ent = document.createElement("div");
        ent.className = "cEnt";
        x.before(ent);
        // its name, its page and an end cap, inside the rule's own button
        if (x.matches(".thead")) {
          const t = document.createElement("span");
          t.className = "cT";
          [...x.childNodes].filter(n => n.nodeName !== "SPAN").forEach(n => t.append(n));
          x.prepend(t);
        }
        x.firstElementChild.insertAdjacentHTML("afterend", html`${cPageMark(e)}`);
        const c = x.querySelector(".cost");
        if (c && e && (e.npc || e.ship)) c.textContent = c.textContent.replace(/ NPC\b/, "");
        if (c && ((e && e.section === "npcs" && c.textContent.trim().length <= 10) || c.textContent.trim().length + x.querySelector("b").textContent.length <= 36)) c.classList.add("in"); // a short cost stands at the other end of the bar
        ent.append(x);
      } else if (x.tagName === "TABLE" && ent) ent.append(x), cCells(x);
      else ent = null;
    }
  });
}
function cRedock() {
  renderConsole();
  if ($("#dlg").open) conDock();
}
function conDock() {
  const m = $("#cMid").getBoundingClientRect(),
    h = $("#cStage .cCard"),
    top = h ? h.getBoundingClientRect().bottom + 4 : $("#cStage").getBoundingClientRect().top + 14;
  Object.assign($("#dlg").style, {left: m.left + "px", top: top + "px", width: m.width + "px", height: m.bottom - top + "px"});
}
function conStart() {
  document.body.classList.add("con");
  const el = document.createElement("div");
  el.id = "con";
  el.innerHTML = html`<header id="cTop"><div id="cTL"><div id="cShipCap"></div><button type="button" id="cMenuBtn" aria-expanded="false">This scene</button></div>
    <div id="cTC"><div id="cR1"><div class="cPool thr"><button type="button" data-pool="t">Threat</button><b id="cThr"></b><button type="button" class="stp" data-press="#tDown" aria-label="Spend 1 Threat">−</button><button type="button" class="stp" data-press="#tUp" aria-label="Add 1 Threat">+</button></div>
    <div class="cPool"><button type="button" data-pool="m">Momentum</button><b id="cMom"></b><span class="of">of 6</span><button type="button" class="stp" data-press="#mDown" aria-label="Spend 1 Momentum">−</button><button type="button" class="stp" data-press="#mUp" aria-label="Add 1 Momentum">+</button></div><span id="cTitle"></span></div>
    <div id="cR2"><div id="cTrt"></div><span id="cTF"></span><span id="cQ"></span><button type="button" id="cUndo" data-press="#undoBtn">Undo</button></div></div></header>
    <div id="cBars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <nav class="cSide" id="cUs" aria-label="The crew"><div class="cHead"></div><div class="cList"></div><div class="cFill"><button type="button" data-add="1">Bring someone in</button></div></nav>
    <main id="cMid"><div id="cBand"><i></i><i></i><div id="cNow"></div></div><div class="cPB" id="cSB"><i></i><span class="cBar2"></span><b class="cTt"></b></div><nav class="cRail" id="cSR" aria-label="What you can do"></nav><div id="cInit"></div><div id="cStage"></div><div id="cOther" hidden></div></main>
    <nav class="cSide" id="cThem" aria-label="Everyone else"><div class="cHead"></div><div class="cList"></div><div class="cFill"><button type="button" data-add="1">Add an NPC</button></div></nav>
    <section id="cTray" aria-label="What came in"><div id="cThin"></div><div id="cLast"></div><div id="cIn"></div></section>
    <div id="cPop" hidden></div><div id="cGuide" hidden></div><aside id="cFull" aria-label="Everything about them" hidden><button type="button" data-fullx="1">Close</button></aside>
    <footer id="cFoot"><button type="button" class="nav2" data-view="scene">Scene</button><button type="button" class="nav2" data-view="rules">Rules</button><button type="button" class="nav2" data-view="npcs">NPCs</button><button type="button" class="nav2" data-view="notes">Notes</button><button type="button" class="nav2 tb" id="cTbl">Table</button>
    <button type="button" id="cSay" aria-expanded="false"></button><div id="cWait" aria-label="Waiting for you" hidden></div><button type="button" id="cBack" hidden></button><button type="button" id="cAlso" hidden></button><button type="button" id="cNext"></button></footer>`;
  document.body.prepend(el);
  $("#cQ").replaceWith($("#q"));
  $("#cTitle").replaceWith($("#sceneName")); // the scene's name is its own field: type over it
  $("#cTF").replaceWith($("#traitForm")); // type a trait and press Enter; the book's suggestions come with it
  $("#cInit").append($("#advRow"));
  $("#cFull").append($("#focus"), $("#tracksBlock"), $("#dirs").closest(".sblock"));
  $("#dirs").closest(".sblock").id = "dirsBlock";
  $("#cOther").append($("#content"), $("#notesView"), $("#startView"));
  const sv = setView;
  setView = v => {
    sv(v);
    renderConsole();
  };
  $("#q").placeholder = "Rules, NPCs, ships";
  dockDlg = conDock;
  const again = f => {
    const was = window[f] || eval(f);
    return (...a) => {
      const r = was(...a);
      renderConsole();
      return r;
    };
  };
  renderRoster = again("renderRoster");
  renderScene = again("renderScene");
  renderIncoming = again("renderIncoming");
  pools = again("pools");
  showSteps = again("showSteps");
  const al = addLog;
  addLog = (text, sceneId, id, opts) => {
    al(text, sceneId, id, opts);
    if (roll && id && id === roll.logId && roll.dice) (state.conLast = {id, sceneId: sceneId || cur().id, ok: !!roll.ok, mom: roll.mom || 0, text: String(text).slice(0, 300), dice: roll.dice.map(v => [v, v <= (roll.setup || {}).target])}), save(), renderConsole();
  };
  const od = openDlg,
    cd = closeDlg,
    redock = () => {
      cFit();
      renderConsole();
      if ($("#dlg").open) conDock();
    };
  openDlg = (...a) => {
    guideLines = {}; // the last window's numbers never show in the next one
    od(...a);
    cFit();
    redock();
    setTimeout(redock);
  };
  closeDlg = (...a) => {
    cd(...a);
    con.tray = false;
    renderConsole();
  };
  ["input", "change", "click"].forEach(e => $("#dlg").addEventListener(e, () => setTimeout(redock, 30)));
  el.addEventListener("input", ev => {
    if (ev.target.id === "cNote") (cur().notes = ev.target.value), save();
    if (ev.target.id === "cNoteOn" && charById(con.look)) (charById(con.look).notes = ev.target.value), save();
  });
  el.addEventListener("click", conClick);
  // Escape folds the small card first; only then does it leave the page
  window.addEventListener("keydown", ev => ev.key === "Escape" && !$("#cPop").hidden && (ev.stopPropagation(), (con.look = ""), (focusId = ""), renderConsole()), true);
  $("#cols").addEventListener("scroll", () => $("#con").classList.contains("npcp") && cSpy());
  // the reading pane: a guide's buttons work there too, and the middle makes room for it
  $("#detail").addEventListener("click", ev => ev.target.closest("[data-gid],[data-gact],[data-grule],[data-gn]") && conClick(ev));
  new MutationObserver(() => (cRules(), renderConsole())).observe($("#cols"), {childList: true});
  new MutationObserver(() => $("#dbody").querySelectorAll("table").forEach(t => t.dataset.con || ((t.dataset.con = "1"), cCells(t)))).observe($("#dbody"), {childList: true});
  // opening a rule narrows the columns: the one it came from stays in sight
  new MutationObserver(() => {
    cRedock();
    const r = view !== "scene" && $("#detail").classList.contains("open") && document.querySelector("#cols .sel");
    if (r)
      requestAnimationFrame(() => {
        const col = r.closest(".panel"),
          box = r.closest(".pbody");
        $("#cols").scrollLeft += col.getBoundingClientRect().left - $("#cols").getBoundingClientRect().left - 16;
        if (box) box.scrollTop += r.getBoundingClientRect().top - box.getBoundingClientRect().top;
      });
  }).observe($("#detail"), {attributes: true, attributeFilter: ["class"]});
  addEventListener("resize", () => $("#dlg").open && conDock());
  renderConsole();
}
// every button on this screen, and in the guide when it opens above its line
function conClick(ev) {
  const b = ev.target.closest("button");
  if (!b) return;
  const d = b.dataset,
    c = charById(con.look) || charById(cur().acting);
  const menu = b.closest(".cMenu");
  document.querySelectorAll(".cMenu").forEach(m => m.remove());
  $("#cMenuBtn").setAttribute("aria-expanded", "false");
  if (menu) return b._go.click(), renderConsole();
  if (b.id === "cTbl" || b.id === "cMenuBtn") {
    const m = document.createElement("div"),
      add = (t, els, end) => {
        els = els.filter(x => x && !x.hidden);
        if (!els.length) return;
        m.insertAdjacentHTML("beforeend", html`<h4>${t}</h4>`);
        els.forEach(x => {
          const n = document.createElement("button");
          n.type = "button";
          n.textContent = (x.id === "sessClock" ? "Session " + [...x.children].map(y => y.textContent).filter(y => !/^session$/i.test(y)).join(", ") : x.innerText || x.textContent).replace(/(help|dice)(on|off)$/i, "$1: $2").replace(/\s+/g, " ").trim() || x.getAttribute("aria-label");
          n._go = x;
          if (end) n.className = "end";
          m.append(n);
        });
      };
    m.className = "cMenu";
    if (b.id === "cTbl") (m.id = "cTable"), add("This table", [$("#sessClock"), ...document.querySelectorAll("#rail button")].filter((x, i, a) => x && a.indexOf(x) === i && (x.id === "sessClock" || /start here|help|real dice|join|campaign/i.test(x.textContent))));
    else {
      m.id = "cScene";
      add("Other scenes", [...document.querySelectorAll("#sceneTabs button")]);
      const dr = document.createElement("button");
      dr.textContent = "Directives";
      dr.onclick = () => cPane("dirs");
      add("This scene", [dr, $("#alertBtn"), $("#logAll"), $("#addTrack"), $("#groupStress"), ...document.querySelectorAll("#sceneActs button")]);
      const away = [...document.querySelectorAll('#roster .away [data-c="here"]')];
      if (away.length) {
        add("In other scenes", away);
        [...m.querySelectorAll("button")].slice(-away.length).forEach((n, i) => (n.textContent = "Bring " + away[i].closest(".away").querySelector(".cname").textContent + " here"));
      }
      add("Finish", [$("#newScene")], true);
      if (cFace(cur()) !== "talk") {
        const off = document.createElement("button");
        off.textContent = "End the rounds";
        off.onclick = () => ((cur().face = "talk"), (cur().acting = ""), save());
        add("The fight", [$("#nextRound"), off]);
      }
      b.setAttribute("aria-expanded", "true");
    }
    return $("#con").append(m);
  }
  if (d.view && b.closest("#con") && !b.closest("#cOther")) {
    if (d.view === "npcs") (section = "npcs"), (tokens = []), setView("rules"), showSteps(false), render();
    else if (d.view === "rules") (section = section === "npcs" ? "tasks" : section), setView("rules"), render();
    else setView(d.view);
    return renderConsole();
  }
  if (d.log) return logDrawer();
  if (d.pane) return cPane(d.pane);
  if (d.full) return cFull($("#cFull").hidden || focusId !== d.full ? d.full : "");
  if (d.fullx) return cFull("");
  if (d.press) return $(d.press).click(), renderConsole();
  if (d.pool) return spendDlg(d.pool);
  if (d.trait) return traitDlg(d.trait);
  if (d.look) {
    // with an attack open, a name is its target; otherwise it is only a look
    if ($("#dlg").open && $("#kT") && [...$("#kT").options].some(o => o.value === d.look)) {
      $("#kT").value = d.look;
      ["input", "change"].forEach(t => $("#kT").dispatchEvent(new Event(t, {bubbles: true})));
      return renderConsole();
    }
    con.look = con.look === d.look ? "" : d.look;
    focusId = con.look;
    if (!$("#cFull").hidden) return cFull(con.look);
    if (con.look && isShip(charById(con.look))) return cFull(con.look); // a ship's card is its whole card
    return renderConsole();
  }
  if (b.id === "cSay" || d.gclose) return (state.conGuide = !state.conGuide), (con.gid = ""), (con.gn = null), save(), cRedock();
  if (d.towait) return setView("scene"), (con.tray = true), cRedock();
  if (b.id === "cSay" && view !== "scene" && !$("#dlg").open) return cRead(cGuide().g.id), cRedock();
  if (d.nview != null) return (con.notes = d.nview), renderConsole();
  if (d.ngo) {
    const p = cGroupsOf()[+d.ngo],
      box = $("#cols"),
      bar = box.querySelector(".npcBar");
    return (box.scrollTop += p.getBoundingClientRect().top - box.getBoundingClientRect().top - (bar ? bar.offsetHeight : 0)), cSpy();
  }
  if (d.tray) return (con.tray = true), cRedock();
  if (d.gpage) return cRead(d.gpage), cRedock();
  if (d.gid === "*") return cRead("*"), cRedock();
  if (d.gid != null) return (con.gid = d.gid), (con.gn = null), (state.conGuide = true), save(), $("#detail").classList.contains("open") && (d.gid ? cRead(d.gid) : closeDetail()), cRedock();
  if (d.grule) return openDetail(d.grule), cRedock();
  if (d.gpg) return openPage("core", +d.gpg);
  if (d.gn != null) {
    con.gn = +d.gn;
    if (cGuide().g.id === "scene-flow") (cur().gstep = con.gn), save();
    return cRedock();
  }
  if (d.gact != null) return ((b.closest("#detail") && con.read ? guideOf(con.read) : cGuide().g).steps[+d.gact].act[1]()), cRedock();
  if (d.flat) return (state.flatNotes = !cFlat()), save(), renderConsole();
  if (d.start) return (cur().face = cHere().some(x => isShip(x) && x.side === "gm") ? "ships" : "fight"), save(), renderConsole();
  if (d.stn) return (con.stn = d.stn), renderConsole();
  if (d.fire) return fireDlg(cHere().find(x => isShip(x) && x.side !== "gm"));
  if (d.dy) return aidDlg(charById(d.dy));
  if (d.add) return $("#addChar").click();
  if (b.id === "cNext") {
    const s = cStep();
    if ($("#dlg").open) return s.main && s.main.click(), setTimeout(renderConsole, 60);
    if (b.textContent.startsWith("Start round")) return $("#nextRound").click();
    if (b.textContent === "Attack") return attackDlg(charById(cur().acting));
    return callRoll(c && isCrew(c) ? c : cHere().find(isCrew));
  }
  if (b.id === "cBack") return $("#dlgCancel").click();
  if (b.id === "cAlso") return cStep().also.click(), setTimeout(renderConsole, 60);
  // a talent opens beside the work; one with a choice still to make opens the board's own window for it
  if (d.talent && c) {
    const x = list(c.special)[+d.talent];
    if (!x) return;
    if (!TALENT_CHOICE[talChoiceKey(x.name)]) return showDrawer(x.name, html`<p class="meta">${c.name}</p>${abilityHtml(x, c, true)}`, ""), cRedock();
    (focusId = c.id), renderRoster();
    const q = $('#focus [data-c="ab' + d.talent + '"]');
    return q && q.click(), renderConsole();
  }
  if (d.num) {
    if (!$("#dlg").open && c) openRoll(c);
    const s = ATTR.includes(d.num) ? $("#rAttr") || $("#cAttr") : $("#rDept") || $("#cDept");
    if (s) (s.value = d.num), ["input", "change"].forEach(t => s.dispatchEvent(new Event(t, {bubbles: true})));
    return setTimeout(renderConsole, 30);
  }
  if (c && d.do) {
    const k = d.do;
    if (k === "ask") callRoll(c);
    else if (k === "roll") openRoll(c);
    else if (k === "attack") attackDlg(c);
    else if (k === "request") socialDlg(c);
    else if (k === "hit") hitDlg(c);
    else if (k === "value") (isCrew(c) ? valueDlg : npcValueDlg)(c);
    else if (k === "veil") (c.hidden = !c.hidden), save(), renderRoster();
    else if (k === "give") focusOn(c.id);
    else if (k === "done") focusOn(c.id), $("#focus .fDone") && $("#focus .fDone").click(), (con.look = ""); // the board's own button: it counts ships' turns and offers to keep the initiative
    else if (k === "s+" || k === "s-") (c.stress = clamp(c.stress + (k === "s+" ? 1 : -1), 0, c.stressMax)), save(), renderRoster();
    return renderConsole();
  }
}
if (!document.body.classList.contains("player")) conStart();
