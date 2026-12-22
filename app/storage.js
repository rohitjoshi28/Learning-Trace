import {adaptLegacyNotes} from "../content/notes-adapter.mjs";

const KEY = "learning-trace:state:v1";
const BACKUP = "learning-trace:backup:";
const fresh = () => ({version: 1, position: null, recent: [], completed: [], completedTopics: [], quizAttempts: [],
  implementationAttempts: [], mistakes: [], teachPredictions: [], teachSteps: {}, drafts: {}, notes: {}, preferences: {collapsed: false, speed: 800}});
const clone = value => JSON.parse(JSON.stringify(value));
function validState(value) {
  return value && value.version === 1 && Array.isArray(value.recent) && Array.isArray(value.completed) &&
    Array.isArray(value.quizAttempts) && Array.isArray(value.implementationAttempts) &&
    Array.isArray(value.mistakes) && value.notes && typeof value.notes === "object" &&
    !Array.isArray(value.notes) && value.preferences && typeof value.preferences === "object";
}
export class LearningStore {
  constructor(storage = null) {
    this.storage = storage;
    this.persistent = Boolean(storage);
    this.state = fresh();
    try {
      const raw = storage?.getItem(KEY);
      if (raw) {
        let data;
        try { data = JSON.parse(raw); } catch { this.backup(raw); return; }
        if (validState(data)) this.state = {...fresh(), ...data, preferences: {...fresh().preferences, ...data.preferences}};
        else {
          this.backup(raw);
          // Keep every field that is still well formed.
          for (const [k,v] of Object.entries(fresh())) {
            const d=data?.[k];
            if (d && typeof d==="object" && Array.isArray(d)===Array.isArray(v)) this.state[k]=Array.isArray(v)?d:{...v,...d};
          }
          if (typeof data?.position==="string") this.state.position=data.position;
        }
      }
    } catch { this.persistent = false; this.blocked = true; }
  }
  backup(raw) {
    if (!this.storage) throw new Error("Browser storage is unavailable. Export your notes first.");
    this.storage.setItem(BACKUP + Date.now() + ":" + Math.random().toString(36).slice(2, 8), raw);
  }
  backups() {
    if (!this.storage) return [];
    try {
      return Array.from({length:this.storage.length}, (_,i)=>this.storage.key(i))
        .filter(k=>k?.startsWith(BACKUP)).sort().reverse();
    } catch { return []; }
  }
  restoreBackup(key) {
    if (!key.startsWith(BACKUP)) throw new Error("Invalid backup.");
    const data=JSON.parse(this.storage.getItem(key) || "null");
    if (!validState(data)) throw new Error("This backup cannot be restored.");
    this.backup(JSON.stringify(this.state));
    this.state={...fresh(), ...data, preferences:{...fresh().preferences, ...data.preferences}};
    this.save();
  }
  save() {
    if (this.blocked) return;
    this.state.updatedAt = Date.now();
    try { this.storage?.setItem(KEY, JSON.stringify(this.state)); }
    catch { this.persistent = false; }
  }
  reload() {
    try { const d=JSON.parse(this.storage?.getItem(KEY)); if (validState(d)) this.state={...fresh(),...d}; } catch {}
  }
  teachStep(topic, index) {
    const list=((this.state.teachSteps ||= {})[topic] ||= []);
    if (!list.includes(index)) list.push(index);
    this.save();
  }
  visit(route, title) {
    if (this.state.recent[0]?.route !== route) {
      this.state.recent = [{route, title, at: Date.now()}, ...this.state.recent.filter(x => x.route !== route)].slice(0, 12);
    }
    this.save();
  }
  position(route) { this.state.position = route; this.save(); }
  complete(id) {
    if (!this.state.completed.includes(id)) this.state.completed.push(id);
    this.save();
  }
  completeTopic(id) {
    if (!this.state.completedTopics.includes(id)) this.state.completedTopics.push(id);
    this.save();
  }
  attempt(kind, record) {
    const entry = {...record, at: Date.now()};
    const list = kind === "quiz" ? this.state.quizAttempts : this.state.implementationAttempts;
    list.push(entry);
    if (!entry.correct) this.state.mistakes.push({...entry, kind});
    this.save();
  }
  preferences(patch) { Object.assign(this.state.preferences, patch); this.save(); }
  notes(snapshot) {
    const legacy = adaptLegacyNotes(snapshot.NotesData, snapshot.NoteGuides);
    const byId = new Map(legacy.notes.map(n => [n.id, n]));
    // Topic sections are bundled reference content and are not editable, so a saved copy of a
    // bundled note always shows the current ones.
    for (const [id, note] of Object.entries(this.state.notes)) {
      const topics = byId.get(id)?.guide?.topics;
      byId.set(id, topics ? {...note, guide: {...note.guide, topics}} : note);
    }
    return {categories: legacy.categories, notes: [...byId.values()]};
  }
  saveNote(note) {
    if (!note || typeof note.id !== "string" || typeof note.title !== "string" || !note.title.trim()) throw new Error("A note needs a title.");
    this.state.notes[note.id] = {...clone(note), updatedAt: Date.now()};
    this.save();
  }
  exportNotes(snapshot) {
    const {categories, notes} = this.notes(snapshot);
    return {format: "learning-trace-notes", version: 1, categories, notes};
  }
  importNotes(data) {
    let notes;
    if (data?.NotesData) notes = adaptLegacyNotes(data.NotesData, data.NoteGuides).notes;
    else if (data?.format === "learning-trace-notes" && data.version === 1 && Array.isArray(data.notes)) notes = data.notes;
    else throw new Error("Choose a Learning Trace export or a legacy NotesData and NoteGuides JSON file.");
    if (notes.some(n => !n || typeof n.id !== "string" || typeof n.title !== "string" ||
      !["fundamentals", "loops", "strings", "lists"].includes(n.categorySlug))) throw new Error("The file contains an invalid note.");
    // Back up the current state before any imported data is written.
    this.backup(JSON.stringify(this.state));
    const count = notes.filter(n => !this.state.notes[n.id]).length;
    for (const note of notes) if (!this.state.notes[note.id]) this.state.notes[note.id] = clone(note);
    this.save();
    return count;
  }
  resetLearning() {
    Object.assign(this.state, {position: null, recent: [], completed: [], completedTopics: [], quizAttempts: [],
      implementationAttempts: [], mistakes: [], teachPredictions: [], drafts: {}});
    this.save();
  }
}
export function browserStore() {
  try { return new LearningStore(window.localStorage); }
  catch { return new LearningStore(); }
}

