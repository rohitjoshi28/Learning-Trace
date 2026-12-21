// Renders curriculum icons. All icon CHOICES live in content/icon-map.js; components call these
// helpers and never name an icon themselves. Icons are decorative (aria-hidden) because each one
// always sits next to its visible text label.
import {iconNameFor,subtopicKey,headingIcons,moduleCardIcons} from "../content/icon-map.js";
import {lucidePaths,pythonMarkPath} from "./lucide-paths.js";

const svg = (inner,size,cls) => '<svg class="' + cls + '" width="' + size + '" height="' + size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
const lucide = (name,size,cls) => svg(lucidePaths[name] || lucidePaths[iconNameFor("topic","")] || "",size,cls);
const pythonMark = size => '<svg class="py-mark" width="' + size + '" height="' + size +
  '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + pythonMarkPath + '"/></svg>';

// Level 1: module container (about 44px). `number` shows a small sequence badge when given.
export function moduleIcon(moduleId, number) {
  const name = iconNameFor("module",moduleId);
  return '<span class="module-icon py-module" aria-hidden="true">' + (name==="python" ? pythonMark(26) : lucide(name,24,"ci")) +
    (number ? '<b class="module-num">' + number + '</b>' : "") + '</span>';
}
// Main module card: same container and number badge, with the module's own icon.
export const moduleCardIcon = (moduleId, number) => '<span class="module-icon py-module" aria-hidden="true">' +
  lucide(moduleCardIcons[moduleId],20,"ci") + (number ? '<b class="module-num">' + number + '</b>' : "") + '</span>';
// Inline version of the module card icon, for Notes headings and breadcrumbs.
export const moduleCardGlyph = (moduleId,size=16) => '<span class="glyph glyph-module" aria-hidden="true">' +
  lucide(moduleCardIcons[moduleId],size,"ci") + '</span>';
// Level 1, inline (breadcrumbs, headings).
export const moduleGlyph = (moduleId,size=16) => {
  const name = iconNameFor("module",moduleId);
  return '<span class="glyph glyph-module" aria-hidden="true">' + (name==="python" ? pythonMark(size) : lucide(name,size,"ci")) + '</span>';
};
// Main topic heading icon. Scales with the heading text it sits beside.
export const headingIcon = moduleId => headingIcons[moduleId] ? lucide(headingIcons[moduleId],24,"heading-icon") : "";
// Level 2: topic icon in a 40px chip, 24px glyph (size 20 for compact rows).
export const topicIcon = (topicId,size=24) =>
  '<span class="topic-icon' + (size<24?" compact":"") + '" aria-hidden="true">' + lucide(iconNameFor("topic",topicId),size,"ci") + '</span>';
// Level 3: subtopic icon, 17px glyph in a 28px chip.
export const subtopicIcon = (topicId,index,size=17) =>
  '<span class="sub-icon" aria-hidden="true">' + lucide(iconNameFor("subtopic",subtopicKey(topicId,index)),size,"ci") + '</span>';
