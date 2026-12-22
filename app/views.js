import {sections} from "../content/learning.js";
import {escapeHTML as esc, icon, navigationIcon, brand, button} from "./ui.js";
import {highlight} from "./editor.js";
import {moduleCardIcon,moduleCardGlyph,topicIcon,subtopicIcon} from "./curriculum-icons.js";
import {allTopics as lessons,modules,moduleById,lessonRoute} from "../content/topics.js";
const topicOf = route => { const id=String(route).split("/")[2]; return lessons.some(l=>l.id===id)?id:null; };
import {totals,resume} from "./progress.js";
const codeMarkup = code => String(code || "").split("\n").map(highlight).join("\n");

export function navLinks(active, collapsed = false) {
  return sections.map(s => '<a href="#/' + s.id + '" class="nav-link ' + (active===s.id?"active":"") +
    '" ' + (active===s.id?'aria-current="page"':"") + ' title="' + s.title + '">' + navigationIcon(s.icon) +
    '<span>' + s.title + '</span></a>').join("");
}
export function shell(active, store) {
  const title=sections.find(s => s.id===active)?.title || "Home";
  return '<aside class="sidebar"><a class="brand" href="#/home">' + brand + '<span>Learning Trace<small>PYTHON STUDIO</small></span></a>' +
    '<div class="nav-label">WORKSPACE</div><nav aria-label="Main navigation">' + navLinks(active) + '</nav>' +
    '<div class="side-bottom"><button class="side-toggle" data-action="collapse" aria-label="Toggle sidebar">' + icon("panel") + '<span>Collapse sidebar</span></button></div></aside>' +
    '<div class="main-shell"><header class="topbar"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Open navigation">' + icon("menu") + '</button>' +
    '<a class="mobile-brand" href="#/home" aria-label="Learning Trace home">' + brand + '</a>' +
    '<div class="breadcrumb">Workspace <span>/</span> <strong>' + title + '</strong></div><div class="top-actions">' +
    '<button class="top-button" data-action="search" aria-label="Search">' + icon("search",18) + '<span>Search</span></button>' +
    '<button class="top-button" data-action="settings" aria-label="Settings">' + icon("settings",18) + '<span>Settings</span></button></div></header>' +
    '<main id="main" tabindex="-1"></main></div>';
}
const heading = (kicker,title,description) => '<div class="page-heading"><div class="eyebrow">' + esc(kicker) +
  '</div><h1>' + esc(title) + '</h1><p>' + esc(description) + '</p></div>';
