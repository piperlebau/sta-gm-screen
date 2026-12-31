// ---- starships
// a stat block's "See page 223." becomes the talent's summary, when it is one (data/ship_talents.json, c24)
let talentMap = null;
function shipTalentEntry(name) {
  if (!talentMap) {
    talentMap = {};
    Object.values(byId).forEach(e => {
      if (e && /^Starship talents/.test(e.group || "")) talentMap[talentKey(e.title)] = e;
    });
  }
  return talentMap[talentKey(name)];
}
const specialText = s => {
  const t = /^(see page \d+\.?)?$/i.test(String(s.text || "").trim()) && shipTalentEntry(s.name);
  return t ? t.summary + " (p. " + t.page + ")" : s.text;
};
function shipBlockHtml(o) {
  const grid = (keys, src) => html`<div class="grid6">${keys.map(k => html`<span>${cap(k)} <b>${(src || {})[k] ?? 0}</b></span>`)}</div>`;
  const weapons = list(o.weapons).length ? o.weapons : [],
    notes = weapons.length ? qualityNotes(weapons.flatMap(wQual)) : "";
  const wLine = w =>
    [wType(w), w.range ? w.range + " range" : "", w.damage ? "damage " + w.damage : "", w.qualities]
      .filter(x => x && String(x).trim())
      .join(", ");
  return html`${list(o.traits).length ? html`<p class="sb"><b>Traits:</b> ${o.traits.join(", ")}</p>` : ""}
    <p class="sb"><b>Scale:</b> ${o.scale} &nbsp; <b>Resistance:</b> ${o.resistance} &nbsp; <b>Shields:</b> ${o.shieldsMax ?? o.shields}</p>
    ${o.crewQuality ? html`<p class="sb"><b>Crew:</b> ${o.crewQuality}${o.crewAttribute ? html` (attribute ${o.crewAttribute}, department ${o.crewDepartment})` : ""}</p>` : ""}
    <h3>Systems</h3>${grid(SYS, o.systems)}
    <h3>Departments</h3>${grid(DEPT, o.departments)}
    ${weapons.length ? html`<h3>Weapons</h3><ul>${weapons.map(w => html`<li><b>${w.name}</b>: ${wLine(w)}</li>`)}</ul>` : ""}
    ${notes ? html`<details class="qNotes"><summary>What these qualities do</summary><ul>${notes}</ul><p class="sub">Short summaries. Core Rulebook pages 226 to 229 have the full rules.</p></details>` : ""}
    ${list(o.special).length ? html`<h3>Talents and special rules</h3><ul>${o.special.map(s => html`<li><b>${s.name}</b>: ${specialText(s)}</li>`)}</ul>` : ""}`;
}
function shipCardHtml(c) {
  const crit = totalBreaches(c) > c.scale,
    used = Object.keys(c.sysUsed || {}),
    br = c.breaches || {};
  return html`<div class="card k-ship${c.defeated ? " down" : ""}${c.hidden ? " hid" : ""}" data-id="${c.id}">
    <div class="cardTop"><button class="cname" data-c="open">${c.name}</button>
    <span class="sub">${c.side === "gm" ? "NPC ship" : "Player ship"}${c.registry ? ", " + c.registry : ""}, Scale ${c.scale}, Resistance ${c.resistance}</span></div>
    ${stepper(c.shieldsDown ? (c.cloaked ? "Shields down" : "Shields lowered") : "Shields", c.shields, shieldMax(c), "sh", shieldMarks(c.shieldsMax).map(k => k - 1))}
    <div class="chips">
      ${veilChip(c.hidden)}${html`<button class="chip${powerLeft(c) ? "" : " bad"}" data-c="reserve" aria-pressed="${String(powerLeft(c))}">Reserve Power: ${powerLeft(c) ? "available" : "used"}</button>`}
      ${c.defeated ? html`<span class="chip bad">Destroyed</span>` : crit ? html`<span class="chip bad">Critical damage: no actions</span>` : ""}
      ${SYS.filter(k => br[k]).map(k => {
        const pt = (c.patched || {})[k] || 0;
        return html`<button class="chip bad" data-c="br-${k}" aria-label="Patch or repair a ${k} breach">${cap(k)} breach${br[k] > 1 ? " " + br[k] : ""}${pt ? ", " + pt + " patched" : ""}${sysDamage(c, k).destroyed ? ", destroyed" : ""}</button>`;
      })}
      ${SYS.filter(k => (c.brFx || {})[k]).map(k => html`<button class="chip bad" data-c="fx-${k}" aria-label="End the effects of the earlier ${k} breaches">${cap(k)}: effects of ${c.brFx[k] > 1 ? c.brFx[k] + " earlier breaches" : "an earlier breach"} ×</button>`)}
      ${list(c.persist).map((p, i) => html`<button class="chip bad" data-c="pe-${i}" aria-label="Stop the Persistent damage from ${p.name}">${p.name}: ${p.dmg} a round, ${p.rounds} left ×</button>`)}
      ${c.shakenPending ? html`<button class="chip bad" data-c="shaken">Shaken: the captain picks a result</button>` : ""}
      ${list(c.rerouted).map(k => html`<button class="chip" data-c="rr-${k}" aria-label="Clear the power rerouted to ${cap(k)}">Reserve Power rerouted to ${cap(k)} ×</button>`)}
      ${c.disarmed ? html`<span class="chip bad">Weapons not armed</span>` : ""}${c.shieldsDown ? html`<span class="chip bad">${c.cloaked ? "Shields down" : "Shields lowered"}</span>` : ""}${
        c.cloaked
          ? html`<span class="chip" title="Core p. 220: it can't attack, nor be attacked unless found">Cloaked</span>${list(c.foundBy).map(id =>
              id === "*" ? html`<span class="chip">Found: anyone may target it</span>` : charById(id) ? html`<span class="chip">Found by ${charById(id).name}</span>` : ""
            )}`
          : ""
      }
      ${coreBreach(c) || c.core === "stable" ? html`<button class="chip bad" data-c="core">${c.core === "stable" ? "Reactor stabilized" : c.core === "ejected" ? "Reactor ejected: roll each round" : "Warp core breach: roll each round"}</button>` : ""}
      ${list(c.conds).map(k => html`<button class="chip bad" data-c="cd-${k}" aria-label="Clear: ${SHIP_COND[k] || k}">${SHIP_COND[k] || k} ×</button>`)}
      ${shotChips(c)}
      ${c.side === "gm" && used.length ? html`<span class="chip">Used this round: ${used.map(cap).join(", ")}</span>` : ""}
    </div>
    <div class="cardBtns"><button class="btn" data-c="fire">Fire</button><button class="btn" data-c="dmg">Take damage</button><button class="btn" data-c="stations">Stations</button>
    ${c.side === "gm" ? html`<button class="btn" data-c="roll">Roll</button>` : html`<button class="btn" data-c="shipcode">For players</button>`}${state.scenes.length > 1 ? html`<button class="btn" data-c="move">Move</button>` : ""}
    ${veilBtn(c, c.hidden)}</div>
  </div>`;
}
function shipAction(c, a) {
  if (a === "sh+") c.shields = clamp(c.shields + 1, 0, shieldMax(c));
  else if (a === "sh-") c.shields = clamp(c.shields - 1, 0, shieldMax(c));
  else if (a.startsWith("rr-")) rerouteUse(c, a.slice(3));
  else if (a === "core") return (coreDlg(c), true);
  else if (a === "reserve") c.side === "gm" ? (c.powUsed = !c.powUsed) : (c.reserve = !c.reserve);
  else if (a.startsWith("fx-")) {
    delete c.brFx[a.slice(3)]; // patched or repaired
    addLog(c.name + ": the earlier " + cap(a.slice(3)) + " breach no longer affects this section.", c.sceneId);
  } else if (a.startsWith("br-")) return (breachDlg(c, a.slice(3)), true);
  else if (a === "stations") return (stationsDlg(c), true);
  else if (a === "shipcode") return (shipCodeDlg(c), true);
  else if (a.startsWith("pe-")) c.persist = list(c.persist).filter((p, i) => i !== +a.slice(3));
  else if (a.startsWith("cd-")) c.conds = list(c.conds).filter(k => k !== a.slice(3));
  else if (a === "shaken") {
    openDlg("Shaken: " + c.name, shakenPickHtml(c) || "<p>Nothing left to pick.</p>", null, null, null);
    $("#dlgCancel").textContent = "Close";
    return true;
  } else if (a.startsWith("shot-")) return (openShotDlg(a.slice(5)), true);
  else if (a === "dmg") return (damageDlg(c), true);
  else if (a === "fire") return (fireDlg(c), true);
  else return false;
  save();
  renderRoster();
  return true;
}
// shaken on a players' ship: the captain (or highest-ranking officer aboard) picks a result or rolls for it (Core pp. 308 to 309)
const SHAKE_OPTS = [
  ["brace", "Brace for impact", "the next turn taken aboard has no major action."],
  ["power", "Losing power", "Reserve Power is lost, and the next Regain Power task is +1 Difficulty."],
  ["casualty", "Casualties and minor damage", "the ship takes a complication."]
];
const SHIP_COND = {brace: "Braced: next turn has no major action", regain: "Next Regain Power +1 Difficulty"};
// a player character with Gut Feeling, wherever they are (Core p. 149 sets no place)
const gutWho = () => state.chars.find(x => isCrew(x) && !x.practice && hasTalent(x, "Gut Feeling"));
function shakenPickHtml(c) {
  if (!c || !c.shakenPending) return "";
  return html`<div class="atkBox skBox">
    <p><b>${c.name} is shaken.</b> The captain, or the highest-ranking officer aboard, picks one, or rolls for it.${c.shakenPending > 1 ? " " + c.shakenPending + " results to pick." : ""}</p>
    <div class="cardBtns">
    ${SHAKE_OPTS.map(o => html`<button type="button" class="btn" data-sk="${o[0]}" data-skship="${c.id}">${o[1]}</button>`)}
    <button type="button" class="btn" data-sk="roll" data-skship="${c.id}">Roll for it</button></div>
    <p class="sub">${SHAKE_OPTS.map((o, i) => html`${i ? " " : ""}<b>${o[1]}:</b> ${o[2]}`)} Core p. 308.</p></div>`;
}
function shakenApply(c, k) {
  if (k === "brace") {
    c.conds = [...new Set(list(c.conds).concat("brace"))];
    return "Brace for impact: the next turn taken aboard has no major action.";
  }
  if (k === "power") {
    const had = !!c.reserve,
      // Backup EPS Conduits (Core p. 220): a d20 at or under Structure and the power comes back
      v = had && hasTalent(c, "Backup EPS Conduits") ? d20() : 0,
      kept = v && powerSaved(c, "Backup EPS Conduits", "structure", v);
    c.reserve = !!kept;
    c.conds = [...new Set(list(c.conds).concat("regain"))];
    return (
      "Losing power: " +
      (had ? "Reserve Power is lost" : "no Reserve Power to lose") +
      (v ? " (Backup EPS Conduits rolled " + v + " against Structure " + ((c.systems || {}).structure || 0) + (kept ? ": it comes back)" : ": no luck)") : "") +
      ", and the next Regain Power task is +1 Difficulty."
    );
  }
  return "Casualties and minor damage: the ship takes a complication. Name it and add it as a trait.";
}
onDlg("sk", b => {
  const c = state.chars.find(x => x.id === b.dataset.skship);
  if (!c || !c.shakenPending) return;
  let k = b.dataset.sk,
    v = 0;
  if (k === "roll") {
    v = d20();
    while (v >= 19) v = d20();
    k = v <= 6 ? "brace" : v <= 12 ? "power" : "casualty";
  }
  const msg = c.name + (v ? ", shaken: rolled " + v + ". " : ", shaken: chosen aboard. ") + shakenApply(c, k);
  c.shakenPending--;
  addLog(msg, c.sceneId);
  if (!c.hidden) state.chars.filter(x => x.kind === "pc" && x.sceneId === c.sceneId).forEach(x => notifyChar(x, msg));
  const box = b.closest(".skBox");
  if (box) {
    const d = document.createElement("div");
    d.innerHTML = html`<p class="alert">${msg}</p>${shakenPickHtml(c)}`;
    box.replaceWith(...d.childNodes);
  }
  save();
  renderRoster();
});
// an Immediate spend by a player (Core p. 264): Momentum, or Threat they add, or some of each, as they choose. immSel: the
// picker; immOn: it's used; immM: the Momentum in it; immPay: pays n and says how
const immWords = (m, t) => [m ? m + " Momentum" : "", t ? t + " Threat added" : ""].filter(Boolean).join(" and ");
const immSel = (id, n, label) =>
  html`<label for="${id}">${label}</label><select id="${id}"><option value="">Not used</option>${Array.from({length: n + 1}, (_, i) => n - i)
    .filter(m => m <= state.momentum)
    .map(m => html`<option value="${String(m)}">${immWords(m, n - m)}</option>`)}</select>`;
