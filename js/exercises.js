/*
 * Python Trace — Interactive Exercise Lab & UI Rendering
 * Uses window.PythonTrace.Data for verified traces and window.PythonTrace.Evaluator for evaluation.
 * Answers, feedback, and full execution traces remain hidden until submission.
 */

(function (global) {
  'use strict';

  const PT = global.PythonTrace || {};
  const Data = PT.Data;
  const Evaluator = PT.Evaluator;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function difficultyClass(difficulty) {
    const key = String(difficulty || '').toLowerCase();
    if (key === 'easy') return 'badge-easy';
    if (key === 'medium') return 'badge-medium';
    return 'badge-challenging';
  }

  function formatPythonValue(val) {
    if (typeof val === 'string') {
      return '"' + val + '"';
    }
    if (Array.isArray(val)) {
      return '[' + val.map(formatPythonValue).join(', ') + ']';
    }
    return String(val);
  }

  const PY_KEYWORDS = new Set([
    'for', 'in', 'while', 'if', 'else', 'elif', 'and', 'or', 'not',
    'True', 'False', 'None', 'pass', 'break', 'continue', 'def', 'return',
    'is', 'import', 'from', 'as', 'try', 'except', 'finally', 'with',
    'lambda', 'class', 'yield', 'raise', 'del', 'assert', 'global', 'nonlocal'
  ]);
  const PY_FUNCS = new Set([
    'range', 'len', 'append', 'isdigit', 'print', 'str', 'int', 'float',
    'list', 'dict', 'set', 'tuple', 'bool', 'enumerate', 'zip', 'sum',
    'min', 'max', 'abs', 'sorted', 'type', 'input', 'lower', 'upper',
    'strip', 'split', 'join', 'replace', 'find', 'count', 'index',
    'insert', 'pop', 'remove', 'clear', 'sort', 'reverse', 'copy',
    'keys', 'values', 'items', 'get'
  ]);
  const PY_MULTI_OPS = ['**=', '//=', '**', '//', '+=', '-=', '*=', '/=', '%=', '==', '!=', '>=', '<='];
  const PY_SINGLE_OPS = new Set(['+', '-', '*', '/', '%', '=', '<', '>', '&', '|', '^', '~']);
  const PY_PUNCT = new Set(['(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '@']);

  function tokenizePythonLine(line) {
    const text = String(line === undefined || line === null ? '' : line);
    const tokens = [];
    const n = text.length;
    let i = 0;

    while (i < n) {
      const ch = text[i];

      // 1. Whitespace (preserve exact spaces and tabs)
      if (ch === ' ' || ch === '\t' || ch === '\r') {
        let j = i + 1;
        while (j < n && (text[j] === ' ' || text[j] === '\t' || text[j] === '\r')) {
          j += 1;
        }
        tokens.push({ type: 'plain', value: text.slice(i, j) });
        i = j;
        continue;
      }

      // 2. Comments (# to end of line)
      if (ch === '#') {
        tokens.push({ type: 'comment', value: text.slice(i) });
        i = n;
        continue;
      }

      // 3. String literals (with optional single-char prefix like f, r, b, u)
      const isPrefixedStr =
        (ch === 'f' || ch === 'F' || ch === 'r' || ch === 'R' || ch === 'b' || ch === 'B' || ch === 'u' || ch === 'U') &&
        i + 1 < n &&
        (text[i + 1] === '"' || text[i + 1] === "'");

      if (ch === '"' || ch === "'" || isPrefixedStr) {
        const start = i;
        if (isPrefixedStr) i += 1;
        const quote = text[i];
        i += 1;
        if (i + 1 < n && text[i] === quote && text[i + 1] === quote) {
          i += 2;
          while (i < n) {
            if (text[i] === '\\' && i + 1 < n) {
              i += 2;
            } else if (i + 2 < n && text[i] === quote && text[i + 1] === quote && text[i + 2] === quote) {
              i += 3;
              break;
            } else {
              i += 1;
            }
          }
        } else {
          while (i < n) {
            if (text[i] === '\\' && i + 1 < n) {
              i += 2;
            } else if (text[i] === quote) {
              i += 1;
              break;
            } else {
              i += 1;
            }
          }
        }
        tokens.push({ type: 'string', value: text.slice(start, i) });
        continue;
      }

      // 4. Numbers
      if (ch >= '0' && ch <= '9') {
        let j = i + 1;
        while (j < n && ((text[j] >= '0' && text[j] <= '9') || text[j] === '_')) {
          j += 1;
        }
        if (j < n && text[j] === '.' && j + 1 < n && text[j + 1] >= '0' && text[j + 1] <= '9') {
          j += 1;
          while (j < n && ((text[j] >= '0' && text[j] <= '9') || text[j] === '_')) {
            j += 1;
          }
        }
        tokens.push({ type: 'number', value: text.slice(i, j) });
        i = j;
        continue;
      }

      // 5. Identifiers (keywords, built-in functions, variables)
      if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z') || ch === '_') {
        let j = i + 1;
        while (
          j < n &&
          ((text[j] >= 'A' && text[j] <= 'Z') ||
            (text[j] >= 'a' && text[j] <= 'z') ||
            (text[j] >= '0' && text[j] <= '9') ||
            text[j] === '_')
        ) {
          j += 1;
        }
        const word = text.slice(i, j);
        let type = 'var';
        if (PY_KEYWORDS.has(word)) {
          type = 'keyword';
        } else if (PY_FUNCS.has(word)) {
          type = 'func';
        }
        tokens.push({ type: type, value: word });
        i = j;
        continue;
      }

      // 6. Multi-character and single-character operators
      let matchedOp = null;
      for (let k = 0; k < PY_MULTI_OPS.length; k += 1) {
        const op = PY_MULTI_OPS[k];
        if (text.startsWith(op, i)) {
          matchedOp = op;
          break;
        }
      }
      if (matchedOp) {
        tokens.push({ type: 'op', value: matchedOp });
        i += matchedOp.length;
        continue;
      }
      if (PY_SINGLE_OPS.has(ch)) {
        tokens.push({ type: 'op', value: ch });
        i += 1;
        continue;
      }

      // 7. Punctuation (commas, brackets, parens, colons, dots, etc.)
      if (PY_PUNCT.has(ch)) {
        tokens.push({ type: 'punct', value: ch });
        i += 1;
        continue;
      }

      // 8. Lossless fallback: preserve any other character verbatim
      tokens.push({ type: 'plain', value: ch });
      i += 1;
    }

    return tokens;
  }

  function highlightPythonLine(line) {
    const tokens = tokenizePythonLine(line);
    let out = '';
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      const escaped = escapeHtml(tok.value);
      if (tok.type === 'plain') {
        out += escaped;
      } else {
        out += '<span class="tok-' + tok.type + '">' + escaped + '</span>';
      }
    }
    return out;
  }

  function renderCodeBlock(code, label, highlightedLine, errorLine) {
    const lines = String(code || '').split('\n');
    const linesHtml = lines
      .map(function (line, index) {
        const lineNum = index + 1;
        let lineClass = 'code-line';
        let gutterMarker = String(lineNum);
        if (errorLine && lineNum === errorLine) {
          lineClass += ' is-error-line';
          gutterMarker = '! ' + lineNum;
        } else if (highlightedLine && lineNum === highlightedLine) {
          lineClass += ' is-active-line';
          gutterMarker = '\u25B6 ' + lineNum;
        }
        return (
          '<div class="' + lineClass + '" data-line="' + lineNum + '">' +
          '<span class="line-num" aria-hidden="true">' + gutterMarker + '</span>' +
          '<span class="line-text">' + highlightPythonLine(line) + '</span>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="code-block">' +
      '<div class="code-header">' +
      '<span>' + escapeHtml(label || 'python') + '</span>' +
      '<button type="button" class="code-copy-btn" data-copy-code aria-label="Copy Python code">Copy</button>' +
      '</div>' +
      '<pre class="code-pre"><code>' + linesHtml + '</code></pre>' +
      '</div>'
    );
  }

  // Code blocks are also rendered by lessons and Notes after navigation.
  document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-copy-code]');
    if (!button) return;
    const block = button.closest('.code-block');
    if (!block) return;
    const code = Array.from(block.querySelectorAll('.line-text')).map(function (line) {
      return line.textContent;
    }).join('\n');
    if (!navigator.clipboard) {
      button.textContent = 'Unavailable';
      return;
    }
    navigator.clipboard.writeText(code).then(function () {
      button.textContent = 'Copied';
      setTimeout(function () { button.textContent = 'Copy'; }, 1500);
    }, function () { button.textContent = 'Copy failed'; });
  });

  function renderStepChanges(step, trackedVariables) {
    const changes = Evaluator.getStepChanges(step, trackedVariables);
    if (!changes.length) {
      return '<p class="step-changes">Changes: <span class="muted-dash">No variable changes</span></p>';
    }
    const items = changes
      .map(function (ch) {
        if (ch.kind === 'init') {
          return (
            '<span class="change-pill">' +
            '<code>' + escapeHtml(ch.variable) + '</code> = <code>' + escapeHtml(formatPythonValue(ch.to)) + '</code>' +
            '</span>'
          );
        }
        return (
          '<span class="change-pill">' +
          '<code>' + escapeHtml(ch.variable) + '</code>: ' +
          '<code>' + escapeHtml(formatPythonValue(ch.from)) + '</code> &rarr; ' +
          '<code>' + escapeHtml(formatPythonValue(ch.to)) + '</code>' +
          '</span>'
        );
      })
      .join(' ');
    return '<p class="step-changes">Changes: ' + items + '</p>';
  }

  /**
   * Mounts a complete interactive prediction & trace-review lab into `container`.
   */
  function formatAnswerValue(value, type) {
    return type === 'space-separated' && Array.isArray(value) ? value.join(' ') : formatPythonValue(value);
  }

  function renderAnswerFormat(type, expected) {
    const format = Evaluator.getAnswerFormat(type, expected);
    return '<div class="answer-format"><p class="answer-format-title">Expected answer format · ' + escapeHtml(format.label) + '</p>' +
      '<pre><code>' + escapeHtml(format.example) + '</code></pre><p>' + escapeHtml(format.help) + ' Angle-bracket terms are placeholders.</p></div>';
  }

  function mountInteractiveLab(container, ex, options) {
    if (!container) return;
    if (!ex || !ex.predictionTask || !Array.isArray(ex.trace) || !Evaluator) {
      container.innerHTML =
        '<div class="panel-card"><p class="section-desc">Unable to load this exercise. <a href="#exercises" data-nav="exercises">Return to all exercises</a>.</p></div>';
      return;
    }

    const opts = options || {};
    const pt = ex.predictionTask;

    const saved = opts.initialSubmission;
    const restored = saved && saved.instanceId && saved.instanceId === ex.instanceId &&
      Array.isArray(saved.inputs) && saved.inputs.length === pt.checkpoints.length
      ? Evaluator.evaluateExercise(ex, saved.inputs) : null;
    const previous = restored && restored.status === 'evaluated' ? restored : null;
    const state = {
      submitted: Boolean(previous && !saved.retrying),
      userInputs: previous && !saved.retrying ? saved.inputs.slice() :
        Array.isArray(opts.initialDraft) && opts.initialDraft.length === pt.checkpoints.length
          ? opts.initialDraft.slice() : pt.checkpoints.map(function () { return ''; }),
      evaluation: previous,
      hintShown: false,
      traceVisible: true,
      activeTraceIdx: previous && previous.firstError ? previous.firstError.step - 1 : 0
    };

    function render() {
      const activeStep = state.submitted ? ex.trace[state.activeTraceIdx] : null;
      const highlightLine = activeStep ? activeStep.line : null;
      const errorLine =
        state.submitted && state.evaluation && state.evaluation.firstError
          ? state.evaluation.firstError.line
          : null;

      const trackedHtml = ex.trackedVariables
        .map(function (v) {
          const isTarget = v === pt.targetVar;
          return (
            '<li class="var-chip' + (isTarget ? ' is-target' : '') + '">' +
            escapeHtml(v) +
            (isTarget ? ' <span class="var-target-tag">target</span>' : '') +
            '</li>'
          );
        })
        .join('');

      let predictionRowsHtml = '';
      if (!state.submitted) {
        predictionRowsHtml = pt.checkpoints
          .map(function (cp, idx) {
            return (
              '<tr>' +
              '<td class="checkpoint-label">' + escapeHtml(cp.label) + '</td>' +
              '<td>' +
              '<input type="text" class="prediction-input" data-cp-idx="' + idx + '" ' +
              'value="' + escapeHtml(state.userInputs[idx]) + '" ' +
              'placeholder="' + escapeHtml('Your answer') + '" ' +
              'aria-label="Prediction for ' + escapeHtml(cp.label) + '" autocomplete="off">' +
              '</td>' +
              '</tr>'
            );
          })
          .join('');
      } else {
        predictionRowsHtml = state.evaluation.results
          .map(function (res) {
            const rowClass = res.isFirstError
              ? 'row-first-error'
              : res.isCorrect
              ? 'row-correct'
              : 'row-incorrect';
            const statusText = res.isFirstError
              ? (res.validInput ? 'First Error' : 'Invalid Format')
              : res.isCorrect
              ? 'Correct'
              : (res.validInput ? 'Incorrect' : 'Invalid Format');
            const statusClass = res.isFirstError
              ? 'status-first-error'
              : res.isCorrect
              ? 'status-correct'
              : 'status-incorrect';

            return (
              '<tr class="' + rowClass + '">' +
              '<td class="checkpoint-label">' + escapeHtml(res.label) + '</td>' +
              '<td data-label="Your answer"><code>' + escapeHtml(res.rawInput || '—') + '</code></td>' +
              '<td data-label="Actual"><code>' + escapeHtml(formatAnswerValue(res.expected, pt.valueType)) + '</code></td>' +
              '<td data-label="Result"><span class="eval-badge ' + statusClass + '">' + statusText + '</span></td>' +
              '</tr>'
            );
          })
          .join('');
      }

      let feedbackHtml = '';
      if (state.submitted && state.evaluation) {
        const ev = state.evaluation;
        if (ev.allCorrect) {
          feedbackHtml =
            '<div class="feedback-banner is-success" role="status">' +
            '<p class="feedback-title">Correct</p>' +
            '<p class="feedback-body">All predictions match the values produced by Python. ' + escapeHtml(ev.results[0].explanation) + '</p>' +
            '</div>';
        } else {
          const err = ev.firstError;
          const formatNote = !err.validInput && err.parseError ? ' ' + err.parseError : '';
          feedbackHtml =
            '<div class="feedback-banner is-error" role="status">' +
            '<p class="feedback-title">Incorrect · ' + escapeHtml(err.label) + ' (Step ' + err.step + ', Line ' + err.line + ')</p>' +
            '<p class="feedback-body">' +
            'You entered <code>' + escapeHtml(err.rawInput || '—') + '</code>, but <code>' + escapeHtml(pt.targetVar) + '</code> is <code>' + escapeHtml(formatAnswerValue(err.expected, pt.valueType)) + '</code>.' +
            escapeHtml(formatNote) + ' ' +
            escapeHtml(err.explanation) +
            '</p>' +
            '</div>';
        }
      }

      let traceReviewHtml = '';
      if (state.submitted && state.traceVisible) {
        const step = ex.trace[state.activeTraceIdx];
        const varCols = ex.trackedVariables
          .map(function (v) {
            return '<th><code>' + escapeHtml(v) + '</code></th>';
          })
          .join('');

        const traceRows = ex.trace
          .map(function (s, idx) {
            const isCurrent = idx === state.activeTraceIdx;
            const isErrStep =
              state.evaluation.firstError && s.step === state.evaluation.firstError.step;
            const rowCls =
              (isCurrent ? 'is-current-step ' : '') +
              (isErrStep ? 'is-error-step' : '');

            const changedVars = new Set(
              Evaluator.getStepChanges(s, ex.trackedVariables).map(function (c) {
                return c.variable;
              })
            );

            const cells = ex.trackedVariables
              .map(function (v) {
                const hasVal = Object.prototype.hasOwnProperty.call(s.after, v);
                const cellCls = changedVars.has(v) ? ' class="cell-changed"' : '';
                return '<td' + cellCls + '>' + (hasVal ? '<code>' + escapeHtml(formatPythonValue(s.after[v])) + '</code>' : '<span class="muted-dash">—</span>') + '</td>';
              })
              .join('');

            return (
              '<tr class="' + rowCls + '" data-trace-idx="' + idx + '">' +
              '<td>' + s.step + '</td>' +
              '<td>L' + s.line + '</td>' +
              '<td><code>' + escapeHtml(s.statement) + '</code></td>' +
              cells +
              '</tr>'
            );
          })
          .join('');

        traceReviewHtml =
          '<section class="trace-reveal-panel" aria-label="Execution trace review">' +
          '<div class="trace-reveal-header">' +
          '<div>' +
          '<h3 class="panel-heading" style="margin:0;">Execution Trace</h3>' +
          '<p class="meta-text" style="margin:4px 0 0;">Click any row or use Previous / Next to inspect each step.</p>' +
          '</div>' +
          '<div class="stepper-controls">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-step-prev' + (state.activeTraceIdx === 0 ? ' disabled' : '') + '>&larr; Previous</button>' +
          '<span class="step-counter">Step ' + step.step + ' / ' + ex.trace.length + '</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-step-next' + (state.activeTraceIdx === ex.trace.length - 1 ? ' disabled' : '') + '>Next &rarr;</button>' +
          '</div>' +
          '</div>' +
          '<div class="step-inspector">' +
          '<span class="step-inspector-loc">Step ' + step.step + ' · Line ' + step.line + ': <code>' + escapeHtml(step.statement) + '</code></span>' +
          renderStepChanges(step, ex.trackedVariables) +
          '<p class="step-inspector-exp">' + escapeHtml(step.explanation) + '</p>' +
          '</div>' +
          '<div class="trace-table-wrap">' +
          '<table class="trace-table trace-table-interactive">' +
          '<thead><tr><th>Step</th><th>Line</th><th>Statement</th>' + varCols + '</tr></thead>' +
          '<tbody>' + traceRows + '</tbody>' +
          '</table>' +
          '</div>' +
          '</section>';
      }

      const headingTag = opts.headingLevel === 'h2' ? 'h2' : 'h1';
      const headingId = opts.headingId || 'exercise-detail-heading';
      const headingClass = opts.headingLevel === 'h2' ? 'lab-title' : 'page-title';

      const tableHead = !state.submitted
        ? '<tr><th>Checkpoint</th><th>Your Prediction (<code>' + escapeHtml(pt.targetVar) + '</code>)</th></tr>'
        : '<tr><th>Checkpoint</th><th>Your Answer</th><th>Actual</th><th>Result</th></tr>';

      const actionButtons = !state.submitted
        ? '<div class="prediction-actions">' +
          '<button type="submit" class="btn btn-primary">Submit Predictions</button>' +
          '<button type="button" class="btn btn-secondary" data-clear-inputs>Clear</button>' +
          '<button type="button" class="btn btn-secondary" data-challenge-hint>' + (state.hintShown ? 'Hide hint' : 'Show hint') + '</button>' +
          '</div>' +
          '<p class="form-error-msg" data-form-error role="alert" hidden></p>'
        : '<div class="prediction-actions">' +
          '<button type="button" class="btn btn-primary" data-retry-exercise>Try Again</button>' +
          '<button type="button" class="btn btn-secondary" data-toggle-trace>' + (state.traceVisible ? 'Hide trace' : 'Reveal trace') + '</button>' +
          '</div>';

      container.innerHTML =
        '<div class="lab-shell">' +
        '<div class="lab-header">' +
        '<div class="badge-row">' +
        '<span class="badge badge-topic">' + escapeHtml(ex.topic) + '</span>' +
        '<span class="badge ' + difficultyClass(ex.difficulty) + '">' + escapeHtml(ex.difficulty) + '</span>' +
        '<span class="meta-text">' + (opts.questionNumber || ex.number > 0 ? 'Exercise #' + escapeHtml(opts.questionNumber || ex.number) : 'Challenge') + '</span>' +
        '</div>' +
        '<' + headingTag + ' id="' + headingId + '" class="' + headingClass + '">' + escapeHtml(ex.title) + '</' + headingTag + '>' +
        '<p class="lab-desc">' + escapeHtml(ex.description) + '</p>' +
        '</div>' +

        '<div class="workspace-grid">' +
        '<div class="lab-code-col">' +
        renderCodeBlock(ex.code, opts.questionNumber ? 'challenge_' + opts.questionNumber + '.py' : 'exercise_' + String(ex.number || 1).padStart(2, '0') + '.py', highlightLine, errorLine) +
        '<div class="tracked-bar">' +
        '<span class="tracked-label">Tracked variables:</span>' +
        '<ul class="var-list">' + trackedHtml + '</ul>' +
        '</div>' +
        '</div>' +

        '<div class="panel-card lab-predict-col">' +
        '<h3 class="panel-heading">' + escapeHtml(pt.prompt) + '</h3>' +
        (!state.submitted ? renderAnswerFormat(pt.valueType, ex.trace[pt.checkpoints[0].step - 1].after[pt.targetVar]) : '') +
        (!state.submitted && state.evaluation ? '<p class="meta-text">Previous attempt · ' + (state.evaluation.allCorrect ? 'Correct' : 'Incorrect') + '</p>' : '') +
        (!state.submitted && state.hintShown ? '<div class="notice-box"><strong>Hint:</strong> Trace the code one line at a time. Record ' + escapeHtml(pt.targetVar) + ' at each checkpoint.</div>' : '') +
        '<form class="prediction-form" data-prediction-form novalidate>' +
        '<div class="trace-table-wrap' + (!state.submitted ? ' is-editing' : ' is-reviewed') + '">' +
        '<table class="trace-table">' +
        '<thead>' + tableHead + '</thead>' +
        '<tbody>' + predictionRowsHtml + '</tbody>' +
        '</table>' +
        '</div>' +
        actionButtons +
        '</form>' +
        feedbackHtml +
        '</div>' +
        '</div>' +

        traceReviewHtml +
        '</div>';


      if (!state.submitted) {
        const hint = container.querySelector('[data-challenge-hint]');
        if (hint) hint.addEventListener('click', function () { state.hintShown = !state.hintShown; render(); });
        container.querySelectorAll('.prediction-input').forEach(function (input) {
          input.addEventListener('input', function () {
            const idx = Number(input.getAttribute('data-cp-idx'));
            state.userInputs[idx] = input.value;
            if (typeof opts.onDraftChange === 'function') opts.onDraftChange(state.userInputs.slice());
            const errEl = container.querySelector('[data-form-error]');
            if (errEl) errEl.setAttribute('hidden', '');
          });
        });

        const clearBtn = container.querySelector('[data-clear-inputs]');
        if (clearBtn) {
          clearBtn.addEventListener('click', function () {
            state.userInputs = pt.checkpoints.map(function () { return ''; });
            if (typeof opts.onDraftChange === 'function') opts.onDraftChange(state.userInputs.slice());
            render();
            const firstInput = container.querySelector('.prediction-input');
            if (firstInput) firstInput.focus();
          });
        }

        const form = container.querySelector('[data-prediction-form]');
        if (form) {
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            const evaluation = Evaluator.evaluateExercise(ex, state.userInputs);
            if (evaluation.status === 'incomplete') {
              const errEl = container.querySelector('[data-form-error]');
              if (errEl) {
                errEl.textContent = evaluation.errorMessage;
                errEl.removeAttribute('hidden');
              }
              const firstMissing = evaluation.missingIndices[0];
              const targetInput = container.querySelector('[data-cp-idx="' + firstMissing + '"]');
              if (targetInput) targetInput.focus();
              return;
            }
            if (state.submitted) return;
            if (evaluation.status === 'evaluated') {
              state.evaluation = evaluation;
              state.traceVisible = true;
              state.submitted = true;
              state.activeTraceIdx = evaluation.firstError ? evaluation.firstError.step - 1 : 0;
              if (typeof opts.onEvaluate === 'function') {
                opts.onEvaluate(evaluation, ex);
              }
              render();
            }
          });
        }
      } else {
        const toggleTrace = container.querySelector('[data-toggle-trace]');
        if (toggleTrace) toggleTrace.addEventListener('click', function () { state.traceVisible = !state.traceVisible; render(); });
        const retryBtn = container.querySelector('[data-retry-exercise]');
        if (retryBtn) {
          retryBtn.addEventListener('click', function () {
            state.submitted = false;
            state.userInputs = pt.checkpoints.map(function () { return ''; });
            state.hintShown = false;
            if (typeof opts.onDraftChange === 'function') opts.onDraftChange(state.userInputs.slice());
            state.activeTraceIdx = 0;
            if (typeof opts.onRetry === 'function') opts.onRetry(ex);
            render();
            const firstInput = container.querySelector('.prediction-input');
            if (firstInput) firstInput.focus();
          });
        }

        const prevStepBtn = container.querySelector('[data-step-prev]');
        const nextStepBtn = container.querySelector('[data-step-next]');
        if (prevStepBtn) {
          prevStepBtn.addEventListener('click', function () {
            if (state.activeTraceIdx > 0) {
              state.activeTraceIdx -= 1;
              render();
            }
          });
        }
        if (nextStepBtn) {
          nextStepBtn.addEventListener('click', function () {
            if (state.activeTraceIdx < ex.trace.length - 1) {
              state.activeTraceIdx += 1;
              render();
            }
          });
        }

        container.querySelectorAll('[data-trace-idx]').forEach(function (row) {
          row.addEventListener('click', function () {
            state.activeTraceIdx = Number(row.getAttribute('data-trace-idx'));
            render();
          });
        });
      }
    }

    render();
  }

  function renderTopicView(container, topicSlug) {
    if (!container || !Data) return;
    const topic = Data.TOPICS.find(function (t) {
      return t.slug === topicSlug;
    });
    if (!topic) return;

    const topicExercises = Data.EXERCISES.filter(function (ex) {
      return ex.topic === topic.id;
    });

    const topicTabs = Data.TOPICS.map(function (t) {
      const activeClass = t.slug === topicSlug ? ' is-active' : '';
      return (
        '<a href="#' + t.slug + '" class="topic-tab' + activeClass + '" data-nav="' + t.slug + '">' +
        escapeHtml(t.id) +
        '</a>'
      );
    }).join('');

    container.innerHTML =
      '<div class="topic-tabs" role="navigation" aria-label="Topic sections">' + topicTabs + '</div>' +
      '<div class="topic-header-compact">' +
      '<h1 id="topic-heading" class="page-title">Python ' + escapeHtml(topic.id) + '</h1>' +
      '<p class="section-desc">' + escapeHtml(topic.tagline) + '</p>' +
      '</div>' +
      '<div class="exercise-grid">' + topicExercises.map(renderExerciseCard).join('') + '</div>';
  }

  const filterState = {
    topic: 'All',
    difficulty: 'All'
  };

  function renderExerciseCard(ex) {
    return (
      '<article class="exercise-card">' +
      '<div class="badge-row">' +
      '<span class="badge badge-topic">' + escapeHtml(ex.topic) + '</span>' +
      '<span class="badge ' + difficultyClass(ex.difficulty) + '">' + escapeHtml(ex.difficulty) + '</span>' +
      '</div>' +
      '<h3 class="exercise-card-title">#' + ex.number + ' ' + escapeHtml(ex.title) + '</h3>' +
      '<p class="exercise-card-desc">' + escapeHtml(ex.description) + '</p>' +
      '<div class="exercise-card-footer">' +
      '<span>' + ex.predictionTask.checkpoints.length + ' checkpoints · ' + ex.trace.length + ' steps</span>' +
      '<a href="#exercise/' + encodeURIComponent(ex.id) + '" class="btn btn-primary btn-sm" data-nav="exercise/' + escapeHtml(ex.id) + '">Start Practising</a>' +
      '</div>' +
      '</article>'
    );
  }

  function renderExercisesDirectory(filtersEl, listEl) {
    if (!filtersEl || !listEl || !Data) return;

    const topics = ['All', 'Loops', 'Strings', 'Lists'];
    const difficulties = ['All', 'Easy', 'Medium', 'Challenging'];

    const topicBtns = topics
      .map(function (t) {
        const pressed = filterState.topic === t ? 'true' : 'false';
        return '<button type="button" class="filter-btn" data-filter-topic="' + t + '" aria-pressed="' + pressed + '">' + t + '</button>';
      })
      .join('');

    const diffBtns = difficulties
      .map(function (d) {
        const pressed = filterState.difficulty === d ? 'true' : 'false';
        return '<button type="button" class="filter-btn" data-filter-diff="' + d + '" aria-pressed="' + pressed + '">' + d + '</button>';
      })
      .join('');

    filtersEl.innerHTML =
      '<div class="filter-group"><span class="filter-label">Topic:</span>' + topicBtns + '</div>' +
      '<div class="filter-group"><span class="filter-label">Difficulty:</span>' + diffBtns + '</div>';

    const filtered = Data.EXERCISES.filter(function (ex) {
      const matchTopic = filterState.topic === 'All' || ex.topic === filterState.topic;
      const matchDiff = filterState.difficulty === 'All' || ex.difficulty === filterState.difficulty;
      return matchTopic && matchDiff;
    });

    listEl.innerHTML = filtered.length
      ? filtered.map(renderExerciseCard).join('')
      : '<p class="section-desc">No exercises match the selected filters.</p>';

    filtersEl.querySelectorAll('[data-filter-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterState.topic = btn.getAttribute('data-filter-topic');
        renderExercisesDirectory(filtersEl, listEl);
      });
    });

    filtersEl.querySelectorAll('[data-filter-diff]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterState.difficulty = btn.getAttribute('data-filter-diff');
        renderExercisesDirectory(filtersEl, listEl);
      });
    });
  }

  function renderExerciseDetail(container, exerciseId) {
    if (!container || !Data) return;
    const index = Data.EXERCISES.findIndex(function (e) {
      return e.id === exerciseId;
    });

    if (index < 0) {
      container.innerHTML =
        '<div class="panel-card">' +
        '<h1 id="exercise-detail-heading" class="page-title">Exercise not found</h1>' +
        '<p class="section-desc" style="margin-bottom:16px;">The requested exercise does not exist.</p>' +
        '<a href="#exercises" class="btn btn-primary" data-nav="exercises">Browse All Exercises</a>' +
        '</div>';
      return;
    }

    const ex = Data.EXERCISES[index];
    const prevEx = index > 0 ? Data.EXERCISES[index - 1] : null;
    const nextEx = index < Data.EXERCISES.length - 1 ? Data.EXERCISES[index + 1] : null;

    const prevBtn = prevEx
      ? '<a href="#exercise/' + encodeURIComponent(prevEx.id) + '" class="btn btn-secondary" data-nav="exercise/' + escapeHtml(prevEx.id) + '">&larr; #' + prevEx.number + ' ' + escapeHtml(prevEx.title) + '</a>'
      : '<span></span>';

    const nextBtn = nextEx
      ? '<a href="#exercise/' + encodeURIComponent(nextEx.id) + '" class="btn btn-primary" data-nav="exercise/' + escapeHtml(nextEx.id) + '">Next: #' + nextEx.number + ' ' + escapeHtml(nextEx.title) + ' &rarr;</a>'
      : '<a href="#exercises" class="btn btn-secondary" data-nav="exercises">All Exercises</a>';

    container.innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb">' +
      '<a href="#exercises" data-nav="exercises">Exercises</a>' +
      '<span aria-hidden="true">/</span>' +
      '<a href="#' + ex.topic.toLowerCase() + '" data-nav="' + ex.topic.toLowerCase() + '">' + escapeHtml(ex.topic) + '</a>' +
      '<span aria-hidden="true">/</span>' +
      '<span aria-current="page">#' + ex.number + ' ' + escapeHtml(ex.title) + '</span>' +
      '</nav>' +
      '<div id="detail-lab-mount"></div>' +
      '<div class="exercise-nav-footer">' + prevBtn + nextBtn + '</div>';

    mountInteractiveLab(container.querySelector('#detail-lab-mount'), ex, {
      headingLevel: 'h1',
      headingId: 'exercise-detail-heading'
    });
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.ExercisesUI = {
    tokenizePythonLine: tokenizePythonLine,
    highlightPythonLine: highlightPythonLine,
    formatPythonValue: formatPythonValue,
    renderCodeBlock: renderCodeBlock,
    renderAnswerFormat: renderAnswerFormat,
    formatAnswerValue: formatAnswerValue,
    mountInteractiveLab: mountInteractiveLab,
    renderTopicView: renderTopicView,
    renderExercisesDirectory: renderExercisesDirectory,
    renderExerciseDetail: renderExerciseDetail
  };
})(window);
