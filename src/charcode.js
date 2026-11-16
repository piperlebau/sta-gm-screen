// ---- reading characters made in the Lifepath builder (file contents or a STA2E: code); shared by the GM and player pages
function readCharacter(text){
  let s = String(text || "").trim(), o = null;
  try {
    if(/^STA2E:/i.test(s)){ const b = s.slice(6).replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/"); o = JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4))))); }
    else o = JSON.parse(s);
  } catch(e) { return {error: "That isn't a character file or code from the builder. Check you copied all of it."}; }
  if(!o || o.kind !== "sta2e-character" || !o.name) return {error: "That file or code doesn't contain a finished character."};
  return {sheet: o};
}
async function readCharacterInput(fileInput, textArea){
  const f = fileInput && fileInput.files && fileInput.files[0];
  if(f){ if(f.size > 200000) return {error: "That file is too big to be a character file."}; return readCharacter(await f.text()); }
  if(textArea && textArea.value.trim()) return readCharacter(textArea.value);
  return {error: "Pick a character file, or paste a character code."};
}
