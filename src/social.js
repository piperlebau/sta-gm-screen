// ---- Social request mode (council M7; mockup row Q, approved 12-17; Core pp. 251, 256, 277 to 283). One panel in the
// social colour: who's asked and what for, the social tools in play, the asker's roll, the resister's roll, the outcome.
// - The asker rolls first; their successes, +1 per lie believed and per piece of evidence accepted (fixed, her ruling
//   12-17), and each intimidation or offer trait the GM marks as helping (+1) or against (-1) the asker (p. 251), set the
//   Difficulty to resist. No attribute + department is ever preset (p. 280).
// - The resister rolls second; a tie resists (p. 256). If they resist, the request does nothing more (p. 280),
//   and they gain 1 Momentum per success over the Difficulty (p. 257; ruling R114). If they
//   fall short, the asker's side gains 1 Momentum per success short (p. 256); an NPC side's goes into Threat (p. 325).
// - Lost: comply, or refuse. A player character takes Stress equal to the cost (the asker's successes, +1 per lie and
//   evidence, +1 per 2 Momentum the asker's side spends; p. 280); overflowing fills the track with a complication; a
//   Fatigued one can only comply (pp. 277, 278). NPCs have no Stress: a Notable spends that much Threat once a scene, a
//   Major as often as Threat allows, a Minor can't refuse (p. 278).
// - A refused request can't be made again unless it, or the situation, changes (pp. 279, 283): a warning.
// - Buttons and labels never carry a name (DESIGN.md "Words about characters"): names are in titles and sentences.
// The scene keeps the tools in play (sc.social: {id, tgt, k: lie|evidence|intim|offer, name, eff, cost, by}) and the
// refused requests (sc.refused: {tgt, text, sig}). The panel's state is dlg.so.
const SO_KIND = {lie: "Lie", evidence: "Evidence", intim: "Intimidated", offer: "Offer"};
const soTools = (sc, tgt) => list(sc.social).filter(t => t.tgt === tgt);
// what the tools add: fixed for lies and evidence (to the Difficulty and the cost), the GM's call for the traits
const manipulates = c => list(c && c.special).some(x => /^\s*manipulative\b/i.test(String((x && x.name) || "")) && !/dice pool/i.test(String((x && x.text) || "")));
function soAdds(sc, tgt) {
  const ts = soTools(sc, tgt),
    fixed = ts.filter(t => t.k === "lie" || t.k === "evidence").length,
    traits = ts.filter(t => t.k === "intim" || t.k === "offer").reduce((n, t) => n + (+t.eff || 0), 0),
    // Manipulative (Species p. 113): deception or intimidation by its holder adds 1 to the cost of refusing (not the Difficulty).
    // Taris's printed rule of the same name only re-rolls her dice (Core p. 362; stat blocks as printed, R94)
    manip = ts.some(t => (t.k === "lie" || t.k === "intim") && manipulates(charById(t.by))) ? 1 : 0;
  return {fixed: fixed + manip, manip, traits, diff: fixed + traits, lies: ts.filter(t => t.k === "lie").length, ev: ts.filter(t => t.k === "evidence").length};
}
const soSig = (sc, tgt) => soTools(sc, tgt).map(t => t.id + ":" + (t.eff || 0)).sort().join(",");
const soRefusedBefore = (sc, tgt, text) => list(sc.refused).some(r => r.tgt === tgt && r.text === String(text).trim().toLowerCase() && r.sig === soSig(sc, tgt));
// a quick roll: dice against attribute + department, a focus doubling 1 to the department (p. 257), or to twice it with the
// holder's Dedicated Focus (p. 163; ded)
// range: the complication range, 1 wider for each lie of theirs that is believed (p. 281); a secret one is, until it is
// seen through, as it is for the cost (R07)
const soRange = (sc, c) => clamp(1 + list(sc && sc.social).filter(t => t.k === "lie" && t.by === (c && c.id)).length, 1, 5);
function soDice(c, a, d, focus, n, ded, range) {
  const t = ((c && c.attributes) || {})[a] || 0,
    dv = ((c && c.departments) || {})[d] || 0,
    dice = Array.from({length: 2 + clamp(n || 0, 0, 3)}, d20);
  return {dice, succ: dice.reduce((s, v) => s + scoreDie(v, t + dv, focus && ded ? dv * 2 : dv, !!focus), 0) + extraOf(c, a), comps: dice.filter(v => v >= 21 - (range || 1)).length, target: t + dv};
}
// the number the one asked must reach: the asker's successes (soLand takes 1 off for a Fatigued asker, p. 256) and the
// tools, +1 if the one asked is Fatigued (Core pp. 256, 258, 278)
// and within Reach of an enemy, +1 (p. 286)
const soFat = c => (c && isFatigued(c) ? 1 : 0) + (c ? reachDiff(c, false) : 0);
const soDiff = (g, sc) => Math.max(0, g.aSucc + soAdds(sc, g.tgt).diff) + soFat(g.tgt ? charById(g.tgt) : null);
// an allied NPC is on the crew's side: group Momentum, and it adds Threat as a player would (p. 347)
const soSide = c => (crewSide(c) ? "crew" : "gm");
// the Momentum a side gains: the crew's pool (up to 6), or Threat for an NPC side (p. 325)
function soGain(side, n) {
  if (n <= 0) return "";
  if (side === "crew") {
    const put = clamp(n, 0, 6 - state.momentum);
    state.momentum += put;
    return "+" + put + " Momentum" + (put < n ? " (the pool is full at 6)" : "");
  }
  state.threat += n;
  return "+" + n + " Threat";
}

