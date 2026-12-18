# Row Q, second pass (12-17, after the three-seat review). The social request mode, by the book (Core pp. 251, 256, 277,
# 278, 279 to 283) and her rulings: the asker rolls first; a lie believed and evidence accepted add 1 to the Difficulty
# and 1 to the cost of refusing (hers 12-17); intimidation and offers are ordinary traits whose effect the GM sets (harder,
# easier, none; p. 251) and add nothing to the cost; NPCs have no Stress: a Notable NPC refuses by spending that much
# Threat once a scene, a Major as often as Threat allows, a Minor can't refuse (p. 278); a player character whose Stress
# would overflow fills the track, takes a complication and is Fatigued; a Fatigued one can only comply (pp. 277, 278).
# Outcomes are picked, then applied with one main button. Page numbers: one line per screen. Words: names, never he/she.
# Secret lies (her pick 12-17): the phone always offers "Is someone lying?" in a social scene; no card ever carries a lie.
from gen import ab, OUT, LIL, SKY
from gen3 import HEAD, TAIL
from gen4 import panel as task_panel, MUTED
from gen5 import quiet, main
from gen8 import LCSS, sec3, pill4
from gen9 import trekboard, crew, chip, segs, XCSS, RED, GOLD, PH, PT, RDO
from gen15 import stepper, field

def panel(title, body, foot, sumline):
    return task_panel(title, body, foot, sumline).replace("k-part-task", "k-part-social")

ROWS = lambda who="ASKING": [crew("LT. T'LIR", 2, LIL, chip(who, LIL, True)), crew("CMDR. OKAFOR", 2, LIL, chip("READY", SKY)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
        ("CAPTAIN VREL", "Notable, Klingon commander", RED, chip("ASKED", RED)), ("KLINGON WARRIOR × 2", "Hostile, minor", RED, chip("READY", SKY))]
BASE = lambda who="ASKING": trekboard(ROWS(who), mom=3, threat=7, alert=False).replace("STAND DOWN", "BATTLE STATIONS")
RULES = lambda pages: f'<p style="margin:0;{MUTED}">Rules: Core {pages}.</p>'
SMALL = "font-size:13px;color:var(--ink-muted)"

def addb(label):
    return f'<span class="t" style="display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:22px;border:2px solid {LIL};color:{LIL};font-size:17px;letter-spacing:.04em">+ {label}</span>'

def tool(kind, name, detail, right):  # one line each, so all four fit
    return (f'<div style="display:flex;align-items:center;gap:10px;min-height:44px;border-radius:0 22px 22px 0;padding:0 4px 0 14px;background:#3B3460">'
            f'<span class="t" style="min-width:96px;color:{GOLD};font-size:15px;letter-spacing:.06em">{kind}</span>'
            f'<b style="font:500 18px/21px var(--font-display);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap">{name}</b><small style="flex:1;font-size:13px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{detail}</small>'
            f'{right}<span aria-label="Remove" style="width:44px;height:44px;display:grid;place-items:center;font-size:20px;color:var(--ink-muted)">×</span></div>')
FIXED = lambda: '<span class="t" style="font-size:20px;color:var(--number);min-width:64px;text-align:right">+1</span>'
def seg3(pick):  # a trait's effect on the request, from the asker's side: the GM's call (p. 251). No names in buttons
    out = ""
    for v in ["Helps the asker +1", "Against the asker −1", "No effect"]:
        on = v.split(" ")[0] == pick.split(" ")[0]
        out += (f'<span class="t" style="display:inline-grid;place-items:center;height:40px;padding:0 12px;margin-left:4px;border-radius:20px;font-size:15px;'
                f'background:{"var(--pick)" if on else "transparent"};color:{"var(--on-color)" if on else "inherit"};border:1px solid {"transparent" if on else "#7C74A8"}">{v}</span>')
    return out

def fold(cap, what, txt):  # a finished step, folded to one line
    return RDO(cap, what, txt)

# Q1: the request: who's asked, what for, how they answer, and the social tools in play.
Q1 = ('<div class="h4" style="display:flex;flex-direction:column;gap:6px">'
      + sec3("Asked", [pill4("Captain Vrel", "Notable", True), pill4("Klingon Warrior", "Minor"), pill4("Someone not listed", "")])
      + field("The request", "Let us through to engineering. The prototype stays aboard.")
      + f'<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span class="lbl" style="margin-right:6px">Social tools</span>{addb("Tell a lie")}{addb("Show evidence")}{addb("Intimidate")}{addb("Make an offer")}</div>'
      + tool("LIE", "The Corbomite device", "Believed. +1 to refuse too", FIXED())
      + tool("EVIDENCE", "The sensor logs", "Accepted. +1 to refuse too", FIXED())
      + tool("INTIMIDATED", "Fears our phasers", "", seg3("Helps"))
      + tool("OFFER", "Safe passage", "Costs: a favour owed", seg3("No"))
      + '</div>')
Q1SUM = ('<div class="h4"><div class="ro"><span class="k">Difficulty to resist</span><span class="n" style="font-size:22px">+3</span>'
         '<span class="txt">T\'Lir\'s successes + 3: the lie, the evidence and the intimidation. Refusing would cost successes + 2.</span></div></div>')

# Q2: T'Lir rolled (folded); Vrel resists: pick what fits, then roll or type.
Q2 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + fold("The asker rolled", "On their phone", "Presence + Command: 3 successes. +3 makes Difficulty 6 for Vrel. Refusing would cost 5.")
      + '<p class="lbl" style="margin:6px 0 0">Vrel resists: pick what fits the refusal</p>'
      + sec3("Attribute", [pill4("Control", "", True), pill4("Insight", ""), pill4("Presence", ""), pill4("Reason", ""), pill4("Daring", ""), pill4("Fitness", "")])
      + sec3("Department", [pill4("Command", "", True), pill4("Science", ""), pill4("Security", ""), pill4("Conn", ""), pill4("Engin\u00adeering", ""), pill4("Medicine", "")])
      + sec3("Focus", [pill4("Klingon Politics", "Fits: a 1 to 4 counts double"), pill4("None fits", "", True)])
      + stepper("Bought dice", "1 Threat each, up to 3 more d20s", 0)
      + sec3("Roll", [pill4("Roll here", "2d20", True), pill4("Type the successes", "Real dice")])
      + '</div>')
