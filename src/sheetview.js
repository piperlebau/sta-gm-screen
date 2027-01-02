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
// the species entry for a name (core book first), and a character's species: the species field, or else a trait that names one
// (characters made on the GM's form keep it as a trait). A trait such as "Bold: Security" is never taken for the species.
function speciesEntry(name) {
  const n = String(name || "")
    .trim()
    .toLowerCase();
  return (n && typeof DATA !== "undefined" && DATA.find(e => e.section === "species" && e.title.toLowerCase() === n)) || null;
}
function speciesName(c) {
  if (c && String(c.species || "").trim()) return String(c.species).trim();
  const t = (c && c.traits ? c.traits : []).find(x => speciesEntry(x));
  return t ? speciesEntry(t).title : "";
}
// the ability texts that can change maximum Stress (rules.js stressMaxOf): the species ability and the special rules
function stressTexts(c, spName) {
  const e = speciesEntry(spName == null ? speciesName(c) : spName);
  // once each: a builder character's special rules repeat the species ability, by name (a saved one can have older wording)
  const ab = e && e.ability && e.ability.text ? talentKey(e.ability.name) : "";
  return [...new Set([e && e.ability && e.ability.text].concat((c && c.special ? c.special : []).filter(x => x && (!ab || talentKey(x.name) !== ab)).map(x => x.text)).filter(Boolean))];
}
function sheetViewHtml(c, opt) {
  const showName = !opt || (opt.top !== false && opt.name !== false),
    top = !opt || opt.top !== false;
  const L = v => (v || []).filter(Boolean),
    e = svEsc;
  const species = speciesName(c),
    traits = L(c.traits).filter(t => t.toLowerCase() !== species.toLowerCase());
  const sub = [c.rank, c.role].filter(Boolean).join(", ");
  const facts = [
    ["Species", species + (c.heritage ? ", part " + c.heritage + " (mixed heritage)" : "")],
    ["Pronouns", c.pronouns],
    ["Pastime", c.pastime]
  ].filter(f => f[1]);
  const box = (keys, src) =>
    html`<div class="svGrid">${keys.map(k => html`<div class="svCell"><span>${svCap(k)}</span><b>${(src || {})[k] ?? 0}</b></div>`)}</div>`;
  const special = L(c.special),
    atk = L(c.attacks);
  return html`<div class="sv">
    ${showName || sub || facts.length ? html`<div class="svHead">${showName ? html`<div class="svName">${c.name}</div>` : ""}${sub ? html`<div class="svSub">${sub}</div>` : ""}${facts.length ? html`<div class="svFacts">${facts.map(f => html`<span><i>${raw(f[0])}</i> ${f[1]}</span>`)}</div>` : ""}</div>` : ""}${top ? html`<div class="svNums"><span><i>Stress</i> ${c.stress || 0} / ${c.stressMax || 0}</span>${c.kind === "pc" ? html`<span><i>Determination</i> ${c.det || 0} / 3</span><span><i>Reputation</i> ${repOf(c)}</span>${c.reprimands ? html`<span><i>Reprimands</i> ${c.reprimands}</span>` : ""}` : ""}${c.protection ? html`<span><i>Protection</i> ${c.protection}</span>` : ""}</div>${conditionHtml(c)}` : ""}
    <h4 class="svH">Attributes</h4>${box(SV_ATTR, c.attributes)}<h4 class="svH">Departments</h4>
    ${box(SV_DEPT, c.departments)}${c.open && typeof cipOpenText === "function" && cipOpenText(c.open) ? html`<p class="svOpen"><b>Open for play</b> ${cipOpenText(c.open)}. Core p. 143.</p>` : ""}${L(c.values).length ? html`<h4 class="svH">Values</h4><ul class="svVals">${c.values.map(v => html`<li>${isChallenged(c, v) ? html`<s>${v}</s> <span class="sub">${isTrauma(c, v) ? "Trauma, challenged: back when the mission ends" : "challenged: rewrite it at the end of the mission"}</span>` : isTrauma(c, v) ? html`${v} <span class="sub">Trauma</span>` : v}</li>`)}</ul>` : ""}${L(c.focuses).length ? html`<h4 class="svH">Focuses</h4><div class="svChips">${c.focuses.map(f => html`<span>${f}</span>`)}</div>` : ""}${special.length ? html`<h4 class="svH">${AB_HEAD}</h4>${special.map(s => abFold(s, c))}` : ""}${
      traits.length ? html`<h4 class="svH">Traits</h4><div class="svChips">${traits.map(t => html`<span>${t}${scarsOf(c).some(x => x.name === t) ? " (scar)" : ""}</span>`)}</div>` : ""
    }${atk.length ? html`<h4 class="svH">Weapons</h4><ul class="svAtk">${atk.map(a => html`<li><b>${a.name}</b> ${[a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities].filter(x => x && String(x).trim()).join(", ")}</li>`)}</ul>` : ""}${typeof gearSheetHtml === "function" ? gearSheetHtml(c) : ""}${c.kind === "pc" ? devSheetHtml(c) : ""}${c.notes ? html`<h4 class="svH">Notes</h4><p class="svNotes">${c.notes}</p>` : ""}</div>`;
}
// each award and its benefit, one under another
function awardFolds(c, cls) {
  const aw = list(c.awards).map(n => AWARDS.find(a => a.n === n) || {n, ben: ""});
  return html`${aw.map((a, i) => {
        // whether each one is used this mission, on the GM screen and the phone (awards.js); the second Medal of Honor counts apart
        const on = typeof awardTap === "function" && c.kind === "pc",
          used = on && awUsed(c, a.n) > aw.slice(0, i).filter(x => x.n === a.n).length;
        return html`<details class="${cls || "svTal"}"><summary>${a.n}${on ? html`<span class="sub awSt">${used ? "Used this mission" : "Not used yet"}</span>` : ""}</summary><p>${a.ben}</p>${
          on ? html`<div class="cardBtns">${!used && a.n === AW.cite ? html`<button type="button" class="btn" data-awt="cite" data-n="${a.n}" data-cid="${c.id}">Roll 1d20</button>` : ""}<button type="button" class="btn" data-awt="${used ? "back" : "use"}" data-n="${a.n}" data-cid="${c.id}">${used ? "Not used after all" : "Mark it used"}</button></div>` : ""
        }</details>`;
      })}`;
}
// awards and the personal log (Core pp. 166 to 175; develop.js writes them)
function devSheetHtml(c) {
  const aw = (c.awards || []).map(n => AWARDS.find(a => a.n === n) || {n, ben: ""}),
    log = (c.plog || []).filter(Boolean),
    title = id => (log.find(e => e.id === id) || {}).title || "an earlier adventure",
    mark = u => u.v + " " + (u.how === "+" ? "+" : u.how === "-" ? "\u2013" : "!");
  return html`${aw.length ? html`<h4 class="svH">Awards</h4>${awardFolds(c)}` : ""}${
    log.length
      ? html`<h4 class="svH">Personal log</h4><ol class="svLog">${log.map(
          e =>
            html`<li><b>${e.title}</b>${e.text ? html`: ${e.text}` : ""}${(e.uses || []).length ? html` <span class="sub">${e.uses.map(mark).join("; ")}</span>` : ""}${e.ms ? html` <span class="svMs">${e.arcDone ? "Character arc" : "Milestone"}: called back to ${title(e.ms)}</span>` : ""}${e.called ? html` <span class="sub">(called back to)</span>` : ""}</li>`
        )}</ol>`
      : ""
  }`;
}
// Fatigued, Defeated and Dying in plain words (Core pp. 278 and 292), for the sheet, the GM's card and the phone
// Brak'lul (Core p. 108): whoever gives a Klingon First Aid may re-roll a d20. Shown on the sheet, card and phone wherever
// First Aid applies: with Defeated and Dying, and with an Injury on someone not Defeated (pp. 289, 292; ruling R22)
const brakNote = c =>
  hasTalent(c, "Brak'lul") || /^klingon$/i.test(String(speciesName(c) || "").trim()) ? "Brak'lul: whoever gives them First Aid may re-roll one d20 (Core p. 108)" : "";
