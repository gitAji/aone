import * as cheerio from 'cheerio';
import { renderEmailHeader, renderEmailFooter } from '@/lib/mail';

const FETCH_TIMEOUT_MS = 9000;
const SUPPORT_FETCH_TIMEOUT_MS = 5000;
const LINK_CHECK_TIMEOUT_MS = 4000;
const PSI_TIMEOUT_MS = 13000;
const MAX_LINKS_TO_CHECK = 6;

async function fetchWithTimeout(url, options = {}, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}

const FIXES = {
  https: 'Move your site to HTTPS by installing an SSL certificate (most hosts offer this for free) and redirecting all HTTP traffic to HTTPS.',
  title: 'Rewrite the title tag to 50-60 characters, including your main keyword and brand name near the front.',
  metaDescription: 'Write a meta description of 120-158 characters that summarizes the page and includes a reason to click -- this directly affects click-through rate from search results.',
  canonical: 'Add a <link rel="canonical"> tag pointing to the preferred URL for this page to avoid duplicate-content issues.',
  viewport: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to the page head so it renders correctly on mobile.',
  h1: 'Use exactly one H1 heading per page that clearly states the page\'s main topic -- use H2/H3 for subheadings.',
  imageAlt: 'Add descriptive alt text to every image -- it helps search engines understand your content and makes the page accessible to screen readers.',
  lang: 'Add a lang attribute to the <html> tag (e.g. lang="en" or lang="no") so search engines and screen readers know the page\'s language.',
  openGraph: 'Add og:title, og:description and og:image meta tags so links to this page look right when shared on social media.',
  robots: 'Add a robots.txt file at your domain root to guide search engine crawlers.',
  sitemap: 'Add an XML sitemap and reference it in robots.txt so search engines can discover every page on the site.',
  brokenLinks: 'Fix or remove the broken internal links so visitors and search engines don\'t hit dead ends.',
  structuredData: 'Add JSON-LD structured data (Organization, LocalBusiness, Article, etc.) -- this is the main signal AI assistants (ChatGPT, Claude, Perplexity, Google AI Overviews) use to understand and cite your content.',
  faqSchema: 'Add FAQPage structured data to a page with common questions and direct answers -- this is one of the strongest signals for getting cited in AI-generated answers.',
  aiCrawlers: 'Remove the Disallow rules blocking AI crawlers in robots.txt (unless blocking them is intentional) -- otherwise tools like ChatGPT, Claude and Perplexity can\'t read your site to cite it.',
  llmsTxt: 'Add an llms.txt file at your domain root -- an emerging standard that gives AI assistants a clean, curated summary of your site, similar to how robots.txt and sitemap.xml work for search engines.',
  noJsContent: 'Render your main content server-side (or pre-render/SSG it) instead of relying on client-side JavaScript to fill the page. Google, Bing and every AI crawler (GPTBot, ClaudeBot, PerplexityBot) fetch pages the same way this check does -- without running JavaScript -- so if your content only appears after the page runs its JS, none of them can read it.',
  brokenAssets: 'Fix or remove the broken image/script references -- a 404\'d JS file can break page functionality, and both lower how much search engines trust the page.',
  serverResponseTime: 'Reduce server response time: enable full-page caching or a CDN for HTML, optimize slow database queries, and review hosting capacity. Aim for under 0.8s (Google\'s "good" threshold).',
  articleFreshness: 'Add Article/BlogPosting structured data with a dateModified field, and update that date whenever this page\'s content meaningfully changes -- search engines and AI tools use it to judge how current a long-form page is.',
};

function check(id, label, status, detail, category = 'seo') {
  return { id, label, status, detail, category, fix: status === 'pass' ? null : FIXES[id] || null };
}

// Well-known AI crawler user-agents. A site blocking these (intentionally
// or by an accidental `Disallow: /` left over from staging) can't be read
// or cited by ChatGPT, Claude, Perplexity and similar AI-search tools --
// a GEO (Generative Engine Optimization) concern distinct from classic SEO.
const AI_BOTS = [
  'GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'Google-Extended', 'Claude-Web', 'ClaudeBot',
  'anthropic-ai', 'PerplexityBot', 'CCBot', 'Bytespider', 'Applebot-Extended',
];

