// ---- STA 2e Lifepath character builder (Core Rulebook pp. 97-141). Runs from a single file, offline; drafts stay on this device.
const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
// the rules themselves live in lifepath.js and rules.js (shared, tested by tools/rules_test.js)
const LPR = makeLifepath(LP, SPECIES),
  {A, D, F, spOf, spBonus, spAttrs, choiceOf, limits} = LPR;
const STEPS = [
  ["start", "Start"],
  ["species", "1 Species"],
  ["env", "2 Environment"],
  ["upb", "3 Upbringing"],
  ["car", "4 Career"],
  ["exp", "5 Experience"],
  ["ev", "6 Events"],
  ["fin", "7 Limits"],
  ["tal", "7 Talents"],
  ["per", "7 Personal"],
  ["done", "Done"]
];
const KEY = "sta.lifepath.draft";
let d = load(),
  step = d.step || "start";
function blank() {
  return {
    v: 1,
    step: "start",
    species: {},
    env: {},
    upb: {},
    car: {attrs: {}, minors: [], focuses: []},
    exp: {},
    ev: [{}, {}],
    fin: {moveA: [], plusA: [], moveD: [], plusD: [], talents: [], focuses: []}
  };
}
function load() {
  try {
    const x = JSON.parse(localStorage.getItem(KEY));
    if (x && x.v === 1) return Object.assign(blank(), x);
  } catch (e) {}
  return blank();
}
function save() {
  d.step = step;
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
}
// ---- campaign settings from the GM: the table server (/api/campaign), a campaign code, or a #campaign= link. Same rules as the GM screen (campaign.js).
const CKEY = "sta.lifepath.campaign";
let camp = (() => {
  try {
    const x = JSON.parse(localStorage.getItem(CKEY));
    return x && x.v === 1 ? x : null;
  } catch (e) {
    return null;
  }
})();
function setCamp(c, source) {
  camp = c ? Object.assign({}, c, {source}) : null;
  try {
    if (camp) localStorage.setItem(CKEY, JSON.stringify(camp));
    else localStorage.removeItem(CKEY);
  } catch (e) {}
}
function campFromCode(text) {
  const o = unpackCode("STA2E-CAMPAIGN:", text);
  return o && o.v === 1 ? o : null;
}
const spAllowed = s => campSpeciesOk(camp, s),
  envAllowed = e => campEnvOk(camp, e),
  carAllowed = c => campCareerOk(camp, c);
const evStatus = E => campEventStatus(camp, E, d.fin.age);
function campText() {
  const hw = LP.environments.filter(e => e.book === "c24" && envAllowed(e)).map(e => e.name);
  return (
    (camp.year ? "Campaign year " + camp.year + ". " : "") +
    SPECIES.filter(spAllowed).length +
    " species allowed. " +
    "From the 24th Century Campaign Guide: " +
    (hw.length ? hw.join(", ") + " as homeworlds" : "no homeworlds") +
    "; " +
    (camp.vigilante === false ? "no Vigilante career" : "the Vigilante career") +
    "; " +
    (camp.history === false
      ? "no historical events."
      : "historical events" + (camp.year ? " up to " + camp.year + ", if your character was at least " + (camp.minAge || 18) : "") + ".")
  );
}

// ---- the draft's numbers and issues (lifepath.js)
const envAttrOpts = (env, sp) => LPR.envAttrOpts(d, env, sp);
function derive() {
  return LPR.derive(d, camp);
}

// ---- rulebooks on this device (optional), for page links
const BOOKS = {core: "Core Rulebook", species: "Species Sourcebook", c24: "24th Century Campaign Guide"};
// options from the 24th Century Campaign Guide carry book: "c24" and have no roll: they are chosen, never rolled
const EV_GROUPS = [
  ["Core Rulebook (roll or choose)", x => !x.book],
  ["24th Century history, 2311 to 2379", x => x.book === "c24" && x.era !== "after"],
  ["After the TNG era, 2384 to 2387 (ask your GM)", x => x.book === "c24" && x.era === "after"]
];
const fromBook = (list, book) => list.filter(x => (x.book || "core") === book);
const bookHead = '<h3 class="eraHead">From the 24th Century Campaign Guide <span class="sub">(choose instead of rolling)</span></h3>';
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const o = indexedDB.open("sta-builder-books", 1);
    o.onupgradeneeded = () => o.result.createObjectStore("books");
    o.onerror = () => rej(o.error);
    o.onsuccess = () => {
      const tx = o.result.transaction("books", mode),
        st = tx.objectStore("books"),
        q = fn(st);
      tx.oncomplete = () => res(q && q.result);
      tx.onerror = () => rej(tx.error);
    };
  });
}
const bookGet = k => idb("readonly", s => s.get(k)).catch(() => null);
let lib = null,
  docs = {},
  view = null;
async function pdfLib() {
  if (lib) return lib;
  if (!PDFLIB) throw new Error("no viewer");
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = URL.createObjectURL(new Blob([PDFLIB], {type: "text/javascript"}));
    s.onload = res;
    s.onerror = rej;
    document.head.appendChild(s);
  });
  lib = window.pdfjsLib;
  lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([PDFWORKER], {type: "text/javascript"}));
  return lib;
}
async function openPage(p, book) {
  const blob = await bookGet(book);
  if (!blob)
    return dlg(
      "<h2>" +
        esc(BOOKS[book]) +
        ", p. " +
        p +
        "</h2><p>Add your own copy of the " +
        esc(BOOKS[book]) +
        " under <b>My rulebooks</b> and this link opens the page.</p>"
    );
  dlg(
    "<h2>" +
      esc(BOOKS[book]) +
      '</h2><div class="row"><button class="btn" data-pv="-1">Previous</button><span id="pvN" class="sub"></span><button class="btn" data-pv="1">Next</button></div><div id="pv"><p class="sub">Opening the page…</p></div>'
  );
  try {
    const L = await pdfLib();
    docs[book] = docs[book] || (await L.getDocument({data: await blob.arrayBuffer()}).promise);
    view = {book, page: p + 4};
    drawPage();
  } catch (e) {
    $("#pv").innerHTML = '<p class="alert">This device could not open the PDF. Try on a computer, or use the page number in your book.</p>';
  }
}
async function drawPage() {
  const doc = docs[view.book],
    n = Math.max(1, Math.min(doc.numPages, view.page));
  view.page = n;
  $("#pvN").textContent = "Page " + (n - 4);
  const pg = await doc.getPage(n),
    w = Math.min(innerWidth - 60, 720),
    vp0 = pg.getViewport({scale: 1}),
    sc = (w / vp0.width) * (devicePixelRatio || 1),
    vp = pg.getViewport({scale: sc});
  const cv = document.createElement("canvas");
  cv.width = vp.width;
  cv.height = vp.height;
  await pg.render({canvasContext: cv.getContext("2d"), viewport: vp}).promise;
  $("#pv").replaceChildren(cv);
}
async function booksDlg() {
  const have = {};
  for (const k in BOOKS) have[k] = !!(await bookGet(k));
  dlg(
    "<h2>My rulebooks</h2><p>Optional. Pick your own PDFs and the page links in this builder open them. They stay on this device; nothing is uploaded.</p>" +
      Object.entries(BOOKS)
        .map(
          ([k, n]) =>
            '<label for="bk-' +
            k +
            '">' +
            esc(n) +
            (have[k] ? ' <span class="ok" style="display:inline;padding:2px 8px">added</span>' : "") +
            '</label><input type="file" accept="application/pdf" id="bk-' +
            k +
            '" data-book="' +
            k +
            '">'
        )
        .join("") +
      '<p class="sub">The Core Rulebook is large, so the first page can take a while to open on a phone.</p><p id="bkMsg" class="sub" aria-live="polite"></p>'
  );
}
document.addEventListener("change", async ev => {
  const f = ev.target.closest("[data-book]");
  if (!f || !f.files[0]) return;
  $("#bkMsg").textContent = "Saving " + BOOKS[f.dataset.book] + " on this device…";
  try {
    await idb("readwrite", s => s.put(f.files[0], f.dataset.book));
    delete docs[f.dataset.book];
    $("#bkMsg").textContent = BOOKS[f.dataset.book] + " added.";
  } catch (e) {
    $("#bkMsg").textContent = "This browser would not store the file. Page numbers still work with your printed or PDF copy.";
  }
});
const pg = (p, book) =>
  p
    ? '<button class="pg" data-page="' +
      p +
      '" data-bk="' +
      (book || "core") +
      '" aria-label="Open ' +
      esc(BOOKS[book || "core"]) +
      " page " +
      p +
      '">p. ' +
      p +
      "</button>"
    : "";
const spBook = s => (s && s.book === "core" ? "core" : "species");
// TNG-era grouping (data/species_era.json, from Memory Alpha). Other eras stay hidden unless asked for, searched for, or already chosen.
const ERAS = [
  ["tng", "Seen in the TNG era"],
  ["after", "Seen just after it: Lower Decks and Prodigy (2380 to 2385)"],
  ["other", "Seen in other eras"]
];
const spVisible = (s, q, all) =>
  camp && camp.species
    ? (spAllowed(s) || s.id === d.species.id) && (!q || s.name.toLowerCase().includes(q))
    : q
      ? s.name.toLowerCase().includes(q)
      : s.era !== "other" || all || s.id === d.species.id;

// ---- small UI helpers
function dlg(h) {
  $("#dlgBody").innerHTML = h;
  if (!$("#dlg").open) $("#dlg").showModal();
}
$("#dlgClose").onclick = () => $("#dlg").close();
$("#booksBtn").onclick = booksDlg;
const pick = (key, val, on, label, dis) =>
  '<button type="button" class="pick" data-set="' +
  key +
  '" data-val="' +
  esc(val) +
  '" aria-pressed="' +
  !!on +
  '"' +
  (dis ? " disabled" : "") +
  ">" +
  esc(label || cap(val)) +
  "</button>";
