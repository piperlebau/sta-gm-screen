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
    return html`<div class="joinCard">${svg ? html`<div class="qr">${raw(svg)}</div>` : ""}<p class="joinUrl">${u.replace(/^http:\/\//, "")}
      </p></div>`;
  };
  openDlg(
    "Join this table",
    html`<p>Players on the same Wi-Fi scan the code with their phone camera, or type the address into their browser.</p>
      ${addrs.length ? card(addrs[0]) : html`<p class="alert">No network address found. Connect to Wi-Fi and restart the server.</p>`}${addrs.length > 1 ? html`<details><summary class="sub">If that address does not work, try another of this computer's addresses</summary>${addrs.slice(1).map(card)}<p class="sub">To always use one address, put it in config.json as "joinAddress".</p></details>` : ""}
      <p class="sub">Players with no character tap Make a character on that page.</p>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}

onDlg("cpopen", () => campaignDlg());
