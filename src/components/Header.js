'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Logo from './Logo';
import HamburgerMenu from './HamburgerMenu';

const Header = () => {
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const [visible, setVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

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
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="shrink-0">
          <Logo responsive />
        </div>

        {/* Request Quote + Free SEO Audit moved into the nav menu (see
            HamburgerMenu.js) -- they were crowding this row on every
            breakpoint; still one tap away via the menu, especially on
            mobile where the header has the least room to spare. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <HamburgerMenu />
        </div>
      </div>
    </header>
  );
};

export default Header;