const opt = (key, o, on, extra) =>
  '<button type="button" class="opt" data-set="' +
  key +
  '" data-val="' +
  esc(o.id) +
  '" aria-pressed="' +
  !!on +
  '"><b>' +
  esc(o.name) +
  (o.roll ? ' <span class="sub" style="display:inline">' + (Array.isArray(o.roll) ? o.roll.join("–") : o.roll) + "</span>" : "") +
  '</b><span class="sub">' +
  esc(o.summary || "") +
  "</span>" +
  (extra || "") +
  "</button>";
const txt = (key, label, val, ph, hint) =>
  '<label for="t-' +
  key +
  '">' +
  esc(label) +
  '</label><input type="text" id="t-' +
  key +
  '" data-text="' +
  key +
  '" value="' +
  esc(val || "") +
  '" placeholder="' +
  esc(ph || "") +
  '" maxlength="120">' +
  (hint ? '<p class="sub">' + esc(hint) + "</p>" : "");
const sugg = (key, list) =>
  '<div class="sugg">' +
  list.map(f => '<button type="button" data-sugg="' + key + '" data-val="' + esc(f) + '">' + esc(f) + "</button>").join("") +
  "</div>";
const issues = st => {
  const r = derive();
  return r.issues[st] || [];
};
function getPath(p) {
  return p.split(".").reduce((o, k) => (o == null ? o : o[k]), d);
}
function setPath(p, v) {
  const ks = p.split("."),
    last = ks.pop();
  const o = ks.reduce((o, k) => (o[k] = o[k] ?? (/^\d+$/.test(k) ? {} : {})), d);
  o[last] = v;
}

// ---- plain meanings for new players (our own summaries)
const MEAN = {
  control: "Precision, discipline and self-control.",
  daring: "Boldness, quick reactions, taking risks.",
  fitness: "Strength, stamina and toughness. Your Stress equals it.",
  insight: "Intuition, empathy, reading people and situations.",
  presence: "Charisma, leadership, force of personality.",
  reason: "Logic, knowledge and analysis.",
  command: "Leading, persuading, diplomacy.",
  conn: "Piloting ships and vehicles, navigation, Starfleet procedure.",
  engineering: "Building, repairing and understanding technology.",
  medicine: "Healing, biology and psychology.",
  science: "Research, sensors and scientific knowledge.",
  security: "Combat, tactics, investigation and protection."
};
const MEANINGS =
  '<details class="sheet"><summary>What the attributes and departments mean</summary><p class="sub">Every roll uses one attribute (how you act) plus one department (what you know). Both are added together into the number you roll under.</p>' +
  "<p><b>Attributes</b></p>" +
  A.map(a => '<p class="sub"><b>' + cap(a) + ":</b> " + MEAN[a] + "</p>").join("") +
  "<p><b>Departments</b></p>" +
  D.map(x => '<p class="sub"><b>' + cap(x) + ":</b> " + MEAN[x] + "</p>").join("") +
  "</details>";
