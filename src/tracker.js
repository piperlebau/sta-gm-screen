// extended task tracker
let tracks = cur().tracks;
function saveTracks() {
  cur().tracks = tracks;
  save();
}
function marks(t) {
  if (!t.bt || t.size < 2) return [];
  const a = Math.ceil(t.size / 2),
    b = a + Math.ceil((t.size - a) / 2);
  return b > a && b <= t.size ? [a, b] : [a];
}
const isC = t => t.kind === "consequence";
const isK = t => t.kind === "challenge";
function challengeHtml(t) {
  const next = t.tasks.findIndex(k => !k.done),
    done = t.tasks.filter(k => k.done).length;
  const rows = t.tasks
    .map((k, i) => {
      const locked = t.linear && !k.done && i !== next;
      return html`<div class="ktask${k.done ? " done" : ""}${locked ? " locked" : ""}"><span class="kname">
        ${t.linear ? i + 1 + ". " : ""}${k.name}</span><span class="sub">Difficulty ${k.diff}</span>
        <button class="btn" data-a="k" data-i="${i}" aria-pressed="${String(!!k.done)}"${locked ? " disabled" : ""}>
        ${k.done ? "Done" : locked ? "Locked" : "Mark done"}</button></div>`;
    })
    .join("");
  let clock = "";
  if (t.timed) {
    // Momentum or Threat buys back time on the last task, down to 1 interval (Core p. 269); t.cut: intervals cut from it
    const saveOk = t.used > 0 && (t.cut || 0) < t.per - 1;
    let bx = "";
    for (let i = 1; i <= t.intervals; i++) bx += html`<span class="bx${i <= t.used ? " on" : ""}"></span>`;
    for (let i = t.intervals + 1; i <= t.used; i++) bx += '<span class="bx on over"></span>';
    clock = html`<div class="boxes" role="img" aria-label="${t.used} of ${t.intervals} used">${raw(bx)}<span class="sub">
      ${t.used} of ${t.intervals} ${t.unit || "intervals"} used</span></div><div class="trkBtns">
      <button class="btn" data-a="att">Attempt (+${t.per})</button><button class="btn" data-a="comp">Complication (+1)</button>
      <button class="btn" data-a="saveM"${saveOk && state.momentum >= 2 ? "" : " disabled"}>Save time after a success (−1, 2 Momentum)</button>
      <button class="btn" data-a="saveT"${saveOk ? "" : " disabled"}>Save time after a failure (−1, add 2 Threat)</button></div>
      <p class="sub" style="margin:0">Each task takes ${t.per} ${t.unit || "intervals"}; saving time can bring the last one down to 1, no lower (Core p. 269).</p>`;
  }
  return html`<div class="trk" data-t="${t.id}"><div class="trkHead"><b>${t.name}</b>
    <span class="sub">Challenge, ${raw(done)} of ${t.tasks.length} key tasks${t.linear ? ", in order" : ""}</span></div>
    ${raw(rows)}${raw(clock)}${groupRow(t)}${t.alert ? html`<div class="alert">${t.alert} <button class="lnk" data-a="fx">Challenge rules</button><button class="lnk" data-a="dismiss">Dismiss</button></div>` : ""}
    <div class="trkBtns"><button class="btn" data-a="edit">Edit</button><button class="btn" data-a="remove">Remove</button></div></div>`;
}
// group challenge (Core p. 268): once someone attempts or assists a task, they can't assist again, and each further task
// they attempt is 1 Difficulty harder, adding up. t.acted counts it per character.
function groupRow(t) {
  if (!t.group) return "";
  const crew = state.chars.filter(x => x.sceneId === cur().id && isCrew(x)),
    acted = t.acted || {};
  const chip = x =>
    html`<button class="chip${acted[x.id] ? " on" : ""}" data-a="gp" data-who="${x.id}">
      ${x.name}${acted[x.id] ? ": next task +" + acted[x.id] : ""}</button>`;
  return html`<p class="sub" style="margin:6px 0 2px">Group challenge: tap someone each time they attempt or assist a task. After that they can't assist, and each further task they attempt is 1 Difficulty harder, adding up (Core p. 268).</p>
    <div class="chips">${crew.map(chip)}${Object.keys(acted).length ? html`<button class="lnk" data-a="gpclear">Clear</button>` : ""}
    </div>`;
}
function groupNote(c) {
  if (!c) return "";
  return tracks
    .filter(t => isK(t) && t.group && (t.acted || {})[c.id])
    .map(
      t =>
        "Group challenge “" +
        t.name +
        "”: " +
        c.name +
        "'s next task in it is +" +
        t.acted[c.id] +
        " Difficulty, and they can't assist in it (Core p. 268)."
    )
    .join(" ");
}
function challengeCheck(t) {
  const all = t.tasks.length && t.tasks.every(k => k.done);
  t.alert = all
    ? "Challenge complete." + (t.timed ? " " + t.used + " of " + t.intervals + " " + (t.unit || "intervals") + " used." : "")
    : t.timed && t.used >= t.intervals
      ? "Time is up: the consequence happens."
      : null;
}
function renderTracks() {
  $("#tracks").innerHTML =
    tracks
      .map(t => {
        if (isK(t)) return challengeHtml(t);
        const m = marks(t),
          word = isC(t) ? "setback" : "breakthrough";
        let boxes = "";
        for (let i = 1; i <= t.size; i++) boxes += html`<span class="bx${i <= t.done ? " on" : ""}${m.includes(i) ? " bt" : ""}"></span>`;
        // the words on the card can be tapped for a plain explanation (terms.js)
        const term = (k, w) => html`<button type="button" class="term" data-term="${k}">${raw(w)}</button>`;
        const stats = isC(t)
          ? term("consequence", "Consequence") +
            ", " +
            term("impact", "Impact") +
            " " +
            t.impact +
            ", " +
            term("tres", "Resistance") +
            " " +
            t.res
          : term("extended", "Extended task") +
            ", " +
            term("tdiff", "Difficulty") +
            " " +
            t.diff +
            ", " +
            term("tres", "Resistance") +
            " " +
            t.res;
        return html`<div class="trk" data-tips="1" data-t="${t.id}"><div class="trkHead"><b>${t.name}</b><span class="sub">${raw(stats)}
          </span></div><div class="boxes" role="img" aria-label="${t.done} of ${t.size} filled">${raw(boxes)}<span class="sub">
          ${t.done} of ${t.size}${m.length ? raw(", " + term(word, word + "s") + " at " + m.join(" and ")) : ""}</span></div>
          <p class="termTip" hidden></p>
          ${t.alert ? html`<div class="alert">${t.alert} <button class="lnk" data-a="fx">See typical effects</button><button class="lnk" data-a="dismiss">Dismiss</button></div>` : ""}
          <div class="trkBtns"><button class="btn pri" data-a="record">${isC(t) ? "Record trigger" : "Record success"}</button>
          <button class="btn" data-a="minus" aria-label="Clear one box">−</button>
          <button class="btn" data-a="plus" aria-label="Fill one box">+</button><button class="btn" data-a="edit">Edit</button>
          <button class="btn" data-a="remove">Remove</button></div></div>`;
      })
      .join("") || '<div class="sub hint" style="padding:4px 0">No extended tasks running.</div>';
  if ($("#tracksBlock")) $("#tracksBlock").hidden = !tracks.length; // on the board only while a track runs
}
function advance(t, n) {
  const before = t.done;
  t.done = Math.max(0, Math.min(t.size, t.done + n));
  const hit = marks(t).filter(b => before < b && t.done >= b),
    word = isC(t) ? "Setback" : "Breakthrough";
  if (t.done >= t.size)
    t.alert = isC(t)
      ? "Track full: the consequence happens."
      : "Complete: the extended task is done." + (hit.length ? " It also passed a breakthrough." : "");
  else if (hit.length) t.alert = word + " reached at box " + hit.join(" and ") + ". Change something about the situation.";
  saveTracks();
  renderTracks();
}
function editTrack(t) {
  const n = t || {
    name: "",
    kind: "task",
    size: 12,
    diff: 3,
    res: 0,
    impact: 4,
    bt: true,
    tasks: [],
    linear: false,
    timed: false,
    intervals: 6,
    unit: "minutes",
    per: 2
  };
  const taskText = (n.tasks || []).map(k => k.name + " | " + k.diff).join("\n");
  openDlg(
    t ? "Edit track" : "Add a track",
    html`<label for="fName">Name</label><input id="fName" type="text" value="${n.name}" placeholder="Defuse the mine">
      <label for="fKind">Kind</label><select id="fKind">
      <option value="task"${n.kind === "task" ? " selected" : ""}>Extended task (players fill it)</option>
      <option value="consequence"${n.kind === "consequence" ? " selected" : ""}>Consequence (trouble fills it)</option>
      <option value="challenge"${n.kind === "challenge" ? " selected" : ""}>Challenge (key tasks, optional time limit)</option></select>
      <div id="fTrackOnly">${field("fSize", "Boxes on the track", n.size || 12, 1, 40)}<p class="hint">The size of the job.</p>
      <div id="fTaskOnly">${field("fDiff", "Difficulty", n.diff ?? 3, 0, 6)}<p class="hint">What each roll must beat.</p></div>
      ${field("fRes", "Resistance", n.res || 0, 0, 6)}
      <p class="hint">How stubborn the job is: each success fills this many fewer boxes. Core p. 271.</p><div id="fConsOnly">
      ${field("fImpact", "Impact per trigger", n.impact || 4, 1, 8)}</div><label class="chk">
      <input id="fBt" type="checkbox"${n.bt ? " checked" : ""}> Mark the halfway and three-quarter boxes</label>
      <p class="hint">These are breakthroughs: when progress reaches a marked box, something about the job changes, and you decide what. Core p. 272.</p>
      </div><div id="fChalOnly"><label for="fTasks">Key tasks, one per line, with the Difficulty after a bar</label>
      <textarea id="fTasks" rows="4" placeholder="Bring the core to temperature | 2&#10;Inject fuel | 3&#10;Stabilise the reaction | 2">
      ${taskText}</textarea><label class="chk">
      <input id="fLin" type="checkbox"${n.linear ? " checked" : ""}> Tasks must be done in order</label><label class="chk">
      <input id="fGroup" type="checkbox"${n.group ? " checked" : ""}> Group challenge: everyone takes part, and each person's further tasks get harder (Core p. 268)</label>
      <label class="chk"><input id="fTimed" type="checkbox"${n.timed ? " checked" : ""}> Under time pressure</label><div id="fTimeOnly">
      <div class="two"><span>${field("fInt", "Intervals available", n.intervals || 6, 1, 40)}</span><span>
      <label for="fUnit">Each interval is</label><input id="fUnit" type="text" value="${n.unit || "minutes"}" placeholder="minutes"></span>
      </div>${field("fPer", "Intervals per attempt", n.per || 2, 1, 10)}</div></div>`,
    t ? "Save" : "Add",
    () => {
      const kind = $("#fKind").value,
        name = $("#fName").value.trim();
      if (kind === "challenge") {
        const old = (t && t.tasks) || [],
          tasks = $("#fTasks")
            .value.split("\n")
            .map(l => l.trim())
            .filter(Boolean)
            .slice(0, 12)
            .map((l, i) => {
              const [nm, d] = l.split("|");
              const k = {name: nm.trim() || "Task " + (i + 1), diff: Math.max(0, Math.min(9, parseInt(d, 10) || 2)), done: false};
              const o = old.find(x => x.name === k.name);
              if (o) k.done = o.done;
              return k;
            });
        const v = {
          name: name || "Challenge",
          kind,
          tasks: tasks.length ? tasks : [{name: "Key task", diff: 2, done: false}],
          linear: $("#fLin").checked,
          group: $("#fGroup").checked,
          timed: $("#fTimed").checked,
          intervals: Math.max(1, Math.min(40, num("fInt", 6))),
          unit: $("#fUnit").value.trim() || "intervals",
          per: Math.max(1, Math.min(10, num("fPer", 2)))
        };
        if (t) Object.assign(t, v);
        else tracks.push((t = Object.assign({id: "t" + Date.now(), used: 0, alert: null}, v)));
        challengeCheck(t);
      } else {
        const v = {
          name: name || "Extended task",
          kind,
          size: Math.max(1, Math.min(40, num("fSize", 12))),
          diff: num("fDiff", 3),
          res: Math.max(0, num("fRes", 0)),
          impact: num("fImpact", 4),
          bt: $("#fBt").checked
        };
        if (t) {
          Object.assign(t, v);
          t.done = Math.min(t.done || 0, t.size);
        } else tracks.push(Object.assign({id: "t" + Date.now(), done: 0, alert: null}, v));
      }
      saveTracks();
      renderTracks();
    },
    () => {
      const k = $("#fKind").value,
        c = k === "consequence",
        ch = k === "challenge";
      $("#fTrackOnly").hidden = ch;
      $("#fChalOnly").hidden = !ch;
      $("#fTaskOnly").hidden = c;
      $("#fConsOnly").hidden = !c;
      $("#fTimeOnly").hidden = !$("#fTimed").checked;
    }
  );
}
function recordOn(t) {
  // a squad working on an extended task: +1 Impact for every two members standing (Allies and Adversaries p. 11; R150)
  const sqs = squadsOn() ? state.chars.filter(x => x.squad && x.sceneId === cur().id && !x.defeated) : [],
    sqI = () => (sqs.find(x => x.id === ($("#rSq") || {}).value) ? sqBonus(sqs.find(x => x.id === $("#rSq").value)) : 0);
  const calc = () =>
    isC(t)
      ? Math.max(1, t.impact - t.res) + Math.max(0, Math.min(3, num("rThreat", 0)))
      : Math.max(0, Math.max(1, num("rDept", 3) - t.res) + sqI() + Math.floor(Math.max(0, num("rMom", 0)) / 2) - Math.max(0, num("rComp", 0)));
  openDlg(
    isC(t) ? "Record trigger: " + t.name : "Record success: " + t.name,
    html`${
      isC(t)
        ? field("rThreat", "Threat spent to worsen it (0 to 3, from the pool)", 0, 0, 3)
        : raw(
            field("rDept", "Department rating used (or the ship's, if it assisted)", 3, 0, 5) +
              field("rMom", "Momentum spent on additional progress (2 per extra box)", 0, 0, 12, 2) +
              field("rMomR", "How much of it came straight from this roll, not the pool", 0, 0, 12) +
              field("rComp", "Complications used to reduce Impact", 0, 0, 5)
          )
    }${!isC(t) && sqs.length ? html`<label for="rSq">Worked by a squad</label><select id="rSq"><option value="">No squad</option>${sqs.map(x => html`<option value="${x.id}">${x.name}: Impact +${String(sqBonus(x))}</option>`)}</select>` : ""}<p id="rOut" class="out"></p>${guideOn() ? raw(guideTrack(t)) : ""}
      <p class="sub">Impact = rating, less Resistance ${t.res} (never below 1)${isC(t) ? ", plus Threat." : ", plus 1 per 2 Momentum, less 1 per complication."}</p>`,
    "Fill boxes",
    () => {
      // Momentum may come from this roll, the pool or both (Core p. 261), so only the pool's part is taken from it: 2 a box
      // (p. 271). A consequence takes 1 to 3 Threat (p. 331)
      const p = trackPay(t);
      if (p.short) return;
      if (p.mom) state.momentum -= p.mom;
      if (p.thr) {
        state.threat -= p.thr;
        threatSpent(p.thr); // The Will of the Prophets (play.js)
      }
      if (p.mom || p.thr) {
        addLog(t.name + ": spent " + (p.mom ? p.mom + " Momentum from the pool on extra progress." : p.thr + " Threat to worsen it."), cur().id);
        save();
        pools();
      }
      advance(t, calc());
    },
    () => {
      const n = calc(),
        p = trackPay(t);
      $("#rOut").textContent =
        "Fills " +
        n +
        (n === 1 ? " box" : " boxes") +
        ". Track goes from " +
        t.done +
        " to " +
        Math.min(t.size, t.done + n) +
        " of " +
        t.size +
        "." +
        (p.mom ? " Takes " + p.mom + " Momentum from the pool (" + state.momentum + " now), the rest from the roll." : "") +
        (p.thr ? " Takes " + p.thr + " Threat from the pool (" + state.threat + " now)." : "") +
        (p.short ? " The pool only has " + (isC(t) ? state.threat + " Threat." : state.momentum + " Momentum.") : "");
      $("#rOut").className = p.short ? "alert" : "out";
      $("#dlgOk").disabled = p.short;
    }
  );
}
// what recording progress takes from the pools: whole boxes of Momentum (2 each), or the Threat spent on a consequence
function trackPay(t) {
  const all = isC(t) ? 0 : 2 * Math.floor(Math.max(0, num("rMom", 0)) / 2),
    mom = Math.max(0, all - (isC(t) ? 0 : clamp(num("rMomR", 0), 0, all))),
    thr = isC(t) ? Math.max(0, Math.min(3, num("rThreat", 0))) : 0;
  return {mom, thr, short: mom > state.momentum || thr > state.threat};
}
$("#addTrack").onclick = () => editTrack(null);
$("#groupStress").onclick = () => groupStressDlg(); // positions.js (Core p. 277); board.js closes the menu
$("#tracks").addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]");
  if (!b) return;
  const t = tracks.find(x => x.id === b.closest(".trk").dataset.t);
  if (!t) return;
  const a = b.dataset.a;
  if (isK(t) && ["k", "att", "saveM", "saveT", "comp", "gp", "gpclear"].includes(a)) {
    if (a === "gp") {
      t.acted = t.acted || {};
      t.acted[b.dataset.who] = (t.acted[b.dataset.who] || 0) + 1;
    } else if (a === "gpclear") t.acted = {};
    else if (a === "k") {
      const k = t.tasks[+b.dataset.i];
      if (k) k.done = !k.done;
    } else if (a === "att") {
      t.used += t.per;
      t.cut = 0;
    } else if (a === "saveM" || a === "saveT") {
      // after a success, 2 Momentum; after a failure, add 2 Threat (Core p. 269)
      if (!(t.used > 0 && (t.cut || 0) < t.per - 1) || (a === "saveM" && state.momentum < 2)) return;
      if (a === "saveM") state.momentum -= 2;
      else state.threat += 2;
      t.used -= 1;
      t.cut = (t.cut || 0) + 1;
      addLog(t.name + ": time saved, " + (a === "saveM" ? "2 Momentum spent." : "2 Threat added."), cur().id);
      pools();
    }
    else if (a === "comp") t.used += 1;
    challengeCheck(t);
    saveTracks();
    renderTracks();
    return;
  }
  if (a === "record") recordOn(t);
  else if (a === "plus") advance(t, 1);
  else if (a === "minus") {
    t.done = Math.max(0, t.done - 1);
    t.alert = null;
    saveTracks();
    renderTracks();
  } else if (a === "edit") editTrack(t);
  else if (a === "dismiss") {
    t.alert = null;
    saveTracks();
    renderTracks();
  } else if (a === "fx") openDetail(isK(t) ? "challenge-structures" : isC(t) ? "extended-consequences" : "gm-extended-tasks");
  else if (a === "remove") {
    if (b.dataset.sure) {
      tracks = tracks.filter(x => x !== t);
      saveTracks();
      renderTracks();
    } else {
      b.dataset.sure = "1";
      b.textContent = "Tap again to remove";
    }
  }
});
