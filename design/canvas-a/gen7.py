# Step 4: attack and hit in the docked panel. G1 choose the attack, G2 the hit (spend Momentum, apply), G3 a hit on a
# player character (avoid or take it), G4 a hit on a minor NPC.
from gen import board, roster, ab, OUT
from gen3 import HEAD, TAIL, tile, group, sm, summary
from gen4 import panel as task_panel, LBL, MUTED
from gen5 import die, pips, quiet, main, sub, head

def panel(title, body, foot, sumline):
    return task_panel(title, body, foot, sumline).replace("k-part-task", "k-part-combat")

def stile(name, detail="", on=False):
    return tile(name, detail, on).replace('class="k-tile"', 'class="k-tile k-small"')

def srow(name, cost, n, extra=""):
    on = n > 0
    st = "background:var(--pick);border-color:var(--pick);color:var(--on-color)" if on else ""
    btn = "width:40px;height:40px;border-radius:20px;border:1px solid currentColor;background:none;color:inherit;font:500 20px/1 var(--font-body)"
    return (f'<div style="border:1px solid var(--line);border-radius:var(--radius-tile);padding:4px 8px 4px 14px;min-height:52px;display:flex;align-items:center;gap:10px;{st}">'
            f'<span style="flex:1"><b style="font:500 20px/24px var(--font-display);margin-right:10px">{name}</b><small style="font-size:13px">{cost}</small></span>'
            f'<button style="{btn}">−</button><span style="font:500 24px var(--font-display);min-width:1ch;text-align:center">{n}</span><button style="{btn}">+</button></div>')

# G1: choosing the attack. Who attacks is in the title; each tile says what it costs or does.
G1 = (group("Weapon", sm([tile("Phaser Type-2", "Ranged, severity 3, Charge", True), tile("Unarmed Strike", "Melee, severity 1, Stun only")]), 2)
      + group("Target", sm([tile("Klingon Warrior", "Minor", True), tile("Second Klingon", "Minor"), tile("Third Klingon", "Minor")]), 3)
      + group("Injury", sm([tile("Stun", "", True), tile("Deadly", "Adds 1 Threat")]), 2)
      + group("The target is…", sm([tile("Out in the open", "", True), tile("Defending or in cover", "Opposed: they roll too")]), 2)
      + group("Charged: they took Prepare first", sm([tile("No", "", True), tile("Piercing", "Ignores Protection"), tile("Intense", "Extra severity: 1 Momentum each"), tile("Area", "Severity 1 less, can hit others")]), 4))
G1SUM = ('<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Control + Security, target 13</b>'
         + sub("&#160;&#160;Difficulty 2: ranged, and the target must be visible.") + '</p>')

# G1 (NPC): the GM's most common attack. Targets show their Stress; Deadly costs the GM 1 Threat.
G1N = (group("Weapon", sm([tile("Disruptor Pistol", "Ranged, severity 3", True), tile("D'k tahg dagger", "Melee, severity 2, Deadly only"), tile("Unarmed Strike", "Melee, severity 1, Stun only")]), 3)
       + group("Target", sm([tile("T'Lir", "Stress 0 of 9", True), tile("Okafor", "Stress 2 of 9"), tile("Sorel", "Stress 6 of 9")]), 3)
       + group("Injury", sm([tile("Stun"), tile("Deadly", "Costs 1 Threat (you have 6)", True)]), 2)
       + group("The target is…", sm([tile("Out in the open", "", True), tile("Defending or in cover", "Opposed: they roll too")]), 2))
G1NSUM = ('<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Daring + Security, target 11</b>'
          + sub("&#160;&#160;Difficulty 2: ranged, and T'Lir must be visible.") + '</p>')

# G2: the hit. The answer first; Momentum buys more severity or a disarm, the rest is saved; the foot applies it.
DICE = die(1, "hit", "2 successes<br>" + sub("a 1 counts twice")) + die(5, "hit", "1 success<br>" + sub("5 is at or under 13"))
G2 = (head("Hit", "var(--action)", "3 successes against Difficulty 2: severity 3, Stun.", DICE)
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:8px">'
      + f'<div style="display:flex;align-items:center;gap:14px"><span style="{LBL}">1 Momentum from this roll</span>{pips(0, 1)}'
      + f'<span style="{MUTED}">1 left: it goes to the pool (0 to 1 of 6) when you apply the hit.</span><a style="color:var(--action);font-size:15px;margin-left:auto">What can it buy?</a></div>'
      + srow("Extra severity", "2 Momentum each, at most +2", 0)
      + group("Disarm: they drop a weapon within Reach", sm([tile("No", "", True), tile("D'k tahg dagger", "1 Momentum"), tile("Disruptor Pistol", "1 Momentum"), tile("Bat'leth", "2 Momentum")]), 4)
      + '</div>')
G2FOOT = quiet("Change setup") + main("Apply severity 3 to Klingon Warrior")

# G3: a hit on a player character. What hit them sits on one line; the choices say what each costs.
def act(title, detail, primary=False):
    st = "background:var(--action);color:var(--on-color);border-color:var(--action)" if primary else ""
    sc = "color:var(--on-color);opacity:1" if primary else ""
    return (f'<button type="button" class="k-tile" style="text-align:left;align-items:flex-start;{st}"><b>{title}</b><small style="{sc}">{detail}</small></button>')
