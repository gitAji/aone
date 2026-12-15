"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { FaEnvelope, FaPhone } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import MailLink from "@/components/MailLink";

const STRINGS = {
  en: {
    back: "← Back to Blog",
    ctaTitle: "Need help with this?",
    ctaBody: "Aone builds websites, AI automation and IT solutions for businesses in Bergen and across Norway. Get in touch and we'll walk you through it.",
    ctaButton: "Contact us",
  },
  no: {
    back: "← Tilbake til Blogg",
    ctaTitle: "Trenger du hjelp med dette?",
    ctaBody: "Aone bygger nettsider, AI-automatisering og IT-løsninger for bedrifter i Bergen og i hele Norge. Ta kontakt, så går vi gjennom det sammen.",
    ctaButton: "Ta kontakt",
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

const BlogPostClient = ({ article }) => {
  const { language } = useLanguage();
  const s = STRINGS[language] || STRINGS.en;

  return (
    <article className="bg-white dark:bg-slate-950 min-h-screen py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link href="/blog" className="text-blue-600 dark:text-rose-400 font-medium hover:underline mb-8 inline-block">
          {s.back}
        </Link>

        {/* Heading block, visually separated from the body below by its
            own spacing + a divider, rather than running straight into
            the first paragraph. */}
        <header className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-3">
            {article.title[language]}
          </h1>
          {article.publishedDate && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {formatDate(article.publishedDate, language)}
            </p>
          )}
        </header>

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

        <div className="border-t border-slate-200 dark:border-slate-800 pt-10">
          <div
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: article.contentHtml[language] }}
          />
        </div>

        {/* End-of-article contact card -- a reader who finishes an IT
            article is a warm lead; give them an immediate, visible way
            to reach Aone instead of relying only on the global footer. */}
        <div className="mt-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{s.ctaTitle}</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">{s.ctaBody}</p>
          <div className="flex flex-wrap items-center gap-6 mb-6">
            <MailLink
              className="flex items-center gap-2 text-gray-900 dark:text-white group"
              textClassName="text-sm font-bold group-hover:text-rose-500 transition-colors"
              icon={<FaEnvelope className="text-rose-500" />}
            />
            <a href="tel:40071654" className="flex items-center gap-2 text-gray-900 dark:text-white group">
              <FaPhone className="text-rose-500" />
              <span className="text-sm font-bold group-hover:text-rose-500 transition-colors">400 71 654</span>
            </a>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold text-sm px-6 py-3 hover:opacity-90 transition-opacity"
          >
            {s.ctaButton}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogPostClient;
