# How on-theme? One screen (an NPC attacks) three ways: H0 as now, H1 LCARS accents, H2 strong LCARS with Trek words.
from gen import board, roster, ab, OUT
from gen3 import HEAD, TAIL, tile, group, sm
from gen4 import MUTED
from gen5 import quiet, main, sub
from gen7 import panel, G1N, G1NSUM, RN

LCSS = """<style>
/* H1 accents: an LCARS label bar for each group, tiles with one rounded end, a readout for the target number */
.h1 .lbar{display:flex;align-items:center;gap:8px;margin:0 0 6px}
.h1 .lbar b{background:var(--part);color:#000;font:600 15px/22px var(--font-display);letter-spacing:.06em;text-transform:uppercase;padding:0 12px 0 10px;border-radius:0 11px 11px 0}
.h1 .lbar i{flex:1;height:4px;background:var(--part);opacity:.35;border-radius:2px}
.h1 .k-tile{border-radius:4px 24px 24px 4px}
.h1 .rd{display:flex;align-items:stretch;gap:4px;margin:0}
.h1 .rd span{background:var(--number);color:#000;font:600 26px/40px var(--font-display);padding:0 14px;border-radius:20px 0 0 20px}
.h1 .rd em{font-style:normal;display:flex;align-items:center;padding:0 12px;background:var(--surface);color:var(--ink);font:500 18px var(--font-display);letter-spacing:.03em}
.h1 .rd em:last-child{border-radius:0 20px 20px 0;color:var(--ink-muted);font:400 15px var(--font-body)}
/* H2 strong: solid colour pills, a section elbow, uppercase console labels with short readouts */
.h2 .sec{display:grid;grid-template-columns:120px 1fr;gap:6px;align-items:stretch}
.h2 .cap{background:var(--part);color:#000;font:600 16px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;border-radius:22px 0 0 22px;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 12px 8px}
.h2 .row{display:flex;gap:6px}
.h2 .pill{flex:1;min-height:52px;border:0;border-radius:0 26px 26px 0;background:#3B3460;color:var(--ink);display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end;padding:6px 18px 6px 10px;text-align:right}
.h2 .pill b{font:500 19px/22px var(--font-display);letter-spacing:.04em;text-transform:uppercase}
.h2 .pill small{font:500 13px/16px var(--font-display);letter-spacing:.06em;text-transform:uppercase;opacity:.8}
.h2 .pill.on{background:var(--number);color:#000}
.h2 .seg{display:flex;gap:4px;margin-top:2px}
.h2 .seg span{height:10px;flex:1;background:var(--part);opacity:.5}
.h2 .seg span:nth-child(3n){opacity:1}
.h2 .ro{display:flex;gap:4px;align-items:stretch}
.h2 .ro span{background:var(--number);color:#000;font:600 15px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:flex-end;padding:6px 10px}
.h2 .ro span:first-child{border-radius:20px 0 0 20px;padding-left:16px}
.h2 .ro span.big{font-size:30px;background:#000;color:var(--number);padding:0 10px;align-items:center}
.h2 .ro span.txt{background:none;color:var(--ink-muted);font:400 14px var(--font-body);letter-spacing:0;text-transform:none;align-items:center}
/* H3 middle: H2's rows (an LCARS cap, solid pills) with H1's reading: sentence case, text from the left, lilac for picked */
.h3 .sec{display:grid;grid-template-columns:112px 1fr;gap:6px;align-items:stretch}
.h3 .cap{background:var(--part);color:#000;font:600 15px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;border-radius:22px 0 0 22px;display:flex;align-items:center;justify-content:flex-end;padding:0 12px}
.h3 .row{display:flex;gap:6px}
.h3 .pill{flex:1;min-height:52px;border:0;border-radius:0 26px 26px 0;background:#2E2A52;color:var(--ink);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:6px 22px 6px 14px;text-align:left}
.h3 .pill b{font:500 20px/23px var(--font-display);letter-spacing:.02em}
.h3 .pill small{font:400 13px/16px var(--font-body);color:var(--ink-muted)}
.h3 .pill.on{background:var(--frame);color:#000}
.h3 .pill.on small{color:#000}
.h3 .ro{display:flex;gap:4px;align-items:stretch}
.h3 .ro span{background:var(--surface);color:var(--ink);font:500 17px/1 var(--font-display);letter-spacing:.03em;display:flex;align-items:center;padding:0 12px}
.h3 .ro span.k{background:var(--number);color:#000;font:600 13px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase}
.h3 .ro span:first-child{border-radius:20px 0 0 20px;padding-left:16px}
.h3 .ro span.n{background:#000;color:var(--number);font:600 30px/40px var(--font-display);padding:0 8px}
.h3 .ro span.txt{background:none;color:var(--ink-muted);font:400 14px var(--font-body);letter-spacing:0}
/* H4: H3 pushed toward a console: capitals set bottom-right, coloured unpicked pills, number blocks that carry numbers */
.h4 .sec{display:grid;grid-template-columns:112px 1fr;gap:6px;align-items:stretch}
.h4 .cap{background:var(--part);color:#000;font:600 15px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;border-radius:22px 0 0 22px;display:flex;align-items:flex-end;justify-content:flex-end;padding:0 12px 9px}
.h4 .row{display:flex;gap:6px}
.h4 .pill{flex:1;min-height:56px;border:0;border-radius:0 28px 28px 0;background:#5B5596;color:#000;display:flex;align-items:stretch;padding:0;text-align:right;overflow:hidden}
.h4 .pill .num{min-width:50px;color:#000;font:600 28px/1 var(--font-display);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 6px 6px 8px;border-right:3px solid #000}
.h4 .pill .num small{font:600 10px/12px var(--font-display);letter-spacing:.08em;text-transform:uppercase;margin-top:1px}
.h4 .pill .lab{flex:1;display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end;padding:6px 24px 7px 10px}
.h4 .pill b{font:600 19px/21px var(--font-display);letter-spacing:.05em;text-transform:uppercase;color:#000}
.h4 .pill small.d{font:500 13px/16px var(--font-body);color:#000;opacity:.78}
.h4 .pill.on{background:var(--frame)}

.h4 .ro{display:flex;gap:4px;align-items:stretch}
.h4 .ro span{background:#5B5596;color:#000;font:600 15px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:flex-end;padding:0 12px 7px}
.h4 .ro span.k{background:var(--number)}
.h4 .ro span:first-child{border-radius:20px 0 0 20px;padding-left:16px}
.h4 .ro span.n{background:#000;color:var(--number);font:600 32px/40px var(--font-display);padding:0 8px;align-items:center}
.h4 .ro span.txt{background:none;color:var(--ink-muted);font:400 14px var(--font-body);letter-spacing:0;text-transform:none;align-items:center;padding-bottom:0}
</style>"""

