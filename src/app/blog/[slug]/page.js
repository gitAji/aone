import { permanentRedirect } from 'next/navigation';
import { getItArticleBySlug, getItArticles } from '@/lib/newsroom';
import { translateArticleToNorwegian } from '@/lib/newsroomTranslate';
import { buildPageTitle, truncateMetaDescription } from '@/lib/projectText';
import BlogPostClient from './BlogPostClient';

// Matches the site's SSR default (<html lang="no">) -- see references/[slug]/page.js.
const SSR_LANG = 'no';

// Not prerendered at build time -- this is externally-sourced CMS content
// that changes independently of a deploy. Rendered (and cached per
// BLOG_REVALIDATE_SECONDS) on first request instead.
export const dynamicParams = true;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getItArticleBySlug(slug);
  if (!article) {
    return { title: 'Artikkel ikke funnet | Aone' };
  }

  const no = await translateArticleToNorwegian(article);
  const title = no?.title || article.title;
  const description = truncateMetaDescription(no?.excerpt || article.excerpt);
  const url = `https://aone.no/blog/${slug}`;

  return {
    title: buildPageTitle(title, ' | Aone Blogg'),
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: 'article',
      url,
      publishedTime: article.publishedDate,
      modifiedTime: article.updatedAt,
      images: article.cover ? [{ url: article.cover.url, width: article.cover.width, height: article.cover.height, alt: title }] : [{ url: '/images/og-image.jpg', width: 1200, height: 630, alt: title }],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const article = await getItArticleBySlug(slug);

  if (!article) {
    // Legacy slugs from the old (pre-Strapi) blog, and any other unmatched
    // slug, 301 to the blog index instead of 404ing -- the old blog's
    // catch-all redirect used to send these to the homepage; now that
    // /blog is a real content hub, the index is the better landing spot.
    permanentRedirect('/blog');
  }

  const [no, { articles: allArticles }] = await Promise.all([
    translateArticleToNorwegian(article),
    getItArticles({ pageSize: 6 }),
  ]);
  const bilingual = {
    slug: article.slug,
    cover: article.cover,
    author: article.author,
    publishedDate: article.publishedDate,
    title: { en: article.title, no: no?.title || article.title },
    excerpt: { en: article.excerpt, no: no?.excerpt || article.excerpt },
    contentHtml: { en: article.contentHtml, no: no?.contentHtml || article.contentHtml },
  };

  // Cross-links each post to a few others -- previously every article only
  // linked back to /blog, giving each one just a single inbound internal
  // link (an Ahrefs audit flagged this on every published post).
  const relatedArticles = allArticles
    .filter((a) => a.slug !== slug)
    .slice(0, 3)
    .map((a) => ({ slug: a.slug, title: a.title, cover: a.cover }));

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: bilingual.title[SSR_LANG],
    description: bilingual.excerpt[SSR_LANG],
    image: article.cover?.url || 'https://aone.no/images/og-image.jpg',
    datePublished: article.publishedDate,
    dateModified: article.updatedAt,
    author: { '@type': 'Person', name: article.author },
    publisher: { '@id': 'https://aone.no/#organization' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://aone.no/blog/${slug}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <BlogPostClient article={bilingual} relatedArticles={relatedArticles} />
    </>
  );
}
