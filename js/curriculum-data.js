/*
 * Python Trace — Structured Curriculum Data (Loops, Strings, Lists)
 * Worked example traces are verified against Python 3.15.2 execution.
 */

(function (global) {
  'use strict';

  const TOPICS_META = [
    {
      slug: 'loops',
      name: 'Python Loops',
      intro: 'Learn how Python repeats work with for, range(), while, break/continue, and nested loops.'
    },
    {
      slug: 'strings',
      name: 'Python Strings',
      intro: 'Learn string indexing, character iteration, concatenation, and immutable reassignment.'
    },
    {
      slug: 'lists',
      name: 'Python Lists',
      intro: 'Learn list creation, indexing, in-place mutation, append(), and loop problem-solving.'
    }
  ];

  const LESSONS = [
  {
    "id": "loops-for-range",
    "topicSlug": "loops",
    "topicName": "Python Loops",
    "number": 1,
    "title": "Why Loops & for with range()",
    "summary": "Repeat actions cleanly using for loops and range(start, stop, step).",
    "learn": {
      "what": "A for loop repeats a block of code once for each item in a sequence.",
      "why": "Without loops, you would have to copy and paste the same code many times.",
      "how": "range(start, stop) generates numbers starting at start and stopping BEFORE stop. Each number is assigned to the loop variable in turn.",
      "when": "Use a for loop with range() when you know how many times you want to repeat or need a sequence of numbers.",
      "mistake": "Assuming range(1, 5) includes 5. It actually produces 1, 2, 3, 4.",
      "miniCode": "total = 0\nfor n in range(1, 4):\n    total += n  # runs for n = 1, 2, 3"
    },
    "example": {
      "title": "Summing numbers with range(1, 4)",
      "tracked": [
        "total",
        "i"
      ],
      "code": "total = 0\nfor i in range(1, 4):\n    total += i",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "total = 0",
          "before": {},
          "after": {
            "total": 0
          },
          "reasoning": "Start total at 0 before the loop begins."
        },
        {
          "step": 2,
          "line": 2,
          "statement": "for i in range(1, 4):",
          "before": {
            "total": 0
          },
          "after": {
            "total": 0,
            "i": 1
          },
          "reasoning": "range(1, 4) yields its first number, 1, into loop variable i."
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
          "reasoning": "Add i (1) to total (0) -> total becomes 1."
        },
        {
          "step": 4,
          "line": 2,
          "statement": "for i in range(1, 4):",
          "before": {
            "total": 1,
            "i": 1
          },
          "after": {
            "total": 1,
            "i": 2
          },
          "reasoning": "Next value from range(1, 4) is 2 -> i becomes 2."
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
          "reasoning": "Add i (2) to total (1) -> total becomes 3."
        },
        {
          "step": 6,
          "line": 2,
          "statement": "for i in range(1, 4):",
          "before": {
            "total": 3,
            "i": 2
          },
          "after": {
            "total": 3,
            "i": 3
          },
          "reasoning": "Next value from range(1, 4) is 3 -> i becomes 3."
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
          "reasoning": "Add i (3) to total (3) -> total becomes 6."
        },
        {
          "step": 8,
          "line": 2,
          "statement": "for i in range(1, 4):",
          "before": {
            "total": 6,
            "i": 3
          },
          "after": {
            "total": 6,
            "i": 3
          },
          "reasoning": "range(1, 4) stops before 4, so the loop finishes with total = 6."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace the loop and predict the final value of count.",
      "codeBefore": "count = 0\nfor x in range(2, 7, 2):\n    count += 1",
      "question": "How many times does the loop body execute (what is the final value of count)?",
      "valueType": "number",
      "placeholder": "Your answer",
      "expected": 3,
      "hint": "range(2, 7, 2) starts at 2, adds 2 each time, and stops before 7: 2, 4, 6.",
      "explanation": "range(2, 7, 2) produces 2, 4, and 6 (3 values), so count is incremented 3 times to 3."
    },
    "implement": {
      "prompt": "Write a for loop that adds every number from 1 to 4 (inclusive) into total.",
      "starterBefore": "total = 0",
      "slots": [
        {
          "label": "Loop header:",
          "placeholder": "for i in range(1, 5):"
        },
        {
          "label": "Loop body:",
          "placeholder": "    total += i"
        }
      ],
      "starterAfter": "# Expected final total: 10",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+range\\(\\s*1\\s*,\\s*5\\s*\\)\\s*:$",
          "^total\\s*(\\+=|=\\s*total\\s*\\+)\\s*[a-zA-Z_]\\w*$"
        ]
      ],
      "hint": "Remember range(start, stop) excludes stop. To include 4, use range(1, 5).",
      "commonChecks": [
        {
          "pattern": "range\\(\\s*1\\s*,\\s*4\\s*\\)",
          "feedback": "range(1, 4) stops at 3 and misses 4. Use range(1, 5) to include 4."
        },
        {
          "pattern": "range\\(\\s*4\\s*\\)",
          "feedback": "range(4) produces 0, 1, 2, 3 instead of 1, 2, 3, 4."
        }
      ],
      "solution": [
        "for i in range(1, 5):",
        "    total += i"
      ],
      "verifiedResult": "total = 10 (iterations: i = 1, 2, 3, 4)"
    }
  },
  {
    "id": "loops-while",
    "topicSlug": "loops",
    "topicName": "Python Loops",
    "number": 2,
    "title": "while Loops & Termination",
    "summary": "Repeat as long as a condition stays True, and ensure the loop eventually stops.",
    "learn": {
      "what": "A while loop checks a condition before every iteration and runs its body while the condition is True.",
      "why": "Use it when you don't know the exact number of iterations ahead of time, only the stopping condition.",
      "how": "Each pass re-evaluates the condition. Something inside the body must change so the condition eventually becomes False.",
      "when": "Ideal for countdowns, halving/doubling until a threshold, or waiting for a condition.",
      "mistake": "Forgetting to update the condition variable (causing an infinite loop) or misreading the final value after the last update.",
      "miniCode": "n = 5\nwhile n > 0:\n    n -= 2  # stops when n reaches -1"
    },
    "example": {
      "title": "Countdown until n > 0 is False",
      "tracked": [
        "n",
        "steps"
      ],
      "code": "n = 5\nsteps = 0\nwhile n > 0:\n    n -= 2\n    steps += 1",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "n = 5",
          "before": {},
          "after": {
            "n": 5
          },
          "reasoning": "Set n = 5."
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
          "reasoning": "Set steps = 0."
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
          "reasoning": "Check 5 > 0 (True) -> enter loop."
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
          "reasoning": "Subtract 2 from n -> n becomes 3."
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
          "reasoning": "Add 1 to steps -> steps becomes 1."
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
          "reasoning": "Check 3 > 0 (True) -> continue loop."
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
          "reasoning": "Subtract 2 from n -> n becomes 1."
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
          "reasoning": "Add 1 to steps -> steps becomes 2."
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
          "reasoning": "Check 1 > 0 (True) -> continue loop."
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
          "reasoning": "Subtract 2 from n -> n becomes -1."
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
          "reasoning": "Add 1 to steps -> steps becomes 3."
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
          "reasoning": "Check -1 > 0 (False) -> loop terminates with n = -1 and steps = 3."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace the doubling loop below.",
      "codeBefore": "x = 2\nwhile x < 10:\n    x *= 2",
      "question": "What is the value of x right after the while loop stops?",
      "valueType": "number",
      "placeholder": "Your answer",
      "expected": 16,
      "hint": "Track x: 2 -> 4 -> 8 -> 16. At 8, 8 < 10 is still True, so it multiplies once more.",
      "explanation": "When x is 8, 8 < 10 is True, so x becomes 16. Then 16 < 10 is False and the loop exits."
    },
    "implement": {
      "prompt": "Complete the while loop so it subtracts 3 from coins until coins is no longer greater than 0.",
      "starterBefore": "coins = 10",
      "slots": [
        {
          "label": "while condition:",
          "placeholder": "while coins > 0:"
        },
        {
          "label": "Update coins:",
          "placeholder": "    coins -= 3"
        }
      ],
      "starterAfter": "# Expected final coins: -2",
      "acceptedPatterns": [
        [
          "^while\\s+coins\\s*>\\s*0\\s*:$",
          "^coins\\s*(-=\\s*3|=\\s*coins\\s*-\\s*3)$"
        ]
      ],
      "hint": "Check `coins > 0` in the while header and subtract 3 with `coins -= 3`.",
      "commonChecks": [
        {
          "pattern": "coins\\s*>=\\s*0",
          "feedback": "The task asks for 'greater than 0' (`>`), not `>=`."
        },
        {
          "pattern": "coins\\s*\\+=",
          "feedback": "Adding would increase coins forever. Subtract 3 with `coins -= 3`."
        }
      ],
      "solution": [
        "while coins > 0:",
        "    coins -= 3"
      ],
      "verifiedResult": "coins: 10 -> 7 -> 4 -> 1 -> -2"
    }
  },
  {
    "id": "loops-break-continue",
    "topicSlug": "loops",
    "topicName": "Python Loops",
    "number": 3,
    "title": "break and continue",
    "summary": "Exit a loop early with break or skip the rest of the current iteration with continue.",
    "learn": {
      "what": "break immediately exits the enclosing loop; continue skips remaining lines in the current pass and jumps to the next iteration.",
      "why": "They let you stop searching as soon as you find what you need, or skip unwanted values cleanly.",
      "how": "When Python hits break, the loop ends immediately. When it hits continue, the loop header runs again for the next item.",
      "when": "Use break to stop early on a match; use continue to bypass specific cases without nesting everything in else.",
      "mistake": "Confusing break (stops the whole loop) with continue (skips only the current iteration).",
      "miniCode": "for n in [1, 2, 3, 4]:\n    if n == 2: continue\n    if n == 4: break"
    },
    "example": {
      "title": "Skipping 2 with continue and stopping at 4 with break",
      "tracked": [
        "total",
        "n"
      ],
      "code": "total = 0\nfor n in [1, 2, 3, 4]:\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    total += n",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "total = 0",
          "before": {},
          "after": {
            "total": 0
          },
          "reasoning": "Initialize total = 0."
        },
        {
          "step": 2,
          "line": 2,
          "statement": "for n in [1, 2, 3, 4]:",
          "before": {
            "total": 0
          },
          "after": {
            "total": 0,
            "n": 1
          },
          "reasoning": "First item n = 1."
        },
        {
          "step": 3,
          "line": 3,
          "statement": "if n == 2:",
          "before": {
            "total": 0,
            "n": 1
          },
          "after": {
            "total": 0,
            "n": 1
          },
          "reasoning": "1 == 2 is False."
        },
        {
          "step": 4,
          "line": 5,
          "statement": "if n == 4:",
          "before": {
            "total": 0,
            "n": 1
          },
          "after": {
            "total": 0,
            "n": 1
          },
          "reasoning": "1 == 4 is False."
        },
        {
          "step": 5,
          "line": 7,
          "statement": "total += n",
          "before": {
            "total": 0,
            "n": 1
          },
          "after": {
            "total": 1,
            "n": 1
          },
          "reasoning": "Add 1 to total -> total becomes 1."
        },
        {
          "step": 6,
          "line": 2,
          "statement": "for n in [1, 2, 3, 4]:",
          "before": {
            "total": 1,
            "n": 1
          },
          "after": {
            "total": 1,
            "n": 2
          },
          "reasoning": "Next item n = 2."
        },
        {
          "step": 7,
          "line": 3,
          "statement": "if n == 2:",
          "before": {
            "total": 1,
            "n": 2
          },
          "after": {
            "total": 1,
            "n": 2
          },
          "reasoning": "2 == 2 is True."
        },
        {
          "step": 8,
          "line": 4,
          "statement": "continue",
          "before": {
            "total": 1,
            "n": 2
          },
          "after": {
            "total": 1,
            "n": 2
          },
          "reasoning": "continue skips the rest of this pass and jumps back to the loop header."
        },
        {
          "step": 9,
          "line": 2,
          "statement": "for n in [1, 2, 3, 4]:",
          "before": {
            "total": 1,
            "n": 2
          },
          "after": {
            "total": 1,
            "n": 3
          },
          "reasoning": "Next item n = 3."
        },
        {
          "step": 10,
          "line": 3,
          "statement": "if n == 2:",
          "before": {
            "total": 1,
            "n": 3
          },
          "after": {
            "total": 1,
            "n": 3
          },
          "reasoning": "3 == 2 is False."
        },
        {
          "step": 11,
          "line": 5,
          "statement": "if n == 4:",
          "before": {
            "total": 1,
            "n": 3
          },
          "after": {
            "total": 1,
            "n": 3
          },
          "reasoning": "3 == 4 is False."
        },
        {
          "step": 12,
          "line": 7,
          "statement": "total += n",
          "before": {
            "total": 1,
            "n": 3
          },
          "after": {
            "total": 4,
            "n": 3
          },
          "reasoning": "Add 3 to total -> total becomes 4."
        },
        {
          "step": 13,
          "line": 2,
          "statement": "for n in [1, 2, 3, 4]:",
          "before": {
            "total": 4,
            "n": 3
          },
          "after": {
            "total": 4,
            "n": 4
          },
          "reasoning": "Next item n = 4."
        },
        {
          "step": 14,
          "line": 3,
          "statement": "if n == 2:",
          "before": {
            "total": 4,
            "n": 4
          },
          "after": {
            "total": 4,
            "n": 4
          },
          "reasoning": "4 == 2 is False."
        },
        {
          "step": 15,
          "line": 5,
          "statement": "if n == 4:",
          "before": {
            "total": 4,
            "n": 4
          },
          "after": {
            "total": 4,
            "n": 4
          },
          "reasoning": "4 == 4 is True."
        },
        {
          "step": 16,
          "line": 6,
          "statement": "break",
          "before": {
            "total": 4,
            "n": 4
          },
          "after": {
            "total": 4,
            "n": 4
          },
          "reasoning": "break exits the loop immediately, leaving total = 4."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace how continue affects total.",
      "codeBefore": "total = 0\nfor i in range(1, 5):\n    if i % 2 == 0:\n        continue\n    total += i",
      "question": "What is total after the loop finishes?",
      "valueType": "number",
      "placeholder": "Your answer",
      "expected": 4,
      "hint": "Even numbers (2 and 4) hit continue and skip total += i. Only 1 and 3 are added.",
      "explanation": "1 and 3 are odd so they reach total += i (1 + 3 = 4). 2 and 4 are skipped by continue."
    },
    "implement": {
      "prompt": "Complete the loop to add numbers from nums into total, but stop the loop immediately if n is negative.",
      "starterBefore": "nums = [4, 2, -1, 5]\ntotal = 0\nfor n in nums:",
      "slots": [
        {
          "label": "Check negative:",
          "placeholder": "    if n < 0:"
        },
        {
          "label": "Stop loop:",
          "placeholder": "        break"
        },
        {
          "label": "Otherwise add:",
          "placeholder": "    total += n"
        }
      ],
      "starterAfter": "# Stops at first negative number",
      "acceptedPatterns": [
        [
          "^if\\s+n\\s*<\\s*0\\s*:$",
          "^break$",
          "^total\\s*(\\+=|=\\s*total\\s*\\+)\\s*n$"
        ]
      ],
      "hint": "Use `if n < 0:` followed by `break`, then `total += n` at the loop's indentation level.",
      "commonChecks": [
        {
          "pattern": "^continue$",
          "feedback": "`continue` only skips the negative number and keeps looping. Use `break` to stop the loop."
        }
      ],
      "solution": [
        "    if n < 0:",
        "        break",
        "    total += n"
      ],
      "verifiedResult": "For nums = [4, 2, -1, 5], total stops at 6."
    }
  },
  {
    "id": "loops-nested",
    "topicSlug": "loops",
    "topicName": "Python Loops",
    "number": 4,
    "title": "Nested Loops",
    "summary": "Understand how an inner loop runs completely for every single iteration of an outer loop.",
    "learn": {
      "what": "A nested loop is a loop placed inside the body of another loop.",
      "why": "Useful for working with grids, tables, pairs of items, or repeating a sub-sequence multiple times.",
      "how": "For each outer iteration, the inner loop starts fresh from its beginning and runs to completion.",
      "when": "Use nested loops when every item in one sequence needs to be paired with every item in another.",
      "mistake": "Thinking the outer and inner loops advance together (1-to-1) instead of multiplying (outer * inner passes).",
      "miniCode": "pairs = 0\nfor row in range(2):\n    for col in range(3):\n        pairs += 1"
    },
    "example": {
      "title": "Counting cells and diagonal matches in a 2x3 grid",
      "tracked": [
        "counter",
        "diag",
        "row",
        "col"
      ],
      "code": "counter = 0\ndiag = 0\nfor row in range(2):\n    for col in range(3):\n        counter += 1\n        if row == col:\n            diag += 1",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "counter = 0",
          "before": {},
          "after": {
            "counter": 0
          },
          "reasoning": "Initialize counter = 0."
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
          "reasoning": "Initialize diag = 0."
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
          "reasoning": "Outer loop starts: row = 0."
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
          "reasoning": "Inner loop starts for row 0: col = 0."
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
          "reasoning": "counter increments to 1."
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
          "reasoning": "row == col (0 == 0) is True."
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
          "reasoning": "diag increments to 1."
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
          "reasoning": "Inner loop continues: col = 1."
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
          "reasoning": "counter increments to 2."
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
          "reasoning": "row == col (0 == 1) is False."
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
          "reasoning": "Inner loop continues: col = 2."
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
          "reasoning": "counter increments to 3."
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
          "reasoning": "row == col (0 == 2) is False."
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
          "reasoning": "Inner loop finishes for row 0."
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
          "reasoning": "Outer loop advances: row = 1."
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
          "reasoning": "Inner loop restarts from 0 for row 1: col = 0."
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
          "reasoning": "counter increments to 4."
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
          "reasoning": "row == col (1 == 0) is False."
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
          "reasoning": "Inner loop continues: col = 1."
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
          "reasoning": "counter increments to 5."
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
          "reasoning": "row == col (1 == 1) is True."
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
          "reasoning": "diag increments to 2."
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
          "reasoning": "Inner loop continues: col = 2."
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
          "reasoning": "counter increments to 6."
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
          "reasoning": "row == col (1 == 2) is False."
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
          "reasoning": "Inner loop finishes for row 1."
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
          "reasoning": "Outer loop finishes with counter = 6 and diag = 2."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Predict how many times hits is incremented.",
      "codeBefore": "hits = 0\nfor a in range(3):\n    for b in range(2):\n        hits += 1",
      "question": "What is the final value of hits?",
      "valueType": "number",
      "placeholder": "Your answer",
      "expected": 6,
      "hint": "Outer runs 3 times; for each outer pass, inner runs 2 times (3 * 2).",
      "explanation": "3 outer iterations * 2 inner iterations = 6 total increments of hits."
    },
    "implement": {
      "prompt": "Write a nested loop that increments pairs by 1 for every combination of r in range(2) and c in range(4).",
      "starterBefore": "pairs = 0",
      "slots": [
        {
          "label": "Outer loop:",
          "placeholder": "for r in range(2):"
        },
        {
          "label": "Inner loop:",
          "placeholder": "    for c in range(4):"
        },
        {
          "label": "Increment:",
          "placeholder": "        pairs += 1"
        }
      ],
      "starterAfter": "# Expected final pairs: 8",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+range\\(\\s*2\\s*\\)\\s*:$",
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+range\\(\\s*4\\s*\\)\\s*:$",
          "^pairs\\s*(\\+=\\s*1|=\\s*pairs\\s*\\+\\s*1)$"
        ]
      ],
      "hint": "Put `for r in range(2):` on the outside and `for c in range(4):` indented inside it.",
      "commonChecks": [
        {
          "pattern": "range\\(\\s*1\\s*,\\s*2\\s*\\)",
          "feedback": "range(1, 2) only has 1 item. Use range(2) for 2 iterations."
        }
      ],
      "solution": [
        "for r in range(2):",
        "    for c in range(4):",
        "        pairs += 1"
      ],
      "verifiedResult": "pairs = 8 (2 outer * 4 inner)"
    }
  },
  {
    "id": "strings-indexing",
    "topicSlug": "strings",
    "topicName": "Python Strings",
    "number": 1,
    "title": "Strings, Positive & Negative Indexing",
    "summary": "Access individual characters using zero-based positive indices and negative indices from the end.",
    "learn": {
      "what": "A string is an ordered sequence of characters wrapped in quotes (\"hello\" or 'hello').",
      "why": "Indexing lets you inspect or extract a specific character by its position.",
      "how": "Positive indices start at 0 from the left. Negative indices start at -1 from the right (last character).",
      "when": "Use indexing whenever you need the first, last, or i-th character of a string.",
      "mistake": "Assuming the first character is at index 1 (it is 0) or that word[len(word)] is valid (the last index is len(word) - 1).",
      "miniCode": "word = \"trace\"\n# t=0/-5, r=1/-4, a=2/-3, c=3/-2, e=4/-1"
    },
    "example": {
      "title": "Combining positive and negative string indices",
      "tracked": [
        "word",
        "first",
        "last",
        "pair"
      ],
      "code": "word = \"code\"\nfirst = word[0]\nlast = word[-1]\npair = first + last",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "word = \"code\"",
          "before": {},
          "after": {
            "word": "code"
          },
          "reasoning": "Assign \"code\" to word (indices 0:'c', 1:'o', 2:'d', 3:'e')."
        },
        {
          "step": 2,
          "line": 2,
          "statement": "first = word[0]",
          "before": {
            "word": "code"
          },
          "after": {
            "word": "code",
            "first": "c"
          },
          "reasoning": "word[0] reads the first character, 'c'."
        },
        {
          "step": 3,
          "line": 3,
          "statement": "last = word[-1]",
          "before": {
            "word": "code",
            "first": "c"
          },
          "after": {
            "word": "code",
            "first": "c",
            "last": "e"
          },
          "reasoning": "word[-1] reads the last character, 'e'."
        },
        {
          "step": 4,
          "line": 4,
          "statement": "pair = first + last",
          "before": {
            "word": "code",
            "first": "c",
            "last": "e"
          },
          "after": {
            "word": "code",
            "first": "c",
            "last": "e",
            "pair": "ce"
          },
          "reasoning": "Concatenate 'c' + 'e' to produce \"ce\"."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Check negative indexing on \"python\".",
      "codeBefore": "lang = \"python\"\nch = lang[-2]",
      "question": "What character is stored in ch?",
      "valueType": "string",
      "placeholder": "Your answer",
      "expected": "o",
      "hint": "-1 is the last character ('n'), so -2 is one position before the end.",
      "explanation": "In \"python\", index -1 is 'n' and index -2 is 'o'."
    },
    "implement": {
      "prompt": "Extract the second character (index 1) and last character (index -1) of tag and join them into code.",
      "starterBefore": "tag = \"trace\"",
      "slots": [
        {
          "label": "code =",
          "placeholder": "code = tag[1] + tag[-1]"
        }
      ],
      "starterAfter": "# Expected code: \"re\"",
      "acceptedPatterns": [
        [
          "^code\\s*=\\s*tag\\[1\\]\\s*\\+\\s*tag\\[-1\\]$"
        ],
        [
          "^code\\s*=\\s*tag\\[1\\]\\s*\\+\\s*tag\\[4\\]$"
        ]
      ],
      "hint": "The second character is at index 1 (`tag[1]`) and the last is `tag[-1]`.",
      "commonChecks": [
        {
          "pattern": "tag\\[2\\]",
          "feedback": "Remember indexing starts at 0, so the second character is tag[1], not tag[2]."
        }
      ],
      "solution": [
        "code = tag[1] + tag[-1]"
      ],
      "verifiedResult": "code = \"re\" ('r' + 'e')"
    }
  },
  {
    "id": "strings-iteration",
    "topicSlug": "strings",
    "topicName": "Python Strings",
    "number": 2,
    "title": "Character Iteration & Concatenation",
    "summary": "Loop over every character in a string and understand how concatenation order shapes the result.",
    "learn": {
      "what": "You can loop directly over a string (`for ch in word:`) or by index (`for i in range(len(word)):`).",
      "why": "Iterating lets you inspect, count, or transform every character one by one.",
      "how": "Concatenation (`a + b`) joins strings left-to-right. `out + ch` keeps order; `ch + out` reverses it.",
      "when": "Use `for ch in word` when you only need characters; use `range(len(word))` when you also need the index.",
      "mistake": "Putting `ch + out` when you meant `out + ch`, which silently reverses the string.",
      "miniCode": "out = \"\"\nfor ch in \"ab\":\n    out = ch + out  # \"ba\""
    },
    "example": {
      "title": "Building a reversed string character by character",
      "tracked": [
        "word",
        "reversed_word",
        "ch"
      ],
      "code": "word = \"code\"\nreversed_word = \"\"\nfor ch in word:\n    reversed_word = ch + reversed_word",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "word = \"code\"",
          "before": {},
          "after": {
            "word": "code"
          },
          "reasoning": "Assign \"code\" to word."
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
          "reasoning": "Start reversed_word as an empty string \"\"."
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
          "reasoning": "First character ch = 'c'."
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
          "reasoning": "Prepend 'c' before \"\" -> \"c\"."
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
          "reasoning": "Next character ch = 'o'."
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
          "reasoning": "Prepend 'o' before \"c\" -> \"oc\"."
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
          "reasoning": "Next character ch = 'd'."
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
          "reasoning": "Prepend 'd' before \"oc\" -> \"doc\"."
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
          "reasoning": "Next character ch = 'e'."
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
          "reasoning": "Prepend 'e' before \"doc\" -> \"edoc\"."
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
          "reasoning": "Loop finishes with reversed_word = \"edoc\"."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace the vowel counter using range(len(text)).",
      "codeBefore": "text = \"ace\"\nvowels = 0\nfor i in range(len(text)):\n    if text[i] in \"aeiou\":\n        vowels += 1",
      "question": "What is the final value of vowels?",
      "valueType": "number",
      "placeholder": "Your answer",
      "expected": 2,
      "hint": "Check each character: 'a' (yes), 'c' (no), 'e' (yes).",
      "explanation": "'a' and 'e' are in \"aeiou\", so vowels is incremented twice to 2."
    },
    "implement": {
      "prompt": "Count how many times the letter 'a' appears in text.",
      "starterBefore": "text = \"banana\"\ncount = 0",
      "slots": [
        {
          "label": "Loop over text:",
          "placeholder": "for ch in text:"
        },
        {
          "label": "Check 'a':",
          "placeholder": "    if ch == \"a\":"
        },
        {
          "label": "Increment:",
          "placeholder": "        count += 1"
        }
      ],
      "starterAfter": "# Expected final count: 3",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+text\\s*:$",
          "^if\\s+[a-zA-Z_]\\w*\\s*==\\s*[\"']a[\"']\\s*:$",
          "^count\\s*(\\+=\\s*1|=\\s*count\\s*\\+\\s*1)$"
        ]
      ],
      "hint": "Loop with `for ch in text:`, check `if ch == 'a':`, and increment `count += 1`.",
      "commonChecks": [
        {
          "pattern": "ch\\s*=\\s*[\"']a[\"']",
          "feedback": "Use `==` for comparison, not `=` (assignment)."
        }
      ],
      "solution": [
        "for ch in text:",
        "    if ch == 'a':",
        "        count += 1"
      ],
      "verifiedResult": "count = 3 in \"banana\""
    }
  },
  {
    "id": "strings-reassignment",
    "topicSlug": "strings",
    "topicName": "Python Strings",
    "number": 3,
    "title": "String Reassignment & Operations",
    "summary": "Strings are immutable, so transforming text means building and reassigning a new string.",
    "learn": {
      "what": "Immutable means you cannot change a character in-place (s[0] = 'x' raises a TypeError).",
      "why": "Knowing strings are immutable explains why loops build a new string variable like `result = \"\"`.",
      "how": "`result += ch` creates a new combined string and reassigns the variable name `result` to it.",
      "when": "Use an accumulator string whenever you filter, mask, or replace characters in a loop.",
      "mistake": "Forgetting to initialize `result = \"\"` before the loop or trying `raw[i] = \"*\"`.",
      "miniCode": "result = \"\"\nfor ch in \"a1\":\n    result += \"*\" if ch.isdigit() else ch"
    },
    "example": {
      "title": "Masking digits through new string assignments",
      "tracked": [
        "raw",
        "result",
        "ch"
      ],
      "code": "raw = \"a1b2c\"\nresult = \"\"\nfor ch in raw:\n    if ch.isdigit():\n        result += \"*\"\n    else:\n        result += ch",
      "steps": [
        {
          "step": 1,
          "line": 1,
          "statement": "raw = \"a1b2c\"",
          "before": {},
          "after": {
            "raw": "a1b2c"
          },
          "reasoning": "Assign \"a1b2c\" to raw."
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
          "reasoning": "Start result as \"\"."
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
          "reasoning": "ch = 'a'."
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
          "reasoning": "'a'.isdigit() is False -> jump to else."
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
          "reasoning": "Reassign result to \"\" + 'a' = \"a\"."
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
          "reasoning": "ch = '1'."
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
          "reasoning": "'1'.isdigit() is True."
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
          "reasoning": "Reassign result to \"a\" + \"*\" = \"a*\"."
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
          "reasoning": "ch = 'b'."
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
          "reasoning": "'b'.isdigit() is False."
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
          "reasoning": "Reassign result to \"a*b\"."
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
          "reasoning": "ch = '2'."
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
          "reasoning": "'2'.isdigit() is True."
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
          "reasoning": "Reassign result to \"a*b*\"."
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
          "reasoning": "ch = 'c'."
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
          "reasoning": "'c'.isdigit() is False."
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
          "reasoning": "Reassign result to \"a*b*c\"."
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
          "reasoning": "Loop completes with result = \"a*b*c\"."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Predict the final value of out.",
      "codeBefore": "s = \"hi!\"\nout = \"\"\nfor ch in s:\n    if ch != \"!\":\n        out += ch.upper()",
      "question": "What string does out hold at the end?",
      "valueType": "string",
      "placeholder": "Your answer",
      "expected": "HI",
      "hint": "'h' -> 'H', 'i' -> 'I', and '!' is skipped because ch != '!' is False.",
      "explanation": "'h' and 'i' are uppercased and appended; '!' is skipped, leaving \"HI\"."
    },
    "implement": {
      "prompt": "Build a new string clean from text by keeping only characters that are NOT spaces (' ').",
      "starterBefore": "text = \"p y\"\nclean = \"\"",
      "slots": [
        {
          "label": "Loop:",
          "placeholder": "for ch in text:"
        },
        {
          "label": "Skip spaces:",
          "placeholder": "    if ch != \" \":"
        },
        {
          "label": "Reassign:",
          "placeholder": "        clean += ch"
        }
      ],
      "starterAfter": "# Expected clean: \"py\"",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+text\\s*:$",
          "^if\\s+[a-zA-Z_]\\w*\\s*!=\\s*[\"'] [\"']\\s*:$",
          "^clean\\s*(\\+=|=\\s*clean\\s*\\+)\\s*[a-zA-Z_]\\w*$"
        ]
      ],
      "hint": "Check `if ch != \" \":` and append with `clean += ch`.",
      "commonChecks": [
        {
          "pattern": "clean\\[",
          "feedback": "Strings are immutable, so you cannot assign by index. Use `clean += ch`."
        }
      ],
      "solution": [
        "for ch in text:",
        "    if ch != \" \":",
        "        clean += ch"
      ],
      "verifiedResult": "clean = \"py\""
    }
  },
  {
    "id": "lists-basics",
    "topicSlug": "lists",
    "topicName": "Python Lists",
    "number": 1,
    "title": "Creating Lists, Indexing & Mutability",
    "summary": "Store ordered collections in lists and update elements in-place because lists are mutable.",
    "learn": {
      "what": "A list is an ordered, changeable collection written with square brackets: `[2, 4, 6]`.",
      "why": "Lists let you group related values together and modify them without creating a brand-new collection.",
      "how": "Like strings, lists use zero-based indexing (`nums[0]`). Unlike strings, `nums[1] = 5` mutates the list in-place.",
      "when": "Use a list whenever you need to store multiple items and add, remove, or update them.",
      "mistake": "Confusing mutable lists (which change in-place) with immutable strings (which require reassignment).",
      "miniCode": "nums = [2, 4, 6]\nnums[1] = 5  # nums is now [2, 5, 6]"
    },
    "example": {
      "title": "Updating list elements in-place by index",
      "tracked": [
        "nums",
        "i"
      ],
      "code": "nums = [2, 4, 6]\nfor i in range(len(nums)):\n    nums[i] = nums[i] + i",
      "steps": [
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
          "reasoning": "Create list [2, 4, 6] in nums."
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
          "reasoning": "range(3) yields i = 0."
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
          "reasoning": "nums[0] becomes 2 + 0 = 2; nums is [2, 4, 6]."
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
          "reasoning": "range(3) yields i = 1."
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
          "reasoning": "nums[1] becomes 4 + 1 = 5; nums mutates to [2, 5, 6]."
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
          "reasoning": "range(3) yields i = 2."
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
          "reasoning": "nums[2] becomes 6 + 2 = 8; nums mutates to [2, 5, 8]."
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
          "reasoning": "Loop finishes with nums = [2, 5, 8]."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace the in-place list update.",
      "codeBefore": "vals = [10, 20, 30]\nvals[0] = vals[2] - 5",
      "question": "What is the list vals after line 2 executes?",
      "valueType": "list",
      "placeholder": "Your answer",
      "expected": [
        25,
        20,
        30
      ],
      "hint": "vals[2] is 30, so 30 - 5 = 25 is stored at index 0.",
      "explanation": "vals[2] is 30, so vals[0] becomes 25, mutating vals to [25, 20, 30]."
    },
    "implement": {
      "prompt": "Double every element in nums in-place using its index i.",
      "starterBefore": "nums = [3, 5, 7]",
      "slots": [
        {
          "label": "Index loop:",
          "placeholder": "for i in range(len(nums)):"
        },
        {
          "label": "Update slot:",
          "placeholder": "    nums[i] = nums[i] * 2"
        }
      ],
      "starterAfter": "# Expected nums: [6, 10, 14]",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+range\\(\\s*len\\(\\s*nums\\s*\\)\\s*\\)\\s*:$",
          "^nums\\[[a-zA-Z_]\\w*\\]\\s*(\\*=\\s*2|=\\s*nums\\[[a-zA-Z_]\\w*\\]\\s*\\*\\s*2)$"
        ]
      ],
      "hint": "Use `for i in range(len(nums)):` and `nums[i] = nums[i] * 2` (or `nums[i] *= 2`).",
      "commonChecks": [
        {
          "pattern": "for\\s+\\w+\\s+in\\s+nums",
          "feedback": "Looping `for x in nums` gives a copy of the value, not the list slot. Use `range(len(nums))` to update in-place."
        }
      ],
      "solution": [
        "for i in range(len(nums)):",
        "    nums[i] = nums[i] * 2"
      ],
      "verifiedResult": "nums becomes [6, 10, 14]"
    }
  },
  {
    "id": "lists-append",
    "topicSlug": "lists",
    "topicName": "Python Lists",
    "number": 2,
    "title": "Iterating Over Lists & append()",
    "summary": "Grow a list dynamically inside a loop using list.append(value).",
    "learn": {
      "what": "append(item) adds a single element to the end of an existing list, increasing its length by 1.",
      "why": "It lets you collect matching items or computed results when you don't know how many there will be.",
      "how": "Start with an empty list `[]`, loop over your input, and call `target.append(val)` whenever a condition holds.",
      "when": "Use append() when building a filtered or transformed list from another sequence.",
      "mistake": "Writing `passing = passing.append(s)`! append() mutates the list in-place and returns None.",
      "miniCode": "passing = []\npassing.append(12)  # passing is [12]"
    },
    "example": {
      "title": "Filtering scores >= 10 into a new list",
      "tracked": [
        "scores",
        "passing",
        "s"
      ],
      "code": "scores = [12, 5, 18, 7]\npassing = []\nfor s in scores:\n    if s >= 10:\n        passing.append(s)",
      "steps": [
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
          "reasoning": "Create scores = [12, 5, 18, 7]."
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
          "reasoning": "Initialize passing as an empty list []."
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
          "reasoning": "First score s = 12."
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
          "reasoning": "12 >= 10 is True."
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
          "reasoning": "Append 12 -> passing becomes [12]."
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
          "reasoning": "Next score s = 5."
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
          "reasoning": "5 >= 10 is False -> skip append."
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
          "reasoning": "Next score s = 18."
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
          "reasoning": "18 >= 10 is True."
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
          "reasoning": "Append 18 -> passing becomes [12, 18]."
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
          "reasoning": "Next score s = 7."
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
          "reasoning": "7 >= 10 is False -> skip append."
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
          "reasoning": "Loop finishes with passing = [12, 18]."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Predict the final list after the loop.",
      "codeBefore": "evens = []\nfor n in [1, 4, 3, 6]:\n    if n % 2 == 0:\n        evens.append(n)",
      "question": "What does evens contain after the loop?",
      "valueType": "list",
      "placeholder": "Your answer",
      "expected": [
        4,
        6
      ],
      "hint": "Only 4 and 6 have remainder 0 when divided by 2.",
      "explanation": "4 and 6 satisfy n % 2 == 0, so evens becomes [4, 6]."
    },
    "implement": {
      "prompt": "Append every positive number (> 0) from data into positives.",
      "starterBefore": "data = [-2, 5, 0, 9]\npositives = []",
      "slots": [
        {
          "label": "Loop:",
          "placeholder": "for x in data:"
        },
        {
          "label": "Condition:",
          "placeholder": "    if x > 0:"
        },
        {
          "label": "Append:",
          "placeholder": "        positives.append(x)"
        }
      ],
      "starterAfter": "# Expected positives: [5, 9]",
      "acceptedPatterns": [
        [
          "^for\\s+[a-zA-Z_]\\w*\\s+in\\s+data\\s*:$",
          "^if\\s+[a-zA-Z_]\\w*\\s*>\\s*0\\s*:$",
          "^positives\\.append\\([a-zA-Z_]\\w*\\)$"
        ]
      ],
      "hint": "Check `if x > 0:` (0 is not positive) and call `positives.append(x)`.",
      "commonChecks": [
        {
          "pattern": "positives\\s*=\\s*positives\\.append",
          "feedback": "Do not reassign `positives = positives.append(...)`; append() returns None!"
        }
      ],
      "solution": [
        "for x in data:",
        "    if x > 0:",
        "        positives.append(x)"
      ],
      "verifiedResult": "positives = [5, 9]"
    }
  },
  {
    "id": "lists-operations",
    "topicSlug": "lists",
    "topicName": "Python Lists",
    "number": 3,
    "title": "List Problem-Solving in Loops",
    "summary": "Combine accumulators, conditionals, and append() to track changing list state.",
    "learn": {
      "what": "Real list problems often track both a running variable (like total or count) and a growing list.",
      "why": "Tracking multiple variables together is essential for running totals, thresholds, and summaries.",
      "how": "Update the accumulator first, then check whether to append that updated value to the list.",
      "when": "Use this pattern when recording milestones, running sums, or filtered history.",
      "mistake": "Checking the condition BEFORE updating total, or forgetting that historical list snapshots grow over time.",
      "miniCode": "total = 0\nrunning = []\nfor p in [3, 5]:\n    total += p\n    if total > 5: running.append(total)"
    },
    "example": {
      "title": "Recording running totals once they exceed 5",
      "tracked": [
        "prices",
        "running",
        "total",
        "p"
      ],
      "code": "prices = [3, 5, 2, 4]\nrunning = []\ntotal = 0\nfor p in prices:\n    total += p\n    if total > 5:\n        running.append(total)",
      "steps": [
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
          "reasoning": "Create prices = [3, 5, 2, 4]."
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
          "reasoning": "Initialize running = []."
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
          "reasoning": "Initialize total = 0."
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
          "reasoning": "First price p = 3."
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
          "reasoning": "total becomes 0 + 3 = 3."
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
          "reasoning": "3 > 5 is False -> do not append."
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
          "reasoning": "Next price p = 5."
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
          "reasoning": "total becomes 3 + 5 = 8."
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
          "reasoning": "8 > 5 is True."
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
          "reasoning": "Append 8 -> running becomes [8]."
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
          "reasoning": "Next price p = 2."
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
          "reasoning": "total becomes 8 + 2 = 10."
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
          "reasoning": "10 > 5 is True."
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
          "reasoning": "Append 10 -> running becomes [8, 10]."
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
          "reasoning": "Next price p = 4."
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
          "reasoning": "total becomes 10 + 4 = 14."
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
          "reasoning": "14 > 5 is True."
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
          "reasoning": "Append 14 -> running becomes [8, 10, 14]."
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
          "reasoning": "Loop completes with running = [8, 10, 14]."
        }
      ]
    },
    "guided": {
      "type": "predict-value",
      "prompt": "Trace both total and out.",
      "codeBefore": "out = []\ntotal = 0\nfor n in [2, 3, 1]:\n    total += n\n    out.append(total)",
      "question": "What does out contain at the end?",
      "valueType": "list",
      "placeholder": "Your answer",
      "expected": [
        2,
        5,
        6
      ],
      "hint": "total goes 2 -> 5 -> 6, and each value is appended to out.",
      "explanation": "After each addition, total is appended: [2], then [2, 5], then [2, 5, 6]."
    },
    "implement": {
      "prompt": "Track a running sum total over nums and append total to log only when total is at least 10.",
      "starterBefore": "nums = [4, 6, 3]\nlog = []\ntotal = 0\nfor n in nums:",
      "slots": [
        {
          "label": "Update total:",
          "placeholder": "    total += n"
        },
        {
          "label": "Check threshold:",
          "placeholder": "    if total >= 10:"
        },
        {
          "label": "Record total:",
          "placeholder": "        log.append(total)"
        }
      ],
      "starterAfter": "# Expected log: [10, 13]",
      "acceptedPatterns": [
        [
          "^total\\s*(\\+=|=\\s*total\\s*\\+)\\s*n$",
          "^if\\s+total\\s*>=\\s*10\\s*:$",
          "^log\\.append\\(total\\)$"
        ]
      ],
      "hint": "First add `total += n`, then check `if total >= 10:`, then `log.append(total)`.",
      "commonChecks": [
        {
          "pattern": "total\\s*>\\s*10",
          "feedback": "'at least 10' includes 10 itself, so use `>= 10`."
        }
      ],
      "solution": [
        "    total += n",
        "    if total >= 10:",
        "        log.append(total)"
      ],
      "verifiedResult": "log = [10, 13]"
    }
  }
];

  // The variable whose final value is checked for each implementation.
  const resultNames = {
    'loops-for-range': 'total', 'loops-while': 'coins',
    'loops-break-continue': 'total', 'loops-nested': 'pairs',
    'strings-indexing': 'code', 'strings-iteration': 'count',
    'strings-reassignment': 'clean', 'lists-basics': 'nums',
    'lists-append': 'positives', 'lists-operations': 'log'
  };
  const extraInputs = {
    'loops-break-continue': [{nums: [2, -3, 8]}, {nums: []}],
    'strings-iteration': [{text: "apple"}, {text: ""}],
    'lists-append': [{data: [0, -1, 2]}, {data: []}],
    'lists-operations': [{nums: [10, 1, -2]}, {nums: []}]
  };
  LESSONS.forEach(function (lesson) {
    lesson.implement.resultNames = [resultNames[lesson.id]];
    lesson.implement.testInputs = extraInputs[lesson.id] || [];
  });

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.Curriculum = {
    TOPICS_META: TOPICS_META,
    LESSONS: LESSONS
  };
})(window);
