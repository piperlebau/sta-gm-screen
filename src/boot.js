// ---- boot
function redraw() {
  normalize(state);
  abFillSaved(state.chars);
  tracks = cur().tracks;
  pools();
  renderRoster();
  renderScene();
  renderTracks();
}
function adopt() {
  redraw();
  undo.stack = [];
  undo.saved = snap();
  undoUI();
}
$("#undoBtn").onclick = doUndo;
$("#joinBtn").onclick = joinDlg;
$("#campBtn").onclick = campaignDlg;
adopt();
setSaveNote();
setTimeout(() => {
  ["core", "species"].forEach(k => getTextCached(k).catch(() => {}));
}, 800);
(async () => {
  try {
    if (!window.claude || !claude.use) return;
    const db = await claude.use("db");
    if (!db) return;
    const doc = db.doc("campaign/main"),
      snap = await doc.get();
    sync.doc = doc;
    if (snap.exists) {
      const d = snap.data();
      if (d && d.v === 1 && (d.updated || 0) > (state.updated || 0)) {
        state = Object.assign(blank(), JSON.parse(JSON.stringify(d)));
        try {
          localStorage.setItem("sta.state", JSON.stringify(state));
        } catch (e) {}
        adopt();
      } else if ((state.updated || 0) > ((d && d.updated) || 0)) {
        sync.dirty = true;
        flush();
      }
    } else if (state.updated) {
      sync.dirty = true;
      flush();
    }
    sync.mode = "cloud";
    setSaveNote();
    renderReqs();
    renderRoster();
  } catch (e) {
    sync.mode = "device";
    setSaveNote();
  }
})();

