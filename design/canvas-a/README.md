# Mockup canvas "option a" (artifact 4ba9d820-8b8f-423d-bcfe-7f8a89ba2171)

The canvas's pages are `project/*.dc.html`. Each `genN.py` writes one batch of rows (gen17.py is row Q, the social
request mode). Later generators import shared pieces from earlier ones, so run them from this folder:
`python3 gen17.py`. Then publish the changed pages to the canvas with publish_files, mode "patch".
`shot.py` screenshots pages to /tmp/rowQ/ (edit the list of names in it).
