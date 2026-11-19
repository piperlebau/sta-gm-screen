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
  return Object.assign(extra, {
    name: str(x.name, 60) || "Unnamed",
    species: str(x.species, 60),
    attributes,
    departments,
    stressMax: int(x.stressMax, 0, 20, attributes.fitness),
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
    const t = DATA.find(e => e.section === "talents" && e.title === n);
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
  Object.assign(c, cleanSheet(a.sheet));
  c.stress = Math.min(c.stress, c.stressMax || c.stress);
  addLog(c.name + " updated their character sheet.", c.sceneId);
  save();
  renderRoster();
  renderScene();
}
function reqSummary(s) {
  return (
    '<p class="sub">' +
    (s.species ? esc(s.species) + ", " : "") +
    ATTR.map(k => cap(k) + " " + s.attributes[k]).join(", ") +
    '</p><p class="sub">' +
    DEPT.map(k => cap(k) + " " + s.departments[k]).join(", ") +
    ", Stress " +
    s.stressMax +
    "</p>" +
    (s.focuses.length ? '<p class="sub">Focuses: ' + s.focuses.map(esc).join(", ") + "</p>" : "") +
    (s.values.length ? '<p class="sub">Values: ' + s.values.map(esc).join("; ") + "</p>" : "") +
    (s.traits.length ? '<p class="sub">Traits: ' + s.traits.map(esc).join(", ") + "</p>" : "") +
    (list(s.special).length ? '<p class="sub">Talents and abilities: ' + s.special.map(x => esc(x.name)).join(", ") + "</p>" : "") +
    (s.role || s.rank ? '<p class="sub">' + esc([s.rank, s.role].filter(Boolean).join(", ")) + "</p>" : "")
  );
}
function renderReqs() {
  let b = $("#reqBtn");
  if (!b && local) {
    b = document.createElement("button");
    b.className = "btn pri";
    b.id = "reqBtn";
    b.type = "button";
    $("#askBtn").after(b);
    b.onclick = openReqs;
  }
  if (!b) return;
  const n = (state.requests || []).length;
  b.hidden = !n;
  b.textContent = n === 1 ? "1 new character" : n + " new characters";
  if ($("#dlg").open && $("#reqList")) openReqs();
}
function openReqs() {
  const rs = state.requests || [];
  if (!rs.length) return closeDlg();
  openDlg(
    "Characters from players",
    '<div id="reqList">' +
      rs
        .map(
          r =>
            '<div class="card"><b>' +
            esc(r.sheet.name) +
            "</b>" +
            (r.check
              ? '<p class="' + (r.check.ok ? "sub" : "alert") + '">' + (r.check.ok ? "\u2713 " : "\u26a0 ") + esc(r.check.text) + "</p>"
              : "") +
            reqSummary(r.sheet) +
            '<div class="cardBtns"><button type="button" class="btn pri" data-rq="ok" data-id="' +
            esc(r.id) +
            '">Add to this scene</button><button type="button" class="btn" data-rq="open" data-id="' +
            esc(r.id) +
            '">Add and open sheet</button><button type="button" class="btn" data-rq="no" data-id="' +
            esc(r.id) +
            '">Decline</button></div></div>'
        )
        .join("") +
      "</div>" +
      '<p class="sub">Adding sends the character to that player\'s device. Declining tells them it was not added.</p>'
  );
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-rq]");
  if (!b) return;
  const rs = state.requests || [],
    r = rs.find(x => x.id === b.dataset.id);
  if (!r) return;
  state.requests = rs.filter(x => x !== r);
  if (b.dataset.rq === "no") {
    save();
    playerReply({cid: r.cid}, {kind: "pc", ok: false, name: r.sheet.name});
    renderReqs();
    return;
  }
  const c = pcFromSheet(r.sheet);
  state.chars.push(c);
  addLog(c.name + " joined the crew.", c.sceneId);
  save();
  renderRoster();
  renderScene();
  playerReply({cid: r.cid}, {kind: "pc", ok: true, id: c.id, name: c.name});
  if (b.dataset.rq === "open") {
    closeDlg();
    renderReqs();
    openSheet(c);
  } else renderReqs();
});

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
$("#dlgBody").addEventListener("click", async ev => {
  if (!ev.target.closest('[data-ic="go"]')) return;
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
