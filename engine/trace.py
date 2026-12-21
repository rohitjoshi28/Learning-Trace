"""Line-level tracing for the Learning Trace Part 1 prototype."""
import ast
import builtins
import contextlib
import io
import json
import sys
import traceback

FILENAME = "<learning-trace>"
MAX_EVENTS = 2000
MAX_OUTPUT = 12000
MAX_NAMES = 40
MAX_ITEMS = 12
MAX_DEPTH = 2


class TraceLimit(BaseException):
    pass


def snapshot_value(value, depth=0, seen=None):
    """Represent only bounded built-in values. Never call a student's repr."""
    kind = type(value)
    if kind in (bool, type(None), float):
        return {"type": kind.__name__, "display": repr(value)}
    if kind is int:
        try:
            display = str(value) if value.bit_length() < 800 else "<large integer>"
        except ValueError:
            display = "<large integer>"
        return {"type": "int", "display": display}
    if kind is str:
        return {"type": "str", "display": repr(value[:160]) + ("…" if len(value) > 160 else "")}
    if kind not in (list, tuple, dict):
        return {"type": kind.__name__, "display": "<" + kind.__name__ + ">"}
    seen = set() if seen is None else seen
    if id(value) in seen:
        return {"type": kind.__name__, "display": "<recursive>"}
    if depth >= MAX_DEPTH:
        return {"type": kind.__name__, "display": "<" + kind.__name__ + " …>"}
    seen = seen | {id(value)}
    if kind is dict:
        items = list(value.items())[:MAX_ITEMS] if len(value) <= MAX_ITEMS else []
        if not items and value:
            import itertools
            items = list(itertools.islice(value.items(), MAX_ITEMS))
        parts = [snapshot_value(k, depth + 1, seen)["display"] + ": " +
                 snapshot_value(v, depth + 1, seen)["display"] for k, v in items]
        left, right = "{", "}"
    else:
        parts = [snapshot_value(v, depth + 1, seen)["display"] for v in value[:MAX_ITEMS]]
        left, right = ("[", "]") if kind is list else ("(", ")")
    if len(value) > MAX_ITEMS:
        parts.append("…")
    return {"type": kind.__name__, "display": (left + ", ".join(parts) + right)[:300]}


def snapshot(namespace):
    result = {}
    for name, value in namespace.items():
        if name.startswith("__") or isinstance(value, type(lambda: None)):
            continue
        if len(result) >= MAX_NAMES:
            break
        result[name] = snapshot_value(value)
    return result


class BoundedOutput(io.TextIOBase):
    def __init__(self):
        self.parts = []
        self.length = 0
        self.truncated = False

    def write(self, text):
        room = MAX_OUTPUT - self.length
        if len(text) > room:
            self.truncated = True
        if room:
            part = text[:room]
            self.parts.append(part)
            self.length += len(part)
        return len(text)

    def text(self):
        return "".join(self.parts)


def loop_locations(tree):
    """Map a multiline loop's first body line to its source header."""
    locations = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.For, ast.While)) and node.body:
            body_line = node.body[0].lineno
            if body_line > node.lineno:
                target = node.target.id if isinstance(node, ast.For) and isinstance(node.target, ast.Name) else None
                locations.setdefault(body_line, []).append({
                    "headerLine": node.lineno, "endLine": node.end_lineno,
                    "kind": "for" if isinstance(node, ast.For) else "while", "target": target})
    return locations


