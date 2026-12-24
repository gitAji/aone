"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import Footer from "@/components/Footer";
import ClientLayoutWrapper from "@/components/ClientLayoutWrapper";
import CookieConsentManager from "@/components/CookieConsentManager";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import ExitIntentPopup from "@/components/ExitIntentPopup";
import BookingNudge from "@/components/BookingNudge";
import CustomCursor from "@/components/CustomCursor";

const DynamicVapiWidget = dynamic(() => import("@/components/VapiWidget"));

const DynamicReferralPopup = dynamic(() =>
  import("@/components/ReferralPopup").then((mod) => mod.default)
);

export default function LayoutClientWrapper({ children }) {
  const [showReferralPopup, setShowReferralPopup] = useState(false);

  useEffect(() => {
    const referralTimer = setTimeout(() => {
      setShowReferralPopup(true);
    }, 2000); // 2-second delay

    return () => {
      clearTimeout(referralTimer);
    };
  }, []);

  return (
    <LanguageProvider>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
        {/* Needs to be inside LanguageProvider (for useLanguage). Owns the
            CookieConsent.run() call and keeps its text in sync with the
            site's EN/NO toggle -- the library injects the banner/modal
            straight into document.body, not through this component's JSX.
            Renders no UI of its own; reopening preferences is a plain
            "Cookie Settings" link in Footer.js. */}
        <CookieConsentManager />
        <ClientLayoutWrapper>
          {children}
          {/* {showReferralPopup && <DynamicReferralPopup />} */}
          <Footer />
        </ClientLayoutWrapper>
        {/* Desktop-only exit-intent CTA -- fires once per session when the
            cursor crosses the top of the viewport heading for the tab bar.
            Owns its own trigger/session-guard logic internally (see
            ExitIntentPopup.js), so it needs nothing from this wrapper. */}
        <ExitIntentPopup />
        {/* Dwell-time nudge toward booking a call with Ajee -- fires once
            per session after a visitor has stuck around a while. Works on
            mobile too (unlike the desktop-only ExitIntentPopup above),
            since it isn't tied to a cursor-based signal. */}
        <BookingNudge />
        {/* Floating voice-call bubble -- talk to Eira, the Vapi-powered
            sales/customer advisor. Replaces the old text ChatWidget and
            Tawk.to bubble (both removed). */}
        <DynamicVapiWidget />
        {/* Replaces the native pointer with a dot + trailing ring, desktop
            only (checks for a fine pointer itself) -- a common "modern
            agency site" touch. */}
        <CustomCursor />
      </MotionConfig>
      </ThemeProvider>
    </LanguageProvider>
  );
}
