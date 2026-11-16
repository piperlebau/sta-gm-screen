// Builds data/npcs_homemade2.json with the NPC maker (src/npcgen.js), then checks every NPC against the Core recipe (pp. 348-352).
// Canon species and animal names; all stats are homemade.
const fs = require("fs"), path = require("path"), vm = require("vm"), root = path.join(__dirname, "..");
const J = f => JSON.parse(fs.readFileSync(path.join(root, "data", f), "utf8"));
const ctxObj = {console}; vm.createContext(ctxObj);
vm.runInContext(fs.readFileSync(path.join(root, "src/npcgen.js"), "utf8").replace(/\/\/ ---- GM dialog[\s\S]*$/, "") + "\nthis.genNpc = genNpc;", ctxObj);
const A = ["control", "fitness", "presence", "daring", "insight", "reason"], SP = {};
["species_core.json", "species_a.json", "species_b.json"].forEach(f => J(f).forEach(e => SP[e.name] = e));
const W = {}; J("gear.json").filter(e => e.id === "weapons-table").forEach(e => e.table.rows.forEach(r => W[r[0]] = {name: r[0][0].toUpperCase() + r[0].slice(1), type: r[1], injury: r[2].replace(" or ", "/"), severity: +r[3], size: r[4], qualities: r[5] || "", escalation: 0}));
const ctx = {species: n => { const e = SP[n]; if(!e) return null; const t = e.attributes.toLowerCase(), names = A.filter(a => t.includes(a)); let b = {fixed: names, choose: 0, from: []};
    if(/any three|any 3/.test(t)) b = {fixed: [], choose: 3, from: A.slice()}; else if(t.includes("either")){ const ei = t.indexOf("either"); b = {fixed: names.filter(a => t.indexOf(a) < ei), choose: 1, from: names.filter(a => t.indexOf(a) > ei)}; }
    return {trait: (e.trait || n).replace(/ \(.*$/, ""), b, ability: e.ability}; }, weapon: n => W[n] || null};
const P = (name, tier, aff, role, rank, species, keywords, blurb, extra) => Object.assign({kind: "person", name, tier, aff, role, rank, species, keywords, blurb, seed: name.length}, extra || {});
const C = (name, tier, ctype, size, keywords, blurb) => ({kind: "creature", name, tier, ctype, size, keywords, blurb, seed: name.length});
const LIST = [
 P("Klingon Bekk", "minor", "Klingon Defense Force", "soldier", "Bekk", "Klingon", "brawler", "An enlisted Klingon trooper, loud, proud and keen to prove it in a fight."),
 P("Klingon Ship Captain", "notable", "Klingon Defense Force", "command", "Captain", "Klingon", "veteran, blade, leader", "Commands a Bird-of-Prey and expects honour, songs and a good fight from every mission."),
 P("Tal Shiar Interrogator", "notable", "Tal Shiar", "spy", "Senior Agent", "Romulan", "interrogator, liar", "Asks pleasant questions in a quiet room, and always knows more than they say."),
 P("Cardassian Gil Technician", "minor", "Cardassian Union", "engineer", "Gil", "Cardassian", "", "Keeps Cardassian systems running and reports every irregularity upward."),
 P("Cardassian Dal", "notable", "Cardassian Union", "soldier", "Dal", "Cardassian", "tactics, armored", "A field officer who runs patrols by the book and expects the book to win."),
 P("Ferengi Clerk", "minor", "Ferengi Alliance", "trader", "Clerk", "Ferengi", "", "Counts latinum, files contracts, and dreams of owning the shop."),
 P("Ferengi Smuggler", "notable", "Ferengi Alliance", "trader", "Merchant", "Ferengi", "smuggler, liar", "Runs a cargo hold with more hidden compartments than honest ones."),
 P("Jem'Hadar Second", "notable", "Dominion", "soldier", "Jem'Hadar Second", "Jem'Hadar", "veteran", "Second in a Jem'Hadar unit; obeys the First, watches the Vorta, and never hesitates."),
 P("Vorta Negotiator", "notable", "Dominion", "diplomat", "Vorta Overseer", "Vorta", "liar, diplomat", "Smiles warmly while relaying the Founders' terms, which are never negotiable."),
 P("Bajoran Vedek", "notable", "Civilian", "spiritual", "", "Bajoran", "devout, counsel", "A senior cleric whose sermons can calm a crowd or start a protest.", {group: "Bajor", trait: "Bajoran Clergy"}),
 P("Bajoran Militia Deputy", "minor", "Bajoran Militia", "security", "Corporal", "Bajoran", "", "Keeps order on a station promenade or a provincial market."),
 P("Starfleet Counselor", "notable", "Starfleet", "medic", "Lieutenant", "Betazoid", "counselor, telepath", "Ship's counselor who senses what people won't say aloud."),
 P("Starfleet Science Officer", "minor", "Starfleet", "science", "Ensign", "Vulcan", "", "A junior scientist with a tricorder and a list of anomalies to catalogue."),
 P("Starfleet Shuttle Pilot", "minor", "Starfleet", "pilot", "Ensign", "Human", "pilot", "Flies the away team down and, if needed, back up through the storm."),
 P("Starfleet Starship Captain", "major", "Starfleet", "command", "Captain", "Human", "leader, diplomat, tactics", "Commands another Federation starship: an ally, a rival, or a superior with other orders."),
 P("Maquis Saboteur", "minor", "Maquis", "engineer", "Fighter", "Bajoran", "explosives", "Plants charges on Cardassian supply depots and slips away before they blow."),
 P("Orion Syndicate Assassin", "notable", "Orion Syndicate", "spy", "Enforcer", "Orion", "assassin, blade", "Closes the Syndicate's accounts permanently."),
 P("Breen Thot", "major", "Breen Confederacy", "command", "Thot", "Breen", "tactics, armored", "A Breen commander whose silence is more frightening than any threat.", {group: "Breen Confederacy"}),
 P("Kazon Raider", "minor", "Mercenaries and pirates", "criminal", "", "Kazon", "brawler", "A young sect warrior desperate to earn a name by taking what others have.", {group: "Kazon Sects", trait: "Kazon Sect Member"}),
 P("Hirogen Hunter", "notable", "Mercenaries and pirates", "security", "", "Hirogen", "hunter, armored, rifle", "Stalks the most dangerous prey it can find and keeps trophies of the kill.", {group: "Hirogen", trait: "Hirogen Hunter"}),
 P("Vidiian Harvester", "notable", "Civilian", "medic", "", "Vidiian", "", "Desperate to survive the Phage, takes the organs others won't give.", {group: "Vidiian Sodality", trait: "Vidiian Sodality", values: ["Survival justifies any harvest"]}),
 P("Gorn Mercenary", "minor", "Mercenaries and pirates", "soldier", "Mercenary", "Gorn", "brawler", "Big, patient and very hard to stop once it decides to charge."),
 P("Tholian Envoy", "notable", "Civilian", "diplomat", "", "Tholian", "", "Delivers the Tholian Assembly's position exactly on time and never deviates from it.", {group: "Tholian Assembly", trait: "Tholian Assembly"}),
 P("Lissepian Smuggler", "minor", "Mercenaries and pirates", "criminal", "", "Lissepian", "smuggler, pilot", "Flies a battered freighter and knows every customs officer's price.", {trait: "Smuggler"}),
 C("Cardassian Vole Infestation", "minor", "swarm", "tiny", "chew", "Six-legged vermin that chew through station wiring and breed in the walls."),
 C("Regulan Bloodworm", "minor", "parasite", "tiny", "host, hide", "A soft, boneless worm; a byword for disgusting, and a nasty infection risk."),
 C("Le-matya", "notable", "predator", "medium", "venomous, camouflaged", "A Vulcan desert predator with poisoned claws."),
 C("Ceti Eel", "notable", "parasite", "tiny", "host, hide, heat", "A burrowing larva that crawls into the ear and bends the host's will."),
 C("Kolar Beast", "notable", "predator", "large", "horns, tough", "A big game animal hunted for sport; it hunts back."),
 C("Wompat", "minor", "pet", "small", "", "A small, affectionate pet that does not like strangers."),
 C("Tarkalean Hawk", "minor", "flyer", "small", "agile", "A swift bird of prey prized by falconers."),
 C("Andorian Ice-Bore", "notable", "burrower", "large", "cold, armored", "Tunnels through Andoria's ice; meeting one in its tunnel is a bad day."),
 C("Denebian Slime Devil", "notable", "venomous", "medium", "ooze, spit", "Shapeless, foul and acidic; its name is an insult for good reason."),
 C("Crystalline Entity", "major", "energy", "huge", "space, vacuum, menacing", "A vast crystalline lattice that strips planets of all life. Use with care.")
];
const out = LIST.map(o => { const n = ctxObj.genNpc(o, ctx); n.id = "hm2-" + n.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"); delete n.generated; if(o.kind === "creature") n.era = "TNG"; return n; });
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), bad = [];
out.forEach((n, i) => { const at = n.attributes, dp = n.departments, rules = n.special.filter(s => !/\(species\)$/.test(s.name)).length, o = LIST[i];
  if(Object.values(at).some(v => v < 1 || v > 12)) bad.push(n.name + ": attribute out of range");
  if(!o.kind || o.kind === "person"){
    const want = {minor: [51, 6, [1, 2]], notable: [54, 9, [2, 3]], major: [59, 16, [4, 4]]}[n.category];
    if(sum(at) !== want[0]) bad.push(n.name + ": attributes " + sum(at)); if(sum(dp) !== want[1]) bad.push(n.name + ": departments " + sum(dp));
    if(rules < want[2][0] || rules > want[2][1]) bad.push(n.name + ": rules " + rules);
    if(n.category === "notable" && (n.values.length !== 1 || n.focuses.length < 2 || n.focuses.length > 3 || n.personalThreat !== 3)) bad.push(n.name + ": notable shape");
    if(n.category === "major" && (n.values.length < 2 || n.values.length > 4 || n.focuses.length > 6 || n.personalThreat !== 6 + n.values.length || Math.min(...Object.values(dp)) < 1 || Math.max(...Object.values(dp)) > 5)) bad.push(n.name + ": major shape");
    if(n.category === "minor" && (n.values.length || n.focuses.length || n.personalThreat)) bad.push(n.name + ": minor shape");
  } else if(n.personalThreat !== {minor: 0, notable: 3, major: 6 + n.values.length}[n.category]) bad.push(n.name + ": creature Personal Threat");
  if(!n.attacks.length) bad.push(n.name + ": no attacks"); });
if(bad.length){ console.error(bad.join("\n")); process.exit(1); }
fs.writeFileSync(path.join(root, "data/npcs_homemade2.json"), JSON.stringify(out, null, 1));
console.log("wrote", out.length, "NPCs:", out.filter(n => !n.creature).length, "people,", out.filter(n => n.creature).length, "creatures");
