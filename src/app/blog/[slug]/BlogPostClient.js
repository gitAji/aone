"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FaEnvelope, FaPhone, FaArrowLeft } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import MailLink from "@/components/MailLink";

const STRINGS = {
  en: {
    back: "Back to Blog",
    related: "More from the blog",
    by: "By",
    ctaTitle: "Need help with this?",
    ctaBody: "Aone builds websites, AI automation and IT solutions for businesses in Bergen and across Norway. Get in touch and we'll walk you through it.",
    ctaButton: "Contact us",
    sideCtaTitle: "Free SEO & GEO Audit",
    sideCtaBody: "See where your site stands today -- score, quick wins, and what to fix first. No obligation.",
    sideCtaButton: "Get my free audit",
  },
  no: {
    back: "Tilbake til Blogg",
    related: "Mer fra bloggen",
    by: "Av",
    ctaTitle: "Trenger du hjelp med dette?",
    ctaBody: "Aone bygger nettsider, AI-automatisering og IT-løsninger for bedrifter i Bergen og i hele Norge. Ta kontakt, så går vi gjennom det sammen.",
    ctaButton: "Ta kontakt",
    sideCtaTitle: "Gratis SEO- og GEO-sjekk",
    sideCtaBody: "Se hvor nettsiden din står i dag -- score, raske gevinster og hva som bør fikses først. Helt uforpliktende.",
    sideCtaButton: "Få min gratis sjekk",
  },
};

