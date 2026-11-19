// ---- NPC tags and filters (GM only). Automatic tags from each NPC, plus your own tags on any NPC (kept on this device; library NPCs carry theirs in the export file).
const TAGKEY = "sta.npcTags",
  NFKEY = "sta.npcFilter";
const NF_DIMS = [
  ["type", "Type"],
  ["who", "Who"],
  ["source", "Source"],
  ["group", "Group"],
  ["species", "Species"],
  ["role", "Job"],
  ["tag", "Your tags"]
];
const NF_ROLES = [
  ["Security", /security|guard|enforcer|soldier|warrior|uhlan|bekk|centurion|thug|mercenar|militia|drone/i],
  ["Medical", /medic|doctor|healer|nurse/i],
  ["Engineering", /engineer|mechanic|technician/i],
  ["Science", /scien|research|scholar|archaeolog/i],
  ["Command", /command|captain|gul|daimon|admiral|general|leader|boss|first|officer\b|overseer|legate/i],
  ["Pilot", /pilot|helm|conn\b/i],
  ["Diplomat", /diplomat|ambassador|envoy|negotiat/i],
  ["Spy", /spy|agent|operative|tal shiar|obsidian|section 31|infiltrat/i],
  ["Criminal", /criminal|smuggl|pirate|syndicate|thief|raider|rogue|maquis/i],
  ["Trader", /trader|merchant|salesman|broker|businessman|menial/i],
  ["Civilian", /civilian|colonist|farmer|villager/i],
  ["Spiritual", /vedek|priest|spiritual|monk/i]
];
function tagLoad() {
  try {
    const t = JSON.parse(localStorage.getItem(TAGKEY));
    return t && typeof t === "object" ? t : {};
  } catch (e) {
    return {};
  }
}
function tagStore(t) {
  try {
    localStorage.setItem(TAGKEY, JSON.stringify(t));
    return true;
  } catch (e) {
    return false;
  }
}
let npcF = (() => {
  try {
    const raw = localStorage.getItem(NFKEY);
    if (raw === null) return {bookOnly: typeof modeNow === "function" && modeNow() === "learn"};
    const f = JSON.parse(raw);
    return f && typeof f === "object" ? f : {};
  } catch (e) {
    return {};
  }
})();
function nfSave() {
  try {
    localStorage.setItem(NFKEY, JSON.stringify(npcF));
  } catch (e) {}
}
const tagClean = s =>
  String(s)
    .split(",")
    .map(x => x.trim().replace(/\s+/g, " ").slice(0, 30))
    .filter(Boolean);
