/* Beginner context for the existing lessons. */
(function (global) {
  'use strict';
  const common = 'A variable is a name that refers to a value. = assigns a value and == compares two values. Indented lines belong to the block above them. A colon at the end of a loop or if statement starts a block.';
  const guides = {
    'loops-for-range': ['A loop repeats a block. A sequence is an ordered collection of values.', 'In for n in range(1, 4):, n receives each value in turn. range stops before 4.'],
    'loops-while': ['A condition is an expression that is True or False. A comparison such as n > 0 produces a condition.', 'while n > 0: checks before each pass. Update n inside the indented block to approach the stopping point.'],
    'loops-break-continue': ['A remainder is what is left after division. The % operator gives the remainder, so n % 2 == 0 tests for an even number.', 'Put break or continue inside an if block. break leaves the loop; continue returns to its next pass.'],
    'loops-nested': ['A loop body can contain another loop. Each time the outer loop runs, the inner loop starts again.', 'Indent the inner for under the outer for, then indent its body one level further.'],
    'strings-indexing': ['A string is text in single or double quotes. In text = "Python", text is the name, = assigns, and "Python" is the string.', 'text[0] reads the first character. text[-1] reads the last. Indexing reads a character; text[start:stop] extracts a slice and excludes stop.'],
    'strings-iteration': ['A character is one piece of text. A string can be visited one character at a time using a for loop.', 'for ch in text: gives ch each character. result += ch joins it to the end of result.'],
    'strings-reassignment': ['Strings are immutable, meaning a character cannot be changed in place. A new string can be assigned to the same name.', 'text = text + "!" creates a new string. To transform many characters, start with an empty result and build it in a loop.'],
    'lists-basics': ['A list holds values in order. In nums = [2, 4], square brackets create the list and commas separate its items.', 'nums[0] reads the first item. nums[0] = 8 replaces it in the same list.'],
    'lists-append': ['An empty list [] can collect values. An if condition runs its indented block only when the condition is true.', 'items.append(x) adds x to the end. The dot calls an operation on the list; append changes it and returns None.'],
    'lists-operations': ['A running total is a variable updated on each pass. A list can store snapshots of that total.', 'total += n means total = total + n. Update it before using if and append when the new total should be recorded.']
  };
  global.PythonTrace = global.PythonTrace || {};
  const implementationHints = {
    'loops-for-range': 'List the values produced by range and consider when the total changes.',
    'loops-while': 'Check coins before each pass. Make sure the update moves it toward the stopping condition.',
    'loops-break-continue': 'Check whether a number is negative before adding it to the total.',
    'loops-nested': 'The inner body runs once for each pair of outer and inner values. Check the indentation.',
    'strings-indexing': 'Find the second character using a positive index and the last using a negative index.',
    'strings-iteration': 'Visit each character and increment the count only when it matches the requested letter.',
    'strings-reassignment': 'Build a new string. Decide whether to keep each character before adding it.',
    'lists-basics': 'Use each index to read and replace the value at that position.',
    'lists-append': 'Zero is not positive. Add a value only when it passes the condition.',
    'lists-operations': 'Update the total before checking the threshold and recording it.'
  };
  const implementationExamples = {
    'loops-for-range': 'For example, adding 1 through 3 leaves total equal to 6.',
    'loops-while': 'For example, starting at 5 and subtracting 3 while positive leaves -1.',
    'loops-break-continue': 'For example, stopping at the first negative in [3, -1, 7] leaves total equal to 3.',
    'loops-nested': 'For example, 2 outer passes with 3 inner passes produce 6 pairs.',
    'strings-indexing': 'For example, the second and last characters of "blue" join to make "le".',
    'strings-iteration': 'For example, counting the letter a in "pear" gives 1.',
    'strings-reassignment': 'For example, removing spaces from "a b" produces "ab".',
    'lists-basics': 'For example, doubling the values in [2, 4] changes the list to [4, 8].',
    'lists-append': 'For example, collecting positive values from [0, 2, -1] produces [2].',
    'lists-operations': 'For example, running totals for [3, 7, 2] reach 10 and 12 after the threshold of 10.'
  };
  global.PythonTrace.BeginnerGuides = { common: common, lessons: guides, implementationExamples: implementationExamples, implementationHints: implementationHints };
})(window);
