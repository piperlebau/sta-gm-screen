// ---- campaign export and import
function backupText(){ return JSON.stringify({app: "sta-gm-screen", exported: new Date().toISOString(), state}, null, 1); }
function backupDlg(){
  const canDownload = !!local;
  openDlg("Back up or move your campaign",
    '<p>Save everything (roster, scenes, notes, tracks, pools) as a file, or bring a saved campaign in. Your rulebook PDFs are not included.</p>' +
    '<h3>Export</h3><div class="trkBtns">'+(canDownload ? '<button type="button" class="btn pri" data-bk="download">Download campaign file</button>' : '')+'<button type="button" class="btn'+(canDownload ? '' : ' pri')+'" data-bk="copy">Copy to clipboard</button></div>' +
    (canDownload ? '' : '<p class="sub">This page cannot save files. Copy the campaign, then paste it into a text file, or straight into Import on the other copy of the screen.</p>') +
    '<h3>Import</h3><label class="btn" for="bkImpFile" style="display:inline-flex;align-items:center;cursor:pointer">Choose a campaign file</label><input id="bkImpFile" type="file" accept=".json,application/json,text/plain">' +
    '<label for="bkImpText">Or paste a copied campaign</label><textarea id="bkImpText" rows="3" placeholder="Paste here"></textarea>' +
    '<div class="trkBtns"><button type="button" class="btn" data-bk="paste">Import pasted campaign</button></div><p id="bkImpMsg" class="alert" hidden></p>', null, null, null);
  $("#dlgCancel").textContent = "Done";
}
let pendingImport = null;
function importCheck(text){
  const m = t => { $("#bkImpMsg").textContent = t; $("#bkImpMsg").hidden = !t; };
  let d = null; try { d = JSON.parse(text); } catch(e) {}
  const s = d && d.state ? d.state : d;
  if(!s || s.v !== 1 || !Array.isArray(s.chars) || !(Array.isArray(s.scenes) || s.scene)) { pendingImport = null; return m("That is not a campaign saved from this screen."); }
  pendingImport = s;
  m("This replaces your current campaign (" + state.chars.length + " characters, " + state.scenes.length + " scenes) with the imported one (" + s.chars.length + " characters, " + (s.scenes ? s.scenes.length : 1) + " scenes). Undo brings the current one back.");
  $("#dlgBody .trkBtns:last-of-type").insertAdjacentHTML("beforeend", '<button type="button" class="btn pri" data-bk="confirm">Replace my campaign</button>');
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-bk]"); if(!b) return; const a = b.dataset.bk;
  if(a === "open") return backupDlg();
  if(a === "download"){
    const url = URL.createObjectURL(new Blob([backupText()], {type: "application/json"})), link = document.createElement("a");
    link.href = url; link.download = "sta-campaign-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    b.textContent = "Downloaded";
  } else if(a === "copy"){
    try { await navigator.clipboard.writeText(backupText()); b.textContent = "Copied"; }
    catch(e) { $("#bkImpText").value = backupText(); $("#bkImpText").select(); b.textContent = "Select the text below and copy it"; }
  } else if(a === "paste") importCheck($("#bkImpText").value);
  else if(a === "confirm" && pendingImport){
    state = Object.assign(blank(), JSON.parse(JSON.stringify(pendingImport))); pendingImport = null; normalize(state);
    save(); redraw(); closeDlg();
  }
});
$("#dlgBody").addEventListener("change", ev => {
  if(ev.target.id !== "bkImpFile") return; const f = ev.target.files && ev.target.files[0]; if(!f) return;
  f.text().then(importCheck).catch(() => importCheck("")); ev.target.value = "";
});
