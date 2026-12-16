# The H4 look with Trek language and the extras: J1 an NPC opens fire, J2 "Lieutenant T'Lir is hit", J3 the hail on the
# player's phone (a PADD). Red Alert colours the frame; the ship's name and stardate are in the rail; Stress is a segment
# bar; NPCs carry sensor words; ranks are in names; departments wear the era's uniform colours (TNG here).
from gen import ab, OUT, LIL, APR, SKY, INK, LINE, DIM
from gen3 import HEAD, TAIL
from gen4 import MUTED
from gen5 import quiet, main, sub
from gen7 import panel
from gen8 import LCSS, sec3, pill4

RED, GOLD, TEAL = "#E5675A", "#E3C25E", "#6FB3C8"   # TNG uniforms: command and conn, operations, sciences

XCSS = """<style>
.h4 .pill.go{background:var(--action)}
.h4 .pill .bar{display:flex;gap:3px;margin-top:4px}
.h4 .pill .bar i{width:9px;height:8px;background:#000;opacity:.25}
.h4 .pill .bar i.f{opacity:1}
.h4 .pill .bar i.n{opacity:.6;background:var(--alert)}
.big{display:flex;align-items:stretch;gap:0}
.big .n{background:var(--alert);color:#000;font:600 44px/1 var(--font-display);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:4px 14px 6px;border-radius:26px 0 0 26px}
.big .n small{font:600 12px/14px var(--font-display);letter-spacing:.08em}
.big .t{background:#3A1A1C;display:flex;flex-direction:column;justify-content:center;padding:6px 18px;border-radius:0 26px 26px 0;flex:1}
.big .t b{font:600 22px/26px var(--font-display);letter-spacing:.05em;text-transform:uppercase;color:var(--alert)}
.big .t span{font-size:15px;color:var(--ink)}
.lbl{font:600 14px/1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:var(--part);margin:4px 0 0}
</style>"""

def segs(n, of, new=0, col=LIL, w=9):
    return "".join(f'<i style="display:inline-block;width:{w}px;height:9px;margin-right:2px;background:{col if k < n else ("#FF9A8A" if k < n + new else "#2A3150")}"></i>' for k in range(of))

