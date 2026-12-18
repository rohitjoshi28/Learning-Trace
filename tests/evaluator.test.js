/*
 * Python Trace — Automated Unit & DOM Integration Tests
 * Executed in headless Google Chrome via tests/run-tests.html
 */

(function (global) {
  'use strict';

  const PT = global.PythonTrace;
  const Data = PT.Data;
  const Evaluator = PT.Evaluator;
  const ExercisesUI = PT.ExercisesUI;

  const results = [];

  function assert(condition, name) {
    results.push({ name: name, passed: Boolean(condition) });
    if (!condition) {
      console.error('FAIL:', name);
    }
  }

  function runUnitTests() {
    // 1. Number comparison
    assert(Evaluator.parsePrediction('5', 'number').value === 5, 'Number: positive integer');
    assert(Evaluator.parsePrediction(' -1 ', 'number').value === -1, 'Number: negative integer with whitespace');
    assert(!Evaluator.parsePrediction('abc', 'number').valid, 'Number: rejects non-numeric text');
    assert(!Evaluator.parsePrediction('Infinity', 'number').valid, 'Number: rejects Infinity');
    assert(!Evaluator.parsePrediction('', 'number').valid, 'Number: rejects empty string');
    assert(!Evaluator.valuesEqual(5, '5'), 'Type strictness: number 5 !== string "5"');

    // 2. String comparison
    assert(Evaluator.parsePrediction('edoc', 'string').value === 'edoc', 'String: bare string');
    assert(Evaluator.parsePrediction('"edoc"', 'string').value === 'edoc', 'String: double-quoted');
    assert(Evaluator.parsePrediction("'edoc'", 'string').value === 'edoc', 'String: single-quoted');
    assert(Evaluator.parsePrediction('"hello world"', 'string').value === 'hello world', 'String: contains space');
    assert(Evaluator.parsePrediction('""', 'string').value === '', 'String: explicit empty quotes');
    assert(Evaluator.parsePrediction('\'edoc"', 'string').value === '\'edoc"', 'String: mismatched quotes not stripped');

    // 3. List comparison
    const list1 = Evaluator.parsePrediction('[12, 18]', 'list');
    const list2 = Evaluator.parsePrediction('[12,18]', 'list');
    const list3 = Evaluator.parsePrediction('[]', 'list');
    assert(list1.valid && Evaluator.valuesEqual(list1.value, [12, 18]), 'List: standard [12, 18]');
    assert(list2.valid && Evaluator.valuesEqual(list2.value, [12, 18]), 'List: compact [12,18]');
    assert(list3.valid && Evaluator.valuesEqual(list3.value, []), 'List: empty []');
    assert(!Evaluator.valuesEqual([18, 12], [12, 18]), 'List: order matters');
    assert(!Evaluator.valuesEqual(['12'], [12]), 'List: element type matters');
    assert(!Evaluator.parsePrediction('12, 18', 'list').valid, 'List: rejects missing brackets');
    assert(!Evaluator.parsePrediction('(12, 18)', 'list').valid, 'List: rejects tuple syntax');
    assert(!Evaluator.parsePrediction('"a", "b"', 'string').valid, 'String: rejects multiple quoted values');
    assert(!Evaluator.parsePrediction('[1, 2]', 'string').valid, 'String: rejects unquoted list structure');
    assert(Evaluator.parsePrediction('"[1, 2]"', 'string').value === '[1, 2]', 'String: accepts quoted bracket text');

    // 4. Empty submission & first-error detection
    const ex1 = Data.EXERCISES[0];
    const emptyEval = Evaluator.evaluateExercise(ex1, ['', '3', '6', '10']);
    assert(emptyEval.status === 'incomplete' && emptyEval.missingIndices[0] === 0, 'Empty submission detected');

    const multiErrEval = Evaluator.evaluateExercise(ex1, ['1', '99', '6', '88']);
    assert(multiErrEval.status === 'evaluated', 'Multi-error evaluated');
    assert(!multiErrEval.allCorrect, 'Multi-error allCorrect is false');
    assert(multiErrEval.firstError && multiErrEval.firstError.index === 1, 'First error is checkpoint index 1 (not 3)');

    // 5. Boolean parsing & NaN rejection
    assert(Evaluator.parsePrediction('True', 'boolean').value === true, 'Boolean: True');
    assert(Evaluator.parsePrediction('False', 'boolean').value === false, 'Boolean: False');
    assert(!Evaluator.parsePrediction('maybe', 'boolean').valid, 'Boolean: rejects non-boolean');
    assert(!Evaluator.parsePrediction('NaN', 'number').valid, 'Number: rejects NaN');

    const tools = PT.EditorTools;
    function edit(source, key, shift) { return tools.edit(source, source.length, source.length, key, shift); }
    assert(edit('for x in items:', 'Enter').value === 'for x in items:\n    ', 'Editor: indent after a block header');
    assert(edit('    if x:', 'Enter').value === '    if x:\n        ', 'Editor: nested block indentation');
    assert(edit('        total += x', 'Enter').value === '        total += x\n        ', 'Editor: preserve indentation');
    assert(edit('        ', 'Backspace').value === '    ', 'Editor: backspace to previous indent');
    assert(edit('      ', 'Backspace').value === '    ', 'Editor: backspace to next indent stop');
    assert(edit('x', 'Tab').value === 'x    ', 'Editor: Tab inserts spaces');
    const indented = tools.edit('a\nb\n', 0, 4, 'Tab', false);
    assert(indented.value === '    a\n    b\n', 'Editor: indent selected lines');
    assert(tools.edit(indented.value, 0, indented.end, 'Tab', true).value === 'a\nb\n', 'Editor: unindent selected lines');
    const markup = tools.diagnosticMarkup('x = "<tag>"', { line: 1, column: 6, endColumn: 11 }, function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); });
    assert(markup.includes('impl-error-underline') && markup.includes('&lt;tag&gt;'), 'Editor: error underline escapes source');
    assert(Evaluator.getAnswerFormat('list').label === 'Python list', 'Format: list instructions');
    assert(Evaluator.getAnswerFormat('number', 5).label === 'Integer', 'Format: integer instructions');
    assert(Evaluator.getAnswerFormat('string').label === 'String', 'Format: string instructions');
    assert(Evaluator.getAnswerFormat('boolean').label === 'Boolean', 'Format: Boolean instructions');
    assert(Evaluator.getAnswerFormat('space-separated').label === 'Space-separated output', 'Format: space-separated instructions');
    assert(Evaluator.getAnswerFormat('number', 5).example === '<integer>', 'Format: integer template does not reveal the answer');
    assert(Evaluator.getAnswerFormat('number', 99).example === Evaluator.getAnswerFormat('number', 5).example, 'Format: examples do not depend on the correct value');
    for (const type of ['code', 'list', 'string', 'boolean', 'space-separated', 'number']) {
      assert(Evaluator.getAnswerFormat(type).example.includes('<'), 'Format: ' + type + ' uses placeholders');
    }
    assert(Evaluator.valuesEqual(Evaluator.parsePrediction("[ 'a', 'b', ]", 'list').value, ['a', 'b']), 'List: Python quotes and trailing comma');
    assert(!Evaluator.parsePrediction('(1, 2)', 'list').valid, 'List: tuple rejected');
    assert(!Evaluator.parsePrediction('[1, 2]', 'space-separated').valid, 'Space output: list rejected');
    assert(Evaluator.valuesEqual(Evaluator.parsePrediction(' 7   -2\n11 ', 'space-separated').value, [7, -2, 11]), 'Space output: whitespace accepted');
    const loopImpl = PT.Curriculum.LESSONS[0].implement;
    assert(Evaluator.evaluateImplementation(loopImpl, ['', '']).status === 'incomplete', 'Impl: empty slots detected');
    const lines = ['for i in range(1, 5):', '    total += i'];
    assert(Evaluator.assembleProgram(loopImpl, lines).endsWith('    total += i'), 'Impl: indentation preserved');

  }

  function formatAnswerForInput(val) {
    if (typeof val === 'string') return val === '' ? '""' : val;
    if (Array.isArray(val)) return JSON.stringify(val);
    return String(val);
  }

  function runExerciseDomTests() {
    const stage = document.getElementById('test-stage');
    assert(Data.EXERCISES.length === 10, 'Exactly 10 exercises present');

    Data.EXERCISES.forEach(function (ex) {
      stage.innerHTML = '';
      ExercisesUI.mountInteractiveLab(stage, ex, { headingLevel: 'h2' });

      // Pre-submission: answers & trace hidden
      const inputsBefore = stage.querySelectorAll('.prediction-input');
      assert(inputsBefore.length === ex.predictionTask.checkpoints.length, ex.id + ': renders all checkpoint inputs');
      assert(!stage.querySelector('.trace-reveal-panel'), ex.id + ': trace hidden before submit');
      assert(!stage.querySelector('.feedback-banner'), ex.id + ': feedback hidden before submit');

      // Submit all correct
      ex.predictionTask.checkpoints.forEach(function (cp, idx) {
        const expected = ex.trace[cp.step - 1].after[ex.predictionTask.targetVar];
        const inp = stage.querySelector('[data-cp-idx="' + idx + '"]');
        inp.value = formatAnswerForInput(expected);
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      stage.querySelector('[data-prediction-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

      assert(Boolean(stage.querySelector('.feedback-banner.is-success')), ex.id + ': all-correct feedback shown');
      assert(Boolean(stage.querySelector('.trace-reveal-panel')), ex.id + ': trace revealed after submit');

      // Test Next & Previous stepper
      const nextBtn = stage.querySelector('[data-step-next]');
      nextBtn.click();
      assert(stage.querySelector('.step-counter').textContent.indexOf('Step 2 /') === 0, ex.id + ': Next advances to Step 2');
      const prevBtn = stage.querySelector('[data-step-prev]');
      prevBtn.click();
      assert(stage.querySelector('.step-counter').textContent.indexOf('Step 1 /') === 0, ex.id + ': Previous returns to Step 1');

      // Test Retry
      stage.querySelector('[data-retry-exercise]').click();
      assert(!stage.querySelector('.trace-reveal-panel'), ex.id + ': Retry hides trace');
      assert(!stage.querySelector('.feedback-banner'), ex.id + ': Retry hides feedback');
      assert(stage.querySelector('[data-cp-idx="0"]').value === '', ex.id + ': Retry clears inputs');

      // Submit multiple incorrect -> verify first error is earliest
      ex.predictionTask.checkpoints.forEach(function (cp, idx) {
        const inp = stage.querySelector('[data-cp-idx="' + idx + '"]');
        inp.value = idx === 0 ? formatAnswerForInput(ex.trace[cp.step - 1].after[ex.predictionTask.targetVar]) : 'WRONG_VAL';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      });
      stage.querySelector('[data-prediction-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

      const errBanner = stage.querySelector('.feedback-banner.is-error');
      assert(Boolean(errBanner), ex.id + ': error banner shown for wrong predictions');
      assert(Boolean(stage.querySelector('.is-error-line')), ex.id + ': error line highlighted in code');
      const firstErrCp = ex.predictionTask.checkpoints[1];
      assert(errBanner.textContent.indexOf('Step ' + firstErrCp.step) !== -1, ex.id + ': first error points to earliest wrong checkpoint');
    });

    // Exercise switching does not leak state
    stage.innerHTML = '';
    ExercisesUI.mountInteractiveLab(stage, Data.EXERCISES[0], { headingLevel: 'h2' });
    stage.querySelector('[data-cp-idx="0"]').value = '999';
    stage.querySelector('[data-cp-idx="0"]').dispatchEvent(new Event('input', { bubbles: true }));
    ExercisesUI.mountInteractiveLab(stage, Data.EXERCISES[1], { headingLevel: 'h2' });
    assert(stage.querySelector('[data-cp-idx="0"]').value === '', 'Exercise switching resets inputs');
  }

  async function runCurriculumAndGeneratorTests() {
    const Curriculum = PT.Curriculum;
    const QGen = PT.QuestionGenerator;
    const LessonEngine = PT.LessonEngine;
    const stage = document.getElementById('test-stage');

    const loopsLessons = Curriculum.LESSONS.filter(function (l) { return l.topicSlug === 'loops'; });
    const stringsLessons = Curriculum.LESSONS.filter(function (l) { return l.topicSlug === 'strings'; });
    const listsLessons = Curriculum.LESSONS.filter(function (l) { return l.topicSlug === 'lists'; });
    assert(loopsLessons.length === 4, 'Curriculum has 4 Loops lessons');
    assert(stringsLessons.length === 3, 'Curriculum has 3 Strings lessons');
    assert(listsLessons.length === 3, 'Curriculum has 3 Lists lessons');

    // Question generator non-repeat & validation across all 3 topics
    ['loops', 'strings', 'lists'].forEach(function (slug) {
      const q1 = QGen.generateQuestion({ topicSlug: slug });
      const q2 = QGen.generateQuestion({ topicSlug: slug });
      assert(QGen.validateQuestion(q1), slug + ': generated question 1 valid');
      assert(QGen.validateQuestion(q2), slug + ': generated question 2 valid');
      assert(q1.signature !== q2.signature, slug + ': no immediate repeat');
    });

    // Validate all templates in QuestionGenerator
    assert(QGen.TEMPLATES.length >= 13, 'QuestionGenerator has at least 13 templates');
    QGen.TEMPLATES.forEach(function (tpl) {
      const q = tpl.generate();
      assert(QGen.validateQuestion(q), 'Template ' + tpl.id + ' generates valid question');
    });
    assert(!QGen.validateQuestion(null), 'validateQuestion rejects null');
    assert(!QGen.validateQuestion({ code: '', trace: [], predictionTask: { checkpoints: [] } }), 'validateQuestion rejects empty/malformed question');

    // Topic page renders objectives, real progress, and lesson rows
    ['loops', 'strings', 'lists'].forEach(function (slug) {
      stage.innerHTML = '';
      LessonEngine.renderTopicCurriculum(stage, slug);
      assert(Boolean(stage.querySelector('.topic-objectives-card')), slug + ': topic objectives card renders');
      assert(Boolean(stage.querySelector('.topic-progress-box')), slug + ': topic progress box renders');
      assert(stage.querySelectorAll('.lesson-row').length >= 3, slug + ': lesson rows render');
    });
    for (const item of [
      { topic: 'loops', id: 'loops-for-range' },
      { topic: 'strings', id: 'strings-indexing' },
      { topic: 'lists', id: 'lists-basics' }
    ]) {
      const lesson = Curriculum.LESSONS.find(function (l) { return l.id === item.id; });
      stage.innerHTML = '';
      LessonEngine.renderLesson(stage, item.topic, item.id, 'learn');
      assert(Boolean(stage.querySelector('.learn-grid')), item.topic + ' E2E: Stage 1 Learn renders');

      stage.querySelector('[data-go-stage="example"]').click();
      assert(Boolean(stage.querySelector('.step-inspector')), item.topic + ' E2E: Stage 2 Worked Example renders');

      stage.querySelector('[data-go-stage="guided"]').click();
      const gInput = stage.querySelector('#guided-input');
      assert(Boolean(gInput), item.topic + ' E2E: Stage 3 Guided Practice renders');
      // Submit wrong then right
      gInput.value = 'WRONG_ANSWER';
      gInput.dispatchEvent(new Event('input', { bubbles: true }));
      stage.querySelector('[data-guided-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      assert(Boolean(stage.querySelector('.feedback-banner.is-error')), item.topic + ' E2E: Guided error feedback shown');

      stage.querySelector('[data-go-stage="implement"]').click();
      assert(Boolean(stage.querySelector('[data-impl-form]')), item.topic + ' E2E: Stage 4 Implementation renders');
      const editor = stage.querySelector('[data-impl-editor]');
      editor.value = lesson.implement.starterBefore + '\n' + lesson.implement.solution.join('\n');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      const result = await PT.PythonRunner.checkImplementation(lesson.implement, editor.value);
      assert(result.status === 'correct', item.topic + ' E2E: Python verifies reference');
      const bad = await PT.PythonRunner.checkImplementation(lesson.implement, editor.value + '\nmissing_name');
      assert(bad.status === 'incorrect', item.topic + ' E2E: runtime error rejected');

      stage.querySelector('[data-go-stage="challenge"]').click();
      assert(Boolean(stage.querySelector('#lesson-challenge-mount .prediction-input')), item.topic + ' E2E: Stage 5 Challenge renders');

      const review = stage.querySelector('[data-go-stage="review"]');
      assert(review.disabled, item.topic + ': review blocked before submission');
      const challengeInputs = stage.querySelectorAll('#lesson-challenge-mount [data-cp-idx]');
      const challengeType = JSON.parse(sessionStorage.getItem('pt_learning_progress_v2') || '{}')[item.id].challengeQuestion.predictionTask.valueType;
      challengeInputs.forEach(function (input) {
        input.value = challengeType === 'list' ? '[]' : challengeType === 'string' ? 'x' : challengeType === 'boolean' ? 'True' : '0';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      stage.querySelector('#lesson-challenge-mount [data-prediction-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      assert(!review.disabled, item.topic + ': submitted challenge unlocks review');
      review.click();
      assert(Boolean(stage.querySelector('.review-stats-grid')), item.topic + ' E2E: Stage 6 Review & Improvement renders');
      assert(Boolean(stage.querySelector('.review-list')), item.topic + ' E2E: Stage 6 logs Guided mistake');
      assert(Boolean(stage.querySelector('[data-revision-form]')), item.topic + ' E2E: Stage 6 Quick Revision renders');
    }
  }

  function extractRenderedCode(container) {
    return Array.prototype.slice
      .call(container.querySelectorAll('.line-text'))
      .map(function (el) { return el.textContent; })
      .join('\n');
  }

  function runLosslessHighlightingAndThemeTests() {
    const stage = document.getElementById('test-stage');
    const Curriculum = PT.Curriculum;
    const QGen = PT.QuestionGenerator;

    const regressionSnippets = [
      {
        name: 'Regression 1: list indexing',
        code: 'numbers = [1, 2, 3, 4]\nprint(numbers[0])',
        requiredPunct: ['[', ',', ']', '(', ')']
      },
      {
        name: 'Regression 2: dict + nested list indexing',
        code: 'student = {"name": "Alex", "marks": [85, 90, 95]}\nprint(student["marks"][1])',
        requiredPunct: ['{', ':', ',', '[', ']', '}', '(', ')']
      },
      {
        name: 'Regression 3: range + print end',
        code: 'for i in range(1, 5):\n    print(i, end=", ")',
        requiredPunct: ['(', ',', ')', ':']
      },
      {
        name: 'Regression 4: 2D matrix indexing',
        code: 'matrix = [[1, 2], [3, 4]]\nprint(matrix[1][0])',
        requiredPunct: ['[', ',', ']', '(', ')']
      },
      {
        name: 'Regression 5: accumulator loop',
        code: 'total = 0\nfor number in numbers:\n    total += number',
        requiredPunct: [':']
      }
    ];

    regressionSnippets.forEach(function (item) {
      stage.innerHTML = ExercisesUI.renderCodeBlock(item.code, 'test.py', 1, null);
      const rendered = extractRenderedCode(stage);
      assert(rendered === item.code, item.name + ': exact textContent preserved');

      const punctText = Array.prototype.slice
        .call(stage.querySelectorAll('.tok-punct'))
        .map(function (el) { return el.textContent; })
        .join('');
      item.requiredPunct.forEach(function (ch) {
        assert(punctText.indexOf(ch) !== -1, item.name + ': punctuation "' + ch + '" rendered in .tok-punct');
      });
    });

    // Computed CSS theme checks on rendered code block
    stage.innerHTML = ExercisesUI.renderCodeBlock('for i in range(1, 5):\n    # comment\n    print(i, "ok")', 'theme_check.py', 1, 2);
    const codeBlockEl = stage.querySelector('.code-block');
    const codeEl = stage.querySelector('.code-pre code');
    const punctEl = stage.querySelector('.tok-punct');
    const kwEl = stage.querySelector('.tok-keyword');
    const numEl = stage.querySelector('.tok-number');
    const strEl = stage.querySelector('.tok-string');
    const funcEl = stage.querySelector('.tok-func');
    const commentEl = stage.querySelector('.tok-comment');

    assert(getComputedStyle(codeBlockEl).backgroundColor === 'rgb(32, 37, 33)', 'Theme: .code-block background is #202521');
    assert(getComputedStyle(codeEl).backgroundColor === 'rgba(0, 0, 0, 0)', 'Theme: .code-pre code background is transparent');
    assert(getComputedStyle(punctEl).color === 'rgb(240, 237, 228)', 'Theme: .tok-punct color is #F0EDE4');
    assert(getComputedStyle(kwEl).color === 'rgb(168, 195, 168)', 'Theme: .tok-keyword color is #A8C3A8');
    assert(getComputedStyle(numEl).color === 'rgb(201, 165, 216)', 'Theme: .tok-number color is #C9A5D8');
    assert(getComputedStyle(strEl).color === 'rgb(213, 165, 108)', 'Theme: .tok-string color is #D5A56C');
    assert(getComputedStyle(funcEl).color === 'rgb(147, 185, 197)', 'Theme: .tok-func color is #93B9C5');
    assert(getComputedStyle(commentEl).color === 'rgb(201, 205, 192)', 'Theme: .tok-comment color is #C9CDC0');

    // All existing exercises preserve exact source
    Data.EXERCISES.forEach(function (ex) {
      stage.innerHTML = ExercisesUI.renderCodeBlock(ex.code, ex.id + '.py', null, null);
      assert(extractRenderedCode(stage) === ex.code, 'Exercise ' + ex.id + ': lossless code rendering');
    });

    // All curriculum lesson stages preserve exact source
    Curriculum.LESSONS.forEach(function (lesson) {
      const implTask = lesson.implement.starterBefore + '\n# ... your code here ...\n' + lesson.implement.starterAfter;
      const implSol = lesson.implement.starterBefore + '\n' + lesson.implement.solution.join('\n') + '\n' + lesson.implement.starterAfter;
      [
        { label: 'learn', code: lesson.learn.miniCode },
        { label: 'example', code: lesson.example.code },
        { label: 'guided', code: lesson.guided.codeBefore },
        { label: 'implement-task', code: implTask },
        { label: 'implement-solution', code: implSol }
      ].forEach(function (part) {
        stage.innerHTML = ExercisesUI.renderCodeBlock(part.code, lesson.id + '_' + part.label + '.py', null, null);
        assert(extractRenderedCode(stage) === part.code, 'Lesson ' + lesson.id + ' (' + part.label + '): lossless code rendering');
      });
    });

    // Generated challenges preserve exact source
    ['loops', 'strings', 'lists'].forEach(function (slug) {
      const q = QGen.generateQuestion({ topicSlug: slug });
      stage.innerHTML = ExercisesUI.renderCodeBlock(q.code, slug + '_challenge.py', null, null);
      assert(extractRenderedCode(stage) === q.code, 'Generated ' + slug + ' challenge: lossless code rendering');
    });
  }

  function runQuizChecks() {
    const key = 'pt_learning_progress_v2';
    const saved = sessionStorage.getItem(key);
    const stage = document.getElementById('test-stage');
    try {
      sessionStorage.removeItem(key);
      assert(PT.QuestionGenerator.generateQuestion({topicSlug: 'loops', difficulty: 'Unknown'}) === null,
        'Quiz: unknown difficulty does not fall back');
      PT.Curriculum.LESSONS.forEach(function (lesson) {
        PT.LessonEngine.renderLesson(stage, lesson.topicSlug, lesson.id, 'challenge');
        ['Easy', 'Medium', 'Challenging'].forEach(function (level) {
          const button = stage.querySelector('[data-ch-diff="' + level + '"]');
          assert(button && !button.disabled, lesson.id + ': ' + level + ' available');
          button.click();
          const question = JSON.parse(sessionStorage.getItem(key))[lesson.id].challengeQuestion;
          assert(question.difficulty === level, lesson.id + ': ' + level + ' matches');
        });
      });
      const lesson = PT.Curriculum.LESSONS[0];
      PT.LessonEngine.renderLesson(stage, lesson.topicSlug, lesson.id, 'challenge');
      const inputs = stage.querySelectorAll('[data-cp-idx]');
      inputs.forEach(function (input) { input.value = '99999'; input.dispatchEvent(new Event('input', {bubbles: true})); });
      stage.querySelector('[data-prediction-form]').dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
      assert(stage.querySelector('[data-quiz-counts]').textContent.includes('Solved: 0'), 'Quiz: incorrect does not count');
      stage.querySelector('[data-new-variation]').click();
      stage.querySelector('[data-quiz-prev]').click();
      assert(Boolean(stage.querySelector('.feedback-banner.is-error')), 'Quiz: previous result restored');
      stage.querySelector('[data-quiz-current]').click();
      assert(Boolean(stage.querySelector('[data-cp-idx]')), 'Quiz: current question restored');
    } finally {
      if (saved === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, saved);
    }
  }

  async function runSubmissionRaceChecks() {
    const key = 'pt_learning_progress_v2';
    const saved = sessionStorage.getItem(key);
    const original = PT.PythonRunner.checkImplementation;
    const stage = document.getElementById('test-stage');
    const lesson = PT.Curriculum.LESSONS[0];
    let finish;
    try {
      sessionStorage.removeItem(key);
      PT.PythonRunner.checkImplementation = function () {
        return new Promise(function (resolve) { finish = resolve; });
      };
      PT.LessonEngine.renderLesson(stage, lesson.topicSlug, lesson.id, 'implement');
      stage.querySelector('[data-impl-form]').dispatchEvent(new Event('submit', {bubbles: true, cancelable: true}));
      assert(stage.querySelector('[data-impl-editor]').readOnly, 'Implementation: editor locked during check');
      stage.querySelector('[data-stage="guided"]').click();
      stage.querySelector('[data-stage="implement"]').click();
      assert(stage.querySelector('[data-impl-editor]').readOnly &&
        stage.querySelector('[data-impl-form] [type="submit"]').disabled, 'Implementation: check remains locked after navigation');
      finish({status: 'correct', message: 'Verified'});
      await new Promise(function (resolve) { setTimeout(resolve, 0); });
      assert(!stage.querySelector('[data-impl-editor]').readOnly &&
        Boolean(stage.querySelector('.impl-results.is-success')), 'Implementation: result restored and editor unlocked');
    } finally {
      PT.PythonRunner.checkImplementation = original;
      if (saved === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, saved);
    }
  }

  async function runProgressChecks() {
    const key = 'pt_learning_progress_v2';
    const previous = sessionStorage.getItem(key);
    const stage = document.getElementById('test-stage');
    const lesson = PT.Curriculum.LESSONS[0];
    const originalGenerate = PT.QuestionGenerator.generateQuestion;
    let question;
    try {
      sessionStorage.setItem(key, JSON.stringify({ [lesson.id]: { completed: true, guidedCorrect: false, implCorrect: true, challengeCorrect: true, completionVersion: 3 }, stale: { completed: true } }));
      assert(PT.LessonEngine.getProgressSummary().completed === 0, 'Progress: stale completion records are ignored');
      sessionStorage.removeItem(key);
      PT.QuestionGenerator.generateQuestion = function (opts) {
        const generated = originalGenerate(opts);
        if (opts.throughLesson) question = generated;
        return generated;
      };
      PT.LessonEngine.renderLesson(stage, 'loops', lesson.id, 'learn');
      stage.querySelector('[data-stage="example"]').click();
      stage.querySelector('[data-stage="challenge"]').click();
      assert(stage.querySelector('[data-stage="review"]').disabled, 'Progress: skipping cannot unlock review');
      assert(!JSON.parse(sessionStorage.getItem(key) || '{}')[lesson.id]?.completed, 'Progress: viewing does not complete');
      const fillChallenge = function (correct) {
        const retry = stage.querySelector("#lesson-challenge-mount [data-retry-exercise]");
        if (retry) retry.click();
        const pt = question.predictionTask;
        stage.querySelectorAll('#lesson-challenge-mount [data-cp-idx]').forEach(function (input, idx) {
          const expected = question.trace[pt.checkpoints[idx].step - 1].after[pt.targetVar];
          input.value = correct ? formatAnswerForInput(expected) : (pt.valueType === 'list' ? '[]' : pt.valueType === 'string' ? 'wrong' : '99999');
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
        stage.querySelector('#lesson-challenge-mount [data-prediction-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      };
      fillChallenge(false);
      assert(!stage.querySelector('[data-stage="review"]').disabled, 'Progress: incorrect submission unlocks review');
      assert(stage.querySelector('.feedback-banner.is-error .feedback-title').textContent.includes('Incorrect'), 'Challenge: explicit incorrect feedback');
      const firstId = question.instanceId;
      stage.querySelector('[data-new-variation]').click();
      assert(question.instanceId !== firstId, 'Challenge: each generated instance has a unique identity');
      assert(stage.querySelector('[data-stage="review"]').disabled, 'Challenge: new variation locks review');
      assert(!JSON.parse(sessionStorage.getItem(key))[lesson.id].challengeSubmitted, 'Challenge: submission reset');
      fillChallenge(false);
      stage.querySelector('[data-stage="example"]').click();
      stage.querySelector('[data-stage="challenge"]').click();
      assert(Boolean(stage.querySelector('#lesson-challenge-mount .feedback-banner')), 'Challenge: submission restored on navigation');
      assert(!stage.querySelector('#lesson-challenge-mount [data-prediction-form] [type="submit"]'), 'Challenge: submitted answer cannot be resubmitted');
      stage.querySelector('#lesson-challenge-mount [data-retry-exercise]').click();
      assert(Boolean(stage.querySelector('#lesson-challenge-mount .prediction-input')), 'Challenge: explicit retry enables editing');
      fillChallenge(false);
      stage.querySelector('[data-stage="review"]').click();
      assert(stage.querySelector('[data-complete-lesson]').disabled, 'Progress: review alone cannot complete');
      stage.querySelector('[data-stage="guided"]').click();
      const input = stage.querySelector('#guided-input');
      input.value = formatAnswerForInput(lesson.guided.expected);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      stage.querySelector('[data-guided-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      assert(PT.LessonEngine.getProgressSummary().activitiesCompleted === 1, 'Progress: correct guided submission updates activity count');
      assert(stage.querySelector('#guided-input').readOnly && !stage.querySelector('[data-guided-form] [type="submit"]'), 'Guided: submitted answer cannot be resubmitted');
      stage.querySelector('[data-guided-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      assert(PT.LessonEngine.getProgressSummary().activitiesCompleted === 1, 'Guided: duplicate submission ignored');
      stage.querySelector('[data-stage="example"]').click();
      stage.querySelector('[data-stage="guided"]').click();
      assert(stage.querySelector('#guided-input').readOnly && stage.querySelector('.feedback-banner.is-success'), 'Guided: submission restored on navigation');
      stage.querySelector('[data-guided-retry]').click();
      assert(!stage.querySelector('#guided-input').readOnly && stage.querySelector('[data-guided-form] [type="submit"]'), 'Guided: explicit retry enables editing');
      assert(stage.querySelector('[data-activity-count]').textContent.startsWith('1 / 3'), 'Progress: lesson indicator updates immediately');
      assert(PT.LessonEngine.getProgressSummary().completed === 0, 'Progress: one activity does not complete a lesson');
      stage.querySelector('[data-stage="implement"]').click();
      const editor = stage.querySelector('[data-impl-editor]');
      editor.value = lesson.implement.starterBefore + '\n' + lesson.implement.solution.join('\n');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      stage.querySelector('[data-impl-form]').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      for (let i = 0; i < 200 && !stage.querySelector('.impl-results').textContent.includes('matches'); i++) {
        await new Promise(function (resolve) { setTimeout(resolve, 50); });
      }
      stage.querySelector('[data-stage="challenge"]').click();
      fillChallenge(true);
      assert(stage.querySelector('.feedback-banner.is-success .feedback-title').textContent === 'Correct', 'Challenge: explicit correct feedback');
      stage.querySelector('[data-stage="review"]').click();
      assert(PT.LessonEngine.getProgressSummary().activitiesCompleted === 3, 'Progress: all correct activities are counted');
      const complete = stage.querySelector('[data-complete-lesson]');
      assert(!complete.disabled, 'Progress: required activities enable completion');
      complete.click();
      assert(JSON.parse(sessionStorage.getItem(key))[lesson.id].completed, 'Progress: explicit completion recorded');
      assert(PT.LessonEngine.getProgressSummary().completed === 1, 'Progress: completed lesson updates summary');
      assert(stage.querySelector('[data-complete-lesson]').disabled, 'Progress: duplicate completion blocked');
      PT.LessonEngine.renderTopicCurriculum(stage, 'loops');
      assert(stage.querySelector('.topic-progress-count').textContent.includes('1 / 4'), 'Progress: one completed lesson counted');
      PT.LessonEngine.renderLesson(stage, 'loops', lesson.id, 'learn');
      assert(stage.querySelector('[data-stage="review"]').disabled === false, 'Progress: restored on reopening');
    } finally {
      PT.QuestionGenerator.generateQuestion = originalGenerate;
      if (previous === null) sessionStorage.removeItem(key); else sessionStorage.setItem(key, previous);
    }
  }

  async function runNotesChecks() {
    const guides = PT.NoteGuides;
    assert(Object.keys(guides).length === 3, 'Notes: three guides');
    const stage = document.getElementById('test-stage');
    for (const note of PT.NotesData.NOTES) {
      PT.NotesUI.renderNotesView(stage, { categorySlug: note.categorySlug });
      const text = stage.textContent;
      assert(text.includes(note.concept) && text.includes(note.summary), note.id + ': authored explanations rendered');
      assert(note.points.every(function (point) { return text.includes(point); }), note.id + ': authored points rendered');
      assert(text.includes('Expected Output') && text.includes(note.mistakes[0]), note.id + ': outputs and mistakes rendered');
      const run = await PT.PythonRunner.execute(note.code);
      assert(run.ok && run.stdout === note.output, note.id + ': authored output verified');
    }
    for (const topic of ['loops', 'strings', 'lists']) {
      for (const example of (guides[topic].basics || []).concat(guides[topic].examples)) {
        const result = await PT.PythonRunner.execute(example.code);
        assert(result.ok && result.stdout === example.output, topic + ': output matches ' + example.title);
      }
    }
  }

  async function runContentChecks() {
    const targets = ['count', 'x', 'total', 'hits', 'ch', 'vowels', 'out', 'vals', 'evens', 'out'];
    for (let i = 0; i < PT.Curriculum.LESSONS.length; i++) {
      const lesson = PT.Curriculum.LESSONS[i];
      const run = await PT.PythonRunner.execute(lesson.guided.codeBefore + '\nimport json\nprint(json.dumps(' + targets[i] + '))');
      let value;
      try { value = JSON.parse(run.stdout); } catch (e) {}
      assert(run.ok && Evaluator.valuesEqual(value, lesson.guided.expected), lesson.id + ': guided answer matches Python');
    }
    async function verifyFinal(code, expected, label) {
      const names = Object.keys(expected);
      const run = await PT.PythonRunner.execute(code + '\nimport json\nprint(json.dumps({k: globals().get(k) for k in ' + JSON.stringify(names) + '}))');
      let actual;
      try { actual = JSON.parse(run.stdout); } catch (e) {}
      assert(run.ok && actual && names.every(function (name) { return Evaluator.valuesEqual(actual[name], expected[name]); }), label);
    }
    for (const lesson of PT.Curriculum.LESSONS) {
      const steps = lesson.example.steps;
      await verifyFinal(lesson.example.code, steps[steps.length - 1].after, lesson.id + ': worked example final values match Python');
    }
    for (const exercise of Data.EXERCISES) {
      const last = exercise.trace[exercise.trace.length - 1];
      const name = exercise.predictionTask.targetVar;
      await verifyFinal(exercise.code, { [name]: last.after[name] }, exercise.id + ': fixed exercise final value matches Python');
    }
    for (const template of PT.QuestionGenerator.TEMPLATES) {
      for (let i = 0; i < 2; i++) {
        const q = template.generate();
        const target = q.predictionTask.targetVar;
        assert(q.predictionTask.placeholder === 'Your answer', template.id + ': neutral authored placeholder');
        await verifyFinal(q.code, { [target]: q.trace[q.trace.length - 1].after[target] }, template.id + ': variation matches Python');
      }
    }
    for (const lesson of PT.Curriculum.LESSONS) {
      const available = PT.QuestionGenerator.eligibleTemplates({ topicSlug: lesson.topicSlug, lessonId: lesson.id, throughLesson: true });
      assert(available.length > 0 && available.every(function (t) {
        return PT.Curriculum.LESSONS.findIndex(function (l) { return l.id === t.lessonId; }) <= PT.Curriculum.LESSONS.indexOf(lesson);
      }), lesson.id + ': challenges use taught concepts');
    }
    const stage = document.getElementById('test-stage');
    const instances = new Set();
    for (const topic of ['loops', 'strings', 'lists']) {
      for (let i = 0; i < 5; i++) {
        const q = PT.QuestionGenerator.generateQuestion({ topicSlug: topic });
        assert(q && q.instanceId && !instances.has(q.instanceId), topic + ': unique challenge identity');
        instances.add(q.instanceId);
        stage.innerHTML = '';
        ExercisesUI.mountInteractiveLab(stage, q);
        assert(Array.from(stage.querySelectorAll('.prediction-input')).every(function (el) { return el.placeholder === 'Your answer'; }), topic + ': neutral placeholders');
        assert(!stage.querySelector('.trace-reveal-panel'), topic + ': trace hidden before submission');
        const run = await PT.PythonRunner.execute(q.code + '\nimport json\nprint(json.dumps(' + q.predictionTask.targetVar + '))');
        let value;
        try { value = JSON.parse(run.stdout); } catch (e) {}
        const final = q.trace[q.trace.length - 1].after[q.predictionTask.targetVar];
        assert(run.ok && Evaluator.valuesEqual(value, final), topic + ': generated final trace matches Python');
      }
    }
    const strings = document.getElementById('test-stage');
    PT.NotesUI.renderNotesView(strings, { categorySlug: 'strings' });
    const titles = Array.from(strings.querySelectorAll('.note-example h3')).map(function (el) { return el.textContent; });
    assert(titles.slice(0, 3).join('|') === '1. String creation|2. String indexing|3. String slicing', 'Strings: creation, indexing and slicing taught separately');
  }

  async function runDocumentStateChecks() {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    const loaded = function () { return new Promise(function (resolve) { frame.addEventListener('load', resolve, { once: true }); }); };
    const initial = loaded();
    frame.src = '../index.html#notes';
    document.body.appendChild(frame);
    try {
      await initial;
      let win = frame.contentWindow;
      assert(win.location.hash === '#home' && win.document.body.classList.contains('nav-state-initial'), 'Fresh document starts at Home with navigation locked');
      win.document.querySelector('#start-learning-btn').click();
      assert(!win.document.querySelector('#topic-modal').hidden, 'Fresh document opens topic selection');
      for (let i = 0; i < 2; i++) {
        const next = loaded();
        win.location.reload();
        await next;
        win = frame.contentWindow;
        assert(win.location.hash === '#home' && win.document.querySelector('#topic-modal').hidden, 'Reload clears transient modal state');
        assert(win.document.body.classList.contains('nav-state-initial'), 'Reload keeps navigation locked');
        win.document.querySelector('#start-learning-btn').click();
        assert(!win.document.querySelector('#topic-modal').hidden, 'Reloaded document responds once to Start');
      }
    } finally { frame.remove(); }

    const stage = document.getElementById('test-stage');
    stage.innerHTML = ExercisesUI.renderCodeBlock('x = 1\nprint(x)', 'copy_test.py', null, null);
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    let copied;
    try {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: function (text) { copied = text; return Promise.resolve(); } } });
      stage.querySelector('[data-copy-code]').click();
      await Promise.resolve();
      assert(copied === 'x = 1\nprint(x)', 'Code blocks copy exact multiline source');
    } finally {
      if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor); else delete navigator.clipboard;
    }
  }

  async function runPythonChecks() {
    const runner = PT.PythonRunner;
    for (const lesson of PT.Curriculum.LESSONS) {
      const spec = lesson.implement;
      const code = spec.starterBefore + '\n' + spec.solution.join('\n');
      const result = await runner.checkImplementation(spec, code);
      assert(result.status === 'correct', lesson.id + ': reference executes');
    }
    const spec = PT.Curriculum.LESSONS[0].implement;
    const cases = [
      ['total = 0\nfor i in [1, 2, 3, 4]:\n    total += i', 'correct'],
      ['total = 0\nfor j in range(1, 5, 1):\n    total += j', 'correct'],
      ['total = 0\nfor i in range(1, 5):\n    total += total', 'incorrect'],
      ['total = 0\nfor i in range(1, 5):\n    total += undefined_name', 'incorrect'],
      ['total = 0\nfor j in range(1, 5):\n    total += i', 'incorrect'],
      ['total = 0\nfor i in range(1, 5):\ntotal += i', 'incorrect']
    ];
    for (const item of cases) {
      const result = await runner.checkImplementation(spec, item[0]);
      assert(result.status === item[1], 'Python behavior: ' + item[0]);
    }
    const syntax = await runner.execute('if True\n    pass');
    assert(!syntax.ok && syntax.kind === 'syntax', 'Python reports syntax errors');
    const runtime = await runner.execute('print(missing_name)');
    assert(!runtime.ok && runtime.kind === 'runtime', 'Python reports runtime errors');
    const timeout = await runner.execute('while True:\n    pass');
    assert(!timeout.ok && timeout.kind === 'timeout', 'Python stops infinite loops');
    for (const code of ['for x in range(3)\n    pass', 'x = [1 2]', 'x = (1 + 2', 'x = "hello', 'if True: pass else: pass']) {
      const result = await runner.diagnose(code);
      assert(result.available && result.diagnostic && result.diagnostic.line >= 1 && result.diagnostic.hint, 'Python parser: diagnoses ' + code);
    }
    const valid = await runner.diagnose('while True: pass');
    assert(valid.available && valid.diagnostic === null, 'Python parser: compiles without executing');
    const output = await runner.execute('print("hello")');
    assert(output.ok && output.stdout === 'hello', 'Python captures standard output');
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const savedProgress = sessionStorage.getItem('pt_learning_progress_v2');
    sessionStorage.removeItem('pt_learning_progress_v2');
    runUnitTests();
    runExerciseDomTests();
    await runCurriculumAndGeneratorTests();
    await runPythonChecks();
    await runNotesChecks();
    await runContentChecks();
    await runSubmissionRaceChecks();
    runQuizChecks();
    await runProgressChecks();
    await runDocumentStateChecks();
    runLosslessHighlightingAndThemeTests();

    if (savedProgress === null) sessionStorage.removeItem('pt_learning_progress_v2'); else sessionStorage.setItem('pt_learning_progress_v2', savedProgress);
    const passed = results.filter(function (r) { return r.passed; }).length;
    const failed = results.filter(function (r) { return !r.passed; });
    const summaryEl = document.getElementById('test-summary');
    summaryEl.textContent = 'PASSED ' + passed + '/' + results.length + (failed.length ? ' | FAILED: ' + failed.map(function (f) { return f.name; }).join(', ') : '');
    summaryEl.setAttribute('data-failed', String(failed.length));
  });
})(window);
