// ==== The guide: one template for every guide on the GM screen (the owner, 2027-01-01). The step by step sheets (sheetdata.js), the gamemaster
// advice and rules pages (data/*.json) and the first session walkthrough (guide.js) are all turned into the same record here, and one function
// draws each size of it. A screen only says which guide, which step and where it goes. No guide text is written in this file.
//   record: {id, title, pages, page, manual, steps: [{t, note, act: [label, run], done}], more: [entry ids]}
//   sizes:  guideLine (the step alone), guideBand (the step, its detail, its button and its rules), guidePage (every step), guideIndex (every guide)

// rules and advice that belong beside one step, or beside a whole guide
// keys: a guide, or a guide and the step's place in its full sheet (optional steps counted, so the keys hold when one is switched on)
const GUIDE_MORE = {
  "task.2": ["setting-difficulty", "gm-difficulty", "gm-traits", "when-to-roll"],
  "task.3": ["buying-dice", "momentum-spends", "determination"],
  "task.4": ["assistance", "ship-assist"],
  "task.7": ["risk-cost-consequence", "complications", "success-at-cost", "momentum-spends"],
  "hit.1": ["attack", "weapons-table", "weapon-stats"],
  "hit.2": ["attack", "opposed-tasks", "cover-prone", "zones-and-range"],
  "hit.3": ["combat-momentum", "injuries", "armour"],
  "hit.4": ["stress", "npc-harm", "npc-categories"],
  "hit.7": ["healing", "injuries"],
  "round.1": ["rounds-and-turns", "npc-escalation"],
  "round.2": ["major-actions", "minor-actions", "movement-terrain"],
  "round.4": ["rounds-and-turns", "paying-with-threat", "spending-threat"],
  "pools.2": ["momentum-spends", "combat-momentum", "obtaining-gear"],
  "pools.5": ["gaining-threat", "threat-basics"],
  "pools.6": ["spending-threat", "narrative-threat", "hazard-costs", "npc-escalation"],
  "ship.2": ["stations", "standard-ship-actions", "going-to-warp"],
  "ship.3": ["ship-attack", "ship-weapons", "ship-range"],
  "ship.4": ["ship-damage", "ship-momentum"],
  "ship.5": ["breaches", "ship-damage", "reactor-breach"],
  "ship.6": ["repairs", "breaches"],
  extended: ["gm-extended-tasks", "extended-consequences", "challenge-structures", "breakthroughs"],
  start: ["scene-flow", "gm-traits", "directives", "gaining-threat"],
  "scene-flow": ["gm-traits", "when-to-roll", "risk-cost-consequence", "narrative-threat"]
};
// which of the lines with this scene's numbers goes beside which step (guidetext.js and guide.js write them)
const GUIDE_LIVE = {
  "task.1": ["target"],
  "task.2": ["count"],
  "task.3": ["pool", "det"],
  "task.4": ["assist"],
  "task.5": ["focus", "range"],
  "hit.2": ["pool", "target"],
  "hit.3": ["effect"],
  "hit.4": ["avoid"],
  "hit.5": ["lands"],
  "ship.3": ["pool", "target"],
  "ship.4": ["dmg", "shields"],
  "ship.5": ["shaken"]
};
// every guide, by what is happening
const GUIDE_GROUPS = [
  ["Session", ["first", "start", "end"]],
  ["Scene", ["scene-flow", "gm-traits", "gm-values", "det"]],
  ["Rolls", ["task", "gm-difficulty", "risk-cost-consequence", "extended", "gm-extended-tasks", "extended-consequences", "challenge-structures"]],
  ["Talking", ["social"]],
  ["Fights", ["round", "hit", "ship"]],
  ["Momentum and Threat", ["pools", "gaining-threat", "spending-threat", "narrative-threat", "hazard-costs"]],
  ["NPCs", ["npc-categories", "npc-allies", "creating-npcs", "npc-escalation", "npc-abilities-explained", "npc-special-rules", "creature-rules", "immune-invulnerable"]]
];
function guideOf(id) {
  const s = SHEETS.find(x => x.id === id);
  if (s)
    return {
      id,
      title: s.title,
      pages: s.pages,
      page: s.page,
      manual: ["start", "end", "det", "extended", "pools"].includes(id), // nothing on the screen shows which step this is, so the GM moves it on
      steps: sheetSteps(s).map(st => ({n: s.steps.indexOf(st) + 1, t: st.t, note: st.note || "", act: st.act && ACTS[st.act] ? [ACTS[st.act][0], () => runAct(st.act)] : null})),
      more: [...new Set([...s.more, ...(GUIDE_MORE[id] || [])])]
    };
  if (id === "first")
    return {
      id,
      title: "Your first session",
      pages: "",
      steps: walkSteps().map(w => ({
        t: w.title + ".",
        note: w.text,
        done: !!w.done,
        act: w.act && [
          w.act[0],
          () => {
            state.guideDone = state.guideDone || {};
            w.act[1]();
            state.guideDone = Object.assign({}, state.guideDone);
            save();
          }
        ]
      })),
      more: ["scene-flow", "task-roll", "threat-basics"]
    };
  const e = byId[id];
  if (!e) return null;
  const st = list(e.steps);
  return {
    id,
    title: e.title,
    pages: "p. " + e.page,
    page: e.page,
    manual: st.length > 1,
    steps: st.length ? st.map(t => ({t, note: ""})) : [{t: e.summary, note: String(e.explain || "").split("\n")[0]}],
    more: [id, ...(GUIDE_MORE[id] || [])]
  };
}
const guideKey = (g, i) => g.id + "." + (g.steps[i].n || i + 1);
function guideRules(g, i, also) {
  const ids = [...list(also), ...(GUIDE_MORE[guideKey(g, i)] || g.more)];
  return ids.filter(x => byId[x]);
}
const guideLive = (g, i, on) => (on ? list(GUIDE_LIVE[guideKey(g, i)]).map(k => guideLines[k]).filter(Boolean).join(" ") : "");
const guideMarks = (g, at) =>
  g.steps.length > 1
    ? html`<div class="k-guide-steps" role="group" aria-label="Steps">${g.steps.map((s, i) => html`<button type="button" data-gn="${String(i)}" class="${i === at ? "on" : s.done || (g.id !== "first" && i < at) ? "was" : ""}" aria-label="Step ${String(i + 1)}${s.done ? ", done" : ""}"${i === at ? raw(' aria-current="step"') : ""}>${String(i + 1)}</button>`)}</div>`
    : "";
