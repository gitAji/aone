"use client";
import React from "react";
import {
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiHtml5,
  SiCss,
  SiJavascript,
  SiTypescript,
  SiNodedotjs,
  SiPython,
  SiFirebase,
  SiStripe,
  SiN8N,
  SiClaude,
  SiOpenai,
  SiOllama,
  SiGooglegemini,
} from "react-icons/si";
import { useLanguage } from "@/context/LanguageContext";

// Official brand mark + real brand color for each -- a visitor should
// recognize these at a glance, not a generic "tech" icon set.
const TECHS = [
  { name: "Next.js", icon: SiNextdotjs, color: "#000000", darkColor: "#ffffff" },
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
  { name: "HTML5", icon: SiHtml5, color: "#E34F26" },
  { name: "CSS3", icon: SiCss, color: "#1572B6" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
  { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { name: "Node.js", icon: SiNodedotjs, color: "#339933" },
  { name: "Python", icon: SiPython, color: "#3776AB" },
  { name: "Firebase", icon: SiFirebase, color: "#FFCA28" },
  { name: "Stripe", icon: SiStripe, color: "#635BFF" },
  { name: "n8n", icon: SiN8N, color: "#EA4B71" },
  { name: "Claude", icon: SiClaude, color: "#D97757" },
  { name: "ChatGPT", icon: SiOpenai, color: "#000000", darkColor: "#ffffff" },
  { name: "Ollama", icon: SiOllama, color: "#000000", darkColor: "#ffffff" },
  { name: "Gemini", icon: SiGooglegemini, color: "#4285F4" },
];

const TechCard = ({ name, icon: Icon, color, darkColor }) => (
  <div className="flex items-center gap-3 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 mx-3">
    <Icon className="text-3xl dark:hidden" style={{ color }} />
    <Icon className="text-3xl hidden dark:block" style={{ color: darkColor || color }} />
    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">{name}</span>
  </div>
);

const TechStack = () => {
  const { language } = useLanguage();
  const isNo = language === "no";

  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-950 overflow-hidden" aria-labelledby="tech-stack-heading">
      <div className="container mx-auto px-4 text-center mb-12">
        <p className="text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-3">
          {isNo ? "Teknologi" : "Technology"}
        </p>
        <h2 id="tech-stack-heading" className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight font-clash">
          {isNo ? "Verktøyene vi bygger med" : "The tools we build with"}
        </h2>
      </div>

      {/* Duplicated track, seamless -50% loop, pauses on hover */}
      <div className="flex overflow-hidden select-none">
        <div className="flex animate-scroll-left">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex shrink-0">
              {TECHS.map((tech) => (
                <TechCard key={`${i}-${tech.name}`} {...tech} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStack;
