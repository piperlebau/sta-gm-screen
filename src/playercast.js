// ---- the supporting cast on a phone (docs/plan/cast-tracker.md; mockup U1 to U4). The list comes ready-made from the GM
// screen (cast.js castPublic). When the GM approves, the phone becomes that character's (pub.play) until the player goes back.
let castHomeId = "", // the player's own character while they play a supporting one
  castLeft = ""; // the one just left: the next state may still say they play them
try {
  castHomeId = localStorage.getItem("sta.home") || "";
} catch (e) {}
function castSwitch(id, home) {
  castHomeId = home;
  myId = id;
  try {
    localStorage.setItem("sta.me", id);
    home ? localStorage.setItem("sta.home", home) : localStorage.removeItem("sta.home");
  } catch (e) {}
  if ($("#dlg").open) $("#dlg").close();
  connect();
}
// called with every state: true when the phone changes character, and that state isn't theirs to draw
function castSync() {
  const c = pub.me;
  if (castLeft && pub.play !== castLeft) castLeft = "";
  if (c && c.kind === "pc" && pub.play && pub.play !== castLeft) return castSwitch(pub.play, c.id), true;
  if (castHomeId && myId !== castHomeId && (!c || c.playedBy !== castHomeId)) return castSwitch(castHomeId, ""), true;
  return false;
}
async function castGoBack() {
  castLeft = myId;
  await send({t: "castback"});
  castSwitch(castHomeId, "");
}
const castRows = () => list(pub && pub.cast && pub.cast.rows);
// the buttons at the foot of the page
const pCastBtns = c =>
  html`${castHomeId ? html`<button type="button" class="btn pri" data-pa="castback">Back to my character</button>` : ""}${castRows().some(r => r.id !== c.id) && (c.kind === "pc" || castHomeId) ? html`<button type="button" class="btn" data-pa="cast">Supporting cast</button>` : ""}`;
