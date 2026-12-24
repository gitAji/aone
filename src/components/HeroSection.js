"use client";
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from "@/context/LanguageContext";
import { FaArrowRight, FaChevronDown, FaShieldAlt } from "react-icons/fa";
import AnimatedGrid from "./AnimatedGrid";

// Renders the marked word (preceded by |) in a light pastel accent color --
// "We" (the part before the marker) stays the heading's plain dark color,
// unchanged; only the rest gets the soft accent tint.
const HighlightedText = ({ text }) => {
  if (!text) return null;

  const parts = text.split('|');
  if (parts.length > 1) {
    const [before, after] = parts;
    return (
      <>
        {before}
        <span className="text-rose-300 dark:text-rose-300">{after}</span>
      </>
    );
  }

  return <>{text}</>;
};

// A single, calm crossfade between phrases -- no letter-by-letter typing
// effect and no blinking cursor, so the heading reads as plain, settled
// text rather than something still "animating in". Sized up from the
// original 3xl/4xl/5xl scale for more presence/high-end weight, still
// plain (no gradient fill).
const Title = ({ text }) => (
  <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-slate-900 dark:text-white font-satoshi">
    <HighlightedText text={text} />
  </h1>
);

// Small tracked-out kicker label above the headline -- a quiet, premium
// "editorial" detail common on high-end agency sites, reusing copy that
// was already in the translations but unused anywhere.
const Eyebrow = ({ tagline, inspire }) => {
  if (!tagline) return null;
  return (
    <div className="flex items-center gap-2 mb-5 text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
      <span className="w-1.5 h-1.5 rounded-full bg-rose-400" aria-hidden="true" />
      <span>
        {tagline}
        {inspire ? ` ${inspire}` : ""}
      </span>
    </div>
  );
};

const HeroSection = ({ isHomePage = false, title, subtitle }) => {
  const { t, language } = useLanguage();
  const pathname = usePathname();
  const [index, setIndex] = useState(0);

  const phrases = t('hero.phrases') || [];

  useEffect(() => {
    if (isHomePage && phrases.length > 0) {
      const interval = setInterval(
        () => setIndex((prev) => (prev + 1) % phrases.length),
        5000 // Increased time to allow typing to finish and be read
      );
      return () => clearInterval(interval);
    }
  }, [isHomePage, phrases.length]);

  return (
    <section className={`relative flex items-center justify-center overflow-hidden ${isHomePage ? 'min-h-[100vh] pt-40 md:pt-40 pb-40' : 'pt-40 pb-20 md:pt-48 md:pb-24'} bg-slate-50 dark:bg-[#020617]`}>
      
      {/* Calm, mostly-neutral backdrop -- the AnimatedGrid's quiet dotted
          network plus a single soft, barely-there warm-gray wash (no
          saturated multi-color gradient blobs), closer to a plain
          Scandinavian canvas than a "color bomb". */}
      <AnimatedGrid />
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-slate-300/20 dark:bg-slate-700/10 blur-[120px]" />
      </div>

      <div className="container mx-auto px-6 relative z-10 w-full max-w-5xl flex justify-center items-center text-center">
        <motion.div
          className="flex flex-col items-center justify-center w-full"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {isHomePage ? (
            <>
              <Eyebrow tagline={t('hero.tagline')} inspire={t('hero.inspire')} />

              {/* Plain crossfade between phrases -- no typing effect, no
                  blinking cursor. */}
              <div className="h-24 md:h-32 flex items-center justify-center mb-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${language}-${index}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Title text={phrases[index] || ""} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Subtitle -- smaller and tighter on mobile, where the full
                  two-sentence copy at the desktop size wrapped to 4+ lines
                  and crowded everything below it. */}
              <p className="text-base sm:text-xl md:text-2xl text-slate-600 dark:text-slate-400 max-w-3xl mb-8 leading-snug sm:leading-relaxed font-medium px-2 sm:px-0">
                {t('hero.subtitle')}
              </p>

              {/* Primary CTA: solid, no gradient/shimmer, but given one
                  deliberately squared corner (instead of a plain full
                  pill) so it has its own silhouette -- a small, quiet
                  "designed" detail rather than a generic rounded button --
                  plus the arrow nudging out on hover as its only motion.
                  Paired with the same plain text link as before. */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-8 w-full sm:w-auto">
                <Link
                  href="/request-quote"
                  className="group/cta w-full sm:w-auto px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl rounded-bl-md font-semibold text-lg tracking-tight hover:opacity-90 active:opacity-80 transition-opacity duration-200 flex items-center justify-center gap-2.5"
                >
                  {t('requestQuote') || "Get Free Quote"}
                  <FaArrowRight className="text-base transition-transform duration-300 group-hover/cta:translate-x-1" />
                </Link>
                <Link
                  href="/pricing"
                  className="group/link text-lg font-medium text-slate-900 dark:text-white flex items-center gap-1.5"
                >
                  View Pricing
                  <FaArrowRight className="text-sm transition-transform duration-200 group-hover/link:translate-x-1" />
                </Link>
              </div>

              {/* Risk-reversal + social proof directly under the CTA --
                  reduces the perceived risk of clicking and backs the pitch
                  with real numbers already shown elsewhere (About page
                  stats), instead of asking for trust on copy alone. */}
              <p className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <FaShieldAlt className="text-rose-500 text-xs shrink-0" />
                {t('hero.riskReversal')}
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px] text-slate-600 dark:text-slate-400">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <span>Protected by <strong className="font-bold text-slate-700 dark:text-slate-300">Cloudflare</strong></span>
              </div>
            </>
          ) : (
            <>
              {/* Inner Page Layout -- plain solid heading, matching the
                  homepage hero's calmer treatment (no gradient fill). */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-slate-900 dark:text-white font-satoshi mb-6 break-words"
              >
                {title}
              </motion.h1>
              {subtitle && (
                <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed font-medium">
                  {subtitle}
                </p>
              )}
              {pathname?.startsWith('/services/') && pathname !== '/services' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="mt-8"
                >
                  {/* Same calm, solid CTA treatment as the homepage hero --
                      no gradient/shimmer -- for visual consistency. */}
                  <Link
                    href="/pricing"
                    className="group/cta inline-flex items-center justify-center gap-2.5 px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl rounded-bl-md font-semibold text-lg tracking-tight hover:opacity-90 active:opacity-80 transition-opacity duration-200"
                  >
                    View Packages
                    <FaArrowRight className="text-base transition-transform duration-300 group-hover/cta:translate-x-1" />
                  </Link>
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      </div>

      {/* Scroll-down affordance for homepage -- same bordered-circle design
          on every breakpoint, per request (the earlier mobile-only filled
          gradient version was reverted). */}
      {isHomePage && (
        <motion.div
          className="absolute bottom-12 left-1/2 transform -translate-x-1/2 cursor-pointer z-20 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          onClick={() => window.scrollTo({ top: window.innerHeight - 80, behavior: "smooth" })}
        >
          <span className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-10 h-10 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 text-slate-400 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm"
          >
            <FaChevronDown className="text-xs" />
          </motion.div>
        </motion.div>
      )}
    </section>
  );
};

export default HeroSection;