// ---- STA 2e Lifepath character builder (Core Rulebook pp. 97-141). Runs from a single file, offline; drafts stay on this device.
const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[c]);
// the rules themselves live in lifepath.js and rules.js (shared, tested by tools/rules_test.js)
const LPR = makeLifepath(LP, SPECIES, TALENTS),
  {A, D, F, spOf, spBonus, spAttrs, choiceOf, limits} = LPR;
const STEPS = [
  ["start", "Start"],
  ["species", "1 Species"],
  ["env", "2 Environment"],
  ["upb", "3 Upbringing"],
  ["car", "4 Career"],
  ["exp", "5 Experience"],
  ["ev", "6 Events"],
  ["fin", "7a Limits"],
  ["tal", "7b Talents"],
  ["per", "7c Personal"],
  ["done", "Done"]
];
// a step's name without its number
const stepName = k => STEPS.find(s => s[0] === k)[1].replace(/^\d+\w?\s/, "");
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
    fin: {moveA: [], plusA: [], moveD: [], plusD: [], talents: [], focuses: []},
    aao: {attr: {}, spPick: [], later: {}, values: [], focuses: [], talents: []}
  };
}
function load() {
  try {
    const x = JSON.parse(localStorage.getItem(KEY));
    if (x && x.v === 1) return Object.assign(blank(), x, {aao: Object.assign(blank().aao, x.aao)});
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
  const r = LPR.derive(d, camp);
  brings(r, d.species, d.fin);
  r.misfits = (d.fin.talents || []).map(n => ({n, why: misfit(n, d.fin.talents, r)})).filter(x => x.why);
  r.issues = withTalents(r, "fin", d.fin.talents, r.talentNeed);
  const rk = d.fin.rank && rankNo(d.fin.rank);
  if (rk) (r.issues.per = r.issues.per || []).push(rk);
  return r;
}
// what the species and the talents add to the character: a variant's second trait (Species p. 8), the choices a species asks for, and
// the traits that come with a talent
function brings(r, from, scope) {
  const have = () => r.traits.map(t => String(t).toLowerCase()),
    add = t => t && !have().includes(String(t).toLowerCase()) && r.traits.push(t);
  r.asks = [];
  if (r.species && r.species.mixNeed && !r.species2) r.asks.push({label: r.species.mixNeed}); // Species p. 76
  [r.species, r.species2].filter(Boolean).forEach((sp, i) => {
    list(sp.traits2).forEach(add);
    if (!i) list(sp.asks).forEach(q => {
        const own = q.what === "text" && String((from.asks || {})[q.id] || "").trim();
        if (own && q.replace) r.traits[0] = own;
        else if (own) add(own);
        if (q.what === "text") return;
        const v = (from.asks || {})[q.id],
          o = list(q.list).find(x => x.name === v);
        if (o) add(o.trait);
        if (q.what ? !v : !o) r.asks.push(q);
      });
  });
  list(scope.talents).forEach(n => {
    const k = talChoiceKey(talBase(n)),
      T = TALENT_CHOICE[k],
      t = anyTalent(n, r);
    add(TALENT_TRAIT[k]);
    if (T && T.trait) add(((scope.tch || {})[talChoiceKey(n)] || "").trim());
    // an augment or cybernetic talent makes the character one (Core p. 114)
    const m = /^(Augment|Cyborg) trait$/i.exec((t && t.requirement) || "");
    if (m) add(cap(m[1].toLowerCase()));
    if (/^Augment or Cyborg trait$/i.test((t && t.requirement) || "") && !have().some(x => /augment|cyborg/.test(x))) add((scope.tch || {})[k + "Is"]);
  });
}
const anyTalent = (n, r) => talentPool(r, true).find(t => t.name === talBase(n));
const roleNow = () => {
  const x = LP.roles.find(x => x.id === (step === "aao" ? d.aao.role : d.fin.role));
  return x ? x.name : "";
};
// why a talent already taken no longer fits, in words, or ""
function misfit(n, chosen, r) {
  const t = anyTalent(n, r);
  if (!t) {
    const o = SPECIES.find(s => list(s.talents).some(x => x.name === talBase(n)));
    return o ? "It's for " + o.name + " characters." : "It can't be taken.";
  }
  const c = talCheck(t, chosen.filter(x => x !== n), r);
  return c.excl ? "You can't have it with " + c.excl + "." : c.ok || c.gm ? "" : "It needs " + needs(c.why || t.requirement) + ".";
}
const needs = q => String(q).replace(/(,| )\s*or gamemaster's permission/i, "").replace(/\s*\([^)]*\)/g, "").replace(/(\d+)\+/g, "$1 or more");
// what the talents still need, on the step that settles it
function withTalents(r, scope, chosen, need) {
  const out = Object.assign({}, r.issues),
    add = (st, m) => (out[st] = (out[st] || []).concat(m)),
    extra = augmentsExtra(r, chosen);
  if (r.asks) r.asks.forEach(q => add("species", q.label + (/[?]$/.test(q.label) ? "" : ": choose one.")));
  if (scope === "fin") {
    out.tal = (out.tal || []).filter(m => !/^Choose \d+ talents/.test(m));
    const n = list(chosen).length;
    if (n < need) add("tal", "Pick " + (need - n) + " more talent" + (need - n > 1 ? "s" : "") + ".");
    if (n > need + extra) add("tal", "Untick " + (n - need - extra) + " talent" + (n - need - extra > 1 ? "s" : "") + ": you have " + n + ", and you get " + need + ".");
  }
  list(r.misfits).forEach(x => add("tal", "Untick " + talBase(x.n).replace(/\s*\(X\)$/, "") + ". " + x.why));
  list(chosen).forEach(n => {
    const T = TALENT_CHOICE[talChoiceKey(talBase(n))],
      t = anyTalent(n, r),
      tch = (d[scope] || {}).tch || {};
    if (T && !String(tch[talChoiceKey(n)] || "").trim()) add("tal", talBase(n).replace(/\s*\(X\)$/, "") + ": " + (T.what === "text" ? "write " : "choose ") + T.label[0].toLowerCase() + T.label.slice(1) + ".");
    if (t && /^Augment or Cyborg trait$/i.test(t.requirement || "") && !r.traits.some(x => /augment|cyborg/i.test(x))) add("tal", t.name + ": choose Augment or Cyborg.");
    const c = t && talCheck(t, list(chosen).filter(x => x !== n), r);
    if (c && c.role) add("per", t.name + " needs the " + c.role + " role.");
  });
  if (r.species && r.species.name === "Human Augment" && list(chosen).filter(n => isAugTal(n, r)).length > 1 && extra > 1 && list(chosen).length > need + 1 && !String((d[scope] || {}).flaw || "").trim()) add("tal", "Write your flaw: a Human Augment with two extra Augment talents has one.");
  Object.keys(out).forEach(k => out[k].length || delete out[k]);
  return out;
}
// a Human Augment takes one or two Augment talents on top of the usual number (Species p. 55)
const isAugTal = (n, r) => /^Augment( or Cyborg)? trait$/i.test((anyTalent(n, r) || {}).requirement || "");
const augmentsExtra = (r, chosen) => (r.species && r.species.name === "Human Augment" ? Math.min(2, list(chosen).filter(n => isAugTal(n, r)).length) : 0);

// ---- rulebooks on this device (optional), for page links
const BOOKS = {core: "Core Rulebook", species: "Species Sourcebook", c24: "24th Century Campaign Guide"};
// options from the 24th Century Campaign Guide carry book: "c24" and have no roll: they are chosen, never rolled
const EV_GROUPS = [
  ["Core Rulebook (roll or choose)", x => !x.book],
  ["24th Century history, 2311 to 2379", x => x.book === "c24" && x.era !== "after"],
  ["After the TNG era, 2384 to 2387 (ask your GM)", x => x.book === "c24" && x.era === "after"]
];
const fromBook = (list, book) => list.filter(x => (x.book || "core") === book);
const bookHead = '<h3 class="eraHead">From the 24th Century Campaign Guide: pick, never rolled</h3>';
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
// the PDF reader: built in (the single-file builder), or the pdf.min.js beside this page (the table server and the
// hosted builder, which serve it as its own file, so the builder is 1.4 MB smaller)
async function pdfLib() {
  if (lib) return lib;
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = PDFLIB ? URL.createObjectURL(new Blob([PDFLIB], {type: "text/javascript"})) : "pdf.min.js";
    s.onload = res;
    s.onerror = () => rej(new Error("no viewer"));
    document.head.appendChild(s);
  });
  lib = window.pdfjsLib;
  if (!lib) throw new Error("no viewer");
  lib.GlobalWorkerOptions.workerSrc = PDFLIB ? URL.createObjectURL(new Blob([PDFWORKER], {type: "text/javascript"})) : "pdf.worker.min.js";
  return lib;
}
async function openPage(p, book) {
  const blob = await bookGet(book);
  if (!blob)
    return dlg(
      html`<h2>${BOOKS[book]}, p. ${raw(p)}</h2>
        <p>Add your own copy of the ${BOOKS[book]} under <b>My rulebooks</b> and this link opens the page.</p>`
    );
  dlg(
    html`<h2>${BOOKS[book]}</h2><div class="row"><button class="btn" data-pv="-1">Previous</button><span id="pvN" class="sub"></span>
      <button class="btn" data-pv="1">Next</button></div><div id="pv"><p class="sub">Opening the page…</p></div>`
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
    html`<h2>My rulebooks</h2>
      <p>Optional. Pick your own PDFs and the page links in this builder open them. They stay on this device; nothing is uploaded.</p>
      ${Object.entries(BOOKS).map(([k, n]) => html`<label for="bk-${k}">${n}${have[k] ? html` <span class="ok" style="display:inline;padding:2px 8px">added</span>` : ""}</label><input type="file" accept="application/pdf" id="bk-${k}" data-book="${k}">`)}
      <p class="sub">The Core Rulebook is large, so the first page can take a while to open on a phone.</p>
      <p id="bkMsg" class="sub" aria-live="polite"></p>`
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
    if (egOpen) fillEgs();
  } catch (e) {
    $("#bkMsg").textContent = "This browser would not store the file. Page numbers still work with your printed or PDF copy.";
  }
});
const pg = (p, book) =>
  p
    ? html`<button class="pg" data-page="${raw(p)}" data-bk="${raw(book || "core")}" aria-label="Open ${BOOKS[book || "core"]} page ${raw(p)}">p. ${raw(p)}</button>`
    : "";
const spBook = s => (s && s.book === "core" ? "core" : "species");
// grouped by the era each species is first seen on screen (data/species_era.json, from Memory Alpha; ruling R155). With a
// campaign era, species not yet seen by then stay hidden unless asked for, searched for, or already chosen.
const ERAS = CAMP_ERAS.map(e => [e.id, e.id === "ent" ? "First seen in the 22nd century (Enterprise)" : "First seen in the " + e.name.replace("Late", "late") + " (" + e.detail + ")"]).concat([["", "Not seen on screen"]]);
const spEra = () => campEra(camp);
const spVisible = (s, q, all) =>
  (s.id === d.species.id || !d.species.up || spBonus(s).fixed.concat(spBonus(s).from).includes(d.species.up)) && spShown(s, q, all);
const spShown = (s, q, all) =>
  camp && camp.species
    ? (spAllowed(s) || s.id === d.species.id) && (!q || s.name.toLowerCase().includes(q))
    : q
      ? s.name.toLowerCase().includes(q)
      : (spEra() ? seenBy(s, spEra()) : eraIdx(s.eraFrom) >= 0) || all || s.id === d.species.id;

// ---- every example value, read from the player's own PDF on this device (nothing is copied into the builder)
const egRead = {};
async function bookText(book, p) {
  const blob = await bookGet(book);
  if (!blob) return null;
  const L = await pdfLib();
  docs[book] = docs[book] || (await L.getDocument({data: await blob.arrayBuffer()}).promise);
  return (await (await docs[book].getPage(p + 4)).getTextContent()).items.map(i => ({x: i.transform[4], y: Math.round(i.transform[5]), t: i.str}));
}
// Core p. 96 is two columns of lines; a species' own are its SAMPLE VALUES, each after a section mark
async function bookValues(book, p) {
  const key = book + p;
  if (egRead[key]) return egRead[key];
  const it = await bookText(book, p).catch(() => null);
  if (!it) return null;
  let out;
  if (book === "core" && p === LP.examples.values.page) {
    const rows = {};
    it.filter(i => i.t.trim() && i.y < 722 && i.y > 30).forEach(i => (rows[(i.x < 300 ? "a" : "b") + (9999 - i.y)] = (rows[(i.x < 300 ? "a" : "b") + (9999 - i.y)] || "") + i.t));
    out = Object.keys(rows).sort().map(k => rows[k].trim());
  } else {
    const m = /SAMPLE VALUES\s*:(.*?)(ATTRIBUTES|TRAIT)/.exec(it.map(i => i.t).join(" ").replace(/\s+/g, " "));
    out = m ? m[1].split("§").map(t => t.trim()).filter(Boolean) : [];
  }
  return (egRead[key] = out.length ? out : null);
}
async function fillEgs() {
  const box = $("[data-egall]");
  if (!box) return;
  const aao = step === "aao",
    who = aao ? [aaoSp(), aaoSp2()] : step === "env" ? [derive().species, derive().species2] : [];
  // the ones already on the page aren't said twice
  const plain = t => String(t).replace(/[’‘]/g, "'").trim(),
    up = new Set($$(".egs:not([data-egall]) p:not(.sub)").map(p => plain(p.textContent))),
    fresh = l => l.filter(x => !up.has(plain(x)));
  let h = "";
  for (const sp of who.filter(Boolean)) {
    const l = await bookValues(spBook(sp), sp.page);
    if (l) h += html`<p class="sub">More ${sp.name} examples, ${SHORT[spBook(sp)]} ${pg(sp.page, spBook(sp))}</p>${fresh(l).map(x => html`<p>${x}</p>`)}`;
  }
  const all = await bookValues("core", LP.examples.values.page);
  if (all) h += html`<p class="sub">More general examples, Core ${pg(LP.examples.values.page)}</p>${fresh(all).map(x => html`<p>${x}</p>`)}`;
  if (!box.isConnected || !h) return;
  if (all) box.innerHTML = h;
  else if (!box.querySelector(".egMine")) box.insertAdjacentHTML("afterbegin", '<div class="egMine">' + h + "</div>");
}

// ---- small UI helpers
function dlg(h) {
  $("#dlgBody").innerHTML = h;
  if (!$("#dlg").open) $("#dlg").showModal();
}
$("#dlgClose").onclick = () => $("#dlg").close();
$("#booksBtn").onclick = booksDlg;
const pick = (key, val, on, label, dis) =>
  html`<button type="button" class="pick" data-set="${raw(key)}" data-val="${val}" aria-pressed="${String(!!on)}"${dis ? " disabled" : ""}>
    ${label || cap(val)}</button>`;
const opt = (key, o, on, extra) =>
  html`<button type="button" class="opt${o.roll ? " die" : ""}" data-set="${raw(key)}" data-val="${o.id}" aria-pressed="${String(!!on)}">${o.roll ? html`<span class="num">${Array.isArray(o.roll) ? raw(o.roll.join("–")) : raw(o.roll)}</span>` : ""}<b>${o.name}</b><span class="sub">${o.summary || ""}</span>${raw(extra || "")}</button>`;
