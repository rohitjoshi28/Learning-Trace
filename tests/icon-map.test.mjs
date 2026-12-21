import test from "node:test";
import assert from "node:assert/strict";
import {modules} from "../content/topics.js";
import {allLessons} from "../content/curriculum.js";
import {moduleIcons,topicIcons,subtopicIcons,fallbackIcons,iconNameFor,subtopicKey} from "../content/icon-map.js";
import {lucidePaths,pythonMarkPath} from "../app/lucide-paths.js";

test("every module, topic and subtopic has an icon", () => {
  for (const m of modules) {
    assert.ok(moduleIcons[m.id], "module "+m.id);
    for (const t of m.topics) {
      assert.ok(topicIcons[t.id], "topic "+t.id);
      allLessons.find(l=>l.id===t.id).steps.forEach((_,i)=>assert.ok(subtopicIcons[subtopicKey(t.id,i)], "subtopic "+t.id+":"+i));
    }
  }
});
test("map has no entries for curriculum that does not exist", () => {
  const topicIds=new Set(modules.flatMap(m=>m.topics.map(t=>t.id)));
  const stepKeys=new Set(allLessons.flatMap(l=>l.steps.map((_,i)=>subtopicKey(l.id,i))));
  assert.deepEqual(Object.keys(moduleIcons).filter(k=>!modules.some(m=>m.id===k)),[]);
  assert.deepEqual(Object.keys(topicIcons).filter(k=>!topicIds.has(k)),[]);
  assert.deepEqual(Object.keys(subtopicIcons).filter(k=>!stepKeys.has(k)),[]);
});
test("every icon name resolves to real artwork", () => {
  for (const n of [...Object.values(topicIcons),...Object.values(subtopicIcons),...Object.values(fallbackIcons)].filter(n=>n!=="python"))
    assert.ok(lucidePaths[n], "missing Lucide path: "+n);
  assert.ok(pythonMarkPath.length>100);
});
test("topics within a module do not share an icon, and fallbacks work", () => {
  for (const m of modules) { const names=m.topics.map(t=>topicIcons[t.id]); assert.equal(new Set(names).size,names.length,m.id); }
  assert.equal(iconNameFor("topic","does-not-exist"),fallbackIcons.topic);
  assert.equal(iconNameFor("subtopic","nope:9"),fallbackIcons.subtopic);
});
