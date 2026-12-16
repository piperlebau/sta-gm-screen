# N: the board (redesign step 4, 12-15). The scene list stays on the right in every view (DESIGN.md layout); the board's
# middle becomes the FOCUS: the character the GM is acting for, big, with their actions one tap away. Whose turn it is
# puts them in focus; tapping any name in the list puts that one in focus instead (the owner: "a mix" of turn order and
# jumping around). When a turn ends, the action passes to the other side (Core p. 277): the focus asks which of that
# side's ready characters acts. Notes shrink to a few lines (read "now and then"); scene admin goes behind a Scene menu.
from gen import ab, OUT, LIL, SKY, APR, INK, DIM, LINE
from gen3 import HEAD, TAIL
from gen8 import LCSS
from gen9 import trekboard, crew, chip, segs, XCSS, GOLD, RED
import gen10
from gen10 import KCSS

PILL, PICK, BAND, NUM = "#7C74BD", "#B9A5E8", "#253150", "#F2A65A"
NCSS = """<style>
.nhd{display:flex;align-items:center;gap:6px;height:30px}
.nhd i{display:block;height:30px}.nhd .c{width:18px;border-radius:15px 0 0 15px}
.nhd b{font:600 22px/30px var(--font-display);letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
.np{min-height:44px;border:0;border-radius:0 22px 22px 0;background:#7C74BD;color:#000;display:flex;align-items:flex-end;justify-content:flex-end;
  padding:0 18px 7px 12px;font:600 17px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.np.q{background:none;border:2px solid #4E5D85;color:var(--ink)}
.np.big{min-height:60px;font-size:21px;padding-bottom:9px}
.np.go{background:var(--action)}
.np.red{background:var(--part-combat)}
.np.dis{background:#253150;color:#6B7799}
.ntr{display:flex;align-items:stretch;min-height:44px;border:0;padding:0;border-radius:0 22px 22px 0;background:#7C74BD;color:#000;overflow:hidden}
.ntr .n{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:40px;padding:0 6px 5px;border-right:3px solid #000;font:600 24px/1 var(--font-display)}
.ntr .n i{font:600 9px/11px var(--font-display);font-style:normal;letter-spacing:.08em}
.ntr .l{display:flex;align-items:flex-end;padding:0 18px 7px 10px;font:600 16px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.stp{display:flex;gap:4px}.stp button{width:44px;height:40px;border:2px solid #4E5D85;border-radius:20px;background:none;color:var(--ink);font:600 26px/1 var(--font-body);display:flex;align-items:center;justify-content:center;padding:0}
.ro2{display:flex;align-items:stretch;gap:3px}
.ro2 span{background:#253150;color:var(--ink);font:600 14px/1 var(--font-display);letter-spacing:.06em;text-transform:uppercase;display:flex;flex-direction:column;justify-content:flex-end;padding:4px 12px 6px;min-height:46px}
.ro2 span b{font-size:24px;color:var(--number);line-height:1}
.ro2 span:first-child{border-radius:20px 0 0 20px;padding-left:16px}.ro2 span:last-child{border-radius:0 20px 20px 0}
.fp{border-left:8px solid var(--c);padding:0 0 0 14px;display:flex;flex-direction:column;gap:10px}
.small{font-size:14px;color:var(--ink-muted);margin:0}
</style>"""

def fhead(title, c, right=""):
    return (f'<div class="nhd"><i class="c" style="background:{c}"></i><b style="color:{c}">{title}</b><i style="flex:1;background:{c}"></i>'
            + (f'<b style="color:{c};font-size:16px">{right}</b><i style="width:18px;background:{c};border-radius:0 15px 15px 0"></i>' if right else "") + "</div>")

def header(name, alert=True):
    return ab(162, 92, 836, 44, "display:flex;align-items:center;gap:8px",
              f'<div style="flex:1;min-width:0">{fhead(name, LIL)}</div><button class="np q">Scene</button><button class="np q" style="border-color:{NUM};color:{NUM}">End scene</button>')

def traits(ts):
    return ab(162, 144, 836, 44, "display:flex;align-items:center;gap:8px",
              f'<span class="t" style="color:{LIL};font-size:16px;letter-spacing:.06em;width:62px">TRAITS</span>'
              + "".join(f'<button class="ntr"><span class="n">{p}<i>POT</i></span><span class="l">{n}</span></button>' for n, p in ts)
              + '<button class="np q" style="min-height:40px">+ Trait</button>')

