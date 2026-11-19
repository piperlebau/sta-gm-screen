// ---- Readable character sheet (crew): shared by the GM drawer and the player's phone. Our own layout, not the official sheet.
const SV_ATTR = ["control", "fitness", "presence", "daring", "insight", "reason"],
  SV_DEPT = ["command", "engineering", "medicine", "conn", "security", "science"];
function svEsc(s) {
  return String(s ?? "").replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[ch]);
}
function svCap(s) {
  s = String(s || "");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function sheetViewHtml(c, opt) {
  const showName = !opt || (opt.top !== false && opt.name !== false),
    top = !opt || opt.top !== false;
  const L = v => (v || []).filter(Boolean),
    e = svEsc;
  const species = L(c.traits)[0] || "";
  const sub = [c.rank, c.role].filter(Boolean).join(", ");
  const facts = [
    ["Species", species],
    ["Pronouns", c.pronouns],
    ["Pastime", c.pastime]
  ].filter(f => f[1]);
  const box = (keys, src) =>
    html`<div class="svGrid">${keys.map(k => html`<div class="svCell"><span>${svCap(k)}</span><b>${(src || {})[k] ?? 0}</b></div>`)}</div>`;
  const special = L(c.special),
    atk = L(c.attacks);
  return html`<div class="sv">
    ${showName || sub || facts.length ? html`<div class="svHead">${showName ? html`<div class="svName">${c.name}</div>` : ""}${sub ? html`<div class="svSub">${sub}</div>` : ""}${facts.length ? html`<div class="svFacts">${facts.map(f => html`<span><i>${raw(f[0])}</i> ${f[1]}</span>`)}</div>` : ""}</div>` : ""}${top ? html`<div class="svNums"><span><i>Stress</i> ${c.stress || 0} / ${c.stressMax || 0}</span>${c.kind === "pc" ? html`<span><i>Determination</i> ${c.det || 0} / 3</span>` : ""}${c.protection ? html`<span><i>Protection</i> ${c.protection}</span>` : ""}</div>` : ""}
    <h4 class="svH">Attributes</h4>${box(SV_ATTR, c.attributes)}<h4 class="svH">Departments</h4>
    ${box(SV_DEPT, c.departments)}${L(c.values).length ? html`<h4 class="svH">Values</h4><ul class="svVals">${c.values.map(v => html`<li>${isChallenged(c, v) ? html`<s>${v}</s> <span class="sub">challenged: rewrite it at the end of the mission</span>` : v}</li>`)}</ul>` : ""}${L(c.focuses).length ? html`<h4 class="svH">Focuses</h4><div class="svChips">${c.focuses.map(f => html`<span>${f}</span>`)}</div>` : ""}${special.length ? html`<h4 class="svH">Talents and abilities</h4>${special.map(s => html`<details class="svTal"><summary>${s.name}</summary><p>${s.text || ""}</p></details>`)}` : ""}${
      L(c.traits).length > 1
        ? html`<h4 class="svH">Traits</h4><div class="svChips">${c.traits.slice(1).map(t => html`<span>${t}</span>`)}</div>`
        : ""
    }${atk.length ? html`<h4 class="svH">Weapons</h4><ul class="svAtk">${atk.map(a => html`<li><b>${a.name}</b> ${[a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities].filter(x => x && String(x).trim()).join(", ")}</li>`)}</ul>` : ""}${c.notes ? html`<h4 class="svH">Notes</h4><p class="svNotes">${c.notes}</p>` : ""}</div>`;
}
