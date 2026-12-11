// ---- rulebook viewer (reads the user's own PDF; nothing is uploaded)
const BOOKS = {
  core: {key: "core", title: "Core Rulebook", offset: 4, pages: 384},
  species: {key: "species", title: "Species Sourcebook", offset: 4, pages: 140},
  c24: {key: "c24", title: "24th Century Campaign Guide", offset: 4, pages: 136},
  // an adventure book: opened from a prepared scene's page buttons (adventures.js), left out of rules searches (ask.js)
  qs: {key: "qs", title: "Quickstart Guide", offset: 0, pages: 48, adventure: true}
};
let BOOK = BOOKS.core;
const pdfDocs = {};
// the PDF viewer: the open document, page (PDF numbering), zoom, the pdf.js library, the page being drawn, a counter so
// only the latest draw lands, and the resize timer
const pdf = {doc: null, page: 1 + 4, zoom: 1, lib: null, task: null, seq: 0, resizeTimer: null};
function idb(mode, fn) {
  return new Promise((res, rej) => {
    try {
      const o = indexedDB.open("sta-books", 1);
      o.onupgradeneeded = () => o.result.createObjectStore("files");
      o.onerror = () => rej(o.error);
      o.onsuccess = () => {
        try {
          const tx = o.result.transaction("files", mode),
            rq = fn(tx.objectStore("files"));
          tx.oncomplete = () => res(rq && rq.result);
          tx.onerror = () => rej(tx.error);
          tx.onabort = () => rej(tx.error);
        } catch (e) {
          rej(e);
        }
      };
    } catch (e) {
      rej(e);
    }
  });
}
function loadLib() {
  if (pdf.lib) return pdf.lib;
  pdf.lib = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "pdf.min.js";
    s.onload = () => {
      if (!window.pdfjsLib) return rej(new Error("no viewer"));
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "pdf.worker.min.js";
      res(window.pdfjsLib);
    };
    s.onerror = () => {
      pdf.lib = null;
      rej(new Error("viewer failed to load"));
    };
    document.head.appendChild(s);
  });
  return pdf.lib;
}
const pdfMsg = t => {
  $("#pdfMsg").textContent = t || "";
  $("#pdfMsg").hidden = !t;
};
const needFile = show => {
  $("#pdfPickRow").hidden = !show;
  $("#pdfPickLabel").textContent = "Choose your " + BOOK.title + " PDF";
};
async function openBlob(blob) {
  const lib = await loadLib();
  pdf.doc = await lib.getDocument({data: await blob.arrayBuffer()}).promise;
  pdfDocs[BOOK.key] = pdf.doc;
}
async function drawPage() {
  if (!pdf.doc) return;
  pdf.page = clamp(pdf.page, 1, pdf.doc.numPages);
  const seq = ++pdf.seq,
    printed = pdf.page - BOOK.offset;
  $("#pdfGo").value = printed;
  $("#pdfTitle").textContent = BOOK.title + ", page " + printed;
  const page = await pdf.doc.getPage(pdf.page);
  if (seq !== pdf.seq) return;
  const box = $("#pdfScroll"),
    base = page.getViewport({scale: 1});
  const scale = Math.max(0.2, (box.clientWidth - 8) / base.width) * pdf.zoom,
    dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = page.getViewport({scale: scale * dpr}),
    cv = $("#pdfCanvas");
  if (pdf.task) {
    try {
      pdf.task.cancel();
    } catch (e) {}
  }
  cv.width = Math.floor(vp.width);
  cv.height = Math.floor(vp.height);
  cv.style.width = Math.floor(vp.width / dpr) + "px";
  cv.style.height = Math.floor(vp.height / dpr) + "px";
  pdf.task = page.render({canvasContext: cv.getContext("2d"), viewport: vp});
  try {
    await pdf.task.promise;
    if (seq === pdf.seq) {
      pdfMsg(
        pdf.doc.numPages !== BOOK.pages
          ? "This file has " +
              pdf.doc.numPages +
              " pages. The digital " +
              BOOK.title +
              " has " +
              BOOK.pages +
              ", so page links may be off. Use the arrows to adjust."
          : ""
      );
      box.scrollTop = 0;
    }
  } catch (e) {}
}
async function showPdf(printed, book) {
  panelOnTop(false);
  $("#pdfPane").classList.add("open");
  if (book && BOOKS[book] && BOOKS[book] !== BOOK) {
    BOOK = BOOKS[book];
    pdf.doc = pdfDocs[BOOK.key] || null;
    pdf.page = 1 + BOOK.offset;
    pdf.seq++;
    $("#pdfTitle").textContent = BOOK.title;
  }
  if (printed) pdf.page = printed + BOOK.offset;
  try {
    if (!pdf.doc) {
      pdfMsg("Opening the rulebook.");
      let blob = null;
      try {
        blob = await idb("readonly", s => s.get(BOOK.key));
      } catch (e) {}
      if (!blob) {
        pdfMsg("To see the real page, choose your " + BOOK.title + " PDF. You only need to do this once on this device.");
        needFile(true);
        return;
      }
      await openBlob(blob);
    }
    needFile(false);
    await drawPage();
  } catch (e) {
    pdf.doc = null;
    pdfMsg("The rulebook could not be opened. Choose the PDF again.");
    needFile(true);
  }
}
// text of each page, read from the user's own file and cached on this device only
const pdfText = {},
  pdfLower = {};
