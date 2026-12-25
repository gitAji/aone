"use client";
import React, { useState } from "react";
import { FaEnvelope, FaCheckCircle } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

const STRINGS = {
  en: {
    title: "Get IT news in your inbox",
    subtitle: "We'll email you whenever we publish a new article -- no spam, unsubscribe anytime.",
    placeholder: "you@email.com",
    button: "Subscribe",
    sending: "Subscribing...",
    success: "You're subscribed!",
    alreadySubscribed: "You're already subscribed.",
    error: "Something went wrong -- please try again.",
    invalidEmail: "Please enter a valid email address.",
  },
  no: {
    title: "Få IT-nyheter i innboksen",
    subtitle: "Vi sender deg en e-post hver gang vi publiserer en ny artikkel -- ingen spam, meld deg av når du vil.",
    placeholder: "din@epost.no",
    button: "Abonner",
    sending: "Abonnerer...",
    success: "Du abonnerer nå!",
    alreadySubscribed: "Du abonnerer allerede.",
    error: "Noe gikk galt -- prøv igjen.",
    invalidEmail: "Vennligst skriv inn en gyldig e-postadresse.",
  },
};

const NewsletterSignup = ({ source = "blog" }) => {
  const { language } = useLanguage();
  const s = STRINGS[language] || STRINGS.en;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success | already | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, language, source }),
      });
      if (!res.ok) throw new Error("subscribe failed");
      const data = await res.json();
      setStatus(data.alreadySubscribed ? "already" : "success");
    } catch {
      setStatus("error");
    }
  };

  const isDone = status === "success" || status === "already";

  return (
    <section className="py-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="container mx-auto px-4 max-w-2xl text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-500/10 text-rose-500 mb-5">
          <FaEnvelope className="text-xl" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">{s.title}</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8">{s.subtitle}</p>

        {isDone ? (
          <p className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
            <FaCheckCircle />
            {status === "already" ? s.alreadySubscribed : s.success}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 justify-center">
            <input
              type="email"
              aria-label={s.title}
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={s.placeholder}
              required
              className="w-full sm:w-80 px-5 py-3 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="px-7 py-3 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 shrink-0"
            >
              {status === "sending" ? s.sending : s.button}
            </button>
          </form>
        )}
        {status === "error" && (
          <p className="mt-3 text-sm text-rose-500">{email.trim() === "" ? s.invalidEmail : s.error}</p>
        )}
      </div>
    </section>
  );
};

export default NewsletterSignup;
