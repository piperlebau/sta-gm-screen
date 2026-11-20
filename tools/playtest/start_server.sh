#!/bin/bash
# Usage: start_server.sh NAME PORT
# Starts a private copy of the STA table server for one playtester. Prints the GM and player addresses.
set -e
NAME=$1; PORT=$2
D=/tmp/pt/$NAME/srv
rm -rf "$D"; mkdir -p "$D"
cp -r /home/claude/gm-screen/local/server.js /home/claude/gm-screen/local/config.json /home/claude/gm-screen/local/public "$D"/
rm -f "$D/campaign.json"
cd "$D"
PORT=$PORT nohup node server.js > "$D/server.log" 2>&1 < /dev/null &
echo $! > "$D/pid"
sleep 1
IP=$(hostname -I | awk '{print $1}')
echo "GM screen (open from 127.0.0.1 = this computer):  http://127.0.0.1:$PORT/"
echo "Player phone (open from the LAN address):         http://$IP:$PORT/"
echo "Character builder:                                 http://$IP:$PORT/builder.html"
echo "Stop with: kill $(cat $D/pid)"
