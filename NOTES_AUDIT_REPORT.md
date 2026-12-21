# Notes audit report

## Part 3: final verification (21 December 2026)

- Coverage: 4 of 4 modules, 22 of 22 topics, 57 of 57 subtopics, checked by test and in the rendered pages.
- Tests: 16 JavaScript and 10 Python pass; 74 of 74 Notes examples pass in Pyodide 0.27.7.
- Browser: desktop (1100px) and mobile (390px, 320px), served and opened from disk. No horizontal overflow or script errors.
- Fixed: incomplete or silent mistake snippets, the string-methods return statement, a few missing Learn details, an empty "Revision" heading after saving, and saved copies hiding the topic sections (supersedes that Part 2 limit).
- Not verified: the live deployed site, real devices, other browsers, and running code through the CDN-hosted engine (blocked in the test environment).
- Remaining limits: a previously saved note keeps its own older title and text; topic sections are not editable; no Fundamentals "Related notes" link in Learn.

---

## Part 2: work completed (21 December 2026)

All 22 Learn topics and 57 subtopics now have Notes, under the same names and in the same order. Notes keeps one note per module, with a section per topic. Final verification (Part 3) has not been done.

| Module | Topic | Subtopics | Status |
|---|---|---|---|
| Loops | Repetition, for & range() | 3 | Written |
| Loops | Loop Variable & Iteration | 3 | Written |
| Loops | Accumulators | 3 | Written |
| Loops | while Loops & Stopping Conditions | 3 | Written |
| Loops | break & continue | 3 | Written |
| Loops | Nested Loops | 3 | Written |
| Loops | Common Loop Bugs | 3 | Written |
| Strings | Creating and Working with Strings | 2 | Written |
| Strings | String Indexing and Slicing | 2 | Written |
| Strings | String Methods and Immutability | 2 | Written |
| Strings | Iterating Through Strings | 2 | Written |
| Lists | Creating and Accessing Lists | 3 | Written |
| Lists | Changing Lists | 2 | Written |
| Lists | Adding and Removing Items | 2 | Written |
| Lists | Iterating and Working with Lists | 3 | Written |
| Fundamentals | Printing and Displaying Output | 2 | Written |
| Fundamentals | Comments in Python | 2 | Written |
| Fundamentals | Variables and Assignment | 2 | Written |
| Fundamentals | Basic Data Types | 3 | Written |
| Fundamentals | Taking User Input | 2 | Written |
| Fundamentals | Operators | 4 | Written |
| Fundamentals | Conditional Statements | 3 | Written |

Each topic has syntax with a breakdown, examples with output, rules, an incorrect and corrected mistake, and revision points.

Other changes:

- Added the Python Fundamentals note and category; renamed categories and notes to the full module names.
- Applied the Lists corrections, updated `lessonLinks` to current routes and removed the old PDF reader footer.
- Moved the three Strings basics examples into the topic sections to avoid repetition. Other existing content is kept.
- Note pages now display topic sections (`app/views.js`). The editor and import check accept Fundamentals.
- Updated `tests/notes.test.mjs` and `tools/check-notes.cjs`; added `tests/notes-sync.test.mjs`.

Checks so far: new examples and corrected snippets run in CPython; existing tests and the coverage test pass. The Pyodide notes check was not run.

Known limits:

- A note previously edited or imported in a browser keeps its saved copy, so the new sections will not appear for it.
- Topic sections cannot be edited in the note editor. Saving a note keeps them.
- Learn has no "Related notes" link for Fundamentals, since Learn was out of scope.

---

# Part 1 audit (state before Part 2)

Date: 21 December 2026. Compared Learn (4 modules, 22 topics, 57 subtopics) with `content/legacy-notes.json` (3 notes and their guides). No Notes content was changed.

"Subtopic" means a Teach step. "Covered" means the Notes explain the idea, not that they have a section for it.

## Summary

| Level | Covered | Partial | Missing |
|---|---|---|---|
| Topics (22) | 3 | 11 | 8 |
| Subtopics (57) | 17 | 12 | 28 |

- **Complete module notes:** none.
- **Need updating:** Loops, Strings, Lists.
- **Need creating:** Python Fundamentals (all 7 topics).
- **Structure:** Notes has one combined note per module, not one per topic.
- **Examples:** all 18 code examples in the Notes produce their stated output.

## Python Fundamentals

Existing note: None. Status: **Needs to be created**.

### Printing and Displaying Output

| Subtopic | Status | Gap |
|---|---|---|
| Text and numbers | Missing | no Fundamentals note |
| Multiple values | Missing | no Fundamentals note |

### Comments in Python

| Subtopic | Status | Gap |
|---|---|---|
| Separate explanation from code | Missing | no Fundamentals note |
| Inline comments | Missing | no Fundamentals note |

### Variables and Assignment

| Subtopic | Status | Gap |
|---|---|---|
| Create and read | Missing | no Fundamentals note |
| Trace an update | Missing | no Fundamentals note |

### Basic Data Types

| Subtopic | Status | Gap |
|---|---|---|
| Recognise types | Missing | no Fundamentals note |
| Convert a representation | Missing | no Fundamentals note |
| Boolean values | Missing | no Fundamentals note |

### Taking User Input

