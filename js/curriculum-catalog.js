/*
 * Python Trace — Learn catalog
 * Exactly three interactive topics: Loops, Strings, and Lists.
 */

(function (global) {
  'use strict';

  const TOPICS = [
    {
      slug: 'loops',
      title: 'Python Loops',
      lessonCount: 4,
      summary: 'for loops and range(), while loops and termination, break and continue, and nested loops.',
      route: 'loops'
    },
    {
      slug: 'strings',
      title: 'Python Strings',
      lessonCount: 3,
      summary: 'Indexing, character iteration, concatenation, and reassignment.',
      route: 'strings'
    },
    {
      slug: 'lists',
      title: 'Python Lists',
      lessonCount: 3,
      summary: 'Creating lists, indexing, in-place updates, append(), and loops over lists.',
      route: 'lists'
    }
  ];

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.CurriculumCatalog = {
    TOPICS: TOPICS
  };
})(window);
