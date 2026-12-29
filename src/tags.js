// ---- NPC tags and filters (GM only). Automatic tags from each NPC, plus your own tags on any NPC (kept on this device; library NPCs carry theirs in the export file).
const TAGKEY = "sta.npcTags",
  NFKEY = "sta.npcFilter";
const NF_DIMS = [
  ["type", "Type"],
  ["who", "Who"],
  ["source", "Source"],
  ["group", "Group"],
  ["quadrant", "Quadrant"],
  ["fed", "Federation"],
  ["era", "Era"],
  ["book", "Book"],
  ["weapons", "Weapons"],
  ["values", "Values"],
  ["ability", "Abilities"],
  ["scale", "Ship size"],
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
    const saved = localStorage.getItem(NFKEY);
    if (saved === null) return {bookOnly: false};
    const f = JSON.parse(saved);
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
// the quadrant an NPC comes from (her ask, 12-24): by its group, else its species' Memory Alpha facts (data/species_lore.json,
// approved 12-25; a species with none gets no quadrant chip). Earth's sector sits on the Alpha and Beta line
const NF_QUAD_GROUP = {
  Starfleet: ["Alpha", "Beta"], "Federation (Starfleet)": ["Alpha", "Beta"], "Cardassian Union": ["Alpha"], "Ferengi Alliance": ["Alpha"], Bajor: ["Alpha"],
  "The Maquis": ["Alpha"], "Klingon Empire": ["Beta"], "Romulan Star Empire": ["Beta"], Dominion: ["Gamma"], "The Borg Collective": ["Delta"]
};
// the era an NPC or ship belongs to (her ask, 12-24). Only ones clearly tied to an era get one; the rest are timeless and
// show under every era (her call). The NPC maker's NPCs take the campaign's era (TNG when none is set). Book ships: by their class's service era
const NF_ERAS = ["22nd century", "23rd century", "24th century", "25th century", "32nd century"];
const NF_ERA_CODE = {ENT: "22nd century", TOS: "23rd century", TNG: "24th century", PIC: "25th century", DIS32: "32nd century"};
const NF_SHIP_ERA = {
  "ship-constitution-class": ["23rd century"],
  "ship-d7-battlecruiser": ["23rd century"],
  "ship-tliss-class-bird-of-prey": ["23rd century"],
  "ship-brel-class-bird-of-prey": ["23rd century", "24th century"],
  "ship-galaxy-class": ["24th century"],
  "ship-dderidex-class-warbird": ["24th century"],
  "ship-galor-class-cruiser": ["24th century"],
  "ship-dkora-class-marauder": ["24th century"],
  "ship-jemhadar-attack-ship": ["24th century"],
  "ship-jemhadar-battlecruiser": ["24th century"],
  "ship-runabout": ["24th century"]
};
const nfEraOf = (e, n, grp) =>
  e.ship ? NF_SHIP_ERA[e.id] || [] : n.era ? [NF_ERA_CODE[String(n.era).toUpperCase()]].filter(Boolean) : grp === "Dominion" ? ["24th century"] : [];
// more filters (her ask, 12-24): the book, what it fights with, whether it has values (social scenes), notable
// abilities, and a ship's size
const nfBookOf = (e, n) => (e.lib ? [] : [n.book === "qs" || e.source ? "Quickstart Guide" : "Core Rulebook"]);
function nfWeaponsOf(n) {
  const a = list(n.attacks);
  if (!a.length) return [];
  const ranged = a.some(w => /ranged/i.test(w.type || "")),
    out = [ranged ? "Ranged" : "Melee only"];
  if (a.some(w => /deadly/i.test(w.injury || ""))) out.push("Can deal Deadly");
  return out;
}
const NF_ABILITIES = [
  ["Telepathy or empathy", /telepath|empath|mind.?meld/i],
  ["Cloaking", /cloak/i],
  ["Shapeshifting", /shape.?shift|morphogenic|changeling/i],
  ["Stealth", /stealth|camoufl|hidden \d|ambush/i],
  ["Tough or armoured", /natural protection|armou?r|durab|resilient|sturdy|massive/i],
  ["Regenerates", /regenerat|fast recovery/i],
  ["Venom or toxin", /venom|toxi|poison/i]
];
const nfAbilitiesOf = n => {
  const t = list(n.special)
    .map(s => (s.name || s) + " " + (s.text || ""))
    .concat(list(n.attacks).map(a => a.name + " " + (a.qualities || "")))
    .join(" ");
  return NF_ABILITIES.filter(([, re]) => re.test(t)).map(([l]) => l);
};
const nfScaleOf = sc => (!sc ? [] : sc <= 3 ? ["Small (Scale 1 to 3)"] : sc <= 5 ? ["Medium (Scale 4 and 5)"] : ["Large (Scale 6 and up)"]);
const nfQuadOf = (group, species) => NF_QUAD_GROUP[group] || [...new Set(species.reduce((a, s) => a.concat(loreQuads(s)), []))];
// Federation membership (her ask, 12-24): Starfleet's people are; otherwise the species' Memory Alpha line (common.js loreFed)
const nfFedOf = (group, species) => (/^(Starfleet|Federation)/.test(group || "") ? ["Member"] : [...new Set(species.map(loreFed).filter(Boolean))].slice(0, 1));
function userTagsOf(e) {
  return e.lib ? list(e.npc.tags) : list(tagLoad()[e.id]);
}
function npcTags(e) {
  const n = e.npc || {},
    sp = speciesNames(),
    text = [e.title, list(n.traits).join(" "), e.summary, e.group].join(" ");
  if (e.ship)
    return {type: ["Starship"], who: [], source: [e.lib ? "My NPCs" : "Book"], group: [e.group], quadrant: nfQuadOf((e.ship || {}).group, []), fed: nfFedOf((e.ship || {}).group, []), era: nfEraOf(e, n, ""), book: nfBookOf(e, e.ship), weapons: [], values: [], ability: nfAbilitiesOf(e.ship), scale: nfScaleOf(e.ship.scale), species: [], role: [], tag: userTagsOf(e)};
  const isCreature = n.creature || n.category === "creature" || e.group === "Creatures";
  const species = list(n.traits)
    .map(t => sp.get(String(t).toLowerCase()))
    .filter(Boolean);
  const grp = (g => NF_GROUP[g] || g)(e.lib ? (n.group && n.group !== "My NPCs" ? n.group : "Ungrouped") : e.group);
  return {
    who: isCreature ? [] : [n.named ? "Named character" : "Generic"],
    type: [isCreature ? "Creature" : {minor: "Minor", notable: "Notable", major: "Major"}[n.category] || "Other"],
    source: [e.lib ? "My NPCs" : "Book"],
    group: [grp],
    quadrant: isCreature ? [] : nfQuadOf(grp, species),
    fed: isCreature ? [] : nfFedOf(grp, species),
    era: nfEraOf(e, n, grp),
    book: nfBookOf(e, n),
    weapons: nfWeaponsOf(n),
    values: isCreature ? [] : [list(n.values).length ? "Has values" : "No values"],
    ability: nfAbilitiesOf(n),
    scale: [],
    species: isCreature ? [] : [...new Set(species)].slice(0, 1),
    role: isCreature ? [] : NF_ROLES.filter(r => r[1].test(text)).map(r => r[0]),
    tag: userTagsOf(e)
  };
}
function npcPass(e) {
  const t = npcTags(e);
  // Book only: just the books' NPCs, hiding your saved and generated ones (My NPCs); the homemade list went 12-24
  if (npcF.bookOnly && t.source[0] !== "Book") return false;
  // a timeless NPC (no era) shows under every era
  return NF_DIMS.every(([k]) => !list(npcF[k]).length || (k === "era" && !t.era.length) || npcF[k].some(v => t[k].includes(v)));
}
function npcApplyTags() {
  const ut = tagLoad();
  DATA.forEach(e => {
    if (e.section !== "npcs") return;
    if (!e._kw) e._kw = list(e.keywords).slice();
    e.keywords = e._kw.concat(e.lib ? list(e.npc.tags) : list(ut[e.id]));
  });
}
const NF_TYPES = ["Minor", "Notable", "Major", "Creature", "Starship", "Other"],
  NF_QUADS = ["Alpha", "Beta", "Gamma", "Delta"];
function npcBarHtml() {
  const all = DATA.filter(e => e.section === "npcs" && !e.hide),
    seen = {};
  NF_DIMS.forEach(([k]) => (seen[k] = new Map()));
  all.forEach(e => {
    const t = npcTags(e);
    NF_DIMS.forEach(([k]) => t[k].forEach(v => seen[k].set(v, (seen[k].get(v) || 0) + 1)));
    if (!t.era.length) NF_ERAS.forEach(v => seen.era.set(v, (seen.era.get(v) || 0) + 1)); // timeless: counted in every era
  });
  NF_ERAS.forEach(v => seen.era.has(v) || seen.era.set(v, 0));
  const shown = all.filter(npcPass).length,
    chips = NF_DIMS.reduce((s, [k]) => s + list(npcF[k]).length, 0),
    on = chips + (npcF.bookOnly ? 1 : 0);
  const rows = NF_DIMS.filter(([k]) => seen[k].size > 1 || list(npcF[k]).length)
    .map(
      ([k, label]) =>
        html`<div class="frow"><span class="flab">${raw(label)}</span>${[...seen[k].keys()]
          .sort((a, b) => (k === "type" ? NF_TYPES.indexOf(a) - NF_TYPES.indexOf(b) : k === "quadrant" ? NF_QUADS.indexOf(a) - NF_QUADS.indexOf(b) : k === "era" ? NF_ERAS.indexOf(a) - NF_ERAS.indexOf(b) : k === "scale" ? a.localeCompare(b) * -1 : a.localeCompare(b)))
          .map(v => {
            const p = list(npcF[k]).includes(v);
            return html`<button class="chip${p ? " on" : ""}" aria-pressed="${raw(p)}" data-nf="${k}" data-v="${v}">${v} <span class="sub">${raw(seen[k].get(v))}</span></button>`;
          })}</div>`
    )
    .join("");
  return html`<section class="panel xwide npcBar"><h2 class="strip c2">Find or make NPCs</h2><div class="pbody"><div class="cardBtns">
    <button class="btn pri" data-gen="1">Make an NPC</button><button class="btn" data-gen="ai">Describe an NPC</button><button class="btn" data-castopen="npc">Recurring NPCs</button><button class="btn" data-castopen="sup">Supporting cast</button>
    <button class="chip${npcF.bookOnly ? " on" : ""}" aria-pressed="${String(!!npcF.bookOnly)}" data-nfbook="1" title="Show only NPCs from the books. Hides your saved and generated NPCs (My NPCs).">Book only
    </button><span class="sub" aria-live="polite">Showing ${raw(shown)} of ${all.length}</span>
    ${on ? html`<button class="lnk" data-nfclear="1">Clear filters</button>` : ""}</div><details${chips ? " open" : ""}>
    <summary>Filters${chips ? raw(" (" + chips + " on)") : ""}</summary>
    <p class="sub">Pick any chips. Within a row, any match counts; across rows, all must match. Add your own tags from an NPC's sheet.</p>
    ${raw(rows)}</details></div></section>`;
}
document.addEventListener("click", ev => {
  const c = ev.target.closest("[data-nf],[data-nfclear],[data-gen],[data-nfbook],[data-castopen]");
  if (!c || !c.closest("#cols")) return;
  if (c.dataset.castopen) return castDlg(c.dataset.castopen); // cast.js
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
  return html`<label for="npcTagIn">Your tags</label><div class="addRow">
    <input id="npcTagIn" type="text" maxlength="200" value="${userTagsOf(e).join(", ")}" placeholder="ambush, season 2, comic relief">
    <button class="btn" data-t="save" data-npc="${e.id}">Save tags</button></div>
    <p class="sub" id="tagMsg" aria-live="polite">Separate tags with commas. Filter by them in the NPC list.</p>`;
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
