"use client";
import React from "react";
import { FaArrowUp } from "react-icons/fa";
import { motion } from "framer-motion";

import { useLanguage } from "@/context/LanguageContext";
import {
  WebCodeIcon,
  AutomationLayersIcon,
  GrowthChartIcon,
  ShoppingBagIcon,
  CameraLensIcon,
  VideoCameraIcon,
} from "@/components/icons/ServiceIcons";

const ServiceCard = ({ href, icon: Icon, title, description, color, number }) => {
  // Staggers each card's scroll-reveal by its own position (number is
  // "01".."06") instead of needing a separate index prop at every call site.
  const delay = number ? (parseInt(number, 10) - 1) * 0.08 : 0;

  return (
    <motion.a
      href={href}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay }}
      className="group relative rounded-3xl border border-slate-200/80 dark:border-white/10 transition-all duration-500 hover:shadow-[0_40px_80px_rgba(0,0,0,0.2)] hover:-translate-y-2 overflow-hidden block h-full bg-slate-100 dark:bg-slate-800"
    >
      {/* 2. Animated Gold Snake Border Layer */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0 overflow-hidden">
        <div className="absolute inset-[-100%] bg-[conic-gradient(from_0deg,transparent_0_10%,#fbbf24_15%,#fbbf24_35%,transparent_40%_100%)] animate-[spin_3s_linear_infinite] blur-[1px]" />
      </div>

      {/* 3. Card Body - Inner mask with 3px gap to show the gold line */}
      <div className="relative z-20 bg-white dark:bg-slate-900 m-[3px] rounded-[21px] p-8 h-[calc(100%-6px)] overflow-hidden flex flex-col">
        {/* Subtle glow background */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        {/* Corner "open" arrow -- slides in from off-screen on hover, a
            common banner-style affordance that this card links somewhere. */}
        <div className="absolute top-6 right-6 z-10 w-9 h-9 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center translate-x-10 -translate-y-10 opacity-0 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out">
          <FaArrowUp className="text-xs text-white dark:text-slate-900 rotate-45" />
        </div>

        <div className="relative z-10 flex flex-col h-full">
          {number && (
            <div className="eyebrow-label mb-5">
              <span className="accent-dot" aria-hidden="true" />
              Service {number}
            </div>
          )}
          <div className="mb-6 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 origin-left inline-block">
            <Icon className={`text-5xl ${color} transition-colors duration-500 drop-shadow-sm`} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight">{title}</h3>
          <p className="text-slate-600 dark:text-white leading-relaxed font-medium flex-grow">{description}</p>
        </div>
      </div>
    </motion.a>
  );
};

const ServicesSection = () => {
  const { t } = useLanguage();
  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-900/50" aria-labelledby="our-work">
      <header className="container text-center mb-20">
        <h2
          id="our-work"
          className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight font-clash"
        >
          {t('services.title')}
        </h2>
        <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto font-medium">
          {t('services.subtitle')}
        </p>
      </header>
      {/* flex-wrap + per-card width (not a 3-col grid) so 5 cards center as
          3-then-2 instead of leaving an empty slot in the last row. */}
      <div className="container mx-auto px-6 flex flex-wrap justify-center gap-10">
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="01"
    href="/services/web-solution"
    icon={WebCodeIcon}
    title={t('services.webSolution.title')}
    description={t('services.webSolution.description')}
    color="text-rose-500"
  />
  </div>
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="02"
    href="/services/ai-solution"
    icon={AutomationLayersIcon}
    title={t('services.aiSolution.title')}
    description={t('services.aiSolution.description')}
    color="text-rose-500"
  />
  </div>
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="03"
    href="/services/marketing"
    icon={GrowthChartIcon}
    title={t('services.marketing.title') || "Marketing"}
    description={t('services.marketing.description') || "Data-driven marketing, SEO, and GEO that fuel sustainable growth."}
    color="text-rose-500"
  />
  </div>
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="04"
    href="/services/online-store"
    icon={ShoppingBagIcon}
    title={t('services.onlineStore.title') || "Online Store"}
    description={t('services.onlineStore.description') || "Shopify and WooCommerce solutions for online businesses and dropshipping."}
    color="text-rose-500"
  />
  </div>
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="05"
    href="/services/photography"
    icon={CameraLensIcon}
    title={t('services.photo.title') || "Photography"}
    description={t('services.photo.description') || "Professional photography that tells your unique story."}
    color="text-rose-500"
  />
  </div>
  <div className="w-full sm:w-[calc(50%-1.25rem)] lg:w-[calc(33.333%-1.6667rem)]">
  <ServiceCard
    number="06"
    href="/services/videography"
    icon={VideoCameraIcon}
    title={t('services.video.title') || "Videography"}
    description={t('services.video.description') || "Compelling video content designed for high engagement."}
    color="text-rose-500"
  />
  </div>
</div>
    </section>
  );
};

export default ServicesSection;