function socialDlg(c, tgt) {
  const sc = cur();
  dlg.so = {id: c.id, tgt: tgt || "", text: "", step: "set", aA: "", aD: "", aFocus: false, aBuy: 0, aSucc: null, aHow: "", rA: "", rD: "", rFocus: false, rBuy: 0, rSucc: null, rHow: "", mom: 0, pick: "", tool: null};
  sc.social = list(sc.social);
  sc.refused = list(sc.refused);
  soDraw();
}
// the characters who can be asked: everyone else in the scene, not ships, not defeated
const soWho = c => state.chars.filter(x => x.sceneId === c.sceneId && x !== c && !isShip(x) && !x.defeated);
function soKindWord(x) {
  return isCrew(x) ? (x.kind === "support" ? "Supporting" : "Player character") : x.kind === "major" ? "Major" : x.kind === "notable" ? "Notable" : "Minor";
}
function soToolRow(t) {
  const fixed = t.k === "lie" || t.k === "evidence";
  return html`<div class="soTool"><span class="soKind">${SO_KIND[t.k]}</span><b class="soName">${t.name}</b><small class="soNote">${
    t.k === "lie" ? (t.secret ? "Secret: believed until they ask. +1 to refuse too" : "Believed. +1 to refuse too") : t.k === "evidence" ? "Accepted. +1 to refuse too" : t.k === "offer" && t.cost ? "Costs: " + t.cost : ""
  }</small>${
    fixed
      ? html`<span class="soPlus">+1</span>`
      : html`<span class="soEff" role="group" aria-label="What it does to the request">${[
          [1, "Helps the asker +1"],
          [-1, "Against the asker −1"],
          [0, "No effect"]
        ].map(([v, l]) => html`<button type="button" class="btn${(+t.eff || 0) === v ? " on" : ""}" aria-pressed="${String((+t.eff || 0) === v)}" data-so="eff" data-soid="${t.id}" data-sov="${String(v)}">${l}</button>`)}</span>`
  }<button type="button" class="btn soX" data-so="rm" data-soid="${t.id}" aria-label="Remove ${SO_KIND[t.k]}: ${t.name}">×</button></div>`;
}
// a roll block: attribute and department tiles (none preset), focus, bought dice, then roll here / typed / their phone
function soRollHtml(who, p, canPhone) {
  const g = dlg.so,
    rate = (w, k) => (who && who[w] && who[w][k] != null ? " " + who[w][k] : "");
  return html`${eRow(
    "Attribute",
    html`<select id="${p}A" aria-label="Attribute" data-tile-max="8"><option value="" disabled${g[p + "A"] ? "" : " selected"} hidden>Pick an attribute</option>${ATTR.map(a => html`<option value="${a}"${g[p + "A"] === a ? " selected" : ""}>${cap(a)}${rate("attributes", a)}</option>`)}</select>`
  )}${eRow(
    "Department",
    html`<select id="${p}D" aria-label="Department" data-tile-max="8"><option value="" disabled${g[p + "D"] ? "" : " selected"} hidden>Pick a department</option>${DEPT.map(d => html`<option value="${d}"${g[p + "D"] === d ? " selected" : ""}>${cap(d)}${rate("departments", d)}</option>`)}</select>`
  )}${eRow("Focus", html`<label class="chk eAuto"><input id="${p}F" type="checkbox"${g[p + "Focus"] ? " checked" : ""}> A focus fits: dice at or under the department count double</label>${hasTalent(who, "Dedicated Focus") ? html`<label class="chk eAuto"><input id="${p}FD" type="checkbox"${g[p + "Ded"] ? " checked" : ""}> It is their Dedicated Focus: up to twice the department (p. 163)</label>` : ""}`)}${eRow(
    "Bought dice",
    eNum(p + "B", "Bought dice", g[p + "Buy"] || 0, 0, 3)
  )}<p class="eWhy">${soSide(who) === "crew" ? "1, then 2, then 3 more: from Momentum, or add Threat instead of any of it (pp. 255, 264)." : "1, then 2, then 3 more Threat (p. 255)."}</p>
    ${soSide(who) === "crew" ? html`<label class="chk eAuto"><input id="${p}UM" type="checkbox"${g[p + "Thr"] ? "" : " checked"}> Pay for bought dice with Momentum first, then add Threat</label>` : ""}<div class="trkBtns soGo">${realDice() ? "" : html`<button type="button" class="btn" data-so="roll" data-sop="${p}">Roll here</button>`}${
      canPhone ? html`<button type="button" class="btn" data-so="phone" data-sop="${p}">Ask their phone</button>` : ""
    }<span class="soTyped"><label for="${p}N">Successes</label><input id="${p}N" class="eText" type="number" min="0" max="12" value="0"><button type="button" class="btn" data-so="typed" data-sop="${p}">Use typed</button></span></div>
    <p class="alert" id="soMsg" aria-live="polite" hidden></p>`;
}
function soFoldHtml(cap_, where, txt) {
  return html`<div class="soFold"><span class="soFoldCap">${cap_}</span><span class="soFoldWhere">${where}</span><span class="soFoldTxt">${txt}</span></div>`;
}
function soDraw() {
  const g = dlg.so,
    c = g && charById(g.id),
    sc = cur();
  if (!c) return;
  const T = g.tgt ? charById(g.tgt) : null,
    add = soAdds(sc, g.tgt),
    diff = g.aSucc == null ? null : soDiff(g, sc),
    costBase = g.aSucc == null ? null : g.aSucc + add.fixed;
  let title = c.name + " makes a request",
    body = "",
    foot = "",
    ro = "";
  if (g.tool) return soToolDraw();
  if (g.step === "set") {
    const who = soWho(c),
      warn = g.tgt !== "" && g.text && soRefusedBefore(sc, g.tgt, g.text);
    body = html`${g.pre ? soFoldHtml("The asker rolled", "On their phone", g.aSucc + (g.aSucc === 1 ? " success." : " successes.")) : ""}<div class="eRows">${eRow(
      "Asked",
      html`<select id="soT" aria-label="Who is asked" data-tile-max="12">${who.map(
        x => html`<option value="${x.id}"${g.tgt === x.id ? " selected" : ""} data-detail="${soKindWord(x)}">${x.name}</option>`
      )}<option value=""${g.tgt ? "" : " selected"}>Someone not listed</option></select>`
    )}${eText("soQ", "The request", g.text, "What they ask for, in a few words")}</div>
      ${warn ? html`<p class="alert">Asked already and refused: change the request, or the situation (a new offer, new evidence) first (p. 279).</p>` : ""}
      <div class="soAdd"><span class="eCap soAddCap">Social tools</span>${["lie", "evidence", "intim", "offer"].map(
        k => html`<button type="button" class="btn soAddBtn" data-so="add" data-sok="${k}">+ ${k === "lie" ? "Tell a lie" : k === "evidence" ? "Show evidence" : k === "intim" ? "Intimidate" : "Make an offer"}</button>`
      )}</div>
      <div class="soTools">${soTools(sc, g.tgt).map(soToolRow)}</div>`;
    ro = g.pre
      ? html`<span class="k">Difficulty to resist</span><span class="n">${String(diff)}</span><span class="txt">${String(g.aSucc)} rolled ${add.diff >= 0 ? "+ " + add.diff : "− " + -add.diff}. Refusing would cost ${String(costBase)}.</span>`
      : html`<span class="k">Difficulty to resist</span><span class="n">${add.diff >= 0 ? "+" + add.diff : String(add.diff)}</span><span class="txt">The asker's successes ${
          add.diff >= 0 ? "+ " + add.diff : "− " + -add.diff
        }. Refusing would cost successes + ${String(add.fixed)}${add.manip ? " (1 of it for Manipulative, Species p. 113)" : ""}.</span>`;
    foot = html`<button type="button" class="btn pri" data-so="resist">${g.pre ? "They resist" : "They resist: the asker rolls"}</button><button type="button" class="btn" data-so="agree">They agree: no roll</button>`;
  } else if (g.step === "ask") {
    if (g.aHow === "phone") {
      body = soFoldHtml("The asker rolls", "On their phone", "Waiting for the roll" + (g.aA && g.aD ? ": " + cap(g.aA) + " + " + cap(g.aD) + " suggested." : "; they pick what fits there.")) +
        html`<div class="trkBtns"><button type="button" class="btn" data-so="takeover" data-sop="a">Take over</button><span class="sub">Roll or type it here instead.</span></div>`;
    } else body = html`<p class="sub">The asker rolls first: pick what fits the approach.</p><div class="eRows">${soRollHtml(c, "a", local && isCrew(c) && c.kind === "pc")}</div>`;
    ro = html`<span class="k">Difficulty to resist</span><span class="n">?</span><span class="txt">The asker's successes ${add.diff >= 0 ? "+ " + add.diff : "− " + -add.diff}.</span>`;
    foot = html`<button type="button" class="btn" data-so="back">Back</button>`;
  } else if (g.step === "resist") {
    const phone = T && local && isCrew(T) && T.kind === "pc";
    body =
      soFoldHtml("The asker rolled", g.aHow, g.aSucc + (g.aSucc === 1 ? " success" : " successes") + ": Difficulty " + diff + " to resist. Refusing would cost " + costBase + ".") +
      (T
        ? g.rHow === "phone"
          ? soFoldHtml("They resist", "On their phone", "Waiting for the roll against Difficulty " + diff + (g.rA && g.rD ? ": " + cap(g.rA) + " + " + cap(g.rD) + " suggested." : "; they pick what fits there.")) +
            html`<div class="trkBtns"><button type="button" class="btn" data-so="takeover" data-sop="r">Take over</button><span class="sub">Roll or type it here instead.</span></div>`
          : html`<p class="sub">They resist: pick what fits the refusal.</p><div class="eRows">${soRollHtml(T, "r", phone)}</div>`
        : html`<p class="sub">Someone not listed resists: type their successes.</p><div class="eRows"><div class="trkBtns soGo"><span class="soTyped"><label for="rN">Successes</label><input id="rN" class="eText" type="number" min="0" max="12" value="0"><button type="button" class="btn" data-so="typed" data-sop="r">Use typed</button></span></div></div>`);
    ro = html`<span class="k">They need</span><span class="n">${String(diff)}</span><span class="txt">${String(diff)} or more resists; a tie resists.</span>`;
    foot = html`<button type="button" class="btn" data-so="back">Back</button>`;
  } else if (g.step === "out") {
    const won = g.rSucc >= diff,
      short = won ? 0 : diff - g.rSucc,
      over = won && T ? g.rSucc - diff : 0,
      cost = costBase + Math.floor((g.mom || 0) / 2),
      name = T ? T.name : "They";
    title = won ? name + " resisted" : name + " failed to resist";
    body = html`<div class="soBig${won ? " ok" : ""}"><span class="n">${String(g.rSucc)}<small>of ${String(diff)}</small></span><span class="t"><b>${title}</b><span>${
      won ? "The request is refused." + (over ? " Their side gains " + over + (soSide(T) === "crew" ? " Momentum." : " Threat.") : "") : short + " short: the asker's side gains " + short + (soSide(c) === "crew" ? " Momentum." : " Threat.")
    }</span></span></div>`;
    if (!won) {
      const opts = soOutcomes(T, cost);
      body += html`<div class="eRows">${eRow(
        "Momentum on the cost",
        html`${eNum("soM", "Momentum spent", g.mom || 0, 0, soMomMax(c, soDiff(g, sc) - g.rSucc))}<span class="sub">+1 to the cost for every 2 spent, by the asker's side</span>`
      )}${eRow(
        "They",
        html`<div class="soPick" role="radiogroup" aria-label="What they do">${opts.map(
          o => html`<button type="button" role="radio" class="btn soOpt${g.pick === o.k ? " on" : ""}" aria-checked="${String(g.pick === o.k)}" data-so="pick" data-sov="${o.k}"${o.why ? " disabled" : ""}><b>${o.label}</b><small>${o.why || o.detail}</small></button>`
        )}</div>`
      )}${
        T && T.kind === "pc" && local
          ? eRow(
              "Their phone",
              html`<button type="button" class="btn" data-so="askpick">${g.askSent ? "Send again" : "Ask their phone"}</button><span class="sub">${
                g.askSent ? "Waiting for their phone. Or pick here." : "They comply or refuse there."
              }</span>`
            )
          : ""
      }</div>`;
      foot = html`<button type="button" class="btn pri" data-so="apply"${g.pick ? "" : " disabled"}>${
        g.pick === "refuse" ? "Apply: refuses, " + opts.find(o => o.k === "refuse").short : g.pick === "comply" ? "Apply: complies" : "Pick what they do"
      }</button><button type="button" class="btn" data-so="back">Back</button>`;
    } else foot = html`<button type="button" class="btn pri" data-so="apply">Apply: refused</button>`;
    ro = "";
  }
  nextPart = "social";
  openDlg(
    title,
    html`<div class="soBody">${raw(body)}</div><div class="rBar"><p class="soRo">${raw(ro)}</p><div class="trkBtns k-foot">${raw(foot)}</div></div><p class="cite">Rules: Core pp. 251, 256, 277 to 283.</p>`,
    null,
    null,
    soInput
  );
  $("#dlgCancel").textContent = g.step === "out" ? "Close" : "Cancel";
  soScrollCue();
}
// what the one asked can do after losing (p. 278, p. 280)
function soOutcomes(T, cost) {
  const out = [{k: "comply", label: "Comply", detail: "They grant the request"}];
  if (!T) return out.concat({k: "refuse", label: "Refuse", detail: "Your call: someone not listed", short: cost + " (not tracked)"});
  if (isCrew(T)) {
    const r = resistStress(T, cost);
    out.push(
      r.ok
        ? {k: "refuse", label: "Refuse", detail: "Stress " + (T.stress || 0) + " to " + r.stress + " of " + T.stressMax + (r.comp ? ": only " + (T.stressMax - (T.stress || 0)) + " fits, a complication, and Fatigued" : "") + (r.fws ? " (Familiar with Suffering)" : ""), short: r.n + " Stress"}
        : {k: "refuse", label: "Refuse", why: "Can't: " + r.why}
    );
  } else if (!usesThreat(T)) out.push({k: "refuse", label: "Refuse", why: "A Minor NPC can't refuse after losing (p. 278)"});
  else {
    const pay = npcSpend(T, cost, state.threat, !!T.ally);
    out.push(
      T.kind === "notable" && T.avoided
        ? {k: "refuse", label: "Refuse", why: "A Notable NPC refuses once a scene: used"}
        : !pay.ok
          ? {k: "refuse", label: "Refuse", why: "Not enough Threat: it costs " + cost}
          : {k: "refuse", label: "Refuse", detail: (T.ally ? "Personal Threat " + pay.personal + ", adds " + pay.add : "Spend " + cost + " Threat: " + state.threat + " to " + (state.threat - pay.pool)) + (T.kind === "notable" ? ". Once a scene" : ""), short: cost + " Threat"}
    );
  }
  return out;
}
function soInput(e) {
  const g = dlg.so;
  if (!g) return;
  if ($("#soQ")) g.text = $("#soQ").value;
  if ($("#soT") && e && e.target && e.target.id === "soT") {
    g.tgt = $("#soT").value;
    return soDraw();
  }
  ["a", "r", "l", "t"].forEach(p => {
    if ($("#" + p + "A")) g[p + "A"] = $("#" + p + "A").value || "";
    if ($("#" + p + "D")) g[p + "D"] = $("#" + p + "D").value || "";
    if ($("#" + p + "F")) g[p + "Focus"] = $("#" + p + "F").checked;
    if ($("#" + p + "FD")) g[p + "Ded"] = $("#" + p + "FD").checked;
    if ($("#" + p + "UM")) g[p + "Thr"] = !$("#" + p + "UM").checked;
    if ($("#" + p + "B")) g[p + "Buy"] = clamp(num(p + "B", 0), 0, 3);
  });
  if ($("#soM") && e && e.target && e.target.id === "soM") {
    g.mom = clamp(num("soM", 0), 0, soMomMax(charById(g.id), soDiff(g, cur()) - g.rSucc));
    if (g.askSent) return soAskPick();
    return soDraw();
  }
}
// phones and Macs hide scrollbars: a cue when there's more below (DESIGN.md rule 9)
function soScrollCue() {
  const b = $("#dlgBody");
  if (!b) return;
  const f = () => b.classList.toggle("soMore", b.scrollHeight - b.scrollTop - b.clientHeight > 8);
  b.onscroll = f;
  requestAnimationFrame(f);
}
function soMsg(t) {
  const m = $("#soMsg");
  if (!m) return;
  m.textContent = t;
  m.hidden = !t;
}
// a roll landed: the asker's or the resister's successes
function soLand(p, succ, how, line) {
  // the asker's or liar's roll sets the bar; Fatigued takes a success off, or all with the shut-down attribute (p. 256).
  // A phone has already done this.
  if ((p === "a" || p === "l") && how !== "On their phone") {
    const who = charById(dlg.so.id),
      d = defendSuccesses(succ, who, dlg.so[p + "A"]);
    if (d !== succ) line += " Fatigued: " + d + (d === 1 ? " success counts." : " successes count.");
    succ = d;
    // within Reach of an enemy, a roll that sets the bar scores 1 less (pp. 256 and 286)
    if (succ && reachDiff(who, false)) (succ -= 1), (line += " Within Reach of an enemy: 1 less.");
  }
  if (p === "l" || p === "t") {
    const t = dlg.so.tool;
    t[p + "S"] = succ;
    t[p + "How"] = how;
    t[p + "Line"] = line;
    return soDraw();
  }
  const g = dlg.so,
    c = charById(g.id),
    T = g.tgt ? charById(g.tgt) : null,
    sc = cur();
  if (p === "a") {
    g.aSucc = succ;
    g.aHow = how;
    g.step = "resist";
    const add = soAdds(sc, g.tgt);
    addLog(c.name + " makes a request" + (T ? " of " + T.name : "") + (g.text ? ': "' + g.text + '"' : "") + ". " + line + " Difficulty " + soDiff(g, sc) + " to resist.", sc.id);
  } else {
    g.rSucc = succ;
    g.rHow = how;
    g.step = "out";
    g.pick = "";
    addLog((T ? T.name : "They") + " resist: " + line, sc.id);
  }
  save();
  soDraw();
}
onDlg("so", async b => {
  const g = dlg.so,
    c = g && charById(g.id),
    sc = cur();
  if (!c) return;
  soInput();
  const k = b.dataset.so,
    p = b.dataset.sop,
    T = g.tgt ? charById(g.tgt) : null;
  if (k === "agree") {
    addLog((T ? T.name : "They") + " agree to " + c.name + "'s request" + (g.text ? ': "' + g.text + '"' : "") + ". No roll (p. 279).", sc.id);
    soSettle(g, c, (T ? T.name + " agrees." : "they agree."));
    save();
    return closeDlg();
  }
  if (k === "resist") {
    g.step = g.pre ? "resist" : "ask";
    return soDraw();
  }
  if (k === "back") {
    g.step = g.step === "out" ? "resist" : g.step === "resist" && !g.pre ? "ask" : "set";
    if (g.step === "resist") {
      g.rSucc = null;
      soPickDone(g);
      g.sid = "";
      g.askSent = false;
    }
    if (g.step === "ask") g.aSucc = null;
    return soDraw();
  }
  if (k === "add") {
    g.tool = {k: b.dataset.sok, name: "", cost: "", step: "set"};
    return soDraw();
  }
  if (k === "rm") {
    sc.social = list(sc.social).filter(t => t.id !== b.dataset.soid);
    save();
    return soDraw();
  }
  if (k === "eff") {
    const t = list(sc.social).find(x => x.id === b.dataset.soid);
    if (t) t.eff = clamp(+b.dataset.sov || 0, -1, 1);
    save();
    return soDraw();
  }
  if (k === "takeover") {
    if (p === "l" || p === "t") g.tool[p + "How"] = "";
    else g[p + "How"] = "";
    return soDraw();
  }
  if (k === "typed") return soLand(p, clamp(num(p + "N", 0), 0, 12), "Typed", "typed " + num(p + "N", 0) + " successes.");
  const who = p === "a" || p === "l" ? c : T;
  // the phone's player picks what fits there (whatever the GM picked here is only a suggestion)
  if (k === "roll" && (!g[p + "A"] || !g[p + "D"])) return soMsg("Pick the attribute and department first: whatever fits.");
  if (k === "roll" && (p === "r" || p === "t") && fatigueTask(who, g[p + "A"], 0).fails) return soMsg(cap(g[p + "A"]) + " is shut down while " + who.name + " is Fatigued: a roll with it fails (p. 278). Pick another, or type 0 successes.");
  if (k === "roll") {
    if (g[p + "Buy"] && !soPayDice(who, g[p + "Buy"], g[p + "Thr"])) return soMsg("Not enough Threat for that many dice: " + BUY[g[p + "Buy"]] + " needed.");
    const r = soDice(who, g[p + "A"], g[p + "D"], g[p + "Focus"], g[p + "Buy"], g[p + "Ded"], p === "a" || p === "l" ? soRange(sc, who) : 1);
    return soLand(p, r.succ, "Here", cap(g[p + "A"]) + " + " + cap(g[p + "D"]) + ", rolled " + r.dice.join(", ") + ": " + r.succ + (r.succ === 1 ? " success." : " successes.") + (r.comps ? " " + r.comps + " complication" + (r.comps > 1 ? "s." : ".") : ""));
  }
  if (k === "phone") {
    // the phone rolls; its result comes back through socialPhoneResult. The asker's roll has no Difficulty of its own
    const add = soAdds(sc, g.tgt),
      callId = uid(),
      tl = g.tool,
      diff = p === "a" ? 0 : p === "t" ? soToolNeed(tl) : soDiff(g, sc),
      what =
        p === "a"
          ? "Your request" + (T ? " of " + T.name : "") + ": your successes set the Difficulty to resist"
          : p === "t"
            ? tl.k === "lie"
              ? "Do you believe " + c.name + "? See through it"
              : "Stand up to " + c.name + "'s threat"
            : c.name + " asks: " + (g.text || "a request") + ". Resist it",
      push = {kind: "call", callId, attr: g[p + "A"], dept: g[p + "D"], diff, focus: "", assist: null, what, soc: {role: p, by: c.id}};
    if ((p === "a" || p === "l") && soRange(sc, who) > 1) push.range = soRange(sc, who); // lies of theirs that are believed (p. 281)
    if (p === "r" || p === "t") push.res = {name: c.name, side: soSide(c), set: diff, soc: true};
    b.disabled = true;
    if (!(await pushTo(who, push))) {
      b.disabled = false;
      return soMsg("Not open on their phone: roll here or type it.");
    }
    askSave(who, "call", callId, push);
    g.calls = Object.assign({}, g.calls, {[callId]: p}); // so a re-roll of it replaces the first dice
    if (p === "l" || p === "t") g.tool[p + "How"] = "phone";
    else g[p + "How"] = "phone";
    addLog("Called for a roll from " + who.name + ": " + push.what + ", " + cap(g[p + "A"]) + " + " + cap(g[p + "D"]) + ".", sc.id);
    save();
    return soDraw();
  }
  if (k === "pick") {
    g.pick = b.dataset.sov;
    return soDraw();
  }
  if (k === "apply") return soApply();
  if (k === "askpick") return soAskPick();
});
// bought dice cost 1, then 2, then 3 more (BUY: 1, 3 or 6 in all; p. 255). An adversary NPC pays Threat (p. 255); the crew,
// and an allied NPC (p. 347), pay from Momentum first and add Threat for the rest, or add
// Threat for all of it (thr): their choice (p. 264)
function soPayDice(who, n, thr) {
  const cost = BUY[n] || 0;
  const crew = soSide(who) === "crew",
    m = crew && !thr ? Math.min(state.momentum, cost) : 0,
    pay = threatPay(who, cost - m, state.threat, crew, ptPays(who)); // an NPC's Personal Threat too (pp. 346 and 347)
  if (!pay.ok) return false;
  state.momentum -= m;
  npcPay(who, pay);
  return true;
}
// the most the asker's side can put into the cost: what they won by, and the pool (or Threat)
const soMomMax = (c, short) => Math.min(12, Math.max(0, short) + (soSide(c) === "crew" ? state.momentum : state.threat));
// a request is settled: a player's leaves To handle, and the player who asked hears the answer on their phone
function soSettle(g, c, answer) {
  if (g.srq) state.socReqs = list(state.socReqs).filter(x => x.id !== g.srq);
  renderIncoming();
  notifyChar(c, "Your request" + (g.text ? " (\u201c" + g.text + "\u201d)" : "") + ": " + answer);
}
function soApply() {
  const g = dlg.so,
    c = charById(g.id),
    T = g.tgt ? charById(g.tgt) : null,
    sc = cur(),
    add = soAdds(sc, g.tgt),
    diff = soDiff(g, sc),
    won = g.rSucc >= diff,
    name = T ? T.name : "They";
  let line = "";
  if (won) {
    const kept = T ? soGain(soSide(T), g.rSucc - diff) : "";
    line = name + " resists " + c.name + "'s request" + (kept ? ": " + kept + " (Core p. 257)" : "") + ".";
    sc.refused = list(sc.refused).concat({tgt: g.tgt, text: String(g.text).trim().toLowerCase(), sig: soSig(sc, g.tgt)});
  } else {
    // the Momentum the asker's side spends on the cost comes from what they just won, then the pool, or Threat (p. 261)
    const short = diff - g.rSucc,
      mom = Math.min(g.mom || 0, soMomMax(c, short)),
      from = Math.max(0, mom - short),
      cost = g.aSucc + add.fixed + Math.floor(mom / 2);
    if (from) {
      if (soSide(c) === "crew") state.momentum = Math.max(0, state.momentum - from);
      else {
        threatSpent(from);
        state.threat = Math.max(0, state.threat - from);
      }
    }
    const gain = soGain(soSide(c), Math.max(0, short - mom));
    if (g.pick === "comply") line = name + " gives in to " + c.name + "'s request" + (gain ? "; " + gain : "") + ".";
    else if (g.pick === "refuse") {
      if (T && isCrew(T)) {
        const r = resistStress(T, cost);
        if (!r.ok) return;
        T.stress = r.stress;
        if (r.fws) T.fws = T.sceneId; // Familiar with Suffering, used for this scene (rules.js stressTaken)
        if (r.comp) compDue(T, "They filled the Stress track to refuse a request, and are Fatigued.");
        line = T.name + " refuses anyway: " + r.n + " Stress" + (r.fws ? " (Familiar with Suffering)" : "") + (r.comp ? ", the track is full, a complication, and Fatigued" : "") + (gain ? "; the asker's side " + gain : "") + " (Core pp. 277, 280).";
      } else if (T) {
        const pay = npcSpend(T, cost, state.threat, !!T.ally);
        if (!pay.ok) return;
        const pn = npcPay(T, pay); // Interlink Node, Nalok's rule, The Will of the Prophets (roster.js)
        T.avoided = true;
        line = T.name + " refuses anyway: " + cost + " Threat" + (gain ? "; the asker's side " + gain : "") + " (Core pp. 278, 280)." + pn;
      } else line = "They refuse anyway, at a cost of " + cost + (gain ? "; the asker's side " + gain : "") + ".";
      sc.refused = list(sc.refused).concat({tgt: g.tgt, text: String(g.text).trim().toLowerCase(), sig: soSig(sc, g.tgt)});
    } else return;
  }
  addLog(line, sc.id);
  soSettle(g, c, won || g.pick !== "comply" ? name + (T ? " refuses." : " refuse.") : name + (T ? " gives in." : " give in."));
  soPickDone(g);
  dlg.so = null;
  closeDlg();
  save();
  pools();
  renderRoster();
}
// a phone's roll for a request came back (boot.js): the asker's or the resister's successes
function socialPhoneResult(c, a, ask) {
  const g = dlg.so,
    s = ask && ask.push && ask.push.soc;
  // a re-roll of a call that has already come back (its ask is gone)
  const again = !s && g && g.calls && g.calls[String(a.callId || "")];
  if (again && typeof a.tot === "number" && (again === "l" || again === "t" ? g.tool : true)) return soLand(again, a.tot, "On their phone", "re-rolled on their phone: " + a.tot + (a.tot === 1 ? " success." : " successes."));
  if (!s || !g || g.id !== s.by || typeof a.tot !== "number") return;
  const p = s.role;
  if ((p === "l" || p === "t" ? g.tool && g.tool[p + "How"] : g[p + "How"]) !== "phone") return;
  soLand(p, a.tot, "On their phone", "rolled on their phone: " + a.tot + (a.tot === 1 ? " success." : " successes."));
}

// ---- the social tools (pp. 280 to 283; mockup Q5, Q6). Evidence and offers need no roll. A lie: the liar rolls, the
// target needs as many successes as the liar to see through it (the owner's ruling of 2026-12-23: the opposed-task rule,
// p. 256, and the example on p. 281, over p. 280's "more successes"); straight (the target rolls now) or secret (no roll unless the
// target suspects; p. 282). Intimidation: the intimidator rolls, the target resists (whatever fits), the stronger
// position moves the bar (p. 282); success leaves a fear trait; either way a hostility trait. g.tool: {k, name, cost, ...}
// what the target needs: the liar's successes (p. 256); for a threat, the intimidator's successes moved by who holds the
// stronger position (p. 282)
// an opposed roll's Momentum (Core p. 256): the winner of a lie or threat roll gains 1 per success the other side was
// short or over, to the crew's pool or, for an NPC side, Threat. Returns the log words.
function soToolGain(who, n) {
  if (!who || n <= 0) return "";
  const g = soGain(soSide(who), n);
  return g ? " " + who.name + "'s side: " + g + "." : "";
}
const soToolNeed = t => (t.k === "lie" ? t.lS || 0 : Math.max(0, (t.lS || 0) + (t.pos || 0))) + soFat(dlg.so && dlg.so.tgt ? charById(dlg.so.tgt) : null);
function soToolRolls(t, c, T) {
  const phoneT = T && local && isCrew(T) && T.kind === "pc",
    side = (p, who, cap_, can) =>
      t[p + "S"] != null
        ? soFoldHtml(cap_, t[p + "How"] || "Here", t[p + "Line"] || t[p + "S"] + " successes")
        : t[p + "How"] === "phone"
          ? soFoldHtml(cap_, "On their phone", "Waiting for the roll.") + html`<div class="trkBtns"><button type="button" class="btn" data-so="takeover" data-sop="${p}">Take over</button></div>`
          : html`<p class="sub">${cap_}: pick what fits.</p><div class="eRows">${soRollHtml(who, p, can)}</div>`;
  const liar = side("l", c, t.k === "lie" ? "The liar rolls" : "The threat rolls", false);
  if (t.lS == null || (t.k === "lie" && t.play === "secret")) return liar;
  if (!T) return liar + html`<div class="eRows"><div class="trkBtns soGo"><span class="soTyped"><label for="tN">Their successes</label><input id="tN" class="eText" type="number" min="0" max="12" value="0"><button type="button" class="btn" data-so="typed" data-sop="t">Use typed</button></span></div></div>`;
  return liar + side("t", T, (t.k === "lie" ? "To see through it, " : "To shrug it off, ") + T.name + " needs " + soToolNeed(t), phoneT);
}
function soToolDraw() {
  const g = dlg.so,
    t = g.tool,
    c = charById(g.id),
    T = g.tgt ? charById(g.tgt) : null,
    tn = T ? T.name : "the one asked";
  let title = "",
    body = "",
    foot = "";
  if (t.k === "evidence" || t.k === "offer") {
    title = t.k === "evidence" ? c.name + " shows evidence" : c.name + " makes an offer";
    body = html`<div class="eRows">${eText("soTN", t.k === "evidence" ? "The evidence" : "The offer", t.name, t.k === "evidence" ? "The sensor logs" : "Safe passage")}${
      t.k === "offer" ? eText("soTC", "Its cost", t.cost, "A complication for the side offering it") : ""
    }</div><p class="eWhy">${
      t.k === "evidence"
        ? "Only if " + tn + " accepts it: then +1 to the Difficulty and +1 to the cost of refusing. Convincing someone it's genuine may need its own roll."
        : "No roll: a trait, and a complication for its cost. A new offer counts as a change, so a refused request can be asked again (p. 283)."
    }</p>`;
    foot = html`<button type="button" class="btn pri" data-sot="save">${t.k === "evidence" ? "Accepted: add it" : "Add the offer"}</button><button type="button" class="btn" data-sot="cancel">Back</button>`;
  } else {
    const lie = t.k === "lie",
      done = t.lS != null && (lie && t.play === "secret" ? true : t.tS != null),
      wins = done && !(lie && t.play === "secret") && t.tS >= soToolNeed(t);
    title = lie ? c.name + " tells a lie" : c.name + " intimidates " + tn;
    body = html`<div class="eRows">${eText("soTN", lie ? "The lie" : "The threat", t.name, lie ? "What they claim" : "What they threaten")}${
      lie
        ? raw(
            String(eRow(
            "Play it",
            html`<select id="soTP" aria-label="How to play it"><option value="straight"${t.play !== "secret" ? " selected" : ""} data-detail="The target rolls now">Straight</option><option value="secret"${
              t.play === "secret" ? " selected" : ""
            } data-detail="No roll unless they ask if someone is lying">Secret</option></select>`
          )) +
          (t.play === "secret"
            ? eRow(
                "Asking costs",
                html`<label class="chk"><input id="soLC" type="checkbox"${cur().lieCost ? " checked" : ""}> Each "Is someone lying?" adds 1 Threat this scene</label><span class="sub">For players who ask about everything (p. 282).</span>`
              )
            : "")
          )
        : eRow("Stronger position", html`${eNum("soTX", "+ the threat's side, − theirs", t.pos || 0, -2, 2)}`)
    }</div>${raw(soToolRolls(t, c, T))}${
      done
        ? html`<p class="soVerdict">${
            lie
              ? t.play === "secret"
                ? "Kept secret: believed until " + tn + " asks if someone is lying and sees through it."
                : wins
                  ? tn + " sees through it."
                  : tn + " believes it."
              : wins
                ? tn + " shrugs it off. Later threats this scene are harder."
                : tn + " is intimidated."
          }</p>`
        : ""
    }<p class="eWhy">${
      lie
        ? "Believed: a trait on the target, +1 to requests; the liar's complication range +1 while it stands. Found out: the trait goes and the liar takes a complication (p. 281)."
        : "The target must believe the threat is real. Either way it's hostile: a trait of bad blood (p. 282)."
    }</p>`;
    foot = html`<button type="button" class="btn pri" data-sot="save"${done ? "" : " disabled"}>${
      !done ? "Roll first" : lie ? (t.play === "secret" ? "Tell it" : wins ? "Seen through: done" : "Believed: add it") : wins ? "Apply: shrugs it off" : "Apply: intimidated"
    }</button><button type="button" class="btn" data-sot="cancel">Back</button>`;
  }
  nextPart = "social";
  openDlg(title, html`<div class="soBody">${raw(body)}</div><div class="rBar"><div class="trkBtns k-foot">${raw(foot)}</div></div><p class="cite">Rules: Core pp. 280 to 283.</p>`, null, null, soToolInput);
  soScrollCue();
}
function soToolInput(e) {
  const t = dlg.so && dlg.so.tool;
  if (!t) return;
  soInput(e);
  if ($("#soTN")) t.name = $("#soTN").value;
  if ($("#soTC")) t.cost = $("#soTC").value;
  if ($("#soLC") && e && e.target && e.target.id === "soLC") {
    cur().lieCost = $("#soLC").checked;
    save();
  }
  if ($("#soTX") && e && e.target && e.target.id === "soTX") {
    t.pos = clamp(num("soTX", 0), -2, 2);
    return soDraw();
  }
  if ($("#soTP") && e && e.target && e.target.id === "soTP") {
    t.play = $("#soTP").value;
    t.tS = null;
    return soDraw();
  }
}
onDlg("sot", b => {
  const g = dlg.so,
    t = g && g.tool,
    c = g && charById(g.id),
    sc = cur();
  if (!t || !c) return;
  const k = b.dataset.sot,
    T = g.tgt ? charById(g.tgt) : null,
    tn = T ? T.name : "the one asked";
  if (k === "cancel") {
    g.tool = null;
    return soDraw();
  }
  t.name = (($("#soTN") && $("#soTN").value) || t.name || "").trim();
  if (!t.name) return $("#soTN") && $("#soTN").focus();
  let gainNote = "";
  const mk = (kind, name, eff, extra) => {
    sc.social = list(sc.social).concat(Object.assign({id: uid(), tgt: g.tgt, k: kind, name, eff, by: c.id}, extra || {}));
  };
  if (t.k === "evidence") {
    mk("evidence", t.name, 1);
    addLog(tn + " accepts " + c.name + "'s evidence: " + t.name + ".", sc.id);
  } else if (t.k === "offer") {
    const cost = (($("#soTC") && $("#soTC").value) || "").trim();
    mk("offer", t.name, 0, {cost});
    addLog(c.name + " makes an offer: " + t.name + (cost ? ". Its cost: " + cost : "") + ".", sc.id);
    compDue(c, "The cost of their offer: " + t.name + ".", cost); // an offer's cost is a complication (p. 283)
  } else if (t.k === "lie") {
    const secret = t.play === "secret";
    const need = soToolNeed(t);
    if (!secret && t.tS >= need) addLog(tn + " sees through " + c.name + "'s lie: " + t.name + "." + soToolGain(T, t.tS - need), sc.id), compDue(c, tn + " saw through their lie: " + t.name + ".");
    else {
      if (!secret) gainNote = soToolGain(c, need - t.tS);
      mk("lie", t.name, 1, {secret, ls: t.lS});
      // a secret lie stays off the phones (p. 282): the GM's log only
      addLog(c.name + " tells a lie" + (T ? " to " + T.name : "") + ": " + t.name + (secret ? ". Kept secret." : ". Believed." + gainNote), sc.id, "", {gm: secret});
    }
  } else if (t.k === "intim") {
    const need = soToolNeed(t);
    if (t.tS >= need) addLog(tn + " shrugs off " + c.name + "'s threat (" + t.tS + " against " + need + "). Later threats this scene are harder." + soToolGain(T, t.tS - need), sc.id);
    else {
      mk("intim", "Fears: " + t.name, 1);
      addLog(c.name + " intimidates " + tn + ": " + t.name + "." + soToolGain(c, need - t.tS), sc.id);
    }
    // either way, it's hostile (p. 282): a scene trait of bad blood
    const bad = "Bad blood: " + c.name + (T ? " and " + T.name : "");
    if (!list(sc.traits).some(x => x.name === bad)) sc.traits = list(sc.traits).concat({id: uid(), name: bad, potency: 1});
  }
  g.tool = null;
  save();
  renderScene();
  soDraw();
});

// ---- the one asked is a player character: they choose comply or refuse on their phone (mockup Q4). The GM can still
// pick here; whichever comes first applies.
function soPickPush(g) {
  const c = charById(g.id),
    T = charById(g.tgt),
    sc = cur(),
    add = soAdds(sc, g.tgt),
    diff = soDiff(g, sc),
    cost = g.aSucc + add.fixed + Math.floor((g.mom || 0) / 2);
  return {
    kind: "socpick",
    sid: g.sid,
    asker: c.name,
    text: g.text || "",
    succ: g.rSucc,
    diff,
    stress: T.stress || 0,
    max: T.stressMax,
    opts: soOutcomes(T, cost).map(o => ({k: o.k, label: o.label, detail: o.k === "comply" ? "Grant the request" : o.detail || "", why: o.why || "", short: o.short || ""}))
  };
}
async function soAskPick() {
  const g = dlg.so,
    T = g && charById(g.tgt);
  if (!T) return;
  g.sid = g.sid || uid();
  const push = soPickPush(g);
  if (!(await pushTo(T, push))) return soDraw(), soMsg("Nobody has " + T.name + " open on a phone. Pick here instead.");
  askSave(T, "socpick", g.sid, push);
  g.askSent = true;
  soDraw();
}
// the panel is done (applied or closed): the phone's question goes away
function soPickDone(g) {
  if (!g || !g.sid) return;
  const T = charById(g.tgt);
  if (T) pushTo(T, {kind: "socdone", sid: g.sid});
  askDrop("socpick", g.sid);
}
function playerSocAnswer(a, c) {
  const g = dlg.so,
    kept = (state.asks || []).find(x => x.kind === "socpick" && x.id === a.sid);
  if (!g || g.sid !== a.sid || g.step !== "out" || !c || c.id !== g.tgt || !$("#dlg").open) {
    // the panel was closed: say what they chose, so the GM can apply it by hand
    if (kept && c) {
      askDrop("socpick", a.sid);
      addLog(c.name + " chose to " + (a.choice === "refuse" ? "refuse" : "comply") + " on their phone, after the request panel was closed. Apply it by hand.", cur().id);
      save();
    }
    return;
  }
  const o = soPickPush(g).opts.find(x => x.k === a.choice);
  if (!o || o.why) return;
  g.pick = a.choice;
  soApply();
}
// closing the panel without applying: the phone's question goes away too
$("#dlg").addEventListener("close", () => {
  if (!dlg.so || !dlg.so.sid || $("#dlg").open) return;
  soPickDone(dlg.so);
  dlg.so.sid = "";
  dlg.so.askSent = false;
});

// ---- "Is someone lying?" from a phone (mockup Q7; Core p. 282). The GM sees any secret lies told to them, calls for a
// roll, then marks it seen through or still believed. The phone is never told whether anyone lied.
function playerLieCheck(c) {
  if (!c) return;
  const sc = state.scenes.find(s => s.id === c.sceneId) || cur();
  if (sc.lieCost) {
    state.threat += 1;
    pools();
  }
  state.lieChecks = list(state.lieChecks)
    .filter(x => x.charId !== c.id)
    .concat({id: uid(), charId: c.id, sceneId: sc.id})
    .slice(-8);
  addLog(c.name + " asks: is someone lying?" + (sc.lieCost ? " 1 Threat (p. 282)." : ""), sc.id);
  save();
  renderIncoming();
  inAnnounce(c.name + " asks: is someone lying?");
}
function lieCheckItems() {
  const out = [];
  for (const x of list(state.lieChecks)) {
    const c = charById(x.charId),
      sc = state.scenes.find(s => s.id === x.sceneId);
    if (!c || !sc) continue;
    const lies = list(sc.social).filter(t => t.k === "lie" && t.secret && t.tgt === c.id);
    out.push({
      type: "Lie check",
      need: true,
      id: x.id,
      title: c.name + " asks: is someone lying?",
      text: lies.length
        ? lies.map(t => (charById(t.by) || {}).name + " lied: " + t.name + ". To see through it, " + c.name + " needs " + ((t.ls || 0) + soFat(c)) + " or more successes.").join(" ") + " Call for a roll; whatever fits how they look."
        : "No secret lie was told to them. Ask for a roll anyway, so they can't tell. Any Difficulty will do.",
      btns: lies.length ? lies.map((t, i) => [lies.length > 1 ? "Seen through: " + t.name : "Seen through", "lc", "seen:" + t.id, x.id, i ? 0 : 1]).concat([[lies.length > 1 ? "Done" : "Still believed", "lc", "done", x.id]]).concat([["Ask to roll", "lc", "roll", x.id]]) : [["Ask to roll", "lc", "roll", x.id, 1], ["Done", "lc", "done", x.id]]
    });
  }
  return out;
}
function lieCheckAct(id, v) {
  const x = list(state.lieChecks).find(y => y.id === id);
  if (!x) return;
  // the check stays until the roll is judged
  if (v === "roll" && charById(x.charId)) {
    callRoll(charById(x.charId));
    $("#cWhat").value = "Is someone lying?";
    return callPreview();
  }
  const c = charById(x.charId),
    sc = state.scenes.find(s => s.id === x.sceneId),
    // each lie is its own opposed task (p. 280): one button a lie, and the check stays while others are left to judge
    one = String(v).startsWith("seen:") ? String(v).slice(5) : "",
    mine = t => t.k === "lie" && t.secret && c && t.tgt === c.id;
  if (!(one && sc && list(sc.social).some(t => mine(t) && t.id !== one))) state.lieChecks = state.lieChecks.filter(y => y !== x);
  if (one && c && sc) {
    // found out (p. 281): the lie's trait goes, and the liar takes a complication
    for (const t of list(sc.social).filter(t => mine(t) && t.id === one)) {
      const by = charById(t.by);
      addLog(c.name + " sees through " + (by ? by.name : "a") + "'s lie: " + t.name + ". " + (by ? by.name : "The liar") + " takes a complication (p. 281).", sc.id);
      compDue(by, c.name + " saw through their lie: " + t.name + ".");
    }
    sc.social = list(sc.social).filter(t => !(mine(t) && t.id === one));
    renderScene();
  }
  save();
  renderIncoming();
}

// ---- a request made from a phone (mockup Q8): it waits in Incoming; Open it carries on at the resist step
function socialFromPhone(c, a) {
  if (!c || typeof a.tot !== "number") return;
  const r = a.socReq || {},
    T = r.tgt ? charById(String(r.tgt)) : null;
  state.socReqs = list(state.socReqs)
    .concat({id: uid(), charId: c.id, tgt: T ? T.id : "", text: String(r.text || "").slice(0, 120), succ: clamp(a.tot, 0, 30)})
    .slice(-6);
  save();
}
function socReqItems() {
  return list(state.socReqs)
    .map(x => {
      const c = charById(x.charId),
        T = x.tgt ? charById(x.tgt) : null;
      return c
        ? {
            type: "Request",
            need: true,
            id: x.id,
            title: c.name + " makes a request" + (T ? " of " + T.name : ""),
            text: (x.text ? "\u201c" + x.text + "\u201d " : "") + x.succ + (x.succ === 1 ? " success" : " successes") + " on their phone. Open it to add what they believe or accept, then the resist roll.",
            btns: [["Open it", "srq", "go", x.id, 1], ["Drop it", "srq", "no", x.id]]
          }
        : null;
    })
    .filter(Boolean);
}
function socReqAct(id, v) {
  const x = list(state.socReqs).find(y => y.id === id);
  if (!x) return;
  const c = charById(x.charId);
  // opened, it stays in To handle until it has an answer: Cancel used to lose it (2027-01-01)
  if (v !== "go" || !c) {
    state.socReqs = state.socReqs.filter(y => y !== x);
    save();
    return renderIncoming();
  }
  socialDlg(c, x.tgt);
  const g = dlg.so,
    T = x.tgt ? charById(x.tgt) : null;
  Object.assign(g, {text: x.text, aSucc: x.succ, aHow: "On their phone", pre: true, srq: id});
  if (!x.said) addLog(c.name + " makes a request" + (T ? " of " + T.name : "") + (x.text ? ': "' + x.text + '"' : "") + ". Rolled on their phone: " + x.succ + (x.succ === 1 ? " success." : " successes."), cur().id);
  x.said = true;
  save();
  soDraw();
}
