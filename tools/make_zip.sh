#!/bin/sh
# The local server zip, one top folder (sta-gm-screen/), no campaign file. Usage: sh tools/make_zip.sh [out.zip]
set -e
cd "$(dirname "$0")/.."
OUT="${1:-/home/claude/out/sta-gm-screen-local.zip}"
T=$(mktemp -d)
mkdir "$T/sta-gm-screen"
cp local/server.js local/start.bat local/README.txt local/config.json local/OFL-*.txt "$T/sta-gm-screen/"
cp -r local/public "$T/sta-gm-screen/public"
find "$T/sta-gm-screen" -name campaign.json -delete
rm -f "$OUT"
(cd "$T" && zip -qr "$OUT" sta-gm-screen)
rm -rf "$T"
unzip -l "$OUT" | tail -1
