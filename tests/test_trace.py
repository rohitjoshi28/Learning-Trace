import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "engine"))
from trace import run_trace, evaluate_request, snapshot_value


class TraceTests(unittest.TestCase):
    def test_for_body_visits_and_exhaustion(self):
        r = run_trace("for i in range(1, 5):\n    print(i)")
        visits = [v for e in r["events"] for v in e["loopVisits"]]
        self.assertEqual([v["value"]["display"] for v in visits], ["1", "2", "3", "4"])
        self.assertEqual(r["final"]["output"], "1\n2\n3\n4\n")
        self.assertEqual(r["events"][-1]["location"]["line"], 1)
        self.assertEqual(r["events"][-1]["loopVisits"], [])
        self.assertEqual(r["events"][-1]["loopHeaders"][0]["followedBy"], "no-body-entry")
        self.assertEqual(r["events"][0]["loopHeaders"][0]["followedBy"], "body-entry")

    def test_nested_entries_reset_without_counting_inner_header(self):
        r = run_trace("for row in range(2):\n    for col in range(2):\n        print(row, col)")
        visits = [v for e in r["events"] for v in e["loopVisits"]]
        self.assertEqual([(v["headerLine"], v["iteration"]) for v in visits],
                         [(1, 1), (2, 1), (2, 2), (1, 2), (2, 1), (2, 2)])
        self.assertEqual(r["final"]["output"], "0 0\n0 1\n1 0\n1 1\n")

    def test_while_and_break(self):
        r = run_trace("n = 0\nwhile n < 5:\n    n += 1\n    if n == 2:\n        break\nprint(n)")
        visits = [v for e in r["events"] for v in e["loopVisits"]]
        self.assertEqual(len(visits), 2)
        self.assertEqual(r["final"]["output"], "2\n")

    def test_one_line_loop_has_no_inferred_visits(self):
        r = run_trace("for i in range(3): print(i)")
        self.assertFalse(any(e["loopVisits"] for e in r["events"]))
        self.assertEqual(r["final"]["output"], "0\n1\n2\n")

    def test_input_and_exhaustion(self):
        r = run_trace("a = int(input())\nb = int(input())\nprint(a+b)", "10\n20")
        self.assertEqual(r["final"]["output"], "30\n")
        self.assertEqual(run_trace("input()")["error"]["type"], "EOFError")

    def test_errors_and_scope(self):
        self.assertEqual(run_trace("if True\n    pass")["error"]["type"], "SyntaxError")
        self.assertEqual(run_trace("print(missing)")["error"]["line"], 1)
        r = run_trace("def f():\n    x = 3\n    return x\nprint(f())")
        self.assertIn("f", [e["scope"]["name"] for e in r["events"]])

    def test_limits_and_recursive_snapshots(self):
        r = run_trace("while True:\n    pass", max_events=8)
        self.assertEqual(r["status"], "truncated")
        self.assertEqual(len(r["events"]), 8)
        r = run_trace("print('x' * 13000)")
        self.assertTrue(r["truncation"]["output"])
        x = []
        x.append(x)
        self.assertIn("recursive", snapshot_value(x)["display"])

    def test_public_output_cases(self):
        cases = [{"input": "3", "expected": "6\n"}, {"input": "0", "expected": "0\n"}]
        good = "n = int(input())\nprint(sum(range(1, n+1)))"
        bad = "n = int(input())\nprint(n)"
        self.assertTrue(json.loads(evaluate_request(json.dumps({"code": good, "cases": cases})))["correct"])
        self.assertFalse(json.loads(evaluate_request(json.dumps({"code": bad, "cases": cases})))["correct"])

    def test_required_constructs_and_alternative_solutions(self):
        cases = [{"input": "3", "expected": "3\n"}]
        code = "n = int(input())\ncount = 0\nwhile n > 0:\n    count += 1\n    n -= 1\nprint(count)"
        request = {"code": code, "cases": cases, "rules": {"requiredConstruct": "while"}}
        self.assertTrue(json.loads(evaluate_request(json.dumps(request)))["correct"])
        request["code"] = "n = int(input())\nprint(len(range(n)))"
        result = json.loads(evaluate_request(json.dumps(request)))
        self.assertFalse(result["correct"])
        self.assertIn("while", result["ruleError"])
        request["rules"] = {}
        self.assertTrue(json.loads(evaluate_request(json.dumps(request)))["correct"])

    def test_nested_construct_is_required(self):
        request = {"code": "print(1)", "cases": [{"input": "", "expected": "1\n"}],
                   "rules": {"requiredConstruct": "nested-for"}}
        result = json.loads(evaluate_request(json.dumps(request)))
        self.assertFalse(result["correct"])
        self.assertIn("inside", result["ruleError"])
        request["code"] = "for a in range(1):\n    for b in range(1):\n        print(1)"
        self.assertTrue(json.loads(evaluate_request(json.dumps(request)))["correct"])


if __name__ == "__main__":
    unittest.main()

