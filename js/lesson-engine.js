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
    { key: 'example', label: '2. Worked Example' },
    { key: 'guided', label: '3. Guided Practice' },
    { key: 'implement', label: '4. Implementation' },
    { key: 'challenge', label: '5. Challenge' },
    { key: 'review', label: '6. Review & Improvement' }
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
    if (ExercisesUI && typeof ExercisesUI.formatPythonValue === 'function') {
      return ExercisesUI.formatPythonValue(val);
    }
    if (typeof val === 'string') return '"' + val + '"';
    if (Array.isArray(val)) return '[' + val.map(formatPythonValue).join(', ') + ']';
    return String(val);
  }

  const SYNTAX_GUIDE = {
    'loops-for-range': 'for i in range(start, stop, step): runs for each generated value. The stop is excluded and step cannot be zero.',
    'loops-while': 'while condition: tests before each pass. Indent the body and update the condition variable so the loop can finish.',
    'loops-break-continue': 'break exits the nearest loop. continue skips the rest of the current pass. Both are written inside the loop body.',
    'loops-nested': 'Indent the inner loop inside the outer loop. The inner sequence starts again for each outer iteration.',
    'strings-indexing': 'text[0] reads the first character and text[-1] reads the last. An index outside the string raises IndexError.',
    'strings-iteration': 'for ch in text: assigns one character at a time. result += ch builds a new string by appending at the end.',
    'strings-reassignment': 'Strings cannot be changed by index. Assign a new string with text = expression or use += to build a result.',
    'lists-basics': 'items[i] reads an element. items[i] = value replaces it in the same list. The first index is 0.',
    'lists-append': 'items.append(value) adds one element at the end and returns None. Use a condition to append only selected values.',
    'lists-operations': 'Update a running total before appending it to a list if the log should include the new total.'
  };

  const COMPLETED_KEY = 'pt_completed_lessons';

  const TOPIC_OBJECTIVES = {
    loops: [
      'How for loops iterate over range(start, stop, step) and sequences',
      'Why range() excludes the stop value and how loop variables update',
      'How while loop conditions terminate (including final exit values)',
      'Controlling flow with break, continue, and nested loop pairs'
    ],
    strings: [
      'Zero-based positive indexing and negative indexing from the end',
      'Iterating character by character and building strings in order',
      'Why Python strings are immutable and require reassignment',
      'Safely checking character properties like isdigit() in loops'
    ],
    lists: [
      'Creating lists, reading elements by index, and mutating in-place',
      'Growing lists dynamically with append() inside loops',
      'Filtering and accumulating running totals into new lists',
      'Avoiding common index-out-of-range and mutation pitfalls'
    ]
  };

  function getCompletedLessons() {
    try {
      const raw = global.sessionStorage.getItem(COMPLETED_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function markLessonCompleted(lessonId) {
    try {
      const list = getCompletedLessons();
      if (list.indexOf(lessonId) === -1) {
        list.push(lessonId);
        global.sessionStorage.setItem(COMPLETED_KEY, JSON.stringify(list));
      }
    } catch (e) {
      // Ignore storage errors
    }
  }

  const TOPIC_TO_NOTES = {
    loops: 'notes/loops',
    strings: 'notes/strings',
    lists: 'notes/lists'
  };

  function renderCurriculumExplorer(container) {
    if (!container) return;
    const cards = Curriculum.TOPICS_META.map(function (topic) {
      return '<article class="curriculum-track-card"><h2 class="curriculum-track-title">' +
        escapeHtml(topic.name) + '</h2><p class="section-desc">' + escapeHtml(topic.intro) +
        '</p><a class="btn btn-primary" href="#' + topic.slug + '" data-nav="' + topic.slug +
        '">Explore lessons</a></article>';
    }).join('');
    container.innerHTML = '<div class="section-header"><p class="eyebrow">Learn</p>' +
      '<h1 class="page-title">Python topics</h1><p class="section-desc">Explore loops, strings and lists through worked examples and practice.</p></div>' +
      '<div class="curriculum-tracks-stack">' + cards + '</div>';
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
    const completed = getCompletedLessons();
    const completedCount = lessons.filter(function (l) {
      return completed.indexOf(l.id) !== -1;
    }).length;
    const pct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

    const objectives = TOPIC_OBJECTIVES[topicSlug] || [];
    const objectivesHtml = objectives
      .map(function (obj) {
        return '<li>' + escapeHtml(obj) + '</li>';
      })
      .join('');

    const rowsHtml = lessons
      .map(function (lesson) {
        const isDone = completed.indexOf(lesson.id) !== -1;
        const numLabel = String(lesson.number).padStart(2, '0');
        return (
          '<article class="lesson-row' + (isDone ? ' is-completed' : '') + '">' +
          '<div class="lesson-row-num" aria-hidden="true">' + numLabel + '</div>' +
          '<div class="lesson-row-main">' +
          '<div class="lesson-row-head">' +
          '<h2 class="lesson-row-title">' + escapeHtml(lesson.title) + '</h2>' +
          (isDone ? '<span class="badge badge-easy">Completed</span>' : '<span class="meta-text">6 stages</span>') +
          '</div>' +
          '<p class="lesson-row-desc">' + escapeHtml(lesson.summary) + '</p>' +
          '</div>' +
          '<div class="lesson-row-actions">' +
          '<a href="#lesson/' + escapeHtml(topicSlug) + '/' + encodeURIComponent(lesson.id) + '" class="btn btn-primary btn-sm" data-nav="lesson/' + escapeHtml(topicSlug) + '/' + escapeHtml(lesson.id) + '">' + (isDone ? 'Revisit Lesson' : 'Start Lesson') + '</a>' +
          '<a href="#lesson/' + escapeHtml(topicSlug) + '/' + encodeURIComponent(lesson.id) + '/challenge" class="btn btn-secondary btn-sm" data-nav="lesson/' + escapeHtml(topicSlug) + '/' + escapeHtml(lesson.id) + '/challenge">Challenge</a>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    container.innerHTML =
      '<div class="topic-overview-grid">' +
      '<div class="topic-header-block">' +
      '<p class="eyebrow">Python Curriculum</p>' +
      '<h1 id="topic-heading" class="page-title">' + escapeHtml(topicMeta.name) + '</h1>' +
      '<p class="section-desc">' + escapeHtml(topicMeta.intro) + '</p>' +
      '<div class="topic-progress-box">' +
      '<div class="topic-progress-meta">' +
      '<span class="topic-progress-label">Session Progress</span>' +
      '<span class="topic-progress-count">' + completedCount + ' / ' + lessons.length + ' lessons completed</span>' +
      '</div>' +
      '<div class="studio-progress-track"><div class="studio-progress-fill" style="width:' + pct + '%;"></div></div>' +
      '</div>' +
      '</div>' +
      '<aside class="topic-objectives-card" aria-label="Learning objectives">' +
      '<h2 class="panel-heading">What you will understand</h2>' +
      '<ul class="objectives-list">' + objectivesHtml + '</ul>' +
      '</aside>' +
      '</div>' +
      '<div class="lesson-rows-list">' + rowsHtml + '</div>';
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
      implCode: lesson.implement.starterBefore + '\n',
      implBusy: false,
      implHintShown: false,
      implResult: null,
      implSolutionShown: false,
      challengeDiff: 'All',
      currentChallenge: null,
      revisionChallenge: null,
      revisionInput: '',
      revisionResult: null,
      performance: {
        stagesVisited: new Set([validStage]),
        exampleMaxStep: 1,
        guidedAttempts: 0,
        guidedCorrect: false,
        guidedMistakes: [],
        implAttempts: 0,
        implCorrect: false,
        implMistakes: [],
        challengeAttempts: 0,
        challengeCorrectRuns: 0,
        challengeMistakes: []
      }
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
        '<div class="notice-box"><strong>Syntax and rules</strong><p>' + escapeHtml(SYNTAX_GUIDE[lesson.id] || '') + '</p></div>' +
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

    function renderImplementStage() {
      const imp = lesson.implement;
      return '<div class="stage-card implementation-stage">' +
        '<h2 class="panel-heading">Implementation</h2>' +
        '<p class="section-desc">' + escapeHtml(imp.prompt) + '</p>' +
        '<p class="meta-text">Keep the required result variable from the problem. Write your own logic below.</p>' +
        '<details class="impl-help"><summary>Hint</summary><p>' + escapeHtml(imp.hint) + '</p></details>' +
        '<form data-impl-form novalidate>' +
        '<label class="impl-label" for="impl-editor">Python code</label>' +
        '<div class="impl-editor-wrap"><div class="impl-gutter" aria-hidden="true"></div>' +
        '<div class="impl-input-area"><pre class="impl-highlight" aria-hidden="true"></pre><textarea id="impl-editor" class="impl-code-input" data-impl-editor rows="16" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off">' +
        '</textarea></div></div>' +
        '<p class="meta-text">Tab inserts four spaces. Shift + Tab removes indentation. Press Escape then Tab to leave the editor.</p>' +
        '<div class="prediction-actions">' +
        '<button type="button" class="btn btn-secondary" data-impl-run>Run Code</button>' +
        '<button type="submit" class="btn btn-primary">Submit Solution</button>' +
        '<button type="button" class="btn btn-secondary" data-impl-reset>Reset Code</button>' +
        '<button type="button" class="btn btn-secondary" data-impl-reveal aria-expanded="false">Reveal Solution</button>' +
        '</div></form>' +
        '<div class="impl-results" role="status" aria-live="polite">Python loads when this stage opens.</div>' +
        '<div class="impl-solution" hidden></div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="guided">← Guided Practice</button>' +
        '<button type="button" class="btn btn-primary" data-go-stage="challenge">Continue to Challenge →</button>' +
        '</div></div>';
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
        '<button type="button" class="btn btn-primary" data-go-stage="review">Continue to Review &amp; Improve &rarr;</button>' +
        '</div>' +
        '</div>'
      );
    }

    function ensureRevisionQuestion() {
      if (!state.revisionChallenge && QGen) {
        state.revisionChallenge = QGen.generateQuestion({
          topicSlug: topicSlug,
          lessonId: lessonId
        });
      }
    }

    function getNextRecommendation() {
      const idx = Curriculum.LESSONS.findIndex(function (l) {
        return l.topicSlug === topicSlug && l.id === lessonId;
      });
      if (idx >= 0 && idx + 1 < Curriculum.LESSONS.length) {
        const nextLesson = Curriculum.LESSONS[idx + 1];
        return {
          label: 'Next Lesson: ' + nextLesson.title + ' (' + nextLesson.topicName + ')',
          hash: 'lesson/' + encodeURIComponent(nextLesson.topicSlug) + '/' + encodeURIComponent(nextLesson.id),
          description: nextLesson.summary
        };
      }
      return {
        label: 'Revisit Python Loops',
        hash: 'loops',
        description: 'You have reached the end of the curriculum. Practice mixed challenges or revisit any topic.'
      };
    }

    function renderReviewStage() {
      ensureRevisionQuestion();
      const p = state.performance;
      const totalAttempts = p.guidedAttempts + p.implAttempts + p.challengeAttempts;
      const totalSuccess = (p.guidedCorrect ? 1 : 0) + (p.implCorrect ? 1 : 0) + p.challengeCorrectRuns;

      const allMistakes = []
        .concat(p.guidedMistakes.map(function (m) {
          return '<li><strong>Guided Practice:</strong> Answered <code>' + escapeHtml(m.answer || '—') + '</code> instead of <code>' + escapeHtml(formatPythonValue(m.expected)) + '</code>. ' + escapeHtml(m.message) + '</li>';
        }))
        .concat(p.implMistakes.map(function (m) {
          return '<li><strong>Implementation:</strong> ' + escapeHtml(m.message) + '</li>';
        }))
        .concat(p.challengeMistakes.map(function (m) {
          return '<li><strong>Challenge (' + escapeHtml(m.label) + '):</strong> Entered <code>' + escapeHtml(m.rawInput || '—') + '</code>, expected <code>' + escapeHtml(formatPythonValue(m.expected)) + '</code>. ' + escapeHtml(m.explanation) + '</li>';
        }));

      const mistakesHtml = allMistakes.length
        ? '<ul class="review-list">' + allMistakes.join('') + '</ul>'
        : '<p class="section-desc">No mistakes recorded in this session. Remember the key pitfall for this concept: ' + escapeHtml(lesson.learn.mistake) + '</p>';

      const focusAreas = [];
      if (!p.guidedCorrect) {
        focusAreas.push({ stage: 'guided', text: p.guidedAttempts ? 'Guided Practice (revisit reasoning before moving on)' : 'Guided Practice (not attempted yet)' });
      }
      if (!p.implCorrect) {
        focusAreas.push({ stage: 'implement', text: p.implAttempts ? 'Implementation (practise writing the Python statements)' : 'Implementation (not attempted yet)' });
      }
      if (p.challengeCorrectRuns === 0) {
        focusAreas.push({ stage: 'challenge', text: p.challengeAttempts ? 'Independent Challenge (trace step-by-step carefully)' : 'Independent Challenge (not attempted yet)' });
      }

      const focusHtml = focusAreas.length
        ? '<ul class="review-focus-list">' + focusAreas.map(function (f) {
            return '<li><span>' + escapeHtml(f.text) + '</span> <button type="button" class="btn btn-secondary btn-sm" data-go-stage="' + f.stage + '">Practice</button></li>';
          }).join('') + '</ul>'
        : '<p class="section-desc">All core practice stages completed accurately in this session.</p>';

      let revisionHtml = '';
      if (state.revisionChallenge) {
        const rq = state.revisionChallenge;
        const rpt = rq.predictionTask;
        const lastCp = rpt.checkpoints[rpt.checkpoints.length - 1];
        const expectedFinal = rq.trace[lastCp.step - 1].after[rpt.targetVar];
        let revFeedback = '';
        if (state.revisionResult) {
          revFeedback = state.revisionResult.correct
            ? '<div class="feedback-banner is-success" role="status"><p class="feedback-title">Revision Check Passed!</p><p class="feedback-body">' + escapeHtml(rq.trace[lastCp.step - 1].explanation) + '</p></div>'
            : '<div class="feedback-banner is-error" role="status"><p class="feedback-title">Review Carefully</p><p class="feedback-body">' + escapeHtml(state.revisionResult.message) + ' Expected <code>' + escapeHtml(formatPythonValue(expectedFinal)) + '</code>. ' + escapeHtml(rq.trace[lastCp.step - 1].explanation) + '</p></div>';
        }
        revisionHtml =
          '<div class="review-revision-box">' +
          '<h3 class="panel-heading">Quick Revision Exercise</h3>' +
          '<p class="section-desc" style="margin-bottom:12px;">Predict the final value of <code>' + escapeHtml(rpt.targetVar) + '</code> at <strong>' + escapeHtml(lastCp.label) + '</strong>:</p>' +
          ExercisesUI.renderCodeBlock(rq.code, 'revision_check.py', null, null) +
          '<form data-revision-form style="margin-top:12px;" novalidate>' +
          '<div class="prediction-actions">' +
          '<input type="text" class="prediction-input" data-revision-input value="' + escapeHtml(state.revisionInput) + '" placeholder="' + escapeHtml(rpt.placeholder) + '" aria-label="Final value of ' + escapeHtml(rpt.targetVar) + '" autocomplete="off" style="max-width:240px;">' +
          '<button type="submit" class="btn btn-primary">Check Revision</button>' +
          '<button type="button" class="btn btn-secondary" data-revision-new>New Revision Question</button>' +
          '</div>' +
          '</form>' +
          revFeedback +
          '</div>';
      }

      const nextRec = getNextRecommendation();

      return (
        '<div class="stage-card">' +
        '<h2 class="panel-heading">Review &amp; Improvement</h2>' +
        '<p class="section-desc" style="margin-bottom:16px;">Summary of your session on <strong>' + escapeHtml(lesson.title) + '</strong> and recommended next steps.</p>' +
        '<div class="review-stats-grid">' +
        '<div class="review-stat-card"><span class="review-stat-label">Stages Visited</span><strong class="review-stat-value">' + p.stagesVisited.size + ' / 6</strong></div>' +
        '<div class="review-stat-card"><span class="review-stat-label">Practice Attempts</span><strong class="review-stat-value">' + totalAttempts + '</strong></div>' +
        '<div class="review-stat-card"><span class="review-stat-label">Successful Checks</span><strong class="review-stat-value">' + totalSuccess + '</strong></div>' +
        '<div class="review-stat-card"><span class="review-stat-label">Mistakes Logged</span><strong class="review-stat-value">' + allMistakes.length + '</strong></div>' +
        '</div>' +
        '<div class="learn-grid" style="margin-top:16px;">' +
        '<div class="learn-item"><h3>Concepts Covered</h3><p>' + escapeHtml(lesson.learn.what) + ' ' + escapeHtml(lesson.learn.how) + '</p></div>' +
        '<div class="learn-item"><h3>Key Lesson from Mistakes</h3><p>' + escapeHtml(lesson.learn.mistake) + '</p></div>' +
        '</div>' +
        '<div class="panel-card" style="margin-top:16px;">' +
        '<h3 class="panel-heading">Mistakes Made in This Session</h3>' +
        mistakesHtml +
        '</div>' +
        '<div class="panel-card" style="margin-top:16px;">' +
        '<h3 class="panel-heading">Concepts Needing More Practice</h3>' +
        focusHtml +
        '</div>' +
        '<div class="panel-card" style="margin-top:16px;">' +
        revisionHtml +
        '</div>' +
        '<div class="panel-card" style="margin-top:16px;">' +
        '<h3 class="panel-heading">Recommended Next</h3>' +
        '<p class="section-desc" style="margin-bottom:12px;">' + escapeHtml(nextRec.description) + '</p>' +
        '<a href="#' + escapeHtml(nextRec.hash) + '" class="btn btn-primary" data-nav="' + escapeHtml(nextRec.hash) + '">' + escapeHtml(nextRec.label) + ' &rarr;</a>' +
        '</div>' +
        '<div class="stage-nav-footer">' +
        '<button type="button" class="btn btn-secondary" data-go-stage="challenge">&larr; Back to Challenge</button>' +
        '<a href="#' + escapeHtml(topicSlug) + '" class="btn btn-secondary" data-nav="' + escapeHtml(topicSlug) + '">Return to ' + escapeHtml(lesson.topicName) + '</a>' +
        '</div>' +
        '</div>'
      );
    }

    function render() {
      state.performance.stagesVisited.add(state.stage);
      if (state.stage === 'review' && container.id === 'lesson-content') {
        markLessonCompleted(lessonId);
      }
      if (container.id === 'lesson-content' && global.history && typeof global.history.replaceState === 'function') {
        const targetHash = '#lesson/' + encodeURIComponent(topicSlug) + '/' + encodeURIComponent(lessonId) + '/' + state.stage;
        if (global.location.hash !== targetHash) {
          global.history.replaceState(null, '', targetHash);
        }
      }

      let bodyHtml = '';
      if (state.stage === 'learn') bodyHtml = renderLearnStage();
      else if (state.stage === 'example') bodyHtml = renderExampleStage();
      else if (state.stage === 'guided') bodyHtml = renderGuidedStage();
      else if (state.stage === 'implement') bodyHtml = renderImplementStage();
      else if (state.stage === 'challenge') bodyHtml = renderChallengeStage();
      else if (state.stage === 'review') bodyHtml = renderReviewStage();

      container.innerHTML =
        '<nav class="breadcrumb" aria-label="Breadcrumb">' +
        '<a href="#home" data-nav="home">Home</a>' +
        '<span aria-hidden="true">/</span>' +
        '<a href="#' + escapeHtml(topicSlug) + '" data-nav="' + escapeHtml(topicSlug) + '">' + escapeHtml(lesson.topicName) + '</a>' +
        '<span aria-hidden="true">/</span>' +
        '<span aria-current="page">Lesson ' + lesson.number + ': ' + escapeHtml(lesson.title) + '</span>' +
        '</nav>' +
        '<div class="lesson-header">' +
        '<div class="lesson-header-row">' +
        '<div>' +
        '<h1 id="lesson-heading" class="page-title">' + escapeHtml(lesson.title) + '</h1>' +
        '<p class="section-desc">' + escapeHtml(lesson.summary) + '</p>' +
        '</div>' +
        '<a href="#' + escapeHtml(TOPIC_TO_NOTES[topicSlug] || 'notes') + '" class="btn btn-secondary btn-sm" data-nav="' + escapeHtml(TOPIC_TO_NOTES[topicSlug] || 'notes') + '">View Topic Notes</a>' +
        '</div>' +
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
          state.performance.guidedAttempts += 1;
          if (!parsed.valid) {
            state.guidedResult = { correct: false, message: parsed.errorReason };
            state.performance.guidedMistakes.push({ answer: state.guidedInput.trim(), expected: g.expected, message: parsed.errorReason });
          } else if (Evaluator.valuesEqual(parsed.value, g.expected)) {
            state.guidedResult = { correct: true, message: '' };
            state.performance.guidedCorrect = true;
          } else {
            const msg = 'You answered ' + state.guidedInput.trim() + ', expected ' + formatPythonValue(g.expected) + '.';
            state.guidedResult = { correct: false, message: msg };
            state.performance.guidedMistakes.push({ answer: state.guidedInput.trim(), expected: g.expected, message: g.explanation });
          }
          render();
        });
      }

      // Stage 4: Implementation
      const editor = container.querySelector('[data-impl-editor]');
      if (editor) {
        const gutter = container.querySelector('.impl-gutter');
        const highlight = container.querySelector('.impl-highlight');
        const results = container.querySelector('.impl-results');
        const form = container.querySelector('[data-impl-form]');
        const run = container.querySelector('[data-impl-run]');
        const submit = form.querySelector('[type="submit"]');
        const reset = container.querySelector('[data-impl-reset]');
        const reveal = container.querySelector('[data-impl-reveal]');
        const solution = container.querySelector('.impl-solution');
        function syncEditor() {
          state.implCode = editor.value;
          highlight.innerHTML = editor.value.split('\n').map(function (line) { return ExercisesUI.highlightPythonLine(line); }).join('\n') + '\n ';
          gutter.textContent = Array.from({length: editor.value.split('\n').length}, function (_, i) { return i + 1; }).join('\n');
          gutter.scrollTop = editor.scrollTop;
          highlight.scrollTop = editor.scrollTop;
          highlight.scrollLeft = editor.scrollLeft;
        }
        editor.value = state.implCode;
        syncEditor();
        editor.parentElement.classList.add('has-highlight');
        editor.addEventListener('input', syncEditor);
        editor.addEventListener('scroll', function () {
          gutter.scrollTop = editor.scrollTop;
          highlight.scrollTop = editor.scrollTop;
          highlight.scrollLeft = editor.scrollLeft;
        });
        let allowTabExit = false;
        editor.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { allowTabExit = true; return; }
          if (e.key === 'Tab' && allowTabExit) { allowTabExit = false; return; }
          allowTabExit = false;
          if (e.key !== 'Tab') return;
          e.preventDefault();
          const start = editor.selectionStart, end = editor.selectionEnd;
          const lineStart = editor.value.lastIndexOf('\n', start - 1) + 1;
          if (!e.shiftKey && start === end) {
            editor.setRangeText('    ', start, end, 'end');
          } else {
            const selected = editor.value.slice(lineStart, end);
            const lines = selected.split('\n');
            const updated = lines.map(function (line) {
              return e.shiftKey ? line.replace(/^ {1,4}|^\t/, '') : '    ' + line;
            }).join('\n');
            editor.setRangeText(updated, lineStart, end, 'select');
            if (start === end) {
              const removed = selected.length - updated.length;
              const pos = Math.max(lineStart, start - removed);
              editor.setSelectionRange(pos, pos);
            }
          }
          syncEditor();
        });
        if (PT.PythonRunner) {
          Promise.resolve().then(function () { return PT.PythonRunner.ensureReady(); }).then(function () {
            if (results.isConnected && !state.implBusy) results.textContent = 'Python is ready.';
          }).catch(function (err) {
            if (results.isConnected && !state.implBusy) results.textContent = 'Python could not load. Check your connection and use Run Code to retry. ' + err.message;
          });
        } else results.textContent = 'Python is unavailable. Code cannot be executed.';
        async function execute(submitting) {
          if (state.implBusy) return;
          state.implBusy = true;
          const code = editor.value;
          run.disabled = submit.disabled = reset.disabled = true;
          results.textContent = 'Running Python…';
          try {
            if (!PT.PythonRunner) throw new Error('Python runtime is unavailable.');
            if (submitting) {
              const result = await PT.PythonRunner.checkImplementation(lesson.implement, code);
              results.textContent = result.message + (result.stdout ? '\nProgram output:\n' + result.stdout : '');
              state.performance.implAttempts += 1;
              if (result.status === 'correct') state.performance.implCorrect = true;
              else state.performance.implMistakes.push({message: result.message});
            } else {
              const result = await PT.PythonRunner.execute(code);
              results.textContent = result.ok ? 'Program output:\n' + (result.stdout || '(no output)') : result.message;
            }
          } catch (err) {
            results.textContent = err.message || 'Python could not run.';
          } finally {
            state.implBusy = false;
            run.disabled = submit.disabled = reset.disabled = false;
          }
        }
        run.addEventListener('click', function () { execute(false); });
        form.addEventListener('submit', function (e) { e.preventDefault(); execute(true); });
        reset.addEventListener('click', function () {
          editor.value = lesson.implement.starterBefore + '\n';
          syncEditor();
          results.textContent = 'Code reset.';
          editor.focus();
        });
        reveal.addEventListener('click', function () {
          if (solution.hidden && !solution.hasChildNodes()) {
            const imp = lesson.implement;
            solution.innerHTML = ExercisesUI.renderCodeBlock(imp.starterBefore + '\n' + imp.solution.join('\n') + '\n' + imp.starterAfter, 'reference_solution.py', null, null);
          }
          solution.hidden = !solution.hidden;
          reveal.setAttribute('aria-expanded', String(!solution.hidden));
          reveal.textContent = solution.hidden ? 'Reveal Solution' : 'Hide Solution';
        });
      }

      // Stage 5: Challenge mount & variation controls
      if (state.stage === 'challenge') {
        const mountEl = container.querySelector('#lesson-challenge-mount');
        if (mountEl && state.currentChallenge) {
          ExercisesUI.mountInteractiveLab(mountEl, state.currentChallenge, {
            headingLevel: 'h2',
            headingId: 'challenge-heading',
            onEvaluate: function (evaluation) {
              state.performance.challengeAttempts += 1;
              if (evaluation.allCorrect) {
                state.performance.challengeCorrectRuns += 1;
              } else if (evaluation.firstError) {
                state.performance.challengeMistakes.push({
                  label: evaluation.firstError.label,
                  rawInput: evaluation.firstError.rawInput,
                  expected: evaluation.firstError.expected,
                  explanation: evaluation.firstError.explanation
                });
              }
            }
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

      // Stage 6: Review & Improvement revision check
      if (state.stage === 'review') {
        const revInput = container.querySelector('[data-revision-input]');
        if (revInput) {
          revInput.addEventListener('input', function () {
            state.revisionInput = revInput.value;
          });
        }
        const revForm = container.querySelector('[data-revision-form]');
        if (revForm && state.revisionChallenge) {
          revForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const rq = state.revisionChallenge;
            const rpt = rq.predictionTask;
            const lastCp = rpt.checkpoints[rpt.checkpoints.length - 1];
            const expectedFinal = rq.trace[lastCp.step - 1].after[rpt.targetVar];
            const parsed = Evaluator.parsePrediction(state.revisionInput, rpt.valueType);
            if (!parsed.valid) {
              state.revisionResult = { correct: false, message: parsed.errorReason };
            } else if (Evaluator.valuesEqual(parsed.value, expectedFinal)) {
              state.revisionResult = { correct: true, message: '' };
            } else {
              state.revisionResult = { correct: false, message: 'You answered ' + state.revisionInput.trim() + '.' };
            }
            render();
          });
        }
        const revNew = container.querySelector('[data-revision-new]');
        if (revNew && QGen) {
          revNew.addEventListener('click', function () {
            state.revisionChallenge = QGen.generateQuestion({
              topicSlug: topicSlug,
              lessonId: lessonId
            });
            state.revisionInput = '';
            state.revisionResult = null;
            render();
          });
        }
      }
    }

    render();
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.LessonEngine = {
    renderCurriculumExplorer: renderCurriculumExplorer,
    renderTopicCurriculum: renderTopicCurriculum,
    renderLesson: renderLesson
  };
})(window);
