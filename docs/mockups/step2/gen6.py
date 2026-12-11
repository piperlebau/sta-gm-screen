# Step 4: the roll on the phone (390x844), matching the GM's E1 to E3. F1 choose, F2 real dice, F3 success, F4 failure.
from gen import ab, OUT
from gen3 import HEAD, TAIL, tile, group, sm, stepper
from gen4 import box, LBL, MUTED
from gen5 import die, pips, spend, quiet, main, sub

PH = HEAD.replace("width:1280px;height:670px", "width:390px;height:844px")
PT = TAIL.replace('"width":1280,"height":670', '"width":390,"height":844')

def sheet(title, body, foot, sumline=""):
    foot = foot.replace('class="k-btn k-btn-main" style="margin-left:auto', 'class="k-btn k-btn-main" style="margin-left:auto;flex:1;white-space:nowrap').replace('class="k-btn k-btn-quiet" style="', 'class="k-btn k-btn-quiet" style="white-space:nowrap;')
    # the phone's roll is a full-height sheet over the player's screen: title, a scrolling body, a fixed foot
    return ab(0, 0, 390, 844, "background:#000",
              '<section class="k-panel k-part-task" style="height:844px;padding:18px 14px 14px 22px">'
              f'<div class="k-panel-rail"></div><div class="k-panel-head"><h2 class="k-panel-title">{title}</h2></div>'
              f'<div class="k-panel-body kscroll" style="overflow-y:auto;gap:12px;padding-right:6px">{body}</div>'
              '<div style="display:flex;flex-direction:column;gap:10px;padding-top:var(--space-3);border-top:2px solid var(--part)">'
              f'{sumline}<div style="display:flex;align-items:center;gap:10px">{foot}</div></div></section>')

def grid(label, items, pick, cols=3):
    return group(label, [tile(n, str(x), n == pick, "min-height:48px;padding:4px 10px") for n, x in items], cols).replace('class="k-tile"', 'class="k-tile k-small"')

ATTR = [("Control", 9), ("Fitness", 8), ("Presence", 8), ("Daring", 9), ("Insight", 9), ("Reason", 10)]
DEPT = [("Command", 1), ("Engineering", 2), ("Medicine", 1), ("Conn", 2), ("Security", 2), ("Science", 4)]
SUM = ('<p style="margin:0"><b style="font:500 20px/24px var(--font-display);color:var(--number)">Reason + Science, target 14</b>'
       + sub("<br>2 dice, Difficulty 1, complication on 20") + '</p>')

def row(left, right):
    return f'<div style="display:flex;gap:12px;align-items:flex-end"><div style="flex:1">{left}</div>{right}</div>'

def srow(name, note, val):
    btn = "width:44px;height:44px;border-radius:22px;border:1px solid var(--line);background:none;color:var(--ink);font:500 24px/1 var(--font-body)"
    return (f'<div style="display:flex;align-items:center;gap:10px"><div style="flex:1"><b style="{LBL};display:block">{name}</b>'
            f'<small style="font-size:13px;color:var(--ink-muted)">{note}</small></div><button style="{btn}">−</button>'
            f'<output style="font:500 26px var(--font-display);color:var(--number);min-width:2ch;text-align:center">{val}</output><button style="{btn}">+</button></div>')

F1 = (grid("Attribute", ATTR, "Reason") + grid("Department", DEPT, "Science")
      + group("Focus", sm([tile("No focus", "", True), tile("Hand Phasers"), tile("Hand-to-Hand")]), 3)
      + srow("Difficulty", "ask the GM", 1) + srow("Buy dice", "1 Momentum or 1 Threat each", 0))

# real dice: the boxes join the foot, as on the GM screen
F2FOOT = ('<div style="display:flex;flex-direction:column;gap:10px;width:100%">'
          + '<div style="display:flex;gap:12px;align-items:flex-end">' + box("Die 1", "14") + box("Die 2", "", True)
          + f'<span style="margin-left:auto;{MUTED}"><a style="color:var(--action)">Let the app roll</a></span></div>'
          + '<div style="display:flex;gap:10px">' + quiet("Close") + main("1 die to go", dim=True) + '</div></div>')
