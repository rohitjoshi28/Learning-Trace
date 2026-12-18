/*
 * Python Trace — Deterministic Question Bank & Variation Generator
 * Generates fresh, validated Python tracing questions per topic/lesson/difficulty
 * without immediate repeats and without AI APIs or eval().
 */

(function (global) {
  'use strict';

  const HISTORY_KEY = 'pt_qhist_v1';
  const memoryHistory = { loops: [], strings: [], lists: [] };

  function emptyHistory() {
    return { loops: [], strings: [], lists: [] };
  }

  function topicKey(topicSlug) {
    if (topicSlug === 'strings' || topicSlug === 'lists' || topicSlug === 'loops') return topicSlug;
    return 'loops';
  }

  let storageAvailable = true;
  let instanceSequence = 0;

  function readHistory() {
    if (!storageAvailable) return { loops: memoryHistory.loops.slice(), strings: memoryHistory.strings.slice(), lists: memoryHistory.lists.slice() };
    const hist = emptyHistory();
    try {
      const raw = global.localStorage.getItem(HISTORY_KEY);
      if (!raw) return hist;
      const parsed = JSON.parse(raw);
      ['loops', 'strings', 'lists'].forEach(function (key) {
        if (Array.isArray(parsed[key])) {
          hist[key] = parsed[key].filter(function (id) { return typeof id === 'string'; }).slice(-80);
        }
      });
    } catch (e) {
      storageAvailable = false;
      return {
        loops: memoryHistory.loops.slice(),
        strings: memoryHistory.strings.slice(),
        lists: memoryHistory.lists.slice()
      };
    }
    return hist;
  }

  function writeHistory(hist) {
    memoryHistory.loops = hist.loops.slice();
    memoryHistory.strings = hist.strings.slice();
    memoryHistory.lists = hist.lists.slice();
    try {
      global.localStorage.setItem(HISTORY_KEY, JSON.stringify({
        loops: hist.loops,
        strings: hist.strings,
        lists: hist.lists
      }));
    } catch (e) {
      storageAvailable = false;
      // Storage can be blocked. The in-memory copy still avoids repeats this session.
    }
  }

  function clearHistory() {
    writeHistory(emptyHistory());
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeStep(stepNum, line, statement, before, after, explanation, continues) {
    return {
      step: stepNum,
      line: line,
      statement: statement,
      before: JSON.parse(JSON.stringify(before)),
      after: JSON.parse(JSON.stringify(after)),
      explanation: explanation,
      continues: continues
    };
  }

  // Build a trace for a short program whose statements and resulting values are known.
  function traceQuestion(template, code, events, target, type, prompt) {
    let values = {};
    const trace = events.map(function (event, index) {
      const before = Object.assign({}, values);
      values = Object.assign({}, values, event[1]);
      return makeStep(index + 1, event[0], code.split('\n')[event[0] - 1].trim(),
        before, Object.assign({}, values), event[2], index < events.length - 1);
    });
    return {
      id: template.id + ':' + code, signature: template.id + ':' + code,
      title: template.title, topic: template.topic, difficulty: template.difficulty, number: 0,
      description: 'Trace the assignments in order before answering.',
      trackedVariables: Object.keys(values), code: code, trace: trace,
      predictionTask: { prompt: prompt, targetVar: target, valueType: type, placeholder: 'Your answer',
        checkpoints: [{ label: 'Final value', step: trace.length }] }
    };
  }

  function rangeReasoning(template, challenging) {
    const start = pickRandom([1, 2, 3]);
    const stop = start + pickRandom([3, 4]);
    const code = challenging
      ? 'total = 0\nfor i in range(' + start + ', ' + stop + '):\n    total += i\n    total *= 2'
      : 'total = 0\ncount = 0\nfor i in range(' + start + ', ' + stop + '):\n    count += 1\n    total += i * count';
    const events = [[1, {total: 0}, 'Initialize total.']];
    let total = 0, count = 0;
    if (!challenging) events.push([2, {count: 0}, 'Initialize the counter.']);
    for (let i = start; i < stop; i++) {
      events.push([challenging ? 2 : 3, {i: i}, 'The range supplies the next value.']);
      if (!challenging) {
        count++;
        events.push([4, {count: count}, 'Record one more iteration.']);
      }
      total += challenging ? i : i * count;
      events.push([challenging ? 3 : 5, {total: total}, challenging ? 'Add the current value to total.' : 'Add the current value multiplied by the iteration count.']);
      if (challenging) {
        total *= 2;
        events.push([4, {total: total}, 'Double the updated total before the next pass.']);
      }
    }
    return traceQuestion(template, code, events, 'total', 'number', 'What is total after the loop?');
  }

  function stringReasoning(template, challenging) {
    const word = pickRandom(['planet', 'garden', 'silver', 'market']);
    const code = challenging
      ? 'word = "' + word + '"\npair = word[-2] + word[1]\nresult = pair[1] + pair[0] + word[-1]'
      : 'word = "' + word + '"\nfirst = word[0]\nresult = word[-1] + first';
    const events = [[1, {word: word}, 'Assign the string.']];
    if (challenging) {
      const pair = word[word.length - 2] + word[1];
      events.push([2, {pair: pair}, 'Join the selected characters in order.']);
      events.push([3, {result: pair[1] + pair[0] + word[word.length - 1]}, 'Read the pair in reverse order and append the last character.']);
    } else {
      events.push([2, {first: word[0]}, 'Read the first character.']);
      events.push([3, {result: word[word.length - 1] + word[0]}, 'Join the last character and the saved first character.']);
    }
    return traceQuestion(template, code, events, 'result', 'string', 'What is the final value of result?');
  }

  function listReasoning(template, challenging) {
    const a = pickRandom([1, 2, 3]), b = a + 3, c = a + 6;
    const items = [a, b, c];
    const code = challenging
      ? 'items = [' + items.join(', ') + ']\nitems[0] = items[1]\nitems[1] = items[2]\nitems[2] = items[0]'
      : 'items = [' + items.join(', ') + ']\nitems[0] = items[2]\nitems[2] = items[1]';
    const events = [[1, {items: items.slice()}, 'Create the list.']];
    items[0] = items[challenging ? 1 : 2];
    events.push([2, {items: items.slice()}, 'Read the right side before replacing index 0.']);
    if (challenging) {
      items[1] = items[2];
      events.push([3, {items: items.slice()}, 'Replace index 1 using the current list.']);
      items[2] = items[0];
      events.push([4, {items: items.slice()}, 'Read the updated index 0 before replacing index 2.']);
    } else {
      items[2] = items[1];
      events.push([3, {items: items.slice()}, 'Replace index 2 with the value at index 1.']);
    }
    return traceQuestion(template, code, events, 'items', 'list', 'What is the final list?');
  }

  function reasoningTemplates() {
    const groups = [
      ['loops', 'loops-for-range', rangeReasoning, 'Trace range updates'],
      ['strings', 'strings-indexing', stringReasoning, 'Combine string indexes'],
      ['lists', 'lists-basics', listReasoning, 'Trace list replacements']
    ];
    const result = [];
    groups.forEach(function (group) {
      ['Medium', 'Challenging'].forEach(function (level) {
        result.push({id: 'tpl-' + group[0] + '-reasoning-' + level.toLowerCase(),
          topicSlug: group[0], topic: group[0][0].toUpperCase() + group[0].slice(1),
          lessonId: group[1], difficulty: level, title: group[3],
          generate: function () { return group[2](this, level === 'Challenging'); }});
      });
    });
    result.push({
      id: 'tpl-lists-read-index', topicSlug: 'lists', topic: 'Lists',
      lessonId: 'lists-basics', difficulty: 'Easy', title: 'Read a list element',
      generate: function () {
        const items = [pickRandom([2, 3, 4]), pickRandom([5, 6, 7]), pickRandom([8, 9, 10])];
        const index = pickRandom([0, 1, 2]);
        const code = 'items = [' + items.join(', ') + ']\nvalue = items[' + index + ']';
        return traceQuestion(this, code, [
          [1, {items: items}, 'Create the list.'],
          [2, {value: items[index]}, 'Read the element at the selected index.']
        ], 'value', 'number', 'What is value after the assignment?');
      }
    });
    return result;
  }

  const TEMPLATES = [
    {
      id: 'tpl-loops-while-empty', topicSlug: 'loops', topic: 'Loops',
      lessonId: 'loops-while', difficulty: 'Easy', title: 'A loop that never starts',
      generate: function () {
        const n = pickRandom([0, -2, -5]);
        return {
          id: 'while-empty-' + n, signature: this.id + ':' + n,
          title: this.title, topic: this.topic, difficulty: this.difficulty,
          description: 'Check the condition before the first iteration.',
          trackedVariables: ['n', 'hits'],
          code: 'n = ' + n + '\nhits = 0\nwhile n > 0:\n    hits += 1\n    n -= 1',
          trace: [
            makeStep(1, 1, 'n = ' + n, {}, {n: n}, 'Set the initial value of n.', true),
            makeStep(2, 2, 'hits = 0', {n: n}, {n: n, hits: 0}, 'Start the counter at zero.', true),
            makeStep(3, 3, 'while n > 0:', {n: n, hits: 0}, {n: n, hits: 0}, 'The condition is false immediately, so the body is skipped.', false)
          ],
          predictionTask: {prompt: 'What is hits when the condition is tested?', targetVar: 'hits', valueType: 'number', placeholder: 'Your answer', checkpoints: [{label: 'At loop exit', step: 3}]}
        };
      }
    },
    {
      id: 'tpl-strings-boundary', topicSlug: 'strings', topic: 'Strings',
      lessonId: 'strings-iteration', difficulty: 'Medium', title: 'Read both ends of a string',
      generate: function () {
        const word = pickRandom(['loop', 'code', 'list']);
        const first = word[0], last = word[word.length - 1];
        return {
          id: 'string-ends-' + word, signature: this.id + ':' + word,
          title: this.title, topic: this.topic, difficulty: this.difficulty,
          description: 'Track how positive and negative indexes select characters.',
          trackedVariables: ['word', 'pair'],
          code: 'word = "' + word + '"\npair = word[-1] + word[0]',
          trace: [
            makeStep(1, 1, 'word = "' + word + '"', {}, {word: word}, 'Assign the word.', true),
            makeStep(2, 2, 'pair = word[-1] + word[0]', {word: word}, {word: word, pair: last + first}, 'Read the last character, then the first, and join them in that order.', false)
          ],
          predictionTask: {prompt: 'What is pair after the assignment?', targetVar: 'pair', valueType: 'string', placeholder: 'Your answer', checkpoints: [{label: 'After joining', step: 2}]}
        };
      }
    },
    {
      id: 'tpl-lists-swap', topicSlug: 'lists', topic: 'Lists',
      lessonId: 'lists-basics', difficulty: 'Medium', title: 'Swap list elements with a temporary value',
      generate: function () {
        const a = pickRandom([1, 2, 3]), b = a + 4;
        return {
          id: 'list-swap-' + a, signature: this.id + ':' + a,
          title: this.title, topic: this.topic, difficulty: this.difficulty,
          description: 'Track the list after each replacement.',
          trackedVariables: ['items', 'saved'],
          code: 'items = [' + a + ', ' + b + ']\nsaved = items[0]\nitems[0] = items[1]\nitems[1] = saved',
          trace: [
            makeStep(1, 1, 'items = [' + a + ', ' + b + ']', {}, {items: [a,b]}, 'Create the list.', true),
            makeStep(2, 2, 'saved = items[0]', {items: [a,b]}, {items: [a,b], saved: a}, 'Save the first value before overwriting it.', true),
            makeStep(3, 3, 'items[0] = items[1]', {items: [a,b], saved: a}, {items: [b,b], saved: a}, 'Replace index 0 with the value at index 1.', true),
            makeStep(4, 4, 'items[1] = saved', {items: [b,b], saved: a}, {items: [b,a], saved: a}, 'Restore the saved value at index 1.', false)
          ],
          predictionTask: {prompt: 'What does items contain after each replacement?', targetVar: 'items', valueType: 'list', placeholder: 'Your answer', checkpoints: [{label: 'First replacement', step: 3}, {label: 'Second replacement', step: 4}]}
        };
      }
    },

    // ---------- LOOPS ----------
    {
      id: 'tpl-loops-range-step',
      topicSlug: 'loops',
      topic: 'Loops',
      lessonId: 'loops-for-range',
      difficulty: 'Easy',
      title: 'Stepping Through range(start, stop, step)',
      generate: function () {
        const start = pickRandom([0, 1, 2]);
        const stepVal = pickRandom([2, 3]);
        const count = pickRandom([3, 4]);
        const stop = start + stepVal * count;
        const sig = start + ':' + stop + ':' + stepVal;

        const code = 'total = 0\nfor i in range(' + start + ', ' + stop + ', ' + stepVal + '):\n    total += i';
        const trace = [];
        let step = 1;
        let total = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'total = 0', {}, { total: 0 }, 'Initialize total to 0.', true));
        let lastI = null;
        for (let i = start; i < stop; i += stepVal) {
          const prev = lastI === null ? { total: total } : { total: total, i: lastI };
          trace.push(makeStep(step++, 2, 'for i in range(' + start + ', ' + stop + ', ' + stepVal + '):', prev, { total: total, i: i }, 'range(' + start + ', ' + stop + ', ' + stepVal + ') assigns i = ' + i + '.', true));
          const beforeTotal = total;
          total += i;
          trace.push(makeStep(step++, 3, 'total += i', { total: beforeTotal, i: i }, { total: total, i: i }, 'Add i (' + i + ') to total (' + beforeTotal + '), updating total to ' + total + '.', true));
          checkpoints.push({ label: 'After i = ' + i, step: step - 1 });
          lastI = i;
        }
        trace.push(makeStep(step++, 2, 'for i in range(' + start + ', ' + stop + ', ' + stepVal + '):', { total: total, i: lastI }, { total: total, i: lastI }, 'Next value would reach ' + stop + ', which is excluded, so the loop exits.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace total as i steps by ' + stepVal + ' from ' + start + ' up to (but excluding) ' + stop + '.',
          trackedVariables: ['total', 'i'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What will total equal after each step of i?',
            targetVar: 'total',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-loops-range-sum',
      topicSlug: 'loops',
      topic: 'Loops',
      lessonId: 'loops-for-range',
      difficulty: 'Easy',
      title: 'Accumulating a Range Sum',
      generate: function () {
        const initTotal = pickRandom([0, 2, 5, 10]);
        const start = pickRandom([1, 2, 3]);
        const count = pickRandom([3, 4]);
        const stop = start + count;
        const sig = initTotal + ':' + start + ':' + stop;

        const code = 'total = ' + initTotal + '\nfor i in range(' + start + ', ' + stop + '):\n    total += i';
        const trace = [];
        let step = 1;
        let total = initTotal;

        trace.push(makeStep(step++, 1, 'total = ' + initTotal, {}, { total: total }, 'Initialize total to ' + initTotal + '.', true));
        const checkpoints = [];

        for (let i = start; i < stop; i++) {
          const prev = i === start ? { total: total } : { total: total, i: i - 1 };
          trace.push(makeStep(step++, 2, 'for i in range(' + start + ', ' + stop + '):', prev, { total: total, i: i }, 'range(' + start + ', ' + stop + ') assigns i = ' + i + '.', true));
          const beforeBody = { total: total, i: i };
          total += i;
          trace.push(makeStep(step++, 3, 'total += i', beforeBody, { total: total, i: i }, 'Add i (' + i + ') to total (' + beforeBody.total + '), updating total to ' + total + '.', true));
          checkpoints.push({ label: 'After i = ' + i, step: step - 1 });
        }
        trace.push(makeStep(step++, 2, 'for i in range(' + start + ', ' + stop + '):', { total: total, i: stop - 1 }, { total: total, i: stop - 1 }, 'range(' + start + ', ' + stop + ') stops before ' + stop + ', so the loop exits.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace total as the for loop iterates over range(' + start + ', ' + stop + ').',
          trackedVariables: ['total', 'i'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What will total equal after each iteration?',
            targetVar: 'total',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-loops-while-step',
      topicSlug: 'loops',
      topic: 'Loops',
      lessonId: 'loops-while',
      difficulty: 'Medium',
      title: 'While Loop Countdown',
      generate: function () {
        const startN = pickRandom([5, 6, 7, 8]);
        const dec = pickRandom([2, 3]);
        const sig = startN + ':' + dec;

        const code = 'n = ' + startN + '\nwhile n > 0:\n    n -= ' + dec;
        const trace = [];
        let step = 1;
        let n = startN;
        const checkpoints = [];
        let iter = 1;

        trace.push(makeStep(step++, 1, 'n = ' + startN, {}, { n: n }, 'Initialize n to ' + startN + '.', true));
        while (n > 0) {
          trace.push(makeStep(step++, 2, 'while n > 0:', { n: n }, { n: n }, n + ' > 0 is True, so enter the loop body.', true));
          const oldN = n;
          n -= dec;
          trace.push(makeStep(step++, 3, 'n -= ' + dec, { n: oldN }, { n: n }, 'Subtract ' + dec + ' from ' + oldN + ', updating n to ' + n + '.', true));
          checkpoints.push({ label: 'Iteration ' + iter++, step: step - 1 });
        }
        trace.push(makeStep(step++, 2, 'while n > 0:', { n: n }, { n: n }, n + ' > 0 is False, so the while loop terminates.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Track n across every subtraction until n > 0 becomes False.',
          trackedVariables: ['n'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What will n equal after each subtraction?',
            targetVar: 'n',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-loops-break-continue',
      topicSlug: 'loops',
      topic: 'Loops',
      lessonId: 'loops-break-continue',
      difficulty: 'Medium',
      title: 'Loop with continue and break',
      generate: function () {
        const skipVal = pickRandom([2, 3]);
        const stopVal = pickRandom([4, 5]);
        const nums = [1, 2, 3, 4, 5];
        const sig = skipVal + ':' + stopVal;

        const code = 'total = 0\nfor n in [1, 2, 3, 4, 5]:\n    if n == ' + skipVal + ':\n        continue\n    if n == ' + stopVal + ':\n        break\n    total += n';
        const trace = [];
        let step = 1;
        let total = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'total = 0', {}, { total: 0 }, 'Initialize total to 0.', true));
        for (let idx = 0; idx < nums.length; idx++) {
          const n = nums[idx];
          const prev = idx === 0 ? { total: total } : { total: total, n: nums[idx - 1] };
          trace.push(makeStep(step++, 2, 'for n in [1, 2, 3, 4, 5]:', prev, { total: total, n: n }, 'Assign n = ' + n + '.', true));
          trace.push(makeStep(step++, 3, 'if n == ' + skipVal + ':', { total: total, n: n }, { total: total, n: n }, n + ' == ' + skipVal + ' is ' + (n === skipVal ? 'True' : 'False') + '.', true));
          if (n === skipVal) {
            trace.push(makeStep(step++, 4, 'continue', { total: total, n: n }, { total: total, n: n }, 'continue skips the rest of this iteration.', true));
            checkpoints.push({ label: 'After n = ' + n, step: step - 1 });
            continue;
          }
          trace.push(makeStep(step++, 5, 'if n == ' + stopVal + ':', { total: total, n: n }, { total: total, n: n }, n + ' == ' + stopVal + ' is ' + (n === stopVal ? 'True' : 'False') + '.', true));
          if (n === stopVal) {
            trace.push(makeStep(step++, 6, 'break', { total: total, n: n }, { total: total, n: n }, 'break exits the loop immediately.', false));
            checkpoints.push({ label: 'At n = ' + n + ' (break)', step: step - 1 });
            break;
          }
          const prevTotal = total;
          total += n;
          trace.push(makeStep(step++, 7, 'total += n', { total: prevTotal, n: n }, { total: total, n: n }, 'Add ' + n + ' to total (' + prevTotal + '), updating total to ' + total + '.', true));
          checkpoints.push({ label: 'After n = ' + n, step: step - 1 });
        }

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace total when ' + skipVal + ' is skipped with continue and ' + stopVal + ' stops the loop with break.',
          trackedVariables: ['total', 'n'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What is total at each point in the loop?',
            targetVar: 'total',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-loops-nested-count',
      topicSlug: 'loops',
      topic: 'Loops',
      lessonId: 'loops-nested',
      difficulty: 'Challenging',
      title: 'Nested Loop Accumulator',
      generate: function () {
        const rows = pickRandom([2, 3]);
        const cols = pickRandom([2, 3]);
        const threshold = pickRandom([1, 2]);
        const sig = rows + ':' + cols + ':' + threshold;

        const code = 'hits = 0\nfor r in range(' + rows + '):\n    for c in range(' + cols + '):\n        if r + c >= ' + threshold + ':\n            hits += 1';
        const trace = [];
        let step = 1;
        let hits = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'hits = 0', {}, { hits: 0 }, 'Initialize hits to 0.', true));
        for (let r = 0; r < rows; r++) {
          const rPrev = r === 0 ? { hits: hits } : { hits: hits, r: r - 1, c: cols - 1 };
          trace.push(makeStep(step++, 2, 'for r in range(' + rows + '):', rPrev, { hits: hits, r: r }, 'Outer loop sets r = ' + r + '.', true));
          for (let c = 0; c < cols; c++) {
            const cPrev = c === 0 ? { hits: hits, r: r } : { hits: hits, r: r, c: c - 1 };
            trace.push(makeStep(step++, 3, 'for c in range(' + cols + '):', cPrev, { hits: hits, r: r, c: c }, 'Inner loop sets c = ' + c + '.', true));
            const cond = r + c >= threshold;
            trace.push(makeStep(step++, 4, 'if r + c >= ' + threshold + ':', { hits: hits, r: r, c: c }, { hits: hits, r: r, c: c }, r + ' + ' + c + ' >= ' + threshold + ' is ' + (cond ? 'True' : 'False') + '.', true));
            if (cond) {
              const oldHits = hits;
              hits += 1;
              trace.push(makeStep(step++, 5, 'hits += 1', { hits: oldHits, r: r, c: c }, { hits: hits, r: r, c: c }, 'Increment hits to ' + hits + '.', true));
            }
          }
          checkpoints.push({ label: 'End of row r = ' + r, step: step - 1 });
        }
        trace.push(makeStep(step++, 2, 'for r in range(' + rows + '):', { hits: hits, r: rows - 1, c: cols - 1 }, { hits: hits, r: rows - 1, c: cols - 1 }, 'Outer loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Track hits across all ' + rows + 'x' + cols + ' pairs where r + c >= ' + threshold + '.',
          trackedVariables: ['hits', 'r', 'c'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What is hits at the end of each outer row r?',
            targetVar: 'hits',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },

    // ---------- STRINGS ----------
    {
      id: 'tpl-strings-neg-index',
      topicSlug: 'strings',
      topic: 'Strings',
      lessonId: 'strings-indexing',
      difficulty: 'Easy',
      title: 'Reading Characters from the End',
      generate: function () {
        const word = pickRandom(['code', 'loop', 'data', 'node', 'byte']);
        const sig = word;
        const code = 'word = "' + word + '"\nrev = ""\nfor i in range(1, len(word) + 1):\n    rev += word[-i]';
        const trace = [];
        let step = 1;
        let rev = '';
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'word = "' + word + '"', {}, { word: word }, 'Assign "' + word + '" to word.', true));
        trace.push(makeStep(step++, 2, 'rev = ""', { word: word }, { word: word, rev: '' }, 'Initialize rev to "".', true));
        for (let i = 1; i <= word.length; i++) {
          const prev = i === 1 ? { word: word, rev: rev } : { word: word, rev: rev, i: i - 1 };
          trace.push(makeStep(step++, 3, 'for i in range(1, len(word) + 1):', prev, { word: word, rev: rev, i: i }, 'Assign i = ' + i + '.', true));
          const ch = word[word.length - i];
          const oldRev = rev;
          rev += ch;
          trace.push(makeStep(step++, 4, 'rev += word[-i]', { word: word, rev: oldRev, i: i }, { word: word, rev: rev, i: i }, 'word[-' + i + '] is "' + ch + '", so rev becomes "' + rev + '".', true));
          checkpoints.push({ label: 'After i = ' + i, step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for i in range(1, len(word) + 1):', { word: word, rev: rev, i: word.length }, { word: word, rev: rev, i: word.length }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace rev as negative indexing word[-i] reads "' + word + '" from right to left.',
          trackedVariables: ['word', 'rev', 'i'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What string does rev hold after each step?',
            targetVar: 'rev',
            valueType: 'string',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-strings-reverse',
      topicSlug: 'strings',
      topic: 'Strings',
      lessonId: 'strings-iteration',
      difficulty: 'Easy',
      title: 'Character-by-Character Builder',
      generate: function () {
        const word = pickRandom(['loop', 'byte', 'grid', 'list']);
        const prepend = pickRandom([true, false]);
        const sig = word + ':' + (prepend ? 'pre' : 'app');

        const expr = prepend ? 'ch + out' : 'out + ch';
        const code = 'word = "' + word + '"\nout = ""\nfor ch in word:\n    out = ' + expr;
        const trace = [];
        let step = 1;
        let out = '';
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'word = "' + word + '"', {}, { word: word }, 'Assign "' + word + '" to word.', true));
        trace.push(makeStep(step++, 2, 'out = ""', { word: word }, { word: word, out: '' }, 'Initialize out to "".', true));
        for (let i = 0; i < word.length; i++) {
          const ch = word[i];
          const prev = i === 0 ? { word: word, out: out } : { word: word, out: out, ch: word[i - 1] };
          trace.push(makeStep(step++, 3, 'for ch in word:', prev, { word: word, out: out, ch: ch }, 'Assign ch = "' + ch + '".', true));
          const oldOut = out;
          out = prepend ? ch + out : out + ch;
          trace.push(makeStep(step++, 4, 'out = ' + expr, { word: word, out: oldOut, ch: ch }, { word: word, out: out, ch: ch }, (prepend ? 'Prepend' : 'Append') + ' "' + ch + '" -> out becomes "' + out + '".', true));
          checkpoints.push({ label: "After ch = '" + ch + "'", step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for ch in word:', { word: word, out: out, ch: word[word.length - 1] }, { word: word, out: out, ch: word[word.length - 1] }, 'All characters processed.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace out as each character of "' + word + '" is combined using ' + expr + '.',
          trackedVariables: ['word', 'out', 'ch'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What string does out hold after each character?',
            targetVar: 'out',
            valueType: 'string',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-strings-index-count',
      topicSlug: 'strings',
      topic: 'Strings',
      lessonId: 'strings-iteration',
      difficulty: 'Medium',
      title: 'Indexing and Vowel Counter',
      generate: function () {
        const word = pickRandom(['trace', 'apple', 'guide', 'stone']);
        const sig = word;
        const code = 'text = "' + word + '"\nvowels = 0\nfor i in range(len(text)):\n    ch = text[i]\n    if ch in "aeiou":\n        vowels += 1';
        const trace = [];
        let step = 1;
        let vowels = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'text = "' + word + '"', {}, { text: word }, 'Assign "' + word + '" to text.', true));
        trace.push(makeStep(step++, 2, 'vowels = 0', { text: word }, { text: word, vowels: 0 }, 'Initialize vowels to 0.', true));

        for (let i = 0; i < word.length; i++) {
          const prevLoop = i === 0 ? { text: word, vowels: vowels } : { text: word, vowels: vowels, i: i - 1, ch: word[i - 1] };
          trace.push(makeStep(step++, 3, 'for i in range(len(text)):', prevLoop, { text: word, vowels: vowels, i: i }, 'Assign i = ' + i + '.', true));
          const ch = word[i];
          trace.push(makeStep(step++, 4, 'ch = text[i]', { text: word, vowels: vowels, i: i }, { text: word, vowels: vowels, i: i, ch: ch }, 'text[' + i + '] is "' + ch + '".', true));
          const isVowel = 'aeiou'.indexOf(ch) !== -1;
          trace.push(makeStep(step++, 5, 'if ch in "aeiou":', { text: word, vowels: vowels, i: i, ch: ch }, { text: word, vowels: vowels, i: i, ch: ch }, '"' + ch + '" in "aeiou" is ' + (isVowel ? 'True' : 'False') + '.', true));
          if (isVowel) {
            const oldV = vowels;
            vowels += 1;
            trace.push(makeStep(step++, 6, 'vowels += 1', { text: word, vowels: oldV, i: i, ch: ch }, { text: word, vowels: vowels, i: i, ch: ch }, 'Increment vowels to ' + vowels + '.', true));
          }
          checkpoints.push({ label: "i = " + i + " ('" + ch + "')", step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for i in range(len(text)):', { text: word, vowels: vowels, i: word.length - 1, ch: word[word.length - 1] }, { text: word, vowels: vowels, i: word.length - 1, ch: word[word.length - 1] }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Use index access text[i] to count vowels in "' + word + '".',
          trackedVariables: ['text', 'vowels', 'i', 'ch'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What does vowels equal after checking each index i?',
            targetVar: 'vowels',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-strings-mask',
      topicSlug: 'strings',
      topic: 'Strings',
      lessonId: 'strings-reassignment',
      difficulty: 'Challenging',
      title: 'Masking Characters via Reassignment',
      generate: function () {
        const raw = pickRandom(['a1b2', 'x9y0', 'p3q4', 'm7n8']);
        const maskChar = pickRandom(['*', '#']);
        const sig = raw + ':' + maskChar;
        const code = 'raw = "' + raw + '"\nresult = ""\nfor ch in raw:\n    if ch.isdigit():\n        result += "' + maskChar + '"\n    else:\n        result += ch';
        const trace = [];
        let step = 1;
        let result = '';
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'raw = "' + raw + '"', {}, { raw: raw }, 'Assign "' + raw + '" to raw.', true));
        trace.push(makeStep(step++, 2, 'result = ""', { raw: raw }, { raw: raw, result: '' }, 'Initialize result to "".', true));
        for (let i = 0; i < raw.length; i++) {
          const ch = raw[i];
          const prev = i === 0 ? { raw: raw, result: result } : { raw: raw, result: result, ch: raw[i - 1] };
          trace.push(makeStep(step++, 3, 'for ch in raw:', prev, { raw: raw, result: result, ch: ch }, 'Assign ch = "' + ch + '".', true));
          const isDig = /^\d$/.test(ch);
          trace.push(makeStep(step++, 4, 'if ch.isdigit():', { raw: raw, result: result, ch: ch }, { raw: raw, result: result, ch: ch }, '"' + ch + '".isdigit() is ' + (isDig ? 'True' : 'False') + '.', true));
          const oldRes = result;
          result += isDig ? maskChar : ch;
          const ln = isDig ? 5 : 7;
          const stmt = isDig ? 'result += "' + maskChar + '"' : 'result += ch';
          trace.push(makeStep(step++, ln, stmt, { raw: raw, result: oldRes, ch: ch }, { raw: raw, result: result, ch: ch }, 'Reassign result to "' + result + '".', true));
          checkpoints.push({ label: "After ch = '" + ch + "'", step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for ch in raw:', { raw: raw, result: result, ch: raw[raw.length - 1] }, { raw: raw, result: result, ch: raw[raw.length - 1] }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace how result is rebuilt with "' + maskChar + '" replacing digits in "' + raw + '".',
          trackedVariables: ['raw', 'result', 'ch'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What string does result hold after each character?',
            targetVar: 'result',
            valueType: 'string',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },

    // ---------- LISTS ----------
    {
      id: 'tpl-lists-even-sum',
      topicSlug: 'lists',
      topic: 'Lists',
      lessonId: 'lists-operations',
      difficulty: 'Medium',
      title: 'Summing Matching List Elements',
      generate: function () {
        const nums = pickRandom([[2, 5, 4, 3], [6, 1, 8, 3], [4, 7, 2, 9]]);
        const sig = nums.join(',');
        const code = 'nums = ' + JSON.stringify(nums) + '\ntotal = 0\nfor x in nums:\n    if x % 2 == 0:\n        total += x';
        const trace = [];
        let step = 1;
        let total = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'nums = ' + JSON.stringify(nums), {}, { nums: nums.slice() }, 'Create nums list.', true));
        trace.push(makeStep(step++, 2, 'total = 0', { nums: nums.slice() }, { nums: nums.slice(), total: 0 }, 'Initialize total to 0.', true));

        for (let i = 0; i < nums.length; i++) {
          const x = nums[i];
          const prev = i === 0 ? { nums: nums.slice(), total: total } : { nums: nums.slice(), total: total, x: nums[i - 1] };
          trace.push(makeStep(step++, 3, 'for x in nums:', prev, { nums: nums.slice(), total: total, x: x }, 'Assign x = ' + x + '.', true));
          const isEven = x % 2 === 0;
          trace.push(makeStep(step++, 4, 'if x % 2 == 0:', { nums: nums.slice(), total: total, x: x }, { nums: nums.slice(), total: total, x: x }, x + ' % 2 == 0 is ' + (isEven ? 'True' : 'False') + '.', true));
          if (isEven) {
            const oldTotal = total;
            total += x;
            trace.push(makeStep(step++, 5, 'total += x', { nums: nums.slice(), total: oldTotal, x: x }, { nums: nums.slice(), total: total, x: x }, 'Add ' + x + ' to total -> ' + total + '.', true));
          }
          checkpoints.push({ label: 'After x = ' + x, step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for x in nums:', { nums: nums.slice(), total: total, x: nums[nums.length - 1] }, { nums: nums.slice(), total: total, x: nums[nums.length - 1] }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace total as even numbers in ' + JSON.stringify(nums) + ' are added.',
          trackedVariables: ['nums', 'total', 'x'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What does total equal after checking each element x?',
            targetVar: 'total',
            valueType: 'number',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-lists-inplace',
      topicSlug: 'lists',
      topic: 'Lists',
      lessonId: 'lists-basics',
      difficulty: 'Medium',
      title: 'In-Place List Element Update',
      generate: function () {
        const nums = pickRandom([[2, 4, 6], [1, 3, 5], [5, 10, 15]]);
        const mult = pickRandom([1, 2]);
        const sig = nums.join(',') + ':' + mult;
        const expr = mult === 1 ? 'nums[i] + i' : 'nums[i] + i * 2';
        const code = 'nums = ' + JSON.stringify(nums) + '\nfor i in range(len(nums)):\n    nums[i] = ' + expr;
        const trace = [];
        let step = 1;
        const working = nums.slice();
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'nums = ' + JSON.stringify(nums), {}, { nums: working.slice() }, 'Create list ' + JSON.stringify(nums) + '.', true));
        for (let i = 0; i < working.length; i++) {
          const prev = i === 0 ? { nums: working.slice() } : { nums: working.slice(), i: i - 1 };
          trace.push(makeStep(step++, 2, 'for i in range(len(nums)):', prev, { nums: working.slice(), i: i }, 'Assign i = ' + i + '.', true));
          const beforeSnap = { nums: working.slice(), i: i };
          working[i] = working[i] + i * mult;
          trace.push(makeStep(step++, 3, 'nums[i] = ' + expr, beforeSnap, { nums: working.slice(), i: i }, 'Update nums[' + i + '] to ' + working[i] + ' -> ' + JSON.stringify(working) + '.', true));
          checkpoints.push({ label: 'After i = ' + i, step: step - 1 });
        }
        trace.push(makeStep(step++, 2, 'for i in range(len(nums)):', { nums: working.slice(), i: working.length - 1 }, { nums: working.slice(), i: working.length - 1 }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Predict how nums mutates in-place at each index i.',
          trackedVariables: ['nums', 'i'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What does the list nums contain after each index i?',
            targetVar: 'nums',
            valueType: 'list',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-lists-append-filter',
      topicSlug: 'lists',
      topic: 'Lists',
      lessonId: 'lists-append',
      difficulty: 'Easy',
      title: 'Filtering Elements with append()',
      generate: function () {
        const scores = pickRandom([[12, 5, 18, 7], [4, 15, 9, 20], [11, 8, 14, 3]]);
        const cutoff = pickRandom([10, 12]);
        const sig = scores.join(',') + ':' + cutoff;
        const code = 'scores = ' + JSON.stringify(scores) + '\npassing = []\nfor s in scores:\n    if s >= ' + cutoff + ':\n        passing.append(s)';
        const trace = [];
        let step = 1;
        const passing = [];
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'scores = ' + JSON.stringify(scores), {}, { scores: scores.slice() }, 'Create scores list.', true));
        trace.push(makeStep(step++, 2, 'passing = []', { scores: scores.slice() }, { scores: scores.slice(), passing: [] }, 'Initialize passing to [].', true));

        for (let i = 0; i < scores.length; i++) {
          const s = scores[i];
          const prev = i === 0 ? { scores: scores.slice(), passing: passing.slice() } : { scores: scores.slice(), passing: passing.slice(), s: scores[i - 1] };
          trace.push(makeStep(step++, 3, 'for s in scores:', prev, { scores: scores.slice(), passing: passing.slice(), s: s }, 'Assign s = ' + s + '.', true));
          const pass = s >= cutoff;
          trace.push(makeStep(step++, 4, 'if s >= ' + cutoff + ':', { scores: scores.slice(), passing: passing.slice(), s: s }, { scores: scores.slice(), passing: passing.slice(), s: s }, s + ' >= ' + cutoff + ' is ' + (pass ? 'True' : 'False') + '.', true));
          if (pass) {
            const oldP = passing.slice();
            passing.push(s);
            trace.push(makeStep(step++, 5, 'passing.append(s)', { scores: scores.slice(), passing: oldP, s: s }, { scores: scores.slice(), passing: passing.slice(), s: s }, 'Append ' + s + ' -> passing is ' + JSON.stringify(passing) + '.', true));
          }
          checkpoints.push({ label: 'After s = ' + s, step: step - 1 });
        }
        trace.push(makeStep(step++, 3, 'for s in scores:', { scores: scores.slice(), passing: passing.slice(), s: scores[scores.length - 1] }, { scores: scores.slice(), passing: passing.slice(), s: scores[scores.length - 1] }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Trace passing as scores >= ' + cutoff + ' are appended.',
          trackedVariables: ['scores', 'passing', 's'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What does passing contain after each score s?',
            targetVar: 'passing',
            valueType: 'list',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    },
    {
      id: 'tpl-lists-running-totals',
      topicSlug: 'lists',
      topic: 'Lists',
      lessonId: 'lists-operations',
      difficulty: 'Challenging',
      title: 'Running Totals Threshold List',
      generate: function () {
        const prices = pickRandom([[3, 5, 2, 4], [2, 4, 6, 1], [4, 3, 5, 2]]);
        const threshold = pickRandom([5, 7]);
        const sig = prices.join(',') + ':' + threshold;
        const code = 'prices = ' + JSON.stringify(prices) + '\nrunning = []\ntotal = 0\nfor p in prices:\n    total += p\n    if total > ' + threshold + ':\n        running.append(total)';
        const trace = [];
        let step = 1;
        const running = [];
        let total = 0;
        const checkpoints = [];

        trace.push(makeStep(step++, 1, 'prices = ' + JSON.stringify(prices), {}, { prices: prices.slice() }, 'Create prices list.', true));
        trace.push(makeStep(step++, 2, 'running = []', { prices: prices.slice() }, { prices: prices.slice(), running: [] }, 'Initialize running to [].', true));
        trace.push(makeStep(step++, 3, 'total = 0', { prices: prices.slice(), running: [] }, { prices: prices.slice(), running: [], total: 0 }, 'Initialize total to 0.', true));

        for (let i = 0; i < prices.length; i++) {
          const p = prices[i];
          const prev = i === 0 ? { prices: prices.slice(), running: running.slice(), total: total } : { prices: prices.slice(), running: running.slice(), total: total, p: prices[i - 1] };
          trace.push(makeStep(step++, 4, 'for p in prices:', prev, { prices: prices.slice(), running: running.slice(), total: total, p: p }, 'Assign p = ' + p + '.', true));
          const oldTotal = total;
          total += p;
          trace.push(makeStep(step++, 5, 'total += p', { prices: prices.slice(), running: running.slice(), total: oldTotal, p: p }, { prices: prices.slice(), running: running.slice(), total: total, p: p }, 'total becomes ' + total + '.', true));
          const over = total > threshold;
          trace.push(makeStep(step++, 6, 'if total > ' + threshold + ':', { prices: prices.slice(), running: running.slice(), total: total, p: p }, { prices: prices.slice(), running: running.slice(), total: total, p: p }, total + ' > ' + threshold + ' is ' + (over ? 'True' : 'False') + '.', true));
          if (over) {
            const oldR = running.slice();
            running.push(total);
            trace.push(makeStep(step++, 7, 'running.append(total)', { prices: prices.slice(), running: oldR, total: total, p: p }, { prices: prices.slice(), running: running.slice(), total: total, p: p }, 'Append ' + total + ' -> running is ' + JSON.stringify(running) + '.', true));
          }
          checkpoints.push({ label: 'After p = ' + p, step: step - 1 });
        }
        trace.push(makeStep(step++, 4, 'for p in prices:', { prices: prices.slice(), running: running.slice(), total: total, p: prices[prices.length - 1] }, { prices: prices.slice(), running: running.slice(), total: total, p: prices[prices.length - 1] }, 'Loop completes.', false));

        return {
          id: 'gen-' + this.id + '-' + sig,
          signature: this.id + ':' + sig,
          number: 0,
          title: this.title,
          topic: this.topic,
          difficulty: this.difficulty,
          description: 'Track running as total accumulates prices and appends when total > ' + threshold + '.',
          trackedVariables: ['prices', 'running', 'total', 'p'],
          code: code,
          trace: trace,
          predictionTask: {
            prompt: 'What does running contain after each price p?',
            targetVar: 'running',
            valueType: 'list',
            placeholder: 'Your answer',
            checkpoints: checkpoints
          }
        };
      }
    }
  ];

  TEMPLATES.push.apply(TEMPLATES, reasoningTemplates());

  function validateQuestion(q) {
    if (!q || typeof q.code !== 'string' || !q.code.trim()) return false;
    if (!q.title || !q.description || !q.predictionTask) return false;
    if (!Array.isArray(q.trace) || !q.trace.length) return false;
    if (!Array.isArray(q.predictionTask.checkpoints) || !q.predictionTask.checkpoints.length) {
      return false;
    }

    for (let i = 0; i < q.trace.length; i++) {
      const st = q.trace[i];
      if (!st || st.step !== i + 1 || typeof st.line !== 'number' || st.line < 1) return false;
      if (typeof st.statement !== 'string' || typeof st.explanation !== 'string' || !st.explanation.trim()) {
        return false;
      }
    }

    return q.predictionTask.checkpoints.every(function (cp) {
      if (!cp || typeof cp.step !== 'number' || cp.step < 1 || cp.step > q.trace.length) return false;
      const s = q.trace[cp.step - 1];
      if (!s || !s.after || !Object.prototype.hasOwnProperty.call(s.after, q.predictionTask.targetVar)) {
        return false;
      }
      const val = s.after[q.predictionTask.targetVar];
      if (typeof val === 'number' && !Number.isFinite(val)) return false;
      return val !== undefined;
    });
  }

  /**
   * Generates a fresh question for a given topicSlug (and optional lessonId / difficulty),
   * avoiding immediate and recent repeats for that scope.
   */
  function eligibleTemplates(options) {
    const opts = options || {};
    const lessons = global.PythonTrace.Curriculum ? global.PythonTrace.Curriculum.LESSONS : [];
    const order = lessons.findIndex(function (l) { return l.id === opts.lessonId; });
    return TEMPLATES.filter(function (tpl) {
      if (opts.topicSlug && tpl.topicSlug !== opts.topicSlug) return false;
      if (opts.lessonId) {
        if (opts.throughLesson && order >= 0) {
          const index = lessons.findIndex(function (l) { return l.id === tpl.lessonId; });
          if (index < 0 || index > order) return false;
        } else if (tpl.lessonId !== opts.lessonId) return false;
      }
      if (opts.difficulty && opts.difficulty !== 'All' && tpl.difficulty !== opts.difficulty) return false;
      return true;
    });
  }

  function generateQuestion(options) {
    const opts = options || {};
    const eligible = eligibleTemplates(opts);
    const pool = eligible;

    if (!pool.length) return null;
    const key = topicKey(opts.topicSlug || pool[0].topicSlug);
    const history = readHistory();
    const recent = history[key];
    let available = pool.filter(function (tpl) { return recent.indexOf(tpl.id) === -1; });
    if (!available.length) {
      const ids = pool.map(function (tpl) { return tpl.id; });
      history[key] = recent.filter(function (id) { return ids.indexOf(id) === -1; });
      available = pool.slice();
      if (available.length > 1) {
        const last = recent[recent.length - 1];
        available = available.filter(function (tpl) { return tpl.id !== last; });
      }
    }
    let candidate = null;
    const remaining = available.slice();
    while (remaining.length && !candidate) {
      const tpl = pickRandom(remaining);
      remaining.splice(remaining.indexOf(tpl), 1);
      const q = tpl.generate();
      if (validateQuestion(q)) {
        candidate = q;
        history[key].push(tpl.id);
      }
    }
    if (candidate) {
      candidate.instanceId = Date.now().toString(36) + '-' + (++instanceSequence).toString(36) + '-' + Math.random().toString(36).slice(2);
      candidate.predictionTask.placeholder = 'Your answer';
      writeHistory(history);
    }

    return candidate;
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.QuestionGenerator = {
    TEMPLATES: TEMPLATES,
    eligibleTemplates: eligibleTemplates,
    generateQuestion: generateQuestion,
    validateQuestion: validateQuestion
  };
})(window);
