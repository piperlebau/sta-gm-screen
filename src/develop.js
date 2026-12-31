// ---- Character development (Core pp. 166 to 175): the personal log, milestones and character arcs, and Reputation with
// Acclaim and Reprimands. Main characters only. Own-words summaries; numbers from the book. The checks and the maths are in
// rules.js (repTally, arcLength, callBackable, devChange); this is the GM screen's side: value uses noted as they happen,
// the call back, and the end-of-mission walk through each main character.
// the questions at the end of a mission (p. 171): each yes is a positive or a negative influence
const REP_POS = [
  "The mission succeeded",
  "Used a mission Directive positively",
  "Obeyed their superiors' orders",
  "Prevented combat, or kept it from escalating",
  "Found common ground or peace with people newly met or hostile",
  "Directly helped save innocent lives or fellow crew",
  "Did all they reasonably could to help people in urgent need"
];
// the 23rd Century Campaign Guide's optional Casualties rule adds one (p. 18), shown while that rule is on. The GM, or a published
// mission, may add more of their own (Core p. 170): the extra boxes below the lists
const REP_POS_23 = "Wrote to the next of kin of crew who died (from the 23rd Century Campaign Guide)";
const repPos = () => (casualtiesOn() ? REP_POS.concat(REP_POS_23) : REP_POS);
const REP_NEG = [
  "The mission failed",
  "Challenged a mission Directive",
  "Disobeyed their superiors",
  "People under their command were killed",
  "Used force for anything but defending themselves, the ship, the crew or innocent lives",
  "Used lethal force",
  "Took unnecessary risks",
  "Caused innocent deaths, or let them happen through inaction",
  "Lied, cheated, threatened or coerced to reach their goals",
  "Let a colleague or subordinate act unethically or illegally"
];
// Acclaim must be spent at once (p. 172); Reprimands: at least one option must be bought, the rest may wait (p. 175)
const ACCLAIM = [
  {k: "award", n: "An award", cost: "its cost"},
  {k: "commend", n: "Commend another main character (commanding officer only)", cost: 1, co: true, s: "One more positive influence on their roll; before they roll."},
  {k: "elevate", n: "Elevation: a non-commissioned officer becomes an officer", cost: 3, s: "The commanding officer may refuse, and then no Acclaim is spent. The GM picks the rank."},
  {k: "favor", n: "A favor from an NPC met this adventure (not an enemy)", cost: "1 to 4", s: "1, +1 if not Starfleet, and +1 if they command a ship or +2 for an admiral, ambassador or the like (one or the other, ruling R104)."},
  {k: "rep", n: "Reputation +1 (once per adventure)", cost: "the new rating"},
  {k: "promote", n: "Promotion", cost: 3, s: "The commanding officer may refuse, and then no Acclaim is spent. A commander can't promote anyone to commander or above, a captain to captain or above."},
  {k: "status", n: "Status: a trait for an achievement, or remove one that hinders you", cost: 3, s: "A commanding officer may give the ship the trait instead."}
];
const REPRIMAND = [
  {k: "court", n: "Court martial", cost: 5, s: "Arrested and tried, played out in the game."},
  {k: "demote", n: "Demotion: one rank down", cost: 3},
  {k: "detain", n: "Detention: sits out the next mission (play a supporting character)", cost: 2},
  {k: "antipathy", n: "Antipathy: an allied NPC met this adventure now thinks poorly of them", cost: "1 to 3", s: "1, +1 if they command a ship, +2 for an admiral or the like."},
  {k: "rep", n: "Reputation -1 (once per adventure)", cost: "the old rating"},
  {k: "shame", n: "Shame by association (commanding officer only)", cost: 2, co: true, s: "One more negative influence on each other main character's roll; before they roll."},
  {k: "status", n: "Status: a trait for their disgrace, or remove a positive one", cost: 3, s: "A commanding officer may give the ship the trait instead."},
  {k: "strip", n: "Stripped of an award", cost: "the award's cost"}
];
const mains = () => state.chars.filter(c => c.kind === "pc" && !c.practice);
const crewShip = () => state.chars.find(x => isShip(x) && x.side !== "gm" && !x.practice) || null;

// ---- value uses, noted as they happen this mission (play.js calls this): + used positively, - used negatively (complied),
// ! challenged. A Directive is noted as "Directive: X".
function noteValueUse(c, v, how) {
  if (!c || c.kind !== "pc" || !v) return "";
  const id = uid();
  c.vuses = list(c.vuses).concat({id, v: String(v).slice(0, 160), how});
  return id;
}
const unnoteValueUse = (c, id) => c && id && (c.vuses = list(c.vuses).filter(u => u.id !== id));
// the call back (p. 167): once an adventure, using a value, the player recalls an earlier log entry with it: +1 Determination
function callBackHtml(c, v) {
  if (!c || c.kind !== "pc" || !v || v.startsWith("Directive: ")) return "";
  if (c.cb) return html`<p class="sub">Call back used this adventure (${c.cb.title}).</p>`;
  const can = callBackable(c, v);
  return can.length
    ? html`<div class="devCb"><label for="cbWhich">Call back to an earlier adventure with this value: +1 Determination, once an adventure</label><div class="addRow"><select id="cbWhich">${can.map(e => html`<option value="${e.id}">${e.title}</option>`)}</select><button type="button" class="btn" data-dv="cb">Call back</button></div></div>`
    : "";
}
function callBack(c, v, entryId) {
  const e = list(c.plog).find(x => x.id === entryId);
  if (!e || c.cb || e.called) return;
  e.called = true;
  const g = detAdd(c, 1);
  c.cb = {entry: e.id, v, title: e.title};
  const r = g.lost ? {text: "", stress: {}} : detChanged(c, 1),
    text = c.name + " called back to “" + e.title + "” with “" + v + "”: a milestone at the end of this adventure. Determination " + c.det + " of 3" + (g.lost ? " (they already had 3)." : "." + r.text);
  addLog(text, c.sceneId);
  notifyChar(c, text);
  save();
  renderRoster();
  return r.stress;
}

