// ---- campaign export and import
// saving a file: the artifact viewer's downloads capability when the page runs on claude.ai (the viewer asks first), a plain download everywhere else
let dlNs = null;
const inViewer = !!(window.claude && window.claude.use);
(async () => {
  try {
    if (inViewer) dlNs = await claude.use("downloads");
  } catch (e) {
    dlNs = null;
  }
})();
const canSaveFiles = () => (inViewer ? !!dlNs : true);
async function saveFile(name, text) {
  if (inViewer) {
    if (!dlNs) return {ok: false, msg: "Saving files isn't available here. Use Copy instead."};
    try {
      await dlNs.save({filename: name, data: text});
      return {ok: true, msg: "Saved as " + name + "."};
    } catch (e) {
      const c = e && e.code;
      return {
        ok: false,
        msg:
          c === "declined"
            ? "Not saved."
            : c === "rate_limited"
              ? "Another save is waiting for an answer. Try again in a moment."
              : "Saving files isn't available here. Use Copy instead."
      };
    }
  }
  const u = URL.createObjectURL(new Blob([text], {type: "application/json"})),
    l = document.createElement("a");
  l.href = u;
  l.download = name;
  document.body.appendChild(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
  return {ok: true, msg: "Saved as " + name + "."};
}
function backupText() {
  return JSON.stringify({app: "sta-gm-screen", exported: new Date().toISOString(), state}, null, 1);
}
function backupDlg() {
  const canDownload = canSaveFiles();
  openDlg(
    "Back up or move your campaign",
    "<p>Save everything (roster, scenes, notes, tracks, pools) as a file, or bring a saved campaign in. Your rulebook PDFs are not included.</p>" +
      '<h3>Export</h3><div class="trkBtns">' +
      (canDownload ? '<button type="button" class="btn pri" data-bk="download">Download campaign file</button>' : "") +
      '<button type="button" class="btn' +
      (canDownload ? "" : " pri") +
      '" data-bk="copy">Copy to clipboard</button></div>' +
      (canDownload
        ? ""
        : '<p class="sub">This page cannot save files. Copy the campaign, then paste it into a text file, or straight into Import on the other copy of the screen.</p>') +
      '<h3>Import</h3><label class="btn" for="bkImpFile" style="display:inline-flex;align-items:center;cursor:pointer">Choose a campaign file</label><input id="bkImpFile" type="file" accept=".json,application/json,text/plain">' +
      '<label for="bkImpText">Or paste a copied campaign</label><textarea id="bkImpText" rows="3" placeholder="Paste here"></textarea>' +
      '<div class="trkBtns"><button type="button" class="btn" data-bk="paste">Import pasted campaign</button></div><p id="bkImpMsg" class="alert" hidden></p>' +
      '<h3>My NPC library</h3><p class="sub">' +
      libLoad().length +
      ' saved NPCs on this device, shared by every campaign. Move them to another device or share them with another GM.</p><div class="trkBtns">' +
      (canDownload ? '<button type="button" class="btn" data-lb="download">Download NPC library</button>' : "") +
      '<button type="button" class="btn" data-lb="copy">Copy NPC library</button></div>' +
      '<label for="lbFile">Add NPCs from a library file</label><input id="lbFile" type="file" accept=".json,application/json"><label for="lbText">Or paste a copied library</label><textarea id="lbText" rows="2"></textarea><div class="trkBtns"><button type="button" class="btn" data-lb="import">Add to My NPCs</button></div><p id="lbMsg" class="sub" aria-live="polite"></p>',
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Done";
}
let pendingImport = null;
function importCheck(text) {
  const m = t => {
    $("#bkImpMsg").textContent = t;
    $("#bkImpMsg").hidden = !t;
  };
  let d = null;
  try {
    d = JSON.parse(text);
  } catch (e) {}
  const s = d && d.state ? d.state : d;
  if (!s || s.v !== 1 || !Array.isArray(s.chars) || !(Array.isArray(s.scenes) || s.scene)) {
    pendingImport = null;
    return m("That is not a campaign saved from this screen.");
  }
  pendingImport = s;
  m(
    "This replaces your current campaign (" +
      state.chars.length +
      " characters, " +
      state.scenes.length +
      " scenes) with the imported one (" +
      s.chars.length +
      " characters, " +
      (s.scenes ? s.scenes.length : 1) +
      " scenes). Undo brings the current one back."
  );
  $("#dlgBody .trkBtns:last-of-type").insertAdjacentHTML(
    "beforeend",
    '<button type="button" class="btn pri" data-bk="confirm">Replace my campaign</button>'
  );
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-bk]");
  if (!b) return;
  const a = b.dataset.bk;
  if (a === "open") return backupDlg();
  if (a === "download") {
    const r = await saveFile("sta-campaign-" + new Date().toISOString().slice(0, 10) + ".json", backupText());
    b.textContent = r.ok ? "Saved" : r.msg;
  } else if (a === "copy") {
    try {
      await navigator.clipboard.writeText(backupText());
      b.textContent = "Copied";
    } catch (e) {
      $("#bkImpText").value = backupText();
      $("#bkImpText").select();
      b.textContent = "Select the text below and copy it";
    }
  } else if (a === "paste") importCheck($("#bkImpText").value);
  else if (a === "confirm" && pendingImport) {
    state = Object.assign(blank(), JSON.parse(JSON.stringify(pendingImport)));
    pendingImport = null;
    normalize(state);
    save();
    redraw();
    closeDlg();
  }
});
$("#dlgBody").addEventListener("change", ev => {
  if (ev.target.id !== "bkImpFile") return;
  const f = ev.target.files && ev.target.files[0];
  if (!f) return;
  f.text()
    .then(importCheck)
    .catch(() => importCheck(""));
  ev.target.value = "";
});

$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-lb]");
  if (!b) return;
  const a = b.dataset.lb,
    m = $("#lbMsg");
  if (a === "download") {
    const r = await saveFile("my-npcs.json", libExport());
    m.textContent = r.msg;
  }
  if (a === "copy") {
    try {
      await navigator.clipboard.writeText(libExport());
      m.textContent = "Copied.";
    } catch (e) {
      $("#lbText").value = libExport();
      $("#lbText").select();
      m.textContent = "Select the text above and copy it.";
    }
  }
  if (a === "import") {
    const f = $("#lbFile").files[0];
    const t = f ? await f.text() : $("#lbText").value;
    m.textContent = t.trim() ? libImport(t) : "Choose a library file or paste one first.";
  }
});
