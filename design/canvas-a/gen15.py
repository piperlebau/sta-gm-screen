# Row Q: the social request mode (council M7, rows 68, 70, 72 to 75; Core pp. 279 to 282). One ActionPanel flow in the
# social colour, folding in the old Resist dialog. Q1 the request, Q2 both rolls, Q3 the outcome on the GM screen, Q4 the
# outcome on the resisting player's phone. Rules: the asker rolls first and sets the Difficulty; each lie that worked,
# evidence accepted, or other trait in their favour adds 1 (her 12-17 ruling: to the Difficulty and to the Stress); no
# attribute + department is preset (p. 280); a loser may still refuse by taking Stress equal to the asker's successes
# (+1 per 2 Momentum, +1 per lie and evidence); a Notable NPC may avoid it once a scene.
from gen import ab, OUT, LIL, SKY, DIM
from gen3 import HEAD, TAIL
from gen4 import panel as task_panel, MUTED
from gen5 import quiet, main, sub
from gen8 import LCSS, sec3, pill4
from gen9 import trekboard, crew, chip, segs, XCSS, RED, GOLD, act4, PH, PT, RDO

def panel(title, body, foot, sumline):
    return task_panel(title, body, foot, sumline).replace("k-part-task", "k-part-social")

def stepper(name, detail, n):
    btn = "width:40px;height:40px;border-radius:20px;border:1px solid currentColor;background:none;color:inherit;font:500 20px/1 var(--font-body)"
    on = "background:var(--pick);color:var(--on-color)" if n else "background:#3B3460"
    return (f'<div style="display:flex;align-items:center;gap:10px;min-height:52px;border-radius:0 26px 26px 0;padding:4px 10px 4px 14px;{on}">'
            f'<span style="flex:1"><b style="font:500 19px/22px var(--font-display);letter-spacing:.04em;text-transform:uppercase">{name}</b><br><small style="font-size:13px">{detail}</small></span>'
            f'<button style="{btn}">−</button><span style="font:500 24px var(--font-display);min-width:1ch;text-align:center">{n}</span><button style="{btn}">+</button></div>')

def field(cap, val):
    return (f'<div class="sec"><div class="cap">{cap}</div><div class="row"><span style="flex:1;min-height:52px;display:flex;align-items:center;padding:0 16px;'
            f'background:#0F1626;border:2px solid #3B3460;border-radius:0 26px 26px 0;font-size:17px">{val}</span></div></div>')

ROWS = [crew("LT. T'LIR", 2, LIL, chip("ASKING", LIL, True)), crew("CMDR. OKAFOR", 2, LIL, chip("READY", SKY)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
        ("CAPTAIN VREL", "Notable, Klingon commander", RED, chip("ASKED", RED)), ("KLINGON WARRIOR × 2", "Hostile, minor", RED, chip("READY", SKY))]
BASE = lambda: trekboard(ROWS, mom=3, threat=7, alert=False).replace("STAND DOWN", "BATTLE STATIONS")

# Q1: the request. Who's asked, what for, and the social tools in play (pp. 280 to 283): each lie believed, piece of
# evidence accepted, intimidation that worked and offer on the table is a trait in the asker's favour, +1 each.
def tool(kind, name, detail, col):
    return (f'<div style="display:flex;align-items:center;gap:10px;min-height:50px;border-radius:0 25px 25px 0;padding:4px 14px;background:#3B3460">'
            f'<span class="t" style="min-width:104px;color:{col};font-size:15px;letter-spacing:.06em">{kind}</span>'
            f'<span style="flex:1"><b style="font:500 18px/21px var(--font-display);letter-spacing:.04em;text-transform:uppercase">{name}</b><br><small style="font-size:13px">{detail}</small></span>'
            f'<span class="t" style="font-size:20px;color:var(--number)">+1</span></div>')
def addb(label):
    return f'<span class="t" style="display:inline-flex;align-items:center;height:44px;padding:0 18px;border-radius:22px;border:2px solid {LIL};color:{LIL};font-size:17px;letter-spacing:.04em">+ {label}</span>'
Q1 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Asking", [pill4("Captain Vrel", "Notable: may avoid it once a scene", True), pill4("Klingon Warrior", "Minor"), pill4("Someone not listed", "")])
      + field("What T'Lir asks", "Let us through to engineering. The prototype stays aboard.")
      + sec3("Their answer", [pill4("They agree", "No roll: it's done (p. 279)"), pill4("They resist", "An opposed task: T'Lir rolls first", True)])
      + '<p class="lbl" style="margin:6px 0 0">Social tools in play: each makes it 1 harder to resist (pp. 279 to 283)</p>'
      + tool("LIE", "The Corbomite device", "Vrel believed it (its own roll). T'Lir's complication range +1 while it stands.", GOLD)
      + tool("EVIDENCE", "The sensor logs", "Vrel accepted them", SKY)
      + tool("INTIMIDATED", "Fears the Ajax's phasers", "Imposed by T'Lir's threat (its own roll)", RED)
      + tool("OFFER", "Safe passage for the freighter", "Its cost, a complication for T'Lir's side: owes the Klingons a favour", LIL)
      + f'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">{addb("Tell a lie")}{addb("Show evidence")}{addb("Intimidate")}{addb("Make an offer")}</div>'
      + '</div>')
