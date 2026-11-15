// Unit check for join-address ranking: node tools/ip_test.js
const {rankAddrs} = require("../local/server.js");
const win = {"vEthernet (WSL)": [{family: "IPv4", address: "172.29.112.1", internal: false}], "Wi-Fi": [{family: "IPv4", address: "192.168.1.47", internal: false}],
  "VirtualBox Host-Only Network": [{family: "IPv4", address: "192.168.56.1", internal: false}], "Loopback Pseudo-Interface 1": [{family: "IPv4", address: "127.0.0.1", internal: true}],
  "Ethernet 2": [{family: "IPv4", address: "169.254.10.4", internal: false}]};
let bad = 0; const eq = (name, got, want) => { const ok = got === want; console.log((ok ? "ok   " : "FAIL ") + name + (ok ? "" : " got " + got)); if(!ok) bad++; };
eq("Wi-Fi beats virtual and loopback adapters", rankAddrs(win)[0], "192.168.1.47");
eq("no loopback or link-local offered", rankAddrs(win).some(a => /^127\.|^169\.254\./.test(a)), false);
eq("default-route address wins", rankAddrs(win, "192.168.56.1")[0], "192.168.56.1");
eq("address a player reached wins", rankAddrs(win, "192.168.1.47", "172.29.112.1")[0], "172.29.112.1");
eq("joinAddress in config wins", rankAddrs(win, "192.168.1.47", "", "10.0.0.9")[0], "10.0.0.9");
console.log(bad ? "IP FAILED" : "IP OK"); process.exit(bad ? 1 : 0);
