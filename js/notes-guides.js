/* Teaching examples for the three existing topics. */
(function (global) {
  'use strict';
  const guides = {
    loops: {
      fundamentals: 'A loop repeats a block. Use for to visit items in a sequence and while to repeat while a condition is true.',
      syntax: 'for item in sequence: assigns each item in turn. Indent the body. A while condition is checked before every pass.',
      principle: 'Python runs the body, then returns to the loop header. A false condition or exhausted sequence ends the loop.',
      examples: [
        {title: 'Count a range', use: 'Count the number of slots used in a schedule.', code: 'count = 0\nfor slot in range(2, 8, 2):\n    count += 1\n    print(slot, count)', output: '2 1\n4 2\n6 3', steps: ['range produces 2, 4 and 6. The stop value 8 is excluded.', 'Each pass increments count before printing it.']},
        {title: 'Stop with a condition', use: 'Reduce a balance until it is no longer positive.', code: 'balance = 5\nwhile balance > 0:\n    balance -= 2\n    print(balance)', output: '3\n1\n-1', steps: ['The first check is true and balance changes from 5 to 3.', 'After the last subtraction balance is -1. The next check is false.']},
        {title: 'Skip and stop', use: 'Process readings until a negative value signals the end.', code: 'for reading in [3, 0, 7, -1, 9]:\n    if reading < 0:\n        break\n    if reading == 0:\n        continue\n    print(reading)', output: '3\n7', steps: ['Zero skips the print statement.', 'The negative reading stops the loop before 9 is visited.']},
        {title: 'Visit pairs', use: 'Label seats by row and column.', code: 'for row in range(2):\n    for seat in range(2):\n        print(row, seat)', output: '0 0\n0 1\n1 0\n1 1', steps: ['The inner loop starts at zero for each row.', 'An empty range would skip its body entirely.']}
      ],
      variations: 'A negative range step counts backward when the start is greater than the stop. break exits the nearest loop; continue skips the rest of its current pass.',
      edge: 'range(0) is empty. A while condition can be false on the first check. Make sure a while loop can change its condition.',
      revision: ['The stop value of range is excluded.', 'Indentation defines the body.', 'Nested loops restart the inner sequence for each outer pass.']
    },
    strings: {
      basics: [
        {title: '1. String creation', use: 'Quotes mark the beginning and end of text. text is the variable name, and = assigns the string to it. Single quotes work too.', code: 'text = "Python"\nprint(text)', output: 'Python', steps: ['Python stores the six characters under the name text.']},
        {title: '2. String indexing', use: 'text[index] reads one character. Positive indexes start at 0 on the left. Negative indexes start at -1 on the right.', code: 'text = "Python"\nprint(text[0])\nprint(text[-1])', output: 'P\nn', steps: ['Index 0 selects P.', 'Index -1 selects n.']},
        {title: '3. String slicing', use: 'text[start:stop] extracts a substring. The stop index is excluded.', code: 'text = "Python"\nprint(text[0:3])', output: 'Pyt', steps: ['The slice takes indexes 0, 1 and 2, stopping before index 3.']}
      ],
      fundamentals: 'A string is an ordered sequence of characters enclosed in quotes. Strings are immutable, so changing text creates a new string.',
      syntax: 'Create a string by putting text in single or double quotes and assigning it to a name. The examples below then show indexing and slicing separately.',
      principle: 'A for loop over text yields one character at a time. Concatenation joins strings in the order written.',
      examples: [
        {title: 'Read and slice', use: 'Extract a prefix from a product code.', code: 'label = "AB204"\nprint(label[0], label[-1])\nprint(label[:2])', output: 'A 4\nAB', steps: ['Index 0 selects A and index -1 selects 4.', 'The slice ends before index 2.']},
        {title: 'Count characters', use: 'Count a letter in a word.', code: 'word = "letter"\ncount = 0\nfor ch in word:\n    if ch == "t":\n        count += 1\nprint(count)', output: '2', steps: ['Only the two t characters increment count.', 'The final print runs after the loop.']},
        {title: 'Reverse by building', use: 'Read a short label in reverse order.', code: 'result = ""\nfor ch in "cat":\n    result = ch + result\n    \nprint(result)', output: 'tac', steps: ['The result changes from empty to c, then ac, then tac.', 'Putting ch first reverses the order.']},
        {title: 'Transform selectively', use: 'Normalize a label while removing spaces.', code: 'clean = ""\nfor ch in "a b":\n    if ch != " ":\n        clean += ch.upper()\nprint(clean)', output: 'AB', steps: ['The space fails the condition.', 'Uppercase characters are appended to a new string.']}
      ],
      variations: 'Use len(text) for length. A slice with a negative step can reverse a string. Compare strings with == to test exact equality.',
      edge: 'An empty string has length zero. Indexing it raises IndexError, while slicing it returns an empty string.',
      revision: ['Indexes start at zero.', 'Strings cannot be changed by index.', 'Concatenation order matters.']
    },
    lists: {
      fundamentals: 'A list is an ordered, mutable collection. Create one with square brackets. Unlike a string, a list can be changed in place.',
      syntax: 'items[i] reads an element. items[i] = value replaces it. items.append(value) adds one element at the end.',
      principle: 'A for loop visits values in order. To change a particular slot, iterate over indexes or assign to that slot directly.',
      examples: [
        {title: 'Replace and append', use: 'Update a list of scores.', code: 'scores = [4, 7]\nscores[0] = 6\nscores.append(9)\nprint(scores)', output: '[6, 7, 9]', steps: ['Replace the first score with 6.', 'append adds 9 at the end of the same list.']},
        {title: 'Filter values', use: 'Collect positive readings.', code: 'readings = [-2, 0, 5, 3]\npositive = []\nfor n in readings:\n    if n > 0:\n        positive.append(n)\nprint(positive)', output: '[5, 3]', steps: ['The negative value and zero are skipped.', 'The remaining values are appended in order.']},
        {title: 'Remove an item', use: 'Remove a processed item from a queue.', code: 'queue = ["a", "b", "c"]\nfirst = queue.pop(0)\nprint(first)\nprint(queue)', output: "a\n['b', 'c']", steps: ['pop(0) removes and returns the first element.', 'The remaining elements shift toward index 0.']},
        {title: 'Find a running total', use: 'Track cumulative purchases.', code: 'totals = []\namount = 0\nfor price in [3, 5, 2]:\n    amount += price\n    totals.append(amount)\nprint(totals)', output: '[3, 8, 10]', steps: ['Add each price to amount first.', 'Append the updated amount to preserve each running total.']}
      ],
      variations: 'Use value in items to search for membership. remove(value) removes the first matching value; pop(index) removes and returns the indexed item.',
      edge: 'An empty list has no valid index. pop on an empty list raises IndexError. Avoid removing items from the same list while iterating over it.',
      revision: ['Indexes can be negative.', 'append returns None, so do not assign its result back to the list.', 'Use a new list when filtering values.']
    }
  };
  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.NoteGuides = guides;
})(window);
