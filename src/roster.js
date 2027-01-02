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
// the players' side for Momentum and Threat: the crew, and an NPC the GM marks as an ally (Core p. 347)
const crewSide = c => !!c && (isCrew(c) || !!c.ally);
const usesStress = c => isCrew(c) && c.stressMax > 0;
const usesThreat = c => c.kind === "notable" || c.kind === "major" || (c.kind === "creature" && (c.pthreatMax || 0) > 0);
// a Notable NPC avoids an Injury once a scene, a Major one without limit (Core p. 346). The app's own Creature kind doesn't say
// which it is: under 6 Personal Threat it counts as Notable
const avoidsOnce = c => c.kind === "notable" || (c.kind === "creature" && (c.pthreatMax || 0) - npcRuleThreat(c).reduce((n, r) => n + r.n, 0) < 6);
// holds Personal Threat (Core p. 346): Notable and Major NPCs, a creature with some (Core p. 368), and a Minor NPC a special rule gives some (Tough,
// A&A p. 16; rules.js npcRuleThreat). These use it to Avoid Injury (usesThreat); a Minor
// NPC only with Durable (A&A p. 16) or a trait that makes it tougher than it looks (p. 22), in the Hit dialog
const holdsPT = c => !!c && (usesThreat(c) || (!isCrew(c) && !isShip(c) && (c.pthreatMax || 0) > 0));
// a Borg drone with an Adjunct Drone in the scene pays through Interlink Node too (rules.js linkOf; ruling R123)
const ptPays = c => !!c && !isShip(c) && !isCrew(c) && (holdsPT(c) || !!linkOf(c, state.chars));
// c pays n Threat now (Core pp. 346 and 347; rules.js threatPay): Personal Threat first for an NPC that holds it, then the
// pool for an adversary, or added to the pool for the crew and allies. Applied only when ok. Returns the split, with
// note: what Interlink Node and Nalok's rule did (npcPaid), for the caller's log line.
// an Escalation option's Threat: an adversary's comes out of the GM's pool; an ally's is added to it, or paid from their
// Personal Threat (Core p. 347; R191). Returns the words for the log
function escTake(c, k) {
  if (c.ally) {
    const pay = payThreat(c, k, true);
    return [pay.personal ? pay.personal + " Personal Threat" : "", pay.add ? pay.add + " Threat added" : ""].filter(Boolean).join(", ") || "no Threat";
  }
  state.threat = Math.max(0, state.threat - k);
  return k + " Threat spent";
}
function payThreat(c, n, crew) {
  const pay = threatPay(c, n, state.threat, crew, ptPays(c));
  if (pay.ok) {
    if (pay.personal) c.pthreat = Math.max(0, (c.pthreat || 0) - pay.personal);
    state.threat = Math.max(0, state.threat - pay.pool + pay.add);
    pay.note = npcPaid(c, pay);
  }
  return pay;
}
// an NPC's split (rules.js npcSpend) applied: its Personal Threat, the pool, what an ally adds, then npcPaid. o.prophets
// false: not counted for The Will of the Prophets (play.js threatSpent). Returns npcPaid's sentence.
function npcPay(c, pay, o) {
  if (!c || !pay || !pay.ok) return "";
  if (pay.personal) c.pthreat = Math.max(0, (c.pthreat || 0) - pay.personal);
  state.threat = Math.max(0, state.threat - pay.pool) + pay.add;
  const t = npcPaid(c, pay, o);
  if (!o || o.prophets !== false) threatSpent(paySpent(pay));
  return t;
}
// Interlink Node: which Threat a Borg drone pays from first, for this cost and the next (rules.js npcSpend; ruling R123)
const orderWords = k => [...k].map(x => PAY_FROM[x]).join(", then ");
const payOrderWords = c => orderWords(payOrderOf(c, !!linkOf(c, state.chars)));
function payOrderDlg(c) {
  const a = linkOf(c, state.chars),
    now = payOrderOf(c, !!a);
  if (!a) return;
  dlg.payFor = c.id;
  openDlg(
    c.name + ": which Threat pays?",
    html`<p>${c.name} may pay from its own Personal Threat (${String(c.pthreat || 0)}), from ${a.name}'s (${String(a.pthreat || 0)}) and from the pool (${String(state.threat)}), in any combination. Choose the order before it pays.</p>
      <div class="cardBtns">${PAY_ORDERS.map(k => html`<button type="button" class="btn${k === now ? " pri" : ""}" data-payord="${k}" aria-pressed="${String(k === now)}">${cap(orderWords(k))}</button>`)}</div><p class="cite">Rules: Core p. 346, Allies and Adversaries p. 39.</p>`,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
}
onDlg("payord", b => {
  const c = charById(dlg.payFor);
  if (!c || !PAY_ORDERS.includes(b.dataset.payord)) return;
  c.payOrder = b.dataset.payord;
  addLog(c.name + " now spends " + payOrderWords(c) + " (Interlink Node, A&A p. 39).", c.sceneId);
  closeDlg();
  save();
  renderRoster();
});
// after an NPC's split is applied: the Adjunct Drone's share (Interlink Node, A&A p. 39, R123), then Nalok's refund (A&A
// p. 59, R124) unless o.nalok is false (the roller checks a roll's whole spend once). A sentence with a leading space, or "".
function npcPaid(c, pay, o) {
  let t = "";
  const a = pay && pay.link > 0 ? charById(pay.linkId) : null;
  if (a) {
    a.pthreat = Math.max(0, (a.pthreat || 0) - pay.link);
    t += " " + pay.link + " of it from " + a.name + "'s Personal Threat (Interlink Node, A&A p. 39).";
  }
  if (!o || o.nalok !== false) t += nalokCheck(c, paySpent(pay), (pay && pay.personal) || 0);
  return t;
}
// Nalok's rule (R124): n Threat spent at once, personal of it his own. The app rolls the d20; with real dice, Incoming asks.
function nalokCheck(c, n, personal) {
  if (!nalokDue(c, n)) return "";
  if (realDice()) {
    state.detOffers = list(state.detOffers)
      .concat({id: uid(), k: "nalok", charId: c.id, pt: personal > 0, n})
      .slice(-8);
    return " " + c.name + " spent " + n + " at once: roll a d20 for Never Spend More (Incoming, A&A p. 59).";
  }
  return " " + nalokApply(c, nalokRoll(c, d20(), personal));
}
// the d20's result: 1 Threat back where it came from. Returns the sentence.
function nalokApply(c, r) {
  const head = "Never Spend More (A&A p. 59): " + (r.v ? r.v + (r.ok ? " is at or under" : " is over") : r.ok ? "at or under" : "over") + " Control " + r.control;
  if (!r.ok) return head + ", so nothing comes back.";
  if (r.to === "personal") c.pthreat = (c.pthreat || 0) + 1;
  else state.threat += 1;
  return head + ", so 1 Threat comes back to " + (r.to === "personal" ? c.name + "'s Personal Threat (" + c.pthreat + ")." : "the pool (" + state.threat + ").");
}
// the split in words: "1 Personal Threat, 1 from the pool"
const payWords = pay =>
  [pay.personal ? pay.personal + " Personal Threat" : "", pay.link ? pay.link + " by Interlink Node" : "", pay.pool ? pay.pool + " from the pool" : "", pay.add ? pay.add + " added to the pool" : ""].filter(Boolean).join(", ");
// NPCs and NPC ships can be hidden from the players (c.hidden): new ones start hidden, older saves without the flag stay
// visible. The table server leaves hidden ones out of everything it sends to phones (local/server.js, veiled).
const hideable = c => !isCrew(c) && !(isShip(c) && c.side !== "gm");
// the NPCs one Reveal or Hide covers: a Minor NPC group card covers every member in its scene
const veilMates = c =>
  c.kind === "minor" && c.src ? state.chars.filter(x => x.kind === "minor" && x.src === c.src && x.sceneId === c.sceneId) : [c];
function veilToggle(c) {
  const mates = veilMates(c).filter(hideable),
    hide = !mates.some(x => x.hidden);
  mates.forEach(x => (x.hidden = hide));
  save();
  renderRoster();
}
const veilChip = on => (on ? html`<span class="chip hidChip">Hidden from players</span>` : "");
const veilBtn = (c, on) =>
  hideable(c)
    ? html`<button class="btn${on ? " pri" : ""}" data-c="veil" aria-pressed="${String(!!on)}">${on ? "Reveal to players" : "Hide from players"}</button>`
    : "";
// where the book disagrees with itself, a stat block says so at its foot (rulings R94, R107); a roster copy looks it up
function bookNoteHtml(o) {
  const e = o.bookNote || !o.src ? null : Object.values(byId).find(x => ((x.npc || x.ship || {}).id || "-") === o.src),
    n = o.bookNote || (e && (e.npc || e.ship).bookNote);
  return n ? html`<p class="sub bookNote">${n}</p>` : "";
}
function statBlockHtml(o) {
  const line = (label, arr) => (list(arr).length ? html`<p class="sb"><b>${raw(label)}:</b> ${list(arr).join(", ")}</p>` : "");
  const grid = (keys, src, ex) =>
    html`<div class="grid6">
      ${keys.map(k => html`<span>${cap(k)} <b>${(src || {})[k] ?? 0}${(ex || {})[k] ? html` (+${ex[k]})` : ""}</b></span>`)}</div>`;
  return html`${line("Traits", o.traits)}${line("Values", o.values)}${line("Focuses", o.focuses)}<h3>Attributes</h3>
    ${grid(ATTR, o.attributes, o.extraordinary)}<h3>Departments</h3>
    ${grid(DEPT, o.departments)}${o.protection ? html`<p class="sb"><b>Protection:</b> ${o.protection}</p>` : ""}${o.personalThreat || o.pthreatMax ? html`<p class="sb"><b>Personal Threat:</b> ${o.personalThreat || o.pthreatMax}</p>` : ""}${
      list(o.attacks).length
        ? html`<h3>Attacks</h3><ul>${o.attacks.map(
            a =>
              html`<li><b>${a.name}</b>: ${[a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities]
                .filter(x => x && String(x).trim())
                .join(", ")}${a.escalation ? html` <span class="sub">(costs ${a.escalation} Threat to equip)</span>` : ""}</li>`
          )}</ul>`
        : ""
    }${list(o.special).length ? html`<h3>${AB_HEAD}</h3>${o.special.map(s => abilityHtml(s, o.kind ? o : Object.assign({}, o, {kind: o.creature || !(o.category in KIND) ? "creature" : o.category, src: o.id, pthreatMax: o.personalThreat})))}` : ""}${list(o.escalation_options).length ? html`<h3>Escalation options (1 Threat each)</h3><ul>${o.escalation_options.map(s => html`<li>${s}</li>`)}</ul>` : ""}${bookNoteHtml(o)}`;
}
// an ability on a card: its name and what kind of thing it is; a tap opens the rest
const abChip = (x, i, c) => html`<button class="chip ab" data-c="ab${i}">${x.name} <small>${abilityOf(x, c).label}</small></button>`;
function stepper(label, val, max, key, marks) {
  // a track of cells under the numbers when the maximum is small enough to count at a glance; marks: cell counts after
  // which a line is drawn (a ship's shields at half and a quarter, rules.js shieldMarks)
  const n = max != null && max > 0 && max <= 24 ? max : 0,
    mk = list(marks);
  return html`<div class="stp"><span>${label} <b>${val}${max != null ? " of " + max : ""}</b></span>
    <button class="sm" data-c="${key}-" aria-label="Lower ${label}">−</button>
    <button class="sm" data-c="${key}+" aria-label="Raise ${label}">+</button></div>${
      n
        ? html`<div class="segs s-${key}" aria-hidden="true">${Array.from({length: n}, (_, i) => {
            const cls = [i < val ? "on" : "", mk.includes(i) ? "mk" : ""].join(" ").trim(); // fixed words only
            return html`<i${cls ? raw(' class="' + cls + '"') : ""}></i>`;
          })}</div>`
        : ""
    }`;
}
function openNpcPicker() {
  document.body.classList.remove("rv");
  $("#q").value = "";
  tokens = [];
  section = "npcs";
  location.hash = "npcs";
  render();
  setView("rules");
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
      base = lead.name.replace(/\s+\d+$/, ""),
      hid = mates.some(x => x.hidden);
    h += html`<div class="card grp k-${lead.kind}${alive.length ? "" : " down"}${hid ? " hid" : ""}" data-id="${lead.id}"><div class="cardTop">
      <button class="cname" data-c="open">${base} &times; ${mates.length}</button><span class="sub">
      ${KIND[lead.kind]}${lead.protection ? ", Protection " + lead.protection : ""}, ${alive.length} standing</span></div>
      <div class="ticks">${mates.map(x => {
        const t = x.name.startsWith(base) ? x.name.slice(base.length).trim() || "1" : x.name;
        return html`<button class="tick${x.defeated ? " down" : ""}" data-c="tick" data-m="${x.id}" aria-pressed="${String(!!x.defeated)}" aria-label="${x.name}${x.defeated ? ", defeated. Tap to bring back." : ". Tap to mark defeated."}">${t}</button>`;
      })}</div>${hid ? html`<div class="chips">${veilChip(true)}</div>` : ""}${list(lead.special).length ? html`<div class="chips abil">${lead.special.map((x, i) => abChip(x, i, lead))}</div>` : ""}
      <p class="hint" style="margin:4px 0">Tap a number when that one is defeated. Minor NPCs go down from any hit they cannot avoid.</p>
      <div class="cardBtns">${alive.length ? html`<button class="btn" data-c="roll">Roll</button><button class="btn" data-c="attack">Attack</button><button class="btn" data-c="hit">Hit one</button>` : ""}${veilBtn(lead, hid)}</div></div>`;
  }
  return h;
}
// batch 6 (Core pp. 239 to 245, 346 to 352): an NPC's side, Escalation options, Staggered, a personal forcefield
function npcChips(c) {
  const ex = isCrew(c) ? [] : escOpts(c);
  return html`${c.ally ? html`<span class="chip">Ally: uses Momentum, adds Threat</span>` : ""}${c.stag ? html`<span class="chip bad">Staggered: no actions on its next turn</span>` : ""}${
    c.ff === "on" ? html`<span class="chip">Forcefield: Protection ${String(FORCEFIELD)}</span>` : c.ff === "out" ? html`<span class="chip bad">Forcefield burned out</span>` : ""
  }${ex.map((n, i) =>
    escAdded(c, n)
      ? html`<span class="chip">${n}: added (Escalation)</span>`
      : html`<button class="chip" data-c="esc${String(i)}" aria-label="Add ${n} for ${String(escCost(c, n))} Threat as it enters the scene (Escalation, Core p. 347)" title="Add it when the NPC is brought into the scene">${n}: ${c.ally ? "+" + String(escCost(c, n)) + " Threat (an ally)" : "add for " + String(escCost(c, n)) + " Threat"}</button>`
  )}`;
}
// make a squad, or add to one: the other Minor NPCs here, ticked, join this card's squad (Allies and Adversaries p. 11)
function squadDlg(c) {
  dlg.sqFor = c.id;
  const others = state.chars.filter(x => x !== c && x.kind === "minor" && !x.squad && x.sceneId === c.sceneId && !x.defeated && !isShip(x) && sqKin(x, c));
  openDlg(
    c.squad ? "Add to " + c.name + "'s squad" : "Make a squad led by " + c.name,
    html`<p>Minor NPCs of one type in the same zone act as one squad: one turn, the leader rolls and every other member assists. Five or fewer works best.</p>
      ${others.map(x => html`<label class="chk"><input type="checkbox" class="sqPick" value="${x.id}"${others.length + sqStanding(c) <= 5 ? " checked" : ""}> ${x.name}</label>`)}
      <p class="cite">Rules: Allies and Adversaries p. 11. House rule: one type per squad.</p>`,
    c.squad ? "Add to the squad" : "Make the squad",
    () => {
      const L = charById(dlg.sqFor);
      if (!L) return;
      const ids = [...document.querySelectorAll(".sqPick:checked")].map(x => x.value),
        join = state.chars.filter(x => ids.includes(x.id));
      if (!join.length) return;
      L.squad = {members: list(L.squad && L.squad.members).concat(join.map(x => Object.assign({}, x, {squad: null})))};
      state.chars = state.chars.filter(x => !ids.includes(x.id));
      addLog(L.name + " leads a squad: " + join.map(x => x.name).join(", ") + " join (Allies and Adversaries p. 11).", L.sceneId);
      save();
      renderRoster();
      closeDlg();
    }
  );
}
// a complication on a squad is cancelled by leaving one member behind: Defeated (Allies and Adversaries p. 11)
function sqLeave(c) {
  const m = sqMembers(c)[0];
  if (!m) return;
  m.defeated = true;
  addLog(c.name + "'s squad leaves " + m.name + " behind to cancel a complication: Defeated (Allies and Adversaries p. 11).", c.sceneId);
  save();
  renderRoster();
}
// Interpose (1 Threat): the squad takes an attack aimed at an aligned NPC within Reach (Allies and Adversaries p. 11)
function sqInterpose(c) {
  const pay = payThreat(c, 1, !!c.ally); // an ally's adds to the pool (Core p. 347)
  if (!pay.ok) return;
  addLog(c.name + "'s squad interposes: the attack on an NPC of their side within Reach targets the squad instead (1 Threat" + (pay.add ? " added" : "") + ", Allies and Adversaries p. 11).", c.sceneId);
  save();
  pools();
  renderRoster();
}
// back to one card each; Defeated members stay Defeated
function sqSplit(c) {
  const ms = list(c.squad && c.squad.members).map(m => Object.assign({}, m, {id: m.id && !charById(m.id) ? m.id : uid(), sceneId: c.sceneId, squad: null}));
  c.squad = null;
  state.chars.push(...ms);
  addLog(c.name + "'s squad splits up: each member has its own card again.", c.sceneId);
  save();
  renderRoster();
}
function npcBtns(c) {
  if (isCrew(c)) return "";
  const R = npcRules(c);
  return html`${usesThreat(c) && list(c.values).length ? html`<button class="btn" data-c="nval">Use a value</button>` : ""}${
    R.fastRecovery && list(c.injuries).some(j => j.sev) ? html`<button class="btn" data-c="fastrec">Fast Recovery</button>` : ""
  }${hasTalent(c, "Threat Gesture") && !c.defeated && c.gestured !== c.sceneId ? html`<button class="btn" data-c="gesture">Threat Gesture</button>` : ""}${
    commodoreOk(c) ? html`<button class="btn" data-c="commodore">Commodore: give 1 Determination</button>` : ""
  }<button class="btn" data-c="ally" aria-pressed="${String(!!c.ally)}">${c.ally ? "Ally" : "Adversary"}</button>${c.ally ? html`<button class="btn" data-c="unctl" aria-pressed="${String(!!c.unctl)}" title="An ally who follows the crew has no turn of their own; one who acts on their own takes a turn on the crew's side">${c.unctl ? "Follows the crew" : "Takes a turn"}</button>` : ""}${sqBtns(c)}`;
}
// NPC squads (Allies and Adversaries p. 11): form one from the Minor NPCs here, and the squad's own actions
function sqBtns(c) {
  if (!squadsOn() || c.kind !== "minor" || isShip(c)) return "";
  const others = state.chars.filter(x => x !== c && x.kind === "minor" && !x.squad && x.sceneId === c.sceneId && !x.defeated && !isShip(x));
  return html`${others.length ? html`<button class="btn" data-c="squp">${c.squad ? "Add to the squad" : "Make a squad"}</button>` : ""}${
    c.squad && sqMembers(c).length && !c.defeated
      ? html`<button class="btn" data-c="sqleave">Leave one behind</button><button class="btn" data-c="sqint"${!c.ally && state.threat < 1 && !(c.pthreat > 0) ? " disabled" : ""}>Interpose: ${c.ally ? "add 1 Threat" : "1 Threat"}</button>`
      : ""
  }${c.squad ? html`<button class="btn" data-c="sqsplit">Split up</button>` : ""}`;
}
const sqLine = c => (c.squad ? html`<p class="cmean"><b>Squad</b> ${String(sqStanding(c))} of ${String(list(c.squad.members).length + 1)} standing: the leader rolls, ${String(sqMembers(c).length)} assist; the severity of Injuries it inflicts and Impact +${String(sqBonus(c))}; buys 1 die at most (Allies and Adversaries p. 11).</p>` : "");
function cardHtml(c) {
  if (isShip(c)) return shipCardHtml(c);
  const fat = isFatigued(c),
    shut = shutNames(c),
    sh = usesStress(c) && !c.defeated && !fat ? shrugsOf(c, speciesName(c)) : [],
    out = [
      c.defeated ? "Defeated: no actions for the rest of the scene" : "",
      c.defeated || list(c.injuries).length ? brakNote(c) : "", // First Aid also treats an Injury (p. 289; ruling R22)
      c.defeated ? windNote(c) : "",
      emotionPotency(c, speciesName(c)) ? "Mental Discipline: while Fatigued, emotional traits on them are +1 Potency (Core p. 113)" : ""
    ]
      .filter(Boolean)
      .join(". ");
  return html`<div class="card k-${c.kind}${c.defeated ? " down" : ""}${isDying(c) ? " dying" : ""}${c.hidden ? " hid" : ""}" data-id="${c.id}"><div class="cardTop"><button class="cname" data-c="open">
    ${c.name}</button><span class="sub">${KIND[c.kind]}${protWords(c)}</span></div>
    ${sqLine(c)}${usesStress(c) ? html`${stepper("Stress", c.stress, c.stressMax, "stress")}<p class="cmean"><b>Stress</b> How much they have suffered. They can take more, up to the maximum, to avoid an Injury.</p>` : ""}${holdsDet(c) ? html`${stepper("Determination", c.det, 3, "det")}<p class="cmean"><b>Determination</b> Spent when one of their values or a Directive fits the moment: a re-roll, a die set to 1, or a talent for the scene.</p>` : ""}${holdsPT(c) ? html`${stepper("Personal Threat", c.pthreat, c.pthreatMax, "pt")}${linkOf(c, state.chars) ? "" : html`<p class="cmean"><button type="button" class="lnk" data-c="poolfirst" aria-pressed="${String(!!c.poolFirst)}">${c.poolFirst ? "Spends the pool first, keeping Personal Threat" : "Spends Personal Threat first"}</button> (switch; Core p. 346)</p>`}` : ""}${linkOf(c, state.chars) ? html`<p class="cmean"><button type="button" class="lnk" data-c="payord">Spends ${payOrderWords(c)}</button> (change; Core p. 346, A&amp;A p. 39)</p>` : ""}
    <div class="chips">${veilChip(c.hidden)}${keepable(c) && !inPractice() ? html`<button class="chip${c.kept ? " on" : ""}" data-c="keep" aria-label="${c.kept ? "Kept: open Recurring NPCs" : "Keep in Recurring NPCs"}">${c.kept ? "Kept" : "Keep"}</button>` : ""}${c.defeated ? html`<span class="chip bad">Defeated</span>` : ""}${isDying(c) ? html`<span class="chip bad dying">Dying</span>` : ""}${fat ? html`<button class="chip bad" data-c="fat" aria-label="Fatigued: every task +1 Difficulty. ${shut ? shut + " shut down. Tap to change." : "Tap to choose what shuts down."}">Fatigued: +1 Difficulty, ${shut ? shut + " shut down" : "choose " + (shutCount(c) > 1 ? "two attributes" : "an attribute") + " to shut down"}</button>` : ""}${c.kind === "notable" && c.avoided ? html`<span class="chip">Avoid used this scene</span>` : ""}${npcChips(c)}${list(c.dropped).map((w, i) => html`<button class="chip bad" data-c="drop${i}" aria-label="Picked up ${w}">Dropped: ${w} ×</button>`)}${c.injuries.map((j, i) => html`<button class="chip bad" data-c="inj${i}" aria-label="Injury: ${j.name}. Treat, heal or remove it">${j.name} (${j.type} ${j.sev}${j.treated ? ", treated" : ""}${j.fade && !c.defeated ? ", gone after their next turn" : ""})</button>`)}${stanceChips(c)}
    </div>${isDying(c) ? html`<p class="cond dying">Dying: dies at the end of the scene without medical attention. Core p. 292.</p>` : ""}${list(c.special).length ? html`<div class="chips abil">${c.special.map((x, i) => abChip(x, i, c))}</div>` : ""}
    ${out ? html`<p class="sub cardWhy">${out}.</p>` : ""}<div class="cardBtns">${
      // Defeated: Revive leads and the actions it can't take are gone, not greyed out (DESIGN.md rule 6)
      c.defeated
        ? html`<button class="btn pri" data-c="revive">First Aid</button>`
        : html`${local && c.kind === "pc" ? html`<button class="btn pri" data-c="call">Ask to roll</button>` : ""}
    <button class="btn" data-c="roll">Roll</button><button class="btn" data-c="attack">Attack</button><button class="btn" data-c="request">Request</button>`
    }${sh.map(k => html`<button class="btn" data-c="shrug-${k}">${SHRUG[k].label}${k === "emotion" ? html` (${String(hasTalent(c, "Kolinahr") ? 1 : 2)} Stress)` : k === "hinder" ? " (1 Stress)" : ""}</button>`)}
    <button class="btn" data-c="hit">Take a hit</button>${c.defeated ? "" : html`<button class="btn" data-c="pos">Position</button>`}${npcBtns(c)}${usesStress(c) && c.stress > 0 ? html`<button class="btn" data-c="rest">Rest</button>` : ""}
    ${c.kind !== "pc" && holdsDet(c) ? html`<button class="btn" data-c="value">Use a value</button>` : ""}${c.kind === "pc" ? html`<button class="btn" data-c="value">Use a value</button>${traumaOn() ? html`<button class="btn" data-c="trauma">Trauma and scars</button>` : ""}${fvOn() ? html`<button class="btn" data-c="fvtie">Fatigue and Values</button>` : ""}` : ""}${c.kind === "support" ? html`${c.impDue ? html`<button class="btn" data-c="improve">Improve</button>` : ""}${onMission(c) ? "" : html`<button class="btn" data-c="back">Bring back</button>`}<button class="btn" data-c="unctl" aria-pressed="${String(!!c.unctl)}">${c.unctl ? "Uncontrolled" : "Played"}</button>` : ""}${
      defyRecoverOk(c, speciesName(c), hitMission()) && !c.defeated ? html`<button class="btn" data-c="defy">Just became Fatigued: Intense Defiance, add 2 Threat to recover 1 Stress</button>` : ""
    }${state.scenes.length > 1 ? html`<button class="btn" data-c="move">Move</button>` : ""}
    <button class="btn${sheetOpen.has(c.id) ? " on" : ""}" data-c="open" aria-expanded="${String(sheetOpen.has(c.id))}">${sheetOpen.has(c.id) ? "Hide sheet" : "Sheet"}</button>${veilBtn(c, c.hidden)}</div>${sheetOpen.has(c.id) ? raw(inlineSheet(c)) : ""}</div>`;
}
// In this scene (fresh layout): one row per character with its turn; tapping a name opens its card under it. One card is
// open at a time (openCard); tests set window.STA_OPEN_ALL to keep every card open.
// sensor words for who's on the other side, in the scene list (owner, 12-11)
const sensorWord = c => (isCrew(c) ? "" : c.ally ? "Friendly" : "Hostile");
let openCard = "";
// the board (mockups N1 to P4, the owner 12-15): the character the GM is acting for, in the middle of the Scene view; and
// the characters whose sheet is open under their buttons
let focusId = "",
  sheetOpen = new Set();
