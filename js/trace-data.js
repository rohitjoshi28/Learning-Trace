/*
 * Python Trace — Verified Exercise & Execution Trace Data
 * Stored separately from UI rendering and evaluation logic.
 */

(function (global) {
  'use strict';

  const TOPICS = [
  {
    "id": "Loops",
    "slug": "loops",
    "tagline": "Predict for loops, range() bounds, while termination, and nested iterations."
  },
  {
    "id": "Strings",
    "slug": "strings",
    "tagline": "Predict string indexing, iteration order, concatenation, and reassignment."
  },
  {
    "id": "Lists",
    "slug": "lists",
    "tagline": "Predict append(), in-place index updates, and list state across iterations."
  }
];

  const EXERCISES = [
  {
    "id": "loops-range-sum",
    "number": 1,
    "title": "Counting Up with range()",
    "topic": "Loops",
    "difficulty": "Easy",
    "concepts": [
      "for loops",
      "range()",
      "loop counters"
    ],
    "description": "Trace how a for loop with range(1, 5) updates an accumulator variable on each iteration, and notice when the loop stops.",
    "trackedVariables": [
      "total",
      "i"
    ],
    "code": "total = 0\nfor i in range(1, 5):\n    total += i",
    "finalResult": {
      "total": 10,
      "i": 4
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "total = 0",
        "before": {},
        "after": {
          "total": 0
        },
        "explanation": "Initialize total to 0 before the loop begins.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "for i in range(1, 5):",
        "before": {
          "total": 0
        },
        "after": {
          "total": 0,
          "i": 1
        },
        "explanation": "Enter the for loop; range(1, 5) yields its first value, assigning i = 1.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "total += i",
        "before": {
          "total": 0,
          "i": 1
        },
        "after": {
          "total": 1,
          "i": 1
        },
        "explanation": "Add i (1) to total (0), updating total to 1.",
        "continues": true
      },
      {
        "step": 4,
        "line": 2,
        "statement": "for i in range(1, 5):",
        "before": {
          "total": 1,
          "i": 1
        },
        "after": {
          "total": 1,
          "i": 2
        },
        "explanation": "Return to loop header; range(1, 5) yields its next value, assigning i = 2.",
        "continues": true
      },
      {
        "step": 5,
        "line": 3,
        "statement": "total += i",
        "before": {
          "total": 1,
          "i": 2
        },
        "after": {
          "total": 3,
          "i": 2
        },
        "explanation": "Add i (2) to total (1), updating total to 3.",
        "continues": true
      },
      {
        "step": 6,
        "line": 2,
        "statement": "for i in range(1, 5):",
        "before": {
          "total": 3,
          "i": 2
        },
        "after": {
          "total": 3,
          "i": 3
        },
        "explanation": "Return to loop header; range(1, 5) yields its next value, assigning i = 3.",
        "continues": true
      },
      {
        "step": 7,
        "line": 3,
        "statement": "total += i",
        "before": {
          "total": 3,
          "i": 3
        },
        "after": {
          "total": 6,
          "i": 3
        },
        "explanation": "Add i (3) to total (3), updating total to 6.",
        "continues": true
      },
      {
        "step": 8,
        "line": 2,
        "statement": "for i in range(1, 5):",
        "before": {
          "total": 6,
          "i": 3
        },
        "after": {
          "total": 6,
          "i": 4
        },
        "explanation": "Return to loop header; range(1, 5) yields its next value, assigning i = 4.",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "total += i",
        "before": {
          "total": 6,
          "i": 4
        },
        "after": {
          "total": 10,
          "i": 4
        },
        "explanation": "Add i (4) to total (6), updating total to 10.",
        "continues": true
      },
      {
        "step": 10,
        "line": 2,
        "statement": "for i in range(1, 5):",
        "before": {
          "total": 10,
          "i": 4
        },
        "after": {
          "total": 10,
          "i": 4
        },
        "explanation": "Return to loop header; range(1, 5) stops before 5, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will be the value of total after each iteration?",
      "targetVar": "total",
      "valueType": "number",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "Iteration 1 (i = 1)",
          "step": 3
        },
        {
          "label": "Iteration 2 (i = 2)",
          "step": 5
        },
        {
          "label": "Iteration 3 (i = 3)",
          "step": 7
        },
        {
          "label": "Iteration 4 (i = 4)",
          "step": 9
        }
      ]
    }
  },
  {
    "id": "loops-while-countdown",
    "number": 2,
    "title": "While Loop Countdown",
    "topic": "Loops",
    "difficulty": "Medium",
    "concepts": [
      "while loops",
      "loop conditions",
      "termination"
    ],
    "description": "Track n and steps as a while loop subtracts 2 each time. Pay close attention to the final value of n when the condition becomes False.",
    "trackedVariables": [
      "n",
      "steps"
    ],
    "code": "n = 5\nsteps = 0\nwhile n > 0:\n    n -= 2\n    steps += 1",
    "finalResult": {
      "n": -1,
      "steps": 3
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "n = 5",
        "before": {},
        "after": {
          "n": 5
        },
        "explanation": "Initialize n to 5.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "steps = 0",
        "before": {
          "n": 5
        },
        "after": {
          "n": 5,
          "steps": 0
        },
        "explanation": "Initialize steps to 0.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "while n > 0:",
        "before": {
          "n": 5,
          "steps": 0
        },
        "after": {
          "n": 5,
          "steps": 0
        },
        "explanation": "Check while condition: 5 > 0 is True, so enter the loop body.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "n -= 2",
        "before": {
          "n": 5,
          "steps": 0
        },
        "after": {
          "n": 3,
          "steps": 0
        },
        "explanation": "Subtract 2 from n (5 - 2), updating n to 3.",
        "continues": true
      },
      {
        "step": 5,
        "line": 5,
        "statement": "steps += 1",
        "before": {
          "n": 3,
          "steps": 0
        },
        "after": {
          "n": 3,
          "steps": 1
        },
        "explanation": "Increment steps by 1, updating steps to 1.",
        "continues": true
      },
      {
        "step": 6,
        "line": 3,
        "statement": "while n > 0:",
        "before": {
          "n": 3,
          "steps": 1
        },
        "after": {
          "n": 3,
          "steps": 1
        },
        "explanation": "Check while condition: 3 > 0 is True, so continue the loop.",
        "continues": true
      },
      {
        "step": 7,
        "line": 4,
        "statement": "n -= 2",
        "before": {
          "n": 3,
          "steps": 1
        },
        "after": {
          "n": 1,
          "steps": 1
        },
        "explanation": "Subtract 2 from n (3 - 2), updating n to 1.",
        "continues": true
      },
      {
        "step": 8,
        "line": 5,
        "statement": "steps += 1",
        "before": {
          "n": 1,
          "steps": 1
        },
        "after": {
          "n": 1,
          "steps": 2
        },
        "explanation": "Increment steps by 1, updating steps to 2.",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "while n > 0:",
        "before": {
          "n": 1,
          "steps": 2
        },
        "after": {
          "n": 1,
          "steps": 2
        },
        "explanation": "Check while condition: 1 > 0 is True, so continue the loop.",
        "continues": true
      },
      {
        "step": 10,
        "line": 4,
        "statement": "n -= 2",
        "before": {
          "n": 1,
          "steps": 2
        },
        "after": {
          "n": -1,
          "steps": 2
        },
        "explanation": "Subtract 2 from n (1 - 2), updating n to -1.",
        "continues": true
      },
      {
        "step": 11,
        "line": 5,
        "statement": "steps += 1",
        "before": {
          "n": -1,
          "steps": 2
        },
        "after": {
          "n": -1,
          "steps": 3
        },
        "explanation": "Increment steps by 1, updating steps to 3.",
        "continues": true
      },
      {
        "step": 12,
        "line": 3,
        "statement": "while n > 0:",
        "before": {
          "n": -1,
          "steps": 3
        },
        "after": {
          "n": -1,
          "steps": 3
        },
        "explanation": "Check while condition: -1 > 0 is False, so the while loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will be the value of n after each subtraction?",
      "targetVar": "n",
      "valueType": "number",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "Iteration 1",
          "step": 4
        },
        {
          "label": "Iteration 2",
          "step": 7
        },
        {
          "label": "Iteration 3 (before exit)",
          "step": 10
        }
      ]
    }
  },
  {
    "id": "loops-conditional-sum",
    "number": 3,
    "title": "Conditional Sum in a Loop",
    "topic": "Loops",
    "difficulty": "Medium",
    "concepts": [
      "for loops",
      "range()",
      "conditional execution"
    ],
    "description": "Filter numbers from 1 to 6 using an if statement inside a loop, updating even_sum and count only when num is even.",
    "trackedVariables": [
      "even_sum",
      "count",
      "num"
    ],
    "code": "even_sum = 0\ncount = 0\nfor num in range(1, 7):\n    if num % 2 == 0:\n        even_sum += num\n        count += 1",
    "finalResult": {
      "even_sum": 12,
      "count": 3,
      "num": 6
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "even_sum = 0",
        "before": {},
        "after": {
          "even_sum": 0
        },
        "explanation": "Initialize even_sum to 0.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "count = 0",
        "before": {
          "even_sum": 0
        },
        "after": {
          "even_sum": 0,
          "count": 0
        },
        "explanation": "Initialize count to 0.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 0,
          "count": 0
        },
        "after": {
          "even_sum": 0,
          "count": 0,
          "num": 1
        },
        "explanation": "Enter the for loop; range(1, 7) yields 1, assigning num = 1.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 0,
          "count": 0,
          "num": 1
        },
        "after": {
          "even_sum": 0,
          "count": 0,
          "num": 1
        },
        "explanation": "Check condition: 1 % 2 == 0 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 5,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 0,
          "count": 0,
          "num": 1
        },
        "after": {
          "even_sum": 0,
          "count": 0,
          "num": 2
        },
        "explanation": "Return to loop header; range(1, 7) yields 2, assigning num = 2.",
        "continues": true
      },
      {
        "step": 6,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 0,
          "count": 0,
          "num": 2
        },
        "after": {
          "even_sum": 0,
          "count": 0,
          "num": 2
        },
        "explanation": "Check condition: 2 % 2 == 0 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 7,
        "line": 5,
        "statement": "even_sum += num",
        "before": {
          "even_sum": 0,
          "count": 0,
          "num": 2
        },
        "after": {
          "even_sum": 2,
          "count": 0,
          "num": 2
        },
        "explanation": "Add num (2) to even_sum (0), updating even_sum to 2.",
        "continues": true
      },
      {
        "step": 8,
        "line": 6,
        "statement": "count += 1",
        "before": {
          "even_sum": 2,
          "count": 0,
          "num": 2
        },
        "after": {
          "even_sum": 2,
          "count": 1,
          "num": 2
        },
        "explanation": "Increment count by 1, updating count to 1.",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 2,
          "count": 1,
          "num": 2
        },
        "after": {
          "even_sum": 2,
          "count": 1,
          "num": 3
        },
        "explanation": "Return to loop header; range(1, 7) yields 3, assigning num = 3.",
        "continues": true
      },
      {
        "step": 10,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 2,
          "count": 1,
          "num": 3
        },
        "after": {
          "even_sum": 2,
          "count": 1,
          "num": 3
        },
        "explanation": "Check condition: 3 % 2 == 0 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 11,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 2,
          "count": 1,
          "num": 3
        },
        "after": {
          "even_sum": 2,
          "count": 1,
          "num": 4
        },
        "explanation": "Return to loop header; range(1, 7) yields 4, assigning num = 4.",
        "continues": true
      },
      {
        "step": 12,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 2,
          "count": 1,
          "num": 4
        },
        "after": {
          "even_sum": 2,
          "count": 1,
          "num": 4
        },
        "explanation": "Check condition: 4 % 2 == 0 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 13,
        "line": 5,
        "statement": "even_sum += num",
        "before": {
          "even_sum": 2,
          "count": 1,
          "num": 4
        },
        "after": {
          "even_sum": 6,
          "count": 1,
          "num": 4
        },
        "explanation": "Add num (4) to even_sum (2), updating even_sum to 6.",
        "continues": true
      },
      {
        "step": 14,
        "line": 6,
        "statement": "count += 1",
        "before": {
          "even_sum": 6,
          "count": 1,
          "num": 4
        },
        "after": {
          "even_sum": 6,
          "count": 2,
          "num": 4
        },
        "explanation": "Increment count by 1, updating count to 2.",
        "continues": true
      },
      {
        "step": 15,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 6,
          "count": 2,
          "num": 4
        },
        "after": {
          "even_sum": 6,
          "count": 2,
          "num": 5
        },
        "explanation": "Return to loop header; range(1, 7) yields 5, assigning num = 5.",
        "continues": true
      },
      {
        "step": 16,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 6,
          "count": 2,
          "num": 5
        },
        "after": {
          "even_sum": 6,
          "count": 2,
          "num": 5
        },
        "explanation": "Check condition: 5 % 2 == 0 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 17,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 6,
          "count": 2,
          "num": 5
        },
        "after": {
          "even_sum": 6,
          "count": 2,
          "num": 6
        },
        "explanation": "Return to loop header; range(1, 7) yields 6, assigning num = 6.",
        "continues": true
      },
      {
        "step": 18,
        "line": 4,
        "statement": "if num % 2 == 0:",
        "before": {
          "even_sum": 6,
          "count": 2,
          "num": 6
        },
        "after": {
          "even_sum": 6,
          "count": 2,
          "num": 6
        },
        "explanation": "Check condition: 6 % 2 == 0 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 19,
        "line": 5,
        "statement": "even_sum += num",
        "before": {
          "even_sum": 6,
          "count": 2,
          "num": 6
        },
        "after": {
          "even_sum": 12,
          "count": 2,
          "num": 6
        },
        "explanation": "Add num (6) to even_sum (6), updating even_sum to 12.",
        "continues": true
      },
      {
        "step": 20,
        "line": 6,
        "statement": "count += 1",
        "before": {
          "even_sum": 12,
          "count": 2,
          "num": 6
        },
        "after": {
          "even_sum": 12,
          "count": 3,
          "num": 6
        },
        "explanation": "Increment count by 1, updating count to 3.",
        "continues": true
      },
      {
        "step": 21,
        "line": 3,
        "statement": "for num in range(1, 7):",
        "before": {
          "even_sum": 12,
          "count": 3,
          "num": 6
        },
        "after": {
          "even_sum": 12,
          "count": 3,
          "num": 6
        },
        "explanation": "Return to loop header; range(1, 7) is exhausted (stops before 7), so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will be the value of even_sum after checking each num?",
      "targetVar": "even_sum",
      "valueType": "number",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After num = 1",
          "step": 4
        },
        {
          "label": "After num = 2",
          "step": 7
        },
        {
          "label": "After num = 3",
          "step": 10
        },
        {
          "label": "After num = 4",
          "step": 13
        },
        {
          "label": "After num = 5",
          "step": 16
        },
        {
          "label": "After num = 6",
          "step": 19
        }
      ]
    }
  },
  {
    "id": "loops-nested-grid",
    "number": 4,
    "title": "Nested Grid Coordinates",
    "topic": "Loops",
    "difficulty": "Challenging",
    "concepts": [
      "nested loops",
      "loop counters",
      "conditional execution"
    ],
    "description": "Trace a nested loop over a 2x3 grid. Observe how the inner loop resets for each outer row and when row equals col.",
    "trackedVariables": [
      "counter",
      "diag",
      "row",
      "col"
    ],
    "code": "counter = 0\ndiag = 0\nfor row in range(2):\n    for col in range(3):\n        counter += 1\n        if row == col:\n            diag += 1",
    "finalResult": {
      "counter": 6,
      "diag": 2,
      "row": 1,
      "col": 2
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "counter = 0",
        "before": {},
        "after": {
          "counter": 0
        },
        "explanation": "Initialize counter to 0.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "diag = 0",
        "before": {
          "counter": 0
        },
        "after": {
          "counter": 0,
          "diag": 0
        },
        "explanation": "Initialize diag to 0.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for row in range(2):",
        "before": {
          "counter": 0,
          "diag": 0
        },
        "after": {
          "counter": 0,
          "diag": 0,
          "row": 0
        },
        "explanation": "Enter outer loop; range(2) yields 0, assigning row = 0.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 0,
          "diag": 0,
          "row": 0
        },
        "after": {
          "counter": 0,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "explanation": "Enter inner loop for row 0; range(3) yields 0, assigning col = 0.",
        "continues": true
      },
      {
        "step": 5,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 0,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "after": {
          "counter": 1,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "explanation": "Increment counter by 1, updating counter to 1.",
        "continues": true
      },
      {
        "step": 6,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 1,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "after": {
          "counter": 1,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "explanation": "Check condition: row == col (0 == 0) is True, so enter if body.",
        "continues": true
      },
      {
        "step": 7,
        "line": 7,
        "statement": "diag += 1",
        "before": {
          "counter": 1,
          "diag": 0,
          "row": 0,
          "col": 0
        },
        "after": {
          "counter": 1,
          "diag": 1,
          "row": 0,
          "col": 0
        },
        "explanation": "Increment diag by 1, updating diag to 1.",
        "continues": true
      },
      {
        "step": 8,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 1,
          "diag": 1,
          "row": 0,
          "col": 0
        },
        "after": {
          "counter": 1,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "explanation": "Return to inner loop header; range(3) yields 1, assigning col = 1.",
        "continues": true
      },
      {
        "step": 9,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 1,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "after": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "explanation": "Increment counter by 1, updating counter to 2.",
        "continues": true
      },
      {
        "step": 10,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "after": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "explanation": "Check condition: row == col (0 == 1) is False, so skip if body.",
        "continues": true
      },
      {
        "step": 11,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 1
        },
        "after": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "explanation": "Return to inner loop header; range(3) yields 2, assigning col = 2.",
        "continues": true
      },
      {
        "step": 12,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 2,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "after": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "explanation": "Increment counter by 1, updating counter to 3.",
        "continues": true
      },
      {
        "step": 13,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "after": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "explanation": "Check condition: row == col (0 == 2) is False, so skip if body.",
        "continues": true
      },
      {
        "step": 14,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "after": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "explanation": "Return to inner loop header; range(3) is exhausted, so inner loop finishes.",
        "continues": true
      },
      {
        "step": 15,
        "line": 3,
        "statement": "for row in range(2):",
        "before": {
          "counter": 3,
          "diag": 1,
          "row": 0,
          "col": 2
        },
        "after": {
          "counter": 3,
          "diag": 1,
          "row": 1,
          "col": 2
        },
        "explanation": "Return to outer loop header; range(2) yields 1, assigning row = 1.",
        "continues": true
      },
      {
        "step": 16,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 3,
          "diag": 1,
          "row": 1,
          "col": 2
        },
        "after": {
          "counter": 3,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "explanation": "Start a fresh inner loop for row 1; range(3) yields 0, assigning col = 0.",
        "continues": true
      },
      {
        "step": 17,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 3,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "after": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "explanation": "Increment counter by 1, updating counter to 4.",
        "continues": true
      },
      {
        "step": 18,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "after": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "explanation": "Check condition: row == col (1 == 0) is False, so skip if body.",
        "continues": true
      },
      {
        "step": 19,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 0
        },
        "after": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "explanation": "Return to inner loop header; range(3) yields 1, assigning col = 1.",
        "continues": true
      },
      {
        "step": 20,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 4,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "after": {
          "counter": 5,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "explanation": "Increment counter by 1, updating counter to 5.",
        "continues": true
      },
      {
        "step": 21,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 5,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "after": {
          "counter": 5,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "explanation": "Check condition: row == col (1 == 1) is True, so enter if body.",
        "continues": true
      },
      {
        "step": 22,
        "line": 7,
        "statement": "diag += 1",
        "before": {
          "counter": 5,
          "diag": 1,
          "row": 1,
          "col": 1
        },
        "after": {
          "counter": 5,
          "diag": 2,
          "row": 1,
          "col": 1
        },
        "explanation": "Increment diag by 1, updating diag to 2.",
        "continues": true
      },
      {
        "step": 23,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 5,
          "diag": 2,
          "row": 1,
          "col": 1
        },
        "after": {
          "counter": 5,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "explanation": "Return to inner loop header; range(3) yields 2, assigning col = 2.",
        "continues": true
      },
      {
        "step": 24,
        "line": 5,
        "statement": "counter += 1",
        "before": {
          "counter": 5,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "after": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "explanation": "Increment counter by 1, updating counter to 6.",
        "continues": true
      },
      {
        "step": 25,
        "line": 6,
        "statement": "if row == col:",
        "before": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "after": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "explanation": "Check condition: row == col (1 == 2) is False, so skip if body.",
        "continues": true
      },
      {
        "step": 26,
        "line": 4,
        "statement": "for col in range(3):",
        "before": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "after": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "explanation": "Return to inner loop header; range(3) is exhausted, so inner loop finishes.",
        "continues": true
      },
      {
        "step": 27,
        "line": 3,
        "statement": "for row in range(2):",
        "before": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "after": {
          "counter": 6,
          "diag": 2,
          "row": 1,
          "col": 2
        },
        "explanation": "Return to outer loop header; range(2) is exhausted, so the outer loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will be the value of diag at each checkpoint?",
      "targetVar": "diag",
      "valueType": "number",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "row = 0, col = 0",
          "step": 7
        },
        {
          "label": "End of row = 0",
          "step": 13
        },
        {
          "label": "row = 1, col = 1",
          "step": 22
        },
        {
          "label": "End of row = 1",
          "step": 25
        }
      ]
    }
  },
  {
    "id": "strings-reverse-builder",
    "number": 5,
    "title": "Character-by-Character Builder",
    "topic": "Strings",
    "difficulty": "Easy",
    "concepts": [
      "string iteration",
      "string concatenation"
    ],
    "description": "Iterate through each character of a string and see how prepending ch + reversed_word builds a reversed string.",
    "trackedVariables": [
      "word",
      "reversed_word",
      "ch"
    ],
    "code": "word = \"code\"\nreversed_word = \"\"\nfor ch in word:\n    reversed_word = ch + reversed_word",
    "finalResult": {
      "word": "code",
      "reversed_word": "edoc",
      "ch": "e"
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "word = \"code\"",
        "before": {},
        "after": {
          "word": "code"
        },
        "explanation": "Assign the string \"code\" to word.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "reversed_word = \"\"",
        "before": {
          "word": "code"
        },
        "after": {
          "word": "code",
          "reversed_word": ""
        },
        "explanation": "Initialize reversed_word to an empty string \"\".",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for ch in word:",
        "before": {
          "word": "code",
          "reversed_word": ""
        },
        "after": {
          "word": "code",
          "reversed_word": "",
          "ch": "c"
        },
        "explanation": "Enter the for loop; yield first character \"c\" into ch.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "reversed_word = ch + reversed_word",
        "before": {
          "word": "code",
          "reversed_word": "",
          "ch": "c"
        },
        "after": {
          "word": "code",
          "reversed_word": "c",
          "ch": "c"
        },
        "explanation": "Prepend ch (\"c\") before reversed_word (\"\"), assigning \"c\" to reversed_word.",
        "continues": true
      },
      {
        "step": 5,
        "line": 3,
        "statement": "for ch in word:",
        "before": {
          "word": "code",
          "reversed_word": "c",
          "ch": "c"
        },
        "after": {
          "word": "code",
          "reversed_word": "c",
          "ch": "o"
        },
        "explanation": "Return to loop header; yield next character \"o\" into ch.",
        "continues": true
      },
      {
        "step": 6,
        "line": 4,
        "statement": "reversed_word = ch + reversed_word",
        "before": {
          "word": "code",
          "reversed_word": "c",
          "ch": "o"
        },
        "after": {
          "word": "code",
          "reversed_word": "oc",
          "ch": "o"
        },
        "explanation": "Prepend ch (\"o\") before reversed_word (\"c\"), assigning \"oc\" to reversed_word.",
        "continues": true
      },
      {
        "step": 7,
        "line": 3,
        "statement": "for ch in word:",
        "before": {
          "word": "code",
          "reversed_word": "oc",
          "ch": "o"
        },
        "after": {
          "word": "code",
          "reversed_word": "oc",
          "ch": "d"
        },
        "explanation": "Return to loop header; yield next character \"d\" into ch.",
        "continues": true
      },
      {
        "step": 8,
        "line": 4,
        "statement": "reversed_word = ch + reversed_word",
        "before": {
          "word": "code",
          "reversed_word": "oc",
          "ch": "d"
        },
        "after": {
          "word": "code",
          "reversed_word": "doc",
          "ch": "d"
        },
        "explanation": "Prepend ch (\"d\") before reversed_word (\"oc\"), assigning \"doc\" to reversed_word.",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "for ch in word:",
        "before": {
          "word": "code",
          "reversed_word": "doc",
          "ch": "d"
        },
        "after": {
          "word": "code",
          "reversed_word": "doc",
          "ch": "e"
        },
        "explanation": "Return to loop header; yield next character \"e\" into ch.",
        "continues": true
      },
      {
        "step": 10,
        "line": 4,
        "statement": "reversed_word = ch + reversed_word",
        "before": {
          "word": "code",
          "reversed_word": "doc",
          "ch": "e"
        },
        "after": {
          "word": "code",
          "reversed_word": "edoc",
          "ch": "e"
        },
        "explanation": "Prepend ch (\"e\") before reversed_word (\"doc\"), assigning \"edoc\" to reversed_word.",
        "continues": true
      },
      {
        "step": 11,
        "line": 3,
        "statement": "for ch in word:",
        "before": {
          "word": "code",
          "reversed_word": "edoc",
          "ch": "e"
        },
        "after": {
          "word": "code",
          "reversed_word": "edoc",
          "ch": "e"
        },
        "explanation": "Return to loop header; all characters of \"code\" have been visited, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will reversed_word hold after each character?",
      "targetVar": "reversed_word",
      "valueType": "string",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After ch = 'c'",
          "step": 4
        },
        {
          "label": "After ch = 'o'",
          "step": 6
        },
        {
          "label": "After ch = 'd'",
          "step": 8
        },
        {
          "label": "After ch = 'e'",
          "step": 10
        }
      ]
    }
  },
  {
    "id": "strings-index-vowels",
    "number": 6,
    "title": "Indexing and Vowel Counter",
    "topic": "Strings",
    "difficulty": "Medium",
    "concepts": [
      "string indexing",
      "range()",
      "strings combined with loops"
    ],
    "description": "Use range(len(text)) to access characters by index and count how many vowels appear in the string.",
    "trackedVariables": [
      "text",
      "vowels",
      "i",
      "ch"
    ],
    "code": "text = \"trace\"\nvowels = 0\nfor i in range(len(text)):\n    ch = text[i]\n    if ch in \"aeiou\":\n        vowels += 1",
    "finalResult": {
      "text": "trace",
      "vowels": 2,
      "i": 4,
      "ch": "e"
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "text = \"trace\"",
        "before": {},
        "after": {
          "text": "trace"
        },
        "explanation": "Assign \"trace\" to text (length 5, indices 0 through 4).",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "vowels = 0",
        "before": {
          "text": "trace"
        },
        "after": {
          "text": "trace",
          "vowels": 0
        },
        "explanation": "Initialize vowels to 0.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 0
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 0
        },
        "explanation": "Enter the for loop; range(5) yields 0, assigning i = 0.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "ch = text[i]",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 0
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 0,
          "ch": "t"
        },
        "explanation": "Read text[0], assigning \"t\" to ch.",
        "continues": true
      },
      {
        "step": 5,
        "line": 5,
        "statement": "if ch in \"aeiou\":",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 0,
          "ch": "t"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 0,
          "ch": "t"
        },
        "explanation": "Check if \"t\" is in \"aeiou\": False, so skip the if body.",
        "continues": true
      },
      {
        "step": 6,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 0,
          "ch": "t"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "t"
        },
        "explanation": "Return to loop header; range(5) yields 1, assigning i = 1.",
        "continues": true
      },
      {
        "step": 7,
        "line": 4,
        "statement": "ch = text[i]",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "t"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "r"
        },
        "explanation": "Read text[1], assigning \"r\" to ch.",
        "continues": true
      },
      {
        "step": 8,
        "line": 5,
        "statement": "if ch in \"aeiou\":",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "r"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "r"
        },
        "explanation": "Check if \"r\" is in \"aeiou\": False, so skip the if body.",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 1,
          "ch": "r"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "r"
        },
        "explanation": "Return to loop header; range(5) yields 2, assigning i = 2.",
        "continues": true
      },
      {
        "step": 10,
        "line": 4,
        "statement": "ch = text[i]",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "r"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "a"
        },
        "explanation": "Read text[2], assigning \"a\" to ch.",
        "continues": true
      },
      {
        "step": 11,
        "line": 5,
        "statement": "if ch in \"aeiou\":",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "a"
        },
        "after": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "a"
        },
        "explanation": "Check if \"a\" is in \"aeiou\": True, so enter the if body.",
        "continues": true
      },
      {
        "step": 12,
        "line": 6,
        "statement": "vowels += 1",
        "before": {
          "text": "trace",
          "vowels": 0,
          "i": 2,
          "ch": "a"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 2,
          "ch": "a"
        },
        "explanation": "Increment vowels by 1, updating vowels to 1.",
        "continues": true
      },
      {
        "step": 13,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 2,
          "ch": "a"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "a"
        },
        "explanation": "Return to loop header; range(5) yields 3, assigning i = 3.",
        "continues": true
      },
      {
        "step": 14,
        "line": 4,
        "statement": "ch = text[i]",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "a"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "c"
        },
        "explanation": "Read text[3], assigning \"c\" to ch.",
        "continues": true
      },
      {
        "step": 15,
        "line": 5,
        "statement": "if ch in \"aeiou\":",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "c"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "c"
        },
        "explanation": "Check if \"c\" is in \"aeiou\": False, so skip the if body.",
        "continues": true
      },
      {
        "step": 16,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 3,
          "ch": "c"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "c"
        },
        "explanation": "Return to loop header; range(5) yields 4, assigning i = 4.",
        "continues": true
      },
      {
        "step": 17,
        "line": 4,
        "statement": "ch = text[i]",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "c"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "e"
        },
        "explanation": "Read text[4], assigning \"e\" to ch.",
        "continues": true
      },
      {
        "step": 18,
        "line": 5,
        "statement": "if ch in \"aeiou\":",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "e"
        },
        "after": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "e"
        },
        "explanation": "Check if \"e\" is in \"aeiou\": True, so enter the if body.",
        "continues": true
      },
      {
        "step": 19,
        "line": 6,
        "statement": "vowels += 1",
        "before": {
          "text": "trace",
          "vowels": 1,
          "i": 4,
          "ch": "e"
        },
        "after": {
          "text": "trace",
          "vowels": 2,
          "i": 4,
          "ch": "e"
        },
        "explanation": "Increment vowels by 1, updating vowels to 2.",
        "continues": true
      },
      {
        "step": 20,
        "line": 3,
        "statement": "for i in range(len(text)):",
        "before": {
          "text": "trace",
          "vowels": 2,
          "i": 4,
          "ch": "e"
        },
        "after": {
          "text": "trace",
          "vowels": 2,
          "i": 4,
          "ch": "e"
        },
        "explanation": "Return to loop header; range(5) is exhausted, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will vowels equal after checking each index i?",
      "targetVar": "vowels",
      "valueType": "number",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "i = 0 ('t')",
          "step": 5
        },
        {
          "label": "i = 1 ('r')",
          "step": 8
        },
        {
          "label": "i = 2 ('a')",
          "step": 12
        },
        {
          "label": "i = 3 ('c')",
          "step": 15
        },
        {
          "label": "i = 4 ('e')",
          "step": 19
        }
      ]
    }
  },
  {
    "id": "strings-mask-digits",
    "number": 7,
    "title": "Reassigning Strings in a Loop",
    "topic": "Strings",
    "difficulty": "Challenging",
    "concepts": [
      "modifying strings through new assignments",
      "string iteration",
      "conditional execution"
    ],
    "description": "Because Python strings are immutable, masking digits requires building a new string via reassignment on each character.",
    "trackedVariables": [
      "raw",
      "result",
      "ch"
    ],
    "code": "raw = \"a1b2c\"\nresult = \"\"\nfor ch in raw:\n    if ch.isdigit():\n        result += \"*\"\n    else:\n        result += ch",
    "finalResult": {
      "raw": "a1b2c",
      "result": "a*b*c",
      "ch": "c"
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "raw = \"a1b2c\"",
        "before": {},
        "after": {
          "raw": "a1b2c"
        },
        "explanation": "Assign \"a1b2c\" to raw.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "result = \"\"",
        "before": {
          "raw": "a1b2c"
        },
        "after": {
          "raw": "a1b2c",
          "result": ""
        },
        "explanation": "Initialize result to an empty string \"\".",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": ""
        },
        "after": {
          "raw": "a1b2c",
          "result": "",
          "ch": "a"
        },
        "explanation": "Enter the for loop; yield first character \"a\" into ch.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "if ch.isdigit():",
        "before": {
          "raw": "a1b2c",
          "result": "",
          "ch": "a"
        },
        "after": {
          "raw": "a1b2c",
          "result": "",
          "ch": "a"
        },
        "explanation": "Check if \"a\".isdigit() is True: False, so jump to the else branch.",
        "continues": true
      },
      {
        "step": 5,
        "line": 7,
        "statement": "result += ch",
        "before": {
          "raw": "a1b2c",
          "result": "",
          "ch": "a"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "a"
        },
        "explanation": "Append ch (\"a\") to result via new assignment, updating result to \"a\".",
        "continues": true
      },
      {
        "step": 6,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "a"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "1"
        },
        "explanation": "Return to loop header; yield next character \"1\" into ch.",
        "continues": true
      },
      {
        "step": 7,
        "line": 4,
        "statement": "if ch.isdigit():",
        "before": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "1"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "1"
        },
        "explanation": "Check if \"1\".isdigit() is True: True, so enter the if branch.",
        "continues": true
      },
      {
        "step": 8,
        "line": 5,
        "statement": "result += \"*\"",
        "before": {
          "raw": "a1b2c",
          "result": "a",
          "ch": "1"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "1"
        },
        "explanation": "Append \"*\" to result via new assignment, updating result to \"a*\".",
        "continues": true
      },
      {
        "step": 9,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "1"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "b"
        },
        "explanation": "Return to loop header; yield next character \"b\" into ch.",
        "continues": true
      },
      {
        "step": 10,
        "line": 4,
        "statement": "if ch.isdigit():",
        "before": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "b"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "b"
        },
        "explanation": "Check if \"b\".isdigit() is True: False, so jump to the else branch.",
        "continues": true
      },
      {
        "step": 11,
        "line": 7,
        "statement": "result += ch",
        "before": {
          "raw": "a1b2c",
          "result": "a*",
          "ch": "b"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "b"
        },
        "explanation": "Append ch (\"b\") to result via new assignment, updating result to \"a*b\".",
        "continues": true
      },
      {
        "step": 12,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "b"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "2"
        },
        "explanation": "Return to loop header; yield next character \"2\" into ch.",
        "continues": true
      },
      {
        "step": 13,
        "line": 4,
        "statement": "if ch.isdigit():",
        "before": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "2"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "2"
        },
        "explanation": "Check if \"2\".isdigit() is True: True, so enter the if branch.",
        "continues": true
      },
      {
        "step": 14,
        "line": 5,
        "statement": "result += \"*\"",
        "before": {
          "raw": "a1b2c",
          "result": "a*b",
          "ch": "2"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "2"
        },
        "explanation": "Append \"*\" to result via new assignment, updating result to \"a*b*\".",
        "continues": true
      },
      {
        "step": 15,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "2"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "c"
        },
        "explanation": "Return to loop header; yield next character \"c\" into ch.",
        "continues": true
      },
      {
        "step": 16,
        "line": 4,
        "statement": "if ch.isdigit():",
        "before": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "c"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "c"
        },
        "explanation": "Check if \"c\".isdigit() is True: False, so jump to the else branch.",
        "continues": true
      },
      {
        "step": 17,
        "line": 7,
        "statement": "result += ch",
        "before": {
          "raw": "a1b2c",
          "result": "a*b*",
          "ch": "c"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b*c",
          "ch": "c"
        },
        "explanation": "Append ch (\"c\") to result via new assignment, updating result to \"a*b*c\".",
        "continues": true
      },
      {
        "step": 18,
        "line": 3,
        "statement": "for ch in raw:",
        "before": {
          "raw": "a1b2c",
          "result": "a*b*c",
          "ch": "c"
        },
        "after": {
          "raw": "a1b2c",
          "result": "a*b*c",
          "ch": "c"
        },
        "explanation": "Return to loop header; all characters of raw have been processed, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will result hold after each character of raw?",
      "targetVar": "result",
      "valueType": "string",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After ch = 'a'",
          "step": 5
        },
        {
          "label": "After ch = '1'",
          "step": 8
        },
        {
          "label": "After ch = 'b'",
          "step": 11
        },
        {
          "label": "After ch = '2'",
          "step": 14
        },
        {
          "label": "After ch = 'c'",
          "step": 17
        }
      ]
    }
  },
  {
    "id": "lists-filter-append",
    "number": 8,
    "title": "Appending Filtered Values",
    "topic": "Lists",
    "difficulty": "Easy",
    "concepts": [
      "list iteration",
      "append()",
      "list operations inside loops"
    ],
    "description": "Iterate over a list of scores and append only the values that are 10 or greater to a new list.",
    "trackedVariables": [
      "scores",
      "passing",
      "s"
    ],
    "code": "scores = [12, 5, 18, 7]\npassing = []\nfor s in scores:\n    if s >= 10:\n        passing.append(s)",
    "finalResult": {
      "scores": [
        12,
        5,
        18,
        7
      ],
      "passing": [
        12,
        18
      ],
      "s": 7
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "scores = [12, 5, 18, 7]",
        "before": {},
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ]
        },
        "explanation": "Create list [12, 5, 18, 7] and assign it to scores.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "passing = []",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ]
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": []
        },
        "explanation": "Initialize passing to an empty list [].",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "for s in scores:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": []
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [],
          "s": 12
        },
        "explanation": "Enter the for loop; yield first element 12 into s.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "if s >= 10:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [],
          "s": 12
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [],
          "s": 12
        },
        "explanation": "Check condition: 12 >= 10 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 5,
        "line": 5,
        "statement": "passing.append(s)",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [],
          "s": 12
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 12
        },
        "explanation": "Append 12 to passing, mutating passing to [12].",
        "continues": true
      },
      {
        "step": 6,
        "line": 3,
        "statement": "for s in scores:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 12
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 5
        },
        "explanation": "Return to loop header; yield next element 5 into s.",
        "continues": true
      },
      {
        "step": 7,
        "line": 4,
        "statement": "if s >= 10:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 5
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 5
        },
        "explanation": "Check condition: 5 >= 10 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 8,
        "line": 3,
        "statement": "for s in scores:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 5
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 18
        },
        "explanation": "Return to loop header; yield next element 18 into s.",
        "continues": true
      },
      {
        "step": 9,
        "line": 4,
        "statement": "if s >= 10:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 18
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 18
        },
        "explanation": "Check condition: 18 >= 10 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 10,
        "line": 5,
        "statement": "passing.append(s)",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12
          ],
          "s": 18
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 18
        },
        "explanation": "Append 18 to passing, mutating passing to [12, 18].",
        "continues": true
      },
      {
        "step": 11,
        "line": 3,
        "statement": "for s in scores:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 18
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 7
        },
        "explanation": "Return to loop header; yield next element 7 into s.",
        "continues": true
      },
      {
        "step": 12,
        "line": 4,
        "statement": "if s >= 10:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 7
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 7
        },
        "explanation": "Check condition: 7 >= 10 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 13,
        "line": 3,
        "statement": "for s in scores:",
        "before": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 7
        },
        "after": {
          "scores": [
            12,
            5,
            18,
            7
          ],
          "passing": [
            12,
            18
          ],
          "s": 7
        },
        "explanation": "Return to loop header; all elements of scores have been visited, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will the list passing contain after each score?",
      "targetVar": "passing",
      "valueType": "list",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After s = 12",
          "step": 5
        },
        {
          "label": "After s = 5",
          "step": 7
        },
        {
          "label": "After s = 18",
          "step": 10
        },
        {
          "label": "After s = 7",
          "step": 12
        }
      ]
    }
  },
  {
    "id": "lists-update-inplace",
    "number": 9,
    "title": "Updating List Elements In-Place",
    "topic": "Lists",
    "difficulty": "Medium",
    "concepts": [
      "list indexing",
      "updating list elements",
      "range()"
    ],
    "description": "Use index positions to update each element of nums in-place by adding its index i.",
    "trackedVariables": [
      "nums",
      "i"
    ],
    "code": "nums = [2, 4, 6]\nfor i in range(len(nums)):\n    nums[i] = nums[i] + i",
    "finalResult": {
      "nums": [
        2,
        5,
        8
      ],
      "i": 2
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "nums = [2, 4, 6]",
        "before": {},
        "after": {
          "nums": [
            2,
            4,
            6
          ]
        },
        "explanation": "Create list [2, 4, 6] and assign it to nums.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "for i in range(len(nums)):",
        "before": {
          "nums": [
            2,
            4,
            6
          ]
        },
        "after": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 0
        },
        "explanation": "Enter the for loop; range(3) yields 0, assigning i = 0.",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "nums[i] = nums[i] + i",
        "before": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 0
        },
        "after": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 0
        },
        "explanation": "Compute nums[0] + 0 (2 + 0 = 2) and store it at nums[0]; nums remains [2, 4, 6].",
        "continues": true
      },
      {
        "step": 4,
        "line": 2,
        "statement": "for i in range(len(nums)):",
        "before": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 0
        },
        "after": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 1
        },
        "explanation": "Return to loop header; range(3) yields 1, assigning i = 1.",
        "continues": true
      },
      {
        "step": 5,
        "line": 3,
        "statement": "nums[i] = nums[i] + i",
        "before": {
          "nums": [
            2,
            4,
            6
          ],
          "i": 1
        },
        "after": {
          "nums": [
            2,
            5,
            6
          ],
          "i": 1
        },
        "explanation": "Compute nums[1] + 1 (4 + 1 = 5) and store it at nums[1], mutating nums to [2, 5, 6].",
        "continues": true
      },
      {
        "step": 6,
        "line": 2,
        "statement": "for i in range(len(nums)):",
        "before": {
          "nums": [
            2,
            5,
            6
          ],
          "i": 1
        },
        "after": {
          "nums": [
            2,
            5,
            6
          ],
          "i": 2
        },
        "explanation": "Return to loop header; range(3) yields 2, assigning i = 2.",
        "continues": true
      },
      {
        "step": 7,
        "line": 3,
        "statement": "nums[i] = nums[i] + i",
        "before": {
          "nums": [
            2,
            5,
            6
          ],
          "i": 2
        },
        "after": {
          "nums": [
            2,
            5,
            8
          ],
          "i": 2
        },
        "explanation": "Compute nums[2] + 2 (6 + 2 = 8) and store it at nums[2], mutating nums to [2, 5, 8].",
        "continues": true
      },
      {
        "step": 8,
        "line": 2,
        "statement": "for i in range(len(nums)):",
        "before": {
          "nums": [
            2,
            5,
            8
          ],
          "i": 2
        },
        "after": {
          "nums": [
            2,
            5,
            8
          ],
          "i": 2
        },
        "explanation": "Return to loop header; range(3) is exhausted, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will the list nums contain after each index i?",
      "targetVar": "nums",
      "valueType": "list",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After i = 0",
          "step": 3
        },
        {
          "label": "After i = 1",
          "step": 5
        },
        {
          "label": "After i = 2",
          "step": 7
        }
      ]
    }
  },
  {
    "id": "lists-running-totals",
    "number": 10,
    "title": "Tracking Running Totals in a List",
    "topic": "Lists",
    "difficulty": "Challenging",
    "concepts": [
      "list iteration",
      "append()",
      "list operations inside loops"
    ],
    "description": "Accumulate a running total over prices and append the total to running only after it exceeds 5.",
    "trackedVariables": [
      "prices",
      "running",
      "total",
      "p"
    ],
    "code": "prices = [3, 5, 2, 4]\nrunning = []\ntotal = 0\nfor p in prices:\n    total += p\n    if total > 5:\n        running.append(total)",
    "finalResult": {
      "prices": [
        3,
        5,
        2,
        4
      ],
      "running": [
        8,
        10,
        14
      ],
      "total": 14,
      "p": 4
    },
    "trace": [
      {
        "step": 1,
        "line": 1,
        "statement": "prices = [3, 5, 2, 4]",
        "before": {},
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ]
        },
        "explanation": "Create list [3, 5, 2, 4] and assign it to prices.",
        "continues": true
      },
      {
        "step": 2,
        "line": 2,
        "statement": "running = []",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ]
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": []
        },
        "explanation": "Initialize running to an empty list [].",
        "continues": true
      },
      {
        "step": 3,
        "line": 3,
        "statement": "total = 0",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": []
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 0
        },
        "explanation": "Initialize total to 0.",
        "continues": true
      },
      {
        "step": 4,
        "line": 4,
        "statement": "for p in prices:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 0
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 0,
          "p": 3
        },
        "explanation": "Enter the for loop; yield first price 3 into p.",
        "continues": true
      },
      {
        "step": 5,
        "line": 5,
        "statement": "total += p",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 0,
          "p": 3
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 3
        },
        "explanation": "Add p (3) to total (0), updating total to 3.",
        "continues": true
      },
      {
        "step": 6,
        "line": 6,
        "statement": "if total > 5:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 3
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 3
        },
        "explanation": "Check condition: 3 > 5 is False, so skip the if body.",
        "continues": true
      },
      {
        "step": 7,
        "line": 4,
        "statement": "for p in prices:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 3
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 5
        },
        "explanation": "Return to loop header; yield next price 5 into p.",
        "continues": true
      },
      {
        "step": 8,
        "line": 5,
        "statement": "total += p",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 3,
          "p": 5
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 8,
          "p": 5
        },
        "explanation": "Add p (5) to total (3), updating total to 8.",
        "continues": true
      },
      {
        "step": 9,
        "line": 6,
        "statement": "if total > 5:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 8,
          "p": 5
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 8,
          "p": 5
        },
        "explanation": "Check condition: 8 > 5 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 10,
        "line": 7,
        "statement": "running.append(total)",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [],
          "total": 8,
          "p": 5
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 8,
          "p": 5
        },
        "explanation": "Append total (8) to running, mutating running to [8].",
        "continues": true
      },
      {
        "step": 11,
        "line": 4,
        "statement": "for p in prices:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 8,
          "p": 5
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 8,
          "p": 2
        },
        "explanation": "Return to loop header; yield next price 2 into p.",
        "continues": true
      },
      {
        "step": 12,
        "line": 5,
        "statement": "total += p",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 8,
          "p": 2
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 10,
          "p": 2
        },
        "explanation": "Add p (2) to total (8), updating total to 10.",
        "continues": true
      },
      {
        "step": 13,
        "line": 6,
        "statement": "if total > 5:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 10,
          "p": 2
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 10,
          "p": 2
        },
        "explanation": "Check condition: 10 > 5 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 14,
        "line": 7,
        "statement": "running.append(total)",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8
          ],
          "total": 10,
          "p": 2
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 10,
          "p": 2
        },
        "explanation": "Append total (10) to running, mutating running to [8, 10].",
        "continues": true
      },
      {
        "step": 15,
        "line": 4,
        "statement": "for p in prices:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 10,
          "p": 2
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 10,
          "p": 4
        },
        "explanation": "Return to loop header; yield next price 4 into p.",
        "continues": true
      },
      {
        "step": 16,
        "line": 5,
        "statement": "total += p",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 10,
          "p": 4
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 14,
          "p": 4
        },
        "explanation": "Add p (4) to total (10), updating total to 14.",
        "continues": true
      },
      {
        "step": 17,
        "line": 6,
        "statement": "if total > 5:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 14,
          "p": 4
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 14,
          "p": 4
        },
        "explanation": "Check condition: 14 > 5 is True, so enter the if body.",
        "continues": true
      },
      {
        "step": 18,
        "line": 7,
        "statement": "running.append(total)",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10
          ],
          "total": 14,
          "p": 4
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10,
            14
          ],
          "total": 14,
          "p": 4
        },
        "explanation": "Append total (14) to running, mutating running to [8, 10, 14].",
        "continues": true
      },
      {
        "step": 19,
        "line": 4,
        "statement": "for p in prices:",
        "before": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10,
            14
          ],
          "total": 14,
          "p": 4
        },
        "after": {
          "prices": [
            3,
            5,
            2,
            4
          ],
          "running": [
            8,
            10,
            14
          ],
          "total": 14,
          "p": 4
        },
        "explanation": "Return to loop header; all elements of prices have been processed, so the loop terminates.",
        "continues": false
      }
    ],
    "predictionTask": {
      "prompt": "What will the list running contain after each price p?",
      "targetVar": "running",
      "valueType": "list",
      "placeholder": "Your answer",
      "checkpoints": [
        {
          "label": "After p = 3 (total = 3)",
          "step": 6
        },
        {
          "label": "After p = 5 (total = 8)",
          "step": 10
        },
        {
          "label": "After p = 2 (total = 10)",
          "step": 14
        },
        {
          "label": "After p = 4 (total = 14)",
          "step": 18
        }
      ]
    }
  }
];

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.Data = {
    TOPICS: TOPICS,
    EXERCISES: EXERCISES
  };
})(window);