// ---- the steps
function sheetBox(r) {
  const cell = (k, v, base, bad) =>
    '<span class="' +
    (bad ? "bad" : v > base ? "up" : "") +
    '" title="' +
    esc((r.src[base === 7 ? "at" : "dp"][k] || []).join(", ")) +
    '"><span>' +
    cap(k) +
    "</span><b>" +
    v +
    "</b></span>";
  return (
    '<details class="sheet"' +
    (innerWidth > 700 ? " open" : "") +
    '><summary>Your character so far</summary><p class="sub">Attributes start at 7 and departments at 1. Raised ones are highlighted.</p>' +
    '<div class="grid6">' +
    A.map(a => cell(a, r.at[a], 7, r.at[a] > r.aMax)).join("") +
    '</div><div class="grid6">' +
    D.map(x => cell(x, r.dp[x], 1, r.dp[x] > r.dMax)).join("") +
    "</div>" +
    '<p class="sub">Attributes total ' +
    r.totA +
    " of " +
    F.attrTotal +
    ", departments " +
    r.totD +
    " of " +
    F.deptTotal +
    ". Stress " +
    r.stress +
    ".</p>" +
    (r.traits.filter(Boolean).length ? '<p class="sub">Traits: ' + r.traits.filter(Boolean).map(esc).join(", ") + "</p>" : "") +
    (r.focuses.filter(Boolean).length ? '<p class="sub">Focuses: ' + r.focuses.filter(Boolean).map(esc).join(", ") + "</p>" : "") +
    (r.values.filter(Boolean).length ? '<p class="sub">Values: ' + r.values.filter(Boolean).map(esc).join("; ") + "</p>" : "") +
    "</details>"
  );
}
function rollBtn(what) {
  return '<button type="button" class="btn" data-roll="' + what + '">Roll a d20</button>';
}
const VIEWS = {
  start() {
    const has = d.species.id || d.env.id || d.car.id;
    return (
      "<h2>Build a character with the Lifepath</h2><p>Seven steps, each a choice. You can pick every option yourself or roll a d20 for any step and keep or ignore the result. Your progress is saved on this device as you go.</p>" +
      '<p class="sub">Everything here follows the Core Rulebook, chapter 4. Descriptions are summaries; add your PDF under <b>My rulebooks</b> to open the real pages. ' +
      pg(97) +
      "</p>" +
      (has
        ? '<div class="ok">You have a character in progress. Tap Next to carry on, or start again.</div><div class="row"><button class="btn" data-act="reset">Start a new character</button></div>'
        : "") +
      "<h3>Your GM's campaign</h3>" +
      (camp
        ? '<div class="ok">' +
          esc(campText()) +
          "</div>" +
          (camp.source === "table"
            ? '<p class="sub">Set by your GM at the table.</p>'
            : '<div class="row"><button class="btn" data-act="campOff">Remove campaign settings</button></div>')
        : '<p class="sub">If your GM gave you a campaign code, paste it here. It limits the choices to what fits the campaign. At the table, the builder picks up the GM\'s settings by itself.</p><label for="campIn">Campaign code</label><textarea id="campIn" placeholder="STA2E-CAMPAIGN:..."></textarea><div class="row"><button class="btn" data-act="campOn">Use this code</button></div><p id="campMsg" class="sub" aria-live="polite"></p>') +
      "<h3>When you finish</h3><p>You get a character file and a short code. Bring either to the table: on the player page, tap <b>Load my character</b>, and the GM approves it.</p>"
    );
  },
  species() {
    const r = derive(),
      sp = r.species,
      b = spBonus(sp),
      q = (d.species.q || "").toLowerCase(),
      all = !!d.species.all;
    const panel = sp
      ? '<div class="sheet" id="spPanel"><b>' +
        esc(sp.name) +
        "</b> " +
        pg(sp.page, spBook(sp)) +
        '<p class="sub">Trait: ' +
        esc(sp.trait || sp.name) +
        ". " +
        esc(sp.attributes) +
        ".</p>" +
        (sp.ability ? "<p><b>" + esc(sp.ability.name) + ":</b> " + esc(sp.ability.text) + "</p>" : "") +
        (sp.seen && sp.seen.length
          ? '<p class="sub">On screen in: ' +
            esc(sp.seen.join(", ")) +
            "." +
            (sp.eraNote ? " " + esc(sp.eraNote) : "") +
            " (Memory Alpha)</p>"
          : "") +
        (b.choose
          ? "<p><b>Choose " +
            b.choose +
            ':</b></p><div class="row">' +
            b.from
              .map(a =>
                pick(
                  "species.pick",
                  a,
                  (d.species.pick || []).includes(a),
                  cap(a),
                  !(d.species.pick || []).includes(a) && (d.species.pick || []).length >= b.choose
                )
              )
              .join("") +
            "</div>"
          : "") +
        "</div>"
      : "";
    const item = s => {
      const hide = !spVisible(s, q, all);
      return (
        opt(
          "species.id",
          {id: s.id, name: s.name, summary: s.summary},
          s.id === d.species.id,
          '<span class="sub">' +
            esc(s.attributes) +
            " · " +
            (s.book === "core" ? "Core" : "Species Sourcebook") +
            "</span>" +
            (s.era !== "tng" && s.seen && s.seen.length ? '<span class="sub eraTag">Seen in ' + esc(s.seen.join(", ")) + "</span>" : "")
        ).replace("<button ", '<button data-era="' + s.era + '"' + (hide ? " hidden" : "") + " ") + (s.id === d.species.id ? panel : "")
      );
    };
    const list = ERAS.map(([era, label]) => {
      const L = SPECIES.filter(s => s.era === era);
      return (
        '<h3 class="eraHead" data-erah="' +
        era +
        '"' +
        (L.some(s => spVisible(s, q, all)) ? "" : " hidden") +
        ">" +
        label +
        "</h3>" +
        L.map(item).join("")
      );
    }).join("");
    return (
      "<h2>Step 1: Species</h2><p>Start at 7 in every attribute and 1 in every department. Your species gives a trait, +1 to three attributes, and a Species Ability. " +
      pg(99) +
      "</p>" +
      MEANINGS +
      '<p class="sub">Species seen in the TNG era come first. The Species Sourcebook says any species can appear in any era if your group agrees ' +
      pg(4, "species") +
      ".</p>" +
      (camp && camp.species
        ? '<p class="ok">Your GM\'s campaign allows ' + SPECIES.filter(spAllowed).length + " species.</p>"
        : '<label class="chk"><input type="checkbox" data-spall="1"' +
          (all ? " checked" : "") +
          "> Show species from other eras (ask your GM)</label>") +
      '<label for="t-spq">Find a species</label><input type="text" id="t-spq" data-text="species.q" value="' +
      esc(d.species.q || "") +
      '" placeholder="Type a name (searches every era)"><div class="opts" id="spList">' +
      list +
      "</div>"
    );
  },
  env() {
    const r = derive(),
      e = LP.environments.find(x => x.id === d.env.id),
      sp = r.species;
    let h =
      "<h2>Step 2: Environment</h2><p>Where you grew up. You gain a value, +1 to an attribute and +1 to a department. " +
      pg(115) +
      '</p><div class="row">' +
      rollBtn("env") +
      '<span id="rollOut" class="sub" aria-live="polite">' +
      esc(d.env.rolled || "") +
      '</span></div><div class="opts">' +
      fromBook(LP.environments, "core")
        .map(x => opt("env.id", x, x.id === d.env.id))
        .join("") +
      "</div>" +
      (fromBook(LP.environments, "c24").filter(x => envAllowed(x) || x.id === d.env.id).length
        ? bookHead +
          '<p class="sub">Specific worlds, open to any species. ' +
          pg(8, "c24") +
          '</p><div class="opts">' +
          fromBook(LP.environments, "c24")
            .filter(x => envAllowed(x) || x.id === d.env.id)
            .map(x => opt("env.id", x, x.id === d.env.id))
            .join("") +
          "</div>"
        : "");
    if (e) {
      h += "<h3>" + esc(e.name) + " " + pg(e.page, e.book) + "</h3>";
      if (e.attr.special === "otherSpecies")
        h +=
          '<label for="envOther">The species that raised you</label><select id="envOther" data-sel="env.other"><option value="">Choose</option>' +
          ERAS.map(
            ([era, label]) =>
              '<optgroup label="' +
              esc(label) +
              '">' +
              SPECIES.filter(s => s.era === era && (!sp || s.id !== sp.id))
                .map(s => '<option value="' + s.id + '"' + (s.id === d.env.other ? " selected" : "") + ">" + esc(s.name) + "</option>")
                .join("") +
              "</optgroup>"
          ).join("") +
          "</select>";
      const ao = envAttrOpts(e, sp);
      h +=
        '<p>Attribute +1:</p><div class="row">' +
        (ao.length
          ? ao.map(a => pick("env.attr", a, d.env.attr === a)).join("")
          : '<span class="sub">' +
            (e.attr.special === "speciesAttr" ? "Pick your species first." : "Pick a species above first.") +
            "</span>") +
        "</div>";
      h += '<p>Department +1:</p><div class="row">' + e.dept.map(x => pick("env.dept", x, d.env.dept === x)).join("") + "</div>";
      h += txt("env.value", "Value (you can leave this for later)", d.env.value, "", e.valueHint);
    }
    return h;
  },
  upb() {
    const u = LP.upbringings.find(x => x.id === d.upb.id);
    let h =
      "<h2>Step 3: Upbringing</h2><p>Your family, education and early influences, and whether you accepted them or rebelled. 3 attribute points, +1 department, a focus and a talent. " +
      pg(117) +
      '</p><div class="row">' +
      rollBtn("upb") +
      '<span id="rollOut" class="sub" aria-live="polite">' +
      esc(d.upb.rolled || "") +
      '</span></div><div class="opts">' +
      LP.upbringings.map(x => opt("upb.id", x, x.id === d.upb.id)).join("") +
      "</div>";
    if (u) {
      const bon = o =>
        Object.entries(o)
          .map(([a, n]) => cap(a) + " +" + n)
          .join(", ");
      h +=
        "<h3>" +
        esc(u.name) +
        " " +
        pg(u.page) +
        '</h3><div class="opts">' +
        '<button type="button" class="opt" data-set="upb.mode" data-val="accept" aria-pressed="' +
        (d.upb.mode === "accept") +
        '"><b>Accepted it: ' +
        bon(u.accept) +
        '</b><span class="sub">' +
        esc(u.acceptText) +
        "</span></button>" +
        '<button type="button" class="opt" data-set="upb.mode" data-val="rebel" aria-pressed="' +
        (d.upb.mode === "rebel") +
        '"><b>Rebelled: ' +
        bon(u.rebel) +
        '</b><span class="sub">' +
        esc(u.rebelText) +
        "</span></button></div>" +
        '<p>Department +1:</p><div class="row">' +
        u.dept.map(x => pick("upb.dept", x, d.upb.dept === x)).join("") +
        "</div>" +
        txt("upb.focus", "Focus", d.upb.focus, "Something related to how you grew up") +
        sugg("upb.focus", u.focuses) +
        '<p class="sub">You also gain a talent. You pick all your talents in Step 7, once your numbers are final.</p>';
    }
    return h;
  },
  car() {
    const c = LP.careers.find(x => x.id === d.car.id),
      r = derive();
    let h =
      "<h2>Step 4: Career Path</h2><p>Your training and profession: a trait, a value, 3 attribute points, +2 to a major department and +1 to two others, three focuses and a talent. " +
      pg(120) +
      '</p><div class="row">' +
      rollBtn("car") +
      '<span id="rollOut" class="sub" aria-live="polite">' +
      esc(d.car.rolled || "") +
      '</span></div><div class="opts">' +
      fromBook(LP.careers, "core")
        .map(x => opt("car.id", x, x.id === d.car.id))
        .join("") +
      "</div>" +
      (fromBook(LP.careers, "c24").filter(x => carAllowed(x) || x.id === d.car.id).length
        ? bookHead +
          '<div class="opts">' +
          fromBook(LP.careers, "c24")
            .filter(x => carAllowed(x) || x.id === d.car.id)
            .map(x => opt("car.id", x, x.id === d.car.id))
            .join("") +
          "</div>"
        : "");
    if (c) {
      const ap = d.car.attrs || {},
        used = Object.values(ap).reduce((s, n) => s + n, 0);
      h +=
        "<h3>" +
        esc(c.name) +
        " " +
        pg(c.page, c.book) +
        "</h3>" +
        txt("car.trait", "Trait", d.car.trait || c.trait, c.trait, c.traitNote) +
        txt("car.value", "Value (you can leave this for later)", d.car.value, "", c.valueHint) +
        "<p>Attribute points: " +
        (3 - used) +
        " left. Either +1 to three attributes, or +2 to one and +1 to another." +
        (c.attrNeed ? " At least one must be " + c.attrNeed.map(cap).join(" or ") + "." : "") +
        "</p>" +
        '<div class="grid6 pts">' +
        A.map(
          a =>
            "<span><span>" +
            cap(a) +
            " " +
            (ap[a] ? "+" + ap[a] : "") +
            '</span><span><button type="button" class="pick" data-cap="' +
            a +
            '" data-n="-1" aria-label="Less ' +
            a +
            '"' +
            (ap[a] ? "" : " disabled") +
            '>−</button> <button type="button" class="pick" data-cap="' +
            a +
            '" data-n="1" aria-label="More ' +
            a +
            '"' +
            (used >= 3 || (ap[a] || 0) >= 2 ? " disabled" : "") +
            ">+</button></span></span>"
        ).join("") +
        "</div>" +
        MEANINGS +
        '<p>Major department (+2): the subject you trained hardest in.</p><div class="row">' +
        c.major.map(x => pick("car.major", x, d.car.major === x)).join("") +
        "</div>" +
        '<p>Two other departments (+1 each):</p><div class="row">' +
        D.filter(x => x !== d.car.major)
          .map(x =>
            pick(
              "car.minors",
              x,
              (d.car.minors || []).includes(x),
              cap(x),
              !(d.car.minors || []).includes(x) && (d.car.minors || []).length >= 2
            )
          )
          .join("") +
        "</div>" +
        (c.cap4 ? '<p class="sub">No department may go above 4 at this step.</p>' : "") +
        (c.swap
          ? "<details" +
            (d.car.swapFrom ? " open" : "") +
            '><summary class="sub" style="cursor:pointer;min-height:32px">Optional: move a point between departments</summary><p class="sub">Lower one department you didn\'t raise in this step by 1, and add it to one you didn\'t raise either.</p>' +
            '<p>Take 1 from:</p><div class="row">' +
            D.filter(x => x !== d.car.major && !(d.car.minors || []).includes(x))
              .map(x => pick("car.swapFrom", x, d.car.swapFrom === x))
              .join("") +
            "</div>" +
            '<p>Give it to:</p><div class="row">' +
            D.filter(x => x !== d.car.major && !(d.car.minors || []).includes(x) && x !== d.car.swapFrom)
              .map(x => pick("car.swapTo", x, d.car.swapTo === x))
              .join("") +
            "</div></details>"
          : "") +
        '<h3>Three focuses</h3><p class="sub">At least one should fit this career.</p>' +
        [0, 1, 2].map(i => txt("car.focuses." + i, "Focus " + (i + 1), (d.car.focuses || [])[i], "")).join("") +
        sugg("car.focuses", c.focuses) +
        '<p class="sub">You also gain a talent, picked in Step 7.</p>';
    }
    return h;
  },
  exp() {
    const e = LP.experience.find(x => x.id === d.exp.id);
    let h =
      "<h2>Step 5: Experience</h2><p>How far along your career you are. You gain a value and a talent. Choose this rather than rolling. " +
      pg(127) +
      '</p><div class="opts">' +
      LP.experience.map(x => opt("exp.id", x, x.id === d.exp.id)).join("") +
      "</div>";
    if (e) {
      const t = LP.experienceTalents.find(x => x.id === e.talent);
      h +=
        "<h3>" +
        esc(e.name) +
        " " +
        pg(e.page) +
        "</h3>" +
        txt("exp.value", "Value (you can leave this for later)", d.exp.value, "", e.value) +
        (t
          ? "<p><b>Talent: " + esc(t.name) + ".</b> " + esc(t.text) + " " + pg(t.page) + "</p>"
          : '<p class="sub">Talent: any one you qualify for, picked in Step 7.</p>') +
        (e.id === "novice"
          ? '<p>Untapped Potential attribute:</p><div class="row">' +
            A.map(a => pick("exp.untapped", a, d.exp.untapped === a)).join("") +
            "</div>"
          : "");
    }
    return h;
  },
  ev() {
    let h =
      "<h2>Step 6: Career Events</h2><p>Two turning points in your career. Each gives +1 to an attribute, +1 to a department and a focus, and sometimes an optional trait. " +
      pg(128) +
      "</p>" +
      (camp && camp.history === false
        ? ""
        : '<p class="sub">You can also pick a real moment in 24th-century history instead (24th Century Campaign Guide ' +
          pg(12, "c24") +
          "). Those are chosen, never rolled.</p>") +
      (camp && camp.year && camp.history !== false
        ? txt(
            "fin.age",
            "How old is your character in " + camp.year + "?",
            d.fin.age,
            "For example, 28",
            "Your GM's campaign is set in " + camp.year + ". Your age decides which historical events you were old enough to take part in."
          )
        : "");
    [0, 1].forEach(i => {
      const e = (d.ev[i] = d.ev[i] || {}),
        E = LP.careerEvents.find(x => x.id === e.id);
      h +=
        "<h3>Event " +
        (i + 1) +
        '</h3><div class="row">' +
        rollBtn("ev" + i) +
        '<span class="sub" aria-live="polite">' +
        esc(e.rolled || "") +
        "</span></div>" +
        '<label for="ev' +
        i +
        '">Career event</label><select id="ev' +
        i +
        '" data-sel="ev.' +
        i +
        '.id"><option value="">Choose</option>' +
        EV_GROUPS.map(([label, keep]) => {
          const L = LP.careerEvents.filter(keep).filter(x => evStatus(x).show || x.id === e.id);
          return L.length
            ? '<optgroup label="' +
                esc(label) +
                '">' +
                L.map(x => {
                  const st = evStatus(x);
                  return (
                    '<option value="' +
                    x.id +
                    '"' +
                    (x.id === e.id ? " selected" : "") +
                    ((d.ev[1 - i] && d.ev[1 - i].id === x.id) || (!st.ok && x.id !== e.id) ? " disabled" : "") +
                    ">" +
                    (x.roll ? x.roll + ". " : esc(x.years) + ": ") +
                    esc(x.name) +
                    (st.at != null ? " (you were " + (st.at < 0 ? "not born" : st.at) + ")" : "") +
                    "</option>"
                  );
                }).join("") +
                "</optgroup>"
            : "";
        }).join("") +
        "</select>";
      if (E) {
        const choose = (key, v, all, cur) =>
          Array.isArray(v)
            ? '</p><div class="row">' + v.map(a => pick(key, a, cur === a)).join("") + "</div>"
            : v === "any"
              ? '</p><div class="row">' + all.map(a => pick(key, a, cur === a)).join("") + "</div>"
              : "<b>" + cap(v) + " +1</b></p>";
        const st = evStatus(E);
        h +=
          (E.years
            ? "<p><b>" +
              esc(E.years) +
              '.</b> <span class="sub">' +
              (!st.ok
                ? "Not open to you: " + esc(st.why)
                : st.at != null
                  ? "Your character was " + st.at + (E.end > E.start ? " by its end" : "") + "."
                  : "Your character must be old enough to have been there" +
                    (E.era === "after" && !(camp && camp.year) ? ", and it's after the TNG era: ask your GM" : "") +
                    ".") +
              "</span></p>"
            : "") +
          '<p class="sub">' +
          esc(E.summary) +
          " " +
          pg(E.page, E.book) +
          (E.note ? " " + esc(E.note) : "") +
          "</p>" +
          "<p>Attribute" +
          (Array.isArray(E.attr) ? " (choose one)" : "") +
          ": " +
          choose("ev." + i + ".attr", E.attr, A, e.attr) +
          "<p>Department" +
          (Array.isArray(E.dept) ? " (choose one)" : "") +
          ": " +
          choose("ev." + i + ".dept", E.dept, D, e.dept) +
          txt("ev." + i + ".focus", "Focus", e.focus, "") +
          sugg("ev." + i + ".focus", E.focuses) +
          (E.trait ? txt("ev." + i + ".trait", "Optional trait", e.trait, E.trait) : "");
      }
    });
    return h;
  },
  fin() {
    const r = derive(),
      fa = r.fixA,
      fd = r.fixD;
    let h =
      "<h2>Step 7: Finishing Touches</h2><p>A final value, numbers brought within the limits, then +1 to two attributes and two departments. Talents and personal details come next. " +
      pg(132) +
      "</p>";
    h +=
      txt("fin.value", "Final value", d.fin.value, "", "Something about your past, or a bond with someone or something.") +
      sugg("fin.value", LP.sampleValues);
    const emptyV = r.values.filter(v => !v).length - (d.fin.value ? 0 : 1);
    if (emptyV > 0)
      h +=
        '<p class="sub">' +
        emptyV +
        " earlier value" +
        (emptyV > 1 ? "s are" : " is") +
        " still blank. You can go back and fill them in, or leave them to decide in play.</p>";
    h +=
      '<h3>Attributes</h3><p class="sub">Limit ' +
      r.aMax +
      ", and only one at " +
      r.aMax +
      (r.untapped ? " (Untapped Potential)" : "") +
      ".</p>";
    if (fa.atMax.length > 1)
      h +=
        "<p>Several attributes reached " +
        r.aMax +
        '. Which one keeps it?</p><div class="row">' +
        fa.atMax.map(a => pick("fin.keepA", a, (d.fin.keepA || fa.atMax[0]) === a)).join("") +
        "</div>";
    if (fa.points)
      h +=
        "<p>" +
        fa.points +
        " attribute point" +
        (fa.points > 1 ? "s were" : " was") +
        " over the limit and came off. Tap where " +
        (fa.points > 1 ? "they go" : "it goes") +
        " (" +
        (d.fin.moveA || []).length +
        " of " +
        fa.points +
        ' placed):</p><div class="row">' +
        A.map(
          a => '<button type="button" class="pick" data-move="moveA" data-val="' + a + '">' + cap(a) + " " + r.at[a] + "</button>"
        ).join("") +
        '<button type="button" class="lnk" data-act="clearMoveA">Clear</button></div>';
    h +=
      '<p>+1 to two attributes:</p><div class="row">' +
      A.map(a =>
        pick(
          "fin.plusA",
          a,
          (d.fin.plusA || []).includes(a),
          cap(a) + " " + r.at[a],
          !(d.fin.plusA || []).includes(a) && (d.fin.plusA || []).length >= 2
        )
      ).join("") +
      "</div>";
    h += '<h3>Departments</h3><p class="sub">Limit ' + r.dMax + ", and only one at " + r.dMax + ".</p>";
    if (fd.atMax.length > 1)
      h +=
        "<p>Several departments reached " +
        r.dMax +
        '. Which one keeps it?</p><div class="row">' +
        fd.atMax.map(x => pick("fin.keepD", x, (d.fin.keepD || fd.atMax[0]) === x)).join("") +
        "</div>";
    if (fd.points)
      h +=
        "<p>" +
        fd.points +
        " department point" +
        (fd.points > 1 ? "s were" : " was") +
        " over the limit and came off. Tap where " +
        (fd.points > 1 ? "they go" : "it goes") +
        " (" +
        (d.fin.moveD || []).length +
        " of " +
        fd.points +
        ' placed):</p><div class="row">' +
        D.map(
          x => '<button type="button" class="pick" data-move="moveD" data-val="' + x + '">' + cap(x) + " " + r.dp[x] + "</button>"
        ).join("") +
        '<button type="button" class="lnk" data-act="clearMoveD">Clear</button></div>';
    h +=
      '<p>+1 to two departments:</p><div class="row">' +
      D.map(x =>
        pick(
          "fin.plusD",
          x,
          (d.fin.plusD || []).includes(x),
          cap(x) + " " + r.dp[x],
          !(d.fin.plusD || []).includes(x) && (d.fin.plusD || []).length >= 2
        )
      ).join("") +
      "</div>";
    return h;
  },
  tal() {
    const r = derive();
    let h = "<h2>Step 7: Talents and focuses</h2><p>A finished character has six focuses and four talents. " + pg(132) + "</p>";
    const nf = r.focuses.filter(Boolean).length - (d.fin.focuses || []).filter(Boolean).length;
    if (nf < F.focuses)
      h +=
        "<h3>Focuses</h3><p>You need " +
        (F.focuses - nf) +
        " more:</p>" +
        Array.from({length: F.focuses - nf}, (_, i) => txt("fin.focuses." + i, "Focus", (d.fin.focuses || [])[i], "")).join("");
    h +=
      "<h3>Talents</h3>" +
      (r.talentsAuto.length
        ? '<p class="sub">From Experience: ' +
          r.talentsAuto.map(t => esc((LP.experienceTalents.find(x => x.id === t) || {}).name)).join(", ") +
          ".</p>"
        : "") +
      "<p>Choose " +
      r.talentNeed +
      " (" +
      (d.fin.talents || []).length +
      " chosen). Ones you qualify for come first.</p>" +
      talentList(r);
    return h;
  },
  per() {
    const r = derive();
    let h =
      "<h2>Step 7: Personal details</h2><p>Who your character is. Role and rank are often decided with the rest of the group. " +
      pg(132) +
      "</p>";
    h +=
      "" +
      txt("fin.name", "Name", d.fin.name, "") +
      txt("fin.pronouns", "Pronouns", d.fin.pronouns, "") +
      txt("fin.age", "Age (optional)", d.fin.age, "", camp && camp.year ? "In " + camp.year + ", your GM's campaign year." : "") +
      txt("fin.pastime", "Pastime (optional)", d.fin.pastime, "", "A hobby or passion off duty.") +
      sugg("fin.pastime", LP.samplePastimes) +
      '<label for="role">Role (often decided with the group)</label><select id="role" data-sel="fin.role"><option value="">Decide at the table</option>' +
      ["Service", "Other"]
        .map(
          g =>
            '<optgroup label="' +
            g +
            ' roles">' +
            LP.roles
              .filter(x => x.group === g)
              .map(x => '<option value="' + x.id + '"' + (x.id === d.fin.role ? " selected" : "") + ">" + esc(x.name) + "</option>")
              .join("") +
            "</optgroup>"
        )
        .join("") +
      "</select>" +
      (d.fin.role ? (x => '<p class="sub">' + esc(x.benefit) + " " + pg(x.page) + "</p>")(LP.roles.find(x => x.id === d.fin.role)) : "") +
      '<label for="rank">Rank (Starfleet and military)</label><select id="rank" data-sel="fin.rank"><option value="">None, or decide at the table</option>' +
      rankOpts(r) +
      '</select><p class="sub">' +
      pg(LP.ranks.page) +
      "</p>" +
      '<label for="t-notes">Notes (optional)</label><textarea id="t-notes" data-text="fin.notes">' +
      esc(d.fin.notes || "") +
      "</textarea>";
    return h;
  },
  done() {
    const r = derive(),
      bad = Object.entries(r.issues);
    if (bad.length)
      return (
        "<h2>Almost there</h2><p>A few things still need choosing:</p>" +
        bad
          .map(
            ([st, list]) =>
              '<p><button class="lnk" data-go="' +
              st +
              '">' +
              esc(STEPS.find(s => s[0] === st)[1]) +
              "</button>: " +
              list.map(esc).join(" ") +
              "</p>"
          )
          .join("")
      );
    const ch = sheetOut(r);
    return (
      "<h2>" +
      esc(ch.name) +
      '</h2><p class="ok">Done. Attributes total ' +
      r.totA +
      ", departments " +
      r.totD +
      ", all within the limits.</p>" +
      sheetBox(r) +
      "<p>Talents: " +
      ch.talents.map(esc).join(", ") +
      ".</p>" +
      (ch.role ? "<p>Role: " + esc(ch.role) + ".</p>" : "") +
      (ch.rank ? "<p>Rank: " + esc(ch.rank) + ".</p>" : "") +
      '<p class="sub">Equipment: ' +
      LP.equipment.all.map(esc).join("; ") +
      ". " +
      esc(LP.equipment.sidearm) +
      " " +
      pg(LP.equipment.page) +
      "</p>" +
      '<h3>Character sheet</h3><p class="sub">Print a one-page character record, or fill the official sheet from your own Core Rulebook (p. 371).</p><div class="row"><button class="btn" data-act="record">Print character record</button><button class="btn" data-act="sheet">Show on the official sheet</button></div>' +
      '<h3>Take it to the table</h3><div class="row"><button class="btn pri" data-act="file">Save character file</button><button class="btn" data-act="code">Copy character code</button>' +
      (navigator.share ? '<button class="btn" data-act="share">Share</button>' : "") +
      "</div>" +
      '<p class="sub">At the table, open the player page and tap <b>Load my character</b>. Pick the file or paste the code, and the GM approves it.</p><p id="outMsg" class="sub" aria-live="polite"></p>' +
      '<div class="row"><button class="btn" data-act="reset">Start a new character</button></div>'
    );
  }
};
function rankOpts(r) {
  const R = LP.ranks,
    off = R.officer,
    enl = R.enlisted,
    ex = d.exp.id;
  const ok = (list, kind) =>
    list.filter(
      (x, i) => (ex !== "novice" || i <= list.indexOf(R.untappedMax[kind])) && (ex !== "veteran" || i >= list.indexOf(R.veteranMin[kind]))
    );
  return (
    '<optgroup label="Officers">' +
    ok(off, "officer")
      .map(x => "<option" + (x === d.fin.rank ? " selected" : "") + ">" + esc(x) + "</option>")
      .join("") +
    '</optgroup><optgroup label="Enlisted">' +
    ok(enl, "enlisted")
      .map(x => "<option" + (x === d.fin.rank ? " selected" : "") + ">" + esc(x) + "</option>")
      .join("") +
    "</optgroup>"
  );
}
// talent requirements: departments and attributes are checked; species, traits and the rest are shown for the GM to judge
function reqCheck(t, r) {
  const q = String(t.requirement || "").trim();
  if (!q) return {ok: true};
  if (/supporting character only|only available during character creation|^novice|^veteran/i.test(q)) return {ok: false, why: q};
  const sp = r.species ? r.species.name.toLowerCase() : "";
  const sm = q.match(/^([A-Za-z' -]+?)(?: female)?, or gamemaster's permission/i);
  if (sm) return sm[1].toLowerCase() === sp && !/female/i.test(q) ? {ok: true} : {ok: false, gm: true, why: q};
  const stat = s => {
    const m = s.trim().match(/^(\w+) (\d+)(\+?)$/);
    if (!m) return null;
    const k = m[1].toLowerCase(),
      n = +m[2],
      v = A.includes(k) ? r.at[k] : D.includes(k) ? r.dp[k] : null;
    return v == null ? null : m[3] ? v >= n : v === n;
  };
  let unknown = false,
    fail = false;
  q.split(/;|,/)
    .map(c => c.trim())
    .filter(Boolean)
    .forEach(c => {
      if (/^main character( only)?$/i.test(c)) return;
      const alts = c.split(/ or /i).map(alt => alt.split(/ and /i).map(stat));
      if (alts.some(conds => conds.includes(null))) {
        unknown = true;
        return;
      }
      if (!alts.some(conds => conds.every(Boolean))) fail = true;
    });
  return fail ? {ok: false, why: q} : unknown ? {ok: false, gm: true, why: q} : {ok: true};
}
function talentPool(r) {
  const sp = r.species,
    own = ((sp && sp.talents) || []).map(t => ({
      id: "sp-" + t.name,
      name: t.name,
      text: t.text,
      requirement: t.requirement || sp.name + " only",
      category: "Species (" + sp.name + ")",
      page: sp.page,
      book: spBook(sp),
      mine: true
    }));
  const auto = new Set(r.talentsAuto.map(t => (LP.experienceTalents.find(x => x.id === t) || {}).name));
  return own.concat(
    TALENTS.filter(t => (!auto.has(t.name) && !/^Species \(/.test(t.category)) || (sp && t.category === "Species (" + sp.name + ")")).map(
      t => Object.assign({}, t, {book: t.book || "core"})
    )
  );
}
function talentList(r) {
  const chosen = d.fin.talents || [],
    pool = talentPool(r).map(t => Object.assign(t, {chk: t.mine ? {ok: true} : reqCheck(t, r)}));
  pool.sort(
    (a, b) =>
      chosen.includes(b.name) - chosen.includes(a.name) ||
      b.chk.ok - a.chk.ok ||
      String(a.category).localeCompare(b.category) ||
      a.name.localeCompare(b.name)
  );
  const tq = (d.fin.tq || "").toLowerCase();
  return (
    '<label for="t-tq">Find a talent</label><input type="text" id="t-tq" data-text="fin.tq" value="' +
    esc(d.fin.tq || "") +
    '" placeholder="Name or department">' +
    '<div id="talList">' +
    pool
      .filter(t => !tq || chosen.includes(t.name) || (t.name + " " + t.category).toLowerCase().includes(tq))
      .slice(0, 80)
      .map(t => {
        const on = chosen.includes(t.name);
        return (
          '<div class="tal' +
          (t.chk.ok || on ? "" : " no") +
          '"><label><input type="checkbox" data-tal="' +
          esc(t.name) +
          '"' +
          (on ? " checked" : "") +
          (!on && chosen.length >= r.talentNeed ? " disabled" : "") +
          "><span><b>" +
          esc(t.name) +
          '</b> <span class="sub">' +
          esc(t.category) +
          (t.requirement ? ", needs " + esc(t.requirement) : "") +
          "</span> " +
          pg(t.page, t.book) +
          '<br><span class="sub">' +
          esc(t.text) +
          "</span>" +
          (t.chk.ok
            ? ""
            : '<br><span class="alert" style="display:inline-block;padding:0 8px;margin:2px 0">' +
              (t.chk.gm ? "Needs GM permission" : "You don't meet this yet") +
              "</span>") +
          "</span></label></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
function sheetOut(r) {
  const role = LP.roles.find(x => x.id === d.fin.role),
    sp = r.species;
  const talents = r.talentsAuto
    .map(t => (LP.experienceTalents.find(x => x.id === t) || {}).name)
    .filter(Boolean)
    .concat(d.fin.talents || []);
  const life = [
    sp && sp.name,
    (LP.environments.find(x => x.id === d.env.id) || {}).name,
    (LP.upbringings.find(x => x.id === d.upb.id) || {}).name + (d.upb.mode === "rebel" ? " (rebelled)" : " (accepted)"),
    r.career && r.career.name,
    (LP.experience.find(x => x.id === d.exp.id) || {}).name
  ]
    .concat(d.ev.map(e => (LP.careerEvents.find(x => x.id === e.id) || {}).name))
    .filter(Boolean);
  return {
    kind: "sta2e-character",
    v: 1,
    method: "lifepath",
    name: String(d.fin.name || "").trim(),
    pronouns: d.fin.pronouns || "",
    species: sp ? sp.name : "",
    attributes: r.at,
    departments: r.dp,
    stressMax: r.stress,
    focuses: r.focuses.filter(Boolean),
    values: r.values.filter(Boolean),
    traits: r.traits.filter(Boolean),
    talents,
    untapped: r.untapped ? d.exp.untapped : "",
    role: role ? role.name : "",
    rank: d.fin.rank || "",
    pastime: d.fin.pastime || "",
    age: String(d.fin.age || "").trim(),
    campaignYear: (camp && camp.year) || 0,
    history: d.ev
      .map(e => LP.careerEvents.find(x => x.id === e.id))
      .filter(E => E && E.years)
      .map(E => ({name: E.name, start: E.start, end: E.end})),
    notes: [
      d.fin.notes || "",
      "Lifepath: " + life.join(", ") + ".",
      String(d.fin.age || "").trim() ? "Age " + String(d.fin.age).trim() + (camp && camp.year ? " in " + camp.year : "") + "." : ""
    ]
      .filter(Boolean)
      .join("\n")
  };
}
const toCode = o => packCode("STA2E:", o);

// ---- rendering and events
function render() {
  $("#main").innerHTML = '<div id="view">' + VIEWS[step]() + '</div><div id="status"></div>';
  refresh();
  const on = $('#steps [aria-selected="true"]');
  if (on) on.scrollIntoView({block: "nearest", inline: "center"});
}
// redraw only the step tabs, the checks and the sheet: never the form someone is typing in
function refresh() {
  const i = STEPS.findIndex(s => s[0] === step),
    r = derive(),
    open = $("#status details.sheet") ? $("#status details.sheet").open : null;
  $("#steps").innerHTML = STEPS.map(
    ([k, n], j) =>
      '<button type="button" role="tab" data-go="' +
      k +
      '" aria-selected="' +
      (k === step) +
      '" class="' +
      (k === step ? "on" : j < i || (j > 0 && j < STEPS.length - 1 && !r.issues[k]) ? "done" : "") +
      '">' +
      esc(n) +
      "</button>"
  ).join("");
  $("#status").innerHTML = ["start", "done"].includes(step)
    ? ""
    : (r.issues[step]
        ? '<div class="alert">' + r.issues[step].map(esc).join(" ") + "</div>"
        : '<div class="ok">This step is complete.</div>') + sheetBox(r);
  if (open !== null && $("#status details.sheet")) $("#status details.sheet").open = open;
  $("#back").disabled = i === 0;
  $("#next").textContent = step === "per" ? "Review" : step === "done" ? "Back to start" : "Next";
  save();
}
function go(k) {
  step = k;
  render();
  scrollTo(0, 0);
}
$("#back").onclick = () => {
  const i = STEPS.findIndex(s => s[0] === step);
  if (i > 0) go(STEPS[i - 1][0]);
};
$("#next").onclick = () => {
  const i = STEPS.findIndex(s => s[0] === step);
  go(step === "done" ? "start" : STEPS[i + 1][0]);
};
function rollFor(what) {
  const pickRange = (list, v) => list.find(x => (Array.isArray(x.roll) ? v >= x.roll[0] && v <= x.roll[1] : x.roll === v));
  let v = d20(),
    again = "";
  const twice = list => {
    let o = pickRange(list, v);
    while (!o) {
      again += v + ", ";
      v = d20();
      o = pickRange(list, v);
    }
    return o;
  };
  if (what === "env") {
    const o = twice(LP.environments);
    d.env = {id: o.id, rolled: "Rolled " + (again ? again + "then " : "") + v + ": " + o.name + "."};
  } else if (what === "upb") {
    const o = twice(LP.upbringings);
    d.upb = {id: o.id, rolled: "Rolled " + (again ? again + "then " : "") + v + ": " + o.name + "."};
  } else if (what === "car") {
    const tracks = LP.careers.filter(x => x.track),
      rest = LP.careers.filter(x => !x.track);
    let o = rest.find(x => x.roll && v >= x.roll[0] && v <= x.roll[1]),
      note = "Rolled " + v;
    if (!o) {
      let t = d20(),
        tr;
      while (!(tr = LP.trackRoll.find(x => t >= x.roll[0] && t <= x.roll[1]))) t = d20();
      o = tracks.find(x => x.track === tr.track);
      note += " (Starfleet Officer), track roll " + t;
    }
    d.car = {id: o.id, attrs: {}, minors: [], focuses: [], rolled: note + ": " + o.name + "."};
  } else if (/^ev\d$/.test(what)) {
    const i = +what[2];
    let e,
      n = 0;
    do {
      v = d20();
      e = LP.careerEvents.find(x => x.roll === v);
      n++;
    } while (d.ev[1 - i] && d.ev[1 - i].id === e.id && n < 20);
    d.ev[i] = {id: e.id, rolled: "Rolled " + v + ": " + e.name + "."};
  }
  render();
}
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-set],[data-go],[data-roll],[data-cap],[data-sugg],[data-move],[data-act],[data-page],[data-pv]");
  if (!t) return;
  if (t.dataset.page) return openPage(+t.dataset.page, t.dataset.bk);
  if (t.dataset.pv) {
    if (view && docs[view.book]) {
      view.page += +t.dataset.pv;
      drawPage();
    }
    return;
  }
  if (t.dataset.go) return go(t.dataset.go);
  if (t.dataset.roll) return rollFor(t.dataset.roll);
  if (t.dataset.cap) {
    const a = t.dataset.cap,
      ap = (d.car.attrs = d.car.attrs || {});
    ap[a] = Math.max(0, Math.min(2, (ap[a] || 0) + +t.dataset.n));
    if (!ap[a]) delete ap[a];
    return render();
  }
  if (t.dataset.sugg) {
    const k = t.dataset.sugg,
      v = t.dataset.val;
    if (k === "car.focuses") {
      const f = (d.car.focuses = d.car.focuses || []);
      const i = [0, 1, 2].find(i => !f[i]);
      if (i === undefined || f.includes(v)) return;
      f[i] = v;
    } else setPath(k, v);
    return render();
  }
  if (t.dataset.move) {
    const k = t.dataset.move,
      r = derive(),
      max = (k === "moveA" ? r.fixA : r.fixD).points;
    const l = (d.fin[k] = d.fin[k] || []);
    if (l.length < max) l.push(t.dataset.val);
    return render();
  }
  if (t.dataset.act) {
    const a = t.dataset.act;
    if (a === "reset") {
      if (t.dataset.sure) {
        d = blank();
        go("species");
      } else {
        t.dataset.sure = "1";
        t.textContent = "Tap again to clear this character";
      }
      return;
    }
    if (a === "sheet") return officialSheet();
    if (a === "record") return printRecord();
    if (a === "printSheet") return printSheet();
    if (a === "clearMoveA") {
      d.fin.moveA = [];
      return render();
    }
    if (a === "clearMoveD") {
      d.fin.moveD = [];
      return render();
    }
    if (a === "campOn") {
      const o = campFromCode($("#campIn").value);
      if (!o) {
        $("#campMsg").textContent = "That isn't a campaign code. Check you copied all of it, starting with STA2E-CAMPAIGN.";
        return;
      }
      setCamp(o, "code");
      return render();
    }
    if (a === "campOff") {
      setCamp(null);
      return render();
    }
    const ch = sheetOut(derive()),
      code = toCode(ch),
      name =
        (ch.name || "character")
          .replace(/[^\w -]+/g, "")
          .trim()
          .replace(/\s+/g, "-") || "character";
    try {
      localStorage.setItem("sta.built", JSON.stringify(ch));
    } catch (e) {}
    if (a === "file") {
      const u = URL.createObjectURL(new Blob([JSON.stringify(ch, null, 1)], {type: "application/json"})),
        l = document.createElement("a");
      l.href = u;
      l.download = name + ".sta.json";
      document.body.appendChild(l);
      l.click();
      l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
      $("#outMsg").textContent = "Saved as " + name + ".sta.json.";
    }
    if (a === "code") {
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject())
        .then(() => {
          $("#outMsg").textContent = "Code copied. Paste it into a message to yourself or the GM.";
        })
        .catch(() =>
          dlg('<h2>Character code</h2><p>Copy all of this:</p><textarea readonly style="min-height:160px">' + esc(code) + "</textarea>")
        );
    }
    if (a === "share") navigator.share({title: ch.name, text: code}).catch(() => {});
    return;
  }
  if (t.dataset.set) {
    const k = t.dataset.set,
      v = t.dataset.val;
    if (["species.pick", "car.minors", "fin.plusA", "fin.plusD"].includes(k)) {
      const l = getPath(k) || [];
      setPath(k, l.includes(v) ? l.filter(x => x !== v) : l.concat(v));
    } else if (k === "species.id") {
      if (d.species.id !== v) {
        d.species = {id: v, q: d.species.q, all: d.species.all};
        render();
        const pn = $("#spPanel");
        if (pn) pn.scrollIntoView({block: "center"});
        return;
      }
    } else if (k === "env.id") {
      if (d.env.id !== v) d.env = {id: v, value: d.env.value};
    } else if (k === "upb.id") {
      if (d.upb.id !== v) d.upb = {id: v};
    } else if (k === "car.id") {
      if (d.car.id !== v) d.car = {id: v, attrs: {}, minors: [], focuses: [], value: d.car.value};
    } else if (k === "car.major") {
      d.car.major = v;
      d.car.minors = (d.car.minors || []).filter(x => x !== v);
    } else if (["car.swapFrom", "car.swapTo"].includes(k)) {
      setPath(k, getPath(k) === v ? "" : v);
    } else setPath(k, v);
    if (k === "fin.keepA") d.fin.moveA = [];
    if (k === "fin.keepD") d.fin.moveD = [];
    render();
  }
});
document.addEventListener("input", ev => {
  const t = ev.target;
  if (t.dataset.text) {
    setPath(t.dataset.text, t.value);
    clearTimeout(refresh.t);
    refresh.t = setTimeout(refresh, 250);
    if (t.dataset.text === "species.q") {
      const q = t.value.toLowerCase().trim();
      $$("#spList .opt").forEach(b => {
        const s = SPECIES.find(x => x.id === b.dataset.val);
        b.hidden = !!s && !spVisible(s, q, !!d.species.all);
      });
      $$("#spList .eraHead").forEach(h => {
        h.hidden = !$$('#spList .opt[data-era="' + h.dataset.erah + '"]').some(b => !b.hidden);
      });
    }
    if (t.dataset.text === "fin.tq") {
      const r = derive();
      const box = document.createElement("div");
      box.innerHTML = talentList(r);
      $("#talList").replaceWith(box.querySelector("#talList"));
    }
  }
});
document.addEventListener("change", ev => {
  const t = ev.target;
  if (t.dataset.sel) {
    setPath(t.dataset.sel, t.value);
    if (t.dataset.sel === "env.other") d.env.attr = "";
    if (/^ev\.\d\.id$/.test(t.dataset.sel)) {
      const i = +t.dataset.sel[3];
      d.ev[i] = {id: t.value};
    }
    render();
  }
  if (t.dataset.spall) {
    d.species.all = t.checked;
    render();
    return;
  }
  if (t.dataset.tal) {
    const l = (d.fin.talents = d.fin.talents || []),
      n = t.dataset.tal;
    d.fin.talents = t.checked ? l.concat(n) : l.filter(x => x !== n);
    render();
  }
  if (t.dataset.text === "fin.age") return render();
  if (t.dataset.text) refresh();
});
{
  const hc = location.hash.match(/campaign=([^&]+)/);
  if (hc) {
    const o = campFromCode(decodeURIComponent(hc[1]));
    if (o) setCamp(o, "link");
  }
}
render();
if (/^https?:$/.test(location.protocol))
  fetch("/api/campaign", {cache: "no-store"})
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (!j || !("campaign" in j)) return;
      if (j.campaign) setCamp(j.campaign, "table");
      else if (camp && camp.source === "table") setCamp(null);
      else return;
      render();
    })
    .catch(() => {});

// ---- print on the official sheet, drawn from the player's own Core Rulebook PDF (printed p. 371). Only box positions live here, in PDF points.
const SHEET = {
  printed: 371,
  line: {name: [209, 99, 268], pronouns: [488, 99, 88], rank: [209, 131, 259], role: [209, 163, 266], species: [209, 195, 367]},
  block: {
    env: [209, 228, 178, 3],
    upb: [398.6, 228, 178, 3],
    car: [209, 286, 178, 3],
    exp: [398.6, 286, 178, 3],
    ev1: [209, 345, 178, 3],
    ev2: [398.6, 345, 178, 3],
    values: [109, 482, 226, 4],
    pastimes: [109, 666, 226, 1],
    ability: [350, 481, 226, 2],
    special: [350, 676, 226, 2],
    equip: [350, 724, 226, 3]
  },
  attr: {control: [177, 416], fitness: [254, 416], presence: [330, 416], daring: [177, 442], insight: [254, 442], reason: [330, 442]},
  dept: {command: [419, 416], engineering: [495, 416], medicine: [571, 416], conn: [419, 442], security: [495, 442], science: [571, 442]},
  stressMax: [63, 323],
  stressBoxes: [
    [90.7, 311.8],
    [113.8, 311.8],
    [136.1, 311.8],
    [158.4, 311.8],
    [180.7, 311.8],
    [44.6, 333.4],
    [67.7, 333.4],
    [90.7, 333.4],
    [113.8, 333.4],
    [136.1, 333.4],
    [158.4, 333.4],
    [180.7, 333.4],
    [44.6, 355],
    [67.7, 355],
    [90.7, 355],
    [113.8, 355],
    [136.1, 355],
    [158.4, 355],
    [180.7, 355]
  ],
  box: 13,
  focuses: [109, 567, 113, 12],
  talents: [350, 528, 226, 120]
};
function sheetLines(r) {
  const ch = sheetOut(r),
    env = LP.environments.find(x => x.id === d.env.id),
    up = LP.upbringings.find(x => x.id === d.upb.id),
    c = r.career,
    ex = LP.experience.find(x => x.id === d.exp.id);
  const bon = o =>
    Object.entries(o || {})
      .map(([k, n]) => "+" + n + " " + cap(k))
      .join(", ");
  const ev = i => {
    const e = d.ev[i] || {},
      E = LP.careerEvents.find(x => x.id === e.id);
    if (!E) return "";
    return (
      E.name +
      (E.years ? " (" + E.years + ")" : "") +
      ". +1 " +
      cap(choiceOf(E.attr, e.attr) || "") +
      ", +1 " +
      cap(choiceOf(E.dept, e.dept) || "") +
      ". Focus: " +
      (e.focus || "") +
      (e.trait ? ". Trait: " + e.trait : "") +
      "."
    );
  };
  const role = LP.roles.find(x => x.id === d.fin.role),
    sp = r.species,
    t = r.talentsAuto.map(id => LP.experienceTalents.find(x => x.id === id)).filter(Boolean);
  const pool = talentPool(r),
    tal = t
      .map(x => ({name: x.name + (x.id === "untapped-potential" && d.exp.untapped ? " (" + cap(d.exp.untapped) + ")" : ""), text: x.text}))
      .concat(
        (d.fin.talents || []).map(n => {
          const x = pool.find(p => p.name === n) || {};
          return {name: n, text: x.text || ""};
        })
      );
  const side =
    c && /^sf-/.test(c.id)
      ? "Phaser type-1 (type-2 for security, or lieutenant commander and up)"
      : c && c.id === "sf-intelligence"
        ? "Phaser type-1"
        : "";
  return {
    ch,
    tal,
    line: {
      name: ch.name,
      pronouns: ch.pronouns,
      rank: ch.rank,
      role: ch.role,
      species: [sp && sp.name]
        .concat(ch.traits.filter(x => !sp || x !== (sp.trait || sp.name)))
        .filter(Boolean)
        .join(", ")
    },
    block: {
      env: env
        ? env.name +
          (d.env.other ? " (" + (spOf(d.env.other) || {}).name + ")" : "") +
          ". +1 " +
          cap(d.env.attr || "") +
          ", +1 " +
          cap(d.env.dept || "") +
          "."
        : "",
      upb: up
        ? up.name +
          (d.upb.mode === "rebel" ? " (rebelled)" : " (accepted)") +
          ". " +
          bon(up[d.upb.mode]) +
          ", +1 " +
          cap(d.upb.dept || "") +
          ". Focus: " +
          (d.upb.focus || "") +
          "."
        : "",
      car: c
        ? c.name +
          ". " +
          bon(d.car.attrs) +
          ". +2 " +
          cap(d.car.major || "") +
          ", +1 " +
          (d.car.minors || []).map(cap).join(", +1 ") +
          (d.car.swapFrom && d.car.swapTo ? ". Moved 1 from " + cap(d.car.swapFrom) + " to " + cap(d.car.swapTo) : "") +
          "."
        : "",
      exp: ex ? ex.name + (t.length ? ". Talent: " + t.map(x => x.name).join(", ") : "") + "." : "",
      ev1: ev(0),
      ev2: ev(1),
      values: ch.values.join("\n"),
      pastimes: ch.pastime,
      ability: sp && sp.ability ? sp.ability.name + ": " + sp.ability.text : "",
      special: role ? "Role benefit (" + role.name + "): " + role.benefit : "",
      equip: LP.equipment.all.slice(0, 3).join(", ") + (side ? ". Sidearm: " + side : "") + "."
    }
  };
}
function wrap(ctx, text, maxW) {
  const out = [];
  String(text || "")
    .split("\n")
    .forEach(par => {
      let line = "";
      par.split(/\s+/).forEach(w => {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) {
          out.push(line);
          line = w;
        } else line = t;
      });
      out.push(line);
    });
  return out;
}
function fitBlock(ctx, text, x, y, maxW, maxLines, size, lh) {
  let s = size,
    lines;
  for (; s >= 6; s -= 0.5) {
    ctx.font = "500 " + s + "px 'Public Sans', Arial, sans-serif";
    lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines) break;
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
  }
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * (lh || s * 1.2)));
  return lines.length * (lh || s * 1.2);
}
async function findSheetPage(doc) {
  const has = async n => {
    try {
      const t = await (await doc.getPage(n)).getTextContent();
      const s = t.items
        .map(i => i.str)
        .join(" ")
        .toUpperCase();
      return /PRONOUNS/.test(s) && /EXPERIENCE/.test(s) && /CAREER EVENT/.test(s);
    } catch (e) {
      return false;
    }
  };
  if (await has(SHEET.printed + 4)) return SHEET.printed + 4;
  for (let n = doc.numPages; n > Math.max(1, doc.numPages - 25); n--) if (await has(n)) return n;
  return 0;
}
async function officialSheet() {
  const r = derive(),
    blob = await bookGet("core");
  if (!blob)
    return dlg(
      "<h2>Official character sheet</h2><p>The sheet is printed in the Core Rulebook (p. " +
        SHEET.printed +
        '). Add your own copy under <b>My rulebooks</b>, then tap this again: the builder fills your character into the sheet from your copy.</p><p>No rulebook on this device? <button class="lnk" data-act="record">Print the character record instead</button>.</p>'
    );
  dlg(
    '<h2>Official character sheet</h2><p class="sub" id="shMsg" aria-live="polite">Drawing the sheet from your Core Rulebook…</p><div id="shOut"></div>'
  );
  try {
    const L = await pdfLib();
    docs.core = docs.core || (await L.getDocument({data: await blob.arrayBuffer()}).promise);
    const n = await findSheetPage(docs.core);
    if (!n) {
      $("#shMsg").textContent = "Couldn't find the character sheet in this PDF. Is it the Core Rulebook?";
      return;
    }
    const page = await docs.core.getPage(n),
      K = 2.5,
      vp = page.getViewport({scale: K}),
      cv = document.createElement("canvas");
    cv.width = vp.width;
    cv.height = vp.height;
    const ctx = cv.getContext("2d");
    await page.render({canvasContext: ctx, viewport: vp}).promise;
    const S = sheetLines(r),
      ink = "#14233F";
    ctx.save();
    ctx.scale(K, K);
    ctx.fillStyle = ink;
    ctx.textBaseline = "alphabetic";
    Object.entries(SHEET.line).forEach(([k, [x, y, w]]) => fitBlock(ctx, S.line[k], x, y, w, 1, 10));
    Object.entries(SHEET.block).forEach(([k, [x, y, w, n]]) => fitBlock(ctx, S.block[k], x, y, w, n, 8));
    ctx.textAlign = "right";
    ctx.font = "700 13px 'Public Sans', Arial, sans-serif";
    Object.entries(SHEET.attr).forEach(([k, [x, y]]) => ctx.fillText(String(r.at[k]), x, y));
    Object.entries(SHEET.dept).forEach(([k, [x, y]]) => ctx.fillText(String(r.dp[k]), x, y));
    ctx.textAlign = "center";
    ctx.font = "700 16px 'Public Sans', Arial, sans-serif";
    ctx.fillText(String(r.stress), SHEET.stressMax[0], SHEET.stressMax[1]);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    SHEET.stressBoxes.slice(r.stress).forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x, y + SHEET.box);
      ctx.lineTo(x + SHEET.box, y);
      ctx.stroke();
    });
    ctx.textAlign = "left";
    const [fx, fy, fw, fl] = SHEET.focuses;
    ctx.font = "500 9px 'Public Sans', Arial, sans-serif";
    S.ch.focuses.slice(0, 6).forEach((f, i) => fitBlock(ctx, f, fx + (i % 2) * fw, fy + Math.floor(i / 2) * 22, fw - 6, 1, 9));
    let [tx, ty, tw, th] = SHEET.talents,
      used = 0;
    S.tal.forEach((t, i) => {
      const left = th - used,
        per = Math.max(18, (th - used) / (S.tal.length - i));
      ctx.font = "700 8.5px 'Public Sans', Arial, sans-serif";
      ctx.fillText(t.name, tx, ty + used);
      used += 10;
      used += fitBlock(ctx, t.text, tx, ty + used, tw, Math.max(1, Math.floor((per - 10) / 8.4)), 7, 8.4) + 3;
    });
    ctx.restore();
    const url = cv.toDataURL("image/png"),
      name =
        (S.ch.name || "character")
          .replace(/[^\w -]+/g, "")
          .trim()
          .replace(/\s+/g, "-") || "character";
    $("#shMsg").textContent = "Drawn from your copy of the Core Rulebook, for your personal use.";
    $("#shOut").innerHTML =
      '<div class="row"><a class="btn pri" download="' +
      esc(name) +
      '-sheet.png" href="' +
      url +
      '" style="display:inline-flex;align-items:center;text-decoration:none">Save as image</a><button class="btn" data-act="printSheet">Print</button></div><img id="shImg" alt="Your character on the official character sheet" src="' +
      url +
      '" style="width:100%;border-radius:6px;background:#fff">';
  } catch (e) {
    $("#shMsg").textContent = "This device couldn't draw the sheet. Try on a computer.";
  }
}
function printSheet() {
  const src = $("#shImg") && $("#shImg").src;
  if (!src) return;
  const w = open("", "_blank");
  if (!w) {
    $("#shMsg").textContent = "Your browser blocked the print window. Use Save as image and print that.";
    return;
  }
  w.document.write(
    '<!DOCTYPE html><title>Character sheet</title><style>@page{size:letter;margin:0}body{margin:0}img{width:100%;display:block}</style><img src="' +
      src +
      '" onload="setTimeout(()=>print(),100)">'
  );
  w.document.close();
}

