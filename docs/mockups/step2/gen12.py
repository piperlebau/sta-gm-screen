# O: tapping a name in the scene list while in the Rules view, three ways (the owner asked to see them, 12-15).
from gen import ab, OUT, LIL, SKY, DIM
from gen3 import HEAD, TAIL
from gen9 import trekboard, crew, chip, segs, RED
from gen10 import tabs, col, position, TOPICS, SHIP, COMBAT, BRIDGE
from gen11 import CSS, fhead, header, traits, bottom, NOTES, ROLLS, DIRS, TRAITS, step
from gen4 import panel as dock

def rows(focus):
    r = [crew("LT. T'LIR", 4, LIL, chip("ACTED", "#6B7799")), crew("CMDR. OKAFOR", 2, LIL, chip("READY", SKY)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
         ("KLINGON WARRIOR × 2", "Hostile, minor, 2 standing", RED, chip("READY", SKY))]
    if focus: r[0] = crew("LT. T'LIR", 4, LIL, chip("OPEN", LIL, True))
    return r

def tlir_focus(foot_done=True):
    return ('<div class="fp" style="--c:#B9A5E8">' + fhead("Lt. T'Lir", LIL, "Acted this round")
            + '<p style="margin:0;font-size:15px">Player character, on her phone.</p>'
            + f'<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><span style="font-size:15px">Stress {segs(4, 9, w=14)} <b>4 of 9</b></span>{step()}'
            + f'<span style="font-size:15px">Determination {segs(1, 3, w=22)} <b>1 of 3</b></span>{step()}</div>'
            + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="np big go">Roll</button><button class="np big red">Attack</button><button class="np big">Take a hit</button><button class="np big">Position</button>'
            + '<button class="np big q">Rest</button><button class="np big q">Values</button><button class="np big q">Sheet</button></div></div>')

RULES = ab(162, 92, 836, 536, "display:flex;flex-direction:column;gap:12px",
           tabs("Starships") + f'<div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">{col(TOPICS[0], SHIP, 360)}{col(TOPICS[1], COMBAT, 360)}{col(TOPICS[2], BRIDGE, 360)}</div>'
           + '<div class="kpos"><div class="seg">' + "".join(f'<i{" class=on" if k < 2 else ""}></i>' for k in range(11)) + '</div></div>')
TAP = lambda x, y: ab(x, y, 30, 30, "", '<span style="display:block;width:30px;height:30px;border-radius:15px;background:rgba(255,255,255,.35);border:2px solid #fff"></span>')

# O1: switch to the Scene view, T'Lir in focus; Rules on the rail brings the rule back where you left it
O1 = (trekboard(rows(True), mom=3, threat=7, alert=False, view="SCENE").replace("STAND DOWN", "BATTLE STATIONS")
      + header("Boarders on deck 7") + traits(TRAITS) + ab(162, 198, 836, 230, "", tlir_focus()) + bottom(NOTES, ROLLS, DIRS, 430))
# O2: stay in the Rules view; T'Lir opens in the action panel over the rules; Close goes back to them
O2BODY = tlir_focus()
O2 = (trekboard(rows(True), mom=3, threat=7, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS")
      + dock("Lt. T'Lir", O2BODY, '<button type="button" class="k-btn k-btn-main" style="margin-left:auto">Close: back to the rules</button>', "")
        .replace('<section class="k-panel k-part-task" style="height:536px">', '<section class="k-panel" style="--part:#B9A5E8;height:536px">'))
# O3: stay in the Rules view; the old small card opens in the narrow column, the rules stay in sight
def card():
    return (f'<div style="border:1px solid #4E5D85;border-radius:0 14px 14px 0;padding:8px 10px;display:flex;flex-direction:column;gap:6px;font-size:13px">'
            f'<div>Stress {segs(4, 9, w=9)} <b>4 of 9</b></div><div>Determination {segs(1, 3, w=14)} <b>1 of 3</b></div>'
            '<div style="display:flex;flex-wrap:wrap;gap:4px"><button class="np" style="min-height:36px;font-size:14px;padding:0 12px 6px">Roll</button><button class="np" style="min-height:36px;font-size:14px;padding:0 12px 6px">Attack</button>'
            '<button class="np" style="min-height:36px;font-size:14px;padding:0 12px 6px">Take a hit</button><button class="np q" style="min-height:36px;font-size:14px;padding:0 12px 6px">More</button></div></div>')
O3 = (trekboard(rows(True)[:1], mom=3, threat=7, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS") + RULES
      + ab(1010, 186, 258, 170, "", card())
      + ab(1010, 362, 258, 220, "", "".join(f'<div style="display:flex;align-items:center;gap:10px;height:54px;border-bottom:1px solid #33405E"><div style="width:4px;align-self:stretch;background:{c}"></div>'
                                             f'<div style="flex:1"><div class="t" style="font-size:18px;color:{c}">{n}</div><div style="font-size:12px;color:{DIM}">{s}</div></div></div>'
                                             for n, s, c in [("CMDR. OKAFOR", "Stress 2 of 9", LIL), ("ENS. SOREL", "Stress 6 of 9", LIL), ("KLINGON WARRIOR × 2", "Hostile, minor", RED)])))
O1 = O1.replace("</div></div>", "</div></div>", 1)
for f, title, inner in [("O1-name-switch-scene.dc.html", "O1 Tap T'Lir in Rules: switch to the Scene view", O1),
                        ("O2-name-panel-over-rules.dc.html", "O2 Tap T'Lir in Rules: the action panel over the rules", O2),
                        ("O3-name-card-in-column.dc.html", "O3 Tap T'Lir in Rules: the small card in the column", O3)]:
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", CSS + "</head>") + inner + TAIL)
print("O1 O2 O3")
