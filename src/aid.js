// ---- First Aid and healing (Core pp. 289, 292 and 293): who treats whom, the roll, and what it does when it works.
// Like Damage Control (stations.js): a roll here or on a phone, then one tap to apply. "Revived", "Treated" and "Healed"
// apply it without a roll, for a roll made at the table or the GM's say.
const aidPatient = () => charById(dlg.aidFor);
const aidHelpers = c => state.chars.filter(x => x.sceneId === c.sceneId && x !== c && !isShip(x) && !x.defeated && crewSide(x) === crewSide(c));
const aidDepts = c => healDept(c, speciesName(c)).toLowerCase().split(" or ");
const aidRating = (x, dept) => (x.departments || {})[dept] || 0;
// one job: revive, treat (an Injury stops hindering them) or heal (the Injury goes; not in a fight)
function aidJob(c, k, i) {
  const j = i >= 0 ? c.injuries[i] : null,
    fresh = k === "heal" && !j.treated ? 1 : 0; // healing an Injury nobody treated: +1 Difficulty, +1 complication range
  return {
    k,
    pid: c.id,
    inj: j ? j.name : "",
    n: k === "revive" ? "First Aid" : k === "treat" ? "First Aid (" + j.name + ")" : "Heal (" + j.name + ")",
    attr: k === "heal" ? "control" : "daring",
    diff: k === "revive" ? 2 : Math.max(1, j.sev || 1) + fresh,
    range: 1 + fresh
  };
}
const AID_DONE = {revive: "Revived", treat: "Treated", heal: "Healed"};
function aidDlg(c) {
  const who = aidHelpers(c),
    depts = aidDepts(c),
    best = who.slice().sort((a, b) => Math.max(...depts.map(d => aidRating(b, d))) - Math.max(...depts.map(d => aidRating(a, d))))[0],
    brak = brakNote(c),
    ds = cap(depts[0]) + (depts[1] ? " or " + cap(depts[1]) : ""),
    sec = (k, i, h, text) =>
      html`<h3>${h}</h3><p class="sub">${text}</p><div class="cardBtns"><button type="button" class="btn${k === "revive" ? " pri" : ""}" data-aid="${k}:${String(i)}:roll">Roll</button><button type="button" class="btn aidPh" data-aid="${k}:${String(i)}:phone" hidden>Send to their phone</button><button type="button" class="btn" data-aid="${k}:${String(i)}:done">${AID_DONE[k]}</button>${k === "heal" ? html`<button type="button" class="btn" data-aid="${k}:${String(i)}:off">Remove it</button>` : ""}</div>`;
  openDlg(
    "First Aid: " + c.name,
    html`${who.length ? html`<label for="aidW">Who treats them, within Reach</label><select id="aidW" data-tile-max="12">${who.map(x => html`<option value="${x.id}"${x === best ? " selected" : ""}>${x.name}, ${depts.map(d => cap(d) + " " + aidRating(x, d)).join(", ")}</option>`)}</select>` : html`<p class="sub">Nobody else on their side is in this scene.</p>`}
      ${c.defeated ? sec("revive", -1, "Revive", "Daring + " + ds + ", Difficulty 2. A major action. On a success they are no longer Defeated" + (isDying(c) ? " or Dying" : "") + (c.injuries.some(j => j.type === "Deadly") ? ", but still have the Injury." : ".")) : ""}
      ${c.injuries.map((j, i) =>
        j.type !== "Deadly"
          ? html`<h3>${j.name}</h3><p class="sub">A Stun Injury. It goes at the end of their next turn after they are revived.</p><div class="cardBtns"><button type="button" class="btn" data-aid="heal:${String(i)}:off">Remove it</button></div>`
          : html`${j.treated ? html`<h3>${j.name}</h3><p class="sub">Treated: no penalty. A complication during strenuous activity can reopen it.</p><div class="cardBtns"><button type="button" class="btn" data-aid="treat:${String(i)}:open">It reopens</button></div>` : sec("treat", i, "Treat: " + j.name, "Daring + " + ds + ", Difficulty " + Math.max(1, j.sev || 1) + ". A major action. On a success the Injury gives no penalty.")}${sec("heal", i, "Heal it fully, out of a fight", "Control + " + ds + ", Difficulty " + aidJob(c, "heal", i).diff + (j.treated ? "" : ", complication range 2 (both 1 higher because it isn't treated)") + ". Takes " + (j.sev || 1) + (j.sev === 1 || !j.sev ? " hour" : " hours") + ". On a success the Injury is gone.")}`
      )}${brak ? html`<p class="sub">${brak}.</p>` : ""}<p class="cite">Rules: Core pp. 289, 292 and 293.</p>`,
    null,
    null,
    () => {
      const x = charById(($("#aidW") || {}).value),
        on = !!(x && x.kind === "pc" && local && list(local.chars).includes(x.id));
      document.querySelectorAll("#dlgBody .aidPh").forEach(b => {
        b.hidden = !on;
        if (on) b.textContent = "Send to " + x.name;
      });
    }
  );
  dlg.aidFor = c.id;
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").oninput();
}
// what it does. atCost: nothing extra here; the roller and the phone list deal with the complication
function aidApply(A, by) {
  const c = charById(A.pid),
    i = c && A.inj ? c.injuries.findIndex(j => j.name === A.inj) : -1,
    j = i >= 0 ? c.injuries[i] : null;
  if (!c || (A.k === "revive" ? !c.defeated : !j)) return "";
  const end = by ? " by " + by : "";
  let msg = "";
  if (A.k === "revive") {
    // a Stun Injury lasts while Defeated; once revived it goes at the end of their next turn (Core p. 292): turnDone
    c.defeated = false;
    c.injuries = c.injuries.map(x => (x.type === "Stun" ? Object.assign({}, x, {fade: 1}) : x));
    msg = c.name + " is revived" + end + ".";
  } else if (A.k === "treat") {
    c.injuries[i] = Object.assign({}, j, {treated: 1});
    msg = c.name + "'s Injury (" + j.name + ") is treated" + end + ": no penalty from it.";
  } else {
    c.injuries.splice(i, 1);
    msg = c.name + "'s Injury (" + j.name + ") is healed" + end + ".";
  }
  addLog(msg, c.sceneId);
  notifyChar(c, msg.replace(c.name + " is", "You are").replace(c.name + "'s", "Your"));
  save();
  renderRoster();
  renderScene();
  return msg;
}
onDlg("aid", async b => {
  const c = aidPatient(),
    [k, n, how] = b.dataset.aid.split(":"),
    i = +n;
  if (!c || (i >= 0 && !c.injuries[i])) return;
  if (how === "off" || how === "open") {
    const j = c.injuries[i];
    if (how === "off") c.injuries.splice(i, 1);
    else c.injuries[i] = Object.assign({}, j, {treated: 0});
    addLog(c.name + "'s Injury (" + j.name + ")" + (how === "off" ? " is removed." : " reopens."), c.sceneId);
    save();
    renderRoster();
    return c.injuries.length || c.defeated ? aidDlg(c) : closeDlg();
  }
  const A = aidJob(c, k, i),
    x = charById(($("#aidW") || {}).value),
    depts = aidDepts(c),
    dept = x && depts[1] && aidRating(x, depts[1]) > aidRating(x, depts[0]) ? depts[1] : depts[0];
  if (how === "done") {
    aidApply(A, "");
    return closeDlg();
  }
  if (how === "phone") {
    b.disabled = true;
    const callId = uid(),
      push = {kind: "call", callId, attr: A.attr, dept, diff: A.diff, focus: "", what: A.n.replace("First Aid", "First Aid for " + c.name).replace("Heal (", "Heal " + c.name + " ("), range: A.range, assist: null, res: null, aid: true},
      sent = await pushTo(x, push);
    b.disabled = false;
    if (!sent) return void (b.textContent = x.name + "'s phone isn't connected");
    askSave(x, "call", callId, push);
    state.aidCalls = (state.aidCalls || []).concat(Object.assign({id: callId, by: x.name, byId: x.id}, A)).slice(-6);
    save();
    return closeDlg();
  }
  closeDlg();
  openRoll(x);
  roll.aid = A;
  $("#rAttr").value = A.attr;
  $("#rDept").value = dept;
  $("#rDiff").value = A.diff;
  $("#rRange").value = A.range;
  rollFill();
  rollInput();
  $("#dlgTitle").textContent = A.n + ": " + c.name;
});
// the roller's result: one tap applies it
function aidBox(ok) {
  const A = roll && roll.aid,
    c = A && charById(A.pid);
  if (!c) return "";
  if (A.done) return html`<p class="sub">${A.done}</p>`;
  return ok ? html`<div class="atkBox"><p><b>${A.n}:</b> ${aidWorks(A, c)}</p><button type="button" class="btn pri" data-aidok="1">${aidVerb(A, c)}</button></div>` : "";
}
const aidWorks = (A, c) => (A.k === "revive" ? c.name + " is no longer Defeated." : A.k === "treat" ? "the Injury gives " + c.name + " no penalty." : c.name + " no longer has the Injury.");
const aidVerb = (A, c) => ({revive: "Revive ", treat: "Treat ", heal: "Heal "})[A.k] + c.name;
onDlg("aidok", () => {
  const A = roll && roll.aid,
    w = rollWho();
  if (!A || A.done) return;
  A.done = aidApply(A, w ? w.name : "") || "Done.";
  rollShow();
});
// a phone's First Aid roll: a success waits in To handle; a re-roll of the same roll replaces the first
function aidPhoneResult(a) {
  const A = (state.aidCalls || []).find(x => x.id === String(a.callId || ""));
  if (A) A.ok = !!a.ok;
}
function aidAct(id, how) {
  const A = (state.aidCalls || []).find(x => x.id === id);
  state.aidCalls = (state.aidCalls || []).filter(x => x.id !== id);
  if (A && how === "go") {
    aidApply(A, A.by);
    if (A.k !== "heal") actDone(charById(A.byId));
  }
  save();
  renderIncoming();
}
