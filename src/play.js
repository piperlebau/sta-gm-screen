// ---- Views, Help, Real dice, Directives, values, keeping the initiative, player spends
// Fresh layout (2026-11-26, approved canvas "GM screen at 1280×670: fresh layout"): one main view at a time, picked on
// the rail: Scene, Rules (NPCs is the Rules view on its NPC section), Notes and Start here. "In this scene" stays on
// the right in every view. The Prep/Play switch is gone. Help is per device. Real dice is shared with the phones: it is
// kept in state.guide, the old Guide flag, so saved campaigns carry over. With it on, rolls are typed in from physical
// dice; a roll screen always keeps its Roll button (decision 3). Help shows the hints and the step-by-step instructions.
let gmHelp = true;
try {
  const h = localStorage.getItem("sta.gmHelp");
  gmHelp = h ? h === "1" : true;
} catch (e) {}
const realDice = () => !!state.guide;
const VIEWS = {scene: "#scene", rules: "#content", notes: "#notesView", start: "#startView"};
$("#main").appendChild($("#side"));
let view = "scene",
  stepsOn = false; // the Rules view's first tab, Step by step (sheets.js), in place of a rules section
function setView(v) {
  const was = view;
  view = VIEWS[v] ? v : "scene";
  document.body.dataset.view = view;
  if (was !== view && typeof renderRoster === "function") (openCard = ""), renderRoster(); // a card pops out only beside other views
  for (const [k, sel] of Object.entries(VIEWS)) $(sel).hidden = k !== view;
  document.body.classList.toggle("rulesOpen", view === "rules");
  if (view === "rules") showSteps(stepsOn);
  if (view === "scene") noteFit(); // measured only while the Scene view shows
  railMark();
}
function showSteps(on) {
  stepsOn = on && !tokens.length;
  $("#stepsView").hidden = !stepsOn;
  $("#cols").hidden = stepsOn;
  if (stepsOn) renderSheets();
  rulesTabs();
}
// the rail shows where you are; the rules sections are tabs along the top of the Rules view
function railMark() {
  document.querySelectorAll("#rail .nav").forEach(b => {
    const s = b.dataset.s,
      npcs = !tokens.length && section === "npcs",
      on =
        s === "__board" ? view === "scene" : s === "__notes" ? view === "notes" : s === "__start" ? view === "start" : s === "npcs" ? view === "rules" && npcs : s === "__rules" ? view === "rules" && !npcs : false;
    b.setAttribute("aria-current", on ? "page" : "false");
  });
}
function rulesTabs() {
  $("#drawerHead").innerHTML =
    !tokens.length && section === "npcs"
      ? ""
      : html`<button type="button" class="btn" role="tab" data-ds="__steps" aria-selected="${String(stepsOn)}">Step by step</button>${SECTIONS.filter(([s]) => s !== "npcs").map(
          ([s, label]) => html`<button type="button" class="btn" role="tab" data-ds="${s}" aria-selected="${String(!stepsOn && !tokens.length && s === section)}">${label}</button>`
        )}`;
}
// older callers open and close the "drawer": that is now the Rules view
{
  const r = render;
  render = function () {
    r();
    sheetSearch();
    if (view === "rules") rulesTabs();
    railMark();
  };
}
function applyMode() {
  document.body.classList.toggle("help", gmHelp);
  document.body.classList.toggle("realdice", realDice());
  document.querySelectorAll("#rail [data-tog]").forEach(b => {
    const on = b.dataset.tog === "help" ? gmHelp : realDice();
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("small").textContent = on ? "On" : "Off";
  });
  renderIncoming();
  renderWalk();
}
$("#drawerHead").addEventListener("click", ev => {
  const b = ev.target.closest("[data-ds]");
  if (!b) return;
  $("#q").value = "";
  tokens = [];
  if (b.dataset.ds === "__steps") {
    render();
    setView("rules");
    return showSteps(true);
  }
  stepsOn = false;
  location.hash = section = b.dataset.ds;
  render();
  setView("rules");
});
{
  const mk = (cls, s, label) => {
    const b = document.createElement("button");
    b.className = "nav " + cls;
    b.dataset.s = s;
    b.textContent = label;
    return b;
  };
  $("#rail .nav").before(mk("boardNav", "__board", "Scene"), mk("rulesNav", "__rules", "Rules"));
  $('#rail .nav[data-s="gm"]').after(mk("notesNav", "__notes", "Notes"));
  const start = mk("startNav", "__start", "Start here");
  start.id = "startBtn";
  start.hidden = true;
  $("#joinBtn").before(start);
  const tog = (k, label, title) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "util railTog";
    b.dataset.tog = k;
    b.title = title;
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = html`${label}<small>Off</small>`;
    return b;
  };
  $("#joinBtn").before(tog("help", "Help", "Hints and step-by-step instructions"), tog("dice", "Real dice", "Everyone rolls physical dice and types them in; phones too"));
  // runs before the rail's own handler: Scene, Rules, Notes and Start here are views, not sections
  $("#rail").addEventListener(
    "click",
    ev => {
      const t = ev.target.closest("[data-tog]");
      if (t) {
        if (t.dataset.tog === "help") {
          gmHelp = !gmHelp;
          try {
            localStorage.setItem("sta.gmHelp", gmHelp ? "1" : "0");
          } catch (e) {}
        } else {
          state.guide = !state.guide;
          addLog(state.guide ? "Real dice on: everyone types in what they roll." : "Real dice off: the screen rolls.", cur().id);
          save();
        }
        return applyMode();
      }
      const b = ev.target.closest(".nav");
      if (!b) return;
      const s = b.dataset.s,
        go = {__board: "scene", __notes: "notes", __start: "start"}[s];
      if (go) {
        ev.stopPropagation();
        return setView(go);
      }
      if (s === "__rules") {
        ev.stopPropagation();
        if (section === "npcs" || tokens.length) {
          if (section === "npcs") location.hash = section = "tasks";
          tokens = [];
          $("#q").value = "";
          render();
        }
        return setView("rules");
      }
      if (secName[s]) {
        stepsOn = false;
        setTimeout(() => setView("rules"), 0);
      }
    },
    true
  );
  // a search opens the Rules view with the results; clearing it (or Escape) goes back to the view it came from
  let searchFrom = "";
  $("#q").addEventListener("input", () => {
    if (tokens.length) {
      stepsOn = false;
      if (view !== "rules") searchFrom = view;
      setView("rules");
    } else if (searchFrom) {
      const v = searchFrom;
      searchFrom = "";
      setView(v);
    }
  });
  // a section picked while the search's results show: that is where the GM goes now, not back
  $("#drawerHead").addEventListener("click", () => (searchFrom = ""), true);
  // capture phase, before the page's own Escape (which closes a drawer or clears the search), so one Escape does one thing
  document.addEventListener(
    "keydown",
    ev => {
      if (ev.key !== "Escape" || $("#dlg").open) return;
      if ($("#detail").classList.contains("open") || $("#pdfPane").classList.contains("open") || $("#q").value) return;
      // an open card folds first: from its name in the list, from inside the card that popped out, or while it is out
      if (openCard && ((document.activeElement && document.activeElement.closest("#roster, #popCard")) || !$("#popCard").hidden)) {
        const id = openCard;
        return showCard(id, false);
      }
      if (view === "rules") setView("scene");
    },
    true
  );
}
// Session clock: time since this session started, and the stardate or campaign year, at the top of the rail. The stardate
// the GM typed, or from 2323 on the one worked out from the campaign year and the date (rules.js stardateOf)
const stardateNow = () => state.stardate || stardateOf((state.campaign || {}).year, (state.sdDate || {}).m, (state.sdDate || {}).d);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function sessionClock() {
  let b = $("#sessClock");
  if (!b) {
    b = document.createElement("button");
    b.type = "button";
    b.id = "sessClock";
    $("#rail h1").after(b);
    b.onclick = () => {
      const y = +(state.campaign || {}).year || 0,
        dt = state.sdDate || {m: 1, d: 1},
        calc = y >= STARDATE_FROM,
        read = () => ({m: +$("#sdM").value, d: num("sdD", 1)});
      openDlg(
        "Session clock and stardate",
        html`${
          calc
            ? html`<div class="two"><span><label for="sdM">Month in ${String(y)}</label><select id="sdM">${MONTHS.map((n, i) => html`<option value="${String(i + 1)}"${dt.m === i + 1 ? " selected" : ""}>${n}</option>`)}</select></span><span>${numStep("sdD", "Day", dt.d, 1, 31)}</span></div>
          <p class="sub">Calculated stardate: <b id="sdCalc">${stardateOf(y, dt.m, dt.d)}</b>. 1000 units are a year (Core p. 16).</p>`
            : ""
        }
          <label for="sdIn">${calc ? "Or type a stardate" : "Stardate (optional)"}</label><input id="sdIn" maxlength="20" placeholder="For example 47634.4" value="${state.stardate || ""}">
          <p class="sub">${calc ? "Leave it empty to use the calculated one." : y ? "Before 2323, type it: there were several formats (Core p. 16)." : "Set the campaign year to calculate it, from 2323 on (Core p. 16)."} Players see it on their phones.</p>
          <label class="chk"><input type="checkbox" id="sdRestart"> Restart the clock: a new session begins</label>`,
        "Save",
        () => {
          state.stardate = $("#sdIn").value.trim().slice(0, 20);
          if (calc) state.sdDate = read();
          if ($("#sdRestart").checked) state.sessionStart = Date.now();
          save();
          sessionClock();
        },
        () => $("#sdCalc") && ($("#sdCalc").textContent = stardateOf(y, read().m, read().d))
      );
    };
  }
  const min = Math.max(0, Math.floor((Date.now() - (state.sessionStart || Date.now())) / 60000)),
    t = Math.floor(min / 60) + ":" + String(min % 60).padStart(2, "0"),
    yr = state.campaign && state.campaign.year;
  const sd = stardateNow();
  b.innerHTML = html`<span>Session</span><b>${t}</b><span>${sd ? "Stardate " + sd : yr ? "Year " + yr : "No year set"}</span>`;
  b.setAttribute("aria-label", "Session time " + t + (sd ? ", stardate " + sd : yr ? ", campaign year " + yr : "") + ". Tap to set the stardate or restart the clock.");
}
if (!state.sessionStart || Date.now() - state.sessionStart > 16 * 3600000) state.sessionStart = Date.now();
sessionClock();
setInterval(sessionClock, 20000);
applyMode();
setView("scene");

