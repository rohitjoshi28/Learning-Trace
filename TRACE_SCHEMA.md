# Python trace schema

The browser worker returns a version 1 trace from `engine/trace.py`. A trace records state immediately before each executed source line. The final snapshot is separate from the line events.

## Result

| Field | Meaning |
| --- | --- |
| `schemaVersion` | Trace contract version |
| `status` | `completed`, `error` or `truncated` |
| `events` | Ordered line events |
| `final` | Final variables and captured standard output |
| `stderr` | Captured standard error |
| `error` | Error type, message and source location when available |
| `truncation` | Flags for event, output and error-output limits |

## Events

Each event includes a one-based sequence number, source location, scope name, bounded variable snapshots, output so far and loop observations.

`loopVisits` records observed entries into supported multiline loop bodies. Each visit includes the header line, body line, kind, iteration and current loop variable value when available. `loopHeaders` describes whether a body entry followed the header or whether the transition is unknown.

A header visit alone does not establish another iteration. One-line loops, comprehensions, generators and expression-level steps are outside the visualisation contract. Scope names do not uniquely identify recursive calls.

## Limits and recovery

The tracer caps events at 2,000, each output stream at 12,000 characters, names at 40 and collection snapshots at 12 items with two levels of nesting.

The client allows five seconds for execution after initialization. A timeout terminates the worker. The next run starts a fresh one. Runtime initialization has a separate 90-second deadline.

Playback navigates recorded events after execution. It does not pause the interpreter. The worker keeps the interface responsive but is not a security boundary for untrusted code.

## Evaluation

The evaluator runs the submitted program against each public input case and compares its output with the expected output. Where a task explicitly requires a loop construct, the evaluator also checks the Python syntax tree. Alternate implementations can pass when they satisfy the cases and required constructs.

