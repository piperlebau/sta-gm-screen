# The Rules view's column strip: sideways to find a topic, up and down to read it. GM screen and phone.
from gen import *

TOPICS = ["Ship basics", "Starship combat basics", "Bridge actions", "Attacks and damage", "Breaches and repairs", "Starship talents",
          "Spaceframes", "Mission profiles", "Service records", "Spaceframe special rules", "Starship talents (24th Century)"]
SECTIONS = ["Step by step", "Tasks", "Conflict", "Starships", "Gear", "Species", "Talents", "Gamemaster"]
FRAME_NOW = INK

def tabs(cur, size=17):
    return "".join(f'<button type="button" class="pill" style="flex:none;white-space:nowrap;min-height:40px;padding:0 14px;font-size:{size}px;{"background:" + LIL + ";color:#000" if s == cur else "background:#253150;color:" + INK}">{s}</button>' for s in SECTIONS)

def jump(seen, size=15, wrap=True):
    out = ""
    for i, n in enumerate(TOPICS):
        on = i in seen
        out += (f'<button type="button" style="flex:none;min-height:36px;padding:0 10px;border-radius:4px;font:500 {size}px Antonio,\'Arial Narrow\',sans-serif;letter-spacing:.02em;white-space:nowrap;'
                f'{"background:" + LIL + ";border:1px solid " + LIL + ";color:#000" if on else "background:transparent;border:1px solid #4E5D85;color:" + INK}">{n}</button>')
    return out

def row(a, b, shade):
    return f'<div style="display:grid;grid-template-columns:118px 1fr;gap:10px;padding:7px 12px;{"background:#1A2236" if shade else ""}"><span>{a}</span><span style="color:{DIM}">{b}</span></div>'

def col(title, body, w, colr=LIL):
    return (f'<section style="flex:none;width:{w}px;display:flex;flex-direction:column;min-height:0">'
            f'<div style="display:flex;align-items:center;gap:8px;height:22px"><i style="width:14px;height:22px;background:{colr};border-radius:11px 0 0 11px"></i>'
            f'<span class="t" style="color:{colr};font-size:17px;letter-spacing:.04em;white-space:nowrap">{title.upper()}</span><i style="flex:1;height:22px;background:{colr}"></i></div>'
            f'<div style="flex:1;overflow:hidden;font-size:14px;line-height:19px;padding-top:6px">{body}</div></section>')

SHIP = (f'<p style="margin:4px 12px 8px;display:flex;justify-content:space-between"><b>How a ship helps with tasks</b><span style="color:{SKY}">p. 178</span></p>'
        + "".join(row(a, b, i % 2) for i, (a, b) in enumerate([("Communications", "Signals, jamming, decryption, coordinating ships"), ("Computers", "Research, analysis, simulations, automation"),
                                                              ("Engines", "Movement, power output, the navigational deflector"), ("Sensors", "Scanning, probes, transporters, finding intruders"),
                                                              ("Structure", "Hull, shields, life support, withstanding hazards"), ("Weapons", "Attacks, destroying obstacles, modified weapon effects")])))
COMBAT = (f'<p style="margin:4px 12px 2px"><b>How starship combat runs</b></p><p style="margin:0 12px 10px;color:{DIM}">Turns belong to characters, not ships: each officer acts once per round from a station, with one minor and one major action.</p>'
          f'<p style="margin:4px 12px 8px;display:flex;justify-content:space-between"><b>Zones and range in space</b><span style="color:{SKY}">p. 295</span></p>'
          + "".join(row(a, b, i % 2) for i, (a, b) in enumerate([("Contact", "Touching: docking, landing, boarding"), ("Close", "The same zone"), ("Medium", "An adjacent zone"),
                                                              ("Long", "Two zones away"), ("Extreme", "Three or more zones away")])))
BRIDGE = (f'<p style="margin:4px 12px 8px;display:flex;justify-content:space-between"><b>Bridge stations</b><span style="color:{SKY}">p. 299</span></p>'
          + "".join(row(a, b, i % 2) for i, (a, b) in enumerate([("Command", "Orders, plans, morale"), ("Communications", "Hails, internal comms, encryption, damage reports"),
                                                              ("Helm", "Movement and manoeuvring"), ("Navigator", "Course plotting and spatial conditions")])))

