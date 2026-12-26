# Row S (12-26): NPC squads, the optional rule in Allies and Adversaries p. 11 (printed page). Our reading of it: the Minor
# NPCs in one zone act as one squad (five or fewer is best): one turn, one set of actions; the leader rolls and every other
# member assists; assist dice don't count toward buying dice, and a squad may buy one die only; attacks get +1 severity and
# extended tasks +1 Impact for every two members; an attack on the squad Defeats one member, and each further member costs
# the attacker 2 Momentum (1 with Area); a complication hits the whole squad, or the GM leaves one member behind (Defeated)
# to cancel it; Interpose (1 Threat): the squad takes an attack aimed at an aligned NPC within Reach. Behind a Campaign
# switch like the other optional rules. Words: names in titles and sentences, roles on buttons.
from gen import ab, LIL, SKY
from gen4 import panel, MUTED
from gen5 import quiet, main
from gen8 import LCSS, sec3, pill4
from gen9 import trekboard, crew, chip, segs, XCSS, RED, GOLD, RDO
from gen15 import stepper, field
from gen3 import HEAD, TAIL
from gen import OUT

RULES = f'<p style="margin:0;{MUTED}">Rules: Allies and Adversaries p. 11.</p>'
SQ = lambda n, of=5, st="READY", col=SKY: ("KLINGON BOARDING PARTY", f'{segs(n, of, col=RED)}<span style="margin-left:4px">Squad, {n} of {of} standing</span>', RED, chip(st, col, st != "READY"))
ROWS = lambda sq=SQ(4): [crew("LT. T'LIR", 2, LIL, chip("READY", SKY)), crew("CMDR. OKAFOR", 2, LIL, chip("ACTED", "#6B7799")), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
                         ("CAPTAIN VREL", "Notable, Klingon commander", RED, chip("READY", SKY)), sq]
BOARD = lambda sq=SQ(4), mom=3, threat=7: trekboard(ROWS(sq), mom=mom, threat=threat, alert=True)
def box(k, n, txt):  # a readout: the number block and its words
    return f'<div class="h4"><div class="ro"><span class="k">{k}</span><span class="n" style="font-size:22px">{n}</span><span class="txt">{txt}</span></div></div>'

# S1: adding a squad from the NPC list: one NPC or a squad, how many, a name; the leader is the first of them.
S1 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Add", [pill4("One NPC", "Its own card and turn"), pill4("A squad", "Minor NPCs in one zone, acting as one", True)])
      + stepper("How many", "Five or fewer works best", 5)
      + field("Squad name", "Klingon boarding party")
      + RDO("Leader", "Klingon Warrior", "Rolls for the squad. The others assist.")
      + '</div>')
S1SUM = box("Squad", "5", "One card and one turn for five Klingon Warriors. Only Minor NPCs can be in a squad.")

# S2: the squad's card in focus: who's standing, what being a squad adds now, its buttons.
S2 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + RDO("Standing", "4 of 5", "One Defeated. Each member is a Klingon Warrior, Minor.")
      + RDO("Squad", "+2", "Severity on its attacks and Impact on extended tasks: +1 for every two standing.")
      + RDO("Assists", "3 dice", "Every member but the leader assists the leader's rolls.")
      + sec3("Actions", [pill4("Roll"), pill4("Attack"), pill4("Take a hit"), pill4("Split up", "Each member its own card")])
      + '</div>')
S2SUM = box("Turn", "1", "The squad takes one turn a round, whatever its size.")

# S3: a squad rolls: the leader's dice plus one assist die per other member; buying is capped at one die.
S3 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Attribute", [pill4("Daring", "", True, 10), pill4("Control", "", False, 9), pill4("Fitness", "", False, 9)])
      + sec3("Department", [pill4("Security", "", True, 2), pill4("Command", "", False, 1), pill4("Conn", "", False, 1)])
      + RDO("Assists", "+3 dice", "One d20 for each other member standing. They don't count toward bought dice.")
      + stepper("Buy dice", "A squad can buy only one: 1 Threat", 1)
      + '</div>')
