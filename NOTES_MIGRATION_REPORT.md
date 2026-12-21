# Notes guide

Learning Trace includes the preserved Python Trace Notes in `content/legacy-notes.json`. The adapter in `content/notes-adapter.mjs` exposes the original IDs, categories, explanations, examples, outputs and guides.

## Using Notes

- Open **Notes** to browse Loops, Strings and Lists reference material.
- Select a note to read its concept, syntax, examples and rules.
- Use **Edit note** or **New note** to save changes in the current browser.
- Use **Export notes** to keep a portable JSON copy.
- Import a Learning Trace notes export or a compatible legacy NotesData and NoteGuides file.

## Storage and recovery

The original bundled records remain unchanged. Edits are stored as an overlay in browser storage under `learning-trace:state:v1`.

Import saves a backup of the current state first. Existing edited notes are retained when IDs overlap. Settings offers **Restore a backup** when backups are available.

Browser storage can be cleared or unavailable. Export notes before changing browsers or clearing site data. A notes export contains notes, not a full learning-progress backup.

## Verification

`npm test` checks the Notes adapter and storage behaviour. The Notes execution check in `tools/check-notes.cjs` uses a local Pyodide distribution when available.

The learning and Teach browser journeys are documented in the README.

