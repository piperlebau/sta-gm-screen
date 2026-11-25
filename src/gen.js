// ---- "Describe an NPC": Claude (or the table server's model) writes one from the GM's description. The result is
// always shown for review before it is added. The NPC maker (npcgen.js) is the no-AI way to make one.
let sampler = null,
  genLast = null,
  genBusy = false;
(async () => {
  try {
    if (window.claude && claude.use) sampler = await claude.use("sample");
  } catch (e) {
    sampler = null;
  }
  askSync();
})();
const WEAPONS = () => {
  const e = byId["weapons-table"];
  return e && e.table
    ? e.table.rows
        .filter(r => r[6] !== "Standard" || true)
        .map(r => ({name: r[0], type: r[1], injury: r[2], severity: +r[3], size: r[4], qualities: r[5]}))
    : [];
};
function genPrompt(desc, cat) {
  const sp = DATA.filter(e => e.section === "species" && e.book === "core")
    .map(e => e.title + " (" + e.cost + ")")
    .join("; ");
  const wp = WEAPONS()
    .map(w => w.name)
    .join("; ");
  return (
    "You are helping a gamemaster create one non-player character for the tabletop game Star Trek Adventures, 2nd edition. Follow these rules exactly.\n\n" +
    "Description from the gamemaster: " +
    desc +
    "\n" +
    "Category: " +
    (cat === "any" ? "choose minor, notable, or major to fit the description" : cat) +
    "\n\n" +
    "Build rules by category:\n" +
    "- minor: attributes are 9, 9, 8, 8, 7, 7 in any order; departments are 2, 2, 1, 1, 0, 0 in any order; no focuses; no values; 1 or 2 special rules.\n" +
    "- notable: attributes are 10, 9, 9, 8, 8, 7 in any order; departments are 3, 2, 2, 1, 1, 0 in any order; 2 or 3 focuses; exactly 1 value; 2 or 3 special rules.\n" +
    "- major: every attribute starts at 7, then add 14 points, none above 12; every department starts at 1, then add 10 points, none above 5; up to 6 focuses; 2 to 4 values; 4 special rules.\n" +
    "After assigning attributes, apply the species modifiers (each listed attribute +1; for 'any' pick sensibly). Species: " +
    sp +
    ". For another species, add +1 to three attributes that suit it.\n" +
    "Attributes: control, daring, fitness, insight, presence, reason. Departments: command, conn, engineering, medicine, science, security.\n" +
    "Attacks: 1 to 3, chosen only by name from this list: " +
    wp +
    ".\n" +
    "Special rules must come from this list, each naming the specific task it covers: Familiarity (that task is 2 Difficulty easier); Proficiency (first bought d20 is free on that task); Guidance (re-roll the d20 when assisting in that way); Threatening (re-roll one d20 when buying dice with Threat on that task); Substitution (use a different named department for that task); Additional Threat Spend (spend 1 Threat for a named small benefit); Menacing 1 (add 1 Threat when this NPC enters a scene).\n" +
    "Values are short first-person statements of belief. Protection is 0, or 1 if they wear armour.\n\n" +
    'Reply with only a JSON object, no other text: {"name":string,"category":"minor"|"notable"|"major","species":string,"blurb":string (max 15 words),"traits":[species, role],"values":[string],"focuses":[string],"attributes":{control,daring,fitness,insight,presence,reason},"departments":{command,conn,engineering,medicine,science,security},"protection":number,"attacks":[{"name":string}],"special":[{"name":string,"text":string (one sentence)}],"notes":string (two sentences: personality and how to play them)}'
  );
}
function genClean(r) {
  const cat = ["minor", "notable", "major"].includes(r.category) ? r.category : "minor",
    str = v => String(v == null ? "" : v).slice(0, 300),
    arr = (v, n) => (Array.isArray(v) ? v : []).slice(0, n);
  const A = Object.fromEntries(ATTR.map(k => [k, clamp(parseInt((r.attributes || {})[k], 10) || 8, 6, 13)])),
    D = Object.fromEntries(DEPT.map(k => [k, clamp(parseInt((r.departments || {})[k], 10) || 0, 0, 5)]));
  const W = WEAPONS(),
    attacks = arr(r.attacks, 3)
      .map(a => {
        const n = str(a && a.name).toLowerCase();
        const w =
          W.find(x => x.name.toLowerCase() === n) ||
          W.find(x => n && (x.name.toLowerCase().includes(n) || n.includes(x.name.toLowerCase().split(" (")[0])));
        return w ? Object.assign({escalation: 0}, w) : null;
      })
      .filter(Boolean);
  const values = cat === "minor" ? [] : arr(r.values, cat === "notable" ? 1 : 4).map(str);
  return {
    id: "gen",
    name: str(r.name) || "Generated NPC",
    category: cat,
    group: "Generated",
    page: 0,
    blurb: str(r.blurb),
    traits: arr(r.traits, 4).map(str),
    values,
    focuses: cat === "minor" ? [] : arr(r.focuses, 6).map(str),
    personalThreat: cat === "notable" ? 3 : cat === "major" ? 6 + values.length : 0,
    protection: clamp(parseInt(r.protection, 10) || 0, 0, 3),
    attributes: A,
    departments: D,
    attacks: attacks.length ? attacks : W.filter(x => x.name === "Unarmed strike").map(w => Object.assign({escalation: 0}, w)),
    special: arr(r.special, 5).map(s => ({name: str(s && s.name), text: str(s && s.text)})),
    notes: str(r.notes)
  };
}
function aiGenDlg() {
  openDlg(
    "Describe an NPC",
    html`<label for="gDesc">Describe the NPC</label><textarea id="gDesc" rows="4" placeholder="A tired Romulan customs officer who takes bribes but hates being lied to"></textarea>
      <label for="gCat">Category</label><select id="gCat"><option value="any">Let ${aiWho()} choose</option><option value="minor">Minor</option><option value="notable">Notable</option><option value="major">Major</option></select>
      <p class="sub">${cap(aiWho())} writes the stat block from the rulebook's NPC recipe. You see it before anything is added, and can edit it afterwards.</p><p id="gMsg" class="alert" hidden></p>
      <div class="trkBtns"><button type="button" class="btn pri" data-g="go">Write the NPC</button><button type="button" class="btn" data-gmaker="1">Use the NPC maker instead</button></div>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Close";
  if (genLast && genLast.desc) $("#gDesc").value = genLast.desc;
}
const aiWho = () => (local && local.aiKind === "local" ? "the model on this computer" : "Claude");
async function genRun() {
  const desc = $("#gDesc").value.trim(),
    cat = $("#gCat").value,
    msg = t => {
      $("#gMsg").textContent = t;
      $("#gMsg").hidden = !t;
    };
  if (!desc) return msg("Type a short description first.");
  if (!sampler)
    return msg(
      local
        ? "The table server has no AI model set up, so it can't write NPCs. README.txt explains how to add one. The NPC maker works without one."
        : "Writing NPCs needs this page opened in Claude while signed in. The NPC maker works anywhere."
    );
  if (genBusy) return;
  genBusy = true;
  msg(
    local && local.aiKind === "local"
      ? "Writing the NPC on this computer. A local model can take up to a minute."
      : "Writing the NPC. This takes a few seconds."
  );
  try {
    const r = await sampler.json(genPrompt(desc, cat), {modelTier: "default", cache: false});
    const npc = genClean(r && typeof r === "object" ? r : {});
    genLast = {desc, npc};
    closeDlg();
    showDrawer(
      npc.name,
      html`<p class="meta">Generated, <strong>${KIND[npc.category]}</strong></p><p>${npc.blurb}</p>${statBlockHtml(npc)}
        ${npc.notes ? html`<h3>How to play them</h3><p>${npc.notes}</p>` : ""}
        <p class="sub">Written by Claude from your description. Check the numbers before relying on them.</p>
        <div class="trkBtns"><button class="btn pri" data-s="genadd">Add to roster</button><button class="btn" data-s="gensave">Save to My NPCs</button><button class="btn" data-s="genagain">Try again</button></div>
        <p class="sub" id="genMsg" aria-live="polite"></p>`,
      ""
    );
  } catch (e) {
    msg(
      e && e.code === "rate_limited"
        ? "Too many requests just now. Wait a minute and try again."
        : e && e.code === "not_granted"
          ? "Permission to ask Claude was not given, so nothing was generated."
          : "That did not work. Try again, or reword the description."
    );
  }
  genBusy = false;
}
onDlg("g=go", () => genRun());
onDlg("gmaker", () => genDlg());
onDrawer(["s=genadd", "s=gensave", "s=genagain"], b => {
  if (!genLast) return;
  const a = b.dataset.s;
  if (a === "genadd") {
    const c = fromNpc(genLast.npc, genLast.npc.name);
    c.src = null;
    c.notes = genLast.npc.notes;
    state.chars.push(c);
    save();
    renderRoster();
    closeDetail();
  } else if (a === "gensave") $("#genMsg").textContent = libSaveNpc(genLast.npc);
  else {
    closeDetail();
    aiGenDlg();
  }
});