# H1: the same layout and words; LCARS shapes where they carry meaning
def lb(label, tiles, cols):
    return f'<div><p class="lbar"><b>{label}</b><i></i></p><div class="k-choice" style="--cols:{cols}">{"".join(tiles)}</div></div>'
H1 = ('<div class="h1" style="display:flex;flex-direction:column;gap:12px">'
      + lb("Weapon", sm([tile("Disruptor Pistol", "Ranged, severity 3", True), tile("D'k tahg dagger", "Melee, severity 2, Deadly only"), tile("Unarmed Strike", "Melee, severity 1, Stun only")]), 3)
      + lb("Target", sm([tile("T'Lir", "Stress 0 of 9", True), tile("Okafor", "Stress 2 of 9"), tile("Sorel", "Stress 6 of 9")]), 3)
      + lb("Injury", sm([tile("Stun"), tile("Deadly", "Costs 1 Threat (you have 6)", True)]), 2)
      + lb("The target is", sm([tile("Out in the open", "", True), tile("Defending or in cover", "Opposed: they roll too")]), 2) + '</div>')
H1SUM = ('<div class="h1"><p class="rd"><span>11</span><em>Daring + Security</em><em>Difficulty 2: ranged, and T\'Lir must be visible.</em></p></div>')

# H2: a console. Solid pills, an elbow cap per section, uppercase labels, readouts; Trek words where they stay clear.
def sec(cap, pills):
    return f'<div class="sec"><div class="cap">{cap}</div><div class="row">{"".join(pills)}</div></div>'
def pill(name, detail="", on=False):
    return f'<button type="button" class="pill{" on" if on else ""}"><b>{name}</b>{f"<small>{detail}</small>" if detail else ""}</button>'
H2 = ('<div class="h2" style="display:flex;flex-direction:column;gap:8px">'
      + sec("Weapon", [pill("Disruptor pistol", "Ranged · sev 3", True), pill("D'k tahg", "Melee · sev 2 · kill only"), pill("Unarmed", "Melee · sev 1 · stun only")])
      + sec("Target", [pill("T'Lir", "Stress 0/9", True), pill("Okafor", "Stress 2/9"), pill("Sorel", "Stress 6/9")])
      + sec("Setting", [pill("Set to stun"), pill("Set to kill", "Costs 1 Threat · 6 left", True)])
      + sec("Target is", [pill("In the open", "", True), pill("Taking cover", "Opposed roll")])
      + '<div class="seg">' + "<span></span>" * 18 + '</div></div>')
