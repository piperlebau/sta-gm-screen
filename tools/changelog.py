#!/usr/bin/env python3
"""Join the change notes in changes/ into CHANGELOG.md, newest first, then remove them.

Each change adds its own file, changes/<date>-<topic>.md, starting with its "## <date> <title>" heading, instead of
editing the top of CHANGELOG.md, so parallel work doesn't collide there (12-25). Run before publishing a batch:
    python3 tools/changelog.py          (or --check to list what's waiting)
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
notes = sorted((n for n in (ROOT / "changes").glob("*.md") if n.name != "README.md"), reverse=True)
if "--check" in sys.argv:
    print("\n".join(n.name for n in notes) or "no change notes waiting")
    sys.exit(0)
if not notes:
    print("no change notes waiting"); sys.exit(0)
for n in notes:
    if not n.read_text().lstrip().startswith("## "): sys.exit(n.name + ": a change note starts with its '## <date> <title>' heading")
log = (ROOT / "CHANGELOG.md").read_text()
i = log.index("\n## ") if "\n## " in log else len(log)
block = "".join("\n" + n.read_text().strip() + "\n" for n in notes)
(ROOT / "CHANGELOG.md").write_text(log[:i] + block + log[i:])
for n in notes: n.unlink()
print("joined", len(notes), "change notes into CHANGELOG.md")
