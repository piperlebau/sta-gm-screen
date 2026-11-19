// ---- My NPC library: saved on this device for every campaign; shown first in the NPC list; export and import as a file
const LIBKEY = "sta.npcLibrary";
function libLoad() {
  try {
    const l = JSON.parse(localStorage.getItem(LIBKEY));
    return Array.isArray(l) ? l : [];
  } catch (e) {
    return [];
  }
}
function libStore(l) {
  try {
    localStorage.setItem(LIBKEY, JSON.stringify(l));
    return true;
  } catch (e) {
    return false;
  }
}
const LIBLABEL = {minor: "Minor NPC", notable: "Notable NPC", major: "Major NPC", creature: "Creature"};
function libInject() {
  for (let i = DATA.length - 1; i >= 0; i--)
    if (DATA[i].lib) {
      delete byId[DATA[i].id];
      DATA.splice(i, 1);
    }
  libLoad()
    .slice()
    .reverse()
    .forEach(n => {
      const e = {
        id: "lib-" + n.id,
        section: "npcs",
        group: "My NPCs",
        title: n.name,
        cost: LIBLABEL[n.category] || "NPC",
        summary: n.blurb || "",
        page: 0,
        keywords: list(n.traits).concat(
          list(n.attacks).map(a => a.name),
          list(n.special).map(s => s.name),
          ["my npc", "library"]
        ),
        npc: n,
        lib: true
      };
      DATA.unshift(e);
      byId[e.id] = e;
    });
  if (typeof npcApplyTags === "function") npcApplyTags();
  if (typeof section !== "undefined" && section === "npcs") render();
}
function libFromChar(c) {
  return {
    id:
      c.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || uid(),
    name: c.name,
    category: ["minor", "notable", "major"].includes(c.kind) ? c.kind : "creature",
    group: "My NPCs",
    blurb: (c.notes || "").split("\n")[0].slice(0, 200),
    traits: list(c.traits),
    values: list(c.values),
    focuses: list(c.focuses),
    personalThreat: c.pthreatMax || 0,
    protection: c.protection || 0,
    attributes: Object.assign({}, c.attributes),
    departments: Object.assign({}, c.departments),
    attacks: JSON.parse(JSON.stringify(list(c.attacks))),
    special: JSON.parse(JSON.stringify(list(c.special))),
    notes: c.notes || "",
    saved: new Date().toISOString().slice(0, 10)
  };
}
function libSaveChar(c) {
  return libSaveNpc(libFromChar(c));
}
function libSaveNpc(src) {
  const n = JSON.parse(JSON.stringify(src));
  n.id =
    String(n.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || uid();
  n.saved = new Date().toISOString().slice(0, 10);
  const l = libLoad(),
    i = l.findIndex(x => x.name.toLowerCase() === n.name.toLowerCase());
  if (i >= 0 && !n.tags && l[i].tags) n.tags = l[i].tags;
  if (i >= 0) l[i] = n;
  else l.push(n);
  if (!libStore(l)) return "This browser would not save the library.";
  libInject();
  return i >= 0 ? "Updated " + n.name + " in My NPCs." : "Saved " + n.name + " to My NPCs.";
}
function libRemove(id) {
  libStore(libLoad().filter(x => x.id !== id));
  libInject();
}
function libExport() {
  return JSON.stringify(
    {
      app: "sta-gm-screen",
      kind: "npc-library",
      exported: new Date().toISOString(),
      npcs: libLoad(),
      tags: typeof tagLoad === "function" ? tagLoad() : {}
    },
    null,
    1
  );
}
function libImport(text) {
  let d = null;
  try {
    d = JSON.parse(text);
  } catch (e) {}
  const incoming = d && d.kind === "npc-library" && Array.isArray(d.npcs) ? d.npcs : null;
  if (!incoming) return "That isn't an NPC library file from this screen.";
  const ok = incoming
    .filter(n => n && n.name && n.attributes && n.departments)
    .map(n => Object.assign({}, n, {id: String(n.id || n.name).slice(0, 80), name: String(n.name).slice(0, 80)}));
  const l = libLoad();
  ok.forEach(n => {
    const i = l.findIndex(x => x.name.toLowerCase() === n.name.toLowerCase());
    if (i >= 0) l[i] = n;
    else l.push(n);
  });
  if (!libStore(l)) return "This browser would not save the library.";
  if (d.tags && typeof d.tags === "object" && typeof tagStore === "function") {
    const t = tagLoad();
    Object.entries(d.tags).forEach(([k, v]) => {
      if (Array.isArray(v)) t[String(k).slice(0, 80)] = v.map(String).slice(0, 20);
    });
    tagStore(t);
  }
  libInject();
  return "Added or updated " + ok.length + " NPC" + (ok.length === 1 ? "" : "s") + ". My NPCs now has " + l.length + ".";
}
libInject();