// the main view (play.js setView keeps it on the body), read here so nothing depends on the order the scripts load in
const boardView = () => document.body.dataset.view || "scene";
const cardOpen = c => !!window.STA_OPEN_ALL || openCard === c.id;
function whoLine(c) {
  // LCARS segments, one per point (a long track falls back to a plain bar)
  const bar = (v, max) =>
    max && max <= 30
      ? html`<span class="whoSeg" aria-hidden="true">${raw(Array.from({length: max}, (_, k) => (k < v ? "<i class=on></i>" : "<i></i>")).join(""))}</span>`
      : html`<span class="whoBar" aria-hidden="true"><i style="width:${String(max ? Math.round((100 * v) / max) : 0)}%"></i></span>`;
  const hid = c.hidden ? ", hidden" : "";
  if (isDying(c)) return html`<span class="whoBad">Dying${hid}</span>`;
  if (c.defeated) return isShip(c) ? "Destroyed" : "Defeated";
  if (usesStress(c)) return html`${raw(bar(c.stress, c.stressMax))}<span>Stress ${c.stress} of ${c.stressMax}${hid}</span>`;
  if (isShip(c))
    return html`${c.shieldsDown ? "" : raw(bar(c.shields, c.shieldsMax))}<span>${c.shieldsDown ? "Shields down" : html`Shields ${c.shields} of ${c.shieldsMax}`}${totalBreaches(c) ? html`, <b class="whoBad">${totalBreaches(c) === 1 ? "1 breach" : totalBreaches(c) + " breaches"}</b>` : ""}${c.side === "gm" ? ", turns " + (c.turns || 0) + " of " + c.scale : ""}${hid}</span>`;
  const ini = npcRules(c).initiative,
    tn = ini > 1 ? ", turns " + (c.turns || 0) + " of " + ini : "";
  const sw = sensorWord(c);
  const kd = k => (sw ? (KIND[k] || "").replace(/^[A-Z][a-z]/, x => x.toLowerCase()) : KIND[k] || ""); // "Hostile, minor NPC"
  return html`<span>${sw ? sw + ", " : ""}${usesThreat(c) ? kd(c.kind) + ", Personal Threat " + c.pthreat : c.kind === "minor" ? (sw ? "minor" : "Minor") + ": any Injury defeats it" + (holdsPT(c) ? ", Personal Threat " + c.pthreat : "") : kd(c.kind) + (holdsPT(c) ? ", Personal Threat " + c.pthreat : "")}${c.playedBy && charById(c.playedBy) ? ", " + charById(c.playedBy).name + "'s player" : ""}${tn}${hid}</span>`;
}
function renderRoster() {
  const here = state.chars.filter(c => c.sceneId === cur().id),
    away = state.chars.filter(c => c.sceneId !== cur().id && !offStage(c)), // those in no scene are in the cast lists (cast.js)
    order = [...here.filter(isCrew), ...here.filter(c => !isCrew(c) && !isShip(c)), ...here.filter(isShip)],
    t = turnOf(cur()),
    nextSide = t ? (t === "crew" ? "crew" : "npc") : "", // whose turn it is now (play.js turnDone; Core p. 277)
    shown = new Set();
  let popCard = "";
  const rows = order.map(c => {
    const side = isShip(c) && c.side !== "gm" ? "ship" : isCrew(c) ? "crew" : "npc",
      turns = !c.defeated && takesTurns(c),
      tside = sideOf(c) === "crew" ? "crew" : "npc",
      word = c.acted ? "Acted" : tside === nextSide ? "Next" : "Ready",
      open = cardOpen(c),
      focus = boardView() === "scene" && !window.STA_OPEN_ALL && (focusId === c.id || (c.kind === "minor" && c.src && here.some(x => x.id === focusId && x.src === c.src))),
      mates = c.kind === "minor" && c.src ? here.filter(x => x.kind === "minor" && x.src === c.src) : [c],
      key = mates.length > 1 ? "g:" + c.src : c.id;
    let card = "";
    if (open && !shown.has(key)) {
      shown.add(key);
      // the tests open every card in the list; otherwise an open card pops out beside the list (popPlace, board.js)
      if (window.STA_OPEN_ALL) card = groupCards(mates);
      else if (boardView() !== "scene") (popCard = groupCards(mates)), (card = '<div class="popSpace"></div>');
    }
    return html`<div class="who ${side}${c.defeated ? " down" : ""}${open && boardView() !== "scene" ? " open" : ""}${focus ? " focus" : ""}" data-row="${c.id}"><button class="whoName" data-x="${c.id}" aria-expanded="${String(open && (boardView() !== "scene" || !!window.STA_OPEN_ALL))}"${open && boardView() !== "scene" && !window.STA_OPEN_ALL ? raw(' aria-controls="popCard"') : ""}><b>${rankName(c)}</b><span class="whoLine">${raw(whoLine(c))}</span></button>${
      turns
        ? html`<button class="turn ${tside}${c.acted ? " done" : ""}${!c.acted && tside === nextSide ? " next" : ""}${c.hidden ? " hid" : ""}" data-id="${c.id}" aria-pressed="${String(!!c.acted)}" aria-label="${c.name}: ${word}. Tap when their turn is done.">${word}</button>`
        : ""
    }</div>${raw(card)}`;
  });
  $("#roster").innerHTML = html`${
    state.chars.length
      ? rows
      : html`<div class="empty">No characters yet. Add your crew, then the NPCs for this scene.</div>`
  }${state.chars.length && !here.length ? html`<div class="empty">Nobody is in this scene yet. Add characters, or bring some over from another scene.</div>` : ""}${
    away.length
      ? html`<h3 class="rgroup">In other scenes</h3>${away.map(c => {
          const i = state.scenes.findIndex(x => x.id === c.sceneId);
          return html`<div class="card away k-${c.kind}" data-id="${c.id}"><div class="cardTop"><button class="cname" data-c="open">${c.name}</button><span class="sub">${KIND[c.kind]}, in ${sceneLabel(state.scenes[i], i)}</span></div><div class="cardBtns"><button class="btn" data-c="here">Bring to this scene</button></div></div>`;
        })}`
      : ""
  }`;
  $("#roundN").textContent = (state.practice && state.practice.sceneId === cur().id ? "Practice, round " : "Round ") + cur().round;
  renderTabs();
  popPlace(popCard);
  renderFocus();
  rowMarks();
}
// open a character's card and bring its row to the top of the roster (the row stays there while the card scrolls)
function showCard(id, open) {
  if (open !== undefined) openCard = open ? id : "";
  renderRoster();
  const r = document.querySelector('#roster [data-x="' + CSS.escape(id) + '"]'),
    box = $("#roster");
  if (!r) return;
  if (openCard === id) box.scrollTop += r.closest(".who").getBoundingClientRect().top - box.getBoundingClientRect().top;
  // a card that popped out comes after the whole list in the page: the keyboard goes into it (Escape comes back here)
  const into = openCard === id && !$("#popCard").hidden && $("#popCard .cardBtns .btn");
  (into || r).focus({preventScroll: true});
}
$("#roster").addEventListener("click", ev => {
  const x = ev.target.closest("[data-x]");
  if (!x) return;
  if (boardView() === "scene" && !window.STA_OPEN_ALL) return focusOn(x.dataset.x);
  showCard(x.dataset.x, openCard !== x.dataset.x);
});
["#roster", "#focus", "#popCard"].forEach(sel =>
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
    if (a === "veil") return veilToggle(c);
    if (isShip(c) && a !== "open" && a !== "move" && a !== "roll" && a !== "here") {
      shipAction(c, a);
      return;
    }
    // Sheet opens the character's numbers under their buttons (read-only); Full sheet is the drawer, with Edit
    if (a === "gear") return gearDlg(c); // gearpanel.js (mockup R1)
    if (a === "full" || (a === "open" && (isShip(c) || b.closest(".away")))) return openSheet(c);
    if (a === "open") {
      sheetOpen.has(c.id) ? sheetOpen.delete(c.id) : sheetOpen.add(c.id);
      return renderRoster();
    }
    if (/^ab\d+$/.test(a)) {
      const x = list(c.special)[+a.slice(2)];
      if (!x) return;
      // a talent with a choice (Bold, Augmented Ability...): set it here, so the roll dialog knows when it applies
      const T = TALENT_CHOICE[talChoiceKey(x.name)],
        v = talentChoiceOf(x.name),
        opts = T ? (T.what === "dept" ? DEPT : T.what === "attr" ? ATTR : Array.isArray(T.what) ? T.what : list(c.focuses)) : [];
      openDlg(
        x.name,
        html`<p class="meta">${c.name}</p>${abilityHtml(x, c, true)}${
          T
            ? html`<label for="abCh">${T.label}${v ? "" : ": not chosen yet"}</label>${
                T.what === "focus"
                  ? html`<input id="abCh" maxlength="60" list="abChL" value="${v}"><datalist id="abChL">${opts.map(o => html`<option>${o}</option>`)}</datalist>`
                  : html`<select id="abCh"><option value="">Choose</option>${opts.map(o => html`<option value="${o}"${cap(o) === v || o === v ? " selected" : ""}>${cap(o)}</option>`)}</select>`
              }<p class="hint">The roll dialog uses it to show this talent only when it applies.</p>`
            : ""
        }`,
        T ? "Save" : "",
        T
          ? () => {
              const nv = $("#abCh").value.trim();
              if (!nv) return;
              x.name = talentWithChoice(x.name, nv);
              save();
              renderRoster();
            }
          : null
      );
      $("#dlgCancel").textContent = T ? "Cancel" : "Close";
      return;
    }
    if (a === "fat") return shutDlg(c);
    if (a === "nval") return npcValueDlg(c);
    if (a === "keep") return castKeep(c); // cast.js
    if (a === "improve") return backDlg(c, ["due"]); // support.js
    if (a === "squp") return squadDlg(c);
    if (a === "sqleave") return sqLeave(c);
    if (a === "sqint") return sqInterpose(c);
    if (a === "sqsplit") return sqSplit(c);
    if (a === "commodore") return commodoreDlg(c);
    if (a === "fastrec") return fastRecDlg(c);
    if (a === "gesture") return gestureDlg(c);
    if (a === "payord") return payOrderDlg(c);
    if (a === "poolfirst") {
      // p. 346: pool, Personal Threat or both in any combination; this keeps Personal Threat for later (Avoid Injury, say)
      c.poolFirst = !c.poolFirst;
      addLog(c.name + " now spends " + (c.poolFirst ? "the pool first, keeping Personal Threat." : "Personal Threat first.") + " (Core p. 346)", c.sceneId);
    } else if (a === "ally") {
      c.ally = !c.ally;
      c.unctl = c.ally; // follows the crew until the GM says they take a turn (R185)
      addLog(c.name + (c.ally ? " is an ally in this scene, using group Momentum and adding Threat as a player would (Core p. 347), and follows the crew: no turn of their own. They take minor actions and may assist once a round; a major action with a task above Difficulty 0 needs Direct (A&A p. 19, Core p. 145). For a superior, or anyone acting on their own, tap Follows the crew." : " is an adversary again."), c.sceneId);
    } else if (/^esc\d+$/.test(a)) {
      const n = escOpts(c)[+a.slice(3)];
      if (!n || escAdded(c, n)) return;
      // the GM spends the Threat; an ally's Escalation adds it instead, since arming them raises the danger (p. 347; R191), or
      // comes from their Personal Threat
      const k = escCost(c, n);
      if (!c.ally && state.threat < k) {
        openDlg("Escalation", html`<p>Adding ${n} costs ${String(k)} Threat, and the pool holds ${String(state.threat)}.</p>`, null, null, null);
        $("#dlgCancel").textContent = "Close";
        return;
      }
      const how = escTake(c, k);
      c.esc = list(c.esc).concat(n);
      addLog(c.name + " gets " + n + " (Escalation, " + how + ", Core p. 347).", c.sceneId);
      pools();
    } else if (a === "unctl") {
      // a supporting character no player is playing this scene (Core pp. 144 and 145): no turn, no Avoid Injury, and a
      // player character's Injury can be passed to them. An allied NPC who follows the crew works the same for turns (A&A p. 19; R14, R185)
      c.unctl = !c.unctl;
      if (c.unctl) c.playedBy = ""; // the phone goes back to its own character (playercast.js)
      if (c.ally)
        addLog(c.name + (c.unctl ? " follows the crew: no turn of their own. They take minor actions and may assist once a round; a major action with a task above Difficulty 0 needs Direct (A&A p. 19, Core p. 145)." : " takes a turn on the crew's side (Core p. 277). If a player runs them, it is instead of that player's own character's turn (Core p. 144)."), c.sceneId);
      else addLog(c.name + (c.unctl ? " is uncontrolled: no turn of their own; they follow orders, can't avoid Injuries, and may take a player character's Injury (Core p. 145)." : " is played by a player this scene."), c.sceneId);
    } else if (a === "defy") {
      // Intense Defiance (Kellerun, Species p. 60): once a mission, on becoming Fatigued, add 2 Threat to recover 1 Stress
      if (!defyRecoverOk(c, speciesName(c), hitMission())) return;
      c.stress = Math.max(0, c.stress - 1);
      if (!isFatigued(c)) c.shut = "";
      c.defyM = hitMission();
      state.threat += 2;
      addLog(c.name + "'s Intense Defiance: 2 Threat added, 1 Stress recovered, once this mission (Species p. 60).", c.sceneId);
      pools();
    } else if (a === "hit") return hitDlg(c);
    if (a === "call") return callRoll(c);
    if (a === "value") return valueDlg(c);
    if (a === "trauma") return traumaDlg(c); // play.js; an optional rule (23rd Century Campaign Guide pp. 20 and 21)
    if (a === "fvtie") return fvTieDlg(c); // play.js; an optional rule (23rd Century Campaign Guide p. 19)
    if (a === "back") return backDlg(c);
    if (a === "attack") return attackDlg(c);
    if (a === "request") return socialDlg(c);
    if (a === "shrug-toxin") return toxinDlg(c);
    if (a === "shrug-emotion") return void shrugApply(c, "emotion");
    if (a === "roll") return openRoll(c);
    if (a === "pos") return posDlg(c);
    if (a === "rest") return restDlg(c);
    if (a === "move") return moveDlg(c);
    if (a === "here") {
      c.sceneId = cur().id;
      c.acted = false;
      save();
      renderRoster();
      return;
    }
    if (a === "stress+") c.stress = clamp(c.stress + 1, 0, c.stressMax);
    else if (a === "stress-") {
      c.stress = clamp(c.stress - 1, 0, c.stressMax);
      if (!isFatigued(c)) c.shut = ""; // the shut-down attribute lasts only while Fatigued
    } else if (a === "det+") c.det = clamp(c.det + 1, 0, 3);
    else if (a === "det-") c.det = clamp(c.det - 1, 0, 3);
    // a value working against an NPC can lift Personal Threat over its starting amount (p. 346): + stops at the larger
    else if (a === "pt+") c.pthreat = Math.min(Math.max(c.pthreat, c.pthreatMax), c.pthreat + 1);
    else if (a === "pt-") c.pthreat = Math.max(0, c.pthreat - 1);
    else if (a === "revive" || a.startsWith("inj")) return aidDlg(c); // aid.js: who treats them, the roll, what it does
    else if (a.startsWith("drop")) c.dropped = list(c.dropped).filter((w, i) => i !== +a.slice(4));
    else if (a.startsWith("st-")) stanceClear(c, a.slice(3));
    const where = "#" + ((b.closest("#focus, #popCard, #roster") || {}).id || "roster");
    save();
    renderRoster();
    // keep the keyboard where it was: the same button on the redrawn card (in the list, the board or the card that popped
    // out), else the character's name
    const again =
      document.querySelector(where + ' .card[data-id="' + CSS.escape(c.id) + '"] [data-c="' + CSS.escape(a) + '"]') || document.querySelector('#roster [data-x="' + CSS.escape(c.id) + '"]');
    if (again) again.focus({preventScroll: true});
  })
);
// Fatigued (Core p. 278): the player picks the attribute that is shut down while Fatigued
function shutDlg(c) {
  dlg.shutChar = c;
  // Cortical Node (a Borg implant, Species p. 77): two attributes, not one
  const two = shutCount(c) > 1,
    ratings = Object.fromEntries(ATTR.map(k => [k, (c.attributes || {})[k] ?? 0]));
  openDlg(
    c.name + " is Fatigued",
    html`<p>At maximum Stress: every task is +1 Difficulty. The player picks ${two ? "two attributes (Cortical Node)" : "one attribute"}; any task using ${two ? "them" : "it"} fails until ${c.name} recovers Stress. Core p. 278.</p>
      ${pickGrid("shutA", ATTR, "Shut down")}${two ? pickGrid("shutB", ATTR, "And") : ""}`,
    null,
    null,
    () => {
      const a = $("#shutA").value,
        b = two ? $("#shutB").value : "";
      if (a && dlg.shutChar && (!two || (b && b !== a))) {
        dlg.shutChar.shut = a;
        dlg.shutChar.shut2 = b;
        fvShut(dlg.shutChar);
        save();
        renderRoster();
        closeDlg();
      }
    }
  );
  $("#shutA").value = c.shut || "";
  pickSync("shutA", ratings);
  if (two) {
    $("#shutB").value = c.shut2 || "";
    pickSync("shutB", ratings);
  }
  $("#dlgCancel").textContent = "Close";
}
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
    html`<label for="mvTo">Move to</label><select id="mvTo">
      ${others.map(p => html`<option value="${p[0].id}">${sceneLabel(p[0], p[1])}</option>`)}</select>`,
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
// ", Protection 1", or ", Protection 1 (2 against Stun)" when a species ability adds more against Stun
const protWords = c => {
  const a = protOf(c, false),
    s = protOf(c, true);
  return a || s ? ", Protection " + a + (s !== a ? " (" + s + " against Stun)" : "") : "";
};
// a creature's own Protection rules (Natural Protection, Incorporeal) count for NPCs (rules.js creatureProt)
const protOf = (c, stun) => {
  const p = isCrew(c) ? c.protection || 0 : creatureProt(c, c.protection || 0);
  const armour = c.ff === "on" ? Math.max(p, FORCEFIELD) : p;
  return isCrew(c) ? crewProtection(c, armour, speciesName(c), stun) : armour;
};
const hitStun = () => !$("#hType") || $("#hType").value !== "Deadly";
// prone in cover: +1 Protection (Core p. 288), ticked by the attack or by the GM
// Get Down! (Core p. 161): the holder and allies within Close range, in cover, +1 Protection (ticked by the GM: no zones)
const coverProt = () => ($("#hCover") && $("#hCover").checked ? 1 : 0) + ($("#hGetDown") && $("#hGetDown").checked ? 1 : 0);
const getDownWho = c => (isCrew(c) ? state.chars.filter(x => x.sceneId === c.sceneId && isCrew(x) && hasTalent(x, "Get Down!")).map(x => x.name) : []);
const hitSev = c => Math.max(npcRules(c).toZero && !pierced() ? 0 : 1, num("hSev", 3) - (pierced() ? 0 : protOf(c, hitStun()) + coverProt()));
// what stops an Injury before any choice to avoid it (Core pp. 351 and 352): Invulnerable (unless its weakness is used),
// Immune to Pain against Stun, and Resilient's d20
function hitGate(c, R) {
  if (R.toZero && hitSev(c) === 0) return {o: '<button type="button" class="btn pri" data-h="zero">No Injury</button>', note: " Its Protection takes the severity to 0, so there is no Injury (A&A pp. 37 and 61)."};
  const f = ((c.attributes || {}).fitness || 0);
  if (R.invulnerable && !($("#hWeak") && $("#hWeak").checked)) {
    const v = R.invulnerable,
      fx = [v.staggered ? "it takes no actions on its next turn (Staggered)" : "", v.wrathful ? "add 2 Threat (Wrathful)" : ""].filter(Boolean);
    return {
      o: html`<button type="button" class="btn pri" data-h="inv">Not Injured${fx.length ? ": " + fx.join(", ") : ""}</button>`,
      note: " Invulnerable: it can't be Injured" + (v.weakness ? " unless the attack uses its weakness." : ".")
    };
  }
  if (R.immunePain && hitStun()) return {o: '<button type="button" class="btn pri" data-h="pain">No effect</button>', note: " Immune to Pain: it ignores Stun Injuries."};
  // Perfect Soldier (Species p. 58): a Jem'Hadar character can't suffer Stun Injuries
  if (isCrew(c) && stunImmune(speciesName(c)) && hitStun()) return {o: '<button type="button" class="btn pri" data-h="jh">No effect</button>', note: " Perfect Soldier: a Jem'Hadar can't suffer Stun Injuries."};
  // Adaptive Shielding (a Borg implant, Species p. 77): hit by an energy weapon, a d20 at or under Fitness negates the attack,
  // rolled before choosing to avoid; the same d20 as Resilient
  const what = adaptOn(c) ? "Adaptive Shielding" : "Resilient";
  if (!R.resilient && !adaptOn(c)) return null;
  if (!dlg.resil)
    return {
      o: realDice()
        ? html`<button type="button" class="btn pri" data-h="res1">Rolled ${String(f)} or under</button><button type="button" class="btn" data-h="res0">Rolled over ${String(f)}</button>`
        : html`<button type="button" class="btn pri" data-h="resroll">Roll a d20 for ${what}</button>`,
      note: " " + what + ": roll a d20 first; at or under " + (isCrew(c) ? "their" : "its") + " Fitness (" + f + "), " + (what === "Resilient" ? "the Injury is not inflicted." : "the attack is negated.")
    };
  if (dlg.resil.ok)
    return {o: '<button type="button" class="btn pri" data-h="resok">No Injury</button>', note: " " + what + ": " + (dlg.resil.real ? "rolled" : "rolled " + dlg.resil.v + ",") + " at or under Fitness " + f + ", so " + (what === "Resilient" ? "the Injury is not inflicted." : "the attack is negated.")};
  return null;
}
const adaptOn = c => isCrew(c) && hasTalent(c, "Adaptive Shielding") && !!$("#hEnergy") && $("#hEnergy").checked;
const hitMission = () => state.missionNo || 1;
// an uncontrolled supporting character in the scene may take a player character's Injury instead (Core p. 145). A
// supporting character a player is using this scene is a player character too (p. 144)
const passWho = c => (c.kind === "pc" || (c.kind === "support" && !uncontrolled(c)) ? state.chars.filter(x => x.sceneId === c.sceneId && uncontrolled(x) && !x.defeated) : []);
// Evade (Avoid Injury, Core p. 292; the owner's word, 12-11) with Stress: Familiar with Suffering and Intense Defiance change how much (rules.js stressTaken)
const stressOpts = (c, sev, defy) => stressTaken(c, sev, {sceneId: c.sceneId, species: speciesName(c), defy});
// a hit's choice as an LCARS action pill: what it is, then what it does (mockups G3, G4, J2)
const hAct = (h, name, detail, pri) =>
  html`<button type="button" class="btn hAct${pri ? " pri" : ""}" data-h="${h}"><b>${name}</b>${detail ? html`<small>${detail}</small>` : ""}</button>`;
