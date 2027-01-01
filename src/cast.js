// ---- the cast tracker (docs/plan/cast-tracker.md; mockup canvas row U). Two campaign-long lists, opened from the NPCs view:
// the supporting cast (Core pp. 144 to 146), which the players browse on their phones and ask to play from, and Recurring
// NPCs, the GM's alone. Both are the characters themselves (state.chars); between scenes they wait at OFF_STAGE, in no scene.
//   a supporting character: introM, the mission they were last introduced in; missions, those they were in ({n, t}); playedBy,
//   the player character whose player has them now; impDue, an improvement their player still has to choose; dead: the
//   mission they died in; castNote, the GM's note
//   a kept NPC: kept {feel, stand, notes} and missions
// The table server never sends castNote, kept or missions of an NPC to a phone (local/server.js; tools/privacy_test.py).
const OFF_STAGE = "off";
const offStage = c => !!c && c.sceneId === OFF_STAGE;
const missionNow = () => state.missionNo || 1;
const isSup = c => !!c && c.kind === "support" && !c.practice;
const keepable = c => !!c && !isCrew(c) && !isShip(c) && !c.practice;
// introduced this mission: they count against Crew Support once (Core p. 146)
const onMission = c => isSup(c) && !c.dead && (c.introM == null || c.introM === missionNow());
// a mission in their list: this one goes by the title the GM gave it, unless that is still the last mission's
function missionName(m) {
  if (m.t) return m.t;
  if (m.n === missionNow() && state.missionTitle) return state.missionTitle;
  return "Mission " + m.n;
}
function castSeen(c) {
  const n = missionNow();
  if (!list(c.missions).some(m => m.n === n)) c.missions = list(c.missions).concat({n, t: ""}).slice(-60);
}
function castIn(c) {
  c.introM = missionNow();
  castSeen(c);
}
const missionsText = c => {
  const m = list(c.missions),
    now = (onMission(c) || (c.kept && !offStage(c))) && !m.some(x => x.n === missionNow()) ? [{n: missionNow(), t: ""}] : [];
  return m.concat(now).map(missionName).join(", ") || "None yet";
};
// the end of a mission (roster.js): everyone who was in it keeps its title. Crew Support is per adventure (Core p. 146), so it
// starts again; leave: the supporting cast goes back to the list, but for those who need no Crew Support
function castMissionEnd(leave) {
  const n = missionNow();
  state.chars.forEach(c => {
    if (onMission(c)) castIn(c);
    if (c.kept && !offStage(c)) castSeen(c);
    list(c.missions).concat(c.dead || []).forEach(m => m.n === n && !m.t && (m.t = state.missionTitle || ""));
  });
  crewSupport().used = 0;
  crewSupport().deptUsed = {};
  state.castAsks = [];
  if (leave) state.chars.filter(c => isSup(c) && !offStage(c) && !c.partnerOf && !noImprove(c)).forEach(castOff);
}
// a new adventure without End mission (support.js, the New mission sheet): nobody has been introduced yet
function castNewAdventure() {
  crewSupport().used = 0;
  crewSupport().deptUsed = {};
  state.chars.filter(onMission).forEach(c => (c.introM = missionNow() - 1));
}
// out of the scene and back to the list
function castOff(c) {
  c.sceneId = OFF_STAGE;
  c.acted = false;
  c.playedBy = "";
}
// ---- Crew Support: can they be introduced now? The department's own pool goes first (support.js csSpend)
function castCost(c) {
  if (onMission(c)) return {cost: 0, ok: true, why: ""};
  const cost = backCost(c),
    own = cost ? Math.min(cost, csDeptLeft(supDept(c))) : 0;
  // Ship's Doctor (Core p. 137): no Crew Support for medical supporting characters
  if (cost && supDept(c) === "medicine" && state.chars.some(x => x.kind === "pc" && hasRole(x, "doctor"))) return {cost, ok: false, why: "The crew has a Ship's Doctor"};
  if (csLimit() && crewSupport().used + cost - own > csLimit()) return {cost, ok: false, why: "Not enough Crew Support"};
  return {cost, ok: true, why: ""};
}
const csLeft = () => (csLimit() ? Math.max(0, csLimit() - crewSupport().used) : null);
// what the phones get, worked out here because the Crew Support rules are; sent with each save (boot.js), never kept
function castPublic() {
  return {
    left: csLeft(),
    rows: state.chars
      .filter(c => isSup(c) && !c.dead)
      .map(c => {
        const k = castCost(c),
          by = c.playedBy ? charById(c.playedBy) : null,
          last = list(c.missions).filter(m => m.n !== missionNow()).pop();
        return {
          id: c.id, name: rankName(c), sp: speciesName(c), job: list(c.traits).filter(t => t !== speciesName(c))[0] || "", on: onMission(c), cost: k.cost, ok: k.ok, why: k.why,
          by: by ? by.name : "", byId: c.playedBy || "", out: !!c.defeated, last: last ? missionName(last) : "", back: !onMission(c) && canImprove(c),
          at: c.attributes, dp: c.departments, foc: list(c.focuses), val: list(c.values), tal: list(c.special).filter(x => x.name).map(x => Object.assign({name: x.name}, abFields(abilityOf(x, c)))), stress: c.stressMax || 0
        };
      })
  };
}
// ---- a player asks to play one (from the phone, playercast.js): the GM answers in Incoming
const castHome = c => (c.kind === "pc" ? c : c.playedBy ? charById(c.playedBy) : null);
function castAskFromPhone(c, a) {
  const s = charById(String(a.id || "")),
    home = c && castHome(c);
  if (!home || !isSup(s) || s.dead) return;
  if (s.playedBy && s.playedBy !== home.id) return notifyChar(c, s.name + " is already being played.");
  state.castAsks = list(state.castAsks)
    .filter(x => x.who !== home.id)
    .concat({id: uid(), who: home.id, from: c.id, sup: s.id})
    .slice(-8);
  save();
  renderIncoming();
}
function castAskItems() {
  return list(state.castAsks)
    .map(x => {
      const p = charById(x.who),
        s = charById(x.sup);
      return p && s && !s.dead
        ? {type: "Cast", need: true, id: x.id, title: p.name + "'s player asks to play " + rankName(s), text: "", btns: [["Open it", "cq", "go", x.id, 1], ["Decline", "cq", "no", x.id]]}
        : null;
    })
    .filter(Boolean);
}
function castAskAct(id, v) {
  const x = list(state.castAsks).find(y => y.id === id);
  if (!x) return;
  const s = charById(x.sup),
    p = charById(x.who);
  if (v === "go" && s && p) return castAskDlg(x);
  state.castAsks = state.castAsks.filter(y => y !== x);
  if (s && p) {
    notifyChar(charById(x.from), "Your GM declined " + rankName(s) + " for this scene.");
    addLog(p.name + "'s player asked to play " + rankName(s) + ": declined.", cur().id);
  }
  save();
  renderIncoming();
}
const sceneWord = c => (offStage(c) ? "Not in a scene" : ((i, sc) => (sc ? sceneLabel(sc, i) : "Not in a scene"))(state.scenes.findIndex(q => q.id === c.sceneId), state.scenes.find(q => q.id === c.sceneId)));
function castAskDlg(x) {
  const s = charById(x.sup),
    p = charById(x.who),
    k = castCost(s),
    left = csLeft(),
    row = (cap, big, txt) => html`<div class="castRow"><b>${cap}</b><span>${big}</span><small>${txt}</small></div>`;
  openDlg(
    "Play " + rankName(s) + "?",
    html`<div class="castRows">${row("Asked by", p.name + "'s player", "For " + sceneLabel(cur(), state.active) + ".")}${row(p.name, sceneWord(p), p.sceneId === cur().id ? "In this scene too." : "")}${s.playedBy ? "" : row(s.name, sceneWord(s), s.defeated ? "Defeated." : "")}${
      !onMission(s) && canImprove(s) ? row("Returning", "1 improvement", p.name + "'s player chooses it on their phone." + (atdDue() ? " Advanced Team Dynamics: one more, free." : "")) : ""
    }${k.cost && left != null ? row("Crew Support", left + " \u2192 " + (left - k.cost + Math.min(k.cost, csDeptLeft(supDept(s)))), "") : ""}</div>${k.ok ? "" : html`<p class="alert">${k.why}.</p>`}
      ${!onMission(s) && canImprove(s) && abundant() ? html`<label class="chk"><input id="caAP" type="checkbox"> Abundant Personnel: 1 more Crew Support for one more improvement</label>` : ""}
      <p class="cite">Rules: Core pp. 144, 146.</p>
      <div class="trkBtns k-foot castF"><button type="button" class="btn" data-castq="no">Decline</button><button type="button" class="btn pri" data-castq="ok">${k.cost ? "Approve: " + k.cost + " Crew Support" : "Approve"}</button></div>`
  );
  $("#dlgCancel").textContent = "Close";
  dlg.castAsk = x.id;
}
onDlg("castq", b => {
  const x = list(state.castAsks).find(y => y.id === dlg.castAsk),
    ok = b.dataset.castq === "ok",
    ap = !!($("#caAP") && $("#caAP").checked);
  closeDlg();
  if (!x) return;
  if (!ok) return castAskAct(x.id, "no");
  state.castAsks = state.castAsks.filter(y => y !== x);
  castPlay(charById(x.sup), charById(x.who), {ap});
  renderIncoming();
});
// p's player plays s in this scene: whoever they had before is uncontrolled again (Core p. 145)
function castPlay(s, p, o) {
  if (!s || !p) return;
  const k = castCost(s),
    fresh = !onMission(s);
  let how = "";
  if (fresh) {
    const ap = !!(o && o.ap) && abundant() && canImprove(s) ? 1 : 0; // Abundant Personnel: 1 more Crew Support, one more improvement (p. 196)
    if (canImprove(s)) s.impDue = 1 + ap + (atdDue() ? 1 : 0);
    if (k.cost + ap) how = " " + csLogText(supDept(s), csSpend(supDept(s), k.cost + ap));
    s.defeated = false;
    castIn(s);
    supDetNew(s);
  }
  state.chars.filter(x => x !== s && x.playedBy === p.id).forEach(castRelease);
  s.sceneId = cur().id;
  s.playedBy = p.id;
  s.unctl = false;
  addLog(p.name + "'s player plays " + rankName(s) + " in this scene." + how, s.sceneId);
  save();
  renderRoster();
  renderScene();
}
function castRelease(s) {
  s.playedBy = "";
  s.unctl = true;
}
// the phone's "Back to my character"
function castBack(c) {
  if (!isSup(c) || !c.playedBy) return;
  const p = charById(c.playedBy);
  castRelease(c);
  addLog((p ? p.name + "'s player goes back to " + p.name + ". " : "") + rankName(c) + " is uncontrolled.", c.sceneId);
}
// one taken: more can be due (Abundant Personnel, Advanced Team Dynamics)
function impTaken(c) {
  if (+c.impDue > 1 && canImprove(c)) c.impDue = +c.impDue - 1;
  else delete c.impDue;
}
// the improvement chosen on the phone: only one that is due, and only a talent whose requirement they meet
function castImprove(c, a) {
  if (!isSup(c) || !c.impDue) return;
  const w = String(a.w || ""),
    v = String(a.v || "");
  if (!IMP[w]) return;
  if (w === "talent" && !talReqOf(c, v).ok) return notifyChar(c, c.name + " doesn't meet that talent's requirement.");
  const r = improve(c, w, v);
  if (!r.ok) return notifyChar(c, r.why);
  impTaken(c);
  addLog(rankName(c) + " gets a new " + r.what + " (" + FREE_LOG.due + ").", c.sceneId);
}

