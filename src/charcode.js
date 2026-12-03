// ---- reading characters made in the Lifepath builder (file contents or a STA2E: code); shared by the GM and player pages
function readCharacter(text) {
  const s = String(text || "").trim();
  let o = null;
  if (/^STA2E:/i.test(s)) {
    o = unpackCode("STA2E:", s);
    if (!o) return {error: "That isn't a character file or code from the builder. Check you copied all of it."};
  } else {
    try {
      o = JSON.parse(s);
    } catch (e) {
      return {error: "That isn't a character file or code from the builder. Check you copied all of it."};
    }
  }
  if (!o || o.kind !== "sta2e-character" || !o.name) return {error: "That file or code doesn't contain a finished character."};
  return {sheet: o};
}
async function readCharacterInput(fileInput, textArea) {
  const f = fileInput && fileInput.files && fileInput.files[0];
  if (f) {
    if (f.size > 200000) return {error: "That file is too big to be a character file."};
    return readCharacter(await f.text());
  }
  if (textArea && textArea.value.trim()) return readCharacter(textArea.value);
  return {error: "Pick a character file, or paste a character code."};
}
// Core p. 132 final check, for characters arriving from files or codes
function checkCharacter(o) {
  const A6 = ["control", "daring", "fitness", "insight", "presence", "reason"],
    D6 = ["command", "conn", "engineering", "medicine", "science", "security"],
    bad = [];
  const at = o.attributes || {},
    dp = o.departments || {},
    up = (o.talents || []).includes("Untapped Potential"),
    aMax = up ? 11 : 12,
    dMax = up ? 4 : 5;
  // Creation in Play leaves some of it open for play (Core p. 143): that counts towards the totals
  const op = o.open || {},
    od = (op.depts || []).reduce((s, n) => s + n, 0),
    ta = A6.reduce((s, k) => s + (+at[k] || 0), 0),
    td = D6.reduce((s, k) => s + (+dp[k] || 0), 0) + od;
  if (ta !== 56) bad.push("attributes total " + ta + ", not 56");
  if (td !== 16) bad.push("departments total " + td + ", not 16");
  // Untapped Potential lowers the ceiling only: several may sit at 11 or 4 (the owner's ruling on p. 127)
  if (A6.some(k => at[k] > aMax) || (!up && A6.filter(k => at[k] === aMax).length > 1))
    bad.push("attributes over the limit (" + aMax + (up ? "" : ", only one at " + aMax) + ")");
  if (D6.some(k => dp[k] > dMax) || (!up && D6.filter(k => dp[k] === dMax).length > 1))
    bad.push("departments over the limit (" + dMax + (up ? "" : ", only one at " + dMax) + ")");
  const nf = (o.focuses || []).length + (op.focuses || 0),
    nt = (o.talents || []).length + (op.talents || 0);
  // six focuses, plus any the species ability, talents or role grant (Core p. 132)
  const sp = typeof speciesEntry === "function" ? speciesEntry(o.species) : null,
    tx = (o.talents || []).map(n => (typeof DATA !== "undefined" ? DATA.find(e => e.section === "talents" && e.title === n) || {} : {}).summary),
    fn = 6 + extraFocuses([sp && sp.ability && sp.ability.text].concat(tx)) + (ROLE_FOCUSES[o.role] || 0);
  if (nf !== fn) bad.push(nf + " focuses, not " + fn);
  if (nt !== 4) bad.push(nt + " talents, not 4");
  const nv = (o.values || []).length + (op.values || 0),
    vn = /^expert$/i.test(String(o.role || "").trim()) ? 5 : 4, // the Expert role's extra value (Core p. 138)
    left = typeof cipOpenText === "function" ? cipOpenText(op) : "";
  return {
    ok: !bad.length,
    text: bad.length
      ? "Rules check: " + bad.join("; ") + "."
      : "Rules check passed: totals 56 and 16, within the limits" +
        (left ? ". Open for play: " + left : ", " + fn + " focuses, 4 talents" + (nv < vn ? ", " + nv + " of " + vn + " values (the rest can be decided in play)" : "")) +
        "."
  };
}