// Because We Feel Like It (a Terran talent, Species p. 109): once an adventure, attacked: +1 Determination
onDlg("bwg", b => {
  const c = dlg.hitChar;
  if (!c || detUsed(c, "bwgain")) return;
  detUse(c, "bwgain");
  detGain(c, "Because We Feel Like It: attacked, Species p. 109");
  b.hidden = true;
  save();
  renderRoster();
});
// the squad's Hit dialog: who falls is the GM's choice (ruling R156); members are offered first, the leader last
const sqPicked = () => Array.from(document.querySelectorAll(".hSqW:checked")).map(x => x.value);
function hitDlg(c) {
  panelPart("combat");
  hitReq.from = "";
  dlg.hitChar = c;
  dlg.phoneHit = "";
  dlg.resil = null; // Resilient's d20, once rolled (p. 352)
  openDlg(
    rankName(c, true) + " is hit",
    html`<div id="hHead" class="hHead"></div><p id="hOut" class="out"></p><div id="hOpts" class="hOpts"></div><p class="k-group-label hEditL">The hit</p>${field("hSev", "Severity of the attack or hazard", 3, 1, 30)}<label for="hType">Injury type</label><select id="hType">
      <option>Stun</option><option>Deadly</option></select><label for="hName">Name of the injury, if it lands</label>
      <input id="hName" type="text" placeholder="Disruptor burn">
      ${stanceOf(c).prone ? html`<label class="chk"><input id="hCover" type="checkbox"> Prone in cover: +1 Protection</label>` : ""}${getDownWho(c).length ? html`<label class="chk"><input id="hGetDown" type="checkbox"> Get Down! (${getDownWho(c).join(", ")}): in cover, within Close range of them: +1 Protection</label>` : ""}${protOf(c, true) || protOf(c, false) || stanceOf(c).prone || getDownWho(c).length ? html`<label class="chk"><input id="hPierce" type="checkbox"> Piercing: ignore Protection</label>` : ""}${npcRules(c).invulnerable && npcRules(c).invulnerable.weakness ? html`<label class="chk"><input id="hWeak" type="checkbox"> The attack uses its weakness: it can be Injured</label>` : ""}
      ${isCrew(c) && hasTalent(c, "Adaptive Shielding") ? html`<label class="chk"><input id="hEnergy" type="checkbox"> An energy weapon: roll for Adaptive Shielding first</label>` : ""}${c.kind === "minor" && !hasTalent(c, "Durable") ? html`<label class="chk"><input id="hTough" type="checkbox"> Tougher than they look: a trait lets this Minor NPC avoid it</label>` : ""}
      <label class="chk"><input id="hChill" type="checkbox"> A Chilling weapon: no Keep the Initiative for them this round</label>${isShip(c) ? "" : html`<label for="hFall">A fall: how many meters (about 3 a deck)</label><div class="row hFall"><input id="hFall" type="number" inputmode="numeric" min="1" max="60" placeholder="9"><button type="button" class="btn" data-h="fall">Set severity</button></div>`}${medusaBtn(c)}${
        c.squad && sqMembers(c).length && !c.defeated
          ? html`<p class="k-group-label">The squad: who falls? Each after the first costs the attacker 2 Momentum.</p>${sqWho(c).map((w, i) => html`<label class="chk"><input class="hSqW" type="checkbox" value="${w.k}"${raw(i ? "" : " checked")}> ${w.name}${w.k === "L" ? " (leader)" : ""}</label>`)}<label class="chk"><input id="hSqA" type="checkbox"> An Area weapon: 1 Momentum each, not 2</label>`
          : ""
      }${
        c.kind === "pc" && hasSpecial(c, "Because We Feel Like It") && !detUsed(c, "bwgain")
          ? html`<div class="trkBtns"><button type="button" class="btn" data-bwg="go">Because We Feel Like It: gain 1 Determination for being attacked (once an adventure)</button></div>`
          : ""
      }
      <p class="cite">Rules: Core pp. ${c.ff ? "245, " : ""}277, 287, 290 to 292${list(c.special).length ? ", 350 to 352" : ""}${passWho(c).length || uncontrolled(c) ? ", 145" : ""}${karagiteOk(c, hitMission()) ? ", 173" : ""}${awLeft(c, AW.deco) ? ", 174" : ""}; Chilling${c.kind === "minor" ? ", Tougher than they Look" : ""}${npcRules(c).pff ? ", Personal Force Field" : ""}: Allies and Adversaries${isCrew(c) && (stunImmune(speciesName(c)) || defiant(speciesName(c)) || hasTalent(c, "Adaptive Shielding") || hasTalent(c, "Familiar with Suffering")) ? "; Species Sourcebook" : ""}.</p>`,
    null,
    null,
    () => {
      const sev = hitSev(c),
        R = npcRules(c),
        gate = hitGate(c, R);
      let o = "",
        note = "";
      // Massive (p. 368): Injuries count up to three before it is Defeated
      const n = list(c.injuries).filter(j => j.sev).length + 1,
        take = injuryDefeats(c, n)
          ? hAct("take", "Take the hit", ($("#hName").value.trim() || "The Injury") + " (" + $("#hType").value + "). " + c.name + " is Defeated.")
          : hAct("take", "Take the hit", "Injury " + n + " of " + injuriesTaken(c) + ": " + (R.massive ? "Massive" : "a Swarm") + ", so it stays up."),
        // personal forcefield (p. 245), the batch 6 ruling: instead of avoiding, a Deadly Injury becomes Stun and the field burns out
        ff = c.ff === "on" && !hitStun() ? hAct("ff", "Sacrifice the forcefield", "A Stun Injury instead; the field burns out.") : "";
      if (gate) {
        o = gate.o;
        note = gate.note;
      } else if (c.kind === "minor" && (hasTalent(c, "Durable") || ($("#hTough") && $("#hTough").checked))) {
        // Durable (A&A p. 16), or a trait that makes it tougher than it looks (A&A p. 22): this Minor NPC may spend Threat
        // to Avoid Injury after all
        const why = hasTalent(c, "Durable") ? "Durable" : "Tougher than they look",
          pay = npcSpend(c, sev, state.threat, !!c.ally);
        o = (c.ally || pay.ok ? hAct("avoid", "Evade: spend " + sev + " Threat (" + why + ")", why + ": this Minor NPC may avoid it. No Injury.", true) : "") + (injuryDefeats(c, n) ? hAct("down", hitStun() ? "Knocked out" : "Killed", c.name + " is Defeated (Core p. 291).", !(c.ally || pay.ok)) : take) + ff;
        if (!c.ally && !pay.ok) note = " Not enough Threat to avoid it.";
      } else if (c.squad && sqMembers(c).length && !c.defeated) {
        // a squad: one member takes the Injury and is Defeated; each more one costs the attacker (Allies and Adversaries p. 11)
        const k = sqPicked().length,
          pay = sqHitCost(k - 1, $("#hSqA") && $("#hSqA").checked);
        o = !k ? "" : hAct("squad", k === 1 ? "One member Defeated" : k + " members Defeated", (pay ? pay + " Momentum from the pool. " : "") + "Then " + (sqStanding(c) - k) + " standing: a squad loses a member per hit.", true);
        if (!k) note = " Tick who falls.";
        else if (pay > state.momentum) note = " Not enough Momentum in the pool for " + (k - 1) + " more.";
      } else if ((c.kind === "minor" || (c.kind === "support" && !c.stressMax)) && injuryDefeats(c, n)) {
        o = hAct("down", hitStun() ? "Knocked out" : "Killed", c.name + " is Defeated (Core p. 291).", true) + ff;
        note = " This character cannot avoid Injuries.";
      } else if (c.kind === "minor" || (c.kind === "support" && (!c.stressMax || uncontrolled(c)))) {
        o = take + ff;
        // an uncontrolled supporting character may not choose to avoid (Core p. 145)
        note = uncontrolled(c) ? " Uncontrolled: no player is playing them this scene, so they cannot avoid Injuries." : " This character cannot avoid Injuries.";
      } else if (isCrew(c)) {
        const st = stressOpts(c, sev, false),
          dy = st.canDefy ? stressOpts(c, sev, true) : null,
          evade = (h, x, pri) =>
            c.stress + x.n <= c.stressMax
              ? hAct(h, "Evade: take " + x.n + " Stress" + (x.defy ? ", add 1 Threat" : ""), (x.defy ? "Intense Defiance. " : "") + "Avoid Injury: Stress from " + c.stress + " to " + (c.stress + x.n) + " of " + c.stressMax + ".", pri)
              : hAct(h, "Evade: fill the Stress track" + (x.defy ? ", add 1 Threat" : ""), (x.defy ? "Intense Defiance. " : "") + "Avoid Injury, and take a complication.", pri),
          // the Karagite Order of Heroism (Core p. 173): once a mission, avoid for free (no Stress, so Fatigued too)
          // the Decoration of Gallantry (Core p. 174): once a mission, the Severity is halved (rounded up, p. 254) before it is avoided
          hs = awLeft(c, AW.deco) ? stressOpts(c, Math.ceil(sev / 2), false) : null,
          half =
            hs && hs.n < st.n && c.stress < c.stressMax
              ? hAct("half", c.stress + hs.n <= c.stressMax ? "Evade: take " + hs.n + " Stress" : "Evade: fill the Stress track", AW.deco + ", once a mission: Severity " + Math.ceil(sev / 2) + ". " + (c.stress + hs.n <= c.stressMax ? "Stress from " + c.stress + " to " + (c.stress + hs.n) + " of " + c.stressMax + "." : "Avoid Injury, and take a complication."))
              : "",
          kara = karagiteOk(c, hitMission()) ? hAct("kara", "Evade for free", "Karagite Order of Heroism, once a mission. No Stress.", c.stress >= c.stressMax) : "";
        if (c.stress >= c.stressMax) note = " Fatigued, so the Injury cannot be avoided" + (kara ? " with Stress." : ".");
        else {
          o = evade("avoid", st, true) + half + (dy ? evade("defy", dy, false) : "");
          if (st.fws) note = " Familiar with Suffering: the first Stress they suffer this scene is 1.";
        }
        o += kara + take + ff + passWho(c).map(x => hAct("pass-" + x.id, "Pass the Injury", x.name + ", uncontrolled, takes it and is Defeated."));
        // the player's call (Core p. 292): when their phone is connected, the hail comes first; when it isn't, say so
        if (local && c.kind === "pc" && !list(local.chars).includes(c.id))
          o = html`<p class="sub hOr">${c.name}'s phone isn't connected, so ask them out loud.</p>` + o;
        else if (local && c.kind === "pc")
          o =
            hAct("ask", "Hail " + rankName(c), o.includes("Evade") ? "Evading or taking the hit is the player's call (Core p. 292)." : "Tells their phone. They can't evade this one.", true) +
            '<p class="k-group-label hOr">Or choose for them, if they answer out loud</p>' +
            o.replace(' pri"', '"');
      } else if (usesThreat(c)) {
        const pay = npcSpend(c, sev, state.threat, !!c.ally),
          // Xirel's Personal Force Field (A&A p. 75): avoid at no Threat by burning the field out
          pff = R.pff && !c.pffOut && !(avoidsOnce(c) && c.avoided) ? hAct("pff", "Evade: burn out the force field", "No Threat. Its Protection from the field is gone.", !(c.ally || pay.ok)) : "";
        if (avoidsOnce(c) && c.avoided) note = " Already avoided once this scene.";
        else if (c.ally)
          o = hAct("avoid", "Evade", (pay.personal ? pay.personal + " Personal Threat" + (pay.link ? ", " + pay.link + " by Interlink Node" : "") + (pay.add ? ", " : "") : "") + (pay.add ? "add " + pay.add + " Threat (an ally)" : "") + ". No Injury.", true);
        else if (pay.ok)
          o = hAct("avoid", "Evade: spend " + sev + " Threat", pay.personal + " Personal, " + (pay.link ? pay.link + " by Interlink Node, " : "") + pay.pool + " from the pool. No Injury.", true);
        else note = pff ? " Not enough Threat: only the force field can stop it." : " Not enough Threat to avoid it.";
        o += pff + take + ff;
      } else o = take + ff;
      // Precautions covers any ally who would suffer an Injury (Core p. 157), not those a hit Defeats outright (p. 291)
      if (!gate && c.kind !== "minor" && !c.squad && !(c.kind === "support" && !c.stressMax)) o += precBtn(c);
      $("#hOut").textContent =
        "Severity " +
        sev +
        (protOf(c, hitStun()) + coverProt()
          ? pierced()
            ? ", Piercing ignores Protection"
            : " after Protection " + (protOf(c, hitStun()) + coverProt())
          : "") +
        "." +
        (gate || !(R.resilient || adaptOn(c)) || !dlg.resil ? "" : " " + (adaptOn(c) ? "Adaptive Shielding" : "Resilient") + ": rolled " + (dlg.resil.real ? "over" : dlg.resil.v + ", over") + " Fitness " + dlg.resil.fitness + ", so the " + (adaptOn(c) ? "attack goes through." : "Injury lands.")) +
        note;
      $("#hHead").innerHTML = html`<span class="hSevN">${String(sev)}<i>Sev</i></span><span class="hSevT"><b>${$("#hType").value}${$("#hName").value.trim() ? ": " + $("#hName").value.trim() : ""}</b></span>`;
      // Help adds the steps; the choices stay
      if (guideOn()) $("#hOut").insertAdjacentHTML("beforeend", guideHit(c));
      $("#hOpts").innerHTML = o;
    }
  );
}
// a Medusan here (Species pp. 80, 81): seeing its form without a protective visor is a Deadly 5 Injury, Debilitating and
// Piercing, Severity 3 for a telepathic species (rules.js medusanGaze). The button fills in the hit; the GM can change it
const medusaHere = c => state.chars.some(x => x !== c && x.sceneId === c.sceneId && !isShip(x) && /^medusan$/i.test(speciesName(x)));
function medusaBtn(c) {
  if (isShip(c) || /^medusan$/i.test(speciesName(c)) || !medusaHere(c)) return "";
  const g = medusanGaze(speciesName(c), c);
  return html`<button type="button" class="btn" data-h="medusa">They saw a Medusan's form: Deadly ${String(g.sev)}, Piercing</button><p class="sub">Unless they wear a protective visor. Debilitating; a telepath takes Severity 3. A Medusan who shows its form on purpose to do harm adds 1 Threat for each creature it affects (Species p. 81).</p>`;
}
// a fall from a known height (A&A p. 17): Deadly, severity half the meters rounded up; it can be avoided. R176
onDlg("h=fall", () => {
  const m = Math.floor(+$("#hFall").value || 0);
  if (!dlg.hitChar || m < 1) return $("#hFall").focus();
  $("#hSev").value = String(fallSev(m));
  $("#hType").value = "Deadly";
  if (!$("#hName").value.trim()) $("#hName").value = "Fall";
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
onDlg("h=medusa", () => {
  const c = dlg.hitChar;
  if (!c) return;
  const g = medusanGaze(speciesName(c), c);
  $("#hSev").value = String(g.sev);
  $("#hType").value = g.type;
  $("#hName").value = "Medusan's form (Debilitating)";
  if ($("#hPierce")) $("#hPierce").checked = g.pierce;
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
});
onDlg("h", b => {
  if (!dlg.hitChar) return;
  const by = ((state.pendingHits || []).find(x => x.id === dlg.phoneHit) || {}).byId;
  if (dlg.phoneHit && !/^(res1|res0|resroll|medusa|fall)$/.test(b.dataset.h)) hitSettled(dlg.phoneHit); // not for a step on the way (Resilient's roll)
  const c = dlg.hitChar,
    sev = hitSev(c),
    type = $("#hType").value,
    a = b.dataset.h,
    next = list(dlg.hitNext);
  if (a === "ask") return askHit(c, {sev, type, name: $("#hName").value.trim()});
  // Resilient (p. 352): the d20 comes before any choice to avoid
  if (/^res/.test(a) && a !== "resok") {
    const f = ((c.attributes || {}).fitness || 0);
    dlg.resil = a === "resroll" ? fitnessRoll(c, d20()) : {v: a === "res1" ? f : f + 1, fitness: f, ok: a === "res1", real: true};
    if ($("#dlgBody").oninput) $("#dlgBody").oninput();
    return;
  }
  applyHit(c, {sev, type, name: $("#hName").value.trim()}, a);
  // the player who landed it hears what it did (not a squad's: its losses show in the scene)
  if (by && a !== "squad") notifyChar(charById(by), c.name + (c.defeated ? " is Defeated." : /^(avoid|defy|half|kara)$/.test(a) ? " avoided your hit." : a === "take" ? " is Injured, and still standing." : " isn't Injured."), true);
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
  $("#dlgTitle").textContent = "Area: " + c.name + " is hit";
  $("#hSev").value = n.sev;
  $("#hType").value = n.type;
  $("#hName").value = n.name;
  if ($("#hPierce")) $("#hPierce").checked = !!n.pierce;
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
}
// Precautions (Core p. 157): once a scene, someone else in the crew prevents an ally's Injury (a ship's Breach: ships.js precShipWho)
const precWho = c => state.chars.filter(x => x !== c && x.sceneId === c.sceneId && !isShip(x) && sideOf(x) === sideOf(c) && !x.defeated && hasTalent(x, "Precautions") && x.precUsed !== c.sceneId);
const precBtn = c => {
  const x = precWho(c)[0];
  return x ? html`<button type="button" class="btn" data-h="prec">Precautions (${x.name}): prevent this Injury</button>` : "";
};
function applyHit(c, h, a) {
  const {sev, type} = h;
  hitAskClear(c);
  if ($("#hChill") && $("#hChill").checked) c.chilled = cur().round; // Chilling (A&A p. 42): play.js turnDone
  if (a === "prec") {
    const x = precWho(c)[0];
    if (x) {
      x.precUsed = c.sceneId;
      addLog(x.name + "'s Precautions: " + c.name + " takes no Injury (Core p. 157).", c.sceneId);
    }
  } else if (a === "avoid" || a === "defy" || a === "half") {
    if (isCrew(c)) {
      // Familiar with Suffering cuts the Stress to 1 once a scene; Intense Defiance takes 1 off for 1 Threat (rules.js)
      const halved = a === "half" && awLeft(c, AW.deco) > 0;
      if (halved) {
        awMark(c, AW.deco, 1);
        addLog(c.name + "'s " + AW.deco + ": Severity " + sev + " is halved to " + Math.ceil(sev / 2) + ", used this mission (Core p. 174).", c.sceneId);
      }
      const st = stressOpts(c, halved ? Math.ceil(sev / 2) : sev, a === "defy");
      if (c.stress + st.n > c.stressMax) compDue(c, "They filled the Stress track to avoid an Injury.");
      c.stress = clamp(c.stress + st.n, 0, c.stressMax);
      if (st.fws) {
        c.fws = c.sceneId;
        addLog(c.name + "'s Familiar with Suffering: the Stress is 1 (Species p. 95).", c.sceneId);
      }
      if (st.defy) {
        state.threat += st.threat;
        addLog(c.name + "'s Intense Defiance: 1 less Stress, 1 Threat added (Species p. 60).", c.sceneId);
      }
    } else {
      // Personal Threat first, then the pool; an ally adds the rest to the pool instead (Core p. 347)
      const pay = npcSpend(c, sev, state.threat, !!c.ally),
        pn = npcPay(c, pay); // Interlink Node, Nalok's rule; The Will of the Prophets (play.js)
      c.avoided = true;
      if (pn) addLog(c.name + " avoids the Injury:" + pn, c.sceneId);
    }
  } else if (a === "take" || a === "ff") {
    const t = a === "ff" ? "Stun" : type;
    if (a === "ff") {
      c.ff = "out";
      addLog(c.name + " sacrificed their forcefield: the Injury becomes Stun and the field burns out (Core p. 245).", c.sceneId);
    }
    c.injuries.push({name: h.name || t + " injury", type: t, sev});
    // Massive (p. 368): Defeated by the third Injury
    if (injuryDefeats(c, c.injuries.filter(j => j.sev).length)) c.defeated = true;
    else addLog(c.name + " is " + (npcRules(c).massive ? "Massive" : "a Swarm") + ": Injury " + c.injuries.filter(j => j.sev).length + " of " + injuriesTaken(c) + ", still standing (" + (npcRules(c).massive ? "Core p. 368" : "A&A p. 16") + ").", c.sceneId);
  } else if (a === "kara") {
    // the Karagite Order of Heroism (Core p. 173): once a mission, and then not for a breach too
    c.karagite = hitMission();
    addLog(c.name + " avoids the Injury for free: the Karagite Order of Heroism, once this mission (Core p. 173).", c.sceneId);
  } else if (a === "pff") {
    // Xirel's Personal Force Field (A&A p. 75): an Avoid that costs no Threat; the field burns out and its Protection goes
    c.pffOut = true;
    c.protection = 0;
    c.avoided = true;
    addLog(c.name + " avoids the Injury by burning out the Personal Force Field: no Threat, and no more Protection from it (A&A p. 75).", c.sceneId);
  } else if (/^pass-/.test(a)) {
    // an uncontrolled supporting character takes a player character's Injury and is Defeated at once (Core p. 145)
    const x = passWho(c).find(y => y.id === a.slice(5));
    if (!x) return;
    x.injuries.push({name: h.name || type + " injury", type, sev, taken: true});
    x.defeated = true;
    addLog(c.name + "'s Injury goes to " + x.name + ", an uncontrolled supporting character, who is Defeated" + (type === "Deadly" ? " and needs medical attention or dies" : "") + " (Core p. 145).", c.sceneId);
  } else if (a === "none" || a === "zero" || a === "inv" || a === "pain" || a === "resok" || a === "jh") {
    const R = npcRules(c);
    let why = a === "zero"
      ? "takes no Injury: its Protection takes the severity to 0 (Allies and Adversaries pp. 37 and 61)"
      : a === "pain"
        ? "is Immune to Pain: the Stun Injury has no effect (Core p. 351)"
        : a === "jh"
          ? "is a Jem'Hadar: Perfect Soldier means no Stun Injuries (Species p. 58)"
          : a === "resok" && adaptOn(c)
            ? "has Adaptive Shielding: rolled " + (dlg.resil ? dlg.resil.v : "") + ", at or under Fitness, so the energy weapon's attack is negated (Species p. 77)"
            : a === "resok"
              ? "is Resilient: rolled " + (dlg.resil ? dlg.resil.v : "") + ", at or under Fitness, so the Injury is not inflicted (Core p. 352)"
              : "can't be Injured (Invulnerable, Core p. 351)";
    if (a === "inv" && R.invulnerable && R.invulnerable.staggered) {
      c.stag = ((state.scenes.find(x => x.id === c.sceneId) || {}).acting === c.id) ? "own" : true;
      why += "; Staggered: it takes no actions on its next turn";
    }
    if (a === "inv" && R.invulnerable && R.invulnerable.wrathful) {
      state.threat += 2;
      why += "; Wrathful: +2 Threat";
    }
    addLog(c.name + " " + why + ".", c.sceneId);
  } else if (a === "squad") {
    const picks = sqPicked(),
      k = picks.length,
      pay = sqHitCost(k - 1, $("#hSqA") && $("#hSqA").checked);
    if (!k || pay > state.momentum) return;
    state.momentum -= pay;
    const who = sqHit(c, picks);
    addLog(c.name + ": " + who.join(", ") + (who.length === 1 ? " is" : " are") + " Defeated" + (pay ? " (" + pay + " Momentum for the extra " + (k === 2 ? "one" : "ones") + ")" : "") + "; " + sqStanding(c) + " standing (Allies and Adversaries p. 11).", c.sceneId);
  } else if (a === "down") {
    c.defeated = true;
    c.injuries.push({name: type === "Deadly" ? "Killed" : "Unconscious", type, sev});
  } else return;
  if (isCrew(c)) notifyHit(c, h, /^(avoid|defy|half|take|ff)$/.test(a) ? a.replace(/defy|half/, "avoid") : "safe");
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
    html`${isCrew(c) ? html`<p class="meta">${KIND[c.kind]}</p>${sheetViewHtml(c, {name: false})}` : html`<p class="meta">${KIND[c.kind]}</p>${statBlockHtml(c)}${c.notes ? html`<h3>Notes</h3><p>${c.notes}</p>` : ""}`}
      <div class="trkBtns"><button class="btn pri" data-s="edit">Edit</button><button class="btn" data-s="copy">Duplicate</button>
      ${isCrew(c) ? "" : html`<button class="btn" data-s="lib">Save to My NPCs</button>`}
      <button class="btn" data-s="remove">${c.kept ? "Take out of the scene" : "Remove from roster"}</button></div>`,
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
    hidden: true,
    sceneId: cur().id,
    attributes: Object.assign({}, n.attributes),
    departments: list(n.special).some(s => /^intensive training\b/i.test((s && s.name) || "")) ? intensiveDepts(n.departments) : Object.assign({}, n.departments), // p. 351
    extraordinary: n.extraordinary || null,
    focuses: list(n.focuses).slice(),
    values: list(n.values).slice(),
    traits: list(n.traits).slice(),
    attacks: list(n.attacks).slice(),
    special: list(n.special).map(x => Object.assign({}, x)),
    escalation_options: list(n.escalation_options).slice(),
    notes: String(n.notes || ""),
    page: n.page || 0
  };
}
// what the NPC's species looks like, with Memory Alpha's pictures (common.js loreHtml): its first species trait
function npcLore(e) {
  const n = e.npc || {},
    sp = typeof speciesNames === "function" ? speciesNames() : new Map(),
    name = list(n.traits).map(t => sp.get(String(t).toLowerCase())).find(Boolean);
  return name ? loreHtml(name, true) : "";
}
function openNpc(e) {
  showDrawer(
    e.title,
    // the add action first, so it is in view without scrolling past the stat block (playtest, 1366x768)
    html`<p class="meta">${e.group}, <strong>${e.cost || ""}</strong></p><div class="addRow">
      <label for="npcCount">How many</label>
      <input id="npcCount" type="number" inputmode="numeric" value="${typeof npcPickCount !== "undefined" && npcPickCount ? npcPickCount : 1}" min="1" max="8">
      <button class="btn pri" data-s="add" data-npc="${e.id}">Add to roster</button></div>${
        squadsOn() && e.npc && e.npc.category === "minor" ? html`<label class="chk"><input type="checkbox" id="npcSquad"> As one squad: the leader rolls, the others assist (two or more)</label>` : ""
      }<p class="sub" id="addMsg" aria-live="polite">
      </p><p>${e.summary}</p>${statBlockHtml(e.npc)}${e.npc && e.npc.notes ? html`<p class="sub">${e.npc.notes}</p>` : ""}${npcLore(e)}`,
    e.page
      ? "Core Rulebook, page " + e.page
      : e.source
        ? e.source
        : e.lib
        ? "My NPC library, saved on this device"
        : e.npc.creature
          ? "Homemade, built with the Core creature rules (pp. 350 to 352)"
          : "Homemade, built with the Core NPC rules (pp. 348 to 350)"
  );
  if (typeof tagEditorHtml === "function") $("#dbody").insertAdjacentHTML("beforeend", tagEditorHtml(e));
  if (e.lib)
    $("#dbody").insertAdjacentHTML(
      "beforeend",
      html`<div class="trkBtns"><button class="btn" data-s="libdel" data-lib="${e.npc.id}">Remove from My NPCs</button></div>
        <p class="sub">To change it, add it to the roster, edit it there, then save it again with the same name.</p>`
    );
}
onDrawer("s", b => {
  const a = b.dataset.s;
  if (a === "add") {
    const e = byId[b.dataset.npc];
    if (!e) return;
    const n = clamp(num("npcCount", 1), 1, 8);
    npcPickCount = 0;
    const have = state.chars.filter(c => c.src === e.npc.id).length,
      made = Array.from({length: n}, (_, i) => fromNpc(e.npc, n > 1 || have ? e.title + " " + (have + i + 1) : e.title));
    // as one squad (Allies and Adversaries p. 11): the first is the leader and holds the others
    if (n > 1 && $("#npcSquad") && $("#npcSquad").checked) {
      const L = made[0];
      L.name = e.title + " squad";
      L.squad = {members: made.slice(1)};
      state.chars.push(L);
      addLog(L.name + ": " + n + " " + e.title + " acting as one squad (Allies and Adversaries p. 11).", L.sceneId);
    } else state.chars.push(...made);
    save();
    renderRoster();
    $("#addMsg").textContent = "Added " + n + " to the roster" + (n > 1 && $("#npcSquad") && $("#npcSquad").checked ? ", as one squad." : ".");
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
      // reinforcements cost the Scale (p. 326), 2 more with Gut Feeling, once for each spend (p. 149)
      gut = !!$("#shipGut") && $("#shipGut").checked,
      sc = (e.ship.scale || 1) + (gut ? 2 : 0);
    const reinf = side === "gm" && $("#shipReinf") && $("#shipReinf").checked;
    if (reinf && state.threat < sc) {
      $("#addMsg").textContent = "Not enough Threat: bringing in " + e.title + " costs " + sc + ", and you have " + state.threat + ".";
      return;
    }
    const ship = fromShip(e.ship, nm || (have ? e.title + " " + (have + 1) : e.title), side);
    state.chars.push(ship);
    if (reinf) {
      state.threat -= sc;
      threatSpent(sc);
      addLog(ship.name + " arrives as reinforcements: " + sc + " Threat spent" + (gut ? " (2 more for Gut Feeling)" : "") + ".", cur().id);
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
      if (c.kept) castOff(c); // a recurring NPC stays on the list (cast.js)
      else state.chars = state.chars.filter(x => x !== c);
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
  // Edit in LCARS rows, like the attack panel (Piper, 12-16): a label cap on the left, then the numbers as joined blocks
  // with a big numeral, the choices as tiles and the words in long wells. The ids stay as they were.
  const row = eRow,
    cell = eNum;
  const g = (keys, src, pre, max) => keys.map(x => cell(pre + x, cap(x), src[x] ?? 0, 0, max));
  const txt = (id, capT, val, ph) => eText(id, capT, val, ph);
  const crew = k === "pc" || k === "support";
  const lim = [
    // the base maximum: what Trauma takes off is added back here (c.tsm; rules.js traumaSync)
    crew ? cell("eStress", "Max Stress", c ? c.stressMax + (c.tsm || 0) : k === "pc" ? stressMaxOf({attributes: A, departments: Dp}, stressTexts(c)) : 0, 0, 20, true) : "",
    // every NPC: a Minor NPC has none unless a special rule gives some (Tough, A&A p. 16)
    !crew ? cell("ePT", "Personal Threat", c ? c.pthreatMax || 0 : ptBase(k, 0), 0, 12, true) : "",
    cell("eProt", "Protection", c ? c.protection : 0, 0, 5, true)
  ];
  openDlg(
    c ? "Edit " + c.name : "Add " + KIND[k].toLowerCase(),
    html`<div class="eRows">${txt("eName", "Name", c ? c.name : "", "")}${row("Attributes", g(ATTR, A, "eA_", 15))}${row("Departments", g(DEPT, Dp, "eD_", 5))}${row("Limits", lim)}
      <p class="eWhy">${
        crew
          ? k === "pc"
            ? "Max Stress follows Fitness (Control for Vulcans) until you type your own. "
            : "Max Stress: 0 with no values; half Fitness, rounded up, with one; with two or more, the same as a main character (Fitness, or Control for a Vulcan, plus what their species and talents add). "
          : ""
      }<span id="eStressWhy"></span><span id="ePTWhy"></span></p>${row(
        "Forcefield",
        html`<select id="eFF" aria-label="Personal forcefield">${[["", "None"], ["on", "Working"], ["out", "Burned out"]].map(([v, t]) => html`<option value="${v}"${(c ? c.ff || "" : "") === v ? " selected" : ""}>${t}</option>`)}</select>`
      )}<p class="eWhy">Personal forcefield: Protection ${String(FORCEFIELD)}; it can be sacrificed to turn an Injury to Stun.</p>${txt("eTr", "Traits", c ? list(c.traits).join(", ") : "", "Human, Starfleet officer, separated by commas")}${txt(
        "eFoc",
        "Focuses",
        c ? list(c.focuses).join(", ") : "",
        "Separated by commas"
      )}${txt("eVal", "Values", c ? list(c.values).join("; ") : "", "Separated by semicolons")}${eArea("eNotes", "Notes", c ? c.notes : "", "Talents, gear, reminders")}</div>`,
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
        hidden: !crew,
        sceneId: cur().id,
        attacks: [],
        special: [],
        page: 0
      };
      t.name = $("#eName").value.trim() || KIND[k];
      t.attributes = Object.fromEntries(ATTR.map(x => [x, num("eA_" + x, 8)]));
      t.departments = Object.fromEntries(DEPT.map(x => [x, num("eD_" + x, 0)]));
      t.stressMax = crew ? Math.max(0, num("eStress", 0)) : 0;
      t.tsm = 0; // the box holds the base maximum; traumaSync below takes the Traumas off again
      t.stress = clamp(t.stress, 0, t.stressMax);
      if (!isFatigued(t)) t.shut = "";
      const pm = !crew ? Math.max(0, num("ePT", 0)) : 0;
      if (!c) t.pthreat = pm;
      t.pthreatMax = pm;
      t.pthreat = clamp(t.pthreat, 0, pm);
      t.protection = Math.max(0, num("eProt", 0));
      t.ff = $("#eFF").value;
      const sp = (id, re) =>
        $("#" + id)
          .value.split(re)
          .map(x => x.trim())
          .filter(Boolean);
      t.traits = sp("eTr", /,/);
      t.focuses = sp("eFoc", /,/);
      const oldVals = list(t.values);
      t.values = sp("eVal", /;/);
      t.challenged = list(t.challenged).filter(v => t.values.includes(v)); // a rewritten value is no longer crossed out
      // a Trauma reworded is still a Trauma (rules.js keepMarks), and its maximum Stress follows (traumaSync)
      t.trauma = keepMarks(oldVals, t.values, t.trauma);
      t.tcross = keepMarks(oldVals, t.values, t.tcross).filter(v => t.trauma.includes(v));
      traumaSync(t, traumaOn());
      if (t.scars) t.scars = list(t.scars).filter(x => t.traits.includes(x.name)); // a scar is one of the traits (play.js)
      t.notes = $("#eNotes").value.trim();
      if (!c) {
        state.chars.push(t);
        openCard = t.id; // a new character opens in In this scene, ready to use (shown once the dialog closes)
        setTimeout(() => showCard(t.id), 0);
      }
      save();
      renderRoster();
    },
    k === "pc" ? ev => formStress(c, ev) : !crew ? ev => formPT(c, k, ev) : null
  );
}
// an NPC's usual Personal Threat: Notable 3, Major 6 plus 1 for each value (Core p. 349), Minor none. A creature is a Notable
// or Major NPC (p. 368), or a Minor one with none (p. 369), whatever its size: the GM types it
const ptBase = (k, values) => (k === "major" ? 6 + (values || 0) : k === "notable" ? 3 : 0);
// the NPC form's Personal Threat follows the usual amount plus what special rules add (rules.js npcRuleThreat: Tough,
// Born to the Darkness, Threatening; A&A pp. 16, 87 and 109) until the GM types a number of their own. A printed stat block
// already includes them (ruling R73), so an NPC whose number doesn't match keeps it.
function formPT(c, k, ev) {
  const el = $("#ePT");
  if (!el) return;
  const rules = npcRuleThreat({kind: k, special: c ? c.special : [], notes: $("#eNotes") ? $("#eNotes").value : ""}),
    want = ptBase(k, ($("#eVal") ? $("#eVal").value : "").split(/;/).filter(x => x.trim()).length) + rules.reduce((n, r) => n + r.n, 0);
  if (!ev) el.dataset.auto = !c || (c.pthreatMax || 0) === want ? "1" : "";
  else if (ev.target === el) el.dataset.auto = el.value === "" || +el.value === want ? "1" : "";
  if (el.dataset.auto) el.value = want;
  const said = rules.map(r => r.name + " +" + r.n + " (A&A p. " + r.page + ")").join(", ");
  $("#ePTWhy").textContent = rules.length
    ? "Personal Threat: " + said + (el.dataset.auto ? ", included." : ". Typed by hand: the rules give " + want + "; a printed stat block already includes them.")
    : k === "creature"
      ? "Personal Threat: 3 for a Notable creature, or 6 plus 1 for each value for a Major one (Core pp. 349 and 368). One that is a Minor NPC has none, whatever its size."
      : k === "minor"
      ? "Personal Threat: none, unless a special rule gives some (Tough +2, A&A p. 16; write it in Notes)."
      : "";
}
// the PC form's maximum Stress follows Fitness (Control for a Vulcan: species ability, Core p. 113) until the GM types a
// number of their own. An existing character whose maximum already matches the rule keeps following it.
function formStress(c, ev) {
  const el = $("#eStress");
  if (!el) return;
  const traits = $("#eTr")
      .value.split(",")
      .map(x => x.trim())
      .filter(Boolean),
    who = {species: c ? c.species : "", traits, special: c ? c.special : [], attributes: {}, departments: {}};
  ATTR.forEach(x => (who.attributes[x] = num("eA_" + x, 8)));
  DEPT.forEach(x => (who.departments[x] = num("eD_" + x, 0)));
  const tx = stressTexts(who),
    want = stressMaxOf(who, tx),
    from = stressAttr(tx);
  if (!ev) el.dataset.auto = !c || c.stressMax + (c.tsm || 0) === want ? "1" : "";
  else if (ev.target === el) el.dataset.auto = el.value === "" || +el.value === want ? "1" : "";
  if (el.dataset.auto) el.value = want;
  $("#eStressWhy").textContent = el.dataset.auto
    ? "Worked out: " +
      cap(from) +
      (want !== who.attributes[from] ? " plus species or talent bonuses" : "") +
      (speciesName(who) ? " (" + speciesName(who) + ")" : "") +
      "."
    : "Typed by hand. The rule gives " + want + " (" + cap(from) + "); clear the box to follow it again.";
  // Trauma (23rd Century Campaign Guide p. 21): 2 less for each, taken off what is saved here
  const tl = c && traumaOn() ? traumaStress(c, true) : 0;
  if (tl) $("#eStressWhy").textContent += " Trauma takes " + tl + " off: " + Math.max(0, +el.value - tl) + " in play.";
}
$("#addChar").onclick = () => {
  openDlg(
    "Add to roster",
    '<label for="aKind">What are you adding?</label><select id="aKind" data-tile-max="12"><option value="pc" data-name="Player character" data-detail="Made here">Player character</option><option value="supwiz" data-name="Supporting" data-detail="Step by step">Supporting character, step by step</option><option value="support" data-name="Supporting" data-detail="Quick form">Supporting character, quick form</option><option value="file" data-name="Player character" data-detail="From a builder file or code">Player character from a builder file or code</option><option value="book" data-name="From the book" data-detail="An NPC or starship">NPC or starship from the rulebook</option><option value="ship" data-name="Starship" data-detail="Your own">Custom starship</option><option value="gen" data-name="Describe an NPC" data-detail="It is written for you">Describe an NPC</option><option value="minor" data-name="Minor NPC" data-detail="Your own">Custom Minor NPC</option><option value="notable" data-name="Notable NPC" data-detail="Your own">Custom Notable NPC</option><option value="major" data-name="Major NPC" data-detail="Your own">Custom Major NPC</option></select>',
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
// a crew member's turn is done (a tap on their turn, or an attack from their phone): their ship's Brace ends with it
function crewActed(c) {
  c.acted = true;
  condsTurnStart(c); // station effects they took last turn end with this one (stations.js)
  state.chars.forEach(x => {
    if (isShip(x) && x.side !== "gm" && x.sceneId === c.sceneId) x.conds = list(x.conds).filter(k => k !== "brace");
  });
}
// a major action taken here (a station action, the ship's weapons, First Aid) ends that character's turn, as an attack does,
// while the scene has opponents in it
const inFight = sc => state.chars.some(x => x.sceneId === sc.id && !x.defeated && !crewSide(x) && (isShip(x) || takesTurns(x)));
function actDone(c) {
  const sc = c && state.scenes.find(x => x.id === c.sceneId);
  if (autoShip(c)) return shipTurnUsed(c, false); // the ship acting by itself
  if (!c || isShip(c) || c.acted || c.defeated || !takesTurns(c) || !sc || !inFight(sc)) return;
  if (isCrew(c)) crewActed(c);
  else c.acted = true;
  turnDone(c);
  renderInit();
}
// the turns are part of the In this scene rows
function renderTurns() {
  renderRoster();
}
// prepared scenes: tabs like any scene while there are one or two; from three on, one "Prepared (N)" menu instead (the
// owner's choice, 2026-12-03), so an adventure's scenes don't fill the bar
const PREP_MENU = 3;
function renderTabs() {
  const preps = state.scenes.map((x, i) => [x, i]).filter(([x, i]) => x.prep && i !== state.active),
    menu = state.scenes.filter(x => x.prep).length >= PREP_MENU;
  $("#sceneTabs").innerHTML = html`${state.scenes.map((x, i) => {
    if (i === state.active || (menu && x.prep)) return "";
    const n = state.chars.filter(c => c.sceneId === x.id).length;
    return html`<button class="tab" data-i="${i}" title="${x.prep ? "Prepared: players see nothing of it until you start it" : "Switch to this scene"}">${sceneLabel(x, i)}${x.prep ? " (prepared)" : ""} <span class="sub">${n}${n === 1 ? " character" : " characters"}${x.prep ? "" : ", round " + x.round}</span></button>`;
  })}${
    menu && preps.length
      ? html`<label class="sr" for="prepPick">Prepared scenes</label><select id="prepPick" class="prepPick" title="Prepared: players see nothing of these until you start one"><option value="">Prepared (${String(preps.length)})</option>${preps.map(
          ([x, i]) => html`<option value="${String(i)}">${sceneLabel(x, i)}</option>`
        )}</select>`
      : ""
  }`;
  $("#sceneActs").innerHTML = html`<button class="btn" id="addScene" title="A second scene running at the same time, such as an away team while others stay on the bridge">Add a scene alongside</button>
    <button class="btn" id="prepScene" title="Set up a later scene: its name, traits, notes and NPCs. Players see nothing of it until you start it">Prepare a scene</button>${
      ADVENTURES.length ? html`<button class="btn" id="advScenes" title="Scenes from a published adventure you own: notes, NPCs, and buttons for its pages">Prepare from an adventure</button>` : ""
    }
    ${state.scenes.length > 1 ? html`<button class="btn" id="delScene" title="Remove this scene; its characters move to the first scene">Remove scene</button>` : ""}`;
}
function switchScene(i) {
  state.active = clamp(i, 0, state.scenes.length - 1);
  tracks = cur().tracks;
  save();
  renderRoster();
  renderScene();
  renderTracks();
}
$("#sceneTabs").addEventListener("change", ev => {
  if (ev.target.id === "prepPick" && ev.target.value !== "") switchScene(+ev.target.value);
});
// the scene tabs, and the scene buttons now in the Scene menu (#sceneActs)
["#sceneTabs", "#sceneActs"].forEach(sel => $(sel).addEventListener("click", ev => {
  const t = ev.target.closest(".tab");
  if (t) return switchScene(+t.dataset.i);
  if (ev.target.closest("#advScenes")) return advDlg();
  if (ev.target.closest("#addScene") || ev.target.closest("#prepScene")) {
    state.scenes.push(Object.assign(newScene(""), ev.target.closest("#prepScene") ? {prep: true} : {}));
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
      if (c.kept || isSup(c)) return castOff(c); // back to the cast lists (cast.js)
      c.sceneId = state.scenes[0].id;
      c.acted = false;
    }
  });
  switchScene(0);
}));
// the party's ship in this scene (or anywhere): its alert colours the frame, its name heads the rail (owner, 12-11)
function frameAlert() {
  const ships = state.chars.filter(c => isShip(c) && c.side !== "gm" && !c.defeated),
    ship = ships.find(c => c.sceneId === cur().id) || ships[0],
    here = ship && ship.sceneId === cur().id,
    al = here && ship.alert && ship.alert !== "none" ? ship.alert : "";
  document.body.dataset.alert = al;
  const seg = $("#frameTop i:nth-child(2)");
  if (seg) seg.textContent = al === "red" ? "RED ALERT" : al === "yellow" ? "YELLOW ALERT" : "";
  const h = $("#rail h1");
  if (h) h.textContent = ship ? ship.name : "STA 2e GM Screen";
  // Battle stations (Red Alert: shields up, weapons armed; Game Toolkit p. 29) and Stand down, for the ship in this scene
  const b = $("#alertBtn");
  if (b) {
    b.hidden = !here;
    b.textContent = al === "red" ? "Stand down" : "Battle stations";
    b.classList.toggle("go", al !== "red");
    b.dataset.ship = here ? ship.id : "";
  }
}
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("#alertBtn");
  if (!b) return;
  const s = charById(b.dataset.ship);
  if (!s) return;
  const red = s.alert === "red";
  // the alert is declared at the start of a fight, before anyone acts (Game Toolkit p. 29); once a turn has been taken,
  // shields and weapons each need Prepare at Tactical (Core p. 305). The owner's ruling of 2026-12-23: the literal reading.
  const sc = cur();
  if (sc.round > 1 || state.chars.some(c => c.sceneId === sc.id && (c.acted || c.turns))) {
    openDlg(
      red ? "Stand down" : "Battle stations",
      html`<p>An alert is set at the start of a fight, before anyone acts (Game Toolkit p. 29). Once turns have been taken, raising or lowering the shields and arming the weapons each take a Prepare minor action at Tactical (Core p. 305).</p><p class="sub">Open ${s.name}'s stations to take it.</p>`,
      "",
      null
    );
    $("#dlgCancel").textContent = "Close";
    return;
  }
  setAlert(s, red ? "none" : "red");
  addLog(s.name + (red ? ": stand down. Shields down, weapons not armed." : ": Red Alert, battle stations. Shields up, weapons armed."), cur().id);
  save();
  renderRoster();
  renderScene();
});
// quick picks for the trait box (council M10): story traits on one character, such as a lost communicator (Core p. 247:
// without it they can't call the ship, and from 2200 it is also their universal translator, R177)
function traitSuggest() {
  const dl = $("#traitSug");
  if (!dl) return;
  const crew = state.chars.filter(c => c.sceneId === cur().id && isCrew(c) && !isShip(c));
  dl.innerHTML = html`${crew.map(c => html`<option value="${c.name}: communicator lost"></option><option value="${c.name}: no translator"></option>`)}`;
}
function renderScene() {
  traitSuggest();
  frameAlert();
  renderTabs();
  renderNotes();
  renderLog();
  if (document.activeElement !== $("#sceneName")) $("#sceneName").value = cur().name || "";
  // an unnamed scene shows the name phones use for it ("Scene 1") until the GM types one
  $("#sceneName").placeholder = sceneLabel(cur(), state.active) + ": name it";
  $("#roundN").textContent = "Round " + cur().round;
  $("#traits").innerHTML = cur()
    .traits.map(
      t =>
        html`<button type="button" class="trait" data-trait="${t.id}" aria-label="${t.name}, Potency ${String(t.potency)}. Tap to change it."><span class="tpot">${String(t.potency)}<i>Pot</i></span><span class="tname">${t.name}</span></button>`
    )
    .join("");
  $("#sceneNote").textContent = cur().note || "";
  renderAdvRow();
  renderTurns();
}
$("#sceneName").addEventListener("input", ev => {
  cur().name = ev.target.value.trim();
  save();
  const t = $('#sceneTabs .tab[data-i="' + state.active + '"]');
  if (t && t.firstChild) t.firstChild.textContent = sceneLabel(cur(), state.active) + " ";
  renderNotes();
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
  const b = ev.target.closest("[data-trait]");
  if (b) traitDlg(b.dataset.trait);
});
["#roster", "#focus"].forEach(sel =>
  $(sel).addEventListener("click", ev => {
    const b = ev.target.closest(".turn");
    if (!b) return;
    const c = state.chars.find(x => x.id === b.dataset.id);
    if (c) {
      if (isShip(c)) {
        const was = c.turns || 0;
        c.turns = (was + 1) % (shipTurns(c) + 1);
        c.acted = c.turns >= shipTurns(c);
        if (c.turns > was) {
          c.conds = list(c.conds).filter(k => k !== "brace");
          condsTurnStart(c);
        }
      } else if (!isCrew(c) && npcRules(c).initiative > 1) {
        // Initiative X (Core p. 351): X turns a round, counted like an NPC ship's
        const x = npcRules(c).initiative,
          was = c.turns || 0;
        c.turns = (was + 1) % (x + 1);
        c.acted = c.turns >= x;
      } else {
        if (c.acted) c.acted = false;
        else if (isCrew(c)) crewActed(c);
        else c.acted = true;
      }
      turnInit(c);
      if (b.closest("#focus") && (c.acted || isShip(c) || c.turns)) focusId = "";
      save();
      renderRoster();
      renderInit();
    }
  })
);
$("#nextRound").onclick = () => {
  const waiting = state.chars.filter(c => c.sceneId === cur().id && !c.defeated && !isShip(c) && !c.acted && takesTurns(c)),
    ships = state.chars.filter(c => c.sceneId === cur().id && isShip(c) && !c.defeated && !c.acted && takesTurns(c) && c.turns);
  if (!waiting.length) return nextRoundGo();
  openDlg(
    "Start round " + (cur().round + 1) + "?",
    html`<p>${waiting.map(c => c.name).join(", ")} ${waiting.length === 1 ? "hasn't" : "haven't"} acted this round. ${ships.map(c => c.name + " has taken " + c.turns + " of its " + shipTurns(c) + " turns. ").join("")}A round ends once everyone has had a turn.</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-nr="go">Start the next round anyway</button></div><p class="cite">Rules: Core p. 277.</p>`
  );
  $("#dlgCancel").textContent = "Not yet";
};
onDlg("nr", () => {
  closeDlg();
  nextRoundGo();
});
function nextRoundGo() {
  cur().init = null;
  cur().keptBy = "";
  cur().turn = cur().acting = "";
  const pn = shipRoundEnd(cur().id);
  state.chars.forEach(c => {
    if (c.sceneId === cur().id) {
      c.acted = false;
      c.turns = 0;
      // Modulate Shields, Attack Pattern, Evasive Action and Defensive Fire last until the next turn of whoever took them
      // (stations.js condsTurnStart); on a players' ship with no one named, until the round turns over
      if (isShip(c) && c.side !== "gm" && c.conds) c.conds = c.conds.filter(k => !TURN_CONDS.includes(k) || (c.condBy || {})[k]);
    }
  });
  cur().round++;
  cur().note = pn;
  // the environment's turn (Core p. 328): a turn of its own within the round's order, so its Threat waits for the GM's
  // button on the initiative bar (play.js envTurnBtn)
  if (clamp(+cur().envT || 0, 0, 3)) cur().envDue = cur().round;
  save();
  renderRoster();
  renderScene();
  renderInit();
  coreAfterRound(); // a reactor that exploded: the ships within Close range (stations.js)
}
// End scene (D6): says what happens before it happens, flags anyone Dying (it doesn't kill them), then asks where the
// story goes: the next scene here, or a new scene with the crew brought over (this one stays as it was left)
$("#newScene").onclick = () => endSceneDlg();
function endSceneDlg() {
  const sc = cur(),
    here = state.chars.filter(c => c.sceneId === sc.id),
    m = state.momentum,
    dying = here.filter(isDying),
    // scenes prepared ahead, to go to next; and, for an adventure's test, how it went (adventures.js)
    preps = state.scenes.filter(x => x.prep),
    test = (advSceneOf(sc) || {}).test ? sc.adv : null;
  dlg.endFrom = sc.id;
  openDlg(
    "End this scene",
    html`<p>When it ends:</p><ul class="endList">
      <li>${m ? html`Momentum drops by 1 (${raw(m)} to ${raw(m - 1)}).` : "Momentum stays at 0."}</li>
      <li>Turns and rounds start again.${here.some(c => holdsPT(c)) ? " NPCs' Personal Threat refills." : ""}</li>
      ${here.some(c => isShip(c)) ? html`<li>Ships' shields come back to full${here.some(c => isShip(c) && c.side !== "gm") ? ", and the crew's ship gets its Reserve Power back" : ""}.</li>` : ""}
      <li>Traits: you choose which to keep.</li></ul>
      <label class="chk"><input type="checkbox" id="endNoRest"${state.threat >= 2 ? "" : " disabled"}> No Time to Rest: spend 2 Threat${state.threat >= 2 ? "" : " (the pool has " + state.threat + ")"}. The next scene follows at once: no Momentum lost, shields and Reserve Power stay as they are, and lingering effects go on.</label>
      ${dying.map(c => html`<p class="alert endDying"><b>${c.name} is Dying.</b> Without medical attention they die when the scene ends.
        ${" "}Treat them first, or end the scene: their card stays marked, and you decide what happened.</p>`)}
      <p>Where does the story go next?</p><div class="endPick k-choice" style="--k-cols:${preps.length ? 3 : 2}">
      <button type="button" class="k-tile" data-end="here"><b>Same place</b><small>Everyone stays. Remove the traits that no longer apply.</small></button>
      <button type="button" class="k-tile" data-end="new"><b>Somewhere new</b><small>Opens a new scene with the crew in it.</small></button>${
        preps.length ? html`<button type="button" class="k-tile" data-end="prep"><b>One you prepared</b><small>Starts it with the crew in it.</small></button>` : ""
      }</div><p>Or stop here:</p><div class="endPick k-choice" style="--k-cols:2"><button type="button" class="k-tile" data-end="session"><b>End the session</b><small>The story carries on next time.</small></button>
      <button type="button" class="k-tile" data-end="mission"><b>End the mission</b><small>Lists what resets, each one optional.</small></button></div>${
        test
          ? html`<fieldset class="endTest"><legend>How did the test go?</legend>${[
              ["pass", "Passed"],
              ["fail", "Failed"],
              ["", "Decide later"]
            ].map(([v, t]) => html`<label class="chk"><input type="radio" name="endTestR" value="${v}"${test.r === v ? " checked" : ""}> ${t}</label>`)}</fieldset>`
          : ""
      }<p class="cite">Rules: Core pp. 185, 261, 292, 308, 319 and 346. No Time to Rest: the Game Toolkit.</p>
      <div id="endPrep" hidden><p>Which one?</p><div class="trkBtns">${preps.map(
        x => html`<button type="button" class="btn" data-end="${"p:" + x.id}">${sceneLabel(x, state.scenes.indexOf(x))}</button>`
      )}</div></div>
      <div id="endNew" hidden><label for="endName">Where are we now?</label><input id="endName" type="text" maxlength="60" placeholder="Engineering, deck 12">
      <div class="trkBtns"><button type="button" class="btn pri" data-end="go">Start the new scene</button></div></div>`
  );
  $("#dlgCancel").textContent = "Not yet";
}
onDlg("end", b => {
  const k = b.dataset.end;
  if (k === "new" || k === "prep") {
    $("#endNew").hidden = k !== "new";
    $("#endPrep").hidden = k !== "prep";
    $("#end" + (k === "new" ? "New" : "Prep")).scrollIntoView({block: "nearest"});
    return k === "new" ? $("#endName").focus() : $("#endPrep button").focus();
  }
  if (k === "go" && !$("#endName").value.trim()) return $("#endName").focus();
  // a test's result, chosen as it ends, goes on the scene being left (it can still be changed in the Adventure row)
  const from = state.scenes.find(x => x.id === dlg.endFrom),
    r = document.querySelector('input[name="endTestR"]:checked');
  if (from && from.adv && r) from.adv.r = r.value;
  const into = k.startsWith("p:") ? state.scenes.find(x => x.id === k.slice(2) && x.prep) : null;
  if (k.startsWith("p:")) {
    if (!into) return;
    addLog("Prepared scene started: " + sceneLabel(into, state.scenes.indexOf(into)) + ".", into.id);
    dlg.noRest = !!($("#endNoRest") && $("#endNoRest").checked && state.threat >= 2);
    endScene("", into);
    return closeDlg();
  }
  dlg.noRest = !!($("#endNoRest") && $("#endNoRest").checked && state.threat >= 2);
  endScene(k === "go" ? $("#endName").value.trim() : "");
  closeDlg();
  if (k === "session") endSessionDlg();
  if (k === "mission") endMissionDlg();
});
// ---- End session: the scene has ended; everyone is told, and the campaign is saved (and can be backed up)
function endSessionDlg() {
  const pcs = state.chars.filter(c => c.kind === "pc");
  pcs.forEach(c => notifyChar(c, "The session is over."));
  addLog("Session ended.", cur().id);
  state.sessionNo = (state.sessionNo || 1) + 1; // a scar's Determination is once a session (play.js traumaDlg)
  // values challenged while Fatigued or Injured are rewritten as Trauma now (23rd Century Campaign Guide p. 21)
  const due = traumaOn() ? pcs.filter(c => list(c.tdue).some(v => list(c.values).includes(v) && !isTrauma(c, v))) : [];
  save();
  openDlg(
    "Session over",
    html`<ul class="endList"><li>${sync.mode === "device" ? "Saved on this device only. Make a backup file in case this browser's data is cleared." : local ? "Saved on the table server and on this device." : "Saved to your account and on this device."}</li>
      <li>Momentum, Threat, Determination and injuries stay as they are until the mission ends.</li>${due.map(
        c => html`<li>${c.name} challenged ${list(c.tdue).map(v => "\u201c" + v + "\u201d").join(", ")} while Fatigued or Injured: rewrite it as a Trauma now. <button type="button" class="btn" data-endx="trauma" data-id="${c.id}">Rewrite as Trauma</button></li>`
      )}</ul>
      <div class="trkBtns"><button type="button" class="btn pri" data-endx="backup">Back up the campaign</button></div>`
  );
  $("#dlgCancel").textContent = "Close"; // the session is already over: there is nothing to cancel
}
// ---- End mission: the book's resets, listed first and each one optional (Core pp. 259, 261, 263, 264)
function endMissionDlg() {
  const pcs = state.chars.filter(c => c.kind === "pc"),
    hurt = state.chars.filter(c => isCrew(c) && !c.dead && (c.injuries || []).length),
    cast = state.chars.filter(c => isSup(c) && !offStage(c) && !c.partnerOf && !noImprove(c)),
    chal = pcs.filter(c => list(c.challenged).length),
    box = (id, on, text) => html`<label class="chk"><input type="checkbox" id="${id}"${on ? " checked" : ""}> ${text}</label>`;
  openDlg(
    "End the mission",
    html`<p>Tick what to do now.</p>
      ${box("emDet", true, html`Determination back to 1 for every player character (each mission starts with 1)`)}
      ${box("emMom", true, html`Momentum to 0 (a mission starts with none); it is ${raw(state.momentum)} now`)}
      ${chal.length ? box("emChal", true, html`Ask players to rewrite their challenged values: ${chal.map(c => c.name).join(", ")}. They stay crossed out until rewritten`) : ""}
      ${pcs.length ? html`${box("emThr", false, html`Set Threat to 2 for each player character present next mission; it is ${raw(state.threat)} now`)}${numStep("emThrN", "Player characters present", pcs.length, 0, 12)}` : ""}
      ${cast.length ? box("emCast", true, html`Supporting characters out of the scenes, back to the Supporting cast list: ${cast.map(c => c.name).join(", ")}`) : ""}
      ${mains().length ? box("emDev", true, html`Personal logs and Reputation, one main character at a time`) : ""}
      ${state.devPending ? html`<p class="alert">Last adventure's personal logs are still waiting in Incoming. Finish them first: stopping this mission's walk part-way would replace them.</p>` : ""}
      ${hurt.length ? html`<p class="alert">Still injured: ${hurt.map(c => c.name).join(", ")}. Decide with the players what treatment happened between missions.</p>` : ""}
      <div class="trkBtns"><button type="button" class="btn pri" data-endx="mission">End the mission</button></div><p class="cite">Rules: Core pp. 166 to 175 and 259 to 264.</p>`
  );
}
onDlg("endx", b => {
  if (b.dataset.endx === "backup") return backupDlg();
  if (b.dataset.endx === "trauma") return charById(b.dataset.id) && traumaDlg(charById(b.dataset.id)); // play.js
  const pcs = state.chars.filter(c => c.kind === "pc"),
    did = [],
    on = id => $("#" + id) && $("#" + id).checked,
    // the challenged values: the personal log offers to rewrite them (develop.js)
    chalCopy = Object.fromEntries(pcs.map(c => [c.id, list(c.challenged).slice()])),
    dev = on("emDev");
  if (on("emDet")) {
    pcs.forEach(c => (c.det = 1));
    did.push("Determination 1 each");
  }
  if (on("emMom")) {
    state.momentum = 0;
    did.push("Momentum 0");
  }
  state.reversalUsed = false; // a new adventure may have its own Reversal (Core p. 328)
  castMissionEnd(on("emCast")); // missions noted, Crew Support full again (cast.js)
  state.missionNo = (state.missionNo || 1) + 1; // once-a-mission benefits (Intense Defiance, the Karagite Order) come back
  state.cites = [];
  state.chars.forEach(c => (c.detUsed = {})); // the awards too (awards.js); once-a-mission and once-an-adventure Determination rules (rules.js detUsed)
  // a challenged Trauma comes back, as it was; its rising Stress cost starts again (23rd Century Campaign Guide p. 21)
  if (pcs.some(c => list(c.tcross).length)) did.push("challenged Traumas restored");
  pcs.forEach(c => {
    c.tcross = [];
    c.tuse = {};
  });
  state.detOffers = [];
  // a challenged value stays crossed out until it is rewritten (Core p. 167): the personal log, Edit my character or the
  // GM's edit clears it, by changing the value
  if (on("emChal")) {
    pcs.filter(c => list(c.challenged).length).forEach(c => notifyChar(c, "The mission is over: rewrite your challenged value. Tap Edit my character to change it. It stays crossed out until you do."));
    did.push("players asked to rewrite challenged values");
  }
  if (on("emThr")) {
    state.threat = startingThreat(num("emThrN", pcs.length));
    did.push("Threat " + state.threat);
  }
  // without the walk, this adventure's value notes and call back end here
  if (!dev)
    pcs.forEach(c => {
      c.vuses = [];
      c.cb = null;
    });
  state.chars.forEach(c => c.pairs && (c.pairs = [])); // The Spice of Life counts each attribute + department afresh each mission (Species p. 67)


  if (!dev) state.missionTitle = ""; // with the walk, develop.js clears it when it ends
  if (!dev) state.labs = []; // science labs count per mission (Core p. 189)
  addLog("Mission ended" + (did.length ? ": " + did.join(", ") : "") + ".", cur().id);
  save();
  pools();
  renderRoster();
  renderScene();
  if (dev) devStart(chalCopy);
  else endSessionDlg();
});
// Close-Knit Crew (Core p. 149) as a scene begins: a reminder when the pool holds fewer Momentum than the holders present
// Threat Awareness (Species p. 63) when the Threat pool holds more than twice the players (the player characters)
function closeKnit(sc) {
  const o = {momentum: state.momentum, threat: state.threat, players: state.chars.filter(x => x.kind === "pc" && !x.practice).length},
    rows = talentMoment(state.chars.filter(x => x.sceneId === sc.id && isCrew(x)), "scene", speciesName, 1, o);
  return (rows.length ? " " + momentLines(rows).join(" ") : "") + startTalents(sc);
}
// Quick Survey, Well-Informed and Studious (Core p. 150) as a scene begins
function startTalents(sc) {
  const lines = momentLines(talentMoment(state.chars.filter(x => x.sceneId === sc.id && isCrew(x)), "start", speciesName, 1));
  return lines.length ? " " + lines.join(" ") : "";
}
// Casualties (23rd Century Campaign Guide p. 18), an optional rule: at the end of starship combat each player character
// rolls a d20 for each breach the crew's ship suffered in the scene, on the Random Casualties table. Real dice: the log says
// what to roll. The scene's breach count starts again either way.
function casualtyReports(sc, here) {
  const ships = here.filter(c => isShip(c) && c.side !== "gm"),
    n = ships.reduce((t, s) => t + (s.sceneBreaches || 0), 0),
    pcs = here.filter(c => c.kind === "pc" && !c.practice);
  ships.forEach(s => (s.sceneBreaches = 0));
  if (!casualtiesOn() || !n || !pcs.length) return;
  const tail = " Name every crew member killed; the GM may ask another player to say something about them. Writing to their next of kin is a positive influence on that officer's next Reputation roll. (23rd Century Campaign Guide p. 18)";
  if (realDice()) {
    addLog("Casualty reports: each player character rolls " + n + "d20 (one per breach) on the Random Casualties table: 1 to 6, 1 injured and 1 killed; 7 to 9, 2 injured; 10 to 12, 1 injured; 13 to 20, none." + tail, sc.id);
    return;
  }
  const lines = pcs.map(c => {
    const r = casualtyReport(Array.from({length: n}, () => d20()));
    return c.name + " (" + r.dice.join(", ") + "): " + (r.injured || r.killed ? [r.injured ? r.injured + " injured" : "", r.killed ? r.killed + " killed" : ""].filter(Boolean).join(", ") : "no casualties");
  });
  addLog("Casualty reports, " + n + (n === 1 ? " breach" : " breaches") + ": " + lines.join("; ") + "." + tail, sc.id);
}
function endScene(newName, into) {
  const sc = cur(),
    // No Time to Rest (Game Toolkit p. 38): 2 Threat, and the scenes run together: no Momentum lost, no shield or Reserve
    // Power reset, lingering effects (ship conditions, Persistent damage, positions, Special Technique) go on. Turns, rounds
    // and Personal Threat reset.
    noRest = !!(typeof dlg === "object" && dlg.noRest && state.threat >= 2),
    had = state.momentum,
    here = state.chars.filter(c => c.sceneId === sc.id),
    ships = here.some(isShip) && !noRest;
  if (typeof dlg === "object") dlg.noRest = false;
  casualtyReports(sc, here);
  if (noRest) state.threat -= 2;
  else state.momentum = Math.max(0, had - 1); // Core p. 261
  // talents from Special Technique last the scene (p. 262); with No Time to Rest they're lingering effects and go on
  // (Game Toolkit p. 38; ruling R147), like positions below
  if (!noRest) state.chars.forEach(c => stExpire(c, sc.id));
  for (const c of here) {
    c.acted = false;
    c.turns = 0;
    c.xMajT = "";
    c.avoided = false;
    if (!noRest) c.allGot = c.precUsed = ""; // once a scene (I'm Giving It All She's Got!, Precautions): the next scene may keep this one's id
    c.pthreat = c.pthreatMax || 0; // p. 346
    if (isShip(c) && !noRest) {
      c.shields = c.shieldsMax; // p. 308
      c.powUsed = false; // an NPC ship's charge (R179)
      if (c.side !== "gm") c.reserve = true; // a ship starts each scene with Reserve Power (pp. 185 and 319)
      c.persist = [];
      c.sysUsed = {};
      c.regainTries = 0; // Regain Power gets harder with each try in a scene (p. 303)
      c.conds = list(c.conds).filter(k => !["mod", "pattern", "weak", "tractor", "evasive", "dfire"].includes(k));
      c.evaLast = null;
      c.evaBy = "";
      if (c.shieldsDown) c.shields = 0; // lowered shields stay lowered: their maximum is 0 (Core p. 305)
      const al = window.STA_SHIP_ALERT || "none"; // the next fight starts with no alert until one is declared (ruling R97; tests may start at Red)
      if (c.alert !== al) setAlert(c, al);
      c.rerouted = []; // Reserve Power is a scene's (p. 185): rerouted power not used by now is gone
      c.secUsed = false; // Secondary Reactors, once a scene (p. 225)
    }
    if (!isShip(c) && !noRest) c.stance = {}; // positions belong to the scene: prone, Reach, Aim and Guard end with it
    // No Time to Rest: Aim was for that turn only, and Guard still ends at the start of their next turn (pp. 288, 289; R147)
    else if (!isShip(c) && c.stance) {
      const {aim, guard, ...st} = c.stance;
      c.stance = guard ? Object.assign(st, {guard: {round: 0}}) : st;
    }
    if (isDying(c)) addLog(c.name + " was Dying when the scene ended (Core p. 292).", sc.id);
  }
  sc.round = 1;
  sc.init = null;
  sc.keptBy = null;
  sc.turn = sc.acting = "";
  state.asks = (state.asks || []).filter(x => x.kind !== "call"); // roll requests belong to the scene that ended
  const what =
    (noRest ? "No Time to Rest (2 Threat, Game Toolkit p. 38): Momentum, shields, Reserve Power, positions and Special Technique talents kept, " : had ? "Momentum reduced by 1, " : "") + "turns reset, Personal Threat refilled" + (ships ? ", ship shields back to full" + (here.some(c => isShip(c) && c.side !== "gm") ? ", Reserve Power back" : "") : "");
  addLog("Scene ended: " + what + ".", sc.id);
  state.guideDone = Object.assign({}, state.guideDone, {ended: true});
  if (newName || into) {
    // somewhere new, or a scene prepared ahead (into): the crew and their ship come over
    const ns = into || newScene(newName.slice(0, 60));
    if (!into) state.scenes.push(ns);
    ns.prep = false;
    for (const c of here)
      if (isCrew(c) || (isShip(c) && c.side !== "gm")) {
        c.sceneId = ns.id;
        // a Special Technique talent kept by No Time to Rest now lasts until this new scene ends
        if (noRest) c.special = list(c.special).map(s => (s && s.scene === sc.id ? Object.assign({}, s, {scene: ns.id}) : s));
      }
    ns.note =
      (into ? "The prepared scene has started. " : "New scene. ") +
      "The crew came over from " +
      sceneLabel(sc, state.scenes.indexOf(sc)) +
      "." +
      closeKnit(ns);
    pools();
    return switchScene(state.scenes.indexOf(ns));
  }
  sc.note = "Next scene: " + what + ". Remove traits that no longer apply." + closeKnit(sc);
  save();
  pools();
  renderRoster();
  renderScene();
}
// ---- a scene prepared ahead: phones see nothing of it (server.js) until it starts. Starting it ends the crew's scene, with
// the usual end-of-scene steps, and brings the crew and their ship over; or it can start alongside, the crew staying put.
// The crew's scene: the live one with the most player characters.
const crewScene = () =>
  state.scenes
    .filter(x => !x.prep)
    .map(x => [x, state.chars.filter(c => c.sceneId === x.id && c.kind === "pc").length])
    .sort((a, b) => b[1] - a[1])
    .map(a => a[0])[0] || null;
function prepBar() {
  let bar = $("#prepBar");
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "prepBar";
    bar.className = "pracBar";
    $("#sceneHead").before(bar);
    bar.addEventListener("click", ev => {
      const b = ev.target.closest("[data-prep]");
      if (b) startPrepared(b.dataset.prep);
    });
  }
  const sc = cur(),
    from = crewScene();
  bar.hidden = !sc.prep;
  $("#newScene").hidden = !!sc.prep; // a prepared scene starts from this bar; it has nothing to end yet
  if (!bar.hidden)
    bar.innerHTML = html`<p>Prepared scene: players see nothing of it, or of anyone in it, until it starts.</p>${
      from ? html`<button type="button" class="btn pri" data-prep="move">End ${sceneLabel(from, state.scenes.indexOf(from))} and bring the crew here</button>` : ""
    }<button type="button" class="btn" data-prep="alongside">Start it alongside</button>`;
}
function startPrepared(how) {
  const into = cur(),
    from = crewScene();
  if (!into.prep) return;
  addLog("Prepared scene started: " + sceneLabel(into, state.scenes.indexOf(into)) + ".", into.id);
  if (how === "move" && from) {
    state.active = state.scenes.indexOf(from);
    tracks = cur().tracks;
    return endScene("", into);
  }
  into.prep = false;
  save();
  renderRoster();
  renderScene();
}
// ---- notes: this scene's (in the Scene view and the Notes view) and the whole campaign's (Notes view)
function renderNotes() {
  const lbl = "Notes for " + sceneLabel(cur(), state.active);
  $("#noteSceneL").textContent = lbl;
  $("#noteSceneL2").textContent = lbl;
  for (const id of ["noteScene", "noteScene2"]) if (document.activeElement !== $("#" + id)) $("#" + id).value = cur().notes || "";
  if (document.activeElement !== $("#noteAll")) $("#noteAll").value = state.notes || "";
  noteFit();
}
// the Scene view's notes fill the room they have; Show all, only when the text runs past it, opens them in full in the
// action panel (notesDlg, board.js), as does the Notes heading (the owner, 12-15)
function noteFit() {
  const t = $("#noteScene2"),
    b = $("#noteMore");
  if (!t || !b) return;
  b.hidden = !(t.scrollHeight > t.clientHeight + 4);
}
$("#noteMore").addEventListener("click", () => notesDlg());
for (const [a, b] of [
  ["noteScene", "noteScene2"],
  ["noteScene2", "noteScene"]
])
  $("#" + a).addEventListener("input", ev => {
    cur().notes = ev.target.value;
    $("#" + b).value = ev.target.value;
    save();
    noteFit();
  });
$("#noteAll").addEventListener("input", ev => {
  state.notes = ev.target.value;
  save();
});
function openNotes(which) {
  if (which !== "all" && +which !== state.active) switchScene(+which);
  setView("notes");
  renderNotes();
  (which === "all" ? $("#noteAll") : $("#noteScene")).focus();
}
