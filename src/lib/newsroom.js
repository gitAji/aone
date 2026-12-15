// Client for the Strapi "newsroom" backend (a general Tamil-language
// community news CMS) -- we only pull the "IT" category from it for the
// site's /blog section. See getItArticles/getItArticleBySlug.
import * as cheerio from 'cheerio';
import { marked } from 'marked';

const NEWSROOM_BASE_URL = 'https://newsroom-94y7.onrender.com';
// The "IT" category's numeric id in Strapi (Settings > Content Manager >
// Category). Filtering by id rather than slug because the category's slug
// is currently just "category" (a placeholder left over from creating it).
const IT_CATEGORY_ID = 18;
const FETCH_TIMEOUT_MS = 8000;
// How long a listing/article fetch is cached before Next.js re-fetches it --
// new articles published in Strapi show up on the site within this window.
export const BLOG_REVALIDATE_SECONDS = 1800;

async function fetchWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, next: { revalidate: BLOG_REVALIDATE_SECONDS } });
  } finally {
    clearTimeout(timer);
  }
}

// Strapi's media library exposes several resized renditions -- prefer a
// mid-size one for cards/detail pages over the (often huge) original.
function resolveCoverImage(article) {
  const cover = article?.cover;
  if (!cover) return null;
  const formats = cover.formats || {};
  const best = formats.medium || formats.small || formats.large || formats.thumbnail || null;
  const url = best?.url || cover.url;
  if (!url) return null;
  return {
    url: url.startsWith('http') ? url : `${NEWSROOM_BASE_URL}${url}`,
    width: best?.width || cover.width || 1200,
    height: best?.height || cover.height || 630,
    alt: cover.alternativeText || article.title || '',
  };
}

// IT-category articles are written as Markdown (headings, **bold**, "- "
// lists, blank-line paragraphs); the older Tamil-newsroom articles this
// backend also holds are raw WYSIWYG HTML instead. marked() passes HTML it
// doesn't recognize as Markdown straight through unescaped, so running
// every article through it is safe either way and turns real Markdown
// into actual <p>/<h2>/<ul> tags instead of one run-on paragraph.
// Strip <script> tags and on*-attributes afterwards -- this is Aone's own
// editorial CMS (not public-submitted content), so this is a safety net,
// not the only line of defense.
function sanitizeContentHtml(markdownOrHtml) {
  if (!markdownOrHtml) return '';
  const html = marked.parse(markdownOrHtml, { breaks: true });
  const $ = cheerio.load(html, null, false);
  $('script').remove();
  $('*').each((_, el) => {
    const attribs = el.attribs || {};
    Object.keys(attribs).forEach((name) => {
      if (name.toLowerCase().startsWith('on')) $(el).removeAttr(name);
    });
  });
  return $.html();
}

// Derives the plain-text excerpt from the already-rendered HTML (not the
// raw Markdown source), so "## " / "**" / "- " syntax never leaks into a
// meta description or a card's preview text.
function plainTextExcerpt(article, contentHtml, maxLen = 160) {
  if (article.excerpt && !article.excerpt.startsWith('http')) {
    return article.excerpt.length > maxLen ? `${article.excerpt.slice(0, maxLen - 1)}…` : article.excerpt;
  }
  const text = cheerio.load(contentHtml || '', null, false).text().trim().replace(/\s+/g, ' ');
  if (!text) return '';
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

function normalizeArticle(raw) {
  const contentHtml = sanitizeContentHtml(raw.content);
  return {
    id: raw.id,
    documentId: raw.documentId,
    slug: raw.slug,
    title: raw.title,
    excerpt: plainTextExcerpt(raw, contentHtml),
    contentHtml,
    cover: resolveCoverImage(raw),
    author: raw.author?.name || "Aone",
    publishedDate: raw.publishedDate || raw.publishedAt,
    updatedAt: raw.updatedAt,
  };
}

export async function getItArticles({ page = 1, pageSize = 12 } = {}) {
  const params = new URLSearchParams({
    'filters[categories][id][$eq]': String(IT_CATEGORY_ID),
    'sort': 'publishedDate:desc',
    'pagination[page]': String(page),
    'pagination[pageSize]': String(pageSize),
    'populate': '*',
  });

  try {
    const res = await fetchWithTimeout(`${NEWSROOM_BASE_URL}/api/articles?${params.toString()}`);
    if (!res.ok) throw new Error(`Newsroom API responded with HTTP ${res.status}`);
    const json = await res.json();
    return {
      articles: (json.data || []).map(normalizeArticle),
      pagination: json.meta?.pagination || { page: 1, pageCount: 1, total: 0 },
    };
  } catch (err) {
    console.error('Failed to fetch IT articles from newsroom:', err);
    return { articles: [], pagination: { page: 1, pageCount: 1, total: 0 } };
  }
}

export async function getItArticleBySlug(slug) {
  const params = new URLSearchParams({
    'filters[categories][id][$eq]': String(IT_CATEGORY_ID),
    'filters[slug][$eq]': slug,
    'populate': '*',
  });

  try {
    const res = await fetchWithTimeout(`${NEWSROOM_BASE_URL}/api/articles?${params.toString()}`);
    if (!res.ok) throw new Error(`Newsroom API responded with HTTP ${res.status}`);
    const json = await res.json();
    const raw = json.data?.[0];
    return raw ? normalizeArticle(raw) : null;
  } catch (err) {
    console.error(`Failed to fetch IT article "${slug}" from newsroom:`, err);
    return null;
  }
}
