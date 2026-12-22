import {allLessons as lessons,lessonById,moduleForLesson,lessonPath} from "../content/curriculum.js";
import {modules,moduleById} from "../content/topics.js";
import {forTopic,byId} from "../content/question-bank.js";
import {sectionKey,conceptSummary,assessmentIds,stageStatus,topicStatus,totals} from "./progress.js";
import {escapeHTML as esc,icon} from "./ui.js";
import {moduleCardIcon,moduleGlyph,headingIcon,topicIcon,subtopicIcon} from "./curriculum-icons.js";
import {highlight} from "./editor.js";
import {stages} from "../content/learning.js";
import {teachingNotes} from "../content/teaching-notes.js";

const base=lessonPath;
const noteSlug=id=>["loops","strings","lists"].includes(moduleForLesson(id)?.id)?moduleForLesson(id).id:null;
const noteLink=id=>noteSlug(id)?'<p class="related-note"><a href="#/notes/note-'+noteSlug(id)+'">Related '+esc(noteSlug(id))+' notes →</a></p>':"";
const codeBlock=code=>'<pre class="code-sample">'+String(code||"").split("\n").map(highlight).join("\n")+'</pre>';
function practiceQuestionStatus(store,q) {
  const attempts=[...store.state.quizAttempts,...store.state.implementationAttempts].filter(a=>a.id===q.id);
  return attempts.some(a=>a.correct)?"Solved":attempts.length?"Attempted":"Unattempted";
}
const heading=(label,title,desc,lead="",mark="")=>'<div class="page-heading"><div class="eyebrow">'+esc(label)+'</div><h1'+(lead?' class="topic-title"':"")+'>'+(lead?lead+'<span>'+esc(title)+'</span>':mark+esc(title))+'</h1><p>'+esc(desc)+'</p></div>';
export function library(store) {
  const next=lessons.find(l=>!store.state.completedTopics.includes(l.id));
  return heading("LEARNING LIBRARY","Python curriculum","Follow the modules in order or explore any available topic.")+
    (next?'<p class="related-note">Recommended next · <a class="icon-link" href="'+base(next.id)+'/teach">'+topicIcon(next.id,20)+esc(next.title)+' →</a></p>':"")+
    '<div class="lesson-list">'+modules.map((m,i)=>{
      const done=m.topics.filter(t=>store.state.completedTopics.includes(t.id)).length;
      const started=m.topics.some(t=>store.state.completed.some(k=>k.startsWith(t.id+":")) ||
        [...store.state.quizAttempts,...store.state.implementationAttempts].some(a=>a.topic===t.id));
      const status=done===m.topics.length?"Completed":done||started?"In progress":"Available";
      return '<a class="module-row" href="#/learn/'+m.id+'">'+moduleCardIcon(m.id,String(i+1).padStart(2,"0"))+'<span><strong>'+esc(m.title)+'</strong><small>'+esc(m.description)+'</small><small>'+status+' · '+done+' of '+m.topics.length+' topics completed · '+totals(store.state,m.topics).percent+'%</small>'+bar(totals(store.state,m.topics))+'</span>'+icon("arrow")+'</a>';
    }).join("")+'</div>';
}
const bar=t=>'<progress class="course-bar" max="100" value="'+t.percent+'"></progress>';
export function moduleView(id,store) {
  const m=moduleById(id), index=modules.indexOf(m);
  const prerequisite=index?'<p class="related-note">Suggested preparation · <a href="#/learn/'+modules[index-1].id+'">'+esc(modules[index-1].title)+' →</a></p>':"";
  return '<div class="lesson-breadcrumb"><a href="#/learn">Learn</a> / <strong class="crumb-icon">'+moduleGlyph(m.id)+headingIcon(m.id)+esc(m.title)+'</strong></div>'+
    heading("MODULE "+String(index+1).padStart(2,"0"),m.title,m.description,"",headingIcon(m.id))+prerequisite+
    '<p>'+totals(store.state,m.topics).percent+'% complete · '+totals(store.state,m.topics).done+' of '+m.topics.length+' topics</p>'+bar(totals(store.state,m.topics))+
    (m.id==="loops"?'<p class="related-note">Loop examples use simple lists to group values. The Lists module explains their operations in detail.</p>':"")+
    '<div class="lesson-list">'+m.topics.map((t,i)=>{
      const l=lessonById(t.id), done=store.state.completedTopics.includes(t.id);
      return '<a class="module-row" href="'+base(t.id)+'/teach"><span class="topic-lead">'+topicIcon(t.id)+'<b class="topic-num">'+String(i+1).padStart(2,"0")+'</b></span><span><strong>'+esc(l.title)+'</strong><small>'+esc(l.intro)+'</small><small>'+topicStatus(store.state,t.id).label+' · '+topicStatus(store.state,t.id).done+' of 4 sections'+'</small></span>'+icon("arrow")+'</a>';
    }).join("")+'</div>';
}
export function header(id,stage,store) {
  const l=lessonById(id), m=moduleForLesson(id), index=m.topics.findIndex(t=>t.id===id);
  return '<div class="lesson-breadcrumb"><a href="#/learn">Learn</a> / <a class="crumb-icon" href="#/learn/'+m.id+'">'+moduleGlyph(m.id)+headingIcon(m.id)+esc(m.title)+'</a></div>'+
    heading(m.title.toUpperCase()+" · "+String(index+1).padStart(2,"0"),l.title,l.intro,topicIcon(id))+noteLink(id)+
    '<nav class="stage-nav" aria-label="Learning sections">'+stages.map((s,i)=>'<a href="'+base(id)+'/'+s.id+'" '+(s.id===stage?'aria-current="page"':"")+'><span>'+(store.state.completed.includes(sectionKey(id,s.id))?"✓":String(i+1).padStart(2,"0"))+'</span>'+esc(s.title)+' <small>· '+stageStatus(store.state,id,s.id)+'</small></a>').join("")+'</nav>';
}
export function teaching(id,index,store) {
  const l=lessonById(id), step=l.steps[index], path=base(id)+"/teach/";
  const notes=teachingNotes[id] || l.guide;
  return '<div class="activity-intro"><span class="eyebrow">TEACH · STEP '+(index+1)+' OF '+l.steps.length+'</span><h2 class="sub-title">'+subtopicIcon(id,index,18)+esc(step.title.trim())+'</h2><p>'+esc(step.text)+'</p></div>'+
    '<nav class="step-links" aria-label="Teaching steps">'+l.steps.map((s,i)=>'<a class="btn '+(i===index?"primary":"secondary")+'" href="'+path+i+'" '+(i===index?'aria-current="step"':"")+'>'+subtopicIcon(id,i)+'<span>'+(i+1)+'. '+esc(s.title.trim())+'</span></a>').join("")+'</nav>'+
    '<section class="teaching-example"><h3>Python example</h3><p>Run the example and step through the trace to see the current line, variable values and output.</p>'+
    '<div id="workspace"></div><div class="insight"><strong>What happens</strong><p>'+esc(step.explanation)+'</p></div></section>'+
    '<section class="teaching-reference"><h3>When to use it</h3><p>'+esc(notes.use)+'</p>'+
    '<h3>Rules to remember</h3><ul>'+notes.rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul>'+
    '<h3>Common mistake</h3><p>'+esc(notes.mistake)+'</p><h3>Concept summary</h3><p>'+esc(l.intro)+'</p></section><div class="lesson-footer">'+
    (index>0?'<a class="btn secondary" href="'+path+(index-1)+'">Previous step</a>':"")+
    (index<l.steps.length-1?'<a class="btn primary" data-step-done href="'+path+(index+1)+'">Next step →</a>':
      '<button class="btn primary" data-action="complete-teach" data-topic="'+id+'">'+
      (store.state.completed.includes(sectionKey(id,"teach"))?"Teach completed":"Finish Teach")+'</button>'+
      '<a class="btn secondary" href="'+base(id)+'/implementation">Implementation →</a>')+'</div>';
}
export function implementation(id) {
  const l=lessonById(id), t=l.task;
  return '<div class="activity-intro"><span class="eyebrow">EXPLORATORY CODING</span><h2>'+esc(t.title)+'</h2><p>'+esc(t.problem)+'</p>'+
    '<details><summary>Show a hint</summary><p>'+esc(t.hint)+'</p></details><h3>Example behaviour</h3>'+
    '<p>Input</p>'+codeBlock(t.cases[0].input)+'<p>Output</p><pre class="output">'+esc(t.cases[0].expected)+'</pre></div><div id="workspace"></div>'+
    '<section class="teaching-reference"><h2>Experiment with predictions</h2><p>Choose a teaching example, predict its result, then verify it with Python.</p>'+
    '<label for="implementation-example">Example</label><select id="implementation-example">'+l.steps.map((s,i)=>'<option value="'+i+'">'+esc(s.title.trim())+'</option>').join("")+'</select>'+
    '<div id="implementation-prediction">'+predictionExample(l.steps[0])+'</div></section>';
}
export function predictionExample(step) {
  return codeBlock(step.code)+'<form id="implementation-predict" class="quiz-item"><label for="implementation-answer">'+esc(step.prediction)+
    '</label><input id="implementation-answer" required autocomplete="off"><button class="btn secondary">Verify prediction</button>'+
    '<p role="status" data-predict-feedback></p></form>';
}
export function questionView(q,context,index,total,store) {
  const last=[...store.state.quizAttempts,...store.state.implementationAttempts].filter(a=>a.id===q.id && a.context===context).at(-1);
  const practiceModule=context==="practice"?moduleForLesson(q.topic):null;
  const practiceTopic=context==="practice"?lessonById(q.topic):null;
  const practiceBackHref=practiceModule&&practiceTopic?"#/practice/module/"+practiceModule.id+"/"+practiceTopic.id:"#/practice";
  const practiceBackLabel=practiceTopic?"← Back to "+practiceTopic.title:"Practice library";
  const root=context==="practice"?practiceBackHref:base(q.topic)+"/"+context;
  const next=index+1<total?root+"/"+(context==="revision"?index+2:index+1):null;
  const code=q.code?codeBlock(q.code):"";
  const body=q.type==="program"?
    '<p>'+esc(q.exerciseStyle?("Activity: "+q.exerciseStyle+". "):"")+'Edit and run the program below. Submit checks its output on the supplied cases.</p>'+
    '<h3>Example case</h3>'+q.visibleCases.map(c=>'<pre class="code-sample">Input: '+esc(c.input)+'\nOutput: '+esc(c.expected||"(empty)")+'</pre>').join("")+
    '<div id="workspace"></div>':
    '<form class="quiz-item" data-bank-question="'+q.id+'" data-context="'+context+'" data-index="'+index+'">'+
    (q.type==="choice"?'<fieldset><legend>Choose one answer</legend>'+q.options.map(o=>'<label class="answer-option"><input type="radio" name="answer" value="'+o.id+'" required> '+esc(o.text)+'</label>').join("")+'</fieldset>':
      '<label for="bank-answer">'+(q.type==="value"?"Integer answer":"Printed values separated by spaces")+'</label><input id="bank-answer" name="answer" required autocomplete="off">')+
    '<button class="btn primary">Submit answer</button></form>';
  const practiceStatus=context==="practice"?practiceQuestionStatus(store,q):null;
  return '<div class="activity-intro"><span class="eyebrow">'+esc(q.difficulty)+' · '+esc(q.id)+' · '+esc(q.type)+'</span>'+
    '<h2>'+(context==="practice"?"Practice question":"Question "+(index+1)+" of "+total)+'</h2>'+(practiceStatus?'<span class="practice-status '+practiceStatus.toLowerCase()+'">'+practiceStatus+'</span>':'')+'<p>'+esc(q.prompt)+'</p>'+code+'</div>'+
    '<div class="question-feedback" role="status" data-bank-feedback>'+ (last?'<strong>'+(last.correct?"Correct":"Incorrect")+'</strong><p>'+esc(q.explanation)+'</p>':"")+'</div>'+
    (last?'<button class="btn secondary" data-action="retry-question">Try again</button>':"")+
    '<div data-question-body '+(last?"hidden":"")+'>'+body+'</div>'+
    '<details class="question-hint"><summary>Show a hint</summary><p>'+esc(q.hints[0])+'</p></details>'+
    '<div class="lesson-footer">'+(context==="practice"?'<a class="btn secondary" href="'+practiceBackHref+'">'+esc(practiceBackLabel)+'</a>':
      (index>0?'<a class="btn secondary" href="'+root+'/'+(context==="revision"?index:index-1)+'">Previous</a>':"")+
      (next?'<a class="btn secondary" data-next-question href="'+next+'" '+(last?"":"hidden")+'>Next question →</a>':
      '<a class="btn secondary" href="'+base(q.topic)+'/revision'+(context==="revision"?"/"+(total+1):"")+'">'+(context==="revision"?"View evaluation →":"Final revision →")+'</a>'))+'</div>';
}
export function revisionIntro(id,store) {
  const l=lessonById(id), summary=conceptSummary(store.state,id);
  const weak=summary.filter(c=>c.incorrect>=2 && c.incorrect>c.correct);
  return '<div class="activity-intro"><span class="eyebrow">FINAL REVISION</span><h2>Review '+esc(l.title)+'</h2><p>'+esc(l.intro)+'</p></div>'+
    '<div class="review-grid"><section><h3>Revision notes</h3>'+l.steps.map((s,i)=>'<h4 class="sub-title">'+subtopicIcon(id,i)+esc(s.title.trim())+'</h4><p>'+esc(s.text)+'</p>').join("")+'</section>'+
    '<section><h3>Your practice evidence</h3>'+(summary.length?'<p>'+summary.reduce((n,c)=>n+c.correct+c.incorrect,0)+' recorded responses.</p>':'<p>No assessment attempts recorded yet.</p>')+
    (weak.length?'<p>Repeated incorrect responses suggest revisiting:</p><ul>'+weak.map(c=>{
      const related=lessons.find(t=>t.tags.includes(c.tag));
      return '<li>'+esc(c.tag)+(related?' · <a class="icon-link" href="'+base(related.id)+'/teach">'+topicIcon(related.id,20)+'Review '+esc(related.title)+'</a>':"")+'</li>';
    }).join("")+'</ul>':'<p>No repeated pattern of mistakes is established yet.</p>')+
    noteLink(id)+'</section></div>';
}
export function assessmentSummary(id,store) {
  const ids=assessmentIds(id), records=[...store.state.quizAttempts,...store.state.implementationAttempts].filter(a=>a.context==="revision" && ids.includes(a.id));
  const latest=ids.map(id=>records.filter(a=>a.id===id).at(-1)).filter(Boolean);
  const correct=latest.filter(a=>a.correct).length;
  return '<section class="review-grid"><section><h3>Final evaluation</h3><p>'+latest.length+' of '+ids.length+' questions attempted · '+correct+' correct · '+(latest.length-correct)+' incorrect</p>'+
    '<p>Demonstrated concepts: '+esc([...new Set(latest.filter(a=>a.correct).flatMap(a=>byId(a.id)?.tags||[]))].join(", ")||"None yet")+'</p>'+
    '<p>Further practice: '+esc([...new Set(latest.filter(a=>!a.correct).flatMap(a=>byId(a.id)?.tags||[]))].join(", ")||"No incorrect responses in this assessment")+'</p>'+
    '<a href="#/practice">Browse practice →</a></section></section>';
}
export function practiceLibrary(store) {
  return heading("PRACTICE","Practice library","Choose a Python module to explore its topics and questions.")+
    '<section class="practice-question-library"><div class="section-title"><div class="eyebrow">FIND</div><h2>Find a module, topic or question</h2><p class="muted">Search across all four modules, or choose a module below to browse its topics.</p></div>'+
    '<div class="practice-filters practice-filters-search" data-practice-scope="all" data-practice-topic="">'+
    '<label class="practice-search-field">Find<input id="practice-search" type="search" list="practice-search-options" placeholder="Find a module, topic or question" autocomplete="off"><datalist id="practice-search-options"></datalist></label></div>'+
    '<div id="practice-suggestions" class="practice-suggestions" hidden></div></section>'+
    '<div class="practice-module-grid">'+modules.map((m,i)=>{
      const qs=m.topics.flatMap(t=>forTopic(t.id));
      const attempts=[...store.state.quizAttempts,...store.state.implementationAttempts];
      const solved=new Set(attempts.filter(a=>a.correct).map(a=>a.id));
      const solvedCount=qs.filter(q=>solved.has(q.id)).length;
      return '<a class="practice-module-card" href="#/practice/module/'+m.id+'">'+
        moduleCardIcon(m.id,String(i+1).padStart(2,"0"))+'<span class="practice-module-copy"><strong>'+esc(m.title)+'</strong><small>'+esc(m.description)+'</small><span class="practice-module-meta">'+m.topics.length+' topics · '+qs.length+' questions · '+solvedCount+' solved</span></span>'+icon("arrow")+'</a>';
    }).join('')+'</div>';
}
const questionStatus=practiceQuestionStatus;
export function practiceModule(moduleId,topicId,store) {
  const m=moduleById(moduleId), selected=topicId?lessonById(topicId):null;
  const backLink=selected?'<a class="practice-back-link" href="#/practice/module/'+m.id+'">← All '+esc(m.title)+' topics</a>':
    '<a class="practice-back-link" href="#/practice">← All Practice modules</a>';
  const topicSection=selected?'':
    '<section class="practice-topic-section"><div class="section-title"><div class="eyebrow">TOPICS</div><h2>Choose a topic</h2></div><div class="practice-topic-grid">'+m.topics.map(t=>{
      const l=lessonById(t.id), qs=forTopic(t.id), solved=qs.filter(q=>questionStatus(store,q)==="Solved").length;
      return '<a class="practice-topic-card" href="#/practice/module/'+m.id+'/'+t.id+'"><span class="practice-topic-icon">'+topicIcon(t.id,22)+'</span><span class="practice-topic-copy"><strong>'+esc(l.title)+'</strong><small>'+qs.length+' questions · '+solved+' solved</small></span>'+icon("arrow")+'</a>';
    }).join('')+'</div></section>';
  const topicHeading=selected?'<div class="practice-selected-topic"><span class="practice-topic-icon">'+topicIcon(topicId,24)+'</span><span><span class="eyebrow">SELECTED TOPIC</span><h2>'+esc(selected.title)+'</h2><p>'+esc(selected.intro)+'</p></span></div>':'';
  const breadcrumb='<div class="lesson-breadcrumb"><a href="#/practice">Practice</a> / '+
    (selected?'<a class="crumb-icon" href="#/practice/module/'+m.id+'">'+headingIcon(m.id)+esc(m.title)+'</a> / <strong>'+esc(selected.title)+'</strong>':
      '<strong class="crumb-icon">'+headingIcon(m.id)+esc(m.title)+'</strong>')+'</div>';
  const librarySection=selected?
    '<section class="practice-question-library"><div class="section-title"><div class="eyebrow">QUESTION LIBRARY</div><h2>Questions for this topic</h2><p class="muted">Search within '+esc(selected.title)+'. Suggestions stay within this topic.</p></div>'+
    '<div class="practice-filters" data-practice-scope="'+m.id+'" data-practice-topic="'+selected.id+'">'+
    '<label class="practice-search-field">Find<input id="practice-search" type="search" list="practice-search-options" placeholder="Find a question in '+esc(selected.title)+'" autocomplete="off"><datalist id="practice-search-options"></datalist></label>'+
    '<label>Difficulty<select id="practice-difficulty"><option value="">All levels</option>'+["Easy","Medium","Hard","Advanced"].map(v=>'<option>'+v+'</option>').join("")+'</select></label>'+
    '<label>Type<select id="practice-type"><option value="">All types</option>'+["value","output","choice","program","fix-bug","complete","modify","write"].map(v=>'<option>'+v+'</option>').join("")+'</select></label>'+
    '<label>Status<select id="practice-status"><option value="">All statuses</option><option value="unattempted">Unattempted</option><option value="attempted">Attempted</option><option value="solved">Solved</option></select></label><button type="button" class="btn secondary" data-practice-reset>Reset filters</button></div>'+
    '<div id="practice-suggestions" class="practice-suggestions" hidden></div><div id="practice-results"></div></section>':
    '<section class="practice-question-library"><div class="section-title"><div class="eyebrow">FIND IN MODULE</div><h2>Find a topic or question</h2><p class="muted">Search within '+esc(m.title)+'. Suggestions stay within this module.</p></div>'+
    '<div class="practice-filters practice-filters-search" data-practice-scope="'+m.id+'" data-practice-topic="">'+
    '<label class="practice-search-field">Find<input id="practice-search" type="search" list="practice-search-options" placeholder="Find a topic or question in '+esc(m.title)+'" autocomplete="off"><datalist id="practice-search-options"></datalist></label></div>'+
    '<div id="practice-suggestions" class="practice-suggestions" hidden></div></section>';
  return breadcrumb+heading("PRACTICE MODULE",m.title,m.description,"",headingIcon(m.id))+backLink+(selected?topicHeading+librarySection:librarySection+topicSection);
}
export function practiceSuggestions(store,moduleId,topicId,search="") {
  const query=search.trim().toLowerCase();
  if(!query) return "";
  const scopedModules=moduleId==="all"?modules:[moduleById(moduleId)].filter(Boolean);
  const moduleMatches=moduleId==="all"?modules.filter(m=>(m.title+" "+m.description+" "+m.id).toLowerCase().includes(query)):[];
  const topicMatches=topicId?[]:scopedModules.flatMap(m=>m.topics.filter(t=>{
    const l=lessonById(t.id); return (l.title+" "+t.id+" "+m.title).toLowerCase().includes(query);
  }).map(t=>({module:m,topic:t}))).slice(0,moduleId==="all"?5:undefined);
  const questionMatches=scopedModules.flatMap(m=>m.topics.flatMap(t=>forTopic(t.id))).filter(q=>{
    const l=lessonById(q.topic); return [q.id,q.prompt,q.primary,...(q.tags||[]),l.title].join(" ").toLowerCase().includes(query) && (!topicId||q.topic===topicId);
  }).slice(0,6);
  if(!moduleMatches.length&&!topicMatches.length&&!questionMatches.length) return '<p class="muted">No suggestions in this '+(topicId?'topic':moduleId==="all"?'question library':'module')+'. Try another search.</p>';
  return (moduleMatches.length?'<div class="practice-suggestion-group"><span class="eyebrow">MODULES</span>'+moduleMatches.map(m=>'<a href="#/practice/module/'+m.id+'">'+headingIcon(m.id)+'<span>'+esc(m.title)+'</span><small>'+m.topics.length+' topics</small>'+icon("arrow")+'</a>').join('')+'</div>':'')+
    (topicMatches.length?'<div class="practice-suggestion-group"><span class="eyebrow">TOPICS</span>'+topicMatches.map(x=>'<a href="#/practice/module/'+x.module.id+'/'+x.topic.id+'">'+topicIcon(x.topic.id,17)+'<span>'+esc(x.topic.title)+'</span><small>'+esc(x.module.title.replace("Python ",""))+'</small>'+icon("arrow")+'</a>').join('')+'</div>':'')+
    (questionMatches.length?'<div class="practice-suggestion-group"><span class="eyebrow">QUESTIONS</span>'+questionMatches.map(q=>'<a href="#/practice/'+q.id+'"><span class="practice-suggestion-id">'+esc(q.id)+'</span><span>'+esc(q.prompt)+'</span>'+icon("arrow")+'</a>').join('')+'</div>':'');
}
export function practiceResults(store,filters={}) {
  const selectedModule=filters.moduleId==="all"?null:moduleById(filters.moduleId);
  const scopeModules=selectedModule?[selectedModule]:modules;
  const scope=filters.topic?[lessonById(filters.topic)].filter(Boolean):scopeModules.flatMap(m=>m.topics);
  const all=scope.flatMap(t=>forTopic(t.id));
  const found=all.filter(q=>{
    const status=questionStatus(store,q);
    const title=lessonById(q.topic).title;
    return (!filters.difficulty||q.difficulty===filters.difficulty)&&
      (!filters.type||q.type===filters.type||q.exerciseStyle===filters.type)&&
      (!filters.search||[q.id,q.prompt,q.primary,...(q.tags||[]),q.topic,title].join(" ").toLowerCase().includes(filters.search.toLowerCase()))&&
      (!filters.status||(filters.status==="unattempted"?status==="Unattempted":filters.status==="attempted"?status==="Attempted":status==="Solved"));
  });
  return '<p class="muted practice-result-count">'+found.length+' '+(found.length===1?'question':'questions')+(filters.topic?' in this topic':selectedModule?' in '+esc(selectedModule.title):' across all modules')+'</p>'+
    (found.length?'<div class="lesson-list">'+found.map(q=>{
      const status=questionStatus(store,q),cls=status.toLowerCase();
      return '<a class="module-row practice-question-row" href="#/practice/'+q.id+'">'+topicIcon(q.topic)+'<span><strong>'+esc(q.id+' · '+q.prompt)+'</strong><small>'+esc(lessonById(q.topic).title+' · '+q.difficulty+' · '+q.type)+'</small></span><span class="practice-status '+cls+'">'+status+'</span>'+icon("arrow")+'</a>';
    }).join('')+'</div>':'<div class="practice-empty"><strong>No questions match these filters.</strong><p>Try changing your search or clearing one of the filters.</p></div>');
}
