import {allLessons as lessons} from "../content/curriculum.js";
import {lessonRoute} from "../content/topics.js";
import {forTopic,questionBank} from "../content/question-bank.js";

export const sectionKey=(topic,stage)=>topic+":"+stage;
export function recordSection(store,topic,stage) {
  store.complete(sectionKey(topic,stage));
  if (["teach","implementation","quiz","revision"].every(s=>store.state.completed.includes(sectionKey(topic,s))))
    store.completeTopic(topic);
}
export function topicStats(state,topic) {
  const ids=new Set(forTopic(topic).map(q=>q.id));
  const attempts=[...state.quizAttempts,...state.implementationAttempts].filter(a=>ids.has(a.id));
  const solved=new Set(attempts.filter(a=>a.correct).map(a=>a.id));
  return {attempts,solved};
}
export function recordAnswer(store,q,correct,context,detail="") {
  store.attempt(q.type==="program"?"implementation":"quiz",{id:q.id,topic:q.topic,correct,tags:q.tags,context,detail});
  if(context==="quiz" && forTopic(q.topic).every(x=>
    [...store.state.quizAttempts,...store.state.implementationAttempts].some(a=>a.id===x.id && a.context==="quiz" && a.correct)))
    recordSection(store,q.topic,"quiz");
  if(context==="revision" && assessmentIds(q.topic).every(id=>
    [...store.state.quizAttempts,...store.state.implementationAttempts].some(a=>a.id===id && a.context==="revision")))
    recordSection(store,q.topic,"revision");
}
export function assessmentIds(topic) { return forTopic(topic).map(q=>q.id); }
export function conceptSummary(state,topic) {
  const {attempts}=topicStats(state,topic), counts=new Map();
  for(const a of attempts) {
    const q=questionBank.find(q=>q.id===a.id);
    if(!q) continue;
    const c=counts.get(q.primary)||{tag:q.primary,correct:0,incorrect:0};
    c[a.correct?"correct":"incorrect"]++; counts.set(q.primary,c);
  }
  return [...counts.values()];
}
export const STAGES=["teach","implementation","quiz","revision"];
const records=s=>[...s.quizAttempts,...s.implementationAttempts];
// Rebuild completion from saved answers, so earlier work is never left uncounted.
export function reconcile(store) {
  const s=store.state, before=s.completed.length+s.completedTopics.length;
  const add=(list,v)=>{ if(!list.includes(v)) list.push(v); };
  for(const l of lessons) {
    const qs=forTopic(l.id), has=(q,c,right)=>records(s).some(a=>a.id===q.id && a.context===c && (!right||a.correct));
    if(qs.length && qs.every(q=>has(q,"quiz",true))) add(s.completed,sectionKey(l.id,"quiz"));
    if(qs.length && qs.every(q=>has(q,"revision"))) add(s.completed,sectionKey(l.id,"revision"));
    if(qs.some(q=>q.type==="program" && has(q,"implementation",true))) add(s.completed,sectionKey(l.id,"implementation"));
    if(STAGES.every(x=>s.completed.includes(sectionKey(l.id,x)))) add(s.completedTopics,l.id);
  }
  if(s.completed.length+s.completedTopics.length!==before) store.save();
}
export function stageStatus(s,topic,stage) {
  if(s.completed.includes(sectionKey(topic,stage))) return "Completed";
  const started=stage==="teach" ? s.teachSteps?.[topic]?.length : records(s).some(a=>a.topic===topic && a.context===stage);
  return started || s.position?.includes("/"+topic+"/"+stage) ? "In progress" : "Not started";
}
export function topicStatus(s,topic) {
  const done=STAGES.filter(x=>s.completed.includes(sectionKey(topic,x))).length;
  const label=s.completedTopics.includes(topic) ? "Completed" : STAGES.some(x=>stageStatus(s,topic,x)!=="Not started") ? "In progress" : "Not started";
  return {done,label};
}
export function totals(s,topics) {
  const done=topics.filter(t=>s.completedTopics.includes(t.id)).length;
  return {done,total:topics.length,percent:topics.length?Math.floor(done*100/topics.length):0};
}
export function resume(s) {
  const [,module,topic,stage]=String(s.position||"").split("/");
  let at=lessons.findIndex(l=>l.id===topic);
  const open=t=>!s.completedTopics.includes(t.id), done=(t,x)=>s.completed.includes(sectionKey(t,x));
  if(at>=0 && open(lessons[at]) && STAGES.includes(stage) && !done(topic,stage)) return {topic:lessons[at],route:s.position};
  at=Math.max(at,0);
  const l=[...lessons.slice(at),...lessons.slice(0,at)].find(open);
  if(!l) return null;
  return {topic:l,route:lessonRoute(l.id)+"/"+STAGES.find(x=>!done(l.id,x))};
}
export function nextTopic(state) { return lessons.find(l=>!state.completedTopics.includes(l.id)) || lessons[0]; }

