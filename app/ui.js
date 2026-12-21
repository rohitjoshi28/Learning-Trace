export const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, ch =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const paths = {
  home: '<path d="m3 10 9-7 9 7v10H6V10"/><path d="M9 20v-7h6v7"/>',
  book: '<path d="M4 5h7c2 0 3 1 3 3v12c0-2-1-3-3-3H4zM14 8c0-2 1-3 3-3h4v12h-4c-2 0-3 1-3 3"/>',
  practice: '<path d="m12 3 9 9-9 9-9-9z"/><path d="m9 12 2 2 4-4"/>',
  note: '<path d="M5 3h11l4 4v14H5zM15 3v5h5M8 12h9M8 16h7"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  step: '<path d="m5 5 10 7-10 7zM19 5v14"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>'
};
export function icon(name, size = 20) {
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || "") + '</svg>';
}
export const brand = '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 36" fill="none"><path d="m8 10 8 8-8 8m12 0h8" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
export function button(label, action, cls = "secondary", glyph = "") {
  return '<button type="button" class="btn ' + cls + '" data-action="' + action + '">' + (glyph ? icon(glyph, 17) : "") + escapeHTML(label) + '</button>';
}
export function downloadJSON(data, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:"application/json"}));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function dateLabel(time) {
  return time ? new Date(time).toLocaleDateString(undefined, {month:"short", day:"numeric"}) : "";
}