// ---- our own printable character record (no official artwork): same information, this app's design language
function recordHtml(r) {
  const S = sheetLines(r),
    ch = S.ch,
    box = n => Array.from({length: n}, () => "<i></i>").join("");
  const stat = (k, v, cls) => '<div class="st ' + cls + '"><span>' + cap(k) + "</span><b>" + v + "</b></div>";
  const L = (t, v) => '<div class="f"><span>' + esc(t) + "</span><p>" + esc(v || "") + "</p></div>";
  return (
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' +
    esc(ch.name) +
    ': character record</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Antonio:wght@500;600&family=Public+Sans:wght@400;500;600;700&display=swap"><style>' +
    '@page{size:letter;margin:.45in}*{box-sizing:border-box}body{margin:0;color:#14233F;font:10px/1.35 "Public Sans",Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'h1{font:600 30px/1 Antonio,"Arial Narrow",sans-serif;margin:0}h2{font:600 13px/1 Antonio,"Arial Narrow",sans-serif;letter-spacing:.04em;margin:0 0 6px;padding:4px 8px;border-radius:0 10px 10px 0;color:#14233F}' +
    ".a{background:#F2A65A}.s{background:#7FC4EA}.l{background:#B9A5E8}.wrap{max-width:7.6in;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #14233F;padding-bottom:6px;margin-bottom:10px}" +
    ".sub{color:#4B5A77;font-size:9px}.grid{display:grid;gap:8px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:2fr 1fr 1.4fr 1.4fr}" +
    '.f{border:1px solid #9AA6BD;border-radius:6px;padding:4px 7px;min-height:34px}.f span{display:block;font:600 8px/1.2 "Public Sans",Arial;letter-spacing:.06em;color:#4B5A77;text-transform:uppercase}.f p{margin:2px 0 0;font-size:11px;font-weight:600}' +
    '.sec{margin-top:10px}.st{display:flex;justify-content:space-between;align-items:center;border:1px solid #9AA6BD;border-radius:6px;padding:5px 9px}.st span{font-weight:600}.st b{font:600 22px/1 Antonio,"Arial Narrow",sans-serif}' +
    ".track{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.track i{width:15px;height:15px;border:1.5px solid #14233F;border-radius:3px;display:inline-block}" +
    "ul{margin:2px 0 0;padding-left:15px}li{margin:1px 0}.tal b{display:block;font-size:10.5px}.tal p{margin:0 0 5px}.lp p{margin:0 0 4px}.lp b{font-weight:700}.foot{margin-top:10px;color:#4B5A77;font-size:8px}" +
    '@media screen{body{background:#E8ECF4;padding:16px}.wrap{background:#fff;padding:.45in;box-shadow:0 2px 12px rgba(0,0,0,.2)}}</style></head><body><div class="wrap">' +
    '<div class="top"><div><div class="sub">Star Trek Adventures 2e: character record</div><h1>' +
    esc(ch.name) +
    '</h1></div><div class="sub" style="text-align:right">' +
    esc([ch.pronouns, ch.species].filter(Boolean).join(" · ")) +
    "</div></div>" +
    '<div class="grid g4">' +
    L("Rank", ch.rank) +
    L("Pronouns", ch.pronouns) +
    L("Role", ch.role) +
    L("Assignment", "") +
    "</div>" +
    '<div class="grid" style="grid-template-columns:2fr 1fr;margin-top:8px">' +
    L("Species and traits", S.line.species) +
    L("Reputation", "") +
    "</div>" +
    '<div class="grid g2 sec"><div><h2 class="a">Attributes</h2><div class="grid g3">' +
    A.map(k => stat(k, r.at[k], "")).join("") +
    '</div></div><div><h2 class="s">Departments</h2><div class="grid g3">' +
    D.map(k => stat(k, r.dp[k], "")).join("") +
    "</div></div></div>" +
    '<div class="grid g2 sec"><div class="f"><span>Stress (maximum ' +
    r.stress +
    ')</span><div class="track">' +
    box(r.stress) +
    '</div></div><div class="grid g2"><div class="f"><span>Determination (up to 3)</span><div class="track">' +
    box(3) +
    '</div></div><div class="f"><span>Resistance</span><p></p></div></div></div>' +
    '<div class="grid g2 sec"><div><h2 class="l">Values</h2><ul>' +
    ch.values.map(v => "<li>" + esc(v) + "</li>").join("") +
    Array.from({length: Math.max(0, 4 - ch.values.length)}, () => "<li>&nbsp;</li>").join("") +
    "</ul>" +
    '<h2 class="l" style="margin-top:8px">Focuses</h2><ul style="columns:2">' +
    ch.focuses.map(v => "<li>" + esc(v) + "</li>").join("") +
    "</ul>" +
    '<h2 class="l" style="margin-top:8px">Species ability</h2><p>' +
    esc(S.block.ability) +
    "</p>" +
    (S.block.special
      ? '<h2 class="l" style="margin-top:8px">Role benefit</h2><p>' + esc(S.block.special.replace(/^Role benefit \([^)]*\): /, "")) + "</p>"
      : "") +
    "</div>" +
    '<div><h2 class="a">Talents</h2><div class="tal">' +
    S.tal.map(t => "<b>" + esc(t.name) + "</b><p>" + esc(t.text) + "</p>").join("") +
    "</div></div></div>" +
    '<div class="grid g2 sec"><div><h2 class="s">Lifepath</h2><div class="lp">' +
    [
      ["Environment", S.block.env],
      ["Upbringing", S.block.upb],
      ["Career path", S.block.car],
      ["Experience", S.block.exp],
      ["Career event 1", S.block.ev1],
      ["Career event 2", S.block.ev2]
    ]
      .map(([k, v]) => "<p><b>" + k + ":</b> " + esc(v) + "</p>")
      .join("") +
    "</div></div>" +
    '<div><h2 class="s">Equipment</h2><p>' +
    esc(S.block.equip) +
    '</p><div class="f" style="min-height:60px;margin-top:6px"><span>Attacks</span></div><div class="f" style="margin-top:6px"><span>Pastime</span><p>' +
    esc(ch.pastime) +
    "</p></div></div></div>" +
    '<div class="f sec" style="min-height:70px"><span>Notes</span><p style="font-weight:400;white-space:pre-line">' +
    esc(d.fin.notes || "") +
    "</p></div>" +
    '<p class="foot">Made with the Lifepath character builder. Rules summaries are our own words; see the Core Rulebook for the full rules.</p></div></body></html>'
  );
}
function printRecord() {
  const r = derive(),
    w = open("", "_blank");
  if (!w) return dlg("<h2>Character record</h2><p>Your browser blocked the new window. Allow pop-ups for this page, then try again.</p>");
  w.document.write(
    recordHtml(r).replace(
      "</body>",
      "<script>document.fonts && document.fonts.ready.then(() => setTimeout(() => print(), 300)); setTimeout(() => print(), 2500);<\/script></body>"
    )
  );
  w.document.close();
}