// Directives: the whole mission's, shown to players
function renderDirs() {
  const d = state.directives || [];
  $("#dirs").innerHTML = d.length
    ? d
        .map(
          (x, i) => html`<span class="chip">${x} <button class="lnk" data-dir="${i}" aria-label="Remove Directive ${x}">×</button></span>`
        )
        .join(" ")
    : '<span class="sub">None set</span>';
  $("#dirHint").hidden = d.length > 0;
  // on the board, one line under the rolls (the list and the form are in the Scene menu)
  if ($("#dirLine")) {
    $("#dirLine").hidden = !d.length;
    $("#dirLine").innerHTML = html`<b>Directives</b> ${d.join(". ")}`;
  }
}
$("#dirForm").addEventListener("submit", ev => {
  ev.preventDefault();
  const v = $("#dirIn").value.trim().slice(0, 120);
  if (!v) return;
  state.directives = (state.directives || []).concat(v).slice(0, 8);
  $("#dirIn").value = "";
  save();
  renderDirs();
});
$("#dirs").addEventListener("click", ev => {
  const b = ev.target.closest("[data-dir]");
  if (!b) return;
  state.directives.splice(+b.dataset.dir, 1);
  save();
  renderDirs();
});

// Using a value or Directive for Determination
function valueDlg(c) {
  dlg.cbFor = null;
  const det = byId["determination"],
    vals = list(c.values),
    dirs = state.directives || [];
  const any = usableValues(c).length || dirs.length,
    tOn = traumaOn(); // Trauma, an optional rule (23rd Century Campaign Guide p. 21)
  const opt = v =>
    isChallenged(c, v)
      ? html`<option disabled>${v} (${tOn && isTrauma(c, v) ? "Trauma, challenged: back when the mission ends" : "challenged: rewrite it at the end of the mission"})</option>`
      : html`<option value="${v}">${v}${tOn && isTrauma(c, v) ? " (" + traumaTag(c, v, true) + ")" : ""}</option>`;
  // Determination without a value: the Commanding Officer's gift (Core p. 135), Because We Feel Like It (Species p. 109),
  // and a counselling scene with the Ship's Counselor (Core p. 138)
  const others = state.chars.filter(x => x !== c && holdsDet(x)), // the gift may go to anyone who holds Determination (Core p. 135)
    co = hasRole(c, "co", state.coId) && others.length,
    bw = hasSpecial(c, "Because We Feel Like It"),
    couns = state.chars.filter(x => x !== c && hasRole(x, "counselor") && !x.defeated && !detUsed(x, "counsel")),
    chal = list(c.challenged).filter(v => list(c.values).includes(v)),
    cou = couns.length && chal.length,
    extra = co || bw || cou;
  openDlg(
    c.name + ": values",
    html`${
      any
        ? html`<label for="vWhich">Value or Directive</label><select id="vWhich">${vals.map(opt)}${dirs.map(v => html`<option value="Directive: ${v}">Directive: ${v}</option>`)}</select>`
        : html`<p class="alert">${c.name} has no values to use${vals.length ? " until the challenged ones are rewritten" : " yet"}, and there are no Directives. Add them on the sheet or in the scene first.</p>`
    }
      ${any || extra ? html`<label for="vDo">What happens</label>` : ""}<select id="vDo"${any || extra ? "" : " hidden"}>${
        any
          ? html`<option value="spend">It helps: spend 1 Determination for a benefit</option>
      <option value="challenge">Challenge it: act against it, cross it out, gain 1 Determination</option>
      <option value="comply">Comply with it: take a complication, gain 1 Determination</option>`
          : ""
      }${co ? html`<option value="give">Commanding Officer: spend 1 to give another character 1 (no value needed)</option>` : ""}${
        bw
          ? html`<option value="bwspend"${detUsed(c, "bwspend") ? " disabled" : ""}>Because We Feel Like It: spend 1 without a value (once an adventure${detUsed(c, "bwspend") ? ", used" : ""})</option>
          <option value="bwgain"${detUsed(c, "bwgain") ? " disabled" : ""}>Because We Feel Like It: attacked or hindered, gain 1 (once an adventure${detUsed(c, "bwgain") ? ", used" : ""})</option>`
          : ""
      }${cou ? html`<option value="counsel">Counselling scene: rewrite a crossed-out value now and gain 1</option>` : ""}</select>
      ${co ? html`<div id="vGiveW" hidden><label for="vGive">Who gets it (someone they can communicate with)</label><select id="vGive">${others.map(x => html`<option value="${x.id}">${x.name} (${String(x.det || 0)} of 3)</option>`)}</select></div>` : ""}
      ${
        cou
          ? html`<div id="vCouW" hidden>${couns.length > 1 ? html`<label for="vCouBy">The counselor</label><select id="vCouBy">${couns.map(x => html`<option value="${x.id}">${x.name}</option>`)}</select>` : html`<input type="hidden" id="vCouBy" value="${couns[0].id}">`}
          <label for="vCouOld">The crossed-out value</label><select id="vCouOld">${chal.map(v => html`<option>${v}</option>`)}</select>
          <label for="vCouNew">The value, rewritten</label><input id="vCouNew" type="text" maxlength="120"></div>`
          : ""
      }
      <div id="vSpendWrap"><label for="vHow">Benefit</label><select id="vHow">${
        det && det.table ? det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`) : html`<option>Spent</option>`
      }${hasTalent(c, "Spirit of Discovery") ? html`<option value="${SPIRIT}">${SPIRIT}: add 3 Momentum to the group pool (Core p. 152)</option>` : ""}${
        hasSpecial(c, "Overseer") ? html`<option value="${OVERSEER}">${OVERSEER}: their Assist or Direct in combat this turn helps two allies, not one (Species p. 113)</option>` : ""
      }</select>${
        hasTalent(c, "The Ends Justify the Means") && det && det.table
          ? html`<div id="vHow2W" hidden><label for="vHow2">Second benefit (The Ends Justify the Means, a Directive: Core p. 152)</label><select id="vHow2">${det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`)}</select></div>`
          : ""
      }${/quchha/i.test(speciesName(c)) && det && det.table ? html`<label class="chk"><input type="checkbox" id="vAmb"> Superior Ambition: add 3 Threat for a second benefit</label><div id="vAmbW"><label for="vAmb2">Second benefit</label><select id="vAmb2">${det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`)}</select></div>` : ""}${hasTalent(c, "Orb Experience") ? html`<p class="sub">Orb Experience (Core p. 151): once a session, with the value from the vision, two benefits, or 2 Determination instead of 1.</p>` : ""}${
        list(c.awards).includes(COCHRANE) && !detUsed(c, "cochrane") && det && det.table
          ? html`<label class="chk"><input type="checkbox" id="vCoch"> Cochrane Medal of Excellence: a task with the medal's focus, so a second benefit (once a mission, Core p. 173)</label><div id="vCochW" hidden><label for="vCoch2">Second benefit</label><select id="vCoch2">${det.table.rows.map(r => html`<option value="${r[0]}">${r[0]}: ${r[2]}</option>`)}</select></div>`
          : ""
      }<div id="vTalW" hidden><label for="vTal">The talent, for the rest of this scene (they must meet its requirements)</label>
      <input id="vTal" list="vTalL" maxlength="60"><datalist id="vTalL">${DATA.filter(e => e.section === "talents").map(e => html`<option value="${e.title}"></option>`)}</datalist></div></div>
      <div id="vCompWrap"><label for="vComp">The complication (optional: it goes on the scene as a trait)</label>
      <input id="vComp" type="text" maxlength="80">${tOn ? html`<div id="vTPotW" hidden>${field("vTPot", "Potency added to its trait: 1 more Stress back each", 0, 0, 3)}</div>` : ""}</div>
      <label class="chk" id="vFaithW" hidden><input id="vFaith" type="checkbox"> Faith of the Heart: also put 1 Momentum into the pool</label>
      <label class="chk" id="vSokW" hidden><input id="vSok" type="checkbox"> ${SOKATH}: they refer back to an earlier use of this value, so 1 Momentum into the pool</label>
      <p class="hint" id="vHint"></p><div id="vCb"></div>
      <p id="vMsg" class="sub" aria-live="polite">Determination now ${c.det} of 3. Any extra is lost.</p>
      ${any || extra ? html`<div class="trkBtns"><button type="button" class="btn pri" data-val="go">Record it</button></div>` : ""}`,
    null,
    null,
    () => {
      const act = $("#vDo").value,
        dir = $("#vWhich") && $("#vWhich").value.startsWith("Directive: ");
      // the call back (develop.js) follows the chosen value; redrawn only when it changes, so its own choice stays
      const which = $("#vWhich") ? $("#vWhich").value : "";
      if (dlg.cbFor !== which) {
        dlg.cbFor = which;
        $("#vCb").innerHTML = callBackHtml(c, which);
      }
      const free = ["give", "bwspend", "bwgain", "counsel"].includes(act); // no value or Directive involved
      if ($("#vWhich")) $("#vWhich").hidden = $("label[for=vWhich]").hidden = free;
      if ($("#vGiveW")) $("#vGiveW").hidden = act !== "give";
      if ($("#vCouW")) $("#vCouW").hidden = act !== "counsel";
      if ($("#vCochW")) $("#vCochW").hidden = !$("#vCoch").checked;
      $("#vCb").hidden = free;
      $("#vSpendWrap").hidden = act !== "spend" && act !== "bwspend";
      $("#vTalW").hidden = !/special technique/i.test($("#vHow").value); // Special Technique: which talent (p. 262)
      if ($("#vHow2W")) $("#vHow2W").hidden = !dir;
      // Faith of the Heart (Human, Core p. 107): a value, not a Directive, used to gain or spend Determination
      $("#vFaithW").hidden = !faithOf(c) || dir || !$("#vWhich") || free;
      $("#vSokW").hidden = !valueTal(c, SOKATH) || dir || !$("#vWhich") || free;
      $("#vCompWrap").hidden = act !== "comply";
      const tr = tOn && !dir && !free && isTrauma(c, which),
        ts = tr ? traumaSpend(c, which) : null;
      if ($("#vTPotW")) $("#vTPotW").hidden = !(tr && act === "comply");
      // a Trauma's choices say what it does instead (the tiles redraw from the options)
      if (tOn)
        for (const o of $("#vDo").options) {
          if (!o.dataset.plain) o.dataset.plain = o.textContent;
          const t = {spend: "It helps: spend 1 Determination and suffer " + traumaCost(c, which) + " Stress", challenge: "Challenge it: push past it, Stress fills, no Determination", comply: "Comply with it: take a complication, " + (isFatigued(c) ? "gain 1 Determination (no Stress back while Fatigued)" : "2 Stress back, gain 1 Determination")}[o.value];
          o.textContent = tr && t ? t : o.dataset.plain;
        }
      $("#vHint").textContent = tr
        ? {
            spend: ts.ok
              ? "A Trauma: they suffer " + ts.cost + " Stress to spend it, 1 more each time this adventure. When a Trauma and an ordinary value both fit, they must use the Trauma."
              : ts.why,
            challenge: "They push past the Trauma: it is crossed out until the mission ends, not rewritten. Once the task is resolved, their Stress fills to the maximum and they are Fatigued (confirm it in Incoming). They gain no Determination.",
            comply: "They give in: a complication, then " + (isFatigued(c) ? "" : TRAUMA_COMPLY + " Stress back (1 more for each potency added to its trait) and ") + "1 Determination." + (isFatigued(c) ? " No Stress back: they are Fatigued." : "")
          }[act] + " 23rd Century Campaign Guide p. 21."
        : free
        ? {
            give: "The Commanding Officer spends 1, and someone they can communicate with gains 1. Core p. 135.",
            bwspend: "Once an adventure, spend 1 with no value that fits. Species p. 109.",
            bwgain: "Once an adventure, when they are attacked, or someone acts directly to hinder or defy them. Species p. 109.",
            counsel: "Once a mission, the counselor spends a scene with a character who challenged a value this mission. At its end, that character may rewrite the value now and gain 1. A value crossed out in an earlier mission doesn't count. Core p. 138."
          }[act]
        : act === "spend"
          ? "Spend when a value or Directive fits what they are doing. Core p. 262."
          : act === "challenge"
            ? (dir
                ? "They knowingly disobey the Directive and accept what follows."
                : "They act against the value: it is crossed out and can't be used until they rewrite it at the end of the mission.") +
              " They gain the point once the task is done. Core p. 263."
            : "They follow the value or Directive and take a complication that makes the action harder or stops it. Agree with the player how it plays out. Core p. 263.";
      if (!tr && tOn && act === "challenge" && !dir && !free && traumaRisk(c)) $("#vHint").textContent += " They are Fatigued or Injured, so the value becomes a Trauma at the end of the session.";
    }
  );
  $("#dlgCancel").textContent = "Close";
  dlg.valFor = c.id;
}
onDlg("val=go", () => {
  const c = state.chars.find(x => x.id === dlg.valFor);
  if (!c) return;
  const act = $("#vDo").value,
    free = ["give", "bwspend", "bwgain", "counsel"].includes(act),
    which = $("#vWhich") && !free ? $("#vWhich").value : "",
    how = $("#vHow").value,
    dir = which.startsWith("Directive: "),
    m = $("#vMsg");
  if ((act === "spend" || act === "give" || act === "bwspend") && c.det < 1) {
    m.textContent = c.name + " has no Determination to spend.";
    m.className = "alert";
    return;
  }
  if (free) return valFree(c, act, how);
  let text;
  const faith = !$("#vFaithW").hidden && $("#vFaith").checked && !dir,
    sok = !$("#vSokW").hidden && $("#vSok").checked && !dir,
    tr = traumaOn() && !dir && isTrauma(c, which); // a Trauma (23rd Century Campaign Guide p. 21)
  if (tr && act === "spend" && !traumaSpend(c, which).ok) {
    m.textContent = traumaSpend(c, which).why;
    m.className = "alert";
    return;
  }
  if (tr && act !== "spend") return valTrauma(c, which, act, faith);
  if (act === "spend") {
    c.det -= 1;
    const st = /special technique/i.test(how) ? $("#vTal").value.trim() : "",
      got = st && stGrant(c, st, c.sceneId);
    const how2 = dir && $("#vHow2W") ? $("#vHow2").value : ""; // The Ends Justify the Means (p. 152)
    // Superior Ambition (Klingon QuchHa', Species p. 64): add 3 Threat for two benefits
    const amb = $("#vAmb") && $("#vAmb").checked ? $("#vAmb2").value : "";
    if (amb) state.threat += 3;
    // Cochrane Medal of Excellence (Core p. 173): once a mission, on a task with the medal's focus, two benefits
    const coch = $("#vCoch") && $("#vCoch").checked ? $("#vCoch2").value : "";
    if (coch) detUse(c, "cochrane");
    text = c.name + " spent Determination on “" + which + "”: " + how + (how2 ? ", and " + how2 + " (The Ends Justify the Means)" : "") + (amb ? ", and " + amb + " (Superior Ambition: +3 Threat)" : "") + (coch ? ", and " + coch + " (Cochrane Medal of Excellence)" : "") + (got ? ", " + st.slice(0, 60) + " for the rest of the scene" : "") + ". Now " + c.det + " of 3.";
    if (how === SPIRIT) {
      state.momentum = Math.min(6, state.momentum + 3); // Spirit of Discovery (p. 152)
      text += " The pool is now " + state.momentum + ".";
    }
    text += traumaPaid(c, which) + detChanged(c, -1).text;
  } else {
    const risk = act === "challenge" && !dir && traumaOn() && traumaRisk(c), // before the point changes anything
      g = detAdd(c, 1);
    const now = " Determination now " + c.det + " of 3" + (g.lost ? ": they already had 3, so the extra point is lost." : "." + detChanged(c, 1).text);
    if (act === "challenge") {
      if (!dir) c.challenged = [...new Set(list(c.challenged).concat(which))];
      text =
        c.name +
        " challenged “" +
        which +
        "”" +
        (dir ? ", knowingly going against it." : ": it is crossed out until they rewrite it at the end of the mission.") +
        now +
        (risk ? traumaDue(c, which) : "");
    } else {
      const comp = $("#vComp").value.trim().slice(0, 80),
        sc = state.scenes.find(x => x.id === c.sceneId) || cur();
      if (comp) sc.traits.push({id: uid(), name: comp, potency: 1});
      text = c.name + " gave in to “" + which + "” and takes a complication" + (comp ? ": " + comp : "") + "." + now;
    }
  }
  noteValueUse(c, which, act === "spend" ? "+" : act === "comply" ? "-" : "!");
  if (faith) {
    state.momentum = Math.min(6, state.momentum + 1);
    text += " Faith of the Heart: 1 Momentum into the pool, now " + state.momentum + ".";
  }
  if (sok) {
    state.momentum = Math.min(6, state.momentum + 1);
    text += " " + SOKATH + ": they refer back to an earlier use, 1 Momentum into the pool, now " + state.momentum + ".";
  }
  valDone(c, text);
  if (act === "spend" && /inspiration/i.test(how)) pushTo(c, {kind: "reroll"});
});
function valDone(c, text) {
  if (text) {
    addLog(text, c.sceneId);
    notifyChar(c, text);
  }
  save();
  pools(); // Faith of the Heart, Spirit of Discovery, Superior Ambition and the Executive Officer change the pools
  renderRoster();
  renderScene();
  renderIncoming();
  closeDlg();
}
// Determination with no value: the Commanding Officer's gift (Core p. 135), Because We Feel Like It (Species p. 109; nothing
// goes in the personal log), a counselling scene (Core p. 138)
function valFree(c, act, how) {
  let text;
  if (act === "give") {
    const t = charById($("#vGive").value);
    if (!t || t === c) return;
    c.det -= 1;
    text = c.name + ", Commanding Officer, spends 1 Determination (now " + c.det + " of 3) to give " + t.name + " 1 (Core p. 135)." + detChanged(c, -1).text;
    addLog(text, c.sceneId);
    notifyChar(c, text);
    detGain(t, "from " + c.name + ", Commanding Officer");
    return valDone(c, "");
  } else if (act === "bwspend") {
    if (detUsed(c, "bwspend")) return;
    detUse(c, "bwspend");
    c.det -= 1;
    const st = /special technique/i.test(how) ? $("#vTal").value.trim() : "",
      got = st && stGrant(c, st, c.sceneId);
    // the two that give a second benefit aren't tied to a value, so they can be used here too
    const amb = $("#vAmb") && $("#vAmb").checked ? $("#vAmb2").value : "",
      coch = $("#vCoch") && $("#vCoch").checked ? $("#vCoch2").value : "";
    if (amb) state.threat += 3;
    if (coch) detUse(c, "cochrane");
    text = c.name + " spent Determination with no value (Because We Feel Like It, Species p. 109): " + how + (amb ? ", and " + amb + " (Superior Ambition: +3 Threat)" : "") + (coch ? ", and " + coch + " (Cochrane Medal of Excellence)" : "") + (got ? ", " + st.slice(0, 60) + " for the rest of the scene" : "") + ". Now " + c.det + " of 3.";
    if (how === SPIRIT) {
      state.momentum = Math.min(6, state.momentum + 3);
      text += " The pool is now " + state.momentum + ".";
    }
    text += detChanged(c, -1).text;
  } else if (act === "bwgain") {
    if (detUsed(c, "bwgain")) return;
    detUse(c, "bwgain");
    detGain(c, "Because We Feel Like It: attacked or hindered, Species p. 109");
    return valDone(c, "");
  } else if (act === "counsel") {
    const by = charById($("#vCouBy").value),
      from = $("#vCouOld").value,
      to = $("#vCouNew").value.trim().slice(0, 120),
      i = list(c.values).indexOf(from);
    if (!to) return $("#vCouNew").focus();
    if (!by || i < 0) return;
    detUse(by, "counsel");
    c.values[i] = to;
    c.challenged = list(c.challenged).filter(v => v !== from && list(c.values).includes(v));
    text = c.name + " rewrites “" + from + "” as “" + to + "” after a counselling scene with " + by.name + " (Ship's Counselor, once a mission, Core p. 138).";
    addLog(text, c.sceneId);
    detGain(c, "the counselling scene");
    return valDone(c, "");
  }
  valDone(c, text);
  if (/inspiration/i.test(how) && act === "bwspend") pushTo(c, {kind: "reroll"});
}

// ---- Trauma and scars (23rd Century Campaign Guide pp. 20 and 21): an optional rule, switched on in Campaign settings
// (ruling R125). The maths is in rules.js (traumaSpend, traumaComply, traumaSync, scarDetOk).
// Determination drawn from a Trauma: they suffer the Stress and the use is counted. Callers check traumaSpend first.
// Returns a sentence with a leading space, or "".
function traumaPaid(c, v) {
  if (!traumaOn() || !isTrauma(c, v)) return "";
  const r = traumaSpend(c, v);
  if (!r.ok) return " " + r.why;
  c.stress = r.stress;
  if (r.fws) c.fws = c.sceneId; // Familiar with Suffering, used for this scene
  c.tuse = Object.assign({}, c.tuse, {[v]: (parseInt((c.tuse || {})[v], 10) || 0) + 1});
  const sc = state.scenes.find(x => x.id === c.sceneId) || cur();
  if (r.comp) sc.note = c.name + " filled the Stress track drawing on a Trauma: give them a complication.";
  return (
    " The Trauma costs " + r.cost + " Stress" + (r.fws ? " (Familiar with Suffering)" : "") + ": now " + c.stress + " of " + c.stressMax +
    (isFatigued(c) ? ", Fatigued" : "") + (r.comp ? ", the track is full and a complication follows" : "") +
    ". Next time this adventure, " + traumaCost(c, v) + " (23rd Century Campaign Guide p. 21)."
  );
}
// a value challenged while Fatigued or Injured: it is rewritten as a Trauma when the session ends (End the session asks)
function traumaDue(c, v) {
  c.tdue = [...new Set(list(c.tdue).concat(v))];
  return " They were Fatigued or Injured, so \u201c" + v + "\u201d becomes a Trauma at the end of the session (23rd Century Campaign Guide p. 21).";
}
// a Trauma challenged or complied with, from the GM's value dialog (o.comp, o.extra: the complication and its added
// potency) or a phone (o.phone: the complication waits in Incoming). Returns the lastSpend fields for a phone's Undo.
function traumaAct(c, v, act, o) {
  o = o || {};
  const before = {det: c.det, stress: {[c.id]: c.stress}};
  let text, offer, inbox;
  if (act === "challenge") {
    c.tcross = [...new Set(list(c.tcross).concat(v))];
    offer = uid();
    state.detOffers = list(state.detOffers)
      .concat({id: offer, k: "tchal", charId: c.id, v})
      .slice(-8);
    text = c.name + " challenges the Trauma \u201c" + v + "\u201d: crossed out until the mission ends. Once the task is resolved, their Stress fills to the maximum and they are Fatigued (Incoming asks; 23rd Century Campaign Guide p. 21).";
  } else {
    const extra = o.phone ? 0 : clamp(parseInt(o.extra, 10) || 0, 0, 9),
      comp = String(o.comp || "").trim().slice(0, 80),
      sc = state.scenes.find(x => x.id === c.sceneId) || cur();
    if (comp) sc.traits.push({id: uid(), name: comp, potency: 1 + extra});
    const tired = isFatigued(c),
      back = recoverStress(c, traumaComply(comp ? extra : 0, tired)),
      g = detAdd(c, 1),
      r = g.lost ? {text: "", stress: {}} : detChanged(c, 1);
    Object.assign(before.stress, Object.fromEntries(Object.entries(r.stress || {}).filter(([id]) => id !== c.id)));
    if (o.phone) {
      inbox = uid();
      state.inbox = (state.inbox || [])
        .concat({id: inbox, charId: c.id, tired, title: c.name + ": complies with a Trauma", text: "\u201c" + v + "\u201d gets in their way: agree with the player how it plays out, or add it as a trait." + (tired ? "" : " Each potency added to the trait gives 1 more Stress back."), comps: 1, trauma: true})
        .slice(-8);
    }
    text =
      c.name + " gives in to the Trauma \u201c" + v + "\u201d and takes a complication" + (comp ? ": " + comp + (extra ? ", Potency " + (1 + extra) : "") : "") +
      ". " + (tired ? "No Stress back while Fatigued" : back + " Stress back, now " + c.stress + " of " + c.stressMax) + ". Determination " + c.det + " of 3" +
      (g.lost ? ": they already had 3, so the extra point is lost." : "." + r.text) + " (23rd Century Campaign Guide p. 21)";
  }
  const vuse = noteValueUse(c, v, act === "comply" ? "-" : "!"); // a Trauma counts as a value for advancement (p. 21)
  return {text, offer, inbox, vuse, before};
}
function valTrauma(c, v, act, faith) {
  const r = traumaAct(c, v, act, {comp: $("#vComp").value, extra: $("#vTPot") ? $("#vTPot").value : 0});
  let text = r.text;
  // Faith of the Heart (Core p. 107): a value used to gain Determination; challenging a Trauma gains none
  if (faith && act === "comply") {
    state.momentum = Math.min(6, state.momentum + 1);
    text += " Faith of the Heart: 1 Momentum into the pool, now " + state.momentum + ".";
  }
  valDone(c, text);
}
// the GM's Trauma and scars dialog, from a player character's card while the switch is on
// ---- Fatigue and Values (23rd Century Campaign Guide p. 19; R148, R149), an optional rule: a value tied to an attribute
function fvShut(c) {
  if (!fvDue(c, fvOn())) return;
  c.fvPaid = true;
  detGain(c, "Fatigue and Values: \u201c" + c.fvTie.value + "\u201d is tied to " + cap(c.fvTie.attr) + ", which Fatigue shut down; 23rd Century Campaign Guide p. 19");
}
function fvTieDlg(c) {
  const t = c.fvTie || {},
    vals = list(c.values);
  dlg.fvFor = c.id;
  openDlg(
    c.name + ": Fatigue and Values",
    html`<p>Tie one value to one attribute. When Fatigue shuts that attribute down, ${c.name} gains 1 Determination.</p>${
      vals.length
        ? html`<label for="fvVal">Value</label><select id="fvVal"><option value="">Not tied</option>${vals.map(v => html`<option${v === t.value ? " selected" : ""}>${v}</option>`)}</select>
          ${pickGrid("fvAttr", ATTR, "Attribute")}`
        : html`<p class="sub">No values yet.</p>`
    }<p class="cite">Rules: 23rd Century Campaign Guide p. 19.</p>`,
    "Save",
    () => {
      const x = charById(dlg.fvFor);
      if (!x) return;
      const v = $("#fvVal") ? $("#fvVal").value : "",
        at = $("#fvAttr") ? $("#fvAttr").value : "";
      x.fvTie = v && ATTR.includes(at) ? {value: v, attr: at} : null;
      addLog(x.name + (x.fvTie ? ": \u201c" + v + "\u201d is tied to " + cap(at) + " (Fatigue and Values)." : ": no value tied (Fatigue and Values)."), x.sceneId);
      save();
      renderRoster();
      closeDlg();
    }
  );
  if ($("#fvAttr")) {
    $("#fvAttr").value = t.attr || "";
    pickSync("fvAttr", Object.fromEntries(ATTR.map(k => [k, (c.attributes || {})[k] ?? 0])));
  }
}
function traumaDlg(c) {
  dlg.trFor = c.id;
  const ts = traumasOf(c),
    plain = list(c.values).filter(v => !isTrauma(c, v)),
    due = list(c.tdue).filter(v => plain.includes(v)),
    pick = due.concat(plain.filter(v => !due.includes(v))),
    scars = scarsOf(c),
    kinds = id => html`<label for="${id}">Kind of scar</label><select id="${id}">${SCAR_KINDS.map(k => html`<option value="${k}">${cap(k)}</option>`)}</select>`,
    sess = state.sessionNo || 1;
  openDlg(
    c.name + ": Trauma and scars",
    html`<p>${ts.length ? html`Maximum Stress ${String(c.stressMax)}: ${String(c.tsm || 0)} less for ${ts.length === 1 ? "one Trauma" : ts.length + " Traumas"}.` : "No Traumas yet."}</p>
      ${ts.length ? html`<ul class="endList">${ts.map(v => html`<li>\u201c${v}\u201d${isChallenged(c, v) ? html`: challenged, crossed out until the mission ends` : html`: drawing on it costs ${String(traumaCost(c, v))} Stress next`}</li>`)}</ul>` : ""}
      ${traumaRetire(c) ? html`<p class="alert">Every value is now a Trauma: the character should retire (discharged, early retirement, gone AWOL).</p>` : ""}
      ${
        pick.length
          ? html`<h3>Mark a value as Trauma</h3>${due.length ? html`<p class="sub">Challenged while Fatigued or Injured: ${due.map(v => "\u201c" + v + "\u201d").join(", ")}.</p>` : ""}
          <label for="trOld">The value</label><select id="trOld">${pick.map(v => html`<option value="${v}">${v}</option>`)}</select>
          <label for="trNew">Rewritten to show the trauma</label><input id="trNew" type="text" maxlength="120" value="${pick[0]}">
          <div class="trkBtns"><button type="button" class="btn pri" data-tr="mark">Mark as Trauma</button></div>
          <p class="hint">At the end of a session: after challenging a value while Fatigued or Injured, losing someone a value is about, or being betrayed by (or bringing disaster on) an institution a value believes in. A player may also start with one.</p>`
          : ""
      }
      ${
        ts.length
          ? html`<h3>Overcome a Trauma</h3><p class="sub">A character arc that called back to it, challenging it each time: it becomes an ordinary value, and they gain a scar.</p>
          <label for="trArc">The Trauma</label><select id="trArc">${ts.map(v => html`<option value="${v}">${v}</option>`)}</select>
          <label for="trArcNew">The ordinary value</label><input id="trArcNew" type="text" maxlength="120">
          <label for="trArcScar">The scar it leaves</label><input id="trArcScar" type="text" maxlength="60">${kinds("trArcKind")}
          <div class="trkBtns"><button type="button" class="btn" data-tr="arc">Replace it and add the scar</button></div>`
          : ""
      }
      <h3>Scars</h3>${
        scars.length
          ? html`<ul class="endList">${scars.map((x, i) => html`<li>${x.name} (${x.kind}) <button type="button" class="btn" data-tr="unscar" data-i="${String(i)}" aria-label="Remove the scar ${x.name}">Remove</button></li>`)}</ul>
          ${scarDetOk(c, sess) ? html`<div class="trkBtns"><button type="button" class="btn" data-tr="scardet">A scar made a task harder: gain 1 Determination</button></div>` : html`<p class="sub">A scar has given Determination this session.</p>`}`
          : html`<p class="sub">None.</p>`
      }
      <label for="trScar">A new scar (a lasting trait)</label><input id="trScar" type="text" maxlength="60">${kinds("trScarKind")}
      <div class="trkBtns"><button type="button" class="btn" data-tr="scar">Add the scar</button></div>
      <p class="hint">Scars come from overcoming a Trauma, a complication as an Injury is removed, Reprimands spent on status (always reputational), or anything harrowing you choose. The first time in a session one makes a task harder or impossible, 1 Determination.</p>
      <p id="trMsg" class="sub" aria-live="polite"></p><p class="cite">Rules: 23rd Century Campaign Guide pp. 20 and 21.</p>`,
    null,
    null,
    () => {
      // picking another value starts its rewrite from its words
      if ($("#trOld") && $("#trOld").value !== dlg.trLast) $("#trNew").value = dlg.trLast = $("#trOld").value;
    }
  );
  dlg.trLast = $("#trOld") ? $("#trOld").value : "";
  $("#dlgCancel").textContent = "Close";
}
// a scar is one of the character's traits, marked in c.scars
function scarAdd(c, name, kind) {
  const n = String(name || "").trim().slice(0, 60);
  if (!n) return false;
  if (!list(c.traits).includes(n)) c.traits = list(c.traits).concat(n);
  c.scars = scarsOf(c)
    .filter(x => x.name !== n)
    .concat({name: n, kind: SCAR_KINDS.includes(kind) ? kind : "physical"});
  return true;
}
onDlg("tr", b => {
  const c = charById(dlg.trFor),
    a = b.dataset.tr,
    m = $("#trMsg"),
    say = t => {
      m.textContent = t;
      m.className = "alert";
    };
  if (!c) return;
  let text = "";
  if (a === "mark") {
    const from = $("#trOld").value,
      to = $("#trNew").value.trim().slice(0, 120) || from,
      i = list(c.values).indexOf(from);
    if (i < 0) return;
    if (to !== from && list(c.values).includes(to)) return say("They already have that value.");
    c.values[i] = to;
    c.challenged = list(c.challenged).filter(v => v !== from); // rewritten, so no longer crossed out
    c.tdue = list(c.tdue).filter(v => v !== from);
    c.trauma = [...new Set(list(c.trauma).concat(to))];
    traumaSync(c, true);
    text = c.name + (to === from ? ": \u201c" + to + "\u201d" : " rewrites \u201c" + from + "\u201d as \u201c" + to + "\u201d") + " and marks it as Trauma: maximum Stress " + c.stressMax + " (23rd Century Campaign Guide p. 21)." + (traumaRetire(c) ? " Every value is now a Trauma: the character should retire." : "");
  } else if (a === "arc") {
    const from = $("#trArc").value,
      to = $("#trArcNew").value.trim().slice(0, 120),
      scar = $("#trArcScar").value.trim(),
      i = list(c.values).indexOf(from);
    if (!to) return say("Write the ordinary value first.");
    if (!scar) return say("Name the scar it leaves.");
    if (i < 0) return;
    c.values[i] = to;
    c.trauma = list(c.trauma).filter(v => v !== from);
    c.tcross = list(c.tcross).filter(v => v !== from);
    traumaSync(c, true);
    scarAdd(c, scar, $("#trArcKind").value);
    text = c.name + " overcomes the Trauma \u201c" + from + "\u201d: it becomes \u201c" + to + "\u201d, and leaves the scar " + scar.slice(0, 60) + ". Maximum Stress " + c.stressMax + " (23rd Century Campaign Guide pp. 20 and 21).";
  } else if (a === "scar") {
    const n = $("#trScar").value.trim();
    if (!scarAdd(c, n, $("#trScarKind").value)) return say("Name the scar first.");
    text = c.name + " gains a scar: " + n.slice(0, 60) + " (" + $("#trScarKind").value + ", a lasting trait; 23rd Century Campaign Guide p. 20).";
  } else if (a === "unscar") {
    const x = scarsOf(c)[+b.dataset.i];
    if (!x) return;
    c.scars = scarsOf(c).filter(y => y !== x);
    c.traits = list(c.traits).filter(t => t !== x.name);
    text = c.name + "'s scar " + x.name + " is removed.";
  } else if (a === "scardet") {
    if (!scarDetOk(c, state.sessionNo || 1)) return;
    c.scarSess = state.sessionNo || 1;
    text = detGain(c, "a scar made a task harder, the first time this session, 23rd Century Campaign Guide p. 20");
    save();
    pools();
    renderRoster();
    return traumaDlg(c);
  }
  if (text) {
    addLog(text, c.sceneId);
    notifyChar(c, text);
  }
  save();
  renderRoster();
  renderScene();
  traumaDlg(c);
});

// Faith of the Heart: the Human species ability (Core p. 107)
const SPIRIT = "Spirit of Discovery"; // a Determination benefit only its holders have (Core p. 152)
const OVERSEER = "Overseer"; // the Vorta talent's benefit (Species p. 113): normal requirements apply, so a value is needed
const COCHRANE = "Cochrane Medal of Excellence"; // rules.js AWARDS
// ---- awards on the GM screen (awards.js says what can be offered)
// the Citation for Conspicuous Gallantry (Core p. 174): a d20 at or under Daring takes 1 Threat back out of the pool
function citeRoll(c, v) {
  if (!awLeft(c, AW.cite)) return;
  const dar = (c.attributes || {}).daring || 0,
    ok = v <= dar,
    was = state.threat;
  awMark(c, AW.cite, 1);
  state.cites = list(state.cites).filter(x => x.by !== c.id);
  if (ok) state.threat = Math.max(0, state.threat - 1);
  addLog(c.name + "'s " + AW.cite + ": rolled " + v + " against Daring " + dar + ". " + (ok ? (was ? "1 Threat is taken out." : "There is no Threat to take out.") : "No Threat is taken out.") + " Used this mission (Core p. 174).", c.sceneId);
  save();
  pools();
  renderRoster();
  renderIncoming();
}
// an Immediate spend outside a roll was paid with Threat: the holder may roll (Incoming)
function citeDue(c) {
  if (!awLeft(c, AW.cite) || list(state.cites).some(x => x.by === c.id)) return;
  state.cites = list(state.cites).concat({id: uid(), by: c.id});
}
function citeItems() { // a function, so Incoming can draw before this file has run
  return list(state.cites)
    .map(x => {
      const c = charById(x.by);
      return c && awLeft(c, AW.cite)
        ? {type: "Award", title: c.name + ": " + AW.cite, text: "They paid for an Immediate spend by adding Threat. Once a mission, they can roll 1d20: Daring (" + ((c.attributes || {}).daring || 0) + ") or less takes 1 Threat out.", btns: [["Roll 1d20", "cite", "go", x.id, 1], ["Not now", "cite", "no", x.id]]}
        : null;
    })
    .filter(Boolean);
}
function citeAct(id, how) {
  const x = list(state.cites).find(y => y.id === id);
  if (!x) return;
  if (how === "go") return citeRoll(charById(x.by), d20());
  state.cites = state.cites.filter(y => y !== x);
  save();
  renderIncoming();
}
// a phone used an award: k "use", "back" (the re-roll failed after all), "cite" (v: the d20), "pike" (by: the leader), "mark" (from the sheet, d 1 or -1)
function playerAward(a, c) {
  const n = String(a.n || ""),
    who = a.k === "pike" ? charById(String(a.by || "")) : c;
  if (!c || !who || !AWARDS.some(x => x.n === n)) return;
  if (a.k === "cite") return citeRoll(c, clamp(parseInt(a.v, 10) || 20, 1, 20));
  if (a.k === "back" || (a.k === "mark" && +a.d < 0)) awMark(who, n, -1);
  else {
    if (!awLeft(who, n)) return;
    awMark(who, n, 1);
    // bonus Momentum on a ship's shot from a station: the hit's own (shipfire.js)
    const p = a.sid && (state.shots || {})[a.sid];
    if (p && p.shot && p.shot.charId === c.id && (n === AW.legion || n === AW.honor)) p.shot.aw = (p.shot.aw || 0) + 2;
    addLog(who.name + ": " + n + ", used this mission.", who.sceneId);
  }
  save();
  renderRoster();
}
// the sheet's own buttons (sheetview.js): mark an award used, or not used after all
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("[data-awt]"),
    c = b && charById(b.dataset.cid);
  if (!c) return;
  awardTap(c, b.dataset.n, b.dataset.awt);
  if ($("#dbody").contains(b)) openSheet(c);
});
function awardTap(c, n, k) {
  if (k === "cite") citeRoll(c, d20());
  else {
    awMark(c, n, k === "back" ? -1 : 1);
    addLog(c.name + ": " + n + (k === "back" ? " is not used after all." : ", used this mission."), c.sceneId);
  }
  save();
  renderRoster();
  renderScene();
}
// the "value" moment's talents (talentfx.js TALENT_MOMENTS): Faith of the Heart, and the Tamarian Sokath, His Eyes Uncovered
// (Species p. 36: referring back to an earlier use of one of their values adds 1 Momentum)
const valueTal = (c, n) => !!c && c.kind === "pc" && talentMoment([c], "value", speciesName, 1).some(r => r.n === n);
const faithOf = c => valueTal(c, "Faith of the Heart");
const SOKATH = "Sokath, His Eyes Uncovered";
// Keeping the initiative (Core p. 260 Momentum table: 2, Immediate; not again until an opponent has acted)
// an ally NPC is on the players' side (A&A p. 19; ruling R14)
const sideOf = c => ((isShip(c) ? c.side !== "gm" : crewSide(c)) ? "crew" : "gm");
// whose turn it is: "crew", "gm" or "" (anyone). A campaign saved before 12-16 has only the offer: the other side's.
const turnOf = sc => (sc.turn != null ? sc.turn : sc.init && sc.init.side ? (sc.init.side === "crew" ? "gm" : "crew") : "");
// who can still take a turn: not an uncontrolled character (rules.js noTurn). Players' ships don't take turns (their crew do), unless one acts by itself (rules.js autoShip); NPC ships take as many as their Scale (pp. 296 and 348; p. 298 lets the GM take fewer for very large ships)
const takesTurns = x => !(isShip(x) && x.side !== "gm" && !autoShip(x)) && !noTurn(x) && !(x.kind === "pc" && state.chars.some(s => s.playedBy === x.id && s.sceneId === x.sceneId)); // nor a main character whose player is playing someone else here (Core p. 144)
const left = (sc, side) => state.chars.some(x => x.sceneId === sc.id && !x.defeated && !x.acted && takesTurns(x) && sideOf(x) === side);
function turnDone(c) {
  // a revived character's Stun Injury goes at the end of their next turn (Core p. 292)
  if (!c.defeated && list(c.injuries).some(j => j.fade)) c.injuries = c.injuries.filter(j => !j.fade);
  if (!isShip(c)) {
    condsTurnStart(c); // station effects they took last turn end with this one (stations.js)
    stanceTurn(c, true); // Aim ends with the turn; Guard by the start of their next one (positions.js)
  }
  const sc = state.scenes.find(x => x.id === c.sceneId) || cur(),
    side = sideOf(c),
    other = side === "crew" ? "gm" : "crew";
  if (sc.keptBy && sc.keptBy !== side) sc.keptBy = "";
  // Strafing Run's re-roll lasts for the one turn after the free Keep the Initiative (talentfx.js)
  sc.strafeRe = null;
  // init: the offer to keep the initiative, while both sides still have someone to act. turn: whose turn it is now, the
  // other side's, or this side's again when the other side has no one left; "" when the round is over (Core p. 277)
  // Slowing (Core p. 227): no one aboard a ship hit by it this round can keep the initiative. The ship itself; the crew when
  // their own ship was hit (not an allied one); other characters when every ship of their side here was, as the app doesn't
  // know which one they're aboard
  const own = state.chars.filter(x => x.sceneId === sc.id && isShip(x) && sideOf(x) === side && !x.ally),
    slowed = (isShip(c) ? c.slowed === sc.round : side === "crew" ? own.some(x => x.slowed === sc.round) : own.length > 0 && own.every(x => x.slowed === sc.round)) || c.chilled === sc.round; // and Chilling (A&A p. 42)
  sc.init = !slowed && left(sc, other) && left(sc, side) ? {side, by: c.name, id: c.id} : null;
  sc.turn = left(sc, other) ? other : left(sc, side) ? side : "";
  sc.acting = "";
}
// Strafing Run (Core p. 159): the helm flew Attack Pattern this turn, so keeping the initiative after it costs nothing
const strafeFree = sc => !!(sc.init && sc.strafe && sc.strafe.by === sc.init.id && sc.strafe.round === sc.round);
// talents for who goes first and for each new round (talentfx.js TALENT_MOMENTS), shown until the round's first turn
function roundStartLines(sc) {
  const here = state.chars.filter(x => x.sceneId === sc.id && !x.defeated),
    crew = here.filter(isCrew),
    foes = here.some(x => !crewSide(x) && takesTurns(x));
  const env = [];
  // Survivor of X (Core p. 216): Ready for Battle, so an enemy ship going first in the first round costs 1 more Threat
  const rfb = sc.round <= 1 && here.find(x => isShip(x) && sideOf(x) === "crew" && list(x.traits).concat(list(x.special).map(t => t.name)).some(t => /^survivor of\b|^ready for battle$/i.test(String(t))));
  if (rfb) env.push("Ready for Battle (" + rfb.name + ", Core p. 216): for an enemy ship to take the first turn this round, spend 1 more Threat.");
  if (!foes || here.some(x => x.acted || (x.turns || 0) > 0)) return here.some(x => x.acted || (x.turns || 0) > 0) ? [] : env;
  return env.concat(momentLines(
    (sc.round <= 1 ? talentMoment(crew, "first", speciesName, sc.round) : []).concat(talentMoment(crew, "round", speciesName, sc.round))
  ));
}
// Keep the initiative at no cost (Core pp. 157 and 162): Quick to Action in round one, Decisive Leadership once a round
function freeKeep(sc) {
  const crew = state.chars.filter(x => x.sceneId === sc.id && isCrew(x)),
    k = talentMoment(crew, "keep", speciesName, sc.round);
  return k.find(r => r.n === "Quick to Action") || (sc.decisive !== sc.round && k.find(r => r.n === "Decisive Leadership")) || null;
}
// the environment's turn (Core p. 328): once a round, at the point in the order the GM chooses, it adds its Threat
const envTurnBtn = sc =>
  +sc.envT && sc.envDue === sc.round ? html`<button class="btn" data-init="env">The environment's turn: +${String(sc.envT)} Threat (p. 328)</button> ` : "";
