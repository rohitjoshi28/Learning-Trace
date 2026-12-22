# Changelog

This history follows the repository’s existing commits. Earlier entries describe earlier versions of the site. The current application is the Learning Trace studio documented in the README.

## Unreleased

- Refresh the README with current setup, learning sections, storage, testing and runtime limitations.
- Document the current local launcher and direct-file opening guidance.
- Add a readable history of the earlier Python Trace updates.

## Learning Trace studio

### 68f90c9 — Website UI Changed

- Introduced the current responsive Learning Trace workspace with Home, Learn, Practice, Notes and Playground.
- Added the seven-topic Loops curriculum, shared question bank, progress tracking and revision.
- Connected Pyodide execution, recorded traces, editor controls and public coding checks.
- Moved predictions to Implementation and made Teach a read-only conceptual experience.
- Added browser checks, local launch instructions and supporting technical documentation.

## Earlier Python Trace versions

### 48eab8c — Fixed Bug in Challenge Section

- Addressed challenge interaction issues in the earlier learning experience.

### d096587 — Fixed Bug in Challenging Type Question

- Corrected challenging-question behaviour in the earlier question system.

### 7b6d1ca — Improvement in List and Code Editor

- Updated Lists learning content and editor behaviour.

### 4fb6682 — Session Progress bug fixed

- Corrected session progress tracking in the earlier site.

### 57b1160 — Changed Title

- Updated the site title.

### 4dd9177 — Complete Python Trace learning improvements and bug fixes

- Consolidated learning-flow, Notes, navigation and interaction improvements.

### fec9cb7 — Finalize Python Trace Learning Platform

- Updated the earlier Python Trace learning platform.

### 9e16eac — Fixed Bugs and Gapes

- Addressed issues in the earlier implementation.

### 0ffa99b — Changed The Theme Of Website And Added Notes Section

- Updated the visual theme and added Notes.

### 51b1160 — Changed The Theme Of Code

- Updated code presentation.

### 55afc1a — Transform Python Trace into 6-stage interactive learning platform with topic modal, curriculum, and question generator

- Introduced the earlier six-stage learning flow, topic selection and generated questions.


### 1b030c1 — Complete Python Trace static educational web app (Parts 1–3)

- Established the original static Python Trace learning website.

## 21 December 2026 — Home progression presentation

- Replaced the plain native progress elements on Home with custom accessible progress tracks.
- Reorganised the Home progress area into an overall progress summary and four linked module cards.
- Preserved the existing progress calculations, completion records, module routes and storage logic.
- Updated both served-source and standalone bundle views so the change appears when opening `index.html` directly.
- Verification: `node --check standalone/app.js`; `npm test` (16 JavaScript tests and 10 Python tests passed).


## 21 December 2026 — Practice module and topic navigation

- Reorganised Practice into four module entry cards using the existing module icon system.
- Added topic-level question libraries sourced from the current Learn curriculum.
- Kept Find on the Practice homepage and added context-aware suggestions inside modules and topics.
- Preserved difficulty, question type and status filters; filters can be combined.
- Added visible Solved, Attempted and Unattempted statuses to question rows and individual Practice questions.
- Reused saved quiz and implementation attempt records in the existing local progress store; question status remains independent of topic completion.
- Added route, scope, filtering and persistence tests.
- Verification: 22 JavaScript tests and 10 Python tests passed.
- Direct `file://` opening now directs users to the fixed-origin launcher so progress is not split across storage origins.