H2SUM = ('<div class="h2"><div class="ro"><span>Target</span><span class="big">11</span><span>Daring</span><span>Security</span>'
         '<span>Diff</span><span class="big">2</span><span class="txt">Ranged: T\'Lir must be in line of sight.</span></div></div>')

def sec3(cap, pills):
    return f'<div class="sec"><div class="cap">{cap}</div><div class="row">{"".join(pills)}</div></div>'
H3 = ('<div class="h3" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Weapon", [pill("Disruptor Pistol", "Ranged, severity 3", True), pill("D'k tahg dagger", "Melee, severity 2, Deadly only"), pill("Unarmed Strike", "Melee, severity 1, Stun only")])
      + sec3("Target", [pill("T'Lir", "Stress 0 of 9", True), pill("Okafor", "Stress 2 of 9"), pill("Sorel", "Stress 6 of 9")])
      + sec3("Setting", [pill("Set to stun", "Stun"), pill("Set to kill", "Deadly: costs 1 Threat (you have 6)", True)])
      + sec3("Target is", [pill("In the open", "", True), pill("Defending or in cover", "Opposed: they roll too")]) + '</div>')
H3SUM = ('<div class="h3"><div class="ro"><span class="k">Target</span><span class="n">11</span><span>Daring + Security</span>'
         '<span class="k">Difficulty</span><span class="n">2</span><span class="txt">Ranged: T\'Lir must be in line of sight.</span></div></div>')

def pill4(name, detail="", on=False, num="", unit=""):
    n = f'<span class="num">{num}{f"<small>{unit}</small>" if unit else ""}</span>' if num != "" else ""  # unit: what the number is
    return f'<button type="button" class="pill{" on" if on else ""}">{n}<span class="lab"><b>{name}</b>{f"<small class=d>{detail}</small>" if detail else ""}</span></button>'
H4 = ('<div class="h4" style="display:flex;flex-direction:column;gap:8px">'
      + sec3("Weapon", [pill4("Disruptor pistol", "Ranged", True, 3, "Sev"), pill4("D'k tahg", "Melee, Deadly only", False, 2, "Sev"), pill4("Unarmed", "Melee, Stun only", False, 1, "Sev")])
      + sec3("Target", [pill4("T'Lir", "Out of 9", True, 0, "Stress"), pill4("Okafor", "Out of 9", False, 2, "Stress"), pill4("Sorel", "Out of 9", False, 6, "Stress")])
      + sec3("Setting", [pill4("Set to stun", "Stun"), pill4("Set to kill", "Deadly: costs 1 Threat (6 left)", True)])
      + sec3("Target is", [pill4("In the open", "", True), pill4("Defending or in cover", "Opposed: they roll too")]) + '</div>')
H4SUM = ('<div class="h4"><div class="ro"><span class="k">Target</span><span class="n">11</span><span>Daring</span><span>Security</span>'
         '<span class="k">Difficulty</span><span class="n">2</span><span class="txt">Ranged: T\'Lir must be in line of sight.</span></div></div>')

F = {
 "H0-theme-now.dc.html": ("H0 As now", panel("Klingon Warrior attacks", G1N, quiet("Cancel") + main("Continue to the roll"), G1NSUM)),
 "H1-theme-accents.dc.html": ("H1 LCARS accents (same words)", panel("Klingon Warrior attacks", H1, quiet("Cancel") + main("Continue to the roll"), H1SUM)),
 "H3-theme-middle.dc.html": ("H3 Middle: LCARS rows, readable text, Trek words where clear", panel("Klingon Warrior attacks", H3, quiet("Cancel") + main("Roll to hit"), H3SUM)),
 "H4-theme-more.dc.html": ("H4 Further toward LCARS", panel("Klingon Warrior attacks", H4, quiet("Cancel") + main("Roll to hit"), H4SUM)),
 "H2-theme-strong.dc.html": ("H2 Strong LCARS, Trek words", panel("Klingon Warrior: attack", H2, quiet("Cancel") + main("Roll to hit"), H2SUM)),
}
for f, (title, inner) in F.items():
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", LCSS + "</head>") + board(RN, center=False) + inner + TAIL)
    print(f)
