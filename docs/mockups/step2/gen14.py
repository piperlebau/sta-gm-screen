# P3 and P4: Sheet expands the character downward: in the Rules view the card grows to the bottom of the screen over the
# list (P3); in the Scene view the sheet opens under the character in focus (P4). Read-only, scrolls inside, Edit at the
# foot opens the full editor (12-15).
from gen import ab, OUT, LIL, SKY, DIM
from gen3 import HEAD, TAIL
from gen9 import trekboard, crew, chip, segs, RED, GOLD
from gen10 import tabs, col, TOPICS, SHIP, COMBAT, BRIDGE
from gen11 import CSS, fhead, header, traits, TRAITS, step
from gen13 import BTN, RULES_W, name_row

SCSS = """<style>
.sh{display:flex;flex-direction:column;gap:10px;font-size:14px}
.sh .lab{font:600 13px/1 var(--font-display);letter-spacing:.08em;text-transform:uppercase;color:var(--frame);margin:0 0 4px}
.sh .blocks{display:flex;gap:3px}
.sh .blocks span{flex:1;background:#253150;display:flex;flex-direction:column;justify-content:flex-end;padding:4px 8px 5px;min-height:44px;font:600 12px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;color:var(--ink-muted)}
.sh .blocks span b{font-size:24px;color:var(--number);line-height:1}
.sh .blocks span:first-child{border-radius:16px 0 0 16px;padding-left:12px}.sh .blocks span:last-child{border-radius:0 16px 16px 0}
.sh .tal{display:inline-flex;align-items:flex-end;min-height:32px;padding:0 12px 5px;margin:0 4px 4px 0;border-radius:0 16px 16px 0;background:#7C74BD;color:#000;font:600 14px/1 var(--font-display);letter-spacing:.05em;text-transform:uppercase}
.sh .wrow{display:grid;grid-template-columns:150px 1fr;gap:8px;padding:5px 0;border-bottom:1px solid #1E2638}
</style>"""
ATTR = [("Control", 10), ("Daring", 9), ("Fitness", 9), ("Insight", 9), ("Presence", 8), ("Reason", 11)]
DEPT = [("Command", 1), ("Conn", 2), ("Engineering", 2), ("Medicine", 2), ("Science", 4), ("Security", 3)]
blocks = lambda xs: '<div class="blocks">' + "".join(f'<span>{n}<b>{v}</b></span>' for n, v in xs) + "</div>"
SHEET = ('<div class="sh">'
         + '<div><p class="lab">Attributes</p>' + blocks(ATTR) + '</div>'
         + '<div><p class="lab">Departments</p>' + blocks(DEPT) + '</div>'
         + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'
         + '<div><p class="lab">Focuses</p>Hand Phasers, Hand-to-Hand Combat, Xenobiology, Stellar Cartography, Quantum Mechanics, Survival</div>'
         + '<div><p class="lab">Values</p><p style="margin:0 0 4px">My duty is to the truth, wherever it leads</p><p style="margin:0">I will not be ruled by fear</p></div></div>'
         + '<div><p class="lab">Talents <span style="color:var(--ink-muted);letter-spacing:0;text-transform:none;font:400 12px var(--font-body)">tap one for what it does</span></p>'
         + '<span class="tal">Mind Meld</span><span class="tal">Kolinahr</span><span class="tal">Cautious (Science)</span><span class="tal">Studious</span></div>'
         + '<div><p class="lab">Weapons</p>'
         + '<div class="wrow"><b>Phaser type-2</b><span>Ranged, Stun or Deadly 4, Charge</span></div>'
         + '<div class="wrow"><b>Unarmed strike</b><span>Melee, Stun 2</span></div></div>'
         + '<div><p class="lab">Traits</p>Vulcan</div>'
         + '<div style="display:flex;justify-content:flex-end;padding-top:4px">' + BTN("Edit", True) + '</div></div>')