// Second Wind (Core p. 150): shown with Defeated, like Brak'lul
const windNote = c =>
  hasTalent(c, "Second Wind") ? "Second Wind: at the start of their turn they may spend 1 Determination (the usual rules for spending it apply) to end Defeated (which also ends Dying, p. 292; a Stun Injury goes at the end of their next turn, a Deadly one stays until medical treatment removes it) and recover up to half their maximum Stress (Core p. 150)" : "";
function conditionHtml(c) {
  const f = fatigueTask(c, "", 0),
    shut = shutNames(c),
    brak = [brakNote(c), windNote(c)]
      .filter(Boolean)
      .map(s => " " + s + ".")
      .join("");
  return html`${f.on ? html`<p class="cond">Fatigued: every task is +1 Difficulty${shut ? html`, and ${shut} ${shutAttrs(c).length > 1 ? "are" : "is"} shut down: any task using ${shutAttrs(c).length > 1 ? "them" : "it"} fails` : shutCount(c) > 1 ? ", and two attributes are shut down (Cortical Node; not chosen yet)" : ", and one attribute is shut down (not chosen yet)"}. Core p. 278.${emotionPotency(c, speciesName(c)) ? " Mental Discipline: emotional traits on them are +1 Potency while Fatigued (Core p. 113)." : ""}</p>` : ""}${
    isDying(c)
      ? html`<p class="cond dying"><b>Dying.</b> Defeated with a Deadly Injury: dies at the end of the scene without medical attention (First Aid, Daring + ${healDept(c, speciesName(c))}, Difficulty 2). Core p. 292.${brak}</p>`
      : c.defeated
        ? html`<p class="cond">Defeated: can't take actions for the rest of the scene. Core p. 292.${brak}</p>`
        : list(c.injuries).length && brakNote(c)
          ? html`<p class="cond">Injured. ${brakNote(c)}.</p>`
          : ""
  }`;
}
