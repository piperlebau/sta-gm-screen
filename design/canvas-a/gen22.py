"""Row V (2027-01-02): the GM screen's new look. Each pair is a pick: a = what Piper picked in December, put back in the new look; b = how the new look had it.
The pictures are of the real page on branch gm-look; they are uploaded to the canvas, not kept here. Run from this folder, then publish the V pages and canvas.json with mode "patch"."""
import json
U = dict(V1a="80251b46d536624b4964034d8bbf7de0", V1b="91fa97078277626a0b2b1fa85aa02518", V2a="cd532f306d79af2a6faa1fd865def569", V2b="88d8c95f094b9d2c73300f5216eb9109", V3a="2ff4990ad8be745943dea6f170b0e4be", V3b="e99b6f3f7c4ce5944901c2ab9fac1920",
    V4a="ef6849990b29bc2c8e690522247e4517", V4b="7679c17cac282866d320e6dd78053177", V5a="1b4e291d623278b07c5165147813a807", V5b="1ca2bb9982f55b3ae7a6e511a90f429b", V6a="ec6ad3aae47b1c18cac3f2ea88ddb9b0", V6b="09ab4990aaf6e1b7345409dd5a871aa0")
P = [("topics", "thin bar", "topic buttons", "Rules: finding a topic", "a: one thin bar under the columns. Point at a part, or press it, and the topic's name shows.\nb: a row of buttons above the columns. Long sections take up to four rows.\n\nYour December pick: a. My pick: a."),
    ("notes", "lined up", "wrapped", "Notes: long lines", "a: every letter is the same width, and long lines run off the side. Tables line up.\nb: lines wrap. Tables fall apart.\n\nYour December pick: a. My pick: both. Notes with a table act like a, all other notes act like b."),
    ("scene", "in sight", "last roll only", "Scene: what stays in sight", "a: the last roll, the rolls before it, the Directives, and any track that is running. When a phone sends something, it takes the room of the rolls and the Directives.\nb: only the last roll. The track is also at the top in both.\n\nYour December pick: a. My pick: a."),
    ("attack", "red", "purple", "Attack: its color", "a: red.\nb: purple, like the other actions.\n\nYour December pick: a. My pick: a."),
    ("name", "small card", "whole card", "A name tapped while you read the rules", "a: a small card beside the name, with every button in one row. More opens the whole card.\nb: the whole card at the right. The rules shrink to make room.\n\nYour December pick: a. My pick: a."),
    ("target", "row of targets", "names at the sides", "Attack: choosing the target", "a: a row of targets in the window. You scroll to reach the rest.\nb: tap a name at the side. An orange ring shows the target, and the window is shorter.\n\nYour December pick: a. My pick: b.")]
C = json.load(open("project/canvas.json")); top = 25260
C["notes"]["rowV"] = {"kind": "title1", "maxW": 4200, "text": "V: the GM screen's new look (01-02). Six picks: a or b?", "x": 0, "y": 24960}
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
