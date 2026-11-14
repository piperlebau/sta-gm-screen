#!/bin/sh
# Rebuilds the per-page text that tools/overlap.py needs, from the owner's uploaded PDFs. Run only when auditing wording.
set -e
U=/mnt/user-data/uploads; mkdir -p /tmp/sta && cd /tmp/sta
pdftotext -layout "$U/771616704-STA2e-Core-Rulebook-DIGITAL-v1-0-1.pdf" core.txt
pdftotext -layout "$U/990143154-STA-2e-Species-Sourcebook-Digital-v1-0-2.pdf" sp.txt
python3 -I -c "
for src, pre in (('core.txt','p'),('sp.txt','sp')):
    for i, t in enumerate(open(src).read().split('\f'), 1): open(f'{pre}{i:03d}.txt','w').write(t)"
echo "Book text ready in /tmp/sta (not to be shipped)."
