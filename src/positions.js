// ---- positions in a fight and resting (Core pp. 278 and 286 to 289). The rules are in rules.js (stanceOf, attackStance,
// aimReroll, guardEnds, REST, recoverStress); this is the GM's side: the Position and Rest dialogs on a character's card,
// the chips that show them, and ending Aim and Guard as turns pass. The phone shows the chips (player.js).
const charRound = c => (state.scenes.find(x => x.id === c.sceneId) || cur()).round || 1;
function stanceChips(c) {
  const s = stanceOf(c);
  return html`${s.prone ? html`<button class="chip" data-c="st-prone" aria-label="Prone. Tap when they stand up">Prone ×</button>` : ""}${
    s.reach
      ? html`<button class="chip" data-c="st-reach" aria-label="Within Reach of an enemy. Tap when they move away">In Reach of an enemy ×</button>`
      : ""
  }${s.aim && s.aim === charRound(c) ? html`<button class="chip" data-c="st-aim" aria-label="Aimed this turn. Tap to take it back">Aimed ×</button>` : ""}${
    s.guard ? html`<button class="chip" data-c="st-guard" aria-label="Guarded until their next turn. Tap to end it">Guarded ×</button>` : ""
  }`;
}
// a chip tapped: that position ends
function stanceClear(c, k) {
  const s = Object.assign({}, stanceOf(c));
  if (!(k in s)) return;
  delete s[k];
  c.stance = s;
  if (k === "prone") addLog(c.name + " stands up.", c.sceneId);
  if (k === "guard") addLog(c.name + " is no longer guarded.", c.sceneId);
}
// a turn passing (play.js turnDone, and a roll for them in a later round): Aim is for this turn only, Guard lasts until
// the start of their next turn (rules.js guardEnds)
function stanceTurn(c, ended) {
  const s = stanceOf(c),
    r = charRound(c);
  if (!s.aim && !s.guard) return;
  const n = Object.assign({}, s);
  if (ended) delete n.aim;
  if (guardEnds(c, r)) delete n.guard;
  c.stance = n;
}
function posDlg(c) {
  const s = stanceOf(c),
    r = charRound(c),
    allies = state.chars.filter(x => x.sceneId === c.sceneId && x !== c && !x.defeated && !isShip(x) && crewSide(x) === crewSide(c));
  dlg.posFor = c.id;
  openDlg(
    c.name + ": position",
    html`<div class="trkBtns"><button type="button" class="btn" data-pos="prone">${s.prone ? "Stand up" : "Drop prone"}</button>${
      s.aim === r ? "" : html`<button type="button" class="btn" data-pos="aim">Aim</button>`
    }</div><p class="hint">Minor actions. Aim: re-roll one d20 on an Attack this turn. Prone: harder to hit from Medium range or further, easier up close.</p>${
      hasTalent(c, "Call to Action") ? html`<p class="hint">Call to Action (Core p. 157): in a conflict, their Prepare minor action can give one ally they can talk to a minor action of that ally's choice, taken at once.</p>` : ""
    }
      <label class="chk"><input id="posReach" type="checkbox"${s.reach ? " checked" : ""}> Within Reach of an enemy</label>
      <p class="hint">+1 Difficulty to any task but a melee attack.</p><label for="posGuard">Guard: protect</label><select id="posGuard">
      <option value="${c.id}">${c.name}</option>${allies.map(x => html`<option value="${x.id}">${x.name}, within Reach</option>`)}</select>
      <p class="hint">A major action: Insight + Security, Difficulty 0, or 1 for an ally. Success: attacks on them +1 Difficulty until their next turn.</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-pos="guard">Roll Guard</button></div>${crewSide(c) && c.sceneId === cur().id ? html`<label class="chk"><input id="posLead" type="checkbox"${isLead(c) ? " checked" : ""}> In charge here</label><p class="hint">One character on the crew's side may Direct, from their phone or your roller. It is the highest rank in the scene unless you name someone (p. 289).</p>` : ""}<p class="cite">Rules: Core pp. 286 to 289.</p>`,
    null,
    null,
    ev => {
      if (ev && ev.target && ev.target.id === "posLead") return nameLead(c, ev.target.checked);
      if (!ev || !ev.target || ev.target.id !== "posReach") return;
      c.stance = Object.assign({}, stanceOf(c), {reach: ev.target.checked});
      if (!ev.target.checked) delete c.stance.reach;
      save();
      renderRoster();
    }
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("pos", el => {
  const c = charById(dlg.posFor);
  if (!c) return;
  const k = el.dataset.pos,
    s = Object.assign({}, stanceOf(c));
  if (k === "prone") {
    if (s.prone) delete s.prone;
    else s.prone = true;
    addLog(c.name + (s.prone ? " drops prone." : " stands up."), c.sceneId);
  } else if (k === "aim") {
    s.aim = charRound(c);
    addLog(c.name + " takes aim.", c.sceneId);
  } else if (k === "guard") {
    const T = charById($("#posGuard").value) || c;
    closeDlg();
    openRoll(c);
    roll.guard = {by: c.id, for: T.id};
    $("#rAttr").value = "insight";
    $("#rDept").value = "security";
    $("#rDiff").value = guardDiff(c, T);
    rollFill();
    rollInput();
    $("#dlgTitle").textContent = c.name + " guards " + (T === c ? "themselves" : T.name);
    return;
  }
  c.stance = s;
  save();
  renderRoster();
  posDlg(c);
});
// the Guard roll succeeded (roller.js): attacks on the protected character are +1 Difficulty until their next turn
function guardBox(ok) {
  const g = roll && roll.guard,
    T = g ? charById(g.for) : null;
  if (!T) return "";
  // Protective Instinct (Species p. 121): 2 Stress back on the attempt, whether or not it succeeds
  const who = charById(g.by),
    pi = who && who !== T && !g.rest && who.stress > 0 && !isFatigued(who) && hasTalent(who, "Protective Instinct") ? html`<div class="trkBtns"><button type="button" class="btn" data-r="guardrest">Recover 2 Stress (Protective Instinct)</button></div>` : "";
  if (!ok) return html`<p class="alert">The Guard failed: no protection.</p>${pi}`;
  return g.done
    ? html`<p class="out">${T.name} is guarded until the start of their next turn.</p>${pi}`
    : html`<div class="trkBtns"><button type="button" class="btn pri" data-r="guard">Guard ${T.name}</button></div>${pi}`;
}
onDlg("r=guardrest", () => {
  const g = roll && roll.guard,
    c = g ? charById(g.by) : null;
  if (!c || g.rest) return;
  g.rest = true;
  addLog(c.name + " recovers " + recoverStress(c, 2) + " Stress for guarding an ally (Protective Instinct, Species Sourcebook p. 121).", c.sceneId);
  save();
  renderRoster();
  rollShow();
});
onDlg("r=guard", () => {
  const g = roll && roll.guard,
    T = g ? charById(g.for) : null;
  if (!T || g.done) return;
  // until the start of their next turn: this round's, for an ally who hasn't acted yet, else next round's
  T.stance = Object.assign({}, stanceOf(T), {guard: {round: T.id === g.by || T.acted ? charRound(T) : charRound(T) - 1}});
  g.done = true;
  addLog(
    T.name +
      " is guarded" +
      (g.by !== T.id ? " by " + (charById(g.by) || {}).name : "") +
      ": attacks on them are +1 Difficulty until their next turn.",
    T.sceneId
  );
  save();
  renderRoster();
  rollShow();
});

// ---- resting (p. 278): a breather 4 Stress, a break 8, sleep all of it. The GM may give less in poor conditions (half is
// the book's example) or more in good ones, so the amount can be changed.
function restDlg(c) {
  const crew = state.chars.filter(x => x.sceneId === c.sceneId && usesStress(x) && x.stress > 0);
  dlg.restFor = c.id;
  openDlg(
    c.name + ": rest",
    html`<label for="restKind">Rest</label><select id="restKind"><option value="breather">A breather: a few minutes, 4 Stress</option>
      <option value="break">A break: half an hour or more, 8 Stress</option><option value="sleep">Sleep: all of it</option></select>
      ${field("restN", "Stress recovered", 4, 1, 99)}<p class="hint">Only outside a conflict. You may give less in poor conditions, down to about half, or more with good food or friends. Resting with a Bolian or Talaxian, or talking it over with an El-Aurian who has the talent for it, adds 1.</p>${
        crew.length > 1
          ? html`<label class="chk"><input id="restAll" type="checkbox"> Everyone here who has Stress (${crew.length})</label>`
          : ""
      }<div class="trkBtns"><button type="button" class="btn pri" data-rest="go">Recover Stress</button></div><p class="cite">Rules: Core p. 278.</p>`,
    null,
    null,
    ev => {
      if (ev && ev.target && ev.target.id === "restKind") $("#restN").value = REST[$("#restKind").value];
    }
  );
  $("#dlgCancel").textContent = "Cancel";
}
onDlg("rest", () => {
  const c = charById(dlg.restFor);
  if (!c) return;
  const n = clamp(num("restN", 4), 1, 99),
    kind = $("#restKind").value,
    who = $("#restAll") && $("#restAll").checked ? state.chars.filter(x => x.sceneId === c.sceneId && usesStress(x) && x.stress > 0) : [c],
    words = {breather: "a breather", break: "a break", sleep: "sleep"}[kind] || "rest";
  const got = who.map(x => x.name + " " + recoverStress(x, n) + " (now " + x.stress + " of " + x.stressMax + ")");
  addLog("Rest, " + words + ": Stress recovered: " + got.join(", ") + ".", c.sceneId);
  save();
  closeDlg();
  renderRoster();
});

// Aim before this attack (p. 288): the roller's re-roll button does it; Accurate allows two dice, Inaccurate none (pp. 241 and 242)
function aimNote() {
  const a = roll && roll.attack,
    A = a ? charById(a.attackerId) : null;
  if (!A || stanceOf(A).aim !== charRound(A)) return "";
  const n = aimReroll(A, charRound(A), a.weapon);
  return html`<p class="sub">${
    n
      ? A.name + " aimed: re-roll " + (n === 2 ? "up to two d20s (Accurate)" : "one d20") + ". Tap it, then Re-roll selected dice."
      : A.name + " aimed, but an Inaccurate weapon gains nothing from it."
  }</p>`;
}
// recovering Stress with this roll's Momentum (p. 278): 2 each, 3 at most for the task, for the roller or an ally who can
// hear them; a Fatigued roller can't clear their own
function recoverBox(ok, mom) {
  const s = roll.setup,
    me = rollWho(),
    done = roll.recov || 0;
  if (!ok || s.side !== "crew" || done >= RECOVER.max) return "";
  const each = x => recoverCost(me, x, $("#rAttr") ? $("#rAttr").value : "", me ? speciesName(me) : ""),
    who = state.chars.filter(x => x.sceneId === cur().id && usesStress(x) && x.stress > 0 && recoverOk(me, x) && mom >= each(x));
  if (!who.length) return "";
  const cheap = who.some(x => each(x) < RECOVER.cost),
    most = Math.min(RECOVER.max - done, Math.floor(mom / (cheap ? 1 : RECOVER.cost)));
  return html`<div class="atkBox"><label for="rRecW">Recover Stress, for the roller or an ally who can hear them: 2 Momentum each${cheap ? " (Amiable: 1 each for an ally)" : ""}${done ? ", " + (RECOVER.max - done) + " more at most" : ""}</label>
    <select id="rRecW">${who.map(x => html`<option value="${x.id}">${x.name}, Stress ${x.stress} of ${x.stressMax}</option>`)}</select>
    <label for="rRecN">How much</label><select id="rRecN">${Array.from({length: most}, (_, i) => html`<option value="${i + 1}">${i + 1}${cheap ? "" : " for " + (i + 1) * RECOVER.cost + " Momentum"}</option>`)}</select>
    <div class="trkBtns"><button type="button" class="btn" data-r="recover">Recover Stress</button></div></div>`;
}
onDlg("r=recover", () => {
  if (!roll || !roll.setup) return;
  const x = charById($("#rRecW").value),
    me0 = rollWho(),
    each = recoverCost(me0, x, $("#rAttr") ? $("#rAttr").value : "", me0 ? speciesName(me0) : ""),
    n = Math.min(clamp(+$("#rRecN").value || 1, 1, RECOVER.max - (roll.recov || 0)), Math.floor((roll.mom || 0) / each));
  if (!x || n < 1) return;
  roll.spentM = (roll.spentM || 0) + n * each;
  roll.recov = (roll.recov || 0) + n;
  const got = recoverStress(x, n),
    me = rollWho();
  addLog(
    (me ? me.name : "The crew") +
      " spent " +
      n * each +
      " Momentum: " +
      x.name +
      " recovers " +
      got +
      " Stress, now " +
      x.stress +
      " of " +
      x.stressMax +
      ".",
    cur().id
  );
  save();
  renderRoster();
  rollShow();
});
// the same from a phone: the Momentum came from the player's own roll, so the pool doesn't change here
function playerRecover(a, c) {
  const T = charById(String(a.who || "")),
    n = clamp(parseInt(a.n, 10) || 0, 1, RECOVER.max);
  if (!c || !T || !isCrew(T) || T.sceneId !== c.sceneId || !usesStress(T) || !recoverOk(c, T)) return;
  const got = recoverStress(T, n);
  addLog(
    c.name +
      " spent " +
      clamp(parseInt(a.cost, 10) || n * RECOVER.cost, n, n * RECOVER.cost) +
      " Momentum from their roll: " +
      (T === c ? "they recover " : T.name + " recovers ") +
      got +
      " Stress, now " +
      T.stress +
      " of " +
      T.stressMax +
      ".",
    c.sceneId
  );
}

// ---- Stress to the group (Sheet row 64; Core p. 277): heat, cold, thin air, fatigue, hunger, thirst, no sleep, poison,
// radiation, disease or withdrawal can inflict Stress, at the GM's call. Pick who, how much and why; each marks it, and
// anyone it would push past their maximum fills the track and suffers a complication.
const STRESS_WHY = ["Extreme heat", "Extreme cold", "Thin atmosphere", "Exhaustion", "Hunger", "Thirst", "No sleep", "Poison", "Radiation", "Disease", "Withdrawal", "Something else"];
function groupStressDlg() {
  const sc = cur(),
    who = state.chars.filter(x => x.sceneId === sc.id && usesStress(x) && !x.defeated);
  if (!who.length) return openDlg("Stress to the group", html`<p>Nobody here has a Stress track.</p>`, null, null);
  openDlg(
    "Stress to the group",
    html`<label for="gsWhy">Why</label><select id="gsWhy">${STRESS_WHY.map(w => html`<option>${w}</option>`)}</select>
      ${field("gsN", "Stress each", 1, 1, 10)}<p class="lbl">Who</p>${who.map(
        c => html`<label class="chk"><input type="checkbox" data-gsw="${c.id}" checked> ${rankName(c)} <span class="sub">Stress ${String(c.stress || 0)} of ${String(c.stressMax || 0)}</span></label>${defiant(speciesName(c)) ? html`<label class="chk"><input type="checkbox" id="gsD_${c.id}"> Intense Defiance: ${c.name} takes 1 less, and adds 1 Threat</label>` : ""}`
      )}<p class="gearOver" id="gsOver" hidden></p><p class="cite">Rules: Core p. 277.</p>`,
    "Mark the Stress",
    groupStressApply,
    groupStressPreview
  );
}
// what each suffers: Familiar with Suffering takes it to 1 once a scene; Intense Defiance, ticked, 1 less for 1 Threat (rules.js stressTaken)
const gsTaken = (c, n) => stressTaken(c, n, {sceneId: c.sceneId, species: speciesName(c), defy: !!($("#gsD_" + c.id) && $("#gsD_" + c.id).checked)});
const gsPicked = () => [...document.querySelectorAll("#dlgBody [data-gsw]:checked")].map(x => charById(x.dataset.gsw)).filter(Boolean);
function groupStressPreview() {
  const n = clamp(num("gsN", 1), 1, 10),
    full = gsPicked().filter(c => (c.stress || 0) + gsTaken(c, n).n > (c.stressMax || 0));
  $("#gsOver").hidden = !full.length;
  $("#gsOver").textContent = full.length ? "Past their maximum: " + full.map(c => c.name).join(", ") + ". The track fills and each suffers a complication." : "";
  $("#dlgOk").disabled = !gsPicked().length;
}
function groupStressApply() {
  const n = clamp(num("gsN", 1), 1, 10),
    why = $("#gsWhy").value,
    sc = cur(),
    got = gsPicked().map(c => {
      const st = gsTaken(c, n),
        room = Math.max(0, (c.stressMax || 0) - (c.stress || 0)),
        over = st.n > room;
      c.stress = (c.stress || 0) + Math.min(st.n, room);
      if (st.fws) c.fws = c.sceneId;
      if (st.threat) state.threat += st.threat;
      if (over) compDue(c, "Stress to the group (" + why.toLowerCase() + ") filled their track.");
      notifyChar(c, why + ": you suffer " + st.n + " Stress" + (over ? "; your track is full: a complication." : ", now " + c.stress + " of " + c.stressMax + "."));
      return c.name + " " + (over ? "full (" + c.stress + " of " + c.stressMax + "), a complication" : c.stress + " of " + c.stressMax);
    });
  if (!got.length) return;
  addLog("Stress to the group (" + why.toLowerCase() + ", " + n + " each): " + got.join("; ") + " (Core p. 277).", sc.id);
  save();
  renderRoster();
  renderScene();
}
