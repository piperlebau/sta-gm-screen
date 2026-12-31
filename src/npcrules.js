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

// Commodore (A&A p. 99): once an adventure, the NPC spends 3 Threat so a player character it can communicate with gains
// 1 Determination. Read from the NPC's special list only (a rank in the notes is not the rule).
const COMMODORE_COST = 3;
const commodoreOk = c => !!c && !isCrew(c) && !c.defeated && hasSpecial(c, "Commodore") && !detUsed(c, "commodore");
function commodoreDlg(c) {
  const pcs = state.chars.filter(x => x.kind === "pc" && !x.defeated),
    pay = npcSpend(c, COMMODORE_COST, state.threat, !!c.ally);
  dlg.commodore = c.id;
  openDlg(
    c.name + ": Commodore",
    html`<p class="sub">Once an adventure, ${COMMODORE_COST} Threat: a player character ${c.name} can communicate with gains 1 Determination. A&amp;A p. 99.</p>${
      pcs.length
        ? html`<label for="cmdWho">Who</label><select id="cmdWho">${pcs.map(x => html`<option value="${x.id}">${x.name} (${String(x.det || 0)} of 3)</option>`)}</select>
          <div class="trkBtns"><button type="button" class="btn pri" data-cmd="go"${pay.ok ? "" : " disabled"}>Give 1 Determination: ${c.ally && !pay.personal ? "add" : "spend"} ${String(COMMODORE_COST)} Threat</button></div>${pay.ok ? "" : html`<p class="alert">Not enough Threat.</p>`}`
        : html`<p class="alert">There are no player characters.</p>`
    }`
  );
  $("#dlgCancel").textContent = "Cancel";
}
onDlg("cmd", () => {
  const c = charById(dlg.commodore),
    t = charById($("#cmdWho").value);
  if (!commodoreOk(c) || !t) return;
  const pay = npcSpend(c, COMMODORE_COST, state.threat, !!c.ally);
  if (!pay.ok) return;
  const pn = npcPay(c, pay); // Interlink Node, Nalok's rule, The Will of the Prophets (roster.js)
  detUse(c, "commodore");
  addLog(c.name + " uses Commodore: " + COMMODORE_COST + " Threat (A&A p. 99)." + pn, c.sceneId);
  detGain(t, "from " + c.name + ", Commodore");
  closeDlg();
  save();
  pools();
  renderRoster();
});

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
      }</button>${
        hasSpecial(c, "More Latinum Than You Can Imagine") && npcSpend(c, 1, state.threat, !!c.ally).ok
          ? html`<button type="button" class="btn" data-nv="bargain">It helps, in a social conflict with a Bargain over valuable items: 1 Threat (More Latinum Than You Can Imagine, A&amp;A p. 75)</button>`
          : ""
      }<button type="button" class="btn" data-nv="hurt">It works against them: a complication, then +${String(NPC_VALUE)} Personal Threat</button></div>
      <p class="hint">NPCs have no Determination. Spending: ${linkOf(c, state.chars) ? payOrderWords(c) : c.poolFirst ? "the pool first, then Personal Threat" : "Personal Threat first, then the pool"} (${String(c.pthreat || 0)} Personal Threat now; switch on the card)${pay.ok ? "" : html`: not enough Threat`}. Against them: name the complication, which can make an action harder or stop it. The 3 go on their Personal Threat, even past its starting amount.</p><p class="cite">Rules: Core pp. 262 and 346${c.ally ? ", 347" : ""}; Allies and Adversaries p. 12.</p>`,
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
    addLog(c.name + "'s value “" + v + "” works against them: give them a complication; +" + NPC_VALUE + " Personal Threat (Core p. 346, A&A p. 12).", c.sceneId);
  } else {
    const cost = npcValueCost(c, b.dataset.nv === "bargain"),
      pay = npcSpend(c, cost, state.threat, !!c.ally);
    if (!pay.ok) return;
    const how = payWords(pay),
      pn = npcPay(c, pay); // Interlink Node, Nalok's rule, The Will of the Prophets (roster.js)
    addLog(c.name + " uses the value “" + v + "”: " + $("#nvHow").value + " (" + cost + " Threat: " + how + (cost < NPC_VALUE ? ", More Latinum Than You Can Imagine, A&A p. 75" : ", Core p. 346") + ")." + pn, c.sceneId);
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

// ---- Threat Gesture (Core p. 352; council M6): once per encounter, the creature makes one opposed task of Presence +
// Command or Security against everyone it threatens. The creature is the active side (p. 256), so a tie is its success:
// each character who ties or fails is knocked prone. A character who beats it is the reactive side winning: their side
// gains 1 Momentum per success the creature fell short (p. 256). One creature roll serves every target (the order of the
// rolls doesn't change the result). What the targets roll: whatever attribute + department fits, the GM's call (pp. 89,
// 256, 280); no pair is preset. Each rolls here, on their phone, or types their successes (Real dice).
// Kept in dlg.tg: {id, dept, succ, ta, td, done: {charId: "prone" | "firm" | "asked"}}.
const tgTargets = c => state.chars.filter(x => x.sceneId === c.sceneId && isCrew(x) && !isShip(x) && !x.defeated);
function gestureDlg(c) {
  dlg.tg = {id: c.id, dept: "command", succ: null, ta: "", td: "", done: {}};
  openDlg(c.name + ": Threat Gesture", "", null, null, null);
  $("#dlgCancel").textContent = "Close";
  gestureDraw();
}
function gestureDraw() {
  const g = dlg.tg,
    c = g && charById(g.id);
  if (!c) return;
  const pr = (c.attributes || {}).presence || 0,
    tn = pr + ((c.departments || {})[g.dept] || 0),
    ta = g.ta,
    td = g.td,
    rows = tgTargets(c);
  $("#dlgBody").innerHTML = html`<p>It rears up, roars or flares its spines: one roll against everyone it threatens. Each character who ties or fails is knocked prone.</p>
    <div class="eRows">${eRow(
      "It rolls",
      html`<select id="tgDept" aria-label="Its department">${["command", "security"].map(d => html`<option value="${d}"${g.dept === d ? " selected" : ""}>Presence + ${cap(d)}</option>`)}</select>`
    )}${eRow(
      "Its successes",
      g.succ == null
        ? html`${realDice() ? "" : html`<button type="button" class="btn pri" data-tg="roll">Roll 2d20, target ${String(tn)}</button>`}${eNum("tgS", "Typed successes", 0, 0, 9)}<button type="button" class="btn" data-tg="set">Use these</button>`
        : html`<span class="tgSucc">${String(g.succ)}</span><span class="hint">A target needs ${String(g.succ + 1)} or more to stand firm.</span>`
    )}</div>
    ${
      g.succ == null
        ? ""
        : html`<div class="eRows">${eRow(
            "Their attribute",
            html`<select id="tgTA" aria-label="Their attribute"><option value="" disabled${ta ? "" : " selected"} hidden>Pick one</option>${ATTR.map(a => html`<option value="${a}"${a === ta ? " selected" : ""}>${cap(a)}</option>`)}</select>`
          )}${eRow(
            "Their department",
            html`<select id="tgTD" aria-label="Their department"><option value="" disabled${td ? "" : " selected"} hidden>Pick one</option>${DEPT.map(d => html`<option value="${d}"${d === td ? " selected" : ""}>${cap(d)}</option>`)}</select>`
          )}</div><p class="eWhy">Whatever fits how they face it, your call (pp. 89, 256): steady nerves, a soldier's training, knowing the animal. Typed successes don't need it.</p><p class="sub" id="tgMsg" aria-live="polite"></p>
          ${
            rows.length
              ? rows.map(x => {
                  const st = g.done[x.id];
                  return html`<div class="tgRow"><b>${x.name}</b> ${
                    st === "prone"
                      ? html`<span class="chip bad">Knocked prone</span>`
                      : st === "firm"
                        ? html`<span class="chip">Stands firm</span>`
                        : st === "asked"
                          ? html`<span class="chip">Rolling on their phone</span>`
                          : html`<span class="tgBtns">${realDice() ? "" : html`<button type="button" class="btn" data-tg="here" data-tgc="${x.id}">Roll here</button>`}${
                              local ? html`<button type="button" class="btn" data-tg="ask" data-tgc="${x.id}">Ask their phone</button>` : ""
                            }<span class="tgTyped"><label for="tgN_${x.id}">Successes</label><input id="tgN_${x.id}" class="eText" type="number" min="0" max="9" value="0"><button type="button" class="btn" data-tg="typed" data-tgc="${x.id}">Use</button></span></span>`
                  }</div>`;
                })
              : html`<p class="sub">No player characters in this scene.</p>`
          }`
    }<p class="cite">Rules: Core pp. 256 and 352.</p>`;
  if (typeof tileSelects === "function") tileSelects($("#dlgBody"));
}
// a target's result: successes at or under the creature's = knocked prone (p. 352); more = they stand firm, and their side
// gains 1 Momentum per success the creature fell short (p. 256)
function gestureLand(x, n, how) {
  const g = dlg.tg,
    c = g && charById(g.id);
  if (!c || !x || g.succ == null) return;
  // a Fatigued target needs 1 more to stand firm (pp. 256 and 278)
  const bar = g.succ + (isFatigued(x) ? 1 : 0),
    prone = n <= bar,
    gain = prone ? 0 : gestureGain(n - bar),
    // the creature won: its successes over the target's are Momentum, which an NPC banks as Threat (pp. 256 and 325)
    bank = prone ? gestureBank(c, x.sceneId, bar - n) : 0;
  g.done[x.id] = prone ? "prone" : "firm";
  if (prone) x.stance = Object.assign({}, stanceOf(x), {prone: true});
  addLog(
    x.name + " " + how + " " + n + (n === 1 ? " success" : " successes") + " against " + c.name + "'s Threat Gesture: " + (prone ? "knocked prone" + (bank ? "; " + c.name + " banks " + bank + " Threat (p. 256)." : ".") : "stands firm" + (gain ? ", +" + gain + " Momentum (p. 256)." : ".")),
    x.sceneId
  );
  save();
  pools();
  renderRoster();
  gestureDraw();
}
// one gesture, one lot of Momentum: its biggest margin over anyone knocked prone (R183). Each result adds only what beats
// the margin already banked. Returns what was added to Threat
function gestureBank(c, scene, margin) {
  const was = c.tgBank && c.tgBank.scene === scene ? c.tgBank.n : 0,
    add = Math.max(0, margin - was);
  if (!add) return 0;
  c.tgBank = {scene, n: was + add};
  state.threat += add;
  return add;
}
// the players' side's Momentum for beating the creature, up to a full pool (6)
function gestureGain(n) {
  const put = clamp(n, 0, 6 - state.momentum);
  state.momentum += put;
  return put;
}
onDlg("tg", async b => {
  const g = dlg.tg,
    c = g && charById(g.id);
  if (!c) return;
  const k = b.dataset.tg,
    x = b.dataset.tgc ? charById(b.dataset.tgc) : null;
  if ($("#tgDept")) g.dept = $("#tgDept").value;
  if ($("#tgTA")) g.ta = $("#tgTA").value || "";
  if ($("#tgTD")) g.td = $("#tgTD").value || "";
  if (k === "roll" || k === "set") {
    const tn = ((c.attributes || {}).presence || 0) + ((c.departments || {})[g.dept] || 0),
      d = k === "roll" ? [d20(), d20()] : [];
    g.succ = k === "roll" ? d.reduce((a, v) => a + scoreDie(v, tn, (c.departments || {})[g.dept] || 0, false), 0) + extraOf(c, "presence") : clamp(num("tgS", 0), 0, 9);
    c.gestured = c.sceneId; // once per encounter
    addLog(c.name + " makes a Threat Gesture (Presence + " + cap(g.dept) + "): " + (d.length ? "rolled " + d.join(", ") + ", " : "") + g.succ + (g.succ === 1 ? " success" : " successes") + ". Anyone who ties or fails is knocked prone.", c.sceneId);
    save();
    renderRoster();
    return gestureDraw();
  }
  if (!x || g.succ == null) return;
  const ta = g.ta,
    td = g.td;
  if (k === "typed") return gestureLand(x, clamp(+$("#tgN_" + x.id).value || 0, 0, 9), "scored");
  if (!ta || !td) {
    $("#tgMsg").textContent = "Pick their attribute and department first: whatever fits how they face it.";
    $("#tgMsg").className = "alert";
    return;
  }
  if (k === "here") {
    const tn = ((x.attributes || {})[ta] || 0) + ((x.departments || {})[td] || 0),
      d = [d20(), d20()],
      n = fatigueTask(x, ta, 0).fails ? 0 : d.reduce((a, v) => a + scoreDie(v, tn, (x.departments || {})[td] || 0, false), 0); // none with the shut-down attribute (p. 278)
    return gestureLand(x, n, "rolled " + d.join(", ") + ",");
  }
  if (k === "ask") {
    // their phone rolls against the creature's successes; a tie goes to the creature, and the result comes back through
    // oppPhoneResult (opposed.js), which knocks them prone on a failure
    const callId = uid(),
      res = {name: c.name, side: "gm", set: g.succ + 1, tie: true, gesture: true, from: c.id},
      push = {kind: "call", callId, attr: ta, dept: td, diff: g.succ + 1, focus: "", what: "Stand firm against " + c.name + "'s Threat Gesture", assist: null, res};
    b.disabled = true;
    const sent = await pushTo(x, push);
    if (!sent) {
      b.disabled = false;
      b.textContent = "Not open on a phone";
      return;
    }
    askSave(x, "call", callId, push);
    g.done[x.id] = "asked";
    addLog("Called for a roll from " + x.name + ": stand firm against " + c.name + "'s Threat Gesture, " + cap(ta) + " + " + cap(td) + ", Difficulty " + (g.succ + 1) + ".", x.sceneId);
    save();
    gestureDraw();
  }
});
