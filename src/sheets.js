// ---- Step by step: the sheets' buttons, pinning and practice. Their text is in sheetdata.js. Each sheet runs one
// situation in the order it happens; a step's button does that step in the app. "Practise" opens a throwaway scene with a
// test character and a Klingon Warrior; finishing removes it and puts Momentum and Threat back.
const ACTS = {
  call: ["Ask to roll", "Who should roll?", c => isCrew(c) && c.kind === "pc", c => callRoll(c)],
  roll: ["Roll", "Who rolls?", c => !isShip(c), c => openRoll(c)],
  attack: ["Attack", "Who attacks?", c => !isShip(c), c => attackDlg(c)],
  hit: ["Take a hit", "Who is hit?", c => !isShip(c) && !c.defeated, c => hitDlg(c)],
  revive: ["Revive", "Who is revived?", c => c.defeated && !isShip(c), c => reviveChar(c)],
  next: ["Next round", "", null, () => $("#nextRound").click()],
  track: ["Add a track", "", null, () => editTrack(null)],
  tracks: ["Show the tracks", "", null, () => setView("scene")],
  endscene: ["End scene", "", null, () => endSceneDlg()],
  endmission: ["End mission", "", null, () => endMissionDlg()],
  trait: [
    "Add a trait",
    "",
    null,
    () => {
      setView("scene");
      if ($("#traitIn")) $("#traitIn").focus();
    }
  ],
  threat: ["Threat panel", "", null, () => spendDlg("t")],
  // the mission's title, kept until the end-of-mission walk finishes (develop.js reads and clears state.missionTitle)
  mtitle: [
    "Name the mission",
    "",
    null,
    () =>
      openDlg(
        "Name the mission",
        html`<label for="mtIn">Mission title</label><input id="mtIn" type="text" maxlength="80" value="${state.missionTitle}" placeholder="The Celestial Algorithm">`,
        "Save",
        () => {
          state.missionTitle = String($("#mtIn").value || "").trim().slice(0, 80);
          if (state.missionTitle) addLog("New mission: " + state.missionTitle + ".", cur().id);
          save();
        }
      )
  ],
  mom0: [
    "Momentum to 0",
    "",
    null,
    () => {
      state.momentum = 0;
      addLog("New mission: Momentum 0.", cur().id);
      save();
      pools();
    }
  ],
  det1: [
    "Determination to 1",
    "",
    null,
    () => {
      const pcs = state.chars.filter(c => c.kind === "pc" && !c.practice);
      pcs.forEach(c => (c.det = 1));
      addLog("New mission: Determination 1 for " + (pcs.map(c => c.name).join(", ") || "nobody yet") + ".", cur().id);
      save();
      renderRoster();
    }
  ],
  dirs: [
    "Add a Directive",
    "",
    null,
    () => {
      setView("scene");
      if ($("#dirIn")) $("#dirIn").focus();
    }
  ],
  crew: [
    "Start Crew Support again",
    "",
    null,
    () => {
      const cs = crewSupport();
      cs.used = 0;
      cs.deptUsed = {};
      addLog("New adventure: Crew Support reset.", cur().id);
      save();
    }
  ],
  values: ["Values", "Whose values?", c => c.kind === "pc", c => valueDlg(c)],
  fire: ["Fire", "Which ship fires?", c => isShip(c) && !c.defeated, c => fireDlg(c)],
  shipdmg: ["Take damage", "Which ship is hit?", c => isShip(c), c => damageDlg(c)],
  stations: ["Stations", "Which ship?", c => isShip(c) && !c.defeated, c => stationsDlg(c)],
  request: ["Make a request", "Who asks?", c => !c.defeated && !isShip(c), c => socialDlg(c)],
  stress: ["Resist with Stress", "Who resists?", c => !c.defeated && (usesStress(c) || usesThreat(c)), c => resistDlg(c)]
};
// resisting a request after losing the opposed task (Core pp. 280 to 282): the severity is the asker's successes, +1 for each
// 2 Momentum they spend, +1 for each lie that worked and each piece of evidence accepted (rules.js socialSeverity). A
// character marks it as Stress; a Notable or Major NPC spends that much Threat instead, a Notable once a scene (p. 278).
function resistDlg(c) {
  dlg.resist = c.id;
  openDlg(
    c.name + " resists",
    html`<div class="two"><span>${field("rsS", "The asker's successes", 2, 0, 9)}</span><span>${field("rsM", "Momentum the asker spends on it", 0, 0, 12)}</span></div>
      <div class="two"><span>${field("rsL", "Lies that worked", 0, 0, 9)}</span><span>${field("rsE", "Evidence they accepted", 0, 0, 9)}</span></div>
      <p class="out" id="rsOut"></p><div class="trkBtns" id="rsBtns"></div><p class="hint">Each lie and each piece of evidence also made the roll 1 harder to resist (set it under "In their favour" in the opposed roll). Each lie widens the liar's complication range by 1: set it in their roll.</p><p class="cite">Rules: Core pp. 278 and 280 to 282.</p>`,
    null,
    null,
    resistInput
  );
  $("#dlgCancel").textContent = "Close";
  resistInput();
}
function resistInput() {
  const c = charById(dlg.resist);
  if (!c) return;
  const sev = socialSeverity({succ: num("rsS", 0), mom: num("rsM", 0), lies: num("rsL", 0), evidence: num("rsE", 0)}),
    give = '<button type="button" class="btn" data-rs="give">Gives in</button>';
  let o = "",
    why = "";
  if (isCrew(c)) {
    const r = resistStress(c, sev);
    if (r.ok) o = html`<button type="button" class="btn pri" data-rs="stress">Resists: mark ${String(r.n)} Stress${r.comp ? ", fill the track and take a complication" : ""}</button>`;
    else why = " " + c.name + " can't resist with Stress: " + r.why + ".";
  } else {
    const pay = npcSpend(c, sev, state.threat, !!c.ally);
    if (c.kind === "notable" && c.avoided) why = " " + c.name + " has already avoided a consequence this scene.";
    else if (!pay.ok) why = " Not enough Threat for " + c.name + " to resist.";
    else o = html`<button type="button" class="btn pri" data-rs="threat">Resists: ${c.ally ? "Personal Threat " + pay.personal + ", add " + pay.add + " Threat" : "spend " + sev + " Threat (" + pay.personal + " Personal, " + pay.pool + " from the pool)"}</button>`;
  }
  $("#rsOut").textContent = "Severity " + sev + "." + why;
  $("#rsBtns").innerHTML = o + give;
}
onDlg("rs", b => {
  const c = charById(dlg.resist);
  if (!c) return;
  const sev = socialSeverity({succ: num("rsS", 0), mom: num("rsM", 0), lies: num("rsL", 0), evidence: num("rsE", 0)}),
    a = b.dataset.rs;
  if (a === "give") addLog(c.name + " gives in to the request.", c.sceneId);
  else if (a === "stress") {
    const r = resistStress(c, sev);
    if (!r.ok) return;
    c.stress = r.stress;
    if (r.fws) c.fws = c.sceneId; // Familiar with Suffering, used for this scene (rules.js stressTaken)
    if (r.comp) cur().note = c.name + " filled the Stress track resisting: give them a complication.";
    addLog(c.name + " resists the request: " + r.n + " Stress" + (r.fws ? " (Familiar with Suffering)" : "") + (r.comp ? ", the track is full and a complication follows" : "") + " (Core p. 280).", c.sceneId);
  } else if (a === "threat") {
    const pay = npcSpend(c, sev, state.threat, !!c.ally);
    if (!pay.ok) return;
    c.pthreat -= pay.personal;
    state.threat = Math.max(0, state.threat - pay.pool) + pay.add;
    c.avoided = true;
    threatSpent(pay.personal + pay.pool); // The Will of the Prophets (play.js)
    addLog(c.name + " resists the request: " + sev + " Threat (Core pp. 278 and 280).", c.sceneId);
  }
  closeDlg();
  save();
  pools();
  renderRoster();
});
let sheetOn = "hit",
  pracStep = {};
