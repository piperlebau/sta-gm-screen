"""Row V (2027-01-02): the GM screen's new look. Each pair is a pick: a = what Piper picked in December, put back in the new look; b = how the new look had it.
The pictures are of the real page on branch gm-look; they are uploaded to the canvas, not kept here. Run from this folder, then publish the V pages and canvas.json with mode "patch"."""
import json
U = {"V1a": "530e181de8c04a976eb95594bd08f83a", "V1b": "bb41d448776906947743ada46854ac32", "V2a": "9e1ed1de31464c67d68647365066b4a8", "V2b": "bbc54ba9aa65396b8a2bce3d850da02f", "V3a": "07808a7c4a46255602eba1914bae40ec", "V3b": "9e4b28789247f8c9603fc766009392e4", "V4a": "f25aecd4529e295ec4d647d161d9e91b", "V4b": "b5d5385e88dd78f67dc7e38aa3ae15b4", "V5a": "852741951d7c98d225999579e6d5d98e", "V5b": "ab9e560b51c0001299e51600e513c0ea", "V6a": "8b83fa8f9d2ed2ece605cb63210f18b2", "V6b": "65c1997880307683c0ac98b9b1040fe9", "V7a": "c17375507c529c126524c90c207bd903", "V7b": "7ead55c4029748e8ee33c03c3e826e87", "V8a": "92694988d9ccb23eec7e0db7a90817f0", "V8b": "37fc43ae16e27381e465cd6368567535"}
P = [("topics", "thin bar", "topic buttons", "Rules: finding a topic", "a: one thin bar under the columns. Point at a part, or press it, and the topic's name shows.\nb: a row of buttons above the columns. Long sections take up to four rows.\n\nYour December pick: a. My pick: a."),
    ("notes", "lined up", "wrapped", "Notes: long lines", "a: every letter is the same width, and long lines run off the side. Tables line up.\nb: lines wrap. Tables fall apart.\n\nYour December pick: a. My pick: both. Notes with a table act like a, all other notes act like b."),
    ("scene", "in sight", "last roll only", "Scene: what stays in sight", "a: the last roll, the rolls before it, the Directives, and any track that is running. When a phone sends something, it takes the room of the rolls and the Directives.\nb: only the last roll. The track is also at the top in both.\n\nYour December pick: a. My pick: a."),
    ("attack", "their own colors", "all purple", "Action buttons: their colors", "a: Roll is blue, Attack is red, Request is yellow.\nb: all of them are purple.\n\nDecember: a. You picked the red Attack on its own. My pick: a."),
    ("name", "small card", "whole card", "A name tapped while you read the rules", "a: a small card beside the name, with every button in one row. More opens the whole card.\nb: the whole card at the right. The rules shrink to make room.\n\nYour December pick: a. My pick: a."),
    ("target", "row of targets", "names at the sides", "Attack: choosing the target", "a: a row of targets in the window. You scroll to reach the rest.\nb: tap a name at the side. An orange ring shows the target, and the window is shorter.\n\nYour December pick: a. My pick: b."),
    ("talents", "on the card", "behind More", "Talents and special rules", "a: their names are on the card. Tap a name to read it beside the card, as the picture shows.\nb: tap More to see them.\n\nDecember: a. My pick: a."),
    ("bars", "bars", "numbers only", "Stress and Shields", "a: a number and a bar, in the lists and on the card.\nb: a number.\n\nDecember: a. My pick: a.")]
C = json.load(open("project/canvas.json")); top = 25260
C["notes"]["rowV"] = {"kind": "title1", "maxW": 4200, "text": "V: the GM screen's new look (01-02). Eight picks: a or b?", "x": 0, "y": 24960}
for n, (slug, a, b, title, say) in enumerate(P, 1):
    y = top + (n - 1) * 800
    for k, name, x in (("a", a, 0), ("b", b, 1360)):
        key = "V%d%s" % (n, k); f = "%s-%s.dc.html" % (key, slug)
        open("project/" + f, "w").write('''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>%s</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{margin:0}
</style>
</helmet>
<div style="width: 1280px; height: 670px; background: #000"><img src="/_blob/%s" alt="%s: %s" style="display: block; width: 1280px; height: 670px"></div>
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
''' % (title, U[key], title, name))
        C["boards"][f] = {"h": 670, "title": "%s %s: %s" % (key, title, name), "w": 1280, "x": x, "y": y}
        if f not in C["order"]: C["order"].append(f)
    C["notes"]["cueV%d" % n] = {"fill": "purple", "size": "m", "w": 460, "x": 2720, "y": y, "text": "%d. %s\n\n%s" % (n, title, say)}
json.dump(C, open("project/canvas.json", "w"), indent=1, ensure_ascii=False)