Q1SUM = ('<div class="h4"><div class="ro"><span class="k">Difficulty to resist</span><span class="n">?</span>'
         '<span class="txt">T\'Lir\'s successes + 4. Refused, the same request can\'t be made again until something changes, like a new offer (pp. 279, 283).</span></div></div>')

# Q2: both rolls, one after the other. No pair is preset: the GM (or the player) picks what fits how they ask (p. 280).
Q2 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + '<p class="lbl" style="margin:0">1. T\'Lir asks: pick what fits the approach</p>'
      + sec3("Attribute", [pill4("Control", ""), pill4("Insight", ""), pill4("Presence", "", True), pill4("Reason", ""), pill4("Daring", ""), pill4("Fitness", "")])
      + sec3("Department", [pill4("Command", "", True), pill4("Science", ""), pill4("Security", ""), pill4("Conn", ""), pill4("Engineering", ""), pill4("Medicine", "")])
      + RDO("Rolled", "On T\'Lir\'s phone", "3 successes, +1 lie, +1 evidence, +1 intimidated, +1 offer: Difficulty 7 for Vrel to resist, and 7 Stress if Vrel loses and refuses anyway.")
      + '<p class="lbl" style="margin:6px 0 0">2. Vrel resists: pick what fits the refusal</p>'
      + sec3("Attribute", [pill4("Control", "", True), pill4("Insight", ""), pill4("Presence", ""), pill4("Reason", ""), pill4("Daring", ""), pill4("Fitness", "")])
      + sec3("Department", [pill4("Command", "", True), pill4("Science", ""), pill4("Security", ""), pill4("Conn", ""), pill4("Engineering", ""), pill4("Medicine", "")])
      + sec3("Roll", [pill4("Roll here", "2d20", True), pill4("Type the successes", "Real dice")]) + '</div>')
Q2SUM = ('<div class="h4"><div class="ro"><span class="k">Vrel needs</span><span class="n">7</span>'
         '<span class="txt">Vrel rolls second: 7 or more resists; a tie resists (p. 256). Seeing through a lie is its own roll, where a tie goes to the liar.</span></div></div>')

# Q3: the outcome. Vrel scored 3 of 7 and lost: comply, refuse anyway by taking Stress, or (Notable) avoid it.
Q3 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + '<div class="big"><span class="n">3<small>OF 7</small></span><span class="t"><b>Vrel failed to resist</b><span>Vrel rolled 3 successes against Difficulty 7: 4 short, so T\'Lir\'s side gains 4 Momentum (p. 256). '
        'Spending 2 of it makes refusing cost 1 more Stress (p. 280).</span></span></div>'
      + stepper("Momentum on the severity", "+1 Stress for every 2 Momentum spent, Repeatable", 0)
      + act4("Vrel complies", "Vrel lets them through. The scene moves on.", cls="go")
      + act4("Vrel refuses anyway", "Takes 7 Stress: the asker's 3 successes, +4 for the social tools. 5 of 12 left.", 7, "Stress",
             extra=f'<span class="bar" style="justify-content:flex-end">{"".join("<i class=n></i>" if k < 7 else "<i></i>" for k in range(12))}</span>')
      + act4("Vrel avoids it", "Notable: once a scene, no Stress (p. 278). Used this scene: no.") + '</div>')