def run_trace(code, input_text="", max_events=MAX_EVENTS):
    output, stderr = BoundedOutput(), BoundedOutput()
    events = []
    event_frames = []
    namespace = {"__name__": "__main__"}
    inputs = iter(input_text.splitlines())
    custom_builtins = dict(vars(builtins))

    def read_input(prompt=""):
        if prompt:
            output.write(str(prompt))
        try:
            return next(inputs)
        except StopIteration:
            raise EOFError("No more input lines. Add another line in Input.") from None

    custom_builtins["input"] = read_input
    namespace["__builtins__"] = custom_builtins
    limit = max(1, min(int(max_events), MAX_EVENTS))

    locations, headers, counters, previous_lines = {}, {}, {}, {}

    def trace(frame, event, arg):
        if frame.f_code.co_filename != FILENAME:
            return None
        frame_id = id(frame)
        if event == "return":
            previous_lines.pop(frame_id, None)
            for key in list(counters):
                if key[0] == frame_id:
                    del counters[key]
        if event == "line":
            if len(events) >= limit:
                raise TraceLimit("Trace stopped at the line-event limit.")
            visits = []
            for loop in sorted(locations.get(frame.f_lineno, []), key=lambda x: x["headerLine"]):
                header = loop["headerLine"]
                # A nested loop can revisit its own header. Count the outer
                # body only when control arrives from the outer header.
                prior_line = previous_lines.get(frame_id)
                if prior_line is None or not header <= prior_line < frame.f_lineno:
                    continue
                # A new outer body visit starts a fresh sequence for its inner loops.
                for key in list(counters):
                    if key[0] == frame_id and header < key[1] <= loop["endLine"]:
                        del counters[key]
                key = (frame_id, header)
                counters[key] = counters.get(key, 0) + 1
                target = loop["target"]
                value = snapshot_value(frame.f_locals[target]) if target in frame.f_locals else None
                visits.append({"headerLine": header, "bodyLine": frame.f_lineno,
                               "kind": loop["kind"], "iteration": counters[key],
                               "variable": target, "value": value})
            previous_lines[frame_id] = frame.f_lineno
            event_frames.append(frame_id)
            events.append({
                "loopVisits": visits,
                "loopHeaders": [{"headerLine": h["headerLine"], "kind": h["kind"], "followedBy": "unknown"}
                                for h in headers.get(frame.f_lineno, [])],
                "sequence": len(events) + 1,
                "location": {"line": frame.f_lineno, "column": None},
                "scope": {"name": frame.f_code.co_name},
                "variables": snapshot(frame.f_locals),
                "output": output.text(),
                "outputTruncated": output.truncated,
            })
        return trace

    status, error = "completed", None
    previous_trace = sys.gettrace()
    try:
        tree = ast.parse(code, FILENAME, "exec")
        locations = loop_locations(tree)
        headers = {h["headerLine"]: [h] for loops in locations.values() for h in loops}
        program = compile(tree, FILENAME, "exec")
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(stderr):
            try:
                sys.settrace(trace)
                exec(program, namespace, namespace)
            finally:
                sys.settrace(previous_trace)
    except BaseException as exc:
        status = "truncated" if isinstance(exc, TraceLimit) else "error"
        line = getattr(exc, "lineno", None)
        for entry in traceback.extract_tb(exc.__traceback__):
            if entry.filename == FILENAME:
                line = entry.lineno
        error = {"type": type(exc).__name__, "message": str(exc)[:500],
                 "line": line, "column": getattr(exc, "offset", None)}
    finally:
        sys.settrace(previous_trace)
    # Label only transitions established by adjacent events in the same frame.
    # A header is never counted as a body visit.
    for i, event in enumerate(events):
        for header in event["loopHeaders"]:
            source = next((h for h in headers.get(header["headerLine"], []) if h["headerLine"] == header["headerLine"]), None)
            if not source:
                continue
            if i + 1 == len(events):
                if status == "completed":
                    header["followedBy"] = "no-body-entry"
            elif event_frames[i] == event_frames[i + 1]:
                following = events[i + 1]
                if any(v["headerLine"] == header["headerLine"] for v in following["loopVisits"]):
                    header["followedBy"] = "body-entry"
                elif following["location"]["line"] < source["headerLine"] or following["location"]["line"] > source["endLine"]:
                    header["followedBy"] = "no-body-entry"
    return {
        "schemaVersion": 1, "status": status, "events": events,
        "final": {"variables": snapshot(namespace), "output": output.text()},
        "stderr": stderr.text(), "error": error,
        "truncation": {"events": status == "truncated",
                       "output": output.truncated, "stderr": stderr.truncated},
    }


def run_request(payload):
    request = json.loads(payload)
    return json.dumps(run_trace(request["code"], request.get("input", ""),
                                request.get("maxEvents", MAX_EVENTS)))


def evaluate_request(payload):
    """Compare public output cases using actual executions."""
    request = json.loads(payload)
    results = []
    required = request.get("rules", {}).get("requiredConstruct")
    rule_error = None
    if required:
        try:
            tree = ast.parse(request["code"])
            if required == "while" and not any(isinstance(n, ast.While) for n in ast.walk(tree)):
                rule_error = "This exercise requires a while loop."
            if required == "nested-for" and not any(
                isinstance(n, ast.For) and any(isinstance(child, ast.For)
                for statement in n.body for child in ast.walk(statement))
                for n in ast.walk(tree)
            ):
                rule_error = "This exercise requires a for loop inside another for loop."
        except SyntaxError:
            pass  # The execution result supplies the syntax diagnostic.
    for case in request["cases"]:
        result = run_trace(request["code"], case["input"], max_events=400)
        actual = result["final"]["output"]
        correct = (result["status"] == "completed" and not result["truncation"]["output"]
                   and actual == case["expected"])
        results.append({"input": case["input"], "expected": case["expected"],
                        "actual": actual, "correct": correct, "error": result["error"]})
    return json.dumps({"cases": results, "ruleError": rule_error, "correct": not rule_error and all(c["correct"] for c in results)})
