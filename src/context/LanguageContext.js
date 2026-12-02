"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '@/lib/translations';

const LanguageContext = createContext();

function readCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

// No saved language preference yet -- guess Norwegian vs English from
// whatever location signal is available, cheapest/most reliable first:
//   1. middleware.js's best-effort "geo-country" cookie, set from a CDN
//      geo header (Cloudflare's cf-ipcountry, etc.) when one is present
//   2. the browser's IANA time zone -- Europe/Oslo is Norway-only and
//      needs no network call or permission prompt
//   3. the browser/OS language setting, as a last resort
// Falls through to English, per request, when nothing points to Norway.
function detectLanguage() {
    const geoCountry = readCookie('geo-country');
    if (geoCountry) return geoCountry.toUpperCase() === 'NO' ? 'no' : 'en';

    try {
        if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Oslo') return 'no';
    } catch {
        // Intl unsupported/unavailable -- fall through to the next signal.
    }

    const browserLang = (navigator.language || '').toLowerCase();
    if (browserLang.startsWith('nb') || browserLang.startsWith('nn') || browserLang.startsWith('no')) {
        return 'no';
    }

    return 'en';
}

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('no');

    useEffect(() => {
        const savedLanguage = localStorage.getItem('language');
        if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'no')) {
            setLanguage(savedLanguage);
        } else {
            setLanguage(detectLanguage());
        }
    }, []);

    const changeLanguage = (lang) => {
        setLanguage(lang);
        localStorage.setItem('language', lang);
    };

    const t = (path) => {
        const keys = path.split('.');
        let value = translations[language];
        for (const key of keys) {
            if (value && value[key]) {
                value = value[key];
            } else {
                return path;
            }
        }
        return value;
    };

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
