# P: O3's card made wide enough for all its buttons in one row (the owner, 12-15), two ways: (a) the column widens and
# the rules squeeze; (b) the card sticks out to the left over the rules' edge.
from gen import ab, OUT, LIL, SKY, DIM
from gen3 import HEAD, TAIL
from gen9 import trekboard, crew, chip, segs, RED
from gen10 import tabs, col, TOPICS, SHIP, COMBAT, BRIDGE
from gen11 import CSS

BTN = lambda t, q=False, c="": f'<button class="np{" q" if q else ""}" style="min-height:40px;font-size:15px;padding:0 14px 6px 10px;{c}">{t}</button>'
def wide_card(w):
    return (f'<div style="width:{w}px;background:#0F1626;border:2px solid #B9A5E8;border-radius:0 18px 18px 0;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:14px;box-shadow:0 6px 18px #000">'
            f'<div style="display:flex;justify-content:space-between;align-items:center"><span class="t" style="font-size:20px;color:#B9A5E8">LT. T\'LIR</span>'
            f'<span style="color:{DIM};font-size:13px">Player character, on her phone</span></div>'
            f'<div style="display:flex;gap:18px"><span>Stress <span>{segs(4, 9, w=11)}</span> <b>4 of 9</b></span><span>Determination <span>{segs(1, 3, w=16)}</span> <b>1 of 3</b></span></div>'
            '<div style="display:flex;gap:4px;flex-wrap:nowrap">' + BTN("Roll", c="background:var(--action)") + BTN("Attack", c="background:var(--part-combat)") + BTN("Take a hit") + BTN("Position")
            + BTN("Rest", True) + BTN("Use a value", True) + BTN("Sheet", True) + '</div></div>')
OTHERS = [("CMDR. OKAFOR", "Stress 2 of 9", LIL), ("ENS. SOREL", "Stress 6 of 9", LIL), ("KLINGON WARRIOR × 2", "Hostile, minor", RED)]
def others(x, w):
    return "".join(f'<div style="display:flex;align-items:center;gap:10px;height:54px;border-bottom:1px solid #33405E;width:{w}px"><div style="width:4px;align-self:stretch;background:{c}"></div>'
                   f'<div style="flex:1"><div class="t" style="font-size:18px;color:{c}">{n}</div><div style="font-size:12px;color:{DIM}">{s}</div></div></div>' for n, s, c in OTHERS)
def scene_head(x, w):
    return ab(x, 94, w, 22, "display:flex;align-items:center;gap:8px", f'<i style="width:14px;height:22px;background:{LIL};border-radius:11px 0 0 11px"></i><span class="t" style="color:{LIL};font-size:16px">IN THIS SCENE</span><i style="flex:1;height:22px;background:{LIL}"></i><span class="t" style="color:{LIL};font-size:16px">ROUND 2</span>')
def name_row(x, w):
    return ab(x, 128, w, 54, f"display:flex;align-items:center;gap:10px;border-bottom:1px solid #33405E",
              f'<div style="width:4px;align-self:stretch;background:{LIL}"></div><div style="flex:1"><div class="t" style="font-size:18px;color:{LIL}">LT. T\'LIR</div>'
              f'<div style="font-size:12px;color:{DIM}">{segs(4, 9)} Stress 4 of 9</div></div>{chip("OPEN", LIL, True)}')
RULES_W = lambda w, n: ab(162, 92, w, 536, "display:flex;flex-direction:column;gap:12px",
                         f'<div style="overflow:hidden">{tabs("Starships")}</div><div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">'
                         + "".join(col(TOPICS[i], [SHIP, COMBAT, BRIDGE][i], 360) for i in range(n)) + '</div>'
                         + '<div class="kpos"><div class="seg">' + "".join(f'<i{" class=on" if k < 1 else ""}></i>' for k in range(11)) + '</div></div>')
CW = 640
# (a) the column widens to the card's width; the rules area narrows to one column and a peek
BASE = trekboard([], mom=3, threat=7, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS")
xa = 1268 - CW
PA = (BASE.replace('IN THIS SCENE', '') + ab(1000, 90, 268, 34, "background:#000") + RULES_W(xa - 162 - 16, 2)
      + scene_head(xa, CW) + name_row(xa, CW) + ab(xa, 188, CW, 130, "", wide_card(CW)) + ab(xa, 326, CW, 200, "", others(xa, CW)))
# (b) the column keeps its width; the card sticks out to the left over the rules
PB = (BASE + RULES_W(836, 3) + name_row(1010, 258) + ab(1268 - CW, 188, CW, 130, "", wide_card(CW)) + ab(1010, 326, 258, 200, "", others(1010, 258)))
for f, title, inner in [("P1-card-column-widens.dc.html", "P1 The column widens; the rules squeeze", PA),
                        ("P2-card-over-rules.dc.html", "P2 The card sticks out over the rules", PB)]:
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", CSS + "</head>") + inner + TAIL)
print("P1 P2")
