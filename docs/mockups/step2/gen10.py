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

# ---- K3 and K4: the segment bar as a way to jump (GM page only; the owner asked to see it, 12-15)
# K3: the pointer rests on segment 5: its topic's name shows above it. The tap area is 44px tall; the bar looks 12px.
# K4: after the click the strip has slid: topics 5 and 6 in view, 7 peeking, segments 5 and 6 lit.
KCSS2 = """<style>
.kpos .seg i.hov{background:var(--action)}
.ktip{position:absolute;display:flex;align-items:stretch;gap:3px;white-space:nowrap}
.ktip span{background:var(--action);color:#000;font:600 15px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:flex-end;padding:0 12px 6px;min-height:30px}
.ktip span:first-child{border-radius:15px 0 0 15px;padding-left:14px}
.ktip span:last-child{border-radius:0 15px 15px 0;padding-right:16px}
.kpt td{padding:6px 10px;vertical-align:top}
</style>"""

def position_hover(first, last, total, hov):
    return ('<div class="kpos"><div class="seg">' + "".join(f'<i class="{"on" if first <= k <= last else ""}{" hov" if k == hov else ""}"></i>' for k in range(total))
            + f'</div><span>Topics {first + 1} and {last + 1} of {total}</span></div>')

POINTER = ('<svg width="22" height="30" viewBox="0 0 22 30" style="position:absolute"><path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 16 L20 16 Z" fill="#fff" stroke="#000" stroke-width="1.6"/></svg>')

# the segment bar spans x 162 to about 866 (11 segments, 3px gaps): segment 5 (index 4) is about 162 + 4 * 64 = 418 to 479
seg_x = lambda k: 162 + round(k * (704 + 3) / 11)
K3 = (trekboard(ROWS, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS")
      + ab(162, 92, 836, 536, "display:flex;flex-direction:column;gap:12px",
           tabs("Starships") + f'<div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">{col(TOPICS[0], SHIP, 360)}{col(TOPICS[1], COMBAT, 360)}{col(TOPICS[2], BRIDGE, 360)}</div>'
           + position_hover(0, 1, 11, 4))
      + ab(seg_x(4) - 40, 578, 300, 32, "", '<div class="ktip"><span>5</span><span>Breaches and repairs</span></div>')
      + ab(seg_x(4) + 26, 618, 22, 30, "", POINTER))

def trow(a, b, shade):
    return f'<div style="display:grid;grid-template-columns:130px 1fr;gap:10px;padding:6px 12px;{"background:#1A2236" if shade else ""}"><span>{a}</span><span style="color:{DIM}">{b}</span></div>'
def head(t, page):
    return f'<p style="margin:4px 12px 6px;display:flex;justify-content:space-between"><b>{t}</b><span style="color:{SKY}">{page}</span></p>'
BREACH = (head("Breaches and critical damage", "p. 310")
          + "".join(trow(a, b, i % 2) for i, (a, b) in enumerate([
              ("Half the Scale on one system", "That system is destroyed. Tasks it would assist fail."),
              ("Total over the Scale", "Critical damage. The ship can take no further actions."),
              ("Any breach after that", "The ship is destroyed.")]))
          + head("Reactor breach", "p. 311")
          + "".join(trow(a, b, i % 2) for i, (a, b) in enumerate([
              ("Stabilise the reactor", "Extended task: track equal to Engines, Difficulty 3"),
              ("Eject the reactor", "Daring + Engineering, Difficulty 2")])))
def talent(n, era, txt, shade):
    return (f'<div style="padding:6px 12px;{"background:#1A2236" if shade else ""}"><div style="display:flex;justify-content:space-between"><b>{n}</b>'
            f'<span style="color:{DIM};font-size:13px">{era}</span></div><div style="color:{DIM}">{txt}</div></div>')
TALENTS = "".join(talent(n, e, x, i % 2) for i, (n, e, x) in enumerate([
    ("Ablative Armor", "2368 or later", "An extra hull layer that burns away slowly under heavy fire: +2 Resistance."),
    ("Adaptable Energy Weapons", "24th century or later", "One energy weapon gains a second energy type; attacks with it have complication range +1."),
    ("Adaptive Shield Modulator", "24th century or later", "Modulate Shields gives 1 more Resistance (3 in all); shields can stay up while running silent.")]))
SPACEFRAMES = head("Spaceframes", "") + f'<p style="margin:0 12px;color:{DIM}">The ship\'s class</p>'
K4 = (trekboard(ROWS, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS")
      + ab(162, 92, 836, 536, "display:flex;flex-direction:column;gap:12px",
           tabs("Starships") + f'<div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">{col(TOPICS[4], BREACH, 360)}{col(TOPICS[5], TALENTS, 360)}{col(TOPICS[6], SPACEFRAMES, 360)}</div>'
           + position(4, 5, 11)))
open(OUT + "K3-rules-segment-hover.dc.html", "w").write(HEAD.format(title="K3 Point at a segment: its topic shows").replace("</head>", CSS + KCSS2 + "</head>") + K3 + TAIL)
open(OUT + "K4-rules-segment-jump.dc.html", "w").write(HEAD.format(title="K4 Click: the strip slides to topic 5").replace("</head>", CSS + KCSS2 + "</head>") + K4 + TAIL)
print("K3 K4")
