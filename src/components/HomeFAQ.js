"use client";
import React, { useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/lib/translations";

// The FAQPage schema mirrors the Norwegian copy specifically (not the
// active `language`) -- the server always renders Norwegian first (see
// LanguageContext), so the structured data has to match what's actually
// in the initial HTML rather than drift with a client-side toggle.
const faqSchemaItems = translations.no.homeFaq.items;

const HomeFAQ = () => {
  const { t, language } = useLanguage();
  const isNo = language === "no";
  const [openIndex, setOpenIndex] = useState(0);
  const faq = t("homeFaq");
  const items = faq?.items || [];

  return (
    <section className="py-24 bg-white dark:bg-slate-950" aria-labelledby="home-faq-heading">
      {/* Plain <script>, not next/script -- see layout.js's schema-script
          for why: JSON-LD needs to be in the raw server-rendered HTML. */}
      <script
        id="home-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqSchemaItems.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.a,
              },
            })),
          }),
        }}
      />
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-12 lg:gap-16">
          {/* Left column -- sticky intro + a direct way out for anyone
              whose question isn't answered below. */}
          <header className="lg:sticky lg:top-32 lg:self-start text-center lg:text-left">
            <h2
              id="home-faq-heading"
              className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4 font-clash"
            >
              {faq?.title}
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">{faq?.subtitle}</p>
            <Link
              href="/contact"
              className="group hidden lg:inline-flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400 hover:gap-3 transition-all duration-300"
            >
              {isNo ? "Fortsatt spørsmål? Kontakt oss" : "Still have questions? Contact us"}
              <FaArrowRight className="text-xs" />
            </Link>
          </header>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {items.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={item.q} className="py-5">
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="font-bold text-slate-900 dark:text-white text-lg">
                    {item.q}
                  </span>
                  <span
                    className={`text-rose-500 text-2xl flex-shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                {/* The answer stays mounted in the DOM at all times -- for
                    search engines and the FAQPage schema above to match,
                    only its visual height/opacity is toggled, it's never
                    removed the way the shared Accordion component does it. */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <div className="overflow-hidden">
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          </div>

          <Link
            href="/contact"
            className="group inline-flex lg:hidden items-center justify-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400 -mt-4"
          >
            {isNo ? "Fortsatt spørsmål? Kontakt oss" : "Still have questions? Contact us"}
            <FaArrowRight className="text-xs" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeFAQ;
