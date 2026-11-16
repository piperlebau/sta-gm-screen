// ---- characters players send from their own devices (local table server only)
function cleanSheet(x){
  x = x && typeof x === "object" ? x : {};
  const str = (v, n) => String(v == null ? "" : v).trim().slice(0, n), arr = (v, k, n) => (Array.isArray(v) ? v : []).map(y => str(y, n)).filter(Boolean).slice(0, k);
  const int = (v, lo, hi, d) => { const n = parseInt(v, 10); return isNaN(n) ? d : clamp(n, lo, hi); };
  const attributes = {}, departments = {}, a = x.attributes || {}, d = x.departments || {};
  ATTR.forEach(k => attributes[k] = int(a[k], 6, 13, 8)); DEPT.forEach(k => departments[k] = int(d[k], 0, 5, 1));
  const wt = WEAPONS(), attacks = (Array.isArray(x.weapons) ? x.weapons : []).slice(0, 6).map(n => wt.find(w => w.name === String(n))).filter(Boolean);
  return {name: str(x.name, 60) || "Unnamed", species: str(x.species, 60), attributes, departments, stressMax: int(x.stressMax, 0, 20, attributes.fitness), attacks,
    focuses: arr(x.focuses, 8, 40), values: arr(x.values, 6, 160), traits: arr(x.traits, 6, 60), notes: str(x.notes, 2000)};
}
function pcFromSheet(s){
  return Object.assign({id: uid(), kind: "pc", sceneId: cur().id, stress: 0, det: 1, protection: 0, injuries: [], defeated: false, acted: false, attacks: [], special: []}, s);
}
function playerNewPc(a){
  state.requests = (state.requests || []).filter(r => r.cid !== a.cid);
  if(state.requests.length >= 10) return;
  state.requests.push({id: uid(), cid: String(a.cid || "").slice(0, 40), sheet: cleanSheet(a.sheet), at: Date.now()});
  save(true); renderReqs();
}
function playerEditPc(a, c){
  if(!c) return;
  Object.assign(c, cleanSheet(a.sheet)); c.stress = Math.min(c.stress, c.stressMax || c.stress);
  addLog(c.name + " updated their character sheet.", c.sceneId);
  save(); renderRoster(); renderScene();
}
function reqSummary(s){
  return '<p class="sub">'+(s.species ? esc(s.species)+", " : "")+ATTR.map(k => cap(k)+" "+s.attributes[k]).join(", ")+'</p><p class="sub">'+DEPT.map(k => cap(k)+" "+s.departments[k]).join(", ")+', Stress '+s.stressMax+'</p>' +
    (s.focuses.length ? '<p class="sub">Focuses: '+s.focuses.map(esc).join(", ")+'</p>' : '') + (s.values.length ? '<p class="sub">Values: '+s.values.map(esc).join("; ")+'</p>' : '') +
    (s.traits.length ? '<p class="sub">Traits: '+s.traits.map(esc).join(", ")+'</p>' : '');
}
function renderReqs(){
  let b = $("#reqBtn");
  if(!b && local){ b = document.createElement("button"); b.className = "btn pri"; b.id = "reqBtn"; b.type = "button"; $("#askBtn").after(b); b.onclick = openReqs; }
  if(!b) return; const n = (state.requests || []).length;
  b.hidden = !n; b.textContent = n === 1 ? "1 new character" : n + " new characters";
  if($("#dlg").open && $("#reqList")) openReqs();
}
function openReqs(){
  const rs = state.requests || [];
  if(!rs.length) return closeDlg();
  openDlg("Characters from players", '<div id="reqList">'+rs.map(r => '<div class="card"><b>'+esc(r.sheet.name)+'</b>'+reqSummary(r.sheet) +
    '<div class="cardBtns"><button type="button" class="btn pri" data-rq="ok" data-id="'+esc(r.id)+'">Add to this scene</button><button type="button" class="btn" data-rq="open" data-id="'+esc(r.id)+'">Add and open sheet</button><button type="button" class="btn" data-rq="no" data-id="'+esc(r.id)+'">Decline</button></div></div>').join("")+'</div>' +
    '<p class="sub">Adding sends the character to that player\'s device. Declining tells them it was not added.</p>');
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-rq]"); if(!b) return;
  const rs = state.requests || [], r = rs.find(x => x.id === b.dataset.id); if(!r) return;
  state.requests = rs.filter(x => x !== r);
  if(b.dataset.rq === "no"){ save(); playerReply({cid: r.cid}, {kind: "pc", ok: false, name: r.sheet.name}); renderReqs(); return; }
  const c = pcFromSheet(r.sheet); state.chars.push(c);
  addLog(c.name + " joined the crew.", c.sceneId);
  save(); renderRoster(); renderScene(); playerReply({cid: r.cid}, {kind: "pc", ok: true, id: c.id, name: c.name});
  if(b.dataset.rq === "open"){ closeDlg(); renderReqs(); openSheet(c); } else renderReqs();
});
