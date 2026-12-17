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

    // 4. Empty submission & first-error detection
    const ex1 = Data.EXERCISES[0];
    const emptyEval = Evaluator.evaluateExercise(ex1, ['', '3', '6', '10']);
    assert(emptyEval.status === 'incomplete' && emptyEval.missingIndices[0] === 0, 'Empty submission detected');

    const multiErrEval = Evaluator.evaluateExercise(ex1, ['1', '99', '6', '88']);
    assert(multiErrEval.status === 'evaluated', 'Multi-error evaluated');
    assert(!multiErrEval.allCorrect, 'Multi-error allCorrect is false');
    assert(multiErrEval.firstError && multiErrEval.firstError.index === 1, 'First error is checkpoint index 1 (not 3)');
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

  function runCurriculumAndGeneratorTests() {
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

    // Lesson engine 5-stage progression
    stage.innerHTML = '';
    LessonEngine.renderLesson(stage, 'loops', 'loops-for-range', 'learn');
    assert(Boolean(stage.querySelector('.learn-grid')), 'Stage 1 Learn renders');
    stage.querySelector('[data-go-stage="example"]').click();
    assert(Boolean(stage.querySelector('.step-inspector')), 'Stage 2 Worked Example renders');
    stage.querySelector('[data-go-stage="guided"]').click();
    assert(Boolean(stage.querySelector('[data-guided-form]')), 'Stage 3 Guided Practice renders');
    stage.querySelector('[data-go-stage="implement"]').click();
    assert(Boolean(stage.querySelector('[data-impl-form]')), 'Stage 4 Implementation renders');
    stage.querySelector('[data-go-stage="challenge"]').click();
    assert(Boolean(stage.querySelector('#lesson-challenge-mount .prediction-input')), 'Stage 5 Challenge renders');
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

    assert(getComputedStyle(codeBlockEl).backgroundColor === 'rgb(15, 23, 42)', 'Theme: .code-block background is #0f172a');
    assert(getComputedStyle(codeEl).backgroundColor === 'rgba(0, 0, 0, 0)', 'Theme: .code-pre code background is transparent (not light #f1f5f9)');
    assert(getComputedStyle(punctEl).color === 'rgb(248, 250, 252)', 'Theme: .tok-punct color is #f8fafc');
    assert(getComputedStyle(kwEl).color === 'rgb(216, 180, 254)', 'Theme: .tok-keyword color is #d8b4fe');
    assert(getComputedStyle(numEl).color === 'rgb(134, 239, 172)', 'Theme: .tok-number color is #86efac');
    assert(getComputedStyle(strEl).color === 'rgb(167, 243, 208)', 'Theme: .tok-string color is #a7f3d0');
    assert(getComputedStyle(funcEl).color === 'rgb(125, 211, 252)', 'Theme: .tok-func color is #7dd3fc');
    assert(getComputedStyle(commentEl).color === 'rgb(148, 163, 184)', 'Theme: .tok-comment color is #94a3b8');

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

  document.addEventListener('DOMContentLoaded', function () {
    runUnitTests();
    runExerciseDomTests();
    runCurriculumAndGeneratorTests();
    runLosslessHighlightingAndThemeTests();

    const passed = results.filter(function (r) { return r.passed; }).length;
    const failed = results.filter(function (r) { return !r.passed; });
    const summaryEl = document.getElementById('test-summary');
    summaryEl.textContent = 'PASSED ' + passed + '/' + results.length + (failed.length ? ' | FAILED: ' + failed.map(function (f) { return f.name; }).join(', ') : '');
    summaryEl.setAttribute('data-failed', String(failed.length));
  });
})(window);
