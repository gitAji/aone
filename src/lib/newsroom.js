// Client for the Strapi "newsroom" backend (a general Tamil-language
// community news CMS) -- we only pull the IT-related categories from it
// for the site's /blog section. See getItArticles/getItArticleBySlug.
import * as cheerio from 'cheerio';
import { marked } from 'marked';

const NEWSROOM_BASE_URL = 'https://newsroom-94y7.onrender.com';
// The "IT"-type categories' numeric ids in Strapi (Settings > Content
// Manager > Category). Filtering by id rather than slug because the
// original category's slug is just "category" (a placeholder left over
// from creating it). There are now two: 18 ("IT", the original) and 19
// ("IT news", added later) -- some articles are tagged with only one of
// the two, so both must be included or newer articles silently stop
// showing up on the site (found via a live-data check: "the-future-
// with-ai-2014" was tagged only with 19 and was being missed entirely).
const IT_CATEGORY_IDS = [18, 19];

function categoryFilterParams(params) {
  IT_CATEGORY_IDS.forEach((id, i) => {
    params.set(`filters[categories][id][$in][${i}]`, String(id));
  });
}
// The newsroom backend runs on Render's free tier, which sleeps after ~15
// minutes idle and can take 30-50s to cold-start on the next request. A
// short timeout here would mistake that wake-up delay for "no articles" and
// cache an empty result for the next BLOG_REVALIDATE_SECONDS.
const FETCH_TIMEOUT_MS = 30000;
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

// One retry after a cold-start-sized failure (timeout, network error, bad
// status) -- the free-tier backend is often simply still waking up from
// sleep or recovering from an OOM restart, and a second attempt a couple
// seconds later succeeds far more often than not.
async function fetchJsonWithRetry(url) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetchWithTimeout(url);
      if (!res.ok) throw new Error(`Newsroom API responded with HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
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
    'sort': 'publishedDate:desc',
    'pagination[page]': String(page),
    'pagination[pageSize]': String(pageSize),
    'populate': '*',
  });
  categoryFilterParams(params);

  try {
    const json = await fetchJsonWithRetry(`${NEWSROOM_BASE_URL}/api/articles?${params.toString()}`);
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
    'filters[slug][$eq]': slug,
    'populate': '*',
  });
  categoryFilterParams(params);

  try {
    const json = await fetchJsonWithRetry(`${NEWSROOM_BASE_URL}/api/articles?${params.toString()}`);
    const raw = json.data?.[0];
    return raw ? normalizeArticle(raw) : null;
  } catch (err) {
    console.error(`Failed to fetch IT article "${slug}" from newsroom:`, err);
    return null;
  }
}
