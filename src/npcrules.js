// ---- batch 6: NPC rules on the GM screen (Core pp. 346 to 352). The rules are in rules.js (npcRules, npcSpend,
// fastRecover); the hit dialog's part is in roster.js (hitGate, applyHit).

// Menacing X (p. 352): X Threat as the NPC enters a scene, ally or adversary. save() calls this: an NPC in the active scene
// that hasn't been counted there (c.met, the scene it last entered) has just entered. A hidden NPC hasn't entered yet: it
// counts when it is revealed (the owner's ruling, 2026-12-03). normalize() marks old saves as met.
function npcArrivals() {
  const sc = cur();
  if (!sc) return;
  state.chars.forEach(c => {
    if (isCrew(c) || isShip(c) || c.hidden || c.sceneId !== sc.id || c.met === sc.id) return;
    c.met = sc.id;
    const m = npcRules(c).menacing;
    if (!m || c.defeated) return;
    state.threat += m;
    addLog(c.name + " enters the scene: Menacing " + m + ", +" + m + " Threat (Core p. 352).", sc.id);
    if (typeof pools === "function") setTimeout(pools, 0);
  });
}

// NPC values (p. 346): against them, +3 Personal Threat; for them, 3 Threat for one of Determination's benefits
function npcValueDlg(c) {
  dlg.nval = c.id;
  const det = byId["determination"],
    vals = usableValues(c),
    pay = npcSpend(c, NPC_VALUE, state.threat, !!c.ally);
  openDlg(
    c.name + ": values",
    html`<label for="nvWhich">Value</label><select id="nvWhich">${vals.map(v => html`<option>${v}</option>`)}</select>
      <label for="nvHow">If it helps them: the benefit</label><select id="nvHow">${
        det && det.table ? det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`) : html`<option>Determination's benefit</option>`
      }</select><div class="trkBtns"><button type="button" class="btn pri" data-nv="help"${pay.ok ? "" : " disabled"}>It helps: ${
        c.ally ? (pay.personal ? pay.personal + " Personal Threat" + (pay.add ? ", add " + pay.add + " Threat" : "") : "add " + NPC_VALUE + " Threat") : "spend " + NPC_VALUE + " Threat"
      }</button><button type="button" class="btn" data-nv="hurt">It works against them: +${String(NPC_VALUE)} Personal Threat</button></div>
      <p class="hint">NPCs have no Determination. Spending: Personal Threat first (${String(c.pthreat || 0)} now), then the pool${pay.ok ? "" : html`: not enough Threat`}. Against them, the 3 go on their Personal Threat, even past its starting amount.</p><p class="cite">Rules: Core pp. 261 and 346${c.ally ? ", 347" : ""}.</p>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("nv", b => {
  const c = charById(dlg.nval);
  if (!c) return;
  const v = $("#nvWhich").value;
  if (b.dataset.nv === "hurt") {
    c.pthreat = (c.pthreat || 0) + NPC_VALUE;
    addLog(c.name + "'s value “" + v + "” works against them: +" + NPC_VALUE + " Personal Threat (Core p. 346).", c.sceneId);
  } else {
    const pay = npcSpend(c, NPC_VALUE, state.threat, !!c.ally);
    if (!pay.ok) return;
    c.pthreat -= pay.personal;
    state.threat = Math.max(0, state.threat - pay.pool) + pay.add;
    const how = [pay.personal ? pay.personal + " Personal" : "", pay.pool ? pay.pool + " from the pool" : "", pay.add ? pay.add + " added to the pool" : ""].filter(Boolean).join(", ");
    addLog(c.name + " uses the value “" + v + "”: " + $("#nvHow").value + " (" + NPC_VALUE + " Threat: " + how + ", Core p. 346).", c.sceneId);
  }
  closeDlg();
  save();
  pools();
  renderRoster();
});

// Fast Recovery (p. 350): at the start of each of its turns, a d20 at or under Fitness removes an Injury
function fastRecDlg(c) {
  dlg.frec = c.id;
  const f = (c.attributes || {}).fitness || 0;
  openDlg(
    c.name + ": Fast Recovery",
    html`<p>At the start of each of its turns, while it has Injuries: roll a d20. At or under its Fitness (${String(f)}), one Injury goes; with none left, it is no longer Defeated.</p><div class="trkBtns">${
      realDice()
        ? html`<button type="button" class="btn pri" data-fr="1">Rolled ${String(f)} or under</button><button type="button" class="btn" data-fr="0">Rolled over ${String(f)}</button>`
        : html`<button type="button" class="btn pri" data-fr="roll">Roll a d20</button>`
    }</div><p class="cite">Rules: Core p. 350.</p>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("fr", b => {
  const c = charById(dlg.frec);
  if (!c) return;
  const f = (c.attributes || {}).fitness || 0,
    v = b.dataset.fr === "roll" ? d20() : b.dataset.fr === "1" ? f : f + 1,
    r = fastRecover(c, v),
    said = b.dataset.fr === "roll" ? "rolled " + v : b.dataset.fr === "1" ? "rolled at or under " + f : "rolled over " + f;
  c.injuries = r.injuries;
  const up = c.defeated && !r.defeated;
  c.defeated = r.defeated;
  addLog(c.name + " (Fast Recovery) " + said + (r.ok ? ": one Injury goes" + (up ? ", and it is no longer Defeated" : "") : ": no change") + " (Core p. 350).", c.sceneId);
  closeDlg();
  save();
  renderRoster();
  renderScene();
});
