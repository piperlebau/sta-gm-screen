// extended task tracker
let tracks = cur().tracks;
function saveTracks(){ cur().tracks = tracks; save(); }
function marks(t){ if(!t.bt || t.size < 2) return []; const a = Math.ceil(t.size/2), b = a + Math.ceil((t.size-a)/2); return b > a && b <= t.size ? [a,b] : [a]; }
const isC = t => t.kind === "consequence";
function renderTracks(){
  $("#tracks").innerHTML = tracks.map(t => {
    const m = marks(t), word = isC(t) ? "setback" : "breakthrough";
    let boxes = "";
    for(let i = 1; i <= t.size; i++) boxes += '<span class="bx'+(i<=t.done?' on':'')+(m.includes(i)?' bt':'')+'"></span>';
    const stats = isC(t) ? "Consequence, Impact "+t.impact+", Resistance "+t.res : "Extended task, Difficulty "+t.diff+", Resistance "+t.res;
    return '<div class="trk" data-t="'+t.id+'"><div class="trkHead"><b>'+esc(t.name)+'</b><span class="sub">'+stats+'</span></div>' +
      '<div class="boxes" role="img" aria-label="'+t.done+' of '+t.size+' filled">'+boxes+'<span class="sub">'+t.done+' of '+t.size+(m.length?', '+word+'s at '+m.join(' and '):'')+'</span></div>' +
      (t.alert ? '<div class="alert">'+esc(t.alert)+' <button class="lnk" data-a="fx">See typical effects</button><button class="lnk" data-a="dismiss">Dismiss</button></div>' : '') +
      '<div class="trkBtns"><button class="btn pri" data-a="record">'+(isC(t)?'Record trigger':'Record success')+'</button><button class="btn" data-a="minus" aria-label="Clear one box">−</button><button class="btn" data-a="plus" aria-label="Fill one box">+</button><button class="btn" data-a="edit">Edit</button><button class="btn" data-a="remove">Remove</button></div></div>';
  }).join("") || '<div class="sub" style="padding:4px 0">No extended tasks running.</div>';
}
function advance(t, n){
  const before = t.done; t.done = Math.max(0, Math.min(t.size, t.done + n));
  const hit = marks(t).filter(b => before < b && t.done >= b), word = isC(t) ? "Setback" : "Breakthrough";
  if(t.done >= t.size) t.alert = isC(t) ? "Track full: the consequence happens." : "Complete: the extended task is done." + (hit.length ? " It also passed a breakthrough." : "");
  else if(hit.length) t.alert = word + " reached at box " + hit.join(" and ") + ". Change something about the situation.";
  saveTracks(); renderTracks();
}
function editTrack(t){
  const n = t || {name:"", kind:"task", size:12, diff:3, res:0, impact:4, bt:true};
  openDlg(t ? "Edit track" : "Add extended task",
    '<label for="fName">Name</label><input id="fName" type="text" value="'+esc(n.name)+'" placeholder="Defuse the mine">' +
    '<label for="fKind">Kind</label><select id="fKind"><option value="task"'+(n.kind==="task"?" selected":"")+'>Extended task (players fill it)</option><option value="consequence"'+(n.kind==="consequence"?" selected":"")+'>Consequence (trouble fills it)</option></select>' +
    field("fSize","Boxes on the track",n.size,1,40) + '<div id="fTaskOnly">'+field("fDiff","Difficulty",n.diff,0,6)+'</div>' + field("fRes","Resistance",n.res,0,6) +
    '<div id="fConsOnly">'+field("fImpact","Impact per trigger",n.impact,1,8)+'</div>' +
    '<label class="chk"><input id="fBt" type="checkbox"'+(n.bt?" checked":"")+'> Mark the halfway and three-quarter boxes</label>',
    t ? "Save" : "Add",
    () => {
      const v = {name: $("#fName").value.trim() || "Extended task", kind: $("#fKind").value, size: Math.max(1, Math.min(40, num("fSize",12))), diff: num("fDiff",3), res: Math.max(0, num("fRes",0)), impact: num("fImpact",4), bt: $("#fBt").checked};
      if(t){ Object.assign(t, v); t.done = Math.min(t.done, t.size); } else tracks.push(Object.assign({id: "t"+Date.now(), done: 0, alert: null}, v));
      saveTracks(); renderTracks();
    },
    () => { const c = $("#fKind").value === "consequence"; $("#fTaskOnly").hidden = c; $("#fConsOnly").hidden = !c; });
}
function recordOn(t){
  const calc = () => isC(t)
    ? Math.max(1, t.impact - t.res) + Math.max(0, Math.min(3, num("rThreat",0)))
    : Math.max(0, Math.max(1, num("rDept",3) - t.res) + Math.floor(Math.max(0, num("rMom",0))/2) - Math.max(0, num("rComp",0)));
  openDlg(isC(t) ? "Record trigger: "+t.name : "Record success: "+t.name,
    (isC(t) ? field("rThreat","Threat spent to worsen it (0 to 3)",0,0,3)
            : field("rDept","Department rating used (or the ship's, if it assisted)",3,0,5) + field("rMom","Momentum spent on additional progress (2 per extra box)",0,0,12,2) + field("rComp","Complications used to reduce Impact",0,0,5)) +
    '<p id="rOut" class="out"></p><p class="sub">Impact = rating, less Resistance '+t.res+' (never below 1)'+(isC(t)?', plus Threat.':', plus 1 per 2 Momentum, less 1 per complication.')+'</p>',
    "Fill boxes", () => advance(t, calc()),
    () => { const n = calc(); $("#rOut").textContent = "Fills " + n + (n === 1 ? " box" : " boxes") + ". Track goes from " + t.done + " to " + Math.min(t.size, t.done + n) + " of " + t.size + "."; });
}
$("#addTrack").onclick = () => editTrack(null);
$("#tracks").addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]"); if(!b) return;
  const t = tracks.find(x => x.id === b.closest(".trk").dataset.t); if(!t) return;
  const a = b.dataset.a;
  if(a === "record") recordOn(t);
  else if(a === "plus") advance(t, 1);
  else if(a === "minus"){ t.done = Math.max(0, t.done - 1); t.alert = null; saveTracks(); renderTracks(); }
  else if(a === "edit") editTrack(t);
  else if(a === "dismiss"){ t.alert = null; saveTracks(); renderTracks(); }
  else if(a === "fx") openDetail(isC(t) ? "extended-consequences" : "gm-extended-tasks");
  else if(a === "remove"){
    if(b.dataset.sure){ tracks = tracks.filter(x => x !== t); saveTracks(); renderTracks(); }
    else { b.dataset.sure = "1"; b.textContent = "Tap again to remove"; }
  }
});
