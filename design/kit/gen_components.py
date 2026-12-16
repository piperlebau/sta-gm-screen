# Writes components/<Comp>/README.md and preview.html for the STA GM Screen parts kit.
import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "components") + "/"

def doc(title, group, height, body):
    return (f'<!-- @dsCard group="{group}" height={height} -->\n<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>{title}, preview</title></head>\n'
            f'<body>\n{body}\n</body>\n</html>\n')

def tile(name, detail="", on=False):
    return f'<button type="button" class="k-tile" aria-pressed="{"true" if on else "false"}"><b>{name}</b>{f"<small>{detail}</small>" if detail else ""}</button>'

def numtile(name, detail, n, unit, on=False):
    return (f'<button type="button" class="k-tile k-has-num" aria-pressed="{"true" if on else "false"}"><span class="k-num">{n}<i>{unit}</i></span>'
            f'<b>{name}</b>{f"<small>{detail}</small>" if detail else ""}</button>')

C = {}

C["ActionPanel"] = ("Panels", 420, """# ActionPanel

The docked panel where every action happens: an attack, ship fire, a social request, a plain task. It covers the middle
of the board and leaves the rail, the top row (search, Momentum, Threat) and "In this scene" in view.

- Set the part of the game once on the panel: `k-part-combat`, `k-part-ship`, `k-part-social` or `k-part-task`. The rail,
  the title, the group labels and the two rules follow it.
- Title: who does what, in words ("T'Lir attacks", "Venture fires"), not the name of a form.
- Head: the title, then a StepTrail when the action has steps.
- Body: groups of choices (ChoiceTiles, Stepper), then one result or summary line.
- Foot: quiet buttons on the left, the one main button on the right, and at most one page reference ("Rules: p. 290").
- One panel at a time. Opening another action replaces it; nothing stacks.
- With Help off the panel shows controls and numbers only (DESIGN.md rule 5).
""", """<div class="k-pad">
<section class="k-panel k-part-combat" aria-label="T'Lir attacks" style="height:380px">
<div class="k-panel-rail"></div>
<div class="k-panel-head"><h2 class="k-panel-title">T'Lir attacks</h2>
<ol class="k-steps"><li class="k-step" aria-current="step"><span class="k-step-n">1</span>Choose</li><li class="k-step"><span class="k-step-n">2</span>Roll</li><li class="k-step"><span class="k-step-n">3</span>Result</li></ol></div>
<div class="k-panel-body">
<div><p class="k-group-label">Weapon</p><div class="k-choice">""" + tile("Unarmed strike", "Melee, Stun 2") + tile("Phaser type-2", "Ranged, Severity 3", True) + tile("D'k tahg dagger", "Melee, Deadly 2") + """</div></div>
<div><p class="k-group-label">Target</p><div class="k-choice">""" + tile("Klingon Warrior", "In cover", True) + tile("Second Klingon") + tile("Third Klingon") + """</div></div>
<p style="margin:0"><b style="font:500 22px/26px var(--font-display);color:var(--number)">Control + Security, target 13</b></p>
</div>
<div class="k-panel-foot"><button type="button" class="k-btn k-btn-quiet">Cancel</button><small>Rules: p. 290</small><button type="button" class="k-btn k-btn-main">Roll the attack</button></div>
</section>
</div>""")

C["StepTrail"] = ("Panels", 140, """# StepTrail

Shows where an action is: Choose, Roll, Result. Use it only when the steps are a real sequence the GM moves through;
never as decoration or for a single step.

- The current step has `aria-current="step"` and takes the part's colour.
- Steps are marks, not buttons: square corners (radius-tile), so they don't look tappable.
- Three steps is the usual length. More than four means the action should be split.
""", """<div class="k-pad k-col-of">
<div class="k-part-combat"><ol class="k-steps"><li class="k-step" aria-current="step"><span class="k-step-n">1</span>Choose</li><li class="k-step"><span class="k-step-n">2</span>Roll</li><li class="k-step"><span class="k-step-n">3</span>Result</li></ol></div>
<div class="k-part-ship"><ol class="k-steps"><li class="k-step"><span class="k-step-n">1</span>Choose</li><li class="k-step" aria-current="step"><span class="k-step-n">2</span>Roll</li><li class="k-step"><span class="k-step-n">3</span>Result</li></ol></div>
</div>""")