const stepsBox = document.createElement("div");
stepsBox.id = "stepsView";
stepsBox.hidden = true;
$("#cols").before(stepsBox);
const practising = () => !!(state.practice && state.scenes.some(s => s.id === state.practice.sceneId));
const inPractice = () => practising() && cur().id === state.practice.sceneId;
function reviveChar(c) {
  c.defeated = false;
  c.injuries = c.injuries.filter(j => j.type !== "Stun");
  addLog(c.name + " was revived.", c.sceneId);
  save();
  renderRoster();
}
function renderSheets() {
  const s = SHEETS.find(x => x.id === sheetOn) || SHEETS[0],
    prac = inPractice() && state.practice.sheet === s.id,
    at = prac ? pracStep[s.id] || 0 : -1,
    tick = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2"></path></svg>',
    old = stepsBox.querySelector(".sheetBody"),
    keep = old && stepsBox.dataset.on === s.id ? old.scrollTop : 0;
  stepsBox.dataset.on = s.id;
  stepsBox.innerHTML = html`<nav class="sheetList" aria-label="Cheat sheets">${SHEETS.map(
    x =>
      html`<button type="button" class="sheetBtn" data-sheet="${x.id}" aria-current="${String(x.id === s.id)}"><b>${x.title}</b><span>${
        inPractice() && state.practice.sheet === x.id ? "Practising, step " + ((pracStep[x.id] || 0) + 1) + " of " + x.steps.length : x.steps.length + " steps, " + x.pages
      }</span></button>`
  )}</nav><section class="sheet" aria-labelledby="sheetHead"><h2 class="fbar f-coral" id="sheetHead">${s.title}</h2>${
    prac
      ? html`<div class="pracBar"><p>Practice scene: a test character and a Klingon Warrior. Your real scene isn't touched, and Momentum and Threat go back when you finish.</p><button type="button" class="btn pri" data-prac="end">Finish practice</button></div>`
      : html`<div class="sheetTools">${
          s.noPractice
            ? ""
            : practising()
              ? html`<button type="button" class="btn" data-prac="go">Back to the practice scene</button>`
              : html`<button type="button" class="btn pri" data-prac="start">Practise with a test character</button>`
        }<button type="button" class="btn" data-pin="${s.id}"${state.pin && state.pin.sheet === s.id ? " disabled" : ""}>${state.pin && state.pin.sheet === s.id ? "Pinned beside the scene" : "Pin beside the scene"}</button><button type="button" class="btn" data-pg="${String(s.page)}">Open the rulebook, ${s.pages}</button></div>`
  }<div class="sheetBody"><ol class="steps">${s.steps.map((st, i) => {
    const done = prac && i < at,
      now = prac && i === at,
      a = st.act && ACTS[st.act];
    return html`<li class="${done ? "done" : now ? "now" : ""}"${now ? raw(' aria-current="step"') : ""}><span class="num" aria-hidden="true">${done ? raw(tick) : String(i + 1)}</span><div><p>${st.t}</p>${st.note ? html`<p class="note">${st.note}</p>` : ""}${
      prac && now && st.try ? html`<p class="try">Try it: ${st.try}</p>` : ""
    }</div><div class="acts">${a ? html`<button type="button" class="btn" data-act="${st.act}" data-i="${String(i)}">${a[0]}</button>` : ""}${
      now ? html`<button type="button" class="btn" data-step="${String(i + 1)}">${i + 1 < s.steps.length ? "Next step" : "Start again"}</button>` : ""
    }</div></li>`;
  })}</ol><p class="sheetMore">More detail: ${s.more
    .filter(id => byId[id])
    .map((id, i) => html`${i ? ", " : ""}<button type="button" data-more="${id}">${byId[id].title}</button>`)}</p></div></section>`;
  // a redraw keeps the sheet where it was; while practising, the current step comes into view
  const sh = stepsBox.querySelector(".sheetBody"),
    now = sh.querySelector("li.now");
  sh.scrollTop = keep;
  if (now) {
    const top = now.getBoundingClientRect().top - sh.getBoundingClientRect().top,
      bottom = top + now.offsetHeight;
    if (top < 0 || bottom > sh.clientHeight) sh.scrollTop += top - 8;
  }
}
// do a step: pick who it's for when more than one character fits
function runAct(k) {
  const [, ask, fits, run] = ACTS[k];
  if (!fits) return run();
  const who = state.chars.filter(c => c.sceneId === cur().id && fits(c));
  if (who.length === 1) return run(who[0]);
  if (!who.length)
    return openDlg(ask.replace("?", ""), html`<p>Nobody in this scene fits. ${k === "revive" ? "Nobody here is Defeated." : "Add a character first."}</p>`, null, null);
  openDlg(ask, html`<div class="trkBtns">${who.map(c => html`<button type="button" class="btn" data-who="${c.id}">${c.name}</button>`)}</div>`, null, null);
  dlg.whoRun = run;
}
onDlg("who", b => {
  const c = state.chars.find(x => x.id === b.dataset.who),
    run = dlg.whoRun;
  if (!c || !run) return;
  dlg.whoRun = null;
  run(c);
});
stepsBox.addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.sheet) {
    sheetOn = b.dataset.sheet;
    renderSheets();
    const again = stepsBox.querySelector('[data-sheet="' + sheetOn + '"]');
    if (again) again.focus();
  } else if (b.dataset.act) {
    if (inPractice() && state.practice.sheet === sheetOn) pracStep[sheetOn] = +b.dataset.i;
    renderSheets();
    runAct(b.dataset.act);
  } else if (b.dataset.step) {
    const s = SHEETS.find(x => x.id === sheetOn);
    pracStep[sheetOn] = +b.dataset.step % s.steps.length;
    renderSheets();
    const n = stepsBox.querySelector("li.now [data-step]");
    if (n) n.focus();
  } else if (b.dataset.pg) showPdf(+b.dataset.pg, "core");
  else if (b.dataset.pin) {
    state.pin = {sheet: b.dataset.pin, step: 0};
    save();
    setView("scene");
    renderScene();
    const h = $("#pinBlock [data-pnext]");
    if (h) h.focus();
  } else if (b.dataset.more) openDetail(b.dataset.more);
  else if (b.dataset.prac === "start") startPractice(sheetOn);
  else if (b.dataset.prac === "go") {
    switchScene(state.scenes.findIndex(s => s.id === state.practice.sceneId));
    state.practice.sheet = sheetOn;
    renderSheets();
  } else if (b.dataset.prac === "end") endPractice();
});
// ---- a sheet pinned in the Scene view, in place of Rolls and notes (canvas board B). It keeps its own current step
// (state.pin.step): earlier steps are ticked, the current one shows its detail. Phones never get state.pin.
function renderPin() {
  const box = $("#pinBlock");
  if (!box) return;
  const p = state.pin,
    s = p && SHEETS.find(x => x.id === p.sheet);
  box.hidden = !s;
  $("#rollsBlock").hidden = $("#notesBlock").hidden = !!s;
  if (!s) {
    box.innerHTML = "";
    return;
  }
  const at = clamp(p.step || 0, 0, s.steps.length - 1),
    tick = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2"></path></svg>';
  box.innerHTML = html`<h3 class="fbar f-coral" id="pinHead">${s.title}</h3><div class="pinTools"><p class="sub">Pinned in place of Rolls and notes. Step ${String(at + 1)} of ${String(s.steps.length)}.</p><button type="button" class="btn" data-ppg="${String(s.page)}">${s.pages}</button><button type="button" class="btn" data-punpin="1">Unpin</button></div>
    <ol class="steps pinSteps">${s.steps.map((st, i) => {
      const done = i < at,
        now = i === at,
        a = st.act && ACTS[st.act];
      return html`<li class="${done ? "done" : now ? "now" : ""}"${now ? raw(' aria-current="step"') : ""}><button type="button" class="num" data-pstep="${String(i)}" aria-label="${"Step " + (i + 1) + (done ? ", done" : "") + ": make it the current step"}">${done ? raw(tick) : String(i + 1)}</button><div><p>${st.t}</p>${now && st.note ? html`<p class="note">${st.note}</p>` : ""}</div><div class="acts">${
        a ? html`<button type="button" class="btn" data-pact="${st.act}" data-i="${String(i)}">${a[0]}</button>` : ""
      }${now ? html`<button type="button" class="btn" data-pnext="${String(i + 1)}">${i + 1 < s.steps.length ? "Next step" : "Start again"}</button>` : ""}</div></li>`;
    })}</ol>`;
}
$("#pinBlock").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b || !state.pin) return;
  const s = SHEETS.find(x => x.id === state.pin.sheet);
  if (b.dataset.punpin) {
    state.pin = null;
    save();
    renderPin();
    return;
  }
  if (b.dataset.ppg) return showPdf(+b.dataset.ppg, "core");
  if (b.dataset.pstep || b.dataset.pnext) {
    state.pin.step = (+(b.dataset.pstep || b.dataset.pnext) || 0) % (s ? s.steps.length : 1);
    save();
    renderPin();
    const n = $("#pinBlock li.now [data-pnext]");
    if (n) n.focus();
    return;
  }
  if (b.dataset.pact) {
    state.pin.step = +b.dataset.i;
    save();
    renderPin();
    runAct(b.dataset.pact);
  }
});
// ---- Practise: a scene of its own, a test character and a Klingon Warrior; phones never see them (server.js)
function startPractice(sheet) {
  if (practising()) return;
  const back = cur().id,
    sc = newScene("Practice");
  state.practice = {sceneId: sc.id, back, momentum: state.momentum, threat: state.threat, sheet};
  state.scenes.push(sc);
  state.active = state.scenes.length - 1;
  tracks = cur().tracks;
  const pc = pcFromSheet({
    name: "Test character",
    practice: true,
    stressMax: 10,
    values: ["Here to learn"],
    attributes: {control: 9, daring: 10, fitness: 10, insight: 9, presence: 9, reason: 9},
    departments: {command: 2, conn: 2, engineering: 2, medicine: 3, science: 2, security: 3},
    focuses: [],
    traits: []
  });
  pc.sceneId = sc.id;
  state.chars.push(pc);
  const kw = Object.values(byId).find(x => x.npc && x.title === "Klingon Warrior");
  if (kw) {
    const n = fromNpc(kw.npc, "Klingon Warrior");
    Object.assign(n, {practice: true, hidden: false, sceneId: sc.id});
    state.chars.push(n);
  }
  pracStep[sheet] = 0;
  openCard = pc.id;
  addLog("Practice started.", sc.id);
  save();
  renderRoster();
  renderScene();
  renderTracks();
  renderSheets();
}
function endPractice() {
  const p = state.practice;
  if (!p) return;
  const gone = new Set(state.chars.filter(c => c.practice || c.sceneId === p.sceneId).map(c => c.id));
  state.chars = state.chars.filter(c => !gone.has(c.id));
  state.pendingHits = list(state.pendingHits).filter(h => !gone.has(h.targetId));
  state.log = state.log.filter(x => x.sceneId !== p.sceneId);
  state.scenes = state.scenes.filter(s => s.id !== p.sceneId);
  state.momentum = p.momentum;
  state.threat = p.threat;
  const i = state.scenes.findIndex(s => s.id === p.back);
  state.practice = null;
  pracStep = {};
  if (gone.has(openCard)) openCard = "";
  pools();
  switchScene(i < 0 ? 0 : i);
  renderIncoming();
  renderSheets();
}
// the Scene view says when it's the practice scene, with the way out
function practiceBar() {
  let bar = $("#practiceBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "practiceBar";
    bar.className = "pracBar";
    $("#sceneHead").before(bar);
    bar.addEventListener("click", ev => {
      const b = ev.target.closest("[data-prac]");
      if (!b) return;
      if (b.dataset.prac === "end") endPractice();
      else {
        sheetOn = state.practice.sheet;
        setView("rules");
        showSteps(true);
      }
    });
  }
  bar.hidden = !inPractice();
  if (!bar.hidden)
    bar.innerHTML = html`<p>Practice scene. Your real scene isn't touched.</p><button type="button" class="btn" data-prac="sheet">Back to the steps</button><button type="button" class="btn pri" data-prac="end">Finish practice</button>`;
}
// a search lists the sheets that match, above the rule results
function sheetSearch() {
  if (!tokens.length || !$("#cols").firstElementChild) return;
  const hits = SHEETS.filter(s => {
    const text = (s.title + " " + s.steps.map(x => x.t + " " + (x.note || "")).join(" ")).toLowerCase();
    return tokens.every(t => text.includes(t));
  });
  if (!hits.length) return;
  $("#cols").insertAdjacentHTML(
    "afterbegin",
    html`<section class="panel sheetHits"><h2 class="strip c0">Step by step</h2><div class="pbody">${hits.map(s => html`<button type="button" class="row" data-sheethit="${s.id}"><b>${s.title}</b> <span class="sub">${s.steps.length} steps</span></button>`)}</div></section>`
  );
}
$("#cols").addEventListener("click", ev => {
  const b = ev.target.closest("[data-sheethit]");
  if (!b) return;
  sheetOn = b.dataset.sheethit;
  $("#q").value = "";
  tokens = [];
  render();
  showSteps(true);
});
