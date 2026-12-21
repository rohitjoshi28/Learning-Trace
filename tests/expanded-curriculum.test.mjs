import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {modules,allTopics} from "../content/topics.js";
import {allLessons,lessonPath,moduleForLesson} from "../content/curriculum.js";
import {questionBank,forTopic,matches} from "../content/question-bank.js";
import {resolveLearning} from "../app/learning-controller.js";
import {LearningStore} from "../app/storage.js";
import {recordAnswer,recordSection} from "../app/progress.js";

test("ordered modules have complete, stable routes and distinct shared questions",()=>{
  assert.deepEqual(modules.map(m=>m.id),["fundamentals","loops","strings","lists"]);
  assert.equal(modules[0].topics.length,7);
  assert.equal(modules[1].topics.length,7);
  assert.equal(allLessons.length,allTopics.length);
  assert.equal(new Set(allTopics.map(t=>t.id)).size,allTopics.length);
  assert.equal(new Set(questionBank.map(q=>q.id)).size,questionBank.length);
  for(const l of allLessons) {
    const m=moduleForLesson(l.id), qs=forTopic(l.id);
    assert.ok(l.intro && l.steps.length>=2 && l.task.cases.length && qs.some(q=>q.type==="program"));
    assert.equal(lessonPath(l.id),"#/learn/"+m.id+"/"+l.id);
    assert.equal(resolveLearning(["learn",m.id,l.id,"teach",String(l.steps.length-1)]).lesson.id,l.id);
    assert.equal(resolveLearning(["learn",m.id]).kind,"module");
    assert.equal(resolveLearning(["learn",m.id==="loops"?"lists":"loops",l.id,"teach"]),null);
    for(const q of qs) {
      assert.equal(q.module,"python-"+m.id);
      assert.ok(q.prompt && q.explanation && q.tags.length && q.evaluation);
      if(q.type!=="program") assert.ok(matches(q,q.answer));
    }
  }
});
test("new examples and coding cases execute correctly in Python",()=>{
  const loops=new Set(modules[1].topics.map(t=>t.id));
  const lessons=allLessons.filter(l=>!loops.has(l.id));
  const questions=questionBank.filter(q=>!loops.has(q.topic));
  const script=[
    "import json,sys",
    "sys.path.insert(0,'engine')",
    "from trace import run_trace,evaluate_request",
    "data=json.load(sys.stdin); errors=[]",
    "for l in data['lessons']:",
    " for s in l['steps']:",
    "  r=run_trace(s['code'],s.get('input','')); actual=' '.join(r['final']['output'].split())",
    "  if r['status']!='completed' or actual!=s['answer']: errors.append([l['id'],s['title'],actual,s['answer'],r.get('error')])",
    "for q in data['questions']:",
    " if q['type']=='program':",
    "  r=json.loads(evaluate_request(json.dumps({'code':q['reference'],'cases':q['cases']})))",
    "  if not r['correct']: errors.append([q['id'],r])",
    " elif q['code']:",
    "  r=run_trace(q['code']); actual=' '.join(r['final']['output'].split())",
    "  if r['status']!='completed' or actual!=q['answer']: errors.append([q['id'],actual,q['answer']])",
    "print(json.dumps(errors))"
  ].join("\n");
  const r=spawnSync("python3",["-B","-c",script],{input:JSON.stringify({lessons,questions}),encoding:"utf8"});
  assert.equal(r.status,0,r.stderr);
  assert.deepEqual(JSON.parse(r.stdout),[]);
});
test("new topics share explicit progress without changing older records",()=>{
  const store=new LearningStore();
  for(const l of allLessons) {
    const q=forTopic(l.id)[0];
    recordAnswer(store,q,false,"quiz");
    assert.ok(!store.state.completedTopics.includes(l.id));
    for(const stage of ["teach","implementation","quiz","revision"]) recordSection(store,l.id,stage);
    recordSection(store,l.id,"revision");
  }
  assert.equal(store.state.completedTopics.length,allLessons.length);
});
