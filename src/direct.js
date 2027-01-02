// ---- Direct from a phone (Core pp. 289 and 301; ruling R190). One leader on each side: the highest rank in the scene, or
// whoever the GM marks In charge. The leader spends 1 Momentum (never Threat) and their major action; the ally takes one
// major action at once, with no +1, and the leader's die assists with Control + Command. An ally on a phone rolls there: the
// Momentum is paid now and the die waits on their character (c.directed). Anyone else waits in Incoming, and the GM's roller
// opens with the leader set, which takes the Momentum when it rolls.
const directScene = sc => state.chars.filter(x => x.sceneId === sc.id && crewSide(x) && !isShip(x) && !x.defeated && !x.hidden);
// kept on the scene for the phones (local/server.js), worked out at every save (state.js)
function setLead(sc) {
  if (!sc) return;
  const L = inCharge(directScene(sc), sc.lead);
  sc.leadId = L ? L.id : "";
}
// the GM names someone (the Position window); unticked, it goes back to the highest rank
function nameLead(c, on) {
  const sc = cur();
  sc.lead = on ? c.id : "";
  setLead(sc);
  const L = charById(sc.leadId);
  addLog(L ? L.name + " is in charge here" + (sc.lead ? "." : ", by rank.") : "Nobody is in charge here.", sc.id);
  save();
  renderRoster();
}
const isLead = c => !!c && cur().leadId === c.id;
function playerDirect(c, a) {
  const sc = c && state.scenes.find(x => x.id === c.sceneId),
    T = charById(String(a.to || ""));
  if (!sc || !T || T === c || !directScene(sc).includes(T)) return;
  const cost = directCost(c),
    no = c.defeated || c.acted
      ? "You have already acted this round."
      : sc.leadId !== c.id
        ? "Only the person in charge can Direct."
        : state.momentum < cost
          ? "Direct costs 1 Momentum, and the group has none."
          : extraMajorUsed(T, charRound(T))
            ? T.name + " has had a second major action this round already."
            : "";
  if (no) return notifyChar(c, "Direct: " + no);
  if (local && list(local.chars).includes(T.id)) {
    state.momentum -= cost;
    T.xMaj = charRound(T);
    T.directed = {id: uid(), by: c.id, name: rankName(c), at: ((c.attributes || {}).control || 0) + ((c.departments || {}).command || 0), ad: (c.departments || {}).command || 0, round: charRound(T), pike: awLeft(c, AW.pike) > 0}; // pike: the Pike Medal can make that die a 1 (awards.js)
    addLog(c.name + " Directs " + T.name + (cost ? ": 1 Momentum" : ": no cost (" + freeDirect(c) + ")") + ". " + T.name + " takes one major action now, and " + c.name + "'s die assists (Control + Command; Core p. 289).", sc.id);
    crewActed(c);
    turnDone(c);
    notifyChar(T, rankName(c) + " directs you.");
  } else state.directs = list(state.directs).filter(x => x.by !== c.id).concat({id: uid(), by: c.id, to: T.id}).slice(-6);
}
function directItems() {
  return list(state.directs)
    .map(x => {
      const c = charById(x.by),
        T = charById(x.to);
      return c && T
        ? {
            type: "Direct",
            need: true,
            title: rankName(c) + " directs " + rankName(T),
            text: rankName(T) + " takes one major action now. The roll takes " + (directCost(c) ? "1 Momentum" : "no Momentum") + " and adds " + c.name + "'s die: Control + Command.",
            btns: [["Open the roll", "dr", "go", x.id, 1], ["Drop it", "dr", "no", x.id]]
          }
        : null;
    })
    .filter(Boolean);
}
function directAct(id, how) {
  const x = list(state.directs).find(y => y.id === id);
  if (!x) return;
  state.directs = state.directs.filter(y => y !== x);
  const T = charById(x.to);
  save();
  renderIncoming();
  if (how !== "go" || !T || T.sceneId !== cur().id) return;
  openRoll(T);
  if ($("#rDir")) {
    $("#rDir").value = x.by;
    rollFill();
    rollInput();
  }
}
