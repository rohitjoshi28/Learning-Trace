/*
 * Python Trace — Pure Answer Parser & Evaluation Engine
 * Zero DOM dependencies. Prediction checks never use eval().
 * Implementation answers are executed by the separate Python worker.
 */

(function (global) {
  'use strict';

  const NUMBER_PATTERN = /^[+-]?\d+(?:\.\d+)?$/;

  // Parse a small Python literal subset without executing input.
  function parseListLiteral(source) {
    let pos = 0;
    function spaces() { while (/\s/.test(source[pos] || '') && pos < source.length) pos++; }
    function fail() { throw new Error('Invalid list'); }
    function value() {
      spaces();
      const ch = source[pos];
      if (ch === '[') {
        pos++;
        const items = [];
        spaces();
        while (source[pos] !== ']') {
          items.push(value());
          spaces();
          if (source[pos] === ']') break;
          if (source[pos++] !== ',') fail();
          spaces();
        }
        pos++;
        return items;
      }
      if (ch === '"' || ch === "'") {
        pos++;
        let result = '';
        while (pos < source.length && source[pos] !== ch) {
          let c = source[pos++];
          if (c === '\\') {
            c = source[pos++];
            const escapes = { n: '\n', r: '\r', t: '\t', '\\': '\\', '"': '"', "'": "'" };
            if (!Object.prototype.hasOwnProperty.call(escapes, c)) fail();
            c = escapes[c];
          }
          result += c;
        }
        if (source[pos++] !== ch) fail();
        return result;
      }
      const token = source.slice(pos).match(/^(?:True|False|None|true|false|null|[+-]?\d+(?:\.\d+)?)/);
      if (!token) fail();
      pos += token[0].length;
      const literals = { True: true, False: false, None: null, true: true, false: false, null: null };
      if (Object.prototype.hasOwnProperty.call(literals, token[0])) return literals[token[0]];
      const number = Number(token[0]);
      if (!Number.isFinite(number)) fail();
      return number;
    }
    const result = value();
    spaces();
    if (pos !== source.length || !Array.isArray(result)) fail();
    return result;
  }

  function getAnswerFormat(type, expected) {
    if (type === 'code') return { label: 'Python code', example: 'name = <value>\n# Add your Python statements here', help: 'Write a complete program in the editor. Use four spaces for each indentation level.' };
    if (type === 'list') return { label: 'Python list', example: '[<item>, <item>, <item>]', help: 'Use square brackets and separate items with commas.' };
    if (type === 'string') return { label: 'String', example: '"<text>"', help: 'Enter text, optionally enclosed in matching single or double quotes.' };
    if (type === 'boolean') return { label: 'Boolean', example: '<boolean>', help: 'Enter True or False.' };
    if (type === 'space-separated') return { label: 'Space-separated output', example: '<number> <number> <number>', help: 'Separate each number with a space.' };
    const integer = type === 'integer' || (type === 'number' && Number.isInteger(expected));
    return { label: integer ? 'Integer' : 'Number', example: integer ? '<integer>' : '<number>', help: integer ? 'Enter a whole number, with a minus sign if needed.' : 'Enter a number, with a decimal point if needed.' };
  }



  /**
   * Parses a student's raw text input according to the expected Python value type.
   * Returns { valid: boolean, value: any, errorReason: string|null }.
   */
  function parsePrediction(rawInput, valueType) {
    if (typeof rawInput !== 'string') {
      return { valid: false, value: null, errorReason: 'Input must be text.' };
    }

    const trimmed = rawInput.trim();
    if (trimmed === '') {
      return { valid: false, value: null, errorReason: 'Empty prediction.' };
    }

    if (valueType === 'number' || valueType === 'integer') {
      if (!NUMBER_PATTERN.test(trimmed)) {
        return {
          valid: false,
          value: null,
          errorReason: 'Enter a valid number (for example: 6 or -1).'
        };
      }
      const number = Number(trimmed);
      if (!Number.isFinite(number) || (valueType === 'integer' && !Number.isInteger(number))) {
        return { valid: false, value: null, errorReason: 'Enter a finite ' + (valueType === 'integer' ? 'whole number.' : 'number.') };
      }
      return { valid: true, value: number, errorReason: null };
    }

    if (valueType === 'string') {
      let str = trimmed;
      const hasDoubleQuotes = str.startsWith('"') && str.endsWith('"') && str.length >= 2;
      const hasSingleQuotes = str.startsWith("'") && str.endsWith("'") && str.length >= 2;
      if (hasDoubleQuotes || hasSingleQuotes) {
        try {
          const parsed = parseListLiteral('[' + str + ']');
          if (parsed.length !== 1 || typeof parsed[0] !== 'string') throw new Error('Invalid string');
          str = parsed[0];
        } catch (e) { return { valid: false, value: null, errorReason: 'Check the quotes and escapes in your string.' }; }
      } else if (/^(\[.*\]|\{.*\}|\(.*\))$/.test(str)) {
        return { valid: false, value: null, errorReason: 'Use matching quotes if the text itself contains brackets.' };
      }
      return { valid: true, value: str, errorReason: null };
    }

    if (valueType === 'boolean') {
      if (trimmed === 'True' || trimmed === 'true') {
        return { valid: true, value: true, errorReason: null };
      }
      if (trimmed === 'False' || trimmed === 'false') {
        return { valid: true, value: false, errorReason: null };
      }
      return {
        valid: false,
        value: null,
        errorReason: 'Enter True or False.'
      };
    }

    if (valueType === 'space-separated') {
      const parts = trimmed.split(/\s+/);
      if (!parts.every(function (part) { return NUMBER_PATTERN.test(part) && Number.isFinite(Number(part)); })) {
        return { valid: false, value: null, errorReason: 'Separate numbers with spaces, without brackets or commas.' };
      }
      return { valid: true, value: parts.map(Number), errorReason: null };
    }

    if (valueType === 'list') {
      if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
        return {
          valid: false,
          value: null,
          errorReason: 'Use square brackets for a list (for example: [12, 18] or []).'
        };
      }
      try {
        const parsed = parseListLiteral(trimmed);
        if (!Array.isArray(parsed)) {
          return {
            valid: false,
            value: null,
            errorReason: 'Value must be a list in square brackets.'
          };
        }
        return { valid: true, value: parsed, errorReason: null };
      } catch (e) {
        return {
          valid: false,
          value: null,
          errorReason: 'Invalid list format. Separate items with commas, e.g. [12, 18].'
        };
      }
    }

    return { valid: true, value: trimmed, errorReason: null };
  }

  /**
   * Deeply and strictly compares two Python-equivalent JS values.
   * Ensures 5 !== "5" and compares lists by element order and type.
   */
  function valuesEqual(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!valuesEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (Array.isArray(a) || Array.isArray(b)) {
      return false;
    }
    return typeof a === typeof b && a === b;
  }

  /**
   * Computes which tracked variables changed during a trace step.
   */
  function getStepChanges(step, trackedVariables) {
    if (!step || !step.after) return [];
    const before = step.before || {};
    const after = step.after || {};
    const vars = Array.isArray(trackedVariables) ? trackedVariables : Object.keys(after);
    const changes = [];

    vars.forEach(function (v) {
      const hadBefore = Object.prototype.hasOwnProperty.call(before, v);
      const hasAfter = Object.prototype.hasOwnProperty.call(after, v);
      if (!hadBefore && hasAfter) {
        changes.push({ variable: v, from: undefined, to: after[v], kind: 'init' });
      } else if (hadBefore && hasAfter && !valuesEqual(before[v], after[v])) {
        changes.push({ variable: v, from: before[v], to: after[v], kind: 'update' });
      }
    });

    return changes;
  }

  /**
   * Evaluates a student's array of checkpoint inputs against an exercise's verified trace.
   * Distinguishes incomplete submissions, invalid formats, correct answers, and first error.
   */
  function evaluateExercise(exercise, userInputs) {
    if (!exercise || !exercise.predictionTask || !Array.isArray(exercise.trace)) {
      return {
        status: 'error',
        errorMessage: 'Exercise data is missing or malformed.',
        allCorrect: false,
        firstError: null,
        results: []
      };
    }

    const pt = exercise.predictionTask;
    const inputs = Array.isArray(userInputs) ? userInputs : [];
    const missingIndices = [];

    pt.checkpoints.forEach(function (cp, idx) {
      const raw = typeof inputs[idx] === 'string' ? inputs[idx] : '';
      if (raw.trim() === '') {
        missingIndices.push(idx);
      }
    });

    if (missingIndices.length > 0) {
      return {
        status: 'incomplete',
        missingIndices: missingIndices,
        errorMessage: 'Enter a prediction for every checkpoint before submitting.',
        allCorrect: false,
        firstError: null,
        results: []
      };
    }

    const results = [];
    let firstError = null;
    let correctCount = 0;

    pt.checkpoints.forEach(function (cp, idx) {
      const raw = inputs[idx];
      const parsed = parsePrediction(raw, pt.valueType);
      const traceStep = exercise.trace[cp.step - 1];
      const expected = traceStep && traceStep.after ? traceStep.after[pt.targetVar] : undefined;
      const isCorrect = Boolean(parsed.valid && valuesEqual(parsed.value, expected));

      if (isCorrect) {
        correctCount += 1;
      }

      const item = {
        index: idx,
        label: cp.label,
        step: cp.step,
        line: traceStep ? traceStep.line : null,
        rawInput: raw.trim(),
        validInput: parsed.valid,
        parseError: parsed.errorReason,
        expected: expected,
        isCorrect: isCorrect,
        isFirstError: false,
        explanation: traceStep ? traceStep.explanation : ''
      };

      if (!isCorrect && !firstError) {
        item.isFirstError = true;
        firstError = item;
      }
      results.push(item);
    });

    return {
      status: 'evaluated',
      allCorrect: !firstError,
      correctCount: correctCount,
      totalCount: pt.checkpoints.length,
      firstError: firstError,
      results: results
    };
  }

  /**
   * Builds the program sent to Python. Leading spaces, blank lines, and
   * indentation are copied exactly. trim() is not applied to the source.
   */
  function assembleProgram(implementSpec, userLines) {
    const slots = implementSpec && Array.isArray(implementSpec.slots) ? implementSpec.slots : [];
    const lines = Array.isArray(userLines) ? userLines : [];
    const sourceLines = slots.map(function (_, idx) {
      return typeof lines[idx] === 'string' ? lines[idx] : '';
    });
    const before = implementSpec && typeof implementSpec.starterBefore === 'string'
      ? implementSpec.starterBefore
      : '';
    return before + '\n' + sourceLines.join('\n');
  }

  /**
   * Checks that every slot has code. Syntax and results are left to the
   * Python interpreter so indentation is not rewritten here.
   * An emptiness test uses a copy via trim(); the returned source does not.
   */
  function evaluateImplementation(implementSpec, userLines) {
    if (!implementSpec || !Array.isArray(implementSpec.slots)) {
      return { status: 'error', message: 'Implementation specification is missing.' };
    }
    const lines = Array.isArray(userLines) ? userLines : [];
    const rawLines = implementSpec.slots.map(function (_, idx) {
      return typeof lines[idx] === 'string' ? lines[idx] : '';
    });

    if (rawLines.some(function (line) { return line.trim() === ''; })) {
      return { status: 'incomplete', message: 'Fill in every code line before checking.' };
    }

    return {
      status: 'ready',
      source: assembleProgram(implementSpec, rawLines),
      message: 'Ready to run in Python.'
    };
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.Evaluator = {
    parsePrediction: parsePrediction,
    getAnswerFormat: getAnswerFormat,
    valuesEqual: valuesEqual,
    getStepChanges: getStepChanges,
    evaluateExercise: evaluateExercise,
    assembleProgram: assembleProgram,
    evaluateImplementation: evaluateImplementation
  };
})(window);
