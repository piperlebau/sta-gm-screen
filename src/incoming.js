// ---- Incoming: what players send the GM, in one tray (design batch 2, D1).
// Items that need the GM (a hit to resolve, a character asking to join, a roll with a complication) stay until handled,
// and their buttons do the job in place. A routine roll from a phone shows for 6 s, then leaves (it is in the roll log);
// Keep holds it. Needs-you items live in state (pendingHits, requests, inbox), so they survive a reload; routine rolls don't.
const INCOMING_MS = 6000;
let inRolls = []; // routine rolls on screen: {id, title, text, keep}
function incomingAddRoll(c, a) {
  const comps = clamp(parseInt(a.comps, 10) || 0, 0, 5),
    text = String(a.text || "").slice(0, 400),
    item = {id: uid(), charId: c ? c.id : "", title: (c ? c.name : "A player") + ": " + (comps ? (comps === 1 ? "a complication" : comps + " complications") : "a roll"), text, comps};
  if (comps) state.inbox = (state.inbox || []).concat(item).slice(-8);
  else {
    inRolls = inRolls.concat(item).slice(-4);
    setTimeout(() => {
      const it = inRolls.find(x => x.id === item.id);
      if (it && !it.keep) {
        inRolls = inRolls.filter(x => x !== it);
        renderIncoming();
      }
    }, window.STA_FADE_MS || INCOMING_MS); // STA_FADE_MS: tests set a short fade instead of waiting 6 s
  }
  inAnnounce(item.title);
}
// a complication the rules just gave someone (a full Stress track, a lie seen through, an offer's cost): it waits in To
// handle until the GM names it, so it can't be forgotten. name: a first suggestion, when one was already written
function compDue(c, why, name) {
  state.inbox = (state.inbox || []).concat({id: uid(), charId: c ? c.id : "", title: (c ? c.name : "Someone") + ": a complication", text: why, comps: 1, name: name || ""}).slice(-8);
  renderIncoming();
}
// a player traded their complication for Threat: that settles it
function incomingCompTraded(c, n) {
  const box = (state.inbox || []).filter(x => x.charId === (c && c.id));
  if (!box.length) return;
  const last = box[box.length - 1];
  state.inbox = state.inbox.filter(x => x !== last);
  addLog((c ? c.name : "A player") + " traded a complication for " + n + " Threat.", (c && c.sceneId) || cur().id);
}
function inAnnounce(text) {
  const el = $("#inLive");
  if (el) el.textContent = text;
}
function incomingItems() {
  const out = [],
    ch = id => state.chars.find(x => x.id === id);
  // personal logs stopped part-way (develop.js)
  if (state.devPending) {
    const p = state.devPending;
    out.push({
      type: "Logs",
      need: true,
      title: "Personal logs to finish: " + p.ids.map(id => (ch(id) || {}).name).filter(Boolean).join(", "),
      text: "From " + (p.title || "the last adventure") + ". Their notes are kept until you finish.",
      btns: [["Continue", "dvp", "go", "dvp", 1], ["Drop them", "dvp", "drop", "dvp"]]
    });
  }
  for (const h of state.pendingHits || []) {
    const T = ch(h.targetId);
    if (!T) continue;
    out.push({
      type: "Hit",
      need: true,
      title: "Hit to resolve: " + T.name,
      text: h.by + " hit with " + h.weapon + ": " + (h.deadly ? "Deadly" : "Stun") + ", severity " + h.sev + ".",
      btns: [["Resolve hit", "ph", "go", h.id, 1], ["Ignore", "ph", "no", h.id]]
    });
  }
  // a player's hit with the ship's weapons (shipfire.js): it waited only as a chip on the ship's card, and was easily missed
  for (const [sid, p] of Object.entries(state.shots || {})) {
    const T = ch(p.shot.targetId);
    if (!p.res || !p.res.ok || p.shot.done || !T) continue;
    out.push({
      type: "Hit",
      need: true,
      title: p.shot.by + " hit " + T.name,
      text: p.spend ? p.shot.by + " chose: " + spendLine(p.spend, p.shot) + "." : p.shot.by + " is choosing how to spend the Momentum. You can apply the hit without waiting.",
      btns: [["Apply hit", "shot", "go", sid, 1]]
    });
  }
  // First Aid rolled on a phone that worked (aid.js)
  for (const A of (state.aidCalls || []).filter(x => x.ok && ch(x.pid)))
    out.push({type: "First Aid", need: true, title: A.by + "'s " + A.n.replace(/^Heal/, "healing roll") + " worked", text: cap(aidWorks(A, ch(A.pid))), btns: [[aidVerb(A, ch(A.pid)), "aidc", "go", A.id, 1], ["Ignore", "aidc", "no", A.id]]});
  for (const r of state.requests || [])
    out.push({
      type: "New crew",
      need: true,
      title: r.sheet.name + " wants to join",
      text: [r.sheet.species, r.check ? r.check.text : ""].filter(Boolean).join(". "),
      warn: !!(r.check && !r.check.ok),
      btns: [["Add to this scene", "rq", "ok", r.id, 1], ["Look first", "rq", "look", r.id], ["Decline", "rq", "no", r.id]]
    });
  out.push(...oppWinItems()); // a resister who won against a phone roll (opposed.js)
  out.push(...citeItems()); // the Citation for Conspicuous Gallantry (play.js)
  out.push(...directItems()); // a leader's order from a phone (direct.js)
  out.push(...lieCheckItems()); // "Is someone lying?" from a phone (social.js)
  out.push(...socReqItems()); // a request made from a phone (social.js)
  out.push(...gearAskItems()); // gear asked for on a phone (gearpanel.js)
  out.push(...castAskItems()); // a supporting character asked for on a phone (cast.js)
  out.push(...detOfferItems()); // Veteran's d20 with real dice, the Executive Officer's 3 Momentum (play.js)
  for (const x of state.inbox || [])
    out.push({
      type: "Roll",
      need: true,
      title: x.title,
      text: x.text,
      btns: [["Add a trait", "ib", "trait", x.id, 1], ["Done", "ib", "done", x.id]]
    });
  const l = state.lastSpend;
  if (l) out.push({type: l.title ? "Value" : "Spend", need: false, title: l.title || l.who + " spent Momentum", text: l.text, btns: [["OK", "spu", "ok", "", 1], ["Undo", "spu", "undo", ""]]});
  for (const x of inRolls)
    out.push({
      type: "Roll",
      need: false,
      title: x.title,
      text: x.text,
      btns: x.keep ? [["Done", "ib", "gone", x.id]] : [["Keep", "ib", "keep", x.id]]
    });
  return out;
}
function renderIncoming() {
  const box = $("#inList");
  if (!box) return;
  const items = incomingItems(),
    need = items.filter(x => x.need).length;
  $("#incoming").hidden = !items.length;
  $("#inCount").hidden = !need;
  $("#inCount").textContent = need + " to handle";
  $("#needBtn").hidden = !need;
  $("#needN").textContent = String(need);
  // To handle (needs the GM) above Just in (routine rolls). With more than three, each card shrinks to its title and main
  // button; More opens one (DESIGN.md: every card shows whole, buttons included, or folds to the main one)
  const card = it => {
    const key = it.id || (it.btns[0] && it.btns[0][3]) || it.type + ":" + it.title,
      open = inOpen.has(key);
    return html`<div class="inItem t-${it.type.toLowerCase().replace(/ /g, "")}${it.need ? " need" : ""}${open ? " open" : ""}">
      <div class="inType"><b>${it.type}</b></div>
      <div class="inBody"><p class="inTitle">${it.title}</p>${it.text ? html`<p class="${it.warn ? "alert" : "sub"} inMore">${it.text}</p>` : ""}
      <div class="cardBtns">${it.btns.map(([label, k, v, id, pri], i) => html`<button type="button" class="btn${pri ? " pri" : i === 0 && !it.btns.some(x => x[4]) ? "" : raw(" inMore")}" data-${raw(k)}="${v}" data-id="${id}">${label}</button>`)}${
        it.btns.some((x, i) => !x[4] && (i > 0 || it.btns.some(y => y[4]))) || it.text || it.foot ? html`<button type="button" class="btn inTog" data-inopen="${key}" aria-expanded="${String(open)}">${open ? "Less" : "More"}</button>` : ""
      }</div>
      ${it.foot ? html`<p class="sub inFoot inMore">${it.foot}</p>` : ""}</div></div>`;
  };
  const needs = items.filter(x => x.need),
    rest = items.filter(x => !x.need);
  // the GM's column has room for two whole cards only beside the roster: from two, each folds to its title and main button
  const crowded = items.length > 1,
    jiOpen = inOpen.has("__justin");
  box.classList.toggle("compact", crowded);
  box.innerHTML = items.length
    ? html`${needs.length ? html`<h3 class="inGroup">To handle</h3>${needs.map(card)}` : ""}${
        rest.length
          ? html`<h3 class="inGroup">Just in${crowded && needs.length ? html` <button type="button" class="btn inTog" data-inopen="__justin" aria-expanded="${String(jiOpen)}">${jiOpen ? "Hide" : "Show " + rest.length}</button>` : ""}</h3>${
              !crowded || !needs.length || jiOpen ? rest.map(card) : ""
            }`
          : ""
      }`
    : html`<p class="sub">Nothing waiting.<span class="hint"> Hits, new crew and rolls from players' phones show up here.</span></p>`;
}
const inOpen = new Set();
$("#inList").addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.inopen) {
    if (inOpen.has(d.inopen)) inOpen.delete(d.inopen);
    else inOpen.add(d.inopen);
    return renderIncoming();
  }
  if (d.ph) return hitAct(d.id, d.ph);
  if (d.shot) return openShotDlg(d.id);
  if (d.aidc) return aidAct(d.id, d.aidc);
  if (d.rq) return reqAct(d.id, d.rq);
  if (d.spu) return spendAct(d.spu);
  if (d.ow) return oppWinAct(d.id, d.ow);
  if (d.cite) return citeAct(d.id, d.cite);
  if (d.dr) return directAct(d.id, d.dr);
  if (d.lc) return lieCheckAct(d.id, d.lc);
  if (d.srq) return socReqAct(d.id, d.srq);
  if (d.gq) return gearAskAct(d.id, d.gq);
  if (d.cq) return castAskAct(d.id, d.cq);
  if (d.dof) return detOfferAct(d.id, d.dof);
  if (d.dvp === "go") return devResume();
  if (d.dvp === "drop") {
    addLog("Personal logs dropped: " + state.devPending.ids.map(id => (charById(id) || {}).name).filter(Boolean).join(", ") + ".", cur().id);
    state.devPending = null;
    save();
    return renderIncoming();
  }
  if (!d.ib) return;
  const r = inRolls.find(x => x.id === d.id);
  if (d.ib === "keep" && r) r.keep = true;
  else if (d.ib === "gone") inRolls = inRolls.filter(x => x !== r);
  else if (d.ib === "done" || d.ib === "trait") {
    const x = (state.inbox || []).find(y => y.id === d.id);
    if (!x) return;
    if (d.ib === "trait") return compTraitDlg(x);
    state.inbox = state.inbox.filter(y => y !== x);
    save();
  }
  renderIncoming();
});
// the complication becomes a trait in that player's scene
function compTraitDlg(x) {
  const c = state.chars.find(y => y.id === x.charId),
    sc = (c && state.scenes.find(s => s.id === c.sceneId)) || cur();
  openDlg(
    "Add the complication as a trait",
    html`<p class="sub">${x.text}</p><label for="ctName">The problem, as a trait in ${sceneLabel(sc, state.scenes.indexOf(sc))}</label>
      <input id="ctName" type="text" maxlength="60" placeholder="Jammed tricorder" value="${x.name || ""}">${
        x.trauma ? field("ctPot", x.tired ? "Potency added to it" : "Potency added to it: 1 more Stress back each", 0, 0, 9) : ""
      }<div class="trkBtns"><button type="button" class="btn pri" data-ct="add">Add trait</button></div>`
  );
  $("#dlgBody").dataset.ct = x.id;
  setTimeout(() => $("#ctName").focus(), 0);
}
onDlg("ct", () => {
  const v = $("#ctName").value.trim(),
    x = (state.inbox || []).find(y => y.id === $("#dlgBody").dataset.ct);
  if (!v || !x) return $("#ctName").focus();
  const c = state.chars.find(y => y.id === x.charId),
    sc = (c && state.scenes.find(s => s.id === c.sceneId)) || cur();
  // complying with a Trauma (23rd Century Campaign Guide p. 21): each potency added gives 1 more Stress back
  const pot = x.trauma && $("#ctPot") ? clamp(num("ctPot", 0), 0, 3) : 0,
    back = pot && c && !x.tired ? recoverStress(c, pot) : 0;
  sc.traits.push({id: uid(), name: v.slice(0, 60), potency: 1 + pot});
  state.inbox = state.inbox.filter(y => y !== x);
  addLog("Complication for " + (c ? c.name : "a player") + ": " + v.slice(0, 60) + " (trait" + (pot ? ", Potency " + (1 + pot) + (x.tired ? "" : "; " + back + " more Stress back, now " + c.stress + " of " + c.stressMax) : "") + ").", sc.id);
  if (back) renderRoster();
  save();
  closeDlg();
  renderScene();
  renderIncoming();
});
$("#needBtn").onclick = () => {
  // a sheet or rule open in the drawer covers the tray, so it closes first
  if ($("#detail").classList.contains("open")) closeDetail();
  $("#incoming").scrollIntoView({block: "nearest"});
  const first = $("#inList .need button");
  if (first) first.focus();
};