def bottom(notes, rolls, dirs, y=430, track=True):
    # the preview fills the room it has, as many lines as fit; "Show all" only when the text runs past (the owner, 12-15)
    lines = max(2, (628 - y - 30 - 6 - 26) // 19)
    left = (fhead("Notes", "#8E9AC0") + f'<p style="margin:6px 0 0;font-size:14px;line-height:19px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:{lines};overflow:hidden">{notes}</p>'
            + (f'<p style="margin:4px 0 0"><a style="color:var(--action);font-size:14px">Show all</a></p>' if track else ""))  # all of it fits with no track
    right = (fhead("Rolls", SKY) + "".join(f'<p style="margin:6px 0 0;font-size:14px;line-height:18px">{r}</p>' for r in rolls)
             + f'<p class="small" style="margin-top:8px"><b style="color:{LIL};font:600 13px var(--font-display);letter-spacing:.06em">DIRECTIVES</b> {dirs}</p>')
    tr = (fhead("Tracks", "#8E9AC0") + f'<p style="margin:6px 0 4px;font-size:14px">Seal the bulkheads <span style="color:var(--ink-muted)">extended task</span></p>'
          + f'<p style="margin:0;font-size:14px">{segs(3, 8, w=14)} <b>3 of 8</b> <span style="color:var(--ink-muted)">Difficulty 2</span></p>') if track else ""
    # Rolls keep one width; with no track running, Notes takes the track's room (the owner, 12-15)
    return ab(162, y, 836, 628 - y, "display:flex;gap:16px", f'<div style="flex:1 1 0;min-width:0">{left}</div>' + (f'<div style="flex:0 0 242px;min-width:0">{tr}</div>' if track else "") + f'<div style="flex:0 0 242px;min-width:0">{right}</div>')

NOTES = ("The Klingons beam aboard deck 7. They want the prototype in engineering. If the crew seals the bulkheads, the boarders split up and head for the Jefferies tubes. "
         "Their leader, Kord, stays with the transporter enhancer: take it and the rest are stranded. Kord will talk if he's outnumbered. He doesn't want his crew killed for a house that disowned him. "
         "Reinforcements: two more warriors in round 3 if the shields are still down. If the crew captures Kord, the Klingon ship hails the Ajax and offers a trade.")
ROLLS = ["<b>Cmdr. Okafor</b>: Security task, success, 1 Momentum", "<b>Klingon Warrior</b> fired on Lt. T'Lir: hit, Deadly 4"]
DIRS = "Protect the prototype. The Prime Directive."
TRAITS = [("Dark corridors", 1), ("Klingon boarding party", 2)]

# ---- N1: the GM's side: a Klingon Warrior acts
def rowsN1():
    return [crew("LT. T'LIR", 4, LIL, chip("ACTED", "#6B7799")), crew("CMDR. OKAFOR", 2, LIL, chip("READY", SKY)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
            ("KLINGON WARRIOR × 2", "Hostile, minor, 2 standing", RED, chip("ACTING", RED, True)), ("USS AJAX", f'{segs(14, 14, w=6)}<span style="margin-left:4px">Shields 14 of 14</span>', SKY, "")]
N1F = ab(162, 198, 836, 290, "", '<div class="fp" style="--c:#E5675A">'
         + fhead("Klingon Warrior × 2", RED, "GM's turn")
         + '<p style="margin:0;font-size:15px">Hostile, minor: any Injury defeats one. <b>2 standing.</b> Warrior\'s Spirit.</p>'
         + '<div class="ro2"><span>Standing<b>2</b></span><span>Protection<b>1</b></span><span>Best weapon<b style="font-size:17px;color:var(--ink);letter-spacing:.04em">Disruptor pistol, Deadly 4</b></span></div>'
         + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="np big red">Attack</button><button class="np big">Roll</button><button class="np big">Take a hit</button><button class="np big">Position</button>'
         + '<span style="flex:1"></span><button class="np big go">Turn done</button></div>'
         + '<p class="small">Then the players\' turn: they choose who acts (Core p. 277).</p></div>')
N1 = trekboard(rowsN1(), mom=3, threat=7, alert=True) + header("Boarders on deck 7") + traits(TRAITS) + N1F + bottom(NOTES, ROLLS, DIRS, 430)

# ---- N2: the turn has passed to the players: who acts?
def rowsN2():
    return [crew("LT. T'LIR", 4, LIL, chip("ACTED", "#6B7799")), crew("CMDR. OKAFOR", 2, LIL, chip("READY", SKY)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
            ("KLINGON WARRIOR × 2", "Hostile, minor, 1 acted", RED, chip("1 READY", SKY)), ("USS AJAX", f'{segs(14, 14, w=6)}<span style="margin-left:4px">Shields 14 of 14</span>', SKY, "")]
def who(n, sub, ready=True):
    return (f'<button class="np big{"" if ready else " dis"}" style="flex:1;flex-direction:column;align-items:flex-end;justify-content:flex-end;min-height:78px">'
            f'<span>{n}</span><small style="font:500 13px var(--font-body);letter-spacing:0;text-transform:none;margin-top:4px">{sub}</small></button>')
N2F = ab(162, 198, 836, 290, "", '<div class="fp" style="--c:#B9A5E8">'
         + fhead("Players' turn: who acts?", LIL, "Round 2")
         + '<p style="margin:0;font-size:15px">The Klingon Warrior\'s turn is done. The players choose one of their characters who hasn\'t acted (Core p. 277).</p>'
         + '<div style="display:flex;gap:6px">' + who("Cmdr. Okafor", "Stress 2 of 9") + who("Ens. Sorel", "Stress 6 of 9") + who("Lt. T'Lir", "Acted this round", False) + '</div>'
         + '<p class="small">Or tap any name on the right to act for someone else.</p></div>')
N2 = trekboard(rowsN2(), mom=3, threat=7, alert=True) + header("Boarders on deck 7") + traits(TRAITS) + N2F + bottom(NOTES, ROLLS, DIRS, 392)

# ---- N3: a player character in focus (tapped, or their turn): their own numbers and actions
def rowsN3():
    return [crew("LT. T'LIR", 4, LIL, chip("ACTED", "#6B7799")), crew("CMDR. OKAFOR", 2, LIL, chip("ACTING", LIL, True)), crew("ENS. SOREL", 6, LIL, chip("READY", SKY)),
            ("KLINGON WARRIOR × 2", "Hostile, minor, 1 acted", RED, chip("1 READY", SKY)), ("USS AJAX", f'{segs(14, 14, w=6)}<span style="margin-left:4px">Shields 14 of 14</span>', SKY, "")]
step = lambda: '<span class="stp"><button>−</button><button>+</button></span>'
N3F = ab(162, 198, 836, 290, "", '<div class="fp" style="--c:#B9A5E8">'
         + fhead("Cmdr. Okafor", LIL, "Players' turn")
         + '<p style="margin:0;font-size:15px">Player character, on her phone.</p>'
         + f'<div style="display:flex;gap:18px;align-items:center"><span style="font-size:15px">Stress {segs(2, 9, w=14)} <b>2 of 9</b></span>{step()}'
         + f'<span style="font-size:15px">Determination {segs(1, 3, w=22)} <b>1 of 3</b></span>{step()}</div>'
         + '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="np big go">Roll</button><button class="np big red">Attack</button><button class="np big">Take a hit</button><button class="np big">Position</button>'
         + '<button class="np big q">Rest</button><button class="np big q">Values</button><button class="np big q">Sheet</button></div>'
         + '<div style="display:flex;align-items:center;gap:10px"><p class="small" style="flex:1">After her turn: hand it to the GM, or another player keeps the initiative for 2 Momentum.</p><button class="np big go">Turn done</button></div></div>')
N3 = trekboard(rowsN3(), mom=3, threat=7, alert=True) + header("Boarders on deck 7") + traits(TRAITS) + N3F + bottom(NOTES, ROLLS, DIRS, 462)

CSS = LCSS + XCSS + KCSS + NCSS
for f, title, inner in [("N1-board-npc-turn.dc.html", "N1 Board: an NPC's turn in focus", N1),
                        ("N2-board-players-choose.dc.html", "N2 Board: the players' turn, who acts?", N2),
                        ("N3-board-pc-focus.dc.html", "N3 Board: a player character in focus", N3)]:
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", CSS + "</head>") + inner.replace("STAND DOWN", "STAND DOWN") + TAIL)
print("N1 N2 N3")

# ---- N4: no track running: the notes take its room (the owner, 12-15)
N4 = trekboard(rowsN1(), mom=3, threat=7, alert=True) + header("Boarders on deck 7") + traits(TRAITS) + N1F + bottom(NOTES, ROLLS, DIRS, 430, track=False)

# ---- N5: the notes in full, in the docked panel (where every action opens): the scene list, Momentum and Threat stay
# in view; the text is editable; Close goes back to the board. All scenes and the campaign notes: the Notes view.
from gen4 import panel as dock
LONG = ("<p>The Klingons beam aboard deck 7. They want the prototype in engineering.</p>"
        "<p>If the crew seals the bulkheads, the boarders split up and head for the Jefferies tubes. Their leader, Kord, "
        "stays with the transporter enhancer: take it and the rest are stranded.</p>"
        "<p>Kord will talk if he's outnumbered. He doesn't want his crew killed for a house that disowned him.</p>"
        "<p>Reinforcements: two more warriors in round 3 if the shields are still down.</p>")
N5BODY = (f'<div style="border:2px solid #4E5D85;border-radius:0 16px 16px 0;padding:10px 16px;font-size:16px;line-height:23px;min-height:330px">{LONG}</div>')
N5FOOT = ('<button type="button" class="k-btn k-btn-quiet">All notes</button>'
          '<button type="button" class="k-btn k-btn-main" style="margin-left:auto">Close</button>')
N5 = (trekboard(rowsN1(), mom=3, threat=7, alert=True)
      + dock("Notes: Boarders on deck 7", N5BODY, N5FOOT, '<p style="margin:0;color:var(--ink-muted);font-size:14px">Saved as you type. All notes: every scene and the whole campaign, in the Notes view.</p>')
        .replace('<section class="k-panel k-part-task" style="height:536px">', '<section class="k-panel" style="--part:#8E9AC0;height:536px">'))
for f, title, inner in [("N4-board-no-track.dc.html", "N4 No track running: the notes take its room", N4),
                        ("N5-board-notes-open.dc.html", "N5 The notes in full, in the docked panel", N5)]:
    open(OUT + f, "w").write(HEAD.format(title=title).replace("</head>", CSS + "</head>") + inner + TAIL)
print("N4 N5")
