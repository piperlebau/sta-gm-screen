## 2026-12-26 Layout audit

- New check, tools/layout_audit.py, in the quick tests: it reads the PDFs by each word's position, pairs every label
  with the number printed beside it, ties each stat block to the heading above it, and compares the app's numbers.
  It catches a changed number and a whole stat block swapped with another on the same page.
- Run over every NPC stat block (29), NPC ship (14), spaceframe (32), mission profile (15) and species' attributes (74):
  all match the printed pages. The 30 gear costs were checked against the page images: all match.