let SPECIES_NAMES = null;
function speciesNames() {
  if (SPECIES_NAMES) return SPECIES_NAMES;
  const m = new Map();
  DATA.filter(x => x.section === "species").forEach(x => {
    m.set(x.title.toLowerCase(), x.title);
    const t = typeof spInfo === "function" ? (spInfo(x.title) || {}).trait : "";
    if (t)
      m.set(
        String(t)
          .toLowerCase()
          .replace(/ \(.*$/, ""),
        x.title
      );
  });
  (typeof GEN_EXTRA_SPECIES !== "undefined" ? GEN_EXTRA_SPECIES : []).forEach(x => m.set(x[0].toLowerCase(), x[0]));
  return (SPECIES_NAMES = m);
}
const NF_GROUP = {
  "Starfleet and the Federation": "Starfleet",
  "Klingon Defense Force": "Klingon Empire",
  "Mercenaries and pirates": "Mercenaries and Pirates",
  "Bajoran Militia": "Bajor",
  "Tal Shiar": "Romulan Star Empire",
  "Obsidian Order": "Cardassian Union",
  Maquis: "The Maquis",
  "Borg Collective": "The Borg Collective",
  Civilian: "Civilians"
};
function userTagsOf(e) {
  return e.lib ? list(e.npc.tags) : list(tagLoad()[e.id]);
}
function npcTags(e) {
  const n = e.npc || {},
    sp = speciesNames(),
    text = [e.title, list(n.traits).join(" "), e.summary, e.group].join(" ");
  if (e.ship)
    return {type: ["Starship"], who: [], source: [e.lib ? "My NPCs" : "Book"], group: [e.group], species: [], role: [], tag: userTagsOf(e)};
  const isCreature = n.creature || n.category === "creature" || e.group === "Creatures";
  const species = list(n.traits)
    .map(t => sp.get(String(t).toLowerCase()))
    .filter(Boolean);
  return {
    who: isCreature ? [] : [n.named ? "Named character" : "Generic"],
    type: [isCreature ? "Creature" : {minor: "Minor", notable: "Notable", major: "Major"}[n.category] || "Other"],
    source: [e.lib ? "My NPCs" : e.homemade ? "Homemade" : "Book"],
    group: [(g => NF_GROUP[g] || g)(e.lib ? (n.group && n.group !== "My NPCs" ? n.group : "Ungrouped") : e.group)],
    species: isCreature ? [] : [...new Set(species)].slice(0, 1),
    role: isCreature ? [] : NF_ROLES.filter(r => r[1].test(text)).map(r => r[0]),
    tag: userTagsOf(e)
  };
}
function npcPass(e) {
  const t = npcTags(e);
  if (npcF.bookOnly && t.source[0] === "Homemade") return false;
  return NF_DIMS.every(([k]) => !list(npcF[k]).length || npcF[k].some(v => t[k].includes(v)));
}
function npcApplyTags() {
  const ut = tagLoad();
  DATA.forEach(e => {
    if (e.section !== "npcs") return;
    if (!e._kw) e._kw = list(e.keywords).slice();
    e.keywords = e._kw.concat(e.lib ? list(e.npc.tags) : list(ut[e.id]));
  });
}
const NF_TYPES = ["Minor", "Notable", "Major", "Creature", "Starship", "Other"];
function npcBarHtml() {
  const all = DATA.filter(e => e.section === "npcs" && !e.hide),
    seen = {};
  NF_DIMS.forEach(([k]) => (seen[k] = new Map()));
  all.forEach(e => {
    const t = npcTags(e);
    NF_DIMS.forEach(([k]) => t[k].forEach(v => seen[k].set(v, (seen[k].get(v) || 0) + 1)));
  });
  const shown = all.filter(npcPass).length,
    chips = NF_DIMS.reduce((s, [k]) => s + list(npcF[k]).length, 0),
    on = chips + (npcF.bookOnly ? 1 : 0);
  const rows = NF_DIMS.filter(([k]) => seen[k].size > 1 || list(npcF[k]).length)
    .map(
      ([k, label]) =>
        '<div class="frow"><span class="flab">' +
        label +
        "</span>" +
        [...seen[k].keys()]
          .sort((a, b) => (k === "type" ? NF_TYPES.indexOf(a) - NF_TYPES.indexOf(b) : a.localeCompare(b)))
          .map(v => {
            const p = list(npcF[k]).includes(v);
            return (
              '<button class="chip' +
              (p ? " on" : "") +
              '" aria-pressed="' +
              p +
              '" data-nf="' +
              k +
              '" data-v="' +
              esc(v) +
              '">' +
              esc(v) +
              ' <span class="sub">' +
              seen[k].get(v) +
              "</span></button>"
            );
          })
          .join("") +
        "</div>"
    )
    .join("");
  return (
    '<section class="panel xwide npcBar"><h2 class="strip c2">Find or make NPCs</h2><div class="pbody">' +
    '<div class="cardBtns"><button class="btn pri" data-gen="1">Make an NPC</button><button class="btn" data-gen="ai">Describe an NPC</button><button class="chip' +
    (npcF.bookOnly ? " on" : "") +
    '" aria-pressed="' +
    !!npcF.bookOnly +
    '" data-nfbook="1" title="Hide homemade NPCs. Your own saved NPCs still show.">Book only <span class="sub">(and My NPCs)</span></button><span class="sub" aria-live="polite">Showing ' +
    shown +
    " of " +
    all.length +
    "</span>" +
    (on ? '<button class="lnk" data-nfclear="1">Clear filters</button>' : "") +
    "</div>" +
    "<details" +
    (chips ? " open" : "") +
    "><summary>Filters" +
    (chips ? " (" + chips + " on)" : "") +
    '</summary><p class="sub">Pick any chips. Within a row, any match counts; across rows, all must match. Add your own tags from an NPC\'s sheet.</p>' +
    rows +
    "</details></div></section>"
  );
}
document.addEventListener("click", ev => {
  const c = ev.target.closest("[data-nf],[data-nfclear],[data-gen],[data-nfbook]");
  if (!c || !c.closest("#cols")) return;
  if (c.dataset.gen) {
    if (c.dataset.gen === "ai") aiGenDlg();
    else genDlg();
    return;
  }
  if (c.dataset.nfbook) {
    npcF.bookOnly = !npcF.bookOnly;
  } else if (c.dataset.nfclear) {
    npcF = {};
  } else {
    const k = c.dataset.nf,
      v = c.dataset.v,
      l = list(npcF[k]);
    npcF[k] = l.includes(v) ? l.filter(x => x !== v) : l.concat(v);
  }
  nfSave();
  const open = !!document.querySelector(".npcBar details[open]");
  render();
  const d = document.querySelector(".npcBar details");
  if (d && open) d.open = true;
  const again = c.dataset.nfbook
    ? document.querySelector(".npcBar [data-nfbook]")
    : document.querySelector('.npcBar [data-nf="' + (c.dataset.nf || "") + '"][data-v="' + CSS.escape(c.dataset.v || "") + '"]') ||
      document.querySelector(".npcBar [data-gen]");
  if (again) again.focus();
});
function tagEditorHtml(e) {
  return (
    '<label for="npcTagIn">Your tags</label><div class="addRow"><input id="npcTagIn" type="text" maxlength="200" value="' +
    esc(userTagsOf(e).join(", ")) +
    '" placeholder="ambush, season 2, comic relief"><button class="btn" data-t="save" data-npc="' +
    esc(e.id) +
    '">Save tags</button></div><p class="sub" id="tagMsg" aria-live="polite">Separate tags with commas. Filter by them in the NPC list.</p>'
  );
}
onDrawer("t", b => {
  const e = byId[b.dataset.npc];
  if (!e) return;
  const tags = [...new Set(tagClean($("#npcTagIn").value))].slice(0, 20);
  if (e.lib) {
    const l = libLoad(),
      i = l.findIndex(x => x.id === e.npc.id);
    if (i >= 0) {
      l[i].tags = tags;
      libStore(l);
    }
    e.npc.tags = tags;
  } else {
    const t = tagLoad();
    if (tags.length) t[e.id] = tags;
    else delete t[e.id];
    tagStore(t);
  }
  npcApplyTags();
  $("#tagMsg").textContent = tags.length ? "Saved " + tags.length + " tag" + (tags.length === 1 ? "" : "s") + "." : "Tags cleared.";
  if (e.lib) libInject();
  else if (section === "npcs" && !tokens.length) render();
});
npcApplyTags();
