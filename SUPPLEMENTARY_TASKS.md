# Python Trace — Supplementary improvements

1. **Editor experience** — Preserve highlighting and line numbers, support Python indentation with Enter, Tab and Backspace, and show parser-based syntax diagnostics.
2. **Answer formats** — Explain each input format using neutral examples that never reveal the answer. Accept equivalent whitespace without accepting incorrect structures.
3. **Prevent answer leakage** — Format examples must use neutral placeholders and never reveal the answer.
4. **Submission feedback** — Show clear Correct or Incorrect feedback, with an explanation and a useful hint for incorrect answers.
5. **Repeated submissions** — Lock submitted answers, show the answer and result, and offer an explicit Try Again action. Preserve state across stages and reset it for a new question. Correct answers unlock the next step.
6. **Challenges** — Verify generation, input, evaluation, feedback, hints, Reveal, progress and review unlocking across all ten lessons. New variations must reset submission state. Reproduce failures and fix their underlying causes.

## 7. Exercise numbering

Show the actual question number within Guided Practice, Implementation and Challenge, starting at Exercise #1. Update it for new questions and preserve it when navigating back. Never display undefined, NaN or an incorrect number.

## 8. Difficulty progression

Easy tests basic understanding, Medium applies the concept with more reasoning, and Challenging requires independent problem-solving. Match generated questions and evaluation to the selected difficulty. Avoid inappropriate overlap between levels. Switching difficulty must load a suitable question and clear the previous submission state. Test multiple questions at each level.

## 9. Reset learner progress on refresh

A refresh or reopening the website must start at the initial Start Learning screen with no restored learner progress, submissions, challenge completion, difficulty, stage state or unlocked navigation. Do not restore session state from localStorage, sessionStorage or other persistence. Preserve curriculum, Notes and unrelated settings. Test refresh at different stages and reopening the website.

## 10. Complete end-to-end question testing

Independently solve and submit real questions in the browser across Guided Practice, Implementation and Challenge at Easy, Medium and Challenging. Generate multiple questions per type and difficulty. Test correct, incorrect, empty, invalid and alternative valid answers where applicable. Test hints, Reveal, feedback, numbering and Review unlocking.

Switch types and difficulties after submission, generate another question, and verify that answers, feedback, numbering and difficulty never carry over incorrectly. Confirm each type uses its own evaluator and state. Refresh at different stages and verify the fresh session. Record actual results and any failures. Do not declare the system fixed based on source inspection or automated checks alone.

Reproduce issues first, identify root causes, fix the underlying logic and test the complete learner journey. Do not commit, push or deploy these changes.
