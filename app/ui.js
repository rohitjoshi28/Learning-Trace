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
// Navigation symbols share a 24px grid and a two-tone stroke.
const navigationPaths = {
  home: '<path d="m3.5 10.5 8.5-7 8.5 7"/><path d="M5.5 9.5v10h13v-10"/><path class="nav-detail" d="M9 19.5v-5.8h6v5.8M10 9.5h4"/>',
  book: '<path d="M12 7.2C9.4 5 6.7 4.5 3.5 5.3v12.5c3.2-.8 5.9-.3 8.5 1.9 2.6-2.2 5.3-2.7 8.5-1.9V5.3c-3.2-.8-5.9-.3-8.5 1.9z"/><path class="nav-detail" d="M12 7.2v12.5M6.7 9.1c1.3 0 2.3.3 3.2.8M14.4 10.1c1-.6 2.1-.9 3.2-1"/>',
  practice: '<path d="M19.7 10.3a8 8 0 1 1-6-6"/><path class="nav-detail" d="M15.6 10a3.9 3.9 0 1 1-3-2.1M12 12l7.7-7.7m-4 0h4v4"/>',
  note: '<path d="M7 3.5h9l4 4v10.8a1.2 1.2 0 0 1-1.2 1.2H7a1.2 1.2 0 0 1-1.2-1.2V4.7A1.2 1.2 0 0 1 7 3.5zM16 3.5v4h4M3.5 7v13.5a1.5 1.5 0 0 0 1.5 1.5h11.5"/><path class="nav-detail" d="M9.2 11h7.5M9.2 14.5h7.5M9.2 18h4.3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2.7"/><path d="M3 8h18"/><path class="nav-detail" d="m7 11 3.3 2.7L7 16.5m6 0h4"/>'
};
export function navigationIcon(name) {
  return '<svg class="navigation-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (navigationPaths[name] || "") + '</svg>';
}
const brandMarkUrl = new URL("../assets/mark.svg", import.meta.url).href;
export const brand = '<span class="brand-mark" aria-hidden="true"><img src="' + escapeHTML(brandMarkUrl) + '" alt="" width="40" height="40"></span>';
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