// the NPCs' own free keeps (A&A pp. 64, 79 and 85): Quick to Action in a combat's first round, Decisive Leadership once a
// round, for that NPC or its allies
function npcFreeKeep(sc) {
  const foes = state.chars.filter(x => x.sceneId === sc.id && !crewSide(x) && !x.defeated && !isShip(x));
  const q = sc.round <= 1 && foes.find(x => hasTalent(x, "Quick to Action"));
  if (q) return {n: "Quick to Action", by: q.name};
  const d = sc.npcDecisive !== sc.round && foes.find(x => hasTalent(x, "Decisive Leadership"));
  return d ? {n: "Decisive Leadership", by: d.name} : null;
}
function renderInit() {
  const sc = cur();
  // everyone who was to go next has fallen since: no turn to pass, nothing to keep
  const foe = sc.init && (sc.init.side === "crew" ? "gm" : "crew");
  if (foe && !left(sc, foe) && state.chars.some(x => x.sceneId === sc.id && x.defeated && sideOf(x) === foe)) {
    sc.turn = left(sc, sc.init.side) ? sc.init.side : "";
    sc.init = null;
  }
  const i = sc.init;
  if (!i) {
    const L = roundStartLines(sc),
      eb = envTurnBtn(sc);
    $("#initRow").hidden = !L.length && !eb;
    $("#initBar").innerHTML = L.length || eb ? html`${eb}<span class="sub">${L.join(" ")}</span>` : "";
    return;
  }
  $("#initRow").hidden = false;
  const crew = i.side === "crew",
    again = sc.keptBy === i.side;
  let h = html`${envTurnBtn(sc)}<span>${i.by}'s turn is done. Next turn goes to ${crew ? "the NPCs" : "the crew"}.</span> `;
  if (again)
    h += html`<span class="sub">
      ${crew ? "The crew" : "The NPCs"} kept it last time, so cannot again until the other side has acted.</span>`;
  else if (crew)
    h += html`${strafeFree(sc) ? html`<button class="btn" data-init="s">Keep the initiative: free (Strafing Run)</button>` : ""}${
      freeKeep(sc)
        ? html`<button class="btn" data-init="f">Keep the initiative: free (${freeKeep(sc).n}, ${freeKeep(sc).who.join(", ")})</button>`
        : ""
    }${state.momentum >= 2 ? html`<button class="btn" data-init="m">Keep the initiative: 2 Momentum</button>` : ""}
      <button class="btn" data-init="t">Keep it: add 2 Threat</button>`;
  else
    h +=
      (npcFreeKeep(sc) ? html`<button class="btn" data-init="gf">Keep the initiative: free (${npcFreeKeep(sc).n}, ${npcFreeKeep(sc).by})</button>` : "") +
      (state.threat >= 2
        ? '<button class="btn" data-init="g">Keep the initiative: 2 Threat</button>'
        : '<span class="sub">Keeping it needs 2 Threat.</span>');
  h += html`<button class="btn" data-init="pass">${again ? "OK" : "Pass the turn"}</button>`;
  $("#initBar").innerHTML = h;
}
$("#initBar").addEventListener("click", ev => {
  const b = ev.target.closest("[data-init]");
  if (!b) return;
  const sc = cur(),
    i = sc.init;
  if (b.dataset.init === "env") {
    if (sc.envDue !== sc.round) return;
    const n = clamp(+sc.envT || 0, 0, 3);
    sc.envDue = 0;
    state.threat += n;
    addLog("Round " + sc.round + ": the environment's turn adds " + n + " Threat (Core p. 328).", sc.id);
    save();
    pools();
    return renderInit();
  }
  if (!i) return;
  const k = b.dataset.init;
  if (k !== "pass") {
    if (k === "m") state.momentum -= 2;
    else if (k === "t") {
      state.threat += 2;
      citeDue(charById(i.id)); // an Immediate spend paid with Threat (awards.js)
    }
    else if (k === "s") {
      if (!strafeFree(sc)) return;
      sc.strafe = null;
      sc.strafeRe = {round: sc.round};
    } else if (k === "f") {
      const fk = freeKeep(sc);
      if (!fk) return;
      if (fk.n === "Decisive Leadership") sc.decisive = sc.round;
      dlg.freeKeep = fk.n;
    } else if (k === "gf") {
      const nk = npcFreeKeep(sc);
      if (!nk) return;
      if (nk.n === "Decisive Leadership") sc.npcDecisive = sc.round;
      dlg.freeKeep = nk.n;
    } else state.threat -= 2;
    sc.keptBy = i.side;
    addLog(
      (i.side === "crew" ? "The crew" : "The NPCs") +
        " kept the initiative after " +
        i.by +
        "'s turn (" +
        (k === "m"
          ? "2 Momentum"
          : k === "t"
            ? "added 2 Threat"
            : k === "s"
              ? "free, Strafing Run: the next attack may re-roll one d20"
              : k === "f" || k === "gf"
                ? "free, " + dlg.freeKeep
                : "2 Threat") +
        ").",
      sc.id
    );
    sc.turn = i.side; // kept: the same side acts again
  }
  sc.init = null;
  save();
  pools();
  renderInit();
  renderRoster();
});
// after a tap on a turn (roster.js has just changed it): a finished turn offers the initiative; taking it back withdraws
// the offer. An NPC ship's tick is one of its turns; ticking past its last turn resets it.
function turnInit(c) {
  // NPC ships and NPCs with Initiative X (Core p. 351) count their turns
  const multi = isShip(c) || (!isCrew(c) && npcRules(c).initiative > 1),
    tookTurn = multi ? (c.turns || 0) > 0 : c.acted,
    undone = multi ? !(c.turns || 0) : !c.acted;
  if (tookTurn) {
    turnDone(c);
    patience(c);
    if (c.stag) {
      // Staggered (p. 351) in its own turn, by a counterattack: that turn isn't the one it loses
      const own = c.stag === "own";
      c.stag = own;
      if (!own) addLog(c.name + " is no longer Staggered.", c.sceneId); // the turn it lost has passed
    }
  } else if (undone) {
    const sc = state.scenes.find(x => x.id === c.sceneId);
    // their turn is taken back: it is their side's turn again
    if (sc && sc.init && sc.init.by === c.name) (sc.init = null), (sc.turn = sideOf(c));
  }
}

