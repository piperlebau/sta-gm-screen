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
let sw = null;
function crewSupport() {
  state.crewSupport = state.crewSupport || {limit: 0, used: 0};
  const sh = state.chars.find(x => isShip(x) && x.side !== "gm" && x.crewSupport);
  if (!state.crewSupport.limit && sh) state.crewSupport.limit = sh.crewSupport;
  return state.crewSupport;
}
function csLine(cost) {
  const cs = crewSupport();
  return (
    '<div class="srow" style="margin:8px 0"><span class="sub">Crew Support this adventure: <b>' +
    cs.used +
    '</b> used of</span><input id="csLim" type="number" inputmode="numeric" min="0" max="20" value="' +
    cs.limit +
    '" style="width:64px" aria-label="Crew Support limit"><button type="button" class="btn" data-sw="csReset">New adventure</button>' +
    (cost && cs.limit && cs.used + cost > cs.limit ? '<span class="alert">This would go over the limit.</span>' : "") +
    '</div><p class="hint">The ship\'s Crew Support caps how many supporting characters can be brought into one adventure (a supervisory one counts as 2). Core pp. 146 to 147.</p>'
  );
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
  sw = {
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
  const R = sw.sup ? SUP.supervisory : SUP.normal,
    sp = spInfo(sw.species),
    at = {},
    dp = {},
    bad = [];
  ATTR.forEach(a => (at[a] = +sw.at[a] || 0));
  DEPT.forEach(x => (dp[x] = +sw.dp[x] || 0));
  const same = (o, keys, arr) =>
    keys
      .map(k => o[k])
      .sort()
      .join() === arr.slice().sort().join();
  if (!same(at, ATTR, R.attrs)) bad.push("Use each attribute rating once: " + R.attrs.join(", ") + ".");
  if (!same(dp, DEPT, R.depts)) bad.push("Use each department rating once: " + R.depts.join(", ") + ".");
  else if (sw.dept && dp[sw.dept] < Math.max(...R.depts)) bad.push(cap(sw.dept) + " should be the highest department.");
  if (sp) {
    sp.b.fixed.concat(sw.pick.slice(0, sp.b.choose)).forEach(a => (at[a] += 1));
    if (sw.pick.length < sp.b.choose) bad.push("Choose " + (sp.b.choose - sw.pick.length) + " more species attribute(s).");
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
    st = sw.step,
    steps = ["Purpose", "Attributes and species", "Departments", "Focuses", "Finishing up"];
  let h = '<p class="sub">Step ' + st + " of 5: " + steps[st - 1] + "</p>";
  const assign = (keys, o, arr, key) =>
    "<p>Left to place: <b>" +
    (supLeft(o, keys, arr).join(", ") || "none") +
    '</b></p><div class="grid6 form">' +
    keys
      .map(
        k =>
          '<span><label for="sw-' +
          key +
          "-" +
          k +
          '">' +
          cap(k) +
          '</label><select id="sw-' +
          key +
          "-" +
          k +
          '" data-swa="' +
          key +
          '" data-k="' +
          k +
          '"><option value="">-</option>' +
          [...new Set(arr)]
            .sort((a, b) => b - a)
            .map(v => "<option" + (+o[k] === v ? " selected" : "") + ">" + v + "</option>")
            .join("") +
          "</select></span>"
      )
      .join("") +
    "</div>";
  if (st === 1)
    h +=
      "<p>What does this person do aboard? Pick their department and a short trait for their job.</p>" +
      '<label class="chk"><input type="checkbox" id="swSup"' +
      (sw.sup ? " checked" : "") +
      "> Supervisory (a senior officer: better ratings, four focuses, one value, Stress, costs 2 Crew Support)</label>" +
      '<label for="swDept">Department</label><select id="swDept"><option value="">Choose</option>' +
      DEPT.map(x => '<option value="' + x + '"' + (sw.dept === x ? " selected" : "") + ">" + cap(x) + "</option>").join("") +
      "</select>" +
      '<label for="swTrait">Trait for their role</label><input id="swTrait" type="text" maxlength="60" value="' +
      esc(sw.trait) +
      '" placeholder="Starfleet Enlisted Crew"><div class="cardBtns">' +
      SUP_TRAITS.map(t => '<button type="button" class="chip" data-swt="' + esc(t) + '">' + esc(t) + "</button>").join("") +
      "</div>" +
      csLine(R.cost);
  if (st === 2) {
    const sp = S.sp;
    h +=
      '<label for="swSp">Species</label><select id="swSp"><option value="">Choose</option>' +
      DATA.filter(x => x.section === "species")
        .map(x => x.title)
        .sort()
        .map(t => "<option" + (t === sw.species ? " selected" : "") + ">" + esc(t) + "</option>")
        .join("") +
      "</select>" +
      (sp
        ? '<p class="sub">' +
          esc(sp.e.cost) +
          ". Trait: " +
          esc(sp.trait) +
          "." +
          (sp.e.ability && sp.e.ability.name ? " Ability: " + esc(sp.e.ability.name) + "." : "") +
          "</p>" +
          (sp.b.choose
            ? "<p>Species bonus, choose " +
              sp.b.choose +
              ':</p><div class="cardBtns">' +
              sp.b.from
                .map(
                  a =>
                    '<button type="button" class="chip' +
                    (sw.pick.includes(a) ? " on" : "") +
                    '" aria-pressed="' +
                    sw.pick.includes(a) +
                    '" data-swp="' +
                    a +
                    '">' +
                    cap(a) +
                    "</button>"
                )
                .join("") +
              "</div>"
            : "")
        : "") +
      "<p>Attribute ratings: " +
      R.attrs.join(", ") +
      ", in any order. The species bonus is added on top.</p>" +
      assign(ATTR, sw.at, R.attrs, "at");
  }
  if (st === 3)
    h +=
      "<p>Department ratings: " +
      R.depts.join(", ") +
      ", in any order. The highest goes in " +
      (sw.dept ? cap(sw.dept) : "their department") +
      ".</p>" +
      assign(DEPT, sw.dp, R.depts, "dp");
  if (st === 4)
    h +=
      "<p>Choose " +
      R.focuses +
      " focuses. At least one should fit their job.</p>" +
      Array.from(
        {length: R.focuses},
        (_, i) =>
          '<label for="swF' +
          i +
          '">Focus ' +
          (i + 1) +
          '</label><input id="swF' +
          i +
          '" type="text" maxlength="40" data-swf="' +
          i +
          '" value="' +
          esc(sw.focuses[i]) +
          '">'
      ).join("");
  if (st === 5)
    h +=
      '<label for="swName">Name</label><input id="swName" type="text" maxlength="60" value="' +
      esc(sw.name) +
      '">' +
      '<label for="swRank">Rank (no higher than lieutenant)</label><select id="swRank"><option value="">None or civilian</option>' +
      SUP_RANKS.map(r => "<option" + (r === sw.rank ? " selected" : "") + ">" + r + "</option>").join("") +
      "</select>" +
      (sw.sup
        ? '<label for="swVal">Value (a supervisory character starts with one)</label><input id="swVal" type="text" maxlength="160" value="' +
          esc(sw.value) +
          '">'
        : '<p class="sub">No values yet. They gain one each time you bring them back and choose a value; their first value gives them Stress.</p>') +
      '<label for="swNotes">Notes</label><textarea id="swNotes" rows="2">' +
      esc(sw.notes) +
      "</textarea>" +
      '<p class="sub">Standard issue equipment for their job. Attributes: ' +
      ATTR.map(a => cap(a) + " " + S.at[a]).join(", ") +
      ". Departments: " +
      DEPT.map(x => cap(x) + " " + S.dp[x]).join(", ") +
      ".</p>" +
      csLine(R.cost);
  const probs = (st === 1 && !sw.dept ? ["Choose a department."] : [])
    .concat(st === 2 ? S.bad.filter(x => !/department/i.test(x)).concat(sw.species ? [] : ["Choose a species."]) : [])
    .concat(st === 3 ? S.bad.filter(x => /department/i.test(x)) : [])
    .concat(st === 4 && sw.focuses.slice(0, R.focuses).filter(x => x.trim()).length < R.focuses ? ["Fill in every focus."] : [])
    .concat(st === 5 && !sw.name.trim() ? ["Give them a name."] : []);
  h +=
    (probs.length ? '<p class="alert">' + probs.map(esc).join(" ") + "</p>" : "") +
    '<div class="trkBtns">' +
    (st > 1 ? '<button type="button" class="btn" data-sw="back">Back</button>' : "") +
    '<button type="button" class="btn pri" data-sw="next"' +
    (probs.length ? " disabled" : "") +
    ">" +
    (st === 5 ? "Add to this scene" : "Next") +
    "</button></div>";
  openDlg("New supporting character", h, null, null, null);
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").dataset.sw = "1";
}
$("#dlgBody").addEventListener("input", ev => {
  if (!sw || !$("#dlgBody").dataset.sw) return;
  const t = ev.target;
  if (t.id === "swTrait") sw.trait = t.value;
  else if (t.id === "swName") sw.name = t.value;
  else if (t.id === "swVal") sw.value = t.value;
  else if (t.id === "swNotes") sw.notes = t.value;
  else if (t.dataset.swf) sw.focuses[+t.dataset.swf] = t.value;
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
  if (!sw || !$("#dlgBody").dataset.sw) return;
  const t = ev.target;
  if (t.id === "swSup") {
    sw.sup = t.checked;
    sw.at = {};
    sw.dp = {};
  } else if (t.id === "swDept") sw.dept = t.value;
  else if (t.id === "swSp") {
    sw.species = t.value;
    sw.pick = [];
  } else if (t.id === "swRank") sw.rank = t.value;
  else if (t.dataset.swa) {
    (t.dataset.swa === "at" ? sw.at : sw.dp)[t.dataset.k] = t.value ? +t.value : "";
  } else return;
  supDraw();
});
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-sw],[data-swt],[data-swp]");
  if (!b || !sw || !$("#dlgBody").dataset.sw) return;
  if (b.dataset.swt) {
    sw.trait = b.dataset.swt;
    return supDraw();
  }
  if (b.dataset.swp) {
    const a = b.dataset.swp,
      S = supStats();
    sw.pick = sw.pick.includes(a)
      ? sw.pick.filter(x => x !== a)
      : sw.pick.length < (S.sp ? S.sp.b.choose : 0)
        ? sw.pick.concat(a)
        : sw.pick;
    return supDraw();
  }
  const a = b.dataset.sw;
  if (a === "csReset") {
    crewSupport().used = 0;
    save();
    addLog("New adventure: Crew Support reset.", cur().id);
    return supDraw();
  }
  if (a === "back") {
    sw.step--;
    return supDraw();
  }
  if (a === "next" && sw.step < 5) {
    sw.step++;
    return supDraw();
  }
  if (a === "next") {
    const S = supStats(),
      sp = S.sp,
      cs = crewSupport();
    const c = {
      id: uid(),
      kind: "support",
      name: sw.name.trim(),
      sceneId: cur().id,
      attributes: S.at,
      departments: S.dp,
      focuses: sw.focuses.slice(0, S.R.focuses).map(x => x.trim()),
      values: sw.sup && sw.value.trim() ? [sw.value.trim()] : [],
      traits: [sp ? sp.trait : "", sw.trait.trim()].filter(Boolean),
      species: sw.species,
      rank: sw.rank,
      supervisory: sw.sup,
      improved: {},
      stress: 0,
      det: sw.sup ? 1 : 0,
      protection: 0,
      injuries: [],
      defeated: false,
      acted: false,
      attacks: [],
      special: sp && sp.e.ability && sp.e.ability.text ? [{name: sp.e.ability.name || "Species ability", text: sp.e.ability.text}] : [],
      notes: sw.notes.trim(),
      page: 0
    };
    c.stressMax = supStress(c);
    state.chars.push(c);
    cs.used += S.R.cost;
    addLog(
      c.name +
        " joins as a " +
        (sw.sup ? "supervisory " : "") +
        "supporting character. Crew Support " +
        cs.used +
        (cs.limit ? " of " + cs.limit : "") +
        ".",
      c.sceneId
    );
    sw = null;
    delete $("#dlgBody").dataset.sw;
    save();
    renderRoster();
    renderScene();
    closeDlg();
  }
});
const supStress = c =>
  c.supervisory || list(c.values).length >= 2
    ? c.attributes.fitness
    : list(c.values).length === 1
      ? Math.ceil(c.attributes.fitness / 2)
      : 0;

