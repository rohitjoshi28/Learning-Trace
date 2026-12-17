/*
 * Python Trace — Expanded Python-to-DSA Curriculum Catalog (Tracks A–G)
 * Distinguishes active 6-stage interactive topics from upcoming pending topics.
 */

(function (global) {
  'use strict';

  const TRACKS = [
    {
      code: 'A',
      id: 'programming-foundations',
      title: 'Programming Foundations',
      level: 'Beginner',
      summary: 'Core computing ideas for learners who have never written code before.',
      topics: [
        { title: 'What is programming?', status: 'pending', notesSlug: 'programming-foundations' },
        { title: 'How computers execute programs', status: 'pending', notesSlug: 'programming-foundations' },
        { title: 'Algorithms and pseudocode', status: 'pending', notesSlug: 'programming-foundations' },
        { title: 'Variables and constants', status: 'pending', notesSlug: 'python-basics' },
        { title: 'Data types', status: 'pending', notesSlug: 'python-basics' },
        { title: 'Input and output', status: 'pending', notesSlug: 'python-basics' },
        { title: 'Operators', status: 'pending', notesSlug: 'python-basics' },
        { title: 'Type conversion', status: 'pending', notesSlug: 'python-basics' },
        { title: 'Basic problem-solving', status: 'pending', notesSlug: 'problem-solving' }
      ]
    },
    {
      code: 'B',
      id: 'python-fundamentals',
      title: 'Python Fundamentals',
      level: 'Beginner',
      summary: 'Core Python control flow and built-in collections with interactive 6-stage tracing.',
      topics: [
        { title: 'Conditions (if / elif / else)', status: 'pending', notesSlug: 'control-flow' },
        { title: 'For loops & range()', status: 'available', route: 'loops', lessonId: 'loops-for-range', notesSlug: 'control-flow' },
        { title: 'While loops & termination', status: 'available', route: 'loops', lessonId: 'loops-while', notesSlug: 'control-flow' },
        { title: 'Break and continue', status: 'available', route: 'loops', lessonId: 'loops-break-continue', notesSlug: 'control-flow' },
        { title: 'Nested loops', status: 'available', route: 'loops', lessonId: 'loops-nested', notesSlug: 'control-flow' },
        { title: 'Strings & indexing', status: 'available', route: 'strings', lessonId: 'strings-indexing', notesSlug: 'strings-collections' },
        { title: 'String iteration & reassignment', status: 'available', route: 'strings', lessonId: 'strings-iteration', notesSlug: 'strings-collections' },
        { title: 'Lists & mutability', status: 'available', route: 'lists', lessonId: 'lists-basics', notesSlug: 'strings-collections' },
        { title: 'List operations & append()', status: 'available', route: 'lists', lessonId: 'lists-append', notesSlug: 'strings-collections' },
        { title: 'Tuples', status: 'pending', notesSlug: 'strings-collections' },
        { title: 'Sets', status: 'pending', notesSlug: 'strings-collections' },
        { title: 'Dictionaries', status: 'pending', notesSlug: 'strings-collections' }
      ]
    },
    {
      code: 'C',
      id: 'python-programming',
      title: 'Python Programming',
      level: 'Intermediate',
      summary: 'Modular code, recursion, files, error handling, and object-oriented Python.',
      topics: [
        { title: 'Functions', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Parameters and arguments', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Return values', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Scope', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Recursion', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Modules and packages', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Exception handling', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'File handling', status: 'pending', notesSlug: 'functions-recursion' },
        { title: 'Object-oriented programming', status: 'pending', notesSlug: 'oop' },
        { title: 'Classes and objects', status: 'pending', notesSlug: 'oop' },
        { title: 'Inheritance and polymorphism', status: 'pending', notesSlug: 'oop' }
      ]
    },
    {
      code: 'D',
      id: 'problem-solving',
      title: 'Problem-Solving',
      level: 'Intermediate',
      summary: 'Systematic dry-running, debugging, and translating logic into Python code.',
      topics: [
        { title: 'Logical thinking', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Dry running', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Pattern recognition', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Debugging', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Breaking problems into smaller steps', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Converting an approach into code', status: 'pending', notesSlug: 'problem-solving' },
        { title: 'Basic mathematical & logical problems', status: 'pending', notesSlug: 'problem-solving' }
      ]
    },
    {
      code: 'E',
      id: 'data-structures',
      title: 'Data Structures',
      level: 'Intermediate → Advanced',
      summary: 'Linear and non-linear structures for organizing and querying data efficiently.',
      topics: [
        { title: 'Arrays', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Strings (DSA)', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Linked lists', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Stacks', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Queues', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Hash tables', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Trees', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Binary search trees', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Heaps', status: 'pending', notesSlug: 'data-structures' },
        { title: 'Graphs', status: 'pending', notesSlug: 'data-structures' }
      ]
    },
    {
      code: 'F',
      id: 'algorithms',
      title: 'Algorithms',
      level: 'Intermediate → Advanced',
      summary: 'Searching, sorting, and core algorithmic paradigms.',
      topics: [
        { title: 'Linear search', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Binary search', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Sorting algorithms', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Recursion (Algorithms)', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Backtracking', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Two pointers', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Sliding window', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Greedy algorithms', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Divide and conquer', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Dynamic programming', status: 'pending', notesSlug: 'algorithms' },
        { title: 'Graph traversal', status: 'pending', notesSlug: 'algorithms' }
      ]
    },
    {
      code: 'G',
      id: 'dsa-foundations-practice',
      title: 'DSA Foundations and Practice',
      level: 'Advanced',
      summary: 'Complexity analysis, pattern synthesis, and mixed problem sets.',
      topics: [
        { title: 'Time complexity', status: 'pending', notesSlug: 'dsa' },
        { title: 'Space complexity', status: 'pending', notesSlug: 'dsa' },
        { title: 'Big O notation', status: 'pending', notesSlug: 'dsa' },
        { title: 'Common problem-solving patterns', status: 'pending', notesSlug: 'dsa' },
        { title: 'Easy, medium and hard problems', status: 'pending', notesSlug: 'dsa' },
        { title: 'Mixed practice', status: 'pending', notesSlug: 'dsa' }
      ]
    }
  ];

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.CurriculumCatalog = {
    TRACKS: TRACKS
  };
})(window);