// ---- local table server mode: this page is the GM and the authority; players send small actions
function applyAction(a) {
  if (!a || typeof a !== "object") return;
  const c = state.chars.find(x => x.id === a.charId && isCrew(x)),
    n = v => Math.max(0, Math.min(12, parseInt(v, 10) || 0));
  if (a.t === "stress" && c) {
    c.stress = clamp(c.stress + (a.d > 0 ? 1 : -1), 0, c.stressMax);
    if (!isFatigued(c)) c.shut = ""; // the shut-down attribute lasts only while Fatigued (Core p. 278)
  } else if (a.t === "shut" && c && isFatigued(c) && ATTR.includes(a.attr)) {
    c.shut = a.attr;
    c.shut2 = shutCount(c) > 1 && ATTR.includes(a.attr2) && a.attr2 !== a.attr ? a.attr2 : ""; // Cortical Node (Species p. 77)
    fvShut(c);
  }
  else if (a.t === "det" && c) c.det = clamp(c.det + (a.d > 0 ? 1 : -1), 0, 3);
  else if (a.t === "shrug" && c) shrugApply(c, String(a.what || ""), a.n, true); // Mental Discipline, Superior Metabolism (play.js)
  else if (a.t === "roll") {
    state.momentum = Math.max(0, state.momentum - n(a.useM));
    state.threat += n(a.addT);
    // The Spice of Life (Species p. 67): the pair counts as used this mission; ticked, 1 Momentum before the dice
    const pr = String(a.pair || "");
    if (c && /^[a-z]+\+[a-z]+$/.test(pr) && hasTalent(c, "The Spice of Life") && !list(c.pairs).includes(pr)) {
      c.pairs = list(c.pairs).concat(pr);
      if (n(a.gain)) {
        state.momentum = Math.min(6, state.momentum + 1);
        addLog(c.name + ": The Spice of Life, 1 Momentum into the pool before rolling (now " + state.momentum + ").", c.sceneId);
      }
    }
    // the awards ticked before the roll (awards.js)
    list(a.aw).map(String).forEach(n => c && awLeft(c, n) && awMark(c, n, 1));
    if (a.po && c && c.det > 0) {
      c.det -= 1;
      // spent on a task roll: the phone sends its Difficulty (Cold-Blooded Supremacy); what follows (play.js detChanged)
      const pv = String(a.poValue || "").slice(0, 160),
        tp = traumaPaid(c, pv), // a Trauma's Stress (play.js; the phone offers only one they can pay for)
        r = detChanged(c, -1, a.diff != null ? {task: {diff: clamp(+a.diff || 0, 0, 9)}} : {});
      addLog(c.name + " spent 1 Determination" + (pv ? " on \u201c" + pv + "\u201d" : "") + ": one die is set to 1 (Perfect opportunity)." + tp + r.text, c.sceneId);
      renderIncoming();
    }
    // a weapon obtained, its Escalation paid with this roll (Core p. 239): not again for this kind
    if (a.drawn && c && !list(c.drawn).includes(String(a.drawn))) {
      c.drawn = list(c.drawn).concat(String(a.drawn).slice(0, 60));
      addLog(c.name + " obtains " + String(a.drawn).slice(0, 60) + ": Escalation, Threat added (Core p. 239).", c.sceneId);
    }
    // a second major action from the phone (Core p. 289): once a round
    if (a.xmaj && c) {
      c.xMaj = charRound(c);
      addLog(c.name + " takes a second major action this turn, paid with Momentum: +1 Difficulty.", c.sceneId);
    }
  } else if (a.t === "recover")
    playerRecover(a, c); // Stress recovered with a roll's Momentum (positions.js)
  else if (a.t === "callback") playerCallBack(a, c); // the call back, from the player (develop.js)
  // Momentum from the pool to spend with a successful roll's own (Core p. 261): d 1 takes one, below 0 puts them back
  else if (a.t === "draw") {
    const d = clamp(parseInt(a.d, 10) || 0, -6, 1);
    state.momentum = clamp(state.momentum - d, 0, 6);
  } else if (a.t === "bank") {
    state.momentum = Math.min(6, state.momentum + n(a.n));
    // the phone's Done (mockup F3): what the roll's Momentum bought, and what was saved
    const what = String(a.what || "").slice(0, 160);
    if (c && (what || n(a.n)))
      addLog(c.name + (what ? " spends the roll's Momentum: " + what + "." : "") + (n(a.n) ? " " + n(a.n) + " saved to the pool" + (n(a.lost) ? "; " + n(a.lost) + " lost, the pool is full." : ".") : ""), c.sceneId);
  }
  else if (a.t === "castback" && c) castBack(c); // cast.js
  else if (a.t === "improve" && c) castImprove(c, a);
  else if (a.t === "define") playerDefine(a, c);
  else if (a.t === "valuse") playerValue(a, c);
  else if (a.t === "direct" && c) {
    playerDirect(c, a); // direct.js
    renderIncoming();
    renderInit();
  }
  else if (a.t === "comp") {
    state.threat += n(a.n);
    incomingCompTraded(c, n(a.n));
  }
  else if (a.t === "ask") {
    playerAsk(a);
    return;
  } else if (a.t === "gearask") {
    gearAskFromPhone(c, a);
    return;
  } else if (a.t === "castask") {
    castAskFromPhone(c, a);
    return;
  } else if (a.t === "newpc") {
    playerNewPc(a);
    return;
  } else if (a.t === "editpc") {
    playerEditPc(a, c);
    return;
  } else if (a.t === "liecheck") {
    playerLieCheck(c);
    return;
  } else if (a.t === "socans") {
    playerSocAnswer(a, c);
    return;
  } else if (a.t === "hitans") {
    playerHitAnswer(a, c);
    return;
  } else if (a.t === "spend") {
    playerSpend(a, c);
    return;
  } else if (a.t === "atkhit") {
    playerAttackHit(a, c);
    return;
  } else if (a.t === "shotres") {
    playerShot(a, c);
    return;
  } else if (a.t === "shotspend") {
    playerShotSpend(a, c);
    return;
  } else if (a.t === "oppres") {
    playerOpp(a, c);
    return;
  } else if (a.t === "detspend") {
    playerDet(a, c);
    return;
  } else if (a.t === "detgive") {
    playerDetGive(a, c); // the Commanding Officer's gift from a phone (play.js)
    return;
  } else if (a.t === "award") {
    playerAward(a, c); // a Starfleet award used on a phone (play.js)
    return;
  } else if (a.t === "detroll") {
    playerDetRoll(a, c); // Unyielding Resolve, Deep Determination after a phone roll (play.js)
    return;
  } else if (a.t === "result") {
    const sc = (c && state.scenes.find(x => x.id === c.sceneId)) || cur();
    addLog(String(a.text || ""), sc.id);
    if (c && c.directed && a.dir === c.directed.id) c.directed = null; // the leader's die was used (direct.js)
    const ask0 = (state.asks || []).find(x => x.kind === "call" && x.id === String(a.callId || ""));
    oppPhoneResult(c, a); // someone resisted this call: their Momentum if the roll failed (opposed.js)
    aidPhoneResult(a); // First Aid or healing sent to a phone (aid.js)
    socialPhoneResult(c, a, ask0); // a request's roll: the social panel carries on (social.js)
    if (a.socReq && !a.callId) socialFromPhone(c, a); // a request made from the phone (social.js)
    if (a.callId) askDrop("call", String(a.callId));
    incomingAddRoll(c, a);
    renderIncoming();
    save();
    // an attack rolled on a phone (personal, or the ship's weapons) ends that player's turn, as a tap on it here does
    if (!a.atk || !c || c.acted || c.defeated) return;
    crewActed(c);
    turnDone(c);
    renderInit();
  } else return;
  save();
  pools();
  renderRoster();
  renderScene();
}
(async () => {
  try {
    if (!/^https?:$/.test(location.protocol)) return;
    const r = await fetch("api/whoami", {cache: "no-store"});
    if (!r.ok) return;
    const w = await r.json();
    if (!w || w.role !== "gm") return;
    local = w;
    const g = await (await fetch("api/state", {cache: "no-store"})).json();
    sync.doc = {
      set: async d => {
        const x = await fetch("api/state", {method: "PUT", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.assign(d, {castPub: castPublic()}))}); // the phones' cast list (cast.js)
        if (!x.ok) throw new Error("save failed");
      }
    };
    if (g && g.state && g.state.v === 1 && (g.state.updated || 0) > (state.updated || 0)) {
      state = Object.assign(blank(), g.state);
      try {
        localStorage.setItem("sta.state", JSON.stringify(state));
      } catch (e) {}
      adopt();
    } else {
      sync.dirty = true;
      flush();
    }
    sync.mode = "cloud";
    setSaveNote();
    const es = new EventSource("api/events"),
      cnt = ev => {
        try {
          const d = JSON.parse(ev.data);
          local.players = d.players;
          local.chars = Array.isArray(d.chars) ? d.chars : [];
          setSaveNote();
        } catch (e) {}
      };
    es.addEventListener("action", ev => {
      try {
        applyAction(JSON.parse(ev.data));
      } catch (e) {}
    });
    es.addEventListener("players", cnt);
    es.addEventListener("hello", cnt);
    if (w.aiKind === "local") {
      const sd = showDrawer;
      showDrawer = function (t, body, foot) {
        sd(t, String(body).replace(/Written by Claude/g, "Written by the model on this computer"), foot);
      };
    }
    if (w.ai)
      sampler = {
        json: async prompt => {
          const x = await fetch("api/sample", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({prompt})
          });
          if (!x.ok) throw {code: "failed"};
          const t = (await x.json()).text || "",
            m = t.match(/\{[\s\S]*\}/);
          return JSON.parse(m ? m[0] : t);
        }
      };
    askSync();
  } catch (e) {}
})();
