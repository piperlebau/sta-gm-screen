#!/bin/sh
# One command for a new session, after cloning this repo and sta-books (HANDOFF section 2). Rebuilds everything the
# checks need in /tmp (never shipped): the book text for the copy check, the per-page text for the page and quote
# checks, and the lookup table in docs/lookup (pages only). Then runs the books suite. About a minute.
set -e
cd "$(dirname "$0")/.."
sh tools/prepare_books.sh
python3 -I tools/lookup/prepare_pages.py
python3 -I tools/lookup/build_index.py
python3 tools/run.py books