C["ChoiceTiles"] = ("Choices", 420, """# ChoiceTiles

Pick one (or several) from six options or fewer: a weapon, a target, the stun or kill setting, where a roll happens.
This replaces the dropdown for every short list. LCARS pills (the owner's pick, 12-11: mockups H4 and J1).

- Every option is a pill (`k-tile`) with its name in capitals at the bottom right. The pick is the bright lilac
  (`aria-pressed="true"`); the rest are the dimmer pill colour.
- An optional detail line in small under the name ("Ranged, Deadly only", "Out of 12").
- A number the choice carries (a weapon's severity, a target's Stress) sits in a block on the left: `k-has-num` on the
  tile, `<span class="k-num">4<i>Sev</i></span>` inside it.
- The group's label is a cap on the left of its row: `k-row` holding `k-cap` and `k-row-col`. A long label, or a
  narrow panel, uses a label bar above instead (`k-group-label`).
- One option only: no choice. Show it as a readout (`k-readout`: the value in `k-ro-key`, then a short `k-ro-txt`), as
  a Deadly-only weapon does.
- An on/off option is a pill too ("Opposed"): pressed means on.
- More than six options: use a SearchField with a short list under it, not more pills.
- Four or more pills with number blocks go two to a line, so long names fit.
- An option that can't apply right now isn't shown (rule 6).
""", """<div class="k-pad k-col-of k-part-combat">
<div class="k-row"><p class="k-cap">Weapon</p><div class="k-row-col"><div class="k-choice" style="--cols:2">""" + numtile("Phaser type-2", "Ranged, stun or kill", "4", "Sev", True) + numtile("Disruptor pistol", "Ranged, Deadly only", "4", "Sev") + """</div></div></div>
<div class="k-row"><p class="k-cap">Setting</p><div class="k-row-col"><div class="k-choice" style="--cols:2">""" + tile("Set to stun", "Defeated, not hurt", True) + tile("Set to kill", "+1 Threat") + """</div></div></div>
<div class="k-row"><p class="k-cap">Injury</p><div class="k-row-col"><p class="k-readout"><span class="k-ro-key">Deadly</span><span class="k-ro-txt">In place of Setting when the disruptor is picked: it only kills.</span></p></div></div>
</div>""")

C["Stepper"] = ("Choices", 120, """# Stepper

A number the GM nudges: Difficulty, dice bought, Threat to spend, Severity. Two 44px buttons around the value.

- The value is a count, in number colour.
- Use a real minus sign (−), never a hyphen.
- The name sits to the left, in the part's colour.
- Hide the minus at the lowest allowed value and the plus at the highest, rather than greying them out.
""", """<div class="k-pad k-row-of k-part-task">
<div class="k-stepper"><span class="k-stepper-name">Difficulty</span><button type="button" aria-label="One less">−</button><output>2</output><button type="button" aria-label="One more">+</button></div>
<div class="k-stepper"><span class="k-stepper-name">Dice bought</span><button type="button" aria-label="One less">−</button><output>1</output><button type="button" aria-label="One more">+</button></div>
</div>""")

C["Button"] = ("Actions", 120, """# Button

Three kinds, and they don't mix up:

- **Main** (`k-btn k-btn-main`): the one thing the panel is for. At most one per panel or card (rule 3), on the right,
  with an LCARS end cap. Named for what it does: "Roll the attack", "Apply: Klingon Warrior defeated", never "OK".
  The log uses the same words afterwards.
- **Quiet** (`k-btn k-btn-quiet`): Cancel, Back, and other choices that aren't the point. A pill on band.
- **Link** (`k-link`): a rare option that would otherwise take a row ("Someone else", "Pick a defence focus"). Underlined
  text in action colour, still 44px tall to tap.

Pills are only ever buttons (rule 2).
""", """<div class="k-pad k-row-of">
<button type="button" class="k-btn k-btn-quiet">Cancel</button>
<button type="button" class="k-link">Someone else</button>
<button type="button" class="k-btn k-btn-main">Roll the attack</button>
</div>""")

C["StatusMark"] = ("Status", 110, """# StatusMark

One or two words of state on a row: whose turn (Ready, Acted), what's happening in the open panel (Acting, Target,
Rolling on phone, Goes down). Not a button, so it has square corners and an outline, never a pill.

- `k-mark-quiet` for turn words (Ready, Acted).
- Panel states take the part's colour; "Rolling on phone" takes action colour, since the GM can tap Roll here to take
  it over in the panel.
- Words, not icons or colours alone (rule 10).
""", """<div class="k-pad k-row-of">
<span class="k-mark k-mark-quiet">READY</span><span class="k-mark k-mark-quiet">ACTED</span>
<span class="k-mark k-mark-acting">ACTING</span><span class="k-mark k-mark-target">TARGET</span>
<span class="k-mark k-mark-phone">ROLLING ON PHONE</span><span class="k-mark k-mark-down">GOES DOWN</span>
</div>""")