def trekboard(rows, mom=2, threat=6, alert=True, view="SCENE"):
    """The GM board with the extras: the ship's name, a stardate, Red Alert in the frame, Stress bars, sensor words."""
    bar = RED if alert else LIL
    h = ""
    h += ab(12, 12, 128, 112, f"background:{LIL};border-radius:40px 0 0 0;display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end;padding:0 10px 8px",
            '<span class="t" style="color:#000;font-size:24px;line-height:1">USS AJAX</span><span class="t" style="color:#000;font-size:13px;letter-spacing:.06em">STARDATE 47634.4</span>')
    for i, (n, c) in enumerate([(v, INK if v == view else LIL) for v in ("SCENE", "RULES", "NPCS", "NOTES")]):
        h += ab(12, 128 + i * 48, 128, 44, f"background:{c};display:flex;align-items:center;justify-content:flex-end;padding:0 12px", f'<span class="t" style="color:#000;font-size:18px">{n}</span>')
    h += ab(12, 322, 128, 216, "background:#3B3460")
    for i, (n, c) in enumerate([("HELP", LIL), ("JOIN CODE", APR)]):
        h += ab(12, 542 + i * 48, 128, 44, f"background:{c};display:flex;align-items:center;justify-content:flex-end;padding:0 12px", f'<span class="t" style="color:#000;font-size:18px">{n}</span>')
    h += ab(140, 12, 720, 16, f"background:{bar}") + ab(864, 8, 120, 24, f"background:{RED if alert else APR};display:flex;align-items:center;justify-content:center",
                                                        '<span class="t" style="color:#000;font-size:15px;letter-spacing:.08em">RED ALERT</span>' if alert else "") + ab(988, 12, 280, 16, f"background:{bar}")
    h += ab(12, 638, 128, 20, f"background:{bar};border-radius:0 0 0 20px") + ab(190, 638, 1078, 20, f"background:{bar if alert else SKY}")
    h += ab(162, 38, 230, 44, f"border:2px solid {SKY};border-radius:22px;display:flex;align-items:center;padding:0 18px;color:{DIM};font-size:15px", "Search the rules")
    pips = "".join(f'<i style="display:inline-block;width:14px;height:24px;margin-right:4px;border:2px solid {SKY};background:{SKY if k < mom else "transparent"}"></i>' for k in range(6))
    h += ab(404, 38, 300, 44, "background:#111A2C;border-radius:22px;display:flex;align-items:center;gap:12px;padding:0 18px", f'<span style="font-size:15px">Momentum</span><span>{pips}</span>')
    h += ab(716, 38, 180, 44, "background:#111A2C;border-radius:22px;display:flex;align-items:center;gap:14px;padding:0 18px", f'<span style="font-size:15px">Threat</span><span class="t" style="font-size:26px;color:{APR}">{threat}</span>')
    h += ab(908, 38, 90, 44, f"background:{SKY};border-radius:22px;display:flex;align-items:center;justify-content:center", '<span class="t" style="color:#000;font-size:22px">Roll</span>')
    h += ab(1010, 94, 258, 22, "display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:{LIL};border-radius:11px 0 0 11px"></i><span class="t" style="color:{LIL};font-size:16px">IN THIS SCENE</span><i style="flex:1;height:22px;background:{LIL}"></i><span class="t" style="color:{LIL};font-size:16px">ROUND 2</span>')
    y = 128
    for (n, line2, col, chip) in rows:
        inner = (f'<div style="width:4px;align-self:stretch;background:{col}"></div><div style="flex:1;min-width:0"><div class="t" style="font-size:18px;color:{col}">{n}</div>'
                 f'<div style="font-size:12px;color:{DIM}">{line2}</div></div>{chip}')
        h += ab(1010, y, 258, 54, f"display:flex;align-items:center;gap:10px;border-bottom:1px solid {LINE}", inner)
        y += 58
    h += ab(1110, 590, 158, 36, f"border:2px solid {RED};border-radius:18px;display:flex;align-items:center;justify-content:center", f'<span class="t" style="color:{RED};font-size:16px;letter-spacing:.05em">STAND DOWN</span>')
    return h

def chip(t, col, fill=False):
    return f'<span class="t" style="border:2px solid {col};{"background:" + col + ";color:#000" if fill else "color:" + col};border-radius:14px;padding:3px 9px;font-size:13px;letter-spacing:.06em;white-space:nowrap">{t}</span>'

def crew(n, s, col, c):
    return (n, f'{segs(s, 9)}<span style="margin-left:4px">Stress {s} of 9</span>', col, c)

ROWS_J1 = [crew("LT. T'LIR", 0, LIL, chip("TARGET", "#FF9A8A")), crew("CMDR. OKAFOR", 2, LIL, chip("ACTED", "#6B7799")), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
           ("KLINGON WARRIOR", "Hostile, minor", RED, chip("FIRING", RED, True)), ("SECOND KLINGON", "Hostile, minor", RED, chip("READY", SKY)), ("THIRD KLINGON", "Hostile, minor", RED, chip("READY", SKY))]
ROWS_J2 = [crew("LT. T'LIR", 0, LIL, chip("HIT", "#FF9A8A", True))] + ROWS_J1[1:3] + [("KLINGON WARRIOR", "Hostile, minor", RED, chip("ACTED", "#6B7799"))] + ROWS_J1[4:]

# J1: an NPC opens fire
# The weapon decides the injury row (data: injury and type): ranged and both = "Setting" (set to stun / kill); melee and
# both = "Injury" (Stun / Deadly); one only = no choice, just a readout. The Klingon disruptor pistol is Deadly only.
RDO = lambda cap, big, txt: (f'<div class="sec" style="min-height:44px"><div class="cap">{cap}</div><div class="ro" style="align-items:stretch">'
                             f'<span class="k" style="border-radius:0;font-size:17px;padding:0 14px 9px">{big}</span><span class="txt">{txt}</span></div></div>')
J1 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Weapon", [pill4("Disruptor pistol", "Ranged, Deadly only", True, 3, "Sev"), pill4("D'k tahg", "Melee, Deadly only", False, 2, "Sev"), pill4("Unarmed", "Melee, Stun only", False, 1, "Sev")])
      + sec3("Target", [pill4("Lt. T'Lir", "Out of 9", True, 0, "Stress"), pill4("Cmdr. Okafor", "Out of 9", False, 2, "Stress"), pill4("Ens. Sorel", "Out of 9", False, 6, "Stress")])
      + RDO("Injury", "Deadly", "This weapon only kills. It costs 1 Threat (6 left).")
      + sec3("Target is", [pill4("In the open", "", True), pill4("Defending or in cover", "Opposed: they roll too")]) + '</div>')
J1SUM = (f'<div class="h4"><div class="ro"><span class="k">Target</span><span class="n">11</span><span>Daring</span><span style="background:{GOLD}">Security</span>'
         '<span class="k">Difficulty</span><span class="n">2</span><span class="txt">Ranged: Lt. T\'Lir must be in line of sight.</span></div></div>')

