# Step 4, second try: the clearer roll. E1 typing real dice, E2 a success with Momentum to spend, E3 a failure with a complication.
from gen import board, roster, ab, OUT
from gen3 import HEAD, TAIL, tile, group, stepper, summary, sm, compact, ATTR, DEPT

def panel(title, body, foot, sumline):
    return ab(152, 92, 846, 536, "background:#000",
              '<section class="k-panel k-part-task" style="height:536px">'
              f'<div class="k-panel-rail"></div><div class="k-panel-head"><h2 class="k-panel-title">{title}</h2></div>'
              f'<div class="k-panel-body kscroll" style="overflow-y:auto;gap:14px;padding-right:12px">{body}</div>'
              '<div style="display:flex;flex-direction:column;gap:8px;padding-top:var(--space-3);border-top:2px solid var(--part)">'
              f'{sumline}<div style="display:flex;align-items:center;gap:var(--space-3)">{foot}</div></div></section>')

def btns(quiet, main, off=False):
    return ("".join(f'<button type="button" class="k-btn k-btn-quiet">{q}</button>' for q in quiet)
            + f'<button type="button" class="k-btn k-btn-main" style="margin-left:auto{";opacity:.45" if off else ""}">{main}</button>')

LBL = "font:500 16px/20px var(--font-display);letter-spacing:.04em;color:var(--part)"
MUTED = "color:var(--ink-muted);font-size:14px"

# E1: Real dice on. The boxes come right after the main choices, one per die, empty, Die 1 ready to type.
def box(name, val="", focus=False):
    ring = "border:2px solid var(--action)" if focus else "border:1px solid var(--line)"
    return (f'<label style="display:flex;flex-direction:column;gap:6px;align-items:center;font-size:14px;color:var(--ink-muted)">'
            f'<span style="width:72px;height:52px;{ring};border-radius:var(--radius-tile);display:flex;align-items:center;justify-content:center;'
            f'font:500 32px var(--font-display);color:var(--ink)">{val}</span>{name}</label>')

E1 = (compact("Attribute", ATTR, "Reason").replace('class="k-tile"', 'class="k-tile k-small"')
      + compact("Department", DEPT, "Science").replace('class="k-tile"', 'class="k-tile k-small"')
      + '<div style="display:flex;gap:24px;align-items:flex-end"><div style="flex:1">'
      + group("Who assists", sm([tile("Nobody"), tile("Okafor", "", True), tile("Sorel")]), 3)
      + f'</div><div style="width:220px;display:flex;justify-content:flex-end">{stepper("Difficulty", 2)}</div></div>'
)

def dicefoot():
    return ('<div style="display:flex;align-items:flex-end;gap:14px;width:100%">'
            + box("Die 1", "", True) + box("Die 2") + '<span style="width:1px;align-self:stretch;background:var(--line)"></span>' + box("Okafor's die")
            + '<div style="display:flex;flex-direction:column;gap:8px;margin-left:auto;align-items:flex-end">'
            + '<a style="color:var(--action);font-size:14px">Let the app roll instead</a>'
            + '<div style="display:flex;gap:12px"><button type="button" class="k-btn k-btn-quiet">Cancel</button>'
            + '<button type="button" class="k-btn k-btn-main" style="opacity:.45">Count the dice</button></div></div></div>')
E1 = E1 + (group("Focus", sm([tile("No focus", "", True), tile("Hand Phasers"), tile("Hand-to-Hand Combat")]), 3))
E1SUM = ('<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Roll 2 dice for T\'Lir, 1 for Okafor</b>'
         '<span style="color:var(--ink-muted)">&#160;&#160;target 15, Difficulty 2. Type what they show.</span></p>')

# E2 and E3: the answer first, then what each die scored, then what to do next.
def die(n, kind, caption):
    bg = {"two": "var(--action)", "one": "var(--action)", "miss": "var(--band)", "comp": "var(--die-complication)"}[kind]
    fg = "var(--ink)" if kind == "miss" else "var(--on-color)"
    return (f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:132px">'
            f'<span style="width:56px;height:56px;border-radius:var(--radius-tile);background:{bg};color:{fg};display:flex;align-items:center;'
            f'justify-content:center;font:500 28px var(--font-display)">{n}</span>'
            f'<span style="font-size:14px;line-height:18px;text-align:center;color:var(--ink)">{caption}</span></div>')

def verdict(word, colour, line):
    return (f'<div style="display:flex;align-items:flex-start;gap:24px"><div><p style="margin:0;font:600 40px/44px var(--font-display);letter-spacing:.02em;color:{colour}">{word}</p>'
            f'<p style="margin:2px 0 0;font-size:16px;color:var(--ink)">{line}</p></div>')

def pips(spent, left):
    s = "".join('<span style="width:18px;height:30px;border:2px solid var(--action);opacity:.35"></span>' for _ in range(spent))
    l = "".join('<span style="width:18px;height:30px;background:var(--action)"></span>' for _ in range(left))
    return f'<span style="display:inline-flex;gap:4px">{s}{l}</span>'

