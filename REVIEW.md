# Review guide (for the model checking work done since the baseline)

The baseline is the git tag `baseline-nov13`. Everything after it was done by another model and needs checking.

## 1. See what changed
```
cd /home/claude/gm-screen        # or wherever the source zip was unpacked
git status && git log --oneline baseline-nov13..HEAD
git diff --stat baseline-nov13   # then read the full diff of each changed file
cat CHANGELOG.md
```
If there are uncommitted changes, review them the same way (`git diff baseline-nov13`).

## 2. Run the checks
```
python3 build.py data && python3 tools/smoke.py && python3 tools/privacy_test.py
```
All three must pass. If the smoke test was edited, diff it against the baseline first: a weakened test is a finding.

## 3. Check each changed area by hand
For every CHANGELOG entry, exercise the feature in a browser (Playwright, viewport 1504x1003 and 390x844) and look for:
- **Rule 1, no book text**: new data or copy must be own-words. Run `tools/prepare_books.sh` then `python3 -I tools/overlap.py` if data/*.json changed.
- **Rule 2, privacy**: anything added to `publicView()` in local/server.js or to the player prompt in `playerAnswer()` (src/ask.js). Players must not get notes, NPC details, other sheets, tracks, or pages above 314.
- **Rules accuracy**: any number or mechanic added or changed, checked against the Core Rulebook page (PDFs in /mnt/user-data/uploads if still attached; printed page + 4 = PDF page).
- **State**: new fields have defaults in `normalize()` (src/state.js); an old save still loads.
- **Design**: matches hybrid D; no emoji, no all-caps labels, touch targets 44px, works at phone width.
- **Claims**: does the changelog say something was tested that the code or tests do not support?

## 4. Report to the owner
Short list: what is fine, what was fixed (with the reason), what still cannot be verified. Then rebuild, re-run the checks, republish the artifact (slug in HANDOFF.md), and re-zip the local package.

## Known open items at the baseline
See "What is verified" in HANDOFF.md. Ask the owner first whether she has run it on her Z13 and what happened: that report outranks everything here.
