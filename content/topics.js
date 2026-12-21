// Lightweight topic metadata for navigation and the homepage.
export const topics = [
  {
    "id": "range",
    "title": "Repetition, for & range()"
  },
  {
    "id": "variable",
    "title": "Loop Variable & Iteration"
  },
  {
    "id": "accumulator",
    "title": "Accumulators"
  },
  {
    "id": "while",
    "title": "while Loops & Stopping Conditions"
  },
  {
    "id": "control",
    "title": "break & continue"
  },
  {
    "id": "nested",
    "title": "Nested Loops"
  },
  {
    "id": "bugs",
    "title": "Common Loop Bugs"
  }
];
export const topicById = id => topics.find(topic => topic.id === id);
