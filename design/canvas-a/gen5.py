# Step 4, third try: the clearer roll with the designer's fixes. E1 typing dice, E2 success and spends,
# E3 success at a cost, E4 picking dice to re-roll.
from gen import board, roster, ab, OUT
from gen3 import HEAD, TAIL, tile, group, sm, compact, ATTR, DEPT, summary, stepper
from gen4 import panel, box, LBL, MUTED

def quiet(t, extra=""): return f'<button type="button" class="k-btn k-btn-quiet" style="{extra}">{t}</button>'
def main(t, dim=False): return f'<button type="button" class="k-btn k-btn-main" style="margin-left:auto{";background:var(--band);color:var(--ink-muted)" if dim else ""}">{t}</button>'
def foot(*b): return "".join(b)
def sub(t): return f'<span style="color:var(--ink-muted)">{t}</span>'

def die(n, kind, caption, who="", picked=False):
    bg = {"hit": "var(--action)", "miss": "var(--band)", "comp": "var(--die-complication)"}[kind]
    fg = "var(--ink)" if kind == "miss" else "var(--on-color)"
    ring = "outline:3px solid var(--ink);outline-offset:3px;" if picked else ""
    top = f'<span style="font:500 15px/18px var(--font-display);letter-spacing:.04em;color:var(--part)">{who}</span>' if who else '<span style="height:18px"></span>'
    return (f'<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:118px">{top}'
            f'<span style="width:52px;height:52px;border-radius:var(--radius-tile);background:{bg};color:{fg};{ring}display:flex;align-items:center;'
            f'justify-content:center;font:500 28px var(--font-display)">{n}</span>'
            f'<span style="font-size:14px;line-height:18px;text-align:center;color:var(--ink)">{caption}</span></div>')

def head(word, colour, line, dice, side=""):
    return (f'<div style="display:flex;align-items:flex-start;gap:20px"><div style="flex:1"><p style="margin:0;font:600 40px/44px var(--font-display);color:{colour}">{word}</p>'
            f'<p style="margin:2px 0 0;font-size:16px">{line}</p>{side}</div><div style="display:flex;gap:4px">{dice}</div></div>')

def pips(spent, left):
    return ('<span style="display:inline-flex;gap:4px">' + '<span style="width:16px;height:28px;border:2px solid var(--action);opacity:.4"></span>' * spent
            + '<span style="width:16px;height:28px;background:var(--action)"></span>' * left + '</span>')

def spend(name, cost, n):
    on = n > 0
    st = "background:var(--pick);border-color:var(--pick);color:var(--on-color)" if on else ""
    btn = "width:36px;height:36px;border-radius:18px;border:1px solid " + ("var(--on-color)" if on else "var(--line)") + ";background:none;color:inherit;font:500 20px/1 var(--font-body)"
    return (f'<div style="border:1px solid var(--line);border-radius:var(--radius-tile);padding:8px 12px;display:flex;align-items:center;gap:10px;{st}">'
            f'<div style="flex:1"><b style="font:500 20px/24px var(--font-display);display:block">{name}</b><small style="font-size:13px">{cost}</small></div>'
            f'<button style="{btn}">−</button><span style="font:500 24px var(--font-display);min-width:1ch;text-align:center">{n}</span><button style="{btn}">+</button></div>')

# E1: Die 1 typed, Die 2 is next. The button says what's missing.
E1 = (compact("Attribute", ATTR, "Reason").replace('class="k-tile"', 'class="k-tile k-small"')
      + compact("Department", DEPT, "Science").replace('class="k-tile"', 'class="k-tile k-small"')
      + '<div style="display:flex;gap:24px;align-items:flex-end"><div style="flex:1">'
      + group("Who assists", sm([tile("Nobody"), tile("Okafor", "", True), tile("Sorel")]), 3)
      + f'</div><div style="width:220px;display:flex;justify-content:flex-end">{stepper("Difficulty", 2)}</div></div>'
      + '<div style="display:flex;gap:24px;align-items:flex-end"><div style="flex:1">'
      + group("Focus", sm([tile("No focus", "", True), tile("Hand Phasers"), tile("Hand-to-Hand Combat")]), 3)
      + f'</div><div style="width:220px;display:flex;justify-content:flex-end">{stepper("Buy dice", 0)}</div></div>')
E1FOOT = ('<div style="display:flex;align-items:flex-end;gap:14px;width:100%">' + box("Die 1", "14") + box("Die 2", "", True)
          + '<span style="width:1px;align-self:stretch;background:var(--line)"></span>' + box("Okafor's die")
          + '<div style="display:flex;flex-direction:column;gap:8px;margin-left:auto;align-items:flex-end">'
          + f'<span style="{MUTED}">Enter counts the dice. <a style="color:var(--action)">Let the app roll instead</a></span>'
          + '<div style="display:flex;gap:12px">' + quiet("Cancel") + main("2 dice to go", dim=True) + '</div></div></div>')