// what a pick gives, in words: "+1 Control, Daring and Presence"
const words = (l, and) => l.map(cap).join(", ").replace(/, ([^,]*)$/, " " + and + " $1");
const gain = t => html`<span class="gain">${t}</span>`;
const spGain = s => {
  const b = spBonus(s);
  return b.choose === 3 ? "+1 to any three attributes" : "+1 " + (b.choose ? words(b.fixed, "and") + ", and " + words(b.from, "or") : words(b.fixed, "and"));
};
const envGain = (e, sp) => {
  const a = e.attr.special === "otherSpecies" ? "+1 to an attribute that species raises" : e.attr.special ? (sp && envAttrOpts(e, sp).length ? "+1 " + words(envAttrOpts(e, sp), "or") : "+1 to an attribute your species raises") : "+1 " + words(e.attr, "or");
  return [a, e.dept.length === 6 ? "+1 to any department" : "+1 " + words(e.dept, "or")];
};
// the last row of a d20 table that ends in "Roll Again or Choose"
const again = (roll, what) => html`<p class="optLast die"><span class="num">${raw(roll)}</span>${what || ""}Roll again or choose</p>`;
const txt = (key, label, val, ph, hint) =>
  html`<label for="t-${raw(key)}">${label}</label>
    <input type="text" id="t-${raw(key)}" data-text="${raw(key)}" value="${val || ""}" placeholder="${ph || ""}" maxlength="120">
    ${hint ? html`<p class="sub">${hint}</p>` : ""}`;
const sugg = (key, list) => {
  const has = [].concat(getPath(key) || []),
    full = key === "car.focuses" && [0, 1, 2].every(i => has[i]);
  return html`<div class="sugg">${list.map(f => html`<button type="button" data-sugg="${raw(key)}" data-val="${f}"${full || has.includes(f) ? " disabled" : ""}>${f}</button>`)}</div>`;
};
// real examples from the books, never our own (the owner, 01-01): plain lines under the box with their page, so they don't read
// as a list to pick from. data/lifepath.json examples; tools/suggest_test.py checks each against its page
const SHORT = {core: "Core", species: "Species Sourcebook", c24: "24th Century"};
const egs = (list, page, who, book) => html`<div class="egs"><p class="sub">${who ? who + (list.length === 1 ? " example, " : " examples, ") : "Examples from "}${SHORT[book || "core"]} ${pg(page, book)}</p>${list.map(x => html`<p>${x}</p>`)}</div>`;
// the ones that fit what was picked come first: the species' own, the world's, the career's, the experience level's
const egFor = (group, key, who) => {
  const e = LP.examples[group][key];
  return e ? egs(e.list, e.page, who, e.book) : "";
};
const egSpecies = l => l.filter(Boolean).map(s => egFor("species", s.name, s.name)).join("");
// the list of more examples stays open while the player works on a step
let egOpen = false;
document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".egMore") && e.target.isConnected) {
  egOpen = e.target.open;
  if (egOpen) fillEgs();
} }, true);
const egVal = k => {
  const r = derive(),
    first = {
      env: () => egSpecies([r.species, r.species2]) + egFor("worlds", d.env.id, (LP.environments.find(x => x.id === d.env.id) || {}).name),
      car: () => egFor("careers", d.car.id, (LP.careers.find(x => x.id === d.car.id) || {}).name),
      exp: () => egFor("experience", d.exp.id, (LP.experience.find(x => x.id === d.exp.id) || {}).name),
      aao: () => egSpecies([aaoSp(), aaoSp2()]),
      fin: () => ""
    }[k]();
  const all = LP.examples.values[k === "aao" ? "fin" : k];
  return raw(first + egs(all.slice(0, 3), LP.examples.values.page, first ? "General" : "") + html`<details class="egMore"${egOpen ? " open" : ""}><summary>More example values</summary><div class="egs" data-egall="${raw(k)}">${all.slice(3).map(x => html`<p>${x}</p>`)}<p class="sub egAdd">Add your own rulebooks to see every example from the book here.</p><button type="button" class="btn" data-act="addBook">Add a rulebook</button></div></details>`);
};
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
const MEANINGS = html`<details><summary>What the attributes and departments mean</summary>
  <p class="sub">Every roll uses one attribute (how you act) plus one department (what you know). Added together, they are the number your dice must not go over.</p>
  <p><b>Attributes</b></p>${A.map(a => html`<p class="sub"><b>${cap(a)}:</b> ${raw(MEAN[a])}</p>`)}<p><b>Departments</b></p>
  ${D.map(x => html`<p class="sub"><b>${cap(x)}:</b> ${raw(MEAN[x])}</p>`)}</details>`;
// ---- the steps
function sheetBox(r) {
  return html`<details class="sheet" open><summary>Your character</summary>${sheetIn(r)}</details>`;
}
const ratingCell = (r, k, v, base, bad) =>
  html`<span class="${bad ? "bad" : v > base ? "up" : ""}" title="${(r.src[base === 7 ? "at" : "dp"][k] || []).join(", ")}"><span>${cap(k)}</span><b>${raw(v)}</b></span>`;
