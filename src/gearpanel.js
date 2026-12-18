// The GM's Gear panel for a character (mockup R1): standard issue on one line, what they carry (2 of 2) and what they wear.
// Putting something down is free. A character made before gear lists, or all at once, gets "Fill standard gear" (from
// their rank and role; a rank means Starfleet here). Personal Effects (Core p. 150): name the item, and it's carried.
// Obtaining anything new is the Obtain gear panel (mockup R2).
function gearDlg(c) {
  dlg.gearFor = c.id;
  const g = c.gear,
    pe = hasTalent(c, "Personal Effects");
  let body;
  if (!g) {
    const sg = startingGear({role: c.role || "", rank: c.rank || "", major: "", starfleet: !!rankOf(c)});
    body = html`<p>No gear list yet. From ${rankOf(c) || c.role ? "their rank and role" : "what the sheet says"}, standard issue would be:</p>
      <p class="svGear"><b>Standard</b> ${gearStdNames(sg.gear).join(", ")}.${sg.weapons.length ? " Weapons: " + sg.weapons.join(", ") + "." : " No sidearm."}</p>
      <div class="trkBtns"><button type="button" class="btn pri" data-gear="fill">Fill standard gear</button></div><p class="cite">Rules: Core p. 141.</p>`;
  } else {
    const w = gearWorn(g),
      over = gearOver(g);
    body = html`<p class="svGear"><b>Standard</b> ${gearStdNames(g).join(", ")}. Always on hand.</p>
      <p class="lbl">Carried: ${String(gearLoad(g))} of 2</p>${
        list(g.carried).length
          ? html`<ul class="gearList">${g.carried.map(
              (e, i) =>
                html`<li><span>${gearName(e)}${e.pe ? html` <i class="sub">Personal Effects</i>` : ""}${(gearItem(e.id) || {}).note ? html` <span class="sub">${gearItem(e.id).note}</span>` : ""}</span><button type="button" class="btn" data-gear="${"drop" + i}" aria-label="${"Put down " + gearName(e)}">Put down</button></li>`
            )}</ul>`
          : html`<p class="sub">Nothing carried.</p>`
      }${over ? html`<p class="gearOver">Overburdened: ${String(over)} more than they can carry.</p>` : ""}
      <p class="lbl">Worn: one suit or armour at a time</p>${
        w
          ? html`<ul class="gearList"><li><span>${w.name}, Protection ${String(w.prot)}</span><button type="button" class="btn" data-gear="off">Take off</button></li></ul>`
          : html`<p class="sub">Nothing worn.</p>`
      }${
        pe
          ? html`<label for="gearPE">Personal Effects: which item?</label><div class="row"><input id="gearPE" maxlength="60" placeholder="Grandmother's tricorder"><button type="button" class="btn" data-gear="pe">Carry it</button></div>`
          : ""
      }<p class="cite">Rules: Core pp. 240, 244.</p>`;
  }
  openDlg(rankName(c) + "'s gear", body, null, null);
  $("#dlgCancel").textContent = "Close";
}
function gearChanged(c, words) {
  if (words) addLog(words, c.sceneId);
  // a medkit holds the hypospray (Core p. 246; Sheet row 39): with no medkit left, the hypospray goes from their weapons
  if (!hasMedkit(c.gear)) c.attacks = list(c.attacks).filter(a => a.name !== "Anesthetic hypospray");
  save();
  renderRoster();
  gearDlg(c);
}
onDlg("gear", b => {
  const c = charById(dlg.gearFor),
    v = b.dataset.gear;
  if (!c) return;
  if (v === "fill") {
    const sg = startingGear({role: c.role || "", rank: c.rank || "", major: "", starfleet: !!rankOf(c)});
    c.gear = sg.gear;
    const wt = typeof WEAPONS === "function" ? WEAPONS() : [];
    sg.weapons.forEach(n => {
      const w = wt.find(x => x.name === n);
      if (w && !list(c.attacks).some(a => a.name === n)) c.attacks = list(c.attacks).concat(w);
    });
    return gearChanged(c, rankName(c) + ": standard gear filled in (" + gearStdNames(c.gear).join(", ") + (sg.weapons.length ? "; " + sg.weapons.join(", ") : "") + ").");
  }
  const g = c.gear;
  if (!g) return;
  if (/^drop\d+$/.test(v)) {
    const e = g.carried[+v.slice(4)];
    if (!e) return;
    g.carried = g.carried.filter(x => x !== e);
    return gearChanged(c, rankName(c) + " put down " + gearName(e) + ".");
  }
  if (v === "off") {
    const w = gearWorn(g);
    if (!w) return;
    g.worn = "";
    c.protection = Math.max(0, (+c.protection || 0) - (w.prot || 0));
    return gearChanged(c, rankName(c) + " took off the " + w.name.toLowerCase() + ": Protection " + c.protection + ".");
  }
  if (v === "pe") {
    const n = String(($("#gearPE") || {}).value || "").trim().slice(0, 60);
    if (!n) return $("#gearPE").focus();
    g.carried = list(g.carried).concat({name: n, pe: true}).slice(0, 8);
    return gearChanged(c, rankName(c) + " carries " + n + " (Personal Effects).");
  }
});
