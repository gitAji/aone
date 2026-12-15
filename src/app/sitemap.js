import projects from "@/app/data/projects";
import products from "@/app/data/products";
import locations from "@/app/data/locations";
import { vacancies } from "@/app/data/vacancies";
import { getItArticles } from "@/lib/newsroom";

export default async function sitemap() {
  const baseUrl = "https://aone.no";
  const staticPages = [
    "/",
    "/about",
    "/contact",
    "/design-requirements",
    "/feedback",
    "/free-consultation",
    "/free-seo-audit",
    "/pricing",
    "/careers",
    "/services",
    "/services/web-solution",
    "/services/ai-solution",
    "/services/marketing",
    "/services/online-store",
    "/services/photography",
    "/services/videography",
    "/seo",
    "/ai-automatisering",
    "/references",
    "/products",
    "/referral",
    "/request-quote",
    "/support",
    "/privacy-policy",
    "/disclaimer",
    "/terms-and-conditions",
    "/accessibility-statement",
    "/cookie-policy",
    "/blog",
  ];

  const projectPages = projects.map((project) => project.projectLink);
  const productPages = products.map((product) => product.projectLink);
  const vacancyPages = vacancies.map((vacancy) => `/careers/${vacancy.id}`);
  const locationPages = locations.map((location) => `/locations/${location.slug}`);

  const allStaticPages = [
    ...staticPages,
    ...projectPages,
    ...productPages,
    ...vacancyPages,
    ...locationPages,
  ];

  const staticUrls = allStaticPages.map((page) => ({
    url: `${baseUrl}${page}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: page === "/" ? 1.0 : 0.8,
  }));

  // Fetched from the external newsroom CMS -- if it's unreachable at build
  // time, getItArticles already returns an empty list rather than throwing,
  // so the sitemap still generates (just without blog post entries).
  const { articles } = await getItArticles({ pageSize: 100 });
  const blogUrls = articles.map((article) => ({
    url: `${baseUrl}/blog/${article.slug}`,
    lastModified: article.updatedAt ? new Date(article.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticUrls, ...blogUrls];
}
