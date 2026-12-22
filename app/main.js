import {browserStore} from "./storage.js";
import {TraceClient} from "../engine/client.js";
import {sections, stages, examples} from "../content/learning.js";
import * as views from "./views.js";
import {allTopics as lessons,lessonRoute} from "../content/topics.js";
import {escapeHTML as esc, icon, downloadJSON} from "./ui.js";
import {topicIcon} from "./curriculum-icons.js";

const root = document.querySelector("#app"), dialog = document.querySelector("#dialog");
const store = browserStore();
let cleanup = null, route = "", active = "home", editing = null, returnFocus = null;
let runtimeState = "idle";
let renderVersion = 0;
import {reconcile,resume} from "./progress.js";
let notesRequest;
window.LEGACY_NOTES = {NotesData:{CATEGORIES:[],NOTES:[]},NoteGuides:{}};
window.RECORDED_EXAMPLE = {output:""};
function loadNotes() {
  if (!notesRequest) {
    // When index.html is opened directly (file://), standalone/data.js supplies the data instead of fetch().
    notesRequest = (window.LT_STANDALONE ? Promise.resolve(window.LT_STANDALONE.notes) :
      fetch(new URL("../content/legacy-notes.json",import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error("Could not load the Notes library.");
        return response.json();
      })).then(data => { window.LEGACY_NOTES=data; })
      .catch(error => { notesRequest=null; throw error; });
  }
  return notesRequest;
}
const client = new TraceClient({
  local: new URLSearchParams(location.search).has("local"),
  onState: state => {
    runtimeState = state;
    const badge=document.querySelector("[data-work-status]");
    if(badge && (state==="loading" || state==="running")) badge.textContent=state==="loading"?"Loading Python":"Running Python";
    if(badge && (state==="ready" || state==="idle") && badge.textContent==="Loading Python") badge.textContent="Ready to run";
  }
});
function dialogContent(title, body) {
  if (!dialog.open) returnFocus = document.activeElement;
  dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + esc(title) +
    '</h2><button class="icon-btn" data-action="close-dialog" aria-label="Close dialog">' + icon("close") + '</button></div>' + body;
  if (!dialog.open) dialog.showModal();
  const focus = dialog.querySelector("[autofocus]") || dialog.querySelector("input, textarea, button");
  focus?.focus();
}
// The module picker also closes on a backdrop click. Other dialogs keep their behaviour.
dialog.addEventListener("click", e => {
  if (e.target !== dialog || !dialog.querySelector("[data-module-picker]")) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
dialog.addEventListener("close", () => { returnFocus?.focus(); returnFocus = null; editing = null; });
function menu() {
  dialogContent("Navigation", '<nav class="drawer-nav" aria-label="Mobile navigation">' + views.navLinks(active) + '</nav>');
  dialog.classList.add("drawer");
}
function search() {
  dialog.classList.remove("drawer");
  dialogContent("Search Learning Trace", '<label for="search-input">Search sections, lessons and notes</label>' +
    '<input id="search-input" autofocus type="search" placeholder="Try loops or notes"><div id="search-results"></div>');
  showSearch("");
  loadNotes().then(() => {
    if(dialog.open && dialog.querySelector("#search-input")) showSearch(dialog.querySelector("#search-input").value);
  }).catch(() => {});
}
function showSearch(value) {
  const items = [
    ...sections.map(s => ({title:s.title, route:s.id, type:"Section"})),
    ...lessons.map(l=>({title:l.title,route:lessonRoute(l.id)+"/teach",type:"Lesson",topic:l.id})),
    ...store.notes(window.LEGACY_NOTES).notes.map(n => ({title:n.title, route:"notes/" + n.id, type:"Note"}))
  ];
  const q=value.trim().toLowerCase(), found=items.filter(i=>(i.title+" "+i.type).toLowerCase().includes(q));
  dialog.querySelector("#search-results").innerHTML = found.length ? found.map(i =>
    '<a class="search-result" href="#/' + esc(i.route) + '"><strong class="icon-link">' + (i.topic?topicIcon(i.topic,20):"") + esc(i.title) + '</strong><small>' + esc(i.type) + '</small></a>').join("") :
    '<p class="muted">No matches. Try a topic or section name.</p>';
}
function settings() {
  dialog.classList.remove("drawer");
  const p=store.state.preferences;
  dialogContent("Settings", '<div class="dialog-fields"><label class="check-label"><input type="checkbox" id="pref-collapse" ' +
    (p.collapsed?"checked":"") + '> Keep desktop sidebar collapsed</label><label for="pref-speed">Playback speed</label>' +
    '<select id="pref-speed"><option value="1200">Slow</option><option value="800">Normal</option><option value="400">Fast</option></select>' +
    '<p class="muted">Learning history and note edits are stored in this browser when storage is available.</p>' +
    '<button class="btn secondary" data-action="restore-backup">Restore a backup</button>' +
    '<button class="btn secondary" data-action="reset-learning">Clear learning history</button></div>');
  dialog.querySelector("#pref-speed").value=String(p.speed);
}
function noteEditor(note = null) {
  dialog.classList.remove("drawer");
  editing = note ? JSON.parse(JSON.stringify(note)) : null;
  const n=note || {title:"",categorySlug:"loops",summary:"",concept:"",syntax:"",code:"",output:"",
    rules:[],points:[],mistakes:[],guide:{}};
  const field=(label,name,value,rows=3) => '<label for="edit-' + name + '">' + esc(label) + '</label><textarea id="edit-' + name +
    '" name="' + name + '" rows="' + rows + '">' + esc(value) + '</textarea>';
  const guide=n.guide || {}, examplesList=(guide.basics||[]).concat(guide.examples||[]);
  dialogContent(note?"Edit note":"New note", '<form id="note-form" class="dialog-fields">' +
    '<label for="edit-title">Title</label><input id="edit-title" name="title" value="' + esc(n.title) + '" required autofocus>' +
    '<label for="edit-category">Category</label><select id="edit-category" name="categorySlug">' +
    ["fundamentals","loops","strings","lists"].map(c=>'<option value="' + c + '" ' + (c===n.categorySlug?"selected":"") + '>' + c[0].toUpperCase()+c.slice(1) + '</option>').join("") + '</select>' +
    field("Summary","summary",n.summary) + field("Concept explanation","concept",n.concept,5) +
    field("Syntax reference","syntax",n.syntax) + field("Example code","code",n.code) + field("Expected output","output",n.output) +
    field("Rules, one per line","rules",(n.rules||[]).join("\n")) + field("Key points, one per line","points",(n.points||[]).join("\n")) +
    field("Common mistakes, one per line","mistakes",(n.mistakes||[]).join("\n")) +
    '<details><summary>Additional guide content</summary>' +
    ["fundamentals","syntax","principle","variations","edge"].map(k=>field(k,k,guide[k]||"")).join("") +
    field("Revision points, one per line","revision",(guide.revision||[]).join("\n")) +
    examplesList.map((e,i)=>'<fieldset><legend>Example ' + (i+1) + '</legend>' +
      ["title","use","code","output"].map(k=>field(k,"ex-"+i+"-"+k,e[k]||"")).join("") +
      field("Steps, one per line","ex-"+i+"-steps",(e.steps||[]).join("\n")) + '</fieldset>').join("") + '</details>' +
    '<button class="btn primary" type="submit">Save note</button><p class="form-error" role="alert"></p></form>');
}
function saveNote(form) {
  const data=new FormData(form), lines=k=>String(data.get(k)||"").split("\n").map(s=>s.trim()).filter(Boolean);
  const n=editing || {id:"note-" + Date.now() + "-" + Math.random().toString(36).slice(2,7),guide:{}};
  for (const k of ["title","categorySlug","summary","concept","syntax","code","output"]) n[k]=String(data.get(k)||"");
  for (const k of ["rules","points","mistakes"]) n[k]=lines(k);
  n.guide=n.guide||{};
  for (const k of ["fundamentals","syntax","principle","variations","edge"]) n.guide[k]=String(data.get(k)||"");
  n.guide.revision=lines("revision");
  let i=0;
  for (const group of ["basics","examples"]) for (const e of n.guide[group]||[]) {
    for (const k of ["title","use","code","output"]) e[k]=String(data.get("ex-"+i+"-"+k)||"");
    e.steps=lines("ex-"+i+"-steps"); i++;
  }
  store.saveNote(n); dialog.close();
  const next="notes/"+n.id;
  if (route===next) render(); else location.hash="/"+next;
}
// reason "sync" = another tab saved. Redraw without saving, or the two tabs redraw each other forever.
async function render(reason) {
  const synced = reason === "sync";
  const version=++renderVersion;
  cleanup?.(); cleanup=null;
  if (client.pending) client.stop("Navigation stopped the current run.");
  route=location.hash.replace(/^#\/?/,"") || "home";
  if (route==="main") { document.querySelector("#main")?.focus(); return; }
  const parts=route.split("/");
  active=sections.some(s=>s.id===parts[0])?parts[0]:"home";
  if (active!==parts[0]) { location.hash="/home"; return; }
  let learning=null, learningModule=null, workspaceModule=null;
  try {
    if(active==="learn" || active==="practice") {
      learningModule=await import("./learning-controller.js");
      if(version!==renderVersion) return;
      learning=learningModule.resolveLearning(parts);
    }
    if(active==="playground") {
      workspaceModule=await import("./workspace.js");
      if(version!==renderVersion) return;
    }
    if(active==="notes") {
      await loadNotes();
      if(version!==renderVersion) return;
    }
  } catch(error) {
    if(version!==renderVersion) return;
    root.innerHTML='<main class="boot"><h1>Could not load this section</h1><p>'+esc(error.message)+'</p><button class="btn secondary" onclick="location.reload()">Retry</button></main>';
    return;
  }
  if((active==="learn" || active==="practice") && !learning) { location.hash="/"+active; return; }
  if(learning?.redirect) { location.hash="/"+learning.redirect; return; }
  if(learning?.kind==="lesson" && !synced) store.position(route);
  root.innerHTML=views.shell(active,store);
  document.body.classList.toggle("collapsed",Boolean(store.state.preferences.collapsed));
  const main=root.querySelector("#main");
  main.dataset.route=route;
  if (active==="home") main.innerHTML=views.home(store);
  if (learning) cleanup=learningModule.mountLearning(main,learning,{store,client,render});
  if (active==="notes") {
    const note=store.notes(window.LEGACY_NOTES).notes.find(n=>n.id===parts[1]);
    main.innerHTML=parts[1] ? (note?views.noteView(note):'<h1>Note not found</h1><a href="#/notes">Browse notes</a>') : views.notesIndex(store);
  }
  if (active==="playground") {
    main.innerHTML=views.playground();
    cleanup=workspaceModule.mountWorkspace(main.querySelector("#workspace"),{key:"playground",code:examples.for,client,store,title:"Playground"});
  }
  const title=active==="notes" && parts[1] ? store.notes(window.LEGACY_NOTES).notes.find(n=>n.id===parts[1])?.title :
    learning?.kind==="lesson" ? learning.lesson.title+" · "+(stages.find(s=>s.id===learning.stage)?.title||"") : sections.find(s=>s.id===active).title;
  if (!synced) store.visit(route,title || "Note");
  document.title=(title||"Workspace")+" · Learning Trace";
  if (!store.persistent) {
    const warning=document.createElement("p"); warning.className="notice"; warning.textContent="Browser storage is unavailable. Changes will last for this visit only.";
    main.prepend(warning);
  }
  if (!synced) window.scrollTo(0,0);
}
reconcile(store);
// Another tab saved progress: take it in, so this tab does not overwrite it.
window.addEventListener("storage",()=>{ store.reload(); if(["","#/","#/home","#/learn"].includes(location.hash) || /^#\/practice(\/module\/|$)/.test(location.hash)) render("sync"); });
document.querySelector(".skip-link").addEventListener("click", e => {
  e.preventDefault(); document.querySelector("#main")?.focus();
});
document.addEventListener("click", e => {
  const link=e.target.closest("a[href^='#/']");
  if (link && dialog.open) dialog.close();
  const b=e.target.closest("[data-action]"); if (!b) return;
  const a=b.dataset.action;
  if (a==="menu") menu();
  if (a==="search") search();
  if (a==="settings") settings();
  if (a==="close-dialog") dialog.close();
  if (a==="choose-module") { dialog.classList.remove("drawer"); dialogContent("What would you like to learn?", views.modulePicker(resume(store.state))); }
  if (a==="collapse") { store.preferences({collapsed:!store.state.preferences.collapsed}); document.body.classList.toggle("collapsed"); }
  if (a==="new-note") noteEditor();
  if (a==="edit-note") noteEditor(store.notes(window.LEGACY_NOTES).notes.find(n=>n.id===route.split("/")[1]));
  if (a==="export-notes") downloadJSON(store.exportNotes(window.LEGACY_NOTES),"learning-trace-notes.json");
  if (a==="restore-backup") {
    const backups=store.backups();
    dialogContent("Restore a backup", backups.length ?
      '<form id="restore-form" class="dialog-fields"><label for="backup-key">Backup</label><select id="backup-key">' +
      backups.map(k=>'<option value="'+esc(k)+'">'+esc(new Date(Number(k.split(":")[2])).toLocaleString())+'</option>').join("") +
      '</select><p>Restoring saves a backup of the current state first.</p><button class="btn primary">Restore</button><p class="form-error" role="alert"></p></form>' :
      '<p>No backups have been created in this browser.</p>');
  }
  if (a==="reset-learning" && window.confirm("Clear learning progress, attempts and mistakes? Your notes will be kept.")) {
    store.resetLearning(); dialog.close(); render();
  }
});
document.addEventListener("input",e=>{ if(e.target.id==="search-input") showSearch(e.target.value); });
document.addEventListener("change",async e=>{
  if(e.target.id==="pref-collapse") { store.preferences({collapsed:e.target.checked}); document.body.classList.toggle("collapsed",e.target.checked); }
  if(e.target.id==="pref-speed") store.preferences({speed:Number(e.target.value)});
  if(e.target.id==="example") { example=e.target.value; render(); }
  if(e.target.id==="import-notes" && e.target.files[0]) {
    try {
      const count=store.importNotes(JSON.parse(await e.target.files[0].text()));
      dialog.classList.remove("drawer"); dialogContent("Notes imported",'<p>Imported '+count+' notes. A backup of the previous state was saved in browser storage.</p>'); render();
    } catch(error) { dialogContent("Import failed",'<p class="form-error">'+esc(error.message)+'</p>'); }
    e.target.value="";
  }
});
document.addEventListener("submit",e=>{
  const form=e.target;
  if(form.id==="restore-form") {
    e.preventDefault();
    try { store.restoreBackup(form.querySelector("select").value); dialog.close(); render(); }
    catch(error) { form.querySelector(".form-error").textContent=error.message; }
  }
  if(form.id==="note-form") {
    e.preventDefault();
    try { saveNote(form); } catch(error) { form.querySelector(".form-error").textContent=error.message; }
  }

});
window.addEventListener("hashchange",render);
// Render immediately. The small recorded example is decorative and can arrive later.
render();
(window.LT_STANDALONE ? Promise.resolve(window.LT_STANDALONE.recorded) :
  fetch(new URL("../content/recorded-example.json",import.meta.url))
  .then(response => { if(!response.ok) throw new Error("Recorded example unavailable."); return response.json(); }))
  .then(data => {
    window.RECORDED_EXAMPLE=data;
    const output=document.querySelector("[data-recorded-output]");
    if(output) output.textContent=data.output;
  }).catch(() => {});
