# Row R (12-18): gear. Her decisions (Sheet rows 10, 12, 37, 39 to 46, 59; answer 1 of 12-10: a carried-gear list on
# each character, filled by the builder and the Requisition dialog). Book (Core 2025): standard issue always on hand,
# extra gear free when time doesn't matter, else Opportunity X (Immediate: Momentum or Threat) and Escalation X (always
# Threat) (pp. 238, 239); carry two items or one large one, plus standard gear and one suit; more gives Overburdened
# (p. 240); a team is gear with Opportunity 1, Security also Escalation 1 (p. 240); identical items pay Opportunity each
# and Escalation once (p. 240); one armour only, the table on p. 244; medkit Opportunity 1 for non-medical, medical
# devices 1 less in sickbay (p. 246). Words: names in titles and sentences, roles on buttons.
from gen import ab
from gen4 import panel, MUTED
from gen5 import quiet, main
from gen8 import LCSS, sec3, pill4
from gen9 import XCSS, PH, PT, GOLD, RED, LIL, RDO
from gen15 import stepper, field
from gen17 import BASE, tool, addb, RULES, SMALL, phone_head, ppick, phone_bar, pbtn
from gen3 import HEAD, TAIL
from gen import OUT

def cost(t):  # the cost a line carries, at its right end, in the number colour
    return f'<span class="t" style="font-size:16px;color:var(--number);white-space:nowrap;padding-right:6px">{t}</span>'
ALERT = lambda t: f'<p class="alert" style="margin:0;color:var(--alert);font-size:15px">{t}</p>'

# R1: a character's gear, opened from their card. Standard issue on one line; carried (2 of 2); what's worn (one only).
R1 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + RDO("Standard", "Always on hand", "Uniform, communicator, tricorder, phaser type-1.")
      + '<p class="lbl" style="margin:4px 0 0">Carried: 2 of 2</p>'
      + tool("ITEM", "Medkit", "Adds the anaesthetic hypospray to weapons", "")
      + tool("ITEM", "Grandmother's tricorder", "Personal Effects: uncommon", "")
      + RDO("Worn", "Nothing", "One suit or armour at a time. Change it with Obtain gear.")
      + '</div>')
R1SUM = ('<div class="h4"><div class="ro"><span class="k">Protection</span><span class="n">0</span>'
         '<span class="txt">Putting an item down is free (×). Anything new goes through Obtain gear, which asks what it costs.</span></div></div>')

# R2: the Requisition: time first (free or paid), the items and a team, then who pays the Opportunity. Escalation is
# always Threat. The carrying limit warns in red, since it hurts.
R2 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Time", [pill4("No hurry", "No Opportunity"), pill4("Time matters", "Pay the costs", True)])
      + f'<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span class="lbl" style="margin-right:6px">Obtain</span>{addb("Item")}{addb("Armour")}{addb("Bring a team")}</div>'
      + tool("WORN", "Body armour", "Protection 2", cost("Opp. 1 · Esc. 1"))
      + tool("ITEM", "Phaser rifle", "Two-handed: fills both hands", cost("Opp. 1 · Esc. 2"))
      + tool("TEAM", "Science team", "A scene trait", cost("Opp. 1"))
      + stepper("Opportunity 3", "From Momentum; the rest adds Threat", 3)
      + ALERT("Too much to carry: the rifle takes both hands. Overburdened unless something is put down.")
      + '</div>')
R2SUM = ('<div class="h4"><div class="ro"><span class="k">Threat</span><span class="n" style="font-size:22px">+3</span>'
         '<span class="txt">Momentum 3 to 0 for Opportunity. Threat 7 to 10: Escalation, 1 for the armour, 2 for the rifle.</span></div></div>')

# R3: the phone. The player sees their own gear and asks for more; the costs are the group's and the GM's, so the GM
# confirms in Incoming (R4).
R3 = (phone_head("SOREL", "ENSIGN", "SCIENCE", "MY GEAR")
      + ab(12, 146, 366, 600, "display:flex;flex-direction:column;gap:10px",
           f'<p style="margin:0;font-size:15px"><b>Standard:</b> uniform, communicator, tricorder, phaser type-1.</p>'
           + f'<p style="margin:0;font-size:15px"><b>Carried 1 of 2:</b> plasma torch. <b>Worn:</b> nothing. <b>Protection 0.</b></p>'
           + '<p class="lbl" style="margin:6px 0 0">Ask for</p>'
           + ppick("Medkit", "Carried", True, 1, "Opp") + ppick("Environment suit", "Worn, Protection 1", True, 2, "Opp")
           + ppick("Search gear", "Items, armour, a team")
           + f'<p style="margin:0;{SMALL}">If time matters: Opportunity 3, from Momentum or Threat. Your GM decides.</p>'
           + RULES("pp. 238, 240"))
      + phone_bar("Back", "Ask for 2 items"))

# R4: the GM sees the ask in Incoming and confirms in the same Requisition panel, with what the phone picked filled in.
R4 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + RDO("Asked for", "On their phone", "Ens. Sorel asks for a medkit and an environment suit.")
      + sec3("Time", [pill4("No hurry", "No Opportunity"), pill4("Time matters", "Pay the costs", True)])
      + tool("ITEM", "Medkit", "Not medical staff", cost("Opp. 1"))
      + tool("WORN", "Environment suit", "Protection 1", cost("Opp. 2"))
      + sec3("Where", [pill4("In sickbay", "Medical devices 1 less"), pill4("Elsewhere", "", True)])
      + stepper("Opportunity 3", "From Momentum; the rest adds Threat", 3)
      + '</div>')
R4SUM = ('<div class="h4"><div class="ro"><span class="k">Costs</span><span class="n" style="font-size:22px">3</span>'
         '<span class="txt">Momentum 3 to 0. The phone is told what was obtained.</span></div></div>')

BOARD = lambda w="READY": BASE(w)
F = {
 "R1-gear-card.dc.html": ("R1 A character's gear: standard, carried, worn", BOARD() + panel("Lt. T'Lir's gear", R1, quiet("Close") + main("Obtain gear"), R1SUM), HEAD, TAIL),
 "R2-gear-requisition.dc.html": ("R2 Obtain gear: time, items, a team, who pays", BOARD() + panel("Lt. T'Lir obtains gear", R2, quiet("Back") + main("Obtain: 3 Momentum, 3 Threat"), R2SUM + RULES("pp. 238 to 240")), HEAD, TAIL),
 "R3-gear-phone.dc.html": ("R3 The phone: my gear, ask for more", R3, PH, PT),
 "R4-gear-incoming.dc.html": ("R4 The GM confirms a phone's ask", BOARD() + panel("Ens. Sorel asks for gear", R4, quiet("Decline") + main("Obtain: 3 Momentum"), R4SUM), HEAD, TAIL),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
        print(f)
