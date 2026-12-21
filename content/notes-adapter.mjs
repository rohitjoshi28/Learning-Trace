/** Read the existing Python Trace shape without changing the source records. */
export function adaptLegacyNotes(legacy, guides = {}) {
  if (!legacy || !Array.isArray(legacy.CATEGORIES) || !Array.isArray(legacy.NOTES)) {
    throw new TypeError("Expected Python Trace CATEGORIES and NOTES arrays.");
  }
  const categories = legacy.CATEGORIES.map(category => ({...category}));
  const bySlug = new Map(categories.map(category => [category.slug, category]));
  const notes = legacy.NOTES.map(note => ({
    ...note,
    category: bySlug.get(note.categorySlug) || null,
    guide: guides[note.categorySlug] || null
  }));
  return {categories, notes};
}

