import {escapeHTML as esc} from "./ui.js";

const tokens = /#[^\n]*|(?:[fFrRbBuU])?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b/g;
const keywords = new Set("for in while if else elif and or not True False None break continue def return import from as try except finally with pass raise class".split(" "));
const builtins = new Set("range print len input int str list sum enumerate zip min max abs float".split(" "));
export function highlight(line) {
  let html = "", last = 0;
  for (const match of line.matchAll(tokens)) {
    html += esc(line.slice(last, match.index));
    const word = match[0];
    const type = word[0] === "#" ? "comment" : /^(?:[fFrRbBuU])?["']/.test(word) ? "string" :
      /^\d/.test(word) ? "number" : keywords.has(word) ? "keyword" : builtins.has(word) ? "builtin" : "";
    html += type ? '<span class="tok-' + type + '">' + esc(word) + '</span>' : esc(word);
    last = match.index + word.length;
  }
  return html + esc(line.slice(last));
}
export function indentation(value, start, end, key, shift = false) {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const prefix = value.slice(lineStart, start);
  if (key === "Enter") {
    const indent = (prefix.match(/^ */) || [""])[0] + (prefix.trimEnd().endsWith(":") ? "    " : "");
    const insert = "\n" + indent;
    return {value:value.slice(0,start) + insert + value.slice(end), cursor:start + insert.length};
  }
  if (key === "Tab" && !shift && start === end)
    return {value:value.slice(0,start) + "    " + value.slice(end), cursor:start + 4};
  if (key === "Tab") {
    const stop = value.indexOf("\n", end), lineEnd = stop < 0 ? value.length : stop;
    const block = value.slice(lineStart, lineEnd);
    const changed = block.split("\n").map(line => shift ? line.replace(/^ {1,4}/, "") : "    " + line).join("\n");
    return {value:value.slice(0,lineStart) + changed + value.slice(lineEnd), cursor:lineStart + changed.length};
  }
  if (key === "Backspace" && start === end && /^ +$/.test(prefix)) {
    const count = prefix.length % 4 || 4;
    return {value:value.slice(0,start-count) + value.slice(end), cursor:start-count};
  }
  return null;
}
export function mountEditor(host, {code, onChange, readOnly = false}) {
  host.innerHTML = '<div class="editor-shell"><div class="editor-top"><span><i></i> main.py</span><span>Python</span></div>' +
    '<div class="editor-body"><div class="editor-gutter" aria-hidden="true"></div><div class="editor-layer">' +
    '<pre class="editor-highlight" aria-hidden="true"></pre><textarea class="editor-input" aria-label="Python code editor" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off"></textarea></div></div></div>';
  const input = host.querySelector("textarea"), pre = host.querySelector("pre"), gutter = host.querySelector(".editor-gutter");
  let current = null, error = null, seen = new Set(), exitTab = false;
  input.value = code; input.readOnly = readOnly;
  function sync() { pre.scrollTop = input.scrollTop; pre.scrollLeft = input.scrollLeft; gutter.scrollTop = input.scrollTop; }
  function draw() {
    const lines = input.value.split("\n");
    pre.innerHTML = lines.map((line, i) => '<span class="code-line ' + (error === i+1 ? "line-error" : current === i+1 ? "line-current" : seen.has(i+1) ? "line-seen" : "") + '">' + (highlight(line) || " ") + '</span>').join("\n") + "\n ";
    gutter.innerHTML = lines.map((_, i) => '<span class="' + (error === i+1 ? "gutter-error" : current === i+1 ? "gutter-current" : seen.has(i+1) ? "gutter-seen" : "") + '">' + (i+1) + '</span>').join("");
    sync();
  }
  input.addEventListener("scroll", sync);
  input.addEventListener("input", () => { draw(); onChange(input.value); });
  input.addEventListener("keydown", event => {
    if (input.readOnly || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (event.key === "Escape") { exitTab = true; return; }
    if (event.key === "Tab" && exitTab) { exitTab = false; return; }
    exitTab = false;
    const change = indentation(input.value,input.selectionStart,input.selectionEnd,event.key,event.shiftKey);
    if (!change) return;
    event.preventDefault(); input.value = change.value;
    input.setSelectionRange(change.cursor,change.cursor); draw(); onChange(input.value);
  });
  draw();
  return {mark(line, errorLine, previous = []) { current = line; error = errorLine; seen = new Set(previous); draw(); },
    setReadOnly(value) { input.readOnly = value; },
    setCode(value) { input.value = value; current = error = null; seen.clear(); draw(); onChange(value); }};
}

