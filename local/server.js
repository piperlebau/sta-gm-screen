// STA 2e GM Screen: local table server. No dependencies; needs Node.js 18 or newer.
// The computer running this is the GM. Every other device on the network gets the player view.
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os");
const PORT = parseInt(process.env.PORT || "8080", 10);
const PUB = path.join(__dirname, "public"), SAVE = process.env.STA_SAVE || path.join(__dirname, "campaign.json"); // STA_SAVE: the tests' own file
let cfg = {}; try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "config.json"), "utf8")); } catch (e) { cfg = {}; }
const API_KEY = process.env.ANTHROPIC_API_KEY || cfg.anthropicApiKey || "", MODEL = process.env.CLAUDE_MODEL || cfg.claudeModel || "claude-sonnet-5-5";
// A model running on this computer (Ollama, LM Studio, llama.cpp). Used in preference to the API key when set.
const LLM_MODEL = process.env.LLM_MODEL || cfg.localModel || "", LLM_URL = (process.env.LLM_URL || cfg.localUrl || "http://127.0.0.1:11434").replace(/\/+$/, "");
const LLM_CTX = parseInt(process.env.LLM_CTX || cfg.localContext || "16384", 10);
// Claude Code on this computer, signed in with the GM's own Claude account. Runs once per question: claude -p
const USE_CLAUDE = /^(1|true|yes)$/i.test(String(process.env.USE_CLAUDE_CODE || cfg.useClaudeCode || "")), CLAUDE_CMD = process.env.CLAUDE_CMD || cfg.claudeCommand || "claude", CLAUDE_CLI_MODEL = cfg.claudeCodeModel || "";
function claudeCode(prompt) {
  return new Promise((resolve, reject) => {
    const cwd = path.join(os.tmpdir(), "sta-gm-screen-claude"); try { fs.mkdirSync(cwd, {recursive: true}); } catch (e) {}
    const args = ["-p", '"Follow the instructions given on standard input exactly. Reply with only the JSON object they ask for."'].concat(CLAUDE_CLI_MODEL ? ["--model", CLAUDE_CLI_MODEL] : []);
    let out = "", err = "", done = false;
    const child = require("child_process").spawn(CLAUDE_CMD, args, {cwd, shell: true, windowsHide: true});
    const timer = setTimeout(() => { if (!done) { done = true; try { child.kill(); } catch (e) {} reject(new Error("Claude Code took too long to answer")); } }, 180000);
    child.stdout.on("data", d => out += d); child.stderr.on("data", d => err += d);
    child.on("error", e => { if (!done) { done = true; clearTimeout(timer); reject(new Error("Claude Code could not be started: " + e.message)); } });
    child.on("close", code => { if (done) return; done = true; clearTimeout(timer); if (code !== 0 || !out.trim()) reject(new Error((err || out || "Claude Code exited with code " + code).trim().slice(0, 400))); else resolve(out.trim()); });
    child.stdin.on("error", () => {}); child.stdin.write(prompt); child.stdin.end();
  });
}
async function localModel(prompt) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 300000);
  try {
    const openai = /\/v1$/.test(LLM_URL);   // LM Studio and llama.cpp speak the OpenAI style; Ollama has its own
    const r = await fetch(LLM_URL + (openai ? "/chat/completions" : "/api/chat"), {method: "POST", signal: ctl.signal, headers: {"content-type": "application/json"},
      body: JSON.stringify(openai ? {model: LLM_MODEL, stream: false, temperature: 0.2, messages: [{role: "user", content: prompt}]}
                                  : {model: LLM_MODEL, stream: false, format: "json", options: {num_ctx: LLM_CTX, temperature: 0.2}, messages: [{role: "user", content: prompt}]})});
    const d = await r.json(); if (!r.ok) throw new Error((d && (d.error && (d.error.message || d.error))) || "local model request failed");
    const text = openai ? (((d.choices || [])[0] || {}).message || {}).content : (d.message || {}).content;
    return String(text || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  } finally { clearTimeout(timer); }
}
const TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json"};

