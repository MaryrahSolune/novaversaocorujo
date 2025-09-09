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

// Zodiac Icons
export const AriesIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 5V2" />
        <path d="M5 12H2" />
        <path d="M19 12h3" />
        <path d="M12 19v3" />
        <path d="M18.36 18.36l-2.12-2.12" />
        <path d="M5.64 5.64l2.12 2.12" />
        <path d="M12 5a7 7 0 1 0 0 14" />
    </svg>
);
export const TaurusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 5V2" />
        <path d="M5 12H2" />
        <path d="M19 12h3" />
        <path d="M12 19v3" />
        <path d="M18.36 18.36l-2.12-2.12" />
        <path d="M5.64 5.64l2.12 2.12" />
        <path d="M12 12m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0" />
        <path d="M12 5c-4 0-4 4-4 4" />
        <path d="M16 5c0 0-0 4-4 4" />
    </svg>
);
export const GeminiIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 3v18" />
        <path d="M18 3v18" />
        <path d="M3 6h18" />
        <path d="M3 18h18" />
    </svg>
);
export const CancerIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 12a6 6 0 1 0 12 0" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="M7 6l-2-2" />
        <path d="M17 6l2-2" />
        <path d="M7 18l-2 2" />
        <path d="M17 18l2 2" />
    </svg>
);
export const LeoIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 5V2" />
        <path d="M5 12H2" />
        <path d="M19 12h3" />
        <path d="M12 19v3" />
        <path d="M18.36 18.36l-2.12-2.12" />
        <path d="M5.64 5.64l2.12 2.12" />
        <path d="M12 12m-7 0a7 7 0 1 0 14 0 7 7 0 1 0-14 0" />
        <path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
    </svg>
);
export const VirgoIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 3v18" />
        <path d="M12 3v18" />
        <path d="M18 3v18" />
        <path d="M6 12h12" />
    </svg>
);
export const LibraIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 12h18" />
        <path d="M6 7l6-4 6 4" />
        <path d="M6 17l6 4 6-4" />
    </svg>
);
export const ScorpioIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 3v18" />
        <path d="M12 3v18" />
        <path d="M18 3v18" />
        <path d="M6 12h12" />
        <path d="M18 12l-6 6-6-6" />
    </svg>
);
export const SagittariusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M5 19l14-14" />
        <path d="M19 5v14H5" />
    </svg>
);
export const CapricornIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 3v18" />
        <path d="M18 3v18" />
        <path d="M6 10h12" />
        <path d="M6 15h12" />
    </svg>
);
export const AquariusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M3 12h18" />
        <path d="M3 6h18" />
        <path d="M3 18h18" />
    </svg>
);
export const PiscesIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M6 9l6 6 6-6" />
        <path d="M6 15l6-6 6 6" />
    </svg>
);
