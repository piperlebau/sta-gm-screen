// ---- roll log: recent rolls per scene, optionally shared with players by the table server
// opts.gm: a GM-only line, never sent to the phones (server.js): a secret the players mustn't see in the shared log, like a
// hidden weapon, a lie, a held action or a cloaked ship (council review 12-16). The GM can also hide any line in All rolls.
function addLog(text, sceneId, id, opts) {
  const e = state.log.find(x => id && x.id === id),
    gm = !!(opts && opts.gm);
  if (e) {
    e.text = text;
    e.t = Date.now();
    if (gm) e.gm = true;
  } else {
    state.log.push(Object.assign({id: id || uid(), t: Date.now(), sceneId: sceneId || cur().id, text: String(text).slice(0, 300)}, gm ? {gm: true} : {}));
    if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
  }
  save();
  renderLog();
}
const logTime = t => {
  try {
    return new Date(t).toLocaleTimeString([], {hour: "numeric", minute: "2-digit"});
  } catch (e) {
    return "";
  }
};
function renderLog() {
  const el = document.getElementById("logRow");
  if (!el) return;
  const mine = state.log
    .filter(x => x.sceneId === cur().id)
    .slice(-4)
    .reverse();
  el.innerHTML = html`${mine.length ? mine.map(x => html`<span class="logItem">${x.gm ? html`<i class="logGm">GM only</i> ` : ""}${x.text}</span>`) : html`<span class="sub">No rolls yet in this scene.</span>`}${state.log.length ? html`<button class="lnk" id="logAll">All rolls</button>` : ""}`;
}
function logDrawer() {
  const rows = state.log
    .slice()
    .reverse()
    .map(x => {
      const i = state.scenes.findIndex(s => s.id === x.sceneId);
      return html`<li><span class="sub">${logTime(x.t)}${i >= 0 ? html`, ${sceneLabel(state.scenes[i], i)}` : ""}</span>${x.gm ? html` <i class="logGm">GM only</i>` : ""}<br>${x.text}${
        state.shareLog ? html` <button type="button" class="lnk" data-lgm="${x.id}">${x.gm ? "Show to players" : "Hide from players"}</button>` : ""
      }</li>`;
    })
    .join("");
  showDrawer(
    "Rolls",
    html`<label class="chk">
      <input id="logShare" type="checkbox"${state.shareLog ? " checked" : ""}> Show rolls to players (their own scene only)</label>
      <p class="sub">NPC rolls are shown without target numbers. Only works with the table server on this computer.</p>
      ${rows ? html`<ul class="logList">${raw(rows)}</ul>` : html`<p>No rolls yet.</p>`}${rows ? html`<div class="trkBtns"><button class="btn" data-lg="clear">Clear the log</button></div>` : ""}`,
    ""
  );
}
document.addEventListener("click", ev => {
  if (ev.target.id === "logAll") logDrawer();
});
$("#dbody").addEventListener("change", ev => {
  if (ev.target.id === "logShare") {
    state.shareLog = ev.target.checked;
    save();
  }
});
// one line kept from the players, or shown to them again
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-lgm]");
  if (!b) return;
  const e = state.log.find(x => x.id === b.dataset.lgm);
  if (!e) return;
  if (e.gm) delete e.gm;
  else e.gm = true;
  save();
  renderLog();
  logDrawer();
});
onDrawer("lg=clear", b => {
  if (!b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = "Tap again to clear";
    return;
  }
  state.log = [];
  save();
  renderLog();
  closeDetail();
});
