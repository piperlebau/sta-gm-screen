// ---- characters players send from their own devices (local table server only)
function pcFromSheet(s) {
  return Object.assign(
    {
      id: uid(),
      kind: "pc",
      sceneId: cur().id,
      stress: 0,
      det: 1,
      protection: 0,
      injuries: [],
      defeated: false,
      acted: false,
      attacks: [],
      special: []
    },
    s
  );
}
function playerNewPc(a) {
  state.requests = (state.requests || []).filter(r => r.cid !== a.cid);
  if (state.requests.length >= 10) return;
  const chk = a.sheet && a.sheet.kind === "sta2e-character" ? checkCharacter(a.sheet) : null;
  if (chk) chk.text += campCheck(a.sheet);
  state.requests.push({id: uid(), cid: String(a.cid || "").slice(0, 40), sheet: cleanSheet(a.sheet), at: Date.now(), check: chk});
  save(true);
  renderReqs();
}
function playerEditPc(a, c) {
  if (!c) return;
  const s = cleanSheet(a.sheet),
    oldVals = list(c.values);
  delete s.open; // what is still open is kept here, and changes only through playerDefine
  Object.assign(c, s);
  c.stress = Math.min(c.stress, c.stressMax || c.stress);
  // Trauma (play.js): the phone sends the base maximum Stress; a reworded Trauma keeps its mark (rules.js keepMarks)
  if (c.kind === "pc") {
    if (s.stressMax != null) c.tsm = 0;
    c.trauma = keepMarks(oldVals, c.values, c.trauma);
    c.tcross = keepMarks(oldVals, c.values, c.tcross).filter(v => c.trauma.includes(v));
    c.scars = list(c.scars).filter(x => list(c.traits).includes(x.name));
    traumaSync(c, traumaOn());
  }
  addLog(c.name + " updated their character sheet.", c.sceneId);
  save();
  renderRoster();
  renderScene();
}
// Creation in Play: the player names something left open, during play (Core p. 143). A value gives 1 Determination
// straight away; a department takes one of the ratings still left (3, 2, 2, 1).
function playerDefine(a, c) {
  const o = c && c.open;
  if (!o) return;
  const what = String(a.what || ""),
    text = String(a.text || "")
      .trim()
      .slice(0, what === "value" ? 160 : 60);
  let said = "";
  if (what === "value" && o.values > 0 && text) {
    c.values = list(c.values).concat(text);
    o.values--;
    const g = detAdd(c, 1);
    said = c.name + " names the value \u201c" + text + "\u201d and gains 1 Determination (Core p. 143)." + (g.lost ? "" : detChanged(c, 1).text);
  } else if (what === "focus" && o.focuses > 0 && text) {
    c.focuses = list(c.focuses).concat(text);
    o.focuses--;
    said = c.name + " names a focus: " + text + ".";
  } else if (what === "talent" && o.talents > 0 && text) {
    const t = talentSpecial("", [text]);
    c.special = list(c.special).concat(t);
    o.talents--;
    said = c.name + " takes the talent " + text + ".";
  } else if (what === "dept" && DEPT.includes(a.dept) && !(c.departments || {})[a.dept] && o.depts.includes(+a.n)) {
    c.departments[a.dept] = +a.n;
    o.depts.splice(o.depts.indexOf(+a.n), 1);
    said = c.name + " sets " + cap(a.dept) + " at " + a.n + ".";
  } else return;
  if (!o.values && !o.focuses && !o.talents && !o.depts.length) delete c.open;
  addLog(said, c.sceneId);
  save();
  renderRoster();
  renderScene();
}
function reqSummary(s) {
  return html`<p class="sub">${s.species ? html`${s.species}, ` : ""}${ATTR.map(k => cap(k) + " " + s.attributes[k]).join(", ")}</p>
    <p class="sub">${DEPT.map(k => cap(k) + " " + s.departments[k]).join(", ")}, Stress ${s.stressMax}</p>
    ${s.focuses.length ? html`<p class="sub">Focuses: ${s.focuses.join(", ")}</p>` : ""}${s.values.length ? html`<p class="sub">Values: ${s.values.join("; ")}</p>` : ""}${s.traits.length ? html`<p class="sub">Traits: ${s.traits.join(", ")}</p>` : ""}${list(s.special).length ? html`<p class="sub">Talents and abilities: ${s.special.map(x => x.name).join(", ")}</p>` : ""}${s.role || s.rank ? html`<p class="sub">${[s.rank, s.role].filter(Boolean).join(", ")}</p>` : ""}${s.open ? html`<p class="sub">Open for play: ${cipOpenText(s.open)}.</p>` : ""}`;
}
function renderReqs() {
  renderIncoming();
  if ($("#dlg").open && $("#reqList")) openReqs(openReqs.only);
}
// the approval dialog: every waiting character, or one (Look first in the Incoming tray)
function openReqs(only) {
  openReqs.only = only || "";
  const rs = (state.requests || []).filter(r => !only || r.id === only);
  if (!rs.length) return closeDlg();
  openDlg(
    "Characters from players",
    html`<div id="reqList">
      ${rs.map(r => html`<div class="card"><b>${r.sheet.name}</b>${r.check ? html`<p class="${r.check.ok ? "sub" : "alert"}">${r.check.ok ? "\u2713 " : "\u26a0 "}${r.check.text}</p>` : ""}${reqSummary(r.sheet)}<div class="cardBtns"><button type="button" class="btn pri" data-rq="ok" data-id="${r.id}">Add to this scene</button><button type="button" class="btn" data-rq="open" data-id="${r.id}">Add and open sheet</button><button type="button" class="btn" data-rq="no" data-id="${r.id}">Decline</button></div></div>`)}
      </div><p class="sub">Adding sends the character to that player's device. Declining tells them it was not added.</p>`
  );
}
onDlg("rq", b => reqAct(b.dataset.id, b.dataset.rq));
function reqAct(id, how) {
  const rs = state.requests || [],
    r = rs.find(x => x.id === id);
  if (!r) return;
  if (how === "look") return openReqs(id);
  state.requests = rs.filter(x => x !== r);
  if (how === "no") {
    save();
    playerReply({cid: r.cid}, {kind: "pc", ok: false, name: r.sheet.name});
    renderReqs();
    return;
  }
  const c = pcFromSheet(r.sheet);
  // the device that sent it: when it connects without a character (it missed the answer, or reloaded), the server
  // tells it which character is its own. Never sent to phones.
  if (r.cid) c.ownerCid = String(r.cid).slice(0, 64);
  state.chars.push(c);
  addLog(c.name + " joined the crew.", c.sceneId);
  openCard = c.id;
  save();
  renderRoster();
  renderScene();
  playerReply({cid: r.cid}, {kind: "pc", ok: true, id: c.id, name: c.name});
  if (how === "open") {
    closeDlg();
    renderReqs();
    openSheet(c);
  } else renderReqs();
}

function importCharDlg() {
  openDlg(
    "Add a character from the builder",
    '<p class="sub">Players make these with the Lifepath builder (builder.html). It goes straight into this scene.</p><label for="icFile">Character file</label><input type="file" id="icFile" accept=".json,application/json"><label for="icCode">Or paste a character code</label><textarea id="icCode" rows="4" placeholder="STA2E:..."></textarea><p id="icMsg" class="sub" aria-live="polite"></p><div class="trkBtns"><button type="button" class="btn pri" data-ic="go">Add to this scene</button></div>',
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("ic=go", async () => {
  const r = await readCharacterInput($("#icFile"), $("#icCode"));
  if (r.error) {
    $("#icMsg").textContent = r.error;
    $("#icMsg").className = "alert";
    return;
  }
  const ck = checkCharacter(r.sheet),
    c = pcFromSheet(cleanSheet(r.sheet));
  state.chars.push(c);
  addLog(c.name + " joined the crew. " + ck.text + campCheck(r.sheet), c.sceneId);
  save();
  renderRoster();
  renderScene();
  closeDlg();
  openSheet(c);
});
