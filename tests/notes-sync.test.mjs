import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {modules} from "../content/topics.js";
import {allLessons} from "../content/curriculum.js";
const {NoteGuides}=JSON.parse(fs.readFileSync(new URL("../content/legacy-notes.json",import.meta.url)));
test("Notes cover every Learn topic and Teach step, in order",()=>{
 for(const m of modules){
  const topics=NoteGuides[m.id].topics;
  assert.deepEqual(topics.map(t=>[t.id,t.title]),m.topics.map(t=>[t.id,t.title]));
  for(const t of topics) assert.deepEqual(t.sections.map(s=>s.title),allLessons.find(l=>l.id===t.id).steps.map(s=>s.title.trim()),t.id);
 }
});