C["SceneRow"] = ("Board", 260, """# SceneRow

One character in "In this scene", always on the right of the board. Name, one line of state, and a StatusMark.

- Crew names in ink, GM-side names in side-gm.
- The subtitle is a number line: "Stress 2 of 9", "Shields 14 of 18", or what defeats a Minor NPC.
- The character acting now gets the raised fill (`data-now`); one that has acted is dimmed (`data-done`).
- No coloured left edge (rule 1): side and state show in the name's colour and the mark.
""", """<div class="k-pad" style="max-width:300px">
<ul class="k-scene-list">
<li class="k-scene-row" data-now><div><div class="k-scene-name">T'Lir</div><div class="k-scene-sub">Stress 0 of 9</div></div><span class="k-mark k-mark-acting">ACTING</span></li>
<li class="k-scene-row" data-done><div><div class="k-scene-name">Okafor</div><div class="k-scene-sub">Stress 2 of 9</div></div><span class="k-mark k-mark-quiet">ACTED</span></li>
<li class="k-scene-row" data-side="gm"><div><div class="k-scene-name">Klingon Warrior</div><div class="k-scene-sub">Minor: any Injury defeats it</div></div><span class="k-mark k-mark-target">TARGET</span></li>
<li class="k-scene-row" data-side="gm"><div><div class="k-scene-name">Second Klingon</div><div class="k-scene-sub">Minor</div></div><span class="k-mark k-mark-quiet">READY</span></li>
</ul>
</div>""")

C["StatBar"] = ("Status", 110, """# StatBar

A pool with a maximum: Stress, Shields. The words carry the number ("Stress 6 of 9"); the bar is a glance.

- Fill in action colour; at a quarter or less left (`data-low`), alert colour.
- Never the bar alone: the words are always there (rule 9).
""", """<div class="k-pad k-col-of" style="max-width:320px">
<div class="k-stat"><span class="k-stat-text">Stress 2 of 9</span><div class="k-stat-track"><div class="k-stat-fill" style="--fill:78%"></div></div></div>
<div class="k-stat" data-low><span class="k-stat-text">Shields 3 of 18</span><div class="k-stat-track"><div class="k-stat-fill" style="--fill:17%"></div></div></div>
</div>""")

C["Dice"] = ("Rolls", 110, """# Dice

The d20s of a roll, then the outcome in words.

- A success is filled in action colour, a complication in die-complication, a failure on band.
- Each face shows its number. A 1 is two successes: say so in the outcome line, not with a special colour.
- The outcome line follows: "3 successes against Difficulty 2: **a hit, and 1 Momentum**".
""", """<div class="k-pad">
<div class="k-dice"><span class="k-die" data-result="success">1</span><span class="k-die" data-result="success">9</span><span class="k-die">17</span><span class="k-die" data-result="complication">20</span>
<span class="k-dice-sum">3 successes against Difficulty 2: <b>a hit, 1 Momentum, 1 complication</b></span></div>
</div>""")

C["FrameBar"] = ("Board", 100, """# FrameBar

A section's name, inside the LCARS frame: an end cap, the name, then a bar that can carry one short value on its right
("ROUND 2"). This is where labels live (rule 2); capitals are fine here and nowhere else.

- Default colour is frame; set `--bar` for a section that has its own (notes, tracks, rolls).
""", """<div class="k-pad k-col-of" style="max-width:420px">
<div class="k-framebar"><span class="k-framebar-name">IN THIS SCENE</span><span class="k-framebar-fill">ROUND 2</span></div>
<div class="k-framebar" style="--bar:var(--action)"><span class="k-framebar-name">ROLLS</span><span class="k-framebar-fill"></span></div>
</div>""")

C["Pool"] = ("Board", 100, """# Pool

Momentum (pips, out of 6) and Threat (a number) in the top row. Each pool is a button that opens its spends, which is
why it may be a pill.

- Momentum: six pips, full ones filled in action colour.
- Threat: the count in number colour.
- Changes show as numbers in the log ("Momentum 3 to 2"), not as animation.
""", """<div class="k-pad k-row-of">
<button type="button" class="k-pool" style="border:0;color:var(--ink)">Momentum <span class="k-pips"><i class="k-pip" data-full></i><i class="k-pip" data-full></i><i class="k-pip"></i><i class="k-pip"></i><i class="k-pip"></i><i class="k-pip"></i></span></button>
<button type="button" class="k-pool" style="border:0;color:var(--ink)">Threat <span class="k-pool-count">6</span></button>
</div>""")

C["SearchField"] = ("Board", 90, """# SearchField

Finding a rule, and picking from a long list (species, NPCs, weapons, talents): anything with more than six options.

- An outlined pill in action colour; the placeholder says what it finds ("Search the rules").
- Results show as a short list of tiles under it, best match first.
""", """<div class="k-pad"><label class="k-search"><input type="search" placeholder="Search the rules" aria-label="Search the rules"></label></div>""")

C["AlertLine"] = ("Status", 90, """# AlertLine

The one warning style (rule 1): something costs or hurts. Always with the number: "Threat 6 to 4", "Dying: 1 more Injury
defeats Sorel". Everything else is plain text.
""", """<div class="k-pad"><p class="k-alert">Sorel is Dying: one more Injury defeats them.</p></div>""")

for name, (group, h, readme, body) in C.items():
    d = ROOT + name
    os.makedirs(d, exist_ok=True)
    open(d + "/README.md", "w").write(readme)
    open(d + "/preview.html", "w").write(doc(name, group, h, body))
print(len(C), "components")