// bringing one back in a later adventure: one improvement each time
const IMP = {value: 4, attr: 1, dept: 1, focus: 3, talent: 4};
function backDlg(c) {
  const im = (c.improved = c.improved || {}),
    n = k => im[k] || 0,
    can = k => n(k) < IMP[k];
  const done = Object.keys(IMP).every(k => !can(k));
  openDlg(
    "Bring back " + c.name,
    "<p>Each time a supporting character returns in a new adventure, pick one improvement. Core p. 146.</p>" +
      csLine(c.supervisory ? 2 : 1) +
      (done
        ? '<p class="alert">' + esc(c.name) + " has every improvement already. They can still be brought back.</p>"
        : '<label for="bkWhat">Improvement</label><select id="bkWhat">' +
          (can("value") ? '<option value="value">A value (' + n("value") + " of 4)</option>" : "") +
          (can("focus") ? '<option value="focus">A focus (' + n("focus") + " of 3)</option>" : "") +
          (can("talent") ? '<option value="talent">A talent (' + n("talent") + " of 4)</option>" : "") +
          (can("attr") ? '<option value="attr">+1 to an attribute (once)</option>' : "") +
          (can("dept") ? '<option value="dept">+1 to a department (once)</option>' : "") +
          "</select>" +
          '<div id="bkIn"></div>') +
      '<p id="bkMsg" class="sub" aria-live="polite"></p><div class="trkBtns"><button type="button" class="btn pri" data-bk="go">Bring them in</button></div>',
    null,
    null,
    () => {
      const w = $("#bkWhat") ? $("#bkWhat").value : "",
        box = $("#bkIn");
      if (!box || box.dataset.w === w) return;
      box.dataset.w = w;
      box.innerHTML =
        w === "value" || w === "focus"
          ? '<label for="bkTxt">' + (w === "value" ? "The value" : "The focus") + '</label><input id="bkTxt" type="text" maxlength="160">'
          : w === "talent"
            ? '<label for="bkTal">Talent</label><select id="bkTal">' +
              DATA.filter(x => x.section === "talents" && !/^Species/.test(x.group) && x.group !== "Experience")
                .map(x => "<option>" + esc(x.title) + "</option>")
                .join("") +
              '</select><p class="sub">They must meet its requirement.</p>'
            : '<label for="bkKey">Which one</label><select id="bkKey">' +
              (w === "attr" ? ATTR : DEPT)
                .map(k => '<option value="' + k + '">' + cap(k) + " " + (w === "attr" ? c.attributes[k] : c.departments[k]) + "</option>")
                .join("") +
              "</select>";
    }
  );
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").dataset.bkFor = c.id;
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-bk]");
  if (!b) return;
  const c = state.chars.find(x => x.id === $("#dlgBody").dataset.bkFor);
  if (!c) return;
  const im = (c.improved = c.improved || {}),
    w = $("#bkWhat") ? $("#bkWhat").value : "",
    cs = crewSupport();
  let what = "";
  if (w === "value" || w === "focus") {
    const v = $("#bkTxt").value.trim();
    if (!v) {
      $("#bkMsg").textContent = "Write it in first.";
      return;
    }
    (w === "value" ? c.values : c.focuses).push(v.slice(0, 160));
    what = (w === "value" ? "value “" : "focus “") + v + "”";
  } else if (w === "talent") {
    const t = DATA.find(x => x.section === "talents" && x.title === $("#bkTal").value);
    c.special = list(c.special).concat({name: t.title, text: t.summary});
    what = "talent " + t.title;
  } else if (w === "attr") {
    const k = $("#bkKey").value;
    c.attributes[k]++;
    what = "+1 " + cap(k);
  } else if (w === "dept") {
    const k = $("#bkKey").value;
    c.departments[k]++;
    what = "+1 " + cap(k);
  }
  if (w) im[w] = (im[w] || 0) + 1;
  c.stressMax = supStress(c);
  c.stress = Math.min(c.stress, c.stressMax);
  c.sceneId = cur().id;
  c.defeated = false;
  cs.used += c.supervisory ? 2 : 1;
  addLog(
    c.name + " is back" + (what ? ", with a new " + what : "") + ". Crew Support " + cs.used + (cs.limit ? " of " + cs.limit : "") + ".",
    c.sceneId
  );
  save();
  renderRoster();
  renderScene();
  closeDlg();
});
