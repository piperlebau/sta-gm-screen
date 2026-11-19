// ---- roll log: recent rolls per scene, optionally shared with players by the table server
function addLog(text, sceneId, id) {
  const e = state.log.find(x => id && x.id === id);
  if (e) {
    e.text = text;
    e.t = Date.now();
  } else {
    state.log.push({id: id || uid(), t: Date.now(), sceneId: sceneId || cur().id, text: String(text).slice(0, 300)});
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
    .slice(-2)
    .reverse();
  el.innerHTML =
    (mine.length
      ? mine.map(x => '<span class="logItem">' + esc(x.text) + "</span>").join("")
      : '<span class="sub">No rolls yet in this scene.</span>') +
    (state.log.length ? '<button class="lnk" id="logAll">All rolls</button>' : "");
}
function logDrawer() {
  const rows = state.log
    .slice()
    .reverse()
    .map(x => {
      const i = state.scenes.findIndex(s => s.id === x.sceneId);
      return (
        '<li><span class="sub">' +
        esc(logTime(x.t)) +
        (i >= 0 ? ", " + esc(sceneLabel(state.scenes[i], i)) : "") +
        "</span><br>" +
        esc(x.text) +
        "</li>"
      );
    })
    .join("");
  showDrawer(
    "Rolls",
    '<label class="chk"><input id="logShare" type="checkbox"' +
      (state.shareLog ? " checked" : "") +
      "> Show rolls to players (their own scene only)</label>" +
      '<p class="sub">NPC rolls are shown without target numbers. Only works with the table server on this computer.</p>' +
      (rows ? '<ul class="logList">' + rows + "</ul>" : "<p>No rolls yet.</p>") +
      (rows ? '<div class="trkBtns"><button class="btn" data-lg="clear">Clear the log</button></div>' : ""),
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
$("#dbody").addEventListener("click", ev => {
  const b = ev.target.closest('[data-lg="clear"]');
  if (!b) return;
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