Q2SUM = ('<div class="h4"><div class="ro"><span class="k">Vrel needs</span><span class="n">6</span>'
         '<span class="txt">Target 14 (Control 9 + Command 5). 6 or more resists; a tie resists.</span></div></div>')

# Q3: the outcome, picked then applied. Vrel is Notable: refusing costs Threat, once a scene.
Q3 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + '<div class="big"><span class="n">3<small>OF 6</small></span><span class="t"><b>Vrel failed to resist</b><span>3 short: Momentum 3 to 6 (the pool is full at 6; nothing lost).</span></span></div>'
      + stepper("Momentum on the cost", "T'Lir's side: +1 to the cost for every 2 Momentum spent", 0)
      + sec3("They", [pill4("Comply", "Lets them through"), pill4("Refuse", "Spend Threat: 7 to 2. Notable: once a scene", True, 5, "Threat")])
      + '</div>')
Q3SUM = RULES("pp. 256, 278, 280")

# Q4: a player character asked, on the phone, with the bottom bar. Sorel's Stress 6 of 9 (as on the GM screen); refusing
# 4 overflows: fill the track, take a complication, Fatigued.
def phone_head(name, rank, dept, title):
    return (ab(0, 0, 390, 844, "background:#000", "")
      + ab(12, 34, 366, 58, "display:flex;gap:4px",
           f'<span class="t" style="background:{LIL};color:#000;border-radius:29px 0 0 29px;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:0 10px 6px;font-size:22px;line-height:1">{name}<small style="font-size:12px;letter-spacing:.08em">{rank}</small></span>'
           f'<span class="t" style="background:#6FB3C8;color:#000;display:flex;align-items:flex-end;padding:0 10px 6px;font-size:14px;letter-spacing:.06em">{dept}</span>'
           f'<span class="t" style="background:{LIL};color:#000;border-radius:0 29px 29px 0;display:flex;align-items:flex-end;padding:0 16px 6px 10px;font-size:14px;letter-spacing:.06em">USS AJAX</span>')
      + ab(12, 104, 366, 30, "display:flex;align-items:center;gap:8px", f'<i style="width:12px;height:24px;background:{GOLD};border-radius:12px 0 0 12px"></i><span class="t" style="color:{GOLD};font-size:19px;letter-spacing:.06em">{title}</span><i style="flex:1;height:24px;background:{GOLD};opacity:.5"></i>'))
def ppick(name, detail, on=False, num="", unit=""):  # a phone choice tile, full width (picked = lilac)
    bg = "var(--pick)" if on else "#3B3460"; fg = "var(--on-color)" if on else "var(--ink)"
    n = (f'<span style="flex:0 0 58px;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:3px solid #000">'
         f'<b class="t" style="font-size:26px;line-height:1">{num}</b><small class="t" style="font-size:11px;letter-spacing:.08em">{unit.upper()}</small></span>') if num != "" else ""
    return (f'<span style="display:flex;align-items:center;min-height:56px;border-radius:0 28px 28px 0;background:{bg};color:{fg}">{n}'
            f'<span style="flex:1;display:flex;flex-direction:column;align-items:flex-end;padding:6px 18px"><b class="t" style="font-size:20px;letter-spacing:.04em;text-transform:uppercase">{name}</b>'
            f'<small style="font-size:13px;text-align:right">{detail}</small></span></span>')