def spend(name, cost, n=0):
    tag = f'<span style="margin-left:auto;font:500 20px var(--font-display);color:var(--on-color)">×{n}</span>' if n else ""
    on = ' aria-pressed="true"' if n else ' aria-pressed="false"'
    return (f'<button type="button" class="k-tile k-small"{on} style="flex-direction:row;align-items:center;justify-content:flex-start;text-align:left;gap:10px">'
            f'<span style="display:flex;flex-direction:column;align-items:flex-start"><b>{name}</b><small>{cost}</small></span>{tag}</button>')

E2 = (verdict("Success", "var(--action)", "3 successes. T'Lir needed 2.")
      + '<div style="display:flex;gap:8px;margin-left:auto">' + die(1, "two", "2 successes<br><span style=\"color:var(--ink-muted)\">a 1 counts twice</span>")
      + die(14, "one", "1 success<br><span style=\"color:var(--ink-muted)\">14 is under 15</span>") + '</div></div>'
      + '<div style="border-top:1px solid var(--hairline);padding-top:12px;display:flex;flex-direction:column;gap:10px">'
      + f'<div style="display:flex;align-items:center;gap:14px"><span style="{LBL}">1 Momentum from this roll</span>{pips(1, 0)}'
      + f'<span style="{MUTED}">spent: Obtain Information. Nothing left to save.</span></div>'
      + '<div class="k-choice" style="--cols:3">' + spend("Obtain Information", "1 each: ask the GM a question", 1)
      + spend("Create a trait", "2: a new advantage") + spend("Something else", "any amount") + '</div>'
      + f'<p style="margin:0;{MUTED}">Tap a spend to use Momentum on it; tap again to take it back. Whatever is left goes to the group pool.</p></div>')

E2b = (verdict("Success", "var(--action)", "4 successes. T'Lir needed 2.")
       + '<div style="display:flex;gap:8px;margin-left:auto">' + die(1, "two", "2 successes<br><span style=\"color:var(--ink-muted)\">a 1 counts twice</span>")
       + die(1, "two", "2 successes<br><span style=\"color:var(--ink-muted)\">a 1 counts twice</span>") + '</div></div>'
       + '<div style="border-top:1px solid var(--hairline);padding-top:12px;display:flex;flex-direction:column;gap:10px">'
       + f'<div style="display:flex;align-items:center;gap:14px"><span style="{LBL}">2 Momentum from this roll</span>{pips(1, 1)}'
       + f'<span style="{MUTED}">1 spent, 1 left for the pool</span></div>'
       + '<div class="k-choice" style="--cols:3">' + spend("Obtain Information", "1 each: ask the GM a question", 1)
       + spend("Create a trait", "2: a new advantage") + spend("Something else", "any amount") + '</div>'
       + f'<p style="margin:0;{MUTED}">Tap a spend to use Momentum on it; tap again to take it back. Whatever is left goes to the group pool.</p></div>')

E3 = (verdict("Failure", "var(--alert)", "0 successes. T'Lir needed 2.")
      + '<div style="display:flex;gap:8px;margin-left:auto">' + die(18, "miss", "Miss<br><span style=\"color:var(--ink-muted)\">18 is over 15</span>")
      + die(20, "comp", "Miss, and a complication<br><span style=\"color:var(--ink-muted)\">every 20 is one</span>") + '</div></div>'
      + '<div style="border-top:1px solid var(--hairline);padding-top:12px;display:flex;flex-direction:column;gap:12px">'
      + group("1 complication: something goes wrong", sm([tile("Add it as a trait", "Name the problem in the scene"), tile("Trade it for Threat", "The GM gains 2 Threat")]), 2)
      + group("The failure", sm([tile("It fails", "", True), tile("Succeed at a cost", "It works: 1 more complication, no Momentum")]), 2)
      + '</div>')

S2 = summary(2, 2)
F = {
 "E1-roll-dice.dc.html": ("E1 Roll: typing real dice", panel("T'Lir rolls", E1, dicefoot(), E1SUM)),
 "E2-roll-success.dc.html": ("E2 Roll: success, Momentum spent", panel("T'Lir rolls", E2b, btns(["Change setup", "Roll again"], "Done: 1 to the pool"), S2)),
 "E3-roll-failure.dc.html": ("E3 Roll: failure with a complication", panel("T'Lir rolls", E3, btns(["Change setup", "Roll again"], "Done"), S2)),
}
R = roster(("", "background:#1A1F33", '<span class="k-mark k-mark-acting" style="--mark:var(--frame)">ROLLING</span>'))
for f, (title, inner) in F.items():
    open(OUT + f, "w").write(HEAD.format(title=title) + board(R, center=False) + inner + TAIL)
    print(f)
