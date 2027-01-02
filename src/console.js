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
    w = [isShip(c) ? (c.shieldsDown ? "Shields down" : "Shields") : usesStress(c) ? "Stress" : "", br ? br + (br === 1 ? " breach" : " breaches") : "", inj ? "injured" : "", isShip(c) && fight && c.side === "gm" ? c.scale - (c.turns || 0) + " turns left" : "", c.hidden ? "hidden" : ""];
  if (!isCrew(c) && !isShip(c)) w.unshift(c.kind === "minor" ? "Minor" : c.kind === "notable" ? "Notable" : "Major");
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
        : html`<small>${turn ? "Has the turn" : line + (acted && !cls ? ". Acted" : "")}</small>`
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
const cWeapons = c => list(c.attacks).map(w => w.name + " (" + [w.type, (w.injury || "") + " " + (w.severity || ""), w.qualities].map(x => String(x || "").trim()).filter(Boolean).join(", ") + ")").join("; ");
function cCard(c, wide, slim) {
  const fight = cFace(cur()) !== "talk",
    turn = cur().acting === c.id,
    ph = isCrew(c) && list(state.conPhones).includes(c.id),
    tracks = html`${usesStress(c) ? html`<div class="cTrack">Stress <b>${String(c.stress)}</b><button type="button" data-do="s-" aria-label="Less Stress">−</button><button type="button" data-do="s+" aria-label="More Stress">+</button></div>` : ""}${isCrew(c) && holdsDet(c) ? html`<div class="cTrack">Determination <b>${String(c.det)}</b></div>` : ""}${!isCrew(c) && c.pthreatMax ? html`<div class="cTrack">Personal Threat <b>${String(c.pthreat)}</b></div>` : ""}`;
  return html`<section class="cCard${wide ? " wide" : ""}" aria-label="${c.name}">
    <div class="cName"><span>${c.name}</span>${isCrew(c) && !ph && !slim ? html`<span class="cNoPh">No phone</span>` : ""}<span class="r">${
      slim ? (($("#rAttr") || $("#cAttr")) ? html`<span class="cHint">${cPicks().length > 1 ? html`Target <b>${String((c.attributes[cPicks()[0]] || 0) + (c.departments[cPicks()[1]] || 0))}</b>` : "Tap an attribute and a department"}</span>` : "") : fight && canAct(c) ? (turn ? html`<button type="button" data-do="done" style="background:var(--org);border-radius:0 19px 19px 0">Turn done</button>` : html`<button type="button" data-do="give" style="background:var(--tan);border-radius:0 19px 19px 0">Give the turn</button>`) : ""
    }</span></div>
    ${slim ? "" : html`<div class="cSubL"><span>${[isCrew(c) ? [speciesName(c), c.role].filter(Boolean).join(", ") : cState(c)[1], c.protection ? "Protection " + c.protection : ""].filter(Boolean).join(". ")}</span>${tracks}</div>`}
    <div class="cNums">${cNum(c.attributes, ATTR)}${cNum(c.departments, DEPT)}</div>
    ${
      slim
        ? ""
        : html`${!isCrew(c) && !fight ? html`<label class="sr" for="cNoteOn">Notes on ${c.name}</label><textarea id="cNoteOn" rows="2" placeholder="What they want, and what they hide" style="background:#14100D;border:0;border-left:4px solid var(--rose);color:#F3EDE4;font:15.5px/1.4 var(--k-font-body);padding:6px 10px;resize:none;width:100%">${c.notes || ""}</textarea>` : ""}
      <dl class="cFacts">${list(c.injuries).length ? html`<dt>Injuries</dt><dd class="warn">${c.injuries.map(j => j.name).join(", ")}</dd>` : ""}
      ${list(c.focuses).length ? html`<dt>Focuses</dt><dd>${c.focuses.join(", ")}</dd>` : ""}${list(c.values).length ? html`<dt>Values</dt><dd>${c.values.join(". ")}</dd>` : ""}${fight && list(c.attacks).length ? html`<dt>Weapons</dt><dd>${cWeapons(c)}</dd>` : ""}</dl>
      <div class="cActs">${
        isCrew(c)
          ? html`<button type="button" class="phone" data-do="ask">Ask to roll</button><button type="button" data-do="attack">Attack</button><button type="button" data-do="request">Request</button><button type="button" data-do="hit">Take a hit</button><button type="button" data-do="value">Value</button><button type="button" data-do="more">More</button>`
          : html`<button type="button" data-do="attack">Attack</button><button type="button" data-do="roll">Roll</button><button type="button" data-do="request">Request</button><button type="button" data-do="hit">Take a hit</button><button type="button" data-do="veil">${c.hidden ? "Show to players" : "Hide"}</button><button type="button" data-do="more">More</button>`
      }</div>`
    }</section>`;
}
function cShipCol(c, foe) {
  return html`<section class="cShip${foe ? " foe" : ""}"><h3><span>${c.name}</span><small>Scale ${String(c.scale)}, Resistance ${String(c.resistance || 0)}</small></h3>
    <div class="cShd"><b>${c.shieldsDown ? "–" : String(c.shields)}</b><span>${raw(c.shieldsDown ? "shields<br>down" : "of " + c.shieldsMax + "<br>shields")}</span>${cSeg(c.shieldsDown ? 0 : c.shields, c.shieldsMax, 18)}</div>
    <div class="cSys">${SYS.map(k => {
      const b = (c.breaches || {})[k] || 0;
      return html`<div class="${b ? "hit" : ""}">${cap(k)}${b ? html`: ${String(b)} ${b === 1 ? "breach" : "breaches"}` : ""}<b>${String((c.systems || {})[k] || 0)}</b></div>`;
    })}</div></section>`;
}
const C_STN = ["Command", "Helm", "Operations", "Sensors", "Tactical"];
function cShipFace(us, them) {
  const seats = us.seats || {},
    st = C_STN.includes(con.stn) ? con.stn : "Sensors",
    who = charById(seats[st]),
    acts = STATION_ACTS.filter(a => a.st === st && !a.rare && !a.held && (!a.show || a.show(us)) && !a.go);
  return html`<section class="cCard wide"><div class="cShips">${cShipCol(us)}${them ? cShipCol(them, true) : ""}</div>
    <div class="cStn" role="group" aria-label="Stations">${C_STN.map(s => {
      const p = charById(seats[s]);
      return html`<button type="button" data-stn="${s}" class="${s === st ? "on" : ""}${p && p.acted ? " acted" : ""}">${s}<small>${p ? cShort(p) + (p.acted ? ", acted" : "") : "Nobody"}</small></button>`;
    })}</div>
    <div class="cSt2">${st === "Tactical" ? html`<div><p>Fire<small>Control + Security, with the ship's Weapons + Security</small></p>${who ? html`<button type="button" data-fire="1">To ${who.name.split(" ")[0]}'s phone</button>` : ""}<button type="button" data-fire="1">Fire</button></div>` : ""}${acts.slice(0, 6).map(
      a => html`<div><p>${a.n}<small>${a.roll ? cap(a.roll[0]) + " + " + cap(a.roll[1]) + ", Difficulty " + a.diff(us) : "No roll"}</small></p>${a.roll && who ? html`<button type="button" data-sact2="${a.k}">To ${who.name.split(" ")[0]}'s phone</button>` : ""}<button type="button" class="h" data-sact2="${a.k}">${a.roll ? "Roll here" : "Do it"}</button></div>`
    )}</div></section>`;
}
// ---- the guide (the step by step sheets, sheetdata.js) follows what is happening: which sheet, which step, and who it is about
function cGuideNow() {
  const sc = cur(),
    here = cHere(),
    d = $("#dlg").open,
    f = cFace(sc),
    nm = id => (charById(id) || {}).name || "",
    act = (id, a) => Math.max(0, sheetSteps(SHEETS.find(x => x.id === id)).findIndex(s => s.act === a));
  if (d && $("#kA")) return {id: "hit", n: $("#kO") && $("#kO").checked ? 1 : 0, live: nm($("#kA").value) + " attacks" + ($("#kT").value ? " " + nm($("#kT").value) : "") + "."};
  if (d && $("#hSev")) return {id: "hit", n: act("hit", "hit")};
  if (d && $("#aidW")) return {id: "hit", n: act("hit", "revive")};
  if (d && dlg.so) return {id: "social", n: {set: 1, ask: 3, resist: 4, out: 6}[dlg.so.step] || 0};
  if (d && $("#fW")) return {id: "ship", n: act("ship", "fire")};
  if (d && $("#sdDmg")) return {id: "ship", n: act("ship", "shipdmg")};
  if (d && roll && $("#rForm")) return roll.attack ? {id: "hit", n: roll.applied ? 2 : 1} : roll.ship ? {id: "ship", n: roll.applied ? 3 : 2} : {id: "task", n: roll.applied ? 5 : cPicks().length > 1 ? 1 : 0};
  if (d && $("#cAttr")) return {id: "task", n: cPicks().length > 1 ? 1 : 0};
  if (d && $("#endNoRest")) return {id: "end", n: here.some(isDying) ? 0 : 1};
  const dy = here.find(c => cOurs(c) && isDying(c));
  if (dy && turnOf(sc) !== "gm") return {id: "hit", n: act("hit", "revive"), live: dy.name + " is dying."};
  if (f === "talk") return null;
  const left = here.filter(c => canAct(c) && !c.acted),
    a = charById(sc.acting),
    id = f === "ships" ? "ship" : "round";
  if (!left.length) return {id, n: sheetSteps(SHEETS.find(x => x.id === id)).length - 1};
  if (f === "ships") return {id, n: 1, live: a ? a.name + " has the turn." : ""};
  const some = here.some(c => c.acted);
  return a ? {id, n: 1, live: a.name + " has the turn."} : some ? {id, n: act("round", "next") - 2, live: turnOf(sc) === "gm" ? "You choose who goes next." : "The crew choose who goes next."} : {id, n: 0};
}
function cGuideHtml(big) {
  const auto = cGuideNow(),
    g = con.gid ? {id: con.gid, n: 0} : auto,
    s = g && SHEETS.find(x => x.id === g.id),
    links = html`${con.gid && auto ? html`<button type="button" data-gid="">Back to now</button>` : s ? html`<button type="button" data-gid="*">All guides</button>` : ""}`,
    tabs = big ? html`<div class="cGTop">${links}<button type="button" data-big="1">Close</button></div>` : html`<div class="cHd"><b class="sr">Guide</b><span>${links}</span><button type="button" data-tab="notes">Back to notes</button></div>`;
  if (!s || con.gid === "*")
    return html`<div class="cGuide talkG">${tabs}<div class="cG"><h3>What is happening?</h3><div class="cPicks">${SHEETS.map(x => html`<button type="button" data-gid="${x.id}">${x.title}</button>`)}</div></div></div>`;
  const steps = sheetSteps(s),
    at = clamp(con.gn != null && con.gk === g.id + g.n ? con.gn : g.n, 0, steps.length - 1),
    st = steps[at],
    nx = steps[at + 1];
  con.gk = g.id + g.n;
  return html`<div class="cGuide">${tabs}<div class="cG"><h3>${s.title}</h3><div class="cSteps" role="group" aria-label="Steps">${steps.map((_, i) => html`<button type="button" data-gn="${String(i)}" class="${i === at ? "on" : i < at ? "was" : ""}"${i === at ? raw(' aria-current="step"') : ""}>${String(i + 1)}</button>`)}</div>
    ${g.live && at === g.n ? html`<p class="live">${g.live}</p>` : ""}<p class="now">${st.t}</p>${st.note ? html`<p class="note">${st.note}</p>` : ""}
    <div class="do">${st.act && ACTS[st.act] && !$("#dlg").open ? html`<button type="button" data-gact="${st.act}">${ACTS[st.act][0]}</button>` : ""}<button type="button" class="pg" data-gpg="${String(s.page)}">${s.pages}</button></div>
    ${nx ? html`<p class="then"><b>Then</b>${nx.t}</p>` : ""}</div></div>`;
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
  $("#cTitle").textContent = sc.name || "Name this scene";
  $("#cTraits").innerHTML = html`${list(sc.traits).map(x => html`<button type="button" data-trait="${x.id}">${x.name}${x.potency > 1 ? html`<b>${String(x.potency)}</b>` : ""}</button>`)}<button type="button" data-addtrait="1">${list(sc.traits).length ? "Add" : "Add a trait"}</button>`;
  $("#cUndo").disabled = $("#undoBtn").disabled;
  const head = (el, up, a, b) => ((el.className = "cHead" + (up ? " up" : "")), (el.innerHTML = html`<span>${a}</span><small>${b}</small>`));
  const ready = x => x.filter(c => canAct(c) && !c.acted).length;
  head($("#cUs .cHead"), t === "crew", t === "crew" ? "Crew's turn" : "The crew", fight ? ready(us) + " still to act" : "");
  head($("#cThem .cHead"), t === "gm", t === "gm" ? "Your turn" : fight ? "The other side" : "Also here", fight ? ready(them) + " still to act" : "");
  const order = a => [...a.filter(c => !isShip(c)), ...a.filter(isShip)];
  $("#cUs .cList").innerHTML = html`${cGroups(order(us)).map(g => cWho(g, fight))}`;
  $("#cThem .cList").innerHTML = html`${cGroups(face === "ships" ? [...them.filter(isShip), ...them.filter(c => !isShip(c))] : order(them)).map(g => cWho(g, fight))}`;
  $("#cNow").innerHTML = html`<span id="cAlert">Red alert</span>${fight ? html`<span>Round ${String(sc.round || 1)}</span>` : html`<button type="button" data-start="1">Start round 1</button>`}`;
  $("#cStage").hidden = view !== "scene" && !d;
  $("#cOther").hidden = view === "scene" || d;
  const c = charById(con.look),
    look = c && c.sceneId === sc.id ? c : null,
    inDlg = d && charById(($("#rWho") || $("#kA") || {}).value), // the card is whoever rolls or attacks
    actor = inDlg || (fight ? look || charById(sc.acting) : look),
    guide = state.conTab === "guide",
    notes = guide ? cGuideHtml() : html`<div class="cNotes${state.flatNotes ? " flat" : ""}"><div class="cHd">Notes<span><button type="button" data-flat="1">${state.flatNotes ? "Wrap lines" : "Line up tables"}</button><button type="button" data-view="notes">All notes</button></span></div><label class="sr" for="cNote">Notes for this scene</label><textarea id="cNote" placeholder="Clues, names, what happened here">${sc.notes || ""}</textarea></div>`,
    keep = document.activeElement && document.activeElement.id === "cNote";
  if (!keep)
    $("#cStage").innerHTML = d
      ? html`<div class="cCol">${actor && !isShip(actor) ? cCard(actor, true, true) : ""}</div>`
      : face === "ships" && ship && (!look || isShip(look))
        ? cShipFace(ship, foe)
        : html`${notes}${actor && !isShip(actor) ? cCard(actor) : ""}`;
  // what came in
  const items = incomingItems().filter(x => x.need),
    dying = us.filter(isDying).map(x => ({type: "Dying", title: cShort(x) + " is dying", text: "They need First Aid before the scene ends.", dy: x.id, btns: []})),
    cards = dying.concat(items);
  $("#cIn").innerHTML = cards.length
    ? html`${cards.slice(0, 2).map(
        x => html`<article class="cItem${x.dy ? " dying" : ""}"><h4>${x.title}</h4><p>${x.text || ""}</p><div>${x.dy ? html`<button type="button" data-dy="${x.dy}">First Aid</button>` : x.btns.map(([l, k, v, id]) => html`<button type="button" data-${raw(k)}="${v}" data-id="${id}">${l}</button>`)}</div></article>`
      )}${cards.length > 2 ? html`<button type="button" class="cMore" data-more="1"><b>+${String(cards.length - 2)}</b>more</button>` : ""}`
    : html`<p class="cNone">Nothing waiting for you.</p>`;
  const L = state.conLast;
  $("#cLast").innerHTML = L
    ? html`<b class="${L.ok ? "" : "no"}">${L.ok ? "Success" + (L.mom ? " +" + L.mom : "") : "Failure"}</b><p>${L.text}</p><div class="dice">${list(L.dice).map(x => html`<i class="${x[1] ? "ok" : ""}">${String(x[0])}</i>`)}</div>`
    : html`<b style="font-size:22px;color:#A89A8E">No rolls yet</b>`;
  // the foot: the guide's line, then the button for it
  const gn = cGuideNow() || (con.gid && con.gid !== "*" ? {id: con.gid, n: con.gn || 0} : null),
    gs = gn && SHEETS.find(x => x.id === gn.id),
    gst = gs && sheetSteps(gs);
  $("#cSay").innerHTML = gs
    ? html`<i>Step<b>${String(Math.min(gn.n + 1, gst.length))} of ${String(gst.length)}</b></i><span>${gst[Math.min(gn.n, gst.length - 1)].t}</span>`
    : html`<i><b>Guide</b></i><span>What is happening? Pick a task, a request, a fight or another guide.</span>`;
  $("#cSay").setAttribute("aria-expanded", String(!!(con.big || (guide && $(".cGuide")))));
  if (con.big) {
    let p = $("#cGuideBig");
    if (!p) (p = document.createElement("aside")), (p.id = "cGuideBig"), p.setAttribute("aria-label", "Guide"), document.body.append(p), p.addEventListener("click", conClick);
    p.innerHTML = cGuideHtml(true);
  } else if ($("#cGuideBig")) $("#cGuideBig").remove();
  const s = cStep(),
    nx = $("#cNext"),
    waiting = fight && !here.some(x => canAct(x) && !x.acted);
  $("#cBack").hidden = !d;
  $("#cBack").textContent = d ? $("#dlgCancel").textContent : "";
  $("#cAlso").hidden = !(d && s.also);
  if (s.also) $("#cAlso").textContent = s.also.textContent;
  const foeUp = charById(sc.acting) && !cOurs(charById(sc.acting)) && !isShip(charById(sc.acting));
  nx.disabled = !(s.main && !s.main.disabled) && !(!d && (waiting || !fight || foeUp));
  nx.textContent = d ? (s.main ? s.main.textContent : "Choose above") : waiting ? "Start round " + ((sc.round || 1) + 1) : !fight ? "Ask for a roll" : t === "crew" && !sc.acting ? "The crew choose who goes" : foeUp ? "Attack" : sc.acting ? "Waiting for " + (charById(sc.acting) || {}).name : "Choose who goes: tap a name";
  document.querySelectorAll("#cFoot .nav2[data-view]").forEach(b => b.setAttribute("aria-current", (view === "rules" && section === "npcs" ? "npcs" : view) === b.dataset.view ? "page" : "false"));
  con.busy = false;
}
// a window sits in the stage, under the person's numbers
function conDock() {
  const m = $("#cMid").getBoundingClientRect(),
    h = $("#cStage .cCard"),
    top = h ? h.getBoundingClientRect().top + 92 : m.top + 34;
  Object.assign($("#dlg").style, {left: m.left + "px", top: top + "px", width: m.width + "px", height: m.bottom - top + "px"});
}
function conStart() {
  document.body.classList.add("con");
  const el = document.createElement("div");
  el.id = "con";
  el.innerHTML = html`<header id="cTop"><div id="cTL"><div id="cShipCap"></div><button type="button" id="cMenuBtn" aria-expanded="false">This scene</button></div>
    <div id="cTC"><div id="cR1"><div class="cPool thr"><button type="button" data-pool="t">Threat</button><b id="cThr"></b><button type="button" class="stp" data-press="#tDown" aria-label="Spend 1 Threat">−</button><button type="button" class="stp" data-press="#tUp" aria-label="Add 1 Threat">+</button></div>
    <div class="cPool"><button type="button" data-pool="m">Momentum</button><b id="cMom"></b><span class="of">of 6</span><button type="button" class="stp" data-press="#mDown" aria-label="Spend 1 Momentum">−</button><button type="button" class="stp" data-press="#mUp" aria-label="Add 1 Momentum">+</button></div><div id="cTitle"></div></div>
    <div id="cR2"><div id="cTraits"></div><span id="cQ"></span><button type="button" id="cUndo" data-press="#undoBtn">Undo</button></div></div></header>
    <div id="cBars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <nav class="cSide" id="cUs" aria-label="The crew"><div class="cHead"></div><div class="cList"></div><div class="cFill"><button type="button" data-add="1">Bring someone in</button></div></nav>
    <main id="cMid"><div id="cBand"><i></i><i></i><div id="cNow"></div></div><div id="cStage"></div><div id="cOther" hidden></div></main>
    <nav class="cSide" id="cThem" aria-label="Everyone else"><div class="cHead"></div><div class="cList"></div><div class="cFill"><button type="button" data-add="1">Add an NPC</button></div></nav>
    <section id="cTray" aria-label="What came in"><div id="cLast"></div><div id="cIn"></div></section>
    <footer id="cFoot"><button type="button" class="nav2" data-view="scene">Scene</button><button type="button" class="nav2" data-view="rules">Rules</button><button type="button" class="nav2" data-view="npcs">NPCs</button><button type="button" class="nav2" data-view="notes">Notes</button><button type="button" class="nav2 tb" id="cTbl">Table</button>
    <button type="button" id="cSay" aria-expanded="false"></button><button type="button" id="cBack" hidden></button><button type="button" id="cAlso" hidden></button><button type="button" id="cNext"></button></footer>`;
  document.body.prepend(el);
  $("#cQ").replaceWith($("#q"));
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
  const od = openDlg,
    cd = closeDlg,
    redock = () => {
      renderConsole();
      if ($("#dlg").open) conDock();
    };
  openDlg = (...a) => {
    od(...a);
    redock();
    setTimeout(redock);
  };
  closeDlg = (...a) => {
    cd(...a);
    renderConsole();
  };
  ["input", "change", "click"].forEach(e => $("#dlg").addEventListener(e, () => setTimeout(redock, 30)));
  el.addEventListener("input", ev => {
    if (ev.target.id === "cNote") (cur().notes = ev.target.value), save();
    if (ev.target.id === "cNoteOn" && charById(con.look)) (charById(con.look).notes = ev.target.value), save();
  });
  el.addEventListener("click", conClick);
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
          n.textContent = (x.id === "sessClock" ? "Session clock" : x.innerText || x.textContent).replace(/(help|dice)(on|off)$/i, "$1: $2").replace(/\s+/g, " ").trim() || x.getAttribute("aria-label");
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
      add("This scene", [$("#alertBtn"), $("#addTrack"), $("#groupStress"), ...document.querySelectorAll("#sceneActs button")]);
      add("Finish", [$("#newScene")], true);
      if (cFace(cur()) !== "talk") {
        const off = document.createElement("button");
        off.textContent = "End the rounds";
        off.onclick = () => ((cur().face = "talk"), (cur().acting = ""), save());
        add("The fight", [off]);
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
    return renderConsole();
  }
  // the guide opens in the place of the notes; with a window open, or ships on the stage, it opens above its line
  if (b.id === "cSay" || d.big) {
    con.gid = "";
    if (con.big || d.big || $("#dlg").open || cFace(cur()) === "ships") con.big = !con.big;
    else (state.conTab = state.conTab === "guide" ? "notes" : "guide"), save();
    return renderConsole();
  }
  if (d.tab) return (state.conTab = d.tab), save(), renderConsole(), $("#dlg").open && conDock();
  if (d.gid != null) return (con.gid = d.gid), (con.gn = null), renderConsole();
  if (d.gn != null) return (con.gn = +d.gn), renderConsole();
  if (d.gpg) return openPage("core", +d.gpg);
  if (d.gact) return runAct(d.gact);
  if (d.flat) return (state.flatNotes = !state.flatNotes), save(), renderConsole();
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
    else if (k === "more") openSheet(c);
    else if (k === "give") focusOn(c.id);
    else if (k === "done") turnDone(c), (c.acted = true), (cur().acting = ""), (con.look = ""), save(), renderRoster();
    else if (k === "s+" || k === "s-") (c.stress = clamp(c.stress + (k === "s+" ? 1 : -1), 0, c.stressMax)), save(), renderRoster();
    return renderConsole();
  }
}
if (!document.body.classList.contains("player")) conStart();