S3SUM = box("Dice", "6", "The leader's 2, one bought, three assists. Target 12, a focus doubles at 2 or under.")

# S4: the squad attacks: the weapon's severity plus the squad's bonus.
S4 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Weapon", [pill4("Disruptor pistol", "Ranged, Deadly", True, 4, "Sev"), pill4("D'k tahg", "Melee, Deadly", False, 3, "Sev")])
      + sec3("Target", [pill4("T'Lir", "Out of 9", True, 2, "Stress"), pill4("Okafor", "Out of 9", False, 2, "Stress"), pill4("Sorel", "Out of 9", False, 6, "Stress")])
      + RDO("Squad", "+2 severity", "Four standing: +1 for every two.")
      + RDO("Deadly", "1 Threat", "As for any NPC choosing Deadly.")
      + '</div>')
S4SUM = box("Severity", "6", "Disruptor 4 + 2 for the squad, if it hits. The leader rolls with three assists.")

# S5: a crew member hits the squad: one member is Defeated; more members cost Momentum, less with Area.
S5 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + RDO("Hit", "1 Defeated", "One member takes the Injury and is Defeated. Minor NPCs can't avoid it.")
      + stepper("More members hit", "2 Momentum each; 1 with an Area weapon", 1)
      + RDO("Then", "2 of 4", "Standing after the hit: severity and Impact bonus +1, assists 1.")
      + '</div>')
S5SUM = box("Momentum", "−2", "3 to 1: one more member hit. Two of the boarding party are Defeated.")

# S6: a complication on the squad, and Interpose. Both are the GM's choices.
S6 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + RDO("Complication", "Squad", "A 20 on the leader's roll: it applies to every member.")
      + sec3("Or", [pill4("Keep it", "The whole squad suffers it", True), pill4("Leave one behind", "One member is Defeated; no complication")])
      + RDO("Interpose", "1 Threat", "When an aligned NPC within Reach is attacked, the squad can take the attack instead.")
      + '</div>')
S6SUM = box("Threat", "7", "Interpose is offered on the attack window when Captain Vrel is the target and the squad is within Reach.")

F = {
 "S1-squad-add.dc.html": ("S1 Add a squad from the NPC list", BOARD(SQ(5, 5)) + panel("Add Klingon Warriors", S1, quiet("Cancel") + main("Add the squad"), S1SUM + RULES), HEAD, TAIL),
 "S2-squad-card.dc.html": ("S2 The squad's card", BOARD(SQ(4, 5, "FOCUS", LIL)) + panel("Klingon boarding party", S2, quiet("Close") + main("Turn done"), S2SUM + RULES), HEAD, TAIL),
 "S3-squad-roll.dc.html": ("S3 A squad rolls: leader plus assists", BOARD(SQ(4, 5, "ROLLING", RED)) + panel("Klingon boarding party rolls", S3, quiet("Cancel") + main("Roll 6 dice"), S3SUM + RULES), HEAD, TAIL),
 "S4-squad-attack.dc.html": ("S4 A squad attacks: severity +1 per two", BOARD(SQ(4, 5, "FIRING", RED)) + panel("Klingon boarding party attacks", S4, quiet("Cancel") + main("Roll to hit"), S4SUM + RULES), HEAD, TAIL),
 "S5-squad-hit.dc.html": ("S5 Hitting a squad: one Defeated, more for Momentum", BOARD(SQ(4, 5, "HIT", RED)) + panel("T'Lir hits the boarding party", S5, quiet("Cancel") + main("Defeat 2"), S5SUM + RULES), HEAD, TAIL),
 "S6-squad-complication.dc.html": ("S6 A squad's complication; Interpose", BOARD(SQ(4, 5)) + panel("The boarding party rolled a 20", S6, quiet("Close") + main("Apply"), S6SUM + RULES), HEAD, TAIL),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
        print(f)
