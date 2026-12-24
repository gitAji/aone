"use client";
import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaMicrophone, FaPhoneSlash, FaTimes } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";
// Imported statically (not via next/dynamic's usual lazy import()) so
// starting a call is synchronous from the click handler. This whole
// widget is already behind a next/dynamic boundary one level up
// (LayoutClientWrapper.js), so it costs nothing extra on pages where
// nobody opens it -- but a dynamic import() *inside* the click handler
// broke mobile Safari/Chrome: by the time it resolved, the user-gesture
// that getUserMedia/WebRTC audio need had already expired, so the call
// never got mic access on mobile even though it worked on desktop.
import Vapi from "@vapi-ai/web";

// Eira -- Aone's voice sales/customer advisor, configured in the Vapi
// dashboard (11labs voice, soniox transcription). This key is Vapi's
// *public* key, meant to be exposed in frontend code (see their docs);
// NEXT_PUBLIC_VAPI_PUBLIC_KEY lets it be rotated from Netlify without a
// code change, with this value as the fallback.
const ASSISTANT_ID = "84154c1a-2dce-41cb-b579-7b1967d2989c";
const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "48c9df41-d0e6-477a-8f6d-4448c90cc30b";

// Replaces the old text ChatWidget + Tawk.to bubble with a voice call to
// Eira via Vapi's web SDK. Loaded lazily and only instantiated on first
// click, so it costs nothing on pages where nobody talks to it.
export default function VapiWidget() {
  const { language } = useLanguage();
  const isNo = language === "no";

  const [open, setOpen] = useState(false);
  // 'idle' | 'requesting-mic' | 'connecting' | 'active' | 'mic-denied'
  const [status, setStatus] = useState("idle");
  const [assistantSpeaking, setAssistantSpeaking] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const vapiRef = useRef(null);

  const t = {
    openLabel: isNo ? "Snakk med Eira" : "Talk to Eira",
    closeLabel: isNo ? "Lukk" : "Close",
    requestingMic: isNo ? "Ber om mikrofontilgang..." : "Requesting microphone access...",
    connecting: isNo ? "Kobler til Eira..." : "Connecting to Eira...",
    listening: isNo ? "Eira lytter..." : "Eira is listening...",
    speaking: isNo ? "Eira snakker..." : "Eira is speaking...",
    endCall: isNo ? "Avslutt samtale" : "End call",
    intro: isNo
      ? "Klikk for å starte en stemmesamtale med Eira, vår AI-salgs- og kunderådgiver."
      : "Click to start a live voice conversation with Eira, our AI sales & customer advisor.",
    micDenied: isNo
      ? "Mikrofontilgang ble avvist. Tillat mikrofon for aone.no i nettleserinnstillingene dine og prøv igjen."
      : "Microphone access was denied. Please allow microphone access for aone.no in your browser settings and try again.",
  };

  useEffect(() => {
    return () => {
      vapiRef.current?.stop();
    };
  }, []);

  const startCall = async () => {
    setOpen(true);
    setStatus("requesting-mic");
    setTranscript([]);

    // Explicitly request mic access ourselves, as the very first thing in
    // this tap handler -- on mobile Safari/Chrome, that's what actually
    // surfaces the native "Allow microphone?" permission prompt. Leaving
    // this to happen implicitly, deeper inside the SDK's own call setup,
    // is where it was silently never prompting on mobile. We only need
    // the prompt here, not the stream itself (Vapi opens its own), so the
    // tracks are stopped again immediately once permission is resolved.
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.error("Microphone permission denied", e);
      setStatus("mic-denied");
      return;
    }

    setStatus("connecting");

    const vapi = new Vapi(PUBLIC_KEY);
    vapiRef.current = vapi;

    vapi.on("call-start", () => setStatus("active"));
    vapi.on("call-end", () => {
      setStatus("idle");
      setAssistantSpeaking(false);
    });
    vapi.on("speech-start", () => setAssistantSpeaking(true));
    vapi.on("speech-end", () => setAssistantSpeaking(false));
    vapi.on("message", (message) => {
      if (message.type === "transcript" && message.transcriptType === "final") {
        setTranscript((prev) => [...prev.slice(-5), { role: message.role, text: message.transcript }]);
      }
    });
    vapi.on("error", (e) => {
      console.error("Vapi error", e);
      setStatus("idle");
    });

    vapi.start(ASSISTANT_ID);
  };

  const endCall = () => {
    vapiRef.current?.stop();
    vapiRef.current = null;
    setStatus("idle");
    setOpen(false);
  };

  return (
    <>
      <motion.button
        onClick={() => (open ? endCall() : startCall())}
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[99999] w-12 h-12 sm:w-14 sm:h-14 rounded-full text-white shadow-lg flex items-center justify-center transition-colors ${
          open ? "bg-slate-700 hover:bg-slate-800 shadow-slate-500/30" : "bg-rose-600 hover:bg-rose-700 shadow-rose-500/30"
        }`}
        aria-label={open ? t.closeLabel : t.openLabel}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {status === "active" && (
          <motion.span
            className="absolute inset-0 rounded-full bg-rose-500"
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="close" initial={{ opacity: 0, rotate: -45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 45 }}>
              <FaTimes className="text-xl" />
            </motion.span>
          ) : (
            <motion.span key="mic" initial={{ opacity: 0, rotate: -45 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 45 }}>
              <FaMicrophone className="text-xl" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 30 }}
            role="dialog"
            aria-modal="true"
            aria-label={isNo ? "Snakk med Eira" : "Talk to Eira"}
            className="fixed bottom-24 right-6 z-[99998] w-[calc(100vw-3rem)] max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 bg-slate-900 dark:bg-slate-950 text-white flex items-center gap-3 shrink-0">
              <div className="relative w-9 h-9 rounded-full bg-rose-600 flex items-center justify-center shrink-0">
                <FaMicrophone className="text-sm" />
                {assistantSpeaking && (
                  <motion.span
                    className="absolute inset-0 rounded-full border-2 border-rose-400"
                    animate={{ scale: [1, 1.3], opacity: [0.8, 0] }}
                    transition={{ duration: 1, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm leading-tight">Eira</p>
                <p className="text-[11px] text-slate-400 leading-tight truncate">
                  {status === "requesting-mic"
                    ? t.requestingMic
                    : status === "connecting"
                    ? t.connecting
                    : status === "mic-denied"
                    ? t.openLabel
                    : assistantSpeaking
                    ? t.speaking
                    : status === "active"
                    ? t.listening
                    : t.openLabel}
                </p>
              </div>
            </div>

            <div className="p-4 space-y-3 min-h-[120px] max-h-[320px] overflow-y-auto">
              {status === "mic-denied" ? (
                <>
                  <p className="text-sm text-rose-500 dark:text-rose-400">{t.micDenied}</p>
                  <button
                    onClick={startCall}
                    className="text-sm font-bold text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    {isNo ? "Prøv igjen" : "Try again"}
                  </button>
                </>
              ) : transcript.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">{t.intro}</p>
              ) : (
                transcript.map((m, i) => (
                  <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] text-sm px-4 py-2 whitespace-pre-wrap rounded-2xl ${
                        m.role === "user"
                          ? "bg-rose-600 text-white rounded-br-sm"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))
              )}
            </div>

            {status === "active" && (
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
                <button
                  onClick={endCall}
                  className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold rounded-xl py-2.5 transition-colors"
                >
                  <FaPhoneSlash className="text-xs" />
                  {t.endCall}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
