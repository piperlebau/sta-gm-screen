# Row U (12-28): the cast tracker (docs/plan/cast-tracker.md). Her decisions: players browse the supporting cast and ask
# to play one, the GM approves; the dead leave the players' list; Recurring NPCs are the GM's alone, kept by a tap, with
# missions, how they feel about the crew, where things stand and private notes. Book: Core pp. 144 and 146: a player picks
# a character at the start of a scene; introducing one uses Crew Support for the adventure; one introduced in an earlier
# adventure gets an improvement, which the player introducing them chooses, each kind with its own limit.
from gen import ab, OUT, SKY
from gen3 import HEAD, TAIL
from gen5 import quiet, main
from gen8 import LCSS, sec3, pill4
from gen9 import trekboard, crew, chip, XCSS, PH, PT, GOLD, LIL, RED, RDO
from gen17 import panel, RULES, SMALL, phone_head, ppick, phone_bar

LBL = lambda t: f'<p class="lbl" style="margin:6px 0 0">{t}</p>'
OFF = lambda s: s.replace("background:#3B3460;color:var(--ink)", "background:#1E2A44;color:var(--ink-muted)")
BODY = lambda inner: ab(12, 146, 366, 610, "display:flex;flex-direction:column;gap:8px", inner)
HINT = lambda t: f'<p style="margin:4px 0 0;{SMALL}">{t}</p>'
P = lambda t: f'<p style="margin:0;font-size:16px;line-height:22px">{t}</p>'
HEADER = lambda title: phone_head("SOREL", "ENSIGN", "SCIENCE", title)

# U1: who the player can pick. In play already is free; the rest use Crew Support, and say so when it isn't 1.
U1 = (HEADER("SUPPORTING CAST")
      + BODY(LBL("Already on this mission: free")
             + ppick("Ens. Raman", "Human engineer. Engineering 4, Conn 3")
             + OFF(ppick("Lt. Adeyo", "Okafor's player has them this scene"))
             + LBL("Can join: 2 Crew Support left")
             + ppick("Nurse Tolan", "Bajoran nurse. Medicine 4, Science 3", True)
             + ppick("Crewman Vesh", "Andorian security. Security 4, Conn 3")
             + ppick("Chief Ibarra", "Human transporter chief. Uses 2 Crew Support")
             + HINT("Pick someone who could be in the scene that is starting. Your GM says yes first."))
      + phone_bar("Back", "See Tolan's sheet"))

# U2: the same list when no Crew Support is left: the reason stands where the count was.
U2 = (HEADER("SUPPORTING CAST")
      + BODY(LBL("Already on this mission: free")
             + ppick("Ens. Raman", "Human engineer. Engineering 4, Conn 3", True)
             + ppick("Lt. Adeyo", "Human pilot. Conn 4, Security 3")
             + ppick("Nurse Tolan", "Bajoran nurse. Medicine 4, Science 3")
             + LBL("Can't join: no Crew Support left")
             + OFF(ppick("Crewman Vesh", "Andorian security. Security 4, Conn 3"))
             + OFF(ppick("Chief Ibarra", "Human transporter chief. Engineering 4")))
      + phone_bar("Back", "See Raman's sheet"))

# U3: the sheet, short, then the ask.
def stat(n, v): return (f'<span style="display:flex;justify-content:space-between;align-items:baseline;background:#3B3460;border-radius:0 14px 14px 0;padding:3px 12px 3px 10px">'
                        f'<span class="t" style="font-size:15px;letter-spacing:.04em">{n}</span><b class="t" style="font-size:20px;color:var(--number)">{v}</b></span>')
GRID = lambda pairs: '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px 8px">' + "".join(stat(*p) for p in pairs) + "</div>"
U3 = (HEADER("NURSE TOLAN")
      + BODY(P("Bajoran nurse, sickbay. Last seen in <b>The Long Quiet</b>.")
             + LBL("Attributes") + GRID([("CONTROL", 10), ("INSIGHT", 10), ("DARING", 8), ("PRESENCE", 9), ("FITNESS", 7), ("REASON", 9)])
             + LBL("Departments") + GRID([("COMMAND", 1), ("SECURITY", 1), ("CONN", 2), ("MEDICINE", 4), ("ENGINEERING", 2), ("SCIENCE", 3)])
             + LBL("Focuses") + P("Emergency Medicine, Triage, Bajoran Faith")
             + LBL("If your GM says yes") + P("Uses 1 Crew Support (2 left). You play Tolan this scene, and choose one improvement because they are back."))
      + phone_bar("Back", "Ask to play Tolan"))

