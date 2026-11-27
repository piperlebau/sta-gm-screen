// ---- characters players send from their own devices (local table server only)
function cleanSheet(x) {
  x = x && typeof x === "object" ? x : {};
  const str = (v, n) =>
      String(v == null ? "" : v)
        .trim()
        .slice(0, n),
    arr = (v, k, n) =>
      (Array.isArray(v) ? v : [])
        .map(y => str(y, n))
        .filter(Boolean)
        .slice(0, k);
  const int = (v, lo, hi, d) => {
    const n = parseInt(v, 10);
    return isNaN(n) ? d : clamp(n, lo, hi);
  };
  const attributes = {},
    departments = {},
    a = x.attributes || {},
    d = x.departments || {};
  ATTR.forEach(k => (attributes[k] = int(a[k], 6, 13, 8)));
  DEPT.forEach(k => (departments[k] = int(d[k], 0, 5, 1)));
  const wt = WEAPONS(),
    attacks = (Array.isArray(x.weapons) ? x.weapons : [])
      .slice(0, 6)
      .map(n => wt.find(w => w.name === String(n)))
      .filter(Boolean);
  const extra = {};
  ["pronouns", "role", "rank", "pastime"].forEach(k => {
    if (k in x) extra[k] = str(x[k], 60);
  });
  if (Array.isArray(x.talents)) extra.special = talentSpecial(str(x.species, 60), x.talents, str(x.untapped, 12));
  // Creation in Play: what is still open, to be named during play (Core p. 143); departments only from 3, 2, 2 and 1
  if (x.open && typeof x.open === "object") {
    const pool = CIP.later.slice(),
      depts = (Array.isArray(x.open.depts) ? x.open.depts : []).map(n => parseInt(n, 10)).filter(n => {
        const i = pool.indexOf(n);
        return i >= 0 && pool.splice(i, 1);
      });
    extra.open = {values: int(x.open.values, 0, 3, 0), focuses: int(x.open.focuses, 0, 8, 0), talents: int(x.open.talents, 0, 4, 0), depts};
  }
  return Object.assign(extra, {
    name: str(x.name, 60) || "Unnamed",
    species: str(x.species, 60),
    attributes,
    departments,
    stressMax: int(
      x.stressMax,
      0,
      20,
      stressMaxOf({attributes, departments}, stressTexts({species: x.species, traits: arr(x.traits, 6, 60)}))
    ),
    attacks,
    focuses: arr(x.focuses, 8, 40),
    values: arr(x.values, 6, 160),
    traits: arr(x.traits, 6, 60),
    notes: str(x.notes, 2000)
  });
}
// the species ability and each talent, with their text, so they show as chips on the character's card
function talentSpecial(spName, names, untapped) {
  const sp = DATA.find(e => e.section === "species" && e.title === spName),
    out = [];
  if (sp && sp.ability && sp.ability.text) out.push({name: sp.ability.name || "Species ability", text: sp.ability.text});
  names.slice(0, 8).forEach(n => {
    n = String(n).slice(0, 60);
    const t = DATA.find(e => e.section === "talents" && (e.title === n || talChoiceKey(e.title) === talChoiceKey(n)));
    let text = t ? t.summary : "";
    if (!t && sp) {
      const l = (sp.details || []).find(s => s.startsWith("Talent, " + n + ":"));
      if (l) text = l.slice(("Talent, " + n + ": ").length);
    }
    if (n === "Untapped Potential" && untapped) text = "Chosen attribute: " + cap(untapped) + ". " + text;
    out.push({name: n, text: text || "See the rulebook."});
  });
  return out;
}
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
  const s = cleanSheet(a.sheet);
  delete s.open; // what is still open is kept here, and changes only through playerDefine
  Object.assign(c, s);
  c.stress = Math.min(c.stress, c.stressMax || c.stress);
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
    c.det = Math.min(3, (c.det || 0) + 1);
    said = c.name + " names the value \u201c" + text + "\u201d and gains 1 Determination (Core p. 143).";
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