function parseBlockedAiCrawlers(robotsText) {
  const lines = robotsText.split(/\r?\n/);
  let currentAgents = [];
  let groupHasDirective = false;
  const blocked = new Set();

  for (const rawLine of lines) {
    const line = rawLine.split('#')[0].trim();
    if (!line) {
      currentAgents = [];
      groupHasDirective = false;
      continue;
    }
    const uaMatch = line.match(/^user-agent:\s*(.+)$/i);
    if (uaMatch) {
      if (groupHasDirective) {
        currentAgents = [];
        groupHasDirective = false;
      }
      currentAgents.push(uaMatch[1].trim());
      continue;
    }
    const disallowMatch = line.match(/^disallow:\s*(.*)$/i);
    if (disallowMatch) {
      groupHasDirective = true;
      if (disallowMatch[1].trim() === '/') {
        currentAgents.forEach((agent) => {
          if (agent === '*') {
            AI_BOTS.forEach((bot) => blocked.add(bot));
          } else {
            const hit = AI_BOTS.find((bot) => bot.toLowerCase() === agent.toLowerCase());
            if (hit) blocked.add(hit);
          }
        });
      }
      continue;
    }
    groupHasDirective = true;
  }

  return Array.from(blocked);
}

async function checkRobotsAndSitemap(origin) {
  const checks = [];
  let sitemapUrlFromRobots = null;

  try {
    const res = await fetchWithTimeout(`${origin}/robots.txt`, {}, SUPPORT_FETCH_TIMEOUT_MS);
    if (res.ok) {
      const text = await res.text();
      checks.push(check('robots', 'robots.txt', 'pass', 'robots.txt is reachable.'));
      const match = text.match(/sitemap:\s*(\S+)/i);
      if (match) sitemapUrlFromRobots = match[1];

      const blockedBots = parseBlockedAiCrawlers(text);
      checks.push(
        blockedBots.length === 0
          ? check('aiCrawlers', 'AI crawler access', 'pass', 'No major AI crawlers (ChatGPT, Claude, Perplexity, etc.) are blocked in robots.txt.', 'geo')
          : check('aiCrawlers', 'AI crawler access', 'warn', `Blocking: ${blockedBots.join(', ')}.`, 'geo')
      );
    } else {
      checks.push(check('robots', 'robots.txt', 'warn', `robots.txt returned HTTP ${res.status}.`));
      checks.push(check('aiCrawlers', 'AI crawler access', 'pass', 'No robots.txt found, so no AI crawlers are blocked by default.', 'geo'));
    }
  } catch {
    checks.push(check('robots', 'robots.txt', 'warn', 'robots.txt could not be reached.'));
  }

  const sitemapUrl = sitemapUrlFromRobots || `${origin}/sitemap.xml`;
  try {
    const res = await fetchWithTimeout(sitemapUrl, {}, SUPPORT_FETCH_TIMEOUT_MS);
    checks.push(
      res.ok
        ? check('sitemap', 'XML sitemap', 'pass', `Found at ${sitemapUrl}`)
        : check('sitemap', 'XML sitemap', 'warn', `No sitemap found at ${sitemapUrl} (HTTP ${res.status}).`)
    );
  } catch {
    checks.push(check('sitemap', 'XML sitemap', 'warn', 'Sitemap could not be reached.'));
  }

  try {
    const res = await fetchWithTimeout(`${origin}/llms.txt`, {}, SUPPORT_FETCH_TIMEOUT_MS);
    checks.push(
      res.ok
        ? check('llmsTxt', 'llms.txt (AI summary file)', 'pass', 'Found -- gives AI assistants a curated summary of the site.', 'geo')
        : check('llmsTxt', 'llms.txt (AI summary file)', 'warn', 'Not found. This is a new, still-rare standard -- having one is a differentiator, not yet an expectation.', 'geo')
    );
  } catch {
    checks.push(check('llmsTxt', 'llms.txt (AI summary file)', 'warn', 'Could not be reached.', 'geo'));
  }

  return checks;
}

async function checkBrokenLinks($, origin) {
  const hrefs = new Set();
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    try {
      const abs = new URL(href, origin);
      if (abs.origin === origin) hrefs.add(abs.href);
    } catch {
      // ignore malformed hrefs (mailto:, javascript:, etc. that fail URL parsing against origin)
    }
  });

  const sample = Array.from(hrefs).slice(0, MAX_LINKS_TO_CHECK);
  if (sample.length === 0) {
    return [check('brokenLinks', 'Internal links', 'warn', 'No internal links found to check.')];
  }

  const results = await Promise.allSettled(
    sample.map((href) => fetchWithTimeout(href, { method: 'HEAD' }, LINK_CHECK_TIMEOUT_MS))
  );
  const brokenCount = results.filter((r) => r.status === 'rejected' || (r.value && r.value.status >= 400)).length;

  return brokenCount === 0
    ? [check('brokenLinks', 'Internal links', 'pass', `Checked ${sample.length} internal links, no issues found.`)]
    : [check('brokenLinks', 'Internal links', 'warn', `${brokenCount} of ${sample.length} sampled internal links returned an error.`)];
}

