"use client";
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from "@/context/LanguageContext";
import { FaArrowRight, FaChevronDown, FaShieldAlt } from "react-icons/fa";
import AnimatedGrid from "./AnimatedGrid";
import ProjectsShowcase from "./ProjectsShowcase";

// Renders the marked word (preceded by |) in a single, solid, muted accent
// color -- no gradient, no spring/bounce -- a quiet underline of emphasis
// rather than a flashy highlight, in keeping with a calmer, Scandinavian-
// style hero (plain type, one restrained accent, no motion on the text).
const HighlightedText = ({ text }) => {
  if (!text) return null;

  const parts = text.split('|');
  if (parts.length > 1) {
    const [before, after] = parts;
    return (
      <>
        {before}
        <span className="text-rose-500 dark:text-rose-400">{after}</span>
      </>
    );
  }

  return <>{text}</>;
};

// A single, calm crossfade between phrases -- no letter-by-letter typing
// effect and no blinking cursor, so the heading reads as plain, settled
// text rather than something still "animating in".
const Title = ({ text }) => (
  <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] text-slate-900 dark:text-white font-satoshi">
    <HighlightedText text={text} />
  </h1>
);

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
    <section className={`relative flex items-center justify-center overflow-hidden ${isHomePage ? 'min-h-[100vh] pt-40 md:pt-40 pb-40' : 'min-h-[60vh] pt-32'} bg-slate-50 dark:bg-[#020617]`}>
      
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

              {/* Plain crossfade between phrases -- no typing effect, no
                  blinking cursor. */}
              <div className="h-20 md:h-28 flex items-center justify-center mb-6">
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
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                {t('hero.trustStats')}
              </p>

              <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px] text-slate-600 dark:text-slate-400">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
                <span>Protected by <strong className="font-bold text-slate-700 dark:text-slate-300">Cloudflare</strong></span>
              </div>

              {/* Rotating project pills -- hidden on mobile, where they
                  pushed the hero past a comfortable scroll length on top
                  of the subtitle, CTAs and trust line already there. */}
              <div className="hidden sm:block">
                <ProjectsShowcase />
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
                  <Link 
                    href="/pricing" 
                    className="relative inline-flex items-center justify-center gap-3 px-10 py-4 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 bg-[length:200%_auto] text-white rounded-full font-black tracking-wide uppercase shadow-lg shadow-rose-500/20 hover:scale-105 hover:bg-right transition-all duration-500 overflow-hidden group"
                  >
                    <span className="relative z-10 flex items-center gap-3">
                      View Packages
                      <FaArrowRight className="transform group-hover:translate-x-1 transition-transform" />
                    </span>
                    {/* Active Shine Effect */}
                    <div className="absolute inset-0 -translate-x-full z-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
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