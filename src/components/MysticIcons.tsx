// src/components/MysticIcons.tsx
'use client';

import type { SVGProps } from 'react';
import { Flame, Mountain, Wind, Droplets } from 'lucide-react';

export const SunIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="50" cy="50" r="30" />
    <circle cx="50" cy="50" r="5" fill="currentColor"/>
  </svg>
);

export const MoonIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M40 20 A 30 30 0 1 1 40 80 A 25 25 0 1 0 40 20 Z" />
  </svg>
);

export const MercuryIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="50" cy="50" r="25" />
        <path d="M50 75 V 90" />
        <path d="M35 90 H 65" />
        <path d="M35 25 C 35 10 65 10 65 25" />
    </svg>
);


export const VenusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="50" cy="40" r="30" />
        <path d="M50 70 V 95" />
        <path d="M35 80 H 65" />
    </svg>
);

export const MarsIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="40" cy="60" r="30" />
        <path d="M65 35 L 85 15" />
        <path d="M70 15 H 85 V 30" />
    </svg>
);

export const JupiterIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M30 50 H 70" />
        <path d="M50 20 V 80" />
        <path d="M30 20 C 30 5, 70 5, 70 20" />
    </svg>
);

export const SaturnIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M50 40 V 80" />
        <path d="M35 65 H 65" />
        <path d="M20 40 C 20 20, 80 20, 80 40" />
    </svg>
);

export const UranusIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M30 20 V 60" />
        <path d="M70 20 V 60" />
        <path d="M20 40 H 80" />
        <path d="M50 60 V 85" />
        <circle cx="50" cy="85" r="10" />
    </svg>
);

export const NeptuneIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M50 20 V 80" />
        <path d="M20 50 H 80" />
        <path d="M25 20 C 25 5, 75 5, 75 20" />
    </svg>
);

export const PlutoIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="50" cy="40" r="25" />
        <path d="M50 65 V 90" />
        <path d="M35 80 H 65" />
        <path d="M20 40 C 20 15, 80 15, 80 40" />
    </svg>
);

export const YinYang = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
    <path d="M12 4a8 8 0 0 0 0 16 4 4 0 0 0 0-8 4 4 0 0 1 0-8z" />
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
        <path d="M25 40 a 20 20 0 1 0 0 20" />
        <path d="M75 60 a 20 20 0 1 1 0 -20" />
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
        <path d="M60 80 V 20 H 80 V 50 C 80 75, 60 75, 60 50 L 75 80" />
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
        <path d="M45 55 L 70 30" />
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

    