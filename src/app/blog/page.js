import { getItArticles } from '@/lib/newsroom';
import { translateArticleToNorwegian } from '@/lib/newsroomTranslate';
import BlogClient from './BlogClient';

// Matches the site's SSR default (<html lang="no">) -- see references/[slug]/page.js.
const SSR_LANG = 'no';

export const metadata = {
  title: 'Blogg | IT-nyheter og teknologi | Aone',
  description: 'Aones blogg med IT-nyheter, teknologitrender og innsikt for bedrifter i Bergen og Norge.',
  alternates: { canonical: 'https://aone.no/blog' },
  openGraph: {
    title: 'Blogg | Aone',
    description: 'IT-nyheter, teknologitrender og innsikt for bedrifter i Bergen og Norge.',
    url: 'https://aone.no/blog',
    type: 'website',
    images: [{ url: '/images/og-image.jpg', width: 1200, height: 630, alt: 'Aone Blogg' }],
  },
};

export default async function BlogPage() {
  const { articles } = await getItArticles({ pageSize: 12 });

  const bilingualArticles = await Promise.all(
    articles.map(async (article) => {
      const no = await translateArticleToNorwegian(article);
      return {
        slug: article.slug,
        cover: article.cover,
        publishedDate: article.publishedDate,
        title: { en: article.title, no: no?.title || article.title },
        excerpt: { en: article.excerpt, no: no?.excerpt || article.excerpt },
      };
    })
  );

  const listJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Aone Blogg',
    url: 'https://aone.no/blog',
    blogPost: bilingualArticles.map((a) => ({
      '@type': 'BlogPosting',
      headline: a.title[SSR_LANG],
      url: `https://aone.no/blog/${a.slug}`,
      datePublished: a.publishedDate,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      <BlogClient articles={bilingualArticles} />
    </>
  );
}
