# Mockup canvas "option a" (artifact 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171)

The canvas's pages are `project/*.dc.html`. Each `genN.py` writes one batch of rows (gen17.py is row Q, the social
request mode; gen18.py is row R, gear; gen19.py is row S, NPC squads; gen20.py is row T, ship lists; gen21.py is row U, the cast tracker; gen22.py is row V, the new look's eight picks: pictures of the real page, uploaded to the canvas). A comment in the kit's CSS broke the button styles on
the rows made before 12-28 (fixed in gen3.py): importing a generator rewrites some old pages, so run `git checkout project`
on those unless you mean to refresh them. Later generators import shared pieces from earlier ones, so run them from this folder:
`python3 gen17.py`. Then publish the changed pages to the canvas with publish_files, mode "patch".
`shot.py` screenshots pages to /tmp/rowQ/ (edit the list of names in it).

The generators read the parts kit from this repo (design/kit). Re-running any of them refreshes its pages to the current kit.
