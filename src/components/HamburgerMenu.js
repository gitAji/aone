"use client";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { motion, AnimatePresence } from "framer-motion";
import { FaEnvelope, FaPhone, FaExternalLinkAlt, FaChevronDown } from "react-icons/fa";
import ThemeToggle from "./ThemeToggle";
import MailLink from "./MailLink";

const HamburgerMenu = () => {
  const { language, changeLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  // Language switcher is a dropdown (current flag + the other option
  // revealed on click) instead of both flags shown side by side at all
  // times -- same information, a narrower header pill.
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  // Portal target isn't available during SSR -- only render it once mounted
  // on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [langOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => {
      document.body.classList.remove('no-scroll');
    };
  }, [isOpen]);

  const getFlagUrl = (lang) => {
    const code = lang === 'en' ? 'gb' : 'no';
    return `https://flagcdn.com/w40/${code}.png`;
  };

  // Request Quote + Free SEO Audit used to live as always-visible header
  // buttons (crowding the header on every breakpoint); moved here so
  // they're still one tap away from the nav, especially on mobile where
  // the header has the least room to spare.
  const menuLinks = [
    { num: "00", name: t('nav.services'), href: '/services', desc: t('nav.desc.services') || "Tailored web design & business AI automation" },
    { num: "01", name: t('nav.pricing'), href: '/pricing', desc: t('nav.desc.pricing') || "Transparent packages & custom enterprise quotes" },
    { num: "02", name: t('nav.products'), href: '/products', desc: t('nav.desc.products') || "Pre-packaged software & ready-made templates" },
    { num: "03", name: t('nav.references'), href: '/references', desc: t('nav.desc.references') || "Explore our case studies and successful projects" },
    { num: "04", name: t('nav.about'), href: '/about', desc: t('nav.desc.about') || "Our story, team values, and mission statement" },
    { num: "05", name: t('nav.blog'), href: '/blog', desc: t('nav.desc.blog') || "Insights, technology guides & industry news" },
    { num: "06", name: t('nav.contact'), href: '/contact', desc: t('nav.desc.contact') || "Get in touch or schedule a virtual discovery call" },
    { num: "07", name: t('requestQuote'), href: '/request-quote', desc: t('nav.desc.requestQuote') || "Tell us about your project and get a custom quote" },
    { num: "08", name: t('freeSeoAuditCta'), href: '/free-seo-audit', desc: t('nav.desc.freeSeoAudit') || "A free, no-obligation report on your current website" },
  ];

  return (
    <div className="hamburger-menu flex items-center gap-3">
      {/* Utility pill -- theme + language. Client Portal used to live here
          too but has moved to the footer (next to the cookie/accessibility
          icons), so this pill stays theme + language only now. Language is
          desktop-only here (a dropdown); on mobile it lives in the
          fullscreen menu's footer row instead, where there's room for it. */}
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 pl-1.5 pr-1.5 py-1 rounded-full border border-slate-200/50 dark:border-slate-800/50">
        <ThemeToggle />

        {/* Language Switcher -- desktop only; on mobile it lives in the
            fullscreen menu's footer row instead, where there's room for it.
            A dropdown (current flag, click to reveal the other option)
            instead of both flags shown side by side, to keep the pill
            narrow. */}
        <div ref={langRef} className="hidden lg:flex items-center pl-1 relative">
          <div className="w-px h-4 bg-slate-300 dark:bg-slate-800 mr-2" />
          <button
            onClick={() => setLangOpen((o) => !o)}
            className="flex items-center gap-1.5 group transition-all duration-300"
            aria-label="Change language"
            aria-expanded={langOpen}
          >
            <Image
              src={getFlagUrl(language)}
              alt={language === 'en' ? 'English' : 'Norsk'}
              width={16}
              height={12}
              // w-4 h-3 pin both axes to exactly the declared 16x12 --
              // Tailwind's own preflight sets a global `img { height: auto }`
              // base rule, which silently overrides the HTML height
              // attribute (CSS always beats a presentational attribute) and
              // lets the real, unverifiable-from-here flagcdn ratio leak
              // through; explicit utility classes win over that base layer.
              className="w-4 h-3 rounded-[1px] opacity-100 shadow-sm"
              unoptimized
            />
            <span className="text-[10px] font-bold tracking-wider text-rose-700 dark:text-rose-400">
              {language.toUpperCase()}
            </span>
            <FaChevronDown className={`text-[7px] text-slate-400 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {langOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10"
              >
                {['en', 'no'].filter((l) => l !== language).map((l) => (
                  <button
                    key={l}
                    onClick={() => {
                      changeLanguage(l);
                      setLangOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 w-full whitespace-nowrap hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Image
                      src={getFlagUrl(l)}
                      alt={l === 'en' ? 'English' : 'Norsk'}
                      width={16}
                      height={12}
                      className="w-4 h-3 rounded-[1px]"
                      unoptimized
                    />
                    <span className="text-[10px] font-bold tracking-wider text-slate-600 dark:text-slate-300">
                      {l.toUpperCase()}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Trigger Button — a plus sign that morphs into a centered X on open
          (two bars, one rotating 90deg->45deg, the other staying at 45deg) */}
      <button
        onClick={toggleMenu}
        className="group relative z-[100001] w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 bg-slate-950 dark:bg-white text-white dark:text-slate-950 hover:scale-105 active:scale-95 shadow-md"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close menu" : "Open menu"}
      >
        <span className={`absolute h-[2px] w-4 bg-current rounded-full transition-transform duration-300 ${isOpen ? 'rotate-45' : 'rotate-0'}`} />
        <span className={`absolute h-[2px] w-4 bg-current rounded-full transition-transform duration-300 ${isOpen ? '-rotate-45' : 'rotate-90'}`} />
      </button>

      {/* Fullscreen Navigation Overlay — single clean column, large type,
          minimal chrome (no duplicate contact/trust info; that already
          lives in the footer) */}
      {mounted && createPortal(
        <AnimatePresence>
          {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100000] bg-slate-950/98 backdrop-blur-2xl flex flex-col justify-center overflow-y-auto px-6 py-16 md:px-16"
            style={{ width: '100vw', height: '100vh' }}
          >
            <nav className="w-full max-w-3xl mx-auto">
              <ul className="flex flex-col">
                {menuLinks.map((link, i) => {
                  const isExternal = link.href.startsWith('http');
                  return (
                    <motion.li
                      key={link.name}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.04 }}
                      className="border-b border-white/5 first:border-t"
                    >
                      <Link
                        href={link.href}
                        onClick={toggleMenu}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        className="group/item flex items-center justify-between gap-4 py-3.5 md:py-4"
                      >
                        <span className="font-clash text-3xl md:text-5xl font-semibold text-white/90 tracking-tight group-hover/item:text-rose-400 transition-colors duration-300 flex items-center gap-3">
                          {link.name}
                          {isExternal && <FaExternalLinkAlt className="text-sm text-white/30" />}
                        </span>
                        <span
                          className="text-lg md:text-2xl text-rose-500 opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300 ease-out flex-shrink-0"
                          aria-hidden="true"
                        >
                          ↗
                        </span>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>

              {/* Minimal footer row: language switcher + contact */}
              <div className="flex flex-wrap items-center justify-between gap-5 mt-10 pt-6 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => changeLanguage('en')}
                    className={`font-bold tracking-widest uppercase transition-colors duration-300 ${language === 'en' ? 'text-rose-500' : 'text-white/40 hover:text-white'}`}
                  >
                    EN
                  </button>
                  <span className="text-white/15">/</span>
                  <button
                    onClick={() => changeLanguage('no')}
                    className={`font-bold tracking-widest uppercase transition-colors duration-300 ${language === 'no' ? 'text-rose-500' : 'text-white/40 hover:text-white'}`}
                  >
                    NO
                  </button>
                </div>
                <div className="flex items-center gap-5 text-slate-400">
                  <MailLink
                    className="flex items-center gap-2 hover:text-white transition-colors"
                    icon={<FaEnvelope className="text-rose-500" />}
                  />
                  <a href="tel:40071654" className="hidden sm:flex items-center gap-2 hover:text-white transition-colors">
                    <FaPhone className="text-rose-500" />
                    <span>400 71 654</span>
                  </a>
                </div>
              </div>
            </nav>
          </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default HamburgerMenu;
