// ---- The board (redesign step 4, mockups N1 to P4, the owner's OK 12-15)
// The Scene view's middle shows the character the GM is acting for, big, with their buttons (the focus). Tapping a name
// in the scene list puts that character there; after a turn is marked done the focus asks which of the other side's
// characters acts next (Core p. 277). In the other views a tapped name's card pops out beside the list, wide enough for
// its buttons in one row, over the edge of the rules (popPlace). Sheet opens the character's numbers under the buttons.
// Scene admin sits behind the Scene button; notes fill their room and open in full in the action panel.

// the colour of a character's side, as in the scene list: crew lilac, NPCs coral, ships blue
const focusColour = c => (isShip(c) && sideOf(c) === "crew" ? "var(--k-action)" : isCrew(c) ? "var(--k-frame)" : "var(--k-side-gm)");
const canAct = c => !c.defeated && takesTurns(c);
const turnSide = c => (sideOf(c) === "crew" ? "crew" : "npc");
function nextTurnSide() {
  const t = turnOf(cur());
  return t ? (t === "crew" ? "crew" : "npc") : "";
}
// picking who acts: the phones show who it is (server.js). Picking someone from the other side while the offer to keep
// the initiative is open passes the turn.
function focusOn(id) {
  focusId = id;
  const sc = cur(),
    c = state.chars.find(x => x.id === id && x.sceneId === sc.id),
    acts = !!c && canAct(c) && !c.acted;
  if (acts && sc.init && sideOf(c) !== sc.init.side) sc.init = null;
  if ((sc.acting || "") !== (acts ? id : "")) {
    sc.acting = acts ? id : "";
    if (acts) {
      if (nextTurnSide() === turnSide(c)) patience(c); // on their side's turn, it begins (Species p. 103); otherwise with Turn done (play.js)
      if (nextTurnSide() === turnSide(c)) stanceTurn(c, false); // and a Guard from an earlier round ends (Core p. 289)
      if (nextTurnSide() === turnSide(c)) condsTurnStart(c); // and so do the station effects they took (R39; stations.js)
    }
    save();
  }
  renderRoster();
  renderInit();
  const f = $("#focus");
  if (f) f.scrollIntoView({block: "nearest"});
}
// a minor NPC's group shows as one character (Klingon Warrior × 2), as in the list
function focusMates(c, here) {
  return c.kind === "minor" && c.src ? here.filter(x => x.kind === "minor" && x.src === c.src) : [c];
}
function focusHtml(c, here) {
  const mates = focusMates(c, here),
    grp = mates.length > 1,
    ns = nextTurnSide(),
    tside = turnSide(c),
    alive = mates.filter(x => !x.defeated),
    acted = grp ? alive.length && alive.every(x => x.acted) : c.acted,
    state1 = c.defeated && !alive.length ? (isShip(c) ? "Destroyed" : "Defeated") : acted ? "Acted this round" : ns && tside === ns ? (tside === "crew" ? "Players' turn" : "GM's turn") : "",
    name = grp ? c.name.replace(/\s+\d+$/, "") + " × " + mates.length : rankName(c, true),
    body = grp ? groupCards(mates) : isShip(c) ? shipCardHtml(c) : cardHtml(c),
    // Turn done marks the one in focus (the first of a group who hasn't acted) and hands the choice to the other side
    who = grp ? alive.find(x => !x.acted) : c,
    done = who && canAct(who) && !who.acted;
  return html`<div class="fFrame" style="--c:${focusColour(c)}"><h2 class="fHead"><i class="fCap"></i><b>${name}</b><i class="fBar"></i>${state1 ? html`<b class="fState">${state1}</b><i class="fEnd"></i>` : ""}</h2>
    <div class="fBody">${raw(body)}</div>${
      done
        ? html`<button type="button" class="btn turn fDone" data-id="${who.id}">Turn done</button>${gmHelp ? html`<p class="sub fHint">${tside === "crew" ? "Then the GM's turn, unless they keep the initiative for another player: 2 Momentum, or add 2 Threat (Core pp. 260 and 277)." : "Then the players' turn: they choose who acts, unless another NPC keeps the initiative for 2 Threat (Core pp. 260 and 277)."}</p>` : ""}`
        : // already acted (a roll or an attack marks the turn): on to whoever is next
          acted
          ? html`<button type="button" class="btn fDone" data-fx="__next">${ns === "crew" ? "Next: the players' turn" : ns ? "Next: the GM's turn" : "Who's next?"}</button>`
          : ""
    }</div>`;
}
// no one in focus: who acts? The side whose turn it is (Core p. 277), or everyone at the start
function chooserHtml(here) {
  if (!here.length)
    return html`<div class="fFrame" style="--c:var(--k-frame)"><h2 class="fHead"><i class="fCap"></i><b>No one here yet</b><i class="fBar"></i></h2><p class="sub">Add your crew, then the NPCs for this scene.</p><div class="fPicks"><button type="button" class="btn fPick" data-fx="__add">Add a character</button></div></div>`;
  const ns = nextTurnSide(),
    seen = new Set(),
    picks = [];
  for (const c of [...here.filter(isCrew), ...here.filter(x => !isCrew(x) && !isShip(x)), ...here.filter(isShip)]) {
    if (seen.has(c.id)) continue;
    const mates = focusMates(c, here);
    mates.forEach(x => seen.add(x.id));
    const alive = mates.filter(x => !x.defeated);
    if (!alive.length) continue;
    const grp = mates.length > 1,
      ready = alive.filter(x => canAct(x) && !x.acted).length,
      line = grp ? alive.length + " standing, " + (ready ? ready + " ready" : "all acted") : usesStress(c) ? "Stress " + c.stress + " of " + c.stressMax : isShip(c) ? (c.shieldsDown ? "Shields down" : "Shields " + c.shields + " of " + c.shieldsMax) : KIND[c.kind] || "";
    picks.push({c, side: isShip(c) && c.side !== "gm" ? "ship" : turnSide(c), ready: !!ready, turns: alive.some(canAct), name: grp ? c.name.replace(/\s+\d+$/, "") + " × " + mates.length : rankName(c), line});
  }
  const pill = p =>
    html`<button type="button" class="btn fPick ${p.side}${p.turns && !p.ready ? " done" : ""}" data-fx="${p.c.id}"><b>${p.name}</b><small>${p.turns && !p.ready ? "Acted this round" : p.line}</small></button>`;
  const anyReady = picks.some(p => p.turns && p.ready),
    acted = picks.some(p => p.turns && !p.ready);
  // everyone who takes turns has acted: the round is over (Core p. 277)
  if (acted && !anyReady)
    return html`<div class="fFrame" style="--c:var(--k-frame)"><h2 class="fHead"><i class="fCap"></i><b>Round ${String(cur().round)} is over</b><i class="fBar"></i></h2><p class="sub">Everyone has acted. Start the next round, or tap any name in the list to act for them.</p><div class="fPicks"><button type="button" class="btn fPick go" data-fx="__round">Next round</button></div></div>`;
  if (ns && anyReady) {
    const mine = picks.filter(p => p.side === ns),
      ready = mine.filter(p => p.ready),
      others = picks.some(p => p.turns && p.ready && p.side !== ns);
    // the side whose turn it is has no one left: the other side carries on until everyone has acted (Core p. 277)
    const list1 = ready.length ? mine : picks.filter(p => p.turns && p.ready);
    const title = !ready.length ? "Who acts next?" : ns === "crew" ? "Players' turn: who acts?" : "GM's turn: which NPC acts?";
    const sub = !ready.length
      ? "That side has no one left to act: the other side carries on."
      : !others
        ? (ns === "crew" ? "The NPCs have all acted, so the players carry on" : "The players have all acted, so the NPCs carry on") + " until everyone has had a turn (Core p. 277)."
        : ns === "crew"
          ? "The players choose one of their characters who hasn't acted (Core p. 277)."
          : "You choose one NPC who hasn't acted (Core p. 277).";
    return html`<div class="fFrame" style="--c:${ns === "crew" ? "var(--k-frame)" : "var(--k-side-gm)"}"><h2 class="fHead"><i class="fCap"></i><b>${title}</b><i class="fBar"></i><b class="fState">Round ${String(cur().round)}</b><i class="fEnd"></i></h2>
      <p class="sub">${sub} Or tap any name in the list.</p>
      <div class="fPicks">${list1.map(pill)}</div></div>`;
  }
  return html`<div class="fFrame" style="--c:var(--k-frame)"><h2 class="fHead"><i class="fCap"></i><b>Who acts?</b><i class="fBar"></i></h2>
    <p class="sub">Tap a character to act for them. In a fight, choose who goes first: normally a player character (the highest Daring if unclear), or an NPC if the NPCs clearly have the jump. If it's in doubt, spend 1 Threat for an NPC to go first (Core p. 277).</p><div class="fPicks">${picks.map(pill)}</div></div>`;
}
function renderFocus() {
  const f = $("#focus");
  if (!f) return;
  const here = state.chars.filter(c => c.sceneId === cur().id),
    c = here.find(x => x.id === focusId);
  if (!c) focusId = "";
  // the turn offer (Keep the initiative, Pass the turn) is one element: on the board in the Scene view, otherwise back
  // under Next round in In this scene. It leaves the focus before the focus is redrawn.
  // the keyboard stays where it was: on the same button if it is still there, else on the panel's heading (a pick, Turn
  // done, Next); before, it fell to the top of the page every turn (fresh review, 12-16)
  const ae = document.activeElement,
    had = f.contains(ae),
    key = had && ["data-c", "data-fx", "data-init", "data-trp"].find(a => ae.hasAttribute(a)),
    sel = key ? "[" + key + '="' + CSS.escape(ae.getAttribute(key)) + '"]' : "";
  const ir = $("#initRow");
  if (ir && f.contains(ir)) $("#roundRow").after(ir);
  f.classList.toggle("sheet", !!c && sheetOpen.has(c.id));
  f.innerHTML = c ? focusHtml(c, here) : chooserHtml(here);
  compactCard(f);
  if (ir && boardView() === "scene") {
    const fr = f.querySelector(".fFrame"),
      at = fr && (fr.querySelector(".fPicks") || fr.querySelector(".fBody"));
    if (at) at.before(ir);
  }
  // the panel is named by its heading: "Players' turn: who acts?", "Round 2 is over", the character's name
  const hd = f.querySelector(".fHead");
  if (hd) hd.tabIndex = -1;
  f.setAttribute("aria-label", hd ? hd.textContent.replace(/\s+/g, " ").trim() : "Acting");
  if (had && !f.contains(document.activeElement)) {
    const t = (sel && f.querySelector(sel)) || hd;
    if (t) t.focus({preventScroll: true});
  }
  const d = f.querySelector(".fDone"),
    row = f.querySelector(".fBody > .card > .cardBtns");
  if (d && row) row.append(d);
  $("#sceneLow").hidden = !!c && sheetOpen.has(c.id); // the sheet takes the notes' room until Hide sheet
  if (!$("#sceneLow").hidden) noteFit();
}
$("#focus").addEventListener("click", ev => {
  const b = ev.target.closest("[data-fx]");
  if (!b) return;
  if (b.dataset.fx === "__add") return $("#addChar").click();
  if (b.dataset.fx === "__round") return $("#nextRound").click();
  if (b.dataset.fx === "__next") return focusOn("");
  focusOn(b.dataset.fx);
});
// the sheet under a character's buttons: read-only; Full sheet is the drawer with Edit, Duplicate and Remove
function inlineSheet(c) {
  return html`<div class="iSheet">${isCrew(c) ? raw(sheetViewHtml(c, {top: false})) : raw(statBlockHtml(c))}<div class="iFoot">${isCrew(c) && !isShip(c) ? html`<button type="button" class="btn" data-c="gear">Gear</button>` : ""}<button type="button" class="btn" data-c="full">Full sheet</button></div></div>`;
}
// the card that pops out beside the scene list in the other views: under its name, wide enough for its buttons in one
// row, sticking out over the rules; a spacer in the list keeps the rows below it clear
// Stress, Determination and Personal Threat on one line each, with their cells, side by side (the card in the list keeps
// its own layout)
function compactCard(root) {
  root.querySelectorAll(".card").forEach(card => {
    const steps = [...card.children].filter(x => x.classList.contains("stp"));
    if (!steps.length) return;
    const line = document.createElement("div");
    line.className = "stpLine";
    steps[0].before(line);
    for (const s of steps) {
      const segs = s.nextElementSibling && s.nextElementSibling.classList.contains("segs") ? s.nextElementSibling : null;
      if (segs) s.querySelector("span").after(segs);
      line.append(s);
    }
  });
}
function popPlace(card) {
  const p = $("#popCard");
  if (!p) return;
  p.hidden = !card;
  p.innerHTML = card || "";
  compactCard(p);
  // for screen readers: a group named after its character (the name in the list says it controls #popCard)
  p.setAttribute("role", "group");
  p.setAttribute("aria-label", card ? ((p.querySelector(".cardTop .cname") || {}).textContent || "").trim() || "Character" : "Character");
  if (card) requestAnimationFrame(popFit); // again once the fonts have laid it out
  if (card) popFit();
}
function popFit() {
  const p = $("#popCard"),
    row = $("#roster .who.open"),
    sp = $("#roster .popSpace");
  if (!p || p.hidden || !row) return;
  const side = $("#side").getBoundingClientRect(),
    r = row.getBoundingClientRect();
  p.style.right = Math.max(8, innerWidth - side.right) + "px";
  // wide enough for its buttons in one row (a Vulcan's Resist an emotion, a Notable NPC's Adversary), up to the edge of
  // the rail; when even that is too narrow, the buttons wrap onto a second row rather than run off the card
  const maxW = side.right - 170;
  p.classList.remove("wrapBtns");
  p.style.width = maxW + "px";
  // the buttons' own width in one row: first button's left edge to the last one's right edge
  const rowW = b => (b.children.length ? b.lastElementChild.getBoundingClientRect().right - b.firstElementChild.getBoundingClientRect().left : 0),
    need = Math.ceil(Math.max(0, ...[...p.querySelectorAll(".cardBtns")].map(rowW))) + (p.offsetWidth - p.clientWidth) + 24;
  p.style.width = Math.min(maxW, Math.max(640, need)) + "px";
  p.classList.toggle("wrapBtns", need > maxW);
  p.style.maxHeight = "none";
  // under its name; where there's more room above the name, above it instead (its name stays in sight, to fold it again),
  // scrolling inside if it's taller than the room
  // it stops above the frame's bottom bar (the save note shows there), as Piper chose 12-16
  const fb = $("#frameBot"),
    fbr = fb && fb.getBoundingClientRect(),
    floor = fbr && fbr.height ? Math.min(innerHeight - 14, fbr.top - 6) : innerHeight - 14;
  const h = p.offsetHeight,
    below = floor - (r.bottom + 4),
    above = r.top - 4 - side.top,
    under = h <= below || below >= above;
  const top = under ? r.bottom + 4 : Math.max(side.top, r.top - 4 - h);
  p.style.top = top + "px";
  p.style.maxHeight = (under ? below : r.top - 4 - top) + "px";
  if (sp) sp.style.height = under ? p.offsetHeight + 8 + "px" : "0px";
}
$("#roster").addEventListener("scroll", () => requestAnimationFrame(popFit), {passive: true});
addEventListener("resize", () => requestAnimationFrame(popFit));
// the Scene button: other scenes, prepared scenes, tracks and the Directives
function sceneMenu(open) {
  const m = $("#sceneMenu"),
    on = open === undefined ? m.hidden : open;
  m.hidden = !on;
  $("#sceneMenuBtn").setAttribute("aria-expanded", String(on));
}
$("#sceneMenuBtn").addEventListener("click", () => sceneMenu());
// a tap anywhere else closes it
document.addEventListener("pointerdown", ev => {
  if (!$("#sceneMenu").hidden && !ev.target.closest("#sceneMenu, #sceneMenuBtn, #dlg")) sceneMenu(false);
});
$("#sceneMenu").addEventListener("click", ev => {
  if (ev.target.closest("#sceneActs .btn:not(#delScene), #addTrack, #groupStress")) sceneMenu(false); // Remove scene asks for a second tap
});
document.addEventListener("keydown", ev => {
  if (ev.key !== "Escape" || $("#dlg").open) return;
  if (!$("#sceneMenu").hidden) sceneMenu(false);
  else if (!$("#popCard").hidden) {
    // Escape folds the popped-out card, and the keyboard goes back to its name in the list
    const id = openCard;
    openCard = "";
    renderRoster();
    const r = id && document.querySelector('#roster [data-x="' + CSS.escape(id) + '"]');
    if (r) r.focus({preventScroll: true});
  }
});
// a trait: its Potency, or remove it
function traitDlg(id) {
  const t = cur().traits.find(x => x.id === id);
  if (!t) return;
  dlg.trait = id;
  openDlg(
    "Trait: " + t.name,
    html`<div class="trkBtns traitPot"><button type="button" class="btn" data-trp="-" aria-label="Lower the Potency"${t.potency <= 1 ? raw(" disabled") : ""}>−</button><b class="tpotN" aria-live="polite">Potency ${String(t.potency)}</b><button type="button" class="btn" data-trp="+" aria-label="Raise the Potency">+</button></div>
      <p class="sub">Potency is how many copies of the trait it counts as.</p>${grankHere().map(
        c => html`<button type="button" class="btn hAct" data-trp="g" data-id="${c.id}"><b>${AW.grankite} (${c.name})</b><small>They created this trait for a strategy or tactic: 1 more Potency. Once a mission.</small></button>`
      )}<div class="trkBtns"><button type="button" class="btn" data-trp="x">Remove the trait</button></div>`
  );
  $("#dlgCancel").textContent = "Done";
}
function grankHere() {
  return state.chars.filter(c => c.sceneId === cur().id && !c.defeated && awLeft(c, AW.grankite) > 0);
}
onDlg("trp", el => {
  const t = cur().traits.find(x => x.id === dlg.trait);
  if (!t) return closeDlg();
  const a = el.dataset.trp;
  // Potency stops at 1: removing the trait is its own button (− at 1 removed it without asking, review 12-16)
  if (a === "-" && t.potency <= 1) return;
  if (a === "x") {
    cur().traits = cur().traits.filter(x => x !== t);
    save();
    renderScene();
    return closeDlg();
  }
  if (a === "g") {
    const c = charById(el.dataset.id);
    if (!awLeft(c, AW.grankite)) return;
    awMark(c, AW.grankite, 1);
    addLog(c.name + "'s " + AW.grankite + ": " + t.name + " is Potency " + (t.potency + 1) + ", used this mission (Core p. 173).", cur().id);
  }
  t.potency += a === "-" ? -1 : 1;
  save();
  renderScene();
  $("#dlgBody .tpotN").textContent = "Potency " + t.potency;
  if (a === "g") el.hidden = true;
  $('#dlgBody [data-trp="-"]').disabled = t.potency <= 1;
});
// the scene's notes in full, in the action panel; the board's box and the Notes view stay in step
function notesDlg() {
  panelPart("notes");
  openDlg(
    "Notes: " + sceneLabel(cur(), state.active),
    html`<label class="sr" for="noteBig">Notes for this scene</label><textarea id="noteBig" class="noteBig" placeholder="Clues, names, what happened here">${cur().notes || ""}</textarea>
      <p class="sub"><button type="button" class="lnk" data-nt="all">All notes</button>: every scene and the whole campaign.</p>`,
    "",
    null,
    () => {
      const v = $("#noteBig").value;
      if (v === (cur().notes || "")) return;
      cur().notes = v;
      $("#noteScene").value = v;
      $("#noteScene2").value = v;
      save();
      noteFit();
    }
  );
  $("#dlgCancel").textContent = "Close";
  $("#noteBig").focus();
}
$("#notesOpen").addEventListener("click", () => notesDlg());
onDlg("nt", () => {
  closeDlg();
  setView("notes");
  renderNotes();
});

