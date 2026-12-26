// ---- campaign settings for the Lifepath builder: the year, which species, which 24th Century Campaign Guide options.
// Players get them from the table server (/api/campaign) or as a campaign code. The builder has the same rules (builder.js, campAllowed).
const CAMP_SCOPES = [
  ["all", "Any species"],
  ["tng", "Seen in the TNG era"],
  ["near", "TNG era and just after (Lower Decks, Prodigy)"]
];
const campDefault = () => ({
  v: 1,
  year: 0,
  minAge: 18,
  species: {scope: "all", plus: [], minus: []},
  homeworlds: C24_HOMEWORLDS.map(h => h[0]),
  vigilante: true,
  history: true,
  // optional rules for play, each off by default (the owner's decision, 2026-12-10): Trauma and scars (rules.js, play.js);
  // Casualties and Fatigue and Values (23rd Century Campaign Guide pp. 18 and 19; 12-26)
  trauma: false,
  casualties: false,
  fatigueValues: false,
  squads: false
});
function campSpecies() {
  const seen = new Set();
  return DATA.filter(e => e.section === "species" && !seen.has(e.title) && seen.add(e.title))
    .map(e => ({name: e.title, era: e.era || "tng"}))
    .sort((a, b) => a.name.localeCompare(b.name));
}
const campAllowed = campSpeciesOk; // rules.js
const campCode = c => packCode("STA2E-CAMPAIGN:", c);
function campSummary(c) {
  if (!c) return "No campaign settings: players can pick anything in the builder.";
  const n = campSpecies().filter(s => campAllowed(c, s)).length,
    hw = list(c.homeworlds).length;
  return (
    (c.year ? "Campaign year " + c.year + ". " : "Any year. ") +
    "Species: " +
    (CAMP_SCOPES.find(x => x[0] === c.species.scope) || CAMP_SCOPES[0])[1] +
    (list(c.species.plus).length || list(c.species.minus).length ? ", adjusted" : "") +
    " (" +
    n +
    " allowed). " +
    "24th Century Campaign Guide: " +
    [
      hw ? hw + (hw === 1 ? " homeworld" : " homeworlds") : "no homeworlds",
      c.vigilante ? "Vigilante" : "",
      c.history ? "historical events" + (c.year ? " up to " + c.year + ", from age " + c.minAge : "") : ""
    ]
      .filter(Boolean)
      .join(", ") +
    "." +
    (c.trauma ? " Optional rule: Trauma and scars." : "")
  );
}
function campaignDlg() {
  const c = Object.assign(campDefault(), state.campaign || {}),
    all = campSpecies();
  const chk = (id, label, on) => html`<label class="chk"><input id="${id}" type="checkbox"${on ? " checked" : ""}> ${label}</label>`;
  const eras = [
    ["tng", "Seen in the TNG era"],
    ["after", "Seen just after it (Lower Decks, Prodigy)"],
    ["other", "Seen in other eras"]
  ];
  const spBox = s =>
    html`<label class="chk"><input type="checkbox" class="cpSp" value="${s.name}" data-era="${s.era}"${campAllowed(c, s) ? " checked" : ""}> ${s.name}</label>`;
  openDlg(
    "Campaign settings",
    html`<div class="trkBtns" style="margin-top:0"><button type="button" class="btn" data-cp="file">Campaign file: save, move or restore</button></div>
      <p class="sub">What players can pick in the Lifepath builder. With the table server running, the builder at the join address uses these by itself. Otherwise, give players the campaign code below.</p>
      <div class="two"><span>${field("cpYear", "Campaign year (blank for any)", c.year || "", 2100, 2600)}</span><span>
      ${field("cpAge", "Youngest age for a career event", c.minAge, 5, 80)}</span></div>
      <label for="cpScope">Species players can choose</label><select id="cpScope">
      ${CAMP_SCOPES.map(([k, l]) => html`<option value="${k}"${k === c.species.scope ? " selected" : ""}>${l}</option>`)}</select>
      <details id="cpList"><summary>Fine-tune the list: <span id="cpN"></span> allowed</summary>
      ${eras.map(([era, label]) => html`<p class="sub" style="margin:10px 0 0">${label}</p><div class="cpGrid">${all.filter(s => s.era === era).map(spBox)}</div>`)}</details>
      <h3>From the 24th Century Campaign Guide</h3>
      ${C24_HOMEWORLDS.map(([id, name]) => chk("cpHw-" + id, name + " as a homeworld", list(c.homeworlds).includes(id)))}
      ${chk("cpVig", "Vigilante career path", c.vigilante)}
      ${chk("cpHist", "Historical career events: only ones that have happened by the campaign year, and only if the character was old enough", c.history)}
      <h3>Optional rules in play</h3>
      ${chk("cpTrauma", "Trauma and scars (23rd Century Campaign Guide)", c.trauma)}
      <p class="hint">Trauma: values rewritten after a breaking point, each 2 less maximum Stress. Scars: lasting traits that can give Determination.</p>
      ${chk("cpCas", "Casualties (23rd Century Campaign Guide)", c.casualties)}
      <p class="hint">When a scene with starship combat ends: each player character rolls a d20 for each breach the crew's ship suffered, for injured and killed crew.</p>
      ${chk("cpFV", "Fatigue and Values (23rd Century Campaign Guide)", c.fatigueValues)}
      <p class="hint">A player character may tie a value to an attribute: when Fatigue shuts that attribute down, they gain 1 Determination.</p>
      ${chk("cpSq", "NPC squads (Allies and Adversaries)", c.squads)}
      <p class="hint">Minor NPCs act as one squad on one card: the leader rolls, the others assist, attacks and Impact grow with its size.</p>
      <label for="cpCode">Campaign code for players</label><textarea id="cpCode" readonly rows="3"></textarea>
      <div class="trkBtns"><button type="button" class="btn" data-cp="copy">Copy code</button>
      ${state.campaign ? html`<button type="button" class="btn" data-cp="clear">Clear settings</button>` : ""}</div>
      <p class="sub" id="cpMsg" aria-live="polite"></p>`,
    "Save",
    () => {
      state.campaign = campRead();
      campRulesChanged();
      save();
      addLog("Campaign settings saved. " + campSummary(state.campaign), cur().id);
    },
    campInput
  );
}
function campRead() {
  const scope = $("#cpScope").value,
    plus = [],
    minus = [],
    y = num("cpYear", 0);
  document.querySelectorAll(".cpSp").forEach(el => {
    const s = {name: el.value, era: el.dataset.era},
      def = inScope(scope, s);
    if (el.checked && !def) plus.push(s.name);
    if (!el.checked && def) minus.push(s.name);
  });
  return {
    v: 1,
    year: y >= 2100 && y <= 2600 ? y : 0,
    minAge: clamp(num("cpAge", 18), 5, 80),
    species: {scope, plus, minus},
    homeworlds: C24_HOMEWORLDS.map(h => h[0]).filter(id => $("#cpHw-" + id).checked),
    vigilante: $("#cpVig").checked,
    history: $("#cpHist").checked,
    trauma: !!($("#cpTrauma") && $("#cpTrauma").checked),
    casualties: !!($("#cpCas") && $("#cpCas").checked),
    fatigueValues: !!($("#cpFV") && $("#cpFV").checked),
    squads: !!($("#cpSq") && $("#cpSq").checked)
  };
}
function campInput(ev) {
  if (!$("#cpScope")) return;
  if (ev && ev.target && ev.target.id === "cpScope")
    document.querySelectorAll(".cpSp").forEach(el => (el.checked = inScope($("#cpScope").value, {name: el.value, era: el.dataset.era})));
  const c = campRead();
  $("#cpN").textContent = document.querySelectorAll(".cpSp:checked").length + " of " + document.querySelectorAll(".cpSp").length;
  $("#cpCode").value = campCode(c);
}
onDlg("cp", b => {
  // the campaign file lives here now that the rail is shorter (fresh layout)
  if (b.dataset.cp === "file") return backupDlg();
  if (b.dataset.cp === "copy") {
    const t = $("#cpCode").value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
      .then(() => {
        $("#cpMsg").textContent = "Copied. Players paste it on the builder's first page.";
      })
      .catch(() => {
        $("#cpCode").select();
        $("#cpMsg").textContent = "Select the code and copy it.";
      });
  }
  if (b.dataset.cp === "clear") {
    state.campaign = null;
    campRulesChanged();
    save();
    closeDlg();
    addLog("Campaign settings cleared: players can pick anything in the builder.", cur().id);
  }
});
// an optional rule switched on or off: Trauma's maximum Stress comes off or goes back (rules.js traumaSync)
function campRulesChanged() {
  state.chars.filter(c => c.kind === "pc").forEach(c => traumaSync(c, traumaOn()));
  renderRoster();
}
// checked when a player's character arrives (Core p. 132 checks are in charcode.js; these are the GM's own limits)
function campCheck(s) {
  const c = state.campaign;
  if (!c || !s) return "";
  const bad = [],
    sp = campSpecies().find(x => x.name === s.species);
  if (s.species && !campAllowed(c, sp || {name: s.species, era: "other"})) bad.push(s.species + " is not on your species list");
  list(s.history).forEach(h => {
    const st = campEventStatus(c, {start: +h.start || 0, end: +h.end || 0}, s.age);
    if (st.code === "off") bad.push(h.name + ": historical events are off");
    else if (st.code === "future") bad.push(h.name + " has not happened by " + c.year);
    else if (st.code === "young") bad.push((s.name || "they") + " was " + st.at + " at " + h.name);
  });
  return bad.length ? " Campaign check: " + bad.join("; ") + "." : " Campaign check passed.";
}
