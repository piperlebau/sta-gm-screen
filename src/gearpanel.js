// The GM's Gear panel for a character (mockup R1): standard issue on one line, what they carry (2 of 2) and what they wear.
// Putting something down is free. A character made before gear lists, or all at once, gets "Fill standard gear" (from
// their rank and role; a rank means Starfleet here). Personal Effects (Core p. 150): name the item, and it's carried.
// Obtaining anything new is the Obtain gear panel (mockup R2).
function gearDlg(c) {
  dlg.gearFor = c.id;
  const g = c.gear,
    pe = hasTalent(c, "Personal Effects");
  let body;
  if (!g) {
    // the role decides the duty when it can; otherwise the career's major department, guessed and shown to confirm
    const byRole = !!DUTY_ROLE[c.role];
    if (dlg.gearMajorFor !== c.id) (dlg.gearMajorFor = c.id), (dlg.gearMajor = gearGuessMajor(c));
    const sg = startingGear({role: c.role || "", rank: c.rank || "", major: byRole ? "" : dlg.gearMajor, starfleet: !!rankOf(c), talents: list(c.special).map(x => x.name), species: speciesName(c)});
    body = html`${
      byRole
        ? ""
        : html`<label for="gearMajor">Their career's major department (a guess from their highest department: check it)</label><select id="gearMajor">${[
            ["security", "Security"],
            ["engineering", "Engineering"],
            ["medicine", "Medicine"],
            ["", "Another department"]
          ].map(([v, n]) => html`<option value="${v}"${dlg.gearMajor === v ? " selected" : ""}>${n}</option>`)}</select>`
    }<p>No gear list yet. From ${byRole ? "their rank and role" : "their rank and major department"}, standard issue would be:</p>
      <p class="svGear"><b>Standard</b> ${gearStdNames(sg.gear).join(", ")}.${sg.weapons.length ? " Weapons: " + sg.weapons.join(", ") + "." : " No sidearm."}</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-gear="fill">Fill standard gear</button></div><p class="cite">Rules: Core p. 141.</p>`;
  } else {
    const w = gearWorn(g),
      over = gearOver(g);
    body = html`<p class="svGear"><b>Standard</b> ${gearStdNames(g).join(", ")}. Always on hand.</p>
      <p class="lbl">Carried: ${String(gearLoad(g))} of 2</p>${
        list(g.carried).length
          ? html`<ul class="gearList">${g.carried.map(
              (e, i) =>
                html`<li><span>${gearName(e)}${e.pe ? html` <i class="sub">Personal Effects</i>` : ""}${(gearItem(e.id) || {}).note ? html` <span class="sub">${gearItem(e.id).note}</span>` : ""}</span><button type="button" class="btn" data-gear="${"drop" + i}" aria-label="${"Put down " + gearName(e)}">Put down</button></li>`
            )}</ul>`
          : html`<p class="sub">Nothing carried.</p>`
      }${over ? html`<p class="gearOver">Overburdened: ${String(over)} more than they can carry.</p>` : ""}
      <p class="lbl">Worn: one suit or armour at a time</p>${
        w
          ? html`<ul class="gearList"><li><span>${w.name}, Protection ${String(w.prot)}</span><button type="button" class="btn" data-gear="off">Take off</button></li></ul>`
          : html`<p class="sub">Nothing worn.</p>`
      }${
        pe
          ? html`<label for="gearPE">Personal Effects: which item?</label><div class="row"><input id="gearPE" maxlength="60" placeholder="Grandmother's tricorder"><button type="button" class="btn" data-gear="pe">Carry it</button></div>`
          : ""
      }<p class="cite">Rules: Core pp. 240, 244.</p>`;
  }
  openDlg(rankName(c) + "'s gear", body, g ? "Obtain gear" : null, g ? () => obtainDlg(c) : null, ev => {
    const t = ev && ev.target;
    if (t && t.id === "gearMajor") (dlg.gearMajor = t.value), gearDlg(c);
  });
  $("#dlgCancel").textContent = "Close";
}
function gearChanged(c, words) {
  if (words) addLog(words, c.sceneId);
  // a medkit holds the hypospray (Core p. 246; Sheet row 39): with no medkit left, the hypospray goes from their weapons,
  // unless they obtained one on its own (p. 243: Opportunity 1)
  gearOverTrait(c);
  if (!hasMedkit(c.gear) && !list(c.gear.carried).some(g => g && g.name === "Anesthetic hypospray")) c.attacks = list(c.attacks).filter(a => a.name !== "Anesthetic hypospray");
  save();
  renderRoster();
  gearDlg(c);
}
onDlg("gear", b => {
  const c = charById(dlg.gearFor),
    v = b.dataset.gear;
  if (!c) return;
  if (v === "fill") {
    const sg = startingGear({role: c.role || "", rank: c.rank || "", major: DUTY_ROLE[c.role] || dlg.gearMajorFor !== c.id ? "" : dlg.gearMajor, starfleet: !!rankOf(c), talents: list(c.special).map(x => x.name), species: speciesName(c)});
    c.gear = sg.gear;
    const wt = typeof WEAPONS === "function" ? WEAPONS() : [];
    sg.weapons.forEach(n => {
      const w = wt.find(x => x.name === n);
      if (w && !list(c.attacks).some(a => a.name === n)) c.attacks = list(c.attacks).concat(w);
    });
    return gearChanged(c, rankName(c) + ": standard gear filled in (" + gearStdNames(c.gear).join(", ") + (sg.weapons.length ? "; " + sg.weapons.join(", ") : "") + ").");
  }
  const g = c.gear;
  if (!g) return;
  if (/^drop\d+$/.test(v)) {
    const e = g.carried[+v.slice(4)];
    if (!e) return;
    g.carried = g.carried.filter(x => x !== e);
    return gearChanged(c, rankName(c) + " put down " + gearName(e) + ".");
  }
  if (v === "off") {
    const w = gearWorn(g);
    if (!w) return;
    g.worn = "";
    c.protection = Math.max(0, (+c.protection || 0) - (w.prot || 0));
    return gearChanged(c, rankName(c) + " took off the " + w.name.toLowerCase() + ": Protection " + c.protection + ".");
  }
  if (v === "pe") {
    const n = String(($("#gearPE") || {}).value || "").trim().slice(0, 60);
    if (!n) return $("#gearPE").focus();
    g.carried = list(g.carried).concat({name: n, pe: true}).slice(0, 8);
    return gearChanged(c, rankName(c) + " carries " + n + " (Personal Effects).");
  }
});

