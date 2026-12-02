"use client";
import React, { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { FaArrowUp } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

// A big scrolling marquee strip with a "magnetic" circular button sitting
// on top -- the button nudges a few pixels toward the cursor while
// hovered, then springs back on leave. Classic modern-agency CTA pattern.
const MagneticButton = ({ children, href }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.2 });
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.2 });

  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * 0.35);
    y.set(relY * 0.35);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="inline-block"
    >
      <Link
        href={href}
        className="group flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-2xl shadow-rose-500/30 hover:shadow-rose-500/50 transition-shadow duration-300"
      >
        <span className="flex flex-col items-center gap-2">
          <span className="text-base sm:text-lg font-black uppercase tracking-tight">{children}</span>
          <FaArrowUp className="text-xl rotate-45 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
        </span>
      </Link>
    </motion.div>
  );
};

const WorkTogetherBanner = () => {
  const { language } = useLanguage();
  const isNo = language === "no";
  const phrase = isNo ? "LA OSS JOBBE SAMMEN" : "LET'S WORK TOGETHER";

  return (
    <section className="relative py-20 md:py-28 bg-slate-950 overflow-hidden" aria-label={isNo ? "La oss jobbe sammen" : "Let's work together"}>
      {/* Scrolling marquee track -- duplicated content, -50% loop */}
      <div className="absolute inset-0 flex items-center overflow-hidden select-none pointer-events-none">
        <div className="flex whitespace-nowrap animate-scroll-left">
          {[...Array(2)].map((_, i) => (
            <span key={i} className="flex items-center shrink-0">
              {[...Array(4)].map((_, j) => (
                <span key={j} className="flex items-center">
                  <span className="text-[13vw] sm:text-[8vw] md:text-[7vw] font-black uppercase tracking-tighter text-white/[0.06] font-clash px-6">
                    {phrase}
                  </span>
                  <span className="text-[10vw] sm:text-[6vw] md:text-[5vw] text-rose-500/20">&bull;</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Centered magnetic CTA, above the marquee */}
      <div className="relative z-10 flex items-center justify-center">
        <MagneticButton href="/request-quote">
          {isNo ? "Start nå" : "Start Now"}
        </MagneticButton>
      </div>
    </section>
  );
};

export default WorkTogetherBanner;
