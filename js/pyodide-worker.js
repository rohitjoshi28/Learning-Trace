/*
 * Isolated Python worker. Pyodide is loaded only after the page posts a message,
 * which happens when a learner checks an Implementation exercise.
 */
'use strict';

let pyodideReady = null;

function getPyodide() {
  if (!pyodideReady) {
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    pyodideReady = loadPyodide().catch(function (err) {
      pyodideReady = null;
      throw err;
    });
  }
  return pyodideReady;
}

const HARNESS = [
  'def _pt_run():',
  '    import ast, json, traceback',
  '    def compile_student():',
  '        tree = ast.parse(student_code, filename="<student>")',
  '        values = json.loads(test_inputs_json)',
  '        remaining = dict(values)',
  '        for node in tree.body:',
  '            if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):',
  '                name = node.targets[0].id',
  '                if name in remaining:',
  '                    value = ast.parse(repr(remaining.pop(name)), mode="eval").body',
  '                    node.value = ast.copy_location(value, node.value)',
  '        if remaining:',
  '            raise ValueError("Expected input initialization: " + ", ".join(remaining))',
  '        return compile(ast.fix_missing_locations(tree), "<student>", "exec")',
  '    ns = {"__name__": "__main__"}',
  '    try:',
  '        exec(compile_student(), ns, ns)',
  '    except SyntaxError as e:',
  '        loc = (" on line %s" % e.lineno) if e.lineno else ""',
  '        return json.dumps({"ok": False, "kind": "syntax", "message": "Syntax error%s: %s" % (loc, e.msg or e)})',
  '    except Exception as e:',
  '        tb = traceback.extract_tb(e.__traceback__)',
  '        loc = (" on line %s" % tb[-1].lineno) if tb else ""',
  '        return json.dumps({"ok": False, "kind": "runtime", "message": "%s%s: %s" % (type(e).__name__, loc, e)})',
  '    out = {}',
  '    for k, v in ns.items():',
  '        if str(k).startswith("_"):',
  '            continue',
  '        try:',
  '            out[k] = repr(v)',
  '        except Exception:',
  '            out[k] = "<unrepresentable>"',
  '    return json.dumps({"ok": True, "ns": out})',
  '_pt_run()'
].join('\n');

self.onmessage = async function (event) {
  const data = event.data || {};
  const id = data.id;
  try {
    const pyodide = await getPyodide();
    if (data.type === 'load') {
      self.postMessage({ id: id, ok: true, kind: 'ready' });
      return;
    }
    const stdout = [];
    const stderr = [];
    pyodide.setStdout({ batched: function (line) { if (stdout.length < 100) stdout.push(line); } });
    pyodide.setStderr({ batched: function (line) { if (stderr.length < 100) stderr.push(line); } });
    pyodide.globals.set('student_code', String(data.code || ''));
    pyodide.globals.set('test_inputs_json', JSON.stringify(data.inputs || {}));
    let raw = pyodide.runPython(HARNESS);
    if (raw && typeof raw.toJs === 'function') {
      raw = raw.toJs();
    }
    const payload = JSON.parse(String(raw));
    payload.stdout = stdout.join('\n');
    payload.stderr = stderr.join('\n');
    self.postMessage({ id: id, ok: true, payload: payload });
  } catch (err) {
    self.postMessage({
      id: id,
      ok: false,
      kind: 'runtime-unavailable',
      message: 'The in-browser Python runtime could not run this code. ' + (err && err.message ? err.message : 'Unknown error')
    });
  }
};