const pImpHtml = c => (c.impDue ? html`<div class="pRow"><span>${c.name} is back: choose one improvement.</span><button type="button" class="btn go" data-pa="improve">Improve</button></div>` : "");
function pCastDlg() {
  const rows = castRows().filter(r => r.id !== pub.me.id),
    left = pub.cast.left,
    mine = r => r.byId === (castHomeId || pub.me.id),
    taken = r => r.byId && !mine(r),
    line = r => (taken(r) ? "Played by " + r.by + "'s player" : [r.sp, r.why && !r.ok && r.why !== "Not enough Crew Support" ? r.why : r.cost > 1 ? "Uses " + r.cost + " Crew Support" : bestDepts(r.dp)].filter(Boolean).join(". ")),
    grp = (cap, l) => (l.length ? html`<h3>${cap}</h3>${l.map(r => html`<button type="button" class="castT" data-cast="${r.id}"${taken(r) || !r.ok ? raw(" disabled") : ""}><b>${r.name}</b><small>${line(r)}</small></button>`)}` : "");
  openDlg(
    "Supporting cast",
    html`<div class="castL">${grp("On this mission", rows.filter(r => r.on))}${grp("Available" + (left != null ? ": " + left + " Crew Support left" : ""), rows.filter(r => !r.on && r.ok))}${grp(left === 0 ? "Unavailable: no Crew Support left" : "Unavailable: not enough Crew Support", rows.filter(r => !r.on && !r.ok))}</div>`
  );
}
onDlg("cast", b => {
  const r = castRows().find(x => x.id === b.dataset.cast);
  if (!r) return;
  const grid = (keys, o) => html`<div class="castG">${keys.map(k => html`<span>${cap(k)} <b>${String((o || {})[k] ?? 0)}</b></span>`)}</div>`,
    line = (h, v) => (v ? html`<h3>${h}</h3><p>${v}</p>` : ""),
    left = pub.cast.left;
  openDlg(
    r.name,
    html`<p>${[r.sp, r.job].filter(Boolean).join(", ")}.${r.last ? html` Last seen in <b>${r.last}</b>.` : ""}</p>
      <h3>Attributes</h3>${grid(ATTR, r.at)}<h3>Departments</h3>${grid(DEPT, r.dp)}
      ${line("Focuses", r.foc.join(", "))}${line("Values", r.val.join("; "))}${r.tal.length ? html`<h3>${AB_HEAD}</h3>${r.tal.map(x => abFold(x, {kind: "support", species: r.sp}))}` : ""}${line("Stress", r.stress ? String(r.stress) : "")}
      ${line("To play them", [r.cost ? r.cost + " Crew Support" + (left != null ? " (" + left + " left)" : "") + "." : "", r.back ? "Returning: choose one improvement." : ""].filter(Boolean).join(" "))}
      <p class="sub" id="pCastMsg" aria-live="polite"></p><div class="pEnd castAsk"><button type="button" class="btn" data-castback="1">Back</button><button type="button" class="btn pri" data-castask="${r.id}">Ask to play</button></div>`
  );
});
onDlg("castback", () => pCastDlg());
onDlg("castask", async b => {
  b.disabled = true;
  const ok = await send({t: "castask", id: b.dataset.castask});
  if ($("#pCastMsg")) $("#pCastMsg").textContent = ok ? "Asked." : "Not sent: the GM screen isn't open.";
  if (!ok) b.disabled = false;
});
// ---- the improvement of a character back in a new adventure: their player chooses it (Core p. 146)
const IMP_TILE = {value: "A value", attr: "Attribute +1", dept: "Department +1", focus: "A focus", talent: "A talent"};
function pImproveDlg() {
  const c = pub.me,
    used = k => ((c.improved || {})[k] || 0) + " of " + IMP[k],
    sub = {value: used("value") + (list(c.values).length ? "" : ". The first adds a Stress track"), attr: "Once", dept: "Once", focus: used("focus"), talent: used("talent")};
  openDlg(
    "Improve " + c.name,
    html`<div class="castL"><h3>Choose an improvement</h3>${Object.keys(IMP).filter(k => impLeft(c, k)).map(k => html`<button type="button" class="castT" data-imp="${k}"><b>${IMP_TILE[k]}</b><small>${sub[k]}</small></button>`)}</div><p class="cite">Rules: Core p. 146.</p>`
  );
}
onDlg("imp", b => {
  const c = pub.me,
    w = b.dataset.imp,
    opts = (l, o) => html`<select id="pImpV" class="pSel">${l.map(k => html`<option value="${k}">${cap(k)} ${String((o || {})[k] ?? 0)} \u2192 ${String(((o || {})[k] || 0) + 1)}</option>`)}</select>`;
  openDlg(
    IMP_TILE[w],
    html`<label for="pImpV">${{value: "The value", focus: "The focus", attr: "Which attribute", dept: "Which department", talent: "Which talent"}[w]}</label>${
      w === "attr" ? opts(ATTR, c.attributes) : w === "dept" ? opts(DEPT, c.departments) : w === "talent" ? html`<select id="pImpV" class="pSel">${backTalents(c).filter(x => talReqOf(c, x.title).ok).map(x => html`<option value="${x.title}">${x.title}</option>`)}</select><p id="pImpT"></p>` : html`<input id="pImpV" type="text" maxlength="160">`
    }<p class="sub" id="pImpMsg" aria-live="polite"></p><div class="pEnd"><button type="button" class="btn" data-impback="1">Back</button><button type="button" class="btn pri" data-impgo="${w}">Improve</button></div>`
  );
  if (w === "talent") {
    const show = () => ($("#pImpT").textContent = (talEntry($("#pImpV").value) || {}).summary || "");
    $("#pImpV").onchange = show;
    show();
  }
});
onDlg("impback", () => pImproveDlg());
onDlg("impgo", async b => {
  const v = $("#pImpV").value.trim();
  if (!v) return $("#pImpV").focus();
  b.disabled = true;
  if (await send({t: "improve", w: b.dataset.impgo, v})) return $("#dlg").close();
  b.disabled = false;
  $("#pImpMsg").textContent = "Not sent: the GM screen isn't open.";
});
