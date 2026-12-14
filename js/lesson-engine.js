/*
 * Python Trace — 6-Stage Interactive Lesson & Curriculum Engine
 * Learn -> Worked Example -> Guided Practice -> Implementation -> Independent Challenge -> Review
 */

(function (global) {
  'use strict';

  const PT = global.PythonTrace || {};
  const Curriculum = PT.Curriculum;
  const Evaluator = PT.Evaluator;
  const ExercisesUI = PT.ExercisesUI;
  const QGen = PT.QuestionGenerator;

  const STAGES = [
    { key: 'learn', label: '1. Learn' },
    { key: 'example', label: '2. Example' },
    { key: 'guided', label: '3. Guided Practice' },
    { key: 'implement', label: '4. Implement' },
    { key: 'challenge', label: '5. Challenge' }
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPythonValue(val) {
    if (typeof val === 'string') return '"' + val + '"';
    if (Array.isArray(val)) return '[' + val.map(formatPythonValue).join(', ') + ']';
    return String(val);
  }

  function renderTopicCurriculum(container, topicSlug) {
    if (!container || !Curriculum) return;
    const topicMeta = Curriculum.TOPICS_META.find(function (t) {
      return t.slug === topicSlug;
    });
    if (!topicMeta) return;

    const lessons = Curriculum.LESSONS.filter(function (l) {
      return l.topicSlug === topicSlug;
    });

    const topicTabs = Curriculum.TOPICS_META.map(function (t) {
      const cls = t.slug === topicSlug ? ' is-active' : '';
      return '<a href="#' + t.slug + '" class="topic-tab' + cls + '" data-nav="' + t.slug + '">' + escapeHtml(t.name) + '</a>';
    }).join('');

    const cardsHtml = lessons
      .map(function (lesson) {
        return (
          '<article class="lesson-card">' +
          '<div class="lesson-card-top">' +
          '<span class="badge badge-topic">Lesson ' + lesson.number + '</span>' +
          '<span class="meta-text">5 stages</span>' +
          '</div>' +
          '<h2 class="lesson-card-title">' + escapeHtml(lesson.title) + '</h2>' +
          '<p class="lesson-card-desc">' + escapeHtml(lesson.summary) + '</p>' +
          '<div class="lesson-card-actions">' +
          '<a href="#lesson/' + escapeHtml(topicSlug) + '/' + encodeURIComponent(lesson.id) + '" class="btn btn-primary btn-sm" data-nav="lesson/' + escapeHtml(topicSlug) + '/' + escapeHtml(lesson.id) + '">Start Lesson</a>' +
          '<a href="#lesson/' + escapeHtml(topicSlug) + '/' + encodeURIComponent(lesson.id) + '/challenge" class="btn btn-secondary btn-sm" data-nav="lesson/' + escapeHtml(topicSlug) + '/' + escapeHtml(lesson.id) + '/challenge">Practice Challenge</a>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="topic-tabs" role="navigation" aria-label="Switch Python topic">' + topicTabs + '</div>' +
      '<div class="topic-header-compact">' +
      '<h1 id="topic-heading" class="page-title">' + escapeHtml(topicMeta.name) + '</h1>' +
      '<p class="section-desc">' + escapeHtml(topicMeta.intro) + '</p>' +
      '</div>' +
      '<div class="lesson-grid">' + cardsHtml + '</div>';
  }

  function renderLesson(container, topicSlug, lessonId, initialStage) {
    if (!container || !Curriculum) return;
    const lesson = Curriculum.LESSONS.find(function (l) {
      return l.topicSlug === topicSlug && l.id === lessonId;
    });

    if (!lesson) {
      container.innerHTML =
        '<div class="panel-card">' +
        '<h1 id="lesson-heading" class="page-title">Lesson not found</h1>' +
        '<p class="section-desc" style="margin-bottom:16px;">The requested lesson does not exist.</p>' +
        '<a href="#' + escapeHtml(topicSlug || 'loops') + '" class="btn btn-primary" data-nav="' + escapeHtml(topicSlug || 'loops') + '">Back to Topic</a>' +
        '</div>';
      return;
    }

    const validStage = STAGES.some(function (s) { return s.key === initialStage; }) ? initialStage : 'learn';
    const state = {
      stage: validStage,
      exampleStepIdx: 0,
      guidedInput: '',
      guidedHintShown: false,
      guidedResult: null,
      implInputs: lesson.implement.slots.map(function () { return ''; }),
      implHintShown: false,
      implResult: null,
      implSolutionShown: false,
      challengeDiff: 'All',
      currentChallenge: null
    };

    function renderStageBar() {
      return (
        '<nav class="stage-bar" aria-label="Lesson stages">' +
        STAGES.map(function (s) {
          const isCurrent = s.key === state.stage;
          return (
            '<button type="button" class="stage-pill' + (isCurrent ? ' is-active' : '') + '" ' +
            'data-stage="' + s.key + '" aria-current="' + (isCurrent ? 'step' : 'false') + '">' +
            escapeHtml(s.label) +
            '</button>'
          );
        }).join('') +
        '</nav>'
      );
    }

    function renderLearnStage() {
      const L = lesson.learn;
      return (
        '<div class="stage-card">' +
        '<div class="learn-grid">' +
        '<div class="learn-item"><h3>What it is</h3><p>' + escapeHtml(L.what) + '</p></div>' +
        '<div class="learn-item"><h3>Why it is used</h3><p>' + escapeHtml(L.why) + '</p></div>' +
        '<div class="learn-item"><h3>How it works</h3><p>' + escapeHtml(L.how) + '</p></div>' +
        '<div class="learn-item"><h3>When to use it</h3><p>' + escapeHtml(L.when) + '</p></div>' +
        '</div>' +
        '<div class="mistake-callout"><strong>Common beginner mistake:</strong> ' + escapeHtml(L.mistake) + '</div>' +
        '<div style="margin-top:18px;">' +
        ExercisesUI.renderCodeBlock(L.miniCode, 'concept_preview.py', null, null) +
        '</div>' +
        '<div class="stage-nav-footer">' +
        '<a href="#' + escapeHtml(topicSlug) + '" class="btn btn-secondary" data-nav="' + escapeHtml(topicSlug) + '">&larr; Back to ' + escapeHtml(lesson.topicName) + '</a>' +
        '<button type="button" class="btn btn-primary" data-go-stage="example">Continue to Worked Example &rarr;</button>' +
        '</div>' +
        '</div>'
      );
    }

    function renderExampleStage() {
      const ex = lesson.example;
      const step = ex.steps[state.exampleStepIdx];
      const varCells = ex.tracked
        .map(function (v) {
          const has = Object.prototype.hasOwnProperty.call(step.after, v);
          return '<td><code>' + escapeHtml(v) + '</code></td><td>' + (has ? '<code>' + escapeHtml(formatPythonValue(step.after[v])) + '</code>' : '<span class="muted-dash">not set yet</span>') + '</td>';
        })
        .map(function (rowHtml) { return '<tr>' + rowHtml + '</tr>'; })
        .join('');

      return (
        '<div class="stage-card">' +
        '<h2 class="panel-heading" style="margin-bottom:14px;">Worked Example: ' + escapeHtml(ex.title) + '</h2>' +
        '<div class="workspace-grid">' +
        '<div>' +
        ExercisesUI.renderCodeBlock(ex.code, 'worked_example.py', step.line, null) +
        '</div>' +
        '<div class="panel-card">' +
        '<div class="stepper-controls" style="margin-bottom:14px;justify-content:space-between;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-ex-prev' + (state.exampleStepIdx === 0 ? ' disabled' : '') + '>&larr; Previous</button>' +
        '<span class="step-counter">Step ' + step.step + ' / ' + ex.steps.length + '</span>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-ex-next' + (state.exampleStepIdx === ex.steps.length - 1 ? ' disabled' : '') + '>Next &rarr;</button>' +
        '</div>' +
        '<div class="step-inspector">' +
        '<span class="step-inspector-loc">Line ' + step.line + ': <code>' + escapeHtml(step.statement) + '</code></span>' +
        '<p class="step-inspector-exp">' + escapeHtml(step.reasoning) + '</p>' +
        '</div>' +
        '<div class="trace-table-wrap">' +
        '<table class="trace-table"><thead><tr><th>Variable</th><th>Value after step</th></tr></thead><tbody>' + varCells + '</tbody></table>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="learn">&larr; Revisit Lesson</button>' +
        '<button type="button" class="btn btn-primary" data-go-stage="guided">Continue to Guided Practice &rarr;</button>' +
        '</div>' +
        '</div>'
      );
    }

    function renderGuidedStage() {
      const g = lesson.guided;
      let feedback = '';
      if (state.guidedResult) {
        feedback = state.guidedResult.correct
          ? '<div class="feedback-banner is-success" role="status"><p class="feedback-title">Correct!</p><p class="feedback-body">' + escapeHtml(g.explanation) + '</p></div>'
          : '<div class="feedback-banner is-error" role="status"><p class="feedback-title">Not quite right.</p><p class="feedback-body">' + escapeHtml(state.guidedResult.message) + ' ' + escapeHtml(g.explanation) + '</p></div>';
      }

      const hintBox = state.guidedHintShown
        ? '<div class="notice-box"><strong>Hint:</strong> ' + escapeHtml(g.hint) + '</div>'
        : '';

      return (
        '<div class="stage-card">' +
        '<h2 class="panel-heading">Guided Practice</h2>' +
        '<p class="section-desc" style="margin-bottom:16px;">' + escapeHtml(g.prompt) + '</p>' +
        '<div class="workspace-grid">' +
        '<div>' + ExercisesUI.renderCodeBlock(g.codeBefore, 'guided_practice.py', null, null) + '</div>' +
        '<div class="panel-card">' +
        '<form data-guided-form novalidate>' +
        '<label for="guided-input" class="panel-heading" style="display:block;">' + escapeHtml(g.question) + '</label>' +
        '<input id="guided-input" type="text" class="prediction-input" value="' + escapeHtml(state.guidedInput) + '" placeholder="' + escapeHtml(g.placeholder) + '" autocomplete="off">' +
        '<div class="prediction-actions">' +
        '<button type="submit" class="btn btn-primary">Check Answer</button>' +
        '<button type="button" class="btn btn-secondary" data-guided-hint>Hint</button>' +
        (state.guidedResult ? '<button type="button" class="btn btn-secondary" data-guided-retry>Retry</button>' : '') +
        '</div>' +
        '</form>' +
        hintBox +
        feedback +
        '</div>' +
        '</div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="example">&larr; Back to Example</button>' +
        '<button type="button" class="btn btn-primary" data-go-stage="implement">Continue to Implementation &rarr;</button>' +
        '</div>' +
        '</div>'
      );
    }

    function checkImplementation() {
      const imp = lesson.implement;
      const trimmedLines = state.implInputs.map(function (s) { return s.trim(); });
      if (trimmedLines.some(function (l) { return l === ''; })) {
        return { status: 'incomplete', message: 'Fill in every code line before checking.' };
      }

      for (let c = 0; c < imp.commonChecks.length; c++) {
        const chk = imp.commonChecks[c];
        const rx = new RegExp(chk.pattern);
        if (trimmedLines.some(function (l) { return rx.test(l); })) {
          return { status: 'incorrect', message: chk.feedback };
        }
      }

      const matched = imp.acceptedPatterns.some(function (patternSet) {
        if (patternSet.length !== trimmedLines.length) return false;
        return patternSet.every(function (pat, idx) {
          return new RegExp(pat).test(trimmedLines[idx]);
        });
      });

      if (matched) {
        return {
          status: 'correct',
          message: 'Your implementation matches the expected Python logic (' + imp.verifiedResult + ').'
        };
      }

      return {
        status: 'incorrect',
        message: 'Check your syntax, variable names, or loop bounds against the hint.'
      };
    }

    function renderImplementStage() {
      const imp = lesson.implement;
      const slotsHtml = imp.slots
        .map(function (slot, idx) {
          return (
            '<div class="impl-slot">' +
            '<label class="impl-label" for="impl-slot-' + idx + '">' + escapeHtml(slot.label) + '</label>' +
            '<input id="impl-slot-' + idx + '" type="text" class="prediction-input impl-code-input" data-impl-idx="' + idx + '" ' +
            'value="' + escapeHtml(state.implInputs[idx]) + '" placeholder="' + escapeHtml(slot.placeholder) + '" autocomplete="off" spellcheck="false">' +
            '</div>'
          );
        })
        .join('');

      let feedback = '';
      if (state.implResult) {
        if (state.implResult.status === 'correct') {
          feedback = '<div class="feedback-banner is-success" role="status"><p class="feedback-title">Implementation Verified</p><p class="feedback-body">' + escapeHtml(state.implResult.message) + '</p></div>';
        } else {
          feedback = '<div class="feedback-banner is-error" role="status"><p class="feedback-title">Needs Adjustment</p><p class="feedback-body">' + escapeHtml(state.implResult.message) + '</p></div>';
        }
      }

      const hintBox = state.implHintShown
        ? '<div class="notice-box"><strong>Hint:</strong> ' + escapeHtml(imp.hint) + '</div>'
        : '';

      const solBox = state.implSolutionShown
        ? '<div style="margin-top:14px;">' + ExercisesUI.renderCodeBlock(imp.starterBefore + '\n' + imp.solution.join('\n') + '\n' + imp.starterAfter, 'reference_solution.py', null, null) + '</div>'
        : '';

      return (
        '<div class="stage-card">' +
        '<h2 class="panel-heading">Implement the Concept</h2>' +
        '<p class="section-desc" style="margin-bottom:8px;">' + escapeHtml(imp.prompt) + '</p>' +
        '<p class="meta-text" style="margin-bottom:16px;">Structured code-completion check (verified offline against Python 3 reference solutions without eval).</p>' +
        '<div class="workspace-grid">' +
        '<div>' + ExercisesUI.renderCodeBlock(imp.starterBefore + '\n# ... your code here ...\n' + imp.starterAfter, 'implement_task.py', null, null) + '</div>' +
        '<div class="panel-card">' +
        '<form data-impl-form novalidate>' +
        slotsHtml +
        '<div class="prediction-actions">' +
        '<button type="submit" class="btn btn-primary">Check Implementation</button>' +
        '<button type="button" class="btn btn-secondary" data-impl-hint>Hint</button>' +
        '<button type="button" class="btn btn-secondary" data-impl-solution>Show Solution</button>' +
        (state.implResult ? '<button type="button" class="btn btn-secondary" data-impl-retry>Retry</button>' : '') +
        '</div>' +
        '</form>' +
        hintBox +
        feedback +
        solBox +
        '</div>' +
        '</div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="guided">&larr; Back to Guided Practice</button>' +
        '<button type="button" class="btn btn-primary" data-go-stage="challenge">Continue to Independent Challenge &rarr;</button>' +
        '</div>' +
        '</div>'
      );
    }

    function ensureChallenge() {
      if (!state.currentChallenge && QGen) {
        state.currentChallenge = QGen.generateQuestion({
          topicSlug: topicSlug,
          difficulty: state.challengeDiff
        });
      }
    }

    function renderChallengeStage() {
      ensureChallenge();
      const diffs = ['All', 'Easy', 'Medium', 'Challenging'];
      const diffBtns = diffs
        .map(function (d) {
          return '<button type="button" class="filter-btn" data-ch-diff="' + d + '" aria-pressed="' + (state.challengeDiff === d ? 'true' : 'false') + '">' + d + '</button>';
        })
        .join('');

      return (
        '<div class="stage-card">' +
        '<div class="challenge-toolbar">' +
        '<div class="filter-group"><span class="filter-label">Difficulty:</span>' + diffBtns + '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-new-variation>New Question Variation</button>' +
        '</div>' +
        '<div id="lesson-challenge-mount"></div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="implement">&larr; Back to Implementation</button>' +
        '<a href="#' + escapeHtml(topicSlug) + '" class="btn btn-secondary" data-nav="' + escapeHtml(topicSlug) + '">Return to ' + escapeHtml(lesson.topicName) + '</a>' +
        '</div>' +
        '</div>'
      );
    }

    function render() {
      let bodyHtml = '';
      if (state.stage === 'learn') bodyHtml = renderLearnStage();
      else if (state.stage === 'example') bodyHtml = renderExampleStage();
      else if (state.stage === 'guided') bodyHtml = renderGuidedStage();
      else if (state.stage === 'implement') bodyHtml = renderImplementStage();
      else if (state.stage === 'challenge') bodyHtml = renderChallengeStage();

      container.innerHTML =
        '<nav class="breadcrumb" aria-label="Breadcrumb">' +
        '<a href="#home" data-nav="home">Home</a>' +
        '<span aria-hidden="true">/</span>' +
        '<a href="#' + escapeHtml(topicSlug) + '" data-nav="' + escapeHtml(topicSlug) + '">' + escapeHtml(lesson.topicName) + '</a>' +
        '<span aria-hidden="true">/</span>' +
        '<span aria-current="page">Lesson ' + lesson.number + ': ' + escapeHtml(lesson.title) + '</span>' +
        '</nav>' +
        '<div class="lesson-header">' +
        '<h1 id="lesson-heading" class="page-title">' + escapeHtml(lesson.title) + '</h1>' +
        '<p class="section-desc">' + escapeHtml(lesson.summary) + '</p>' +
        '</div>' +
        renderStageBar() +
        bodyHtml;

      // Bind stage navigation
      container.querySelectorAll('[data-stage], [data-go-stage]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.stage = btn.getAttribute('data-stage') || btn.getAttribute('data-go-stage');
          render();
          global.scrollTo(0, 0);
        });
      });

      // Stage 2: Example stepper
      const exPrev = container.querySelector('[data-ex-prev]');
      const exNext = container.querySelector('[data-ex-next]');
      if (exPrev) {
        exPrev.addEventListener('click', function () {
          if (state.exampleStepIdx > 0) {
            state.exampleStepIdx -= 1;
            render();
          }
        });
      }
      if (exNext) {
        exNext.addEventListener('click', function () {
          if (state.exampleStepIdx < lesson.example.steps.length - 1) {
            state.exampleStepIdx += 1;
            render();
          }
        });
      }

      // Stage 3: Guided practice
      const guidedInput = container.querySelector('#guided-input');
      if (guidedInput) {
        guidedInput.addEventListener('input', function () {
          state.guidedInput = guidedInput.value;
        });
      }
      const guidedHintBtn = container.querySelector('[data-guided-hint]');
      if (guidedHintBtn) {
        guidedHintBtn.addEventListener('click', function () {
          state.guidedHintShown = !state.guidedHintShown;
          render();
        });
      }
      const guidedRetryBtn = container.querySelector('[data-guided-retry]');
      if (guidedRetryBtn) {
        guidedRetryBtn.addEventListener('click', function () {
          state.guidedInput = '';
          state.guidedResult = null;
          render();
        });
      }
      const guidedForm = container.querySelector('[data-guided-form]');
      if (guidedForm) {
        guidedForm.addEventListener('submit', function (e) {
          e.preventDefault();
          const g = lesson.guided;
          const parsed = Evaluator.parsePrediction(state.guidedInput, g.valueType);
          if (!parsed.valid) {
            state.guidedResult = { correct: false, message: parsed.errorReason };
          } else if (Evaluator.valuesEqual(parsed.value, g.expected)) {
            state.guidedResult = { correct: true, message: '' };
          } else {
            state.guidedResult = { correct: false, message: 'You answered ' + state.guidedInput.trim() + ', expected ' + formatPythonValue(g.expected) + '.' };
          }
          render();
        });
      }

      // Stage 4: Implementation
      container.querySelectorAll('[data-impl-idx]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          state.implInputs[Number(inp.getAttribute('data-impl-idx'))] = inp.value;
        });
      });
      const implHintBtn = container.querySelector('[data-impl-hint]');
      if (implHintBtn) {
        implHintBtn.addEventListener('click', function () {
          state.implHintShown = !state.implHintShown;
          render();
        });
      }
      const implSolBtn = container.querySelector('[data-impl-solution]');
      if (implSolBtn) {
        implSolBtn.addEventListener('click', function () {
          state.implSolutionShown = !state.implSolutionShown;
          render();
        });
      }
      const implRetryBtn = container.querySelector('[data-impl-retry]');
      if (implRetryBtn) {
        implRetryBtn.addEventListener('click', function () {
          state.implInputs = lesson.implement.slots.map(function () { return ''; });
          state.implResult = null;
          state.implSolutionShown = false;
          render();
        });
      }
      const implForm = container.querySelector('[data-impl-form]');
      if (implForm) {
        implForm.addEventListener('submit', function (e) {
          e.preventDefault();
          state.implResult = checkImplementation();
          render();
        });
      }

      // Stage 5: Challenge mount & variation controls
      if (state.stage === 'challenge') {
        const mountEl = container.querySelector('#lesson-challenge-mount');
        if (mountEl && state.currentChallenge) {
          ExercisesUI.mountInteractiveLab(mountEl, state.currentChallenge, {
            headingLevel: 'h2',
            headingId: 'challenge-heading'
          });
        }
        container.querySelectorAll('[data-ch-diff]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            state.challengeDiff = btn.getAttribute('data-ch-diff');
            state.currentChallenge = QGen.generateQuestion({
              topicSlug: topicSlug,
              difficulty: state.challengeDiff
            });
            render();
          });
        });
        const newVarBtn = container.querySelector('[data-new-variation]');
        if (newVarBtn) {
          newVarBtn.addEventListener('click', function () {
            state.currentChallenge = QGen.generateQuestion({
              topicSlug: topicSlug,
              difficulty: state.challengeDiff
            });
            render();
          });
        }
      }
    }

    render();
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.LessonEngine = {
    renderTopicCurriculum: renderTopicCurriculum,
    renderLesson: renderLesson
  };
})(window);