G3 = (f'<div style="display:flex;align-items:baseline;gap:14px"><p style="margin:0;font:600 40px/44px var(--font-display);color:var(--alert)">Severity 4</p>'
      f'<p style="margin:0;font-size:16px">Deadly: Disruptor wound, from the Klingon Warrior\'s disruptor pistol. <a style="color:var(--action)">Change</a></p></div>'
      + f'<p style="margin:0;{MUTED}">No Protection. T\'Lir has Stress 0 of 9.</p>'
      + '<div style="display:flex;flex-direction:column;gap:8px">'
      + act("Send it to T'Lir's phone", "Avoiding or taking it is the player's call (Core p. 292). You'll see what they pick.", True)
      + f'<p class="k-group-label" style="margin:6px 0 0">Or choose for them, if they tell you out loud</p>'
      + act("Avoid it: mark 4 Stress", "Stress goes from 0 to 4 of 9. No Injury.")
      + act("Take the Injury", "Disruptor wound (Deadly). T'Lir is Defeated.") + '</div>')
# G3b: waiting on the phone
G3W = (f'<div style="display:flex;align-items:baseline;gap:14px"><p style="margin:0;font:600 40px/44px var(--font-display);color:var(--alert)">Severity 4</p>'
       f'<p style="margin:0;font-size:16px">Deadly: Disruptor wound, from the Klingon Warrior\'s disruptor pistol.</p></div>'
       + '<p style="margin:0;font:500 22px/26px var(--font-display);color:var(--number)">Waiting for T\'Lir to choose on their phone</p>'
       + f'<p style="margin:0;{MUTED}">You can close this: the scene list shows WAITING by T\'Lir, and their choice lands in the log.</p>'
       + '<div style="display:flex;flex-direction:column;gap:8px">'
       + act("Avoid it for them: mark 4 Stress", "If they tell you out loud instead.")
       + act("Take the Injury for them", "Disruptor wound (Deadly). T'Lir is Defeated.") + '</div>')
G3SUM = f'<p style="margin:0;{MUTED}">Avoiding costs Stress equal to the severity; any Injury defeats a character (Core p. 292).</p>'

# G4: a hit on a minor NPC: one outcome, said plainly.
G4 = (f'<div style="display:flex;align-items:baseline;gap:14px"><p style="margin:0;font:600 40px/44px var(--font-display);color:var(--alert)">Severity 2</p>'
      f'<p style="margin:0;font-size:16px">Stun, from T\'Lir\'s Phaser Type-2. Protection 1 takes it from 3 to 2. <a style="color:var(--action)">Change</a></p></div>'
      + f'<p style="margin:0;font-size:16px">Klingon Warrior is a minor NPC: it can\'t avoid Injuries. Stun knocks it out (Core p. 291).</p>')
G4SUM = ""

MK = lambda txt, col: f'<span class="k-mark" style="--mark:{col}">{txt}</span>'
R = roster(("ACTED", "opacity:.7", None), ("", "background:#3A1A1F", MK("TARGET", "var(--alert)")))
RN = roster(("", "background:#3A1A1F", MK("TARGET", "var(--alert)")), ("", "background:#1A1F33", MK("ATTACKING", "var(--frame)")))
RW = roster(("", "background:#2A2440", MK("WAITING", "var(--number)")), ("ACTED", "opacity:.7", None))
RH = roster(("", "background:#3A1A1F", MK("HIT", "var(--alert)")), ("ACTED", "opacity:.7", None))
F = {
 "G1-attack-npc.dc.html": ("G1 An NPC attacks (the GM's most common)", panel("Klingon Warrior attacks", G1N, quiet("Cancel") + main("Continue to the roll"), G1NSUM)),
 "G1b-attack-pc.dc.html": ("G1b A player character attacks", panel("T'Lir attacks", G1, quiet("Cancel") + main("Continue to the roll"), G1SUM)),
 "G2-attack-hit.dc.html": ("G2 Attack: the hit", panel("T'Lir attacks Klingon Warrior", G2, G2FOOT, G1SUM)),
 "G3-hit-pc.dc.html": ("G3 Hit on a player character (phone connected)", panel("Hit on T'Lir", G3, quiet("Cancel"), G3SUM)),
 "G3b-hit-waiting.dc.html": ("G3b Waiting for the player", panel("Hit on T'Lir", G3W, quiet("Close"), "")),
 "G4-hit-minor.dc.html": ("G4 Hit on a minor NPC", panel("Hit on Klingon Warrior", G4, quiet("Cancel") + main("Knocked out: Defeated"), G4SUM)),
}
ROST = {"G1-attack-npc.dc.html": RN, "G3-hit-pc.dc.html": RH, "G3b-hit-waiting.dc.html": RW}
for f, (title, inner) in F.items():
    open(OUT + f, "w").write(HEAD.format(title=title) + board(ROST.get(f, R), center=False) + inner + TAIL)
    print(f)
