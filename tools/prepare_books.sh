#!/bin/sh
# Rebuilds the per-page text that tools/overlap.py needs, from the owner's uploaded PDFs. Run only when auditing wording.
set -e
# The PDFs come from the chat's uploads or the owner's private books repo (/home/claude/sta-books).
book() { for d in /mnt/user-data/uploads /home/claude/sta-books; do [ -f "$d/$1" ] && { echo "$d/$1"; return; }; done; echo "Missing $1: upload it or clone sta-books" >&2; exit 1; }
CORE=$(book 771616704-STA2e-Core-Rulebook-DIGITAL-v1-0-1.pdf); SP=$(book 990143154-STA-2e-Species-Sourcebook-Digital-v1-0-2.pdf)
mkdir -p /tmp/sta && cd /tmp/sta
pdftotext -layout "$CORE" core.txt
pdftotext -layout "$SP" sp.txt
# Reading-order text for tools/copy_scan.py: both Core printings, the Species Sourcebook and the Quickstart.
mkdir -p raw
pdftotext -raw "$CORE" raw/core.txt
pdftotext -raw "$SP" raw/sp.txt
# and every other book, so the copy check covers all of them (2026-12-24: it used to skip the newer books)
for f in STA2e-Core-Rulebook-Updated-2025-03.pdf STA-2e-Quickstart-Guide-v1-1-1.pdf STA2e-23rd-Century-Campaign-Guide.pdf \
  STA2e-24th-Century-Campaign-Guide-v1-0-1.pdf STA2e-Allies-and-Adversaries.pdf STA2e-Game-Toolkit-Updated.pdf \
  STA2e-Technical-Manual.pdf STA2e-Game-Screen.pdf STA2e-Reference-Sheets.pdf; do pdftotext -raw "$(book $f)" "raw/$f.txt"; done
python3 -I -c "
for src, pre in (('core.txt','p'),('sp.txt','sp')):
    for i, t in enumerate(open(src).read().split('\f'), 1): open(f'{pre}{i:03d}.txt','w').write(t)"
echo "Book text ready in /tmp/sta (not to be shipped)."
