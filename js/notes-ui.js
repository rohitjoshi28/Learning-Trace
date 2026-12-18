/*
 * Python Trace — Notes Section & Embedded PDF Viewer UI
 * Publicly accessible topic-wise notes and embedded PDF viewer (no download buttons).
 */

(function (global) {
  'use strict';

  // Set this path when the compiled Full Python Notes PDF is added to assets/
  const FULL_NOTES_PDF_URL = '';

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderPdfView(container) {
    const viewerHtml = FULL_NOTES_PDF_URL
      ? '<iframe class="pdf-embed-frame" src="' + escapeHtml(FULL_NOTES_PDF_URL) + '#toolbar=0&navpanes=0" title="Full Python Notes PDF"></iframe>'
      : '<div class="pdf-placeholder">' +
        '<p class="eyebrow">Embedded PDF Viewer Ready</p>' +
        '<h2 class="panel-heading">Full Python Notes PDF</h2>' +
        '<p class="section-desc" style="max-width:560px;margin:0 auto 14px;">' +
        'This dedicated reader view is prepared for the Python Trace notes PDF. ' +
        'Once the PDF file is placed in the repository and configured in <code>FULL_NOTES_PDF_URL</code>, it will render directly inside this frame.' +
        '</p>' +
        '<p class="meta-text">Reading happens directly inside Python Trace. Download controls are intentionally disabled.</p>' +
        '</div>';

    container.innerHTML =
      '<div class="notes-pdf-header">' +
      '<div>' +
      '<p class="eyebrow">Reference Document</p>' +
      '<h1 class="page-title">Full Python Notes</h1>' +
      '</div>' +
      '<a href="#notes" class="btn btn-secondary" data-nav="notes">&larr; Back to Notes</a>' +
      '</div>' +
      '<div class="pdf-viewer-shell">' + viewerHtml + '</div>';
  }

  function renderNotesView(container, route) {
    const PT = global.PythonTrace || {};
    const NotesData = PT.NotesData;
    const ExercisesUI = PT.ExercisesUI;
    if (!container || !NotesData) return;

    if (route && route.mode === 'pdf') {
      renderPdfView(container);
      return;
    }

    const categories = NotesData.CATEGORIES;
    const activeCatSlug =
      route && route.categorySlug && categories.some(function (c) { return c.slug === route.categorySlug; })
        ? route.categorySlug
        : 'all';

    const notesList = activeCatSlug === 'all'
      ? NotesData.NOTES
      : NotesData.NOTES.filter(function (n) { return n.categorySlug === activeCatSlug; });

    const catLinksHtml =
      '<a href="#notes" class="notes-cat-link' + (activeCatSlug === 'all' ? ' is-active' : '') + '" data-nav="notes">All Categories</a>' +
      categories.map(function (c) {
        const cls = c.slug === activeCatSlug ? ' is-active' : '';
        return '<a href="#notes/' + escapeHtml(c.slug) + '" class="notes-cat-link' + cls + '" data-nav="notes/' + escapeHtml(c.slug) + '">' + escapeHtml(c.name) + '</a>';
      }).join('');

    const notesHtml = notesList.map(function (note) {
      const catObj = categories.find(function (c) { return c.slug === note.categorySlug; });
      const pointsHtml = (note.points || []).map(function (pt) {
        return '<li>' + escapeHtml(pt) + '</li>';
      }).join('');
      const mistakesHtml = '<h3>Common mistakes</h3><ul class="objectives-list">' +
        (note.mistakes || []).map(function (m) { return '<li>' + escapeHtml(m) + '</li>'; }).join('') + '</ul>';
      const codeHtml = note.code && ExercisesUI
        ? '<div style="margin:14px 0;">' + ExercisesUI.renderCodeBlock(note.code, 'notes_example.py', null, null) + '</div>'
        : '';
      const lessonLink = (note.lessonLinks || []).map(function (link) {
        return '<a href="#' + escapeHtml(link.href) + '" class="btn btn-secondary btn-sm" data-nav="' +
          escapeHtml(link.href) + '">' + escapeHtml(link.label) + ' &rarr;</a>';
      }).join(' ');
      return (
        '<article class="note-card" id="' + escapeHtml(note.id) + '">' +
        '<div class="note-card-head">' +
        '<span class="meta-text">' + escapeHtml(catObj ? catObj.name : '') + '</span>' +
        '</div>' +
        '<h2 class="note-card-title">' + escapeHtml(note.title) + '</h2>' +
        '<p class="section-desc">' + escapeHtml(note.summary) + '</p>' +
        '<p class="section-desc">' + escapeHtml(note.concept || '') + '</p>' +
        '<h3>Syntax</h3>' +
        (note.syntax && ExercisesUI ? ExercisesUI.renderCodeBlock(note.syntax, 'syntax.py', null, null) : '') +
        '<h3>Example</h3>' + codeHtml +
        '<h3>Important rules</h3><ul class="objectives-list">' +
        (note.rules || []).map(function (rule) { return '<li>' + escapeHtml(rule) + '</li>'; }).join('') +
        '</ul><h3>Key points</h3>' +
        (pointsHtml ? '<ul class="objectives-list">' + pointsHtml + '</ul>' : '') +
        mistakesHtml +
        (lessonLink ? '<div class="note-card-footer">' + lessonLink + '</div>' : '') +
        '</article>'
      );
    }).join('');

    container.innerHTML =
      '<div class="notes-top-bar">' +
      '<div>' +
      '<p class="eyebrow">Public Reference Library</p>' +
      '<h1 class="page-title">Python Notes</h1>' +
      '<p class="section-desc">Structured topic-wise notes with code examples, key points, and common mistakes.</p>' +
      '</div>' +
      '<a href="#notes/pdf" class="btn btn-primary" data-nav="notes/pdf">Open PDF viewer</a>' +
      '</div>' +
      '<div class="notes-layout">' +
      '<aside class="notes-sidebar" aria-label="Note categories">' +
      '<h2 class="notes-sidebar-title">Categories</h2>' +
      '<nav class="notes-cat-nav">' + catLinksHtml + '</nav>' +
      '</aside>' +
      '<div class="notes-content-col">' + notesHtml + '</div>' +
      '</div>';
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.NotesUI = {
    FULL_NOTES_PDF_URL: FULL_NOTES_PDF_URL,
    renderNotesView: renderNotesView
  };
})(window);
