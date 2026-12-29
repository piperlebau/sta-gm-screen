import os
# Step 4 mockups: the task roll in the docked action panel, built from the parts kit's own classes and tokens.
import json, re
from gen import board, roster, ab, OUT, LIL, RED, INK, DIM

K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kit") + "/"  # the parts kit in this repo (design/kit), never a copy
tk = json.load(open(K + "tokens.json"))
v = lambda x: "var(--" + x[1:-1] + ")" if x.startswith("{") else x
ROOT = ":root{" + "".join(f"--{t['name']}:{v(t['value'])};" for t in tk["color"]["tokens"])
ROOT += "".join(f"--{t['name']}:{t['value']};" for f in ("spacing", "radius", "size") for t in tk[f]["tokens"])
ROOT += "".join(f"--font-{k}:{x};" for k, x in tk["type"]["families"].items()) + "}"
# comments go first, whole: a leftover line with an apostrophe swallowed every rule after it, the buttons' included (12-28)
BUNDLE = "\n".join(l for l in re.sub(r"/\*.*?\*/", "", open(K + "components/bundle.css").read(), flags=re.S).splitlines() if "preview only" not in l)
BUNDLE = re.sub(r"\s+", " ", BUNDLE)

HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Antonio:wght@500;600&amp;family=Public+Sans:wght@400;500;600&amp;display=swap">
<style>
body{{margin:0;background:#000}}
*{{box-sizing:border-box}}
.t{{font-family:Antonio,'Arial Narrow',sans-serif;letter-spacing:.02em}}
.tile{{border:1px solid #33405E;border-radius:4px;background:transparent;color:#E8ECF4;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:6px 14px;min-height:52px;text-align:left}}
.pill{{border:0;border-radius:22px;min-height:44px;padding:0 20px;font:500 18px Antonio,'Arial Narrow',sans-serif;letter-spacing:.02em}}
.k-small{{min-height:46px!important;padding:3px 12px!important}}
.kscroll{{scrollbar-width:auto;scrollbar-color:var(--frame) var(--band)}}
.kscroll::-webkit-scrollbar{{width:10px}}.kscroll::-webkit-scrollbar-track{{background:var(--band);border-radius:5px}}.kscroll::-webkit-scrollbar-thumb{{background:var(--frame);border-radius:5px}}
.die{{width:40px;height:40px;border-radius:4px;display:flex;align-items:center;justify-content:center;font:500 22px Antonio,'Arial Narrow',sans-serif}}
""" + ROOT.replace("{", "{{").replace("}", "}}") + "\n" + BUNDLE.replace("{", "{{").replace("}", "}}") + """
</style>
</helmet>
<div style="width:1280px;height:670px;position:relative;overflow:hidden;background:#000;font-family:'Public Sans',system-ui,sans-serif;color:#E8ECF4">
"""
TAIL = """</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1280,"height":670}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
"""

def tile(name, detail="", on=False, style=""):
    return f'<button type="button" class="k-tile" aria-pressed="{"true" if on else "false"}" style="{style}"><b>{name}</b>{f"<small>{detail}</small>" if detail else ""}</button>'

def group(label, tiles, cols, extra=""):
    return f'<div><p class="k-group-label">{label}</p><div class="k-choice" style="--cols:{cols}">{"".join(tiles)}</div>{extra}</div>'

def steps(cur):
    return '<ol class="k-steps">' + "".join(f'<li class="k-step"{" aria-current=&quot;step&quot;" if i == cur else ""}><span class="k-step-n">{i}</span>{n}</li>'.replace("&quot;", '"') for i, n in enumerate(["Choose", "Roll", "Result"], 1)) + "</ol>"

def panel(title, cur, body, foot, part="k-part-task", gap=16, summary=""):
    fixed = (f'<div style="display:flex;flex-direction:column;gap:8px;padding-top:var(--space-3);border-top:2px solid var(--part)">{summary}'
             f'<div style="display:flex;align-items:center;gap:var(--space-3)">{foot}</div></div>') if summary else f'<div class="k-panel-foot">{foot}</div>'
    return ab(152, 92, 846, 536, "background:#000",
              f'<section class="k-panel {part}" style="height:536px">'
              f'<div class="k-panel-rail"></div><div class="k-panel-head"><h2 class="k-panel-title">{title}</h2>{steps(cur)}</div>'
              f'<div class="k-panel-body kscroll" style="overflow-y:auto;gap:{gap}px;padding-right:12px">{body}</div>{fixed}</section>')

def foot(quiet, main, cite="Rules: p. 257"):
    return ("".join(f'<button type="button" class="k-btn k-btn-quiet">{q}</button>' for q in quiet) + f'<small style="font-size:13px;color:var(--ink-muted)">{cite}</small>'
            + (f'<button type="button" class="k-btn k-btn-main" style="margin-left:auto">{main}</button>' if main else ""))

def stepper(name, val):
    return f'<div class="k-stepper"><span class="k-stepper-name">{name}</span><button type="button" aria-label="One less">−</button><output>{val}</output><button type="button" aria-label="One more">+</button></div>'

ATTR = [("Control", 10), ("Daring", 9), ("Fitness", 9), ("Insight", 9), ("Presence", 8), ("Reason", 11)]
DEPT = [("Command", 1), ("Conn", 2), ("Engineering", 2), ("Medicine", 2), ("Science", 4), ("Security", 3)]
SUM = '<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Reason + Science, target 15</b> <span style="color:var(--ink-muted)">&#160; 2 dice, Difficulty 2</span></p>'

def compact(label, items, pick):
    return group(label, [tile(n, str(x), n == pick, "min-height:48px;padding:4px 12px") for n, x in items], 6)

def sm(tiles): return [x.replace('class="k-tile"', 'class="k-tile k-small"') for x in tiles]
def summary(dice, diff, why=""):
    return (f'<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Reason + Science, target 15</b>'
            f'<span style="color:var(--ink-muted)">&#160;&#160;{dice} dice, Difficulty {diff}{why}</span></p>')
def trait(name, pot, pick):
    return group(name + ", a scene trait", sm([tile("No effect", "", pick == 0), tile(f"+{pot} Difficulty", "", pick > 0), tile(f'<span style="font-family:var(--font-body)">−</span>{pot} Difficulty', "", pick < 0)]), 3)
def body(dice_bought, dark):
    common = (compact("Attribute", ATTR, "Reason").replace('class="k-tile"', 'class="k-tile k-small"') + compact("Department", DEPT, "Science").replace('class="k-tile"', 'class="k-tile k-small"')
              + '<div style="display:flex;gap:24px;align-items:flex-end">'
              + '<div style="flex:1">' + group("Focus", sm([tile("No focus", "", True), tile("Hand Phasers"), tile("Hand-to-Hand Combat")]), 3) + '</div>'
              + '<div style="width:220px;display:flex;justify-content:flex-end">' + stepper("Difficulty", 2) + '</div></div>'
              + '<div style="display:flex;gap:24px;align-items:flex-end">'
              + '<div style="flex:1">' + group("Who assists", sm([tile("Nobody", "", True), tile("Okafor"), tile("Sorel"), tile("USS Venture", "the ship")]), 4) + '</div>'
              + '<div style="width:220px;display:flex;justify-content:flex-end">' + stepper("Buy dice", dice_bought) + '</div></div>')
    pay = group("Pay for the bought die", sm([tile("Momentum first", "Pool 2 to 1", True), tile("All as Threat", "Threat 6 to 7")]), 2) if dice_bought else ""
    rare = ('<div class="k-framebar" style="margin-top:6px"><span class="k-framebar-name">LESS OFTEN</span><span class="k-framebar-fill"></span></div>'
            + pay + trait("Darkness", 1, dark) + trait("Coolant leak", 2, 0)
            + '<div style="display:flex;align-items:center;gap:16px">' + stepper("Complication range", 1)
            + '<span style="color:var(--ink-muted)">complications on a 20</span></div>'
            + group("Also", sm([tile("Spend 1 Determination", "One die counts as a 1"), tile("A second major action", "2 Momentum, +1 Difficulty")]), 2))
    return common + rare
def die(n, kind=""):
    return f'<span class="k-die"{f" data-result=&quot;{kind}&quot;" if kind else ""}>{n}</span>'.replace("&quot;", '"')

WHERE = (group("Where T'Lir rolls: 2 dice, target 15, Difficulty 2", [tile("On T'Lir's phone", "Connected"), tile("Roll here"), tile("Type real dice", "", True)], 3)
         + '<div><p class="k-group-label">The dice T\'Lir rolled</p><div style="display:flex;gap:10px;align-items:center">'
         + '<label style="display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--ink-muted)">Die 1<input value="1" inputmode="numeric" style="width:76px;min-height:52px;border:1px solid var(--line);border-radius:var(--radius-tile);background:transparent;color:var(--ink);font:500 26px var(--font-display);text-align:center"></label>'
         + '<label style="display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--ink-muted)">Die 2<input value="14" inputmode="numeric" style="width:76px;min-height:52px;border:1px solid var(--line);border-radius:var(--radius-tile);background:transparent;color:var(--ink);font:500 26px var(--font-display);text-align:center"></label>'
         + '</div></div>')

RESULT = ('<div><p class="k-group-label">T\'Lir rolled</p><div class="k-dice">' + die(1, "success") + die(14, "success")
          + '<span class="k-dice-sum">3 successes (the 1 counts twice) against Difficulty 2: <b>success, and 1 Momentum</b></span></div></div>'
          + group("The Momentum", [tile("Save it", "Pool 2 to 3", True), tile("Obtain Information", "1 Momentum: one question"), tile("Create a trait", "2 Momentum")], 3)
)

D = {
 "D1-roll-choose.dc.html": ("D1 Roll: choose (the panel scrolls)", panel("T'Lir rolls", 1, body(0, 0), foot(["Cancel"], "Roll"), gap=12, summary=summary(2, 2))),
 "D2-roll-more.dc.html": ("D2 Roll: choose, scrolled down", panel("T'Lir rolls", 1, body(1, 1), foot(["Cancel"], "Roll"), gap=12, summary=summary(3, 3, " (Darkness +1)"))),
 "D3-roll-where.dc.html": ("D3 Roll: where the dice are", panel("T'Lir rolls", 2, WHERE, foot(["Back"], "Count the dice"))),
 "D4-roll-result.dc.html": ("D4 Roll: result", panel("T'Lir rolls", 3, RESULT, foot(["Roll again"], "Done: save 1 Momentum"))),
}
R = roster(("", "background:#1A1F33", '<span class="k-mark k-mark-acting" style="--mark:var(--frame)">ROLLING</span>'))
for f, (title, inner) in D.items():
    open(OUT + f, "w").write(HEAD.format(title=title) + board(R, center=False) + inner + TAIL)
    print(f)
