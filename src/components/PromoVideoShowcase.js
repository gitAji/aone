"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

// Deliberately NOT the eyebrow+centered-h2+paragraph template every other
// home section uses (Services, AISearchShowcase, Projects, Testimonials
// all share it) -- a full-bleed cinematic video banner, text overlaid
// directly on the footage via a gradient scrim, so it reads as a visual
// break between sections rather than another content block that looks
// the same as its neighbors.
// The clip has no audio track, so autoplay-muted-loop costs nothing, and
// it only plays while scrolled into view.
const PromoVideoShowcase = () => {
  const { language } = useLanguage();
  const isNo = language === "no";
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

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
    <section className="relative bg-black overflow-hidden" aria-labelledby="promo-video-heading">
      <div className="relative w-full aspect-video md:aspect-[21/9]">
        <video
          ref={videoRef}
          poster="/videos/ai-automations-promo-poster.jpg"
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/videos/ai-automations-promo.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

        {/* Only the eyebrow tag + CTA sit here, not a restated headline --
            the video's own baked-in title ("Your business, on autopilot.")
            already carries the message; a second heading overlaid on top
            of it just collided with it on shorter mobile viewports. */}
        <h2 id="promo-video-heading" className="sr-only">
          {isNo ? "AI-automasjon som jobber for deg" : "AI automation that works for you"}
        </h2>
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 md:p-14 flex items-end justify-between gap-6">
          <p className="text-rose-400 text-xs font-bold uppercase tracking-widest">
            {isNo ? "Se det i aksjon" : "See it in action"}
          </p>
          <Link href="/services/ai-solution" className="shrink-0">
            <button className="flex items-center gap-2.5 bg-white hover:bg-rose-50 text-slate-900 text-sm font-bold px-5 py-3 rounded-full shadow-xl transition-all duration-300 hover:-translate-y-0.5">
              <span>{isNo ? "Utforsk AI-automasjon" : "Explore AI automation"}</span>
              <FaArrowRight className="text-xs" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PromoVideoShowcase;
