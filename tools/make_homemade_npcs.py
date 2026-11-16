"""Builds data/npcs_homemade.json: generic TNG-era NPCs made with the Core Rulebook's NPC rules (pp. 348-350).
Our own creations, not from any book. Every NPC is checked against the recipe before it is written."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
A = ["control", "fitness", "presence", "daring", "insight", "reason"]; D = ["command", "engineering", "medicine", "conn", "security", "science"]
SP = {}
for f in ("species_core", "species_a", "species_b"):
    for e in json.loads((root / f"data/{f}.json").read_text()): SP[e["name"]] = e
W = {r[0]: {"name": r[0][0].upper() + r[0][1:], "type": r[1], "injury": r[2].replace(" or ", "/"), "severity": int(r[3]), "size": r[4], "qualities": r[5], "escalation": 0}
     for e in json.loads((root / "data/gear.json").read_text()) if e["id"] == "weapons-table" for r in e["table"]["rows"]}
TAL = {t["name"]: t for t in json.loads((root / "data/talents.json").read_text())}
def species_bonus(sp, human_picks):
    t = SP[sp]["attributes"].lower()
    if "any three" in t: return human_picks
    return [a for a in A if a in t]
def species_rule(sp):
    ab = SP[sp].get("ability") or {}
    if not ab.get("text") or any(w in ab["text"] for w in ("Stress", "Determination")): return []   # Core p. 348: those don't apply to NPCs
    return [{"name": ab["name"] + " (species)", "text": ab["text"]}]
def tal(name):
    t = TAL[name]; return {"name": name, "text": t["text"] + " (Talent, Core p. " + str(t["page"]) + ".)"}
def rule(name, text): return {"name": name, "text": text}
def build(n):
    cat, sp = n["cat"], n["species"]
    if cat == "minor": base = dict(zip(n["attr"], [9, 9, 8, 8, 7, 7])); dep = dict(zip(n["dept"], [2, 2, 1, 1, 0, 0]))
    elif cat == "notable": base = dict(zip(n["attr"], [10, 9, 9, 8, 8, 7])); dep = dict(zip(n["dept"], [3, 2, 2, 1, 1, 0]))
    else: base = dict(n["attr"]); dep = dict(n["dept"])
    for a in species_bonus(sp, n.get("human", [])): base[a] += 1
    pt = 0 if cat == "minor" else 3 if cat == "notable" else 6 + len(n["values"])
    out = {"id": "hm-" + n["name"].lower().replace(" ", "-").replace(",", ""), "name": n["name"], "category": cat, "group": n["group"], "page": 0, "homemade": True, "era": "TNG",
           "blurb": n["blurb"], "traits": [SP[sp].get("trait") or sp] + n["traits"], "values": n.get("values", []), "focuses": n.get("focuses", []),
           "personalThreat": pt, "protection": n.get("protection", 0), "attributes": {a: base[a] for a in A}, "departments": {d: dep[d] for d in D},
           "attacks": [W[w] for w in n["weapons"]], "special": species_rule(sp) + n["special"], "notes": n.get("notes", "")}
    check(out, n); return out
def check(o, n):
    at, dp, cat = o["attributes"], o["departments"], o["category"]
    assert len(at) == 6 and len(dp) == 6, o["name"]
    if cat == "minor": assert sum(at.values()) == 51 and sorted(dp.values()) == [0, 0, 1, 1, 2, 2] and 1 <= len(n["special"]) <= 2 + 1, o["name"]
    if cat == "notable": assert sum(at.values()) == 54 and sorted(dp.values()) == [0, 1, 1, 2, 2, 3] and len(o["values"]) == 1 and 2 <= len(o["focuses"]) <= 3 and 2 <= len(n["special"]) <= 3 and o["personalThreat"] == 3, o["name"]
    if cat == "major":
        assert sum(at.values()) == 59 and max(at.values()) <= 12 and sum(dp.values()) == 16 and max(dp.values()) <= 5 and min(dp.values()) >= 1, (o["name"], sum(at.values()), sum(dp.values()))
        assert 2 <= len(o["values"]) <= 4 and len(o["focuses"]) <= 6 and len(n["special"]) == 4 and o["personalThreat"] == 6 + len(o["values"]), o["name"]
    assert all(a["name"] for a in o["attacks"]), o["name"]
fam = lambda task: rule("Familiarity", "When attempting " + task + ", reduce the Difficulty by 2, to a minimum of 0.")
prof = lambda task: rule("Proficiency", "When attempting " + task + ", the first bonus d20 is free.")
guid = lambda how: rule("Guidance", "When assisting another NPC " + how + ", re-roll the assist die.")
subs = lambda how: rule("Substitution", how)
NPCS = [
 # Starfleet and the Federation
 dict(name="Starfleet Security Officer", cat="minor", species="Human", human=["fitness", "daring", "control"], group="Starfleet and the Federation", traits=["Starfleet Officer", "Security Division"],
      attr=["fitness", "daring", "control", "insight", "presence", "reason"], dept=["security", "conn", "command", "medicine", "engineering", "science"], weapons=["Unarmed strike", "Phaser type-2"],
      special=[guid("in a firefight or a search")], blurb="A gold-shirt on away team duty: steady, alert, and first through the door."),
 dict(name="Starfleet Field Medic", cat="minor", species="Bolian", group="Starfleet and the Federation", traits=["Starfleet Officer", "Medical Division"],
      attr=["insight", "control", "reason", "presence", "fitness", "daring"], dept=["medicine", "science", "security", "command", "conn", "engineering"], weapons=["Unarmed strike", "Phaser type-1", "Anesthetic hypospray"],
      special=[prof("first aid or triage under fire")], blurb="An away team medic who keeps people breathing until they reach sickbay."),
 dict(name="Starfleet Engineer", cat="minor", species="Tellarite", group="Starfleet and the Federation", traits=["Starfleet Officer", "Operations Division"],
      attr=["reason", "control", "fitness", "insight", "daring", "presence"], dept=["engineering", "science", "conn", "security", "command", "medicine"], weapons=["Unarmed strike", "Phaser type-1"],
      special=[fam("routine repairs or diagnostics on Federation technology")], blurb="An engineering crewman who can coax one more hour out of anything with a power coupling."),
 dict(name="Federation Colonist", cat="minor", species="Human", human=["fitness", "insight", "control"], group="Starfleet and the Federation", traits=["Colonist", "Civilian"],
      attr=["fitness", "insight", "control", "reason", "daring", "presence"], dept=["engineering", "medicine", "science", "command", "conn", "security"], weapons=["Unarmed strike"],
      special=[fam("tasks about farming, building or surviving on their colony world")], blurb="A settler on a frontier world: practical, stubborn, and wary of outsiders bringing trouble."),
 dict(name="Starfleet Chief of Security", cat="notable", species="Andorian", group="Starfleet and the Federation", traits=["Starfleet Officer", "Chief of Security"],
      attr=["daring", "fitness", "control", "presence", "insight", "reason"], dept=["security", "command", "conn", "engineering", "medicine", "science"], weapons=["Unarmed strike", "Phaser type-2", "Phaser rifle (type-3)"],
      values=["The crew's safety comes before my comfort or theirs"], focuses=["Hand Phasers", "Security Systems", "Tactics"],
      special=[prof("Security tasks to secure an area or protect someone"), rule("Lead by Example", "When a Minor NPC under this officer's command attempts a task they just succeeded at, the Minor NPC may re-roll one d20.")],
      blurb="A seasoned security chief who plans for the worst and takes every breach personally."),
 dict(name="Federation Diplomat", cat="notable", species="Betazoid", group="Starfleet and the Federation", traits=["Diplomat"],
      attr=["presence", "insight", "reason", "control", "daring", "fitness"], dept=["command", "science", "medicine", "conn", "engineering", "security"], weapons=["Unarmed strike"],
      values=["Every conflict has a version that ends at the table"], focuses=["Diplomacy", "Negotiation", "Cultural Studies"],
      special=[fam("persuading someone who has already agreed to talk"), rule("Read the Room", "Once per scene, this NPC may ask the GM one question about the mood or intentions of the people present, as if 1 Momentum had been spent on Obtain Information.")],
      blurb="A Federation envoy who reads a negotiating table better than most people read a padd."),
 dict(name="Rogue Starfleet Admiral", cat="major", species="Human", human=["presence", "control", "insight"], group="Starfleet and the Federation", traits=["Starfleet Officer", "Flag Officer", "Conspirator"],
      attr={"control": 11, "fitness": 7, "presence": 11, "daring": 8, "insight": 9, "reason": 10}, dept={"command": 5, "engineering": 1, "medicine": 1, "conn": 2, "security": 4, "science": 3},
      values=["The Federation must be protected, even from itself", "Rules are for people who don't know what's coming", "I've buried too many crews to trust anyone"], focuses=["Starfleet Protocol", "Politics", "Strategy", "Intelligence Networks", "Persuasion"],
      weapons=["Unarmed strike", "Phaser type-2"],
      special=[rule("Supreme Authority", "When this NPC gives an order to Starfleet personnel, they may spend 1 Threat to make refusing it a task with Difficulty +1 for the refuser."), rule("Contingency Plans", "Once per scene, spend 2 Threat to reveal that this NPC prepared for the current situation: create a trait or bring in a Minor NPC ally, without a task."),
               tal("Bolster"), prof("social tasks using Starfleet rank or regulations")],
      blurb="A decorated admiral quietly running an off-the-books operation for what they believe is the greater good."),
 # The Maquis
 dict(name="Maquis Raider", cat="minor", species="Bajoran", group="The Maquis", traits=["Maquis"],
      attr=["daring", "fitness", "control", "insight", "reason", "presence"], dept=["security", "conn", "engineering", "command", "medicine", "science"], weapons=["Unarmed strike", "Phaser type-2", "Knife or dagger"],
      special=[rule("Hit and Run", "After making an Attack, this NPC may spend 1 Threat to move one zone as a free action.")], blurb="A colonist turned fighter, defending the Demilitarized Zone in a patched-up raider."),
 dict(name="Maquis Cell Leader", cat="notable", species="Human", human=["daring", "presence", "insight"], group="The Maquis", traits=["Maquis", "Former Starfleet Officer"],
      attr=["daring", "presence", "insight", "control", "fitness", "reason"], dept=["command", "conn", "security", "engineering", "medicine", "science"], weapons=["Unarmed strike", "Phaser type-2"],
      values=["Starfleet traded our homes for a treaty; we'll take them back"], focuses=["Small Craft", "Guerrilla Tactics", "Starfleet Protocol"],
      special=[subs("When flying a small craft through dangerous terrain, this NPC may use Command instead of Conn."), fam("tasks to predict or evade Starfleet patrols")],
      blurb="An ex-Starfleet officer who knows exactly how the people chasing them think."),
 # Orion Syndicate
 dict(name="Orion Syndicate Enforcer", cat="minor", species="Orion", group="Orion Syndicate", traits=["Orion Syndicate", "Enforcer"],
      attr=["fitness", "daring", "presence", "control", "insight", "reason"], dept=["security", "command", "conn", "engineering", "medicine", "science"], weapons=["Unarmed strike", "Disruptor pistol", "Blade"],
      special=[rule("Intimidating", "When this NPC makes a threat, the target's next task to resist or defy them is +1 Difficulty.")], blurb="Muscle for the Syndicate: polite until told otherwise."),
 dict(name="Orion Syndicate Boss", cat="major", species="Orion", group="Orion Syndicate", traits=["Orion Syndicate", "Crime Boss"],
      attr={"control": 9, "fitness": 8, "presence": 11, "daring": 9, "insight": 11, "reason": 8}, dept={"command": 5, "engineering": 1, "medicine": 1, "conn": 2, "security": 4, "science": 3},
      values=["Everyone owes me something; most of them just don't know it yet", "Loyalty is a contract, and contracts are enforced"], focuses=["Intimidation", "Smuggling", "Negotiation", "Seduction", "Underworld Contacts"],
      weapons=["Unarmed strike", "Disruptor pistol", "Knife or dagger"],
      special=[rule("Bodyguards", "When this NPC is targeted by an Attack and a Minor NPC ally is in the same zone, spend 1 Threat to have the ally become the target instead."), rule("Leverage", "Once per scene, spend 2 Threat to reveal that this NPC knows a damaging secret about a character present: create a trait reflecting it."),
               rule("Guile and Cunning", "When attempting a task to deceive or manipulate, this NPC may re-roll one d20."), prof("tasks to strike a deal or set terms")],
      blurb="Runs a Syndicate operation out of a lounge on a busy station, where every favour is a debt."),
 # Bajor
 dict(name="Bajoran Resistance Veteran", cat="notable", species="Bajoran", group="Bajor", traits=["Bajoran Resistance"],
      attr=["daring", "insight", "control", "fitness", "reason", "presence"], dept=["security", "conn", "engineering", "command", "medicine", "science"], weapons=["Unarmed strike", "Phase pistol", "Particle rifle"],
      values=["I didn't survive the Occupation to bow to anyone"], focuses=["Explosives", "Ambush Tactics", "Survival"],
      special=[rule("Ambush", "In the first round of combat, if this NPC attacks before being noticed, the target cannot use Reactions against it."), fam("tasks to hide, sabotage or move unseen")],
      blurb="A survivor of the Occupation who still sleeps with a weapon in reach."),
 # Cardassian Union
 dict(name="Obsidian Order Agent", cat="notable", species="Cardassian", group="Cardassian Union", traits=["Obsidian Order", "Intelligence Operative"],
      attr=["insight", "control", "presence", "reason", "daring", "fitness"], dept=["security", "command", "science", "engineering", "conn", "medicine"], weapons=["Unarmed strike", "Disruptor pistol"],
      values=["Everyone is guilty of something; my job is to find out what"], focuses=["Interrogation", "Surveillance", "Deception"],
      special=[rule("Patience of the Order", "When this NPC succeeds at a task to observe or investigate, gain 1 bonus Momentum, used only on Obtain Information."), prof("tasks to lie or keep a cover story")],
      blurb="A quiet observer who notices everything and forgets nothing."),
 # The Breen
 dict(name="Breen Soldier", cat="minor", species="Breen", group="Breen Confederacy", traits=["Breen Militia"],
      attr=["fitness", "control", "daring", "insight", "reason", "presence"], dept=["security", "engineering", "conn", "science", "command", "medicine"], weapons=["Unarmed strike", "Disruptor rifle"],
      special=[rule("Refrigeration Suit", "Ignores cold environments, and gains Protection 1 against Stun injuries.")], protection=1,
      blurb="A silent figure in a refrigeration suit; nobody outside the Confederacy knows what is inside."),
 # Pakleds
 dict(name="Pakled Crewman", cat="minor", species="Pakled", group="Pakleds", traits=["Pakled"],
      attr=["fitness", "daring", "insight", "control", "presence", "reason"], dept=["engineering", "security", "conn", "command", "medicine", "science"], weapons=["Unarmed strike", "Disruptor pistol"],
      special=[rule("Borrowed Technology", "Once per scene, spend 1 Threat to reveal a piece of stolen gear that helps right now: create a trait for it.")],
      blurb="A cheerful crewman who wants your ship's things and does not understand why you won't share."),
 # Nausicaans
 dict(name="Nausicaan Mercenary", cat="minor", species="Nausicaan", group="Mercenaries and Pirates", traits=["Mercenary"],
      attr=["fitness", "daring", "presence", "control", "insight", "reason"], dept=["security", "conn", "command", "engineering", "medicine", "science"], weapons=["Unarmed strike", "Blade", "Disruptor pistol"],
      special=[rule("Brawler", "Unarmed and melee Attacks by this NPC gain +1 severity.")], blurb="A towering hired fighter who settles disagreements quickly."),
 dict(name="Independent Freighter Captain", cat="notable", species="Human", human=["presence", "daring", "insight"], group="Mercenaries and Pirates", traits=["Freighter Captain", "Civilian"],
      attr=["presence", "daring", "insight", "control", "fitness", "reason"], dept=["conn", "command", "engineering", "security", "medicine", "science"], weapons=["Unarmed strike", "Phase pistol"],
      values=["My ship, my crew, my rules"], focuses=["Small Craft", "Haggling", "Smuggling"],
      special=[rule("Knows a Shortcut", "When piloting through a region they have travelled before, reduce the Difficulty by 1."), prof("tasks to talk their way past inspections")],
      blurb="An independent hauler who'll carry nearly anything, as long as nobody asks too many questions."),
 dict(name="Yridian Information Broker", cat="notable", species="Yridian", group="Mercenaries and Pirates", traits=["Information Broker"],
      attr=["insight", "presence", "control", "reason", "daring", "fitness"], dept=["command", "science", "security", "engineering", "conn", "medicine"], weapons=["Unarmed strike", "Phase pistol"],
      values=["Everything is for sale, especially the truth"], focuses=["Negotiation", "Rumours", "Computers"],
      special=[rule("Everything Has a Price", "When a character spends Momentum to Obtain Information from this NPC, each question costs 1 Momentum less (minimum 1) if they also pay something the NPC wants."), fam("tasks to find out who knows what")],
      blurb="Sells secrets by the gram and always keeps a copy."),
 # Romulans
 dict(name="Romulan Warbird Commander", cat="major", species="Romulan", group="Romulan Star Empire", traits=["Romulan Imperial Fleet", "Commanding Officer"],
      attr={"control": 11, "fitness": 8, "presence": 10, "daring": 8, "insight": 9, "reason": 10}, dept={"command": 5, "engineering": 2, "medicine": 1, "conn": 3, "security": 3, "science": 2},
      values=["The Empire endures because we never show our hand", "A trap is only wasted if they see it"], focuses=["Starship Tactics", "Cloaking Technology", "Deception", "Romulan Politics"],
      weapons=["Unarmed strike", "Disruptor pistol"],
      special=[rule("Counter-Ploy", "When a player character creates an advantage against this NPC's ship, spend 2 Threat to reveal it was anticipated: the advantage becomes a complication instead."),
               rule("Cloak and Strike", "When this NPC's ship decloaks to attack, the first Attack that round gains 1 bonus Momentum."), tal("Bold (X)"), prof("Command tasks to coordinate a ship's crew in combat")],
      notes="Bold (X): Command.", blurb="A patient warbird commander who prefers victories the enemy never sees coming."),
 # Borg
 dict(name="Borg Drone", cat="minor", species="Human", human=["fitness", "control", "reason"], group="The Borg Collective", traits=["Borg Drone", "Cybernetic"],
      attr=["fitness", "control", "reason", "daring", "insight", "presence"], dept=["engineering", "security", "science", "conn", "command", "medicine"], weapons=["Unarmed strike", "Bludgeon"],
      special=[rule("Adaptation", "After a type of energy weapon has hit any drone in this scene twice, spend 2 Threat: drones now ignore Attacks from that weapon type for the rest of the scene."), rule("Hive Mind", "Drones cannot be persuaded, intimidated or deceived, and act together: when one assists another, re-roll the assist die.")],
      notes="Any species can be assimilated; this one was once Human. Assimilation tubules count as the bludgeon.", blurb="A cybernetic drone of the Collective: silent, relentless, indifferent until you get in the way."),
 # Holograms
 dict(name="Rogue Hologram", cat="notable", species="Hologram", human=["presence", "fitness", "daring"], group="Holodeck and Holograms", traits=["Hologram", "Malfunctioning"],
      attr=["presence", "fitness", "daring", "insight", "control", "reason"], dept=["security", "command", "science", "conn", "engineering", "medicine"], weapons=["Unarmed strike", "Blade"],
      values=["This world is real, and you are the ones who don't belong"], focuses=["Period Combat", "Holodeck Systems", "Intimidation"],
      special=[rule("Holodeck Safeties Off", "While the safeties are off, this NPC's Attacks are Deadly, and it may spend 1 Threat to reshape the scenery into a trait."), rule("Photonic Body", "Cannot leave the holodeck or holo-emitter range. Ignores injuries that only hurt living bodies, such as poison or vacuum.")],
      blurb="A holodeck character who has decided the program is real and the crew are the intruders."),
]
out = [build(n) for n in NPCS]
(root / "data/npcs_homemade.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(len(out), "homemade NPCs:", {c: sum(1 for o in out if o["category"] == c) for c in ("minor", "notable", "major")})
