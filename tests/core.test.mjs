import test from "node:test";
import assert from "node:assert/strict";
import {indentation,highlight} from "../app/editor.js";
import {LearningStore} from "../app/storage.js";
import {questionBank as questions,matches as answerMatches} from "../content/question-bank.js";

test("editor indentation and escaping",()=>{
  assert.equal(indentation("for i in range(3):",18,18,"Enter").value,"for i in range(3):\n    ");
  assert.equal(indentation("    x",4,4,"Backspace").value,"x");
  assert.match(highlight('print("<x>") # comment'),/&lt;x&gt;/);
  assert.match(highlight("for i in range(2):"),/tok-keyword/);
});
test("quiz answers preserve required values",()=>{
  assert.equal(answerMatches(questions[0],"1 3 5"),true);
  assert.equal(answerMatches(questions[0],"1 5 3"),false);
  assert.equal(answerMatches(questions[1]," 0 "),true);
  assert.equal(answerMatches(questions[1],""),false);
});
test("progress is explicit and duplicate completion is ignored",()=>{
  const data=new Map(), storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
  const store=new LearningStore(storage);store.visit("learn/loops/teach","Teach");
  assert.equal(store.state.completed.length,0);
  store.complete("range-preview");store.complete("range-preview");
  assert.deepEqual(new LearningStore(storage).state.completed,["range-preview"]);
});

