import {allLessons as lessons} from "../content/curriculum.js";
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
export function nextTopic(state) { return lessons.find(l=>!state.completedTopics.includes(l.id)) || lessons[0]; }