let state = null;
try { state = JSON.parse(fs.readFileSync(SAVE, "utf8")); } catch (e) { state = null; }
let saveTimer = null;
function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { fs.writeFile(SAVE + ".tmp", JSON.stringify(state), err => { if (!err) fs.rename(SAVE + ".tmp", SAVE, () => {}); }); }, 300); }

const isGM = req => { const a = req.socket.remoteAddress || ""; return a === "127.0.0.1" || a === "::1" || a === "::ffff:127.0.0.1"; };
// Which of this computer's addresses players should use. Windows lists virtual adapters (WSL, Hyper-V, VPNs,
// VirtualBox) and self-assigned 169.254 addresses; the right one is the adapter the computer uses to reach the network.
const VIRTUAL = /vethernet|wsl|hyper-?v|virtualbox|vmware|vbox|docker|loopback|bluetooth|tailscale|zerotier|wireguard|vpn|tap-|tun|npcap|teredo|isatap|default switch/i;
function rankAddrs(ifaces, routeIp, seenIp, override) {
  const list = [];
  for (const [name, arr] of Object.entries(ifaces || {})) for (const i of arr || []) {
    if (!i || (i.family !== "IPv4" && i.family !== 4) || i.internal || /^127\./.test(i.address) || /^169\.254\./.test(i.address)) continue;
    const a = i.address, priv = /^192\.168\./.test(a) ? 3 : /^10\./.test(a) ? 2 : /^172\.(1[6-9]|2\d|3[01])\./.test(a) ? 1 : 0;
    list.push({a, score: (a === override ? 1000 : 0) + (a === seenIp ? 500 : 0) + (a === routeIp ? 200 : 0) + (VIRTUAL.test(name) ? -100 : 0) + priv * 10, name});
  }
  if (override && !list.some(x => x.a === override)) list.push({a: override, score: 1000, name: "config"});
  return list.sort((x, y) => y.score - x.score).map(x => x.a);
}
let routeIp = "", seenIp = "";
function findRoute() { try { const s = require("dgram").createSocket("udp4"); s.on("error", () => { try { s.close(); } catch (e) {} }); s.connect(53, "1.1.1.1", () => { try { routeIp = s.address().address; } catch (e) {} try { s.close(); } catch (e) {} }); } catch (e) {} }
findRoute(); setInterval(findRoute, 60000).unref();
const JOIN = String(process.env.JOIN_ADDRESS || cfg.joinAddress || "").replace(/^https?:\/\//, "").replace(/:\d+$/, "").trim();
const addrs = () => rankAddrs(os.networkInterfaces(), routeIp, seenIp, JOIN).map(a => "http://" + a + ":" + PORT);
// in no scene (a cast list, src/cast.js), or dead: not on the phones
const offStage = c => !!(c && (c.sceneId === "off" || c.dead));
const crew = c => c && (c.kind === "pc" || c.kind === "support");
// the players' ship with Extensive Automation takes a turn of its own (Core p. 223; src/rules.js autoShip)
const autoShip = c => !!c && c.kind === "ship" && c.side !== "gm" && (c.special || []).some(x => /^extensive automation\b/i.test(String((x && x.name) || "")));

// What a player is allowed to see: pools, their own character, and their scene's name, traits and turn order.
// The players' own ship, preferring one in the player's scene. NPC ships are never included.
function playerShip(chars, sc) {
  const mine = chars.filter(c => c && c.kind === "ship" && c.side !== "gm"), x = (sc && mine.find(c => c.sceneId === sc.id)) || mine[0];
  if (!x) return null;
  return {name: x.name, alert: x.alert || "", scale: x.scale, shields: x.shields, shieldsMax: x.shieldsMax, down: !!x.shieldsDown, resistance: x.resistance, reserve: !!x.reserve, defeated: !!x.defeated,
    breaches: x.breaches || {}, conds: (Array.isArray(x.conds) ? x.conds : []).filter(k => k === "brace" || k === "regain"), shaken: +x.shakenPending || 0, systems: x.systems || {}, departments: x.departments || {}, weapons: (x.weapons || []).map(w => ({name: w.name, range: w.range, damage: w.damage, qualities: w.qualities}))};
}
// NPCs and NPC ships the GM has not revealed yet (c.hidden): phones never get them, nor their names in any text.
const veiled = c => !!(c && c.hidden && !crew(c) && !(c.kind === "ship" && c.side !== "gm"));
// A cloaked NPC ship (Core p. 220) is unseen by the players until one of their ships finds it (Reveal, p. 304, or the GM's
// "They can target it") or a players' ship in its scene has Anti-Cloak Sensors (p. 367). Until then it's veiled like a
// hidden one: no name in any text, never the one acting.
const antiCloak = x => (Array.isArray(x.special) ? x.special : []).some(t => /^anti-?cloak sensors$/i.test(String((t && t.name) || "").trim()));
const cloakHid = (c, chars) => !!(c && c.kind === "ship" && c.side === "gm" && c.cloaked) &&
  !(Array.isArray(c.foundBy) && c.foundBy.some(id => id === "*" || (chars || []).some(x => x && x.id === id && x.kind === "ship" && x.side !== "gm"))) &&
  !(chars || []).some(x => x && x.kind === "ship" && x.side !== "gm" && x.sceneId === c.sceneId && !x.defeated && antiCloak(x));
// A cloaked ship the players had seen before it cloaked (c.cloakSeen): lines logged up to its cloaking stay; later ones
// naming it don't (the owner, 12-17)
const nameRe = n => new RegExp("(?<![\\p{L}\\p{N}_])" + String(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}_])", "iu");
const cloakLater = (x, ships) => ships.some(c => x.t > (c.cloakT || 0) && nameRe(c.name).test(String(x.text)));
// lines from a time a ship was cloaked and unfound stay hidden after it decloaks (c.cloakGaps, rules.js cloakOff)
const inCloakGap = (x, chars) => chars.some(c => c && Array.isArray(c.cloakGaps) && c.cloakGaps.some(g => Array.isArray(g) && x.t > g[0] && x.t < g[1]) && c.name && nameRe(c.name).test(String(x.text)));
// Finds hidden characters' names in text, whole words only. Visible names are in the pattern too, longest first, so
// "Klingon Warrior 2" (visible) is not mistaken for a hidden "Klingon Warrior".
function veilMatcher(chars) {
  const hid = new Set(), all = new Set();
  for (const c of chars || []) { const n = String((c && c.name) || "").trim(); if (!n) continue; all.add(n.toLowerCase()); if (veiled(c)) hid.add(n.toLowerCase()); }
  for (const c of chars || []) if (!veiled(c)) hid.delete(String((c && c.name) || "").trim().toLowerCase());
  if (!hid.size) return null;
  const alts = [...all].sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return {hid, re: new RegExp("(?<![\\p{L}\\p{N}_])(?:" + alts.join("|") + ")(?![\\p{L}\\p{N}_])", "giu")};
}
// the matcher for a whole state: NPCs in a scene prepared ahead count as hidden (publicView)
function veilState(st) {
  const s = st || {}, prep = new Set((s.scenes || []).filter(x => x && x.prep).map(x => x.id));
  // a cloaked ship nobody has found is hidden; one they saw before it cloaked only from later lines (cloakLater)
  return veilMatcher((s.chars || []).map(c => (c && ((prep.has(c.sceneId) && !crew(c)) || (cloakHid(c, s.chars) && !c.cloakSeen)) ? Object.assign({}, c, {hidden: true}) : c)));
}
const veilHits = (m, s) => !!m && [...String(s).matchAll(m.re)].some(x => m.hid.has(x[0].toLowerCase()));
function veilText(m, s) {
  if (!m) return s;
  return String(s).replace(m.re, (x, at, all) => (!m.hid.has(x.toLowerCase()) ? x : at === 0 || /[.!?:]\s*$/.test(all.slice(0, at)) ? "Someone unseen" : "someone unseen"));
}
const veilAll = (m, v) => !m ? v : typeof v === "string" ? veilText(m, v) : Array.isArray(v) ? v.map(x => veilAll(m, x)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, veilAll(m, x)])) : v;
// the stardate from 2323 on: 1000 units a year (Core p. 16; ruling R91); src/rules.js stardateOf has the same sum
function stardateOf(year, m, d) {
  const y = +year || 0, lim = (v, a, b) => Math.max(a, Math.min(b, +v || a));
  if (y < 2323) return "";
  const t0 = Date.UTC(y, 0, 1), t = Math.min(Date.UTC(y, lim(m, 1, 12) - 1, lim(d, 1, 31)), Date.UTC(y, 11, 31));
  return ((y - 2323) * 1000 + (1000 * (t - t0)) / (Date.UTC(y + 1, 0, 1) - t0)).toFixed(1);
}
function publicView(charId) {
  // the GM's practice scene (Step by step, Practise) and its test characters never reach the phones
  // scenes the GM has prepared ahead (x.prep) are left out too, with everyone in them but the crew, until the GM starts them;
  // their NPCs' names are veiled like hidden ones
  const s = state || {}, prac = s.practice ? s.practice.sceneId : "", prep = new Set((s.scenes || []).filter(x => x && x.prep).map(x => x.id));
  const all = (s.chars || []).filter(c => !c.practice && c.sceneId !== prac), chars = all.filter(c => !prep.has(c.sceneId) || crew(c)), scenes = (s.scenes || []).filter(x => x.id !== prac && !prep.has(x.id));
  const m = veilState({scenes: s.scenes, chars: all});
  const me = chars.find(c => c.id === charId && crew(c) && !c.dead) || null;
  const seenCloaked = all.filter(c => c && c.name && c.cloakSeen && cloakHid(c, all));
  const act = (s.scenes || [])[s.active || 0], back = act && act.id === prac ? scenes.find(x => x.id === s.practice.back) : act && !prep.has(act.id) ? act : null;
  const sc = (me && scenes.find(x => x.id === me.sceneId)) || back || scenes[0] || null;
  return {
    // lastAtk is the GM's remembered attack setup; its target can be a hidden character, so it stays on the GM side.
    // The personal log's titles and texts are written by the GM, so a hidden NPC's name in them is veiled too.
    // ask: whether a rules question can be answered at all (the phone hides Ask when it can't)
    ask: !!(USE_CLAUDE || LLM_MODEL || API_KEY), momentum: s.momentum || 0, threat: s.threat || 0, mission: +s.missionNo || 1, me: me && (({lastAtk, ownerCid, castNote, ...rest}) => Object.assign(rest, Array.isArray(rest.plog) ? {plog: rest.plog.map(e => (e && typeof e === "object" ? Object.assign({}, e, {title: veilText(m, e.title || ""), text: veilText(m, e.text || "")}) : e))} : {}, rest.cb && typeof rest.cb === "object" ? {cb: Object.assign({}, rest.cb, {title: veilText(m, rest.cb.title || "")})} : {}))(me), guide: !!s.guide, directives: (s.directives || []).map(String).slice(0, 8),
    // the other player characters' talent names and department ratings: their talents can bear on this player's rolls
    // (Collaboration, Strafing Run; talentfx.js, TALENT_OTHER role "ally")
    // the supporting cast this player can ask to play, and the one they are playing (src/cast.js)
    cast: me && s.castPub ? veilAll(m, s.castPub) : null, play: me ? (chars.find(c => c.kind === "support" && c.playedBy === me.id && !offStage(c)) || {}).id || "" : "",
    pcs: chars.filter(c => crew(c) && !offStage(c)).map(c => Object.assign({id: c.id, name: c.name}, c.kind === "pc" || (c.kind === "support" && (c.values || []).length) ? {det: true} : {}, c.kind === "pc" && !c.defeated ? {tal: (Array.isArray(c.special) ? c.special : []).map(x => String((x && x.name) || "")).filter(Boolean).slice(0, 40), departments: c.departments || {}} : {})),
    ship: playerShip(chars, sc),
    // the campaign year (for uniform colours) and the stardate: the GM's, or worked out from 2323 on (stardateOf)
    year: (s.campaign && +s.campaign.year) || 0, stardate: String(s.stardate || stardateOf(s.campaign && s.campaign.year, s.sdDate && s.sdDate.m, s.sdDate && s.sdDate.d)).slice(0, 20),
    // the optional Trauma and scars rule (23rd Century Campaign Guide pp. 20 and 21): the phone shows a Trauma's cost
    trauma: !!(s.campaign && s.campaign.trauma),
    // a log line that names a hidden character, or one marked GM only (log.js addLog), is left out entirely
    log: s.shareLog && sc ? (s.log || []).filter(x => x.sceneId === sc.id && !x.gm && !veilHits(m, x.text) && !cloakLater(x, seenCloaked) && !inCloakGap(x, all)).slice(-5).map(x => ({t: x.t, text: x.text})) : [],
    // an unnamed scene is "Scene 2" on the GM screen (sceneLabel in state.js), so the same here
    scene: sc ? {name: sc.name || "Scene " + (scenes.indexOf(sc) + 1), round: sc.round || 1, next: (t => (t === "crew" ? "crew" : t === "gm" ? "npc" : ""))(sc.turn != null ? sc.turn : sc.init && sc.init.side ? (sc.init.side === "crew" ? "gm" : "crew") : ""),
      // who the GM has picked to act (board.js focusOn); a hidden NPC is left out, so the phone says the NPCs go next
      acting: (a => (a && !a.defeated && !a.acted && !veiled(a) && !cloakHid(a, all) ? {id: a.id, name: a.name, crew: crew(a) || autoShip(a)} : null))(chars.find(c => c.id === sc.acting && c.sceneId === sc.id)), strafe: !!(sc.strafeRe && sc.strafeRe.round === sc.round),
      // someone not of the crew is here to talk with: the phone offers "Is someone lying?" (Core p. 282), and says when
      // the GM made each check cost 1 Threat
      talk: chars.some(c => c.sceneId === sc.id && !c.defeated && !crew(c) && c.kind !== "ship" && !veiled(c) && !cloakHid(c, all)), lieCost: !!sc.lieCost, lead: String(sc.leadId || ""), traits: (sc.traits || []).map(t => ({name: t.name, potency: t.potency || 1})),
      // crewmates who are Defeated here, and whether they're Dying (rules.js isDying): the phones say so
      down: chars.filter(c => c.sceneId === sc.id && c.defeated && crew(c) && c.kind !== "ship" && !veiled(c)).map(c => ({id: c.id, name: c.name, species: String(c.species || ""), traits: (c.traits || []).slice(0, 6), special: (c.special || []).map(x => ({name: String((x && x.name) || "")})), dying: (c.injuries || []).some(j => j && j.type === "Deadly" && !j.treated && (j.taken || !(c.kind === "support" && !c.stressMax)))})),
      turns: chars.filter(c => c.sceneId === sc.id && !c.defeated && !veiled(c) && !cloakHid(c, all) && !(c.kind === "ship" && c.side !== "gm" && !autoShip(c))).map(c => Object.assign({id: c.id, name: c.name, acted: !!c.acted, crew: crew(c) || autoShip(c)}, crew(c) && c.stress > 0 ? {hurt: true} : {}, c.kind === "ship" ? {ship: true} : {}, c.ally && !crew(c) ? {ally: true} : {}, c.unctl && (c.kind === "support" || c.ally) ? {noTurn: true} : {}, c.stance && c.stance.prone ? {prone: true} : {}, c.stance && c.stance.guard ? {guard: true} : {}, (c.special || []).some(x => /^hyper-?agile\b/i.test(String((x && x.name) || ""))) ? {hard: 1} : {}))} : null
  };
}

