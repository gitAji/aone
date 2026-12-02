"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaCheck, FaArrowRight } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
import { packages } from "@/app/data/packages";

// The three main tiers (packages[3..] are add-ons, not shown here) --
// condensed cards with a link to the full /pricing page for the complete
// feature breakdown, voucher codes, and checkout.
const MAIN_TIERS = packages.slice(0, 3);

const PricingTeaser = () => {
  const { language } = useLanguage();
  const isNo = language === "no";

  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-950" aria-labelledby="pricing-teaser-heading">
      <div className="container mx-auto px-4">
        <header className="text-center mb-16 max-w-2xl mx-auto">
          <p className="text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-3">
            {isNo ? "Priser" : "Pricing"}
          </p>
          <h2 id="pricing-teaser-heading" className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-5 tracking-tight font-clash">
            {isNo ? "Enkle, transparente pakker" : "Simple, transparent packages"}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 font-medium">
            {isNo
              ? "Fastpris, ingen skjulte kostnader. Se full oversikt og alle tillegg på prissiden."
              : "Fixed price, no hidden costs. See the full breakdown and add-ons on the pricing page."}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {MAIN_TIERS.map((pkg, i) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`relative flex flex-col rounded-3xl p-8 border transition-all duration-300 hover:-translate-y-1 ${
                pkg.recommended
                  ? "bg-slate-900 dark:bg-slate-900 border-rose-500 shadow-2xl shadow-rose-500/20 md:scale-105"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm"
              }`}
            >
              {pkg.recommended && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full">
                  {isNo ? "Mest populær" : "Most Popular"}
                </span>
              )}

              <h3 className={`text-lg font-bold mb-1 ${pkg.recommended ? "text-white" : "text-slate-900 dark:text-white"}`}>
                {pkg.name}
              </h3>
              <div className="mb-4">
                {pkg.isCustom ? (
                  <span className={`text-3xl font-black ${pkg.recommended ? "text-white" : "text-slate-900 dark:text-white"}`}>
                    {isNo ? "Tilpasset" : "Custom"}
                  </span>
                ) : (
                  <>
                    <span className={`text-3xl font-black ${pkg.recommended ? "text-white" : "text-slate-900 dark:text-white"}`}>
                      {pkg.price.toLocaleString()} NOK
                    </span>
                  </>
                )}
              </div>

              <ul className="space-y-2.5 mb-8 flex-grow">
                {pkg.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <FaCheck className={`mt-0.5 text-xs shrink-0 ${pkg.recommended ? "text-rose-400" : "text-rose-500"}`} />
                    <span className={pkg.recommended ? "text-slate-300" : "text-slate-600 dark:text-slate-300"}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/pricing"
                className={`flex items-center justify-center gap-2 py-3 rounded-full font-bold text-sm transition-all duration-300 ${
                  pkg.recommended
                    ? "bg-white text-slate-900 hover:bg-rose-50"
                    : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                }`}
              >
                {isNo ? "Se detaljer" : "See details"}
                <FaArrowRight className="text-xs" />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/pricing" className="inline-flex items-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400 hover:gap-3 transition-all duration-300">
            {isNo ? "Se alle pakker og tillegg" : "View all packages and add-ons"}
            <FaArrowRight className="text-xs" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PricingTeaser;