// the same from a phone (the player decides, p. 167): checked here, and the GM can undo it, which is the veto. A vetoed
// call back leaves the adventure's call back unused, so the player may try another.
function playerCallBack(a, c) {
  if (!c || c.kind !== "pc" || c.cb) return;
  const v = String(a.value || "").slice(0, 160),
    e = list(c.values).includes(v) && !isChallenged(c, v) ? callBackable(c, v).find(x => x.id === String(a.entry || "")) : null;
  if (!e) return;
  const before = c.det,
    stress = callBack(c, v, e.id);
  state.lastSpend = {
    id: uid(),
    n: 0,
    who: c.name,
    charId: c.id,
    title: c.name + " called back to an earlier adventure",
    text: c.name + " called back to \u201c" + e.title + "\u201d with \u201c" + v + "\u201d. Undo is the GM's veto.",
    det: before,
    callback: e.id,
    stress
  };
  save();
  renderSpend();
}
// ---- the end of a mission: for each main character, the commanding officer first (p. 171): the log entry, the changes it
// allows, then the Reputation roll and its Acclaim or Reprimands. dlg.dev holds the walk.
function devStart(chal) {
  const pcs = mains();
  if (!pcs.length) return endSessionDlg();
  // this adventure's value notes and call back move into the walk, so the next mission starts clean even when the walk
  // is finished later
  const notes = Object.fromEntries(pcs.map(c => [c.id, {vuses: list(c.vuses), cb: c.cb || null}]));
  pcs.forEach(c => {
    c.vuses = [];
    c.cb = null;
  });
  state.labs = []; // science labs count per mission (Core p. 189)
  save();
  devOpen({walk: uid(), step: "intro", i: 0, ids: pcs.map(c => c.id), chal: chal || {}, notes, title: state.missionTitle || "", co: state.coId || "", commend: {}, shame: 0, done: []});
}
function devOpen(d) {
  dlg.dev = d;
  dlg.keep = true;
  dlg.onClose = () => devStop(d);
  devDraw();
}
// a walk stopped earlier, continued from Incoming
function devResume() {
  const p = state.devPending;
  if (!p || dlg.dev) return;
  devOpen(Object.assign({}, p, {rep: null, finished: false}));
}
// the walk is over: the next dialog (the session one) closes normally
function devRelease() {
  dlg.dev = null;
  dlg.keep = false;
  dlg.onClose = null;
}
// the walk stopped part-way (Stop, or the dialog closed): the rest waits in Incoming, notes and all. The character in
// progress picks up at the same step; once their Reputation is rolled, they count as done.
function devStop(d) {
  if (d.finished) return;
  d.finished = true;
  const c = charById(d.ids[d.i]),
    rolled = d.step === "rep" && !!c && !!d.rep && d.rep.id === c.id,
    ids = d.ids.slice(d.step === "intro" ? 0 : rolled ? d.i + 1 : d.i),
    names = ids.map(charById).filter(Boolean).map(x => x.name);
  if (!names.length) {
    if (state.devPending && state.devPending.walk === d.walk) state.devPending = null;
  } else {
    state.devPending = {walk: d.walk, title: d.title, co: d.co, ids, i: 0, step: d.step === "intro" ? "intro" : rolled ? "log" : d.step, entry: d.entry || "", used: !!d.used, chal: d.chal, notes: d.notes, commend: d.commend, shame: d.shame, done: d.done};
    addLog("Personal logs paused; still to do: " + names.join(", ") + ". Continue them from Incoming.", cur().id);
  }
  save();
  renderRoster();
  renderIncoming();
}
// the notes a character brought into this walk
const devNotes = c => (dlg.dev && dlg.dev.notes && dlg.dev.notes[c.id]) || {vuses: [], cb: null};
function devDraw() {
  const d = dlg.dev;
  if (!d) return;
  if (d.step === "intro") {
    const pcs = d.ids.map(charById).filter(Boolean);
    openDlg(
      "Personal logs and Reputation",
      html`<p>Each main character in turn: a log entry for this adventure, the changes it allows, then a Reputation roll. Core pp. 166 to 175.</p>
        <label for="dvTitle">This adventure's title</label><input id="dvTitle" type="text" maxlength="80" value="${d.title}" placeholder="The Celestial Algorithm">
        <label for="dvCo">Commanding officer (rolls first)</label><select id="dvCo"><option value="">None of the main characters</option>${pcs.map(c => html`<option value="${c.id}"${c.id === d.co ? " selected" : ""}>${c.name}</option>`)}</select>
        <p class="sub">Stop keeps the rest for later: it waits in Incoming until you continue.</p>
        <div class="trkBtns"><button type="button" class="btn pri" data-dv="begin">Begin</button><button type="button" class="btn" data-dv="skip">Skip all of it</button></div>`,
      null,
      null
    );
    $("#dlgCancel").textContent = "Stop";
    return;
  }
  const c = charById(d.ids[d.i]);
  if (!c) return devNext();
  devDrawStep(d, c);
  $("#dlgCancel").textContent = "Stop";
}
function devDrawStep(d, c) {
  const head = html`<p class="sub">${c.name}: ${String(d.i + 1)} of ${String(d.ids.length)}${c.id === d.co ? ", commanding officer" : ""}.</p>`;
  if (d.step === "log") return openDlg(c.name + ": personal log", html`${head}${devLogHtml(c)}`, null, null);
  if (d.step === "change") return openDlg(c.name + ": changes", html`${head}${devChangeHtml(c)}`, null, null, devChangeInput);
  if (d.step === "rep") return openDlg(c.name + ": Reputation", html`${head}${devRepHtml(c)}`, null, null);
}
function devNext() {
  const d = dlg.dev;
  d.i++;
  d.step = "log";
  if (d.i >= d.ids.length) {
    d.finished = true;
    if (state.devPending && state.devPending.walk === d.walk) state.devPending = null;
    renderIncoming();
    devRelease();
    addLog("Personal logs and Reputation done" + (d.done.length ? " for " + d.done.map(id => (charById(id) || {}).name).join(", ") : "") + ".", cur().id);
    save();
    renderRoster();
    return endSessionDlg();
  }
  devDraw();
}
// the log entry: the title, what happened, the values used (noted in play, changeable here), challenged values to rewrite,
// and the milestone or arc a call back earned
function devLogHtml(c) {
  const d = dlg.dev,
    uses = list(devNotes(c).vuses),
    vals = list(c.values),
    dirs = state.directives || [],
    chal = list(d.chal[c.id]).filter(v => vals.includes(v)),
    nums = (v, i) => (v.startsWith("Directive: ") ? "D" + (dirs.indexOf(v.slice(11)) + 1) : "V" + (i + 1));
  const row = (v, i) => {
    const got0 = uses.filter(u => u.v === v).map(u => u.how),
      got = ["!", "+", "-"].filter(h => got0.includes(h)).slice(0, 1);
    return html`<div class="rtRow"><label for="dvU${String(i)}">${nums(v, vals.indexOf(v))}: ${v}</label><select id="dvU${String(i)}" data-v="${v}"><option value="">Not used</option>${["+", "-", "!"].map(
      h => html`<option value="${h}"${got.includes(h) ? " selected" : ""}>${h === "+" ? "+ used it" : h === "-" ? "- complied (it got in the way)" : "! challenged it"}</option>`
    )}</select></div>`;
  };
  const all = vals.concat(dirs.map(x => "Directive: " + x));
  return html`<label for="dvText">What happened, in a sentence or two (optional)</label><input id="dvText" type="text" maxlength="200">
    <p class="sub" style="margin:10px 0 0">Values and Directives this adventure, noted as they were used</p>${all.map(row)}
    ${chal.length ? html`<p class="sub" style="margin:10px 0 0">Challenged values: rewrite each to show how their view changed, or leave it crossed out</p>${chal.map((v, i) => html`<label for="dvRw${String(i)}">${v}</label><input id="dvRw${String(i)}" data-from="${v}" type="text" maxlength="120" placeholder="The new value">`)}` : ""}
    ${devMilestone(c) ? html`<p class="out">Milestone: they called back to “${devNotes(c).cb.title}”.${devArc(c) ? " That completes a character arc." : ""}</p>` : html`<p class="sub">No milestone this adventure: that needs a call back to an earlier log entry while using a value.</p>`}
    <div class="trkBtns"><button type="button" class="btn pri" data-dv="log">Write the log entry</button></div>`;
}
const devMilestone = c => !!(devNotes(c).cb && devNotes(c).cb.entry);
// an arc: the entry called back to was a milestone itself, and the chain holds enough adventures (p. 169)
function devArc(c) {
  if (!devMilestone(c)) return false;
  const cb = devNotes(c).cb,
    back = list(c.plog).find(e => e.id === cb.entry);
  return !!(back && back.ms) && arcLength(c.plog, cb.entry, cb.v) >= arcNeed(c.arcs);
}
onDlg("dv", b => {
  const d = dlg.dev,
    k = b.dataset.dv;
  if (k === "cb") {
    const c = charById(dlg.valFor),
      v = $("#vWhich") ? $("#vWhich").value : "";
    if (!c || !$("#cbWhich")) return;
    callBack(c, v, $("#cbWhich").value);
    $("#vCb").innerHTML = callBackHtml(c, v);
    $("#vMsg").textContent = "Determination now " + c.det + " of 3. Nobody holds more than 3; any extra is lost.";
    return;
  }
  if (!d) return;
  if (k === "skip") {
    d.finished = true;
    if (state.devPending && state.devPending.walk === d.walk) state.devPending = null;
    addLog("Personal logs skipped for this adventure.", cur().id);
    save();
    renderIncoming();
    devRelease();
    closeDlg();
    return endSessionDlg();
  }
  if (k === "begin") {
    d.title = $("#dvTitle").value.trim().slice(0, 80) || "Adventure " + (Math.max(0, ...mains().map(c => list(c.plog).length)) + 1);
    d.co = $("#dvCo").value;
    state.missionTitle = "";
    state.coId = d.co;
    if (d.co) d.ids = [d.co].concat(d.ids.filter(id => id !== d.co));
    d.step = "log";
    d.i = 0;
    return devDraw();
  }
  const c = charById(d.ids[d.i]);
  if (!c) return devNext();
  if (k === "log") return devWriteLog(c);
  if (k === "apply") return devApplyChanges(c);
  if (k === "noChange") {
    d.step = "rep";
    return devDraw();
  }
  if (k === "roll" || k === "typed") return devRepRoll(c, k === "typed");
  if (k === "spend") return devSpend(c, b.dataset.what, b.dataset.cost);
  if (k === "next") return devNext();
});
function devWriteLog(c) {
  const d = dlg.dev,
    uses = [...document.querySelectorAll("#dlgBody [data-v]")].filter(el => el.value).map(el => ({v: el.dataset.v, how: el.value})),
    rewrote = [...document.querySelectorAll("#dlgBody [data-from]")].filter(el => el.value.trim()).map(el => ({from: el.dataset.from, to: el.value.trim().slice(0, 120)})),
    e = {id: uid(), title: d.title, text: $("#dvText").value.trim().slice(0, 200), uses, rewrote, ms: devMilestone(c) ? devNotes(c).cb.entry : "", cbv: devMilestone(c) ? devNotes(c).cb.v : "", arc: devArc(c), changes: []};
  // the arc is complete once the chain is long enough, whichever change is taken (p. 169): the next one needs 1 more
  if (e.arc) {
    e.arcDone = true;
    c.arcs = (c.arcs || 0) + 1;
  }
  // a rewritten value replaces the crossed-out one on the sheet (p. 167)
  rewrote.forEach(r => {
    const i = list(c.values).indexOf(r.from);
    if (i >= 0) c.values[i] = r.to;
  });
  c.challenged = list(c.challenged).filter(v => list(c.values).includes(v));
  c.plog = list(c.plog).concat(e);
  d.entry = e.id;
  // the adjustment needs a value used (p. 167): Directives aren't values
  d.used = uses.some(u => !u.v.startsWith("Directive: "));
  if (d.notes) delete d.notes[c.id];
  save();
  d.step = d.used || e.ms ? "change" : "rep";
  devDraw();
}
// the changes this entry allows: an adjustment if any value was used (p. 167); a milestone change, or an arc change
// instead (p. 169)
const DEV_WHAT = {
  adjust: [["attr", "Swap attribute points: one up 1, one down 1 (7 to 11)"], ["dept", "Swap department points: one up 1, one down 1 (1 to 4)"], ["focus", "Replace a focus"], ["talent", "Replace a talent (they must meet the new one's requirements)"], ["support", "Adjust a supporting character the same way"]],
  milestone: [["attr", "An attribute +1 (up to 11, once each by milestones)"], ["dept", "A department +1 (up to 4, once each by milestones)"], ["focus", "A new focus"], ["talent", "A new talent"], ["support", "Train a supporting character: +1 attribute or department, or a focus (up to 6) or talent (up to 4)"], ["shipsys", "Ship: swap system points (6 to 11)"], ["shipdept", "Ship: swap department points (1 to 4)"], ["shiptal", "Ship: replace a talent"]],
  arc: [["attr", "An attribute +1 (up to 12)"], ["dept", "A department +1 (up to 5)"], ["value", "A new value"], ["shipsys", "Ship: a system +1 (each system once)"], ["shipdept", "Ship: a department +1 (up to 5, each once)"], ["shiptal", "Ship: one more talent"]]
};
function devChangeHtml(c) {
  const d = dlg.dev,
    e = list(c.plog).find(x => x.id === d.entry) || {},
    modes = (d.used ? ["adjust"] : []).concat(e.ms ? [e.arc ? "arc" : "milestone"] : []);
  const head = {adjust: "An adjustment, because they used a value (optional)", milestone: "The milestone's change", arc: "The character arc's change, or a milestone change instead (the arc counts either way)"};
  return html`${modes.map(
    m => html`<section class="devSec" data-mode="${m}"><h3 class="fbar f-sky">${head[m]}</h3><label for="dvW-${m}">Change</label><select id="dvW-${m}" data-dw="${m}"><option value="">None</option>${(m === "arc" ? DEV_WHAT.arc.concat(DEV_WHAT.milestone.map(x => [x[0] + "-ms", "Or a milestone change: " + x[1]])) : DEV_WHAT[m]).map(
      x => html`<option value="${x[0]}">${x[1]}</option>`
    )}</select><div id="dvF-${m}"></div>${
      // milestone extras from the Species Sourcebook, on top of the change above: a Liberated Borg may remove an implant
      // (p. 76); Born to a Task may move to another department (p. 91). Make them in Edit
      m !== "adjust" && (/liberated borg/i.test(speciesName(c)) || hasTalent(c, "Born to a Task"))
        ? html`<p class="sub">As well: ${/liberated borg/i.test(speciesName(c)) ? "they may remove one Borg implant (Species p. 76). " : ""}${hasTalent(c, "Born to a Task") ? "Born to a Task may switch to another department (Species p. 91). " : ""}Make these in Edit.</p>`
        : ""
    }</section>`
  )}<p id="dvMsg" class="alert" aria-live="polite"></p><div class="trkBtns"><button type="button" class="btn pri" data-dv="apply">Apply</button><button type="button" class="btn" data-dv="noChange">No changes</button></div>`;
}
// the fields a chosen change needs: what goes up and down, the old item and the new text, the supporting character
function devFields(c, mode, what) {
  const w = what.replace(/-ms$/, ""),
    sh = crewShip(),
    sel = (id, label, keys, src) => html`<label for="${id}">${label}</label><select id="${id}"><option value="">Choose</option>${keys.map(k => html`<option value="${k}">${cap(k)} ${String((src || {})[k] ?? 0)}</option>`)}</select>`,
    pick = (id, label, items) => html`<label for="${id}">${label}</label><select id="${id}"><option value="">Choose</option>${items.map(x => html`<option>${x}</option>`)}</select>`,
    text = (id, label) => html`<label for="${id}">${label}</label><input id="${id}" type="text" maxlength="80">`,
    p = "dv" + mode;
  const swapOrUp = (keys, src) => (mode === "adjust" || ((w === "shipsys" || w === "shipdept") && !(mode === "arc" && what === w)) ? html`${sel(p + "Up", "Goes up 1", keys, src)}${sel(p + "Down", "Goes down 1", keys, src)}` : sel(p + "Up", "Goes up 1", keys, src));
  if (w === "attr") return swapOrUp(ATTR, c.attributes);
  if (w === "dept") return swapOrUp(DEPT, c.departments);
  if (w === "focus") return mode === "adjust" ? html`${pick(p + "Old", "Focus to replace", list(c.focuses))}${text(p + "Text", "The new focus")}` : text(p + "Text", "The new focus");
  if (w === "talent")
    return html`${mode === "adjust" ? html`${pick(p + "Old", "Talent to replace", list(c.special).map(x => x.name))}${text(p + "Text", "The new talent")}` : text(p + "Text", "The new talent (they must qualify)")}<p class="hint" id="${p}TalReq" aria-live="polite"></p>`;
  if (w === "value") return text(p + "Text", "The new value");
  if (w === "support") {
    const sups = state.chars.filter(x => x.kind === "support");
    if (!sups.length) return html`<p class="sub">No supporting characters yet.</p>`;
    return html`<label for="${p}Sup">Supporting character</label><select id="${p}Sup">${sups.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>
      <label for="${p}SW">What</label><select id="${p}SW" data-dsw="${mode}"><option value="">Choose</option><option value="attr">Attribute</option><option value="dept">Department</option><option value="focus">Focus</option><option value="talent">Talent</option></select><div id="dvS-${mode}"></div>`;
  }
  if (!sh) return html`<p class="sub">There is no crew ship in the campaign.</p>`;
  if (w === "shipsys") return swapOrUp(SYS, sh.systems);
  if (w === "shipdept") return swapOrUp(DEPT, sh.departments);
  if (w === "shiptal") return mode === "arc" && what === w ? text(p + "Text", "The new ship talent") : html`${pick(p + "Old", "Ship talent to replace", list(sh.special).map(x => x.name))}${text(p + "Text", "The new ship talent")}`;
  return "";
}
// ---- talents gained in play (pp. 146 and 167): talEntry and talReqOf are in castlib.js. The list's text goes on the sheet, so one
// such as Tough changes maximum Stress (p. 150)
function talNote(c, n) {
  const r = talReqOf(c, n);
  return r.ok ? "" : (r.gm ? "The GM's call: " : "Doesn't meet the requirement: ") + r.why + ". You can still allow it.";
}
// after a talent is added or swapped in: its text from the list, and a main character's maximum Stress worked out again
// if it was following the rule before (a number typed by hand stays)
function talGained(c, n) {
  const e = talEntry(n),
    s = list(c.special).find(x => x && x.name === n && !x.text);
  if (e && s) s.text = e.summary;
}
// Fitness or a talent changed: a main character's maximum follows if it was following the rule before; a supporting character's is
// worked out again (p. 278)
function stressAgain(c, stressBefore) {
  if (c.kind === "support") {
    if (c.stressMax === stressBefore) c.stressMax = supStress(c);
    return;
  }
  if (c.kind !== "pc") return;
  const after = stressMaxOf(c, stressTexts(c));
  // the base maximum is c.stressMax + c.tsm (what Trauma takes off; rules.js traumaSync)
  if (c.stressMax + (c.tsm || 0) === stressBefore && after !== stressBefore) {
    c.stressMax = after;
    c.tsm = 0;
    traumaSync(c, traumaOn());
  }
}
function devChangeInput(ev) {
  const t = ev && ev.target;
  if (!t || !dlg.dev) return;
  if (t.dataset.dsw) return devSupFields(t.dataset.dsw);
  // the requirement of a talent being typed in, for the character or the supporting character it's for
  if (/^dv\w+Text$/.test(t.id)) {
    const p = t.id.replace(/Text$/, ""),
      el = $("#" + p + "TalReq"),
      sup = $("#" + p + "Sup") && $("#" + p + "SW") && $("#" + p + "SW").value === "talent" ? charById($("#" + p + "Sup").value) : null;
    if (el) el.textContent = talNote(sup || charById(dlg.dev.ids[dlg.dev.i]), t.value.trim());
    return;
  }
  if (!t.dataset.dw) return;
  const c = charById(dlg.dev.ids[dlg.dev.i]);
  $("#dvF-" + t.dataset.dw).innerHTML = t.value ? devFields(c, t.dataset.dw, t.value) : "";
}
// a supporting character's change: a swap or a raise for attributes and departments, a replacement or a new focus or talent
function devSupFields(mode) {
  const p = "dv" + mode,
    s = charById($("#" + p + "Sup").value) || {},
    w = $("#" + p + "SW").value,
    adj = mode === "adjust",
    keys = w === "attr" ? ATTR : DEPT,
    src = w === "attr" ? s.attributes : s.departments,
    items = w === "focus" ? list(s.focuses) : list(s.special).map(x => (x && x.name) || x),
    sel = (id, label) => html`<label for="${id}">${label}</label><select id="${id}"><option value="">Choose</option>${keys.map(k => html`<option value="${k}">${cap(k)} ${String((src || {})[k] ?? 0)}</option>`)}</select>`;
  $("#dvS-" + mode).innerHTML = !w
    ? ""
    : w === "attr" || w === "dept"
      ? html`${sel(p + "Up", "Goes up 1")}${adj ? sel(p + "Down", "Goes down 1") : ""}`
      : html`${adj ? html`<label for="${p}Old">${w === "focus" ? "Focus" : "Talent"} to replace</label><select id="${p}Old"><option value="">Choose</option>${items.map(x => html`<option>${x}</option>`)}</select>` : ""}<label for="${p}Text">The new ${w}</label><input id="${p}Text" type="text" maxlength="80">${w === "talent" ? html`<p class="hint" id="${p}TalReq" aria-live="polite"></p>` : ""}`;
}
function devApplyChanges(c) {
  const d = dlg.dev,
    e = list(c.plog).find(x => x.id === d.entry),
    sh = crewShip(),
    v = id => ($("#" + id) ? $("#" + id).value : ""),
    out = [];
  for (const sec of document.querySelectorAll("#dlgBody .devSec")) {
    const m0 = sec.dataset.mode,
      what = v("dvW-" + m0);
    if (!what) continue;
    const ms = what.endsWith("-ms"),
      mode = ms ? "milestone" : m0,
      w = what.replace(/-ms$/, ""),
      p = "dv" + m0,
      sub = {what: v(p + "SW"), up: v(p + "Up"), down: v(p + "Down"), old: v(p + "Old"), text: v(p + "Text")};
    const ch = {what: w, up: v(p + "Up"), down: v(p + "Down"), old: v(p + "Old"), text: v(p + "Text"), sub},
      tw = w === "talent" ? c : w === "support" && sub.what === "talent" ? charById(v(p + "Sup")) : null, // who gains a talent
      tn = String(ch.text || "").trim().slice(0, 80),
      req = tw ? talReqOf(tw, tn) : {ok: true},
      sw = w === "support" ? charById(v(p + "Sup")) : c, // whose Stress may change
      before = !sw ? 0 : sw.kind === "support" ? supStress(sw) : stressMaxOf(sw, stressTexts(sw)),
      r = devChange(c, ch, mode, sh, charById(v(p + "Sup")));
    if (!r.ok) {
      $("#dvMsg").textContent = r.why;
      return;
    }
    if (tw) talGained(tw, tn);
    if (sw) stressAgain(sw, before);
    out.push(r.text + (req.ok ? "" : " (requirement " + req.why + " not met: the GM allowed it)"));
  }
  if (e) e.changes = out;
  if (out.length) addLog(c.name + "'s development: " + out.join("; ") + ".", cur().id);
  save();
  renderRoster();
  d.step = "rep";
  devDraw();
}
// Bedside Manner (Core p. 164): one more positive influence on the Reputation roll
const devBedside = c => (hasTalent(c, "Bedside Manner") ? 1 : 0);
// the Reputation roll (p. 171): the questions, then the dice; Acclaim or Reprimands to spend
function devRepHtml(c) {
  const d = dlg.dev,
    r = d.rep && d.rep.id === c.id ? d.rep : null,
    rep = repOf(c),
    left = c.reprimands || 0,
    extraP = d.commend[c.id] || 0,
    extraN = c.id !== d.co ? d.shame : 0,
    e = list(c.plog).find(x => x.id === d.entry) || {},
    dirUse = how => list(e.uses).some(u => u.v.startsWith("Directive: ") && u.how === how),
    pre = {dvPos: dirUse("+") ? [1] : [], dvNeg: dirUse("!") ? [1] : []},
    q = (arr, cls) => arr.map((t, i) => html`<label class="chk"><input type="checkbox" class="${cls}" data-i="${String(i)}"${r ? " disabled" : ""}${(r || pre)[cls].includes(i) ? " checked" : ""}> ${t}</label>`);
  const h = [html`<p>Reputation ${String(rep)}: target ${String(7 + rep)}; dice at or under ${String(rep)} score 2. ${left ? html`${String(left)} Reprimands left over: complications on ${String(21 - repRange(left))} to 20.` : "Complications on 20."}</p>
    <p class="sub" style="margin:8px 0 0">Positive influences: one d20 each${extraP ? html` (+${String(extraP)} commended)` : ""}${devBedside(c) ? " (+1 Bedside Manner, p. 164)" : ""}</p>${q(repPos(), "dvPos")}
    <p class="sub" style="margin:8px 0 0">Negative influences: each adds 1 Difficulty${extraN ? html` (+${String(extraN)} shame by association)` : ""}</p>${q(REP_NEG, "dvNeg")}
    <div class="two"><span><label for="dvXP">Your own questions answered yes: positive</label><input id="dvXP" type="number" min="0" max="5" value="${String((r && r.xp) || 0)}"${r ? " disabled" : ""}></span>
    <span><label for="dvXN">negative</label><input id="dvXN" type="number" min="0" max="5" value="${String((r && r.xn) || 0)}"${r ? " disabled" : ""}></span></div>
    <p class="sub">The GM, or a published mission, may add questions of their own.</p>`];
  if (!r)
    return html`${h}<label for="dvDice">Dice, if rolled at the table (leave empty to roll here)</label><input id="dvDice" type="text" inputmode="numeric" placeholder="4 12 19">
      <div class="trkBtns"><button type="button" class="btn pri" data-dv="roll">Roll</button><button type="button" class="btn" data-dv="typed">Count the typed dice</button><button type="button" class="btn" data-dv="next">Skip the roll</button></div><p id="dvMsg" class="alert" aria-live="polite"></p>`;
  const t = r.t;
  h.push(html`<p class="out">${r.dice.length ? r.dice.join(", ") : "No dice"} against target ${String(t.target)}, Difficulty ${String(r.diff)}: ${String(t.succ)} ${t.succ === 1 ? "success" : "successes"}${t.comps ? html`, ${String(t.comps)} ${t.comps === 1 ? "complication" : "complications"}` : ""}. ${
    t.ok ? html`Acted properly: ${String(t.acclaim)} Acclaim.` : html`Reprimanded: ${String(t.reprimands)} Reprimands.`
  }</p>`);
  if (t.ok) {
    h.push(html`<p class="sub">Acclaim left: <b>${String(r.pool)}</b>. Spend it now: it can't be saved (p. 172).</p>${devSpendList(c, ACCLAIM, r.pool, "a")}`);
  } else {
    const have = r.pool;
    h.push(html`<p class="sub">Reprimands: <b>${String(have)}</b>. Buy at least one option${r.bought ? " (done)" : ""}; any left stay on their record and make the next roll riskier (p. 175).</p>${devSpendList(c, REPRIMAND, have, "r")}`);
  }
  h.push(html`<p id="dvMsg" class="alert" aria-live="polite"></p><div class="trkBtns"><button type="button" class="btn pri" data-dv="next"${!t.ok && r.pool && !r.bought ? " disabled" : ""}>${dlg.dev.i + 1 < dlg.dev.ids.length ? "Next character" : "Finish"}</button></div>`);
  return html`${h}`;
}
function devSpendList(c, opts, pool, kind) {
  const d = dlg.dev,
    rep = repOf(c),
    others = d.ids.filter(id => id !== c.id && !d.done.includes(id)).map(charById).filter(Boolean);
  return html`<div class="devSpend">${opts.map(o => {
    if (o.co && c.id !== d.co) return "";
    const cost = o.k === "rep" ? (kind === "a" ? rep + 1 : rep) : typeof o.cost === "number" ? o.cost : 0;
    if (o.k === "award" || o.k === "strip") {
      const list2 = o.k === "award" ? AWARDS.filter(a => a.cost <= pool && (a.n === "Starfleet Medal of Honor" || !list(c.awards).includes(a.n))) : AWARDS.filter(a => list(c.awards).includes(a.n));
      if (!list2.length) return "";
      return html`<div class="devOpt"><label for="dvAw-${o.k}">${o.n}</label><div class="addRow"><select id="dvAw-${o.k}">${list2.map(a => html`<option value="${a.n}">${a.n} (${String(a.cost)}): ${o.k === "award" ? a.cond : a.ben}</option>`)}</select><button type="button" class="btn" data-dv="spend" data-what="${o.k}">${o.k === "award" ? "Award it" : "Strip it"}</button></div></div>`;
    }
    if (o.k === "favor" || o.k === "antipathy")
      return html`<div class="devOpt"><label for="dvCost-${o.k}">${o.n}. ${o.s}</label><div class="addRow"><input id="dvCost-${o.k}" type="number" min="1" max="${o.k === "antipathy" ? "3" : "4"}" value="1" style="width:70px" aria-label="Cost"><input id="dvTxt-${o.k}" type="text" maxlength="60" placeholder="Who"><button type="button" class="btn" data-dv="spend" data-what="${o.k}">Take it</button></div></div>`;
    if (o.k === "commend" || o.k === "shame") {
      if (o.k === "commend" && !others.length) return "";
      return html`<div class="devOpt"><span>${o.n} (${String(cost)}). ${o.s}</span>${
        o.k === "commend" ? html`<div class="addRow"><select id="dvWho">${others.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select><button type="button" class="btn" data-dv="spend" data-what="commend" data-cost="1"${pool < 1 ? " disabled" : ""}>Commend</button></div>` : html` <button type="button" class="btn" data-dv="spend" data-what="shame" data-cost="2"${pool < 2 ? " disabled" : ""}>Take it</button>`
      }</div>`;
    }
    const used = o.k === "rep" && (kind === "a" ? c.repUpAt : c.repDownAt) === d.walk,
      off = used || (kind === "a" && cost > pool) || (o.k === "rep" && kind === "a" && rep >= 5) || (o.k === "rep" && kind === "r" && rep <= 0);
    // Status (pp. 172 and 175): add a trait, remove one, or, for the commanding officer, give the ship the trait
    const stSel =
      o.k === "status"
        ? html`<select id="dvSt-${kind}status" aria-label="Status: where the trait goes"><option value="me">Give them the trait</option><option value="off">Remove that trait from them</option>${c.id === d.co && crewShip() ? html`<option value="ship">Give ${crewShip().name} the trait (commanding officer)</option>` : ""}</select>`
        : "";
    return html`<div class="devOpt"><span>${o.n} (${String(cost)})${o.s ? ". " + o.s : ""}</span>${o.k === "status" ? html`<input id="dvTxt-${kind}status" type="text" maxlength="60" placeholder="The trait">${stSel}` : ""}<button type="button" class="btn" data-dv="spend" data-what="${o.k}" data-cost="${String(cost)}"${off ? " disabled" : ""}>Take it</button></div>`;
  })}</div>`;
}
function devRepRoll(c, typed) {
  const d = dlg.dev,
    pos = [...document.querySelectorAll("#dlgBody .dvPos:checked")].map(el => +el.dataset.i),
    neg = [...document.querySelectorAll("#dlgBody .dvNeg:checked")].map(el => +el.dataset.i),
    xp = clamp(num("dvXP", 0), 0, 5),
    xn = clamp(num("dvXN", 0), 0, 5),
    n = pos.length + xp + (d.commend[c.id] || 0) + devBedside(c),
    diff = neg.length + xn + (c.id !== d.co ? d.shame : 0);
  let dice;
  if (typed) {
    dice = ($("#dvDice").value.match(/\d+/g) || []).map(Number).filter(v => v >= 1 && v <= 20);
    if (dice.length !== n) {
      $("#dvMsg").textContent = "Type " + n + (n === 1 ? " die" : " dice") + ": one for each positive influence.";
      return;
    }
  } else dice = Array.from({length: n}, d20);
  const t = repTally({dice, rep: repOf(c), left: c.reprimands || 0, diff});
  d.rep = {id: c.id, dvPos: pos, dvNeg: neg, xp, xn, dice, diff, t, pool: t.ok ? t.acclaim : (c.reprimands || 0) + t.reprimands, bought: false};
  if (!t.ok) c.reprimands = (c.reprimands || 0) + t.reprimands;
  addLog(c.name + "'s Reputation roll: " + (dice.join(", ") || "no dice") + ", " + t.succ + " against Difficulty " + diff + ": " + (t.ok ? t.acclaim + " Acclaim." : t.reprimands + " Reprimands."), cur().id);
  if (!d.done.includes(c.id)) d.done.push(c.id);
  save();
  devDraw();
}
function devSpend(c, what, costAttr) {
  const d = dlg.dev,
    r = d && d.rep,
    msg = t => ($("#dvMsg").textContent = t);
  if (!r) return;
  const acc = r.t.ok,
    rep = repOf(c),
    award = AWARDS.find(a => a.n === ($("#dvAw-" + what) || {}).value),
    who = what === "favor" || what === "antipathy" ? $("#dvTxt-" + what).value.trim().slice(0, 60) : "",
    trait = what === "status" ? (($("#dvTxt-" + (acc ? "a" : "r") + "status") || {}).value || "").trim().slice(0, 60) : "",
    other = what === "commend" ? charById($("#dvWho").value) : null;
  let cost = +costAttr || 0;
  if (what === "award" || what === "strip") {
    if (!award) return;
    cost = award.cost;
  } else if (what === "favor" || what === "antipathy") {
    // a favor costs up to 4 Acclaim (p. 172: a ship command or high rank, not both; ruling R104), an antipathy up to 3 Reprimands (p. 175)
    cost = clamp(num("dvCost-" + what, 1), 1, what === "antipathy" ? 3 : 4);
    if (!who) return msg("Say who.");
  } else if (what === "rep") cost = acc ? rep + 1 : rep;
  else if (what === "status" && !trait) return msg("Write the trait.");
  const stWhere = what === "status" ? ($("#dvSt-" + (acc ? "a" : "r") + "status") || {}).value || "me" : "",
    ship = stWhere === "ship" ? crewShip() : null;
  if (stWhere === "off" && !list(c.traits).includes(trait)) return msg("They don't have that trait: type it as it is written on the sheet.");
  // a scar: only a reputational one, and only with Acclaim (23rd Century Campaign Guide p. 20)
  const sc = stWhere === "off" ? list(c.scars).find(x => x.name === trait) : null;
  if (sc && !(acc && sc.kind === "reputational")) return msg(sc.kind === "reputational" ? "A reputational scar goes only by spending Acclaim." : sc.kind === "emotional" ? "An emotional scar goes with a character arc, not here." : "A physical scar can't be removed this way.");
  else if (what === "commend" && !other) return;
  if (cost > r.pool) return msg("Not enough " + (acc ? "Acclaim" : "Reprimands") + ".");
  let text;
  if (what === "award") {
    c.awards = list(c.awards).concat(award.n);
    text = "awarded the " + award.n;
  } else if (what === "strip") {
    c.awards = list(c.awards).filter((n, i, a) => i !== a.indexOf(award.n));
    text = "stripped of the " + award.n;
  } else if (what === "favor" || what === "antipathy") text = what === "favor" ? "a favor from " + who : who + " now thinks poorly of them";
  else if (what === "rep") {
    c.rep = clamp(rep + (acc ? 1 : -1), 0, 5);
    if (acc) c.repUpAt = d.walk;
    else c.repDownAt = d.walk;
    text = "Reputation " + rep + " to " + c.rep;
  } else if (what === "commend") {
    d.commend[other.id] = (d.commend[other.id] || 0) + 1;
    text = "commended " + other.name + " (+1 positive influence)";
  } else if (what === "shame") {
    d.shame++;
    text = "shamed the crew by association (+1 negative influence each)";
  } else if (what === "status") {
    if (ship) {
      ship.traits = list(ship.traits).concat(trait);
      text = "a new trait for " + ship.name + ": " + trait;
    } else if (stWhere === "off") {
      c.traits = list(c.traits).filter(t => t !== trait);
      if (c.scars) c.scars = list(c.scars).filter(x => x.name !== trait); // Acclaim can remove a reputational scar (p. 20)
      text = "trait removed: " + trait;
    } else if (!acc && traumaOn()) {
      // with the optional scars rule, a status bought with Reprimands is a reputational scar (23rd Century Campaign Guide p. 20)
      scarAdd(c, trait, "reputational");
      text = "a reputational scar: " + trait;
    } else {
      c.traits = list(c.traits).concat(trait);
      text = "a new trait: " + trait;
    }
  } else text = {elevate: "elevated to officer", promote: "promoted", court: "court martial", demote: "demoted one rank", detain: "detention: sits out the next mission"}[what] || what;
  r.pool -= cost;
  if (!acc) {
    c.reprimands = Math.max(0, (c.reprimands || 0) - cost);
    r.bought = true;
  }
  addLog(c.name + (acc ? " spent " + cost + " Acclaim: " : " took " + cost + " Reprimands: ") + text + ".", cur().id);
  save();
  renderRoster();
  devDraw();
}
