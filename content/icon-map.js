// Single source of truth for curriculum icons.
// - Modules use the Python mark (key "python"), drawn by app/curriculum-icons.js.
// - Topics and subtopics use Lucide icon names (lucide.dev, ISC licence).
// To give a new topic or subtopic an icon, add ONE line here. Nothing else needs to change.
// Subtopic keys are "<topicId>:<stepIndex>" because lesson steps have no IDs of their own.
// Every icon name used here must exist in app/lucide-paths.js (run tools/build-icon-paths.mjs
// after adding a new name; tests/icon-map.test.mjs fails if one is missing).

export const moduleIcons = {
  fundamentals: "python",
  loops: "python",
  strings: "python",
  lists: "python"
};

// Shown beside the four main topic titles, in addition to the Python mark.
export const headingIcons = {
  fundamentals: "blocks",
  loops: "infinity",
  strings: "type",
  lists: "layout-list"
};

// Icon inside the main module cards (Learn list and Home).
export const moduleCardIcons = {
  fundamentals: "code",
  loops: "repeat",
  strings: "text",
  lists: "list"
};

export const topicIcons = {
  // Python Fundamentals
  "fund-print": "terminal",
  "fund-comments": "message-square-text",
  "fund-variables": "variable",
  "fund-types": "shapes",
  "fund-input": "keyboard",
  "fund-operators": "calculator",
  "fund-conditionals": "git-branch",
  // Python Loops
  range: "repeat-2",
  variable: "footprints",
  accumulator: "sigma",
  while: "refresh-cw",
  control: "skip-forward",
  nested: "layers",
  bugs: "bug",
  // Python Strings
  "str-basics": "text",
  "str-index": "brackets",
  "str-methods": "wrench",
  "str-iteration": "scan-text",
  // Python Lists
  "list-basics": "list",
  "list-mutation": "pencil",
  "list-methods": "list-plus",
  "list-iteration": "list-restart"
};

export const subtopicIcons = {
  // Python Fundamentals
  "fund-print:0": "hash",
  "fund-print:1": "ellipsis",
  "fund-comments:0": "file-text",
  "fund-comments:1": "message-square-code",
  "fund-variables:0": "box",
  "fund-variables:1": "replace",
  "fund-types:0": "scan-search",
  "fund-types:1": "arrow-right-left",
  "fund-types:2": "toggle-left",
  "fund-input:0": "text-cursor-input",
  "fund-input:1": "arrow-right-left",
  "fund-operators:0": "diff",
  "fund-operators:1": "scale",
  "fund-operators:2": "square-plus",
  "fund-operators:3": "ampersands",
  "fund-conditionals:0": "split",
  "fund-conditionals:1": "git-fork",
  "fund-conditionals:2": "corner-down-right",
  // Python Loops
  "range:0": "repeat",
  "range:1": "arrow-down-up",
  "range:2": "list-ordered",
  "variable:0": "variable",
  "variable:1": "flag",
  "variable:2": "trending-up",
  "accumulator:0": "plus",
  "accumulator:1": "tally-5",
  "accumulator:2": "boxes",
  "while:0": "shield-check",
  "while:1": "arrow-right-to-line",
  "while:2": "circle-help",
  "control:0": "square-stop",
  "control:1": "step-forward",
  "control:2": "target",
  "nested:0": "workflow",
  "nested:1": "arrow-down-right",
  "nested:2": "table",
  "bugs:0": "ruler",
  "bugs:1": "microscope",
  "bugs:2": "indent-increase",
  // Python Strings
  "str-basics:0": "quote",
  "str-basics:1": "link",
  "str-index:0": "crosshair",
  "str-index:1": "scissors",
  "str-methods:0": "eraser",
  "str-methods:1": "replace-all",
  "str-iteration:0": "move-right",
  "str-iteration:1": "tally-5",
  // Python Lists
  "list-basics:0": "list-start",
  "list-basics:1": "scissors",
  "list-basics:2": "unfold-horizontal",
  "list-mutation:0": "pencil-line",
  "list-mutation:1": "share-2",
  "list-methods:0": "circle-plus",
  "list-methods:1": "circle-minus",
  "list-iteration:0": "arrow-right-left",
  "list-iteration:1": "sigma",
  "list-iteration:2": "list-filter"
};

// Used only when a curriculum ID has no entry above, so the UI never shows a blank slot.
export const fallbackIcons = {module: "python", topic: "file-text", subtopic: "circle"};

export const subtopicKey = (topicId, index) => topicId + ":" + index;
export const iconNameFor = (level, id) =>
  ({module: moduleIcons, topic: topicIcons, subtopic: subtopicIcons})[level]?.[id] || fallbackIcons[level];