// Samples a handful of same-origin <img>/<script> src URLs and HEAD-checks
// them -- catches the "broken image" / "broken JavaScript file" findings a
// tool like Ahrefs Site Audit reports, which a plain markup check (e.g. the
// imageAlt check above) can't see since a missing alt attribute and a 404'd
// src are unrelated problems.
async function checkBrokenAssets($, origin) {
  const urls = new Set();
  $('img[src], script[src]').each((_, el) => {
    const src = $(el).attr('src');
    if (!src) return;
    try {
      const abs = new URL(src, origin);
      if (abs.origin === origin) urls.add(abs.href);
    } catch {
      // ignore malformed src values (data:, blob:, etc.)
    }
  });

  const sample = Array.from(urls).slice(0, MAX_LINKS_TO_CHECK);
  if (sample.length === 0) {
    return [check('brokenAssets', 'Image & script files', 'pass', 'No local image or script files found to check.')];
  }

  const results = await Promise.allSettled(
    sample.map((url) => fetchWithTimeout(url, { method: 'HEAD' }, LINK_CHECK_TIMEOUT_MS))
  );
  const brokenCount = results.filter((r) => r.status === 'rejected' || (r.value && r.value.status >= 400)).length;

  return brokenCount === 0
    ? [check('brokenAssets', 'Image & script files', 'pass', `Checked ${sample.length} image/script file(s), no issues found.`)]
    : [check('brokenAssets', 'Image & script files', 'fail', `${brokenCount} of ${sample.length} sampled image/script files returned an error.`)];
}

