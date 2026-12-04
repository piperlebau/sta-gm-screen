// ---- published adventures (data/adventures.json, own-words notes; ADVENTURES is put in by build.py). "Prepare from an
// adventure" makes prepared scenes from the ones the GM ticks, with their notes and NPCs (hidden). A scene made this way
// keeps sc.adv = {a: adventure id, s: scene id, r: "pass" | "fail" | ""}; its row in the Scene view opens the GM's own
// PDF at the scene's pages (viewer.js; nothing from the book is stored) and, for a test, records whether it was passed.
const advOf = sc => (sc && sc.adv ? ADVENTURES.find(a => a.id === sc.adv.a) || null : null);
const advSceneOf = sc => {
  const a = advOf(sc);
  return a ? a.scenes.find(x => x.id === sc.adv.s) || null : null;
};
// ticked to start with: the first act's scenes not yet in the campaign (each prepared scene adds a tab)
const advFirst = a => a.scenes.filter(s => /^Act 1\b/.test(s.name)).map(s => s.id);
// scenes already made from adventure a: scene id → the campaign's scene
const advMade = a => new Map(state.scenes.filter(x => x.adv && x.adv.a === a.id).map(x => [x.adv.s, x]));
const advPassed = a => state.scenes.filter(x => x.adv && x.adv.a === a.id && x.adv.r === "pass").length;
const advTried = a => state.scenes.filter(x => x.adv && x.adv.a === a.id && (x.adv.r === "pass" || x.adv.r === "fail")).length;
function advDlg() {
  const a = ADVENTURES[0];
  if (!a) return;
  const made = advMade(a);
  openDlg(
    "Prepare from an adventure",
    html`<p><b>${a.title}</b>: ${a.blurb}</p><p class="hint">Tick the scenes to prepare. Each becomes a prepared scene with notes in our own words, its NPCs (hidden) and buttons that open your PDF at its pages. Each also adds a tab, so prepare a few at a time: Act 1 is ticked to start. Skip any you won't run, come back for more later, and add your own scenes between them.</p>
      <div id="advList">${a.scenes.map(
        s =>
          html`<label class="chk"><input type="checkbox" data-adv="${s.id}"${made.has(s.id) ? " disabled" : advFirst(a).includes(s.id) ? " checked" : ""}> ${s.name}${
            made.has(s.id) ? html`<span class="hint">: already in the campaign</span>` : ""
          }</label>`
      )}</div><p class="cite">${BOOKS[a.book].title}, pp. ${a.pages}. The page buttons need it in My rulebooks.</p>`,
    "Prepare the ticked scenes",
    () => {
      const ids = [...document.querySelectorAll("#advList input[data-adv]:checked:not(:disabled)")].map(x => x.dataset.adv);
      if (ids.length) advPrepare(a, ids);
    },
    null
  );
}
function advPrepare(a, ids) {
  const back = state.active,
    made = [];
  for (const s of a.scenes.filter(x => ids.includes(x.id))) {
    const ns = Object.assign(newScene(s.name), {prep: true, notes: s.text, adv: {a: a.id, s: s.id, r: ""}});
    state.scenes.push(ns);
    made.push(ns);
    for (const n of list(s.npcs)) {
      const e = byId["npc-" + n.id];
      if (!e || !e.npc) continue;
      for (let i = 0; i < n.n; i++) state.chars.push(Object.assign(fromNpc(e.npc, n.n > 1 ? e.title + " " + (i + 1) : e.title), {sceneId: ns.id, hidden: true}));
    }
  }
  if (!made.length) return;
  addLog("Prepared " + made.length + " scene" + (made.length > 1 ? "s" : "") + " from " + a.title + ".", state.scenes[back].id);
  switchScene(state.scenes.indexOf(made[0]));
}
function renderAdvRow() {
  const row = $("#advRow"),
    sc = cur(),
    a = advOf(sc),
    s = advSceneOf(sc);
  row.hidden = !s;
  if (!s) return (row.innerHTML = "");
  const bk = BOOKS[a.book],
    reads = list(s.read),
    btn = (p, read) =>
      html`<button type="button" class="btn${read ? " pri" : ""}" data-advp="${String(p)}" aria-label="${read ? "Read aloud: " : ""}${bk.title}, page ${String(p)}">${read ? "Read aloud, p. " : "p. "}${String(p)}</button>`,
    tally =
      s.test || s.id === "act3"
        ? html`<span class="sub">Tests passed: ${String(advPassed(a))} of ${String(advTried(a))} tried (the book asks for ${String(a.pass)} of ${String(a.tests)})</span>`
        : "";
  row.innerHTML = html`<span class="rl">Adventure</span>${reads.map(p => btn(p, true))}${list(s.pages).map(p => btn(p, false))}${
    s.test
      ? html`<span class="advRes" role="group" aria-label="Test result">${[
          ["pass", "Passed"],
          ["fail", "Failed"]
        ].map(([v, t]) => html`<button type="button" class="btn" data-advr="${v}" aria-pressed="${String(sc.adv.r === v)}">${t}</button>`)}</span>`
      : ""
  }${tally}`;
}
$("#advRow").addEventListener("click", ev => {
  const sc = cur(),
    a = advOf(sc);
  if (!a) return;
  const p = ev.target.closest("[data-advp]");
  if (p) return void showPdf(+p.dataset.advp, a.book);
  const r = ev.target.closest("[data-advr]");
  if (!r) return;
  // a second tap on the chosen result clears it
  sc.adv.r = sc.adv.r === r.dataset.advr ? "" : r.dataset.advr;
  save();
  renderAdvRow();
});
