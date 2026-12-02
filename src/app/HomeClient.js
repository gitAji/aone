"use client";

import dynamic from "next/dynamic";
import HeroSection from "@/components/HeroSection";
import Link from "next/link";

const DynamicClientLogos = dynamic(() => import("@/components/ClientLogos"));
const DynamicTechStack = dynamic(() => import("@/components/TechStack"));
const DynamicStatsStrip = dynamic(() => import("@/components/StatsStrip"));
const DynamicServices = dynamic(() => import("@/components/Services"));
const DynamicAISearchShowcase = dynamic(() => import("@/components/AISearchShowcase"));
const DynamicPromoVideoShowcase = dynamic(() => import("@/components/PromoVideoShowcase"));
const DynamicProcessSteps = dynamic(() => import("@/components/ProcessSteps"));
const DynamicProjects = dynamic(() => import("@/components/Projects"));
const DynamicTestimonials = dynamic(() => import("@/components/Testimonials"));
const DynamicBrandingShowcase = dynamic(() => import("@/components/BrandingShowcase"));
const DynamicHomeFAQ = dynamic(() => import("@/components/HomeFAQ"));
const DynamicWorkTogetherBanner = dynamic(() => import("@/components/WorkTogetherBanner"));
const DynamicCTA = dynamic(() => import("@/components/CTA"));

const HomeClient = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <HeroSection isHomePage={true} />
      {/* Client Logos - Social Proof */}
      <DynamicClientLogos />
      {/* Tech stack marquee -- sits directly under the client-logos strip,
          sharing its minimal "line - label - line" heading treatment so
          the two read as one continuous trust/credibility block. */}
      <DynamicTechStack />
      {/* Stats Strip - Key Numbers */}
      <DynamicStatsStrip />
      {/* Services */}
      <DynamicServices />
      {/* AI Search / GEO Showcase */}
      <DynamicAISearchShowcase />
      {/* AI Automations promo video */}
      <DynamicPromoVideoShowcase />
      {/* How we work */}
      <DynamicProcessSteps />

      {/* Projects */}
      <DynamicProjects />
      {/* Branding Designs */}
      <DynamicBrandingShowcase />
      {/* Testimonials */}
      <DynamicTestimonials />
      {/* FAQ -- also targets local "web design Bergen" search intent */}
      <DynamicHomeFAQ />
      {/* "Let's work together" marquee + magnetic CTA button */}
      <DynamicWorkTogetherBanner />
      {/* Call to Action */}
      <DynamicCTA />
    </div>
  );
};

export default HomeClient;
