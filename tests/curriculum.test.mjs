import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {lessons} from "../content/loops.js";
import {questionBank,forTopic,matches} from "../content/question-bank.js";
import {LearningStore} from "../app/storage.js";
import {recordAnswer,recordSection,conceptSummary} from "../app/progress.js";
import {resolveLearning} from "../app/learning-controller.js";

test("seven ordered topics and stable shared question records",()=>{
  assert.equal(lessons.length,7);
  assert.equal(questionBank.filter(q=>q.module==="python-loops").length,35);
  assert.equal(new Set(questionBank.filter(q=>q.module==="python-loops").map(q=>q.id)).size,35);
  const tags=new Set(["range-bounds","loop-variable","accumulator-init","accumulator-update","iteration-count",
    "while-condition","loop-termination","break-continue","nested-order","off-by-one","indentation-scope"]);
  for(const l of lessons) {
    assert.equal(forTopic(l.id).length,5);
    for(const q of forTopic(l.id)) {
      assert.ok(tags.has(q.primary)); assert.ok(q.secondary.every(t=>tags.has(t)));
      assert.ok(q.reference && q.explanation && q.evaluation);
    }
  }
});
test("teaching predictions and program cases agree with real Python",()=>{
  const python = [
    "import json,sys",
    "sys.path.insert(0,'engine')",
    "from trace import run_trace,evaluate_request",
    "data=json.load(sys.stdin); errors=[]",
    "for lesson in data['lessons']:",
    " for step in lesson['steps']:",
    "  r=run_trace(step['code']); out=r['final']['output'].strip()",
    "  actual=str(len(out.splitlines())) if step['prediction'].startswith('How many') else ' '.join(out.split())",
    "  if r['status']!='completed' or actual!=step['answer']: errors.append([lesson['id'],step['title'],actual,step['answer']])",
    "for q in data['questions']:",
    " if q['type']=='program':",
    "  r=json.loads(evaluate_request(json.dumps({'code':q['reference'],'cases':q['cases']})))",
    "  if not r['correct']: errors.append([q['id'],r])",
    " elif q['code']:",
    "  r=run_trace(q['code']); out=' '.join(r['final']['output'].split())",
    "  if q['type']=='choice':",
    "   if r['status']!='completed': errors.append([q['id'],r['error']])",
    "  else:",
    "   if q['id'] in ('PY-LOOP-002','PY-LOOP-013'): out=str(sum(len(e['loopVisits']) for e in r['events']))",
    "   if q['id']=='PY-LOOP-005': out=r['final']['variables']['x']['display']",
    "   if q['id'] in ('PY-LOOP-021','PY-LOOP-022'): out=str(len(r['final']['output'].splitlines()))",
    "   if r['status']!='completed' or out!=q['answer']: errors.append([q['id'],out,q['answer']])",
    "print(json.dumps(errors))"
  ].join("\n");
  const r=spawnSync("python3",["-B","-c",python],{input:JSON.stringify({lessons,questions:questionBank.filter(q=>q.module==="python-loops")}),encoding:"utf8"});
  assert.equal(r.status,0,r.stderr); assert.deepEqual(JSON.parse(r.stdout),[]);
});
test("answers, routes and progress are separated by topic and context",()=>{
  const store=new LearningStore();
  const q=questionBank[0];
  assert.equal(matches(q," 1  3\n5 "),true);
  assert.equal(matches(q,"[1, 3, 5]"),false);
  assert.equal(matches(questionBank[1],"+0"),true);
  assert.equal(matches(questionBank[1],""),false);
  recordAnswer(store,q,false,"quiz"); recordAnswer(store,q,false,"quiz");
  assert.equal(conceptSummary(store.state,q.topic)[0].incorrect,2);
  assert.equal(store.state.completed.length,0);
  for(const stage of ["teach","implementation","quiz","revision"]) recordSection(store,q.topic,stage);
  recordSection(store,q.topic,"revision");
  assert.deepEqual(store.state.completedTopics,[q.topic]);
  assert.equal(resolveLearning(["learn","loops","nested","teach","2"]).index,2);
  assert.equal(resolveLearning(["learn","loops","nested","teach","99"]),null);
  assert.equal(resolveLearning(["learn","loops","nested","revision","5"]).index,5);
  assert.equal(resolveLearning(["practice","missing"]),null);
});