const ratingCells = r => html`${A.map(a => ratingCell(r, a, r.at[a], 7, r.at[a] > r.aMax))}${D.map(x => ratingCell(r, x, r.dp[x], 1, r.dp[x] > r.dMax))}`;
function sheetIn(r) {
  const nm = (L, id) => (L.find(x => x.id === id) || {}).name,
    line = (k, v) => (v ? html`<dt>${k}</dt><dd>${v}</dd>` : "");
  return html`<div class="grid6">${ratingCells(r)}</div><dl class="facts">${line("Species", [r.species && r.species.name, r.species2 && r.species2.name].filter(Boolean).join(" and "))}${line("From", nm(LP.environments, d.env.id))}${line("Career", r.career && r.career.name)}${line("Talents", r.talentsAuto.map(t => (LP.experienceTalents.find(x => x.id === t) || {}).name).concat(list(r.spTalents), list(d.fin.talents).map(n => talNamed("fin", n).replace(/\s*\(X\)$/, ""))).join(", "))}</dl>
    <p class="sub">Attributes total ${raw(r.totA)} of ${raw(F.attrTotal)}, departments ${raw(r.totD)} of ${raw(F.deptTotal)}. Stress ${raw(r.stress)}${r.stressFrom !== "fitness" ? raw(" (from " + cap(r.stressFrom) + ")") : ""}.</p>
    ${r.traits.filter(Boolean).length ? html`<p class="sub">Traits: ${r.traits.filter(Boolean).join(", ")}</p>` : ""}${r.focuses.filter(Boolean).length ? html`<p class="sub">Focuses: ${r.focuses.filter(Boolean).join(", ")}</p>` : ""}${r.values.filter(Boolean).length ? html`<p class="sub">Values: ${r.values.filter(Boolean).join("; ")}</p>` : ""}`;
}
function rollBtn(what, label) {
  return html`<button type="button" class="btn" data-roll="${raw(what)}">${label || "Roll d20"}</button>`;
}
// a Starfleet officer's track comes from a second roll (Core p. 120)
const trackOf = c => {
  const t = c.track && LP.trackRoll.find(x => x.track === c.track);
  return t ? html`<span class="sub">Track roll ${raw(t.roll.join("–"))}</span>` : "";
};
// would one more break the limit: above it, or a second one at it (Core p. 132)
const over = (r, w, k) => {
  const o = w === "A" ? r.at : r.dp,
    m = w === "A" ? r.aMax : r.dMax;
  return o[k] + 1 > m || (!r.untapped && o[k] + 1 === m && Object.keys(o).some(x => x !== k && o[x] >= m));
};
// what a department stands at before the career, for the careers that stop at 4 (Core pp. 121 to 124)
const before4 = x => 1 + (d.env.dept === x) + (d.upb.dept === x);
const VIEWS = {
  start() {
    const has = d.species.id || d.env.id || d.car.id;
    return html`<h2>Make a character</h2><div class="ways">
      <button type="button" class="opt way" data-go="aao"><b>All at once</b><span class="tag">Good for a first session</span>
      <span class="sub">About five minutes on one screen: role, attributes, species, two departments and a value. The rest gets decided as you play. Core p. 142.</span></button>
      <button type="button" class="opt way" data-go="species"><b>Lifepath</b><span class="tag">About 20 minutes: best before the session</span><span class="sub">Seven steps that tell your backstory: species, where you grew up, career and the events that shaped you. Pick or roll a d20 for most; Experience (Veteran if random) and Finishing Touches are chosen. Jem'Hadar and Vorta have their own version of steps two and three, and Lanthanites are always Veterans (Species pp. 59, 74 and 113). Core p. 97.</span></button></div>
      <p class="sub">Everything here follows the Core Rulebook, chapter 4. Descriptions are summaries; add your PDF under <b>My rulebooks</b> to open the real pages. Your progress is saved on this device as you go.
      </p>${has ? html`<div class="ok">You have a Lifepath character in progress. Tap Lifepath to carry on, or start again.</div><div class="row"><button class="btn" data-act="reset">Start a new character</button></div>` : ""}
      <h3>Your GM's campaign</h3>
      ${camp ? html`<div class="ok">${campText()}</div>${camp.source === "table" ? html`<p class="sub">Set by your GM at the table.</p>` : html`<div class="row"><button class="btn" data-act="campOff">Remove campaign settings</button></div>`}` : html`<p class="sub">If your GM gave you a campaign code, paste it here. It limits the choices to what fits the campaign. At the table, the builder picks up the GM's settings by itself.</p><label for="campIn">Campaign code</label><textarea id="campIn" placeholder="STA2E-CAMPAIGN:..."></textarea><div class="row"><button class="btn" data-act="campOn">Use this code</button></div><p id="campMsg" class="sub" aria-live="polite"></p>`}
      <h3>When you finish</h3>
      <p>You get a character file and a short code. Bring either to the table: on the player page, tap <b>Load my character</b>, and the GM approves it.</p>`;
  },
  species() {
    const r = derive(),
      sp = r.species,
      b = spBonus(sp),
      q = (d.species.q || "").toLowerCase(),
      all = !!d.species.all,
      got = spAttrs(sp, d.species.pick);
    const panel = sp
      ? html`<div id="spPanel"><dl class="facts"><dt>Trait${r.traits.length > 1 ? "s" : ""}</dt><dd>${r.traits.join(", ")}</dd><dt>Attributes</dt><dd>${got.length ? got.map(a => cap(a) + " " + r.at[a]).join(", ") : "Choose three below"}</dd></dl>${
          b.choose
            ? html`<p>Choose ${raw(b.choose === 3 ? "three" : "one")} to raise by 1:</p><div class="row">${b.from.map(a =>
                pick(
                  "species.pick",
                  a,
                  (d.species.pick || []).includes(a),
                  cap(a),
                  !(d.species.pick || []).includes(a) && (d.species.pick || []).length >= b.choose
                )
              )}</div>`
            : ""
        }${sp.ability ? abilityHtml({name: sp.ability.name, ability: true}, {kind: "pc", species: sp.name}) : ""}${asksHtml("species", sp)}${grantsHtml("species.tele", sp, d.species.tele)}${implantsHtml("species", sp)}${mixHtml("species.mix", sp, d.species.mix)}<dl class="facts">${
          sp.seen && sp.seen.length ? html`<dt>On screen</dt><dd><details><summary>${raw(sp.seen.length)} series and films</summary>${sp.seen.join(", ")}.${sp.eraNote ? html` ${sp.eraNote}` : ""}</details></dd>` : ""
        }<dt>Book</dt><dd>${BOOKS[spBook(sp)]} ${pg(sp.page, spBook(sp))}</dd></dl></div>`
      : "";
    const item = s => {
      const hide = !spVisible(s, q, all);
      return (
        String(opt("species.id", {id: s.id, name: s.name, summary: s.summary}, s.id === d.species.id, gain(spGain(s)))).replace(
          "<button ",
          html`<button data-era="${raw(s.eraFrom)}"${hide ? " hidden" : ""} `
        ) + (s.id === d.species.id ? panel : "")
      );
    };
    const list = ERAS.map(([era, label]) => {
      const L = SPECIES.filter(s => (s.eraFrom || "") === era && s.id !== d.species.id);
      const [, head, more] = /^(.*?)(?: \((.*)\))?$/.exec(label);
      if (!L.length) return "";
      return html`<h3 class="eraHead" data-erah="${raw(era)}"${L.some(s => spVisible(s, q, all)) ? "" : " hidden"}><span>${raw(head)}${more ? html`<small>${raw(more)}</small>` : ""}</span></h3>
        ${raw(L.map(item).join(""))}`;
    }).join("");
    return html`<h2>Species</h2>
      <p>Pick a species. It gives you a trait, an ability and +1 to three attributes. ${pg(99)}</p>
      ${sp ? html`<div class="picked">${raw(item(sp))}</div><details class="others"><summary>Choose a different species</summary>` : ""}<div class="find"><div><label for="t-spq">Find a species</label><input type="text" id="t-spq" data-text="species.q" value="${d.species.q || ""}" placeholder="Name"></div>
      <div><label for="s-up">Attribute it raises</label><select id="s-up" data-sel="species.up"><option value="">Any</option>${A.map(a => html`<option value="${raw(a)}"${a === d.species.up ? " selected" : ""}>${cap(a)}</option>`)}</select></div></div>
      ${camp && camp.species ? html`<p class="ok">Your GM's campaign allows ${raw(SPECIES.filter(spAllowed).length)} species.</p>` : spEra() ? html`<label class="chk"><input type="checkbox" data-spall="1"${all ? " checked" : ""}> Show species first seen after ${raw(eraName(spEra()))} (ask your GM)</label>` : ""}
      <div class="opts" id="spList">${raw(list)}</div><p id="spNone"${SPECIES.some(s => spVisible(s, q, all)) ? " hidden" : ""}>No species match.</p>${sp ? raw("</details>") : ""}
      <div class="helps">${raw(MEANINGS)}<details><summary>About the eras</summary><p>Species are listed by the era they are first seen in on screen (from Memory Alpha). Any species can appear in any era if your group agrees ${pg(4, "species")}.</p></details></div>`;
  },
  env() {
    const r = derive(),
      e = LP.environments.find(x => x.id === d.env.id),
      sp = r.species;
    let h = html`<h2>Environment</h2><p>Pick where you grew up, or roll. It gives you a value, +1 to an attribute and +1 to a department. ${pg(115)}
      </p><div class="row">${rollBtn("env")}<span id="rollOut" aria-live="polite">${d.env.rolled || ""}</span></div>
      <div class="opts">${fromBook(LP.environments, "core").map(x => opt("env.id", x, x.id === d.env.id, envGain(x, sp).map(gain).join("")))}${again("19–20")}</div>${
        fromBook(LP.environments, "c24").filter(x => envAllowed(x) || x.id === d.env.id).length
          ? html`${raw(bookHead)}<p class="sub">Specific worlds, open to any species. ${pg(8, "c24")}</p><div class="opts">${fromBook(
              LP.environments,
              "c24"
            )
              .filter(x => envAllowed(x) || x.id === d.env.id)
              .map(x => opt("env.id", x, x.id === d.env.id, envGain(x, sp).map(gain).join("")))}</div>`
          : ""
      }`;
    if (e) {
      h += html`<h3 class="sr">${e.name}</h3>`;
      if (e.attr.special === "otherSpecies")
        h += html`<label for="envOther">The species that raised you</label><select id="envOther" data-sel="env.other">
          <option value="">Choose</option>
          ${ERAS.map(([era, label]) => html`<optgroup label="${label}">${SPECIES.filter(s => (s.eraFrom || "") === era && (!sp || s.id !== sp.id)).map(s => html`<option value="${raw(s.id)}"${s.id === d.env.other ? " selected" : ""}>${s.name}</option>`)}</optgroup>`)}
          </select>`;
      const ao = envAttrOpts(e, sp);
      h += html`<p class="lab">+1 attribute</p><div class="row">
        ${ao.length ? ao.map(a => pick("env.attr", a, d.env.attr === a)) : html`<span class="sub">${e.attr.special === "speciesAttr" ? "Pick your species first." : "Pick a species above first."}</span>`}</div>`;
      h += html`<p class="lab">+1 department</p><div class="row">${e.dept.map(x => pick("env.dept", x, d.env.dept === x))}</div>`;
      h += txt("env.value", "Value (you can leave this for later)", d.env.value, "", "It should reflect the place and culture you grew up in.") + egVal("env") + html`<dl class="facts"><dt>Book</dt><dd>${BOOKS[e.book || "core"]} ${pg(e.page, e.book)}</dd></dl>`;
    }
    return h;
  },
  upb() {
    const u = LP.upbringings.find(x => x.id === d.upb.id);
    let h = html`<h2>Upbringing</h2>
      <p>Your family, education and early influences, and whether you accepted them or rebelled. 3 attribute points, +1 department, a focus and a talent. ${pg(117)}
      </p><div class="row">${rollBtn("upb")}<span id="rollOut" class="sub" aria-live="polite">${d.upb.rolled || ""}</span></div>
      <div class="opts">${LP.upbringings.map(x => opt("upb.id", x, x.id === d.upb.id))}${again("19–20")}</div>`;
    if (u) {
      const bon = o =>
        Object.entries(o)
          .map(([a, n]) => cap(a) + " +" + n)
          .join(", ");
      h += html`<h3>${u.name} ${pg(u.page)}</h3><div class="opts">
        <button type="button" class="opt" data-set="upb.mode" data-val="accept" aria-pressed="${String(d.upb.mode === "accept")}">
        <b>Accepted it: ${raw(bon(u.accept))}</b><span class="sub">${u.acceptText}</span></button>
        <button type="button" class="opt" data-set="upb.mode" data-val="rebel" aria-pressed="${String(d.upb.mode === "rebel")}">
        <b>Rebelled: ${raw(bon(u.rebel))}</b><span class="sub">${u.rebelText}</span></button></div><p>Department +1:</p><div class="row">
        ${u.dept.map(x => pick("upb.dept", x, d.upb.dept === x))}</div>
        ${txt("upb.focus", "Focus", d.upb.focus, "Something related to how you grew up")}${sugg("upb.focus", u.focuses)}
        <p class="sub">You also gain a talent. You pick all your talents in the Talents step, at the end, once your numbers are final.</p>`;
    }
    return h;
  },
  car() {
    const c = LP.careers.find(x => x.id === d.car.id),
      r = derive();
    let h = html`<h2>Career Path</h2>
      <p>Your training and profession: a trait, a value, 3 attribute points, +2 to a major department and +1 to two others, three focuses and a talent. ${pg(120)}
      </p><div class="row">${rollBtn("car", d.car.trackDue ? "Roll the track" : "")}<span id="rollOut" class="sub" aria-live="polite">${d.car.rolled || ""}</span></div>
      <div class="opts">${fromBook(LP.careers, "core").map(x => opt("car.id", x, x.id === d.car.id, trackOf(x)))}${again("19–20", "on the track roll: ")}</div>${
        fromBook(LP.careers, "c24").filter(x => carAllowed(x) || x.id === d.car.id).length
          ? html`${raw(bookHead)}<div class="opts">${fromBook(LP.careers, "c24")
              .filter(x => carAllowed(x) || x.id === d.car.id)
              .map(x => opt("car.id", x, x.id === d.car.id))}</div>`
          : ""
      }`;
    if (c) {
      const ap = d.car.attrs || {},
        used = Object.values(ap).reduce((s, n) => s + n, 0);
      h += html`<h3>${c.name} ${pg(c.page, c.book)}</h3>
        ${txt("car.trait", "Trait", d.car.trait || c.trait, c.trait, c.traitNote)}${c.trait2 ? txt("car.trait2", "Second trait (optional)", d.car.trait2, "", c.trait2) : ""}${txt("car.value", "Value (you can leave this for later)", d.car.value, "", c.valueHint)}${egVal("car")}
        <p>Attribute points: ${raw(3 - used)} left. Either +1 to three attributes, or +2 to one and +1 to another.${c.attrNeed ? raw(" At least one must be " + c.attrNeed.map(cap).join(" or ") + ".") : ""}
        </p><div class="grid6 pts">
        ${A.map(a => html`<span><span>${cap(a)} ${ap[a] ? raw("+" + ap[a]) : ""}</span><span><button type="button" class="pick" data-cap="${raw(a)}" data-n="-1" aria-label="Less ${raw(a)}"${ap[a] ? "" : " disabled"}>−</button> <button type="button" class="pick" data-cap="${raw(a)}" data-n="1" aria-label="More ${raw(a)}"${used >= 3 || (ap[a] || 0) >= 2 ? " disabled" : ""}>+</button></span></span>`)}
        </div>${raw(MEANINGS)}<p>Major department (+2): the subject you trained hardest in.</p><div class="row">
        ${c.major.map(x => pick("car.major", x, d.car.major === x, cap(x), c.cap4 && d.car.major !== x && before4(x) + 2 > 4))}</div><p>Two other departments (+1 each):</p><div class="row">
        ${D.filter(x => x !== d.car.major).map(x =>
          pick(
            "car.minors",
            x,
            (d.car.minors || []).includes(x),
            cap(x),
            !(d.car.minors || []).includes(x) && ((d.car.minors || []).length >= 2 || (c.cap4 && before4(x) + 1 > 4))
          )
        )}</div>${c.cap4 ? html`<p class="sub">No department may go above 4 at this step.</p>` : ""}${c.swap ? html`<details${d.car.swapFrom ? " open" : ""}><summary class="sub" style="cursor:pointer;min-height:32px">Optional: move a point between departments</summary><p class="sub">Lower one department you didn't raise in this step by 1, and add it to one you didn't raise either.</p><p>Take 1 from:</p><div class="row">${D.filter(x => x !== d.car.major && !(d.car.minors || []).includes(x)).map(x => pick("car.swapFrom", x, d.car.swapFrom === x))}</div><p>Give it to:</p><div class="row">${D.filter(x => x !== d.car.major && !(d.car.minors || []).includes(x) && x !== d.car.swapFrom).map(x => pick("car.swapTo", x, d.car.swapTo === x))}</div></details>` : ""}
        <h3>Three focuses</h3><p class="sub">At least one should fit this career.</p>
        ${[0, 1, 2].map(i => txt("car.focuses." + i, "Focus " + (i + 1), (d.car.focuses || [])[i], ""))}${sugg("car.focuses", c.focuses)}
        <p class="sub">You also gain a talent, picked in the Talents step, at the end.</p>`;
    }
    return h;
  },
  exp() {
    const e = LP.experience.find(x => x.id === d.exp.id),
      sp = spOf(d.species.id),
      only = sp && sp.exp,
      as = vetAs();
    let h = html`<h2>Experience</h2>
      <p>How far along your career you are. You gain a value and a talent. Choose this rather than rolling. ${pg(127)}</p>${only ? html`<p>${sp.name}s are always ${LP.experience.find(x => x.id === only).name}s. ${pg(74, "species")}</p>` : ""}<div class="opts">
      ${LP.experience.map(x => (only && x.id !== only && x.id !== d.exp.id ? raw(String(opt("exp.id", x, false)).replace("<button ", "<button disabled ")) : opt("exp.id", x, x.id === d.exp.id)))}</div>`;
    if (e) {
      const t = LP.experienceTalents.find(x => x.id === e.talent);
      h += html`<h3>${e.name} ${pg(e.page)}</h3>
        ${txt("exp.value", "Value (you can leave this for later)", d.exp.value, "", e.value)}${egVal("exp")}${t && sp && sp.vetAs && e.id === "veteran" ? html`<p class="lab">Your talent</p><div class="row">${pick("exp.as", "", !as, t.name)}${pick("exp.as", sp.vetAs, !!as, sp.vetAs)}</div>` : ""}${t ? abilityHtml({name: as || t.name}, as ? {kind: "pc", species: sp.name} : {kind: "pc"}) : html`<p class="sub">Talent: any one you qualify for, picked in the Talents step, at the end.</p>`}${e.id === "novice" ? html`<p>Untapped Potential attribute:</p><div class="row">${A.map(a => pick("exp.untapped", a, d.exp.untapped === a))}</div>` : ""}`;
    }
    return h;
  },
  ev() {
    let h = html`<h2>Career Events</h2>
      <p>Two turning points in your career. Each gives +1 to an attribute, +1 to a department and a focus, and sometimes an optional trait. ${pg(128)}
      </p>${camp && camp.history === false ? "" : html`<p class="sub">You can also pick a real moment in 24th-century history instead (24th Century Campaign Guide ${pg(13, "c24")}). Those are chosen, never rolled.</p>`}${
        camp && camp.year && camp.history !== false
          ? txt(
              "fin.age",
              "How old is your character in " + camp.year + "?",
              d.fin.age,
              "For example, 28",
              "Your GM's campaign is set in " +
                camp.year +
                ". Your age decides which historical events you were old enough to take part in."
            )
          : ""
      }`;
    [0, 1].forEach(i => {
      const e = (d.ev[i] = d.ev[i] || {}),
        E = LP.careerEvents.find(x => x.id === e.id);
      h += html`<h3>Event ${i + 1}</h3><div class="row">${rollBtn("ev" + i)}<span class="sub" aria-live="polite">${e.rolled || ""}</span>
        </div><label for="ev${i}">Career event</label><select id="ev${i}" data-sel="ev.${i}.id"><option value="">Choose</option>
        ${EV_GROUPS.map(([label, keep]) => {
          const L = LP.careerEvents.filter(keep).filter(x => evStatus(x).show || x.id === e.id);
          return L.length
            ? html`<optgroup label="${label}">${raw(
                L.map(x => {
                  const st = evStatus(x);
                  return html`<option value="${x.id}"${x.id === e.id ? " selected" : ""}${(d.ev[1 - i] && d.ev[1 - i].id === x.id) || (!st.ok && x.id !== e.id) ? " disabled" : ""}>${x.roll ? raw(x.roll + ". ") : html`${x.years}: `}${x.name}${st.at != null ? raw(" (you were " + (st.at < 0 ? "not born" : st.at) + ")") : ""}</option>`;
                }).join("")
              )}</optgroup>`
            : "";
        })}</select>`;
      if (E) {
        const choose = (key, v, all, cur) =>
          Array.isArray(v)
            ? html`</p><div class="row">${v.map(a => pick(key, a, cur === a))}</div>`
            : v === "any"
              ? html`</p><div class="row">${all.map(a => pick(key, a, cur === a))}</div>`
              : html`<b>${raw(cap(v))} +1</b></p>`;
        const st = evStatus(E);
        h += html`${
          E.years
            ? html`<p><b>${E.years}.</b> <span class="sub">${
                !st.ok
                  ? html`Not open to you: ${st.why}`
                  : st.at != null
                    ? raw("Your character was " + st.at + (E.end > E.start ? " by its end" : "") + ".")
                    : raw(
                        "Your character must be old enough to have been there" +
                          (E.era === "after" && !(camp && camp.year) ? ", and it's after the TNG era: ask your GM" : "") +
                          "."
                      )
              }</span></p>`
            : ""
        }<p class="sub">${E.summary} ${pg(E.page, E.book)}${E.note ? html` ${E.note}` : ""}</p>
          <p>Attribute${Array.isArray(E.attr) ? " (choose one)" : ""}: ${raw(choose("ev." + i + ".attr", E.attr, A, e.attr))}
          <p>Department${Array.isArray(E.dept) ? " (choose one)" : ""}: ${raw(choose("ev." + i + ".dept", E.dept, D, e.dept))}${txt("ev." + i + ".focus", "Focus", e.focus, "")}${sugg("ev." + i + ".focus", E.focuses.filter(f => !/^A focus /.test(f)))}${E.focuses.filter(f => /^A focus /.test(f)).map(f => html`<p class="sub">Or write in ${f[0].toLowerCase() + f.slice(1)}.</p>`)}${E.trait ? txt("ev." + i + ".trait", "Optional trait", e.trait, E.trait) : ""}`;
      }
    });
    return h;
  },
  fin() {
    const r = derive(),
      fa = r.fixA,
      fd = r.fixD;
    let h = html`<h2>Limits</h2>
      <p>A final value, numbers brought within the limits, then +1 to two attributes and two departments. Talents and personal details come next. ${pg(132)}</p>`;
    h +=
      txt("fin.value", "Final value", d.fin.value, "", "It can come from a career event, or be a bond with someone in the crew, an organization or a culture.") +
      egVal("fin");
    const emptyV = r.values.filter(v => !v).length - (d.fin.value ? 0 : 1);
    if (emptyV > 0)
      h += html`<p class="sub">
        ${raw(emptyV)} earlier value${emptyV > 1 ? "s are" : " is"} still blank. You can go back and fill them in, or leave them to decide in play.</p>`;
    h += html`<h3>Attributes</h3>
      <p class="sub">${r.untapped ? html`Limit ${raw(r.aMax)} while you have Untapped Potential; more than one may be at ${raw(r.aMax)} (p. 127).` : html`Limit ${raw(r.aMax)}, and only one at ${raw(r.aMax)}.`}</p>`;
    if (fa.atMax.length > 1 && !r.untapped)
      h += html`<p>Several attributes reached ${raw(r.aMax)}. Which one keeps it?</p><div class="row">
        ${fa.atMax.map(a => pick("fin.keepA", a, (d.fin.keepA || fa.atMax[0]) === a))}</div>`;
    if (fa.points)
      h += html`<p>${raw(fa.points)} attribute point${fa.points > 1 ? "s were" : " was"} over the limit and came off. Tap where ${fa.points > 1 ? "they go" : "it goes"} (${raw((d.fin.moveA || []).length)} of ${raw(fa.points)} placed):</p>
        <div class="row">${A.map(a => html`<button type="button" class="pick" data-move="moveA" data-val="${raw(a)}"${(d.fin.moveA || []).length >= fa.points || over(r, "A", a) ? " disabled" : ""}>${cap(a)} ${raw(r.at[a])}</button>`)}
        <button type="button" class="lnk" data-act="clearMoveA"${(d.fin.moveA || []).length ? "" : " disabled"}>Clear</button></div>`;
    h += html`<p>+1 to two attributes:</p><div class="row">${A.map(a =>
      pick(
        "fin.plusA",
        a,
        (d.fin.plusA || []).includes(a),
        cap(a) + " " + r.at[a],
        !(d.fin.plusA || []).includes(a) && ((d.fin.plusA || []).length >= 2 || over(r, "A", a))
      )
    )}</div>`;
    h += html`<h3>Departments</h3><p class="sub">${r.untapped ? html`Limit ${raw(r.dMax)} while you have Untapped Potential; more than one may be at ${raw(r.dMax)} (p. 127).` : html`Limit ${raw(r.dMax)}, and only one at ${raw(r.dMax)}.`}</p>`;
    if (fd.atMax.length > 1 && !r.untapped)
      h += html`<p>Several departments reached ${raw(r.dMax)}. Which one keeps it?</p><div class="row">
        ${fd.atMax.map(x => pick("fin.keepD", x, (d.fin.keepD || fd.atMax[0]) === x))}</div>`;
    if (fd.points)
      h += html`<p>${raw(fd.points)} department point${fd.points > 1 ? "s were" : " was"} over the limit and came off. Tap where ${fd.points > 1 ? "they go" : "it goes"} (${raw((d.fin.moveD || []).length)} of ${raw(fd.points)} placed):</p>
        <div class="row">${D.map(x => html`<button type="button" class="pick" data-move="moveD" data-val="${raw(x)}"${(d.fin.moveD || []).length >= fd.points || over(r, "D", x) ? " disabled" : ""}>${cap(x)} ${raw(r.dp[x])}</button>`)}
        <button type="button" class="lnk" data-act="clearMoveD"${(d.fin.moveD || []).length ? "" : " disabled"}>Clear</button></div>`;
    h += html`<p>+1 to two departments:</p><div class="row">${D.map(x =>
      pick(
        "fin.plusD",
        x,
        (d.fin.plusD || []).includes(x),
        cap(x) + " " + r.dp[x],
        !(d.fin.plusD || []).includes(x) && ((d.fin.plusD || []).length >= 2 || over(r, "D", x))
      )
    )}</div>`;
    return h;
  },
  tal() {
    const r = derive();
    let h = html`<h2>Talents</h2>`;
    const nf = r.focuses.filter(Boolean).length - (d.fin.focuses || []).filter(Boolean).length;
    if (nf < r.focusNeed)
      h += html`<h3>Focuses</h3><p>You finish with ${r.focusNeed > F.focuses ? html`${raw(r.focusNeed)} focuses: six, plus ${raw(r.focusNeed - F.focuses)} from your species, talents or role` : "six focuses"}. Name ${raw(r.focusNeed - nf)} more. ${pg(132)}</p>
        ${raw(Array.from({length: r.focusNeed - nf}, (_, i) => txt("fin.focuses." + i, "Focus " + (nf + i + 1), (d.fin.focuses || [])[i], "")).join(""))}`;
    h += html`${nf < r.focusNeed ? html`<h3>Talents</h3>` : ""}
      <p>Pick ${raw(r.talentNeed)} talents. ${pg(132)}${r.talentsAuto.length ? html` You also have ${autoNames(r).join(" and ")}, from your Experience step.` : ""}${r.species && r.species.name === "Human Augment" ? " You may take one or two more that need the Augment trait." : ""}</p>
      <div class="talBar" id="talBar"><b>${raw(list(d.fin.talents).length)} of ${raw(r.talentNeed)}</b>${list(d.fin.talents).filter(n => talBase(n) === n).map(n => html`<button type="button" data-act="talGo" data-n="${n}">${shortTal(n)}</button>`)}</div>${talentList(r)}`;
    return h;
  },
  per() {
    const r = derive();
    let h = html`<h2>Personal details</h2>
      <p>Who your character is. Role and rank are often decided with the rest of the group. ${pg(132)}</p>`;
    h += html`${txt("fin.name", "Name", d.fin.name, "")}${txt("fin.pronouns", "Pronouns", d.fin.pronouns, "")}${txt("fin.age", "Age (optional)", d.fin.age, "", camp && camp.year ? "In " + camp.year + ", your GM's campaign year." : "")}${txt("fin.pastime", "Pastime (optional)", d.fin.pastime, "", "")}${egs(LP.examples.pastimes.list, LP.examples.pastimes.page)}
      <label for="role">Role (often decided with the group)</label><select id="role" data-sel="fin.role">
      <option value="">Decide at the table</option>${["Service", "Other"].map(
        g =>
          html`<optgroup label="${raw(g)} roles">${LP.roles
            .filter(x => x.group === g)
            .map(x => html`<option value="${x.id}"${x.id === d.fin.role ? " selected" : ""}>${x.name}</option>`)}</optgroup>`
      )}</select>${d.fin.role ? raw((x => html`<p class="sub">${x.benefit} ${pg(x.page)}</p>`)(LP.roles.find(x => x.id === d.fin.role))) : ""}${
        d.fin.role === "expert" ? txt("fin.roleValue", "The Expert's extra value", d.fin.roleValue, "", "What your work means to you. You can leave it to decide in play.") : ""
      }${(d.fin.talents || []).includes("Warrior's Spirit") ? html`<label for="wsBlade">Warrior's Spirit: your standard-issue blade</label><select id="wsBlade" data-sel="fin.batleth"><option value=""${d.fin.batleth ? "" : " selected"}>Mek'leth (a blade)</option><option value="1"${d.fin.batleth ? " selected" : ""}>Bat'leth (a heavy blade)</option></select><p class="sub">${pg(153)}</p>` : ""}${(d.fin.talents || []).includes("Orb Experience") ? txt("fin.orbValue", "Orb Experience's extra value", d.fin.orbValue, "", "A prophecy or insight from your vision (Core p. 151). You can leave it to decide in play.") : ""}
      ${raw(rankHtml())}
      <label for="t-notes">Notes (optional)</label><textarea id="t-notes" data-text="fin.notes">${d.fin.notes || ""}</textarea>`;
    return h;
  },
  // All at once: Creation in Play (Core pp. 142 and 143) on one screen; the totals stay pinned at the bottom
  aao() {
    const c = d.aao,
      r = aaoDerive(),
      sp = aaoSp(),
      b = spBonus(sp),
      picks = (c.spPick || []).filter(a => b.from.includes(a)),
      role = LP.roles.find(x => x.id === c.role),
      has = a => Number.isInteger(c.attr[a]),
      used = i => A.some(a => c.attr[a] === i),
      str = v => String(v || "").trim(),
      sec = (n, title, done, body) =>
        html`<section class="aSec${done ? " ok2" : ""}"><h3><span class="aNum" aria-hidden="true">${done ? "✓" : String(n)}</span>${title}${done ? html`<span class="sr">: done</span>` : ""}</h3>${body}</section>`,
      groups = [...new Set(LP.roles.map(x => x.group))];
    return html`<h2>All at once</h2>
      <p>Creation in Play: the basics now, then values, focuses, talents and four departments get decided as you play. ${pg(142)}</p>
      ${txt("aao.name", "Name", c.name, "Ensign T'Lara")}${txt("aao.pronouns", "Pronouns (optional)", c.pronouns, "")}
      ${sec(1, "Role and trait", c.role && str(c.trait), html`<label for="aRole">Role</label><select id="aRole" data-sel="aao.role"><option value="">Choose</option>
        ${groups.map(g => html`<optgroup label="${g}">${LP.roles.filter(x => x.group === g).map(x => html`<option value="${x.id}"${x.id === c.role ? " selected" : ""}>${x.name}</option>`)}</optgroup>`)}</select>
        ${role ? html`<p class="sub">${role.benefit} ${pg(role.page)}</p>` : ""}${txt("aao.trait", "A trait for their career", c.trait, "Starfleet Officer")}${sugg("aao.trait", [...new Set(LP.careers.map(x => x.trait).filter(Boolean))])}`)}
      ${sec(2, "Attributes", r.placed, html`<p class="aNext">${aaoSel() === null ? "All six ratings placed." : html`Next to place: <b>${raw(CIP.attrs[aaoSel()])}</b>. Tap an attribute to give it this rating, or tap another rating first. Tap an attribute again to take its rating back.`}</p>
        <div class="row rates" role="group" aria-label="Ratings">${CIP.attrs.map((v, i) => html`<button type="button" class="pick rate" data-rate="${raw(i)}" aria-pressed="${String(aaoSel() === i)}"${used(i) ? " disabled" : ""}>${raw(v)}</button>`)}</div>
        <div class="aAttrs">${A.map(a => html`<button type="button" class="aAt${has(a) ? " set" : ""}" data-aat="${raw(a)}"><span>${cap(a)}</span><b>${has(a) ? raw(CIP.attrs[c.attr[a]]) : "–"}${r.spAt.includes(a) ? html`<small> +1</small>` : ""}</b></button>`)}</div>
        ${raw(MEANINGS)}`)}
      ${sec(3, "Species", sp && picks.length >= b.choose, html`<label for="aSp">Species</label><select id="aSp" data-sel="aao.species"><option value="">Choose</option>
        ${ERAS.map(([era, label]) => html`<optgroup label="${label}">${SPECIES.filter(s => (s.eraFrom || "") === era && (!(camp && camp.species) || spAllowed(s) || s.id === c.species)).map(s => html`<option value="${raw(s.id)}"${s.id === c.species ? " selected" : ""}>${s.name}</option>`)}</optgroup>`)}</select>
        ${sp ? html`<p class="sub">Trait: ${sp.trait || sp.name}. ${sp.attributes}. ${pg(sp.page, spBook(sp))}</p>${implantsHtml("aao", sp)}${mixHtml("aao.mix", sp, d.aao.mix)}${sp.ability ? abilityHtml({name: sp.ability.name, ability: true}, {kind: "pc", species: sp.name}) : ""}${asksHtml("aao", sp)}${grantsHtml("aao.tele", sp, d.aao.tele)}${
          b.choose ? html`<p><b>Choose ${raw(b.choose)}:</b></p><div class="row">${b.from.map(a => pick("aao.spPick", a, picks.includes(a), cap(a), !picks.includes(a) && picks.length >= b.choose))}</div>` : ""
        }` : ""}`)}
      ${sec(4, "Two departments", CIP.splits[c.split] && c.d1 && c.d2, html`<div class="row">${pick("aao.split", "53", c.split === "53", "5 and 3")}${pick("aao.split", "44", c.split === "44", "4 and 4")}</div>
        <p>${c.split === "44" ? "One at 4:" : "At 5:"}</p><div class="row">${D.map(k => pick("aao.d1", k, c.d1 === k))}</div>
        <p>${c.split === "44" ? "The other at 4:" : "At 3:"}</p><div class="row">${D.filter(k => k !== c.d1).map(k => pick("aao.d2", k, c.d2 === k))}</div>
        <p class="sub">A Starfleet officer's first one usually matches their division, such as Medicine for a doctor. The other four stay blank until they come up in play.</p>`)}
      ${sec(5, "One value", str(c.value), html`${txt("aao.value", "Value", c.value, "", "")}${egVal("aao")}`)}
      ${sec(6, "The rest", false, html`<div class="ways">
        <button type="button" class="opt" data-act="fillLater" aria-pressed="${String(!c.fill)}"><b>Leave the rest for play</b><span class="sub">Still open: ${cipOpenText({values: 3, focuses: 6, talents: 4, depts: CIP.later})}. Each one gets named when it first matters.</span></button>
        <button type="button" class="opt" data-act="fillNow" aria-pressed="${String(!!c.fill)}"><b>Fill in everything now</b><span class="sub">Three more values, six focuses, four talents and the other departments. Anything you skip stays open.</span></button></div>
        ${c.fill ? aaoFill(r) : ""}`)}
      <div id="aaoEnd">${aaoEnd()}</div><div class="aTot" id="aTot" role="status">${aaoStatus()}</div>`;
  },
  done() {
    const blanks = r => {
      const l = [["env", d.env.value], ["car", d.car.value], ["exp", d.exp.value], ["fin", d.fin.value]].concat(d.fin.role === "expert" ? [["per", d.fin.roleValue]] : [], list(d.fin.talents).includes("Orb Experience") ? [["per", d.fin.orbValue]] : []).filter(x => !String(x[1] || "").trim());
      return l.length ? html`<p class="blank"><b>${raw(l.length)} value${l.length > 1 ? "s" : ""} still to write.</b> You can write ${l.length > 1 ? "them" : "it"} now, or decide in play. ${l.map(([k]) => html`<button type="button" class="lnk" data-go="${k}">${stepName(k)}</button> `)}</p>` : "";
    };
    const r = derive(),
      bad = Object.entries(r.issues);
    if (bad.length)
      return html`<h2>Almost there</h2><p>A few things still need choosing:</p>
        ${bad.map(([st, list]) => html`<p><button class="lnk" data-go="${st}">${stepName(st)}</button>: ${list.join(" ")}</p>`)}`;
    const ch = sheetOut(r);
    return html`<h2>${ch.name}</h2>${atTable ? tableBlock(ch) : ""}
      <p class="ok">Done. Attributes total ${raw(r.totA)}, departments ${raw(r.totD)}, all within the limits.</p>${blanks(r)}${sheetBox(r)}
      <p>Talents: ${ch.talents.join(", ")}.</p>
      ${ch.role ? html`<p>Role: ${ch.role}.</p>` : ""}${ch.rank ? html`<p>Rank: ${ch.rank}.</p>` : ""}
      <p class="sub">Equipment: ${gearLine(lpGear(r.traits))} ${pg(LP.equipment.page)}</p><h3>Character sheet</h3>
      <p class="sub">Print a one-page character record, or fill the official sheet from your own Core Rulebook (p. 371).</p>
      <div class="row"><button class="btn" data-act="record">Print character record</button>
      <button class="btn" data-act="sheet">Show on the official sheet</button></div>${atTable ? "" : tableBlock(ch)}<div class="row"><button class="btn" data-act="reset">Start a new character</button>
      </div>`;
  }
};
// a Horta who is a Veteran may have Old as Dirt in place of the Veteran talent (Species p. 53)
const vetAs = () => {
  const sp = spOf(d.species.id);
  return sp && sp.vetAs && d.exp.id === "veteran" && d.exp.as === sp.vetAs ? sp.vetAs : "";
};
// the talents the Experience step gives, by name
const autoNames = r => list(r.talentsAuto).map(t => (t === "veteran" && vetAs()) || (LP.experienceTalents.find(x => x.id === t) || {}).name).filter(Boolean);
// who has which ranks (Core pp. 120 to 126 and 140): the Academy's graduates are officers; enlisted crew have their own, and a few earn a
// commission (p. 123); civilians usually have
// none, but may have a title, or a commission (p. 123). Novices stop at a rank and Veterans start at one (pp. 127 and 128)
const isCivil = () => !!d.car.id && !/^sf-/.test(d.car.id);
function rankLists() {
  const R = LP.ranks,
    ex = d.exp.id,
    ok = k => R[k].filter((x, i) => (ex !== "novice" || i <= R[k].indexOf(R.untappedMax[k])) && (ex !== "veteran" || i >= R[k].indexOf(R.veteranMin[k]))),
    off = ["Officers", ok("officer")],
    enl = ["Enlisted", ok("enlisted")],
    // Cadet (p. 140): a Starfleet Academy student, below Ensign; not for a Veteran, whose lowest officer rank is higher
    cad = ex === "veteran" ? [] : [["Starfleet Academy", ["Cadet"]]];
  if (isCivil()) return [off, enl];
  return d.car.id === "sf-enlisted" ? [enl, ["Officers, with a commission earned since", ok("officer")]] : d.car.id ? cad.concat([off]) : cad.concat([off, enl]);
}
// why this rank can't be theirs, or ""
function rankNo(x) {
  const all = LP.ranks.officer.concat(LP.ranks.enlisted, "Cadet");
  if (rankLists().some(l => l[1].includes(x)) || (isCivil() && !all.includes(x))) return "";
  const ex = d.exp.id === "novice" ? "a Novice" : d.exp.id === "veteran" ? "a Veteran" : "";
  return "Choose another rank. " + (!all.includes(x) ? x + " isn't a Starfleet rank." : LP.ranks.enlisted.includes(x) && !isCivil() && d.car.id !== "sf-enlisted" ? x + " is an enlisted rank, and the Academy trains officers." : x + " isn't a rank for " + (ex || "you") + ".");
}
const rankHtml = () =>
  isCivil()
    ? html`${txt("fin.rank", "Title or rank (optional)", d.fin.rank, "")}<p class="sub">Most civilians have no rank, but you can have a title, such as Doctor or Professor. You can also have a Starfleet commission, such as Lieutenant. ${pg(123)} ${pg(LP.ranks.page)}</p>`
    : html`<label for="rank">Rank</label><select id="rank" data-sel="fin.rank"><option value="">None, or decide at the table</option>${d.fin.rank && rankNo(d.fin.rank) ? html`<option selected>${d.fin.rank}</option>` : ""}${rankLists().map(
        ([g, l]) => html`<optgroup label="${g}">${l.map(x => html`<option${x === d.fin.rank ? " selected" : ""}>${x}</option>`)}</optgroup>`
      )}</select><p class="sub">${pg(LP.ranks.page)}</p>`;
// talent requirements: departments and attributes are checked; species, traits and the rest are shown for the GM to judge
// a variant (Blue Orion, Human Augment, Klingon QuchHa') may also take its original species' talents (Species p. 8)
const spVariantOf = s =>
  s ? list(SPECIES).filter(o => o !== s && o.name !== s.name && (list(s.also).includes(o.name) || new RegExp("(^|[\\s-])" + o.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "($|[\\s-])").test(s.name))) : [];
function reqCheck(t, r, chosen) {
  const also = spVariantOf(r.species).concat(spVariantOf(r.species2)).map(s => s.name);
  return talentReq(t.requirement, {species: r.species && r.species.name, species2: r.species2 && r.species2.name, also, at: r.at, dp: r.dp, traits: r.traits.filter(Boolean), have: list(chosen).concat(list(r.spTalents), autoNames(r)), role: roleNow(), veteran: list(r.talentsAuto).includes("veteran")});
}
function talentPool(r, all) {
  const sp = r.species,
    sp2 = r.species2 || null, // mixed heritage: both species' talents (Core p. 99)
    bases = spVariantOf(sp).concat(spVariantOf(sp2)), // variants take their original species' talents too (Species p. 8)
    spTal = s => ((s && s.talents) || []).map(t => Object.assign({}, t, {sp: s})),
    own = [sp, sp2].concat(bases).reduce((a, s) => a.concat(spTal(s)), []).filter((t, i, a) => a.findIndex(x => x.name === t.name) === i).map(({sp, ...t}) => ({
      id: "sp-" + t.name,
      name: t.name,
      text: t.text,
      requirement: t.requirement || sp.name + " only",
      category: "Species (" + sp.name + ")",
      page: t.page || sp.page,
      excludes: t.excludes || "", // the two android constructions rule each other out (Species Sourcebook p. 11)
      book: spBook(sp),
      mine: true
    }));
  const auto = new Set(autoNames(r)),
    free = all ? [] : list(r.spTalents); // what the species ability already gives isn't picked again (Core p. 148)
  return own.concat(
    TALENTS.filter(
      t => (!auto.has(t.name) && !/^Species \(/.test(t.category)) || [sp, sp2].concat(bases).some(s => s && t.category === "Species (" + s.name + ")")
    ).map(
      t => Object.assign({}, t, {book: t.book || "core"})
    )
  ).filter(t => !free.includes(t.name));
}
// the choice a talent needs once taken (rules.js TALENT_CHOICE): a department, attribute, attack type or focus
function talChoiceHtml(scope, n, focuses) {
  const k = talChoiceKey(n), // a copy ("Bold (X) #2") keeps its own choice
    T = TALENT_CHOICE[talChoiceKey(talBase(n))];
  if (!T) return "";
  const tch = (d[scope] || {}).tch || {},
    v = tch[k] || "",
    id = scope + ".tch." + k,
    taken = talChoicesTaken((d[scope] || {}).talents, tch, n), // Bold and Cautious never share a department (Core p. 149)
    opts = T.what === "dept" ? DEPT.filter(x => !T.min || x === v || ((scope === "aao" ? aaoDerive() : LPR.derive(d, camp)).dp[x] || 0) >= T.min) : T.what === "attr" ? ATTR : Array.isArray(T.what) ? T.what : null;
  return html`<div class="talCh"><label for="s-${id}">${T.label} for ${talBase(n).replace(/\s*\(X\)$/, "")}</label>${
    opts
      ? html`<select id="s-${id}" data-sel="${id}"><option value="">Choose</option>${opts.map(
          o => html`<option value="${o}"${o === v ? " selected" : ""}${o !== v && taken.includes(o) ? " disabled" : ""}>${cap(o)}${o !== v && taken.includes(o) ? " (taken)" : ""}</option>`
        )}</select>`
      : html`<input id="s-${id}" type="text" data-text="${id}" value="${v}" list="dl-${k}" maxlength="60"${T.what === "focus" ? raw(' placeholder="One of your focuses"') : ""}><datalist id="dl-${k}">${T.what === "focus" ? list(focuses).map(f => html`<option>${f}</option>`) : ""}</datalist>`
  }</div>`;
}
const talNamed = (scope, n) => talentWithChoice(talBase(n), ((d[scope] || {}).tch || {})[talChoiceKey(n)]);
// can it be taken, with these others: ok; gm, the book leaves it to the GM; excl, another one rules it out; or not, and why
const talCheck = (t, chosen, r) => {
  const x = [t.excludes, TAL_EXCLUDES[t.name]].find(x => x && chosen.includes(x));
  if (x) return {ok: false, excl: x};
  // Ancient Expertise is for a department already at 4 or 5 (Species p. 75)
  const min = (TALENT_CHOICE[talChoiceKey(t.name)] || {}).min;
  if (min && !D.some(k => ((r.dp || {})[k] || 0) >= min)) return {ok: false, min, why: "a department at " + min + " or more"};
  const c = reqCheck(t, r, chosen);
  // opened by the species ability (Species pp. 71, 87 and 95); or the book lets anybody be an augment or a cyborg, with the GM (Core p. 114)
  if (!c.ok && c.gm && [r.species, r.species2].some(s => s && list(s.opens).includes(t.name))) return {ok: true};
  if (!c.ok && !c.gm && /^(Augment|Cyborg|Augment or Cyborg) trait$/i.test(t.requirement || "")) return {ok: false, gm: true, why: t.requirement};
  return c;
};
// a talent that may be taken again (rules.js TAL_AGAIN): its further copies, each with its own choice, and a button for one more
function talCopies(scope, t, chosen, need, focuses) {
  if (!chosen.includes(t.name) || !talAgainOk(t.name)) return "";
  const copies = chosen.filter(n => n !== t.name && talBase(n) === t.name),
    attr = scope === "fin" ? "data-tal" : "data-atal";
  return html`${copies.map(
    n => html`<div class="tal"><label><input type="checkbox" ${raw(attr)}="${n}" checked><span><b>${t.name}</b>, again</span></label>${raw(talChoiceHtml(scope, n, focuses))}</div>`
  )}${chosen.length < need ? html`<p><button type="button" class="btn" data-act="talAgain" data-scope="${scope}" data-n="${t.name}">Take ${talBase(t.name).replace(/\s*\(X\)$/, "")} again</button></p>` : ""}`;
}
const talCat = t => (/^Species \(/.test(t.category || "") ? t.category.slice(9, -1) : t.category || "General");
// what a talent does, and what it needs
const tells = (t, why) => html`${abBody(abilityOf({name: t.name}))}${t.requirement || why ? html`<span class="alert">${t.requirement ? "Needs " + needs(t.requirement).replace(/,? or gamemaster's permission/i, "") + ". " : ""}${why}</span>` : ""}`;
const shortTal = n => talBase(n).replace(/\s*\(X\)$/, "");
// why this talent can't be taken now, or "": it doesn't fit (Core p. 148), another one rules it out, or there are enough
function talStop(t, chosen, r, need) {
  const c = t.chk || talCheck(t, chosen, r);
  if (c.excl) return "You can't take " + shortTal(t.name) + " with " + c.excl + ".";
  if (!c.ok && !c.gm) return shortTal(t.name) + " needs " + needs(c.why) + ".";
  return chosen.length + 1 > need + augmentsExtra(r, chosen.concat(t.name)) ? "You have all " + need + " talents. Untick one to take " + shortTal(t.name) + "." : "";
}
function talRow(scope, t, chosen, r, need, focuses) {
  const on = chosen.includes(t.name),
    c = t.chk,
    stop = on ? "" : talStop(t, chosen, r, need),
    T = /^Augment or Cyborg trait$/i.test(t.requirement || "") && on && !r.traits.some(x => /augment|cyborg/i.test(x) && x !== (d[scope].tch || {})[talChoiceKey(t.name) + "Is"]),
    k = scope + ".tch." + talChoiceKey(t.name) + "Is";
  return html`<div class="tal${on ? " got" : ""}"${stop ? html` data-stop="${stop}"` : ""}><label><input type="checkbox" ${raw(scope === "fin" ? "data-tal" : "data-atal")}="${t.name}"${on ? " checked" : ""}${stop ? " disabled" : ""}><span class="ab abPick"><span class="abH">${abName(abilityOf({name: t.name}))}</span>${tells(t, c.excl || (c.min && !on) ? stop : !c.ok && c.gm ? "Ask your GM first." : c.role && on ? "Choose that role on the Personal step." : "")}</span></label>${
    T ? html`<p class="lab">You are</p><div class="row">${["Augment", "Cyborg"].map(x => pick(k, x, ((d[scope].tch || {})[talChoiceKey(t.name) + "Is"]) === x, x))}</div>` : ""
  }${on ? raw(talChoiceHtml(scope, t.name, focuses)) : ""}</div>${talCopies(scope, t, chosen, need, focuses)}`;
}
// a talent that no longer fits stays in sight, with the reason, until it's unticked
const misfitRows = (scope, r) => list(r.misfits).map(x => html`<div class="tal got" data-unfit="1"><label><input type="checkbox" ${raw(scope === "fin" ? "data-tal" : "data-atal")}="${x.n}" checked><span class="ab abPick"><span class="abH"><span class="abN">${shortTal(x.n)}</span></span><span class="alert">${x.why} Untick it, or change your earlier steps.</span></span></label></div>`);
const flawBox = (scope, r, chosen) => (r.species && r.species.name === "Human Augment" && augmentsExtra(r, chosen) > 1 ? txt(scope + ".flaw", "Your flaw", (d[scope] || {}).flaw, "", "Two extra Augment talents come with a trait for a severe flaw or problem, such as Heightened Aggression (Species p. 55).") : "");
function talentList(r) {
  const chosen = d.fin.talents || [],
    bad = list(r.misfits).map(x => x.n),
    pool = talentPool(r).filter(t => !bad.includes(t.name)).map(t => Object.assign(t, {chk: talCheck(t, chosen.filter(x => talBase(x) !== t.name), r)})),
    tq = (d.fin.tq || "").toLowerCase(),
    cats = [...new Set(pool.map(talCat))].sort((a, b) => (b === "General") - (a === "General") || D.includes(b.toLowerCase()) - D.includes(a.toLowerCase()) || a.localeCompare(b)),
    cat = cats.includes(d.fin.tcat) ? d.fin.tcat : "",
    row = t => talRow("fin", t, chosen, r, r.talentNeed, r.focuses),
    rest = pool.filter(t => (!cat || talCat(t) === cat) && (!tq || (t.name + " " + t.category + " " + (t.text || "")).toLowerCase().includes(tq))),
    can = rest.filter(t => chosen.includes(t.name) || t.chk.ok || t.chk.gm),
    not = rest.filter(t => !can.includes(t)),
    group = L => cats.map(c => [c, L.filter(t => talCat(t) === c).sort((a, b) => a.name.localeCompare(b.name))]).filter(x => x[1].length).map(([c, l]) => html`<h3 class="eraHead">${c}</h3>${l.map(row)}`);
  return html`${misfitRows("fin", r)}${flawBox("fin", r, chosen)}<div class="find"><div><label for="t-tq">Find a talent</label>
    <input type="text" id="t-tq" data-text="fin.tq" value="${d.fin.tq || ""}" placeholder="Name or word"></div>
    <div><label for="s-tcat">Kind</label><select id="s-tcat" data-sel="fin.tcat"><option value="">All kinds</option>${cats.map(c => html`<option${c === cat ? " selected" : ""}>${c}</option>`)}</select></div></div>
    <div id="talList">${group(can)}${can.length ? "" : html`<p>${not.length ? "You can't take any that match yet." : "No talents match."}</p>`}${not.length ? html`<details class="cant"${tq && !can.length ? " open" : ""}><summary>${raw(not.length)} you can't take yet</summary>${group(not)}</details>` : ""}</div>`;
}
// starting gear (Core p. 141; gear.js): from the role, rank, career and its major department, plus talents
    // and species abilities that make an item standard issue
// traits: the character's traits, for equipment a trait needs (the Breathing Apparatus trait, Species p. 16)
function lpGear(traits) {
  const role = LP.roles.find(x => x.id === d.fin.role);
  const sp = list(SPECIES).find(s => s.id === d.species.id);
  return startingGear({role: role ? role.name : "", rank: d.fin.rank || "", major: d.car.major || "", starfleet: /^sf-/.test(d.car.id || ""), talents: d.fin.talents || [], implants: list(d.species.implants), species: sp ? sp.name : "", batleth: !!d.fin.batleth, traits: list(traits)});
}
const gearLine = sg =>
  gearStdNames(sg.gear).join(", ") + (sg.weapons.length ? ". Weapons: " + sg.weapons.join(", ") : ". No sidearm (civilian)") + ".";
function sheetOut(r) {
  const role = LP.roles.find(x => x.id === d.fin.role),
    sp = r.species;
  const talents = autoNames(r)
    .concat(list(r.spTalents), d.fin.talents || []); // the species ability's free talents too (a Betazoid's pick)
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
    weapons: lpGear(r.traits).weapons,
    gear: lpGear(r.traits).gear,
    name: String(d.fin.name || "").trim(),
    pronouns: d.fin.pronouns || "",
    species: sp ? sp.name : "",
    heritage: r.species2 ? r.species2.name : "", // mixed heritage (Core p. 99)
    implants: sp && list(sp.implants).length ? list(d.species.implants) : [], // Borg implants (Species p. 77)
    attributes: r.at,
    departments: r.dp,
    stressMax: r.stress,
    focuses: r.focuses.filter(Boolean),
    values: r.values.filter(Boolean),
    traits: r.traits.filter(Boolean),
    talents: talents.map(n => talNamed("fin", n)),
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
// ---- All at once (Creation in Play): the rules are in inplay.js
const aaoSp = () => spOf(d.aao.species);
// mixed heritage (Core p. 99): the other parent's species, picked beside the primary one
const aaoSp2 = () => (d.aao.mix && d.aao.mix !== d.aao.species ? spOf(d.aao.mix) || null : null);
// Borg implants (Liberated Borg, Species pp. 76 and 77): one to three, picked with the species
// talents the species ability grants (rules.js abilityTalents): a pick when there is a choice (a Betazoid's Telepathy or
// Empathy, Core p. 103, ruling R66), a line when there isn't (a Medusan's two, Species p. 80)
function grantsHtml(key, sp, chosen) {
  const ag = abilityTalents(sp, chosen);
  if (!ag.from.length) return "";
  return ag.choose
    ? html`<p><b>Your species ability gives you one of these talents, free:</b></p><div class="row">${ag.from.map(n => pick(key, n, ag.got.includes(n), n))}</div>`
    : html`<p class="sub">Your species ability gives you the ${ag.got.join(" and ")} talents, free.</p>`;
}
// what a species asks its player (data: asks): Kelpien before or after Vahar'ai, a Jelna's sex, a Benzite's breathing apparatus, an Illyrian's two
const asksHtml = (scope, sp) => list(sp.asks).map(q => q.what === "text" ? txt(scope + ".asks." + q.id, q.label, ((d[scope] || {}).asks || {})[q.id] || (q.replace ? sp.trait || sp.name : ""), "", q.hint) : html`<p class="lab">${q.label}</p><div class="row">${(q.what === "attr" ? A.map(a => ({name: a})) : q.list).map(x => pick(scope + ".asks." + q.id, x.name, ((d[scope] || {}).asks || {})[q.id] === x.name, q.what ? cap(x.name) : x.name))}</div>`);
function implantsHtml(scope, sp) {
  if (!sp || !list(sp.implants).length) return "";
  const o = scope === "aao" ? d.aao : d.species,
    got = list(o.implants);
  return html`<fieldset class="implants"><legend class="lab">Borg implants: up to three (${String(got.length)} chosen)</legend>${sp.implants.map(
    i => html`<div class="tal${got.includes(i.name) ? " got" : ""}"${!got.includes(i.name) && got.length >= 3 ? html` data-stop="${"You have three implants. Untick one to take " + i.name + "."}"` : ""}><label><input type="checkbox" data-imp="${scope + "|" + i.name}"${got.includes(i.name) ? " checked" : ""}${!got.includes(i.name) && got.length >= 3 ? " disabled" : ""}><span class="abPick"><span class="abH"><span class="abN">${i.name}</span></span><span class="impT">${i.text}</span></span></label></div>`
  )}<p class="sub">Each makes Medicine tasks on you 1 harder, and widens your social complication range by 1. ${pg(77, "species")}</p></fieldset>`;
}
function mixHtml(path, sp, v) {
  const id = "s-" + path.replace(".", "-"),
    other = v && v !== sp.id ? spOf(v) : null;
  return html`<label for="${id}">${sp.mixNeed || "Mixed heritage: the other parent's species"}</label><select id="${id}" data-sel="${path}"><option value="">${sp.mixNeed ? "Choose" : "None"}</option>${SPECIES.filter(
    s => s.id !== sp.id && (spAllowed(s) || s.id === v)
  ).map(s => html`<option value="${s.id}"${s.id === v ? " selected" : ""}>${s.name}</option>`)}</select>${
    other
      ? html`<p class="sub">You take after the ${sp.name} side: its attributes and ${sp.ability ? sp.ability.name : "Species Ability"}. You get the ${other.name} trait too, and count as ${other.name} for talents. ${pg(99)}</p>`
      : ""
  }`;
}
// the rating waiting to be placed: the one tapped, or else the next one not yet used (so tapping attributes in order just works)
function aaoSel() {
  const c = d.aao;
  if (Number.isInteger(c.sel) && !A.some(a => c.attr[a] === c.sel)) return c.sel;
  if (c.sel === null) return null;
  const i = CIP.attrs.findIndex((v, j) => !A.some(a => c.attr[a] === j));
  return i >= 0 ? i : null;
}
const aaoDerive = () => cipDerive(d.aao, {A, D, F, species: aaoSp(), spBonus, spAttrs, roles: LP.roles, talents: TALENTS});
const aaoIssues = r => (String(d.aao.name || "").trim() ? [] : ["Give your character a name."]).concat(r.issues, Object.values(withTalents(aaoFull(r), "aao", d.aao.talents, CIP.talents)).flat());
function aaoSheet() {
  const c = d.aao,
    r = aaoDerive(),
    sp = aaoSp(),
    role = LP.roles.find(x => x.id === c.role);
  return {
    kind: "sta2e-character",
    v: 1,
    method: "in-play",
    name: String(c.name || "").trim(),
    pronouns: c.pronouns || "",
    species: sp ? sp.name : "",
    attributes: r.at,
    departments: r.dp,
    focuses: r.focuses,
    values: r.values,
    traits: aaoFull(r).traits,
    heritage: aaoSp2() ? aaoSp2().name : "",
    implants: sp && list(sp.implants).length ? list(c.implants) : [], // Borg implants (Species p. 77)
    talents: list(r.spTalents).concat(r.talents.map(n => talNamed("aao", n))), // the species ability's free talents first
    role: role ? role.name : "",
    rank: "",
    pastime: "",
    age: "",
    campaignYear: (camp && camp.year) || 0,
    history: [],
    open: r.open,
    notes: "Made with Creation in Play (Core p. 142)."
  };
}
// Fill in everything now: what Creation in Play leaves open, checked against the final limits
function aaoFill(r) {
  const c = d.aao,
    left = r.open.depts;
  const nv = cipValues(c), // the Expert role has one more (Core p. 138), and Orb Experience (p. 151)
    ex = c.role === "expert",
    orb = hasOrb(c.talents);
  return html`<h4>${["Three", "Four", "Five"][nv - 3] || String(nv)} more values</h4><p class="sub">Your first is above.${ex ? " As an Expert, one of them is about what your work means to you." : ""}${orb ? " With Orb Experience, one is a prophecy or insight from your vision." : ""} ${pg(ex ? 138 : orb ? 151 : 132)}</p>${Array.from({length: nv}, (_, i) =>
    txt("aao.values." + i, "Value " + (i + 2) + (ex && i === 3 ? ", the Expert's" : orb && i === nv - 1 ? ", the vision's" : ""), (c.values || [])[i], "")
  )}
    <h4>${r.nFocus > 6 ? html`${raw(r.nFocus)} focuses` : "Six focuses"}</h4>${r.nFocus > 6 ? html`<p class="sub">Six, plus ${raw(r.nFocus - 6)} from your species, role or talents. ${pg(143)}</p>` : ""}${Array.from({length: r.nFocus}, (_, i) => txt("aao.focuses." + i, "Focus " + (i + 1), (c.focuses || [])[i], ""))}
    <h4>The other departments</h4><p class="sub">${left.length ? "Still to give: " + left.join(", ") + "." : "All given."} Each of 3, 2, 2 and 1 goes to one department.</p>
    <div class="later">${r.rest.map(k => {
      const mine = (c.later || {})[k];
      return html`<p><b>${cap(k)}</b></p><div class="row">${[3, 2, 1].filter(n => mine === n || left.includes(n)).map(n => pick("aao.later." + k, String(n), mine === n, String(n)))}</div>`;
    })}</div>
    <h4>Four talents</h4>${aaoTalents(r)}`;
}
const aaoFull = r => {
  const x = {species: aaoSp(), species2: aaoSp2(), at: r.at, dp: r.dp, talentsAuto: [], spTalents: list(r.spTalents), issues: {}, traits: [aaoSp() && (aaoSp().trait || aaoSp().name), aaoSp2() && (aaoSp2().trait || aaoSp2().name), String(d.aao.trait || "").trim()].filter(Boolean)};
  brings(x, d.aao, d.aao);
  x.misfits = list(d.aao.talents).map(n => ({n, why: misfit(n, d.aao.talents, x)})).filter(y => y.why);
  return x;
};
function aaoTalents(r) {
  const chosen = d.aao.talents || [],
    rr = aaoFull(r),
    bad = rr.misfits.map(x => x.n),
    q = (d.aao.tq || "").toLowerCase(),
    pool = talentPool(rr).filter(t => !bad.includes(t.name)).map(t => Object.assign(t, {chk: talCheck(t, chosen.filter(x => talBase(x) !== t.name), rr)}));
  pool.sort((a, b) => b.chk.ok - a.chk.ok || a.name.localeCompare(b.name));
  return html`${misfitRows("aao", rr)}${flawBox("aao", rr, chosen)}<label for="t-aao.tq">Find a talent</label><input type="text" id="t-aao.tq" data-text="aao.tq" value="${d.aao.tq || ""}" placeholder="Name, department or a word in it">
    ${(() => {
      const hidden = pool.filter(t => !t.chk.ok && !t.chk.gm && !chosen.includes(t.name)).length;
      return hidden ? html`<p class="sub">${d.aao.tAll ? "Showing every talent." : raw(hidden + " talents need something you don't have yet.")} <button type="button" class="btn" data-act="talAll">${d.aao.tAll ? "Only ones I can take" : "Show all"}</button></p>` : "";
    })()}<div id="aTalList">${pool
      .filter(t => d.aao.tAll || t.chk.ok || t.chk.gm || chosen.includes(t.name))
      .filter(t => !q || chosen.includes(t.name) || (t.name + " " + t.category + " " + (t.text || "")).toLowerCase().includes(q))
      .map(t => talRow("aao", t, chosen, rr, CIP.talents, r.focuses))}</div>`;
}
function aaoEnd() {
  const left = aaoIssues(aaoDerive());
  return left.length ? html`<div class="alert" id="aaoLeft"><b>Still to do:</b> ${left.join(" ")}</div>` : tableBlock(aaoSheet());
}
function aaoStatus() {
  const r = aaoDerive(),
    sum = o => Object.values(o).reduce((s, n) => s + n, 0),
    od = r.open.depts.reduce((s, n) => s + n, 0),
    n = aaoIssues(r).length;
  return html`<span>Attributes <b>${raw(sum(r.at))}</b> of ${raw(F.attrTotal)}</span>
    <span>Departments <b>${raw(sum(r.dp))}</b>${od ? raw(" + " + od + " in play") : ""} of ${raw(F.deptTotal)}</span>
    <span class="${n ? "todo" : "ready"}">${n ? raw(n + " to do") : "Ready"}</span>`;
}
// Take it to the table: Send leads when the builder is open from the table server
let atTable = false;
function tableBlock(ch) {
  const who = ch.name || "your character";
  return html`<h3>Take ${who} to the table</h3>
    ${atTable ? html`<div class="row"><button class="btn pri" data-act="send">Send ${who} to the table</button></div><p class="sub">The GM sees it arrive and adds it. Then open the player page to play.</p>` : ""}
    <div class="row"><button class="btn${atTable ? "" : " pri"}" data-act="file">Save character file</button><button class="btn" data-act="code">Copy character code</button>
    ${navigator.share ? html`<button class="btn" data-act="share">Share</button>` : ""}</div>
    ${atTable ? "" : html`<p class="sub">At the table, open the player page and tap <b>Load my character</b>. Pick the file or paste the code, and the GM approves it.</p>`}
    <p id="outMsg" class="sub" aria-live="polite"></p>`;
}
async function sendToTable(ch) {
  let cid = "";
  try {
    cid = localStorage.getItem("sta.cid") || "";
    if (!cid) localStorage.setItem("sta.cid", (cid = "p" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36)));
  } catch (e) {}
  const ok = await fetch("/api/action", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({cid, t: "newpc", sheet: ch})})
    .then(r => r.ok)
    .catch(() => false);
  if (ok)
    try {
      localStorage.setItem("sta.pending", ch.name);
    } catch (e) {}
  $("#outMsg").innerHTML = ok
    ? html`Sent. The GM will add ${ch.name}. <a class="btn pri" href="./">Player page</a>`
    : "The GM screen isn't open, so it wasn't sent. Save the file or copy the code instead.";
}
// Lifepath: the picked option opens in place with its follow-ups under it, and the other options fold away
const seenNow = el => el && !el.closest("[hidden]") && !el.closest("details:not([open])");
function firstNeed() {
  const has = k => $$('#view .pick[data-set="' + k + '"][aria-pressed="true"]').length,
    want = k => ({"car.minors": 2, "fin.plusA": 2, "fin.plusD": 2, "species.pick": spBonus(spOf(d.species.id)).choose})[k] || 1,
    need = el => {
      if (el.matches(".opts")) return !$('#view .opt[aria-pressed="true"]') && !!el.querySelector(".opt");
      if (el.matches(".pts")) return Object.values(d.car.attrs || {}).reduce((a, b) => a + b, 0) < 3;
      if (el.matches(".row")) return [...new Set([...el.querySelectorAll(".pick[data-set]")].map(b => b.dataset.set))].some(k => !/swap/.test(k) && has(k) < want(k));
      if (el.matches("select")) return !el.value && /tch|other|^ev/.test(el.dataset.sel || "");
      if (el.matches("input")) return !el.value.trim() && /focus|tch|flaw|\.name$/.test(el.dataset.text || "");
      return true;
    };
  return $$("#view [data-unfit], #view .opts, #view .pts, #view .row, #view select[data-sel], #view input[data-text]").filter(seenNow).find(need) || $("#talBar") || $("#view");
}
function foldPicked() {
  if (!["env", "upb", "car", "exp"].includes(step)) return;
  const thing = {env: "environment", upb: "upbringing", car: "career path", exp: "experience level"}[step]; // name it, never "one" (the owner, 2027-01-01)
  const key = step + ".id",
    chosen = $('#view .opt[data-set="' + key + '"][aria-pressed="true"]');
  if (!chosen) return;
  const lists = $$("#view .opts").filter(l => l.querySelector('.opt[data-set="' + key + '"]')),
    first = lists[0],
    last = lists[lists.length - 1],
    follow = document.createElement("div"),
    box = document.createElement("div"),
    others = document.createElement("details");
  follow.className = "follow";
  while (last.nextSibling) follow.appendChild(last.nextSibling);
  box.className = "picked";
  others.className = "others";
  others.innerHTML = "<summary>Choose a different " + thing + "</summary>";
  first.before(box, others);
  while (others.nextSibling) others.appendChild(others.nextSibling);
  box.append(chosen, others, follow);
  // groups still waiting for a choice get a dashed edge
  $$("#view .follow .row").forEach(row => {
    const ps = [...row.querySelectorAll(".pick")];
    row.classList.toggle("need", ps.length > 0 && !ps.some(p => p.getAttribute("aria-pressed") === "true") && ps.some(p => !p.disabled));
  });
}
const toCode = o => packCode("STA2E:", o);

// ---- a short message above the foot, with Undo when something changed that wasn't tapped. The next tap clears it
let undoTo = null;
function notice(text, was) {
  undoTo = was || null;
  $("#notice").innerHTML = html`<p>${text}</p><div>${was ? html`<button type="button" class="btn" data-act="undo">Undo</button>` : ""}<button type="button" class="btn" data-act="hush">OK</button></div>`;
  $("#notice").hidden = false;
}
function hush() {
  undoTo = null;
  $("#notice").hidden = true;
}
// what the player has picked or written, as path: value (a list's items are their own paths)
function picksOf(x) {
  const o = {},
    go = (v, p) => {
      if (Array.isArray(v)) v.forEach((y, i) => (y && typeof y === "object" ? go(y, p + "." + i) : y ? (o[p + "=" + y] = y) : 0));
      else if (v && typeof v === "object") Object.entries(v).forEach(([k, y]) => /^(rolled|q|tq|tcat|up|all|trackDue)$/.test(k) || go(y, p ? p + "." + k : k));
      else if (v) o[p] = v;
    };
  ["species", "env", "upb", "car", "exp", "ev", "fin"].forEach(k => go(x[k], k));
  return o;
}
const PICK_NAMES = [[/^species\.pick/, "the attributes your species raises"], [/^species\.mix/, "mixed heritage"], [/^species\.implants/, "Borg implants"], [/^species\.(tele|asks)/, "your species' choices"], [/\.other$/, "the species that raised you"],
  [/^car\.attrs/, "attribute points"], [/^car\.major/, "the major department"], [/^car\.minors/, "the two +1 departments"], [/^car\.swap/, "the moved point"], [/\.trait$/, "the trait"], [/focus/, "focuses"], [/\.attr$/, "the attribute"], [/\.dept$/, "the department"],
  [/^upb\.mode/, "accept or rebel"], [/^exp\.untapped/, "the Untapped Potential attribute"], [/^fin\.move/, "the moved points"], [/^fin\.plus/, "the last +1s"], [/^fin\.(talents|tch)/, "talents"]];
const andList = l => l.join(", ").replace(/, ([^,]*)$/, " and $1");
// after a tap: if anything else the player had picked is gone, or a finished step isn't any more, say so and offer Undo
function tellLost(w) {
  if (w.step === "aao" || w.step === "start" || !$("#notice").hidden) return;
  const a = picksOf(JSON.parse(w.d)),
    b = picksOf(d),
    gone = Object.keys(a).filter(p => !(w.own && (p === w.own || p.startsWith(w.own + "=") || p.startsWith(w.own + "."))) && b[p] !== a[p]),
    names = [...new Set(gone.map(p => (PICK_NAMES.find(([re]) => re.test(p)) || [0, "a choice"])[1]))],
    now = derive().issues,
    broke = STEPS.map(x => x[0]).filter(k => k !== step && now[k] && !w.issues[k]),
    swap = w.head && w.head !== headOf();
  if (!names.length && !broke.length && !(w.roll && swap)) return;
  const say = [w.roll && swap ? "Your roll replaced " + w.head + "." : swap ? "Changed to " + headOf() + "." : "", names.length ? "Pick again: " + andList(names) + "." : "", broke.length ? andList(broke.map(stepName)) + (broke.length > 1 ? " need" : " needs") + " another look." : ""];
  notice(say.filter(Boolean).join(" "), w);
}
const headOf = () => {
  const L = {species: SPECIES, env: LP.environments, upb: LP.upbringings, car: LP.careers, exp: LP.experience}[step],
    x = L && L.find(x => x.id === (d[step] || {}).id);
  return x ? x.name : "";
};
const tapKey = el => (el.id ? "#" + CSS.escape(el.id) : Object.entries(el.dataset).filter(([k]) => ["set", "val", "go", "roll", "cap", "n", "sugg", "move", "act", "tal", "atal", "imp", "sel", "text", "rate", "aat"].includes(k)).map(([k, v]) => "[data-" + k + '="' + CSS.escape(v) + '"]').join(""));
let W = null;
function before(ev) {
  const el = ev.target.closest && ev.target.closest("button,select,input,label,summary");
  W = null;
  if (!el || el.closest("dialog") || el.closest("#notice")) return;
  const q = el.dataset;
  if (!$("#notice").hidden && (ev.type === "click" || el.matches("select"))) hush(); // a list changed with the keyboard sends no click
  W = {d: JSON.stringify(d), step, el, key: tapKey(el), top: el.getBoundingClientRect().top, y: scrollY, head: headOf(), roll: !!q.roll, issues: step === "start" || step === "aao" ? {} : derive().issues, own: q.set || q.sel || q.text || (q.tal ? "fin.talents" : q.imp ? "species.implants" : q.move ? "fin." + q.move : q.cap ? "car.attrs" : q.act === "talAgain" ? "fin.talents" : q.act === "clearMoveA" ? "fin.moveA" : q.act === "clearMoveD" ? "fin.moveD" : q.sugg || "")};
}
function after(ev) {
  const w = W;
  W = null;
  if (!w) return;
  // a talent that can't be taken says why
  const no = ev.type === "click" && ev.target.closest("[data-stop]");
  if (no && ev.target.closest("label")) return notice(no.dataset.stop);
  if (step !== w.step) {
    if (!$("dialog[open]")) $("#view").focus({preventScroll: true});
    return;
  }
  const n = w.key && $$(w.key).find(seenNow);
  if (n && n !== w.el) {
    // the picked name goes to the top of the screen; anything else stays under the finger
    const box = n.matches("[data-tal],[data-atal],[data-imp]") ? n.closest("label") : n;
    if (/^(species|env|upb|car|exp)\.id$/.test(n.dataset.set || "")) scrollBy(0, box.getBoundingClientRect().top - 12);
    else {
      scrollBy(0, n.getBoundingClientRect().top - w.top);
      const y = box.getBoundingClientRect(),
        foot = $("#nav").getBoundingClientRect().top;
      if (y.top < 8) scrollBy(0, y.top - 60);
      else if (y.bottom > foot - 8) scrollBy(0, y.bottom - foot + 20);
    }
    n.focus({preventScroll: true});
    // a button that's used up is off now: the next one beside it, or the page
    if (document.activeElement === document.body) (n.parentElement.querySelector("button:not(:disabled),input:not(:disabled)") || $("#view")).focus({preventScroll: true});
  } else if (!n && (document.activeElement === document.body || !document.activeElement) && !$("dialog[open]")) $("#view").focus({preventScroll: true});
  if (!ev.target.closest("#nav,#nextWarn")) tellLost(w);
}
document.addEventListener("click", before, true);
document.addEventListener("change", before, true);

// ---- rendering and events
function render() {
  $("#main").innerHTML = html`<div id="view" tabindex="-1">${raw(VIEWS[step]())}</div><div id="status"></div>`;
  frame();
  foldPicked();
  refresh();
}
// the screen's title and its roll belong to the frame: the title at the top right, Roll d20 at the head of the rail
function frame() {
  const h = $("#view h2"),
    roll = $('#view [data-roll="' + step + '"]');
  if (h) {
    $("#title").textContent = h.textContent;
    h.className = "sr";
  }
  $("#railTop").replaceChildren(...(roll ? [roll] : []));
}
// redraw only the step tabs, the checks and the sheet: never the form someone is typing in
function refresh() {
  $("#next").hidden = step === "aao";
  if (step === "aao") {
    if ($("#steps").dataset.way !== "once") $("#steps").innerHTML = html`<button type="button" data-go="start"><span>Start</span></button><button type="button" data-go="aao" aria-current="step" class="on"><span>All at once</span></button>`;
    $("#steps").dataset.way = "once";
    $("#status").innerHTML = "";
    if ($("#aTot")) $("#aTot").innerHTML = aaoStatus();
    // typing a name or value can finish the character: the end of the page follows without redrawing the form
    const end = $("#aaoEnd"),
      want = String(aaoEnd());
    if (end && end.dataset.was !== want && !end.contains(document.activeElement)) {
      end.innerHTML = want;
      end.dataset.was = want;
    }
    $("#mine").hidden = $("#nums").hidden = true;
    $("#back").disabled = false;
    return save();
  }
  const i = STEPS.findIndex(s => s[0] === step),
    r = derive(),
    open = $("#status details.sheet") ? $("#status details.sheet").open : null;
  // each step the player has reached says how much is left on it
  const box = $("#steps");
  if (box.children.length !== STEPS.length || box.dataset.way !== "path") {
    box.dataset.way = "path";
    box.innerHTML = STEPS.map(([k]) => html`<button type="button" data-go="${k}"><span>${stepName(k)}</span><span class="todo"></span></button>`).join("");
  }
  STEPS.forEach(([k], j) => {
    const mid = j > 0 && j < STEPS.length - 1,
      left = mid && j <= i && r.issues[k] ? r.issues[k].length : 0,
      done = mid && !r.issues[k],
      b = box.children[j];
    b.className = k === step ? "on" : done ? "done" : "";
    if (k === step) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
    b.lastChild.textContent = left ? left + " to do" : done && k !== step ? "done" : "";
  });
  $("#status").innerHTML = ["start", "done"].includes(step)
    ? ""
    : html`${r.issues[step] ? html`<div class="alert">Left on this step: ${r.issues[step].join(" ")}</div>` : html`<div class="ok">This step is done.</div>`}${sheetBox(r)}`;
  if (open !== null && $("#status details.sheet")) $("#status details.sheet").open = open;
  $("#mine").hidden = ["start", "done"].includes(step);
  $("#mine .in").innerHTML = sheetIn(r);
  $("#nums").hidden = ["start", "done"].includes(step);
  $("#nums").innerHTML = ratingCells(r);
  $("#back").disabled = i === 0;
  $("#next").textContent = step === "per" ? "Review" : step === "done" ? (atTable ? "Player page" : "Back to start") : step === "start" ? "Next: Species" : "Next: " + stepName(STEPS[i + 1][0]);
  save();
}
function go(k) {
  step = k;
  render();
  scrollTo(0, 0);
}
$("#back").onclick = () => {
  const i = STEPS.findIndex(s => s[0] === step);
  if (step === "aao") go("start");
  else if (i > 0) go(STEPS[i - 1][0]);
};
// Next on an unfinished step says so first, with Show me and Next anyway
$("#next").onclick = () => {
  const i = STEPS.findIndex(s => s[0] === step);
  if (step === "done" && atTable) return (location.href = "./");
  const left = derive().issues[step];
  if (left && !["start", "done"].includes(step) && !$("#nextWarn")) {
    const w = document.createElement("div");
    w.id = "nextWarn";
    w.className = "alert";
    w.setAttribute("role", "alert");
    w.innerHTML = html`<b>${STEPS[i][1].replace(/^\d+\w?\s/, "")} isn't finished.</b> ${left.join(" ")}
      <div class="row"><button type="button" class="btn" data-act="showNeed">Show me</button><button type="button" class="btn" data-act="nextAnyway">Next anyway</button></div>`;
    $("#main").appendChild(w);
    return w.querySelector("button").focus();
  }
  go(step === "done" ? "start" : STEPS[i + 1][0]);
};
// ---- changing a pick keeps everything that still fits the new one; tellLost says what didn't
const keepFocus = (f, old) => (old && list(old.focuses).includes(f) ? "" : f || "");
function setSpecies(v) {
  const sp = spOf(v),
    b = spBonus(sp),
    o = d.species;
  d.species = Object.assign({}, o, {id: v, mix: o.mix === v ? "" : o.mix, pick: b.choose ? list(o.pick).filter(a => b.from.includes(a)).slice(0, b.choose) : list(o.pick), implants: list(sp.implants).length ? list(o.implants) : []});
}
function setEnv(v) {
  const e = LP.environments.find(x => x.id === v),
    o = d.env;
  d.env = {id: v, value: o.value, rolled: "", other: e && e.attr.special === "otherSpecies" ? o.other : ""};
  if (!e) return;
  if (envAttrOpts(e, spOf(d.species.id)).includes(o.attr)) d.env.attr = o.attr;
  if (e.dept.includes(o.dept)) d.env.dept = o.dept;
}
function setUpb(v) {
  const u = LP.upbringings.find(x => x.id === v),
    o = d.upb;
  d.upb = {id: v, mode: o.mode, dept: u && u.dept.includes(o.dept) ? o.dept : "", focus: keepFocus(o.focus, LP.upbringings.find(x => x.id === o.id)), rolled: ""};
}
function setCar(v) {
  const c = LP.careers.find(x => x.id === v),
    o = d.car,
    was = LP.careers.find(x => x.id === o.id),
    major = c && c.major.includes(o.major) ? o.major : "";
  d.car = {id: v, attrs: o.attrs || {}, major, minors: list(o.minors).filter(x => x !== major), focuses: list(o.focuses).map(f => keepFocus(f, was)), value: o.value, trait: was && o.trait === was.trait ? "" : o.trait, rolled: ""};
  if (c && c.swap && o.swapFrom && o.swapTo) Object.assign(d.car, {swapFrom: o.swapFrom, swapTo: o.swapTo});
}
function setEv(i, v) {
  const E = LP.careerEvents.find(x => x.id === v),
    o = d.ev[i] || {},
    was = LP.careerEvents.find(x => x.id === o.id),
    fits = (q, x) => (Array.isArray(q) ? q.includes(x) : q === "any") && x;
  d.ev[i] = {id: v, focus: keepFocus(o.focus, was)};
  if (E && fits(E.attr, o.attr)) d.ev[i].attr = o.attr;
  if (E && fits(E.dept, o.dept)) d.ev[i].dept = o.dept;
  if (E && E.trait && o.trait && !(was && o.trait === was.trait)) d.ev[i].trait = o.trait;
}
function rollFor(what) {
  const pickRange = (list, v) => list.find(x => (Array.isArray(x.roll) ? v >= x.roll[0] && v <= x.roll[1] : x.roll === v));
  let v = d20();
  // 19 and 20 on these tables are "Roll Again or Choose" (Core pp. 115, 117 and 120): the player's to settle, so nothing is picked
  const last = {env: d.env.rolled, upb: d.upb.rolled, car: d.car.rolled}[what] || ((d.ev[+what[2]] || {}).rolled) || "",
    twice = t => (last === t ? "Again: r" + t.slice(1) : t);
  const landed = (o, name) => "Rolled " + v + ": " + (o ? name || o.name : "roll again or choose") + ".";
  if (what === "env") {
    const o = pickRange(LP.environments, v);
    if (o) setEnv(o.id); // a 19 or 20 leaves what was picked before
    d.env.rolled = twice(landed(o));
  } else if (what === "upb") {
    const o = pickRange(LP.upbringings, v);
    if (o) setUpb(o.id);
    d.upb.rolled = twice(landed(o));
  } else if (what === "car") {
    const tracks = LP.careers.filter(x => x.track),
      rest = LP.careers.filter(x => !x.track);
    // a Starfleet officer rolls again for the track (p. 120); when that came up 19 or 20, the next roll is the track's
    const again = d.car.trackDue;
    let o = again ? null : rest.find(x => x.roll && v >= x.roll[0] && v <= x.roll[1]),
      note = again ? "" : landed(o, o ? o.name : ""),
      due = false;
    if (!o) {
      if (!again) {
        note = "Rolled " + v + ": Starfleet (Officer). ";
        v = d20();
      }
      const tr = pickRange(LP.trackRoll, v);
      o = tr && tracks.find(x => x.track === tr.track);
      due = !o;
      note += "Track: r" + landed(o).slice(1);
    }
    if (o) setCar(o.id);
    Object.assign(d.car, {trackDue: due, rolled: twice(note)});
  } else if (/^ev\d$/.test(what)) {
    const i = +what[2];
    let e,
      n = 0;
    do {
      v = d20();
      e = LP.careerEvents.find(x => x.roll === v);
      n++;
    } while (d.ev[1 - i] && d.ev[1 - i].id === e.id && n < 20);
    setEv(i, e.id);
    d.ev[i].rolled = twice("Rolled " + v + ": " + e.name + ".");
  }
  render();
}
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-set],[data-go],[data-roll],[data-cap],[data-sugg],[data-move],[data-act],[data-page],[data-pv],[data-rate],[data-aat]");
  if (!t) return;
  // All at once: tap a rating, then the attribute it goes to; tap a placed attribute to take its rating back
  if (t.dataset.rate) {
    d.aao.sel = +t.dataset.rate;
    return render();
  }
  if (t.dataset.aat) {
    const c = d.aao,
      a = t.dataset.aat,
      sel = aaoSel();
    if (Number.isInteger(c.attr[a]) && (sel === null || c.sel === undefined || !Number.isInteger(c.sel))) {
      c.sel = c.attr[a];
      delete c.attr[a];
    } else if (Number.isInteger(sel)) {
      c.attr[a] = sel;
      c.sel = undefined;
    } else if (Number.isInteger(c.attr[a])) {
      c.sel = c.attr[a];
      delete c.attr[a];
    }
    render();
    const b = $('[data-aat="' + a + '"]');
    if (b) b.focus();
    return;
  }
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
      if (f.includes(v)) return notice("You have " + v + " already.");
      if (i === undefined) return notice("You have three focuses. Clear one to take " + v + ".");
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
    if (a === "addBook") return booksDlg();
    if (a === "talGo") {
      const b = $('#view input[data-tal="' + CSS.escape(t.dataset.n) + '"]');
      if (!b) {
        d.fin.tq = d.fin.tcat = "";
        render();
      }
      const el = $('#view input[data-tal="' + CSS.escape(t.dataset.n) + '"]');
      if (el) {
        if (el.closest("details")) el.closest("details").open = true;
        el.focus({preventScroll: true});
        scrollBy(0, el.getBoundingClientRect().top - 70);
      }
      return;
    }
    if (a === "undo") {
      const was = undoTo;
      hush();
      if (!was) return;
      d = JSON.parse(was.d);
      step = was.step;
      render();
      scrollTo(0, was.y);
      return $("#view").focus({preventScroll: true});
    }
    if (a === "hush") {
      hush();
      return $("#view").focus({preventScroll: true});
    }
    if (a === "sheet") return officialSheet();
    // one more copy of a talent that may be taken again (Core pp. 148 to 155)
    if (a === "talAgain") {
      const sc = t.dataset.scope === "aao" ? d.aao : d.fin,
        l = sc.talents || [];
      sc.talents = l.concat(talNextCopy(l, t.dataset.n));
      return render();
    }
    if (a === "talAll") {
      d.aao.tAll = !d.aao.tAll;
      return render();
    }
    if (a === "fillNow" || a === "fillLater") {
      d.aao.fill = a === "fillNow";
      return render();
    }
    if (a === "showNeed" || a === "nextAnyway") {
      $("#nextWarn").remove();
      if (a === "nextAnyway") return go(STEPS[STEPS.findIndex(s => s[0] === step) + 1][0]);
      const el = firstNeed();
      if (el) {
        const f = el.matches("input,select,button") ? el : el.querySelector("button:not(:disabled),input:not(:disabled),select");
        if (f) f.focus({preventScroll: true});
        scrollBy(0, el.getBoundingClientRect().top - 60);
      }
      return;
    }
    if (a === "selAll") return $("#codeBox").select();
    if (a === "record") return printRecord();
    if (a === "printSheet") return printSheet();
    if (a === "saveSheet") {
      const im = $("#shImg");
      if (!im) return;
      return fetch(im.src)
        .then(r => r.blob())
        .then(bl => saveFile(t.dataset.name + "-sheet.png", bl, "image/png"))
        .then(r => ($("#shMsg").textContent = r.msg));
    }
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
    const ch = step === "aao" ? aaoSheet() : sheetOut(derive()),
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
      // on claude.ai the viewer asks first (the downloads capability); a plain download everywhere else
      saveFile(name + ".sta.json", JSON.stringify(ch, null, 1)).then(r => {
        $("#outMsg").textContent = r.ok ? r.msg : r.msg.replace("Use Copy instead", "Use Copy code instead");
      });
    }
    if (a === "code") {
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject())
        .then(() => {
          $("#outMsg").textContent = "Code copied. Paste it into a message to yourself or the GM.";
        })
        .catch(() => {
          // copying is blocked here (some browsers, or no https): the code comes up selected, with a file as the other way
          dlg(html`<h2>Character code</h2><p>Copying is blocked here. The code is selected: copy it from your device's menu, or save it as a file.</p>
            <textarea id="codeBox" readonly style="min-height:160px">${code}</textarea>
            <div class="row"><button class="btn" data-act="selAll">Select all</button><button class="btn pri" data-act="file">Save file</button></div>`);
          $("#codeBox").focus();
          $("#codeBox").select();
        });
    }
    if (a === "send") return sendToTable(ch);
    if (a === "share") navigator.share({title: ch.name, text: code}).catch(() => {});
    return;
  }
  if (t.dataset.set) {
    const k = t.dataset.set,
      v = t.dataset.val;
    if (k.startsWith("aao.later.")) {
      const n = +v;
      setPath(k, getPath(k) === n ? 0 : n);
    } else if (k === "aao.d1") {
      d.aao.d1 = v;
      if (d.aao.d2 === v) d.aao.d2 = "";
    } else if (["species.pick", "car.minors", "fin.plusA", "fin.plusD", "aao.spPick"].includes(k)) {
      const l = getPath(k) || [];
      setPath(k, l.includes(v) ? l.filter(x => x !== v) : l.concat(v));
    } else if (k === "species.id") {
      if (d.species.id !== v) setSpecies(v);
    } else if (k === "env.id") {
      if (d.env.id !== v) setEnv(v);
    } else if (k === "upb.id") {
      if (d.upb.id !== v) setUpb(v);
    } else if (k === "car.id") {
      if (d.car.id !== v) setCar(v);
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
      $("#spNone").hidden = $$("#spList .opt").some(b => !b.hidden);
    }
    if (t.dataset.text === "aao.tq") {
      const box = document.createElement("div");
      box.innerHTML = aaoTalents(aaoDerive());
      $("#aTalList").replaceWith(box.querySelector("#aTalList"));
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
    if (!/^ev\.\d\.id$/.test(t.dataset.sel)) setPath(t.dataset.sel, t.value);
    if (t.dataset.sel === "env.other" && !envAttrOpts(LP.environments.find(x => x.id === d.env.id), spOf(d.species.id)).includes(d.env.attr)) d.env.attr = "";
    if (t.dataset.sel === "aao.species") d.aao.spPick = [];
    if (/^ev\.\d\.id$/.test(t.dataset.sel)) {
      const i = +t.dataset.sel[3];
      setEv(i, t.value);
    }
    render();
  }
  if (t.dataset.imp) {
    // Borg implants (Species p. 76): one to three, on d.species or d.aao
    const [scope, n] = t.dataset.imp.split("|"),
      o = scope === "aao" ? d.aao : d.species,
      l = list(o.implants);
    o.implants = t.checked ? l.concat(n).slice(0, 3) : l.filter(x => x !== n);
    render();
    const b = $('[data-imp="' + CSS.escape(t.dataset.imp) + '"]');
    if (b) b.focus();
    return;
  }
  if (t.dataset.spall) {
    d.species.all = t.checked;
    render();
    return;
  }
  if (t.dataset.atal) {
    const l = d.aao.talents || [],
      n = t.dataset.atal;
    d.aao.talents = t.checked ? l.concat(n).slice(0, CIP.talents) : l.filter(x => x !== n && !(talBase(n) === n && talBase(x) === n)); // with its copies
    render();
    const b = $('[data-atal="' + CSS.escape(n) + '"]');
    if (b) b.focus();
    return;
  }
  if (t.dataset.tal) {
    const l = (d.fin.talents = d.fin.talents || []),
      n = t.dataset.tal;
    d.fin.talents = t.checked ? l.concat(n) : l.filter(x => x !== n && !(talBase(n) === n && talBase(x) === n)); // with its copies
    render();
  }
  if (t.dataset.text === "fin.age") return render();
  if (t.dataset.text) refresh();
});
document.addEventListener("click", after);
document.addEventListener("change", after);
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
      atTable = true;
      if (["done", "aao"].includes(step)) render();
      if (j.campaign) setCamp(j.campaign, "table");
      else if (camp && camp.source === "table") setCamp(null);
      else return;
      render();
    })
    .catch(() => {});

// ---- print on the official sheet, drawn from the player's own Core Rulebook PDF (printed p. 371). Only box positions live here, in PDF points.
const SHEET = {
  printed: 371,
  // reputation: the box beside Character Role, under Pronouns (found from the sheet's own labels, 2026-12-02)
  line: {name: [209, 99, 268], pronouns: [488, 99, 88], rank: [209, 131, 259], role: [209, 163, 266], reputation: [488, 163, 88], species: [209, 195, 367]},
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
          const x = pool.find(p => p.name === talBase(n)) || {};
          return {name: talNamed("fin", n), text: x.text || ""};
        })
      );
  return {
    ch,
    tal,
    line: {
      name: ch.name,
      pronouns: ch.pronouns,
      rank: ch.rank,
      role: ch.role,
      reputation: "3", // every new main character starts at 3 (Core p. 169)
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
      equip: gearLine(lpGear(ch.traits))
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
      html`<h2>Official character sheet</h2>
        <p>The sheet is printed in the Core Rulebook (p. ${raw(SHEET.printed)}). Add your own copy under <b>My rulebooks</b>, then tap this again: the builder fills your character into the sheet from your copy.</p>
        <p>No rulebook on this device? <button class="lnk" data-act="record">Print the character record instead</button>.</p>`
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
    $("#shOut").innerHTML = html`<div class="row">
      <button class="btn pri" data-act="saveSheet" data-name="${name}">Save as image</button>
      <button class="btn" data-act="printSheet">Print</button></div>
      <img id="shImg" alt="Your character on the official character sheet" src="${raw(url)}" style="width:100%;border-radius:6px;background:#fff">`;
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
    html`<!DOCTYPE html><title>Character sheet</title><style>@page{size:letter;margin:0}body{margin:0}img{width:100%;display:block}</style>
      <img src="${raw(src)}" onload="setTimeout(()=>print(),100)">`
  );
  w.document.close();
}

// ---- our own printable character record (no official artwork): same information, this app's design language
function recordHtml(r) {
  const S = sheetLines(r),
    ch = S.ch,
    box = n => Array.from({length: n}, () => "<i></i>").join("");
  const stat = (k, v, cls) => html`<div class="st ${raw(cls)}"><span>${cap(k)}</span><b>${raw(v)}</b></div>`;
  const L = (t, v) => html`<div class="f"><span>${t}</span><p>${v || ""}</p></div>`;
  return html`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${ch.name}: character record</title>
    <style>${raw(FONT_CSS)}</style>
    <style>@page{size:letter;margin:.45in}*{box-sizing:border-box}body{margin:0;color:#14233F;font:10px/1.35 "Public Sans",Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font:600 30px/1 Antonio,"Arial Narrow",sans-serif;margin:0}h2{font:600 13px/1 Antonio,"Arial Narrow",sans-serif;letter-spacing:.04em;margin:0 0 6px;padding:4px 8px;border-radius:0 10px 10px 0;color:#14233F}.a{background:#F2A65A}.s{background:#7FC4EA}.l{background:#B9A5E8}.wrap{max-width:7.6in;margin:0 auto}.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #14233F;padding-bottom:6px;margin-bottom:10px}.sub{color:#4B5A77;font-size:9px}.grid{display:grid;gap:8px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:2fr 1fr 1.4fr 1.4fr}.f{border:1px solid #9AA6BD;border-radius:6px;padding:4px 7px;min-height:34px}.f span{display:block;font:600 8px/1.2 "Public Sans",Arial;letter-spacing:.06em;color:#4B5A77;text-transform:uppercase}.f p{margin:2px 0 0;font-size:11px;font-weight:600}.sec{margin-top:10px}.st{display:flex;justify-content:space-between;align-items:center;border:1px solid #9AA6BD;border-radius:6px;padding:5px 9px}.st span{font-weight:600}.st b{font:600 22px/1 Antonio,"Arial Narrow",sans-serif}.track{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.track i{width:15px;height:15px;border:1.5px solid #14233F;border-radius:3px;display:inline-block}ul{margin:2px 0 0;padding-left:15px}li{margin:1px 0}.tal b{display:block;font-size:10.5px}.tal p{margin:0 0 5px}.lp p{margin:0 0 4px}.lp b{font-weight:700}.foot{margin-top:10px;color:#4B5A77;font-size:8px}@media screen{body{background:#E8ECF4;padding:16px}.wrap{background:#fff;padding:.45in;box-shadow:0 2px 12px rgba(0,0,0,.2)}}</style>
    </head><body><div class="wrap"><div class="top"><div><div class="sub">Star Trek Adventures 2e: character record</div><h1>${ch.name}</h1>
    </div><div class="sub" style="text-align:right">${[ch.pronouns, ch.species].filter(Boolean).join(", ")}</div></div>
    <div class="grid g4">${L("Rank", ch.rank)}${L("Pronouns", ch.pronouns)}${L("Role", ch.role)}${L("Assignment", "")}</div>
    <div class="grid" style="grid-template-columns:2fr 1fr;margin-top:8px">${L("Species and traits", S.line.species)}${L("Reputation", S.line.reputation)}
    </div><div class="grid g2 sec"><div><h2 class="a">Attributes</h2><div class="grid g3">${A.map(k => stat(k, r.at[k], ""))}</div></div>
    <div><h2 class="s">Departments</h2><div class="grid g3">${D.map(k => stat(k, r.dp[k], ""))}</div></div></div><div class="grid g2 sec">
    <div class="f"><span>Stress (maximum ${raw(r.stress)})</span><div class="track">${raw(box(r.stress))}</div></div><div class="grid g2">
    <div class="f"><span>Determination (up to 3)</span><div class="track">${raw(box(3))}</div></div><div class="f"><span>Resistance</span>
    <p></p></div></div></div><div class="grid g2 sec"><div><h2 class="l">Values</h2><ul>
    ${ch.values.map(v => html`<li>${v}</li>`)}${raw(Array.from({length: Math.max(0, 4 - ch.values.length)}, () => "<li>&nbsp;</li>").join(""))}
    </ul><h2 class="l" style="margin-top:8px">Focuses</h2><ul style="columns:2">${ch.focuses.map(v => html`<li>${v}</li>`)}</ul>
    <h2 class="l" style="margin-top:8px">Species ability</h2><p>${S.block.ability}</p>
    ${S.block.special ? html`<h2 class="l" style="margin-top:8px">Role benefit</h2><p>${S.block.special.replace(/^Role benefit \([^)]*\): /, "")}</p>` : ""}
    </div><div><h2 class="a">Talents</h2><div class="tal">${S.tal.map(t => html`<b>${t.name}</b><p>${t.text}</p>`)}</div></div></div>
    <div class="grid g2 sec"><div><h2 class="s">Lifepath</h2><div class="lp">${[
      ["Environment", S.block.env],
      ["Upbringing", S.block.upb],
      ["Career path", S.block.car],
      ["Experience", S.block.exp],
      ["Career event 1", S.block.ev1],
      ["Career event 2", S.block.ev2]
    ].map(
      ([k, v]) => html`<p><b>${k}:</b> ${v}</p>`
    )}</div></div><div><h2 class="s">Equipment</h2><p>${S.block.equip}</p><div class="f" style="min-height:60px;margin-top:6px">
    <span>Attacks</span></div><div class="f" style="margin-top:6px"><span>Pastime</span><p>${ch.pastime}</p></div></div></div>
    <div class="f sec" style="min-height:70px"><span>Notes</span><p style="font-weight:400;white-space:pre-line">${d.fin.notes || ""}</p>
    </div><p class="foot">Made with the Lifepath character builder. Rules summaries are our own words; see the Core Rulebook for the full rules.</p>
    </div></body></html>`;
}
function printRecord() {
  const r = derive(),
    w = open("", "_blank");
  if (!w) return dlg("<h2>Character record</h2><p>Your browser blocked the new window. Allow pop-ups for this page, then try again.</p>");
  w.document.write(
    String(recordHtml(r)).replace(
      "</body>",
      "<script>document.fonts && document.fonts.ready.then(() => setTimeout(() => print(), 300)); setTimeout(() => print(), 2500);<\/script></body>"
    )
  );
  w.document.close();
}
