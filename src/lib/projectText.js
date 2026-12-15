// Resolves a bilingual project-data field ({ en, no }) to a plain string for
// the current language, falling back to English, then Norwegian, then the
// value itself (so plain strings -- e.g. technologies, which don't need
// translating -- pass through unchanged).
export function tr(field, language) {
  if (field && typeof field === "object") {
    return field[language] || field.en || field.no || "";
  }
  return field;
}

// Project/vacancy/location overview text is written for on-page display and
// often runs well past Google's effective meta description limit (an Ahrefs
// audit flagged several reference pages at 250-500+ characters). Cut at the
// last whole word before maxLen rather than mid-word.
export function truncateMetaDescription(text, maxLen = 155) {
  if (!text || text.length <= maxLen) return text || "";
  const truncated = text.slice(0, maxLen);
  const lastSpace = truncated.lastIndexOf(" ");
  return `${truncated.slice(0, lastSpace > 0 ? lastSpace : maxLen)}…`;
}
