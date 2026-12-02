'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import HeroSection from '@/components/HeroSection';
import { useLanguage } from "@/context/LanguageContext";
import Toast from '@/components/Toast';
import { FaCheck, FaCheckCircle, FaChevronLeft, FaChevronRight, FaShieldAlt } from 'react-icons/fa';

const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

// Next 10 weekdays, starting tomorrow -- a simple fixed slot list (no live
// calendar-conflict checking against a real calendar backend), same spirit
// as the previous plain "Morning/Afternoon/Evening" dropdown, just a real
// date+time a human then confirms when following up.
function getUpcomingBusinessDays(count = 10) {
  const days = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  while (days.length < count) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

const FreeConsultationClient = () => {
  const { t, language } = useLanguage();
  const isNo = language === 'no';
  const locale = isNo ? 'nb-NO' : 'en-US';

  // 1: pick date, 2: pick time, 3: details, 4: confirmed
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [details, setDetails] = useState({ fullName: '', email: '', phone: '', message: '' });
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const days = getUpcomingBusinessDays();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setToast(null);

    try {
      const response = await fetch('/api/book-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          date: selectedDate.toISOString().slice(0, 10),
          time: selectedTime,
        }),
      });

      if (response.ok) {
        setStep(4);
      } else {
        setToast({ message: t('consultation.error'), type: 'error' });
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      setToast({ message: t('consultation.unexpected'), type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "block w-full px-4 py-3 border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500";
  const labelClass = "block text-sm font-bold text-gray-800 dark:text-slate-200 mb-1.5";
  const optionalTag = (
    <span className="text-xs font-normal normal-case text-slate-400 dark:text-slate-500 ml-1">
      {isNo ? '(valgfritt)' : '(optional)'}
    </span>
  );

  const stageLabel = (s) => {
    if (s === 1) return isNo ? 'Dato' : 'Date';
    if (s === 2) return isNo ? 'Tid' : 'Time';
    return isNo ? 'Detaljer' : 'Details';
  };

  return (
    <div className="free-consultation-page bg-gray-50 dark:bg-slate-950 min-h-screen">
      <HeroSection
        title={t('consultation.title')}
        subtitle={t('consultation.subtitle')}
      />
      <section className="container mx-auto px-4 pb-28 pt-36">
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        <div className="max-w-xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-8 sm:p-10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-gray-100 dark:border-slate-800">
          {/* Consultant intro -- persistent context above the wizard, not
              an extra step to click through. */}
          <div className="flex items-center gap-4 mb-8">
            <span className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 ring-4 ring-rose-500/15">
              <Image src="/images/team/ajee.webp" alt="Ajee" fill className="object-cover" sizes="64px" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-rose-500">
                {isNo ? 'Book et møte med' : 'Book a meeting with'}
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                Ajee <span className="font-normal text-sm text-slate-500 dark:text-slate-400">— {isNo ? 'IT-konsulent' : 'IT Consultant'}</span>
              </p>
            </div>
          </div>

          {step < 4 && (
            <div className="flex items-center justify-between relative mb-10">
              <div className="absolute left-0 top-1/2 w-full h-0.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0">
                <motion.div
                  className="h-full bg-rose-500"
                  initial={{ width: '0%' }}
                  animate={{ width: `${((step - 1) / 2) * 100}%` }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              </div>
              {[1, 2, 3].map((s) => (
                <div key={s} className="relative z-10 flex flex-col items-center gap-2">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${step >= s ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}
                  >
                    {step > s ? <FaCheck className="text-[10px]" /> : s}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${step >= s ? 'text-rose-500' : 'text-slate-400'}`}>
                    {stageLabel(s)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="date" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                <h3 className={labelClass}>{isNo ? 'Velg en dato' : 'Pick a date'}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mt-4">
                  {days.map((d) => {
                    const selected = selectedDate && d.getTime() === selectedDate.getTime();
                    return (
                      <button
                        key={d.toISOString()}
                        type="button"
                        onClick={() => { setSelectedDate(d); setStep(2); }}
                        className={`px-3 py-3 rounded-xl text-sm font-bold border transition-all text-center ${
                          selected
                            ? 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-500/20'
                            : 'bg-slate-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-500/50'
                        }`}
                      >
                        {d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="time" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                <button type="button" onClick={() => setStep(1)} className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors mb-4">
                  <FaChevronLeft className="text-[9px]" /> {selectedDate?.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })}
                </button>
                <h3 className={labelClass}>{isNo ? 'Velg et klokkeslett' : 'Pick a time'}</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3.5 mt-4">
                  {TIME_SLOTS.map((time) => {
                    const selected = selectedTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => { setSelectedTime(time); setStep(3); }}
                        className={`px-3 py-3 rounded-xl text-sm font-bold border transition-all ${
                          selected
                            ? 'bg-rose-500 border-rose-500 text-white shadow-md shadow-rose-500/20'
                            : 'bg-slate-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300 dark:hover:border-rose-500/50'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.form key="details" onSubmit={handleSubmit} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }} className="space-y-5">
                <button type="button" onClick={() => setStep(2)} className="flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors">
                  <FaChevronLeft className="text-[9px] " />
                  {selectedDate?.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })} · {selectedTime}
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="fullName" className={labelClass}>
                      {t('consultation.fullName')} <span className="text-rose-500">*</span>
                    </label>
                    <input type="text" name="fullName" id="fullName" required value={details.fullName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      {t('consultation.emailAddress')} <span className="text-rose-500">*</span>
                    </label>
                    <input type="email" name="email" id="email" required value={details.email} onChange={handleChange} className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    {t('consultation.phoneNumber')} {optionalTag}
                  </label>
                  <input type="tel" name="phone" id="phone" value={details.phone} onChange={handleChange} className={inputClass} />
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    {isNo ? 'Hva vil du snakke om?' : 'What would you like to discuss?'} {optionalTag}
                  </label>
                  <textarea name="message" id="message" rows="3" value={details.message} onChange={handleChange} className={inputClass}></textarea>
                </div>

                <div className="pt-2">
                  <button type="submit" disabled={isSubmitting} className="btn-premium-gradient w-full flex items-center justify-center gap-2">
                    {isSubmitting ? t('consultation.submitting') : (isNo ? 'Book møte' : 'Book Appointment')}
                    {!isSubmitting && <FaChevronRight className="text-xs" />}
                  </button>
                  <p className="flex items-center justify-center gap-2 text-xs text-slate-400 dark:text-slate-500 mt-3">
                    <FaShieldAlt className="text-[10px]" />
                    {isNo ? 'Ingen forpliktelser. Vi svarer innen 24 timer.' : 'No obligation. We respond within 24 hours.'}
                  </p>
                </div>
              </motion.form>
            )}

            {step === 4 && (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center py-6 gap-3">
                <FaCheckCircle className="text-4xl text-emerald-500" />
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {isNo ? 'Møtet er booket!' : "You're booked!"}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
                  {isNo
                    ? `Vi har notert ${selectedDate?.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })} kl. ${selectedTime}. Ajee bekrefter møtet på e-post innen 24 timer.`
                    : `We've noted ${selectedDate?.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })} at ${selectedTime}. Ajee will confirm by email within 24 hours.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};

export default FreeConsultationClient;
