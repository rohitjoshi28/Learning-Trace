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

  document.addEventListener('DOMContentLoaded', function () {
    runUnitTests();
    runExerciseDomTests();
    runCurriculumAndGeneratorTests();

    const passed = results.filter(function (r) { return r.passed; }).length;
    const failed = results.filter(function (r) { return !r.passed; });
    const summaryEl = document.getElementById('test-summary');
    summaryEl.textContent = 'PASSED ' + passed + '/' + results.length + (failed.length ? ' | FAILED: ' + failed.map(function (f) { return f.name; }).join(', ') : '');
    summaryEl.setAttribute('data-failed', String(failed.length));
  });
})(window);