def phone_bar(left, right):
    return ab(12, 768, 366, 56, "display:flex;gap:8px",
              f'<span class="t" style="flex:0 0 112px;display:grid;place-items:center;border-radius:28px;background:#1E2A44;color:var(--ink);font-size:19px">{left}</span>'
              f'<span class="t" style="flex:1;display:grid;place-items:center;border-radius:28px;background:{SKY};color:#000;font-size:19px">{right}</span>')
Q4 = (phone_head("SOREL", "ENSIGN", "SCIENCE", "A REQUEST")
      + ab(12, 146, 366, 600, "display:flex;flex-direction:column;gap:12px",
           '<p style="margin:0;font-size:17px"><b>Captain Vrel</b> asks: <i>"Hand over the access codes, and your crew walks free."</i></p>'
           + '<div class="big"><span class="n">2<small>OF 4</small></span><span class="t"><b>Vrel\'s request stands</b><span>Control + Command: 2 successes against Difficulty 4.</span></span></div>'
           + f'<p style="margin:0;font-size:15px">Stress {segs(6, 9, 3, w=14)} <span style="color:var(--ink-muted)">6 of 9</span></p>'
           + '<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
           + ppick("Comply", "Hand over the codes") + ppick("Refuse", "Costs 4, only 3 fits: Stress 6 to 9, a complication, and you're Fatigued", True, 4, "Stress")
           + '</div>' + RULES("pp. 277, 280"))
      + phone_bar("Back", "Refuse: Fatigued"))

# Q5: an NPC tells a lie. Straight: an opposed roll on the target's phone (more successes to see through). Secret: no
# roll now; the player's always-there "Is someone lying?" decides when they look.
Q5 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Lying to", [pill4("Ens. Sorel", "On a phone", True), pill4("Cmdr. Okafor", ""), pill4("Lt. T'Lir", "")])
      + field("The lie", "Your captain has already surrendered the Ajax.")
      + sec3("Play it", [pill4("Straight", "Sorel's phone rolls to see through it"), pill4("Secret", "No roll unless Sorel asks if someone is lying", True)])
      + fold("The liar rolled", "Here, hidden", "Insight + Command: 3 successes. Only you see this; Sorel would need 4 or more.")
      + '</div>')
Q5SUM = ('<div class="h4"><div class="ro"><span class="k">Believed</span><span class="n" style="font-size:22px">trait</span>'
         '<span class="txt">On Sorel: "The captain surrendered". Vrel\'s complication range +1 while it stands. Found out: the trait goes, Vrel takes a complication. A complication on this roll makes Sorel suspicious.</span></div></div>')

# Q6: intimidation: T'Lir rolled (folded); Vrel resists; who holds the stronger position moves the target number; the
# result is picked then applied; either way, a hostility trait.
Q6 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + field("The threat", "Our phasers are locked on your bridge.")
      + fold("The asker rolled", "Here", "Presence + Security: 4 successes. Vrel must believe the threat is real.")
      + stepper("Who holds the stronger position", "T'Lir's side: Vrel needs 5. Vrel's side: Vrel needs 3", 1)
      + sec3("They resist", [pill4("Insight + Command", "Picked: Target 13", True), pill4("Pick other", "")])
      + sec3("Roll", [pill4("Roll here", "2d20", True), pill4("Type the successes", "Real dice")])
      + sec3("Result", [pill4("Intimidated", "Trait on Vrel: Fears the Ajax's phasers"), pill4("Shrugs it off", "Further threats this scene: you set how much harder")])
      + '</div>')
Q6SUM = ('<div class="h4"><div class="ro"><span class="k">Either way</span><span class="n" style="font-size:22px">trait</span>'
         '<span class="txt">"Bad blood with the Ajax": intimidation is hostile, and later talks may suffer.</span></div></div>')

# Q7: Sorel's phone in a social scene: no card, an always-there "Is someone lying?" under the usual actions; when the
# GM turned on the cost for asking too often, the button says so before the tap.
def pbtn(label, sub_, cls=""):
    bg = SKY if cls == "go" else "#3B3460"
    return (f'<span style="display:flex;flex-direction:column;justify-content:center;align-items:flex-end;min-height:56px;padding:4px 18px;border-radius:0 28px 28px 0;background:{bg};color:{"#000" if cls == "go" else "var(--ink)"}">'
            f'<b class="t" style="font-size:20px;letter-spacing:.04em;text-transform:uppercase">{label}</b><small style="font-size:13px">{sub_}</small></span>')
