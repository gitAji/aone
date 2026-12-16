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

// Builds a <title> from a variable-length source (e.g. CMS content) plus a
// fixed brand suffix, without ever exceeding Google's effective ~60-char
// display limit. Drops the suffix first (an Ahrefs audit flagged several
// blog post titles at 70+ characters once " | Aone Blogg" was appended to
// an already-long CMS title), then truncates the base title itself only if
// it still doesn't fit alone.
export function buildPageTitle(baseTitle, suffix, maxLen = 60) {
  const full = `${baseTitle}${suffix}`;
  if (full.length <= maxLen) return full;
  if (baseTitle.length <= maxLen) return baseTitle;
  return truncateMetaDescription(baseTitle, maxLen);
}
