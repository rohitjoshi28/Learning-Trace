// Teaching examples and exploratory tasks. Predictions are checked against Python in tests.
export const lessons = [
  {
    id:"range", title:"Repetition, for & range()", tags:["range-bounds","off-by-one","iteration-count"],
    intro:"A loop repeats a block of instructions. A for loop takes each value from an iterable, such as a range, and runs its indented body once per value.",
    steps:[
      {title:"Repeat a task", text:"An iterable supplies values one at a time. The name after for receives each value in turn. Indent the body by four spaces.", code:"for item in [2, 4, 6]:\n    print(item)", prediction:"How many times does the body run?", answer:"3", explanation:"The list has three values, so the body runs three times."},
      {title:"Start, stop and step", text:"range(start, stop, step) begins at start and moves by step. The stop boundary is excluded. With one argument, start is 0 and step is 1.", code:"for n in range(2, 9, 3):\n    print(n)", prediction:"Enter the printed values in order, separated by spaces.", answer:"2 5 8", explanation:"Starting at 2, add 3 until the next value would reach or exceed 9."},
      {title:"Count the passes", text:"A positive step moves upward and a negative step moves downward. A step of zero raises ValueError. If the start is already beyond the stop in the direction of travel, the range is empty.", code:"for n in range(6, 0, -2):\n    print(n)", prediction:"How many values are printed?", answer:"3", explanation:"The values are 6, 4 and 2. Zero is excluded."}
    ],
    task:{title:"Repair the range boundary", problem:"Read a nonnegative integer n. Print each integer from 1 through n on its own line. For zero, print nothing.", starter:"n = int(input())\nfor i in range(1, n):\n    print(i)", reference:"n = int(input())\nfor i in range(1, n + 1):\n    print(i)", hint:"The stop argument is excluded. Consider where the range should stop.", cases:[{input:"3",expected:"1\n2\n3\n"},{input:"0",expected:""},{input:"1",expected:"1\n"}]}
  },
  {
    id:"variable", title:"Loop Variable & Iteration", tags:["loop-variable","iteration-count"],
    intro:"An iteration is one pass through the body. An iterable can produce an iterator, which supplies successive values. The loop variable is assigned each value as the loop advances.",
    steps:[
      {title:"Follow the assignment",text:"The loop assigns the next item before running the body. Reassigning the name inside the body does not change the next item supplied by the iterator.",code:"for n in [3, 7]:\n    print(n)\n    n = 99",prediction:"What is printed, in order? Separate values with spaces.",answer:"3 7",explanation:"The next iteration assigns 7 to n even though the previous body assigned 99."},
      {title:"After the loop",text:"A for loop finishes when its iterator is exhausted. At module level the last assigned name remains available. An empty iterable makes no new assignment.",code:"last = -1\nfor last in range(2):\n    pass\nprint(last)",prediction:"What integer is printed?",answer:"1",explanation:"The last value from range(2) is 1."},
      {title:"Trace a changing expression",text:"An expression inside the body uses the current value. Make a row for each pass and substitute that value before calculating.",code:"for n in [2, 5, 8]:\n    print(n * 2)",prediction:"Enter the printed values separated by spaces.",answer:"4 10 16",explanation:"Each item is doubled during its own iteration."}
    ],
    task:{title:"Transform each value",problem:"Read one line of space-separated integers. Print twice each number, one per line, in the original order.",starter:"numbers = list(map(int, input().split()))\nfor n in numbers:\n    print(n)",reference:"numbers = list(map(int, input().split()))\nfor n in numbers:\n    print(n * 2)",hint:"Use the current loop variable in the expression passed to print.",cases:[{input:"2 5 -1",expected:"4\n10\n-2\n"},{input:"0",expected:"0\n"},{input:"\n",expected:""}]}
  },
  {
    id:"accumulator",title:"Accumulators",tags:["accumulator-init","accumulator-update","indentation-scope"],
    intro:"An accumulator stores a result across iterations. Initialise it before the loop, then update it inside the body whenever an item contributes.",
    steps:[
      {title:"Build a sum",text:"Start a sum at zero. After each addition the total represents all values seen so far.",code:"total = 0\nfor n in [3, 5, 2]:\n    total += n\nprint(total)",prediction:"What integer is printed?",answer:"10",explanation:"The total changes from 0 to 3, then 8, then 10."},
      {title:"Count matching items",text:"A counter is an accumulator that increases only when a condition is true. Indent the update under the condition.",code:"count = 0\nfor n in [1, 4, 6, 7]:\n    if n % 2 == 0:\n        count += 1\nprint(count)",prediction:"What integer is printed?",answer:"2",explanation:"Only 4 and 6 are even, so the counter increases twice."},
      {title:"Build a collection",text:"An empty list can accumulate results using append. Initialising inside the loop would discard earlier results.",code:"result = []\nfor n in [1, 2, 3]:\n    result.append(n * 3)\nprint(result)",prediction:"Enter the final Python list.",answer:"[3, 6, 9]",explanation:"Each pass appends one value to the same list."}
    ],
    task:{title:"Count positive values",problem:"Read space-separated integers. Print how many are strictly positive. An empty line has count 0.",starter:"numbers = list(map(int, input().split()))\ncount = 0\nfor n in numbers:\n    pass\nprint(count)",reference:"numbers = list(map(int, input().split()))\ncount = 0\nfor n in numbers:\n    if n > 0:\n        count += 1\nprint(count)",hint:"Increment only when the current value is greater than zero.",cases:[{input:"-2 0 4 8",expected:"2\n"},{input:"\n",expected:"0\n"},{input:"1 1 1",expected:"3\n"}]}
  },
  {
    id:"while",title:"while Loops & Stopping Conditions",tags:["while-condition","loop-termination","off-by-one"],
    intro:"A while loop checks a Boolean condition before each pass. It repeats while the condition is true. Use it when the number of passes depends on changing state.",
    steps:[
      {title:"Check before running",text:"Python evaluates the condition first. If it is false immediately, the body never runs.",code:"n = 3\nwhile n < 3:\n    print(n)\n    n += 1",prediction:"How many times does the body run?",answer:"0",explanation:"The initial condition 3 < 3 is false."},
      {title:" Update toward the boundary",text:"Change the state so the condition eventually becomes false. Trace the value just before each check.",code:"n = 1\nwhile n < 7:\n    n *= 2\nprint(n)",prediction:"What integer is printed?",answer:"8",explanation:"The values become 2, 4 and 8. The next check fails."},
      {title:"Choose the right loop",text:"A for loop naturally consumes an iterable. A while loop is useful when a changing condition controls repetition. A missing update can cause an infinite loop.",code:"remaining = 3\nwhile remaining > 0:\n    print(remaining)\n    remaining -= 1",prediction:"Enter the printed values in order, separated by spaces.",answer:"3 2 1",explanation:"The countdown decreases until remaining is zero."}
    ],
    task:{title:"Count digits safely",problem:"Read a nonnegative integer. Use a while loop to print its number of decimal digits. Zero has one digit.",starter:"n = int(input())\ncount = 0\nwhile n > 0:\n    count += 1\nprint(count)",reference:"n = int(input())\ncount = 1 if n == 0 else 0\nwhile n > 0:\n    count += 1\n    n //= 10\nprint(count)",hint:"Integer division by 10 removes the last digit. Handle zero separately.",cases:[{input:"407",expected:"3\n"},{input:"0",expected:"1\n"},{input:"10",expected:"2\n"}]}
  },
  {
    id:"control",title:"break & continue",tags:["break-continue","while-condition"],
    intro:"break exits the nearest enclosing loop immediately. continue skips the rest of the current pass and starts the next iteration or condition check.",
    steps:[
      {title:"Exit early",text:"Use break when you have found the item you need. Statements after the break in the loop do not run on that pass.",code:"for n in [2, 4, 7, 8]:\n    if n > 5:\n        break\n    print(n)",prediction:"Enter the printed values separated by spaces.",answer:"2 4",explanation:"The value 7 triggers break before print."},
      {title:"Skip one pass",text:"continue leaves the current body early. The loop still advances to the next value.",code:"for n in range(4):\n    if n == 2:\n        continue\n    print(n)",prediction:"Enter the printed values separated by spaces.",answer:"0 1 3",explanation:"Only the pass with n equal to 2 is skipped."},
      {title:"The nearest loop",text:"Inside nested loops, break and continue affect the innermost enclosing loop. The outer loop can still advance.",code:"for row in range(2):\n    for col in range(3):\n        if col == 1:\n            break\n        print(row, col)",prediction:"How many lines are printed?",answer:"2",explanation:"Each row prints once before the inner loop breaks."}
    ],
    task:{title:"Skip negative readings",problem:"Read space-separated integers. Print each nonnegative value on its own line, skipping negative values.",starter:"numbers = list(map(int, input().split()))\nfor n in numbers:\n    print(n)",reference:"numbers = list(map(int, input().split()))\nfor n in numbers:\n    if n < 0:\n        continue\n    print(n)",hint:"Skip the body for negative values before printing.",cases:[{input:"-1 0 3 -2",expected:"0\n3\n"},{input:"-4 -5",expected:""},{input:"2",expected:"2\n"}]}
  },
  {
    id:"nested",title:"Nested Loops",tags:["nested-order","iteration-count","indentation-scope"],
    intro:"A nested loop is a loop inside another loop. For each outer pass, the inner loop starts again and runs until it finishes or exits.",
    steps:[
      {title:"Follow execution order",text:"The inner loop runs through its values for each outer value. Write pairs in outer-first order.",code:"for row in range(2):\n    for col in range(3):\n        print(row, col)",prediction:"How many pairs are printed?",answer:"6",explanation:"Two outer passes each produce three inner passes."},
      {title:"Dependent ranges",text:"The inner range may depend on the outer variable. Count the inner passes for each row, then add them.",code:"for row in range(1, 4):\n    for col in range(row):\n        print(row, col)",prediction:"How many lines are printed?",answer:"6",explanation:"The rows have 1, 2 and 3 inner passes."},
      {title:"Accumulate across rows",text:"An accumulator outside both loops keeps contributions from every pair. Reset it inside the outer loop only if you want a separate result for each row.",code:"total = 0\nfor a in range(2):\n    for b in range(2):\n        total += a + b\nprint(total)",prediction:"What integer is printed?",answer:"4",explanation:"The four contributions are 0, 1, 1 and 2."}
    ],
    task:{title:"Print a multiplication grid",problem:"Use nested for loops. Read two nonnegative integers rows and columns on separate lines. Print row × column for indices starting at 1, one product per line, in row-major order.",starter:"rows = int(input())\ncols = int(input())\n",reference:"rows = int(input())\ncols = int(input())\nfor row in range(1, rows + 1):\n    for col in range(1, cols + 1):\n        print(row * col)",hint:"Put a second loop inside the row loop and use both variables.",cases:[{input:"2\n2",expected:"1\n2\n2\n4\n"},{input:"1\n3",expected:"1\n2\n3\n"},{input:"0\n2",expected:""}]}
  },
  {
    id:"bugs",title:"Common Loop Bugs",tags:["off-by-one","loop-termination","accumulator-init","accumulator-update","indentation-scope"],
    intro:"Debug loops by checking the first value, the condition, each update and the final pass. A small trace often reveals a boundary or indentation error.",
    steps:[
      {title:"Check the boundary",text:"Compare the intended first and last values with the range. The stop is excluded, so an inclusive upper bound needs an adjusted stop.",code:"total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)",prediction:"What integer is printed?",answer:"6",explanation:"Only 1, 2 and 3 are added."},
      {title:"Inspect the update",text:"In a while loop, trace the condition and update together. A missing or reversed update can prevent termination.",code:"n = 5\nsteps = 0\nwhile n > 0:\n    n -= 2\n    steps += 1\nprint(steps)",prediction:"What integer is printed?",answer:"3",explanation:"The values after updates are 3, 1 and -1."},
      {title:"Check indentation and initialisation",text:"A reset inside the loop loses previous work. Put initialisation before the loop when the result must accumulate across passes.",code:"total = 0\nfor n in [2, 4, 6]:\n    total = 0\n    total += n\nprint(total)",prediction:"What does this buggy program print? Enter an integer.",answer:"6",explanation:"The reset discards the earlier contributions, leaving only the final value."}
    ],
    task:{title:"Fix the running total",problem:"Read a nonnegative integer n. Print the sum from 1 through n, including both endpoints. For n = 0 print 0.",starter:"n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total = i\nprint(total)",reference:"n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    total += i\nprint(total)",hint:"The update should retain the previous total.",cases:[{input:"4",expected:"10\n"},{input:"0",expected:"0\n"},{input:"1",expected:"1\n"}]}
  }
];
export const lessonById = id => lessons.find(l=>l.id===id);

