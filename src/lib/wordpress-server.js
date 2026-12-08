// Shared with api/wp-proxy/route.js (the client-side path) and
// api/image-proxy/route.js, which apply this same rewrite/normalization.
// WordPress's own stored upload URLs are https://blog.aone.no/... (its
// siteurl setting), but that host doesn't serve 443 -- every image URL
// anywhere in a WordPress response has to be rewritten to go through
// /api/image-proxy (which itself fetches the image over http) before it
// ever reaches a component.
export function rewriteWpImageUrls(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(rewriteWpImageUrls);

  const newObj = {};
  for (const key in obj) {
    let value = obj[key];
    if (typeof value === 'string' && value.includes('blog.aone.no/wp-content/uploads/')) {
      const trimmed = value.trim();
      const isPureUrl = !trimmed.includes(' ') && !trimmed.includes('<') && !trimmed.includes('>');

      if (isPureUrl) {
        const cleanUrl = trimmed.replace(/\\\//g, '/');
        value = `/api/image-proxy?url=${encodeURIComponent(cleanUrl)}`;
      } else {
        value = value.replace(/(https?:\/\/blog\.aone\.no\/wp-content\/uploads\/[^\s"'>]+)/g, (match) => {
          const cleanUrl = match.replace(/\\\//g, '/').trim();
          return `/api/image-proxy?url=${encodeURIComponent(cleanUrl)}`;
        });
      }
    } else if (typeof value === 'object' && value !== null) {
      value = rewriteWpImageUrls(value);
    }
    newObj[key] = value;
  }
  return newObj;
}
