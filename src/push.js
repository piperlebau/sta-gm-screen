// ---- messages from the GM screen to one player's phone (local table server only)
let hitFrom = "", hitAsk = null;
async function pushTo(c, data){
  if(!local || !c) return 0;
  try { const r = await fetch("api/push", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.assign({charId: c.id}, data))}); return r.ok ? ((await r.json()).sent || 0) : 0; } catch(e) { return 0; }
}
function notifyChar(c, text){ if(c && isCrew(c)) pushTo(c, {kind: "note", text}); }

// call for a roll
function callRoll(c){
  const opt = (keys, src) => '<option value="">Choose</option>' + keys.map(k => '<option value="'+k+'">'+cap(k)+' '+((src||{})[k] ?? 0)+'</option>').join("");
  openDlg("Call for a roll: " + c.name,
    '<label for="cWhat">What they are doing (optional)</label><input id="cWhat" type="text" maxlength="120" placeholder="Scan the derelict for life signs">' +
    '<div class="two"><span><label for="cAttr">Attribute</label><select id="cAttr">'+opt(ATTR, c.attributes)+'</select></span><span><label for="cDept">Department</label><select id="cDept">'+opt(DEPT, c.departments)+'</select></span></div>' +
    '<div class="two"><span>'+field("cDiff","Difficulty",1,0,9)+'</span><span><label for="cFocus">Focus that applies</label><select id="cFocus"><option value="">None, or let them decide</option>'+list(c.focuses).map(f => '<option>'+esc(f)+'</option>').join("")+'</select></span></div>' +
    '<p id="cMsg" class="sub" aria-live="polite">It appears on '+esc(c.name)+'\'s phone with these settings filled in. They tap Roll and the result shows in your roll log.</p>' +
    '<div class="trkBtns"><button type="button" class="btn pri" data-call="send">Send to '+esc(c.name)+'</button></div>', null, null, null);
  $("#dlgCancel").textContent = "Close";
  $("#dlgBody").dataset.callFor = c.id;
}
$("#dlgBody").addEventListener("click", async ev => {
  const b = ev.target.closest('[data-call="send"]'); if(!b) return;
  const c = state.chars.find(x => x.id === $("#dlgBody").dataset.callFor), m = $("#cMsg"); if(!c) return;
  const attr = $("#cAttr").value, dept = $("#cDept").value;
  if(!attr || !dept){ m.textContent = "Choose an attribute and a department first."; m.className = "alert"; return; }
  const what = $("#cWhat").value.trim().slice(0, 120), diff = clamp(num("cDiff", 1), 0, 9), focus = $("#cFocus").value;
  b.disabled = true;
  const sent = await pushTo(c, {kind: "call", attr, dept, diff, focus, what});
  b.disabled = false;
  if(!sent){ m.textContent = "Nobody has " + c.name + " open on a phone right now. Ask them to pick the character on the join page, or roll for them here."; m.className = "alert"; return; }
  addLog("Called for a roll from " + c.name + ": " + (what ? what + ", " : "") + cap(attr) + " + " + cap(dept) + ", Difficulty " + diff + (focus ? ", focus " + focus : "") + ".", c.sceneId);
  closeDlg();
});