def position(first, last, total, w):
    left = round(w * first / total); width = round(w * (last - first + 1) / total)
    return (f'<div style="display:flex;align-items:center;gap:12px"><div style="position:relative;flex:1;height:8px;border-radius:4px;background:#253150">'
            f'<div style="position:absolute;left:{left}px;width:{width}px;top:0;bottom:0;border-radius:4px;background:{LIL}"></div></div>'
            f'<span style="font-size:13px;color:{DIM};white-space:nowrap">{"Topics " + str(first + 1) + " and " + str(last + 1) if last > first else "Topic " + str(first + 1)} of {total}</span></div>')

# ---- GM screen at 1280x670
gm_rules = ab(162, 92, 836, 536, "display:flex;flex-direction:column;gap:10px",
              f'<div style="display:flex;flex-wrap:wrap;gap:6px">{tabs("Starships")}</div>'
              f'<div style="display:flex;flex-wrap:wrap;gap:6px">{jump({0, 1})}</div>'
              f'<div style="flex:1;min-height:0;display:flex;gap:14px;overflow:hidden">{col(TOPICS[0], SHIP, 360)}{col(TOPICS[1], COMBAT, 360)}{col(TOPICS[2], BRIDGE, 360)}</div>'
              + position(0, 1, 11, 700))
C1 = board([(n, s, c, w, "", None) for (n, s, c, w) in [("T'LIR", "Stress 0 of 9", LIL, "READY"), ("OKAFOR", "Stress 2 of 9", LIL, "ACTED"), ("SOREL", "Stress 6 of 9", LIL, "READY"),
            ("KLINGON WARRIOR", "Minor: any Injury defeats it", RED, "READY")]], center=False, view="RULES") + gm_rules

# ---- phone at 390x844
def phone():
    h = ""
    h += ab(0, 0, 390, 844, "background:#000")
    h += ab(8, 8, 374, 14, f"background:{LIL};border-radius:7px 0 0 7px")
    h += ab(8, 30, 374, 40, "display:flex;align-items:center;justify-content:space-between", f'<span class="t" style="font-size:22px">RULES</span><span class="t" style="font-size:15px;color:{DIM}">T\'LIR</span>')
    h += ab(8, 76, 382, 44, "display:flex;gap:6px;overflow:hidden", tabs("Starships", 16))
    h += ab(8, 126, 382, 40, "display:flex;gap:6px;overflow:hidden", jump({0}, 15))
    h += ab(8, 176, 374, 18, "", position(0, 0, 11, 270))
    h += ab(8, 204, 420, 540, "display:flex;gap:12px;overflow:hidden", col(TOPICS[0], SHIP, 350) + col(TOPICS[1], COMBAT, 350))
    h += ab(0, 760, 390, 84, f"background:#000;border-top:2px solid {LIL};display:flex;align-items:center;gap:8px;padding:0 10px",
            f'<span class="pill" style="display:flex;align-items:center;background:#141C2E;color:{INK};font-size:15px;flex:1;justify-content:center">Momentum 2</span>'
            f'<span class="pill" style="display:flex;align-items:center;background:#141C2E;color:{INK};font-size:15px;flex:1;justify-content:center">Threat 6</span>'
            f'<span class="pill" style="display:flex;align-items:center;background:{SKY};color:#000;font-size:18px;padding:0 24px">Roll</span>')
    return h

PH_HEAD = HEAD.replace("width:1280px;height:670px", "width:390px;height:844px")
PH_TAIL = TAIL.replace('"width":1280,"height":670', '"width":390,"height":844')
open(OUT + "C1-rules-columns.dc.html", "w").write(HEAD.format(title="C1 Rules: column strip") + C1 + TAIL)
open(OUT + "C2-rules-phone.dc.html", "w").write(PH_HEAD.format(title="C2 Rules on the phone") + phone() + PH_TAIL)
print("ok")