// Patience Before Aggression (Species Sourcebook p. 103): in combat, a character who let at least one enemy act first adds
// 1 Momentum to the group pool as their turn begins (board.js focusOn, when the GM picks them to act); once a round. If the
// GM ticks the turn done without picking them first, it comes then (turnInit)
function patience(c) {
  const sc = state.scenes.find(x => x.id === c.sceneId);
  if (!sc || !isCrew(c) || !hasTalent(c, "Patience Before Aggression") || c.patRound === sc.round) return;
  const foesActed = state.chars.some(x => x.sceneId === c.sceneId && !crewSide(x) && x.side !== "crew" && (isShip(x) ? (x.turns || 0) > 0 : x.acted));
  if (!foesActed) return;
  c.patRound = sc.round;
  state.momentum = Math.min(6, state.momentum + 1);
  addLog(c.name + " let the enemy move first (Patience Before Aggression): +1 Momentum.", c.sceneId);
  pools();
}

// Mental Discipline and Superior Metabolism (rules.js SHRUG): the character takes the Stress, from the card or their phone.
// Returns the reason when it can't be done.
function shrugApply(c, k, n, fromPhone) {
  if (!c || !shrugsOf(c, speciesName(c)).includes(k)) return "They don't have that ability.";
  const r = shrugStress(c, k, n);
  if (!r.ok) {
    if (fromPhone) notifyChar(c, r.why);
    return r.why;
  }
  c.stress = r.stress;
  if (r.fws) c.fws = c.sceneId; // Familiar with Suffering, used for this scene (rules.js stressTaken)
  const text =
    c.name + " " + SHRUG[k].log + ": " + r.cost + " Stress" + (r.fws ? " (Familiar with Suffering)" : "") + (r.comp ? ", more than the track holds: it fills, and they take a complication" : "") + ". Stress " + c.stress + " of " + c.stressMax + (isFatigued(c) ? ": Fatigued." : ".");
  addLog(text, c.sceneId);
  save();
  renderRoster();
  return "";
}
// Superior Metabolism: the GM picks the Stress, 1 for most toxins
function toxinDlg(c) {
  openDlg(
    c.name + ": shrug off a toxin",
    html`<p>Superior Metabolism: take Stress to shrug off a toxin's effects. Most toxins need 1; you may rule a potent one needs more. Species Sourcebook p. 102.</p>${numStep("shN", "Stress", 1, 1, Math.max(1, c.stressMax || 1))}
      <div class="trkBtns"><button type="button" class="btn pri" data-shrug="toxin">Take the Stress</button></div><p class="sub" id="shMsg" aria-live="polite"></p>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Cancel";
  dlg.shrugFor = c.id;
}
onDlg("shrug", el => {
  const why = shrugApply(charById(dlg.shrugFor), el.dataset.shrug, num("shN", 1));
  if (why) $("#shMsg").textContent = why;
  else closeDlg();
});

// Player spends from their phones: shown here with Undo
function playerSpend(a, c) {
  const n = clamp(parseInt(a.n, 10) || 0, 1, 6),
    what = String(a.what || "").slice(0, 80);
  if (!c) return;
  if (state.momentum < n) {
    notifyChar(c, "Not enough Momentum for that. The pool has " + state.momentum + ".");
    return;
  }
  state.momentum -= n;
  const id = uid(),
    text = c.name + " spent " + n + " Momentum" + (what ? ": " + what : "") + ".";
  addLog(text, c.sceneId, id);
  state.lastSpend = {id, n, who: c.name, charId: c.id, text};
  save();
  pools();
  renderSpend();
}
function renderSpend() {
  renderIncoming();
}
function spendAct(how) {
  const l = state.lastSpend;
  if (!l) return;
  if (how === "undo") {
    state.momentum = Math.min(6, state.momentum + (l.n || 0));
    addLog("GM undid: " + l.text, cur().id);
    const c = state.chars.find(x => x.id === l.charId);
    if (c && l.det != null) c.det = l.det;
    Object.entries(l.stress || {}).forEach(([id, v]) => (x => x && (x.stress = v))(charById(id)));
    if (c && l.unchallenge) c.challenged = list(c.challenged).filter(v => v !== l.unchallenge);
    // a Trauma challenged or complied with from a phone, or a value that was to become one (play.js traumaAct)
    if (c && l.untcross) c.tcross = list(c.tcross).filter(v => v !== l.untcross);
    if (c && l.untdue) c.tdue = list(c.tdue).filter(v => v !== l.untdue);
    if (l.offer) state.detOffers = list(state.detOffers).filter(x => x.id !== l.offer);
    if (l.inbox) state.inbox = (state.inbox || []).filter(x => x.id !== l.inbox);
    if (c && l.vuse) unnoteValueUse(c, l.vuse);
    // a vetoed call back (Core p. 167): the entry and the adventure's call back are free again
    if (c && l.callback) {
      const e = list(c.plog).find(x => x.id === l.callback);
      if (e) e.called = false;
      c.cb = null;
    }
    notifyChar(c, "The GM undid your spend: " + l.text);
  }
  state.lastSpend = null;
  save();
  pools();
  renderSpend();
}

// Hits players land from their phones: the GM resolves the NPC side
function playerAttackHit(a, c) {
  const T = state.chars.find(x => x.id === a.targetId);
  if (!c || !T || isCrew(T) || T.sceneId !== c.sceneId) return;
  const w = String(a.weapon || "a weapon").slice(0, 60),
    sev = clamp(parseInt(a.sev, 10) || 1, 1, 20),
    deadly = !!a.deadly;
  state.pendingHits = (state.pendingHits || [])
    .concat({id: uid(), by: c.name, byId: c.id, targetId: T.id, weapon: w, sev, deadly, cover: !!a.cover})
    .slice(-8);
  addLog(c.name + " hit " + T.name + " with " + w + " at severity " + sev + " (" + (deadly ? "Deadly" : "Stun") + ").", c.sceneId);
  save();
  renderHits();
}
function renderHits() {
  renderIncoming();
}
// a hit from a phone is dealt with: applied, or ignored
function hitSettled(id) {
  state.pendingHits = (state.pendingHits || []).filter(x => x.id !== id);
  dlg.phoneHit = "";
  save();
  renderHits();
}
function hitAct(id, how) {
  const h = (state.pendingHits || []).find(x => x.id === id);
  if (!h) return;
  const T = state.chars.find(x => x.id === h.targetId);
  if (how !== "go" || !T) return hitSettled(id);
  hitDlg(T);
  dlg.phoneHit = id; // it stays in To handle until it is applied: closing the window doesn't drop a player's hit
  $("#hSev").value = h.sev;
  $("#hType").value = h.deadly ? "Deadly" : "Stun";
  $("#hName").value = (h.deadly ? "" : "Stunned by ") + h.weapon + (h.deadly ? " wound" : "");
  if ($("#hCover")) $("#hCover").checked = !!h.cover; // prone in cover: +1 Protection (Core p. 288)
  if ($("#dlgBody").oninput) $("#dlgBody").oninput();
}
// Determination spent from a phone
// a player taps a value or Directive on their phone and challenges it or complies with it (Core p. 263): 1 Determination
// either way. A challenged value is crossed out; complying means a complication, which waits in Incoming for the GM.
// Either shows in Incoming with Undo, like a spend.
function playerValue(a, c) {
  if (!c || c.kind !== "pc") return;
  const v = String(a.value || "").slice(0, 160),
    dir = v.startsWith("Directive: "),
    ok = dir ? (state.directives || []).includes(v.slice(11)) : list(c.values).includes(v) && !isChallenged(c, v);
  if (!ok || !["challenge", "comply"].includes(a.act)) return;
  // a Trauma (23rd Century Campaign Guide p. 21): its own challenge and comply
  if (!dir && traumaOn() && isTrauma(c, v)) {
    const r = traumaAct(c, v, a.act, {phone: true});
    state.lastSpend = {
      id: uid(),
      n: 0,
      who: c.name,
      charId: c.id,
      title: c.name + (a.act === "challenge" ? " challenged a Trauma" : " complied with a Trauma"),
      text: r.text,
      det: r.before.det,
      untcross: a.act === "challenge" ? v : "",
      offer: r.offer,
      inbox: r.inbox,
      vuse: r.vuse,
      stress: r.before.stress
    };
    addLog(r.text, c.sceneId);
    save();
    renderRoster();
    return renderSpend();
  }
  const risk = a.act === "challenge" && !dir && traumaOn() && traumaRisk(c), // before the point changes anything
    before = c.det,
    g = detAdd(c, 1),
    r = g.lost ? {text: "", stress: {}} : detChanged(c, 1);
  const now = " Determination " + c.det + " of 3" + (g.lost ? ": they already had 3, so the extra point is lost." : "." + r.text);
  let text, inbox;
  if (a.act === "challenge") {
    if (!dir) c.challenged = [...new Set(list(c.challenged).concat(v))];
    text = c.name + " challenged \u201c" + v + "\u201d" + (dir ? ", knowingly going against it." : ": crossed out until they rewrite it at the end of the mission.") + now + (risk ? traumaDue(c, v) : "");
  } else {
    inbox = uid();
    text = c.name + " complies with \u201c" + v + "\u201d and takes a complication." + now;
    state.inbox = (state.inbox || [])
      .concat({id: inbox, charId: c.id, title: c.name + ": complies with a value", text: "\u201c" + v + "\u201d gets in their way: agree with the player how it plays out, or add it as a trait.", comps: 1})
      .slice(-8);
  }
  const vuse = noteValueUse(c, v, a.act === "challenge" ? "!" : "-");
  state.lastSpend = {
    id: uid(),
    n: 0,
    who: c.name,
    charId: c.id,
    title: c.name + (a.act === "challenge" ? " challenged a value" : " complied with a value"),
    text,
    det: before,
    unchallenge: a.act === "challenge" && !dir ? v : "",
    untdue: risk ? v : "",
    inbox,
    vuse,
    stress: r.stress // Relentless: the Stress it recovered comes back with an Undo
  };
  if (!dir && faithOf(c)) text += " Faith of the Heart: they may also put 1 Momentum into the pool (Core p. 107).";
  if (!dir && valueTal(c, SOKATH)) text += " " + SOKATH + ": if they refer back to an earlier use of this value, 1 Momentum into the pool (Species p. 36).";
  addLog(text, c.sceneId);
  save();
  renderRoster();
  renderSpend();
}
function playerDet(a, c) {
  if (!holdsDet(c) || !(c.det > 0)) return;
  const v = String(a.value || "").slice(0, 160),
    ts = traumaOn() && isTrauma(c, v) ? traumaSpend(c, v) : null;
  // a Trauma they can't pay the Stress for (the phone doesn't offer it; this is for a stale screen)
  if (ts && !ts.ok) return addLog(c.name + " can't draw on the Trauma \u201c" + v + "\u201d: " + ts.why, c.sceneId);
  c.det -= 1;
  const tp = traumaPaid(c, v),
    how = String(a.how || "Moment of inspiration").slice(0, 60),
    // a re-roll is spent on a task roll: the phone sends its Difficulty (Cold-Blooded Supremacy)
    r = detChanged(c, -1, a.diff != null ? {task: {diff: clamp(+a.diff || 0, 0, 9)}} : {});
  if (v) noteValueUse(c, v, "+");
  if (a.tal && stGrant(c, a.tal, c.sceneId)) addLog(c.name + " has " + String(a.tal).slice(0, 60) + " for the rest of the scene (Special Technique).", c.sceneId);
  addLog(c.name + " spent Determination" + (v ? " on \u201c" + v + "\u201d" : "") + ": " + how + ". Now " + c.det + " of 3." + tp + r.text, c.sceneId);
  save();
  pools();
  renderRoster();
  renderIncoming();
}
// the Commanding Officer's gift from a phone (Core p. 135): 1 of theirs to another character they can communicate
// with who holds Determination (rules.js holdsDet), no value needed
function playerDetGive(a, c) {
  const t = charById(String(a.to || ""));
  if (!c || c.kind !== "pc" || c.det < 1 || !hasRole(c, "co", state.coId) || !t || t === c || !holdsDet(t)) return;
  c.det -= 1;
  addLog(c.name + ", Commanding Officer, spends 1 Determination (now " + c.det + " of 3) to give " + t.name + " 1 (Core p. 135)." + detChanged(c, -1).text, c.sceneId);
  detGain(t, "from " + c.name + ", Commanding Officer");
  save();
  pools();
  renderRoster();
  renderIncoming();
}
// Out of Necessity (Species p. 61; ruling R122): a successful Deadly attack's 1 Threat comes back off the pool, once a mission.
// From the roller, or a phone's result
function oonTake(c) {
  if (!c || !isCrew(c) || !oonOk(c, state.missionNo || 1)) return false;
  c.oonM = state.missionNo || 1;
  state.threat = Math.max(0, state.threat - 1);
  addLog(c.name + ": Out of Necessity, used for this mission. The Deadly attack succeeded, so its 1 Threat comes back (Species p. 61).", c.sceneId);
  save();
  pools();
  return true;
}
// after a phone roll (rules.js detRoll): Unyielding Resolve gives the spent point back on a failure; Deep Determination
// buys 1 for 3 Momentum from the pool (the phone saves the roll's Momentum first). The GM page checks both again.
function playerDetRoll(a, c) {
  if (a.k === "oon") return void oonTake(c);
  if (!c || c.kind !== "pc") return;
  if (a.k === "unyielding" && detRoll(c, {spent: true, ok: false}).unyielding) detGain(c, "Unyielding Resolve: the task failed, Species p. 14");
  else if (a.k === "deep" && detRoll(c, {ok: true, canSpend: true}).deep && state.momentum + clamp(parseInt(a.own, 10) || 0, 0, DEEP_COST) >= DEEP_COST) {
    state.momentum -= DEEP_COST - clamp(parseInt(a.own, 10) || 0, 0, DEEP_COST); // the roll's own Momentum first (a.own), the rest from the pool
    detUse(c, "deep");
    detGain(c, "Deep Determination: " + DEEP_COST + " Momentum, once a mission, Species p. 68");
  } else return;
  save();
  pools();
  renderRoster();
  renderIncoming();
}

// ---- Determination gained or spent: what follows it (rules.js detAfter). Stress recovered is applied and returned as a
// sentence (r.text, with a leading space) for the caller's log line; the choices go into Incoming (state.detOffers).
// Veteran's d20 is rolled here unless the table uses real dice, when Incoming asks for it. r.stress: Stress before, by id.
function detChanged(c, n, o) {
  const r = detAfter(c, n, Object.assign({crew: state.chars.filter(isCrew), co: state.coId}, o)),
    more = [];
  r.offers.forEach(x => {
    if (x.k === "vet" && !realDice()) return more.push(vetRoll(c, d20()));
    state.detOffers = list(state.detOffers)
      .concat(Object.assign({id: uid()}, x))
      .slice(-8);
  });
  r.text = r.lines.concat(more).map(t => " " + t).join("");
  return r;
}
// Veteran (Core p. 128): the d20 against Control; at or under, the point comes straight back. Returns the sentence.
function vetRoll(c, die) {
  const ctl = (c.attributes || {}).control || 0;
  if (!veteranRegains(c, die)) return "Veteran: " + die + " is over Control " + ctl + ", so the point is spent.";
  return "Veteran: " + die + " is at or under Control " + ctl + ", so " + c.name + " regains it." + detGainText(c);
}
// one point given back or gained from a rule (not the card's stepper): the gain, and what follows it, as a sentence
function detGainText(c) {
  const g = detAdd(c, 1);
  if (g.lost) return " " + c.name + " already had 3, so it is lost.";
  return " Determination " + g.now + " of 3." + detChanged(c, 1).text;
}
// c gains 1 Determination from a rule: logged and sent to their phone
function detGain(c, why) {
  const text = c.name + " gains 1 Determination (" + why + ")." + detGainText(c);
  addLog(text, c.sceneId);
  notifyChar(c, text);
  return text;
}
// Incoming's Determination cards: Veteran's d20 with real dice, the Executive Officer's 3 Momentum
function detOfferItems() {
  return list(state.detOffers)
    .map(x => {
      const c = charById(x.charId),
        by = x.byId ? charById(x.byId) : null;
      if (!c || (x.k === "xo" && !by)) return null;
      // a Trauma challenged (traumaAct): once the task is resolved, Stress to the maximum and Fatigued
      if (x.k === "tchal")
        return {
          type: "Trauma",
          need: true,
          title: c.name + " challenged a Trauma",
          text: "\u201c" + (x.v || "") + "\u201d is crossed out. Once the task or situation is resolved, their Stress fills to the maximum (" + c.stressMax + ") and they are Fatigued (23rd Century Campaign Guide p. 21).",
          btns: [["Resolved: fill Stress", "dof", "yes", x.id, 1]]
        };
      // Nalok's rule with real dice (roster.js nalokCheck; A&A p. 59, R124)
      if (x.k === "nalok")
        return {
          type: "Threat",
          need: true,
          title: "Never Spend More: " + c.name + " rolls a d20",
          text: "They spent " + (x.n || 3) + " Threat at once. At or under their Control of " + ((c.attributes || {}).control || 0) + ", 1 Threat comes back to " + (x.pt ? "their Personal Threat" : "the pool") + " (A&A p. 59).",
          btns: [["At or under", "dof", "yes", x.id, 1], ["Over", "dof", "no", x.id]]
        };
      // Clarity in Peace (Species p. 100): each may recover 2 Stress (asked each time, ruling R144)
      if (x.k === "clarity" && by)
        return {
          type: "Determination",
          need: true,
          title: "Clarity in Peace: " + c.name + " spent Determination with " + by.name + " here",
          text: "Each of them may recover 2 Stress (Species p. 100).",
          btns: [["Both", "dof", "both", x.id, 1], ["Only the one who spent it", "dof", "spender", x.id], ["Only the Risian", "dof", "risian", x.id], ["Neither", "dof", "no", x.id]]
        };
      if (x.k === "vet")
        return {
          type: "Determination",
          need: true,
          title: "Veteran: " + c.name + " rolls a d20",
          text: "They spent Determination. At or under their Control of " + ((c.attributes || {}).control || 0) + ", it comes straight back (Core p. 128).",
          btns: [["At or under", "dof", "yes", x.id, 1], ["Over", "dof", "no", x.id]]
        };
      return {
        type: "Determination",
        need: true,
        title: "Executive Officer: " + c.name + " spent Determination",
        text:
          "If " + by.name + " is in communication with " + c.name + ", they may spend " + XO_COST + " Momentum, or add " + XO_COST + " Threat (Immediate), so " + c.name + " regains the point (Core pp. 136 and 260). The pool has " + state.momentum + ".",
        btns: (state.momentum >= XO_COST ? [[XO_COST + " Momentum", "dof", "m", x.id, 1]] : []).concat([["Add " + XO_COST + " Threat", "dof", "t", x.id, state.momentum < XO_COST ? 1 : 0], ["No", "dof", "no", x.id]])
      };
    })
    .filter(Boolean);
}
function detOfferAct(id, how) {
  const x = list(state.detOffers).find(y => y.id === id);
  if (!x) return;
  state.detOffers = state.detOffers.filter(y => y !== x);
  const c = charById(x.charId),
    by = x.byId ? charById(x.byId) : null;
  if (c && x.k === "tchal") {
    c.stress = c.stressMax || 0;
    const text = c.name + " has resolved the challenge to their Trauma: Stress " + c.stress + " of " + c.stressMax + ", Fatigued (23rd Century Campaign Guide p. 21). Choose what shuts down.";
    addLog(text, c.sceneId);
    notifyChar(c, text);
  } else if (c && x.k === "nalok") {
    const ctl = (c.attributes || {}).control || 0;
    addLog(c.name + ": " + nalokApply(c, {v: 0, control: ctl, ok: how === "yes", to: x.pt ? "personal" : "pool"}), c.sceneId);
  } else if (c && by && x.k === "clarity" && how !== "no") {
    const got = [];
    [[c, how === "both" || how === "spender"], [by, how === "both" || how === "risian"]].forEach(([who, yes]) => {
      const n = yes ? recoverStress(who, 2) : 0;
      if (n) got.push(who.name + " recovers " + n + " Stress");
    });
    if (got.length) {
      const text = got.join("; ") + " (Clarity in Peace, Species p. 100).";
      addLog(text, c.sceneId);
      [c, by].forEach(who => notifyChar(who, text));
    }
  } else if (c && x.k === "vet" && how !== "no") {
    const text = c.name + ": Veteran, the d20 is at or under Control, so they regain the point." + detGainText(c);
    addLog(text, c.sceneId);
    notifyChar(c, text);
  } else if (c && by && x.k === "xo" && (how === "m" || how === "t")) {
    if (how === "m" && state.momentum < XO_COST) return renderIncoming();
    if (how === "m") state.momentum -= XO_COST;
    else state.threat += XO_COST;
    detGain(c, by.name + ", Executive Officer: " + (how === "m" ? XO_COST + " Momentum" : XO_COST + " Threat added"));
  }
  save();
  pools();
  renderRoster();
  renderIncoming();
}
// The Will of the Prophets (Core p. 102): the GM spent n Threat at once (the pool and an NPC's Personal Threat)
function threatSpent(n) {
  prophetsDue(state.chars, n).forEach(c => {
    detUse(c, "prophets");
    detGain(c, "The Will of the Prophets: the GM spent " + n + " Threat at once, once an adventure, Core p. 102");
  });
}
{
  const rs = renderScene;
  renderScene = function () {
    rs();
    renderDirs();
    renderInit();
    renderSpend();
    renderHits();
    renderWalk();
    practiceBar();
    prepBar();
    renderPin();
    sessionClock();
  };
}