export async function runOnPageAudit(targetUrl) {
  const checks = [];
  const urlObj = new URL(targetUrl);
  const origin = urlObj.origin;

  checks.push(
    urlObj.protocol === 'https:'
      ? check('https', 'HTTPS', 'pass', 'Site is served over HTTPS.')
      : check('https', 'HTTPS', 'fail', 'Site is not served over HTTPS.')
  );

  let html;
  const fetchStartedAt = Date.now();
  try {
    const res = await fetchWithTimeout(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AoneSEOAudit/1.0; +https://aone.no)' },
    });
    if (!res.ok) throw new Error(`Site responded with HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    throw new Error(`Could not fetch the website (${err.message || 'unknown error'}). Please double-check the URL.`);
  }
  const responseTimeMs = Date.now() - fetchStartedAt;

  if (responseTimeMs < 800) {
    checks.push(check('serverResponseTime', 'Server response time', 'pass', `${responseTimeMs}ms to first byte -- within Google's "good" threshold (under 800ms).`));
  } else if (responseTimeMs < 1800) {
    checks.push(check('serverResponseTime', 'Server response time', 'warn', `${responseTimeMs}ms to first byte -- above Google's "good" threshold (800ms), still under the 1800ms minimum bar.`));
  } else {
    checks.push(check('serverResponseTime', 'Server response time', 'fail', `${responseTimeMs}ms to first byte -- above Google's 1800ms minimum bar. Enable caching/a CDN or check hosting capacity.`));
  }

  const $ = cheerio.load(html);

  const title = $('title').first().text().trim();
  if (!title) {
    checks.push(check('title', 'Title tag', 'fail', 'No <title> tag found.'));
  } else if (title.length < 30 || title.length > 65) {
    checks.push(check('title', 'Title tag', 'warn', `Title is ${title.length} characters (ideal: 50-60). "${title}"`));
  } else {
    checks.push(check('title', 'Title tag', 'pass', `"${title}" (${title.length} characters)`));
  }

  const metaDesc = $('meta[name="description"]').attr('content')?.trim() || '';
  if (!metaDesc) {
    checks.push(check('metaDescription', 'Meta description', 'fail', 'No meta description found.'));
  } else if (metaDesc.length < 110 || metaDesc.length > 165) {
    checks.push(check('metaDescription', 'Meta description', 'warn', `Description is ${metaDesc.length} characters (ideal: 120-158).`));
  } else {
    checks.push(check('metaDescription', 'Meta description', 'pass', `${metaDesc.length} characters.`));
  }

  const canonical = $('link[rel="canonical"]').attr('href');
  checks.push(
    canonical
      ? check('canonical', 'Canonical tag', 'pass', `Points to ${canonical}`)
      : check('canonical', 'Canonical tag', 'warn', 'No canonical tag found.')
  );

  const viewport = $('meta[name="viewport"]').attr('content');
  checks.push(
    viewport
      ? check('viewport', 'Mobile viewport tag', 'pass', 'Responsive viewport meta tag present.')
      : check('viewport', 'Mobile viewport tag', 'fail', 'No viewport meta tag -- the page may not be mobile-friendly.')
  );

  const h1Count = $('h1').length;
  if (h1Count === 0) {
    checks.push(check('h1', 'H1 heading', 'fail', 'No H1 heading found on the page.'));
  } else if (h1Count > 1) {
    checks.push(check('h1', 'H1 heading', 'warn', `${h1Count} H1 headings found -- ideally there should be exactly one.`));
  } else {
    checks.push(check('h1', 'H1 heading', 'pass', 'Exactly one H1 heading found.'));
  }

  // Google, Bing and every AI crawler (GPTBot, ClaudeBot, PerplexityBot,
  // OAI-SearchBot) fetch pages exactly like this function just did -- a
  // plain HTTP GET, no JavaScript execution. A client-rendered app that
  // ships an empty <div id="root"> and fills it in after the bundle loads
  // is invisible to all of them; this is the single biggest GEO killer and
  // the one classic SEO tools (built around Lighthouse, which DOES run JS)
  // typically miss entirely.
  const bodyClone = $('body').clone();
  bodyClone.find('script, style, noscript, template').remove();
  const bodyWordCount = bodyClone.text().trim().split(/\s+/).filter(Boolean).length;
  if (bodyWordCount < 30) {
    checks.push(
      check(
        'noJsContent',
        'Content visible without JavaScript',
        'fail',
        `Only ${bodyWordCount} word(s) of text found in the raw HTML -- this page likely renders its real content client-side, which search engines and AI crawlers can't see.`,
        'geo'
      )
    );
  } else if (bodyWordCount < 120) {
    checks.push(
      check(
        'noJsContent',
        'Content visible without JavaScript',
        'warn',
        `Only ${bodyWordCount} words of text found without running JavaScript -- check that your main content isn't being added client-side after load.`,
        'geo'
      )
    );
  } else {
    checks.push(
      check(
        'noJsContent',
        'Content visible without JavaScript',
        'pass',
        `${bodyWordCount} words of real content found without running JavaScript -- readable by every search engine and AI crawler.`,
        'geo'
      )
    );
  }

  const images = $('img');
  const missingAlt = images.filter((_, el) => !$(el).attr('alt')?.trim()).length;
  if (images.length === 0) {
    checks.push(check('imageAlt', 'Image alt text', 'pass', 'No images found on the page.'));
  } else if (missingAlt === 0) {
    checks.push(check('imageAlt', 'Image alt text', 'pass', `All ${images.length} images have alt text.`));
  } else {
    checks.push(
      check(
        'imageAlt',
        'Image alt text',
        missingAlt === images.length ? 'fail' : 'warn',
        `${missingAlt} of ${images.length} images are missing alt text.`
      )
    );
  }

  const lang = $('html').attr('lang');
  checks.push(
    lang
      ? check('lang', 'Language attribute', 'pass', `Declared as "${lang}".`)
      : check('lang', 'Language attribute', 'warn', 'No lang attribute on the <html> tag.')
  );

  const ogTitle = $('meta[property="og:title"]').attr('content');
  const ogDesc = $('meta[property="og:description"]').attr('content');
  const ogImage = $('meta[property="og:image"]').attr('content');
  const ogCount = [ogTitle, ogDesc, ogImage].filter(Boolean).length;
  checks.push(
    ogCount === 3
      ? check('openGraph', 'Open Graph tags', 'pass', 'og:title, og:description and og:image are all present.')
      : check(
          'openGraph',
          'Open Graph tags',
          ogCount === 0 ? 'fail' : 'warn',
          `${ogCount} of 3 key Open Graph tags present -- affects link previews on social media.`
        )
  );

  const jsonLdBlocks = $('script[type="application/ld+json"]');
  const structuredDataCount = jsonLdBlocks.length;
  checks.push(
    structuredDataCount > 0
      ? check(
          'structuredData',
          'Structured data (JSON-LD)',
          'pass',
          `${structuredDataCount} JSON-LD block(s) found -- the main signal AI assistants use to read and cite your content.`,
          'geo'
        )
      : check(
          'structuredData',
          'Structured data (JSON-LD)',
          'warn',
          'No JSON-LD structured data found -- this is the main signal AI assistants (ChatGPT, Claude, Perplexity) use to understand and cite a page.',
          'geo'
        )
  );

  // Checked separately from generic JSON-LD presence -- FAQPage/Question
  // schema specifically is one of the strongest signals for being quoted
  // directly in AI-generated answers, not just a generic SEO rich-snippet.
  let hasFaqSchema = false;
  jsonLdBlocks.each((_, el) => {
    try {
      const data = JSON.parse($(el).contents().text());
      const nodes = Array.isArray(data) ? data : [data, ...(data['@graph'] || [])];
      if (nodes.some((node) => {
        const type = node?.['@type'];
        const types = Array.isArray(type) ? type : [type];
        return types.includes('FAQPage') || types.includes('Question');
      })) {
        hasFaqSchema = true;
      }
    } catch {
      // malformed JSON-LD -- ignore rather than fail the whole audit over it
    }
  });
  checks.push(
    hasFaqSchema
      ? check('faqSchema', 'FAQ / Q&A structured data', 'pass', 'FAQPage or Question schema found.', 'geo')
      : check('faqSchema', 'FAQ / Q&A structured data', 'warn', 'No FAQPage or Question schema found.', 'geo')
  );

  // Only relevant to long-form, article-like pages -- a contact form or
  // pricing table has no "freshness" signal to give, and flagging every
  // short page for missing Article schema would just be noise.
  if (bodyWordCount >= 400) {
    let hasFreshArticleSchema = false;
    jsonLdBlocks.each((_, el) => {
      try {
        const data = JSON.parse($(el).contents().text());
        const nodes = Array.isArray(data) ? data : [data, ...(data['@graph'] || [])];
        if (nodes.some((node) => {
          const type = node?.['@type'];
          const types = Array.isArray(type) ? type : [type];
          const isArticle = types.includes('Article') || types.includes('NewsArticle') || types.includes('BlogPosting');
          return isArticle && Boolean(node.dateModified);
        })) {
          hasFreshArticleSchema = true;
        }
      } catch {
        // malformed JSON-LD -- ignore
      }
    });
    checks.push(
      hasFreshArticleSchema
        ? check('articleFreshness', 'Article freshness (dateModified)', 'pass', 'Article/NewsArticle/BlogPosting schema with a dateModified field was found.', 'geo')
        : check('articleFreshness', 'Article freshness (dateModified)', 'warn', 'No Article/NewsArticle/BlogPosting schema with a dateModified field found on this long-form page.', 'geo')
    );
  }

  const [supportChecks, brokenLinkChecks, brokenAssetChecks] = await Promise.all([
    checkRobotsAndSitemap(origin),
    checkBrokenLinks($, origin),
    checkBrokenAssets($, origin),
  ]);

  return [...checks, ...supportChecks, ...brokenLinkChecks, ...brokenAssetChecks];
}

