"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

// No saved/explicit choice yet -- fall back to the device's own clock
// rather than only `prefers-color-scheme` (many OSes leave that at
// "light" even at night unless the user explicitly set up a schedule).
// Simple fixed night window; good enough without pulling in sunrise/
// sunset-by-geolocation for a cosmetic default.
const NIGHT_START_HOUR = 19; // 7pm
const NIGHT_END_HOUR = 7; // 7am

function timeBasedTheme() {
  const hour = new Date().getHours();
  const isNight = hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
  return isNight ? "dark" : "light";
}

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState("light");

    const applyTheme = (value) => {
        setTheme(value);
        document.documentElement.classList.toggle("dark", value === "dark");
        document.documentElement.setAttribute('data-theme', value);
    };

    useEffect(() => {
        const savedTheme = localStorage.getItem("theme");
        applyTheme(savedTheme || timeBasedTheme());

        // No explicit choice saved -- keep following the device clock
        // while the tab stays open, so a visitor browsing across the
        // day/night boundary still gets the switch without a reload.
        // A manual toggle (which persists to localStorage) stops this.
        if (!savedTheme) {
            const interval = setInterval(() => {
                if (!localStorage.getItem("theme")) {
                    applyTheme(timeBasedTheme());
                }
            }, 5 * 60 * 1000);
            return () => clearInterval(interval);
        }
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        localStorage.setItem("theme", newTheme);
        applyTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
};
