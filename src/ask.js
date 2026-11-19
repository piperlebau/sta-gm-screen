// ---- ask a rules question (answered by Claude from this screen's rule entries)
const STOP = new Set(
  "the a an and or of to in on for with is are was be can do does how what when where which who why if it its that this than then there my our your you i we they he she as at by from have has not no yes any all many much more most into out up per each work works use used using get gets need needs take takes make makes happen happens rule rules about would could should will just one two".split(
    " "
  )
);
let askBusy = false;
function askStems(q) {
  const words = [...new Set(q.toLowerCase().match(/[a-z']{3,}/g) || [])].filter(w => !STOP.has(w));
  return [...new Set(words.map(w => w.replace(/(ing|ed|es|s)$/, "")).filter(w => w.length >= 3))];
}
function askState() {
  const sc = cur(),
    here = state.chars.filter(c => c.sceneId === sc.id),
    kv = o =>
      Object.entries(o || {})
        .map(([k, v]) => cap(k) + " " + v)
        .join(", ");
  let t =
    "Momentum pool " +
    state.momentum +
    " of 6. Threat pool " +
    state.threat +
    ".\nCurrent scene: " +
    (sc.name || "unnamed") +
    ", round " +
    sc.round +
    ". Scene traits: " +
    (sc.traits.map(x => x.name + (x.potency > 1 ? " " + x.potency : "")).join(", ") || "none") +
    ".";
  if (sc.tracks.length)
    t +=
      "\nExtended tasks: " +
      sc.tracks
        .map(
          x =>
            x.name +
            " (" +
            x.done +
            " of " +
            x.size +
            " boxes, " +
            (x.kind === "consequence" ? "consequence, Impact " + x.impact : "Difficulty " + x.diff) +
            ", Resistance " +
            x.res +
            ")"
        )
        .join("; ") +
      ".";
  for (const c of here) {
    if (isShip(c))
      t +=
        "\nShip: " +
        c.name +
        " (" +
        (c.side === "gm" ? "NPC ship" : "player ship") +
        "). Scale " +
        c.scale +
        ", Resistance " +
        c.resistance +
        ", shields " +
        c.shields +
        " of " +
        c.shieldsMax +
        (c.side === "gm" ? "" : ", Reserve Power " + (c.reserve ? "available" : "used")) +
        ". Breaches: " +
        (SYS.filter(k => (c.breaches || {})[k])
          .map(k => k + " " + c.breaches[k])
          .join(", ") || "none") +
        ". Systems: " +
        kv(c.systems) +
        ". Departments: " +
        kv(c.departments) +
        "." +
        (list(c.weapons).length
          ? " Weapons: " +
            c.weapons.map(w => w.name + " (" + [w.range, "damage " + w.damage, w.qualities].filter(Boolean).join(", ") + ")").join("; ") +
            "."
          : "") +
        (c.defeated ? " Destroyed." : "");
    else
      t +=
        "\nCharacter: " +
        c.name +
        " (" +
        KIND[c.kind] +
        ")." +
        (usesStress(c) ? " Stress " + c.stress + " of " + c.stressMax + "." : "") +
        (c.kind === "pc" ? " Determination " + c.det + "." : "") +
        (usesThreat(c)
          ? " Personal Threat " +
            c.pthreat +
            " of " +
            c.pthreatMax +
            "." +
            (c.kind === "notable" && c.avoided ? " Has already avoided an Injury this scene." : "")
          : "") +
        (c.protection ? " Protection " + c.protection + "." : "") +
        " Attributes: " +
        kv(c.attributes) +
        ". Departments: " +
        kv(c.departments) +
        "." +
        (list(c.focuses).length ? " Focuses: " + c.focuses.join(", ") + "." : "") +
        (list(c.traits).length ? " Traits: " + c.traits.join(", ") + "." : "") +
        (list(c.attacks).length
          ? " Attacks: " +
            c.attacks
              .map(a => a.name + " (" + [a.type, a.injury + " " + a.severity, a.qualities].filter(Boolean).join(", ") + ")")
              .join("; ") +
            "."
          : "") +
        (list(c.special).length
          ? " Special abilities: " + c.special.map(x => x.name + (x.text ? " (" + x.text + ")" : "")).join("; ") + "."
          : "") +
        (c.injuries.length ? " Injuries: " + c.injuries.map(j => j.name + " (" + j.type + " " + j.sev + ")").join(", ") + "." : "") +
        (c.defeated ? " Defeated." : "") +
        (c.acted ? " Has acted this round." : "") +
        (c.notes ? " Notes: " + c.notes : "");
  }
  if (sc.notes) t += "\nGamemaster's notes for this scene: " + sc.notes.slice(0, 1200);
  if (state.notes) t += "\nGamemaster's campaign notes: " + state.notes.slice(0, 1200);
  const away = state.chars.filter(c => c.sceneId !== sc.id);
  if (away.length) t += "\nIn other scenes: " + away.map(c => c.name).join(", ") + ".";
  return t.slice(0, 6000);
}
function askFind(q) {
  const stems = askStems(q);
  const text = e => [
    [e.title, 10],
    [(e.keywords || []).join(" "), 6],
    [e.group, 3],
    [e.summary, 3],
    [e.explain, 2],
    [(e.steps || []).join(" "), 2],
    [(e.details || []).join(" "), 2],
    [e.table ? JSON.stringify(e.table) : "", 2]
  ];
  return DATA.filter(e => !e.npc && !e.ship)
    .map(e => {
      let s = 0;
      const f = text(e).map(p => [String(p[0] || "").toLowerCase(), p[1]]);
      for (const w of stems) {
        let best = 0;
        for (const [t, wt] of f) if (t.includes(w)) best = Math.max(best, wt);
        s += best;
      }
      if (e.section === "species" || e.section === "talents") s *= 0.6;
      return [s, e];
    })
    .filter(x => x[0] > 0)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 8)
    .map(x => x[1]);
}
function askEntryText(e) {
  let t =
    "[" +
    e.id +
    "] " +
    e.title +
    " (" +
    (secName[e.section] || e.section) +
    ", " +
    (BOOKS[e.book || "core"] || BOOKS.core).title +
    " p. " +
    e.page +
    ")" +
    (e.cost ? " Cost: " + e.cost + "." : "") +
    "\n" +
    (e.explain || e.summary || "");
  if ((e.steps || []).length) t += "\nSteps: " + e.steps.map((s, i) => i + 1 + ". " + s).join(" ");
  if (e.table) t += "\nTable (" + (e.table.columns || []).join(" | ") + "): " + e.table.rows.map(r => r.join(" | ")).join("; ");
  if ((e.details || []).length) t += "\nAlso: " + e.details.join(" ");
  return t.slice(0, 2600);
}
function askDlg(q) {
  openDlg(
    "Ask about the rules",
    '<label for="aQ">Your question</label><textarea id="aQ" rows="3" placeholder="Can a player keep the initiative twice in a row?">' +
      esc(q || "") +
      "</textarea>" +
      '<label class="chk"><input id="aBook" type="checkbox"> Answer from my rulebook\'s text only, not this screen\'s summaries</label>' +
      '<p class="sub" id="aBookNote"></p><p id="aMsg" class="alert" hidden></p>' +
      '<div class="trkBtns"><button type="button" class="btn pri" data-q="go">Ask</button></div>' +
      (local
        ? '<label class="chk" style="margin-top:10px"><input id="aPlayers" type="checkbox"' +
          (playerAskOn() ? " checked" : "") +
          "> Let players send rules questions from their devices</label>" +
          (playerHeld.length
            ? "<h3>Waiting for you</h3>" +
              playerHeld
                .map(
                  (a, i) =>
                    '<div class="bk"><span style="flex:1">' +
                    esc(((state.chars.find(x => x.id === a.charId) || {}).name || "A player") + ": " + String(a.q || "").slice(0, 200)) +
                    '</span><button type="button" class="btn" data-ph="' +
                    i +
                    '">Answer</button></div>'
                )
                .join("")
            : "")
        : ""),
    null,
    null,
    null
  );
  if ($("#aPlayers"))
    $("#aPlayers").onchange = () => {
      try {
        localStorage.setItem("sta.playerAsk", $("#aPlayers").checked ? "1" : "0");
      } catch (e) {}
    };
  $("#dlgCancel").textContent = "Close";
  const has = !!(typeof pdfText !== "undefined" && pdfText.core);
  let pref = "1";
  try {
    pref = localStorage.getItem("sta.askBook") || "1";
  } catch (e) {}
  $("#aBook").checked = has && pref === "1";
  $("#aBook").disabled = !has;
  $("#aBookNote").textContent = has
    ? "The matching pages of your own PDF are read for each question. Your scene and roster are included too."
    : "Your rulebook PDF is not loaded here yet, so answers can only use this screen's summaries. Load it under Rulebook files to answer from the book itself.";
  $("#aBook").onchange = () => {
    try {
      localStorage.setItem("sta.askBook", $("#aBook").checked ? "1" : "0");
    } catch (e) {}
  };
  if (q) setTimeout(askRun, 0);
}
async function askRun() {
  const q = $("#aQ") ? $("#aQ").value.trim() : "",
    msg = t => {
      const m = $("#aMsg");
      if (m) {
        m.textContent = t;
        m.hidden = !t;
      }
    };
  if (!q) return msg("Type a question first.");
  if (!sampler)
    return msg("Asking Claude is not available in this view. It needs the page opened in Claude while signed in. Search still works.");
  if (askBusy) return;
  const found = askFind(q),
    stems = askStems(q);
  askBusy = true;
  msg("Finding the relevant rules.");
  const bookOnly = !!($("#aBook") && $("#aBook").checked),
    small = !!(local && local.aiKind === "local"),
    maxPages = bookOnly ? (small ? 4 : 7) : small ? 3 : 5;
  const pages = [];
  try {
    for (const key of Object.keys(BOOKS)) {
      let T = null;
      try {
        T =
          key === "core"
            ? await getText(key, (i, n) =>
                msg("Reading your " + BOOKS[key].title + " for the first time: page " + i + " of " + n + ". This happens once.")
              )
            : await getTextCached(key);
      } catch (e) {
        T = null;
      }
      if (!T) continue;
      const want = [];
      const top = pageFind(key, stems, key === "core" ? (bookOnly ? 4 : 3) : bookOnly ? 2 : 1).map(x => x[1]),
        viaEntries = [];
      found.slice(0, bookOnly ? 4 : 2).forEach(e => {
        if ((e.book || "core") === key && e.page) viaEntries.push(e.page + BOOKS[key].offset);
      });
      for (let i = 0; i < Math.max(top.length, viaEntries.length); i++) {
        if (top[i]) want.push(top[i]);
        if (viaEntries[i]) want.push(viaEntries[i]);
      }
      for (const p of [...new Set(want)]) {
        if (pages.length < maxPages && T[p - 1])
          pages.push({key, printed: p - BOOKS[key].offset, text: T[p - 1].slice(0, bookOnly ? 7500 : 5200)});
      }
    }
  } catch (e) {}
  if (bookOnly && !pages.length) {
    askBusy = false;
    return msg("No page of your rulebook matches that question. Try naming the rule, or untick the box to use this screen's summaries.");
  }
  if (!found.length && !pages.length) {
    askBusy = false;
    return msg("Nothing on this screen matches that question. Try naming the rule, such as Stress or shields.");
  }
  msg(
    local && local.aiKind === "local" ? "Writing an answer on this computer. A local model can take up to a minute." : "Writing an answer."
  );
  try {
    const r = await sampler.json(
      "You are a rules assistant for a gamemaster running Star Trek Adventures, 2nd edition. Answer the question using ONLY the material below: " +
        (bookOnly
          ? "pages of rulebook text from the gamemaster's own copy, and the current state of their table. The rulebook text is the only authority on the rules."
          : "rulebook page text from the gamemaster's own copy (if present), rule summaries, and the current state of their table.") +
        " Do not use outside knowledge or rules from the 1st edition. If the material does not settle the question, say so plainly and say what is missing.\n\n" +
        (bookOnly
          ? "The page text was extracted from a two-column layout, so sentences from neighbouring columns or sidebars may be interleaved: read carefully and rely only on what is clearly stated. Say which printed page each key point comes from. "
          : "Where rulebook page text and a summary disagree, trust the page text and say that they differ. ") +
        "When the question is about the people or ships at the table, use the table state and show the numbers you used (for example a target number).\n\n" +
        "Write for someone reading at the table: start with the direct answer in one sentence, then at most five short sentences or bullet lines (begin bullets with '- '). Use your own words: do not quote more than a few words from the rulebook text. Give numbers exactly. Do not mention entry ids in the answer text.\n\n" +
        'Reply with only a JSON object: {"answer": string, "sources": [summary entry ids you relied on, at most 4], "pages": [printed rulebook page numbers you relied on, from the page text given, at most 4], "covered": true if the material settles the question, otherwise false}\n\n' +
        "Question: " +
        q +
        "\n\nCurrent table state:\n" +
        askState() +
        (pages.length
          ? "\n\nRulebook page text:\n\n" + pages.map(p => "[" + BOOKS[p.key].title + " p. " + p.printed + "]\n" + p.text).join("\n\n")
          : "") +
        (bookOnly
          ? ""
          : "\n\nRule summaries:\n\n" +
            found
              .slice(0, small ? 5 : 8)
              .map(askEntryText)
              .join("\n\n")),
      {modelTier: "default", cache: false}
    );
    const ans = String((r && r.answer) || "").trim(),
      src = (!bookOnly && Array.isArray(r && r.sources) ? r.sources : [])
        .map(String)
        .filter(id => byId[id])
        .slice(0, 4);
    if (!ans) throw new Error("empty");
    const body = ans
      .split(/\n+/)
      .map(l => l.trim())
      .filter(Boolean);
    let h = '<p class="meta">' + esc(q) + "</p>",
      inList = false;
    for (const l of body) {
      const b = /^[-*•]\s+/.test(l);
      if (b && !inList) {
        h += "<ul>";
        inList = true;
      }
      if (!b && inList) {
        h += "</ul>";
        inList = false;
      }
      h += b ? "<li>" + esc(l.replace(/^[-*•]\s+/, "")) + "</li>" : "<p>" + esc(l) + "</p>";
    }
    if (inList) h += "</ul>";
    if (r && r.covered === false) h += '<p class="alert">The material read does not fully settle this. Check the rulebook.</p>';
    const pg = (Array.isArray(r && r.pages) ? r.pages : [])
      .map(n => parseInt(n, 10))
      .map(n => pages.find(p => p.printed === n))
      .filter(Boolean)
      .slice(0, 4);
    if (src.length || pg.length) h += "<h3>Based on</h3>";
    if (pg.length)
      h +=
        '<div class="srcs">' +
        pg
          .map(
            p =>
              '<button class="btn" data-pdfp="' +
              p.printed +
              '" data-book="' +
              p.key +
              '">' +
              esc(BOOKS[p.key].title) +
              ' <span class="sub">p. ' +
              p.printed +
              "</span></button>"
          )
          .join("") +
        "</div>";
    if (src.length)
      h +=
        '<div class="srcs">' +
        src
          .map(
            id =>
              '<button class="btn" data-open="' +
              esc(id) +
              '">' +
              esc(byId[id].title) +
              ' <span class="sub">p. ' +
              esc(byId[id].page) +
              "</span></button>"
          )
          .join("") +
        "</div>";
    h +=
      '<p class="sub">' +
      (bookOnly
        ? "Written by Claude from the text of your rulebook (pages " +
          pages.map(p => p.printed).join(", ") +
          " were read) and your current scene. This screen's summaries were not used."
        : pages.length
          ? "Written by Claude from your rulebook pages, the summaries, and your current scene."
          : "Written by Claude from the summaries and your current scene only. Open any page link and choose your rulebook PDF once, and future answers will read the actual pages too.") +
      ' Open a source to check it.</p><div class="trkBtns"><button class="btn pri" data-open="__ask">Ask another question</button></div>';
    closeDlg();
    showDrawer("Answer", h, "");
  } catch (e) {
    msg(
      e && e.code === "rate_limited"
        ? "Too many requests just now. Wait a minute and try again."
        : e && e.code === "not_granted"
          ? "Permission to ask Claude was not given, so there is no answer."
          : "That did not work. Try again, or reword the question."
    );
  }
  askBusy = false;
}
$("#dlgBody").addEventListener("click", ev => {
  if (ev.target.closest('[data-q="go"]')) askRun();
  const h = ev.target.closest("[data-ph]");
  if (h) {
    const a = playerHeld.splice(+h.dataset.ph, 1)[0];
    if (a) {
      playerQueue.push(a);
      playerPump();
      h.disabled = true;
      h.textContent = "Answering";
    }
  }
});
$("#dbody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-open]");
  if (!b) return;
  if (b.dataset.open === "__ask") {
    closeDetail();
    askDlg("");
  } else openDetail(b.dataset.open);
});
$("#dbody").addEventListener("click", ev => {
  const b = ev.target.closest("[data-pdfp]");
  if (b) showPdf(+b.dataset.pdfp, b.dataset.book);
});
$("#askBtn").onclick = () => askDlg("");

// ---- questions sent from players' devices (local table server only)
const PLAYER_SECTIONS = ["tasks", "conflict", "starships", "gear", "species", "talents"],
  PLAYER_MAX_PAGE = 314;
let playerQueue = [],
  playerBusy = false;
const playerLast = {};
const playerAskOn = () => {
  try {
    return localStorage.getItem("sta.playerAsk") !== "0";
  } catch (e) {
    return true;
  }
};
function playerReply(a, data) {
  return fetch("api/reply", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(Object.assign({cid: a.cid, rid: a.rid}, data))
  }).catch(() => {});
}
async function playerAnswer(a) {
  const q = String(a.q || "")
      .trim()
      .slice(0, 400),
    c = state.chars.find(x => x.id === a.charId && isCrew(x));
  if (!q) return {error: "The question was empty."};
  if (!sampler) return {error: "The GM's screen has no AI model set up, so it cannot answer questions."};
  let T = null;
  try {
    T = await getText("core");
  } catch (e) {}
  if (!T) return {error: "The GM's rulebook is not loaded yet, so questions cannot be answered."};
  const stems = askStems(q),
    off = BOOKS.core.offset,
    small = !!(local && local.aiKind === "local"),
    want = [];
  const top = pageFind("core", stems, 12)
      .map(x => x[1])
      .filter(p => p - off <= PLAYER_MAX_PAGE),
    via = askFind(q)
      .filter(e => PLAYER_SECTIONS.includes(e.section) && (e.book || "core") === "core" && e.page && e.page <= PLAYER_MAX_PAGE)
      .map(e => e.page + off);
  for (let i = 0; i < 5; i++) {
    if (top[i]) want.push(top[i]);
    if (via[i]) want.push(via[i]);
  }
  const pages = [...new Set(want)]
    .slice(0, small ? 3 : 5)
    .filter(p => T[p - 1])
    .map(p => ({printed: p - off, text: T[p - 1].slice(0, 7500)}));
  if (!pages.length) return {error: "No page of the rulebook matches that question. Try naming the rule."};
  const sc = c ? state.scenes.find(x => x.id === c.sceneId) : null,
    kv = o =>
      Object.entries(o || {})
        .map(([k, v]) => cap(k) + " " + v)
        .join(", ");
  const table =
    "Momentum pool " +
    state.momentum +
    " of 6. Threat pool " +
    state.threat +
    "." +
    (sc ? " Scene traits: " + (sc.traits.map(x => x.name + (x.potency > 1 ? " " + x.potency : "")).join(", ") || "none") + "." : "") +
    (c
      ? "\nThe player's character: " +
        c.name +
        "." +
        (c.stressMax ? " Stress " + c.stress + " of " + c.stressMax + "." : "") +
        (c.kind === "pc" ? " Determination " + c.det + "." : "") +
        " Attributes: " +
        kv(c.attributes) +
        ". Departments: " +
        kv(c.departments) +
        "." +
        (list(c.focuses).length ? " Focuses: " + c.focuses.join(", ") + "." : "") +
        (c.injuries.length ? " Injuries: " + c.injuries.map(j => j.name).join(", ") + "." : "")
      : "");
  const r = await sampler.json(
    "You are a rules assistant answering a player in a game of Star Trek Adventures, 2nd edition. Answer using ONLY the rulebook page text below, from the gamemaster's own copy, and the short table state. Do not use outside knowledge or rules from the 1st edition. If the pages do not settle the question, say so plainly. Do not reveal or guess anything about non-player characters, the gamemaster's plans, or other players' characters.\n\n" +
      "The page text was extracted from a two-column layout, so sentences from neighbouring columns or sidebars may be interleaved: rely only on what is clearly stated. Start with the direct answer in one sentence, then at most four short sentences or bullet lines (begin bullets with '- '). Use your own words: do not quote more than a few words from the rulebook. Give numbers exactly. Remind the player that the gamemaster has the final say only if the rules leave it to the gamemaster.\n\n" +
      'Reply with only a JSON object: {"answer": string, "pages": [printed page numbers you relied on, at most 4], "covered": true if the pages settle the question, otherwise false}\n\n' +
      "Question: " +
      q +
      "\n\nTable state:\n" +
      table +
      "\n\nRulebook page text:\n\n" +
      pages.map(p => "[Core Rulebook p. " + p.printed + "]\n" + p.text).join("\n\n"),
    {modelTier: "default", cache: false}
  );
  const ans = String((r && r.answer) || "").trim();
  if (!ans) return {error: "No answer came back. Try rewording the question."};
  return {
    answer: ans.slice(0, 2500),
    pages: (Array.isArray(r.pages) ? r.pages : [])
      .map(n => parseInt(n, 10))
      .filter(n => pages.some(p => p.printed === n))
      .slice(0, 4),
    covered: r.covered !== false
  };
}
async function playerPump() {
  if (playerBusy) return;
  playerBusy = true;
  while (playerQueue.length) {
    const a = playerQueue.shift();
    let out;
    try {
      out = await playerAnswer(a);
    } catch (e) {
      out = {error: "The answer could not be written just now. Try again in a moment."};
    }
    await playerReply(a, out);
  }
  playerBusy = false;
}
function playerAsk(a) {
  const who = (state.chars.find(x => x.id === a.charId) || {}).name || "A player",
    key = a.cid || a.charId || "x",
    now = Date.now();
  cur().note = who + " asked: " + String(a.q || "").slice(0, 160);
  save();
  renderScene();
  if (!playerAskOn()) return playerReply(a, {error: "The GM has turned off questions from players."});
  if (now - (playerLast[key] || 0) < 15000) return playerReply(a, {error: "Give it a few seconds before asking again."});
  playerLast[key] = now;
  if (playerQueue.length >= 6) return playerReply(a, {error: "Several questions are already waiting. Try again shortly."});
  if (local && local.aiKind === "claude") {
    playerHeld.push(a);
    return playerReply(a, {held: true});
  }
  playerQueue.push(a);
  playerPump();
}
const playerHeld = [];
