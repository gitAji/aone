"use client";
import React, { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";

// Light bg -- alternates with AISearchShowcase/Projects (both
// bg-slate-50 dark:bg-slate-950) on either side of this section.
// The clip has no audio track, so autoplay-muted-loop costs nothing --
// shown borderless (no frame/controls/shadow) so it reads as page content,
// not an embedded player.
const PromoVideoShowcase = () => {
  const { language } = useLanguage();
  const isNo = language === "no";
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Only runs while scrolled into view -- avoids decoding video the
    // visitor can't see.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-24 bg-white dark:bg-[#0a0a0a]" aria-labelledby="promo-video-heading">
      <div className="container mx-auto px-4">
        <header className="text-center mb-14 max-w-2xl mx-auto">
          <p className="text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-3">
            {isNo ? "Se det i aksjon" : "See it in action"}
          </p>
          <h2 id="promo-video-heading" className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-5 tracking-tight font-clash">
            {isNo ? "AI-automasjon som jobber for deg" : "AI automation that works for you"}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 font-medium">
            {isNo
              ? "Chatboter, talebooking og arbeidsflyter som kjører døgnet rundt, uten at du løfter en finger."
              : "Chatbots, voice booking, and workflows that run around the clock, without you lifting a finger."}
          </p>
        </header>

        <div className="max-w-4xl mx-auto aspect-video">
          <video
            ref={videoRef}
            poster="/videos/ai-automations-promo-poster.jpg"
            muted
            loop
            playsInline
            preload="none"
            className="w-full h-full object-cover rounded-3xl"
          >
            <source src="/videos/ai-automations-promo.mp4" type="video/mp4" />
          </video>
        </div>
      </div>
    </section>
  );
};

export default PromoVideoShowcase;
