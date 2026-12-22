import test from "node:test";
import assert from "node:assert/strict";
import {modules} from "../content/topics.js";
import {questionBank,forTopic,byId} from "../content/question-bank.js";
import {LearningStore} from "../app/storage.js";
import {resolveLearning} from "../app/learning-controller.js";
import {practiceLibrary,practiceModule,practiceSuggestions,practiceResults,questionView} from "../app/learning-views.js";

const storeWith=(quizAttempts=[],implementationAttempts=[])=>({state:{quizAttempts,implementationAttempts}});

test("Practice homepage groups all four modules without dumping all questions",()=>{
  const html=practiceLibrary(storeWith());
  for(const m of modules) assert.ok(html.includes(m.title));
  assert.equal((html.match(/practice-module-card/g)||[]).length,4);
  assert.ok(!html.includes('id="practice-results"'));
  assert.ok(!html.includes('practice-question-row'));
});

test("Practice module routes accept only topics belonging to that module",()=>{
  assert.deepEqual(resolveLearning(["practice","module","loops"]),{kind:"practiceModule",module:"loops",topic:null});
  assert.deepEqual(resolveLearning(["practice","module","loops","range"]),{kind:"practiceModule",module:"loops",topic:"range"});
  assert.equal(resolveLearning(["practice","module","loops","str-index"]),null);
});

test("module and topic question libraries remain correctly scoped",()=>{
  const html=practiceModule("loops",null,storeWith());
  assert.ok(html.includes("Common Loop Bugs"));
  assert.ok(!html.includes("String Indexing and Slicing"));
  assert.ok(!html.includes('id="practice-results"'));
  assert.ok(!html.includes('practice-question-row'));
  const topicHtml=practiceModule("loops","range",storeWith());
  assert.ok(topicHtml.includes("Questions for this topic"));
  assert.ok(topicHtml.includes('id="practice-results"'));
  assert.ok(!topicHtml.includes("Common Loop Bugs"));
});

test("Find suggestions are global on the Practice home and scoped inside modules/topics",()=>{
  const emptyGlobal=practiceSuggestions(storeWith(),"all",null,"");
  assert.equal(emptyGlobal,"");
  const moduleSuggestions=practiceSuggestions(storeWith(),"all",null,"Loops");
  assert.ok(moduleSuggestions.includes("Python Loops"));
  const globalSuggestions=practiceSuggestions(storeWith(),"all",null,"String Indexing");
  assert.ok(globalSuggestions.includes("String Indexing and Slicing"));
  const loopSuggestions=practiceSuggestions(storeWith(),"loops",null,"string");
  assert.ok(!loopSuggestions.includes("String Indexing and Slicing"));
  const topicSuggestions=practiceSuggestions(storeWith(),"loops","range","loop");
  assert.ok(!topicSuggestions.includes("Common Loop Bugs"));
  const coreSuggestions=practiceSuggestions(storeWith(),"fundamentals",null,"print");
  assert.ok(coreSuggestions.includes("Printing and Displaying Output"));
  assert.ok(!coreSuggestions.includes("Nested Loops"));
});

test("question statuses are visible, filterable and independent per question",()=>{
  const q=byId("PY-LOOP-001"), other=byId("PY-LOOP-002");
  const empty=storeWith();
  assert.ok(practiceResults(empty,{moduleId:"loops",topic:"range",status:"unattempted"}).includes("Unattempted"));
  const attempted=storeWith([{id:q.id,correct:false,context:"practice"}],[]);
  assert.ok(practiceResults(attempted,{moduleId:"loops",topic:"range",status:"attempted"}).includes(q.id));
  assert.ok(!practiceResults(attempted,{moduleId:"loops",topic:"range",status:"solved"}).includes(q.id));
  const solved=storeWith([{id:q.id,correct:true,context:"practice"}],[]);
  assert.ok(practiceResults(solved,{moduleId:"loops",topic:"range",status:"solved"}).includes(q.id));
  assert.ok(!practiceResults(solved,{moduleId:"loops",topic:"range",status:"solved"}).includes(other.id));
  assert.ok(questionView(q,"practice",0,1,solved).includes("practice-status solved"));
  assert.ok(questionView(q,"practice",0,1,solved).includes("#/practice/module/loops/range"));
});


test("Practice solved status survives reloading the existing progress store",()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),get length(){return data.size;},key:i=>[...data.keys()][i]};
  const first=new LearningStore(storage);
  first.attempt("quiz",{id:"PY-LOOP-001",topic:"range",correct:true,tags:["range-bounds"],context:"practice",detail:"1 3 5"});
  const reopened=new LearningStore(storage);
  const html=practiceResults(reopened,{moduleId:"loops",topic:"range",status:"solved"});
  assert.ok(html.includes("PY-LOOP-001"));
  assert.ok(html.includes("Solved"));
});
