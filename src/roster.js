// ---- roster
const KIND = {
  pc: "Player character",
  support: "Supporting character",
  minor: "Minor NPC",
  notable: "Notable NPC",
  major: "Major NPC",
  creature: "Creature",
  ship: "Starship"
};
const isCrew = c => c.kind === "pc" || c.kind === "support";
const usesStress = c => isCrew(c) && c.stressMax > 0;
const usesThreat = c => c.kind === "notable" || c.kind === "major";
function statBlockHtml(o) {
  const line = (label, arr) => (list(arr).length ? '<p class="sb"><b>' + label + ":</b> " + list(arr).map(esc).join(", ") + "</p>" : "");
  const grid = (keys, src, ex) =>
    '<div class="grid6">' +
    keys
      .map(k => "<span>" + cap(k) + " <b>" + esc((src || {})[k] ?? 0) + ((ex || {})[k] ? " (+" + esc(ex[k]) + ")" : "") + "</b></span>")
      .join("") +
    "</div>";
  return (
    line("Traits", o.traits) +
    line("Values", o.values) +
    line("Focuses", o.focuses) +
    "<h3>Attributes</h3>" +
    grid(ATTR, o.attributes, o.extraordinary) +
    "<h3>Departments</h3>" +
    grid(DEPT, o.departments) +
    (o.protection ? '<p class="sb"><b>Protection:</b> ' + esc(o.protection) + "</p>" : "") +
    (o.personalThreat || o.pthreatMax ? '<p class="sb"><b>Personal Threat:</b> ' + esc(o.personalThreat || o.pthreatMax) + "</p>" : "") +
    (list(o.attacks).length
      ? "<h3>Attacks</h3><ul>" +
        o.attacks
          .map(
            a =>
              "<li><b>" +
              esc(a.name) +
              "</b>: " +
              [a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities]
                .filter(x => x && String(x).trim())
                .map(esc)
                .join(", ") +
              (a.escalation ? ' <span class="sub">(costs ' + esc(a.escalation) + " Threat to equip)</span>" : "") +
              "</li>"
          )
          .join("") +
        "</ul>"
      : "") +
    (list(o.special).length
      ? "<h3>Special abilities</h3><ul>" + o.special.map(s => "<li><b>" + esc(s.name) + "</b>: " + esc(s.text) + "</li>").join("") + "</ul>"
      : "") +
    (list(o.escalation_options).length
      ? "<h3>Escalation options (1 Threat each)</h3><ul>" + o.escalation_options.map(s => "<li>" + esc(s) + "</li>").join("") + "</ul>"
      : "")
  );
}
function stepper(label, val, max, key) {
  return html`<div class="stp"><span>${label} <b>${val}${max != null ? " / " + max : ""}</b></span><button class="sm" data-c="${key}-" aria-label="Lower ${label}">−</button><button class="sm" data-c="${key}+" aria-label="Raise ${label}">+</button></div>`;
}
function openNpcPicker() {
  document.body.classList.remove("rv");
  $("#q").value = "";
  tokens = [];
  section = "npcs";
  location.hash = "npcs";
  render();
  if (document.body.classList.contains("play")) $("#mid").scrollIntoView({block: "start"});
}
// Minor NPCs from the same rulebook entry share one card with a tick per member
function groupCards(arr) {
  const seen = new Set();
  let h = "";
  for (const c of arr) {
    if (seen.has(c.id)) continue;
    const mates = c.kind === "minor" && c.src ? arr.filter(x => x.kind === "minor" && x.src === c.src) : [c];
    if (mates.length < 2) {
      h += cardHtml(c);
      seen.add(c.id);
      continue;
    }
    mates.forEach(x => seen.add(x.id));
    const alive = mates.filter(x => !x.defeated),
      lead = alive[0] || mates[0],
      base = lead.name.replace(/\s+\d+$/, "");
    h +=
      '<div class="card grp' +
      (alive.length ? "" : " down") +
      '" data-id="' +
      lead.id +
      '"><div class="cardTop"><button class="cname" data-c="open">' +
      esc(base) +
      " &times; " +
      mates.length +
      '</button><span class="sub">' +
      KIND[lead.kind] +
      (lead.protection ? ", Protection " + lead.protection : "") +
      ", " +
      alive.length +
      " standing</span></div>" +
      '<div class="ticks">' +
      mates
        .map(x => {
          const t = x.name.startsWith(base) ? x.name.slice(base.length).trim() || "1" : x.name;
          return (
            '<button class="tick' +
            (x.defeated ? " down" : "") +
            '" data-c="tick" data-m="' +
            x.id +
            '" aria-pressed="' +
            !!x.defeated +
            '" aria-label="' +
            esc(x.name) +
            (x.defeated ? ", defeated. Tap to bring back." : ". Tap to mark defeated.") +
            '">' +
            esc(t) +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      (list(lead.special).length
        ? '<div class="chips abil">' +
          lead.special
            .map((x, i) => '<button class="chip ab" data-c="ab' + i + '" title="' + esc(x.text || "") + '">' + esc(x.name) + "</button>")
            .join("") +
          "</div>"
        : "") +
      '<p class="hint" style="margin:4px 0">Tap a number when that one is defeated. Minor NPCs go down from any hit they cannot avoid.</p>' +
      (alive.length
        ? '<div class="cardBtns"><button class="btn" data-c="roll">Roll</button><button class="btn" data-c="attack">Attack</button><button class="btn" data-c="hit">Hit one</button></div>'
        : "") +
      "</div>";
  }
  return h;
}
function cardHtml(c) {
  if (isShip(c)) return shipCardHtml(c);
  const fat = usesStress(c) && c.stress >= c.stressMax;
  return (
    '<div class="card' +
    (c.defeated ? " down" : "") +
    '" data-id="' +
    c.id +
    '">' +
    '<div class="cardTop"><button class="cname" data-c="open">' +
    esc(c.name) +
    '</button><span class="sub">' +
    KIND[c.kind] +
    (c.protection ? ", Protection " + c.protection : "") +
    "</span></div>" +
    (usesStress(c) ? stepper("Stress", c.stress, c.stressMax, "stress") : "") +
    (c.kind === "pc" ? stepper("Determination", c.det, 3, "det") : "") +
    (usesThreat(c) ? stepper("Personal Threat", c.pthreat, c.pthreatMax, "pt") : "") +
    '<div class="chips">' +
    (c.defeated ? '<span class="chip bad">Defeated</span>' : "") +
    (fat ? '<span class="chip bad">Fatigued</span>' : "") +
    (c.kind === "notable" && c.avoided ? '<span class="chip">Avoid used this scene</span>' : "") +
    list(c.dropped)
      .map(
        (w, i) => '<button class="chip bad" data-c="drop' + i + '" aria-label="Picked up ' + esc(w) + '">Dropped: ' + esc(w) + " ×</button>"
      )
      .join("") +
    c.injuries
      .map(
        (j, i) =>
          '<button class="chip bad" data-c="inj' +
          i +
          '" aria-label="Remove injury ' +
          esc(j.name) +
          '">' +
          esc(j.name) +
          " (" +
          esc(j.type) +
          " " +
          esc(j.sev) +
          ") ×</button>"
      )
      .join("") +
    "</div>" +
    (list(c.special).length
      ? '<div class="chips abil">' +
        c.special
          .map((x, i) => '<button class="chip ab" data-c="ab' + i + '" title="' + esc(x.text || "") + '">' + esc(x.name) + "</button>")
          .join("") +
        "</div>"
      : "") +
    '<div class="cardBtns">' +
    (local && c.kind === "pc" ? '<button class="btn pri" data-c="call">Call for a roll</button>' : "") +
    '<button class="btn" data-c="roll">Roll</button><button class="btn" data-c="attack">Attack</button><button class="btn" data-c="hit">Take a hit</button>' +
    (c.kind === "pc" ? '<button class="btn" data-c="value">Values</button>' : "") +
    (c.kind === "support" ? '<button class="btn" data-c="back">Bring back</button>' : "") +
    (state.scenes.length > 1 ? '<button class="btn" data-c="move">Move</button>' : "") +
    (c.defeated ? '<button class="btn" data-c="revive">Back up</button>' : "") +
    "</div></div>"
  );
}
function renderRoster() {
  const here = state.chars.filter(c => c.sceneId === cur().id),
    away = state.chars.filter(c => c.sceneId !== cur().id);
  const groups = [
    ["Crew in this scene", here.filter(isCrew)],
    ["NPCs in this scene", here.filter(c => !isCrew(c) && !isShip(c))],
    ["Ships in this scene", here.filter(isShip)]
  ];
  const rh =
    (state.chars.length
      ? groups
          .filter(g => g[1].length)
          .map(g => '<h3 class="rgroup">' + g[0] + "</h3>" + groupCards(g[1]))
          .join("")
      : '<div class="empty">No characters yet. Add your crew, then the NPCs for this scene.</div>') +
    (state.chars.length && !here.length
      ? '<div class="empty">Nobody is in this scene yet. Add characters, or bring some over from another scene.</div>'
      : "") +
    (away.length
      ? '<h3 class="rgroup">In other scenes</h3>' +
        away
          .map(c => {
            const i = state.scenes.findIndex(x => x.id === c.sceneId);
            return (
              '<div class="card away" data-id="' +
              c.id +
              '"><div class="cardTop"><button class="cname" data-c="open">' +
              esc(c.name) +
              '</button><span class="sub">' +
              KIND[c.kind] +
              ", in " +
              esc(sceneLabel(state.scenes[i], i)) +
              '</span></div><div class="cardBtns"><button class="btn" data-c="here">Bring to this scene</button></div></div>'
            );
          })
          .join("")
      : "");
  $("#roster").innerHTML = rh;
  $("#roster2").innerHTML = rh;
  renderTurns();
  renderTabs();
}
["#roster", "#roster2"].forEach(sel =>
  $(sel).addEventListener("click", ev => {
    const b = ev.target.closest("[data-c]");
    if (!b) return;
    const a = b.dataset.c;
    if (a === "tick") {
      const m = state.chars.find(x => x.id === b.dataset.m);
      if (m) {
        m.defeated = !m.defeated;
        if (m.defeated && !m.injuries.length) m.injuries.push({name: "Out of the fight", type: "Stun", sev: 0});
        if (!m.defeated) m.injuries = [];
        save();
        renderRoster();
      }
      return;
    }
    const c = state.chars.find(x => x.id === b.closest(".card").dataset.id);
    if (!c) return;
    if (isShip(c) && a !== "open" && a !== "move" && a !== "roll" && a !== "here") {
      shipAction(c, a);
      return;
    }
    if (a === "open") return openSheet(c);
    if (/^ab\d+$/.test(a)) {
      const x = list(c.special)[+a.slice(2)];
      if (x) {
        openDlg(x.name, '<p class="meta">' + esc(c.name) + ", special ability</p><p>" + esc(x.text || "") + "</p>", "", null);
        $("#dlgCancel").textContent = "Close";
      }
      return;
    }
    if (a === "hit") return hitDlg(c);
    if (a === "call") return callRoll(c);
    if (a === "value") return valueDlg(c);
    if (a === "back") return backDlg(c);
    if (a === "attack") return attackDlg(c);
    if (a === "roll") return openRoll(c);
    if (a === "move") return moveDlg(c);
    if (a === "here") {
      c.sceneId = cur().id;
      c.acted = false;
      save();
      renderRoster();
      return;
    }
    if (a === "stress+") c.stress = clamp(c.stress + 1, 0, c.stressMax);
    else if (a === "stress-") c.stress = clamp(c.stress - 1, 0, c.stressMax);
    else if (a === "det+") c.det = clamp(c.det + 1, 0, 3);
    else if (a === "det-") c.det = clamp(c.det - 1, 0, 3);
    else if (a === "pt+") c.pthreat = clamp(c.pthreat + 1, 0, c.pthreatMax);
    else if (a === "pt-") c.pthreat = clamp(c.pthreat - 1, 0, c.pthreatMax);
    else if (a === "revive") {
      c.defeated = false;
      c.injuries = c.injuries.filter(j => j.type !== "Stun");
    } else if (a.startsWith("inj")) c.injuries.splice(+a.slice(3), 1);
    else if (a.startsWith("drop")) c.dropped = list(c.dropped).filter((w, i) => i !== +a.slice(4));
    save();
    renderRoster();
  })
);
function moveDlg(c) {
  const others = state.scenes.map((x, i) => [x, i]).filter(p => p[0].id !== c.sceneId);
  if (others.length === 1) {
    c.sceneId = others[0][0].id;
    c.acted = false;
    save();
    renderRoster();
    return;
  }
  openDlg(
    "Move " + c.name,
    '<label for="mvTo">Move to</label><select id="mvTo">' +
      others.map(p => '<option value="' + p[0].id + '">' + esc(sceneLabel(p[0], p[1])) + "</option>").join("") +
      "</select>",
    "Move",
    () => {
      c.sceneId = $("#mvTo").value;
      c.acted = false;
      save();
      renderRoster();
    }
  );
}
// taking a hit (dlg.hitChar)
// severity after Protection, which reduces it to a minimum of 1 unless the attack is Piercing (Core pp. 242 and 292)
const pierced = () => !!($("#hPierce") && $("#hPierce").checked);
const hitSev = c => Math.max(1, num("hSev", 3) - (pierced() ? 0 : c.protection || 0));
function hitDlg(c) {
  hitReq.from = "";
  dlg.hitChar = c;
  openDlg(
    "Hit on " + c.name,
    field("hSev", "Severity of the attack or hazard", 3, 1, 9) +
      '<label for="hType">Injury type</label><select id="hType"><option>Stun</option><option>Deadly</option></select>' +
      '<label for="hName">Name of the injury, if it lands</label><input id="hName" type="text" placeholder="Disruptor burn">' +
      (c.protection
        ? '<label class="chk"><input id="hPierce" type="checkbox"> Piercing: ignore Protection ' +
          esc(c.protection) +
          " (Core p. 242)</label>"
        : "") +
      '<p id="hOut" class="out"></p><div id="hOpts" class="trkBtns"></div>',
    null,
    null,
    () => {
      const sev = hitSev(c);
      let o = "",
        note = "";
      const take = '<button type="button" class="btn" data-h="take">Take the Injury (Defeated)</button>';
      if (c.kind === "minor" || (c.kind === "support" && !c.stressMax)) {
        o = '<button type="button" class="btn pri" data-h="down">Defeated</button>';
        note = " This character cannot avoid Injuries.";
      } else if (isCrew(c)) {
        if (c.stress >= c.stressMax) note = " Fatigued, so the Injury cannot be avoided.";
        else if (c.stress + sev <= c.stressMax)
          o = '<button type="button" class="btn pri" data-h="avoid">Avoid: mark ' + sev + " Stress</button>";
        else o = '<button type="button" class="btn pri" data-h="avoid">Avoid: fill the Stress track and take a complication</button>';
        o += take;
        if (local && c.kind === "pc") o += '<button type="button" class="btn" data-h="ask">Let the player choose</button>';
      } else if (usesThreat(c)) {
        if (c.kind === "notable" && c.avoided) note = " Already avoided once this scene.";
        else if (c.pthreat + state.threat >= sev)
          o =
            '<button type="button" class="btn pri" data-h="avoid">Avoid: spend ' +
            sev +
            " Threat (" +
            Math.min(c.pthreat, sev) +
            " Personal, " +
            Math.max(0, sev - c.pthreat) +
            " from the pool)</button>";
        else note = " Not enough Threat to avoid it.";
        o += take;
      } else o = take;
      if (guideOn()) {
        $("#hOut").innerHTML = guideHit(c);
        $("#hOpts").innerHTML = "";
        return;
      }
      $("#hOut").textContent =
        "Severity " +
        sev +
        (c.protection ? (pierced() ? ", Piercing ignores Protection" : " after Protection " + c.protection) : "") +
        "." +
        note;
      $("#hOpts").innerHTML = o;
    }
  );
}
onDlg("h", b => {
  if (!dlg.hitChar) return;
  const c = dlg.hitChar,
    sev = hitSev(c),
    type = $("#hType").value,
    a = b.dataset.h,
    next = list(dlg.hitNext);
  if (a === "ask") return askHit(c, {sev, type, name: $("#hName").value.trim()});
  applyHit(c, {sev, type, name: $("#hName").value.trim()}, a);
  if (next.length) hitNextOpen(next);
});
// an Area attack hits the others one after another, each with its own chance to avoid (Core p. 241)
function hitNextOpen(next) {
  const [n, ...rest] = next,
    c = state.chars.find(x => x.id === n.id && !x.defeated);
  if (!c) return rest.length ? hitNextOpen(rest) : undefined;
  hitDlg(c);
  dlg.hitNext = rest;
  hitReq.from = n.from;
  $("#dlgTitle").textContent = "Area: hit on " + c.name;
  $("#hSev").value = n.sev;
  $("#hType").value = n.type;
  $("#hName").value = n.name;
  if ($("#hPierce")) $("#hPierce").checked = !!n.pierce;
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
}
function applyHit(c, h, a) {
  const {sev, type} = h;
  hitAskClear(c);
  if (a === "avoid") {
    if (isCrew(c)) {
      if (c.stress + sev > c.stressMax) cur().note = c.name + " filled the Stress track: give them a complication.";
      c.stress = clamp(c.stress + sev, 0, c.stressMax);
    } else {
      const p = Math.min(c.pthreat, sev);
      c.pthreat -= p;
      state.threat = Math.max(0, state.threat - (sev - p));
      c.avoided = true;
    }
  } else if (a === "take") {
    c.injuries.push({name: h.name || type + " injury", type, sev});
    c.defeated = true;
  } else if (a === "down") {
    c.defeated = true;
    c.injuries.push({name: type === "Deadly" ? "Killed" : "Unconscious", type, sev});
  } else return;
  if (isCrew(c)) notifyHit(c, h, a);
  if (dlg.hitChar === c) {
    dlg.hitChar = null;
    closeDlg();
  }
  hitReq.from = "";
  save();
  pools();
  renderRoster();
  renderScene();
}
// sheet
let sheetChar = null;
function openSheet(c) {
  if (isShip(c)) return openShipSheet(c);
  sheetChar = c;
  showDrawer(
    c.name,
    (isCrew(c)
      ? '<p class="meta">' + KIND[c.kind] + "</p>" + sheetViewHtml(c, {name: false})
      : '<p class="meta">' + KIND[c.kind] + "</p>" + statBlockHtml(c) + (c.notes ? "<h3>Notes</h3><p>" + esc(c.notes) + "</p>" : "")) +
      '<div class="trkBtns"><button class="btn pri" data-s="edit">Edit</button><button class="btn" data-s="copy">Duplicate</button>' +
      (isCrew(c) ? "" : '<button class="btn" data-s="lib">Save to My NPCs</button>') +
      '<button class="btn" data-s="remove">Remove from roster</button></div>',
    c.page ? "Core Rulebook, page " + c.page : ""
  );
}
function fromNpc(n, name) {
  return {
    id: uid(),
    name,
    kind: n.category in KIND ? n.category : "creature",
    src: n.id,
    stress: 0,
    stressMax: 0,
    det: 0,
    pthreat: n.personalThreat || 0,
    pthreatMax: n.personalThreat || 0,
    avoided: false,
    protection: n.protection || 0,
    injuries: [],
    defeated: false,
    acted: false,
    sceneId: cur().id,
    attributes: Object.assign({}, n.attributes),
    departments: Object.assign({}, n.departments),
    extraordinary: n.extraordinary || null,
    focuses: list(n.focuses).slice(),
    values: list(n.values).slice(),
    traits: list(n.traits).slice(),
    attacks: list(n.attacks).slice(),
    special: list(n.special).slice(),
    escalation_options: list(n.escalation_options).slice(),
    notes: String(n.notes || ""),
    page: n.page || 0
  };
}
function openNpc(e) {
  showDrawer(
    e.title,
    '<p class="meta">' +
      esc(e.group) +
      ", <strong>" +
      esc(e.cost || "") +
      "</strong></p><p>" +
      esc(e.summary) +
      "</p>" +
      statBlockHtml(e.npc) +
      (e.npc && e.npc.notes ? '<p class="sub">' + esc(e.npc.notes) + "</p>" : "") +
      '<div class="addRow"><label for="npcCount">How many</label><input id="npcCount" type="number" inputmode="numeric" value="' +
      (typeof npcPickCount !== "undefined" && npcPickCount ? npcPickCount : 1) +
      '" min="1" max="8"><button class="btn pri" data-s="add" data-npc="' +
      esc(e.id) +
      '">Add to roster</button></div><p class="sub" id="addMsg" aria-live="polite"></p>',
    e.page
      ? "Core Rulebook, page " + e.page
      : e.lib
        ? "My NPC library, saved on this device"
        : e.npc.creature
          ? "Homemade, built with the Core creature rules (pp. 350 to 352); not from a book"
          : "Homemade, built with the Core NPC rules (pp. 348 to 350); not from a book"
  );
  if (typeof tagEditorHtml === "function") $("#dbody").insertAdjacentHTML("beforeend", tagEditorHtml(e));
  if (e.lib)
    $("#dbody").insertAdjacentHTML(
      "beforeend",
      '<div class="trkBtns"><button class="btn" data-s="libdel" data-lib="' +
        esc(e.npc.id) +
        '">Remove from My NPCs</button></div><p class="sub">To change it, add it to the roster, edit it there, then save it again with the same name.</p>'
    );
}
onDrawer("s", b => {
  const a = b.dataset.s;
  if (a === "add") {
    const e = byId[b.dataset.npc];
    if (!e) return;
    const n = clamp(num("npcCount", 1), 1, 8);
    npcPickCount = 0;
    const have = state.chars.filter(c => c.src === e.npc.id).length;
    for (let i = 0; i < n; i++) state.chars.push(fromNpc(e.npc, n > 1 || have ? e.title + " " + (have + i + 1) : e.title));
    save();
    renderRoster();
    $("#addMsg").textContent = "Added " + n + " to the roster.";
    return;
  }
  if (a === "libdel") {
    if (b.dataset.sure) {
      libRemove(b.dataset.lib);
      closeDetail();
    } else {
      b.dataset.sure = "1";
      b.textContent = "Tap again to remove";
    }
    return;
  }
  if (a === "addship") {
    const e = byId[b.dataset.ship];
    if (!e) return;
    const have = state.chars.filter(c => c.src === e.ship.id).length,
      side = $("#shipSide").value,
      nm = ($("#shipName").value || "").trim().slice(0, 60),
      sc = e.ship.scale || 1;
    const reinf = side === "gm" && $("#shipReinf") && $("#shipReinf").checked;
    if (reinf && state.threat < sc) {
      $("#addMsg").textContent = "Not enough Threat: bringing in " + e.title + " costs " + sc + ", and you have " + state.threat + ".";
      return;
    }
    const ship = fromShip(e.ship, nm || (have ? e.title + " " + (have + 1) : e.title), side);
    state.chars.push(ship);
    if (reinf) {
      state.threat -= sc;
      addLog(ship.name + " arrives as reinforcements: " + sc + " Threat spent.", cur().id);
    }
    save();
    pools();
    renderRoster();
    $("#addMsg").textContent = "Added " + ship.name + " to the roster." + (reinf ? " Spent " + sc + " Threat." : "");
    $("#shipName").value = "";
    return;
  }
  const c = sheetChar;
  if (!c) return;
  if (a === "editship") {
    closeDetail();
    return editShip(c);
  }
  if (a === "edit") {
    closeDetail();
    editChar(c);
  } else if (a === "lib") {
    b.textContent = libSaveChar(c);
    b.disabled = true;
  } else if (a === "copy") {
    const d = JSON.parse(JSON.stringify(c));
    d.id = uid();
    d.name = c.name + " copy";
    d.sceneId = cur().id;
    state.chars.push(d);
    save();
    renderRoster();
    closeDetail();
  } else if (a === "remove") {
    if (b.dataset.sure) {
      state.chars = state.chars.filter(x => x !== c);
      sheetChar = null;
      save();
      renderRoster();
      closeDetail();
    } else {
      b.dataset.sure = "1";
      b.textContent = "Tap again to remove";
    }
  }
});
// add and edit
const DEF = {
  pc: [
    [9, 9, 9, 9, 9, 9],
    [2, 2, 2, 2, 2, 2]
  ],
  support: [
    [8, 8, 8, 8, 8, 8],
    [1, 1, 1, 1, 1, 1]
  ],
  minor: [
    [9, 9, 8, 8, 7, 7],
    [2, 2, 1, 1, 0, 0]
  ],
  notable: [
    [10, 9, 9, 8, 8, 7],
    [3, 2, 2, 1, 1, 0]
  ],
  major: [
    [10, 10, 9, 9, 9, 9],
    [3, 3, 3, 3, 2, 2]
  ]
};
function editChar(c, kind) {
  const k = c ? c.kind : kind,
    d = DEF[k] || DEF.minor;
  const A = c ? c.attributes : Object.fromEntries(ATTR.map((a, i) => [a, d[0][i]])),
    Dp = c ? c.departments : Object.fromEntries(DEPT.map((a, i) => [a, d[1][i]]));
  const g = (keys, src, pre, max) =>
    '<div class="grid6 form">' +
    keys
      .map(
        x =>
          '<span><label for="' +
          pre +
          x +
          '">' +
          cap(x) +
          '</label><input id="' +
          pre +
          x +
          '" type="number" inputmode="numeric" min="0" max="' +
          max +
          '" value="' +
          esc(src[x] ?? 0) +
          '"></span>'
      )
      .join("") +
    "</div>";
  const txt = (id, label, val, ph) =>
    '<label for="' +
    id +
    '">' +
    label +
    '</label><input id="' +
    id +
    '" type="text" value="' +
    esc(val || "") +
    '" placeholder="' +
    (ph || "") +
    '">';
  const crew = k === "pc" || k === "support",
    thr = k === "notable" || k === "major";
  openDlg(
    c ? "Edit " + c.name : "Add " + KIND[k].toLowerCase(),
    txt("eName", "Name", c ? c.name : "", "") +
      "<h3>Attributes</h3>" +
      g(ATTR, A, "eA_", 15) +
      "<h3>Departments</h3>" +
      g(DEPT, Dp, "eD_", 5) +
      (crew
        ? field(
            "eStress",
            k === "pc"
              ? "Maximum Stress (normally equal to Fitness)"
              : "Maximum Stress (0 with no values, half Fitness with one, Fitness with two or more)",
            c ? c.stressMax : k === "pc" ? A.fitness : 0,
            0,
            20
          )
        : "") +
      (thr ? field("ePT", "Personal Threat", c ? c.pthreatMax : k === "major" ? 6 : 3, 0, 12) : "") +
      field("eProt", "Protection", c ? c.protection : 0, 0, 5) +
      txt("eTr", "Traits, separated by commas", c ? list(c.traits).join(", ") : "", "Human, Starfleet officer") +
      txt("eFoc", "Focuses, separated by commas", c ? list(c.focuses).join(", ") : "", "") +
      txt("eVal", "Values, separated by semicolons", c ? list(c.values).join("; ") : "", "") +
      '<label for="eNotes">Notes (talents, gear, reminders)</label><textarea id="eNotes" rows="3">' +
      esc(c ? c.notes : "") +
      "</textarea>",
    c ? "Save" : "Add to roster",
    () => {
      const t = c || {
        id: uid(),
        kind: k,
        src: null,
        stress: 0,
        det: k === "pc" ? 1 : 0,
        pthreat: 0,
        avoided: false,
        injuries: [],
        defeated: false,
        acted: false,
        sceneId: cur().id,
        attacks: [],
        special: [],
        page: 0
      };
      t.name = $("#eName").value.trim() || KIND[k];
      t.attributes = Object.fromEntries(ATTR.map(x => [x, num("eA_" + x, 8)]));
      t.departments = Object.fromEntries(DEPT.map(x => [x, num("eD_" + x, 0)]));
      t.stressMax = crew ? Math.max(0, num("eStress", 0)) : 0;
      t.stress = clamp(t.stress, 0, t.stressMax);
      const pm = thr ? Math.max(0, num("ePT", 0)) : 0;
      if (!c) t.pthreat = pm;
      t.pthreatMax = pm;
      t.pthreat = clamp(t.pthreat, 0, pm);
      t.protection = Math.max(0, num("eProt", 0));
      const sp = (id, re) =>
        $("#" + id)
          .value.split(re)
          .map(x => x.trim())
          .filter(Boolean);
      t.traits = sp("eTr", /,/);
      t.focuses = sp("eFoc", /,/);
      t.values = sp("eVal", /;/);
      t.challenged = list(t.challenged).filter(v => t.values.includes(v)); // a rewritten value is no longer crossed out
      t.notes = $("#eNotes").value.trim();
      if (!c) state.chars.push(t);
      save();
      renderRoster();
    }
  );
}
$("#addChar").onclick = () => {
  openDlg(
    "Add to roster",
    '<label for="aKind">What are you adding?</label><select id="aKind"><option value="pc">Player character</option><option value="supwiz">Supporting character, step by step</option><option value="support">Supporting character, quick form</option><option value="file">Player character from a builder file or code</option><option value="book">NPC or starship from the rulebook</option><option value="ship">Custom starship</option><option value="gen">Generate an NPC from a description</option><option value="minor">Custom Minor NPC</option><option value="notable">Custom Notable NPC</option><option value="major">Custom Major NPC</option></select><p class="sub">Rulebook NPCs open the NPC list. Pick one and choose Add to roster.</p>',
    "Continue",
    () => {
      const k = $("#aKind").value;
      if (k === "book") openNpcPicker();
      else if (k === "ship") setTimeout(() => editShip(null), 0);
      else if (k === "gen") setTimeout(genDlg, 0);
      else if (k === "file") setTimeout(importCharDlg, 0);
      else if (k === "supwiz") setTimeout(supDlg, 0);
      else setTimeout(() => editChar(null, k), 0);
    }
  );
};
// ---- scene
function renderTurns() {
  const live = state.chars.filter(c => !c.defeated && c.sceneId === cur().id && !(isShip(c) && c.side !== "gm"));
  const th = live.length
    ? live
        .map(
          c =>
            '<button class="turn ' +
            (isCrew(c) ? "crew" : "npc") +
            (c.acted ? " done" : "") +
            '" data-id="' +
            c.id +
            '" aria-pressed="' +
            !!c.acted +
            '">' +
            esc(c.name) +
            (isShip(c) ? " " + (c.turns || 0) + "/" + c.scale : "") +
            "</button>"
        )
        .join("")
    : '<span class="sub">Nobody in this scene yet.</span>';
  $("#turns").innerHTML = th;
  $("#barTurns").innerHTML = live.length ? th : '<span class="sub">Nobody in this scene yet.</span>';
}
function renderTabs() {
  $("#sceneTabs").innerHTML =
    state.scenes
      .map((x, i) => {
        const n = state.chars.filter(c => c.sceneId === x.id).length;
        return (
          '<button class="tab" role="tab" aria-selected="' +
          (i === state.active) +
          '" data-i="' +
          i +
          '">' +
          esc(sceneLabel(x, i)) +
          ' <span class="sub">' +
          n +
          (n === 1 ? " character" : " characters") +
          ", round " +
          x.round +
          "</span></button>"
        );
      })
      .join("") +
    '<button class="btn" id="addScene">Add scene</button>' +
    (state.scenes.length > 1 ? '<button class="btn" id="delScene">Remove this scene</button>' : "");
}
function switchScene(i) {
  state.active = clamp(i, 0, state.scenes.length - 1);
  tracks = cur().tracks;
  save();
  renderRoster();
  renderScene();
  renderTracks();
}
$("#sceneTabs").addEventListener("click", ev => {
  const t = ev.target.closest(".tab");
  if (t) return switchScene(+t.dataset.i);
  if (ev.target.closest("#addScene")) {
    state.scenes.push(newScene(""));
    switchScene(state.scenes.length - 1);
    $("#sceneName").focus();
    return;
  }
  const d = ev.target.closest("#delScene");
  if (!d) return;
  if (!d.dataset.sure) {
    d.dataset.sure = "1";
    d.textContent = "Tap again to remove";
    return;
  }
  const gone = cur();
  state.scenes = state.scenes.filter(x => x !== gone);
  state.active = 0;
  state.chars.forEach(c => {
    if (c.sceneId === gone.id) {
      c.sceneId = state.scenes[0].id;
      c.acted = false;
    }
  });
  switchScene(0);
});
function renderScene() {
  renderTabs();
  renderSide();
  renderLog();
  $("#scene").classList.toggle("shut", !!state.collapsed);
  if (document.activeElement !== $("#sceneName")) $("#sceneName").value = cur().name || "";
  $("#roundN").textContent = "Round " + cur().round;
  $("#toggleScene").setAttribute("aria-expanded", String(!state.collapsed));
  renderBar();
  $("#traits").innerHTML = cur()
    .traits.map(
      t =>
        '<span class="trait" data-id="' +
        t.id +
        '"><button data-tr="-" aria-label="Lower or remove ' +
        esc(t.name) +
        '">−</button><span>' +
        esc(t.name) +
        (t.potency > 1 ? " " + t.potency : "") +
        '</span><button data-tr="+" aria-label="Raise potency of ' +
        esc(t.name) +
        '">+</button></span>'
    )
    .join("");
  $("#sceneNote").textContent = cur().note || "";
  renderTurns();
}
$("#sceneName").addEventListener("input", ev => {
  cur().name = ev.target.value.trim();
  save();
  const t = $('#sceneTabs .tab[data-i="' + state.active + '"]');
  if (t && t.firstChild) t.firstChild.textContent = sceneLabel(cur(), state.active) + " ";
  renderBar();
});
$("#traitForm").addEventListener("submit", ev => {
  ev.preventDefault();
  const v = $("#traitIn").value.trim();
  if (!v) return;
  cur().traits.push({id: uid(), name: v, potency: 1});
  $("#traitIn").value = "";
  save();
  renderScene();
});
$("#traits").addEventListener("click", ev => {
  const b = ev.target.closest("[data-tr]");
  if (!b) return;
  const t = cur().traits.find(x => x.id === b.parentElement.dataset.id);
  if (!t) return;
  if (b.dataset.tr === "+") t.potency++;
  else if (t.potency > 1) t.potency--;
  else cur().traits = cur().traits.filter(x => x !== t);
  save();
  renderScene();
});
["#turns", "#barTurns"].forEach(sel =>
  $(sel).addEventListener("click", ev => {
    const b = ev.target.closest(".turn");
    if (!b) return;
    const c = state.chars.find(x => x.id === b.dataset.id);
    if (c) {
      if (isShip(c)) {
        const was = c.turns || 0;
        c.turns = (was + 1) % (c.scale + 1);
        c.acted = c.turns >= c.scale;
        if (c.turns > was) c.conds = list(c.conds).filter(k => k !== "brace");
      } else {
        c.acted = !c.acted;
        if (c.acted && isCrew(c))
          state.chars.forEach(x => {
            if (isShip(x) && x.side !== "gm" && x.sceneId === c.sceneId) x.conds = list(x.conds).filter(k => k !== "brace");
          });
      }
      save();
      renderTurns();
      renderRoster();
    }
  })
);
$("#nextRound").onclick = () => {
  const pn = shipRoundEnd(cur().id);
  state.chars.forEach(c => {
    if (c.sceneId === cur().id) {
      c.acted = false;
      c.turns = 0;
    }
  });
  cur().round++;
  cur().note = pn;
  save();
  renderRoster();
  renderScene();
};
$("#newScene").onclick = () => {
  const had = state.momentum > 0;
  state.momentum = Math.max(0, state.momentum - 1);
  const ships = state.chars.some(c => c.sceneId === cur().id && isShip(c));
  state.chars.forEach(c => {
    if (c.sceneId === cur().id) {
      c.acted = false;
      c.avoided = false;
      c.pthreat = c.pthreatMax || 0;
      if (isShip(c)) {
        c.shields = c.shieldsMax;
        c.persist = [];
        c.sysUsed = {};
      }
    }
  });
  cur().round = 1;
  cur().note =
    "New scene: " +
    (had ? "Momentum reduced by 1, " : "") +
    "turns reset, Personal Threat refilled" +
    (ships ? ", ship shields back to full" : "") +
    ". Remove traits that no longer apply.";
  save();
  pools();
  renderRoster();
  renderScene();
};
$("#toggleScene").onclick = () => {
  state.collapsed = !state.collapsed;
  save();
  renderScene();
};

// ---- collapsible roster and notes
function renderSide() {
  const r = !!state.shutRoster,
    n = !!state.shutNotes;
  $("#rosterPanel").classList.toggle("shut", r);
  $("#notesPanel").classList.toggle("shut", n);
  $("#foldRoster").setAttribute("aria-expanded", String(!r));
  $("#foldNotes").setAttribute("aria-expanded", String(!n));
  $("#addChar").hidden = r;
  $("#side").classList.toggle("allshut", r && n);
  const sr = !!state.shutSRoster,
    sn = !!state.shutSNotes,
    sd = !!state.shutSide;
  $("#sRosterPanel").classList.toggle("shut", sr);
  $("#sNotesPanel").classList.toggle("shut", sn);
  $("#addChar2").hidden = sr;
  $("#foldSRoster").setAttribute("aria-expanded", String(!sr));
  $("#foldSNotes").setAttribute("aria-expanded", String(!sn));
  $("#mid").classList.toggle("sideShut", sd);
  $("#foldSide").setAttribute("aria-expanded", String(!sd));
  const lbl = "Notes for " + sceneLabel(cur(), state.active);
  $("#noteSceneL").textContent = lbl;
  $("#noteSceneL2").textContent = lbl;
  for (const id of ["noteScene", "noteScene2"]) if (document.activeElement !== $("#" + id)) $("#" + id).value = cur().notes || "";
  for (const id of ["noteAll", "noteAll2"]) if (document.activeElement !== $("#" + id)) $("#" + id).value = state.notes || "";
}
function renderBar() {
  const sc = cur(),
    shut = !!state.barShut;
  $("#barName").textContent = (sc.name || sceneLabel(sc, state.active)) + ", round " + sc.round;
  $("#sceneBar").classList.toggle("shut", shut);
  $("#barOpen").hidden = !shut;
  fitMid();
}
function fitMid() {
  const m = $("#mid");
  if (innerWidth <= 760) {
    m.style.height = "";
    return;
  }
  m.style.height = Math.max(420, innerHeight - 24 - $("#top").offsetHeight - $("#sceneBar").offsetHeight - 24) + "px";
}
addEventListener("resize", fitMid);
if ("IntersectionObserver" in window && $("#scene"))
  new IntersectionObserver(
    es => {
      for (const e of es) $("#sceneBar").classList.toggle("away", e.isIntersecting);
    },
    {root: innerWidth > 760 ? $("#main") : null, threshold: 0.05}
  ).observe($("#scene"));
const goScene = () => {
  if (state.collapsed) {
    state.collapsed = false;
    save();
    renderScene();
  }
  $("#scene").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
};
$("#barGo").onclick = goScene;
$("#barJump").onclick = goScene;
$("#barShut").onclick = () => {
  state.barShut = true;
  save();
  renderBar();
};
$("#barOpen").onclick = () => {
  state.barShut = false;
  save();
  renderBar();
};
$("#foldSide").onclick = () => {
  state.shutSide = !state.shutSide;
  save();
  renderSide();
};
$("#foldSRoster").onclick = () => {
  state.shutSRoster = !state.shutSRoster;
  save();
  renderSide();
};
$("#foldSNotes").onclick = () => {
  state.shutSNotes = !state.shutSNotes;
  save();
  renderSide();
};
$("#addChar2").onclick = () => $("#addChar").onclick();
$("#foldRoster").onclick = () => {
  state.shutRoster = !state.shutRoster;
  save();
  renderSide();
};
$("#foldNotes").onclick = () => {
  state.shutNotes = !state.shutNotes;
  save();
  renderSide();
};
for (const [a, b] of [
  ["noteScene", "noteScene2"],
  ["noteScene2", "noteScene"]
])
  $("#" + a).addEventListener("input", ev => {
    cur().notes = ev.target.value;
    $("#" + b).value = ev.target.value;
    save();
  });
for (const [a, b] of [
  ["noteAll", "noteAll2"],
  ["noteAll2", "noteAll"]
])
  $("#" + a).addEventListener("input", ev => {
    state.notes = ev.target.value;
    $("#" + b).value = ev.target.value;
    save();
  });
function openNotes(which) {
  state.shutSNotes = false;
  state.collapsed = false;
  if (which !== "all" && +which !== state.active) switchScene(+which);
  save();
  renderScene();
  const el = which === "all" ? $("#noteAll2") : $("#noteScene2");
  $("#sNotesPanel").scrollIntoView({block: "start"});
  el.focus();
}
