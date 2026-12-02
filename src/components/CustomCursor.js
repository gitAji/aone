"use client";
import { useEffect, useRef, useState } from "react";

// Desktop-only (a mouse cursor to replace in the first place; touch
// devices have none to replace, and `pointer: fine` is the standard way
// to detect that rather than guessing from viewport width). A small dot
// tracks the real cursor position 1:1; a larger ring trails behind with
// its own spring-like lag, and both scale up over anything clickable so
// hover state reads clearly without a native cursor change.
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(pointer: fine)");
    setEnabled(mql.matches);
    const onChange = (e) => setEnabled(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let ringX = window.innerWidth / 2;
    let ringY = window.innerHeight / 2;
    let targetX = ringX;
    let targetY = ringY;
    let raf;

    const handleMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
    };

    const tick = () => {
      // Lag the ring behind the real position for a soft trailing feel.
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const handleOver = (e) => {
      setHovering(!!e.target.closest('a, button, [role="button"], input, textarea, select, label'));
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    raf = requestAnimationFrame(tick);
    document.documentElement.classList.add("custom-cursor-active");

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("custom-cursor-active");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-rose-500 pointer-events-none z-[100003]"
        style={{ willChange: "transform" }}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border-2 border-rose-500 pointer-events-none z-[100003] transition-[width,height,opacity] duration-200 ease-out ${
          hovering ? "w-11 h-11 opacity-60 bg-rose-500/10" : "w-7 h-7 opacity-40"
        }`}
        style={{ willChange: "transform" }}
        aria-hidden="true"
      />
    </>
  );
}
