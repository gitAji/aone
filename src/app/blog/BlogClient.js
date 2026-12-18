"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import HeroSection from "@/components/HeroSection";
import CTASection from "@/components/CTA";
import NewsletterSignup from "@/components/NewsletterSignup";
import { useLanguage } from "@/context/LanguageContext";

const STRINGS = {
  en: {
    title: "Blog",
    subtitle: "IT news, technology trends and insight for businesses in Bergen and Norway.",
    empty: "No IT news published yet -- check back soon.",
    readMore: "Read more",
  },
  no: {
    title: "Blogg",
    subtitle: "IT-nyheter, teknologitrender og innsikt for bedrifter i Bergen og Norge.",
    empty: "Ingen IT-nyheter publisert ennå -- kom tilbake snart.",
    readMore: "Les mer",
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

const BlogClient = ({ articles }) => {
  const { language } = useLanguage();
  const s = STRINGS[language] || STRINGS.en;

  return (
    <div className="blog-page bg-gray-50 dark:bg-slate-950 min-h-screen">
      <HeroSection title={s.title} subtitle={s.subtitle} />

      <section className="py-16 bg-gray-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4">
          {articles.length === 0 ? (
            <p className="text-center text-slate-500 dark:text-slate-400 py-16">{s.empty}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {articles.map((article) => (
                <Link href={`/blog/${article.slug}`} key={article.slug}>
                  <div className="relative bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden transform transition duration-500 hover:scale-105 hover:shadow-xl cursor-pointer border border-slate-100 dark:border-slate-700 h-full flex flex-col">
                    <div className="relative w-full h-52">
                      {article.cover ? (
                        <Image
                          src={article.cover.url}
                          alt={article.cover.alt || article.title[language]}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-600 to-slate-900 flex items-center justify-center">
                          <span className="text-white/90 font-bold text-4xl tracking-wide">IT</span>
                        </div>
                      )}
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      {article.publishedDate && (
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                          {formatDate(article.publishedDate, language)}
                        </p>
                      )}
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {article.title[language]}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 flex-1">
                        {article.excerpt[language]}
                      </p>
                      <span className="text-blue-600 dark:text-rose-400 font-medium hover:underline">
                        {s.readMore} →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <NewsletterSignup source="blog" />

      {/* The blog exists for SEO/GEO reach, not as the destination -- a
          reader who came for the IT news should still see a clear path to
          becoming an inquiry, same closing CTA as the rest of the site. */}
      <CTASection />
    </div>
  );
};

export default BlogClient;