export function home(store) {
  const s=store.state;
  const recentNotes=s.recent.filter(r=>r.route.startsWith("notes/"));
  const recentTopics=s.recent.filter(r=>r.route.startsWith("learn/"));
  const next=lessons.find(l=>!s.completedTopics.includes(l.id)) || lessons[0], position=s.position && s.position.startsWith("learn/")?s.position:lessonRoute(next.id)+"/teach";
  const back=resume(s), all=totals(s,lessons);
  const current=moduleById((back?.topic||next).module), count=current.topics.filter(t=>s.completedTopics.includes(t.id)).length;
  return '<div class="home-hero"><div class="hero-copy"><div class="eyebrow"><i class="square"></i> LEARNING TRACE</div>' +
    '<h1>Understand code by<br><em>seeing how it works.</em></h1><p>Predict a program, follow its execution and practise with real Python.</p>' +
    (s.position?'<button type="button" class="btn primary" data-action="choose-module" aria-haspopup="dialog">'+icon("arrow",18)+'Continue Learning</button>':
      '<a class="btn primary" href="#/'+esc(position)+'">'+icon("arrow",18)+'Start Learning</a>')+'</div>' +
    '<div class="hero-illustration" aria-label="Example code and execution flow"><div class="illustration-title"><span class="dot"></span> Python · range()</div>' +
    '<pre><span class="tok-keyword">for</span> i <span class="tok-keyword">in</span> <span class="tok-builtin">range</span>(1, 5):\n    <span class="tok-builtin">print</span>(i)</pre>' +
    '<div class="recorded">Recorded output · Pyodide 0.27.7<pre data-recorded-output>'+esc(window.RECORDED_EXAMPLE.output)+'</pre></div></div></div>' +
    '<section class="course-progress" aria-label="Course progress">' +
    '<div class="progress-overview"><div class="progress-overview-copy"><span class="eyebrow">YOUR LEARNING JOURNEY</span>' +
    '<h2>Course progress</h2><p>'+all.done+' of '+all.total+' topics completed</p></div>' +
    '<div class="progress-total"><strong>'+all.percent+'%</strong><span>completed</span></div></div>' +
    '<div class="progress-track progress-track-large" role="progressbar" aria-label="Overall course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+all.percent+'"><span style="width:'+all.percent+'%"></span></div>' +
    '<div class="module-progress-grid">' +
    modules.map(m=>{const t=totals(s,m.topics);return '<a class="module-progress-card" href="#/learn/'+esc(m.id)+'">' +
      '<div class="module-progress-top">'+moduleCardIcon(m.id)+'<span class="module-progress-percent">'+t.percent+'%</span></div>' +
      '<strong>'+esc(m.title)+'</strong><span class="module-progress-count">'+t.done+' of '+t.total+' topics completed</span>' +
      '<div class="progress-track" role="progressbar" aria-label="'+esc(m.title)+' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+t.percent+'"><span style="width:'+t.percent+'%"></span></div></a>';}).join("") +
    '</div></section>' +
    '<div class="home-sections"><section><div class="section-title"><span class="eyebrow">LEARNING PATH</span><h2>Current module</h2></div>' +
    '<a class="module-row" href="#/learn/'+current.id+'">'+moduleCardIcon(current.id)+'<span><strong>'+esc(current.title)+'</strong><small>'+count+' of '+current.topics.length+' topics completed</small></span>'+icon("arrow")+'</a>' +
    '<div class="suggestion"><span class="eyebrow">SUGGESTED NEXT</span><p class="icon-link">'+topicIcon((back?.topic||next).id,20)+esc((back?.topic||next).title)+'</p><a href="#/'+esc(back?.route||lessonRoute(next.id)+"/teach")+'">Open activity →</a></div></section>' +
    '<section><div class="section-title"><span class="eyebrow">YOUR WORKSPACE</span><h2>Recent activity</h2></div>' +
    (recentTopics.length?recentTopics.slice(0,4).map(r=>'<a class="recent-row" href="#/'+esc(r.route)+'">'+(topicOf(r.route)?topicIcon(topicOf(r.route),20):icon("book",18))+esc(r.title)+'</a>').join(""):'<p class="empty-copy">Your visited learning activities will appear here.</p>') +
    '<h3 class="subheading">Recent notes</h3>'+(recentNotes.length?recentNotes.slice(0,4).map(n=>'<a class="recent-row" href="#/'+esc(n.route)+'">'+icon("note",18)+esc(n.title)+'</a>').join(""):'<p class="empty-copy">Open a note to keep it close at hand.</p>')+
    '<a class="text-link" href="#/notes">Browse notes →</a></section></div>';
}
// Body of the Home "Continue Learning" dialog. Links reuse the existing module routes.
export const modulePicker = (back) => (back?'<p><a class="btn primary" href="#/'+esc(back.route)+'">Resume '+esc(back.topic.title)+' →</a></p>':'')+'<p class="muted" data-module-picker>Choose a Python module to continue your learning.</p><div class="lesson-list">' +
  modules.map(m=>'<a class="module-row" href="#/learn/'+m.id+'">'+moduleCardIcon(m.id)+'<span><strong>'+esc(m.title)+'</strong></span>'+icon("arrow")+'</a>').join("")+'</div>';
export function notesIndex(store) {
  const {categories,notes}=store.notes(window.LEGACY_NOTES);
  return heading("REFERENCE LIBRARY","Notes","Read, edit and export your Python notes.") +
    '<div class="notes-actions">' + button("New note","new-note","primary") + button("Export notes","export-notes") +
    '<label class="btn secondary file-label">Import notes<input type="file" id="import-notes" accept="application/json,.json"></label></div>' +
    categories.map(c => '<section class="note-group"><h2 class="crumb-icon">' + moduleCardGlyph(c.slug,18) + esc(c.name) + '</h2>' +
      notes.filter(n=>n.categorySlug===c.slug).map(n=>'<a class="module-row" href="#/notes/' + esc(n.id) + '">' + moduleCardIcon(n.categorySlug) +
      '<span><strong>' + esc(n.title) + '</strong><small>' + esc(n.summary) + '</small></span>' + icon("arrow") + '</a>').join("") + '</section>').join("");
}
function exampleBlock(e) {
  return '<section class="note-example"><h3>' + esc(e.title || "Example") + '</h3><p>' + esc(e.use || "") + '</p><pre class="code-sample">' +
    codeMarkup(e.code) + '</pre><h4>Expected output</h4><pre class="output">' + esc(e.output) + '</pre>' +
    (e.steps?.length ? '<ol>' + e.steps.map(s=>'<li>' + esc(s) + '</li>').join("") + '</ol>' : "") + '</section>';
}
// Notes are short by default: one collapsible block per topic, one example per subtopic.
function topicBlock(t, list, number) {
  const code = c => '<pre class="code-sample">' + codeMarkup(c) + '</pre>';
  const sub = (s,i) => {
    const e=s.examples[0];
    return '<section class="note-sub"><h3>' + subtopicIcon(t.id,i) + '<span>' + number + '.' + (i+1) + ' ' + esc(s.title) + '</span></h3>' +
      s.text.map(p => '<p>' + esc(p) + '</p>').join("") +
      (e ? (e.input ? '<p>Typed input: ' + esc(e.input) + '</p>' : "") + code(e.code) + '<pre class="output">' + esc(e.output) + '</pre>' : "") + '</section>';
  };
  return '<details class="note-topic"><summary><h2>' + topicIcon(t.id,20) + '<span>' + number + '. ' + esc(t.title) + '</span></h2></summary>' +
    '<p>' + esc(t.intro) + '</p>' + code(t.syntax.join("\n\n")) + t.sections.map(sub).join("") +
    '<h4>Remember</h4>' + list([...t.rules,...t.points]) +
    (t.mistakes.length ? '<h4>Avoid</h4>' + t.mistakes.map(m => '<p>' + esc(m.why) + '</p>' + code("# Wrong\n" + m.wrong + "\n\n# Right\n" + m.right)).join("") : "") +
    '</details>';
}
export function noteView(note) {
  const guide=note.guide || {};
  const list = items => '<ul>' + (items||[]).map(i=>'<li>' + esc(i) + '</li>').join("") + '</ul>';
  const topics=guide.topics||[];
  return '<div class="lesson-breadcrumb"><a href="#/notes">Notes</a> / <span class="crumb-icon">' + moduleCardGlyph(note.categorySlug) + esc(note.categorySlug) + '</span></div>' +
    heading("PYTHON NOTES",note.title,note.summary) + button("Edit note","edit-note","secondary") +
    '<article class="note-reader"><h2>Quick revision</h2><pre class="code-sample">' + codeMarkup(note.syntax) + '</pre>' + list(note.points) +
    '<details class="note-topic"><summary><h2>Overview, example and common mistakes</h2></summary><p>' + esc(note.concept) + '</p>' +
    exampleBlock({title:"Example",code:note.code,output:note.output}) +
    '<h4>Rules</h4>' + list(note.rules) + '<h4>Common mistakes</h4>' + list(note.mistakes) +
    (guide.variations?'<h4>Variations</h4><p>' + esc(guide.variations) + '</p>':"") +
    (guide.edge?'<h4>Edge cases</h4><p>' + esc(guide.edge) + '</p>':"") + '</details>' +
    (topics.length ? '<p class="note-hint">Open a topic to read it.</p>' + topics.map((t,i)=>topicBlock(t,list,i+1)).join("") : "") + '</article>';
}
export function playground() {
  return heading("EXPERIMENT","Python Playground","Write and run Python with your own input, then inspect the recorded trace.") + '<div id="workspace"></div>';
}

