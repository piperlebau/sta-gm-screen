// ---- starships
const SYS = ["communications","computers","engines","sensors","structure","weapons"];
const isShip = c => c.kind === "ship";
const structBonus = v => v >= 13 ? 4 : v >= 11 ? 3 : v >= 9 ? 2 : v >= 7 ? 1 : 0;
const shipResistance = s => Math.ceil((s.scale||1) / 2) + structBonus((s.systems||{}).structure || 0);
const shipShields = s => ((s.systems||{}).structure || 0) + (s.scale||0) + ((s.departments||{}).security || 0);
const totalBreaches = c => SYS.reduce((a, k) => a + ((c.breaches||{})[k] || 0), 0);
function shipBlockHtml(o){
  const grid = (keys, src) => '<div class="grid6">'+keys.map(k => '<span>'+cap(k)+' <b>'+esc((src||{})[k] ?? 0)+'</b></span>').join("")+'</div>';
  return (list(o.traits).length ? '<p class="sb"><b>Traits:</b> '+o.traits.map(esc).join(", ")+'</p>' : '') +
    '<p class="sb"><b>Scale:</b> '+esc(o.scale)+' &nbsp; <b>Resistance:</b> '+esc(o.resistance)+' &nbsp; <b>Shields:</b> '+esc(o.shieldsMax ?? o.shields)+'</p>' +
    (o.crewQuality ? '<p class="sb"><b>Crew:</b> '+esc(o.crewQuality)+(o.crewAttribute ? ' (attribute '+esc(o.crewAttribute)+', department '+esc(o.crewDepartment)+')' : '')+'</p>' : '') +
    '<h3>Systems</h3>'+grid(SYS, o.systems)+'<h3>Departments</h3>'+grid(DEPT, o.departments) +
    (list(o.weapons).length ? '<h3>Weapons</h3><ul>'+o.weapons.map(w => '<li><b>'+esc(w.name)+'</b>: '+[wType(w), w.range ? w.range+" range" : "", w.damage ? "damage "+w.damage : "", w.qualities].filter(x => x && String(x).trim()).map(esc).join(", ")+'</li>').join("")+'</ul>' +
      (qualityNotes(o.weapons.flatMap(wQual)) ? '<details class="qNotes"><summary>What these qualities do</summary><ul>'+qualityNotes(o.weapons.flatMap(wQual))+'</ul><p class="sub">Short summaries. Core Rulebook pages 226 to 229 have the full rules.</p></details>' : '') : '') +
    (list(o.special).length ? '<h3>Talents and special rules</h3><ul>'+o.special.map(s => '<li><b>'+esc(s.name)+'</b>: '+esc(s.text)+'</li>').join("")+'</ul>' : '');
}
function shipCardHtml(c){
  const tb = totalBreaches(c), crit = tb > c.scale;
  return '<div class="card'+(c.defeated?' down':'')+'" data-id="'+c.id+'">' +
    '<div class="cardTop"><button class="cname" data-c="open">'+esc(c.name)+'</button><span class="sub">'+(c.side === "gm" ? "NPC ship" : "Player ship")+', Scale '+c.scale+', Resistance '+c.resistance+'</span></div>' +
    stepper("Shields", c.shields, c.shieldsMax, "sh") +
    '<div class="chips">'+(c.side === "gm" ? '' : '<button class="chip'+(c.reserve ? "" : " bad")+'" data-c="reserve" aria-pressed="'+(!!c.reserve)+'">Reserve Power: '+(c.reserve ? "available" : "used")+'</button>') +
    (c.defeated ? '<span class="chip bad">Destroyed</span>' : crit ? '<span class="chip bad">Critical damage: no actions</span>' : '') +
    SYS.filter(k => (c.breaches||{})[k]).map(k => '<button class="chip bad" data-c="br-'+k+'" aria-label="Repair one '+k+' breach">'+cap(k)+' breach'+(c.breaches[k] > 1 ? ' '+c.breaches[k] : '')+(c.breaches[k] >= Math.ceil(c.scale/2) ? ', destroyed' : '')+' ×</button>').join("") +
    list(c.persist).map((p, i) => '<button class="chip bad" data-c="pe-'+i+'" aria-label="Stop the Persistent damage from '+esc(p.name)+'">'+esc(p.name)+': '+p.dmg+' a round, '+p.rounds+' left ×</button>').join("") +
    (c.shakenPending ? '<button class="chip bad" data-c="shaken">Shaken: the captain picks a result</button>' : '') +
    list(c.conds).map(k => '<button class="chip bad" data-c="cd-'+k+'" aria-label="Clear: '+esc(SHIP_COND[k] || k)+'">'+esc(SHIP_COND[k] || k)+' ×</button>').join("") +
    shotChips(c) +
    (c.side === "gm" && Object.keys(c.sysUsed || {}).length ? '<span class="chip">Used this round: '+Object.keys(c.sysUsed).map(cap).join(", ")+'</span>' : '')+'</div>' +
    '<div class="cardBtns"><button class="btn" data-c="fire">Fire</button><button class="btn" data-c="dmg">Take damage</button>'+(c.side === "gm" ? '<button class="btn" data-c="roll">Roll</button>' : '')+(state.scenes.length > 1 ? '<button class="btn" data-c="move">Move</button>' : '')+'</div></div>';
}
function shipAction(c, a){
  if(a === "sh+") c.shields = clamp(c.shields+1, 0, c.shieldsMax);
  else if(a === "sh-") c.shields = clamp(c.shields-1, 0, c.shieldsMax);
  else if(a === "reserve") c.reserve = !c.reserve;
  else if(a.startsWith("br-")){ const k = a.slice(3); c.breaches[k] = Math.max(0, (c.breaches[k]||0) - 1); if(c.defeated && totalBreaches(c) <= c.scale) c.defeated = false; }
  else if(a.startsWith("pe-")) c.persist = list(c.persist).filter((p, i) => i !== +a.slice(3));
  else if(a.startsWith("cd-")) c.conds = list(c.conds).filter(k => k !== a.slice(3));
  else if(a === "shaken"){ openDlg("Shaken: " + c.name, shakenPickHtml(c) || '<p>Nothing left to pick.</p>', null, null, null); $("#dlgCancel").textContent = "Close"; return true; }
  else if(a.startsWith("shot-")) return openShotDlg(a.slice(5)), true;
  else if(a === "dmg") return damageDlg(c), true;
  else if(a === "fire") return fireDlg(c), true;
  else return false;
  save(); renderRoster(); return true;
}
const SYSHIT = v => v === 1 ? "communications" : v === 2 ? "computers" : v <= 6 ? "engines" : v <= 9 ? "sensors" : v <= 17 ? "structure" : "weapons";
// shaken on a players' ship: the captain (or highest-ranking officer aboard) picks a result or rolls for it (Core pp. 308 to 309)
const SHAKE_OPTS = [["brace", "Brace for impact", "the next turn taken aboard has no major action."], ["power", "Losing power", "Reserve Power is lost, and the next Regain Power task is +1 Difficulty."], ["casualty", "Casualties and minor damage", "the ship takes a complication."]];
const SHIP_COND = {brace: "Braced: next turn has no major action", regain: "Next Regain Power +1 Difficulty"};
function shakenPickHtml(c){
  if(!c || !c.shakenPending) return "";
  return '<div class="atkBox skBox"><p><b>' + esc(c.name) + ' is shaken.</b> The captain, or the highest-ranking officer aboard, picks one, or rolls for it.' + (c.shakenPending > 1 ? ' ' + c.shakenPending + ' results to pick.' : '') + '</p><div class="cardBtns">' +
    SHAKE_OPTS.map(o => '<button type="button" class="btn" data-sk="' + o[0] + '" data-skship="' + c.id + '">' + o[1] + '</button>').join("") + '<button type="button" class="btn" data-sk="roll" data-skship="' + c.id + '">Roll for it</button></div>' +
    '<p class="sub">' + SHAKE_OPTS.map(o => '<b>' + o[1] + ':</b> ' + o[2]).join(" ") + ' Core p. 308.</p></div>';
}
function shakenApply(c, k){
  if(k === "brace"){ c.conds = [...new Set(list(c.conds).concat("brace"))]; return "Brace for impact: the next turn taken aboard has no major action."; }
  if(k === "power"){ const had = !!c.reserve; c.reserve = false; c.conds = [...new Set(list(c.conds).concat("regain"))]; return "Losing power: " + (had ? "Reserve Power is lost" : "no Reserve Power to lose") + ", and the next Regain Power task is +1 Difficulty."; }
  return "Casualties and minor damage: the ship takes a complication. Name it and add it as a trait.";
}
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-sk]"); if(!b) return;
  const c = state.chars.find(x => x.id === b.dataset.skship); if(!c || !c.shakenPending) return;
  let k = b.dataset.sk, v = 0;
  if(k === "roll"){ v = d20(); while(v >= 19) v = d20(); k = v <= 6 ? "brace" : v <= 12 ? "power" : "casualty"; }
  const msg = c.name + (v ? ", shaken: rolled " + v + ". " : ", shaken: the captain chose. ") + shakenApply(c, k);
  c.shakenPending--; addLog(msg, c.sceneId);
  state.chars.filter(x => x.kind === "pc" && x.sceneId === c.sceneId).forEach(x => notifyChar(x, msg));
  const box = b.closest(".skBox"); if(box){ const d = document.createElement("div"); d.innerHTML = '<p class="alert">' + esc(msg) + '</p>' + shakenPickHtml(c); box.replaceWith(...d.childNodes); }
  save(); renderRoster();
});
let dmgShip = null;
function damageDlg(c){
  dmgShip = c;
  openDlg("Damage to " + c.name,
    field("sdDmg","Damage of the attack, after any Momentum",6,1,40) + field("sdRes","Extra Resistance (2 if shields were modulated)",0,0,6) +
    '<label class="chk"><input id="sdPierce" type="checkbox"> Piercing: ignore Resistance</label>' +
    '<label for="sdSys">System hit</label><select id="sdSys"><option value="">Roll for it</option>'+SYS.map(k => '<option value="'+k+'">'+cap(k)+'</option>').join("")+'</select>' +
    '<p id="sdPre" class="out"></p><div class="trkBtns"><button type="button" class="btn pri" data-d="apply">Apply damage</button></div><div id="sdOut" aria-live="polite"></div>',
    null, null, () => {
      if(guideOn()){ $("#sdPre").innerHTML = guideShip(c); $('[data-d="apply"]').hidden = true; $("#sdSys").parentElement && ($("#sdSys").hidden = $('label[for="sdSys"]').hidden = true); return; }
      const d = Math.max(1, num("sdDmg",1) - ($("#sdPierce").checked ? 0 : c.resistance + Math.max(0, num("sdRes",0))));
      $("#sdPre").textContent = d + " damage after Resistance. Shields " + c.shields + " of " + c.shieldsMax + (c.shields === 0 ? ": already down, so this is a breach." : " would drop to " + Math.max(0, c.shields - d) + ".");
    });
  $("#dlgCancel").textContent = "Close";
}
// one hit on a ship (Core pp. 307 to 309). o = {dmg, res, pierce, sys ("" rolls it), depleting, hy: {left} for High Yield}
function shipHit(c, o){
  const d = Math.max(1, o.dmg - (o.pierce ? 0 : c.resistance + Math.max(0, o.res || 0)));
  let breaches = 0, shaken = 0; const before = c.shields, max = c.shieldsMax, out = [];
  if(before === 0){ breaches = 1; out.push("Shields are down, so the hit is a breach."); }
  else {
    c.shields = Math.max(0, before - d);
    if(before >= max/2 && c.shields < max/2) shaken++;
    if(before >= max/4 && c.shields < max/4){ if(shaken) breaches++; else shaken++; }
    if(c.shields === 0) breaches++;
    out.push(d + " damage" + (o.pierce ? " (Piercing)" : " after Resistance") + ": shields " + before + " to " + c.shields + ".");
  }
  if(shaken && o.depleting){ shaken = 0; out.push("Depleting: not shaken."); }
  if(shaken){
    if(c.side === "gm"){ c.conds = [...new Set(list(c.conds).concat("brace"))]; out.push("Shaken. NPC ships always brace for impact: its next turn has no major action."); }
    else { c.shakenPending = (c.shakenPending || 0) + shaken; out.push("Shaken: the captain picks a result, or rolls for it."); }
  }
  if(breaches && o.hy && o.hy.left){ breaches++; o.hy.left = false; out.push("High Yield adds a breach."); }
  if(breaches){
    const pick = o.sys || "", roll20 = d20(), sys = pick || SYSHIT(roll20), was = totalBreaches(c) > c.scale;
    c.breaches[sys] = (c.breaches[sys] || 0) + breaches;
    out.push(breaches + (breaches === 1 ? " breach" : " breaches") + " to " + cap(sys) + (pick ? "" : " (rolled " + roll20 + ")") + ".");
    if(c.breaches[sys] >= Math.ceil(c.scale/2)) out.push(cap(sys) + " is destroyed: tasks it would assist fail automatically.");
    if(was){ c.defeated = true; out.push("The ship was already at critical damage, so it is destroyed."); }
    else if(totalBreaches(c) > c.scale) out.push("Critical damage: the ship can take no further actions." + (c.side === "gm" ? " You may rule an NPC ship destroyed at this point." : "") + (c.breaches.engines >= Math.ceil(c.scale/2) ? " Engines are destroyed too: roll for a reactor breach each round." : ""));
  }
  if(!shaken && !breaches) out.push("No further effect.");
  return {out, d, shaken, breaches};
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-d]"); if(!b || !dmgShip) return; const c = dmgShip;
  const r = shipHit(c, {dmg: num("sdDmg",1), res: num("sdRes",0), pierce: $("#sdPierce").checked, sys: $("#sdSys").value});
  $("#sdOut").innerHTML = '<p class="alert">' + r.out.map(esc).join(" ") + '</p>' + shakenPickHtml(c); b.disabled = true;
  shipNotify(c, r.out);
  save(); renderRoster();
});
function fromShip(n, name, side){
  return {id: uid(), name, kind: "ship", side, src: n.id, sceneId: cur().id, scale: n.scale || 1, systems: Object.assign({}, n.systems), departments: Object.assign({}, n.departments),
    resistance: n.resistance || shipResistance(n), shieldsMax: n.shields || shipShields(n), shields: n.shields || shipShields(n), breaches: {}, reserve: side !== "gm", defeated: false, acted: false, turns: 0,
    crewQuality: n.crewQuality || "", crewAttribute: n.crewAttribute || 0, crewDepartment: n.crewDepartment || 0, traits: list(n.traits).slice(), weapons: list(n.weapons).slice(), special: list(n.special).slice(), injuries: [], notes: "", page: n.page || 0};
}
function openShipEntry(e){
  showDrawer(e.title, '<p class="meta">'+esc(e.group)+', <strong>'+esc(e.cost||"")+'</strong></p><p>'+esc(e.summary)+'</p>'+shipBlockHtml(e.ship) +
    '<label for="shipName">Name (optional)</label><input id="shipName" type="text" maxlength="60" placeholder="'+esc(e.title)+'">' +
    '<div class="addRow"><label for="shipSide">Add as</label><select id="shipSide"><option value="gm">NPC ship</option><option value="crew">Player ship</option></select><button class="btn pri" data-s="addship" data-ship="'+esc(e.id)+'">Add to roster</button></div>' +
    '<label class="chk" id="shipReinfL"><input id="shipReinf" type="checkbox"'+((cur().round > 1 || state.chars.some(c => c.sceneId === cur().id && (c.acted || c.turns))) ? " checked" : "")+'> Arriving during the scene: spend '+(e.ship.scale || 1)+' Threat (reinforcements, Core p. 326)</label><p class="sub" id="addMsg" aria-live="polite"></p>',
    "Core Rulebook, page " + e.page);
}
function openShipSheet(c){
  sheetChar = c;
  showDrawer(c.name, '<p class="meta">'+(c.side === "gm" ? "NPC ship" : "Player ship")+'</p>'+shipBlockHtml(c)+(c.notes?'<h3>Notes</h3><p>'+esc(c.notes)+'</p>':'') +
    '<div class="trkBtns"><button class="btn pri" data-s="editship">Edit</button><button class="btn" data-s="remove">Remove from roster</button></div>', c.page ? "Core Rulebook, page " + c.page : "");
}
const CREWQ = {Basic:[8,1], Proficient:[9,2], Talented:[10,3], Exceptional:[11,4]};
function editShip(c){
  editW = list(c && c.weapons).slice(); editWFrom = c ? {scale: c.scale, systems: {weapons: (c.systems || {}).weapons || 0}} : null;
  const S = c ? c.systems : Object.fromEntries(SYS.map(k => [k, 8])), Dp = c ? c.departments : Object.fromEntries(DEPT.map(k => [k, 2]));
  const g = (keys, src, pre, max) => '<div class="grid6 form">'+keys.map(x => '<span><label for="'+pre+x+'">'+cap(x)+'</label><input id="'+pre+x+'" type="number" inputmode="numeric" min="0" max="'+max+'" value="'+esc(src[x] ?? 0)+'"></span>').join("")+'</div>';
  openDlg(c ? "Edit " + c.name : "Add a starship",
    '<label for="sName">Name</label><input id="sName" type="text" value="'+esc(c ? c.name : "")+'" placeholder="USS Calloway">' +
    '<label for="sSide">Whose ship</label><select id="sSide"><option value="crew"'+(c && c.side === "gm" ? "" : " selected")+'>The players\' ship</option><option value="gm"'+(c && c.side === "gm" ? " selected" : "")+'>An NPC ship</option></select>' +
    field("sScale","Scale", c ? c.scale : 4, 1, 12) + '<h3>Systems</h3>' + g(SYS, S, "sS_", 15) + '<h3>Departments</h3>' + g(DEPT, Dp, "sD_", 5) +
    '<label class="chk"><input id="sAuto" type="checkbox"'+(c ? "" : " checked")+'> Work out Resistance and shields from the numbers above</label>' +
    '<div class="two"><span>'+field("sRes","Resistance", c ? c.resistance : 3, 0, 15)+'</span><span>'+field("sSh","Maximum shields", c ? c.shieldsMax : 14, 0, 60)+'</span></div>' +
    '<label for="sCrew">Crew quality (NPC ships)</label><select id="sCrew">'+["", "Basic", "Proficient", "Talented", "Exceptional"].map(q => '<option'+(c && c.crewQuality === q ? " selected" : "")+'>'+q+'</option>').join("")+'</select>' +
    weaponFormHtml() +
    '<label for="sNotes">Notes (talents, reminders)</label><textarea id="sNotes" rows="3">'+esc(c ? c.notes : "")+'</textarea>',
    c ? "Save" : "Add to roster",
    () => {
      const t = c || {id: uid(), kind: "ship", src: null, sceneId: cur().id, breaches: {}, defeated: false, acted: false, turns: 0, traits: [], weapons: [], special: [], injuries: [], page: 0};
      t.name = $("#sName").value.trim() || "Starship"; t.side = $("#sSide").value; t.scale = clamp(num("sScale",4),1,12);
      t.systems = Object.fromEntries(SYS.map(k => [k, num("sS_"+k, 8)])); t.departments = Object.fromEntries(DEPT.map(k => [k, num("sD_"+k, 0)]));
      if($("#sAuto").checked){ t.resistance = shipResistance(t); t.shieldsMax = shipShields(t); } else { t.resistance = Math.max(0, num("sRes",0)); t.shieldsMax = Math.max(0, num("sSh",0)); }
      t.shields = c ? clamp(c.shields, 0, t.shieldsMax) : t.shieldsMax; if(!c) t.reserve = t.side !== "gm";
      t.crewQuality = $("#sCrew").value; const q = CREWQ[t.crewQuality]; t.crewAttribute = q ? q[0] : 0; t.crewDepartment = q ? q[1] : 0; t.notes = $("#sNotes").value.trim();
      t.weapons = (editW || list(t.weapons)).map(w => refitWeapon(w, editWFrom, t)); editW = null;
      if(!c) state.chars.push(t);
      save(); renderRoster();
    }, weaponFormInput);
}
document.addEventListener("change", ev => { if(ev.target.id === "shipSide" && $("#shipReinfL")) $("#shipReinfL").hidden = ev.target.value !== "gm"; });
