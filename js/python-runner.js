/*
 * Loads Pyodide in a worker the first time an Implementation answer is checked.
 * The homepage does not start the runtime.
 */

(function (global) {
  'use strict';

  const WORKER_URL = (function () {
    const scripts = global.document ? global.document.getElementsByTagName('script') : [];
    for (let i = scripts.length - 1; i >= 0; i -= 1) {
      const src = scripts[i].src || '';
      if (src.indexOf('python-runner.js') !== -1) {
        return src.replace('python-runner.js', 'pyodide-worker.js');
      }
    }
    return 'js/pyodide-worker.js';
  })();

  const LOAD_TIMEOUT_MS = 90000;
  const RUN_TIMEOUT_MS = 4000;
  const MAX_CODE_CHARS = 8000;

  let worker = null;
  let seq = 0;
  const pending = {};
  let loadPromise = null;
  const referenceCache = {};

  function failPending(result) {
    Object.keys(pending).forEach(function (id) {
      const item = pending[id];
      delete pending[id];
      clearTimeout(item.timer);
      item.resolve(result);
    });
  }

  function killWorker() {
    if (worker) {
      try {
        worker.terminate();
      } catch (e) {
        // Already stopped.
      }
    }
    worker = null;
    loadPromise = null;
  }

  function ensureWorker() {
    if (worker) return worker;
    worker = new Worker(WORKER_URL);
    worker.onmessage = function (event) {
      const msg = event.data || {};
      const item = pending[msg.id];
      if (!item) return;
      delete pending[msg.id];
      clearTimeout(item.timer);
      item.resolve(msg);
    };
    worker.onerror = function () {
      killWorker();
      failPending({
        ok: false,
        kind: 'runtime-unavailable',
        message: 'The in-browser Python runtime failed to start. This answer was not executed or accepted.'
      });
    };
    return worker;
  }

  function callWorker(message, timeoutMs, timeoutResult) {
    ensureWorker();
    const id = ++seq;
    message.id = id;
    return new Promise(function (resolve) {
      const timer = setTimeout(function () {
        if (!pending[id]) return;
        delete pending[id];
        killWorker();
        failPending(timeoutResult);
        resolve(timeoutResult);
      }, timeoutMs);
      pending[id] = { resolve: resolve, timer: timer };
      worker.postMessage(message);
    });
  }

  function ensureReady() {
    if (loadPromise) return loadPromise;
    loadPromise = callWorker({ type: 'load' }, LOAD_TIMEOUT_MS, {
      ok: false,
      kind: 'timeout',
      message: 'The Python runtime did not finish loading. Check your connection and try again. Your code was not accepted.'
    }).then(function (msg) {
      if (!msg || !msg.ok) {
        loadPromise = null;
        const error = new Error((msg && msg.message) || 'Python runtime unavailable.');
        error.result = msg;
        throw error;
      }
      return true;
    });
    return loadPromise;
  }

  function assembleProgram(spec, lines) {
    const slots = spec && Array.isArray(spec.slots) ? spec.slots : [];
    const sourceLines = slots.map(function (_, idx) {
      return typeof lines[idx] === 'string' ? lines[idx] : '';
    });
    const before = spec && typeof spec.starterBefore === 'string' ? spec.starterBefore : '';
    return before + '\n' + sourceLines.join('\n');
  }

  async function execute(code, inputs) {
    if (typeof code !== 'string') {
      return { ok: false, kind: 'runtime', message: 'There is no code to run.' };
    }
    if (code.length > MAX_CODE_CHARS) {
      return { ok: false, kind: 'runtime', message: 'This snippet is too long to run in the lesson checker.' };
    }
    try {
      await ensureReady();
    } catch (err) {
      return {
        ok: false,
        kind: 'runtime-unavailable',
        message: (err && err.result && err.result.message) || (err && err.message) || 'The in-browser Python runtime is unavailable. Your code was not accepted.'
      };
    }
    const msg = await callWorker({ type: 'run', code: code, inputs: inputs || {} }, RUN_TIMEOUT_MS, {
      ok: false,
      kind: 'timeout',
      message: 'Python stopped this code because it ran too long. Look for a loop that never becomes false.'
    });
    if (!msg || msg.ok === false) {
      return {
        ok: false,
        kind: (msg && msg.kind) || 'runtime-unavailable',
        message: (msg && msg.message) || 'The in-browser Python runtime is unavailable. Your code was not accepted.'
      };
    }
    return msg.payload || { ok: false, kind: 'runtime-unavailable', message: 'Python did not return a result. Your code was not accepted.' };
  }

  async function diagnose(code) {
    if (typeof code !== 'string' || code.length > MAX_CODE_CHARS) return { available: false };
    try {
      await ensureReady();
      const msg = await callWorker({ type: 'diagnose', code: code }, RUN_TIMEOUT_MS, { ok: false });
      return msg && msg.ok && msg.payload
        ? { available: true, diagnostic: msg.payload.diagnostic }
        : { available: false };
    } catch (e) { return { available: false }; }
  }

  function describeMismatch(names, referenceNs, studentNs) {
    const missing = [];
    const wrong = [];
    names.forEach(function (name) {
      if (!Object.prototype.hasOwnProperty.call(studentNs, name)) {
        missing.push(name);
      } else if (studentNs[name] !== referenceNs[name]) {
        wrong.push(name + ' finished as ' + studentNs[name] + '. This exercise expects ' + referenceNs[name] + '.');
      }
    });
    if (missing.length) {
      return 'Your code ran, but it never set ' + missing.join(', ') + '.';
    }
    return wrong.join(' ');
  }

  async function checkImplementation(spec, userLines) {
    const names = spec && Array.isArray(spec.resultNames) ? spec.resultNames : [];
    if (!names.length) {
      return {
        status: 'error',
        message: 'This exercise is missing its expected result names, so it was not graded.'
      };
    }
    const studentCode = typeof userLines === 'string' ? userLines : assembleProgram(spec, userLines);
    const cacheKey = (spec.starterBefore || '') + '\n' + (spec.solution || []).join('\n') + '\n' + names.join(',');
    if (!referenceCache[cacheKey]) {
      const referenceCode = assembleProgram(spec, spec.solution || []);
      const reference = await execute(referenceCode);
      if (!reference.ok) {
        return {
          status: reference.kind === 'runtime-unavailable' || reference.kind === 'timeout' ? 'runtime-unavailable' : 'error',
          message: reference.kind === 'runtime-unavailable' || reference.kind === 'timeout'
            ? reference.message
            : 'The reference solution could not be executed. Your code was not accepted.'
        };
      }
      referenceCache[cacheKey] = reference.ns || {};
    }

    const student = await execute(studentCode);
    if (!student.ok) {
      const unavailable = student.kind === 'runtime-unavailable' || student.kind === 'timeout';
      return {
        status: unavailable ? 'runtime-unavailable' : 'incorrect',
        message: student.message || 'Python reported an error.'
      };
    }

    const referenceNs = referenceCache[cacheKey];
    const studentNs = student.ns || {};
    const mismatch = describeMismatch(names, referenceNs, studentNs);
    if (mismatch) {
      return { status: 'incorrect', message: mismatch, stdout: student.stdout || '' };
    }
    const cases = Array.isArray(spec.testInputs) ? spec.testInputs : [];
    for (let i = 0; i < cases.length; i += 1) {
      const inputs = cases[i];
      const expected = await execute(assembleProgram(spec, spec.solution), inputs);
      const actual = await execute(studentCode, inputs);
      if (!expected.ok) return {status: 'error', message: 'A reference test could not run. Your answer was not verified.'};
      if (!actual.ok) return {status: 'incorrect', message: 'Input test ' + (i + 1) + ': ' + actual.message};
      const difference = describeMismatch(names, expected.ns || {}, actual.ns || {});
      if (difference) return {status: 'incorrect', message: 'Input test ' + (i + 1) + ' (' + JSON.stringify(inputs) + '): ' + difference, stdout: student.stdout || ''};
    }
    const shown = names.map(function (name) {
      return name + ' = ' + studentNs[name];
    }).join(', ');
    return {
      status: 'correct',
      stdout: student.stdout || '',
      message: 'Python ran your code. ' + shown + ' matches the expected result.' + (cases.length ? ' Passed ' + cases.length + ' additional input tests.' : '')
    };
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.PythonRunner = {
    assembleProgram: assembleProgram,
    execute: execute,
    ensureReady: ensureReady,
    diagnose: diagnose,
    checkImplementation: checkImplementation
  };
})(window);