def card_with_sheet(w, h):
    return (f'<div style="width:{w}px;height:{h}px;background:#0F1626;border:2px solid #B9A5E8;border-radius:0 18px 18px 0;padding:10px 12px;display:flex;flex-direction:column;gap:8px;font-size:14px;box-shadow:0 6px 18px #000">'
            f'<div style="display:flex;justify-content:space-between;align-items:center"><span class="t" style="font-size:20px;color:#B9A5E8">LT. T\'LIR</span>'
            f'<span style="color:{DIM};font-size:13px">Player character, on her phone</span></div>'
            f'<div style="display:flex;gap:18px"><span>Stress <span>{segs(4, 9, w=11)}</span> <b>4 of 9</b></span><span>Determination <span>{segs(1, 3, w=16)}</span> <b>1 of 3</b></span></div>'
            '<div style="display:flex;gap:4px;flex-wrap:nowrap">' + BTN("Roll", c="background:var(--action)") + BTN("Attack", c="background:var(--part-combat)") + BTN("Take a hit") + BTN("Position")
            + BTN("Rest", True) + BTN("Use a value", True) + BTN("Hide sheet", c="background:var(--frame)") + '</div>'
            f'<div style="flex:1;min-height:0;overflow:hidden;border-top:2px solid #B9A5E8;padding-top:10px;position:relative">{SHEET}'
            '<div style="position:absolute;right:0;top:12px;bottom:0;width:4px;border-radius:2px;background:#33405E"><div style="height:40%;background:#8E9AC0;border-radius:2px"></div></div></div></div>')

BASE = trekboard([], mom=3, threat=7, alert=False, view="RULES").replace("STAND DOWN", "BATTLE STATIONS")
CW = 640
P3 = BASE + RULES_W(836, 3) + name_row(1010, 258) + ab(1268 - CW, 188, CW, 440, "", card_with_sheet(CW, 440))

# P4: the Scene view: the sheet opens under the character in focus, in place of notes, tracks and rolls
from gen11 import segs as _s
FOCUS = ('<div class="fp" style="--c:#B9A5E8">' + fhead("Lt. T'Lir", LIL, "Players' turn")
         + f'<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><span style="font-size:15px">Stress {segs(4, 9, w=14)} <b>4 of 9</b></span>{step()}'
         + f'<span style="font-size:15px">Determination {segs(1, 3, w=22)} <b>1 of 3</b></span>{step()}</div>'
         + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="np big go">Roll</button><button class="np big red">Attack</button><button class="np big">Take a hit</button><button class="np big">Position</button>'
         + '<button class="np big q">Rest</button><button class="np big q">Use a value</button><button class="np big" style="background:var(--frame)">Hide sheet</button></div>'
         + f'<div style="height:262px;overflow:hidden;border-top:2px solid #B9A5E8;padding:10px 10px 0 0;position:relative">{SHEET}'
         + '<div style="position:absolute;right:0;top:12px;bottom:0;width:4px;border-radius:2px;background:#33405E"><div style="height:45%;background:#8E9AC0;border-radius:2px"></div></div></div></div>')
ROWS = [crew("LT. T'LIR", 4, LIL, chip("ACTING", LIL, True)), crew("CMDR. OKAFOR", 2, LIL, chip("ACTED", "#6B7799")), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
        ("KLINGON WARRIOR × 2", "Hostile, minor, 1 acted", RED, chip("1 READY", SKY))]
P4 = (trekboard(ROWS, mom=3, threat=7, alert=False, view="SCENE").replace("STAND DOWN", "BATTLE STATIONS") + header("Boarders on deck 7") + traits(TRAITS)
      + ab(162, 198, 836, 430, "", FOCUS))
for f, title, inner in [("P3-card-sheet-open.dc.html", "P3 Sheet: the card grows down, over the list", P3),
                        ("P4-focus-sheet-open.dc.html", "P4 Sheet in the Scene view: under the character in focus", P4)]:
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", CSS + SCSS + "</head>") + inner + TAIL)
print("P3 P4")
