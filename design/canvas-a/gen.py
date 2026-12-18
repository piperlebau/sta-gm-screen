# Builds the step 2 artboards: flow A (a chain of pop-ups) and flow B (a docked action panel), same attack in both.
import os
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "project") + "/"  # design/canvas-a/project in the repo
RED, RED2, LIL, SKY, APR, INK, DIM, PANEL, LINE = "#E58A7B", "#C46F62", "#B9A5E8", "#7FC4EA", "#F2A65A", "#E8ECF4", "#AEB9CC", "#1D2740", "#33405E"

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Antonio:wght@500;600&amp;family=Public+Sans:wght@400;500;600&amp;display=swap">
<style>
body{{margin:0;background:#000}}
*{{box-sizing:border-box}}
.t{{font-family:Antonio,'Arial Narrow',sans-serif;letter-spacing:.02em}}
.tile{{border:1px solid #33405E;border-radius:4px;background:transparent;color:#E8ECF4;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:6px 14px;min-height:52px;text-align:left}}
.tile b{{font:500 20px Antonio,'Arial Narrow',sans-serif;letter-spacing:.02em}}
.tile span{{font:400 13px 'Public Sans',system-ui,sans-serif;color:#AEB9CC}}
.on{{background:#B9A5E8;border-color:#B9A5E8;color:#000}}.on span{{color:#1D1A2E}}
.lbl{{font:500 16px Antonio,'Arial Narrow',sans-serif;letter-spacing:.04em;margin:0 0 6px}}
.die{{width:40px;height:40px;border-radius:4px;display:flex;align-items:center;justify-content:center;font:500 22px Antonio,'Arial Narrow',sans-serif}}
.pill{{border:0;border-radius:22px;min-height:44px;padding:0 20px;font:500 18px Antonio,'Arial Narrow',sans-serif;letter-spacing:.02em}}
</style>
</helmet>
<div style="width:1280px;height:670px;position:relative;overflow:hidden;background:#000;font-family:'Public Sans',system-ui,sans-serif;color:#E8ECF4">
"""
TAIL = """</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":670}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
"""

def ab(x, y, w, h, style="", inner=""):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;{style}">{inner}</div>\n'

def board(rows, mom=2, threat=6, center=True, view="SCENE"):
    """The GM board as it is today, simplified. rows: (name, sub, colour, word, extra-style, chip)"""
    h = ""
    h += ab(12, 12, 128, 112, f"background:{LIL};border-radius:40px 0 0 0;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 10px 8px",
            '<span class="t" style="color:#000;font-size:19px;text-align:right;line-height:1.1">STA 2E GM<br>SCREEN</span>')
    for i, (n, c) in enumerate([(v, INK if v == view else LIL) for v in ("SCENE", "RULES", "NPCS", "NOTES")]):
        h += ab(12, 128 + i * 48, 128, 44, f"background:{c};display:flex;align-items:center;justify-content:flex-end;padding:0 12px", f'<span class="t" style="color:#000;font-size:18px">{n}</span>')
    h += ab(12, 322, 128, 216, "background:#3B3460")
    for i, (n, c) in enumerate([("HELP", LIL), ("JOIN CODE", APR)]):
        h += ab(12, 542 + i * 48, 128, 44, f"background:{c};display:flex;align-items:center;justify-content:flex-end;padding:0 12px", f'<span class="t" style="color:#000;font-size:18px">{n}</span>')
    h += ab(140, 12, 720, 16, f"background:{LIL}") + ab(864, 12, 120, 16, f"background:{APR}") + ab(988, 12, 280, 16, f"background:{LIL}")
    h += ab(12, 638, 128, 20, f"background:{LIL};border-radius:0 0 0 20px") + ab(190, 638, 1078, 20, f"background:{SKY}")
    # top row
    h += ab(162, 38, 230, 44, f"border:2px solid {SKY};border-radius:22px;display:flex;align-items:center;padding:0 18px;color:{DIM};font-size:15px", "Search the rules")
    pips = "".join(f'<i style="display:inline-block;width:14px;height:24px;margin-right:4px;border:2px solid {SKY};background:{SKY if k < mom else "transparent"}"></i>' for k in range(6))
    h += ab(404, 38, 300, 44, f"background:#111A2C;border-radius:22px;display:flex;align-items:center;gap:12px;padding:0 18px", f'<span style="font-size:15px">Momentum</span><span>{pips}</span>')
    h += ab(716, 38, 180, 44, f"background:#111A2C;border-radius:22px;display:flex;align-items:center;gap:14px;padding:0 18px", f'<span style="font-size:15px">Threat</span><span class="t" style="font-size:26px;color:{APR}">{threat}</span>')
    h += ab(908, 38, 90, 44, f"background:{SKY};border-radius:22px;display:flex;align-items:center;justify-content:center", '<span class="t" style="color:#000;font-size:22px">Roll</span>')
    # right column
    h += ab(1010, 94, 258, 22, f"display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:{LIL};border-radius:11px 0 0 11px"></i><span class="t" style="color:{LIL};font-size:16px">IN THIS SCENE</span><i style="flex:1;height:22px;background:{LIL};display:flex;align-items:center;justify-content:flex-end;padding-right:8px;font-style:normal"><span class="t" style="color:#000;font-size:15px">ROUND 2</span></i>')
    y = 130
    for (n, sub, col, word, extra, chip) in rows:
        inner = (f'<div style="width:4px;align-self:stretch;background:{col}"></div><div style="flex:1;min-width:0"><div class="t" style="font-size:19px;color:{col}">{n}</div>'
                 f'<div style="font-size:12px;color:{DIM}">{sub}</div></div>')
        if chip: inner += chip
        elif word: inner += f'<span class="t" style="background:#253150;border-radius:16px;padding:6px 12px;font-size:14px;letter-spacing:.06em">{word}</span>'
        h += ab(1010, y, 258, 54, f"display:flex;align-items:center;gap:10px;border-bottom:1px solid {LINE};{extra}", inner)
        y += 58
    if center:
        h += ab(162, 96, 780, 40, "", '<span class="t" style="font-size:28px">DERELICT FREIGHTER, CARGO BAY</span>')
        h += ab(162, 144, 780, 44, "display:flex;gap:8px;align-items:center", f'<span class="t" style="color:{DIM};font-size:15px;margin-right:6px">TRAITS</span>'
                + "".join(f'<span style="border:1px solid {LINE};border-radius:22px;padding:10px 16px;font-size:15px">{x}</span>' for x in ["Darkness", "Coolant leak 2"]))
        h += ab(162, 200, 780, 22, "display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:#5B6A99;border-radius:11px 0 0 11px"></i><span class="t" style="color:#9AA8D0;font-size:16px">NOTES</span><i style="flex:1;height:22px;background:#5B6A99"></i>')
        h += ab(162, 228, 780, 70, f"border:1px solid {LINE};border-radius:8px;padding:10px 12px;font-size:15px", "The manifest lists 40 crates; only 38 are here.")
        h += ab(162, 314, 380, 22, "display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:#8F9AC8;border-radius:11px 0 0 11px"></i><span class="t" style="color:#B5BEE0;font-size:16px">TRACKS</span><i style="flex:1;height:22px;background:#8F9AC8"></i>')
        h += ab(162, 344, 380, 110, f"background:{PANEL};border-radius:8px;padding:12px;font-size:15px", '<b>Restore main power</b><br><span style="color:#AEB9CC;font-size:13px">Extended task, 7 of 12</span>')
        h += ab(562, 314, 380, 22, "display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:{SKY};border-radius:11px 0 0 11px"></i><span class="t" style="color:{SKY};font-size:16px">ROLLS</span><i style="flex:1;height:22px;background:{SKY}"></i>')
        h += ab(562, 344, 380, 110, "font-size:14px;line-height:2", "Sorel rolled Control + Engineering: 1 complication.<br>Okafor rolled Fitness + Security: 1 success.")
    return h

def roster(tl=("READY", "", None), kw=("READY", "", None)):
    return [("T'LIR", "Stress 0 of 9", LIL, tl[0], tl[1], tl[2]), ("OKAFOR", "Stress 2 of 9", LIL, "ACTED", "opacity:.7", None),
            ("SOREL", "Stress 6 of 9", LIL, "READY", "", None), ("KLINGON WARRIOR", "Minor: any Injury defeats it", RED, kw[0], kw[1], kw[2]),
            ("SECOND KLINGON", "Minor", RED, "READY", "", None), ("THIRD KLINGON", "Minor", RED, "READY", "", None)]

def chip(text, col):
    return f'<span class="t" style="border:2px solid {col};color:{col};border-radius:16px;padding:4px 10px;font-size:14px;letter-spacing:.04em;white-space:nowrap">{text}</span>'

def steps(cur):
    s = ""
    for i, n in enumerate(["Choose", "Roll", "Result"], 1):
        on = i == cur
        s += f'<span class="t" style="display:flex;align-items:center;gap:6px;padding:4px 12px 4px 4px;border-radius:14px;font-size:16px;{"background:" + RED + ";color:#000" if on else "color:" + DIM}"><i style="font-style:normal;width:22px;height:22px;border-radius:11px;display:flex;align-items:center;justify-content:center;{"background:#000;color:" + RED if on else "border:1px solid " + LINE}">{i}</i>{n}</span>'
    return f'<div style="display:flex;gap:6px">{s}</div>'

def dock(title, cur, body, foot):
    """The docked panel: over the scene's middle, below the top row; the rail, Momentum, Threat and In this scene stay."""
    return (ab(152, 92, 846, 536, "background:#000", "")
            + ab(152, 92, 846, 536, "display:grid;grid-template-columns:22px minmax(0,1fr);grid-template-rows:auto 1fr auto;column-gap:16px;row-gap:10px",
                 f'<div style="grid-row:1/4;background:{RED};border-radius:22px 0 0 22px"></div>'
                 f'<div style="display:flex;align-items:center;gap:12px;border-bottom:2px solid {RED};padding:2px 0 8px"><h1 class="t" style="margin:0;font-weight:500;font-size:30px;color:{RED}">{title}</h1><div style="flex:1"></div>{steps(cur)}</div>'
                 f'<div style="display:flex;flex-direction:column;gap:14px;min-width:0">{body}</div>'
                 f'<div style="display:flex;align-items:center;gap:10px;border-top:2px solid {RED};padding-top:10px">{foot}</div>'))

def popup(title, col, body, foot, h=470):
    top = (670 - h) // 2
    return (ab(0, 0, 1280, 670, "background:rgba(0,0,0,.72)")
            + ab(236, top, 808, h, f"display:grid;grid-template-columns:22px minmax(0,1fr);grid-template-rows:auto 1fr auto;column-gap:16px;row-gap:10px;background:#000;padding:16px 20px 16px 0;border-radius:24px 0 0 24px",
                 f'<div style="grid-row:1/4;background:{col};border-radius:22px 0 0 22px"></div>'
                 f'<div style="display:flex;align-items:center;gap:12px;border-bottom:2px solid {col};padding:2px 0 8px"><h1 class="t" style="margin:0;font-weight:500;font-size:30px;color:{col}">{title}</h1></div>'
                 f'<div style="display:flex;flex-direction:column;gap:14px;min-width:0">{body}</div>'
                 f'<div style="display:flex;align-items:center;gap:10px;border-top:2px solid {col};padding-top:10px">{foot}</div>'))

def tiles(label, items, cols):
    t = "".join(f'<div class="tile{" on" if on else ""}"><b>{n}</b>{f"<span>{s}</span>" if s else ""}</div>' for (n, s, on) in items)
    return f'<div><p class="lbl" style="color:{RED}">{label}</p><div style="display:grid;grid-template-columns:repeat({cols},minmax(0,1fr));gap:8px">{t}</div></div>'

CHOOSE = (tiles("Weapon", [("Unarmed strike", "Melee, Stun 2", False), ("Phaser type-2", "Ranged, Severity 3", True), ("D'k tahg dagger", "Melee, Deadly 2", False)], 3)
          + tiles("Target", [("Klingon Warrior", "In cover", True), ("Second Klingon", "", False), ("Third Klingon", "", False)], 3)
          + tiles("Injury", [("Stun", "", True), ("Deadly", "+1 Threat", False), ("Opposed", "Aware, in melee or in cover", True)], 3)
          + f'<p style="margin:4px 0 0;font-size:16px;line-height:1.4"><b class="t" style="font-size:22px;color:{APR};font-weight:500">Control + Security, target 13</b><br><span style="color:{DIM}">Klingon Warrior rolls Control + Security first to set the Difficulty.</span></p>')

def die(v, ok, cx=False):
    return f'<span class="die" style="background:{SKY if ok else "#253150"};color:{"#000" if ok else INK}">{v}</span>'

DEF = (f'<div><p class="lbl" style="color:{RED}">Klingon Warrior defends</p><div style="display:flex;align-items:center;gap:8px">{die(7, True)}{die(10, True)}'
       f'<span style="margin-left:8px;font-size:16px">2 successes: <b>Difficulty 2</b></span></div></div>')
WHERE = (f'<div><p class="lbl" style="color:{RED}">T\'Lir rolls: 2 dice, target 13, Difficulty 2</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">'
         f'<div class="tile on"><b>On T\'Lir\'s phone</b><span>Sent. Waiting for the player</span></div><div class="tile"><b>Roll here</b></div><div class="tile"><b>Type real dice</b></div></div></div>'
         f'<p style="margin:0;font-size:15px;color:{DIM}">The roll comes back here by itself. Tap Roll here if the player can\'t.</p>')
RESULT = (f'<div><p class="lbl" style="color:{RED}">T\'Lir rolled</p><div style="display:flex;align-items:center;gap:8px">{die(1, True)}{die(9, True)}'
          f'<span style="margin-left:8px;font-size:16px">3 successes against Difficulty 2: <b>a hit, and 1 Momentum</b></span></div></div>'
          f'<div style="border:2px solid {RED};border-radius:8px;padding:12px 14px"><p class="t" style="margin:0;font-size:22px;color:{RED}">Klingon Warrior: Stun, Severity 3</p>'
          f'<p style="margin:4px 0 0;font-size:15px">A Minor NPC can\'t avoid an Injury, so it is Defeated.</p></div>'
          f'<div><p class="lbl" style="color:{RED}">Momentum first?</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">'
          f'<div class="tile on"><b>Save it</b><span>Pool 2 to 3</span></div><div class="tile"><b>Obtain Information</b><span>1 Momentum</span></div><div class="tile"><b>Create a trait</b><span>2 Momentum</span></div></div></div>')

def btns(sec, main):
    s = "".join(f'<button type="button" class="pill" style="background:#253150;color:{INK}">{x}</button>' for x in sec)
    m = f'<button type="button" class="pill" style="background:{SKY};color:#000;font-weight:600;font-size:20px;border-radius:0 22px 22px 0;padding:0 28px">{main}</button>' if main else ""
    return s + '<div style="flex:1"></div>' + m

R_ACT = ("", "background:#1A1F33", chip("ACTING", RED))
R_TGT = ("", "background:#1A1F33", chip("TARGET", RED))
R_PHONE = ("", "background:#1A1F33", chip("ROLLING ON PHONE", SKY))
R_DOWN = ("", "background:#1A1F33", chip("GOES DOWN", RED))

frames = {
 "B1-choose.dc.html": ("B1 Docked: choose", board(roster(R_ACT, R_TGT), center=False) + dock("T'Lir attacks", 1, CHOOSE, btns(["Cancel"], "Roll the attack"))),
 "B2-roll.dc.html": ("B2 Docked: roll", board(roster(R_PHONE, R_TGT), center=False) + dock("T'Lir attacks", 2, DEF + WHERE, btns(["Cancel the attack"], "Roll here instead"))),
 "B3-result.dc.html": ("B3 Docked: result", board(roster(R_ACT, R_DOWN), center=False) + dock("T'Lir attacks", 3, RESULT, btns(["Back"], "Apply: Klingon Warrior defeated"))),
 "Main.dc.html": ("A1 Pop-up: choose", board(roster()) + popup("Attack: T'Lir", RED, CHOOSE, btns(["Cancel"], "Roll the attack"), 500)),
 "A2-roll.dc.html": ("A2 Pop-up: roll", board(roster()) + popup("Roll: T'Lir", RED, DEF + WHERE, btns(["Cancel"], "Roll here instead"), 420)),
 "A3-hit.dc.html": ("A3 Pop-up: hit", board(roster()) + popup("Hit on Klingon Warrior", RED,
        f'<p style="margin:0;font-size:16px">T\'Lir rolled 3 successes against Difficulty 2: a hit, and 1 Momentum.</p>' + RESULT.split('</div></div>', 1)[1], btns(["Cancel"], "Apply: Klingon Warrior defeated"), 440)),
}
if __name__ == "__main__":
  for f, (title, inner) in frames.items():
      open(OUT + f, "w").write(HEAD.format(title=title) + inner + TAIL)
      print(f, len(HEAD) + len(inner) + len(TAIL))
