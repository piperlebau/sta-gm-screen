// ---- Readable character sheet (crew): shared by the GM drawer and the player's phone. Our own layout, not the official sheet.
const SV_ATTR = ["control", "fitness", "presence", "daring", "insight", "reason"],
  SV_DEPT = ["command", "engineering", "medicine", "conn", "security", "science"];
function svEsc(s) {
  return String(s ?? "").replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[ch]);
}
function svCap(s) {
  s = String(s || "");
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function sheetViewHtml(c, opt) {
  const showName = !opt || (opt.top !== false && opt.name !== false),
    top = !opt || opt.top !== false;
  const L = v => (v || []).filter(Boolean),
    e = svEsc;
  const species = L(c.traits)[0] || "";
  const sub = [c.rank, c.role].filter(Boolean).join(", ");
  const facts = [
    ["Species", species],
    ["Pronouns", c.pronouns],
    ["Pastime", c.pastime]
  ].filter(f => f[1]);
  const box = (keys, src) =>
    '<div class="svGrid">' +
    keys.map(k => '<div class="svCell"><span>' + svCap(k) + "</span><b>" + e((src || {})[k] ?? 0) + "</b></div>").join("") +
    "</div>";
  const special = L(c.special),
    atk = L(c.attacks);
  return (
    '<div class="sv">' +
    (showName || sub || facts.length
      ? '<div class="svHead">' +
        (showName ? '<div class="svName">' + e(c.name) + "</div>" : "") +
        (sub ? '<div class="svSub">' + e(sub) + "</div>" : "") +
        (facts.length
          ? '<div class="svFacts">' + facts.map(f => "<span><i>" + f[0] + "</i> " + e(f[1]) + "</span>").join("") + "</div>"
          : "") +
        "</div>"
      : "") +
    (top
      ? '<div class="svNums"><span><i>Stress</i> ' +
        e(c.stress || 0) +
        " / " +
        e(c.stressMax || 0) +
        "</span>" +
        (c.kind === "pc" ? "<span><i>Determination</i> " + e(c.det || 0) + " / 3</span>" : "") +
        (c.protection ? "<span><i>Protection</i> " + e(c.protection) + "</span>" : "") +
        "</div>"
      : "") +
    '<h4 class="svH">Attributes</h4>' +
    box(SV_ATTR, c.attributes) +
    '<h4 class="svH">Departments</h4>' +
    box(SV_DEPT, c.departments) +
    (L(c.values).length
      ? '<h4 class="svH">Values</h4><ul class="svVals">' +
        c.values
          .map(
            v =>
              "<li>" +
              (isChallenged(c, v)
                ? "<s>" + e(v) + '</s> <span class="sub">challenged: rewrite it at the end of the mission</span>'
                : e(v)) +
              "</li>"
          )
          .join("") +
        "</ul>"
      : "") +
    (L(c.focuses).length
      ? '<h4 class="svH">Focuses</h4><div class="svChips">' + c.focuses.map(f => "<span>" + e(f) + "</span>").join("") + "</div>"
      : "") +
    (special.length
      ? '<h4 class="svH">Talents and abilities</h4>' +
        special.map(s => '<details class="svTal"><summary>' + e(s.name) + "</summary><p>" + e(s.text || "") + "</p></details>").join("")
      : "") +
    (L(c.traits).length > 1
      ? '<h4 class="svH">Traits</h4><div class="svChips">' +
        c.traits
          .slice(1)
          .map(t => "<span>" + e(t) + "</span>")
          .join("") +
        "</div>"
      : "") +
    (atk.length
      ? '<h4 class="svH">Weapons</h4><ul class="svAtk">' +
        atk
          .map(
            a =>
              "<li><b>" +
              e(a.name) +
              "</b> " +
              e([a.type, (a.injury || "") + " " + (a.severity ?? ""), a.size, a.qualities].filter(x => x && String(x).trim()).join(", ")) +
              "</li>"
          )
          .join("") +
        "</ul>"
      : "") +
    (c.notes ? '<h4 class="svH">Notes</h4><p class="svNotes">' + e(c.notes) + "</p>" : "") +
    "</div>"
  );
}