Q3SUM = f'<p style="margin:0;{MUTED}">Resisting a request: the loser complies or takes Stress equal to the severity (Core pp. 280 to 282). This replaces the old Resist dialog.</p>'

# Q4: when a player character is asked: an NPC asks Ens. Sorel; Sorel's phone rolls second and gets the choice.
Q4 = (ab(0, 0, 390, 844, "background:#000", "")
      + ab(12, 34, 366, 58, "display:flex;gap:4px",
           f'<span class="t" style="background:{LIL};color:#000;border-radius:29px 0 0 29px;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:0 10px 6px;font-size:22px;line-height:1">SOREL<small style="font-size:12px;letter-spacing:.08em">ENSIGN</small></span>'
           f'<span class="t" style="background:#6FB3C8;color:#000;display:flex;align-items:flex-end;padding:0 10px 6px;font-size:14px;letter-spacing:.06em">SCIENCE</span>'
           f'<span class="t" style="background:{LIL};color:#000;border-radius:0 29px 29px 0;display:flex;align-items:flex-end;padding:0 16px 6px 10px;font-size:14px;letter-spacing:.06em">USS AJAX</span>')
      + ab(12, 104, 366, 30, "display:flex;align-items:center;gap:8px", f'<i style="width:12px;height:24px;background:{GOLD};border-radius:12px 0 0 12px"></i><span class="t" style="color:{GOLD};font-size:19px;letter-spacing:.06em">A REQUEST</span><i style="flex:1;height:24px;background:{GOLD};opacity:.5"></i>')
      + ab(12, 146, 366, 640, "display:flex;flex-direction:column;gap:12px",
           '<p style="margin:0;font-size:17px"><b>Captain Vrel</b> asks: <i>"Hand over the access codes, and your crew walks free."</i></p>'
           + '<div class="big"><span class="n">2<small>OF 4</small></span><span class="t"><b>You didn\'t resist it</b><span>You rolled Control + Command: 2 successes against Difficulty 4.</span></span></div>'
           + f'<p style="margin:0;font-size:15px">Stress {segs(3, 9, 4, w=14)} <span style="color:var(--ink-muted)">3 of 9 now</span></p>'
           + '<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
           + act4("Comply", "You hand over the codes.", cls="go")
           + act4("Refuse anyway", "Take 4 Stress: from 3 to 7 of 9.", 4, "Stress") + '</div>'
           + f'<p style="margin:0;{MUTED}">Refusing a request you failed to resist costs Stress (Core p. 280). Your GM sees your choice at once.</p>'))

# Q5: an NPC tells a player character a lie. The book's two ways to play it (p. 282): straight (an opposed roll; the target
# needs more successes than the liar to see through, p. 280) or secret (no roll unless the player suspects; asking too
# often adds 1 Threat each time). Believed, the lie is a trait on the target; found out, the liar loses it and takes a
# complication (p. 281).
Q5 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Lying to", [pill4("Ens. Sorel", "On a phone", True), pill4("Cmdr. Okafor", ""), pill4("Lt. T'Lir", "")])
      + field("The lie", "Your captain has already surrendered the Ajax.")
      + sec3("Play it", [pill4("Straight", "Sorel's phone rolls to see through it: more successes than Vrel"), pill4("Secret", "No roll unless Sorel suspects (p. 282)", True)])
      + RDO("Vrel rolled", "Hidden", "3 successes. Kept from the phones: Sorel needs 4 or more to see through it, if Sorel looks.")
      + sec3("Asking too often", [pill4("Free", "Each check costs nothing"), pill4("+1 Threat a check", "Once they ask about everything (p. 282)", True)])
      + '</div>')
Q5SUM = ('<div class="h4"><div class="ro"><span class="k">If believed</span><span class="n">+1</span>'
         '<span class="txt">A trait on Sorel, "The captain surrendered", +1 to Vrel\'s requests. Vrel\'s complication range +1. Found out: the trait goes, and Vrel takes a complication (p. 281).</span></div></div>')

