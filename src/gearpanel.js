// The GM's Gear panel for a character (mockup R1): standard issue on one line, what they carry (2 of 2) and what they wear.
// Putting something down is free. A character made before gear lists, or all at once, gets "Fill standard gear" (from
// their rank and role, and their career: Starfleet, another military or a civilian, guessed from whether they have a rank).
// Personal Effects (Core p. 150): name the item, and it's carried from the start (ruling R168). Edit standard issue: the GM's variations for other
// cultures (p. 239: armour, disruptors) and items a species or trait needs (p. 141). Obtaining anything new is the Obtain
// gear panel (mockup R2).
const campYear = () => +((state.campaign || {}).year || 0);
// the Fill options from the panel's choices (dlg.gearMajor, gearCareer, gearArm), for this character
function gearFillOpts(c) {
  const byRole = !!DUTY_ROLE[c.role],
    car = dlg.gearMajorFor === c.id ? dlg.gearCareer : rankOf(c) ? "starfleet" : "civilian";
  return {
    role: c.role || "",
    rank: c.rank || "",
    major: byRole || dlg.gearMajorFor !== c.id ? "" : dlg.gearMajor,
    starfleet: car === "starfleet",
    military: car === "military",
    sidearm: dlg.gearArm,
    talents: list(c.special).map(x => x.name),
    traits: list(c.traits),
    species: speciesName(c)
  };
}
function gearDlg(c) {
  dlg.gearFor = c.id;
  const g = c.gear,
    pe = hasTalent(c, "Personal Effects");
  let body;
  if (!g) {
    // the role decides the duty when it can; otherwise the career's major department, guessed and shown to confirm
    const byRole = !!DUTY_ROLE[c.role];
    if (dlg.gearMajorFor !== c.id) (dlg.gearMajorFor = c.id), (dlg.gearMajor = gearGuessMajor(c)), (dlg.gearCareer = rankOf(c) ? "starfleet" : "civilian"), (dlg.gearArm = MIL_SIDEARMS[0]);
    const sg = startingGear(gearFillOpts(c)),
      opts = (id, label, cur, rows) => html`<label for="${id}">${label}</label><select id="${id}">${rows.map(([v, n]) => html`<option value="${v}"${cur === v ? " selected" : ""}>${n}</option>`)}</select>`;
    body = html`${opts("gearCareer", "Their career", dlg.gearCareer, [
      ["starfleet", "Starfleet"],
      ["military", "Another military"],
      ["civilian", "Civilian"]
    ])}${dlg.gearCareer === "military" ? opts("gearArm", "Their sidearm", dlg.gearArm, MIL_SIDEARMS.map(n => [n, n])) : ""}${
      byRole
        ? ""
        : opts("gearMajor", "Their career's major department (a guess from their highest department: check it)", dlg.gearMajor, [
            ["security", "Security"],
            ["engineering", "Engineering"],
            ["medicine", "Medicine"],
            ["", "Another department"]
          ])
    }<p>No gear list yet. From ${byRole ? "their rank and role" : "their rank and major department"}, standard issue would be:</p>
      <p class="svGear"><b>Standard</b> ${gearStdNames(sg.gear).join(", ")}.${sg.weapons.length ? " Weapons: " + sg.weapons.join(", ") + "." : " No sidearm."}</p>
      <p class="sub">A character whose species, a trait or a disability makes ordinary conditions hard also gets what they need as standard: add it with Edit standard issue after filling.</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-gear="fill">Fill standard gear</button></div><p class="cite">Rules: Core p. 141.</p>`;
  } else if (dlg.gearEdit === c.id) {
    const std = list(g.std),
      stdw = list(g.stdw),
      rows = std.map(id => ["g", id, gearName({id})]).concat(list(g.stdx).map((n, i) => ["x", i, n])),
      addable = GEARLIST.items.filter(x => x.kind !== "team" && !std.includes(x.id)),
      ws = list(c.attacks).filter(a => a && a.name && !/^unarmed/i.test(a.name)),
      more = WEAPONS().filter(w => w.name !== "Unarmed strike" && !ws.some(a => a.name === w.name));
    body = html`<p class="sub">Standard issue is always on hand and costs nothing. Other cultures' standard kit can differ, such as armour or a disruptor: you decide.</p>
      <p class="lbl">Standard issue, besides uniform, communicator and tricorder</p>${
        rows.length
          ? html`<ul class="gearList">${rows.map(([k, v, n]) => html`<li><span>${n}</span><button type="button" class="btn" data-gear="${(k === "g" ? "grm:" : "xrm") + v}" aria-label="${"Remove " + n}">Remove</button></li>`)}</ul>`
          : html`<p class="sub">Nothing more.</p>`
      }${
        addable.length
          ? html`<label for="gearStdG">Add from the gear list</label><div class="row"><select id="gearStdG">${addable.map(x => html`<option value="${x.id}">${x.name}${x.kind === "worn" ? ", worn" : ""}</option>`)}</select><button type="button" class="btn" data-gear="gadd">Add</button></div>`
          : ""
      }<label for="gearStdX">Or name one: a species need, a talent's item</label><div class="row"><input id="gearStdX" maxlength="60" placeholder="Breathing apparatus"><button type="button" class="btn" data-gear="xadd">Add</button></div>
      <p class="lbl">Standard weapons: no Escalation to draw them</p>${
        ws.length ? ws.map(a => html`<label class="chk"><input type="checkbox" data-gstdw="${a.name}"${stdw.includes(a.name) ? " checked" : ""}> ${a.name}</label>`) : html`<p class="sub">No weapons yet.</p>`
      }${
        more.length
          ? html`<label for="gearStdW">Add a weapon as standard issue</label><div class="row"><select id="gearStdW">${more.map(w => html`<option>${w.name}</option>`)}</select><button type="button" class="btn" data-gear="wadd">Add</button></div>`
          : ""
      }<div class="trkBtns"><button type="button" class="btn pri" data-gear="done">Done</button></div><p class="cite">Rules: Core pp. 141, 239.</p>`;
  } else {
    const w = gearWorn(g),
      over = gearOver(g),
      wear = list(g.std).map(gearItem).filter(x => x && x.kind === "worn" && x.id !== g.worn);
    body = html`<p class="svGear"><b>Standard</b> ${gearStdNames(g).join(", ")}. Always on hand.</p>${
      campYear() >= 3100 && !g.civ && !g.mil ? html`<p class="sub">Their uniform deploys an environment suit when needed (32nd century, Technical Manual).</p>` : ""
    }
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
      }${wear.length ? html`<div class="row">${wear.map(x => html`<button type="button" class="btn" data-gear="${"wear:" + x.id}">${"Put on " + x.name.toLowerCase()}</button>`)}</div>` : ""}${
        pe
          ? html`<label for="gearPE">Personal Effects: which item?</label><div class="row"><input id="gearPE" maxlength="60" placeholder="Grandmother's tricorder"><button type="button" class="btn" data-gear="pe">Carry it</button></div>`
          : ""
      }<div class="row"><button type="button" class="btn" data-gear="edit">Edit standard issue</button></div><p class="cite">Rules: Core pp. 141, 240, 244.</p>`;
  }
  openDlg(rankName(c) + "'s gear", body, g && dlg.gearEdit !== c.id ? "Obtain gear" : null, g && dlg.gearEdit !== c.id ? () => obtainDlg(c) : null, ev => {
    const t = ev && ev.target;
    if (!t) return;
    if (t.id === "gearMajor") (dlg.gearMajor = t.value), gearDlg(c);
    else if (t.id === "gearCareer") (dlg.gearCareer = t.value), gearDlg(c);
    else if (t.id === "gearArm") (dlg.gearArm = t.value), gearDlg(c);
    else if (t.dataset && t.dataset.gstdw && c.gear) {
      const n = t.dataset.gstdw;
      c.gear.stdw = t.checked ? list(c.gear.stdw).filter(x => x !== n).concat(n) : list(c.gear.stdw).filter(x => x !== n);
      gearChanged(c, rankName(c) + ": " + n + (t.checked ? " is a standard weapon." : " is no longer a standard weapon."));
    }
  });
  $("#dlgCancel").textContent = "Close";
}
function gearChanged(c, words) {
  if (words) addLog(words, c.sceneId);
  // a medkit holds the hypospray (Core p. 242): with no medkit left, the hypospray goes from their weapons,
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
    const sg = startingGear(gearFillOpts(c));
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
  if (v === "edit" || v === "done") {
    dlg.gearEdit = v === "edit" ? c.id : "";
    return gearDlg(c);
  }
  if (v === "gadd") {
    const id = String(($("#gearStdG") || {}).value || "");
    if (!gearItem(id) || list(g.std).includes(id)) return;
    g.std = list(g.std).concat(id).slice(0, 12);
    return gearChanged(c, rankName(c) + ": " + gearName({id}) + " is standard issue.");
  }
  if (/^grm:/.test(v)) {
    const id = v.slice(4);
    if (!list(g.std).includes(id)) return;
    g.std = g.std.filter(x => x !== id);
    return gearChanged(c, rankName(c) + ": " + gearName({id}) + " is no longer standard issue.");
  }
  if (v === "xadd") {
    const n = String(($("#gearStdX") || {}).value || "").trim().slice(0, 60);
    if (!n) return $("#gearStdX").focus();
    if (list(g.stdx).includes(n)) return gearDlg(c);
    g.stdx = list(g.stdx).concat(n).slice(0, 6);
    return gearChanged(c, rankName(c) + ": " + n + " is standard issue.");
  }
  if (/^xrm\d+$/.test(v)) {
    const n = list(g.stdx)[+v.slice(3)];
    if (!n) return;
    g.stdx = g.stdx.filter(x => x !== n);
    return gearChanged(c, rankName(c) + ": " + n + " is no longer standard issue.");
  }
  if (v === "wadd") {
    const n = String(($("#gearStdW") || {}).value || ""),
      w = WEAPONS().find(x => x.name === n);
    if (!w) return;
    if (!list(c.attacks).some(a => a.name === n)) c.attacks = list(c.attacks).concat(w);
    g.stdw = list(g.stdw).filter(x => x !== n).concat(n).slice(0, 6);
    return gearChanged(c, rankName(c) + ": " + n + " is a standard weapon.");
  }
  if (/^wear:/.test(v)) {
    const i = gearItem(v.slice(5));
    if (!i || i.kind !== "worn" || !list(g.std).includes(i.id)) return;
    const was = gearWorn(g);
    g.worn = i.id;
    c.protection = Math.max(0, (+c.protection || 0) - ((was && was.prot) || 0) + (i.prot || 0));
    return gearChanged(c, rankName(c) + " put on the " + i.name.toLowerCase() + " (standard issue): Protection " + c.protection + ".");
  }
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

// ---- Obtain gear (mockup R2; R4 when a phone asked). Time first: no hurry costs no Opportunity; time matters (the default
// with a hostile NPC in the scene or a challenge under way, her answer of 12-18) pays each pick's Opportunity from Momentum
// or Threat. Its Escalation adds Threat either way (ruling R83). What's added: items carried, armour worn (one at a time), weapons (carried and in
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
    merch = !!(dlg.ob && (dlg.ob.merchant || dlg.ob.gmOk)),
    lab = labOk(c),
    // with a Merchant's benefit (Core p. 138: 1 Threat each) or the GM's say-so (p. 239: usually after a task), rarer items (gm) too; a lab only while one can be set up
    it = GEARLIST.items.filter(x => !std.includes(x.id) && (!x.gm || merch) && era(x) && (x.id !== "lab" || lab.ok));
  return {
    item: it.filter(x => x.kind === "item" || x.kind === "trait"), // a trait kind (a science lab) is listed with items
    worn: it.filter(x => x.kind === "worn"),
    team: it.filter(x => x.kind === "team"),
    // and weapons not normally available, the same two ways
    weapon: obtainableWeapons(WEAPONS()).concat(merch ? list(WEAPONS()).filter(w => /not available/i.test(String(w.cost || ""))) : [])
  };
}
// science labs (Core p. 189): each player once a scene, and all of them together up to the ship's Science a mission; ruling R169 (state.labs: those set up this mission,
// cleared when it ends). Modular Laboratories (p. 224) makes the first free and the second cost 1.
function labOk(c) {
  const sc = gearScene(c),
    sh = typeof crewShip === "function" ? crewShip() : null,
    max = sh ? +((sh.departments || {}).science || 0) : null,
    used = list(state.labs).length;
  return {ok: !list(state.labs).some(l => l.sceneId === sc.id && (!l.by || l.by === c.id)) && (max == null || used < max), used, max, modular: !!sh && hasTalent(sh, "Modular Laboratories")};
}
// an NPC in the scene who sells illegal goods: Illicit Goods (the Orion smuggler, A&A p. 83) or Opportunity Plus Instinct
// Equals Profit (Nalok, A&A p. 59). Obtaining one or more items from them adds 2 Threat, whether time matters or not.
const ILLICIT = ["Illicit Goods", "Opportunity Plus Instinct Equals Profit"];
const illicitSeller = c => {
  const sc = gearScene(c);
  for (const x of state.chars.filter(x => x.sceneId === sc.id && !isCrew(x) && !isShip(x) && !x.defeated && !x.hidden)) {
    const r = ILLICIT.find(n => list(x.special).some(sp => talentKey(sp.name) === talentKey(n)));
    if (r) return {who: x, rule: r};
  }
  return null;
};
function obtainDlg(c, ask) {
  // suit32: a 32nd-century uniform deploys an environment suit (Technical Manual p. 43): ticked for a Starfleet uniform. For
  // another service the GM ticks it if they are as well equipped
  dlg.ob = {charId: c.id, now: gearHurry(c), picks: [], sickbay: false, deadly: false, merchant: false, cut: false, mom: null, ask: ask ? ask.id : "", uarm: false, gmOk: false, suit32: campYear() >= 3100 && !(c.gear && (c.gear.civ || c.gear.mil)), illicit: false, labName: ""};
  if (ask) dlg.ob.picks = list(ask.picks).slice(0, 8);
  obDraw();
}
function obState() {
  const o = dlg.ob,
    c = o && charById(o.charId);
  if (!c) return null;
  const lab = labOk(c),
    seller = o.illicit ? illicitSeller(c) : null,
    cost = gearCost(o.picks, {
      wt: WEAPONS(),
      now: o.now,
      sickbay: o.sickbay,
      deadly: o.deadly,
      drawn: c.drawn,
      role: c.role,
      merchant: o.merchant,
      gmOk: o.gmOk,
      noEsc: o.oon && oonOk(c, state.missionNo || 1),
      cutOne: o.cut && !!cutOneBy(c),
      uniformArmour: o.uarm,
      suit32: o.suit32 && campYear() >= 3100,
      rep: /^exocomp$/i.test(speciesName(c)), // the micro-replicator (Species p. 46; R130)
      labs: lab.used,
      modular: lab.modular
    }),
    maxM = Math.min(cost.opp, state.momentum || 0),
    mom = o.mom == null ? maxM : clamp(o.mom, 0, maxM),
    ill = seller ? 2 : 0;
  return {o, c, cost, maxM, mom, ill, seller, threat: cost.opp - mom + cost.esc + cost.rare + ill};
}
// the load after obtaining: worn armour and teams aren't carried; a weapon or a large item counts as it is
function obOver(c, picks) {
  const add = list(picks)
    .map(p => gearPickInfo(p, WEAPONS()))
    .filter(i => i && (i.kind === "item" || i.kind === "weapon"))
    .map(i => ({large: !!i.large, count: i.count}));
  return gearOverList(list(c.gear && c.gear.carried).concat(add));
}
function obDraw() {
  const s = obState();
  if (!s) return;
  const {o, c, cost, maxM, mom, threat, seller} = s,
    off = gearOffer(c),
    infos = o.picks.map(p => gearPickInfo(p, WEAPONS())),
    med = infos.some(i => i && i.medical),
    suit = o.picks.some(p => p.id === "evsuit"),
    arm = infos.some(i => i && i.id === "armour" && i.esc),
    lab = o.picks.some(p => p.id === "lab"),
    sell = illicitSeller(c),
    pay = mom + threat,
    over = obOver(c, o.picks),
    opt = (k, x) => html`<option value="${k + ":" + (x.id || x.name)}">${x.name}${k === "w" ? "" : ""}</option>`;
  const lines = cost.lines.map((l, i) => {
    const tag = {item: "Item", worn: "Worn", team: "Team", trait: "Scene trait", weapon: "Weapon"}[l.kind] || "Item",
      inf = infos[i] || {},
      what = [inf.kind === "worn" ? "Protection " + inf.prot : "", inf.large ? "Two-handed: fills both hands" : "", inf.count > 1 ? "Counts as " + inf.count + " items carried" : "", inf.kind === "team" || inf.kind === "trait" ? "A scene trait" + (inf.potency > 1 ? ", Potency " + inf.potency : "") : ""].filter(Boolean).join(", "),
      price = [l.rep ? "1 Stress" : l.opp ? "Opp. " + l.opp : "", l.esc ? "Esc. " + l.esc : "", l.rare ? "1 Threat" : ""].filter(Boolean).join(" · ") || "Free",
      // an item needed for the task ahead is the GM's to grant free (Core p. 238): one at a time, only when time matters
      // an Exocomp replicates it for 1 Stress instead of its Opportunity (Species p. 46; R130), while the Stress track has room
      rep = l.repOk ? html`<button type="button" class="btn" data-ob="${"rep" + i}" aria-pressed="${String(!!l.rep)}"${!l.rep && (c.stress || 0) + cost.stress >= (c.stressMax || 0) ? " disabled" : ""} aria-label="${"Replicate " + l.name + " for 1 Stress"}">1 Stress</button>` : "",
      need = o.now && (l.need || l.opp) ? html`<button type="button" class="btn" data-ob="${"need" + i}" aria-pressed="${String(!!l.need)}" aria-label="${"Needed for the task ahead: " + l.name + ", no Opportunity cost"}">Needed</button>` : "";
    return html`<li><span><i class="sub">${tag}</i> <b>${l.name}</b>${what ? html` <span class="sub">${what}</span>` : ""}</span><span class="obCost">${price}</span>${rep}${need}<button type="button" class="btn" data-ob="${"rm" + i}" aria-label="${"Remove " + l.name}">Remove</button></li>`;
  });
  const lb = labOk(c),
    body = html`${o.ask ? html`<div class="row"><p class="svGear"><b>Asked for</b> on their phone.</p><button type="button" class="btn" data-ob="decline">Decline</button></div>` : ""}<label for="obTime">Time</label><select id="obTime"><option value="calm"${o.now ? "" : " selected"}>No hurry (No Opportunity cost)</option><option value="now"${o.now ? " selected" : ""}>Time matters (Pay the costs)</option></select>
    <label for="obAdd">Obtain</label><div class="row"><select id="obAdd"><option value="">Choose an item, armour, a team or a weapon</option>
      <optgroup label="Items">${off.item.map(x => opt("g", x))}</optgroup><optgroup label="Armour and suits">${off.worn.map(x => opt("g", x))}</optgroup>
      <optgroup label="Teams">${off.team.map(x => opt("g", x))}</optgroup><optgroup label="Weapons">${off.weapon.map(x => opt("w", x))}</optgroup></select><button type="button" class="btn" data-ob="add">Add</button></div>
    ${lines.length ? html`<ul class="gearList">${lines}</ul>` : html`<p class="sub">Nothing chosen yet.</p>`}${over ? html`<p class="gearOver">Too much to carry: ${String(over)} over. Overburdened unless something is put down.</p>` : ""}${
      lab
        ? html`<label for="obLab">Which lab? Name it for its field</label><input id="obLab" maxlength="40" placeholder="Genetics Lab" value="${o.labName}"><p class="sub">A Potency 2 scene trait. Labs this mission: ${String(lb.used)}${lb.max == null ? "" : " of " + lb.max + " (the ship's Science)"}; one a scene.${lb.modular ? " Modular Laboratories: the first costs nothing, the second 1." : ""}</p>`
        : ""
    }${o.now && med ? html`<label class="chk"><input type="checkbox" id="obSick"${o.sickbay ? " checked" : ""}> In sickbay: medical devices cost 1 less</label>` : ""}${
      o.now && merchantFor(c) ? html`<label class="chk"><input type="checkbox" id="obMerch"${o.merchant ? " checked" : ""}> ${merchantFor(c).name}'s Merchant benefit (once an adventure): no Opportunity on up to three items, and items not normally available, adding 1 Threat each</label>` : ""
    }${html`<label class="chk"><input type="checkbox" id="obGm"${o.gmOk ? " checked" : ""}> List rarer items too: you allow them, usually after a task to make, find or negotiate for one</label>`
    }${o.now && cutOneBy(c) ? html`<label class="chk"><input type="checkbox" id="obCut"${o.cut ? " checked" : ""}> ${cutOneBy(c)} (once a session): 1 less Opportunity on one item</label>` : ""}${
      o.now && suit ? html`<label class="chk"><input type="checkbox" id="obDeadly"${o.deadly ? " checked" : ""}> A mission in a deadly environment: you may waive the suit's cost</label>` : ""
    }${o.now && suit && campYear() >= 3100 ? html`<label class="chk"><input type="checkbox" id="obSuit32"${o.suit32 ? " checked" : ""}> A 32nd-century Starfleet uniform, or one as well equipped, deploys one when needed: the suit is free</label>` : ""}${
      arm ? html`<label class="chk"><input type="checkbox" id="obUArm"${o.uarm ? " checked" : ""}> Armour is part of their culture's standard uniform, as for Klingons and Cardassians: no Escalation</label>` : ""
    }${(cost.esc || o.oon) && oonOk(c, state.missionNo || 1) ? html`<label class="chk"><input type="checkbox" id="obOon"${o.oon ? " checked" : ""}> Out of Necessity (once a mission): no Escalation (Species p. 61)</label>` : ""}${sell && o.picks.length ? html`<label class="chk"><input type="checkbox" id="obIll"${o.illicit ? " checked" : ""}> Bought from the seller with ${sell.rule}: adds 2 Threat</label>` : ""}${
      o.now && cost.opp ? field("obMom", "Opportunity " + cost.opp + ": from Momentum, the rest adds Threat", mom, 0, maxM) : ""
    }
    <p class="svGear"><b>${pay ? "Costs" : "Free"}</b> ${
      pay
        ? (mom ? "Momentum " + state.momentum + " to " + (state.momentum - mom) + ". " : "") + "Threat " + state.threat + " to " + (state.threat + threat) + (cost.esc ? " (Escalation " + cost.esc + ")" : "") + (seller ? " (2 for dealing with " + seller.who.name + ")" : "") + "."
        : o.now ? "Nothing to pay." : "No hurry: nothing to pay."
    }</p><p class="cite">Rules: Core pp. 238 to 240.</p>`;
  const label = !o.picks.length ? "Obtain" : pay ? "Obtain: " + [mom ? mom + " Momentum" : "", threat ? threat + " Threat" : ""].filter(Boolean).join(", ") : "Obtain: free";
  openDlg(o.ask ? rankName(c) + " asks for gear" : rankName(c) + " obtains gear", body, label, obApply, ev => {
    const t = ev && ev.target;
    if (!t) return;
    if (t.id === "obTime") (o.now = t.value === "now"), (o.mom = null), obDraw();
    else if (t.id === "obSick") (o.sickbay = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obDeadly") (o.deadly = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obSuit32") (o.suit32 = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obUArm") (o.uarm = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obIll") (o.illicit = t.checked), obDraw();
    else if (t.id === "obOon") (o.oon = t.checked), obDraw();
    else if (t.id === "obMerch" || t.id === "obGm") {
      if (t.id === "obGm") o.gmOk = t.checked;
      else o.merchant = t.checked;
      // with neither the Merchant nor the GM's say-so, rarer items come off the list
      if (!o.merchant && !o.gmOk) o.picks = o.picks.filter(p => (i => !i || !((i.kind === "weapon" && /not available/i.test(String((i.w || {}).cost || ""))) || (i.kind !== "weapon" && i.gm)))(gearPickInfo(p, WEAPONS())));
      (o.mom = null), obDraw();
    } else if (t.id === "obCut") (o.cut = t.checked), (o.mom = null), obDraw();
    else if (t.id === "obLab") o.labName = String(t.value || "").slice(0, 40);
    else if (t.id === "obMom") o.mom = clamp(num("obMom", mom), 0, maxM), obLabel();
  });
  $("#dlgOk").disabled = !o.picks.length;
  $("#dlgCancel").textContent = "Back";
}
// the main button follows the Momentum box without redrawing the panel (so typing isn't interrupted)
function obLabel() {
  const s = obState();
  if (!s) return;
  $("#dlgOk").textContent = s.mom + s.threat ? "Obtain: " + [s.mom ? s.mom + " Momentum" : "", s.threat ? s.threat + " Threat" : ""].filter(Boolean).join(", ") : "Obtain: free";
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
    if (id === "lab" && o.picks.some(p => p.id === "lab")) return obDraw(); // one lab a scene (Core p. 189)
    o.picks = o.picks.concat(k === "w" ? {k: "w", name: id} : {k: "g", id}).slice(0, 8);
  } else if (/^need\d+$/.test(v)) o.picks = o.picks.map((p, i) => (i === +v.slice(4) ? Object.assign({}, p, {need: !p.need}) : p));
  else if (/^rep\d+$/.test(v)) o.picks = o.picks.map((p, i) => (i === +v.slice(3) ? Object.assign({}, p, {rep: !p.rep}) : p));
  else if (/^rm\d+$/.test(v)) o.picks = o.picks.filter((_, i) => i !== +v.slice(2));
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
  const {o, c, cost, mom, threat, seller} = s,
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
    } else if (i.id === "lab") {
      // a science lab (Core p. 189): named for its field, Potency 2; counted for the mission
      const n = String(o.labName || "").trim().slice(0, 40) || "Science Lab";
      got[got.length - 1] = n;
      sc.traits = list(sc.traits).concat({id: uid(), name: n, potency: i.potency || 2});
      state.labs = list(state.labs).concat({sceneId: sc.id, name: n, by: c.id});
    } else if (i.kind === "team" || i.kind === "trait") {
      sc.traits = list(sc.traits).concat({id: uid(), name: i.name, potency: i.potency || 1});
    } else if (i.kind === "weapon") {
      c.gear.carried = list(c.gear.carried).concat({name: i.name, large: i.large, wpn: true});
      if (!list(c.attacks).some(a => a.name === i.name)) c.attacks = list(c.attacks).concat(i.w);
      if (i.esc && !list(c.drawn).includes(i.name)) c.drawn = list(c.drawn).concat(i.name); // paid now
    } else c.gear.carried = list(c.gear.carried).concat({id: i.id});
  });
  // a medkit brings its hypospray (Core p. 242)
  if (hasMedkit(c.gear) && !list(c.attacks).some(a => a.name === "Anesthetic hypospray")) {
    const h = WEAPONS().find(w => w.name === "Anesthetic hypospray");
    if (h) c.attacks = list(c.attacks).concat(h);
  }
  const oon = o.oon && oonOk(c, state.missionNo || 1);
  if (oon) c.oonM = state.missionNo || 1;
  const cutBy = cost.cut ? cutOneBy(c) : "";
  if (cutBy) c.cutUsed = state.sessionStart;
  // the micro-replicator's Stress (Species p. 46; R130)
  const repd = cost.lines.filter(l => l.rep).map(l => l.name);
  if (repd.length) c.stress = Math.min(c.stressMax || 0, (c.stress || 0) + repd.length);
  const paid = mom + threat > 0;
  if (paid) {
    state.momentum = Math.max(0, (state.momentum || 0) - mom);
    state.threat = (state.threat || 0) + threat;
  }
  gearOverTrait(c);
  const words = got.join(", ") + (paid ? ": " + [mom ? mom + " Momentum" : "", threat ? "+" + threat + " Threat" : ""].filter(Boolean).join(", ") + (cost.esc ? " (Escalation " + cost.esc + ")" : "") : o.now ? ": free" : ": no hurry, free") + " (Core pp. 238, 239).";
  const needed = cost.lines.filter(l => l.need).map(l => l.name);
  addLog(
    rankName(c) +
      " obtains " +
      words +
      (needed.length ? " Needed for the task ahead, so no Opportunity cost: " + needed.join(", ") + "." : "") +
      (repd.length ? " Replicated with the micro-replicator: " + repd.join(", ") + ", " + repd.length + " Stress (Species p. 46)." : "") +
      (seller ? " Bought from " + seller.who.name + " (" + seller.rule + "): 2 Threat of it." : "") +
      (o.now && o.merchant && merchantFor(c) ? " " + merchantFor(c).name + "'s Merchant benefit used for this adventure (Core p. 138)." : "") +
      (oon ? " Out of Necessity, used for this mission: no Escalation (Species p. 61)." : "") +
      (cutBy ? " " + cutBy + " used for this session." : ""),
    c.sceneId
  );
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
