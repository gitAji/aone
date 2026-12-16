'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { FaPhoneAlt } from 'react-icons/fa';
import Logo from './Logo';
import HamburgerMenu from './HamburgerMenu';
import { useLanguage } from '@/context/LanguageContext';

const Header = () => {
  const { t } = useLanguage();
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [visible, setVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  // The fullscreen nav overlay (HamburgerMenu) renders at a lower z-index
  // than this fixed header so the header's own open/close trigger button
  // stays clickable above it -- but that leaves this header's whole content
  // row (not just the Logo -- the row div itself has no pointer-events:none,
  // so it captures clicks over its entire box, including the empty space
  // around the Logo) sitting on top of the overlay wherever the two overlap,
  // silently stealing clicks meant for a nav item underneath (e.g.
  // "Services", the topmost link) and sending the user home instead.
  // Disabling pointer events on the row while the menu is open -- and
  // re-enabling them just on the HamburgerMenu's own wrapper, so its
  // trigger/close button and language pill stay clickable -- lets the rest
  // of those clicks fall through to the overlay's links.
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleScroll = useCallback(() => {
    const currentScrollPos = window.pageYOffset;
    setVisible(prevScrollPos > currentScrollPos || currentScrollPos < 10);
    setPrevScrollPos(currentScrollPos);
    setIsScrolled(currentScrollPos > 50);
  }, [prevScrollPos]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-[100002] transition-all duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-[200%]'
      } ${
        isScrolled
          ? 'bg-white/80 dark:bg-slate-950/80 backdrop-blur-md shadow-sm border-b border-slate-200/50 dark:border-white/5'
          : 'bg-transparent border-b border-transparent'
      } ${isMenuOpen ? 'pointer-events-none' : ''}`}
    >
      <div className="max-w-[1400px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="shrink-0">
          <Logo responsive />
        </div>

        {/* The site's whole purpose is conversion (a call, an inquiry, a
            quote request) -- the call button and primary CTA need to be
            visible in the header itself on every page, not one tap deeper
            inside the hamburger menu (Request Quote/Free SEO Audit still
            also live there as a backup, see HamburgerMenu.js). Icon-only
            call button on narrow screens to avoid crowding; full button
            with the number from md: up. */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
          <a
            href="tel:40071654"
            aria-label={t('callUs') || 'Call Us'}
            className="flex items-center gap-2 h-10 px-3 md:px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors shadow-md shrink-0"
          >
            <FaPhoneAlt className="text-xs" />
            <span className="hidden md:inline">400 71 654</span>
          </a>
          <Link
            href="/request-quote"
            className="hidden lg:flex items-center h-10 px-4 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-sm hover:opacity-90 transition-opacity shrink-0"
          >
            {t('requestQuote') || 'Request Quote'}
          </Link>
          <HamburgerMenu isOpen={isMenuOpen} onOpenChange={setIsMenuOpen} />
        </div>
      </div>
    </header>
  );
};

export default Header;
