// ---- "Build from a spaceframe" (Core pp. 192 to 217): spaceframe, mission profile, service record, refits and
// talents, worked out by frameShip (rules.js) from SPACEFRAMES (data/spaceframes.json, put in by build.py).
// dlg.sf keeps the choices while the dialog is open.
const sfOpt = (v, label, on, off) => html`<option value="${v}"${on ? " selected" : ""}${off ? " disabled" : ""}>${label}</option>`;
const sfTalents = () =>
  Object.values(byId)
    .filter(e => e && /^Starship talents/.test(e.group || "")) // the Core's and the 24th Century guide's (c24 p. 23: usable at creation)
    .sort((a, b) => a.title.localeCompare(b.title));
function spaceframeDlg() {
  // the campaign's year, else its era's typical year (R154), else the Core book's default era
  const year = (state.campaign && +state.campaign.year) || (CAMP_ERAS.find(e => e.id === campEra(state.campaign)) || {}).year || 2371;
  dlg.sf = {frame: "", profile: "", anySys: "", ptalent: "", more: [], record: "", pod: "", x: "", year, refits: [], name: "", registry: "", side: "crew", tch: {}, crew: "", mrSys: "", mrFrom: "", mrTo: ""};
  openDlg(
    "Build from a spaceframe",
    html`<p class="sub">Pick a class and how it is fitted out; the numbers follow the book's starship creation steps (Core pp. 192 to 217).</p>
      <div class="two"><span><label for="sfName">Name</label><input id="sfName" type="text" maxlength="60" placeholder="Calloway"></span>
      <span><label for="sfReg">Registry</label><input id="sfReg" type="text" maxlength="20" placeholder="NCC-71834"></span></div>
      <p class="hint">A Federation ship gets "U.S.S." in front of its name unless you type another prefix.</p>
      <div class="two"><span><label for="sfSide">Whose ship</label><select id="sfSide"><option value="crew">The players' ship</option><option value="gm">An NPC ship</option></select></span>
      <span id="sfCrewW"><label for="sfCrew">NPC crew quality</label><select id="sfCrew"><option value="">Choose</option>${Object.keys(CREWQ).map(q => sfOpt(q, q))}</select></span></div>
      ${field("sfYear", "Year of play", year, 2100, 3200)}
      <label for="sfFrame">Spaceframe</label><select id="sfFrame"></select>
      <label for="sfProf">Mission profile</label><select id="sfProf">${SPACEFRAMES.profiles.map(p => sfOpt(p.id, p.name + " (" + (p.book ? p.book + " " : "") + "p. " + p.page + ")"))}</select><p class="sub" id="sfProfOnly" hidden></p>
      <div id="sfAnyW"><label for="sfAny">The mission profile adds 1 to</label><select id="sfAny">${SYS.map(k => sfOpt(k, cap(k)))}</select></div>
      <label for="sfPT">Talent from the mission profile</label><select id="sfPT"></select>
      <div id="sfPodW" hidden><label for="sfPod">Mission pod (Game Toolkit p. 16)</label><select id="sfPod"><option value="">Choose</option>${list(SPACEFRAMES.pods).map(p => sfOpt(p.id, p.name + ": " + podLine(p).replace(/ \(Game Toolkit p\. 16\)$/, "")))}</select></div>
      <div id="sfMwW" hidden><label for="sfMw">Member world trait (optional)</label><input id="sfMw" type="text" maxlength="40" placeholder="Vulcan Starship"><p class="sub">When the ship is mostly crewed by one member species.</p></div>
      <label for="sfRec">Service record (optional, p. 216)</label><select id="sfRec"><option value="">None</option>${SPACEFRAMES.records.map(r => sfOpt(r.id, r.name + (r.book ? " (" + r.book + ")" : "")))}</select>
      <div id="sfXW"><label for="sfX">Survivor of which battle or war</label><input id="sfX" type="text" maxlength="40" placeholder="Wolf 359"></div>
      <div id="sfMrW"><label for="sfMrSys">Major Refit: the system that may take three refits</label><select id="sfMrSys"><option value="">Choose</option>${SYS.map(k => sfOpt(k, cap(k)))}</select>
      <label for="sfMrFrom">Major Refit: swap one of the class's talents</label><select id="sfMrFrom"></select><div id="sfMrToW"><label for="sfMrTo">Major Refit: the talent it gets instead</label><select id="sfMrTo"></select></div></div>
      <h3>Refits</h3><p class="sub" id="sfRefN"></p><div id="sfRefits" class="grid6 form"></div>
      <div class="trkBtns"><button type="button" class="btn" data-sf="roll">Roll the refits</button></div>
      <h3>More talents</h3><label class="chk"><input id="sfGmYear" type="checkbox"> The GM allows talents before their year</label><p class="sub" id="sfMoreN"></p><div id="sfMore"></div><div id="sfTch"></div>
      <h3>The ship</h3><div id="sfPrev" class="ex"></div><p class="alert" id="sfWarn"></p>`,
    "Add to roster",
    sfAdd,
    sfInput
  );
}
function sfRead() {
  const s = dlg.sf;
  if (!s || !$("#sfFrame")) return null;
  s.name = $("#sfName").value;
  s.registry = $("#sfReg").value;
  s.side = $("#sfSide").value;
  s.crew = s.side === "gm" ? $("#sfCrew").value : "";
  s.year = num("sfYear", s.year);
  s.frame = $("#sfFrame").value || s.frame;
  s.profile = $("#sfProf").value;
  s.anySys = $("#sfAny").value;
  s.ptalent = $("#sfPT").value || s.ptalent;
  s.record = $("#sfRec").value;
  s.pod = ($("#sfPod") || {}).value || "";
  s.mw = ($("#sfMw") || {}).value || "";
  s.gmYear = !!($("#sfGmYear") && $("#sfGmYear").checked);
  s.x = $("#sfX").value;
  s.mrSys = $("#sfMrSys").value;
  s.mrFrom = $("#sfMrFrom").value || "";
  s.mrTo = $("#sfMrTo").value || "";
  s.refits = [...document.querySelectorAll(".sfRef")].map(el => el.value);
  s.more = [...document.querySelectorAll(".sfMoreT")].map(el => el.value);
  document.querySelectorAll("[data-tch]").forEach(el => (s.tch[el.dataset.tch] = el.value));
  return s;
}
function sfInput() {
  const s = sfRead();
  if (!s) return;
  // spaceframes not yet launched in the year of play can't be picked (p. 192)
  const frames = SPACEFRAMES.frames.slice().sort((a, b) => a.year - b.year);
  if (!s.frame || frames.find(f => f.id === s.frame).year > s.year) s.frame = (frames.filter(f => f.year <= s.year).pop() || frames[0]).id;
  $("#sfFrame").innerHTML =
    html`${frames.map(f => sfOpt(f.id, f.name + " (" + f.year + "), Scale " + f.scale + (f.book ? ", " + f.book : ""), f.id === s.frame, f.year > s.year))}`;
  const F = frames.find(f => f.id === s.frame);
  // Classified Design (Game Toolkit p. 10): the class has one profile only
  if (F.profileOnly) s.profile = F.profileOnly;
  $("#sfProf").value = s.profile;
  $("#sfProf").disabled = !!F.profileOnly;
  $("#sfProfOnly").hidden = !F.profileOnly;
  $("#sfProfOnly").textContent = F.profileOnly ? "Classified Design: every " + F.name + "-class ship takes this profile." : "";
  const P = SPACEFRAMES.profiles.find(p => p.id === s.profile),
    R = SPACEFRAMES.records.find(r => r.id === s.record);
  $("#sfAnyW").hidden = P.system !== "any";
  $("#sfMwW").hidden = !F.optTrait;
  // a mission pod (Game Toolkit pp. 6 and 16): only for the classes that carry one
  const podded = F.special.includes("Mission Pod"),
    Pod = podded ? list(SPACEFRAMES.pods).find(p => p.id === s.pod) : null,
    podT = Pod ? Pod.talents : [];
  $("#sfPodW").hidden = !podded;
  $("#sfCrewW").hidden = s.side !== "gm";
  // a talent's year and rating requirements (Core p. 218), checked against the ship before any extra talents
  const base = frameShip(SPACEFRAMES, Object.assign({}, s, {ptalent: "", more: []})),
    reqOf = n => (SPACEFRAMES.talentReq || {})[Object.keys(SPACEFRAMES.talentReq || {}).find(k => talentKey(k) === talentKey(n))] || "",
    why = n => (base ? shipTalentReq(reqOf(n), base.ship, s.year, s.gmYear) : {ok: true}),
    taken = n => F.talents.concat(podT).some(t => talentKey(t) === talentKey(n));
  if (!P.talents.includes(s.ptalent) || !why(s.ptalent).ok) s.ptalent = P.talents.find(t => why(t).ok && !taken(t)) || P.talents[0];
  $("#sfPT").innerHTML = html`${P.talents.map(t => {
    const q = why(t);
    return sfOpt(t, t + (q.ok ? (taken(t) ? " (the class has it already)" : "") : ": needs " + q.why), t === s.ptalent, !q.ok);
  })}`;
  $("#sfXW").hidden = s.record !== "survivor";
  // Major Refit (Technical Manual p. 15): one system up to three refits, and one of the class's talents swapped
  $("#sfMrW").hidden = s.record !== "major-refit";
  if (!F.talents.includes(s.mrFrom)) s.mrFrom = "";
  $("#sfMrFrom").innerHTML = html`<option value="">Keep the class's talents</option>${F.talents.map(t => sfOpt(t, t, t === s.mrFrom))}`;
  $("#sfMrToW").hidden = !s.mrFrom;
  $("#sfMrTo").innerHTML = html`<option value="">Pick</option>${sfTalents()
    .filter(e => !taken(e.title))
    .map(e => {
      const q = why(e.title);
      return sfOpt(e.title, e.title + (q.ok ? "" : ": needs " + q.why), s.mrTo === e.title, !q.ok);
    })}`;
  // one refit per full 10 years since launch, two more for a Prototype (p. 216)
  const due = refitsDue(F, s.year, R);
  $("#sfRefN").textContent = due
    ? due +
      (due === 1 ? " refit: " : " refits: ") +
      "one for every full 10 years since " +
      F.year +
      (R && R.refits ? ", and 2 for being a Prototype" : "") +
      ". Each adds 1 to a system; none more than twice" + (R && R.id === "major-refit" ? " (three times for the Major Refit's system)" : "") + ", none above 12."
    : "None: the " + F.name + " class entered service less than 10 years before " + s.year + ".";
  $("#sfRefits").innerHTML =
    html`${Array.from({length: due}, (_, i) => html`<span><label for="sfRef${i}">Refit ${i + 1}</label><select id="sfRef${i}" class="sfRef"><option value="">Pick</option>${SYS.map(k => sfOpt(k, cap(k), s.refits[i] === k))}</select></span>`)}`;
  $('[data-sf="roll"]').hidden = !due;
  // talents: as many as its Scale, counting the class's and the profile's (p. 194)
  const fixedT = F.talents.concat(podT.filter(n => !F.talents.concat([s.ptalent]).some(t => talentKey(t) === talentKey(n)))),
    fixed = fixedT.length + 1 + (podded && !Pod ? 2 : 0),
    need = Math.max(0, F.scale - fixed),
    all = sfTalents();
  $("#sfMoreN").textContent =
    "Ships start with as many talents as their Scale (" +
    F.scale +
    "). The class gives " +
    (F.talents.length ? F.talents.join(", ") : "none") +
    (podded ? (Pod ? ", the mission pod " + podT.join(" and ") : ", the mission pod two (pick it above)") : "") +
    ", and the mission profile one" +
    (need ? ", so pick " + need + " more." : ".");
  s.more = s.more.map(n => (n && why(n).ok ? n : "")); // a pick the ship no longer qualifies for is cleared
  $("#sfMore").innerHTML =
    html`${Array.from({length: need}, (_, i) => html`<label for="sfMore${i}">Talent ${fixed + i + 1}</label><select id="sfMore${i}" class="sfMoreT"><option value="">Pick</option>${all.map(e => {
      const q = why(e.title);
      return sfOpt(e.title, e.title + (e.cost ? " (" + e.cost + (e.book === "c24" ? "; 24th Century guide" : "") + ")" : e.book === "c24" ? " (24th Century guide)" : "") + (q.ok ? "" : ": needs " + q.why), s.more[i] === e.title, !q.ok);
    })}</select>`)}`;
  // talents with a choice: which system or department (Redundant Systems, Dedicated Personnel, Expansive Department)
  const withChoice = F.talents
    .concat(podT, [s.ptalent], s.more)
    .filter(Boolean)
    .map(n => [n, SHIP_TALENT_CHOICE[talentKey(n)]])
    .filter(x => x[1]);
  $("#sfTch").innerHTML = withChoice.length
    ? html`<h3>Talent choices</h3>${withChoice.map(([n, c]) => {
        const opts =
          c.what === "system" ? SYS : c.what === "energy type" ? ENERGY_T.map(e => e[0]) : c.id === "expansivedepartment" && base ? DEPT.filter(k => base.ship.departments[k] >= 5) : DEPT;
        return html`<label for="sfTch-${c.id}">${n.replace(/\s*\([^)]*\)$/, "")}: which ${c.what}</label><select id="sfTch-${c.id}" data-tch="${c.id}"><option value="">Choose</option>${opts.map(k => sfOpt(k, cap(k), s.tch[c.id] === k))}</select>`;
      })}`
    : "";
  sfRead();
  const r = frameShip(SPACEFRAMES, s);
  if (!r) return;
  const sh = r.ship,
    grid = (keys, src) => html`<div class="grid6">${keys.map(k => html`<span>${cap(k)} <b>${src[k]}</b></span>`)}</div>`;
  $("#sfPrev").innerHTML = html`<p class="sb"><b>${sh.name}</b>${sh.registry ? ", " + sh.registry : ""}</p><p class="sb"><b>Traits:</b> ${sh.traits.join(", ")}</p>
    <p class="sb"><b>Scale:</b> ${sh.scale} &nbsp; <b>Resistance:</b> ${sh.resistance} &nbsp; <b>Shields:</b> ${sh.shieldsMax} &nbsp; <b>Crew Support:</b> ${sh.crewSupport}${Object.keys(
      sh.crewFor
    ).map(k => " (+" + sh.crewFor[k] + " " + cap(k) + " only)")} &nbsp; <b>Small Craft Readiness:</b> ${sh.smallCraftReady}</p>
    <h3>Systems</h3>${grid(SYS, sh.systems)}<h3>Departments</h3>${grid(DEPT, sh.departments)}
    <h3>Weapons</h3><ul>${sh.weapons.map(w => html`<li><b>${w.name}</b>: ${[w.range, w.damage ? "damage " + w.damage : "", w.qualities].filter(Boolean).join(", ")}</li>`)}</ul>
    <h3>Talents and special rules</h3><ul>${sh.special.map(x => html`<li><b>${x.name}</b>${x.text ? html`: ${x.text}` : ""}</li>`)}</ul>`;
  $("#sfWarn").textContent = r.warn.join(" ");
}
onDlg("sf=roll", () => {
  const s = sfRead();
  if (!s) return;
  // the refit table (p. 217): 19 or 20 rolls again; a third refit to one system rolls again too
  const times = {};
  s.refits = s.refits.map(() => {
    for (let n = 0; n < 50; n++) {
      const v = d20(),
        row = SPACEFRAMES.refitTable.find(r => v <= r[0]);
      if (row && (times[row[1]] || 0) < (s.record === "major-refit" && s.mrSys === row[1] ? 3 : 2)) {
        times[row[1]] = (times[row[1]] || 0) + 1;
        return row[1];
      }
    }
    return "";
  });
  document.querySelectorAll(".sfRef").forEach((el, i) => (el.value = s.refits[i] || ""));
  sfInput();
});
function sfAdd() {
  const s = sfRead(),
    r = s && frameShip(SPACEFRAMES, s);
  if (!r) return;
  const t = Object.assign(r.ship, {
    id: uid(),
    src: null,
    sceneId: cur().id,
    breaches: {},
    defeated: false,
    acted: false,
    turns: 0,
    injuries: [],
    page: r.frame.page,
    book: r.frame.book || "",
    reserve: r.ship.side !== "gm",
    hidden: r.ship.side === "gm",
    // an NPC ship's crew quality (Core p. 296); the players' ship has none
    crewQuality: r.ship.side === "gm" ? s.crew || "" : "",
    crewAttribute: r.ship.side === "gm" && CREWQ[s.crew] ? CREWQ[s.crew][0] : 0,
    crewDepartment: r.ship.side === "gm" && CREWQ[s.crew] ? CREWQ[s.crew][1] : 0
  });
  setAlert(t, window.STA_SHIP_ALERT || "none"); // no alert until declared at the start of a fight (Game Toolkit p. 29; ruling R97)
  if (r.warn.length) t.notes += " Still to settle: " + r.warn.join(" ");
  state.chars.push(t);
  addLog(t.name + " (" + r.frame.name + " class, " + r.profile.name + ") joins the roster.", cur().id);
  save();
  renderRoster();
}