E1SUM = ('<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Roll 2 dice for T\'Lir, 1 for Okafor</b>'
         + sub("&#160;&#160;target 15, Difficulty 2. Type what they show.") + '</p>')

# E2: success with an assist; Momentum spent with steppers; the pool cap in the words.
DICE2 = (die(1, "hit", "2 successes<br>" + sub("a 1 counts twice"), "T'LIR") + die(1, "hit", "2 successes<br>" + sub("a 1 counts twice"))
         + die(9, "hit", "1 success<br>" + sub("9 is under his 11"), "OKAFOR"))
E2 = (head("Success", "var(--action)", "5 successes. T'Lir needed 2.", DICE2, '<div style="margin-top:12px">' + quiet("Re-roll some dice", "min-height:38px;font-size:17px") + '</div>')
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:10px">'
      + f'<div style="display:flex;align-items:center;gap:14px"><span style="{LBL}">3 Momentum from this roll</span>{pips(1, 2)}'
      + f'<span style="{MUTED}">1 spent. 2 left: the pool goes from 2 to 4 of 6.</span></div>'
      + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + spend("Obtain Information", "1 each: a question for the GM", 1)
      + spend("Create a trait", "2 each: a new advantage", 0) + spend("Something else", "1 Momentum each", 0) + '</div></div>')

# E3: the GM picked "Succeed at a cost": the verdict and the complication count change with it.
DICE3 = die(18, "miss", "Miss<br>" + sub("18 is over 15"), "T'LIR") + die(20, "comp", "Miss and a complication<br>" + sub("every 20 is one"))
COMP = lambda n, why: ('<div style="display:grid;grid-template-columns:170px 1fr 1fr;gap:8px;align-items:center">'
                       f'<span style="font:500 17px/20px var(--font-display)">Complication {n}<br>{sub(why)}</span>'
                       + tile("Add it as a trait", "Name the problem").replace('class="k-tile"', 'class="k-tile k-small"')
                       + tile("Trade it for Threat", "The GM gains 2").replace('class="k-tile"', 'class="k-tile k-small"') + '</div>')
E3 = (head("Success, at a cost", "var(--ink)", "0 successes, needed 2. It works anyway: 1 more complication, no Momentum.", DICE3)
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:8px">'
      + group("The failure", sm([tile("It fails"), tile("Succeed at a cost", "1 more complication, no Momentum", True)]), 2)
      + f'<p style="margin:4px 0 0;{LBL}">2 complications: things go wrong</p>' + COMP(1, "the 20") + COMP(2, "the cost") + '</div>')

# E4: picking dice to re-roll (Determination, a talent, Aim).
DICE4 = die(18, "miss", "Miss<br>" + sub("picked to re-roll"), "T'LIR", picked=True) + die(4, "hit", "1 success<br>" + sub("4 is under 15"))
E4 = (head("Failure", "var(--alert)", "1 success. T'Lir needed 2.", DICE4)
      + '<div style="border-top:1px solid var(--hairline);padding-top:10px;display:flex;flex-direction:column;gap:10px">'
      + f'<p style="margin:0;{LBL}">Pick the dice to re-roll</p>'
      + group("Re-rolled because of", sm([tile("Determination", "T'Lir has 1"), tile("A talent"), tile("Aim", "", True)]), 3) + '</div>')

S2 = summary(2, 2)
F = {
 "E1-roll-dice.dc.html": ("E1 Roll: typing real dice", panel("T'Lir rolls", E1, E1FOOT, E1SUM)),
 "E2-roll-success.dc.html": ("E2 Roll: success, Momentum spent", panel("T'Lir rolls", E2, foot(quiet("Change setup"), quiet("New roll, same setup"), main("Done: 2 to the pool")), S2)),
 "E3-roll-cost.dc.html": ("E3 Roll: success at a cost", panel("T'Lir rolls", E3, foot(quiet("Change setup"), quiet("New roll, same setup"), main("Done")), S2)),
 "E4-roll-reroll.dc.html": ("E4 Roll: picking dice to re-roll", panel("T'Lir rolls", E4, foot(quiet("Keep these dice"), main("Re-roll 1 die")), S2)),
}
R = roster(("", "background:#1A1F33", '<span class="k-mark k-mark-acting" style="--mark:var(--frame)">ROLLING</span>'))
for f, (title, inner) in F.items():
    open(OUT + f, "w").write(HEAD.format(title=title) + board(R, center=False) + inner + TAIL)
    print(f)