export async function runPageSpeedAudit(targetUrl) {
  const apiKey = process.env.PAGESPEED_API_KEY;
  const params = new URLSearchParams({ url: targetUrl, strategy: 'mobile' });
  ['PERFORMANCE', 'SEO', 'ACCESSIBILITY', 'BEST_PRACTICES'].forEach((c) => params.append('category', c));
  if (apiKey) params.set('key', apiKey);

  try {
    const res = await fetchWithTimeout(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params.toString()}`,
      {},
      PSI_TIMEOUT_MS
    );
    if (!res.ok) {
      return { available: false, reason: `PageSpeed Insights returned HTTP ${res.status}.` };
    }
    const data = await res.json();
    const categories = data?.lighthouseResult?.categories || {};
    const audits = data?.lighthouseResult?.audits || {};
    const pct = (c) => (categories[c]?.score != null ? Math.round(categories[c].score * 100) : null);

    return {
      available: true,
      scores: {
        performance: pct('performance'),
        seo: pct('seo'),
        accessibility: pct('accessibility'),
        bestPractices: pct('best-practices'),
      },
      vitals: {
        lcp: audits['largest-contentful-paint']?.displayValue || null,
        cls: audits['cumulative-layout-shift']?.displayValue || null,
        tbt: audits['total-blocking-time']?.displayValue || null,
        speedIndex: audits['speed-index']?.displayValue || null,
      },
    };
  } catch {
    return { available: false, reason: 'PageSpeed Insights timed out or is temporarily unavailable right now.' };
  }
}

// Deliberately based only on the deterministic on-page/GEO checks, not on
// PageSpeed Insights' live Performance score. PSI runs a real, timed
// Lighthouse test on Google's servers on every call, and that score is
// known to vary run-to-run for an unchanged page (server load, timing
// noise) -- even Google's own PSI tool shows this. Blending it into the
// headline "Overall Score" made that score itself look inconsistent on
// repeat scans of the same URL. The live Performance/SEO/A11y/Best
// Practices numbers are still shown, just as their own separate, clearly
// time-stamped snapshot rather than folded into this number.
export function computeOverallScore(onPageChecks) {
  if (!onPageChecks.length) return null;
  const weights = { pass: 1, warn: 0.5, fail: 0 };
  return Math.round(
    (onPageChecks.reduce((sum, c) => sum + weights[c.status], 0) / onPageChecks.length) * 100
  );
}

const STATUS_LABEL = { pass: 'Pass', warn: 'Needs attention', fail: 'Failed' };
const STATUS_COLOR = { pass: '#16a34a', warn: '#d97706', fail: '#dc2626' };

const SEO_CARE_PITCH_HTML = `
  <div style="margin-top:28px;background:linear-gradient(135deg,#fff1f2,#fffbeb);border:1px solid #fecdd3;border-radius:16px;padding:20px;">
    <h2 style="font-size:16px;color:#0f172a;margin:0 0 6px;">Want this handled for you, every month?</h2>
    <p style="color:#475569;font-size:13px;margin:0 0 14px;">
      <strong>SEO Care</strong> is our ongoing plan: we re-scan your site every month, fix what's flagged, and send you a progress
      report showing your score improving over time. Billed monthly, <strong>no fixed binding period -- cancel anytime</strong>.
    </p>
    <a href="https://aone.no/request-quote" style="display:inline-block;background:#e11d48;color:#fff;font-weight:700;font-size:13px;padding:10px 20px;border-radius:999px;text-decoration:none;">
      Ask about SEO Care
    </a>
  </div>`;

function renderCheckRows(items, detailed) {
  return items
    .map(
      (c) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #eee;font-weight:700;color:#0f172a;">${c.label}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #eee;color:${STATUS_COLOR[c.status]};font-weight:700;white-space:nowrap;">${STATUS_LABEL[c.status]}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #eee;color:#475569;">${c.detail}</td>
          ${detailed ? `<td style="padding:10px 12px;border-bottom:1px solid #eee;color:#0f172a;">${c.fix || '—'}</td>` : ''}
        </tr>`
    )
    .join('');
}

