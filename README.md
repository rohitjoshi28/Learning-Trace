# Python Trace

**Python Trace** is a free, static, beginner-friendly web application that teaches how Python **loops**, **strings**, and **lists** execute—moving students from conceptual understanding to line-by-line tracing, structured implementation, independent challenges, and targeted review.

Live deployment: https://python-trace-brwkw809w-rohit-joshi1.vercel.app/

## Learning Objectives

Beginners often read Python code passively and miss subtle execution details such as `range()` stop-value exclusion, `while` loop exit values, string immutability/reassignment, and in-place list mutation. Python Trace helps learners:

- Understand how Python executes statements line by line.
- Track variable state changes (`before` → `after`) across iterations.
- Write and verify structured Python statements.
- Pinpoint the earliest step where a tracing mistake begins.

## Six-Stage Learning Journey

Every lesson follows a 6-stage progression:

```text
1. Learn → 2. Worked Example → 3. Guided Practice → 4. Implement → 5. Challenge → 6. Review & Improve
```

1. **Learn**: Explains what the concept is, why it is used, how it works, when to use it, common beginner mistakes, and a concept code preview.
2. **Worked Example**: Interactive step-by-step execution stepper (`Previous` / `Next`) highlighting the active line and showing variable states at each step.
3. **Guided Practice**: Focused prediction check with progressive hints, type-aware validation, and explanations.
4. **Implement**: Structured code-completion exercise where students write the missing Python logic lines, checked offline for syntax (colons, balanced delimiters, single-statement lines), common mistakes, and valid solution patterns.
5. **Challenge**: Independent multi-checkpoint tracing problems generated with difficulty filters (`All`, `Easy`, `Medium`, `Challenging`), first-error detection, and full trace reveal after submission.
6. **Review & Improve**: Session summary showing stages visited, attempts, logged mistakes, concepts needing more practice, a quick revision exercise, and next-lesson recommendations.

## Features

- **3 Focused Python Topics (10 Lessons)**:
  - **Python Loops (4 lessons)**: `for` loops & `range()`, `while` loops & termination, `break` & `continue`, and nested loops.
  - **Python Strings (3 lessons)**: Positive & negative indexing, character iteration & concatenation, and string reassignment & operations.
  - **Python Lists (3 lessons)**: Creating lists, indexing & mutability, iterating & `append()`, and list problem-solving in loops.
- **Deterministic Question Generation**: Parameterized templates in `js/question-generator.js` generate varied problems across topics and difficulties, validate every trace and checkpoint, and track a sliding window of recent signatures to avoid immediate or recent repeats.
- **Lossless Dark Code Editor**: Character-by-character Python tokenizer in `js/exercises.js` preserves all punctuation (commas, brackets, parentheses, colons, operators), indentation, and newlines verbatim on a `#0f172a` dark editor theme.
- **Type-Aware Evaluation Engine**: `js/evaluator.js` strictly compares numbers, strings, lists, and booleans without `eval()`, rejecting `NaN`/`Infinity` and malformed inputs.
- **100% Static & Accessible**: Pure HTML5, CSS3, and Vanilla JavaScript with zero login, backend, database, or AI APIs. Includes keyboard-accessible topic selection modal, semantic landmarks, and responsive desktop/tablet/mobile layouts.

## Python Execution Note

Python Trace is a **100% static client-side website** without a backend or live Python interpreter (such as Pyodide):
- **Tracing & Challenges** use pre-verified execution traces and deterministic template generators.
- **Implementation (Stage 4)** uses **structured offline syntax and pattern validation** against Python 3 reference solutions rather than arbitrary live Python code execution.

## Technologies Used

- HTML5
- CSS3 (custom properties, CSS Grid, Flexbox)
- Vanilla JavaScript (modular IIFE architecture, hash-based routing)
- SVG (logo and favicon)

## Project Structure

```text
Python Trace/
├── index.html                  # Semantic application shell, navigation, and topic modal
├── css/
│   ├── style.css               # Design system, dark code editor, 6-stage lesson UI
│   └── responsive.css          # Tablet and mobile breakpoints
├── js/
│   ├── trace-data.js           # 10 standalone exercises with verified execution traces
│   ├── evaluator.js            # Pure answer parser, trace evaluator, and implementation validator
│   ├── curriculum-data.js      # 10 structured lessons across Loops, Strings, and Lists
│   ├── question-generator.js   # Deterministic parameterized question bank & trace validator
│   ├── exercises.js            # Lossless Python tokenizer, dark code block, and trace stepper UI
│   ├── lesson-engine.js        # 6-stage lesson engine and session performance review
│   ├── navigation.js           # Hash-based client-side router
│   └── app.js                  # Application entry point & topic modal controller
├── assets/
│   └── images/
│       └── logo.svg            # Geometric brand mark
├── tests/
│   ├── run-tests.html          # Browser test runner
│   └── evaluator.test.js       # Unit, curriculum, generator, E2E, and visual tests (323 assertions)
└── README.md
```

## How to Run Locally

Serve the repository with any static HTTP server (for example, Python's built-in server):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Testing

Open `tests/run-tests.html` in a browser (via the local HTTP server) or run it in headless Google Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --dump-dom --virtual-time-budget=3000 "http://localhost:8000/tests/run-tests.html"
```

The test suite (`tests/evaluator.test.js`) runs **323 assertions** covering:
- Answer parsing, strict type comparison, `NaN`/`Infinity` rejection, and first-error detection.
- Implementation syntax and pattern validation.
- All 10 curriculum lessons and all 13 question-generator templates.
- Full 6-stage end-to-end flows for Loops, Strings, and Lists.
- Lossless Python source preservation and computed dark-editor CSS colors.

## Deployment

Deployed as a static site on Vercel: https://python-trace-brwkw809w-rohit-joshi1.vercel.app/
*(Local repository changes must be pushed/redeployed to update the live URL.)*
