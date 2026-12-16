# K: the Rules view's column strip in the LCARS look (redo of C1 and C2 after the theme work, 12-15).
# Sideways to find a topic, down to read it. Section tabs are LCARS pills (the pick is the bright lilac); each column's
# heading is a FrameBar in the section's part colour (Starships = the ship blue, as in the ship's action panel); the
# position bar is an LCARS segment bar, one segment per topic, with the words beside it.
from gen import ab, OUT, LIL, SKY, APR, INK, DIM
from gen3 import HEAD, TAIL
from gen8 import LCSS
from gen9 import trekboard, crew, chip, segs, XCSS, GOLD, RED
import gen2
from gen2 import TOPICS, SHIP, COMBAT, BRIDGE, row

SHIPBLUE, PILL, BAND = "#6F86E0", "#7C74BD", "#253150"
SECTIONS = ["Step by step", "Tasks", "Conflict", "Starships", "Gear", "Species", "Talents", "Gamemaster"]

KCSS = """<style>
.ktabs{display:flex;gap:5px}
.ktab{flex:none;min-height:40px;border:0;border-radius:0 20px 20px 0;background:#7C74BD;color:#000;display:flex;align-items:flex-end;justify-content:flex-end;
  padding:0 16px 6px 12px;font:600 16px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.ktab:first-child{border-radius:20px 20px 20px 20px}
.ktab.on{background:var(--frame)}
.kcol{flex:none;display:flex;flex-direction:column;min-height:0}
.khd{display:flex;align-items:center;gap:6px;height:26px}
.khd i{display:block;height:26px}
.khd .c{width:16px;border-radius:13px 0 0 13px}
.khd b{font:600 18px/26px var(--font-display);letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
.kbody{flex:1;overflow:hidden;font-size:14px;line-height:19px;padding-top:6px}
.kpos{display:flex;align-items:center;gap:12px}
.kpos .seg{display:flex;gap:3px;flex:1}
.kpos .seg i{flex:1;height:12px;background:#253150}
.kpos .seg i:first-child{border-radius:6px 0 0 6px}
.kpos .seg i:last-child{border-radius:0 6px 6px 0}
.kpos .seg i.on{background:var(--frame)}
.kpos span{font:600 14px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;color:var(--ink-muted);white-space:nowrap}
</style>"""

def tabs(cur):
    return '<div class="ktabs">' + "".join(f'<button type="button" class="ktab{" on" if s == cur else ""}">{s}</button>' for s in SECTIONS) + "</div>"

def col(title, body, w, c=SHIPBLUE):
    return (f'<section class="kcol" style="width:{w}px"><div class="khd"><i class="c" style="background:{c}"></i><b style="color:{c}">{title}</b>'
            f'<i style="flex:1;background:{c}"></i></div><div class="kbody">{body}</div></section>')

def position(first, last, total):
    words = (f"Topics {first + 1} and {last + 1}" if last > first else f"Topic {first + 1}") + f" of {total}"
    return ('<div class="kpos"><div class="seg">' + "".join(f'<i{" class=on" if first <= k <= last else ""}></i>' for k in range(total))
            + f'</div><span>{words}</span></div>')

ROWS = [crew("LT. T'LIR", 0, LIL, chip("READY", SKY)), crew("CMDR. OKAFOR", 2, LIL, chip("ACTED", "#6B7799")), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
        ("KLINGON WARRIOR", "Hostile, minor", RED, chip("READY", SKY))]

# ---- K1: GM screen at 1280x670
gm = ab(162, 92, 836, 536, "display:flex;flex-direction:column;gap:12px",
        tabs("Starships")
        + f'<div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">{col(TOPICS[0], SHIP, 360)}{col(TOPICS[1], COMBAT, 360)}{col(TOPICS[2], BRIDGE, 360)}</div>'
        + position(0, 1, 11))
K1 = trekboard(ROWS, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS") + gm

# ---- K2: phone at 390x844, the PADD
def phone():
    h = ab(0, 0, 390, 844, "background:#000")
    h += ab(12, 12, 366, 58, "display:flex;gap:4px",
            f'<span class="t" style="background:{LIL};color:#000;border-radius:29px 0 0 29px;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;padding:0 10px 6px;font-size:22px;line-height:1">T\'LIR<small style="font-size:12px;letter-spacing:.08em">LIEUTENANT</small></span>'
            f'<span class="t" style="background:{GOLD};color:#000;display:flex;align-items:flex-end;padding:0 10px 6px;font-size:14px;letter-spacing:.06em">SECURITY</span>'
            f'<span class="t" style="background:{LIL};color:#000;border-radius:0 29px 29px 0;display:flex;align-items:flex-end;padding:0 16px 6px 10px;font-size:14px;letter-spacing:.06em">USS AJAX</span>')
    h += ab(12, 82, 366, 26, "", f'<div class="khd"><i class="c" style="background:{LIL}"></i><b style="color:{LIL};font-size:20px">Rules</b><i style="flex:1;background:{LIL}"></i></div>')
    # the tabs scroll sideways: the picked one in view, a neighbour cut at each edge says there is more
    h += ab(0, 118, 390, 44, "overflow:hidden", '<div style="margin-left:-98px">' + tabs("Starships") + "</div>")
    h += ab(12, 174, 366, 16, "", position(0, 0, 11))
    h += ab(12, 202, 420, 540, "display:flex;gap:12px;overflow:hidden", col(TOPICS[0], SHIP, 340) + col(TOPICS[1], COMBAT, 340))
    h += ab(0, 756, 390, 88, f"background:#000;border-top:3px solid {LIL};display:flex;align-items:center;gap:6px;padding:0 12px",
            f'<span class="t" style="flex:1;min-height:48px;background:{PILL};color:#000;border-radius:24px 0 0 24px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 10px 7px 16px;font-size:15px;letter-spacing:.06em">MOMENTUM<b style="font-size:26px;line-height:1">2</b></span>'
            f'<span class="t" style="flex:1;min-height:48px;background:{APR};color:#000;display:flex;align-items:flex-end;justify-content:space-between;padding:0 10px 7px 12px;font-size:15px;letter-spacing:.06em">THREAT<b style="font-size:26px;line-height:1">6</b></span>'
            f'<span class="t" style="min-height:48px;background:{SKY};color:#000;border-radius:0 24px 24px 0;display:flex;align-items:flex-end;padding:0 22px 7px 14px;font-size:20px;letter-spacing:.06em">ROLL</span>')
    return h

PH = HEAD.replace("width:1280px;height:670px", "width:390px;height:844px")
PT = TAIL.replace('"width":1280,"height":670', '"width":390,"height":844')
CSS = LCSS + XCSS + KCSS
open(OUT + "K1-rules-lcars.dc.html", "w").write(HEAD.format(title="K1 Rules in the LCARS look").replace("</head>", CSS + "</head>") + K1 + TAIL)
open(OUT + "K2-rules-phone-lcars.dc.html", "w").write(PH.format(title="K2 Rules on the phone, LCARS").replace("</head>", CSS + "</head>") + phone() + PT)
print("K1 K2")