function formatDate(isoDate, lang) {
  if (!isoDate) return "";
  try {
    return new Date(isoDate).toLocaleDateString(lang === "no" ? "nb-NO" : "en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

const BlogPostClient = ({ article, relatedArticles = [] }) => {
  const { language } = useLanguage();
  const s = STRINGS[language] || STRINGS.en;

  return (
    // Page backdrop stays theme-aware (dark in dark mode, like the rest of
    // the site); the article itself is a fixed white "paper" sheet floating
    // on it regardless of theme -- a deliberate reading-mode exception, like
    // an e-reader or print view, for maximum contrast on long-form text.
    // Uses the dedicated .blog-paper-* classes (not Tailwind's bg-white/
    // text-slate-900) because globals.css has blanket ".dark .bg-white"
    // etc. overrides that repaint those utilities dark site-wide -- this
    // card needs to stay white even when .dark is set on <html>.
    // pt-44: the header's logo renders at 120px tall on md+ screens (vs. 56px
    // on mobile), making the fixed header itself ~157px tall there -- a
    // smaller top padding left only a few px of real clearance in testing.
    <article className="bg-gray-100 dark:bg-slate-950 min-h-screen pt-44 pb-20">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* A real button (padding, border, background) rather than a bare
            text link sitting right under the fixed header -- bigger hit
            target, and extra top margin (pt-44 on the page, mb-8 here)
            gives real breathing room below the header instead of relying
            on padding alone being exactly right. */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:border-rose-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors mb-8"
        >
          <FaArrowLeft className="text-xs" />
          {s.back}
        </Link>

        {/* Two columns on large screens: the article on the left, a
            persistent (sticky) CTA alongside it on the right. On mobile/
            tablet the side CTA isn't shown -- the end-of-article CTA
            below the content covers that case there. */}
        <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 lg:items-start">
          <div className="blog-paper">
            {article.cover && (
              // Shows the whole cover image at its own aspect ratio --
              // no fixed-height crop box (the previous h-64/h-96 + fill +
              // object-cover combination cropped the top/bottom off of
              // images that weren't exactly that shape).
              <Image
                src={article.cover.url}
                alt={article.cover.alt || article.title[language]}
                width={article.cover.width}
                height={article.cover.height}
                className="w-full h-auto"
                sizes="(max-width: 1024px) 100vw, 800px"
                priority
              />
            )}

            <div className="blog-paper-body">
              {/* Heading block, visually separated from the body below by
                  its own spacing + a divider, rather than running straight
                  into the first paragraph. */}
              <header className="blog-paper-header">
                <h1 className="blog-paper-title">{article.title[language]}</h1>
                <p className="blog-paper-meta">
                  {article.author && `${s.by} ${article.author}`}
                  {article.author && article.publishedDate && " · "}
                  {formatDate(article.publishedDate, language)}
                </p>
              </header>

              <div className="blog-paper-divider">
                <div
                  className="blog-content"
                  dangerouslySetInnerHTML={{ __html: article.contentHtml[language] }}
                />
              </div>

              {/* End-of-article contact card -- a reader who finishes an IT
                  article is a warm lead; give them an immediate, visible way
                  to reach Aone instead of relying only on the global footer. */}
              <div className="blog-paper-cta">
                <h2 className="blog-paper-cta-title">{s.ctaTitle}</h2>
                <p className="blog-paper-cta-body">{s.ctaBody}</p>
                <div className="flex flex-wrap items-center gap-6 mb-6">
                  <MailLink
                    className="blog-paper-contact-link group"
                    textClassName="text-sm font-bold group-hover:text-rose-500 transition-colors"
                    icon={<FaEnvelope className="text-rose-500" />}
                  />
                  <a href="tel:40071654" className="blog-paper-contact-link group">
                    <FaPhone className="text-rose-500" />
                    <span className="text-sm font-bold group-hover:text-rose-500 transition-colors">400 71 654</span>
                  </a>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-rose-600 hover:bg-rose-700 transition-colors text-white font-bold text-sm px-6 py-3 hover:opacity-90 transition-opacity"
                >
                  {s.ctaButton}
                </Link>
              </div>
            </div>
          </div>

          <aside className="hidden lg:block sticky top-32">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg shadow-slate-900/10">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{s.sideCtaTitle}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-5">{s.sideCtaBody}</p>
              <Link
                href="/free-seo-audit"
                className="block text-center rounded-full bg-rose-600 hover:bg-rose-700 transition-colors text-white font-bold text-sm px-6 py-3 hover:opacity-90 transition-opacity mb-4"
              >
                {s.sideCtaButton}
              </Link>
              <div className="flex flex-col gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <MailLink
                  className="flex items-center gap-2 text-slate-700 dark:text-slate-300 group"
                  textClassName="text-sm font-semibold group-hover:text-rose-500 transition-colors"
                  icon={<FaEnvelope className="text-rose-500 text-sm" />}
                />
                <a href="tel:40071654" className="flex items-center gap-2 text-slate-700 dark:text-slate-300 group">
                  <FaPhone className="text-rose-500 text-sm" />
                  <span className="text-sm font-semibold group-hover:text-rose-500 transition-colors">400 71 654</span>
                </a>
              </div>
            </div>

            {/* Same related-posts list as the bottom-of-article grid, but
                reachable without scrolling all the way down -- right under
                the CTA card in the sticky sidebar. */}
            {relatedArticles.length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-lg shadow-slate-900/10">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-4">
                  {s.related}
                </h2>
                <div className="flex flex-col gap-4">
                  {relatedArticles.map((related) => (
                    <Link
                      key={related.slug}
                      href={`/blog/${related.slug}`}
                      className="group flex items-center gap-3"
                    >
                      <div className="relative w-14 h-14 shrink-0 rounded-lg overflow-hidden">
                        {related.cover ? (
                          <Image
                            src={related.cover.url}
                            alt={related.cover.alt || related.title}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-blue-600 to-slate-900 flex items-center justify-center">
                            <span className="text-white/90 font-bold text-xs">IT</span>
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-rose-500 transition-colors leading-snug line-clamp-2">
                        {related.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Cross-links each post to a few others -- previously every
            article only linked back to /blog, leaving each post with just
            one inbound internal link (an Ahrefs audit flagged this). */}
        {relatedArticles.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{s.related}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedArticles.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  className="group block bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative w-full h-32">
                    {related.cover ? (
                      <Image
                        src={related.cover.url}
                        alt={related.cover.alt || related.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-600 to-slate-900 flex items-center justify-center">
                        <span className="text-white/90 font-bold text-2xl">IT</span>
                      </div>
                    )}
                  </div>
                  <p className="p-4 text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-rose-500 transition-colors">
                    {related.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogPostClient;