const gms = new Set(), players = new Set();
// which characters have a phone connected right now, so the GM can hail them (a hit, a roll) or ask out loud instead
const onlineChars = () => [...new Set([...players].map(p => p.char).filter(Boolean))];
const sse = (res, event, data) => { try { res.write("event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n"); } catch (e) {} };
function broadcast() { for (const p of players) sse(p.res, "state", publicView(p.char)); }
setInterval(() => { for (const g of gms) { try { g.write(": ping\n\n"); } catch (e) {} } for (const p of players) { try { p.res.write(": ping\n\n"); } catch (e) {} } }, 20000).unref();

function body(req, max) {
  return new Promise((resolve, reject) => { let n = 0; const parts = []; req.on("data", c => { n += c.length; if (n > max) { reject(new Error("too large")); req.destroy(); } else parts.push(c); }); req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(parts).toString("utf8") || "{}")); } catch (e) { reject(e); } }); req.on("error", reject); });
}
const json = (res, code, obj) => { res.writeHead(code, {"Content-Type": "application/json", "Cache-Control": "no-store"}); res.end(JSON.stringify(obj)); };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x"), gm = isGM(req), p = url.pathname;
  try {
    if (p === "/api/whoami") return json(res, 200, {role: gm ? "gm" : "player", addrs: addrs(), ai: gm && !!(USE_CLAUDE || LLM_MODEL || API_KEY), aiKind: USE_CLAUDE ? "claude" : LLM_MODEL ? "local" : API_KEY ? "api" : ""});
    if (p === "/api/events") {
      res.writeHead(200, {"Content-Type": "text/event-stream", "Cache-Control": "no-store", "Connection": "keep-alive", "X-Accel-Buffering": "no"}); res.write("retry: 3000\n\n");
      if (gm) { gms.add(res); req.on("close", () => gms.delete(res)); sse(res, "hello", {players: players.size, chars: onlineChars()}); }
      else { const la = String(req.socket.localAddress || "").replace(/^::ffff:/, ""); if (/^\d+\.\d+\.\d+\.\d+$/.test(la) && !/^127\./.test(la)) seenIp = la;
        const me = {res, char: url.searchParams.get("char") || "", cid: url.searchParams.get("cid") || ""}; players.add(me); req.on("close", () => { players.delete(me); for (const g of gms) sse(g, "players", {players: players.size, chars: onlineChars()}); }); sse(res, "state", publicView(me.char));
        // a phone with no character yet whose character the GM has approved learns which one is its own
        if (!me.char && me.cid && url.searchParams.get("wait") === "1") { const own = ((state || {}).chars || []).find(c => c && c.ownerCid === me.cid && crew(c)); if (own) sse(res, "answer", {kind: "pc", ok: true, id: own.id, name: own.name}); }
        // a hit choice or roll request still waiting for this character is sent again (veiled like any push)
        if (me.char) { const m = veilState(state); for (const a of ((state || {}).asks || [])) if (a && a.charId === me.char && a.push) sse(res, "push", Object.assign(veilAll(m, a.push), {charId: a.charId, kind: a.push.kind})); }
        for (const g of gms) sse(g, "players", {players: players.size, chars: onlineChars()}); }
      return;
    }
    if (p === "/api/campaign") { const c = state && state.campaign; return json(res, 200, {campaign: c && typeof c === "object" ? {v: 1, era: typeof c.era === "string" && /^[a-z0-9]{1,8}$/.test(c.era) ? c.era : "", year: +c.year || 0, minAge: +c.minAge || 18, species: c.species || null, homeworlds: Array.isArray(c.homeworlds) ? c.homeworlds : [], vigilante: !!c.vigilante, history: !!c.history} : null}); }
    if (p === "/api/state" && req.method === "GET") { if (!gm) return json(res, 403, {error: "gm only"}); return json(res, 200, {state}); }
    if (p === "/api/state" && req.method === "PUT") { if (!gm) return json(res, 403, {error: "gm only"}); const b = await body(req, 8e6); if (!b || b.v !== 1) return json(res, 400, {error: "bad state"}); state = b; persist(); broadcast(); return json(res, 200, {ok: true}); }
    if (p === "/api/action" && req.method === "POST") {
      const a = await body(req, 2e4);
      if (!gms.size) return json(res, 503, {error: "gm screen not open"});
      // a phone acts only for the character it is connected as (its event stream's char and cid)
      if (!gm && a && a.charId && ![...players].some(pl => pl.cid && pl.cid === a.cid && pl.char === a.charId)) return json(res, 403, {error: "not your character"});
      for (const g of gms) sse(g, "action", a);
      return json(res, 202, {ok: true});
    }
    if (p === "/api/reply" && req.method === "POST") {
      if (!gm) return json(res, 403, {error: "gm only"});
      const b = await body(req, 2e5); let sent = 0;
      for (const pl of players) if (pl.cid && pl.cid === b.cid) { sse(pl.res, "answer", b); sent++; }
      return json(res, 200, {sent});
    }
    if (p === "/api/push" && req.method === "POST") {
      if (!gm) return json(res, 403, {error: "gm only"});
      const b = await body(req, 2e4); let sent = 0;
      const out = b && typeof b === "object" ? Object.assign(veilAll(veilState(state), b), {charId: b.charId, kind: b.kind}) : b;
      for (const pl of players) if (b && b.charId && pl.char === b.charId) { sse(pl.res, "push", out); sent++; }
      return json(res, 200, {sent});
    }
    if (p === "/api/sample" && req.method === "POST") {
      if (!gm) return json(res, 403, {error: "gm only"}); if (!API_KEY && !LLM_MODEL && !USE_CLAUDE) return json(res, 501, {error: "no model set up"});
      const b = await body(req, 4e5);
      if (USE_CLAUDE) { try { return json(res, 200, {text: await claudeCode(String(b.prompt || ""))}); } catch (e) { console.error("Ask failed: " + (e && e.message || e)); return json(res, 502, {error: String(e && e.message || e)}); } }
      if (LLM_MODEL) { try { return json(res, 200, {text: await localModel(String(b.prompt || ""))}); } catch (e) { return json(res, 502, {error: String(e && e.message || e)}); } }
      const r = await fetch("https://api.anthropic.com/v1/messages", {method: "POST", headers: {"content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01"}, body: JSON.stringify({model: MODEL, max_tokens: 2000, messages: [{role: "user", content: String(b.prompt || "")}]})});
      const d = await r.json(); if (!r.ok) return json(res, 502, {error: (d && d.error && d.error.message) || "request failed"});
      return json(res, 200, {text: (d.content || []).filter(x => x.type === "text").map(x => x.text).join("")});
    }
    if (req.method !== "GET") return json(res, 405, {error: "method"});
    let file = p === "/" ? (gm ? "index.html" : "player.html") : p.slice(1);
    if (!gm && file === "index.html") file = "player.html";
    if (!/^[a-z0-9.\-]+$/i.test(file) || !TYPES[path.extname(file)]) { res.writeHead(404); return res.end("Not found"); }
    fs.readFile(path.join(PUB, file), (err, data) => { if (err) { res.writeHead(404); return res.end("Not found"); } res.writeHead(200, {"Content-Type": TYPES[path.extname(file)], "Cache-Control": "no-cache"}); res.end(data); });
  } catch (e) { try { json(res, 400, {error: "bad request"}); } catch (e2) {} }
});
module.exports = {rankAddrs, veilMatcher, veilText};
if (require.main !== module) return;
server.listen(PORT, "0.0.0.0", () => {
  setTimeout(() => {
  console.log("\nSTA 2e GM Screen is running.\n\n  GM screen (this computer):  http://localhost:" + PORT + "\n");
  const a = addrs(); if (a.length) { console.log("  Players, on the same Wi-Fi, open:"); console.log("    " + a[0]); if (a.length > 1) console.log("  (If that does not work, try: " + a.slice(1).join(", ") + ")"); } else console.log("  No network address found. Connect to Wi-Fi and restart.");
  console.log("\n  AI features (Ask, NPC generator): " + (USE_CLAUDE ? "on, using Claude Code with your Claude account" : LLM_MODEL ? "on, using local model " + LLM_MODEL + " at " + LLM_URL : API_KEY ? "on, using your API key" : "off (set localModel in config.json)") + "\n  Campaign file: " + SAVE + "\n\nLeave this window open while you play. Close it to stop.\n");
  }, 400);
});
server.on("error", e => { console.error(e.code === "EADDRINUSE" ? "Port " + PORT + " is already in use. Close the other copy, or set PORT to another number." : String(e)); process.exit(1); });
