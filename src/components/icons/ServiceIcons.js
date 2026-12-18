// Custom service-card icons: a small dark rounded badge (echoing the
// reference moodboard's glass-card look) with a simple line-art glyph and a
// soft red->orange glow dot as the accent -- a plain circle, deliberately
// not a 4-point star, so it doesn't read as the Gemini "spark" mark.
// Each icon is self-contained (own gradient/filter ids, scoped with
// useId so two copies on the same page never collide) and sized in `em`
// so it drops into the same `text-5xl` usage the FontAwesome icons had.
"use client";
import React, { useId } from "react";

const BADGE_GRADIENT = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stopColor="#1e293b" />
    <stop offset="100%" stopColor="#0f172a" />
  </linearGradient>
);

const GLOW_GRADIENT = (id) => (
  <radialGradient id={id} cx="50%" cy="50%" r="50%">
    <stop offset="0%" stopColor="#fb7185" />
    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
  </radialGradient>
);

const LINE_GRADIENT = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stopColor="#fb7185" />
    <stop offset="100%" stopColor="#f59e0b" />
  </linearGradient>
);

function Badge({ children, uid, className }) {
  const badgeId = `svc-badge-${uid}`;
  const glowId = `svc-glow-${uid}`;
  const lineId = `svc-line-${uid}`;
  const blurId = `svc-blur-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} style={{ width: '1em', height: '1em' }} fill="none">
      <defs>
        {BADGE_GRADIENT(badgeId)}
        {GLOW_GRADIENT(glowId)}
        {LINE_GRADIENT(lineId)}
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${badgeId})`} stroke="#334155" strokeOpacity="0.5" />
      {children({ glowId, lineId, blurId })}
    </svg>
  );
}

export function WebCodeIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="32" cy="32" r="10" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.85" />
          <path d="M23 24L15 32L23 40" stroke={`url(#${lineId})`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M41 24L49 32L41 40" stroke={`url(#${lineId})`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M35 20L29 44" stroke="#e2e8f0" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </>
      )}
    </Badge>
  );
}

export function AutomationLayersIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="32" cy="33" r="9" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.85" />
          <rect x="16" y="38" width="32" height="8" rx="3" stroke="#94a3b8" strokeWidth="1.6" opacity="0.55" />
          <rect x="18" y="28" width="28" height="8" rx="3" stroke="#cbd5e1" strokeWidth="1.8" opacity="0.8" />
          <rect x="20" y="18" width="24" height="8" rx="3" stroke={`url(#${lineId})`} strokeWidth="2.2" />
        </>
      )}
    </Badge>
  );
}

export function GrowthChartIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="46" cy="18" r="8" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.85" />
          <path d="M15 42L15 46L49 46" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
          <path d="M16 40L25 31L33 36L46 20" stroke={`url(#${lineId})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="25" cy="31" r="2.6" fill="#fb7185" />
          <circle cx="33" cy="36" r="2.6" fill="#fdba74" />
          <circle cx="46" cy="20" r="3" fill="#f59e0b" />
        </>
      )}
    </Badge>
  );
}

export function ShoppingBagIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="30" cy="34" r="9" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.85" />
          <path d="M23 24C23 19 26 16 30 16C34 16 37 19 37 24" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          <rect x="17" y="24" width="26" height="22" rx="3" stroke={`url(#${lineId})`} strokeWidth="2.4" />
          <path d="M37 36L46 33L47 40L40 44Z" fill="none" stroke="#fdba74" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="43" cy="35.5" r="1.3" fill="#fdba74" />
        </>
      )}
    </Badge>
  );
}

export function CameraLensIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="32" cy="32" r="8" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.9" />
          <circle cx="32" cy="32" r="15" stroke="#94a3b8" strokeWidth="1.6" opacity="0.45" />
          <circle cx="32" cy="32" r="10.5" stroke={`url(#${lineId})`} strokeWidth="2.2" />
          <circle cx="32" cy="32" r="3.2" fill="#fef3c7" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1={32 + 17 * Math.cos((deg * Math.PI) / 180)}
              y1={32 + 17 * Math.sin((deg * Math.PI) / 180)}
              x2={32 + 20 * Math.cos((deg * Math.PI) / 180)}
              y2={32 + 20 * Math.sin((deg * Math.PI) / 180)}
              stroke="#cbd5e1"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.5"
            />
          ))}
        </>
      )}
    </Badge>
  );
}

export function VideoCameraIcon({ className }) {
  const uid = useId();
  return (
    <Badge uid={uid} className={className}>
      {({ glowId, lineId, blurId }) => (
        <>
          <circle cx="27" cy="32" r="8.5" fill={`url(#${glowId})`} filter={`url(#${blurId})`} opacity="0.85" />
          <rect x="15" y="24" width="24" height="17" rx="3" stroke={`url(#${lineId})`} strokeWidth="2.2" />
          <circle cx="27" cy="32.5" r="5.5" stroke="#fef3c7" strokeWidth="1.8" />
          <path d="M39 29L48 25V40L39 36Z" stroke="#cbd5e1" strokeWidth="2" strokeLinejoin="round" opacity="0.8" />
          <rect x="19" y="18" width="7" height="6" rx="1.5" stroke="#94a3b8" strokeWidth="1.5" opacity="0.5" />
        </>
      )}
    </Badge>
  );
}
