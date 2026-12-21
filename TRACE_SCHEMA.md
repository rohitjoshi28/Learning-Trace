# Trace schema v1

The worker returns schemaVersion, status, events, final, stderr, error and truncation. A completed event records state immediately before its source line runs.

## Events

Each event has a one based sequence, location with line and nullable column, scope.name, variables, output, outputTruncated and loopVisits. Variable entries contain type and a bounded display string. The final snapshot is separate from the event list and includes the final variables and output.

Events can also include loopHeaders with headerLine, kind and followedBy. The latter is body-entry, no-body-entry or unknown, based on adjacent recorded events in the same frame. It does not expose a condition's expression value.

A loop visit records headerLine, bodyLine, kind, iteration, variable and value. The tracer maps the first body statement of a multiline for or while loop using the Python syntax tree. It records a visit when a real line event arrives at that body from its header. Nested counters restart on an observed outer body entry. An exhausted header creates no body visit. The renderer displays only recorded visits.

This mapping supports straightforward multiline loops. One line loops, comprehensions, generators and expression level steps are outside the visualization. Unusual multiline constructs may have no mapped visit. Scope names are not unique call identifiers. Variable snapshots show bounded representations, not live object references.

## Status and limits

Status is completed, error or truncated. Error includes type, message and source line or column when available. Truncation flags identify event, output and standard error limits. The limits are 2,000 events, 12,000 characters per output stream, 40 names, 12 collection entries and two levels of nesting. Worker execution has a five second deadline after initialization. A timeout ends the worker; the next run starts a new one.

Playback moves through recorded events after execution. It does not pause the Python interpreter. Client side test cases are visible to the browser.