| Subtopic | Status | Gap |
|---|---|---|
| Read a line | Missing | no Fundamentals note |
| Convert before calculating | Missing | no Fundamentals note |

### Operators

| Subtopic | Status | Gap |
|---|---|---|
| Arithmetic | Missing | no Fundamentals note |
| Compare values | Missing | no Fundamentals note |
| Update a value | Missing | no Fundamentals note |
| Combine conditions | Missing | no Fundamentals note |

### Conditional Statements

| Subtopic | Status | Gap |
|---|---|---|
| Choose a branch | Missing | no Fundamentals note |
| Multiple branches | Missing | no Fundamentals note |
| Nested decisions | Missing | no Fundamentals note |

## Python Loops

Existing note: Loops (`note-loops`). Status: **Incomplete; needs update**.

### Repetition, for & range()

| Subtopic | Status | Gap |
|---|---|---|
| Repeat a task | Covered | — |
| Start, stop and step | Covered | — |
| Count the passes | Partial | add zero-step ValueError and how to count passes |

### Loop Variable & Iteration

| Subtopic | Status | Gap |
|---|---|---|
| Follow the assignment | Partial | add: reassigning the variable does not change the next item |
| After the loop | Partial | add: an empty iterable assigns nothing |
| Trace a changing expression | Missing | pass-by-pass expression trace |

### Accumulators

| Subtopic | Status | Gap |
|---|---|---|
| Build a sum | Partial | sum shown but initialisation not explained |
| Count matching items | Partial | no conditional count in Loops note |
| Build a collection | Partial | list building appears only in Lists note |

### while Loops & Stopping Conditions

| Subtopic | Status | Gap |
|---|---|---|
| Check before running | Covered | — |
| Update toward the boundary | Covered | — |
| Choose the right loop | Covered | — |

### break & continue

| Subtopic | Status | Gap |
|---|---|---|
| Exit early | Covered | — |
| Skip one pass | Covered | add the continue-before-update pitfall |
| The nearest loop | Covered | — |

### Nested Loops

| Subtopic | Status | Gap |
|---|---|---|
| Follow execution order | Covered | — |
| Dependent ranges | Missing | dependent inner ranges |
| Accumulate across rows | Missing | accumulating across rows, reset position |

### Common Loop Bugs

| Subtopic | Status | Gap |
|---|---|---|
| Check the boundary | Partial | only the range stop mistake |
| Inspect the update | Partial | only a passing mention of non-ending while loops |
| Check indentation and initialisation | Missing | indentation and initialisation placement |

## Python Strings

Existing note: Strings (`note-strings`). Status: **Incomplete; needs update**.

### Creating and Working with Strings

| Subtopic | Status | Gap |
|---|---|---|
| Create text | Covered | — |
| Join and repeat | Partial | repetition with * is absent |

### String Indexing and Slicing

| Subtopic | Status | Gap |
|---|---|---|
| Index from either end | Covered | — |
| Extract a slice | Partial | omitted boundaries and step need explanation |

### String Methods and Immutability

| Subtopic | Status | Gap |
|---|---|---|
| Clean a label | Missing | strip() and lower() |
| Replace text | Missing | replace() |

### Iterating Through Strings

| Subtopic | Status | Gap |
|---|---|---|
| Visit characters | Covered | — |
| Count matches | Covered | — |

## Python Lists

Existing note: Lists (`note-lists`). Status: **Incomplete; needs update and corrections**.

### Creating and Accessing Lists

| Subtopic | Status | Gap |
|---|---|---|
| Create and access | Covered | — |
| Slice a list | Missing | list slicing |
| Split text into items | Missing | split() |

### Changing Lists

| Subtopic | Status | Gap |
|---|---|---|
| Update an item | Covered | — |
| Shared references | Missing | shared references and shallow copy |

### Adding and Removing Items

| Subtopic | Status | Gap |
|---|---|---|
| Append and extend | Partial | append covered; extend() missing |
| Remove an item | Covered | — |

### Iterating and Working with Lists

| Subtopic | Status | Gap |
|---|---|---|
| Convert a sequence of numbers | Missing | map(int, ...) and list() |
| Sum a list | Partial | only a running total |
| Build a filtered list | Covered | — |

## Corrections and outdated content

| Item | Issue | Suggested fix |
|---|---|---|
| Lists rules: `0 > 0`, `>= 10` | Reads as leftover exercise hints, not list rules | Remove or move to a comparisons note |
| Lists concept and points: running total "log" | Very specific to one exercise | Rewrite as a general accumulator example |
| Lists rule: `nums = nums.append(x)` "replaces the list with None" | Imprecise | Say the name `nums` is rebound to `None` |
| `lessonLinks` in all three notes | Old `lesson/...` routes; not currently displayed | Update to `learn/<module>/<topic>` or remove |
| Notes footer: "original PDF reader has no document attached" | Legacy message of no use to students | Remove |

## Before Part 2

Adding Fundamentals notes needs more than new content:

1. Add a `fundamentals` category to `content/legacy-notes.json`.
2. Allow it in the note editor (`app/main.js`) and import check (`app/storage.js`); both accept only loops, strings and lists.
3. Decide whether Learn's "Related notes" link should cover Fundamentals. It is limited in `app/learning-views.js`, and changing it affects Learn.
4. Keep one note per module, or note that guides attach by category: per-topic notes would each repeat the whole module guide.
