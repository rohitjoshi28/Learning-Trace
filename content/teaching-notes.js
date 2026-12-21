// Additional concept guidance shown alongside the interactive teaching steps.
export const teachingNotes = {
  range: {
    use:"Use for when you have a sequence of values or a known set of repetitions, such as processing daily readings.",
    rules:["The colon starts the loop body. Four spaces are the usual indentation.","range accepts one to three integer arguments. Its stop is exclusive and its step cannot be zero."],
    mistake:"For an inclusive upper bound, consider the direction of travel before adjusting the stop."
  },
  variable: {
    use:"Use the loop variable to refer to the current item while processing a sequence.",
    rules:["An iterable can provide an iterator. An iterator supplies items until it is exhausted.","The loop assigns the next item before the body runs. Reassigning the name does not change the iterator."],
    mistake:"An empty iterable does not assign the loop variable. Reading a name that was never assigned raises NameError."
  },
  accumulator: {
    use:"Use an accumulator to total sales, count matching records or collect transformed values.",
    rules:["Initialise a sum or count to zero before the loop.","Update the existing value inside the body. Indent a conditional update beneath its condition."],
    mistake:"Assigning total = n replaces the previous total. Use total += n to retain it."
  },
  while: {
    use:"Use while when repetition depends on a condition, such as processing until a balance reaches a limit.",
    rules:["The condition is checked before every pass.","Make sure the body can move the condition toward false, or use a deliberate exit."],
    mistake:"A missing update can leave the condition true indefinitely. Check the first and last condition evaluations."
  },
  control: {
    use:"Use break to stop searching after a match. Use continue to skip an item that should not be processed.",
    rules:["break exits the nearest enclosing loop.","continue skips the remaining statements in the current pass. In a while loop, ensure the update still happens."],
    mistake:"A continue before the only update in a while loop can prevent termination."
  },
  nested: {
    use:"Use nested loops for pairs of items, rows and columns, or comparisons between two sequences.",
    rules:["The inner loop starts again for each outer pass.","When the inner range depends on the outer variable, add the individual pass counts."],
    mistake:"An accumulator reset inside the outer loop produces a per-row result rather than a total across all rows."
  },
  bugs: {
    use:"Debug with a small input first. Write down the expected values and compare them with the trace.",
    rules:["Check the initial state, condition, update and indentation in that order.","Try an empty range, a single pass and a boundary value."],
    mistake:"A program can finish successfully and still calculate the wrong result. Compare the observed output with the intended behaviour."
  }
};

