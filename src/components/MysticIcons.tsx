// src/components/MysticIcons.tsx
'use client';

import type { SVGProps } from 'react';
import { Flame, Mountain, Wind, Droplets } from 'lucide-react';

export const SunIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m4.93 19.07 1.41-1.41" />
    <path d="m17.66 6.34 1.41-1.41" />
  </svg>
);

export const MoonIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

export const MercuryIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 6V2" />
    <path d="M12 16v-4" />
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
    <path d="M8 16h8" />
  </svg>
);

export const VenusIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="9" r="4" />
    <path d="M12 13v9" />
    <path d="M9 19h6" />
  </svg>
);

export const MarsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="5.5" />
    <path d="m15 5 5 5" />
    <path d="m20 5-5 5" />
    <path d="M20 5h-5v5" />
  </svg>
);

export const JupiterIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M20 5h-7" />
    <path d="M16 5v14" />
    <path d="M4 12h7" />
    <path d="M7 12c0-3.5 6-3.5 6 0" />
    <path d="M7 12c0 3.5 6 3.5 6 0" />
  </svg>
);

export const SaturnIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12z" />
    <path d="M18 14a6 6 0 0 1-12 0" />
    <path d="M6 14h12" />
  </svg>
);

export const UranusIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="5" />
    <path d="M12 2v5" />
    <path d="M12 17v5" />
    <path d="M5.22 5.22l3.54 3.54" />
    <path d="m15.24 15.24 3.54 3.54" />
    <path d="M2 12h5" />
    <path d="M17 12h5" />
    <path d="m5.22 18.78 3.54-3.54" />
    <path d="m15.24 8.76 3.54-3.54" />
  </svg>
);

export const NeptuneIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 21V3" />
    <path d="M16 8H8" />
    <path d="M8 16h8" />
    <path d="M10 21a2 2 0 1 0 4 0 2 2 0 0 0-4 0" />
    <path d="M16 3c-2.33 2.33-2.33 6.17 0 8.5" />
    <path d="M8 3c2.33 2.33 2.33 6.17 0 8.5" />
  </svg>
);

export const PlutoIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="5.5" />
    <path d="M12 17.5V22" />
    <path d="M9 22h6" />
    <path d="M12 6.5C9.5 6.5 7 4 7 4" />
  </svg>
);

export const OghamIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 2L12 22" />
    <path d="M12 4L16 4" />
    <path d="M12 8L16 8" />
    <path d="M12 12L8 12" />
    <path d="M12 16L8 16" />
    <path d="M12 20L8 20" />
  </svg>
);

// Zodiac Icons - Updated with classic glyphs
export const AriesIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M25 75 V 25 C 25 10, 40 10, 50 25 C 60 10, 75 10, 75 25 V 75" />
  </svg>
);

export const TaurusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M50 50 a 25 25 0 1 0 0.0001 0" />
        <path d="M25 50 C 25 20, 75 20, 75 50" />
    </svg>
);

export const GeminiIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M30 20 V 80" />
        <path d="M70 20 V 80" />
        <path d="M20 30 H 80" />
        <path d="M20 70 H 80" />
    </svg>
);

export const CancerIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M25 40 a 20 20 0 1 0 0 20 H 75" />
        <path d="M75 60 a 20 20 0 1 1 0 -20 H 25" />
    </svg>
);

export const LeoIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M30 75 a 25 25 0 1 0 50 0 V 25 C 80 50, 50 50, 50 25" />
    </svg>
);

export const VirgoIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 80 V 20 H 40 V 80" />
        <path d="M40 80 V 20 H 60 V 80" />
        <path d="M60 80 V 20 H 80 V 50 C 80 75, 60 75, 60 50 V 80" />
    </svg>
);

export const LibraIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 75 H 80" />
        <path d="M20 60 H 80 C 90 60, 90 45, 80 45 H 20 C 10 45, 10 60, 20 60" />
        <path d="M50 45 V 25" />
    </svg>
);

export const ScorpioIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 80 V 20 H 40 V 80" />
        <path d="M40 80 V 20 H 60 V 80" />
        <path d="M60 80 V 20 H 80 V 50 L 95 35 M 80 50 L 65 65" />
    </svg>
);

export const SagittariusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M25 75 L 75 25" />
        <path d="M50 25 H 75 V 50" />
    </svg>
);

export const CapricornIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 50 V 20 H 45 V 50 C 45 65, 65 65, 65 50 C 65 35, 80 35, 80 50 C 80 65, 65 80, 50 80 S 20 65, 20 50 Z" />
    </svg>
);

export const AquariusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 40 L 40 60 L 60 40 L 80 60" />
        <path d="M20 65 L 40 85 L 60 65 L 80 85" />
    </svg>
);

export const PiscesIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M25 20 C 50 20, 50 80, 25 80" />
        <path d="M75 20 C 50 20, 50 80, 75 80" />
        <path d="M20 50 H 80" />
    </svg>
);