const guideStep = (g, i, live, who) => html`<p class="k-guide-do">${g.steps[i].t}</p>${who ? html`<p class="k-guide-live">${who}</p>` : ""}${live ? html`<p class="k-guide-live">${live}</p>` : ""}${g.steps[i].note ? html`<p class="k-guide-note">${g.steps[i].note}</p>` : ""}`;
const guideLinks = ids => (ids.length ? html`<div class="k-guide-rules"><span>Rules</span>${ids.map(x => html`<button type="button" data-grule="${x}">${byId[x].title}</button>`)}</div>` : "");
// the step alone: the line at the foot. With the band open, which shows this step, the line shows the one after it
function guideLine(g, i, open) {
  if (open) return html`<i><b>Then</b></i><span>${g.steps[i + 1] ? g.steps[i + 1].t : "This is the last step."}</span>`;
  return html`<i>${g.steps.length > 1 ? html`Step<b>${String(i + 1)} of ${String(g.steps.length)}</b>` : html`<b>Guide</b>`}</i><span>${g.steps[i].t}</span>`;
}
// the step with everything it needs. o: {live: this window's numbers are for this guide, who: a line about now, free: no window is open, back: the GM picked this guide}
function guideBand(g, i, o) {
  const st = g.steps[i];
  return html`<section class="k-guide" aria-label="Guide: ${g.title}">
    <header><h3>${g.title}</h3>${guideMarks(g, i)}<div class="k-guide-nav">${o.back ? html`<button type="button" data-gid="">Back to now</button>` : ""}${g.steps.length > 1 ? html`<button type="button" data-gpage="${g.id}">Every step</button>` : ""}<button type="button" data-gid="*">All guides</button><button type="button" data-gclose="1">Close</button></div></header>
    <div class="k-guide-body"><div class="k-guide-text">${guideStep(g, i, guideLive(g, i, o.live), o.who)}</div>
    <div class="k-guide-acts">${st.act && o.free && !st.done ? html`<button type="button" class="k-guide-act" data-gact="${String(i)}">${st.act[0]}</button>` : ""}${g.manual && i < g.steps.length - 1 ? html`<button type="button" class="k-guide-next" data-gn="${String(i + 1)}">Next step</button>` : ""}${g.page ? html`<button type="button" class="k-guide-pg" data-gpg="${String(g.page)}">Core ${g.pages}</button>` : ""}</div></div>
    ${guideLinks(guideRules(g, i, o.also))}</section>`;
}
// every step, for the reading pane
function guidePage(g, at, o) {
  return html`<div class="k-guide-page">${g.steps.map((s, i) => html`<section${i === at ? raw(' class="on" aria-current="step"') : ""}><b class="n">${s.done ? "✓" : String(i + 1)}</b><div>${guideStep(g, i, guideLive(g, i, o.live))}${s.act && o.free && !s.done ? html`<button type="button" class="k-guide-act" data-gact="${String(i)}">${s.act[0]}</button>` : ""}</div></section>`)}${guideLinks(g.more.filter(x => byId[x] && x !== g.id))}</div>`;
}
function guideIndex() {
  return html`<div class="k-guide-index">${GUIDE_GROUPS.map(([n, ids]) => html`<section><h3>${n}</h3>${ids.map(guideOf).filter(Boolean).map(g => html`<button type="button" data-gid="${g.id}">${g.title}</button>`)}</section>`)}</div>`;
}
