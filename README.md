# Python Trace

**Python Trace** is an interactive, static web application that teaches beginners how Python loops, strings, and lists execute through active prediction and step-by-step tracing.

## Why Python Trace Exists

Beginners often read Python code passively and miss subtle execution details such as `range()` stop-value exclusion, `while` loop termination values, string immutability/reassignment, and in-place list mutation. Python Trace requires students to commit their variable predictions **before** seeing the actual execution trace, then pinpoints the earliest mistake and explains why it happened.

## Main Learning Interaction

```text
See code → Predict → Commit answer → Reveal execution → Understand mistake
```

1. Select a topic (**Loops**, **Strings**, or **Lists**) and choose an exercise.
2. Read the syntax-highlighted Python snippet and identify the tracked variables.
3. Enter your predicted values at each execution checkpoint and click **Submit Predictions**.
4. Review the evaluation: the earliest incorrect checkpoint is highlighted alongside the matching code line and contextual explanation.
5. Step through the complete verified execution trace (`Previous` / `Next`) to inspect variable changes (`before` → `after`) at every line, or click **Retry Exercise** to try again.

## Features

- **3 Focused Python Topics**: Loops (4 exercises), Strings (3 exercises), and Lists (3 exercises).
- **10 Verified Exercises**: Progressive difficulty (3 Easy, 4 Medium, 3 Challenging), each traced against Python 3.
- **Type-Aware Evaluation Engine**: Safely parses and compares numbers, strings, and lists without `eval()`.
- **First-Error Detection**: Identifies the earliest incorrect checkpoint and highlights the corresponding Python line.
- **Interactive Execution Stepper**: Reveals line-by-line variable states, changes, and explanations only after submission.
- **Accessible & Responsive**: Semantic HTML5, keyboard navigation, visible focus states, WCAG-conscious dark code editor syntax highlighting, and responsive layouts for desktop, tablet, and mobile.
- **100% Static**: Pure HTML5, CSS3, and Vanilla JavaScript with zero backend, database, login, or external AI APIs.

## Technologies Used

- HTML5
- CSS3 (custom properties, CSS Grid, Flexbox)
- Vanilla JavaScript (modular IIFE architecture, hash-based routing)
- SVG (logo and favicon)

## Project Structure

```text
answer/
├── index.html               # Semantic application shell and views
├── css/
│   ├── style.css            # Design system, dark code editor, and lab UI
│   └── responsive.css       # Tablet and mobile breakpoints
├── js/
│   ├── trace-data.js        # 10 exercises with Python-verified execution traces
│   ├── evaluator.js         # Pure prediction parser and evaluation engine
│   ├── exercises.js         # Syntax highlighter, lab UI, and trace stepper
│   ├── navigation.js        # Hash-based client-side router
│   └── app.js               # Application entry point
├── assets/
│   └── images/
│       └── logo.svg         # Geometric brand mark
├── tests/
│   ├── run-tests.html       # Browser test runner
│   └── evaluator.test.js    # Unit and DOM integration tests (155 assertions)
└── README.md
```

## How to Run Locally

Because Python Trace is a static website, you can open `index.html` directly in a browser or serve it with Python's built-in HTTP server:

```bash
cd /Users/rohit/answer
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

To run the automated test suite, open `tests/run-tests.html` in a browser (or via headless Chrome).

## The 10 Exercises

| # | Title | Topic | Difficulty | Concept Focus |
|---:|---|---|---|---|
| 1 | Counting Up with `range()` | Loops | Easy | `for` loop accumulator and `range(1, 5)` stop bound |
| 2 | While Loop Countdown | Loops | Medium | `while` condition and final value after loop exit (`-1`) |
| 3 | Conditional Sum in a Loop | Loops | Medium | `if` filtering inside a `for` loop |
| 4 | Nested Grid Coordinates | Loops | Challenging | Nested `for` loops and diagonal condition `row == col` |
| 5 | Character-by-Character Builder | Strings | Easy | String iteration and prepend concatenation order |
| 6 | Indexing and Vowel Counter | Strings | Medium | `range(len(text))`, `text[i]`, and membership check |
| 7 | Reassigning Strings in a Loop | Strings | Challenging | Immutable string reassignment with `isdigit()` |
| 8 | Appending Filtered Values | Lists | Easy | List iteration and conditional `append()` |
| 9 | Updating List Elements In-Place | Lists | Medium | Index-based list mutation (`nums[i] = nums[i] + i`) |
| 10 | Tracking Running Totals in a List | Lists | Challenging | Tracking multiple variables with conditional `append()` |

## Known Limitations

- **Static Client-Side Only**: Student progress is not persisted across browser sessions (no backend or database by design).
- **Fixed Exercise Set**: Supports the 10 built-in exercises rather than arbitrary user-written Python code execution.
- **Deployment**: Not yet pushed to a remote GitHub repository or live static host from this sandboxed environment (see deployment status).
