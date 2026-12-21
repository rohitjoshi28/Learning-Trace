import {allLessons as lessons,lessonById,moduleForLesson,lessonPath} from "../content/curriculum.js";
import {modules,moduleById} from "../content/topics.js";
import {forTopic,byId} from "../content/question-bank.js";
import {sectionKey,conceptSummary,assessmentIds} from "./progress.js";
import {escapeHTML as esc,icon} from "./ui.js";
import {moduleCardIcon,moduleGlyph,headingIcon,topicIcon,subtopicIcon} from "./curriculum-icons.js";
import {highlight} from "./editor.js";
import {stages} from "../content/learning.js";
import {teachingNotes} from "../content/teaching-notes.js";

const base=lessonPath;
const noteSlug=id=>["loops","strings","lists"].includes(moduleForLesson(id)?.id)?moduleForLesson(id).id:null;
const noteLink=id=>noteSlug(id)?'<p class="related-note"><a href="#/notes/note-'+noteSlug(id)+'">Related '+esc(noteSlug(id))+' notes →</a></p>':"";
const codeBlock=code=>'<pre class="code-sample">'+String(code||"").split("\n").map(highlight).join("\n")+'</pre>';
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
      return '<a class="module-row" href="#/learn/'+m.id+'">'+moduleCardIcon(m.id,String(i+1).padStart(2,"0"))+'<span><strong>'+esc(m.title)+'</strong><small>'+esc(m.description)+'</small><small>'+status+' · '+done+' of '+m.topics.length+' topics completed</small></span>'+icon("arrow")+'</a>';
    }).join("")+'</div>';
}
export function moduleView(id,store) {
  const m=moduleById(id), index=modules.indexOf(m);
  const prerequisite=index?'<p class="related-note">Suggested preparation · <a href="#/learn/'+modules[index-1].id+'">'+esc(modules[index-1].title)+' →</a></p>':"";
  return '<div class="lesson-breadcrumb"><a href="#/learn">Learn</a> / <strong class="crumb-icon">'+moduleGlyph(m.id)+headingIcon(m.id)+esc(m.title)+'</strong></div>'+
    heading("MODULE "+String(index+1).padStart(2,"0"),m.title,m.description,"",headingIcon(m.id))+prerequisite+
    (m.id==="loops"?'<p class="related-note">Loop examples use simple lists to group values. The Lists module explains their operations in detail.</p>':"")+
    '<div class="lesson-list">'+m.topics.map((t,i)=>{
      const l=lessonById(t.id), done=store.state.completedTopics.includes(t.id);
      return '<a class="module-row" href="'+base(t.id)+'/teach"><span class="topic-lead">'+topicIcon(t.id)+'<b class="topic-num">'+String(i+1).padStart(2,"0")+'</b></span><span><strong>'+esc(l.title)+'</strong><small>'+esc(l.intro)+'</small><small>4 sections · '+(done?"Completed":"Available")+'</small></span>'+icon("arrow")+'</a>';
    }).join("")+'</div>';
}
export function header(id,stage,store) {
  const l=lessonById(id), m=moduleForLesson(id), index=m.topics.findIndex(t=>t.id===id);
  return '<div class="lesson-breadcrumb"><a href="#/learn">Learn</a> / <a class="crumb-icon" href="#/learn/'+m.id+'">'+moduleGlyph(m.id)+headingIcon(m.id)+esc(m.title)+'</a></div>'+
    heading(m.title.toUpperCase()+" · "+String(index+1).padStart(2,"0"),l.title,l.intro,topicIcon(id))+noteLink(id)+
    '<nav class="stage-nav" aria-label="Learning sections">'+stages.map((s,i)=>'<a href="'+base(id)+'/'+s.id+'" '+(s.id===stage?'aria-current="page"':"")+'><span>'+(store.state.completed.includes(sectionKey(id,s.id))?"✓":String(i+1).padStart(2,"0"))+'</span>'+esc(s.title)+'</a>').join("")+'</nav>';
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
    (index<l.steps.length-1?'<a class="btn primary" href="'+path+(index+1)+'">Next step →</a>':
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
  const root=context==="practice"?"#/practice":base(q.topic)+"/"+context;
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
  return '<div class="activity-intro"><span class="eyebrow">'+esc(q.difficulty)+' · '+esc(q.id)+' · '+esc(q.type)+'</span>'+
    '<h2>'+(context==="practice"?"Practice question":"Question "+(index+1)+" of "+total)+'</h2><p>'+esc(q.prompt)+'</p>'+code+'</div>'+
    '<div class="question-feedback" role="status" data-bank-feedback>'+ (last?'<strong>'+(last.correct?"Correct":"Incorrect")+'</strong><p>'+esc(q.explanation)+'</p>':"")+'</div>'+
    (last?'<button class="btn secondary" data-action="retry-question">Try again</button>':"")+
    '<div data-question-body '+(last?"hidden":"")+'>'+body+'</div>'+
    '<details class="question-hint"><summary>Show a hint</summary><p>'+esc(q.hints[0])+'</p></details>'+
    '<div class="lesson-footer">'+(context==="practice"?'<a class="btn secondary" href="#/practice">Practice library</a>':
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
  const topics=lessons.map(l=>'<option value="'+l.id+'">'+esc(l.title)+'</option>').join("");
  return heading("PRACTICE","Practice library","Filter the shared question bank and work at your own pace.")+
    '<div class="practice-filters"><label>Search<input id="practice-search" type="search" placeholder="Question or concept"></label>'+
    '<label>Topic<select id="practice-topic"><option value="">All topics</option>'+topics+'</select></label>'+
    '<label>Difficulty<select id="practice-difficulty"><option value="">All levels</option>'+["Easy","Medium","Hard","Advanced"].map(v=>'<option>'+v+'</option>').join("")+'</select></label>'+
    '<label>Type<select id="practice-type"><option value="">All types</option>'+["value","output","choice","program","fix-bug","complete","modify","write"].map(v=>'<option>'+v+'</option>').join("")+'</select></label>'+
    '<label>Status<select id="practice-status"><option value="">All</option><option value="unattempted">Unattempted</option><option value="attempted">Attempted</option><option value="solved">Solved</option></select></label></div><div id="practice-results"></div>';
}
export function practiceResults(store,filters={}) {
  const all=lessons.flatMap(l=>forTopic(l.id));
  const attempts=[...store.state.quizAttempts,...store.state.implementationAttempts];
  const found=all.filter(q=>{
    const a=attempts.filter(a=>a.id===q.id), solved=a.some(a=>a.correct);
    return (!filters.topic||q.topic===filters.topic)&&(!filters.difficulty||q.difficulty===filters.difficulty)&&
      (!filters.type||q.type===filters.type||q.exerciseStyle===filters.type)&&(!filters.search||[q.id,q.prompt,q.primary,q.topic].join(" ").toLowerCase().includes(filters.search.toLowerCase()))&&
      (!filters.status||(filters.status==="unattempted"?!a.length:filters.status==="attempted"?a.length>0:solved));
  });
  return '<p class="muted">'+found.length+' questions</p><div class="lesson-list">'+found.map(q=>{
    const a=attempts.filter(a=>a.id===q.id);
    return '<a class="module-row" href="#/practice/'+q.id+'">'+topicIcon(q.topic)+'<span><strong>'+esc(q.id+' · '+q.prompt)+'</strong><small>'+esc(lessonById(q.topic).title+' · '+q.difficulty+' · '+q.type+' · '+(a.some(a=>a.correct)?"Solved":a.length?"Attempted":"Unattempted"))+'</small></span>'+icon("arrow")+'</a>';
  }).join("")+'</div>';
}