# U4: approved, and a return: the player chooses the improvement (p. 146), each kind up to its limit.
U4 = (HEADER("NURSE TOLAN IS BACK")
      + BODY(P("Your GM said yes. Choose one improvement for Tolan.")
             + ppick("A value", "0 of 4. The first one also gives them Stress")
             + ppick("Attribute +1", "Once", True)
             + ppick("Department +1", "Once")
             + ppick("A focus", "0 of 3")
             + ppick("A talent", "0 of 4. They must meet its requirement")
             + HINT("Next: which attribute?"))
      + phone_bar("Later", "Choose attribute +1"))

# The GM's screen: the start of a scene in sickbay, out of combat. Sorel is in engineering, so Sorel isn't listed.
SCENE = [crew("LT. T'LIR", 2, LIL, chip("HERE", SKY)), ("LT. ADEYO", "Played by Okafor's player", LIL, chip("HERE", SKY)),
         ("DR. OSSA KEEL", "Notable, Trill researcher", LIL, chip("ALLY", SKY))]
def BOARD(view="SCENE", rows=SCENE):
    return trekboard(rows, mom=3, threat=7, alert=False, view=view).replace("STAND DOWN", "BATTLE STATIONS").replace("ROUND 2", "SICKBAY")

U5 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + RDO("Asked for", "Nurse Tolan", "Ens. Sorel's player wants to play Tolan in this scene.")
      + RDO("Ens. Sorel", "In engineering", "Not in this scene, so their player is free.")
      + RDO("Improvement", "Theirs to pick", "Tolan was in an earlier mission. The phone asks the player next.")
      + '</div>')
U5SUM = ('<div class="h4"><div class="ro"><span class="k">Crew support</span><span class="n" style="font-size:22px">2 → 1</span>'
         '<span class="txt">Tolan joins the scene, and their sheet opens on the player\'s phone.</span></div></div>')

# U6 and U7: the two lists, side by side with one record open. The GM's supporting cast keeps the dead.
def row(name, what, on=False, dead=False):
    bg, fg = ("var(--pick)", "#000") if on else (("#1E2A44", "var(--ink-muted)") if dead else ("#3B3460", "var(--ink)"))
    return (f'<span style="display:flex;flex-direction:column;justify-content:center;align-items:flex-end;min-height:43px;padding:1px 16px;border-radius:0 24px 24px 0;background:{bg};color:{fg}">'
            f'<b class="t" style="font-size:18px;line-height:21px;letter-spacing:.04em;white-space:nowrap">{name}</b><small style="font-size:13px;line-height:16px">{what}</small></span>')
def note(cap, val):
    return (f'<div><p class="lbl" style="margin:0 0 3px">{cap}</p><div style="background:#0F1626;border:2px solid #3B3460;border-radius:0 16px 16px 0;padding:7px 14px;font-size:16px;line-height:21px">{val}</div></div>')
def text(cap, val): return f'<div><p class="lbl" style="margin:0 0 2px">{cap}</p>{P(val)}</div>'
COLS = lambda left, right: ('<div style="display:grid;grid-template-columns:256px 1fr;gap:20px;align-items:start">'
                            f'<div style="display:flex;flex-direction:column;gap:4px">{left}</div><div style="display:flex;flex-direction:column;gap:10px">{right}</div></div>')
