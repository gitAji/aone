// Returns a right-sized, compressed Open Graph image URL instead of a
// project/product's full on-page image used directly and raw (bypassing
// next/image's optimizer entirely for metadata fields) -- these were being
// served at their original size (up to ~1.2MB) straight from /public,
// flagged by SEO crawlers as "Image file size too large" on every one of
// these case-study/product pages.
export function toOgImageUrl(url) {
  if (!url) return url;

  if (url.startsWith("http")) {
    // External (Unsplash) -- request a right-sized, compressed crop via
    // their own image API instead of forwarding the full-resolution query
    // params used for the on-page hero image.
    try {
      const u = new URL(url);
      u.searchParams.set("w", "1200");
      u.searchParams.set("h", "630");
      u.searchParams.set("fit", "crop");
      u.searchParams.set("q", "70");
      return u.toString();
    } catch {
      return url;
    }
  }

  // Local file -- use the pre-generated, properly-sized derivative.
  return url.replace(/\.(png|jpe?g|webp)$/i, "-og.jpg");
}
