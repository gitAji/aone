"use client";
import React from "react";
import { motion } from "framer-motion";
import { FaComments, FaPencilRuler, FaCode, FaRocket } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

const STEPS = [
  {
    icon: FaComments,
    en: { title: "Discover", desc: "We start with a free call to understand your goals, audience, and what success looks like for your business." },
    no: { title: "Oppdage", desc: "Vi starter med en gratis samtale for å forstå dine mål, målgruppe og hva suksess betyr for din bedrift." },
  },
  {
    icon: FaPencilRuler,
    en: { title: "Design", desc: "A tailored UI/UX concept built around your brand -- you review and approve every screen before we write a line of code." },
    no: { title: "Design", desc: "Et skreddersydd UI/UX-konsept bygget rundt din merkevare -- du godkjenner hver skjerm før vi skriver kode." },
  },
  {
    icon: FaCode,
    en: { title: "Develop", desc: "Our team builds a fast, accessible, AI-ready site or system, with regular check-ins so you always know where things stand." },
    no: { title: "Utvikle", desc: "Vårt team bygger en rask, tilgjengelig og AI-klar løsning, med jevnlige oppdateringer underveis." },
  },
  {
    icon: FaRocket,
    en: { title: "Launch", desc: "We deploy, test, and hand it off with training and ongoing support -- so you're never left figuring it out alone." },
    no: { title: "Lansere", desc: "Vi lanserer, tester og overleverer med opplæring og løpende støtte -- du står aldri alene." },
  },
];

const ProcessSteps = () => {
  const { language } = useLanguage();
  const isNo = language === "no";

  return (
    <section className="py-24 bg-white dark:bg-[#0a0a0a]" aria-labelledby="process-heading">
      <div className="container mx-auto px-4">
        <header className="text-center mb-16 max-w-2xl mx-auto">
          <p className="text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-3">
            {isNo ? "Hvordan vi jobber" : "How we work"}
          </p>
          <h2 id="process-heading" className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-5 tracking-tight font-clash">
            {isNo ? "Vår arbeidsprosess" : "Our Working Process"}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 font-medium">
            {isNo
              ? "Fire enkle steg fra idé til lansering -- ingen overraskelser underveis."
              : "Four simple steps from idea to launch -- no surprises along the way."}
          </p>
        </header>

        <div className="relative max-w-5xl mx-auto">
          {/* Connecting line -- fills left-to-right as each step scrolls into
              view, rather than appearing all at once. */}
          <div className="hidden md:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5 bg-slate-100 dark:bg-slate-800">
            <motion.div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-500 origin-left"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-6">
            {STEPS.map((step, i) => {
              const { title, desc } = isNo ? step.no : step.en;
              const Icon = step.icon;
              return (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="relative z-10 w-16 h-16 rounded-full bg-white dark:bg-[#0a0a0a] border-2 border-rose-500 flex items-center justify-center mb-5 shadow-lg shadow-rose-500/10">
                    <Icon className="text-xl text-rose-500" />
                    <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[220px]">{desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSteps;