async function getDoc(key) {
  if (pdfDocs[key]) return pdfDocs[key];
  let blob = null;
  try {
    blob = await idb("readonly", s => s.get(key));
  } catch (e) {}
  if (!blob) return null;
  const lib = await loadLib(),
    d = await lib.getDocument({data: await blob.arrayBuffer()}).promise;
  pdfDocs[key] = d;
  if (BOOK.key === key) pdf.doc = d;
  return d;
}
function setText(key, arr) {
  pdfText[key] = arr;
  pdfLower[key] = arr.map(t => t.toLowerCase());
}
async function getTextCached(key) {
  if (pdfText[key]) return pdfText[key];
  let c = null;
  try {
    c = await idb("readonly", s => s.get("text-" + key));
  } catch (e) {}
  if (Array.isArray(c) && c.length) {
    setText(key, c);
    return c;
  }
  return null;
}
const textJobs = {};
function getText(key, onProg) {
  if (pdfText[key]) return Promise.resolve(pdfText[key]);
  if (textJobs[key]) return textJobs[key];
  textJobs[key] = (async () => {
    const c = await getTextCached(key);
    if (c) return c;
    const d = await getDoc(key);
    if (!d) return null;
    const out = [];
    for (let i = 1; i <= d.numPages; i++) {
      const pg = await d.getPage(i),
        tc = await pg.getTextContent();
      out.push(
        tc.items
          .map(x => x.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim()
      );
      if (onProg && i % 16 === 0) onProg(i, d.numPages);
    }
    setText(key, out);
    try {
      await idb("readwrite", s => s.put(out, "text-" + key));
    } catch (e) {}
    return out;
  })().finally(() => {
    delete textJobs[key];
  });
  return textJobs[key];
}
function pageFind(key, stems, n) {
  const L = pdfLower[key];
  if (!L || !stems.length) return [];
  const bk = BOOKS[key],
    N = L.length,
    lo = bk.offset,
    hi = N - 10;
  const cnt = stems.map(w =>
    L.map(t => {
      let c = 0,
        i = t.indexOf(w);
      while (i !== -1 && c < 12) {
        c++;
        i = t.indexOf(w, i + w.length);
      }
      return c;
    })
  );
  const idf = cnt.map(a => Math.log(1 + N / (1 + a.filter(Boolean).length)));
  const sc = [];
  for (let p = lo; p < hi; p++) {
    let s = 0,
      hit = 0;
    for (let k = 0; k < stems.length; k++)
      if (cnt[k][p]) {
        hit++;
        s += (1 + Math.log(cnt[k][p])) * idf[k];
      }
    if (hit) sc.push([s * (0.5 + hit / stems.length), p + 1, hit]);
  }
  return sc.sort((a, b) => b[0] - a[0]).slice(0, n);
}
$("#pdfFile").addEventListener("change", async ev => {
  const f = ev.target.files && ev.target.files[0];
  if (!f) return;
  pdfMsg("Opening " + f.name + ". A large book can take a few seconds.");
  needFile(false);
  try {
    await openBlob(f);
    let kept = true;
    try {
      await idb("readwrite", s => s.put(f, BOOK.key));
    } catch (e) {
      kept = false;
    }
    const key = BOOK.key;
    delete pdfText[key];
    delete pdfLower[key];
    try {
      await idb("readwrite", s => s.delete("text-" + key));
    } catch (e) {}
    setTimeout(() => {
      getText(key).catch(() => {});
    }, 1500);
    await drawPage();
    if (!kept) pdfMsg("Opened, but this browser would not store the file. You will need to choose it again next time.");
  } catch (e) {
    pdf.doc = null;
    pdfMsg("That file could not be read as a PDF. Choose another.");
    needFile(true);
  }
  ev.target.value = "";
});
$("#pdfHead").addEventListener("click", ev => {
  const b = ev.target.closest("[data-p]");
  if (!b) return;
  const a = b.dataset.p;
  if (a === "close") return $("#pdfPane").classList.remove("open");
  if (a === "pick") return needFile($("#pdfPickRow").hidden);
  if (a === "prev") pdf.page--;
  else if (a === "next") pdf.page++;
  else if (a === "in") pdf.zoom = Math.min(3, pdf.zoom * 1.25);
  else if (a === "out") pdf.zoom = Math.max(0.5, pdf.zoom / 1.25);
  drawPage();
});
$("#pdfGo").addEventListener("change", ev => {
  const v = parseInt(ev.target.value, 10);
  if (!isNaN(v)) {
    pdf.page = v + BOOK.offset;
    drawPage();
  }
});
$("#dfoot").addEventListener("click", () => {
  const p = parseInt($("#dfoot").dataset.page, 10);
  if (p) showPdf(p, $("#dfoot").dataset.book);
});
addEventListener("resize", () => {
  clearTimeout(pdf.resizeTimer);
  pdf.resizeTimer = setTimeout(() => {
    if ($("#pdfPane").classList.contains("open")) drawPage();
  }, 250);
});
// ---- one-step rulebook setup
async function bookStatus() {
  const st = {};
  for (const k of Object.keys(BOOKS)) {
    let n = 0;
    try {
      n = await idb("readonly", s => s.count(k));
    } catch (e) {}
    st[k] = n > 0;
  }
  return st;
}
async function bookListHtml() {
  const st = await bookStatus();
  return Object.keys(BOOKS)
    .map(
      k =>
        html`<div class="bk"><b>${BOOKS[k].title}</b><span class="chip${st[k] ? "" : " bad"}">
          ${st[k] ? (pdfText[k] ? "Loaded and indexed" : "Loaded") : "Not loaded"}</span></div>`
    )
    .join("");
}
async function setupDlg() {
  openDlg(
    "Set up your rulebooks",
    html`<p>Choose your rulebook PDFs once and this screen can open pages, search the text, and answer questions from them. You can pick them all in one go.</p>
      <div id="bkList"></div>
      <label class="btn pri" for="bkFiles" style="display:inline-flex;align-items:center;margin-top:12px;cursor:pointer;color:var(--bg)">Choose PDF files</label>
      <input id="bkFiles" type="file" accept="application/pdf,.pdf" multiple><label class="chk">
      <input id="bkSide" type="checkbox"> Always open the rulebook page next to a rule when I tap it</label>
      <p class="sub" style="margin-top:12px">
      <button type="button" class="lnk" data-bk="open" style="padding:0">Back up, move, or import your campaign</button></p>
      <p id="bkMsg" class="alert" hidden></p>
      <p class="sub">The files stay in this browser on this device. They are not uploaded or stored with the page. Each device needs this done once.</p>`,
    null,
    null,
    null
  );
  $("#dlgCancel").textContent = "Done";
  $("#bkSide").checked = sideBook();
  $("#bkSide").onchange = () => {
    try {
      localStorage.setItem("sta.sideBook", $("#bkSide").checked ? "1" : "0");
    } catch (e) {}
  };
  $("#bkList").innerHTML = await bookListHtml();
}
function sideBook() {
  try {
    return localStorage.getItem("sta.sideBook") === "1";
  } catch (e) {
    return false;
  }
}
function sidePage(e) {
  if (e && e.page && sideBook() && pdfText[e.book || "core"] && innerWidth > 1100) showPdf(e.page, e.book || "core");
}
$("#dlgBody").addEventListener("change", async ev => {
  if (ev.target.id !== "bkFiles") return;
  const files = [...(ev.target.files || [])],
    msg = t => {
      const m = $("#bkMsg");
      if (m) {
        m.textContent = t;
        m.hidden = !t;
      }
    },
    notes = [];
  if (!files.length) return;
  try {
    const lib = await loadLib();
    for (const f of files) {
      msg("Opening " + f.name + ".");
      let doc = null;
      try {
        doc = await lib.getDocument({data: await f.arrayBuffer()}).promise;
      } catch (e) {}
      if (!doc) {
        notes.push(f.name + " could not be read as a PDF.");
        continue;
      }
      const n = doc.numPages,
        key =
          Object.keys(BOOKS).find(k => BOOKS[k].pages === n) ||
          (/species/i.test(f.name)
            ? "species"
            : /24th|century|campaign/i.test(f.name)
              ? "c24"
              : /quick ?start/i.test(f.name)
                ? "qs"
              : /core|rulebook/i.test(f.name)
                ? "core"
                : null);
      if (!key) {
        notes.push(f.name + " (" + n + " pages) is not a book this screen uses, so it was skipped.");
        continue;
      }
      let kept = true;
      try {
        await idb("readwrite", s => s.put(f, key));
      } catch (e) {
        kept = false;
      }
      pdfDocs[key] = doc;
      if (BOOK.key === key) pdf.doc = doc;
      delete pdfText[key];
      delete pdfLower[key];
      try {
        await idb("readwrite", s => s.delete("text-" + key));
      } catch (e) {}
      await getText(key, (i, t) => msg("Indexing " + BOOKS[key].title + ": page " + i + " of " + t + "."));
      notes.push(
        BOOKS[key].title +
          " is ready" +
          (n !== BOOKS[key].pages
            ? ", though it has " + n + " pages where " + BOOKS[key].pages + " were expected, so page links may be off"
            : "") +
          (kept ? "." : ", but this browser would not store it, so it will need choosing again next time.")
      );
      if ($("#bkList")) $("#bkList").innerHTML = await bookListHtml();
    }
  } catch (e) {
    notes.push("The PDF viewer could not start. Reload the page and try again.");
  }
  msg(notes.join(" "));
  ev.target.value = "";
});
// Campaign file (in the Campaign dialog): back up, move or import; the rulebook PDFs are set up from there or from any page link
$("#bookSetup").onclick = () => backupDlg();
setTimeout(async () => {
  try {
    let asked = false;
    try {
      asked = !!localStorage.getItem("sta.booksAsked");
    } catch (e) {}
    // not under test automation: the offer lands 1.5 s after load, on top of whatever a test is doing
    if (asked || $("#dlg").open || navigator.webdriver) return;
    const st = await bookStatus();
    if (st.core) return;
    try {
      localStorage.setItem("sta.booksAsked", "1");
    } catch (e) {}
    setupDlg();
  } catch (e) {}
}, 1500);
