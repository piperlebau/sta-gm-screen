// ---- "Build from a spaceframe" (Core pp. 192 to 217): spaceframe, mission profile, service record, refits and
// talents, worked out by frameShip (rules.js) from SPACEFRAMES (data/spaceframes.json, put in by build.py).
// dlg.sf keeps the choices while the dialog is open.
const sfOpt = (v, label, on, off) => html`<option value="${v}"${on ? " selected" : ""}${off ? " disabled" : ""}>${label}</option>`;
const sfTalents = () =>
  Object.values(byId)
    .filter(e => e && e.group === "Starship talents")
    .sort((a, b) => a.title.localeCompare(b.title));
function spaceframeDlg() {
  const year = (state.campaign && +state.campaign.year) || 2371;
  dlg.sf = {frame: "", profile: "", anySys: "", ptalent: "", more: [], record: "", x: "", year, refits: [], name: "", side: "crew"};
  openDlg(
    "Build from a spaceframe",
    html`<p class="sub">Pick a class and how it is fitted out; the numbers follow the book's starship creation steps (Core pp. 192 to 217).</p>
      <div class="two"><span><label for="sfName">Name</label><input id="sfName" type="text" maxlength="60" placeholder="U.S.S. Calloway"></span>
      <span><label for="sfSide">Whose ship</label><select id="sfSide"><option value="crew">The players' ship</option><option value="gm">An NPC ship</option></select></span></div>
      ${field("sfYear", "Year of play", year, 2100, 2500)}
      <label for="sfFrame">Spaceframe</label><select id="sfFrame"></select>
      <label for="sfProf">Mission profile</label><select id="sfProf">${SPACEFRAMES.profiles.map(p => sfOpt(p.id, p.name + " (p. " + p.page + ")"))}</select>
      <div id="sfAnyW"><label for="sfAny">The mission profile adds 1 to</label><select id="sfAny">${SYS.map(k => sfOpt(k, cap(k)))}</select></div>
      <label for="sfPT">Talent from the mission profile</label><select id="sfPT"></select>
      <label for="sfRec">Service record (optional, p. 216)</label><select id="sfRec"><option value="">None</option>${SPACEFRAMES.records.map(r => sfOpt(r.id, r.name))}</select>
      <div id="sfXW"><label for="sfX">Survivor of which battle or war</label><input id="sfX" type="text" maxlength="40" placeholder="Wolf 359"></div>
      <h3>Refits</h3><p class="sub" id="sfRefN"></p><div id="sfRefits" class="grid6 form"></div>
      <div class="trkBtns"><button type="button" class="btn" data-sf="roll">Roll the refits</button></div>
      <h3>More talents</h3><p class="sub" id="sfMoreN"></p><div id="sfMore"></div>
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
  s.side = $("#sfSide").value;
  s.year = num("sfYear", s.year);
  s.frame = $("#sfFrame").value || s.frame;
  s.profile = $("#sfProf").value;
  s.anySys = $("#sfAny").value;
  s.ptalent = $("#sfPT").value || s.ptalent;
  s.record = $("#sfRec").value;
  s.x = $("#sfX").value;
  s.refits = [...document.querySelectorAll(".sfRef")].map(el => el.value);
  s.more = [...document.querySelectorAll(".sfMoreT")].map(el => el.value);
  return s;
}
function sfInput() {
  const s = sfRead();
  if (!s) return;
  // spaceframes not yet launched in the year of play can't be picked (p. 192)
  const frames = SPACEFRAMES.frames.slice().sort((a, b) => a.year - b.year);
  if (!s.frame || frames.find(f => f.id === s.frame).year > s.year) s.frame = (frames.filter(f => f.year <= s.year).pop() || frames[0]).id;
  $("#sfFrame").innerHTML =
    html`${frames.map(f => sfOpt(f.id, f.name + " (" + f.year + "), Scale " + f.scale, f.id === s.frame, f.year > s.year))}`;
  const F = frames.find(f => f.id === s.frame),
    P = SPACEFRAMES.profiles.find(p => p.id === s.profile),
    R = SPACEFRAMES.records.find(r => r.id === s.record);
  $("#sfAnyW").hidden = P.system !== "any";
  if (!P.talents.includes(s.ptalent)) s.ptalent = P.talents[0];
  $("#sfPT").innerHTML = html`${P.talents.map(t => sfOpt(t, t, t === s.ptalent))}`;
  $("#sfXW").hidden = s.record !== "survivor";
  // one refit per full 10 years since launch, two more for a Prototype (p. 217)
  const due = refitsDue(F, s.year, R);
  $("#sfRefN").textContent = due
    ? due +
      (due === 1 ? " refit: " : " refits: ") +
      "one for every full 10 years since " +
      F.year +
      (R && R.refits ? ", and 2 for being a Prototype" : "") +
      ". Each adds 1 to a system; none more than twice, none above 12."
    : "None: the " + F.name + " class entered service less than 10 years before " + s.year + ".";
  $("#sfRefits").innerHTML =
    html`${Array.from({length: due}, (_, i) => html`<span><label for="sfRef${i}">Refit ${i + 1}</label><select id="sfRef${i}" class="sfRef"><option value="">Pick</option>${SYS.map(k => sfOpt(k, cap(k), s.refits[i] === k))}</select></span>`)}`;
  $('[data-sf="roll"]').hidden = !due;
  // talents: as many as its Scale, counting the class's and the profile's (p. 194)
  const fixed = F.talents.length + 1,
    need = Math.max(0, F.scale - fixed),
    all = sfTalents();
  $("#sfMoreN").textContent =
    "Ships start with as many talents as their Scale (" +
    F.scale +
    "). The class gives " +
    (F.talents.length ? F.talents.join(", ") : "none") +
    ", and the mission profile one" +
    (need ? ", so pick " + need + " more." : ".");
  $("#sfMore").innerHTML =
    html`${Array.from({length: need}, (_, i) => html`<label for="sfMore${i}">Talent ${fixed + i + 1}</label><select id="sfMore${i}" class="sfMoreT"><option value="">Pick</option>${all.map(e => sfOpt(e.title, e.title + (e.cost ? " (" + e.cost + ")" : ""), s.more[i] === e.title))}</select>`)}`;
  sfRead();
  const r = frameShip(SPACEFRAMES, s);
  if (!r) return;
  const sh = r.ship,
    grid = (keys, src) => html`<div class="grid6">${keys.map(k => html`<span>${cap(k)} <b>${src[k]}</b></span>`)}</div>`;
  $("#sfPrev").innerHTML = html`<p class="sb"><b>Traits:</b> ${sh.traits.join(", ")}</p>
    <p class="sb"><b>Scale:</b> ${sh.scale} &nbsp; <b>Resistance:</b> ${sh.resistance} &nbsp; <b>Shields:</b> ${sh.shieldsMax} &nbsp; <b>Crew Support:</b> ${sh.crewSupport}</p>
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
      if (row && (times[row[1]] || 0) < 2) {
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
    reserve: r.ship.side !== "gm",
    hidden: r.ship.side === "gm",
    crewQuality: "",
    crewAttribute: 0,
    crewDepartment: 0
  });
  if (r.warn.length) t.notes += " Still to settle: " + r.warn.join(" ");
  state.chars.push(t);
  addLog(t.name + " (" + r.frame.name + " class, " + r.profile.name + ") joins the roster.", cur().id);
  save();
  renderRoster();
}