function renderCheckTable(title, items, detailed, checkLabel, statusLabel, detailLabel, fixLabel) {
  return `
    <h2 style="font-size:16px;color:#0f172a;margin:24px 0 12px;">${title}</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${detailed ? `<thead><tr><th align="left" style="padding:0 12px 8px;font-size:11px;text-transform:uppercase;color:#94a3b8;">${checkLabel}</th><th align="left" style="padding:0 12px 8px;font-size:11px;text-transform:uppercase;color:#94a3b8;">${statusLabel}</th><th align="left" style="padding:0 12px 8px;font-size:11px;text-transform:uppercase;color:#94a3b8;">${detailLabel}</th><th align="left" style="padding:0 12px 8px;font-size:11px;text-transform:uppercase;color:#94a3b8;">${fixLabel}</th></tr></thead>` : ''}
      <tbody>${renderCheckRows(items, detailed)}</tbody>
    </table>`;
}

// Static email chrome (headings, labels, CTA copy) in English and Norwegian.
// The checks themselves (labels/details/fixes, generated in runOnPageAudit
// above) stay English-only in both -- translating every dynamic audit
// string is a larger follow-up, not scoped into this pass.
const EMAIL_STRINGS = {
  en: {
    summaryTitle: 'Your Free SEO & GEO Audit Report',
    detailedTitle: 'Your Full SEO & GEO Action Plan',
    overallScore: 'Overall Score',
    seoTableSummary: 'On-Page SEO Checks',
    seoTableDetailed: 'Your Full Action Plan -- On-Page SEO',
    geoTable: 'GEO / AI Search Readiness (ChatGPT, Claude, Perplexity)',
    checkCol: 'Check', statusCol: 'Status', detailCol: 'Detail', fixCol: 'How to fix it',
    perfTitle: 'Performance (mobile, via Google PageSpeed Insights)',
    perfUnavailable: (reason) => `Performance data was unavailable for this scan${reason ? ` (${reason})` : ''}.`,
    perfNote: "Live snapshot -- these can vary slightly between scans, same as Google's own PageSpeed Insights tool. The Overall Score above does not include them.",
    ctaText: "Want help fixing what's flagged above? <a href=\"https://aone.no/request-quote\" style=\"color:#e11d48;font-weight:700;\">Request a free quote</a> and we'll take it from here.",
    glimpseIntro: (attention, total) =>
      `We checked <strong>${total}</strong> on-page SEO and AI-readiness (GEO) signals for your site. <strong>${attention}</strong> of them need attention.`,
    glimpseNote: "This is a glimpse of your results, not the full report -- we're keeping the fix-by-fix detail for a quick call, so we can walk you through what matters most for your site specifically.",
    ctaButtonLabel: 'Get My Full Report & Book a Call',
  },
  no: {
    summaryTitle: 'Din gratis SEO- og GEO-revisjonsrapport',
    detailedTitle: 'Din fullstendige SEO- og GEO-handlingsplan',
    overallScore: 'Samlet score',
    seoTableSummary: 'SEO-sjekker på siden',
    seoTableDetailed: 'Din fullstendige handlingsplan -- SEO på siden',
    geoTable: 'GEO / AI-søkeklarhet (ChatGPT, Claude, Perplexity)',
    checkCol: 'Sjekk', statusCol: 'Status', detailCol: 'Detalj', fixCol: 'Slik fikser du det',
    perfTitle: 'Ytelse (mobil, via Google PageSpeed Insights)',
    perfUnavailable: (reason) => `Ytelsesdata var ikke tilgjengelig for denne skanningen${reason ? ` (${reason})` : ''}.`,
    perfNote: 'Direkte øyeblikksbilde -- disse kan variere litt mellom skanninger, akkurat som Googles eget PageSpeed Insights-verktøy. Den samlede scoren over inkluderer ikke disse tallene.',
    ctaText: 'Vil du ha hjelp til å fikse det som er markert over? <a href="https://aone.no/request-quote" style="color:#e11d48;font-weight:700;">Be om et gratis tilbud</a>, så tar vi det videre herfra.',
    glimpseIntro: (attention, total) =>
      `Vi sjekket <strong>${total}</strong> SEO- og AI-klarhets (GEO) signaler på siden din. <strong>${attention}</strong> av dem trenger oppmerksomhet.`,
    glimpseNote: 'Dette er et glimt av resultatene dine, ikke den fulle rapporten -- vi holder tilbake den detaljerte handlingsplanen til en kort samtale, slik at vi kan gå gjennom det som betyr mest for akkurat din nettside.',
    ctaButtonLabel: 'Få min fulle rapport & book et møte',
  },
};

