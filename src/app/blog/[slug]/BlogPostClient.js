"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

const STRINGS = {
  en: { back: "← Back to Blog" },
  no: { back: "← Tilbake til Blogg" },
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

const BlogPostClient = ({ article }) => {
  const { language } = useLanguage();
  const s = STRINGS[language] || STRINGS.en;

  return (
    <article className="bg-white dark:bg-slate-950 min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link href="/blog" className="text-blue-600 dark:text-rose-400 font-medium hover:underline mb-8 inline-block">
          {s.back}
        </Link>

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
          {article.title[language]}
        </h1>
        {article.publishedDate && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
            {formatDate(article.publishedDate, language)}
          </p>
        )}

        {article.cover && (
          <div className="relative w-full h-72 md:h-96 rounded-lg overflow-hidden mb-10">
            <Image
              src={article.cover.url}
              alt={article.cover.alt || article.title[language]}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          </div>
        )}

        <div
          className="blog-content"
          dangerouslySetInnerHTML={{ __html: article.contentHtml[language] }}
        />
      </div>
    </article>
  );
};

export default BlogPostClient;
