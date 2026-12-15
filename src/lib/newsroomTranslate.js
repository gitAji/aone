// Machine-translates a newsroom article to Norwegian on demand so /blog can
// follow the site's EN/NO language switch -- the Strapi backend itself only
// stores one language per article (no i18n locales set up there), so there
// is no "Norwegian version" to fetch; this generates one.
import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL_NAME = 'gemini-2.0-flash';

// Returns { title, excerpt, contentHtml } in Norwegian, or null if
// translation isn't available (caller falls back to the English original
// rather than show a broken page). Not wrapped in unstable_cache -- it
// silently never invoked the wrapped function in this Next.js version, so
// translations just went English-only with no error. The /blog/[slug]
// page's own fetches already set `next: { revalidate: BLOG_REVALIDATE_SECONDS }`,
// which puts the whole rendered page under Next's normal ISR caching, so
// this still only runs once per article per revalidate window in practice.
export async function translateArticleToNorwegian(article) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('GOOGLE_API_KEY not configured -- cannot translate blog article, falling back to English.');
    return null;
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const prompt = `Translate the following blog article from English to Norwegian Bokmål. Keep all HTML tags exactly as they are -- only translate the visible text content. Keep the tone professional and natural, as if written by a native Norwegian tech journalist. Return ONLY a JSON object with exactly these three keys: "title", "excerpt", "contentHtml" -- no markdown code fences, no other text.

TITLE:
${article.title}

EXCERPT:
${article.excerpt}

CONTENT_HTML:
${article.contentHtml}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const jsonText = text.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(jsonText);
    if (!parsed.title || !parsed.contentHtml) throw new Error('Translation response missing expected fields.');
    return parsed;
  } catch (err) {
    console.error('Blog article translation failed, falling back to English:', err);
    return null;
  }
}