// let the player choose how to take a hit
function hitOptions(c, sev){
  if(c.stress >= c.stressMax) return {avoid: "", note: "You are Fatigued, so you cannot avoid it."};
  return {avoid: c.stress + sev <= c.stressMax ? "Avoid it: mark " + sev + " Stress (you would be at " + (c.stress + sev) + " of " + c.stressMax + ")" : "Avoid it: fill your Stress track and take a complication", note: ""};
}
async function askHit(c, h){
  const hid = uid(), o = hitOptions(c, h.sev), from = hitFrom;
  const sent = await pushTo(c, {kind: "hit", hid, sev: h.sev, type: h.type, name: h.name, from, avoid: o.avoid, note: o.note, take: "Take the Injury" + (h.name ? ": " + h.name : "") + " (" + h.type + " " + h.sev + "). You are Defeated."});
  const out = $("#hOut");
  if(!sent){ if(out) out.textContent = "Nobody has " + c.name + " open on a phone. Choose here instead."; return; }
  hitAsk = {hid, charId: c.id, h: Object.assign({}, h), from};
  if(out) out.textContent = "Sent to " + c.name + "'s phone. Waiting for them to choose. You can still choose here.";
}
function hitAskClear(c){
  if(hitAsk && hitAsk.charId === c.id){ pushTo(c, {kind: "hitdone", hid: hitAsk.hid}); hitAsk = null; }
}
function playerHitAnswer(a, c){
  if(!hitAsk || !c || a.hid !== hitAsk.hid || c.id !== hitAsk.charId) return;
  const pend = hitAsk; hitAsk = null; hitFrom = pend.from;
  applyHit(c, pend.h, a.choice === "avoid" && hitOptions(c, pend.h.sev).avoid ? "avoid" : "take");
}
function notifyHit(c, h, a){
  const who = hitFrom ? hitFrom + ". " : "You were hit. ";
  notifyChar(c, who + (a === "avoid" ? "Severity " + h.sev + ": you marked Stress and are at " + c.stress + " of " + c.stressMax + "." : "You took " + (h.name || h.type + " injury") + " (" + h.type + " " + h.sev + ") and are Defeated."));
}

// tap a pool to spend it
const POOL = {
  m: {name: "Momentum", text: "The crew's shared pool, up to 6. Players earn it with extra successes and spend it to do more.", tables: ["momentum-spends", "combat-momentum"]},
  t: {name: "Threat", text: "The GM's pool. It grows when players take risks or pay with it, and the GM spends it to make trouble.", tables: ["spending-threat", "narrative-threat"]}
};
function spendDlg(k){
  const P = POOL[k], have = k === "m" ? state.momentum : state.threat;
  let h = '<p>'+P.text+'</p><p class="out">You have '+have+'.</p>';
  for(const id of P.tables){
    const e = byId[id]; if(!e || !e.table) continue;
    h += '<h3 class="rgroup" style="padding-left:0">'+esc(e.title)+(e.page ? ' <span class="sub">p. '+e.page+'</span>' : '')+'</h3><div class="spList">';
    for(const r of e.table.rows){
      const n = /^\d+$/.test(String(r[1]).split(/\s/)[0]) && !/,/.test(r[1]) ? parseInt(r[1], 10) : 0;
      h += '<div class="spRow"><div><b>'+esc(r[0])+'</b> <span class="sub">'+esc(r[1])+'</span><br><span class="sub">'+esc(r[2] || "")+'</span></div>' +
        (n ? '<button type="button" class="btn" data-sp="'+n+'" data-what="'+esc(r[0])+'"'+(n > have ? " disabled" : "")+'>Spend '+n+'</button>' : '<span></span>')+'</div>';
    }
    h += '</div>';
  }
  h += '<div class="addRow"><label for="spN">Other amount</label><input id="spN" type="number" inputmode="numeric" min="1" max="'+Math.max(1, have)+'" value="1"><button type="button" class="btn" data-sp="custom">Spend</button></div><p id="spMsg" class="sub" aria-live="polite"></p>';
  openDlg(P.name, h, null, null, null); $("#dlgCancel").textContent = "Close"; $("#dlgBody").dataset.pool = k;
}
$("#dlgBody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-sp]"); if(!b) return;
  const k = $("#dlgBody").dataset.pool, P = POOL[k]; if(!P) return;
  const n = b.dataset.sp === "custom" ? clamp(num("spN", 1), 1, 99) : +b.dataset.sp, have = k === "m" ? state.momentum : state.threat;
  if(n > have){ $("#spMsg").textContent = "Not enough " + P.name + "."; return; }
  if(k === "m") state.momentum -= n; else state.threat -= n;
  addLog("Spent " + n + " " + P.name + (b.dataset.what ? ": " + b.dataset.what : "") + ".", cur().id);
  save(); pools(); spendDlg(k); $("#spMsg").textContent = "Spent " + n + ". Logged in the scene.";
});
$("#mInfo").onclick = () => spendDlg("m");
$("#tInfo").onclick = () => spendDlg("t");