Q7 = (phone_head("SOREL", "ENSIGN", "SCIENCE", "TALKING WITH THE KLINGONS")
      + ab(12, 146, 366, 600, "display:flex;flex-direction:column;gap:10px",
           f'<p style="margin:0;font-size:15px">Stress {segs(6, 9, 3, w=14)} <span style="color:var(--ink-muted)">6 of 9</span></p>'
           + pbtn("Roll", "Pick what you do") + pbtn("Make a request", "Ask, show evidence, make an offer")
           + pbtn("Is someone lying?", "Ask your GM to call for a roll. This check adds 1 Threat")
           + f'<p style="margin:0;{SMALL}">Tap it whenever you doubt what you hear. It never tells you whether anyone lied: your roll does.</p>'
           + RULES("p. 282")))

# Q8: T'Lir asks, from the phone: the target, the request, the tools, then the roll, with typed Real dice.
Q8 = (phone_head("T'LIR", "LIEUTENANT", "COMMAND", "MAKE A REQUEST")
      + ab(12, 146, 366, 610, "display:flex;flex-direction:column;gap:10px",
           '<div style="display:flex;gap:8px">' + ppick("Captain Vrel", "Asked", True) + ppick("Other", "") + '</div>'
           + f'<span style="min-height:52px;display:flex;align-items:center;padding:0 14px;background:#0F1626;border:2px solid #3B3460;border-radius:0 26px 26px 0;font-size:16px">Let us through to engineering.</span>'
           + f'<p style="margin:0;{SMALL}">Lie believed, sensor logs accepted: +2. Your GM may add a trait.</p>'
           + '<div style="display:flex;gap:8px">' + ppick("Presence", "Attribute", True) + ppick("Command", "Department", True) + '</div>'
           + f'<div class="sec"><div class="cap">Your dice</div><div class="row"><span style="flex:1;min-height:52px;display:flex;align-items:center;gap:10px;padding:0 14px;background:#0F1626;border:2px solid #3B3460;border-radius:0 26px 26px 0;font-size:17px">Real dice: <b style="font-size:22px">4</b> and <b style="font-size:22px">17</b></span></div></div>'
           + f'<p style="margin:0;{SMALL}">Target 13: the 4 is 1 success. Momentum and Determination for more dice are under More.</p>')
      + phone_bar("More", "Send: 1 success"))

# Q9: the GM screen while the asker rolls on their phone: waiting, with Take over.
Q9 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + fold("The asker rolls", "On their phone", "Waiting for the roll. Presence + Command, picked on the phone.")
      + '<div style="display:flex;gap:8px;align-items:center"><span class="t" style="display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:22px;background:#1E2A44;font-size:17px">Take over</span>'
        f'<span style="{SMALL}">Roll or type it here instead; the phone is told.</span></div>'
      + '</div>')
Q9SUM = RULES("p. 280")

F = {
 "Q1-social-request.dc.html": ("Q1 A request: who's asked, what for, the tools", BASE() + panel("Lt. T'Lir makes a request", Q1, quiet("Cancel") + quiet("They agree: no roll") + main("They resist: the asker rolls"), Q1SUM), HEAD, TAIL),
 "Q2-social-rolls.dc.html": ("Q2 The one asked resists: pick, then roll", BASE() + panel("Lt. T'Lir makes a request", Q2, quiet("Back") + main("Roll to resist"), Q2SUM), HEAD, TAIL),
 "Q3-social-outcome.dc.html": ("Q3 The outcome: picked, then applied", BASE() + panel("Vrel failed to resist", Q3, quiet("Back") + main("Apply: refuses, 5 Threat"), Q3SUM), HEAD, TAIL),
 "Q4-social-phone.dc.html": ("Q4 A player asked: comply or refuse, on the phone", Q4, PH, PT),
 "Q5-social-lie.dc.html": ("Q5 Tell a lie: straight or secret", BASE() + panel("Captain Vrel tells a lie", Q5, quiet("Cancel") + main("Tell it"), Q5SUM), HEAD, TAIL),
 "Q6-social-intimidate.dc.html": ("Q6 Intimidate: both rolls, a trait either way", BASE() + panel("Lt. T'Lir intimidates Captain Vrel", Q6, quiet("Back") + main("Roll to resist"), Q6SUM), HEAD, TAIL),
 "Q7-social-secret-phone.dc.html": ("Q7 The phone in a social scene: Is someone lying?", Q7, PH, PT),
 "Q8-social-asker-phone.dc.html": ("Q8 Asking from the phone, with real dice", Q8, PH, PT),
 "Q9-social-waiting.dc.html": ("Q9 Waiting for the asker's phone", BASE("ROLLING") + panel("Lt. T'Lir makes a request", Q9, quiet("Cancel"), Q9SUM), HEAD, TAIL),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
        print(f)