# Q6: intimidation is its own opposed task (p. 282); the Difficulty leans on who holds the stronger position. Success
# imposes a fear trait; failure makes further threats harder this scene (the book gives no number: the GM sets it).
Q6 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + field("The threat", "Our phasers are locked on your bridge.")
      + RDO("T'Lir rolled", "Presence + Security", "4 successes. Vrel resists with what fits, and needs 4 or more to shrug it off.")
      + stepper("Who holds the stronger position", "+ if T'Lir's side is stronger (harder to shrug off), − if Vrel's is (p. 282)", 0)
      + act4("Vrel is intimidated", "Trait on Vrel: \"Fears the Ajax's phasers\". +1 to T'Lir's side's requests.", cls="go")
      + act4("Vrel shrugs it off", "Further threats against Vrel are harder this scene (p. 282): set how much when you next intimidate.")
      + f'<p style="margin:0;{MUTED}">Intimidation is hostile: it can sour later talks, and few will bargain with someone who threatened them (pp. 282, 283).</p>'
      + '</div>')
Q6SUM = f'<p style="margin:0;{MUTED}">Make an offer needs no roll: it adds a trait (the offer) and a complication (its cost), and counts as a change, so a refused request can be asked again (p. 283).</p>'

# Q7: the secret lie on the target's phone: the words, no roll, and a way to say "something's off".
Q7 = (ab(0, 0, 390, 844, "background:#000", "")
      + ab(12, 34, 366, 58, "display:flex;gap:4px",
           f'<span class="t" style="background:{LIL};color:#000;border-radius:29px 0 0 29px;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:0 10px 6px;font-size:22px;line-height:1">SOREL<small style="font-size:12px;letter-spacing:.08em">ENSIGN</small></span>'
           f'<span class="t" style="background:#6FB3C8;color:#000;display:flex;align-items:flex-end;padding:0 10px 6px;font-size:14px;letter-spacing:.06em">SCIENCE</span>'
           f'<span class="t" style="background:{LIL};color:#000;border-radius:0 29px 29px 0;display:flex;align-items:flex-end;padding:0 16px 6px 10px;font-size:14px;letter-spacing:.06em">USS AJAX</span>')
      + ab(12, 104, 366, 30, "display:flex;align-items:center;gap:8px", f'<i style="width:12px;height:24px;background:{GOLD};border-radius:12px 0 0 12px"></i><span class="t" style="color:{GOLD};font-size:19px;letter-spacing:.06em">CAPTAIN VREL SAYS</span><i style="flex:1;height:24px;background:{GOLD};opacity:.5"></i>')
      + ab(12, 146, 366, 640, "display:flex;flex-direction:column;gap:12px",
           '<p style="margin:0;font-size:19px"><i>"Your captain has already surrendered the Ajax."</i></p>'
           + '<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
           + act4("Something's off", "Ask to look for a lie. Your GM decides if you roll.")
           + '</div>'
           + f'<p style="margin:0;{MUTED}">Whether to believe it is up to you (Core p. 282). Asking about everyone, every time, can add to Threat.</p>'))

F = {
 "Q1-social-request.dc.html": ("Q1 A request: who's asked, what for, what helps", BASE() + panel("Lt. T'Lir makes a request", Q1, quiet("Cancel") + main("Roll for T'Lir"), Q1SUM), HEAD, TAIL),
 "Q2-social-rolls.dc.html": ("Q2 Both rolls: the asker first, no pair preset", BASE() + panel("Lt. T'Lir makes a request", Q2, quiet("Back") + main("Roll for Vrel"), Q2SUM), HEAD, TAIL),
 "Q3-social-outcome.dc.html": ("Q3 The outcome: comply, take Stress, or avoid", BASE() + panel("Vrel failed to resist", Q3, quiet("Back"), Q3SUM), HEAD, TAIL),
 "Q4-social-phone.dc.html": ("Q4 A player asked: the choice on their phone", Q4, PH, PT),
 "Q5-social-lie.dc.html": ("Q5 Tell a lie: straight or secret (p. 282)", BASE() + panel("Captain Vrel tells a lie", Q5, quiet("Cancel") + main("Tell it"), Q5SUM), HEAD, TAIL),
 "Q6-social-intimidate.dc.html": ("Q6 Intimidate: its own roll, a fear trait", BASE() + panel("Lt. T'Lir intimidates Captain Vrel", Q6, quiet("Back"), Q6SUM), HEAD, TAIL),
 "Q7-social-secret-phone.dc.html": ("Q7 A secret lie on the phone: no roll", Q7, PH, PT),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
        print(f)
