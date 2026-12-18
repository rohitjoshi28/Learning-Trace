# Python Trace

Python Trace is a free static learning site for Python Loops, Strings and Lists. Each topic offers lessons with worked traces, guided practice, implementation, challenges and review. Topic notes are available without an account.

## Run locally

From the project directory run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ . Implementation loads Pyodide from a CDN when its stage opens, so an internet connection is required for Python execution. If loading fails, the checker reports that the code was not verified.

## Project files

- `index.html` — application shell
- `css/` — Tracepaper styles and responsive layout
- `js/curriculum-data.js`, `js/curriculum-catalog.js` — lessons and topics
- `js/notes-data.js`, `js/notes-ui.js` — topic notes and PDF viewer placeholder
- `js/trace-data.js`, `js/question-generator.js` — tracing exercises and question generation
- `js/evaluator.js`, `js/python-runner.js`, `js/pyodide-worker.js` — answer checks and Python execution
- `js/exercises.js`, `js/lesson-engine.js` — learning interfaces
- `js/navigation.js`, `js/app.js` — navigation and application controls
- `assets/images/` — logo
- `tests/` — browser test runner and checks

## Testing

With the local server running, open http://localhost:8000/tests/run-tests.html for the browser checks. Also check the lesson flow, notes, modal keyboard navigation and Python execution in the main app.

## Preview

https://python-trace-lemon.vercel.app/

Deploy the static project files to update the preview.