F2SUM = ('<p style="margin:0"><b style="font:500 20px/24px var(--font-display);color:var(--number)">Roll 2 dice, target 14</b>'
         + sub("<br>Difficulty 1. Type what they show; Enter counts them.") + '</p>')

def head(word, colour, line, dice):
    return (f'<div><p style="margin:0;font:600 40px/44px var(--font-display);color:{colour}">{word}</p>'
            f'<p style="margin:2px 0 0;font-size:16px">{line}</p>'
            f'<p style="margin:4px 0 0;font-size:14px;color:var(--ink-muted)">Sent to the GM.</p></div>'
            f'<div style="display:flex;gap:4px;justify-content:center">{dice}</div>')

def spendrow(name, cost, n):
    on = n > 0
    st = "background:var(--pick);border-color:var(--pick);color:var(--on-color)" if on else ""
    btn = "width:36px;height:36px;border-radius:18px;border:1px solid currentColor;background:none;color:inherit;font:500 20px/1 var(--font-body)"
    return (f'<div style="border:1px solid var(--line);border-radius:var(--radius-tile);padding:4px 8px 4px 12px;min-height:52px;display:flex;align-items:center;gap:8px;{st}">'
            f'<div style="flex:1"><b style="font:500 19px/22px var(--font-display);display:block">{name}</b><small style="font-size:13px">{cost}</small></div>'
            f'<button style="{btn}">−</button><span style="font:500 24px var(--font-display);min-width:1ch;text-align:center">{n}</span><button style="{btn}">+</button></div>')

F3 = (head("Success", "var(--action)", "3 successes against Difficulty 1.",
           die(1, "hit", "2 successes<br>" + sub("a 1 counts twice")) + die(12, "hit", "1 success<br>" + sub("12 is at or under 14")))
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:8px">'
      + f'<div style="display:flex;align-items:center;gap:12px"><span style="{LBL}">2 Momentum</span>{pips(1, 1)}</div>'
      + f'<p style="margin:0;{MUTED}">1 spent. 1 left: the pool goes from 2 to 3 of 6.</p>'
      + spendrow("Obtain Information", "1 each: a question for the GM", 1) + spendrow("Create a trait", "2 each: a new advantage", 0)
      + spendrow("Something else", "1 each: any other spend", 0) + '</div>')

F4 = (head("Failure", "var(--alert)", "0 successes against Difficulty 1: 1 short.",
           die(18, "miss", "Miss<br>" + sub("18 is over 14")) + die(20, "comp", "Miss and a complication<br>" + sub("every 20 is one")))
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:10px">'
      + group("1 complication: something goes wrong", sm([tile("The GM names it", "It becomes a trait"), tile("Trade it for Threat", "The GM gains 2")]), 2)
      + f'<p style="margin:0;{MUTED}">If failing would stall the story, the GM may let it succeed at a cost: 1 more complication.</p></div>')

F = {
 "F1-phone-choose.dc.html": ("F1 Phone roll: choose", sheet("T'Lir rolls", F1, quiet("Close") + main("Roll"), SUM)),
 "F2-phone-dice.dc.html": ("F2 Phone roll: real dice", sheet("T'Lir rolls", F1, F2FOOT, F2SUM)),
 "F3-phone-success.dc.html": ("F3 Phone roll: success, Momentum", sheet("T'Lir rolls", F3, quiet("New roll") + main("Done: 1 to the pool"))),
 "F4-phone-failure.dc.html": ("F4 Phone roll: failure", sheet("T'Lir rolls", F4, quiet("New roll") + main("Done"))),
}
for f, (title, inner) in F.items():
    open(OUT + f, "w").write(PH.format(title=title) + inner + PT)
    print(f)
