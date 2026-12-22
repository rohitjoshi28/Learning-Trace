# Learning Trace

**Learn Python by seeing how code runs.**

Learning Trace is a free, browser-based Python learning studio. It combines structured explanations, real Python execution, line-by-line traces and practical assessment in one static website.

The curriculum follows four modules — **Python Fundamentals**, **Python Loops**, **Python Strings** and **Python Lists**. Each topic includes Teach, Implementation, Quiz and Final Revision & Evaluation. Python runs in the browser through Pyodide. No account, database or custom backend is required.

## Getting started

### macOS

1. Open the project folder in Finder.
2. Double-click **Open Learning Trace.command**.
3. Keep the Terminal window open while using the website.

The launcher opens Chrome at an available local address. If macOS blocks it, right-click the file and choose **Open**.

### Any platform

Install Python 3, open a terminal in the project folder and run

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [http://127.0.0.1:8080/](http://127.0.0.1:8080/). If port 8080 is busy, choose another port and use it in the address.

Use the launcher or the local-server command for the current build. Do not open `index.html` directly: direct file access uses a different browser-storage origin and can separate your saved progress from the normal site. The launcher keeps the application on `http://127.0.0.1:8080` and loads the current source modules.

Python loads on demand from jsDelivr using Pyodide 0.27.7. An internet connection is needed on first use.

## Learning experience

| Area | What you can do |
| --- | --- |
| Home | Continue your learning and see completed topics and recent activity. |
| Learn | Explore the four ordered modules or revisit any available topic. |
| Teach | Read concept explanations, inspect read-only examples and step through real execution traces. |
| Implementation | Edit and run Python, check coding tasks and optionally verify predictions. |
| Quiz | Answer shared questions and receive feedback after submission. |
| Final Revision | Review concepts, complete a mixed assessment and see suggestions based on recorded attempts. |
| Practice | Browse four module-specific question libraries, narrow by topic, use context-aware Find, and filter by difficulty, type and saved solving status. |
| Notes | Read, edit, create, import and export notes. Restore a browser backup from Settings. |
| Playground | Run your own Python with optional input and inspect variables, output and trace events. |

### Curriculum order

1. Python Fundamentals — printing, comments, variables, types, input, operators and conditions.
2. Python Loops — seven existing topics listed below.
3. Python Strings — creation, indexing and slicing, methods and iteration.
4. Python Lists — creation, mutation, methods and iteration.

### Python Loops topics

1. Repetition, `for` and `range()`
2. Loop Variable & Iteration
3. Accumulators
4. `while` Loops & Stopping Conditions
5. `break` & `continue`
6. Nested Loops
7. Common Loop Bugs

### Progress and privacy

Progress, attempts, code drafts, preferences and note edits are stored in the current browser when storage is available. Completing Teach is an explicit action. Implementation requires passing its coding cases, Quiz requires correct responses and Final Revision records completion after all assessment questions have been submitted.

There is no account sync. Clearing browser storage removes local progress and edits. Export notes to keep a portable copy. If storage is unavailable, the app can continue in memory for the current visit.

## Project structure

```text
index.html                 Website entry point
app/                       Navigation, views, editor, workspace and progress
content/
  topics.js                Lightweight navigation metadata
  loops.js                 Seven teaching topics and coding tasks
  core-curriculum.js       Fundamentals lessons
  sequence-curriculum.js   Strings and Lists lessons
  curriculum.js            Ordered lesson access and routes
  core-questions.js          New shared assessment records
  teaching-notes.js        Concept guidance and common mistakes
  question-bank.js         Shared question records and answer matching
  repairs.js               Code repair and completion tasks
  legacy-notes.json        Preserved Notes content
  notes-adapter.mjs        Notes compatibility adapter
  recorded-example.json    Recorded homepage example
  learning.js              Navigation and section labels
engine/
  client.js                Worker lifecycle and timeouts
  worker.js                Lazy Pyodide loading
  trace.py                 Python execution, tracing and case evaluation
styles/app.css             Responsive visual system
assets/mark.svg            Application icon
tests/                     Unit and browser checks
tools/                     Local verification server and Notes check
```

## Testing

With Node.js and Python 3 installed, run

```bash
npm test
```

The suite runs JavaScript checks and Python trace tests. Curriculum tests also execute teaching examples and reference programs against Python.

### Browser checks

The browser journeys use a local Pyodide distribution. To prepare it from the project folder with npm available

```bash
mkdir -p .runtime
npm pack pyodide@0.27.7 --pack-destination .runtime
tar -xzf .runtime/pyodide-0.27.7.tgz -C .runtime
python3 -B tools/part3-server.py
```

Open these addresses in a fresh browser profile

- [Complete learning journey](http://127.0.0.1:8767/tests/part3.html)
- [Teach section checks](http://127.0.0.1:8767/tests/teach.html)
- [Default online runtime check](http://127.0.0.1:8767/tests/cdn.html)

Results are saved under the ignored `.runtime/` directory. Browser journeys create learning activity in that browser profile. The normal website uses the online runtime unless `?local` is added to its address.

## Loading and performance

The homepage loads the navigation and a small topic summary. Learning views,
the question bank, the editor workspace and Notes are loaded when needed.
Python is prepared after a workspace opens and the browser is idle. Data-saving
and slow connections skip this background preparation.

The first Python load can take several seconds depending on the connection and
device. Subsequent runs reuse the worker. The website remains usable while
Python loads.

## Runtime limitations

Trace playback uses recorded line events after execution. It does not pause Python while it is running. Some expressions and unusual loop forms cannot be visualised as individual iterations.

The worker limits execution time and trace size. Code checks use public, inspectable test cases and cannot prove correctness for every possible input. An unavailable network or runtime can prevent Python from starting.

## Documentation

- [Changelog](CHANGELOG.md) — earlier releases and the current documentation update
- [Trace schema](TRACE_SCHEMA.md) — execution events, limits and output
- [Notes guide](NOTES_MIGRATION_REPORT.md) — Notes compatibility, backups and export
- [Part 3 report](PART_3_REPORT.md) — historical verification and remaining educational validation

## Repository

[Learning Trace on GitHub](https://github.com/rohitjoshi28/Learning-Trace)

Built by Rohit Joshi.