const CTA_BUTTON_HTML = (label) => `
  <div style="text-align:center;margin-top:24px;">
    <a href="https://aone.no/request-quote" style="display:inline-block;background:linear-gradient(135deg,#e11d48,#f59e0b);color:#fff;font-weight:700;font-size:14px;padding:14px 28px;border-radius:999px;text-decoration:none;">
      ${label}
    </a>
  </div>`;

// The customer's email is deliberately a *glimpse*, not the full report --
// a full fix-by-fix breakdown (even without the explicit "how to fix it"
// column) tells a technical visitor everything they need to go fix it
// themselves, which defeats the point of a lead-generating free audit.
// Score + a one-line summary + a CTA to talk to us is the whole point.
// This returns bare inner content (no header/footer/outer container) --
// the caller wraps it the same way every other client email is wrapped,
// via sendClientEmail's shared branded template.
function buildSummaryReportHtml(report, s) {
  const { url, overallScore, onPageChecks, performance } = report;
  const attentionCount = onPageChecks.filter((c) => c.status !== 'pass').length;

  const perfSection = performance?.available
    ? `
      <h2 style="font-size:16px;color:#0f172a;margin:24px 0 10px;">${s.perfTitle}</h2>
      <p style="color:#475569;margin:0;">
        Performance: <strong>${performance.scores.performance ?? 'N/A'}</strong> &middot;
        SEO: <strong>${performance.scores.seo ?? 'N/A'}</strong> &middot;
        Accessibility: <strong>${performance.scores.accessibility ?? 'N/A'}</strong> &middot;
        Best Practices: <strong>${performance.scores.bestPractices ?? 'N/A'}</strong>
      </p>
      <p style="color:#94a3b8;font-size:11px;font-style:italic;margin:8px 0 0;">${s.perfNote}</p>`
    : `<p style="color:#94a3b8;font-style:italic;">${s.perfUnavailable(performance?.reason)}</p>`;

  return `
    <h1 style="font-size:20px;margin:0 0 4px;">${s.summaryTitle}</h1>
    <p style="color:#475569;margin:0 0 20px;word-break:break-all;">${url}</p>
    <div style="background:#0f172a;color:#fff;border-radius:16px;padding:20px;text-align:center;margin-bottom:20px;">
      <div style="font-size:12px;text-transform:uppercase;letter-spacing:2px;opacity:0.7;">${s.overallScore}</div>
      <div style="font-size:40px;font-weight:900;">${overallScore ?? 'N/A'}<span style="font-size:18px;">/100</span></div>
    </div>
    <p style="color:#0f172a;font-size:14px;margin:0 0 8px;">${s.glimpseIntro(attentionCount, onPageChecks.length)}</p>
    <p style="color:#94a3b8;font-size:12px;font-style:italic;margin:0 0 16px;">${s.glimpseNote}</p>
    ${perfSection}
    ${CTA_BUTTON_HTML(s.ctaButtonLabel)}
  `;
}

