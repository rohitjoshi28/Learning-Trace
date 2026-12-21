import {mountEditor} from "./editor.js";
import {traceView} from "./trace-view.js";
import {escapeHTML as esc, icon} from "./ui.js";

const drafts = new Map();
function draft(key, code) {
  if (!drafts.has(key)) drafts.set(key, {code, starter:code, input:"", result:null, index:0, playing:false, busy:false, feedback:"", checks:null});
  return drafts.get(key);
}
const control = (label, action, glyph = "", style = "secondary") =>
  '<button type="button" class="btn ' + style + '" data-work="' + action + '">' + (glyph ? icon(glyph,17) : "") + esc(label) + '</button>';

export function mountWorkspace(host, options) {
  const {key, code, client, store, cases, input = "", onAttempt = () => {}, recordAttempt = true, checkLabel = "Run checks", rules = {}, readOnly = false} = options;
  const s = draft(key, code);
  if (!s.initialized) {
    s.input = input;
    if (store.state.drafts && typeof store.state.drafts[key] === "string") s.code=store.state.drafts[key];
    s.initialized = true;
  }
  let timer = null, editor;
  host.innerHTML =
    '<div class="workspace-toolbar"><div><span class="eyebrow">PYTHON WORKSPACE</span><h2>' + esc(options.title || "Execution workspace") + '</h2></div>' +
    '<span class="status-pill" data-work-status role="status"></span></div>' +
    '<div class="workspace-actions">' + control("Run","run","play","primary") + control("Stop","stop") +
    (readOnly ? "" : control("Reset code","reset","reset")) + (cases ? control(checkLabel,"check","check") : "") + '</div>' +
    '<div class="play-controls">' + control("Back","back") + control("Step","step","step") +
    control("Play","play","play") + control("Restart","restart","reset") + '<span class="muted" data-event-count></span></div>' +
    '<div class="work-tabs" role="tablist" aria-label="Workspace panels">' +
    ["Code","Trace","Output"].map((n,i) => '<button role="tab" type="button" data-panel-tab="' + n.toLowerCase() + '" aria-selected="' + (i===0) + '">' + n + '</button>').join("") + '</div>' +
    '<div class="workspace-grid"><section class="code-region" data-panel="code" aria-label="Code editor"><div data-editor></div><p class="editor-legend">▶ Current line · ✓ Previously visited · ! Error</p>' +
    '<details class="input-box" ' + (readOnly ? "hidden" : key === "playground" ? "open" : "") + '><summary>Program input</summary>' +
    '<label for="input-' + key + '">One value per line</label><textarea id="input-' + key + '" data-input rows="3" placeholder="Enter input values">' + esc(s.input) + '</textarea></details></section>' +
    '<section class="trace-region" data-panel="trace" aria-label="Execution trace" data-trace></section>' +
    '<section class="output-region" data-panel="output" aria-label="Program output" data-output></section></div>' +
    '<div data-checks aria-live="polite"></div>';
  const q = selector => host.querySelector(selector);
  let tab = "code";
  function stop() { clearInterval(timer); timer = null; s.playing = false; }
  function refresh() {
    const events = s.result?.events || [], done = s.index >= events.length;
    const event = done ? null : events[s.index];
    const errorLine = done ? s.result?.error?.line : null;
    editor.mark(event?.location.line || null, errorLine || null, events.slice(0,s.index).map(e => e.location.line));
    q("[data-trace]").innerHTML = traceView(s.result, s.index, s.playing);
    const out = done ? s.result?.final.output : event?.output;
    q("[data-output]").innerHTML = '<span class="eyebrow">OUTPUT</span><h3>Program output</h3><pre class="output">' +
      esc(out || "No output yet") + '</pre>' + (s.result?.stderr ? '<h4>Standard error</h4><pre class="output">' + esc(s.result.stderr) + '</pre>' : "") +
      (s.result?.truncation.output ? '<p class="notice">Output was truncated.</p>' : "");
    q("[data-event-count]").textContent = s.result ? (done ? "Final state" : "Event " + (s.index+1) + " / " + events.length + " · line " + event.location.line) : "No trace yet";
    q('[data-work="play"]').innerHTML = icon("play",17) + (s.playing ? "Pause" : "Play");
    for (const action of ["back","step","play","restart"]) {
      q('[data-work="' + action + '"]').disabled = !s.result || s.busy ||
        (action === "back" && s.index === 0) || (action === "step" && done);
    }
    for (const action of ["run","reset","check"]) {
      const b = q('[data-work="' + action + '"]'); if (b) b.disabled = s.busy;
    }
    q('[data-work="stop"]').disabled = !s.busy;
    editor.setReadOnly(readOnly || s.busy);
    q("[data-input]").disabled = s.busy;
    q("[data-work-status]").textContent = s.busy ? "Running Python" : s.feedback || (s.result ? s.result.status : "Ready to run");
    q("[data-checks]").innerHTML = s.checks ? '<div class="check-results"><h3>Public test cases</h3>' +
      (s.checks.ruleError ? '<p class="form-error">'+esc(s.checks.ruleError)+'</p>' : "") +
      s.checks.cases.map(c => '<div class="check-row"><strong>' + (c.correct ? "Passed" : "Failed") + '</strong>' +
        '<span>Input ' + esc(c.input) + ' · expected <code>' + esc(c.expected.trim()) + '</code> · actual <code>' +
        esc(c.error ? c.error.type + ": " + c.error.message : c.actual.trim() || "(empty)") + '</code></span></div>').join("") + '</div>' : "";
  }
  function invalidate() {
    stop(); s.result = null; s.index = 0; s.checks = null; s.feedback = "Code changed";
    refresh();
  }
  editor = mountEditor(q("[data-editor]"), {code:s.code, readOnly, onChange: value => { s.code=value;
    if (key !== "playground" && !key.startsWith("teach-")) {
      store.state.drafts=store.state.drafts||{}; store.state.drafts[key]=value; store.save();
    }
    invalidate(); }});
  q("[data-input]").addEventListener("input", e => { s.input=e.target.value; invalidate(); });
  function selectTab(name) {
    tab = name;
    host.dataset.activePanel = name;
    host.querySelectorAll("[data-panel-tab]").forEach(b => b.setAttribute("aria-selected",String(b.dataset.panelTab===name)));
  }
  selectTab(tab);
  host.addEventListener("keydown", e => {
    const b=e.target.closest("[data-panel-tab]");
    if (!b || !["ArrowLeft","ArrowRight"].includes(e.key)) return;
    e.preventDefault(); const names=["code","trace","output"];
    const next=names[(names.indexOf(tab)+(e.key==="ArrowRight"?1:2))%3];
    selectTab(next); q('[data-panel-tab="' + next + '"]').focus();
  });
  host.addEventListener("click", async e => {
    const panel=e.target.closest("[data-panel-tab]");
    if (panel) { selectTab(panel.dataset.panelTab); return; }
    const jump=e.target.closest("[data-step]");
    if (jump && s.result) { stop(); s.index=Number(jump.dataset.step); refresh(); return; }
    const b=e.target.closest("[data-work]"); if (!b) return;
    const action=b.dataset.work, length=s.result?.events.length || 0;
    if (action === "stop") { client.stop(); return; }
    if (action === "reset") { s.feedback="Reset to starter"; editor.setCode(s.starter); return; }
    if (action === "back" || action === "step" || action === "restart") {
      stop(); s.index=action==="restart"?0:Math.max(0,Math.min(length,s.index+(action==="step"?1:-1))); refresh(); return;
    }
    if (action === "play") {
      if (s.playing) { stop(); refresh(); return; }
      if (s.index>=length) s.index=0;
      s.playing=true; refresh();
      timer=setInterval(() => {
        if (!host.isConnected) { stop(); return; }
        s.index++; if (s.index>=length) stop(); refresh();
      }, store.state.preferences.speed || 800);
      return;
    }
    if (!["run","check"].includes(action) || s.busy) return;
    stop(); s.busy=true; s.feedback=""; refresh();
    try {
      if (action==="check") {
        s.checks=await client.evaluate(s.code,cases,rules);
        if (recordAttempt) store.attempt("implementation",{id:key, correct:s.checks.correct, tags:["range","iteration"]});
        onAttempt(s.checks.correct);
        s.feedback=s.checks.correct?"Checks passed":"Some checks failed";
      } else {
        s.result=await client.run(s.code,s.input); s.index=0; s.checks=null;
        s.feedback=s.result.status==="completed"?"Run complete":s.result.status==="truncated"?"Trace truncated":"Python error";
      }
    } catch (error) { s.feedback=error.message; }
    finally { s.busy=false; if (host.isConnected) refresh(); }
  });
  refresh();
  // Prepare Python only after a workspace is opened and the page is idle.
  // Respect data-saving connections and cancel the scheduled work on navigation.
  const connection=navigator.connection;
  let warmHandle=null, idleHandle=null;
  const warm=()=>{ if(host.isConnected && !client.ready && !client.pending) client.initialize().catch(()=>{}); };
  if(!connection?.saveData && !["slow-2g","2g"].includes(connection?.effectiveType)) {
    if("requestIdleCallback" in window) idleHandle=window.requestIdleCallback(warm,{timeout:2000});
    else warmHandle=setTimeout(warm,500);
  }
  return () => {
    stop();
    if(idleHandle!==null) window.cancelIdleCallback(idleHandle);
    if(warmHandle!==null) clearTimeout(warmHandle);
  };
}

