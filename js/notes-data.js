/*
 * Python Trace — Notes for the three available topics.
 */

(function (global) {
  'use strict';

  const CATEGORIES = [
    { slug: 'loops', name: 'Loops', status: 'active' },
    { slug: 'strings', name: 'Strings', status: 'active' },
    { slug: 'lists', name: 'Lists', status: 'active' }
  ];

  const NOTES = [
    {
      id: 'note-loops',
      categorySlug: 'loops',
      title: 'Loops',
      summary: 'A loop repeats a block of code. for is used when the sequence is known. while is used when repetition depends on a condition.',
      concept: 'Each pass is an iteration. The loop header decides whether the body runs. After the body, Python returns to the header. range(start, stop, step) begins at start, adds step, and stops before stop. A while loop checks its condition before every pass, so the body must change something that can make that condition false. break leaves the innermost loop immediately. continue skips the rest of that pass and goes back to the header. In a nested loop, the inner loop runs through all of its values once for each outer value.',
      syntax: 'for name in sequence:\n    statement\n\nfor i in range(start, stop, step):\n    statement\n\nwhile condition:\n    statement',
      code: 'total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)',
      output: '10',
      rules: [
        'range(1, 5) produces 1, 2, 3, 4. The stop value is excluded.',
        'range(5) starts at 0 and produces 0, 1, 2, 3, 4.',
        'A while condition is tested before the body, including the first time.',
        'break and continue affect only the innermost loop that contains them.',
        'Nested loops multiply work: 2 outer passes with 4 inner passes run the inner body 8 times.'
      ],
      points: [
        'Use for when you are walking a known sequence or a range.',
        'Use while when you know the stopping rule but not the number of passes.',
        'The loop variable keeps the value from the last successful assignment after the loop ends.',
        'A while loop that never updates its condition variable does not finish.'
      ],
      mistakes: [
        'Treating range(1, 5) as if it includes 5.',
        'Reading the while variable as the last value that still passed the test, instead of the value after the update that made the test false.',
        'Swapping break (leave the loop) and continue (skip to the next pass).',
        'Expecting an outer loop and an inner loop to advance together one step at a time.'
      ],
      lessonLinks: [
        { href: 'lesson/loops/loops-for-range', label: 'for loops and range()' },
        { href: 'lesson/loops/loops-while', label: 'while loops' },
        { href: 'lesson/loops/loops-break-continue', label: 'break and continue' },
        { href: 'lesson/loops/loops-nested', label: 'Nested loops' }
      ]
    },
    {
      id: 'note-strings',
      categorySlug: 'strings',
      title: 'Strings',
      summary: 'A string is an ordered sequence of characters. You can read characters by index, but you cannot change a character in place.',
      concept: 'A string is text enclosed in single or double quotation marks. Assign it to a name with =. For example, text = "Python" gives the name text a string value. Indexes start at 0. The last character is also index -1, the one before that is -2, and so on. len(text) is the number of characters, so the last valid positive index is len(text) - 1. A for loop over a string yields one character at a time. Because strings are immutable, text[0] = "A" is an error. To "change" a string, build a new one and assign it back, usually with + or +=.',
      syntax: 'text = "Python"\n# text is the name, = assigns, and "Python" is the string.\n# Single quotes work too.\nother = \'Python\'',
      code: 'word = "code"\nfirst = word[0]\nlast = word[-1]\nword = word + "!"\nprint(first, last, word)',
      output: 'c e code!',
      rules: [
        'The first character is index 0, not 1.',
        'word[-1] is the last character. word[len(word)] raises IndexError.',
        'Characters you read are strings of length 1, not numbers.',
        'out + ch adds ch at the end. ch + out adds ch at the front and reverses the growing string.',
        'Comparison uses ==. A single = assigns.'
      ],
      points: [
        'Use indexing when you need a character at a known position.',
        'Use a for loop when you need to look at every character.',
        'Keep an empty result string before a loop that builds a new string.',
        'Spaces are characters. Skipping them requires a condition, not a different index rule.'
      ],
      mistakes: [
        'Using word[1] when you wanted the first character.',
        'Trying to assign to word[i].',
        'Writing ch + out when the goal is to append, which silently reverses the result.',
        'Forgetting that range(len(text)) gives indexes, while for ch in text gives characters.'
      ],
      lessonLinks: [
        { href: 'lesson/strings/strings-indexing', label: 'Indexing' },
        { href: 'lesson/strings/strings-iteration', label: 'Iteration' },
        { href: 'lesson/strings/strings-reassignment', label: 'Reassignment' }
      ]
    },
    {
      id: 'note-lists',
      categorySlug: 'lists',
      title: 'Lists',
      summary: 'A list stores values in order and lets you replace, grow, or read those values.',
      concept: 'Square brackets create a list. nums[i] reads or replaces the value at index i. Unlike a string, this replacement changes the same list. append(x) adds one value at the end and returns None. Looping for x in nums gives each value, which is not a way to write back into that slot. To update by position, loop with for i in range(len(nums)) and assign nums[i]. A list used as a log grows only when you append the current value, so the order of "update, then test, then append" changes the stored history.',
      syntax: 'nums = [3, 5, 7]\nnums[1] = 10\nnums.append(8)\n\nfor i in range(len(nums)):\n    nums[i] = nums[i] * 2',
      code: 'nums = [2, 4, 6]\nnums[1] = 10\nnums.append(8)\nprint(nums)',
      output: '[2, 10, 6, 8]',
      rules: [
        'List indexes follow the same rules as strings: 0 is first and -1 is last.',
        'nums[i] = value changes the list. It does not create a new list.',
        'append returns None. nums = nums.append(x) replaces the list with None.',
        '0 is not greater than 0. A "positive" filter using > 0 leaves 0 out.',
        '>= 10 includes 10. > 10 does not.'
      ],
      points: [
        'Use a list when the number of values can change or when you need to update a position.',
        'Read a value with nums[i]. Replace it with nums[i] = expression.',
        'append is for adding a new last element, not for replacing an existing one.',
        'If you need both a running total and a history, update the total before you decide whether to append it.'
      ],
      mistakes: [
        'Looping for x in nums and expecting x = x * 2 to change the list.',
        'Saving the result of append, which is None.',
        'Updating a list copy in your head but forgetting earlier elements stay as they were.',
        'Appending before the running total has been updated, so the log stores the previous total.'
      ],
      lessonLinks: [
        { href: 'lesson/lists/lists-basics', label: 'Indexing and mutability' },
        { href: 'lesson/lists/lists-append', label: 'append()' },
        { href: 'lesson/lists/lists-operations', label: 'Lists and loops' }
      ]
    }
  ];

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.NotesData = {
    CATEGORIES: CATEGORIES,
    NOTES: NOTES
  };
})(window);
