/*
 * Python Trace — Pure Answer Parser & Evaluation Engine
 * Zero DOM dependencies. Never uses eval() or executes user input.
 */

(function (global) {
  'use strict';

  const NUMBER_PATTERN = /^[+-]?\d+(?:\.\d+)?$/;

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

    if (valueType === 'number') {
      if (!NUMBER_PATTERN.test(trimmed)) {
        return {
          valid: false,
          value: null,
          errorReason: 'Enter a valid number (for example: 6 or -1).'
        };
      }
      return { valid: true, value: Number(trimmed), errorReason: null };
    }

    if (valueType === 'string') {
      let str = trimmed;
      const hasDoubleQuotes = str.startsWith('"') && str.endsWith('"') && str.length >= 2;
      const hasSingleQuotes = str.startsWith("'") && str.endsWith("'") && str.length >= 2;
      if (hasDoubleQuotes || hasSingleQuotes) {
        str = str.slice(1, -1);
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

    if (valueType === 'list') {
      if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
        return {
          valid: false,
          value: null,
          errorReason: 'Use square brackets for a list (for example: [12, 18] or []).'
        };
      }
      try {
        // Support Python-style single-quoted string elements inside lists without eval()
        const normalized = trimmed.replace(/'/g, '"');
        const parsed = JSON.parse(normalized);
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

  function hasBalancedDelimiters(line) {
    const pairs = { '(': ')', '[': ']', '{': '}' };
    const closing = new Set([')', ']', '}']);
    const stack = [];
    let inQuote = null;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuote) {
        if (ch === '\\' && i + 1 < line.length) {
          i += 1;
        } else if (ch === inQuote) {
          inQuote = null;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (pairs[ch]) {
        stack.push(pairs[ch]);
      } else if (closing.has(ch)) {
        if (!stack.length || stack.pop() !== ch) return false;
      }
    }
    return !inQuote && stack.length === 0;
  }

  /**
   * Pure validation for structured Stage 4 Implementation exercises.
   * Checks completeness, delimiter/colon syntax, common mistakes, and accepted patterns.
   */
  function evaluateImplementation(implementSpec, userLines) {
    if (!implementSpec || !Array.isArray(implementSpec.slots)) {
      return { status: 'error', message: 'Implementation specification is missing.' };
    }
    const lines = Array.isArray(userLines) ? userLines : [];
    const trimmedLines = implementSpec.slots.map(function (_, idx) {
      return typeof lines[idx] === 'string' ? lines[idx].trim() : '';
    });

    if (trimmedLines.some(function (l) { return l === ''; })) {
      return { status: 'incomplete', message: 'Fill in every code line before checking.' };
    }

    for (let i = 0; i < trimmedLines.length; i++) {
      const line = trimmedLines[i];
      if (line.indexOf(';') !== -1) {
        return {
          status: 'incorrect',
          message: 'Write one Python statement per line (do not combine statements with ";").'
        };
      }
      if (!hasBalancedDelimiters(line)) {
        return {
          status: 'incorrect',
          message: 'Check line ' + (i + 1) + ' for unclosed quotes, parentheses, or brackets.'
        };
      }
      if (/^(for|while|if|elif|else)\b/.test(line) && !line.endsWith(':')) {
        return {
          status: 'incorrect',
          message: 'Python compound statements (for, while, if, else) must end with a colon (:).'
        };
      }
    }

    const commonChecks = Array.isArray(implementSpec.commonChecks) ? implementSpec.commonChecks : [];
    for (let c = 0; c < commonChecks.length; c++) {
      const chk = commonChecks[c];
      const rx = new RegExp(chk.pattern);
      if (trimmedLines.some(function (l) { return rx.test(l); })) {
        return { status: 'incorrect', message: chk.feedback };
      }
    }

    const accepted = Array.isArray(implementSpec.acceptedPatterns) ? implementSpec.acceptedPatterns : [];
    const matched = accepted.some(function (patternSet) {
      if (patternSet.length !== trimmedLines.length) return false;
      return patternSet.every(function (pat, idx) {
        return new RegExp(pat).test(trimmedLines[idx]);
      });
    });

    if (matched) {
      return {
        status: 'correct',
        message: 'Your implementation matches the expected Python logic (' + implementSpec.verifiedResult + ').'
      };
    }

    return {
      status: 'incorrect',
      message: 'Check your syntax, variable names, or loop bounds against the hint.'
    };
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.Evaluator = {
    parsePrediction: parsePrediction,
    valuesEqual: valuesEqual,
    getStepChanges: getStepChanges,
    evaluateExercise: evaluateExercise,
    evaluateImplementation: evaluateImplementation
  };
})(window);
