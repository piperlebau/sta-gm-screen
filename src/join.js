// ---- join code for players (local table server only; QR made on this device by vendor/qrcode.js)
function joinUI() {
  const b = document.getElementById("joinBtn");
  if (b) b.hidden = !(local && local.addrs && local.addrs.length);
}
function joinDlg() {
  const addrs = (local && local.addrs) || [];
  const card = u => {
    let svg = "";
    try {
      const q = qrcode(0, "M");
      q.addData(u);
      q.make();
      svg = q.createSvgTag({cellSize: 6, margin: 4, scalable: true, alt: "QR code for " + u});
    } catch (e) {
      svg = "";
    }
    return (
      '<div class="joinCard">' +
      (svg ? '<div class="qr">' + svg + "</div>" : "") +
      '<p class="joinUrl">' +
      esc(u.replace(/^http:\/\//, "")) +
      "</p></div>"
    );
  };
  openDlg(
    "Join this table",
    "<p>Players on the same Wi-Fi scan the code with their phone camera, or type the address into their browser.</p>" +
      (addrs.length ? card(addrs[0]) : '<p class="alert">No network address found. Connect to Wi-Fi and restart the server.</p>') +
      (addrs.length > 1
        ? '<details><summary class="sub">If that address does not work, try another of this computer\'s addresses</summary>' +
          addrs.slice(1).map(card).join("") +
          '<p class="sub">To always use one address, put it in config.json as "joinAddress".</p></details>'
        : "") +
      '<h3 class="rgroup" style="padding-left:0">Character builder</h3><p class="sub">Players can build a Lifepath character at the table from the join page, or at home with the file <b>builder.html</b> (in this program\'s public folder) on any computer or phone. They bring back a file or code and tap Load my character.</p><p class="sub">' +
      esc(campSummary(state.campaign)) +
      '</p><div class="trkBtns"><button type="button" class="btn" data-cpopen="1">Campaign settings</button></div>',
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}

$("#dlgBody").addEventListener("click", ev => {
  if (ev.target.closest("[data-cpopen]")) campaignDlg();
});
