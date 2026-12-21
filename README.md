# Learning Trace

A static Python learning studio with a complete seven-topic Python Loops module.
Learn through predictions, real Python traces, coding exercises, quizzes and
revision. Practice uses the same question bank as the lessons.

## Open locally

On macOS, double-click **Open Learning Trace.command** in Finder. Keep the
Terminal window open while using the site. The launcher opens Chrome at the
local address it prints. If macOS blocks the launcher, right-click it and
choose Open.

Alternatively, open Terminal in this folder and run

    python3 -m http.server 8080 --bind 127.0.0.1

Then visit http://127.0.0.1:8080/ in Chrome. Opening index.html directly from
Finder cannot run the site's JavaScript modules. Python execution loads
Pyodide 0.27.7 from jsDelivr on first use and requires an internet connection.
The development-only ?local option uses a Pyodide distribution extracted to
.runtime/package. That directory is excluded from Git.

## Learning

The Loops module covers repetition and range, loop variables, accumulators,
while conditions, break and continue, nested loops and common bugs. Each topic
has Teach, Implementation, Quiz and Final Revision & Evaluation sections.

Teach presents explanations and read-only execution demonstrations. Finish Teach
records completion without an assessment. Optional predictions are in Implementation,
which also requires passing its public coding cases for completion. Quiz
completion requires correct answers to its questions. Revision completion
requires submitting every assessment question. Topic completion requires all
four sections. Attempts and notes are stored in the browser when available.

The shared bank contains 35 provisionally rated questions. Practice supports
search and topic, difficulty, type and status filters. Code is evaluated by
running Python against public input cases. Cases are inspectable and passing
them does not prove correctness for every possible input.

## Files

- `index.html`, `styles/app.css` — entry point and responsive styles
- `app/` — navigation, learning views, progress, editor and trace workspace
- `content/` — lessons, teaching guidance, question bank and legacy Notes
- `engine/` — Pyodide worker, client and Python tracing and evaluation
- `tests/` — JavaScript, Python and browser checks
- `tools/` — local verification server and Notes checks

## Verify

With Node and Python 3 installed, run `npm test`. To run the checks separately

    node --test tests/*.test.mjs
    python3 -B -m unittest discover -s tests -p 'test_trace.py' -v

For the Part 3 browser journey, extract Pyodide 0.27.7 to
`.runtime/package`, run `python3 -B tools/part3-server.py`, and open
http://127.0.0.1:8767/tests/part3.html in a fresh browser profile. Results are
written to `.runtime/part3-browser-results.json`. The test changes learning
progress in that browser profile.

See [PART_3_REPORT.md](PART_3_REPORT.md) for verification and limitations.
Trace playback steps through recorded events after execution. It does not
pause Python while it runs. Notes can be edited, imported, exported and restored
from browser backups.