// The admin's email is the full fix-by-fix report, every time -- it needs
// its own header/footer (the same shared ones every other email uses)
// because, unlike the customer's summary, it's sent un-wrapped at a wider
// width to fit its tables.
function buildDetailedReportHtml(report, s) {
  const { url, overallScore, onPageChecks, performance } = report;
  const seoChecks = onPageChecks.filter((c) => c.category !== 'geo');
  const geoChecks = onPageChecks.filter((c) => c.category === 'geo');

  const perfSection = performance?.available
    ? `
      <h2 style="font-size:16px;color:#0f172a;margin:28px 0 12px;">${s.perfTitle}</h2>
      <p style="color:#475569;margin:0 0 12px;">
        Performance: <strong>${performance.scores.performance ?? 'N/A'}</strong> &middot;
        SEO: <strong>${performance.scores.seo ?? 'N/A'}</strong> &middot;
        Accessibility: <strong>${performance.scores.accessibility ?? 'N/A'}</strong> &middot;
        Best Practices: <strong>${performance.scores.bestPractices ?? 'N/A'}</strong>
      </p>
      <p style="color:#475569;margin:0;">
        LCP: <strong>${performance.vitals.lcp ?? 'N/A'}</strong> &middot;
        CLS: <strong>${performance.vitals.cls ?? 'N/A'}</strong> &middot;
        Total Blocking Time: <strong>${performance.vitals.tbt ?? 'N/A'}</strong>
      </p>
      <p style="color:#94a3b8;font-size:11px;font-style:italic;margin:8px 0 0;">${s.perfNote}</p>`
    : `<p style="color:#94a3b8;font-style:italic;">${s.perfUnavailable(performance?.reason)}</p>`;

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:800px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
    ${renderEmailHeader()}
    <div style="padding:24px;color:#0f172a;">
      <h1 style="font-size:22px;margin:0 0 4px;">${s.detailedTitle}</h1>
      <p style="color:#475569;margin:0 0 24px;word-break:break-all;">${url}</p>
      <div style="background:#0f172a;color:#fff;border-radius:16px;padding:20px;text-align:center;margin-bottom:24px;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:2px;opacity:0.7;">${s.overallScore}</div>
        <div style="font-size:40px;font-weight:900;">${overallScore ?? 'N/A'}<span style="font-size:18px;">/100</span></div>
      </div>
      ${renderCheckTable(s.seoTableDetailed, seoChecks, true, s.checkCol, s.statusCol, s.detailCol, s.fixCol)}
      ${renderCheckTable(s.geoTable, geoChecks, true, s.checkCol, s.statusCol, s.detailCol, s.fixCol)}
      ${perfSection}
      <p style="margin-top:28px;color:#475569;font-size:13px;">${s.ctaText}</p>
      ${SEO_CARE_PITCH_HTML}
    </div>
    ${renderEmailFooter()}
  </div>`;
}

export function buildReportEmailHtml(report, { tier = 'summary', lang = 'en' } = {}) {
  const s = EMAIL_STRINGS[lang] || EMAIL_STRINGS.en;
  return tier === 'detailed' ? buildDetailedReportHtml(report, s) : buildSummaryReportHtml(report, s);
}