const immOn = id => !!$("#" + id) && $("#" + id).value !== "";
const immM = id => (immOn(id) ? +$("#" + id).value : 0);
function immPay(n, m) {
  const mm = clamp(m, 0, Math.min(n, state.momentum));
  state.momentum -= mm;
  state.threat += n - mm;
  return immWords(mm, n - mm);
}
// Precautions (Core p. 157): once a scene, someone on the ship's side here prevents a breach on it, an NPC on their own ship
// included (A&A p. 45). Characters: roster.js precWho
const precShipWho = sh => (sh ? state.chars.filter(x => x.sceneId === sh.sceneId && !isShip(x) && sideOf(x) === sideOf(sh) && !x.defeated && hasTalent(x, "Precautions") && x.precUsed !== sh.sceneId) : []);
// the Karagite Order of Heroism (Core p. 173): once a mission, a holder ignores one breach on their ship, wherever they are,
// for 2 Momentum (Immediate) and a complication; not in a mission they avoided an Injury with it
const karaShipWho = sh => (sh && sh.side !== "gm" ? state.chars.filter(x => x.kind === "pc" && !x.defeated && karagiteOk(x, state.missionNo || 1)) : []);
function precShipChk(sh, id) {
  const x = precShipWho(sh)[0],
    k = karaShipWho(sh)[0];
  return html`${x ? html`<label class="chk"><input id="${id}" type="checkbox"> Precautions (${x.name}), only for their own ship: prevent a breach from this hit</label>` : ""}${
    k ? immSel(id + "K", 2, "Karagite Order of Heroism (" + k.name + "): ignore a breach and take a complication") : ""
  }`;
}
let karaMom = 0;
const karaShipOn = id => ((karaMom = immM(id + "K")), immOn(id + "K")); // and how it is paid, for precShipDone
function precShipDone(sh, o) {
  const k = o.karagited && karaShipWho(sh)[0];
  if (k) {
    const paid = immPay(2, karaMom);
    k.karagite = state.missionNo || 1;
    cur().note = k.name + " used the Karagite Order of Heroism: give them a complication.";
    addLog(k.name + "'s Karagite Order of Heroism: a breach on " + sh.name + " is ignored for " + paid + ", and a complication; used for this mission (Core p. 173).", sh.sceneId);
    pools();
  }
  const x = o.prevented && precShipWho(sh)[0];
  if (!x) return;
  x.precUsed = sh.sceneId;
  addLog(x.name + "'s Precautions: a breach on " + sh.name + " is prevented (Core p. 157).", sh.sceneId);
}
function damageDlg(c) {
  dlg.dmgShip = c;
  openDlg(
    "Damage to " + c.name,
    html`${field("sdDmg", "Damage of the attack, after any Momentum", 6, 1, 40)}${field("sdRes", "Extra Resistance (modulated shields: usually 2)", list(c.conds).includes("mod") ? modShieldRes(c, condBy(c, "mod")) : 0, 0, 8)}
      <label class="chk"><input id="sdPierce" type="checkbox"> Piercing: ignore Resistance</label>
      <label for="sdSys">System hit</label><select id="sdSys"><option value="">Roll for it</option>
      ${SYS.map(k => html`<option value="${k}">${cap(k)}</option>`)}</select>
      <p id="sdPre" class="out"></p>${precShipChk(c, "sdPrec")}<div class="trkBtns"><button type="button" class="btn pri" data-d="apply">Apply damage</button></div>
      <div id="sdOut" aria-live="polite"></div>`,
    null,
    null,
    () => {
      const d = Math.max(1, num("sdDmg", 1) - ($("#sdPierce").checked ? 0 : c.resistance + Math.max(0, num("sdRes", 0))));
      $("#sdPre").textContent =
        d +
        " damage after Resistance. Shields " +
        c.shields +
        " of " +
        c.shieldsMax +
        (c.shields === 0 ? ": already down, so this is a breach." : " would drop to " + Math.max(0, c.shields - d) + ".");
      // Help adds the steps; Apply damage stays
      if (guideOn()) $("#sdPre").insertAdjacentHTML("beforeend", guideShip(c));
    }
  );
  $("#dlgCancel").textContent = "Close";
}
// one hit on a ship: shipHit is in rules.js
onDlg("d", b => {
  if (!dlg.dmgShip) return;
  const c = dlg.dmgShip;
  const o = {dmg: num("sdDmg", 1), res: num("sdRes", 0), pierce: $("#sdPierce").checked, sys: $("#sdSys").value, prevent: $("#sdPrec") && $("#sdPrec").checked ? 1 : 0, karagite: karaShipOn("sdPrec")},
    r = shipHit(c, o);
  precShipDone(c, o);
  $("#sdOut").innerHTML = html`<p class="alert">${r.out.join(" ")}</p>${shakenPickHtml(c)}`;
  b.disabled = true;
  shipNotify(c, r.out);
  save();
  renderRoster();
});
function fromShip(n, name, side) {
  const c = {
    id: uid(),
    name,
    kind: "ship",
    side,
    src: n.id,
    sceneId: cur().id,
    scale: n.scale || 1,
    systems: Object.assign({}, n.systems),
    departments: Object.assign({}, n.departments),
    resistance: n.resistance || shipResistance(n),
    shieldsMax: n.shields || shipShields(n),
    shields: n.shields || shipShields(n),
    breaches: {},
    reserve: side !== "gm",
    hidden: side === "gm",
    defeated: false,
    acted: false,
    turns: 0,
    crewQuality: n.crewQuality || "",
    crewAttribute: n.crewAttribute || 0,
    crewDepartment: n.crewDepartment || 0,
    traits: list(n.traits).slice(),
    weapons: list(n.weapons).slice(),
    special: list(n.special).slice(),
    injuries: [],
    notes: "",
    page: n.page || 0,
    book: n.book || "" // a Game Toolkit ship (the Aquarius) names its book; the rest are Core
  };
  setAlert(c, window.STA_SHIP_ALERT || "none"); // no alert until the captain declares one at the start of a fight (Game Toolkit p. 29; ruling R97; tests may start at Red)
  return c;
}
function openShipEntry(e) {
  const midScene = cur().round > 1 || state.chars.some(c => c.sceneId === cur().id && (c.acted || c.turns));
  showDrawer(
    e.title,
    html`<p class="meta">${e.group}, <strong>${e.cost || ""}</strong></p><p>${e.summary}</p>${e.ship.look ? html`<p><b>Looks:</b> ${e.ship.look}</p>` : ""}${shipBlockHtml(e.ship)}
      <label for="shipName">Name (optional)</label><input id="shipName" type="text" maxlength="60" placeholder="${e.title}">
      <div class="addRow"><label for="shipSide">Add as</label><select id="shipSide"><option value="gm">NPC ship</option>
      <option value="crew">Player ship</option></select><button class="btn pri" data-s="addship" data-ship="${e.id}">Add to roster</button>
      </div>
      <label class="chk" id="shipReinfL">
      <input id="shipReinf" type="checkbox"${midScene ? " checked" : ""}> Arriving during the scene: spend ${e.ship.scale || 1} Threat (reinforcements, Core p. 326)</label>
      ${gutWho() ? html`<label class="chk"><input id="shipGut" type="checkbox"${midScene ? " checked" : ""}> Gut Feeling (${gutWho().name}): 2 more Threat, once for everyone arriving together (p. 149)</label>` : ""}
      <p class="sub" id="addMsg" aria-live="polite"></p>`,
    e.ship && e.ship.book ? e.ship.book + " p. " + e.ship.page : "Core Rulebook, page " + e.page
  );
}
function openShipSheet(c) {
  sheetChar = c;
  showDrawer(
    c.name,
    html`<p class="meta">${c.side === "gm" ? "NPC ship" : "Player ship"}</p>
      ${shipBlockHtml(c)}${c.notes ? html`<h3>Notes</h3><p>${c.notes}</p>` : ""}
      <div class="trkBtns"><button class="btn pri" data-s="editship">Edit</button>
      <button class="btn" data-s="remove">Remove from roster</button></div>`,
    c.page ? (c.book ? c.book + " p. " + c.page : "Core Rulebook, page " + c.page) : ""
  );
}
const CREWQ = {Basic: [8, 1], Proficient: [9, 2], Talented: [10, 3], Exceptional: [11, 4]};
onDlg("sfopen", () => spaceframeDlg());
function editShip(c) {
  dlg.editW = list(c && c.weapons).slice();
  dlg.editWFrom = c ? {scale: c.scale, systems: {weapons: (c.systems || {}).weapons || 0}} : null;
  const S = c ? c.systems : Object.fromEntries(SYS.map(k => [k, 8])),
    Dp = c ? c.departments : Object.fromEntries(DEPT.map(k => [k, 2]));
  // Edit ship in LCARS rows, as Edit is (common.js eRow; Piper 12-16)
  const g = (keys, src, pre, max) => keys.map(x => eNum(pre + x, cap(x), src[x] ?? 0, 0, max));
  const npc = c && c.side === "gm";
  openDlg(
    c ? "Edit " + c.name : "Add a starship",
    html`${c ? "" : html`<p class="sub">Or <button type="button" class="lnk" data-sfopen="1">build it from a spaceframe</button>, step by step as in the book.</p>`}
      <div class="eRows">${eText("sName", "Name", c ? c.name : "", "U.S.S. Calloway")}${eText("sReg", "Registry", c ? c.registry || "" : "", "NCC-71834", ' maxlength="20"')}
      ${eRow("Whose ship", html`<select id="sSide" aria-label="Whose ship"><option value="crew"${npc ? "" : " selected"}>The players' ship</option><option value="gm"${npc ? " selected" : ""}>An NPC ship</option></select>`)}
      ${eRow("Scale", eNum("sScale", "Scale", c ? c.scale : 4, 1, 12, true))}
      ${eRow("Systems", g(SYS, S, "sS_", 15))}${eRow("Departments", g(DEPT, Dp, "sD_", 5))}
      ${eRow("Limits", [
        eNum("sRes", "Resistance", c ? c.resistance : 3, 0, 15, true),
        eNum("sSh", "Max shields", c ? c.shieldsMax : 14, 0, 60, true),
        html`<label class="chk eAuto"><input id="sAuto" type="checkbox"${c ? "" : " checked"}> Worked out from the numbers above</label>`
      ])}
      ${eRow(
        "Crew",
        html`<select id="sCrew" data-tile-cols="5" aria-label="Crew quality (NPC ships)">${["", "Basic", "Proficient", "Talented", "Exceptional"].map(q => html`<option value="${q}"${c && c.crewQuality === q ? " selected" : ""}>${q || "None"}</option>`)}</select>`
      )}<p class="eWhy">Crew quality is for NPC ships.</p>${
        c && protoAssist(Object.assign({}, c, {protoFixed: false}))
          ? html`${eRow(
              "Prototype",
              html`<label class="chk eAuto"><input id="sProtoFix" type="checkbox"${c.protoFixed ? " checked" : ""}> Problems worked out (a milestone refit)</label>`
            )}<p class="eWhy">Until then, the ship's assist die is a complication at 18 to 20 (p. 216).</p>`
          : ""
      }</div>
      ${weaponFormHtml()}
      <div class="eRows">${eArea("sNotes", "Notes", c ? c.notes : "", "Talents, reminders")}</div>`,
    c ? "Save" : "Add to roster",
    () => {
      const t = c || {
        id: uid(),
        kind: "ship",
        src: null,
        sceneId: cur().id,
        breaches: {},
        defeated: false,
        acted: false,
        turns: 0,
        traits: [],
        weapons: [],
        special: [],
        injuries: [],
        page: 0
      };
      t.name = $("#sName").value.trim() || "Starship";
      t.registry = $("#sReg").value.trim().slice(0, 20);
      t.side = $("#sSide").value;
      t.scale = clamp(num("sScale", 4), 1, 12);
      if ($("#sProtoFix")) t.protoFixed = $("#sProtoFix").checked; // Experimental Vessel worked out (p. 216)
      t.systems = Object.fromEntries(SYS.map(k => [k, num("sS_" + k, 8)]));
      t.departments = Object.fromEntries(DEPT.map(k => [k, num("sD_" + k, 0)]));
      if ($("#sAuto").checked) {
        // a ship built from a spaceframe keeps what its talents add (c.mods: Ablative Armor, Advanced Shields...)
        const m = t.mods || {};
        t.resistance = shipResistance(t) + (m.res || 0);
        t.shieldsMax = m.polar ? t.systems.structure || 0 : shipShields(t) + (m.shields || 0);
      } else {
        t.resistance = Math.max(0, num("sRes", 0));
        t.shieldsMax = Math.max(0, num("sSh", 0));
      }
      t.shields = c ? clamp(c.shields, 0, t.shieldsMax) : t.shieldsMax;
      if (!c) t.reserve = t.side !== "gm";
      if (!c) t.hidden = t.side === "gm";
      else if (t.side !== "gm") t.hidden = false;
      t.crewQuality = $("#sCrew").value;
      const q = CREWQ[t.crewQuality];
      t.crewAttribute = q ? q[0] : 0;
      t.crewDepartment = q ? q[1] : 0;
      t.notes = $("#sNotes").value.trim();
      t.weapons = (dlg.editW || list(t.weapons)).map(w => refitWeapon(w, dlg.editWFrom, t));
      dlg.editW = null;
      if (!c) state.chars.push(t);
      save();
      renderRoster();
    },
    weaponFormInput
  );
}
document.addEventListener("change", ev => {
  if (ev.target.id === "shipSide" && $("#shipReinfL")) $("#shipReinfL").hidden = ev.target.value !== "gm";
});

// ---- the crew's ship for the player reference (charcode.js readShip): a code with what the card shows, never the GM's
// notes. Only the class line is taken from them, when it reads like the ship builder's ("Galaxy class, Multirole Explorer").
function shipCode(c) {
  const cls = (String(c.notes || "").match(/^[^.\n]{1,60} class, [^.\n]{1,60}/) || [""])[0];
  return packCode("STA2E-SHIP:", {
    kind: "sta2e-ship",
    v: 1,
    name: c.name,
    registry: c.registry || "",
    cls,
    scale: c.scale,
    resistance: c.resistance,
    shieldsMax: c.shieldsMax,
    crewSupport: c.crewSupport || 0,
    systems: c.systems || {},
    departments: c.departments || {},
    traits: list(c.traits),
    special: list(c.special).map(t => ({name: t.name, text: t.text || ""})),
    weapons: list(c.weapons).map(w => ({name: w.name, range: w.range, damage: w.damage, qualities: w.qualities})),
    breaches: c.breaches || {},
    at: new Date().toISOString().slice(0, 10)
  });
}
function shipCodeDlg(c) {
  openDlg(
    c.name + " for players",
    html`<p>Players paste this code into the player reference, under My character, to see the ship: its systems, talents, weapons and damage.</p>
      <label for="shipCodeOut">Ship code</label><textarea id="shipCodeOut" rows="5" readonly>${shipCode(c)}</textarea>
      <p class="sub">It's a snapshot: after a refit or a fight, copy it again.</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-scode="copy">Copy</button></div><p id="scodeMsg" class="sub" aria-live="polite"></p>`
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("scode", async () => {
  try {
    await navigator.clipboard.writeText($("#shipCodeOut").value);
    $("#scodeMsg").textContent = "Copied.";
  } catch (e) {
    $("#shipCodeOut").select();
    $("#scodeMsg").textContent = "Select it and copy it yourself: this browser won't let the page do it.";
  }
});
