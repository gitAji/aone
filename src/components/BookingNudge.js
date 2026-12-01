"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FaTimes, FaArrowRight } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

// Fires once per browser session after a visitor has stuck around for a
// while (DWELL_MS) -- a dwell-time signal, not exit-intent (ExitIntentPopup
// already owns that trigger) -- to nudge toward booking a call with Ajee.
// Works on mobile too, unlike the desktop-only ExitIntentPopup, since
// there's no cursor-based signal needed here.
const SESSION_KEY = "aone_booking_nudge_shown";
const DWELL_MS = 30000;

export default function BookingNudge() {
  const { language } = useLanguage();
  const pathname = usePathname();
  const isNo = language === "no";
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    // Pointless to pitch a booking call on the page that already is one.
    if (pathname === "/free-consultation") return;

    const timer = setTimeout(() => {
      setIsOpen(true);
      sessionStorage.setItem(SESSION_KEY, "1");
    }, DWELL_MS);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => setIsOpen(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          role="dialog"
          aria-label={isNo ? "Book en samtale med Ajee" : "Book a call with Ajee"}
          className="fixed bottom-24 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-[99997] sm:w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4"
        >
          <button
            onClick={close}
            className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={isNo ? "Lukk" : "Close"}
          >
            <FaTimes className="text-xs" />
          </button>

          <div className="flex items-start gap-3 pr-5">
            <span className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 ring-2 ring-rose-500/20">
              <Image src="/images/team/ajee.webp" alt="Ajee" fill className="object-cover" sizes="48px" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {isNo ? "Trenger du en hånd?" : "Need a hand with something?"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isNo
                  ? "Ajee, vår IT-konsulent, tar gjerne en uforpliktende prat med deg."
                  : "Ajee, our IT consultant, is happy to walk through it with you — no obligation."}
              </p>
            </div>
          </div>

          <Link href="/free-consultation" onClick={close} className="block mt-3">
            <button className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold py-2.5 rounded-xl shadow-md shadow-rose-500/20 transition-all duration-300">
              <span>{isNo ? "Book en gratis samtale" : "Book a free call"}</span>
              <FaArrowRight className="text-xs" />
            </button>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
