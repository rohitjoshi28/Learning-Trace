# Notes migration report

The original Python Trace source stores notes as JavaScript data in notes-data.js and notes-guides.js. The source has no user note editing or browser note storage. Its PDF viewer has an empty URL and a placeholder.

## Integration

The bundled content/legacy-notes.json is a read-only snapshot of the original CATEGORIES, NOTES and NoteGuides objects. The adapter retains IDs, category slugs, text, syntax, code, output, steps, rules and lesson links. The new reader presents the content in the Fieldwork design. Old lesson links remain in the data for reference; the old lesson routes are not available in this foundation.

The application stores edits as an overlay keyed by note ID under learning-trace:state:v1. The original bundled records remain available. New notes receive a unique ID and use one of the existing categories.

## Import, backup and export

Import accepts the legacy JSON shape or a version 1 Learning Trace notes export. The application saves the current state under a timestamped learning-trace:backup: key before import. If the backup fails, import stops. Existing edited overlays are retained on duplicate IDs. Settings can restore a backup and first saves the current state. Notes export includes the merged records and their guides.

Browser storage belongs to the current browser and can be cleared by the user. Export a file for a portable copy. When browser storage is unavailable, the application uses memory for the current visit and reports the limitation.

## Verification

Chrome opened the bundled legacy Loops record, edited its title, reloaded and confirmed persistence. The browser journey imported the actual legacy snapshot and checked that a backup was created. The earlier Part 1 check verified all 18 original executable examples against Pyodide 0.27.7. Original project files were left untouched.

