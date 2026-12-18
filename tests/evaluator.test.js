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

    // 5. Boolean parsing & NaN rejection
    assert(Evaluator.parsePrediction('True', 'boolean').value === true, 'Boolean: True');
    assert(Evaluator.parsePrediction('False', 'boolean').value === false, 'Boolean: False');
    assert(!Evaluator.parsePrediction('maybe', 'boolean').valid, 'Boolean: rejects non-boolean');
    assert(!Evaluator.parsePrediction('NaN', 'number').valid, 'Number: rejects NaN');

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

      stage.querySelector('[data-go-stage="review"]').click();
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
    const output = await runner.execute('print("hello")');
    assert(output.ok && output.stdout === 'hello', 'Python captures standard output');
  }

  document.addEventListener('DOMContentLoaded', async function () {
    runUnitTests();
    runExerciseDomTests();
    await runCurriculumAndGeneratorTests();
    await runPythonChecks();
    runLosslessHighlightingAndThemeTests();

    const passed = results.filter(function (r) { return r.passed; }).length;
    const failed = results.filter(function (r) { return !r.passed; });
    const summaryEl = document.getElementById('test-summary');
    summaryEl.textContent = 'PASSED ' + passed + '/' + results.length + (failed.length ? ' | FAILED: ' + failed.map(function (f) { return f.name; }).join(', ') : '');
    summaryEl.setAttribute('data-failed', String(failed.length));
  });
})(window);
