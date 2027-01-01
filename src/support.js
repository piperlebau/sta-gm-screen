// ---- supporting characters, built together at the table (Core pp. 146-147). Improvements when brought back; Crew Support per adventure.
const SUP = {
  normal: {attrs: [10, 9, 9, 8, 8, 7], depts: [4, 3, 2, 2, 1, 1], focuses: 3, values: 0, cost: 1},
  supervisory: {attrs: [10, 10, 9, 9, 8, 8], depts: [4, 4, 3, 2, 2, 1], focuses: 4, values: 1, cost: 2}
};
const SUP_RANKS = [
  "Crewman 3rd Class",
  "Crewman 2nd Class",
  "Crewman 1st Class",
  "Petty Officer 3rd Class",
  "Petty Officer 2nd Class",
  "Petty Officer 1st Class",
  "Chief Petty Officer",
  "Ensign",
  "Lieutenant (junior grade)",
  "Lieutenant"
];
const SUP_TRAITS = [
  "Starfleet Enlisted Crew",
  "Engineer",
  "Medic",
  "Nurse",
  "Security Officer",
  "Science Specialist",
  "Diplomatic Aide",
  "Pilot",
  "Technician",
  "Counselor"
];
function crewSupport() {
  state.crewSupport = state.crewSupport || {limit: 0, used: 0};
  state.crewSupport.deptUsed = state.crewSupport.deptUsed || {};
  const sh = state.chars.find(x => isShip(x) && x.side !== "gm" && x.crewSupport),
    cs = state.crewSupport;
  // the ship's allotment (Core p. 186), taken again when the crew's ship changes or its figure does (a refit, a new
  // talent); a number the GM typed in stays until then. Saves from before 2026-12-03 have no "from": copied as before.
  if (sh && (!cs.limit || (cs.from && (cs.from !== sh.id || cs.base !== sh.crewSupport)))) {
    cs.limit = sh.crewSupport;
    cs.from = sh.id;
    cs.base = sh.crewSupport;
  } else if (sh && !cs.from) {
    cs.from = sh.id;
    cs.base = sh.crewSupport;
  }
  return cs;
}
// the crew's ship whose Crew Support counts (develop.js crewShip is the crew's ship for development)
const csShip = () => state.chars.find(x => isShip(x) && x.side !== "gm" && x.crewSupport) || null;
// Supervisor (Core p. 157): +1 Crew Support for each main character with it, twice that aboard a ship with Abundant
// Personnel (p. 196). Added on top of the limit, which the GM can still change.
function supervisorBonus() {
  const by = state.chars.filter(x => x.kind === "pc" && hasTalent(x, "Supervisor")),
    sh = csShip();
  return {n: by.length * (sh && hasTalent(sh, "Abundant Personnel") ? 2 : 1), by: by.map(x => x.name)};
}
const csLimit = () => (crewSupport().limit ? crewSupport().limit + supervisorBonus().n : 0);
// Abundant Personnel (p. 196): a new supporting character may take 1 more Crew Support for an improvement at once
const abundant = () => !!csShip() && hasTalent(csShip(), "Abundant Personnel");
// Crew Support for one department's supporting characters only: Dedicated Personnel, an Advanced Medical Ward (Core pp. 219
// and 220; the ship's crewFor from the ship builder, rules.js). It is used before the ship's general Crew Support.
const csDeptPools = () => (state.chars.find(x => isShip(x) && x.side !== "gm" && x.crewFor && Object.keys(x.crewFor).length) || {}).crewFor || {};
const csDeptLeft = dept => Math.max(0, (csDeptPools()[dept] || 0) - (crewSupport().deptUsed[dept] || 0));
// a supporting character's department: the one picked when they were made, or their highest rating
const supDept = c => c.dept || DEPT.reduce((a, k) => ((c.departments || {})[k] > ((c.departments || {})[a] || 0) ? k : a), DEPT[0]);
// spend Crew Support for a supporting character of dept: the department's own pool first. Returns how much came from it.
function csSpend(dept, cost) {
  const cs = crewSupport(),
    own = Math.min(cost, csDeptLeft(dept));
  if (own) cs.deptUsed[dept] = (cs.deptUsed[dept] || 0) + own;
  cs.used += cost - own;
  return own;
}
const csLogText = (dept, own) => {
  const cs = crewSupport();
  return "Crew Support " + cs.used + (cs.limit ? " of " + csLimit() : "") + (own ? ", and " + own + " from the " + cap(dept) + "-only Crew Support" : "") + ".";
};
function csLine(cost, dept) {
  const cs = crewSupport(),
    pools = csDeptPools(),
    own = dept ? Math.min(cost || 0, csDeptLeft(dept)) : 0,
    rest = (cost || 0) - own;
  return html`<div class="srow" style="margin:8px 0"><span class="sub">Crew Support this adventure: <b>${cs.used}</b> used of</span>
    <input id="csLim" type="number" inputmode="numeric" min="0" max="20" value="${cs.limit}" style="width:64px" aria-label="Crew Support limit">${
      cs.limit && supervisorBonus().n ? html`<span class="sub">+ ${supervisorBonus().n} (Supervisor: ${supervisorBonus().by.join(", ")})</span>` : ""
    }
    <button type="button" class="btn" data-sw="csReset">New adventure</button>
    ${rest && cs.limit && cs.used + rest > csLimit() ? html`<span class="alert">This would go over the limit.</span>` : ""}</div>${
      // Ship's Doctor (Core p. 137): the ship can't use Crew Support to bring in medical supporting characters
      dept === "medicine" && state.chars.some(x => x.kind === "pc" && hasRole(x, "doctor"))
        ? html`<p class="alert">The crew has a Ship's Doctor: Crew Support can't bring in a medical supporting character (Core p. 137).</p>`
        : ""
    }
    ${Object.keys(pools).map(k => html`<p class="sub">${cap(k)} supporting characters only: ${cs.deptUsed[k] || 0} used of ${pools[k]}${own && k === dept ? html`. This one uses ${own} of it.` : "."}</p>`)}
    <p class="hint">The ship's Crew Support caps how many supporting characters can be brought into one adventure (a supervisory one counts as 2). Core pp. 146 to 147.</p>`;
}
// supporting characters that need no Crew Support (Core pp. 219 and 222; Species p. 26): a Bynar character's partner, the
// ship's Emergency Medical Hologram, and its Advanced Emergency Crew Holograms
const bynarFor = () => state.chars.find(x => x.kind === "pc" && /^bynar$/i.test(speciesName(x)) && !state.chars.some(y => y.partnerOf === x.id)) || null;
const emhShip = () => (csShip() && hasTalent(csShip(), "Emergency Medical Hologram") && !state.chars.some(x => x.emh) ? csShip() : null);
// Advanced Emergency Crew Holograms: half the ship's Computers, rounded up
const holoCap = sh => Math.ceil((((sh && sh.systems) || {}).computers || 0) / 2);
const holoShip = () => (csShip() && hasTalent(csShip(), "Advanced Emergency Crew Holograms") && state.chars.filter(x => x.aech).length < holoCap(csShip()) ? csShip() : null);
// Long-Term Mission (Technical Manual p. 14): a new supporting character may add 1 to one department
const ltmShip = () => !!csShip() && list(csShip().traits).includes("Long-Term Mission");
const supFree = () => (dlg.sw && dlg.sw.bynar ? "Bynar Pair" : dlg.sw && dlg.sw.aech ? "Advanced Emergency Crew Holograms" : "");
// the EMH (Core p. 222): its Mark by the campaign year (Mark II 2374, III 2377, IV 2380), the changes adding up
function emhChar(year) {
  const y = +year || 2371,
    mk = y >= 2380 ? 4 : y >= 2377 ? 3 : y >= 2374 ? 2 : 1,
    tal = n => {
      const t = DATA.find(x => x.section === "talents" && x.title === n);
      return {name: n, text: t ? t.summary : ""};
    };
  return {
    id: uid(),
    kind: "support",
    name: "Emergency Medical Hologram" + (mk > 1 ? " Mark " + ["", "I", "II", "III", "IV"][mk] : ""),
    sceneId: cur().id,
    attributes: {control: 10, daring: 9, fitness: 8, insight: 8, presence: 7 + (mk >= 2 ? 1 : 0), reason: 10},
    departments: {command: 1, conn: 2, engineering: 2, security: 1, medicine: 4 + (mk >= 3 ? 1 : 0), science: 4},
    focuses: ["Emergency Medicine", "Infectious Diseases", "Surgery", "Xenobiology"],
    values: [],
    traits: ["Hologram", "Emergency Medical Hologram"],
    species: "",
    rank: "",
    dept: "medicine",
    supervisory: false,
    improved: {},
    stress: 0,
    stressMax: 0,
    det: 0,
    protection: 0,
    injuries: [],
    defeated: false,
    acted: false,
    attacks: [],
    special: [tal("First Response"), tal("Triage")].concat(mk >= 4 ? [tal("Technical Expertise")] : []),
    notes: "The ship's EMH: no Crew Support, and it does not improve when brought in. It can only go where the ship has holo-emitters.",
    emh: true,
    page: 222
  };
}
function spInfo(title) {
  const e = DATA.find(x => x.section === "species" && x.title === title);
  if (!e) return null;
  const t = String(e.cost || "").toLowerCase(),
    names = ATTR.filter(a => t.includes(a));
  let b = {fixed: names, choose: 0, from: []};
  if (/any three|any 3/.test(t)) b = {fixed: [], choose: 3, from: ATTR.slice()};
  else if (t.includes("either")) {
    const ei = t.indexOf("either");
    b = {fixed: names.filter(a => t.indexOf(a) < ei), choose: 1, from: names.filter(a => t.indexOf(a) > ei)};
  }
  const trait = ((e.details || []).find(s => s.startsWith("Trait: ")) || "").slice(7).replace(/\.$/, "") || e.title;
  return {e, b, trait};
}
function supDlg() {
  dlg.sw = {
    step: 1,
    sup: false,
    dept: "",
    trait: "",
    species: "",
    pick: [],
    at: {},
    dp: {},
    focuses: ["", "", "", ""],
    name: "",
    rank: "",
    value: "",
    notes: ""
  };
  supDraw();
}
function supStats() {
  const R = dlg.sw.sup ? SUP.supervisory : SUP.normal,
    sp = spInfo(dlg.sw.species),
    at = {},
    dp = {},
    bad = [];
  ATTR.forEach(a => (at[a] = +dlg.sw.at[a] || 0));
  DEPT.forEach(x => (dp[x] = +dlg.sw.dp[x] || 0));
  const same = (o, keys, arr) =>
    keys
      .map(k => o[k])
      .sort()
      .join() === arr.slice().sort().join();
  if (!same(at, ATTR, R.attrs)) bad.push("Use each attribute rating once: " + R.attrs.join(", ") + ".");
  if (!same(dp, DEPT, R.depts)) bad.push("Use each department rating once: " + R.depts.join(", ") + ".");
  else if (dlg.sw.dept && dp[dlg.sw.dept] < Math.max(...R.depts)) bad.push(cap(dlg.sw.dept) + " should be the highest department.");
  if (DEPT.includes(dlg.sw.ltm) && ltmShip()) dp[dlg.sw.ltm] += 1; // Long-Term Mission (TM p. 14), after the ratings are placed
  if (sp) {
    sp.b.fixed.concat(dlg.sw.pick.slice(0, sp.b.choose)).forEach(a => (at[a] += 1));
    if (dlg.sw.pick.length < sp.b.choose) bad.push("Choose " + (sp.b.choose - dlg.sw.pick.length) + " more species attribute(s).");
  }
  return {R, sp, at, dp, bad};
}
function supLeft(o, keys, arr) {
  const used = keys.map(k => +o[k]).filter(Boolean),
    l = arr.slice();
  used.forEach(v => {
    const i = l.indexOf(v);
    if (i >= 0) l.splice(i, 1);
  });
  return l;
}
function supDraw() {
  const S = supStats(),
    R = S.R,
    st = dlg.sw.step,
    steps = ["Purpose", "Attributes and species", "Departments", "Focuses", "Finishing up"];
  let h = html`<p class="sub">Step ${st} of 5: ${raw(steps[st - 1])}</p>`;
  const assign = (keys, o, arr, key) =>
    html`<p>Left to place: <b>${supLeft(o, keys, arr).join(", ") || "none"}</b></p><div class="grid6 form">${keys.map(
      k =>
        html`<span><label for="sw-${raw(key)}-${k}">${cap(k)}</label><select id="sw-${raw(key)}-${k}" data-swa="${raw(key)}" data-k="${k}"><option value="">-</option>${[
          ...new Set(arr)
        ]
          .sort((a, b) => b - a)
          .map(v => html`<option${+o[k] === v ? " selected" : ""}>${raw(v)}</option>`)}</select></span>`
    )}</div>`;
  const by = bynarFor(),
    holo = holoShip();
  if (st === 1)
    h += html`${emhShip() ? html`<div class="trkBtns"><button type="button" class="btn" data-sw="emh">Bring in the ship's EMH</button></div><p class="sub">The Emergency Medical Hologram costs no Crew Support. Its numbers follow the campaign year.</p>` : ""}${
      by ? html`<label class="chk"><input type="checkbox" id="swBynar"${dlg.sw.bynar ? " checked" : ""}> A Bynar partner: no Crew Support</label><p class="sub">${by.name}'s partner since childhood: a Bynar with one value that is one of ${by.name}'s or refers to it. They always come along, uncontrolled.</p>` : ""
    }${holo || dlg.sw.aech ? html`<label class="chk"><input type="checkbox" id="swAech"${dlg.sw.aech ? " checked" : ""}> A crew hologram: no Crew Support</label><p class="sub">Advanced Emergency Crew Holograms: ${state.chars.filter(x => x.aech).length} of ${holoCap(csShip())} made. Species trait Hologram; switched on or off as a minor action; they stay aboard and don't improve when brought in.</p>` : ""}
      <p>Pick their department and a short trait for their job.</p><label class="chk">
      <input type="checkbox" id="swSup"${dlg.sw.sup ? " checked" : ""}> Supervisory (a senior officer: better ratings, four focuses, one value, Stress, costs 2 Crew Support)</label>
      <label for="swDept">Department</label><select id="swDept"><option value="">Choose</option>
      ${DEPT.map(x => html`<option value="${raw(x)}"${dlg.sw.dept === x ? " selected" : ""}>${cap(x)}</option>`)}</select>
      <label for="swTrait">Trait for their role</label>
      <input id="swTrait" type="text" maxlength="60" value="${dlg.sw.trait}" placeholder="Starfleet Enlisted Crew"><div class="cardBtns">
      ${SUP_TRAITS.map(t => html`<button type="button" class="chip" data-swt="${t}">${t}</button>`)}</div>${supFree() ? html`<p class="sub">No Crew Support: ${supFree()}.</p>` : csLine(R.cost, dlg.sw.dept)}`;
  if (st === 2) {
    const sp = S.sp;
    h += html`<label for="swSp">Species</label><select id="swSp"><option value="">Choose</option>${DATA.filter(x => x.section === "species")
      .map(x => x.title)
      .sort()
      .map(
        t => html`<option${t === dlg.sw.species ? " selected" : ""}>${t}</option>`
      )}</select>${sp ? html`<p class="sub">${sp.e.cost}. Trait: ${sp.trait}.${sp.e.ability && sp.e.ability.name ? html` Ability: ${sp.e.ability.name}.` : ""}</p>${sp.b.choose ? html`<p>Species bonus, choose ${sp.b.choose}:</p><div class="cardBtns">${sp.b.from.map(a => html`<button type="button" class="chip${dlg.sw.pick.includes(a) ? " on" : ""}" aria-pressed="${String(dlg.sw.pick.includes(a))}" data-swp="${raw(a)}">${cap(a)}</button>`)}</div>` : ""}` : ""}
      <p>Attribute ratings: ${R.attrs.join(", ")}, in any order. The species bonus is added on top.</p>
      ${assign(ATTR, dlg.sw.at, R.attrs, "at")}`;
  }
  if (st === 3)
    h += html`<p>Department ratings: ${R.depts.join(", ")}, in any order. The highest goes in ${dlg.sw.dept ? cap(dlg.sw.dept) : "their department"}.</p>
      ${assign(DEPT, dlg.sw.dp, R.depts, "dp")}${
        ltmShip()
          ? html`<label for="swLtm">Long-Term Mission: +1 to one department</label><select id="swLtm"><option value="">None</option>${DEPT.map(x => html`<option value="${x}"${dlg.sw.ltm === x ? " selected" : ""}>${cap(x)}</option>`)}</select>`
          : ""
      }`;
  if (st === 4)
    h += html`<p>Choose ${R.focuses} focuses. At least one should fit their job.</p>${raw(
      Array.from(
        {length: R.focuses},
        (_, i) =>
          html`<label for="swF${i}">Focus ${i + 1}</label><input id="swF${i}" type="text" maxlength="40" data-swf="${i}" value="${dlg.sw.focuses[i]}">`
      ).join("")
    )}`;
  if (st === 5)
    h += html`<label for="swName">Name</label><input id="swName" type="text" maxlength="60" value="${dlg.sw.name}">
      <label for="swRank">Rank (no higher than lieutenant)</label><select id="swRank"><option value="">None or civilian</option>
      ${SUP_RANKS.map(r => html`<option${r === dlg.sw.rank ? " selected" : ""}>${raw(r)}</option>`)}</select>
      ${dlg.sw.sup || dlg.sw.bynar ? html`<label for="swVal">${dlg.sw.bynar ? "Value (the same as one of their partner's, or referring to it)" : "Value (a supervisory character starts with one)"}</label><input id="swVal" type="text" maxlength="160" value="${dlg.sw.value}">${dlg.sw.bynar && by ? html`<p class="sub">${by.name}'s values: ${list(by.values).join("; ") || "none yet"}.</p>` : ""}` : html`<p class="sub">No values yet. They gain one each time you bring them back and choose a value; their first value gives them Stress.</p>`}
      <label for="swNotes">Notes</label><textarea id="swNotes" rows="2">${dlg.sw.notes}</textarea>
      <p class="sub">Standard issue equipment for their job. Attributes: ${ATTR.map(a => cap(a) + " " + S.at[a]).join(", ")}. Departments: ${DEPT.map(x => cap(x) + " " + S.dp[x]).join(", ")}.</p>
      ${abundant() && !supFree() ? html`<label class="chk"><input id="swAP" type="checkbox"${dlg.sw.ap ? " checked" : ""}> Abundant Personnel: 1 more Crew Support for an improvement now</label>` : ""}
      ${atdWho().length ? html`<label class="chk"><input id="swATD" type="checkbox"${dlg.sw.atd ? " checked" : ""}> Advanced Team Dynamics (${atdWho().join(", ")}): the first supporting character they introduce this mission takes one more improvement, free</label>` : ""}
      ${supFree() ? html`<p class="sub">No Crew Support: ${supFree()}.</p>` : csLine(R.cost + (dlg.sw.ap && abundant() ? 1 : 0), dlg.sw.dept)}`;
  const probs = (st === 1 && !dlg.sw.dept ? ["Choose a department."] : [])
    .concat(st === 2 ? S.bad.filter(x => !/department/i.test(x)).concat(dlg.sw.species ? [] : ["Choose a species."]) : [])
    .concat(st === 3 ? S.bad.filter(x => /department/i.test(x)) : [])
    .concat(st === 4 && dlg.sw.focuses.slice(0, R.focuses).filter(x => x.trim()).length < R.focuses ? ["Fill in every focus."] : [])
    .concat(st === 5 && !dlg.sw.name.trim() ? ["Give them a name."] : [])
    .concat(st === 5 && dlg.sw.bynar && !dlg.sw.value.trim() ? ["Write their value."] : []);
  h += html`${probs.length ? html`<p class="alert">${probs.join(" ")}</p>` : ""}<div class="trkBtns">
    ${st > 1 ? html`<button type="button" class="btn" data-sw="back">Back</button>` : ""}
    <button type="button" class="btn pri" data-sw="next"${probs.length ? " disabled" : ""}>${st === 5 ? "Add to this scene" : "Next"}
    </button></div>`;
  openDlg("New supporting character", h, null, null, null);
  $("#dlgCancel").textContent = "Close";
  dlg.swOn = true;
}
$("#dlgBody").addEventListener("input", ev => {
  if (!dlg.sw || !dlg.swOn) return;
  const t = ev.target;
  if (t.id === "swTrait") dlg.sw.trait = t.value;
  else if (t.id === "swName") dlg.sw.name = t.value;
  else if (t.id === "swVal") dlg.sw.value = t.value;
  else if (t.id === "swNotes") dlg.sw.notes = t.value;
  else if (t.dataset.swf) dlg.sw.focuses[+t.dataset.swf] = t.value;
  else if (t.id === "csLim") {
    crewSupport().limit = clamp(parseInt(t.value, 10) || 0, 0, 20);
    save();
  } else return;
  const nb = $('[data-sw="next"]');
  if (nb && ["swName", "swF0", "swF1", "swF2", "swF3"].includes(t.id)) {
    clearTimeout(supDraw.t);
    supDraw.t = setTimeout(() => {
      const f = document.activeElement && document.activeElement.id;
      supDraw();
      if (f && $("#" + f)) {
        const el = $("#" + f);
        el.focus();
        if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
      }
    }, 400);
  }
});
$("#dlgBody").addEventListener("change", ev => {
  if (!dlg.sw || !dlg.swOn) return;
  const t = ev.target;
  if (t.id === "swSup") {
    dlg.sw.sup = t.checked;
    dlg.sw.at = {};
    dlg.sw.dp = {};
  } else if (t.id === "swDept") dlg.sw.dept = t.value;
  else if (t.id === "swSp") {
    dlg.sw.species = t.value;
    dlg.sw.pick = [];
  } else if (t.id === "swRank") dlg.sw.rank = t.value;
  else if (t.id === "swAP") dlg.sw.ap = t.checked;
  else if (t.id === "swLtm") dlg.sw.ltm = t.value;
  else if (t.id === "swBynar" || t.id === "swAech") {
    // the partner is a Bynar (Species p. 26); a crew hologram has the species trait Hologram (Core p. 219)
    dlg.sw[t.id === "swBynar" ? "bynar" : "aech"] = t.checked;
    if (t.checked) dlg.sw[t.id === "swBynar" ? "aech" : "bynar"] = false;
    if (t.checked) {
      dlg.sw.species = t.id === "swBynar" ? "Bynar" : "Hologram";
      dlg.sw.pick = [];
    }
  }
  else if (t.id === "swATD") dlg.sw.atd = t.checked;
  else if (t.dataset.swa) {
    (t.dataset.swa === "at" ? dlg.sw.at : dlg.sw.dp)[t.dataset.k] = t.value ? +t.value : "";
  } else return;
  supDraw();
});
onDlg(["sw", "swt", "swp"], b => {
  if (!dlg.sw || !dlg.swOn) return;
  if (b.dataset.swt) {
    dlg.sw.trait = b.dataset.swt;
    return supDraw();
  }
  if (b.dataset.swp) {
    const a = b.dataset.swp,
      S = supStats();
    dlg.sw.pick = dlg.sw.pick.includes(a)
      ? dlg.sw.pick.filter(x => x !== a)
      : dlg.sw.pick.length < (S.sp ? S.sp.b.choose : 0)
        ? dlg.sw.pick.concat(a)
        : dlg.sw.pick;
    return supDraw();
  }
  const a = b.dataset.sw;
  if (a === "csReset") {
    castNewAdventure(); // cast.js
    save();
    addLog("New adventure: Crew Support reset.", cur().id);
    return supDraw();
  }
  if (a === "back") {
    dlg.sw.step--;
    return supDraw();
  }
  if (a === "emh") {
    // the Emergency Medical Hologram (Core p. 222): one more supporting character, no Crew Support
    if (!emhShip()) return;
    const c = emhChar(state.campaign && state.campaign.year);
    castIn(c);
    state.chars.push(c);
    addLog(c.name + " is activated: the ship's EMH, no Crew Support (Core p. 222).", c.sceneId);
    dlg.sw = null;
    dlg.swOn = false;
    save();
    renderRoster();
    renderScene();
    closeDlg();
    return;
  }
  if (a === "next" && dlg.sw.step < 5) {
    dlg.sw.step++;
    return supDraw();
  }
  if (a === "next") {
    const S = supStats(),
      sp = S.sp;
    const c = {
      id: uid(),
      kind: "support",
      name: dlg.sw.name.trim(),
      sceneId: cur().id,
      attributes: S.at,
      departments: S.dp,
      focuses: dlg.sw.focuses.slice(0, S.R.focuses).map(x => x.trim()),
      values: (dlg.sw.sup || dlg.sw.bynar) && dlg.sw.value.trim() ? [dlg.sw.value.trim()] : [],
      traits: [sp ? sp.trait : "", dlg.sw.trait.trim()].filter(Boolean),
      species: dlg.sw.species,
      rank: dlg.sw.rank,
      dept: dlg.sw.dept,
      supervisory: dlg.sw.sup,
      improved: {},
      stress: 0,
      det: dlg.sw.sup ? 1 : 0,
      protection: 0,
      injuries: [],
      defeated: false,
      acted: false,
      attacks: [],
      special: sp && sp.e.ability && sp.e.ability.text ? [{name: sp.e.ability.name || "Species ability", text: sp.e.ability.text, ability: true}] : [],
      notes: dlg.sw.notes.trim(),
      page: 0
    };
    castIn(c); // on this mission from now on (cast.js)
    // a Bynar partner (Species p. 26) always comes along, uncontrolled; a crew hologram (Core p. 219) is the ship's
    const by = dlg.sw.bynar ? bynarFor() : null,
      free = by ? "Bynar Pair" : dlg.sw.aech && holoShip() ? "Advanced Emergency Crew Holograms" : "";
    if (by) {
      c.partnerOf = by.id;
      c.unctl = true;
    }
    if (free === "Advanced Emergency Crew Holograms") {
      c.aech = true;
      if (!c.traits.includes("Hologram")) c.traits.push("Hologram");
    }
    c.stressMax = supStress(c);
    state.chars.push(c);
    const ap = !free && !!dlg.sw.ap && abundant(),
      atd = !!dlg.sw.atd && atdWho().length > 0,
      own = free ? 0 : csSpend(c.dept, S.R.cost + (ap ? 1 : 0));
    addLog(c.name + " joins as a " + (dlg.sw.sup ? "supervisory " : "") + "supporting character" + (ap ? ", with an improvement now (Abundant Personnel)" : "") + ". " + (free ? "No Crew Support (" + free + (by ? ", " + by.name + "'s partner, uncontrolled" : "") + ")." : csLogText(c.dept, own)), c.sceneId);
    dlg.sw = null;
    dlg.swOn = false;
    save();
    renderRoster();
    renderScene();
    closeDlg();
    if (ap || atd) backDlg(c, [ap ? "ap" : "", atd ? "atd" : ""].filter(Boolean)); // the improvements, paid for or free
  }
});
// supporting characters (Core p. 278): Stress as a main character's with two or more values (or supervisory); with one,
// half their Fitness (rounded up), then what talents add to maximum Stress in full (ruling R103). "A main character's" is
// Fitness, or Control for a Vulcan (stressMaxOf, rules.js)
const supStress = c =>
  c.supervisory || list(c.values).length >= 2
    ? stressMaxOf(c, stressTexts(c))
    : list(c.values).length === 1
      ? (t => Math.ceil((((c && c.attributes) || {})[stressAttr(t)] || 0) / 2) + stressMaxOf(c, t) - ((((c && c.attributes) || {})[stressAttr(t)]) || 0))(stressTexts(c))
      : 0;

// bringing one back in a later adventure: one improvement each time
// Constant Presence (Core p. 149): bringing them back no longer costs Crew Support
// a Bynar partner (Species p. 26), the EMH (Core p. 222) and a crew hologram (p. 219) need none either
const backCost = c => (hasTalent(c, "Constant Presence") || c.partnerOf || c.emh || c.aech ? 0 : c.supervisory ? 2 : 1);
// Advanced Team Dynamics (Core p. 156): the main characters who hold it (the builder checks the CO or XO requirement)
// the first supporting character introduced this mission, new or brought back, is the one it covers
const atdDue = () => atdWho().length > 0 && !state.chars.some(x => isSup(x) && onMission(x));
const atdWho = () => state.chars.filter(x => x.kind === "pc" && hasTalent(x, "Advanced Team Dynamics")).map(x => x.name);
// a supervisory character starts each adventure they are introduced in with 1 Determination (Core p. 147)
function supDetNew(c) {
  if (c.supervisory) c.det = 1;
}
const FREE_WHY = {
  ap: "Abundant Personnel: the extra Crew Support is paid. Pick one improvement. Core p. 196.",
  atd: "Advanced Team Dynamics: one more improvement, free. Core p. 156.",
  due: "Pick one improvement. Core p. 146."
};
const FREE_LOG = {ap: "Abundant Personnel, Core p. 196", atd: "Advanced Team Dynamics, Core p. 156", due: "back in a new adventure, Core p. 146"};
// ap: Abundant Personnel's improvement for a supporting character just introduced (Core p. 196), already paid for
function backDlg(c, ap) {
  const fr = Array.isArray(ap) ? ap : ap ? ["ap"] : []; // improvements already paid for or free, taken one at a time
  ap = fr.length > 0;
  const im = (c.improved = c.improved || {}),
    n = k => im[k] || 0,
    can = k => n(k) < IMP[k];
  const done = noImprove(c) || Object.keys(IMP).every(k => !can(k));
  dlg.bkFree = fr;
  openDlg(
    ap ? "Improve " + c.name : "Bring back " + c.name,
    html`${ap ? html`<p>${FREE_WHY[fr[0]]}</p>` : html`<p>Each time a supporting character returns in a new adventure, pick one improvement. Core p. 146.</p>`}
      ${ap || !backCost(c) ? "" : csLine(backCost(c), supDept(c))}${ap || backCost(c) ? "" : c.partnerOf || c.emh || c.aech ? html`<p class="sub">No Crew Support needed.</p>` : html`<p class="sub">Constant Presence: no Crew Support needed, and they gain 1 Determination the first time they are used this adventure (Core p. 149).</p>`}${done ? html`<p class="alert">${noImprove(c) ? c.name + " doesn't improve when brought in." : c.name + " has every improvement already."} They can still be brought back.</p>` : html`<label for="bkWhat">Improvement</label><select id="bkWhat">${can("value") ? html`<option value="value">A value (${raw(n("value"))} of 4)</option>` : ""}${can("focus") ? html`<option value="focus">A focus (${raw(n("focus"))} of 3)</option>` : ""}${can("talent") ? html`<option value="talent">A talent (${raw(n("talent"))} of 4)</option>` : ""}${can("attr") ? html`<option value="attr">+1 to an attribute (once)</option>` : ""}${can("dept") ? html`<option value="dept">+1 to a department (once)</option>` : ""}${ap ? "" : html`<option value="later">Choose later</option>`}</select><div id="bkIn"></div>`}
      ${!ap && canImprove(c) && atdDue() ? html`<label class="chk"><input id="bkATD" type="checkbox" checked> Advanced Team Dynamics (${atdWho().join(", ")}): the first one introduced this mission gets one more improvement, free</label>` : ""}${!ap && canImprove(c) && abundant() ? html`<label class="chk"><input id="bkAP" type="checkbox"> Abundant Personnel: 1 more Crew Support for one more improvement</label>` : ""}
      <p id="bkMsg" class="sub" aria-live="polite"></p><div class="trkBtns">
      <button type="button" class="btn pri" data-back="go">${ap ? "Improve them" : "Bring them in"}</button></div>`,
    null,
    null,
    () => {
      const w = $("#bkWhat") ? $("#bkWhat").value : "",
        box = $("#bkIn");
      if (!box || box.dataset.w === w) return;
      box.dataset.w = w;
      box.innerHTML =
        w === "later"
          ? html`<p class="sub">It waits on their card and on their player's phone.</p>`
          : w === "value" || w === "focus"
          ? html`<label for="bkTxt">${w === "value" ? "The value" : "The focus"}</label><input id="bkTxt" type="text" maxlength="160">`
          : w === "talent"
            ? html`<label for="bkTal">Talent</label><select id="bkTal">
              ${backTalents(c).map(x => {
                const r = talReqOf(c, x.title); // pp. 146 and 149 on: they must meet it; flagged, not hidden (the GM can allow it)
                return html`<option value="${x.title}">${x.title}${r.ok ? "" : (r.gm ? " (the GM's call: " : " (doesn't meet: ") + r.why + ")"}</option>`;
              })}
              </select><p class="sub">They must meet its requirement.</p>`
            : html`<label for="bkKey">Which one</label><select id="bkKey">
              ${(w === "attr" ? ATTR : DEPT).map(k => html`<option value="${k}">${cap(k)} ${w === "attr" ? c.attributes[k] : c.departments[k]}</option>`)}
              </select>`;
    }
  );
  $("#dlgCancel").textContent = "Close";
  dlg.bkFor = c.id;
}
// one improvement (Core p. 146), from the GM here or from the player's phone (cast.js): what: value, attr, dept, focus or
// talent; v: its text, rating or name. A talent whose requirement they don't meet is the GM's to allow, and the log says so
function improve(c, w, v) {
  v = String(v || "").trim().slice(0, 160);
  if (!impLeft(c, w)) return {ok: false, why: "That one is used up."};
  let what = "";
  if (w === "value" || w === "focus") {
    if (!v) return {ok: false, why: "Write it in first."};
    const k = w === "value" ? "values" : "focuses";
    c[k] = list(c[k]).concat(v);
    what = w + " \u201c" + v + "\u201d";
  } else if (w === "talent") {
    const t = talEntry(v);
    if (!t || hasTalent(c, t.title)) return {ok: false, why: "Pick a talent they don't have."};
    const r = talReqOf(c, t.title);
    c.special = list(c.special).concat({name: t.title, text: t.summary});
    what = "talent " + t.title + (r.ok ? "" : " (requirement " + r.why + " not met: the GM allowed it)");
  } else {
    const o = w === "attr" ? c.attributes : c.departments;
    if (!(w === "attr" ? ATTR : DEPT).includes(v)) return {ok: false, why: "Pick which one."};
    o[v] = (+o[v] || 0) + 1;
    what = "+1 " + cap(v);
  }
  c.improved = Object.assign({}, c.improved, {[w]: ((c.improved || {})[w] || 0) + 1});
  c.stressMax = supStress(c);
  c.stress = Math.min(+c.stress || 0, c.stressMax);
  return {ok: true, what};
}
onDlg("back", () => {
  const c = state.chars.find(x => x.id === dlg.bkFor);
  if (!c) return;
  const later = !!$("#bkWhat") && $("#bkWhat").value === "later",
    w = $("#bkWhat") && !later ? $("#bkWhat").value : "",
    r = w ? improve(c, w, w === "value" || w === "focus" ? $("#bkTxt").value : w === "talent" ? $("#bkTal").value : $("#bkKey").value) : {ok: true, what: ""};
  if (!r.ok) {
    $("#bkMsg").textContent = r.why;
    return;
  }
  const what = r.what;
  if (list(dlg.bkFree).length) {
    const fr = dlg.bkFree;
    if (fr[0] === "due") impTaken(c);
    addLog(c.name + (what ? " gets a new " + what : " gets no improvement") + " (" + FREE_LOG[fr[0]] + ").", c.sceneId);
    save();
    renderRoster();
    closeDlg();
    return fr.length > 1 ? backDlg(c, fr.slice(1)) : undefined;
  }
  c.sceneId = cur().id;
  c.defeated = false;
  delete c.impDue; // taken here, or passed over
  if (later && canImprove(c)) c.impDue = 1; // chosen later: cast.js
  // more improvements as they are introduced, new or brought back (Core pp. 146, 156, 196)
  const more = [];
  if ($("#bkATD") && $("#bkATD").checked) more.push("atd");
  const apOn = !!($("#bkAP") && $("#bkAP").checked) && canImprove(c);
  if (apOn) more.push("ap");
  castIn(c); // on this mission from now on (cast.js)
  supDetNew(c);
  const cost = backCost(c) + (apOn ? 1 : 0),
    own = cost ? csSpend(supDept(c), cost) : 0;
  addLog(c.name + " is back" + (what ? ", with a new " + what : "") + ". " + (cost ? csLogText(supDept(c), own) : c.partnerOf || c.emh || c.aech ? "No Crew Support." : "Constant Presence: no Crew Support, and 1 Determination the first time they are used this adventure."), c.sceneId);
  save();
  renderRoster();
  renderScene();
  closeDlg();
  if (more.length && canImprove(c)) backDlg(c, more);
});