CAP = lambda t: f'<p class="lbl" style="margin:3px 0 0">{t}</p>'
U6 = COLS(CAP("On this mission") + row("ENS. RAMAN", "Human engineer") + row("LT. ADEYO", "Human pilot")
          + CAP("Can join") + row("NURSE TOLAN", "Bajoran nurse", True) + row("CREWMAN VESH", "Andorian security") + row("CHIEF IBARRA", "Uses 2 Crew Support")
          + CAP("Died: only you see them") + row("ENS. DORRIN", "In Ashes of Narendra", dead=True),
          text("Missions", "First Light, The Long Quiet")
          + text("Improvements so far", "None. They get one when they join this mission.")
          + text("Best at", "Medicine 4, Science 3. Emergency Medicine, Triage, Bajoran Faith.")
          + note("Your notes", "Lost a brother in the Occupation."))
U6SUM = ('<div class="h4"><div class="ro"><span class="k">Crew support</span><span class="n" style="font-size:22px">2 left</span>'
         '<span class="txt">Players see this list on their phones, without your notes or the dead.</span></div></div>')
U7 = COLS(row("CAPTAIN VREL", "Klingon, 3 missions", True) + row("DR. OSSA KEEL", "Trill, 2 missions") + row("QUARTERMASTER ILM", "Ferengi, 1 mission") + row("ADMIRAL TREVANE", "Human, 4 missions"),
          text("Missions", "First Light, The Long Quiet, Ashes of Narendra")
          + note("How they feel about the crew", "Respects Okafor. Thinks T'Lir lied to him.")
          + note("Where things stand", "Alive. Owes the crew one favor.")
          + note("Private notes", "Wants the codes for his brother, not the Empire."))
U7SUM = f'<p style="margin:0;{SMALL}">Only you see this list. The app fills in the missions; you write the rest.</p>'

# U8: keeping an NPC, from their card in a scene.
U8ROWS = SCENE[:1] + [("QUARTERMASTER ILM", "Notable, Ferengi trader", RED, chip("OPEN", RED, True))]
U8 = ('<div class="h4" style="display:flex;flex-direction:column;gap:10px">'
      + RDO("Personal threat", "3 of 3", "Notable NPC. Ferengi.")
      + RDO("Value", "Unused", "Everything has a buyer.")
      + sec3("Actions", [pill4("Roll"), pill4("Attack"), pill4("Take a hit"), pill4("Request")])
      + sec3("Later", [pill4("Keep", "Adds Ilm to Recurring NPCs", True)])
      + '</div>')
U8SUM = f'<p style="margin:0;{SMALL}">After you tap Keep, it reads Kept. Tap it again to take Ilm off the list.</p>'

F = {
 "U1-cast-phone.dc.html": ("U1 The phone: who can I play?", U1, PH, PT),
 "U2-cast-phone-full.dc.html": ("U2 The same list with no Crew Support left", U2, PH, PT),
 "U3-cast-sheet-phone.dc.html": ("U3 Their sheet, then ask to play them", U3, PH, PT),
 "U4-cast-improve-phone.dc.html": ("U4 Approved: the player picks an improvement", U4, PH, PT),
 "U5-cast-incoming.dc.html": ("U5 You say yes or no", BOARD() + panel("Play Nurse Tolan?", U5, quiet("Decline") + main("Approve: 1 Crew Support"), U5SUM + RULES("pp. 144, 146")), HEAD, TAIL),
 "U6-cast-gm.dc.html": ("U6 Your view of the supporting cast", BOARD("NPCS") + panel("Supporting cast", U6, quiet("Close") + quiet("Open sheet") + main("Bring Tolan in: 1 Crew Support"), U6SUM), HEAD, TAIL),
 "U7-recurring-npcs.dc.html": ("U7 Recurring NPCs, only on your screen", BOARD("NPCS") + panel("Recurring NPCs", U7, quiet("Close") + quiet("Take off the list") + main("Put Vrel in this scene"), U7SUM), HEAD, TAIL),
 "U8-keep-npc.dc.html": ("U8 Keeping an NPC, from their card", BOARD(rows=U8ROWS) + panel("Quartermaster Ilm", U8, main("Close"), U8SUM), HEAD, TAIL),
}
if __name__ == "__main__":
    for f, (title, inner, hd, tl) in F.items():
        open(OUT + f, "w").write(hd.format(title=title).replace("</head>", LCSS + XCSS + "</head>") + inner + tl)
        print("wrote", f)