// ---- the two lists on the GM's screen (mockup U6 and U7): names on the left, one record open
const castList = kind => state.chars.filter(c => (kind === "npc" ? keepable(c) && c.kept : isSup(c)));
function castDlg(kind, id) {
  const all = castList(kind),
    sel = all.find(c => c.id === id) || (kind === "npc" ? all[0] : all.find(c => !c.dead) || all[0]);
  openDlg(kind === "npc" ? "Recurring NPCs (private)" : "Supporting cast", kind === "npc" ? npcCastHtml(all, sel) : supCastHtml(all, sel), null, null, castInput);
  $("#dlgCancel").textContent = "Close";
  dlg.cast = {kind, id: sel ? sel.id : ""};
}
const castTile = (c, sub, sel, dead) => html`<button type="button" class="castT${c === sel ? " on" : ""}${dead ? " dead" : ""}" data-castpick="${c.id}" aria-pressed="${String(c === sel)}"><b>${rankName(c)}</b><small>${sub}</small></button>`;
const castNoteHtml = (label, f, v) => html`<label for="cast-${f}">${label}</label><textarea id="cast-${f}" data-castf="${f}" rows="2" maxlength="2000">${v || ""}</textarea>`;
const castText = (label, v) => html`<p class="castCap">${label}</p><p>${v}</p>`;
const castFoot = b => html`<div class="trkBtns k-foot castF">${b}</div>`;
function supCastHtml(all, sel) {
  const alive = all.filter(c => !c.dead),
    on = alive.filter(onMission),
    free = alive.filter(c => !onMission(c) && castCost(c).ok),
    full = alive.filter(c => !onMission(c) && !castCost(c).ok),
    dead = all.filter(c => c.dead),
    line = c => [speciesName(c), onMission(c) ? (c.playedBy && charById(c.playedBy) ? "played by " + charById(c.playedBy).name + "'s player" : bestDepts(c.departments)) : castCost(c).cost > 1 ? "uses " + castCost(c).cost + " Crew Support" : castCost(c).why ? castCost(c).why.toLowerCase() : bestDepts(c.departments)].filter(Boolean).join(", "),
    grp = (cap, l, f, d) => (l.length ? html`<h3>${cap}</h3>${l.map(c => castTile(c, f(c), sel, d))}` : ""),
    left = csLeft();
  const nw = html`<button type="button" class="btn" data-castdo="new">New character</button>`;
  if (!sel) return html`<div class="empty">No supporting characters yet.</div>${castFoot(nw)}`;
  const here = sel.sceneId === cur().id,
    k = castCost(sel),
    got = Object.entries(sel.improved || {}).filter(([w, n]) => n && IMP[w]),
    names = {value: ["value", "values"], attr: ["attribute +1", "attribute +1"], dept: ["department +1", "department +1"], focus: ["focus", "focuses"], talent: ["talent", "talents"]},
    imp = got.map(([w, n]) => (w === "attr" || w === "dept" ? names[w][0] : n + " " + names[w][n > 1 ? 1 : 0])).join(", ") || "None";
  return html`<div class="cast"><div class="castL">${grp("On this mission", on, line)}${grp("Available" + (left != null ? ": " + left + " Crew Support left" : ""), free, line)}${grp("Unavailable", full, line)}${grp("Dead (hidden from players)", dead, c => "In " + missionName(c.dead), true)}</div>
    <div class="castR">${castText("Missions", missionsText(sel))}${castText("Improvements so far", imp + "." + (sel.dead || !canImprove(sel) ? "" : sel.impDue ? " One to choose now." : onMission(sel) ? "" : " One due on joining this mission."))}${castText("Best at", bestDepts(sel.departments) + "." + (list(sel.focuses).length ? " " + list(sel.focuses).join(", ") + "." : ""))}${castNoteHtml("Private notes", "castNote", sel.castNote)}
      <div class="castB"><button type="button" class="btn" data-castdo="sheet">Open sheet</button>${sel.impDue && !sel.dead ? html`<button type="button" class="btn" data-castdo="improve">Improve</button>` : ""}<button type="button" class="btn" data-castdo="dead">${sel.dead ? "Not dead" : "Mark as dead"}</button></div></div></div>
    ${castFoot(html`${nw}${sel.dead ? "" : here ? html`<button type="button" class="btn pri" data-castdo="out">Take out of this scene</button>` : html`<button type="button" class="btn pri" data-castdo="in">Bring in${k.cost ? ": " + k.cost + " Crew Support" : ""}</button>`}`)}`;
}
function npcCastHtml(all, sel) {
  if (!sel) return html`<div class="empty">No recurring NPCs yet. Tap Keep on an NPC's card.</div>`;
  const here = sel.sceneId === cur().id,
    K = sel.kept,
    n = c => list(c.missions).length;
  return html`<div class="cast"><div class="castL">${all.map(c => castTile(c, [speciesName(c) || KIND[c.kind], n(c) + (n(c) === 1 ? " mission" : " missions")].join(", "), sel))}</div>
    <div class="castR">${castText("Missions", missionsText(sel))}${castNoteHtml("How they feel about the crew", "feel", K.feel)}${castNoteHtml("Where things stand", "stand", K.stand)}${castNoteHtml("Private notes", "notes", K.notes)}
      <div class="castB"><button type="button" class="btn" data-castdo="sheet">Open sheet</button><button type="button" class="btn" data-castdo="drop">Take off the list</button></div></div></div>
    ${castFoot(here ? html`<button type="button" class="btn pri" data-castdo="out">Take out of this scene</button>` : html`<button type="button" class="btn pri" data-castdo="in">Put in this scene</button>`)}`;
}
function castInput(ev) {
  const t = ev && ev.target,
    c = dlg.cast && charById(dlg.cast.id),
    f = t && t.dataset ? t.dataset.castf : "";
  if (!f || !c) return;
  if (f === "castNote") c.castNote = t.value;
  else if (c.kept) c.kept[f] = t.value;
  save(true); // no undo step for every letter
}
onDlg("castpick", b => dlg.cast && castDlg(dlg.cast.kind, b.dataset.castpick));
onDlg("castdo", b => {
  const o = dlg.cast,
    a = b.dataset.castdo,
    c = o && charById(o.id);
  if (a === "new") return supDlg();
  if (!c) return;
  const again = () => {
    save();
    renderRoster();
    renderScene();
    castDlg(o.kind, c.id);
  };
  if (a === "sheet") return openSheet(c);
  if (a === "improve") return backDlg(c, ["due"]);
  if (a === "out") {
    addLog(rankName(c) + " leaves the scene.", c.sceneId, "", {gm: !!c.hidden});
    castOff(c);
    return again();
  }
  if (a === "dead") {
    if (c.dead) {
      c.dead = null;
      return again();
    }
    castSeen(c);
    addLog(rankName(c) + " has died.", offStage(c) ? cur().id : c.sceneId);
    c.dead = {n: missionNow(), t: ""};
    castOff(c);
    return again();
  }
  if (a === "drop") {
    // tapped twice: the notes go with it
    if (!b.dataset.sure) {
      b.dataset.sure = "1";
      b.textContent = "Tap again to take off the list";
      return;
    }
    c.kept = null;
    if (offStage(c)) state.chars = state.chars.filter(x => x !== c);
    save();
    renderRoster();
    return castDlg("npc");
  }
  if (a === "in") {
    if (o.kind === "sup" && !onMission(c)) return backDlg(c); // Crew Support and the improvement (support.js)
    c.sceneId = cur().id;
    c.acted = false;
    if (o.kind === "npc") {
      c.defeated = false;
      castSeen(c);
    }
    addLog(rankName(c) + " joins the scene.", c.sceneId, "", {gm: !!c.hidden});
    return again();
  }
});
// Keep on an NPC's card: on the list from now on; Kept opens their record
function castKeep(c) {
  if (!keepable(c)) return;
  if (c.kept) return castDlg("npc", c.id);
  c.kept = {feel: "", stand: "", notes: ""};
  castSeen(c);
  save();
  renderRoster();
}
