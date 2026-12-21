import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {adaptLegacyNotes} from "../content/notes-adapter.mjs";
const snapshot=JSON.parse(fs.readFileSync(new URL("../content/legacy-notes.json",import.meta.url)));
test("legacy notes retain IDs, examples, output and links",()=>{
 const original=JSON.stringify(snapshot);
 const result=adaptLegacyNotes(snapshot.NotesData,snapshot.NoteGuides);
 assert.deepEqual(result.categories.map(c=>c.slug),["fundamentals","loops","strings","lists"]);
 assert.equal(result.notes.length,4);
 for(let i=0;i<result.notes.length;i++){
  const note=result.notes[i],old=snapshot.NotesData.NOTES[i];
  assert.equal(note.id,old.id);assert.equal(note.code,old.code);assert.equal(note.output,old.output);
  assert.deepEqual(note.lessonLinks,old.lessonLinks);
  assert.deepEqual(note.guide,snapshot.NoteGuides[old.categorySlug]);
 }
 assert.equal(JSON.stringify(snapshot),original);
});
test("invalid legacy input is reported",()=>assert.throws(()=>adaptLegacyNotes({}),TypeError));