// ---- Obtain gear (mockup R2; R4 when a phone asked). Time first: no hurry is free; time matters (the default with a
// hostile NPC in the scene or a challenge under way, her answer of 12-18) pays each pick's Opportunity from Momentum or
// Threat and its Escalation in Threat. What's added: items carried, armour worn (one at a time), weapons (carried and in
// their weapons; Escalation recorded in c.drawn so the first attack doesn't charge it again), teams as scene traits.
const gearScene = c => state.scenes.find(s => s.id === c.sceneId) || cur();
// another player character with the Merchant role (Core p. 138): their benefit can pay for this character's gear
const merchantFor = c => state.chars.find(x => x !== c && x.kind === "pc" && x.role === "Merchant" && !x.defeated);
// once a session, 1 less Opportunity on one item: The Great Material Continuum (Ferengi, Core p. 106), Expert Quartermaster
// (Barzan, Species p. 15). The session is the session clock's (play.js state.sessionStart)
const cutOneBy = c =>
  c.cutUsed === state.sessionStart ? "" : /^ferengi$/i.test(speciesName(c)) || hasTalent(c, "The Great Material Continuum") ? "The Great Material Continuum" : hasTalent(c, "Expert Quartermaster") ? "Expert Quartermaster" : "";
const gearHurry = c => {
  const sc = gearScene(c);
  return (
    state.chars.some(x => x.sceneId === sc.id && !isCrew(x) && !x.ally && !x.defeated && !x.hidden) ||
    list(sc.tracks).some(t => t.kind === "challenge" && list(t.tasks).some(k => !k.done))
  );
};
// what the list offers: not their own standard issue, not an item from another era than the campaign's
function gearOffer(c) {
  const yr = +((state.campaign || {}).year || 0),
    era = x => (!x.from || !yr || yr >= x.from) && (!x.era || !yr || (x.era === "23rd" ? yr < 2300 : x.era === "24th" ? yr >= 2300 && yr < 2400 : true)),
    std = list(c.gear && c.gear.std),
    it = GEARLIST.items.filter(x => !std.includes(x.id) && !x.gm && era(x));
  return {
    item: it.filter(x => x.kind === "item" || x.kind === "trait"), // a trait kind (pattern enhancers, R87) is listed with items
    worn: it.filter(x => x.kind === "worn"),
    team: it.filter(x => x.kind === "team"),
    // with a Merchant's benefit, weapons not normally available too (Core p. 138: 1 Threat each)
    weapon: obtainableWeapons(WEAPONS()).concat(dlg.ob && dlg.ob.merchant ? list(WEAPONS()).filter(w => /not available/i.test(String(w.cost || ""))) : [])
  };
}
function obtainDlg(c, ask) {
  dlg.ob = {charId: c.id, now: gearHurry(c), picks: [], sickbay: false, deadly: false, merchant: false, cut: false, mom: null, ask: ask ? ask.id : ""};
  if (ask) dlg.ob.picks = list(ask.picks).slice(0, 8);
  obDraw();
}
function obState() {
  const o = dlg.ob,
    c = o && charById(o.charId);
  if (!c) return null;
  const cost = gearCost(o.picks, {wt: WEAPONS(), now: o.now, sickbay: o.sickbay, deadly: o.deadly, drawn: c.drawn, role: c.role, merchant: o.merchant, cutOne: o.cut && !!cutOneBy(c)}),
    maxM = Math.min(cost.opp, state.momentum || 0),
    mom = o.mom == null ? maxM : clamp(o.mom, 0, maxM);
  return {o, c, cost, maxM, mom, threat: cost.opp - mom + cost.esc + cost.rare};
}
// the load after obtaining: worn armour and teams aren't carried; a weapon or a large item counts as it is
function obOver(c, picks) {
  const add = list(picks)
    .map(p => gearPickInfo(p, WEAPONS()))
    .filter(i => i && (i.kind === "item" || i.kind === "weapon"))
    .map(i => ({large: !!i.large}));
  return gearOverList(list(c.gear && c.gear.carried).concat(add));
}
function obDraw() {
  const s = obState();
  if (!s) return;
  const {o, c, cost, maxM, mom, threat} = s,
    off = gearOffer(c),
    infos = o.picks.map(p => gearPickInfo(p, WEAPONS())),
    med = infos.some(i => i && i.medical),
    suit = o.picks.some(p => p.id === "evsuit"),
    over = obOver(c, o.picks),
    opt = (k, x) => html`<option value="${k + ":" + (x.id || x.name)}">${x.name}${k === "w" ? "" : ""}</option>`;
  const lines = cost.lines.map((l, i) => {
    const tag = {item: "Item", worn: "Worn", team: "Team", trait: "Scene trait", weapon: "Weapon"}[l.kind] || "Item",
      inf = infos[i] || {},
      what = [inf.kind === "worn" ? "Protection " + inf.prot : "", inf.large ? "Two-handed: fills both hands" : "", inf.kind === "team" || inf.kind === "trait" ? "A scene trait" : ""].filter(Boolean).join(", "),
      price = o.now ? [l.opp ? "Opp. " + l.opp : "", l.esc ? "Esc. " + l.esc : ""].filter(Boolean).join(" · ") || "Free" : "Free";
    return html`<li><span><i class="sub">${tag}</i> <b>${l.name}</b>${what ? html` <span class="sub">${what}</span>` : ""}</span><span class="obCost">${price}</span><button type="button" class="btn" data-ob="${"rm" + i}" aria-label="${"Remove " + l.name}">Remove</button></li>`;
  });
  const body = html`${o.ask ? html`<div class="row"><p class="svGear"><b>Asked for</b> on their phone.</p><button type="button" class="btn" data-ob="decline">Decline</button></div>` : ""}<label for="obTime">Time</label><select id="obTime"><option value="calm"${o.now ? "" : " selected"}>No hurry (Free)</option><option value="now"${o.now ? " selected" : ""}>Time matters (Pay the costs)</option></select>
    <label for="obAdd">Obtain</label><div class="row"><select id="obAdd"><option value="">Choose an item, armour, a team or a weapon</option>
      <optgroup label="Items">${off.item.map(x => opt("g", x))}</optgroup><optgroup label="Armour and suits">${off.worn.map(x => opt("g", x))}</optgroup>
      <optgroup label="Teams">${off.team.map(x => opt("g", x))}</optgroup><optgroup label="Weapons">${off.weapon.map(x => opt("w", x))}</optgroup></select><button type="button" class="btn" data-ob="add">Add</button></div>
    ${lines.length ? html`<ul class="gearList">${lines}</ul>` : html`<p class="sub">Nothing chosen yet.</p>`}${over ? html`<p class="gearOver">Too much to carry: ${String(over)} over. Overburdened unless something is put down.</p>` : ""}${
      o.now && med ? html`<label class="chk"><input type="checkbox" id="obSick"${o.sickbay ? " checked" : ""}> In sickbay: medical devices cost 1 less</label>` : ""
    }${o.now && merchantFor(c) ? html`<label class="chk"><input type="checkbox" id="obMerch"${o.merchant ? " checked" : ""}> ${merchantFor(c).name}'s Merchant benefit (once an adventure): no Opportunity on up to three items, and items not normally available for 1 Threat each</label>` : ""}${
      o.now && cutOneBy(c) ? html`<label class="chk"><input type="checkbox" id="obCut"${o.cut ? " checked" : ""}> ${cutOneBy(c)} (once a session): 1 less Opportunity on one item</label>` : ""
    }${o.now && suit ? html`<label class="chk"><input type="checkbox" id="obDeadly"${o.deadly ? " checked" : ""}> A mission in a deadly environment: the suit is free</label>` : ""}${
      o.now && cost.opp ? field("obMom", "Opportunity " + cost.opp + ": from Momentum, the rest adds Threat", mom, 0, maxM) : ""
    }
    <p class="svGear"><b>${o.now ? (cost.opp + cost.esc ? "Costs" : "Free") : "Free"}</b> ${
      o.now && cost.opp + cost.esc
        ? (mom ? "Momentum " + state.momentum + " to " + (state.momentum - mom) + ". " : "") + "Threat " + state.threat + " to " + (state.threat + threat) + (cost.esc ? " (Escalation " + cost.esc + ")" : "") + "."
        : "No hurry: nothing to pay."
    }</p><p class="cite">Rules: Core pp. 238 to 240.</p>`;
  const label = !o.picks.length ? "Obtain" : o.now && mom + threat ? "Obtain: " + [mom ? mom + " Momentum" : "", threat ? threat + " Threat" : ""].filter(Boolean).join(", ") : "Obtain: free";
  openDlg(o.ask ? rankName(c) + " asks for gear" : rankName(c) + " obtains gear", body, label, obApply, ev => {
    const t = ev && ev.target;
    if (!t) return;
    if (t.id === "obTime") (o.now = t.value === "now"), (o.mom = null), obDraw();
    else if (t.id === "obSick") (o.sickbay = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obDeadly") (o.deadly = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obMerch") (o.merchant = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obCut") (o.cut = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obMom") o.mom = clamp(num("obMom", mom), 0, maxM), obLabel();
  });
  $("#dlgOk").disabled = !o.picks.length;
  $("#dlgCancel").textContent = "Back";
}
// the main button follows the Momentum box without redrawing the panel (so typing isn't interrupted)
function obLabel() {
  const s = obState();
  if (!s) return;
  $("#dlgOk").textContent = s.o.now && s.mom + s.threat ? "Obtain: " + [s.mom ? s.mom + " Momentum" : "", s.threat ? s.threat + " Threat" : ""].filter(Boolean).join(", ") : "Obtain: free";
}
onDlg("ob", b => {
  const o = dlg.ob,
    v = b.dataset.ob;
  if (!o) return;
  if (v === "decline") {
    const c = charById(o.charId);
    state.gearAsks = list(state.gearAsks).filter(x => x.id !== o.ask);
    if (c) {
      notifyChar(c, "Your GM said no to the gear you asked for.");
      addLog(rankName(c) + " asked for gear: declined.", c.sceneId);
    }
    dlg.ob = null;
    save();
    closeDlg();
    if (typeof renderIncoming === "function") renderIncoming();
    return;
  }
  if (v === "add") {
    const x = String(($("#obAdd") || {}).value || "");
    if (!x) return $("#obAdd").focus();
    const [k, ...rest] = x.split(":"),
      id = rest.join(":");
    o.picks = o.picks.concat(k === "w" ? {k: "w", name: id} : {k: "g", id}).slice(0, 8);
  } else if (/^rm\d+$/.test(v)) o.picks = o.picks.filter((_, i) => i !== +v.slice(2));
  o.mom = null;
  obDraw();
});
// the Overburdened trait (p. 240): one scene trait per character, its Potency the number of items over
function gearOverTrait(c) {
  const sc = gearScene(c),
    name = rankName(c) + ": Overburdened",
    n = gearOver(c.gear),
    t = list(sc.traits).find(x => x.name === name);
  if (!n && t) sc.traits = sc.traits.filter(x => x !== t);
  else if (n && t) t.potency = n;
  else if (n) sc.traits = list(sc.traits).concat({id: uid(), name, potency: n});
}
function obApply() {
  const s = obState();
  if (!s || !s.o.picks.length) return;
  const {o, c, cost, mom, threat} = s,
    sc = gearScene(c),
    got = [];
  c.gear = c.gear || {std: [], carried: [], worn: ""};
  o.picks.forEach(p => {
    const i = gearPickInfo(p, WEAPONS());
    if (!i) return;
    got.push(i.name);
    if (i.kind === "worn") {
      const was = gearWorn(c.gear);
      c.gear.worn = i.id;
      c.protection = Math.max(0, (+c.protection || 0) - ((was && was.prot) || 0) + (i.prot || 0));
    } else if (i.kind === "team" || i.kind === "trait") {
      sc.traits = list(sc.traits).concat({id: uid(), name: i.name, potency: 1});
    } else if (i.kind === "weapon") {
      c.gear.carried = list(c.gear.carried).concat({name: i.name, large: i.large, wpn: true});
      if (!list(c.attacks).some(a => a.name === i.name)) c.attacks = list(c.attacks).concat(i.w);
      if (i.esc && !list(c.drawn).includes(i.name)) c.drawn = list(c.drawn).concat(i.name); // paid now, or free with no hurry
    } else c.gear.carried = list(c.gear.carried).concat({id: i.id});
  });
  // a medkit brings its hypospray (p. 246; Sheet row 39)
  if (hasMedkit(c.gear) && !list(c.attacks).some(a => a.name === "Anesthetic hypospray")) {
    const h = WEAPONS().find(w => w.name === "Anesthetic hypospray");
    if (h) c.attacks = list(c.attacks).concat(h);
  }
  const cutBy = cost.cut ? cutOneBy(c) : "";
  if (cutBy) c.cutUsed = state.sessionStart;
  const paid = o.now && mom + threat;
  if (paid) {
    state.momentum = Math.max(0, (state.momentum || 0) - mom);
    state.threat = (state.threat || 0) + threat;
  }
  gearOverTrait(c);
  const words = got.join(", ") + (paid ? ": " + [mom ? mom + " Momentum" : "", threat ? "+" + threat + " Threat" : ""].filter(Boolean).join(", ") + (cost.esc ? " (Escalation " + cost.esc + ")" : "") : o.now ? ": free" : ": no hurry, free") + " (Core pp. 238, 239).";
  addLog(rankName(c) + " obtains " + words + (o.now && o.merchant && merchantFor(c) ? " " + merchantFor(c).name + "'s Merchant benefit used for this adventure (Core p. 138)." : "") + (cutBy ? " " + cutBy + " used for this session." : ""), c.sceneId);
  if (o.ask) {
    state.gearAsks = list(state.gearAsks).filter(x => x.id !== o.ask);
    notifyChar(c, "Your GM gave you: " + got.join(", ") + ".");
  }
  dlg.ob = null;
  save();
  if (typeof pools === "function") pools();
  closeDlg();
  renderRoster();
  renderScene();
  if (typeof renderIncoming === "function") renderIncoming();
}

// ---- a phone asks for gear (mockups R3, R4): it waits in Incoming; Open it shows the Obtain panel with the picks filled in
function gearAskFromPhone(c, a) {
  if (!c) return;
  const picks = list(a.picks)
    .slice(0, 8)
    .map(p => (p && p.k === "w" ? {k: "w", name: String(p.name || "").slice(0, 60)} : {k: "g", id: String((p && p.id) || "").slice(0, 30)}))
    .filter(p => gearPickInfo(p, WEAPONS()));
  if (!picks.length) return;
  state.gearAsks = list(state.gearAsks)
    .filter(x => x.charId !== c.id)
    .concat({id: uid(), charId: c.id, picks})
    .slice(-6);
  save();
  if (typeof renderIncoming === "function") renderIncoming();
}
function gearAskItems() {
  return list(state.gearAsks)
    .map(x => {
      const c = charById(x.charId);
      return c
        ? {
            type: "Gear",
            need: true,
            id: x.id,
            title: c.name + " asks for gear",
            text: x.picks.map(p => (gearPickInfo(p, WEAPONS()) || {}).name).filter(Boolean).join(", ") + ". Open it to choose whether time matters and who pays.",
            btns: [["Open it", "gq", "go", x.id, 1], ["Decline", "gq", "no", x.id]]
          }
        : null;
    })
    .filter(Boolean);
}
function gearAskAct(id, v) {
  const x = list(state.gearAsks).find(y => y.id === id),
    c = x && charById(x.charId);
  if (!x) return;
  if (v === "go" && c) return obtainDlg(c, x);
  state.gearAsks = state.gearAsks.filter(y => y !== x);
  if (c) {
    notifyChar(c, "Your GM said no to the gear you asked for.");
    addLog(rankName(c) + " asked for gear: declined.", c.sceneId);
  }
  save();
  renderIncoming();
}
