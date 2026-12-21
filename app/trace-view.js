import {escapeHTML as esc} from "./ui.js";

export function traceView(result, index, playing) {
  if (!result) return '<div class="trace-empty"><strong>Execution trace</strong><p>Run the program to inspect its lines, variables and output.</p></div>';
  const events = result.events, done = index >= events.length;
  const event = done ? result.final : events[index];
  if (!event) return '<p>No line events were recorded.</p>';
  const prior = done ? events.at(-1) : events[index-1];
  const variables = event.variables || {};
  const rows = Object.entries(variables).map(([name, value]) => {
    const changed = !prior?.variables?.[name] || prior.variables[name].display !== value.display;
    return '<tr><th scope="row">' + esc(name) + '</th><td><code>' + esc(value.display) + '</code></td><td>' +
      (changed ? '<span class="change-label">Changed</span>' : '<span class="muted">Same</span>') + '</td></tr>';
  }).join("");
  const visits = [];
  events.forEach((e, i) => e.loopVisits?.forEach(v => visits.push({...v, step:i})));
  const timeline = visits.slice(0,100).map(v => '<button type="button" class="visit ' + (v.step === index ? "selected" : "") +
    '" data-step="' + v.step + '" title="Go to event ' + (v.step+1) + '">L' + v.headerLine + ' · ' + v.iteration +
    (v.value ? ' <code>' + esc(v.value.display) + '</code>' : "") + '</button>').join("");
  const headerNotes = !done ? (event.loopHeaders || []).map(h =>
    h.followedBy === "no-body-entry" ? "Loop header observed. No new body entry followed." :
    h.followedBy === "body-entry" ? "Loop header observed. The body runs next." : "Loop header observed."
  ).join(" ") : "";
  const error = result.error && result.status === "error" ? '<div class="notice error"><strong>' + esc(result.error.type) + '</strong> ' +
    esc(result.error.message) + (result.error.line ? ' · line ' + result.error.line : "") + '</div>' : "";
  return '<div class="trace-head"><div><span class="eyebrow">RECORDED EXECUTION</span><h3>Trace and variables</h3></div>' +
    '<span class="pill">' + (done ? esc(result.status) : "Event " + (index+1) + " / " + events.length) + '</span></div>' +
    '<div class="trace-current" aria-live="polite">' + (done ? "■ Final state" :
      '▶ Line ' + event.location.line + ' · ' + esc(event.scope.name) + ' · before execution') + '</div>' +
    (headerNotes ? '<p class="muted small">' + esc(headerNotes) + '</p>' : "") +
    error + (result.truncation.events || result.truncation.output || result.truncation.stderr ?
      '<div class="notice"><strong>Trace or output truncated.</strong> Limits were reached; the displayed data may be incomplete.</div>' : "") +
    '<div class="trace-block"><h4>Loop body visits</h4><p class="muted small">Observed first body lines. Header and iteration number are shown.</p>' +
    (timeline ? '<div class="visits">' + timeline + '</div>' : '<p class="muted">No supported body visits recorded.</p>') +
    (visits.length > 100 ? '<p class="muted">Showing the first 100 visits. Use Step to inspect the rest.</p>' : "") + '</div>' +
    '<div class="trace-block"><h4>Variables</h4>' + (rows ? '<table><thead><tr><th>Name</th><th>Value</th><th>Change</th></tr></thead><tbody>' + rows + '</tbody></table>' :
      '<p class="muted">No variables in this snapshot.</p>') + '</div>' +
    '</div>';
}
