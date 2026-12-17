/*
 * Python Trace — Structured Topic-Wise Notes Data
 * Organized by curriculum categories (publicly accessible, no login).
 */

(function (global) {
  'use strict';

  const CATEGORIES = [
    { slug: 'programming-foundations', name: 'Programming Foundations', status: 'foundational' },
    { slug: 'python-basics', name: 'Python Basics', status: 'foundational' },
    { slug: 'control-flow', name: 'Control Flow', status: 'active' },
    { slug: 'strings-collections', name: 'Strings & Collections', status: 'active' },
    { slug: 'functions-recursion', name: 'Functions & Recursion', status: 'pending' },
    { slug: 'oop', name: 'Object-Oriented Programming', status: 'pending' },
    { slug: 'problem-solving', name: 'Problem-Solving', status: 'foundational' },
    { slug: 'data-structures', name: 'Data Structures', status: 'pending' },
    { slug: 'algorithms', name: 'Algorithms', status: 'pending' },
    { slug: 'dsa', name: 'DSA', status: 'pending' }
  ];

  const NOTES = [
    {
      id: 'note-program-execution',
      categorySlug: 'programming-foundations',
      title: 'How Python Executes a Program',
      summary: 'Programs run line by line from top to bottom unless control flow redirects execution.',
      status: 'available',
      code: 'x = 4\ny = x + 3\nprint(y)',
      points: [
        'Each statement executes in order, updating variables in memory.',
        'The right-hand side of `=` is evaluated first, then stored in the variable on the left.'
      ],
      mistakes: [
        'Assuming `x = y` links two variables permanently; it only copies the current value reference.'
      ]
    },
    {
      id: 'note-variables-types',
      categorySlug: 'python-basics',
      title: 'Variables, Data Types & Type Conversion',
      summary: 'Store numbers, text, booleans, and collections, and convert explicitly when needed.',
      status: 'available',
      code: 'age = int("18")\nratio = float(3) / 2\nlabel = "Age: " + str(age)',
      points: [
        'Common core types: `int`, `float`, `str`, `bool`, and `list`.',
        'Use `int()`, `float()`, and `str()` to convert between types safely.'
      ],
      mistakes: [
        'Trying to concatenate a `str` and an `int` with `+` without converting with `str()`.'
      ]
    },
    {
      id: 'note-for-range',
      categorySlug: 'control-flow',
      title: 'For Loops & range()',
      summary: 'Repeat a block a known number of times; range(start, stop, step) always excludes stop.',
      status: 'available',
      lessonRoute: 'lesson/loops/loops-for-range',
      code: 'total = 0\nfor i in range(1, 5):\n    total += i\n# total is 1 + 2 + 3 + 4 = 10',
      points: [
        '`range(5)` produces `0, 1, 2, 3, 4` (starts at `0`, stops before `5`).',
        '`range(start, stop, step)` stops before reaching `stop`.'
      ],
      mistakes: [
        'Assuming `range(1, 5)` includes `5` — it stops at `4`.'
      ]
    },
    {
      id: 'note-while-loops',
      categorySlug: 'control-flow',
      title: 'While Loops & Termination',
      summary: 'Repeat while a condition stays True, ensuring the loop variable moves toward False.',
      status: 'available',
      lessonRoute: 'lesson/loops/loops-while',
      code: 'n = 5\nwhile n > 0:\n    n -= 2\n# Loop exits when n becomes -1',
      points: [
        'The condition is checked before every iteration.',
        'The loop variable often finishes one step past the boundary (e.g., `-1` for `n > 0`).'
      ],
      mistakes: [
        'Forgetting to update the loop variable inside `while`, causing an infinite loop.'
      ]
    },
    {
      id: 'note-break-continue',
      categorySlug: 'control-flow',
      title: 'break, continue & Nested Loops',
      summary: 'Exit early with break, skip one iteration with continue, or pair outer and inner loops.',
      status: 'available',
      lessonRoute: 'lesson/loops/loops-break-continue',
      code: 'for n in [1, 2, 3, 4]:\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n)',
      points: [
        '`continue` jumps immediately to the next loop header check.',
        '`break` exits the innermost enclosing loop immediately.'
      ],
      mistakes: [
        'Confusing `continue` (skip one turn) with `break` (stop the loop completely).'
      ]
    },
    {
      id: 'note-strings',
      categorySlug: 'strings-collections',
      title: 'Strings: Indexing, Iteration & Immutability',
      summary: 'Access characters by positive/negative index and rebuild strings via reassignment.',
      status: 'available',
      lessonRoute: 'lesson/strings/strings-indexing',
      code: 'word = "code"\nfirst = word[0]   # "c"\nlast = word[-1]   # "e"\nword = word + "!" # Reassignment',
      points: [
        'Positive indices start at `0`; negative indices count from `-1` at the end.',
        'Strings are immutable — you cannot do `word[0] = "C"`, you must reassign `word`.'
      ],
      mistakes: [
        'Using `word[len(word)]` which raises `IndexError`; the last valid index is `len(word) - 1`.'
      ]
    },
    {
      id: 'note-lists',
      categorySlug: 'strings-collections',
      title: 'Lists: Mutability, Indexing & append()',
      summary: 'Ordered, mutable collections that can be updated in-place or grown dynamically.',
      status: 'available',
      lessonRoute: 'lesson/lists/lists-basics',
      code: 'nums = [2, 4, 6]\nnums[1] = 10\nnums.append(8)\n# nums is now [2, 10, 6, 8]',
      points: [
        'Lists are mutable: `nums[i] = value` changes the list in-place.',
        '`nums.append(x)` adds one element to the end of the list.'
      ],
      mistakes: [
        'Writing `nums = nums.append(x)` — `append()` returns `None`, overwriting the list!'
      ]
    },
    {
      id: 'note-dry-running',
      categorySlug: 'problem-solving',
      title: 'Dry Running & Tracing Variables',
      summary: 'Trace every line on paper or in a table before running code to catch logic bugs early.',
      status: 'available',
      code: 'total = 0\nfor x in [3, 5, 2]:\n    total += x',
      points: [
        'Write a column for each variable and record its value after each line executes.',
        'Check boundary iterations (first step, last step, and empty inputs).'
      ],
      mistakes: [
        'Skipping intermediate iterations in your head and missing an off-by-one condition.'
      ]
    },
    {
      id: 'note-functions-pending',
      categorySlug: 'functions-recursion',
      title: 'Functions, Scope & Recursion (Upcoming)',
      summary: 'Full interactive lessons and detailed notes for Track C are scheduled for upcoming expansion.',
      status: 'pending',
      code: 'def square(n):\n    return n * n',
      points: [
        'Topic structure is prepared in the Curriculum Explorer.',
        'Interactive 6-stage lessons will be added in a future update.'
      ],
      mistakes: [
        'Confusing `print()` (displays output) with `return` (sends a value back to the caller).'
      ]
    },
    {
      id: 'note-oop-pending',
      categorySlug: 'oop',
      title: 'Classes, Objects & Inheritance (Upcoming)',
      summary: 'Structured curriculum placeholder for Object-Oriented Programming.',
      status: 'pending',
      code: 'class Counter:\n    def __init__(self):\n        self.value = 0',
      points: [
        'Scheduled under Track C: Python Programming.'
      ],
      mistakes: []
    },
    {
      id: 'note-ds-pending',
      categorySlug: 'data-structures',
      title: 'Core Data Structures (Upcoming)',
      summary: 'Arrays, Linked Lists, Stacks, Queues, Hash Tables, Trees, Heaps, and Graphs.',
      status: 'pending',
      code: 'stack = []\nstack.append(10)\ntop = stack.pop()',
      points: [
        'Scheduled under Track E: Data Structures.'
      ],
      mistakes: []
    },
    {
      id: 'note-algo-pending',
      categorySlug: 'algorithms',
      title: 'Searching, Sorting & Algorithmic Patterns (Upcoming)',
      summary: 'Linear/Binary Search, Sorting, Two Pointers, Sliding Window, DP, and Graph Traversal.',
      status: 'pending',
      code: 'left, right = 0, len(arr) - 1',
      points: [
        'Scheduled under Track F: Algorithms.'
      ],
      mistakes: []
    },
    {
      id: 'note-dsa-pending',
      categorySlug: 'dsa',
      title: 'Complexity Analysis & Big O (Upcoming)',
      summary: 'Time complexity, space complexity, and mixed DSA problem-solving.',
      status: 'pending',
      code: '# O(n) single pass vs O(n^2) nested pairs',
      points: [
        'Scheduled under Track G: DSA Foundations and Practice.'
      ],
      mistakes: []
    }
  ];

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.NotesData = {
    CATEGORIES: CATEGORIES,
    NOTES: NOTES
  };
})(window);
