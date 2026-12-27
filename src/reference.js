// ---- the player reference (dist/reference.html), for reading away from the table: the player rules (the same entries as
// the phone), the step-by-step sheets about them, the glossary, and the player's own character from the builder. No
// server and nothing from the GM: the character stays in this browser.
// The step-by-step sheets whose rules sit in the player chapters (Core pp. 257 to 312). "Starting a mission" and "Ending a
// scene or a mission" are the GM's jobs, so they stay on the GM screen. "You" in the sheets is the GM.
const REF_SHEETS = ["task", "hit", "round", "pools", "extended", "social", "det", "ship"];
(() => {
  const add = e => {
    DATA.push(e);
    byId[e.id] = e;
  };
  SHEETS.filter(s => REF_SHEETS.includes(s.id)).forEach(s => {
    const also = (s.more || []).filter(id => byId[id]).map(id => byId[id].title);
    add({
      id: "guide-" + s.id,
      section: "guides",
      group: "In the order it happens",
      title: s.title,
      page: String(s.page),
      summary: sheetSteps(s, true)[0].t,
      explain: "Written for the GM: “you” is the GM, and “the player” is you. Full rules: Core " + s.pages + ".",
      steps: sheetSteps(s, true).map(x => x.t + (x.note ? " " + x.note : "")),
      details: also.length ? ["See also: " + also.join("; ") + "."] : []
    });
  });
  TERMS.forEach(([key, , title, text, page]) => add({id: "word-" + key, section: "words", group: "Glossary", title, summary: text + ".", page: String(page || "").replace(/^Core pp?\. /, "")}));
})();
// the template asks for this on the GM and phone pages; there's no one to ask here. Campaign settings are the GM's.
function askDlg() {}
// the template's search also looks through the GM's notes and characters: none here
const state = {notes: "", scenes: [], chars: []};
document.getElementById("campBtn").remove();
// ---- My character: the builder's file or code, remembered in this browser when it allows
const REF_KEY = "sta.reference.character";
let refText = "";
try {
  refText = localStorage.getItem(REF_KEY) || "";
} catch (e) {}
function refRemember(t) {
  refText = t;
  try {
    if (t) localStorage.setItem(REF_KEY, t);
    else localStorage.removeItem(REF_KEY);
    return true;
  } catch (e) {
    return false;
  }
}
function refChar(text) {
  const r = readCharacter(text);
  if (r.error) return r;
  return {c: Object.assign({id: "me", kind: "pc", stress: 0, det: 1, protection: 0, injuries: [], attacks: [], special: []}, cleanSheet(r.sheet))};
}
// ---- Our ship: the code the GM copies from the ship's card (ships.js shipCode, charcode.js readShip), kept like the character
const REF_SHIP = "sta.reference.ship";
let refShipText = "";
try {
  refShipText = localStorage.getItem(REF_SHIP) || "";
} catch (e) {}
function refShipKeep(t) {
  refShipText = t;
  try {
    if (t) localStorage.setItem(REF_SHIP, t);
    else localStorage.removeItem(REF_SHIP);
    return true;
  } catch (e) {
    return false;
  }
}
// a ship talent's text: from the code, or this page's own rules (the starship talents, Core pp. 218 to 225)
const refShipTalent = t => t.text || (DATA.find(e => e.section === "starships" && talentKey(e.title) === talentKey(t.name)) || {}).summary || "";
function refShipHtml(msg) {
  const s = refShipText ? (readShip(refShipText) || {}).ship : null;
  if (!s)
    return html`<h2 class="pName">Our ship</h2><p class="sub">Your GM can give you a code for the crew's ship: on the GM screen, the ship's card, For players.</p>
      <label for="refShipCode">Ship code</label><textarea id="refShipCode" rows="3" placeholder="STA2E-SHIP:..."></textarea>
      <p id="refShipMsg" class="${msg ? "alert" : "sub"}" aria-live="polite">${msg || ""}</p><div class="row"><button type="button" class="btn pri" data-ref="ship">Show our ship</button></div>`;
  const grid = (keys, src) => html`<div class="grid6">${keys.map(k => html`<span>${cap(k)} <b>${(src || {})[k] ?? 0}</b></span>`)}</div>`,
    br = SYS.filter(k => s.breaches[k]);
  return html`<h2 class="pName">${s.name}${s.registry ? html` <span class="sub">${s.registry}</span>` : ""}</h2>
    <p class="sub">${s.cls ? s.cls + ". " : ""}Scale ${s.scale}, Resistance ${s.resistance}, Shields ${s.shieldsMax}, Crew Support ${s.crewSupport}.${s.traits.length ? " Traits: " + s.traits.join(", ") + "." : ""}</p>
    <h3 class="rgroup" style="padding-left:0">Systems</h3>${grid(SYS, s.systems)}<h3 class="rgroup" style="padding-left:0">Departments</h3>${grid(DEPT, s.departments)}
    ${br.length ? html`<p class="sub">Damage when the code was copied${s.at ? " (" + s.at + ")" : ""}: ${br.map(k => cap(k) + " breach" + (s.breaches[k] > 1 ? " " + s.breaches[k] : "")).join(", ")}.</p>` : ""}
    ${s.weapons.length ? html`<h3 class="rgroup" style="padding-left:0">Weapons</h3>${s.weapons.map(w => html`<p class="sb"><b>${w.name}</b> ${[w.range, w.damage ? "damage " + w.damage : "", w.qualities].filter(Boolean).join(", ")}</p>`)}` : ""}
    ${s.special.length ? html`<h3 class="rgroup" style="padding-left:0">Talents and special rules</h3>${s.special.map(t => html`<p class="sb"><b>${t.name}.</b> ${refShipTalent(t)}</p>`)}` : ""}
    <p class="sub">A snapshot from your GM${s.at ? ", " + s.at : ""}. Ask for a new code after a refit.</p>${msg ? html`<p class="alert">${msg}</p>` : ""}
    <div class="row"><button type="button" class="btn" data-ref="shipforget">Use a different ship code</button></div>`;
}
function renderMe(msg, shipMsg) {
  const r = refText ? refChar(refText) : null;
  $("#me").innerHTML =
    r && r.c
      ? html`${sheetViewHtml(r.c)}<p class="sub">Your character as the builder made it. What changes in play (Stress, rewritten values, your personal log) is on the GM's screen.</p>${msg ? html`<p class="alert">${msg}</p>` : ""}<div class="row"><button type="button" class="btn" data-ref="forget">Use a different character</button></div>`
      : html`<h2 class="pName">My character</h2><p class="sub">Load the file or code the character builder gave you. It stays in this browser; nothing is sent anywhere.</p>
        <label for="refFile">Character file</label><input type="file" id="refFile" accept=".json,application/json">
        <label for="refCode">Or paste a character code</label><textarea id="refCode" rows="4" placeholder="STA2E:..."></textarea>
        <p id="refMsg" class="${msg ? "alert" : "sub"}" aria-live="polite">${msg || ""}</p><div class="row"><button type="button" class="btn pri" data-ref="load">Show my character</button></div>`;
  $("#me").insertAdjacentHTML("beforeend", String(html`<div id="refShip" style="margin-top:24px">${refShipHtml(shipMsg)}</div>`));
}
$("#me").addEventListener("click", async ev => {
  const b = ev.target.closest("[data-ref]");
  if (!b) return;
  if (b.dataset.ref === "forget") {
    refRemember("");
    return renderMe();
  }
  if (b.dataset.ref === "shipforget") {
    refShipKeep("");
    return renderMe();
  }
  if (b.dataset.ref === "ship") {
    const t = $("#refShipCode").value.trim(),
      r = readShip(t);
    if (r.error) return renderMe("", r.error);
    return renderMe("", refShipKeep(t) ? "" : "This browser won't keep it: paste it again next time.");
  }
  const r = await readCharacterInput($("#refFile"), $("#refCode"));
  if (r.error) return renderMe(r.error);
  const kept = refRemember(JSON.stringify(r.sheet));
  renderMe(kept ? "" : "This browser won't keep it: load it again next time.");
});
renderMe();
// the phone's frame (player.js, DESIGN.md), without the table's parts: a top elbow with Rules and My character, the
// search at the top of Rules. Momentum, Threat and Roll belong to the table, so they're hidden (build.py).
{
  const top = document.createElement("div");
  top.id = "pTop";
  top.innerHTML = html`<span class="pElb" aria-hidden="true"></span><div id="pTabs" role="tablist" aria-label="Views"><span class="pExt" aria-hidden="true"></span><button type="button" role="tab" class="ptab" data-ptab="rules">Rules</button><button type="button" role="tab" class="ptab" data-ptab="me">My character</button></div><span class="pIn" aria-hidden="true"></span>`;
  $("#app").prepend(top);
  const strip = document.createElement("div");
  strip.id = "pStrip";
  strip.setAttribute("aria-hidden", "true");
  strip.innerHTML = "<i></i><i></i><i></i>";
  document.body.append(strip);
  const qw = document.createElement("div");
  qw.id = "qWrap";
  qw.append($("#q"));
  $("#content").prepend(qw);
  top.addEventListener("click", ev => {
    const b = ev.target.closest("[data-ptab]");
    if (!b) return;
    document.body.classList.toggle("rv", b.dataset.ptab === "me");
    if (b.dataset.ptab === "rules") render();
    scrollTo(0, 0);
  });
  const sync = () => top.querySelectorAll("[data-ptab]").forEach(b => b.setAttribute("aria-selected", String(document.body.classList.contains("rv") === (b.dataset.ptab === "me"))));
  new MutationObserver(sync).observe(document.body, {attributes: true, attributeFilter: ["class"]});
  sync();
}
