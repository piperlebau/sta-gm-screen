// ---- NPC maker: builds a rules-legal NPC (Core pp. 348-352) from simple choices and keywords. Pure core (genNpc) + GM dialog.
// Species without published game stats get a homemade bonus, clearly labelled. Creature rules are paraphrased from Core pp. 350-352.
const GEN_EXTRA_SPECIES = [
  // canon species with no 2e stats in Core or the Species Sourcebook: [name, +1s (our guess, or "any" for any three), description in
  // our own words, where seen (Memory Alpha), era, and the book that now prints their +1s (Allies and Adversaries: Gorn p. 64,
  // Tholian p. 96, Borg p. 40, where the GM picks any three)]
  [
    "Acamarian",
    ["control", "daring", "presence"],
    "Clan-based people of Acamar III; feuds between clans can run for generations.",
    "The Next Generation, Lower Decks",
    "tng"
  ],
  [
    "Angosian",
    ["reason", "insight", "control"],
    'Peaceful, intellectual people of Angosia III. Their Tarsian War veterans were altered into super-soldiers: add keywords like "veteran" and "stealth" for one.',
    "The Next Generation",
    "tng"
  ],
  [
    "Antedian",
    ["control", "daring", "fitness"],
    "Fish-like people from Antede III who fall into a trance to endure space travel.",
    "The Next Generation, Lower Decks",
    "tng"
  ],
  [
    "Antican",
    ["daring", "fitness", "insight"],
    "Large, furry carnivores from Antica, bitter enemies of the Selay.",
    "The Next Generation, Deep Space Nine",
    "tng"
  ],
  [
    "Ba'ku",
    ["control", "insight", "presence"],
    "Ageless pacifist farmers who shun advanced technology; their planet's rings keep them young.",
    "Insurrection",
    "tng"
  ],
  [
    "Bandi",
    ["presence", "insight", "control"],
    "Deneb IV builders who secretly used a captured space creature to make Farpoint Station.",
    "The Next Generation",
    "tng"
  ],
  [
    "Dopterian",
    ["control", "insight", "presence"],
    "Unscrupulous cousins of the Ferengi; like them, they can't be read by telepaths.",
    "The Next Generation, Deep Space Nine",
    "tng"
  ],
  [
    "Dosi",
    ["presence", "daring", "insight"],
    "Gamma Quadrant traders who negotiate so aggressively that deals can turn deadly.",
    "Deep Space Nine",
    "tng"
  ],
  [
    "Gorn",
    ["daring", "fitness", "reason"],
    "Cold-blooded reptilians, about two metres tall and far stronger than most humanoids.",
    "Lower Decks and earlier series",
    "after",
    "Allies and Adversaries"
  ],
  [
    "Hekaran",
    ["reason", "insight", "control"],
    "Scientists of Hekaras II, a Federation world, who proved that warp travel was damaging their region of space.",
    "The Next Generation",
    "tng"
  ],
  [
    "Hirogen",
    ["daring", "fitness", "insight"],
    "Huge Delta Quadrant hunters with sharp senses; their whole culture centres on the hunt.",
    "Voyager",
    "tng"
  ],
  [
    "Karemma",
    ["insight", "presence", "reason"],
    "Gamma Quadrant traders, an economic power within the Dominion.",
    "Deep Space Nine, Lower Decks",
    "tng"
  ],
  [
    "Kazon",
    ["daring", "fitness", "presence"],
    "Delta Quadrant warriors split into rival sects; young males must prove themselves to earn a name.",
    "Voyager",
    "tng"
  ],
  ["Krenim", ["reason", "control", "insight"], "A Delta Quadrant empire with advanced temporal science.", "Voyager", "tng"],
  [
    "Lissepian",
    ["presence", "insight", "control"],
    "Traders known for always paying their bills, often go-betweens for the Cardassians.",
    "Deep Space Nine",
    "tng"
  ],
  [
    "Malcorian",
    ["insight", "reason", "control"],
    "A people on the edge of warp flight; many believe their world is the centre of the universe.",
    "The Next Generation",
    "tng"
  ],
  [
    "Malon",
    ["daring", "fitness", "reason"],
    "Delta Quadrant industrialists whose freighters dump toxic waste in other people's space.",
    "Voyager",
    "tng"
  ],
  [
    "Mintakan",
    ["reason", "insight", "control"],
    "Bronze Age proto-Vulcans of Mintaka III; rational and peaceful.",
    "The Next Generation",
    "tng"
  ],
  [
    "Paradan",
    ["reason", "control", "insight"],
    "Gamma Quadrant makers of perfect replicants; their scent changes with their mood.",
    "Deep Space Nine, Voyager",
    "tng"
  ],
  [
    "Selay",
    ["fitness", "daring", "control"],
    "Cobra-like reptilian carnivores, long-time enemies of the Anticans.",
    "The Next Generation",
    "tng"
  ],
  [
    "Sheliak",
    ["control", "reason", "presence"],
    "Non-humanoid beings who deal with other species only through exact treaty terms.",
    "The Next Generation",
    "tng"
  ],
  ["Skrreea", ["fitness", "insight", "presence"], "Matriarchal farmers from the Gamma Quadrant.", "Deep Space Nine", "tng"],
  [
    "Talarian",
    ["daring", "fitness", "presence"],
    "A rigidly patriarchal warrior culture with strict traditions; they wear gloves to touch aliens.",
    "The Next Generation, Deep Space Nine",
    "tng"
  ],
  [
    "Tholian",
    ["control", "daring", "fitness"],
    "Crystalline non-humanoids who prize punctuality and accuracy and fiercely guard their borders.",
    "earlier series; mentioned in The Next Generation and Deep Space Nine",
    "tng",
    "Allies and Adversaries"
  ],
  ["Trabe", ["control", "presence", "reason"], "Former masters of the Kazon, who kept the sects fighting each other.", "Voyager", "tng"],
  [
    "Ullian",
    ["insight", "presence", "reason"],
    "Gentle telepathic historians who can recover lost memories.",
    "The Next Generation",
    "tng"
  ],
  [
    "Vidiian",
    ["control", "insight", "reason"],
    "Ravaged by the Phage for two thousand years, they harvest organs from other species to survive.",
    "Voyager",
    "tng"
  ],
  [
    "Wadi",
    ["daring", "insight", "presence"],
    "Gamma Quadrant visitors obsessed with games of chance.",
    "Deep Space Nine, Lower Decks",
    "tng"
  ],
  [
    "Satarran",
    ["fitness", "control", "insight"],
    "Very strong, tough people of Sothis III, at war with the Lysians; they once wiped a starship crew's memories to make it fight for them.",
    "The Next Generation",
    "tng"
  ],
  [
    "Lysian",
    ["control", "daring", "reason"],
    "People of the Lysian Alliance, in a decades-long war with the Satarrans; their weapons are about a century behind the Federation's.",
    "The Next Generation",
    "tng"
  ],
  [
    "Borg",
    "any",
    "Cybernetic drones of the Collective, linked in one hive mind and directed by the Borg Queen.",
    "The Next Generation, Voyager, First Contact",
    "tng",
    "Allies and Adversaries"
  ]
];
const GEN_AFF = {
  Starfleet: {
    ranks: [
      "Crewman",
      "Petty Officer",
      "Chief Petty Officer",
      "Ensign",
      "Lieutenant (junior grade)",
      "Lieutenant",
      "Lieutenant Commander",
      "Commander",
      "Captain",
      "Admiral"
    ],
    sp: "Human",
    arm: ["Phaser type-1", "Phaser type-2"],
    heavy: "Phaser rifle (type-3)",
    trait: "Starfleet Officer",
    value: "The Prime Directive is not a suggestion"
  },
  "Klingon Defense Force": {
    ranks: ["Bekk", "Lieutenant", "Commander", "Captain", "General"],
    sp: "Klingon",
    arm: ["Disruptor pistol", "Knife or dagger"],
    heavy: "Heavy blade (bat'leth)",
    trait: "Klingon Warrior",
    armor: 1,
    value: "Today is a good day to die, but not cheaply"
  },
  "Romulan Star Empire": {
    ranks: ["Uhlan", "Centurion", "Subcommander", "Commander", "Admiral"],
    sp: "Romulan",
    arm: ["Disruptor pistol"],
    heavy: "Disruptor rifle",
    trait: "Romulan Military",
    value: "Trust no one fully, least of all allies"
  },
  "Tal Shiar": {
    ranks: ["Agent", "Senior Agent", "Chairman"],
    sp: "Romulan",
    arm: ["Disruptor pistol"],
    heavy: "Disruptor rifle",
    trait: "Tal Shiar",
    value: "Every secret is a weapon"
  },
  "Cardassian Union": {
    ranks: ["Garresh", "Gil", "Glinn", "Dal", "Gul", "Legate"],
    sp: "Cardassian",
    arm: ["Disruptor pistol"],
    heavy: "Disruptor rifle",
    trait: "Cardassian Guard",
    armor: 1,
    value: "The State comes before the self"
  },
  "Obsidian Order": {
    ranks: ["Operative", "Senior Operative", "Director"],
    sp: "Cardassian",
    arm: ["Disruptor pistol"],
    trait: "Obsidian Order",
    value: "Everyone has something to hide"
  },
  "Ferengi Alliance": {
    ranks: ["Menial", "Clerk", "Merchant", "DaiMon"],
    sp: "Ferengi",
    arm: ["Phase pistol"],
    trait: "Ferengi Businessman",
    value: "Every deal has an angle"
  },
  Dominion: {
    ranks: ["Jem'Hadar Third", "Jem'Hadar Second", "Jem'Hadar First", "Vorta Overseer"],
    sp: "Jem'Hadar",
    arm: ["Jem'Hadar plasma rifle", "Blade"],
    heavy: "Jem'Hadar plasma rifle",
    trait: "Dominion",
    armor: 1,
    value: "Obedience brings victory"
  },
  "Bajoran Militia": {
    ranks: ["Crewman", "Corporal", "Sergeant", "Lieutenant", "Captain", "Major", "Colonel"],
    sp: "Bajoran",
    arm: ["Phaser type-2"],
    heavy: "Phaser rifle (type-3)",
    trait: "Bajoran Militia",
    value: "Bajor will never be occupied again"
  },
  Maquis: {
    ranks: ["Recruit", "Fighter", "Cell leader"],
    sp: "Human",
    arm: ["Phaser type-2"],
    heavy: "Phaser rifle (type-3)",
    trait: "Maquis",
    value: "The Federation abandoned us; we will not abandon each other"
  },
  "Breen Confederacy": {
    ranks: ["Soldier", "Officer", "Thot"],
    sp: "Breen",
    arm: ["Disruptor pistol"],
    heavy: "Disruptor rifle",
    trait: "Breen Militia",
    armor: 1,
    value: "Say nothing, give nothing"
  },
  "Orion Syndicate": {
    ranks: ["Thug", "Enforcer", "Lieutenant", "Boss"],
    sp: "Orion",
    arm: ["Disruptor pistol", "Knife or dagger"],
    trait: "Orion Syndicate",
    value: "Loyalty is bought and paid for"
  },
  "Mercenaries and pirates": {
    ranks: ["Hireling", "Mercenary", "Lieutenant", "Captain"],
    sp: "Nausicaan",
    arm: ["Disruptor pistol", "Blade"],
    heavy: "Disruptor rifle",
    trait: "Mercenary",
    value: "Money first, questions never"
  },
  "Borg Collective": {ranks: ["Drone"], sp: "Borg", arm: ["Unarmed strike"], trait: "Borg Drone", armor: 2, value: "Resistance is futile"},
  Civilian: {
    ranks: ["", "Official", "Elder", "Magistrate"],
    sp: "Human",
    arm: ["Unarmed strike"],
    trait: "Civilian",
    value: "Home and family come first"
  }
};
// group flavour: values and named special rules in our own words, built on the Core rule types (pp. 349-350)
const GF = (name, type, t, extra) => [
  name + " (" + type + ")",
  {
    Familiarity: "When " + t + ", reduce the Difficulty by 2, to a minimum of 0.",
    Proficiency: "When " + t + ", the first bonus d20 is free.",
    Guidance: "When assisting another NPC " + t + ", re-roll the assist die.",
    Threatening: "When " + t + " and buying extra d20s with Threat, re-roll one d20.",
    "Additional Threat Spent": "When " + t + ", may spend 1 Threat to " + extra + ".",
    Substitution: "When " + t + ", may use " + extra + " instead.",
    homemade: t
  }[type]
];
const GEN_FLAV = {
  Starfleet: {
    values: ["Explore first, shoot last", "Every crewmate matters", "Duty before comfort", "Regulations exist for a reason"],
    rules: [
      GF("Starfleet Training", "Familiarity", "following a standard Starfleet procedure"),
      GF("Away Team Drills", "Guidance", "on an away mission"),
      GF("Steady Under Fire", "Proficiency", "acting while under fire")
    ]
  },
  "Klingon Defense Force": {
    values: ["Glory is earned in battle", "A warrior keeps their word", "Never show weakness", "My House's honour is my own"],
    rules: [
      GF("Blood Fury", "Threatening", "making a melee attack"),
      GF("Battle Cry", "Additional Threat Spent", "making an attack", "make the target's next task 1 Difficulty harder"),
      GF("Hunter's Instinct", "Proficiency", "tracking or ambushing a foe")
    ]
  },
  "Romulan Star Empire": {
    values: ["The Empire endures", "Never reveal your full hand", "Patience wins wars", "Watch your allies closest"],
    rules: [
      GF("Hidden Purpose", "Familiarity", "concealing their true intentions"),
      GF("Ambush Doctrine", "Proficiency", "attacking from concealment"),
      GF("Suspicious Mind", "Guidance", "to spot a lie or a trap")
    ]
  },
  "Tal Shiar": {
    values: ["Loyalty is proven, never assumed", "Every secret is a weapon", "Fear is a tool"],
    rules: [
      GF("Interrogator", "Familiarity", "extracting information from a captive"),
      GF("Cover Identity", "Substitution", "persuading someone while in disguise", "Control + Security"),
      GF(
        "Informants Everywhere",
        "Additional Threat Spent",
        "they meet someone new",
        "reveal they already know one secret about that person"
      )
    ]
  },
  "Cardassian Union": {
    values: ["The State is the family", "Order above all", "Every failure has a culprit", "Duty is remembered"],
    rules: [
      GF("Cardassian Discipline", "Guidance", "under a superior's orders"),
      GF("Interrogation Methods", "Familiarity", "questioning a prisoner"),
      GF("Thorough Records", "Proficiency", "searching or recalling official records")
    ]
  },
  "Obsidian Order": {
    values: ["Everyone is watched", "The Order decides what is true", "Patience reveals all"],
    rules: [
      GF("Surveillance", "Familiarity", "following or watching someone unseen"),
      GF("Cover Identity", "Substitution", "lying about who they are", "Control + Security"),
      GF("Pressure Points", "Threatening", "intimidating or interrogating someone")
    ]
  },
  "Ferengi Alliance": {
    values: ["Profit is its own reward", "Never pay full price", "A contract is a contract", "Family is good for business"],
    rules: [
      GF("Haggler", "Familiarity", "negotiating a price"),
      GF("Ears for Opportunity", "Proficiency", "listening in or noticing a valuable detail"),
      GF("Everyone Has a Price", "Additional Threat Spent", "offering a bribe", "have the target look the other way for the scene")
    ]
  },
  Dominion: {
    values: ["The Founders are gods", "Obedience is strength", "Fear nothing, question nothing"],
    rules: [
      GF("Born for War", "Proficiency", "making an attack"),
      GF("Unit Discipline", "Guidance", "in combat"),
      ["Immune to Fear", "Cannot be intimidated or frightened into retreating."]
    ]
  },
  "Bajoran Militia": {
    values: ["Bajor first", "The Prophets walk with us", "Never again occupied", "We protect our own"],
    rules: [
      GF("Resistance Tactics", "Proficiency", "setting or springing an ambush"),
      GF("Faith Under Fire", "Guidance", "while protecting other Bajorans"),
      GF("Knows Every Tunnel", "Familiarity", "moving through Bajoran ground or stations")
    ]
  },
  Maquis: {
    values: ["Our homes are worth any risk", "The Federation forgot us", "Every cell protects the others", "Cardassians can't be trusted"],
    rules: [
      GF("Hit and Run", "Proficiency", "attacking and then withdrawing"),
      GF("Improvised Gear", "Familiarity", "jury-rigging stolen or salvaged equipment"),
      GF("Cell Loyalty", "Guidance", "alongside their own cell")
    ]
  },
  "Breen Confederacy": {
    values: ["Silence is strength", "The Confederacy keeps what it takes", "Never show your face"],
    rules: [
      GF("Cold Calculation", "Familiarity", "planning an attack or a defence"),
      GF("Strike from Nowhere", "Proficiency", "attacking a target that hasn't seen them"),
      GF("Unreadable", "Substitution", "resisting attempts to read or persuade them", "Control + Security")
    ]
  },
  "Orion Syndicate": {
    values: ["Debts are always paid", "Family first, business always", "Anyone can be bought"],
    rules: [
      GF("Blackmail", "Familiarity", "pressuring someone with a secret"),
      GF("Syndicate Muscle", "Guidance", "in a fight or a shakedown"),
      GF("Fixer", "Additional Threat Spent", "they need something illegal", "produce it from a contact")
    ]
  },
  "Mercenaries and pirates": {
    values: ["Money talks", "Live to get paid", "Nothing is free"],
    rules: [
      GF("Dirty Fighting", "Threatening", "fighting up close"),
      GF("Paid Backup", "Guidance", "in combat"),
      GF("Scavenged Gear", "Familiarity", "repairing or modifying stolen technology")
    ]
  },
  "Borg Collective": {
    values: ["Resistance is futile", "Perfection through assimilation"],
    rules: [
      GF("Collective Mind", "Guidance", "of the Collective"),
      [
        "Adaptive Shielding (homemade)",
        "After it is hit by an energy weapon, further hits this scene from the same kind of weapon have their severity reduced by 2."
      ],
      [
        "Assimilate (homemade)",
        "A successful melee hit may inject nanoprobes instead of injuring: the target gains a Poisoned-style Injury that only medical treatment removes."
      ]
    ]
  },
  Civilian: {
    values: ["Leave us in peace", "Neighbours look after neighbours", "We were here first", "Trade keeps us alive"],
    rules: [
      GF("Local Knowledge", "Familiarity", "finding their way or finding someone locally"),
      GF("Community Ties", "Guidance", "helping their own people")
    ]
  }
};
// role: attribute priority, department priority, focuses, the task its rules apply to, trait, values
const GEN_ROLE = {
  command: {
    label: "Commander",
    at: ["presence", "control", "insight", "reason", "daring", "fitness"],
    dp: ["command", "security", "conn", "science", "engineering", "medicine"],
    fo: ["Leadership", "Tactics", "Composure", "Negotiation", "Starship Tactics", "Rhetoric"],
    task: "Command tasks to direct others",
    trait: "Leader",
    values: ["My crew comes home, whatever it costs me", "A plan is only as good as its backup"]
  },
  security: {
    label: "Security",
    at: ["daring", "fitness", "control", "insight", "presence", "reason"],
    dp: ["security", "conn", "command", "engineering", "science", "medicine"],
    fo: ["Hand Phasers", "Hand-to-Hand Combat", "Small Unit Tactics", "Security Systems", "Interrogation", "Survival"],
    task: "Security tasks in combat",
    trait: "Security Officer",
    values: ["Nobody gets past me", "Threats are dealt with, not discussed"]
  },
  soldier: {
    label: "Soldier",
    at: ["fitness", "daring", "control", "presence", "insight", "reason"],
    dp: ["security", "command", "conn", "engineering", "medicine", "science"],
    fo: ["Small Unit Tactics", "Hand-to-Hand Combat", "Marksmanship", "Survival", "Demolitions", "Intimidation"],
    task: "attacks during a firefight",
    trait: "Soldier",
    values: ["Hold the line", "Orders are orders"]
  },
  engineer: {
    label: "Engineer",
    at: ["reason", "control", "insight", "fitness", "daring", "presence"],
    dp: ["engineering", "science", "conn", "security", "command", "medicine"],
    fo: ["Warp Field Mechanics", "Jury-Rigging", "Power Systems", "Transporters", "Computers", "Structural Engineering"],
    task: "Engineering tasks to repair or modify technology",
    trait: "Engineer",
    values: ["Anything can be fixed with enough time", "Never trust a system you haven't tested"]
  },
  medic: {
    label: "Medic",
    at: ["insight", "control", "reason", "presence", "fitness", "daring"],
    dp: ["medicine", "science", "command", "security", "engineering", "conn"],
    fo: ["Emergency Medicine", "Triage", "Xenobiology", "Surgery", "Pharmacology", "Psychology"],
    task: "Medicine tasks to treat the injured",
    trait: "Doctor",
    values: ["First, do no harm", "Every patient gets my best"]
  },
  science: {
    label: "Scientist",
    at: ["reason", "insight", "control", "presence", "daring", "fitness"],
    dp: ["science", "engineering", "medicine", "command", "conn", "security"],
    fo: ["Astrophysics", "Xenobiology", "Sensor Analysis", "Archaeology", "Temporal Mechanics", "Chemistry"],
    task: "Science tasks to analyse the unknown",
    trait: "Scientist",
    values: ["The data will tell us what is true", "Curiosity is worth the risk"]
  },
  pilot: {
    label: "Pilot",
    at: ["control", "daring", "reason", "insight", "fitness", "presence"],
    dp: ["conn", "engineering", "security", "command", "science", "medicine"],
    fo: ["Helm Operations", "Evasive Maneuvers", "Astronavigation", "Shuttlecraft", "Small Craft", "Starship Recognition"],
    task: "Conn tasks at the helm of a ship",
    trait: "Pilot",
    values: ["There's always a way through", "The ship is part of me"]
  },
  diplomat: {
    label: "Diplomat",
    at: ["presence", "insight", "control", "reason", "daring", "fitness"],
    dp: ["command", "science", "medicine", "security", "conn", "engineering"],
    fo: ["Diplomacy", "Negotiation", "Cultural Studies", "Linguistics", "Etiquette", "Persuasion"],
    task: "social tasks to persuade or negotiate",
    trait: "Diplomat",
    values: ["Words before weapons", "Every side has its reasons"]
  },
  spy: {
    label: "Spy",
    at: ["control", "insight", "daring", "presence", "reason", "fitness"],
    dp: ["security", "command", "science", "engineering", "conn", "medicine"],
    fo: ["Infiltration", "Deception", "Espionage", "Disguise", "Interrogation", "Computers"],
    task: "tasks to deceive or stay hidden",
    trait: "Intelligence Operative",
    values: ["The mission is all that matters", "Nobody is who they say they are"]
  },
  criminal: {
    label: "Rogue",
    at: ["daring", "control", "presence", "insight", "fitness", "reason"],
    dp: ["security", "conn", "command", "engineering", "science", "medicine"],
    fo: ["Smuggling", "Streetwise", "Intimidation", "Lockpicking", "Gambling", "Hand Phasers"],
    task: "tasks to break the law and get away with it",
    trait: "Criminal",
    values: ["Never get caught", "A debt always gets paid"]
  },
  trader: {
    label: "Trader",
    at: ["presence", "insight", "control", "reason", "daring", "fitness"],
    dp: ["command", "engineering", "science", "conn", "security", "medicine"],
    fo: ["Negotiation", "Appraisal", "Bribery", "Trade Law", "Haggling", "Streetwise"],
    task: "tasks to strike a bargain",
    trait: "Merchant",
    values: ["Profit is its own reward", "Never pay full price"]
  },
  civilian: {
    label: "Civilian",
    at: ["insight", "fitness", "control", "presence", "reason", "daring"],
    dp: ["engineering", "medicine", "science", "command", "conn", "security"],
    fo: ["Farming", "Local Knowledge", "First Aid", "Repairs", "Animal Handling", "Gossip"],
    task: "tasks drawing on local knowledge",
    trait: "Civilian",
    values: ["Leave us in peace", "Neighbours look after neighbours"]
  },
  spiritual: {
    label: "Spiritual leader",
    at: ["insight", "presence", "control", "reason", "daring", "fitness"],
    dp: ["command", "medicine", "science", "security", "conn", "engineering"],
    fo: ["Theology", "Counselling", "History", "Rhetoric", "Meditation", "Prophecy"],
    task: "tasks to inspire or comfort others",
    trait: "Spiritual Leader",
    values: ["Faith endures", "Every soul can be guided home"]
  }
};
// keyword -> effects. at/dp move to the front of the order; fo adds a focus; rule adds a special rule; wp adds a weapon; tr adds a trait; pr adds Protection
const GEN_KEYS = [
  [
    /sniper|marksman|sharpshoot/,
    {
      at: "control",
      dp: "security",
      fo: "Marksmanship",
      wp: "rifle",
      rule: ["Marksman (Proficiency)", "When making a ranged attack from cover or at long range, the first bonus d20 is free."]
    }
  ],
  [
    /brawl|fist|wrestl|bruiser|strong/,
    {
      at: "fitness",
      dp: "security",
      fo: "Hand-to-Hand Combat",
      rule: ["Brawler (Threatening)", "When making a melee attack and buying extra d20s with Threat, re-roll one d20."]
    }
  ],
  [/blade|sword|knife|bat'?leth/, {at: "daring", dp: "security", fo: "Bladed Weapons", wp: "Blade"}],
  [
    /hack|computer|slicer|code/,
    {
      at: "reason",
      dp: "engineering",
      fo: "Computers",
      rule: ["Hacker (Familiarity)", "When breaking into or controlling computer systems, reduce the Difficulty by 2, to a minimum of 0."]
    }
  ],
  [
    /telepath|psionic|mind/,
    {
      at: "insight",
      fo: "Telepathy",
      tr: "Telepathic",
      rule: [
        "Telepathy (homemade)",
        "Can sense surface emotions of anyone within Close range; reading thoughts takes an Insight + Science task the target may oppose."
      ]
    }
  ],
  [
    /pilot|helm|flyer|ace/,
    {
      at: "control",
      dp: "conn",
      fo: "Evasive Maneuvers",
      rule: ["Ace Pilot (Proficiency)", "When piloting a small craft or ship through danger, the first bonus d20 is free."]
    }
  ],
  [/medic|doctor|heal|nurse/, {at: "insight", dp: "medicine", fo: "Emergency Medicine", wp: "Anesthetic hypospray"}],
  [/scien|research|analys/, {at: "reason", dp: "science", fo: "Sensor Analysis"}],
  [/engineer|mechanic|tinker|repair/, {at: "reason", dp: "engineering", fo: "Jury-Rigging"}],
  [
    /diplomat|negotiat|ambassador|envoy/,
    {
      at: "presence",
      dp: "command",
      fo: "Negotiation",
      rule: ["Negotiator (Familiarity)", "When negotiating a deal or treaty, reduce the Difficulty by 2, to a minimum of 0."]
    }
  ],
  [
    /spy|infiltrat|sneak|stealth|assassin/,
    {
      at: "control",
      dp: "security",
      fo: "Stealth",
      rule: ["Shadow (Substitution)", "When hiding or moving unseen, may use Control + Security in place of the usual task."]
    }
  ],
  [
    /lie|liar|con |conman|grifter|decei|manipul/,
    {
      at: "presence",
      dp: "command",
      fo: "Deception",
      rule: ["Smooth Liar (Familiarity)", "When lying convincingly, reduce the Difficulty by 2, to a minimum of 0."]
    }
  ],
  [
    /leader|captain|boss|chief|command/,
    {
      at: "presence",
      dp: "command",
      fo: "Leadership",
      rule: ["Natural Leader (Guidance)", "When assisting another NPC with orders or a plan, re-roll the assist die."]
    }
  ],
  [
    /tactic|strateg/,
    {
      at: "reason",
      dp: "command",
      fo: "Tactics",
      rule: [
        "Tactician (Additional Threat Spent)",
        "When performing a Command task to direct an attack, may spend 1 Threat to give an ally a free bonus d20."
      ]
    }
  ],
  [
    /veteran|grizzled|old soldier|experienc/,
    {
      fo: "Survival",
      tr: "Veteran",
      rule: ["Veteran's Eye (Guidance)", "When helping another NPC in a dangerous situation, re-roll the assist die."]
    }
  ],
  [/rookie|green|cadet|young/, {tr: "Inexperienced"}],
  [/coward|nervous|timid|scared/, {tr: "Easily Frightened"}],
  [
    /fanatic|zealot|devout|loyal/,
    {
      tr: "Fanatical",
      rule: ["True Believer (Threatening)", "When acting for their cause and buying extra d20s with Threat, re-roll one d20."]
    }
  ],
  [/smuggl/, {at: "daring", dp: "conn", fo: "Smuggling"}],
  [/gambl|card|dabo/, {at: "insight", fo: "Gambling"}],
  [/thief|pickpocket|burglar/, {at: "control", dp: "security", fo: "Lockpicking"}],
  [
    /bodyguard|guard|protect/,
    {at: "fitness", dp: "security", fo: "Bodyguarding", rule: ["Bodyguard (Guidance)", "When protecting a charge, re-roll the assist die."]}
  ],
  [
    /hunt|track/,
    {
      at: "insight",
      dp: "security",
      fo: "Tracking",
      rule: ["Tracker (Proficiency)", "When tracking or ambushing prey, the first bonus d20 is free."]
    }
  ],
  [/armou?r|armored|heavy/, {pr: 1}],
  [/rifle|heavy weapon|gunner/, {wp: "rifle"}],
  [/grenade|explosive|demolition/, {fo: "Demolitions", wp: "Pulse grenade"}],
  [/scholar|historian|archaeolog/, {at: "reason", dp: "science", fo: "History"}],
  [/priest|vedek|monk|faith|spiritual/, {at: "insight", dp: "command", fo: "Theology"}],
  [/merchant|trader|dealer|broker/, {at: "presence", dp: "command", fo: "Appraisal"}],
  [/cyborg|implant|augment/, {tr: "Cybernetic Implants", pr: 1}],
  [/interrogat|torture/, {at: "presence", dp: "security", fo: "Interrogation"}],
  [/counsel|empath|listener/, {at: "insight", dp: "medicine", fo: "Psychology"}]
];
// ---- creatures
const GEN_CTYPE = {
  predator: {
    label: "Predator",
    at: [7, 10, 8, 10, 5, 3],
    atk: [
      ["Claws", 0, "Intense"],
      ["Bite", 1, "Piercing"]
    ],
    rules: ["threatGesture", "sense"],
    trait: "Predator",
    values: ["Hunts what runs", "Defends its kill"]
  },
  pack: {
    label: "Pack hunter",
    at: [8, 9, 6, 9, 6, 3],
    atk: [["Bite", 0, "Piercing"]],
    rules: ["coordination", "sense"],
    trait: "Pack Hunter",
    values: ["Never hunts alone", "Follows the alpha"]
  },
  grazer: {
    label: "Grazer or beast of burden",
    at: [5, 11, 6, 6, 6, 2],
    atk: [["Trample", 1, "Area"]],
    rules: ["sturdy", "threatGesture"],
    trait: "Herd Animal",
    values: ["Stampedes when frightened", "Stays with the herd"]
  },
  swarm: {
    label: "Swarm",
    at: [8, 5, 4, 8, 4, 1],
    atk: [["Swarming bites", -1, "Area"]],
    rules: ["incorporeal", "coordination"],
    trait: "Swarm",
    values: ["Consumes everything", "Drawn to warmth"]
  },
  venomous: {
    label: "Venomous",
    at: [9, 6, 5, 8, 4, 2],
    atk: [["Venomous bite", 0, "Piercing"]],
    rules: ["venom", "camouflage"],
    trait: "Venomous",
    values: ["Strikes from hiding", "Avoids anything larger"]
  },
  flyer: {
    label: "Flyer",
    at: [10, 7, 6, 9, 5, 3],
    atk: [["Talons", 0, "Intense"]],
    rules: ["flight", "hyperAgile"],
    trait: "Flying",
    values: ["Dives on the unwary", "Guards its nest"]
  },
  aquatic: {
    label: "Aquatic",
    at: [8, 9, 6, 8, 5, 3],
    atk: [["Bite", 1, "Piercing"]],
    rules: ["aquatic", "camouflage"],
    trait: "Aquatic",
    values: ["Waits beneath the surface", "Hunts by vibration"]
  },
  burrower: {
    label: "Burrower",
    at: [6, 10, 4, 7, 5, 2],
    atk: [["Mandibles", 0, "Piercing"]],
    rules: ["sense", "sturdy"],
    trait: "Burrowing",
    values: ["Erupts from below", "Shuns the light"]
  },
  parasite: {
    label: "Parasite",
    at: [9, 4, 3, 6, 4, 4],
    atk: [["Latch on", -1, ""]],
    rules: ["attach", "camouflage"],
    trait: "Parasite",
    values: ["Seeks a host", "Hides inside its prey"]
  },
  energy: {
    label: "Energy being",
    at: [8, 6, 9, 7, 7, 6],
    atk: [["Energy discharge", 0, "Area"]],
    rules: ["energy", "incorporeal"],
    trait: "Energy Being",
    values: ["Feeds on power sources", "Curious about the corporeal"]
  },
  pet: {
    label: "Domestic animal or pet",
    at: [6, 6, 9, 6, 8, 4],
    atk: [["Scratch or nip", -1, ""]],
    rules: ["sense", "toolUser"],
    trait: "Domesticated",
    values: ["Loyal to its keeper", "Easily startled"]
  }
};
const GEN_SIZE = {
  tiny: {label: "Tiny", mod: {control: 2, fitness: -4, presence: -2}, sev: 1},
  small: {label: "Small", mod: {control: 1, fitness: -2}, sev: 2},
  medium: {label: "Medium", mod: {}, sev: 3},
  large: {label: "Large", mod: {control: -1, fitness: 2, presence: 1}, sev: 4, pr: 1},
  huge: {label: "Huge", mod: {control: -2, fitness: 3, presence: 2}, sev: 5, pr: 2}
};
const GEN_CRULE = {
  // own words, from the Core special rules list (pp. 350-352)
  amphibious: [
    "Amphibious",
    "Moves freely in two environments (for example water and air) and ignores complications for being out of its element in either."
  ],
  aquatic: ["Aquatic", "In liquid it moves up to two zones with a minor action and cannot drown; out of liquid it may."],
  camouflage: ["Camouflaged 2", "Tasks to find it are 2 Difficulty harder."],
  coordination: ["Coordination", "A group of them works together (sound, sight, scent), so they can create advantages for themselves, or complications for the crew, that stand for tactics and problem-solving."],
  energy: ["Energy Based", "+2 Protection against energy like its own; anyone touching it takes a Deadly Injury, Severity 1."],
  extraordinary: ["Extraordinary Fitness 1", "Gains 1 automatic success on tasks using Fitness."],
  fastRecovery: [
    "Fast Recovery",
    "At the start of its turn, if Injured, roll a d20: at or under its Fitness, it removes an Injury (and is no longer Defeated if none remain)."
  ],
  flight: [
    "Flight",
    "Moves between zones vertically as well as horizontally; in gravity it must move each turn or fall, and falls if stunned."
  ],
  formless: ["Formless", "Can squeeze through tiny gaps or change its shape drastically."],
  hyperAgile: ["Hyper-Agile", "Ranged attacks against it are 1 Difficulty harder."],
  immuneCold: ["Immune to Cold", "Extreme cold never causes it Stress or Injuries."],
  immuneHeat: ["Immune to Heat", "Extreme heat and fire never cause it Stress or Injuries."],
  immunePain: ["Immune to Pain", "Ignores Stun Injuries and cannot be Defeated by a Stun attack."],
  immunePoison: ["Immune to Poison", "Unaffected by poisons, venoms and toxins."],
  vacuum: ["Immune to Vacuum", "Takes no Injuries from hard vacuum or pressure extremes and cannot suffocate."],
  incorporeal: ["Incorporeal", "+3 Protection (some special energy may ignore it); passes through rough terrain but not solid barriers."],
  initiative: ["Initiative 2", "Takes two turns each round."],
  menacing: ["Menacing 2", "When it enters a scene, add 2 Threat."],
  mimicry: ["Mimicry", "Can copy a sound, scent or appearance it has encountered."],
  multiLimbed: ["Multi-Limbed", "When it hits with an attack, add 1 Threat."],
  resilient: ["Resilient", "When it would suffer an Injury, roll a d20: at or under its Fitness, the Injury is ignored."],
  sense: [
    "Sense Spectrum",
    "Perceives the world in a way humanoids cannot, such as X-rays, very high sounds or subspace particles. The book sets no game effect: the GM decides what it reveals."
  ],
  sturdy: ["Sturdy", "Cannot be knocked prone."],
  threatGesture: [
    "Threat Gesture",
    "Once per encounter, an opposed Presence + Command or Security task; anyone who ties or fails is knocked prone."
  ],
  toolUser: ["Tool User", "Not self-aware, but can learn to use simple tools and devices."],
  venom: [
    "Venomous (homemade)",
    "After a successful bite, may spend 1 Threat to give the target a Poisoned Injury; they stay Defeated until treated with an antidote."
  ],
  attach: [
    "Attach (homemade)",
    "Instead of injuring, a hit means it attaches to the victim; each later turn it may attempt to take control or feed, opposed by Control + Fitness."
  ],
  massive: ["Massive (homemade)", "Must suffer three Injuries before it is Defeated."]
};
const GEN_CKEYS = [
  [/venom|poison|sting/, "venom"],
  [/camo|hid|ambush|lurk|chamele/, "camouflage"],
  [/fly|wing|soar/, "flight"],
  [/swim|water|sea|aquatic/, "aquatic"],
  [/amphib/, "amphibious"],
  [/fast|quick|swift/, "initiative"],
  [/regen|heal/, "fastRecovery"],
  [/tough|hardy|resil/, "resilient"],
  [/roar|scary|terrif|menac/, "menacing"],
  [/legs|tentacle|arms|limb/, "multiLimbed"],
  [/cold|ice|snow/, "immuneCold"],
  [/heat|fire|lava|magma/, "immuneHeat"],
  [/vacuum|space/, "vacuum"],
  [/pain|berserk/, "immunePain"],
  [/shape|ooze|formless|blob/, "formless"],
  [/mimic|copy/, "mimicry"],
  [/clever|tool/, "toolUser"],
  [/agile|dodg/, "hyperAgile"],
  [/pack|herd|hive/, "coordination"],
  [/sense|smell|echo|infra/, "sense"],
  [/energy|plasma|electric/, "energy"],
  [/parasit|host/, "attach"],
  [/strong|mighty/, "extraordinary"]
];

const GEN_GROUP = {
  Starfleet: "Starfleet and the Federation",
  "Klingon Defense Force": "Klingon Empire",
  "Mercenaries and pirates": "Mercenaries and Pirates",
  "Bajoran Militia": "Bajor",
  "Tal Shiar": "Romulan Star Empire",
  "Obsidian Order": "Cardassian Union",
  Maquis: "The Maquis",
  "Borg Collective": "The Borg Collective",
  Civilian: "Civilians"
};
// words offered by autocomplete; each must be understood by GEN_KEYS / GEN_CKEYS (feature_test checks this)
const GEN_WORDS = {
  person: [
    "sniper",
    "marksman",
    "brawler",
    "strong",
    "blade",
    "sword",
    "knife",
    "bat'leth",
    "hacker",
    "computer expert",
    "telepath",
    "pilot",
    "ace",
    "medic",
    "doctor",
    "healer",
    "scientist",
    "researcher",
    "analyst",
    "engineer",
    "mechanic",
    "diplomat",
    "negotiator",
    "ambassador",
    "spy",
    "infiltrator",
    "stealth",
    "assassin",
    "liar",
    "con artist",
    "manipulator",
    "leader",
    "captain",
    "boss",
    "tactician",
    "strategist",
    "veteran",
    "experienced",
    "rookie",
    "cadet",
    "coward",
    "nervous",
    "fanatic",
    "zealot",
    "loyal",
    "smuggler",
    "gambler",
    "thief",
    "bodyguard",
    "guard",
    "hunter",
    "tracker",
    "armored",
    "heavy",
    "rifle",
    "gunner",
    "grenade",
    "explosives",
    "scholar",
    "historian",
    "archaeologist",
    "priest",
    "vedek",
    "merchant",
    "trader",
    "broker",
    "cyborg",
    "implants",
    "interrogator",
    "counselor",
    "empath"
  ],
  creature: [
    "venomous",
    "poison",
    "sting",
    "camouflaged",
    "ambush",
    "lurker",
    "flying",
    "wings",
    "swimmer",
    "aquatic",
    "amphibious",
    "fast",
    "regenerates",
    "tough",
    "hardy",
    "menacing",
    "roar",
    "terrifying",
    "many legs",
    "tentacles",
    "cold",
    "ice",
    "heat",
    "fire",
    "lava",
    "vacuum",
    "space",
    "berserk",
    "shapeshifter",
    "ooze",
    "mimic",
    "clever",
    "tool user",
    "agile",
    "pack",
    "herd",
    "hive",
    "keen senses",
    "echolocation",
    "infrared",
    "energy",
    "electric",
    "plasma",
    "parasite",
    "host",
    "strong",
    "mighty",
    "horns",
    "tusks",
    "spit",
    "acid",
    "armored",
    "shell",
    "scales",
    "plates"
  ]
};
const GEN_CEXTRA = [/horn|tusk|gore/, /spit|acid|breath/, /armou?r|shell|scale|plate|hide/, /clever|tool/, /sense|smell|echo/];
function genKnows(word, kind) {
  const w = " " + String(word).toLowerCase().trim() + " ";
  if (w.trim().length < 2) return false;
  return kind === "creature" ? GEN_CKEYS.some(k => k[0].test(w)) || GEN_CEXTRA.some(r => r.test(w)) : GEN_KEYS.some(k => k[0].test(w));
}
function genRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const genFront = (arr, k) => {
  const i = arr.indexOf(k);
  if (i > 0) {
    arr.splice(i, 1);
    arr.unshift(k);
  }
};
const genSlug = s =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
// ctx: {species(name) -> {trait, b:{fixed, choose, from}, ability:{name,text}} | null, weapon(name) -> attack | null}
function genNpc(o, ctx) {
  return o.kind === "creature" ? genCreature(o, ctx) : genPerson(o, ctx);
}
function genPerson(o, ctx) {
  const rnd = genRng(o.seed || 1),
    tier = o.tier || "minor",
    aff = GEN_AFF[o.aff] || GEN_AFF.Civilian,
    role = GEN_ROLE[o.role] || GEN_ROLE.civilian;
  const kw = String(o.keywords || "").toLowerCase(),
    hits = GEN_KEYS.filter(k => k[0].test(" " + kw + " ")).map(k => k[1]);
  const at = (o.at || role.at).slice(),
    dp = (o.dp || role.dp).slice();
  // light variety: swap two of the lower attributes and departments (not when the order was given by hand)
  if (!o.at && rnd() < 0.5) [at[3], at[4]] = [at[4], at[3]];
  if (!o.dp && rnd() < 0.5) [dp[3], dp[4]] = [dp[4], dp[3]];
  hits
    .slice()
    .reverse()
    .forEach(h => {
      if (h.at) genFront(at, h.at);
      if (h.dp) genFront(dp, h.dp);
    });
  const ri = aff.ranks.indexOf(o.rank),
    senior = ri >= 0 && ri >= Math.ceil(aff.ranks.length / 2);
  if (senior && !o.dp && dp.indexOf("command") > 1) {
    dp.splice(dp.indexOf("command"), 1);
    dp.splice(1, 0, "command");
  }
  const AV = {minor: [9, 9, 8, 8, 7, 7], notable: [10, 9, 9, 8, 8, 7], major: [11, 10, 10, 9, 8, 8]}[tier],
    DV = {minor: [2, 2, 1, 1, 0, 0], notable: [3, 2, 2, 1, 1, 0], major: [4, 3, 3, 2, 2, 2]}[tier];
  const attributes = {},
    departments = {};
  at.forEach((a, i) => (attributes[a] = AV[i]));
  dp.forEach((d, i) => (departments[d] = DV[i]));
  // species
  const spName = o.species || aff.sp,
    sp = ctx.species(spName),
    extra = GEN_EXTRA_SPECIES.find(x => x[0] === spName);
  let bonus = [],
    spTrait = spName,
    spRule = [],
    spNote = "";
  if (sp) {
    spTrait = sp.trait || spName;
    bonus = sp.b.fixed.concat(at.filter(a => sp.b.from.includes(a) && !sp.b.fixed.includes(a)).slice(0, sp.b.choose));
    const ab = sp.ability;
    if (ab && ab.text && !/Stress|Determination/.test(ab.text)) spRule = [{name: ab.name + " (species)", text: ab.text}];
  } else if (extra) {
    // Gorn NPCs commonly have Genetic Chameleon (A&A p. 65): talentfx.js and attack.js read it as immune to telepathy
    if (spName === "Gorn") spRule = [{name: "Genetic Chameleon (species)", text: "Immune to telepathy, and sensors or tricorders can't pick out a single Gorn's life signs (A&A p. 65)."}];
    const any = extra[1] === "any";
    bonus = any ? at.slice(0, 3) : extra[1];
    spNote =
      spName +
      ": " +
      extra[2] +
      (extra[5]
        ? " +1 to " + bonus.join(", ") + (any ? " (the book lets the GM pick any three; these suit the role)" : "") + ", from " + extra[5] + "."
        : " No 2e stats are published, so +1 to " + bonus.join(", ") + " is our guess.") +
      " Seen in " +
      extra[3] +
      " (Memory Alpha).";
  } else {
    bonus = at.slice(0, 3);
    spNote = spName ? spName + " has no stats here; +1 to the three highest attributes as a stand-in." : "";
  }
  bonus.forEach(a => (attributes[a] = Math.min(12, attributes[a] + 1)));
  // traits
  let traits = [spTrait, o.trait || aff.trait];
  if (role.trait !== aff.trait && !(o.aff === "Civilian" && o.role === "civilian")) traits.push(role.trait);
  hits.forEach(h => {
    if (h.tr && !traits.includes(h.tr)) traits.push(h.tr);
  });
  if (o.rank && tier !== "minor") traits.push(o.rank);
  if (o.named) traits = [spTrait].concat(o.trait ? [o.trait] : []); // named characters: species plus their own traits only
  (o.traitsExtra || []).forEach(t => {
    if (!traits.includes(t)) traits.push(t);
  });
  // focuses
  let focuses = [];
  if (tier !== "minor") {
    const want = tier === "notable" ? 2 + (hits.some(h => h.fo) ? 1 : 0) : 5;
    const pool = role.fo.slice().sort(() => rnd() - 0.5);
    hits.forEach(h => {
      if (h.fo && !focuses.includes(h.fo)) focuses.push(h.fo);
    });
    pool.forEach(f => {
      if (!focuses.includes(f)) focuses.push(f);
    });
    focuses = focuses.slice(0, Math.min(want, tier === "notable" ? 3 : 6));
  }
  if (o.focuses && tier !== "minor") focuses = o.focuses.slice(0, tier === "notable" ? 3 : 6);
  // values
  const fl = GEN_FLAV[o.aff] || GEN_FLAV.Civilian,
    nv = tier === "notable" ? 1 : tier === "major" ? 2 + (rnd() < 0.5 ? 1 : 0) : 0;
  const fv = fl.values.slice().sort(() => rnd() - 0.5),
    rv = role.values.slice().sort(() => rnd() - 0.5);
  const values = o.values
    ? o.values.slice(0, tier === "notable" ? 1 : tier === "major" ? 4 : 0)
    : (nv === 1 ? [rnd() < 0.7 ? fv[0] : rv[0]] : fv.slice(0, nv - 1).concat(rv[0])).slice(0, nv);
  // special rules
  const nr =
    tier === "minor" ? (hits.some(h => h.rule) ? 2 : 1) : tier === "notable" ? 2 + (hits.filter(h => h.rule).length > 1 ? 1 : 0) : 4;
  const roleRules = [
    ["Familiarity", "When attempting " + role.task + ", reduce the Difficulty by 2, to a minimum of 0."],
    ["Proficiency", "When attempting " + role.task + ", the first bonus d20 is free."],
    ["Guidance", "When assisting another NPC with " + role.task + ", re-roll the assist die."],
    ["Threatening", "When attempting " + role.task + " and buying extra d20s with Threat, re-roll one d20."],
    ["Additional Threat Spent", "When attempting " + role.task + ", may spend 1 Threat to add 1 Momentum to the result if successful."]
  ];
  const rules = [];
  const add = r => {
    if (rules.length < nr && !rules.some(x => x.name === r[0] && x.text === r[1])) rules.push({name: r[0], text: r[1]});
  };
  const fr = fl.rules.slice().sort(() => rnd() - 0.5);
  hits.forEach(h => {
    if (h.rule) add(h.rule);
  });
  fr.slice(0, tier === "major" ? 2 : 1).forEach(add);
  add(roleRules[Math.floor(rnd() * 2)]);
  fr.forEach(add);
  roleRules.forEach(add);
  if (o.special) rules.splice(0, rules.length, ...o.special.map(r => (Array.isArray(r) ? {name: r[0], text: r[1]} : r)));
  // weapons and protection
  const wn = ["Unarmed strike"].concat(
    o.aff === "Starfleet"
      ? [["security", "soldier", "command"].includes(o.role) ? "Phaser type-2" : "Phaser type-1"]
      : aff.arm.filter(w => w !== "Unarmed strike")
  );
  hits.forEach(h => {
    if (h.wp) {
      const w =
        h.wp === "rifle"
          ? {
              Starfleet: "Phaser rifle (type-3)",
              "Bajoran Militia": "Phaser rifle (type-3)",
              Maquis: "Phaser rifle (type-3)",
              Dominion: "Jem'Hadar plasma rifle"
            }[o.aff] || "Disruptor rifle"
          : h.wp;
      if (!wn.includes(w)) wn.push(w);
    }
  });
  if (tier === "major" && aff.heavy && ["security", "soldier"].includes(o.role) && !wn.includes(aff.heavy)) wn.push(aff.heavy);
  (o.weapons || []).forEach(w => {
    if (!wn.includes(w)) wn.push(w);
  });
  const attacks = wn
    .map(w => ctx.weapon(w))
    .filter(Boolean)
    .concat(o.attacks || []);
  const protection =
    o.protection != null
      ? o.protection
      : Math.min(
          3,
          (["security", "soldier"].includes(o.role) || o.aff === "Borg Collective" ? aff.armor || 0 : 0) +
            hits.reduce((s, h) => s + (h.pr || 0), 0)
        );
  const adj =
    {
      "Klingon Defense Force": "Klingon",
      "Romulan Star Empire": "Romulan",
      "Cardassian Union": "Cardassian",
      "Ferengi Alliance": "Ferengi",
      "Bajoran Militia": "Bajoran",
      "Breen Confederacy": "Breen",
      "Orion Syndicate": "Syndicate",
      "Mercenaries and pirates": "Mercenary",
      "Borg Collective": "Borg",
      Civilian: ""
    }[o.aff] ?? o.aff;
  const pre = adj && !(o.rank || "").startsWith(adj) && !/^(Jem'Hadar|Vorta)/.test(o.rank || "") ? adj + " " : "";
  const name =
    (o.name || "").trim() ||
    (o.rank ? pre + o.rank + " (" + role.label + ")" : (pre + role.label).replace(/^Mercenary Soldier$/, "Mercenary"));
  const pt = tier === "minor" ? 0 : tier === "notable" ? 3 : 6 + values.length;
  const notes = [o.notes || "", spNote, o.keywords ? "Made from keywords: " + o.keywords + "." : ""].filter(Boolean).join(" ");
  return {
    id: o.id || "gen-" + genSlug(name) + "-" + (o.seed || 1),
    name,
    category: tier,
    group: o.group || (typeof NF_GROUP !== "undefined" && NF_GROUP[o.aff]) || GEN_GROUP[o.aff] || o.aff,
    homemade: true,
    generated: true,
    era: "TNG",
    page: 0,
    blurb:
      o.blurb ||
      (o.rank ? o.rank + ", " : "") +
        role.label.toLowerCase() +
        " of the " +
        o.aff +
        (spName ? " (" + spName + ")" : "") +
        ". Made with the NPC maker.",
    traits,
    values,
    focuses,
    personalThreat: pt,
    protection,
    attributes,
    departments,
    attacks,
    special: spRule.concat(rules),
    notes,
    named: !!o.named,
    tags: [spName, role.label].concat(o.rank ? [o.rank] : []).filter(Boolean)
  };
}
function genCreature(o, ctx) {
  const rnd = genRng(o.seed || 1),
    tier = o.tier || "minor",
    t = GEN_CTYPE[o.ctype] || GEN_CTYPE.predator,
    sz = GEN_SIZE[o.size] || GEN_SIZE.medium;
  const kw = String(o.keywords || "").toLowerCase();
  const attributes = {};
  ATTR_G.forEach(
    (a, i) => (attributes[a] = t.at[i] + (sz.mod[a] || 0) + Math.round(rnd() * 2 - 1) * (a === "insight" || a === "reason" ? 0 : 1))
  );
  const order = ATTR_G.slice().sort((a, b) => attributes[b] - attributes[a]),
    up = {minor: [], notable: [1, 1], major: [2, 2, 1]}[tier];
  up.forEach((v, i) => (attributes[order[i]] += v));
  ATTR_G.forEach(a => (attributes[a] = Math.max(1, Math.min(12, attributes[a]))));
  const departments = {command: 0, engineering: 0, medicine: 0, conn: 0, security: 0, science: 0};
  const D = {minor: [1, 2], notable: [2, 2], major: [3, 3]}[tier];
  departments.command = D[0];
  departments.security = o.ctype === "pet" || o.ctype === "grazer" ? D[1] - 1 : D[1] + (o.ctype === "predator" && tier !== "minor" ? 1 : 0);
  if (/clever|tool/.test(kw)) departments.engineering = 1;
  if (/sense|smell|echo/.test(kw)) departments.science = 1;
  const want = t.rules.slice();
  GEN_CKEYS.forEach(k => {
    if (k[0].test(kw) && !want.includes(k[1])) want.unshift(k[1]);
  });
  if (o.size === "huge" && tier !== "minor") want.unshift("massive");
  if (o.ctype === "energy" && !want.includes("energy")) want.unshift("energy");
  const nr = tier === "minor" ? 2 : tier === "notable" ? 3 : 4,
    extras = ["resilient", "menacing", "fastRecovery", "sturdy", "sense"].sort(() => rnd() - 0.5);
  const keys = [...new Set(want.concat(extras))].slice(0, nr),
    special = keys.map(k => ({name: GEN_CRULE[k][0], text: GEN_CRULE[k][1]}));
  if (keys.includes("extraordinary")) special.find(s => s.name.startsWith("Extraordinary")).name = "Extraordinary Fitness 1";
  const ex = keys.includes("extraordinary") ? {fitness: 1} : null;
  const attacks = t.atk.map(a => ({
    name: a[0],
    type: o.ctype === "energy" ? "Ranged" : "Melee",
    injury: o.ctype === "pet" || a[0] === "Latch on" ? "Stun" : "Deadly",
    severity: Math.max(1, sz.sev + a[1] + (tier === "major" ? 1 : 0)),
    size: "1H",
    qualities: a[2],
    escalation: 0
  }));
  if (/horn|tusk|gore/.test(kw))
    attacks.push({name: "Horns", type: "Melee", injury: "Deadly", severity: sz.sev, size: "1H", qualities: "Knockdown", escalation: 0});
  if (/spit|acid|breath/.test(kw))
    attacks.push({
      name: "Spit",
      type: "Ranged",
      injury: "Deadly",
      severity: Math.max(1, sz.sev - 1),
      size: "1H",
      qualities: "Area",
      escalation: 0
    });
  const protection = Math.min(4, (sz.pr || 0) + (/armou?r|shell|scale|plate|hide/.test(kw) ? 1 : 0));
  const values = tier === "minor" ? [] : t.values.slice(0, tier === "notable" ? 1 : 2);
  const name = (o.name || "").trim() || sz.label + " " + t.label.toLowerCase();
  const traits = [
    name.replace(/^(Tiny|Small|Medium|Large|Huge) /, "").replace(/^./, c => c.toUpperCase()),
    o.ctype === "energy" ? "Energy Being" : "Animal",
    t.trait
  ].concat(o.size !== "medium" ? [sz.label] : []);
  return {
    id: o.id || "gen-" + genSlug(name) + "-" + (o.seed || 1),
    name,
    category: tier,
    creature: true,
    group: o.group || "Creatures",
    homemade: true,
    generated: true,
    page: 0,
    blurb: o.blurb || sz.label + " " + t.label.toLowerCase() + ". Made with the NPC maker using the Core creature rules (pp. 350 to 352).",
    traits: [...new Set(traits)],
    values,
    focuses:
      tier === "minor"
        ? []
        : ["Melee", t.label === "Flyer" ? "Aerial Hunting" : "Survival", "Observation"].slice(0, tier === "notable" ? 2 : 3),
    personalThreat: tier === "minor" ? 0 : tier === "notable" ? 3 : 6 + values.length,
    protection,
    attributes,
    departments,
    extraordinary: ex,
    attacks,
    special,
    notes: o.keywords ? "Made from keywords: " + o.keywords + "." : "",
    tags: ["Creature", t.label, sz.label]
  };
}
const ATTR_G = ["control", "fitness", "presence", "daring", "insight", "reason"];

// ---- GM dialog (browser only)
let genState = null;
function genCtx() {
  return {
    species: n => {
      const s = typeof spInfo === "function" ? spInfo(n) : null;
      return s ? {trait: s.trait, b: s.b, ability: s.e.ability} : null;
    },
    weapon: n => {
      const e = DATA.find(x => x.table && list(x.table.rows).some(r => r[0] === n));
      if (!e) return null;
      const r = e.table.rows.find(r => r[0] === n);
      return {
        name: r[0].charAt(0).toUpperCase() + r[0].slice(1),
        type: r[1],
        injury: String(r[2]).replace(" or ", "/"),
        severity: +r[3] || 0,
        size: r[4] || "1H",
        qualities: r[5] || "",
        escalation: 0
      };
    }
  };
}
const GEN_COMMON = {
  Starfleet: ["Human", "Vulcan", "Andorian", "Tellarite", "Betazoid", "Bolian", "Trill", "Bajoran", "Benzite", "Denobulan"],
  "Klingon Defense Force": ["Klingon"],
  "Romulan Star Empire": ["Romulan", "Reman"],
  "Tal Shiar": ["Romulan"],
  "Cardassian Union": ["Cardassian"],
  "Obsidian Order": ["Cardassian"],
  "Ferengi Alliance": ["Ferengi", "Dopterian"],
  Dominion: ["Jem'Hadar", "Vorta", "Changeling", "Karemma"],
  "Bajoran Militia": ["Bajoran"],
  Maquis: ["Human", "Bajoran", "Vulcan", "Betazoid", "Trill"],
  "Breen Confederacy": ["Breen"],
  "Orion Syndicate": ["Orion", "Nausicaan", "Human", "Yridian", "Lurian"],
  "Mercenaries and pirates": ["Nausicaan", "Orion", "Gorn", "Kazon", "Lissepian", "Pakled", "Talarian"],
  "Borg Collective": ["Borg", "Liberated Borg"],
  Civilian: ["Human", "Bajoran", "Bolian", "Ferengi", "Talaxian", "Risian", "Zakdorn", "El-Aurian"]
};
function genSpeciesOptions(sel, aff, find) {
  const f = String(find || "")
      .toLowerCase()
      .trim(),
    ok = t => !f || t.toLowerCase().includes(f);
  const bookE = DATA.filter(x => x.section === "species"),
    eraOf = t => {
      const b = bookE.find(x => x.title === t);
      if (b) return b.era || "tng";
      const x = GEN_EXTRA_SPECIES.find(x => x[0] === t);
      return x ? x[4] : "tng";
    };
  // species whose +1s a book now prints (Allies and Adversaries) sit with the book species, not the homemade ones
  const book = bookE.map(x => x.title).concat(GEN_EXTRA_SPECIES.filter(x => x[5]).map(x => x[0])).sort(),
    extra = GEN_EXTRA_SPECIES.filter(x => !x[5]).map(x => x[0]),
    all = new Set(book.concat(extra));
  const common = (GEN_COMMON[aff] || []).filter(t => all.has(t) && ok(t) && eraOf(t) !== "other");
  const o = (t, hm) => html`<option value="${t}"${t === sel ? " selected" : ""}>${t}${hm ? " (homemade bonus)" : ""}</option>`;
  const grp = (label, l) => (l.length ? html`<optgroup label="${raw(label)}">${raw(l.join(""))}</optgroup>` : "");
  const rest = t => ok(t) && !common.includes(t);
  return (
    grp(
      "Usual for this group",
      common.map(t => o(t, extra.includes(t)))
    ) +
    grp(
      "TNG era, stats in your books",
      book.filter(t => rest(t) && eraOf(t) === "tng").map(t => o(t))
    ) +
    grp(
      "TNG era, homemade bonus",
      extra.filter(t => rest(t) && eraOf(t) === "tng").map(t => o(t, true))
    ) +
    grp(
      "Just after the TNG era (Lower Decks, Prodigy)",
      book
        .filter(t => rest(t) && eraOf(t) === "after")
        .map(t => o(t))
        .concat(extra.filter(t => rest(t) && eraOf(t) === "after").map(t => o(t, true)))
    ) +
    grp(
      "Other eras, stats in your books",
      book.filter(t => rest(t) && eraOf(t) === "other").map(t => o(t))
    )
  );
}
function genDlg() {
  genState = genState || {
    kind: "person",
    tier: "minor",
    aff: "Starfleet",
    role: "security",
    rank: "",
    species: "",
    keywords: "",
    name: "",
    ctype: "predator",
    size: "medium",
    count: 1,
    seed: 1
  };
  const g = genState,
    sel = (id, opts, val) =>
      html`<select id="${id}">${opts.map(o => html`<option value="${o[0]}"${o[0] === val ? " selected" : ""}>${o[1]}</option>`)}</select>`;
  const aff = GEN_AFF[g.aff] || GEN_AFF.Starfleet;
  const body = html`<div class="cardBtns" role="group" aria-label="Kind">${[
    ["person", "Person"],
    ["creature", "Creature"]
  ].map(
    k =>
      html`<button type="button" class="chip${g.kind === k[0] ? " on" : ""}" aria-pressed="${String(g.kind === k[0])}" data-gk="${raw(k[0])}">${raw(k[1])}</button>`
  )}</div><label for="gTier">Type</label>${sel(
    "gTier",
    [
      ["minor", "Minor (goes down in one hit)"],
      ["notable", "Notable"],
      ["major", "Major (a named rival)"]
    ],
    g.tier
  )}${
    g.kind === "person"
      ? html`<label for="gAff">Group</label>${sel(
          "gAff",
          Object.keys(GEN_AFF).map(k => [k, k]),
          g.aff
        )}<label for="gRole">Job</label>${sel(
          "gRole",
          Object.entries(GEN_ROLE).map(([k, r]) => [k, r.label]),
          g.role
        )}<label for="gRank">Rank</label>${sel("gRank", [["", "None or unknown"]].concat(aff.ranks.filter(Boolean).map(r => [r, r])), g.rank)}<label for="gSp">Species</label><input id="gSpFind" type="search" maxlength="30" placeholder="Type to find a species" autocomplete="off" aria-label="Find a species" value="${g.spFind || ""}"><select id="gSp" aria-label="Species"><option value="">Usual for the group (${aff.sp})</option>${raw(genSpeciesOptions(g.species, g.aff, g.spFind))}</select>`
      : html`<label for="gCt">Kind of creature</label>${sel(
          "gCt",
          Object.entries(GEN_CTYPE).map(([k, t]) => [k, t.label]),
          g.ctype
        )}<label for="gSz">Size</label>${sel(
          "gSz",
          Object.entries(GEN_SIZE).map(([k, s]) => [k, s.label]),
          g.size
        )}`
  }<label for="gKw">Keywords (optional)</label>
    <input id="gKw" type="text" maxlength="120" value="${g.keywords}" placeholder="${g.kind === "person" ? "sniper, veteran, hacker" : "venomous, camouflaged, horns"}" autocomplete="off" aria-describedby="gKwOk">
    <div id="gKwSug" class="cardBtns kwSug" aria-label="Suggestions"></div><div id="gKwOk" class="cardBtns" aria-live="polite"></div>
    <details class="kwAll"><summary>Keywords it knows</summary><div class="cardBtns">
    ${GEN_WORDS[g.kind].map(w => html`<button type="button" class="chip" data-kw="${w}">${w}</button>`)}</div></details>
    <label for="gName">Name (optional)</label><input id="gName" type="text" maxlength="80" value="${g.name}"><div class="addRow">
    <label for="gCount">How many</label><input id="gCount" type="number" inputmode="numeric" min="1" max="8" value="${g.count}">
    <button type="button" class="btn" data-g="again">Roll again</button>
    <button type="button" class="btn" data-g="lib">Save to My NPCs</button></div><p class="sub" id="gMsg" aria-live="polite"></p>
    <p class="sub">Or describe one in your own words: <button type="button" class="lnk" data-gai="1">Describe an NPC</button></p>
    <div id="gPrev" class="ex"></div>`;
  openDlg(
    "Make an NPC",
    body,
    "Add to roster",
    () => {
      const n = genNow();
      const c = clamp(+g.count || 1, 1, 8),
        have = state.chars.filter(x => x.src === n.id).length;
      for (let i = 0; i < c; i++) state.chars.push(fromNpc(n, c > 1 || have ? n.name + " " + (have + i + 1) : n.name));
      save();
      renderRoster();
      if (typeof toast === "function") toast("Added " + c + " " + n.name + " to the roster.");
    },
    genRead
  );
}
// NPC maker buttons (only while its dialog is showing: #gPrev is its preview)
onDlg("kw", kwb => {
  if (!$("#gPrev")) return;
  const inp = $("#gKw"),
    parts = inp.value.split(","),
    fromSug = !!kwb.closest("#gKwSug");
  if (fromSug) parts[parts.length - 1] = " " + kwb.dataset.kw;
  else if (!parts.map(x => x.trim().toLowerCase()).includes(kwb.dataset.kw)) {
    if (!parts[parts.length - 1].trim()) parts.pop();
    parts.push(" " + kwb.dataset.kw);
  }
  inp.value =
    parts
      .map(x => x.trim())
      .filter(Boolean)
      .join(", ") + ", ";
  genRead();
  if (fromSug) inp.focus();
});
onDlg("gk", k => {
  if (!$("#gPrev")) return;
  genState.kind = k.dataset.gk;
  genState.name = "";
  genDlg();
});
onDlg("g=again", () => {
  if (!$("#gPrev")) return;
  genState.seed++;
  genRead();
});
onDlg("gai", () => aiGenDlg());
onDlg("g=lib", () => {
  if (!$("#gPrev")) return;
  $("#gMsg").textContent = libSaveNpc(genNow());
});
function genRead() {
  const g = genState,
    v = id => {
      const el = $("#" + id);
      return el ? el.value : undefined;
    };
  if (!$("#gPrev")) return;
  const oldAff = g.aff;
  g.tier = v("gTier") || g.tier;
  g.keywords = v("gKw") || "";
  g.name = v("gName") || "";
  g.count = +v("gCount") || 1;
  if (g.kind === "person") {
    g.aff = v("gAff") || g.aff;
    g.role = v("gRole") || g.role;
    g.rank = v("gRank") || "";
    g.species = v("gSp") || "";
    const fnd = v("gSpFind") || "";
    if (fnd !== (g.spFind || "")) {
      g.spFind = fnd;
      const sel = $("#gSp"),
        keep = g.species;
      sel.innerHTML = html`<option value="">Usual for the group (${(GEN_AFF[g.aff] || GEN_AFF.Starfleet).sp})</option>
        ${raw(genSpeciesOptions(keep, g.aff, fnd))}`;
      const first = sel.querySelector("optgroup option");
      if (fnd && first && !sel.querySelector("option[selected]")) {
        sel.value = first.value;
      }
      g.species = sel.value;
    }
    if (g.aff !== oldAff) {
      g.rank = "";
      genDlg();
      return;
    }
  } else {
    g.ctype = v("gCt") || g.ctype;
    g.size = v("gSz") || g.size;
  }
  genKwPaint();
  const n = genNow();
  $("#gPrev").innerHTML = html`<h3>${n.name} <span class="sub">${LIBLABEL[n.category] || "NPC"}</span></h3><p class="sub">${n.blurb}</p>
    ${statBlockHtml(n)}${n.notes ? html`<p class="sub">${n.notes}</p>` : ""}`;
}
function genKwPaint() {
  const inp = $("#gKw");
  if (!inp) return;
  const kind = genState.kind,
    parts = inp.value.split(/[,;]/).map(x => x.trim()),
    last = parts.pop(),
    frag = last.toLowerCase();
  const done = parts.filter(Boolean).concat(last && genKnows(last, kind) ? [last] : []); // the word being typed shows only once it's recognised
  $("#gKwOk").innerHTML = done
    .map(w => (genKnows(w, kind) ? html`<span class="chip kwok">✓ ${w}</span>` : html`<span class="chip kwno">${w}: not recognised</span>`))
    .join("");
  const list = GEN_WORDS[kind],
    have = new Set(done.map(w => w.toLowerCase()));
  const sug = !frag
    ? []
    : list
        .filter(w => w.startsWith(frag))
        .concat(list.filter(w => !w.startsWith(frag) && w.includes(frag)))
        .filter(w => w !== frag && !have.has(w))
        .slice(0, 8);
  $("#gKwSug").innerHTML = sug.map(w => html`<button type="button" class="chip" data-kw="${w}">${w}</button>`).join("");
}
function genNow() {
  const g = genState;
  return genNpc(
    {
      kind: g.kind,
      tier: g.tier,
      aff: g.aff,
      role: g.role,
      rank: g.rank,
      species: g.species,
      keywords: g.keywords,
      name: g.name,
      ctype: g.ctype,
      size: g.size,
      seed: g.seed
    },
    genCtx()
  );
}