// In this scene answers the panel (kit README, "The board and the panel"): while an attack is set up, the attacker's row
// says Acting and the target's says Target; while a roll is set up, the roller's says Rolling (review 12-16)
function rowMarks() {
  const m = {};
  if ($("#dlg").open && $("#kA") && $("#kT")) (m[$("#kA").value] = "acting"), (m[$("#kT").value] = dlg.atkOid ? "phone" : "target");
  else if ($("#dlg").open && $("#rWho") && $("#rForm") && !(roll && roll.applied)) m[$("#rWho").value] = "rolling";
  // a roll or a hit waiting on a player's phone (push.js askSave): the row says On phone (step 5, 12-16)
  for (const a of state.asks || []) if (!m[a.charId] && (a.kind === "call" || a.kind === "hit")) m[a.charId] = "phone";
  document.querySelectorAll("#roster .who").forEach(r => {
    const k = m[r.dataset.row] || "";
    if ((r.dataset.mark || "") !== k) r.dataset.mark = k;
  });
}
$("#dlg").addEventListener("close", rowMarks);
// the rule drawer opens beside In this scene, not over it, when there's room (review 12-16, step 5). With the book's
// page open beside it, or on a narrow screen, it keeps its old place on the right.
function placeDetail() {
  const d = $("#detail"),
    s = $("#side"),
    pdf = $("#pdfPane");
  if (!d) return;
  d.style.right = d.style.width = "";
  if (!d.classList.contains("open") || !s || !s.offsetParent || innerWidth <= 1100 || (pdf && getComputedStyle(pdf).display !== "none")) return;
  const r = s.getBoundingClientRect(),
    room = r.left - 12 - 180;
  if (room < 420) return;
  d.style.right = innerWidth - r.left + 12 + "px";
  d.style.width = Math.min(560, room) + "px";
}
if ($("#detail")) new MutationObserver(placeDetail).observe($("#detail"), {attributes: true, attributeFilter: ["class"]});
if ($("#pdfPane")) new MutationObserver(placeDetail).observe($("#pdfPane"), {attributes: true, attributeFilter: ["class", "style", "hidden"]});
addEventListener("resize", placeDetail);