# J2: Lieutenant T'Lir is hit. Hail first (the player's call); evade or take the hit if they answer out loud.
def act4(name, detail, num="", unit="", cls="", extra=""):
    n = f'<span class="num">{num}<small>{unit}</small></span>' if num != "" else ""
    return f'<button type="button" class="pill {cls}" style="min-height:62px">{n}<span class="lab"><b>{name}</b><small class="d">{detail}</small>{extra}</span></button>'
J2 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + '<div class="big"><span class="n">4<small>SEV</small></span><span class="t"><b>Deadly: disruptor wound</b><span>From the Klingon Warrior\'s disruptor pistol. No Protection. '
      + '<a style="color:var(--action)">Change</a></span></span></div>'
      + act4("Hail Lt. T'Lir", "Evading or taking the hit is the player's call (Core p. 292). Their answer lands here.", cls="go")
      + '<p class="lbl">Or choose for them, if they answer out loud</p>'
      + act4("Evade", "Stress from 0 to 4 of 9. No Injury.", 4, "Stress", extra=f'<span class="bar" style="justify-content:flex-end">{"".join("<i class=n></i>" if k < 4 else "<i></i>" for k in range(9))}</span>')
      + act4("Take the hit", "Disruptor wound (Deadly). Lt. T'Lir is Defeated.") + '</div>')
J2SUM = f'<p style="margin:0;{MUTED}">Evading costs Stress equal to the severity; any Injury defeats a character (Core p. 292).</p>'

# J3: the player's phone as a PADD: the hail arrives with the same words
J3 = (ab(0, 0, 390, 844, "background:#000", "")
      + ab(0, 0, 390, 26, f"background:{RED};display:flex;align-items:center;justify-content:center", '<span class="t" style="color:#000;font-size:15px;letter-spacing:.1em">RED ALERT</span>')
      + ab(12, 34, 366, 58, "display:flex;gap:4px",
           f'<span class="t" style="background:{LIL};color:#000;border-radius:29px 0 0 29px;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:0 10px 6px;font-size:22px;line-height:1">T\'LIR<small style="font-size:12px;letter-spacing:.08em">LIEUTENANT</small></span>'
           f'<span class="t" style="background:{GOLD};color:#000;display:flex;align-items:flex-end;padding:0 10px 6px;font-size:14px;letter-spacing:.06em">SECURITY</span>'
           f'<span class="t" style="background:{LIL};color:#000;border-radius:0 29px 29px 0;display:flex;align-items:flex-end;padding:0 16px 6px 10px;font-size:14px;letter-spacing:.06em">USS AJAX</span>')
      + ab(12, 104, 366, 30, f"display:flex;align-items:center;gap:8px", f'<i style="width:12px;height:24px;background:{RED};border-radius:12px 0 0 12px"></i><span class="t" style="color:{RED};font-size:19px;letter-spacing:.06em">INCOMING HAIL FROM THE GM</span><i style="flex:1;height:24px;background:{RED};opacity:.5"></i>')
      + ab(12, 146, 366, 560, "display:flex;flex-direction:column;gap:12px",
           '<p class="t" style="margin:0;font-size:40px;line-height:1;color:var(--alert)">You\'re hit</p>'
           + '<div class="big"><span class="n">4<small>SEV</small></span><span class="t"><b>Deadly: disruptor wound</b><span>From the Klingon Warrior\'s disruptor pistol.</span></span></div>'
           + f'<p style="margin:0;font-size:15px">Stress {segs(0, 9, 4, w=14)} <span style="color:var(--ink-muted)">0 of 9 now</span></p>'
           + '<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
           + act4("Evade", "Stress from 0 to 4 of 9. No Injury.", 4, "Stress")
           + act4("Take the hit", "Disruptor wound (Deadly). You're Defeated.") + '</div>'
           + f'<p style="margin:0;{MUTED}">Evading costs Stress equal to the severity; any Injury defeats you (Core p. 292).</p>'))

PH = HEAD.replace("width:1280px;height:670px", "width:390px;height:844px")
PT = TAIL.replace('"width":1280,"height":670', '"width":390,"height":844')
F = {
 "J1-trek-npc-fires.dc.html": ("J1 Trek: an NPC opens fire", trekboard(ROWS_J1) + panel("Klingon Warrior opens fire", J1, quiet("Cancel") + main("Roll to hit"), J1SUM), HEAD, TAIL),
 "J2-trek-hit.dc.html": ("J2 Trek: Lieutenant T'Lir is hit", trekboard(ROWS_J2) + panel("Lieutenant T'Lir is hit", J2, quiet("Cancel"), J2SUM), HEAD, TAIL),
 "J3-trek-padd-hail.dc.html": ("J3 Trek: the hail on T'Lir's PADD", J3, PH, PT),
}
if __name__ == "__main__":
  for f, (title, inner, hd, tl) in F.items():
    open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
    print(f)
