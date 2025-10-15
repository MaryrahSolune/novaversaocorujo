// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link href="/credits" className="group relative w-48 h-16 flex items-center justify-center filter hover:brightness-110 transition-all duration-300" aria-label={t('purchaseMoreCreditsButton')}>
      {/* Base SVG for the button shape */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 192 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full drop-shadow-lg"
      >
        {/* Gradient Definition */}
        <defs>
          <linearGradient id="stoneGradient" x1="0" y1="0" x2="192" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00A9E2"/>
            <stop offset="1" stopColor="#007299"/>
          </linearGradient>
        </defs>
        
        {/* Main Button Path */}
        <path 
          d="M44.6288 0.5H182.17C187.971 0.5 191.134 7.21893 188.01 11.5337L167.382 39.0689C166.453 40.285 166.433 41.9036 167.337 43.141L187.202 62.4663C190.564 66.1432 187.12 72.4999 181.161 72.4999H10.1587C4.19914 72.4999 0.755472 66.1433 4.11776 62.4663L23.9825 43.141C24.8863 41.9036 24.8665 40.285 23.9378 39.0689L3.30908 11.5337C0.185797 7.21893 3.34856 0.5 9.14981 0.5H44.6288Z"
          transform="scale(1, 0.88) translate(0, 4)"
          fill="url(#stoneGradient)"
        />
        {/* Star shape on the left */}
        <path 
          d="M32 3.5L37.1631 16.2061L51.0214 17.5528L40.4472 26.9918L43.4351 40.9472L32 33.725L20.5649 40.9472L23.5528 26.9918L12.9786 17.5528L26.8369 16.2061L32 3.5Z"
          fill="#005270"
          className="opacity-70"
        />
         {/* Cracks for texture */}
        <path d="M48 10L55 15" stroke="white" strokeOpacity="0.2" strokeWidth="0.5"/>
        <path d="M170 12L175 8" stroke="white" strokeOpacity="0.2" strokeWidth="0.5"/>
        <path d="M160 52L165 58" stroke="white" strokeOpacity="0.2" strokeWidth="0.5"/>
      </svg>
      
      {/* Text in the middle */}
       <span className="relative z-10 text-white font-bold text-base tracking-wider uppercase drop-shadow-[0_1.2px_1.2px_rgba(0,0,0,0.6)]">
         OBTER ESTRELAS
       </span>
    </Link>
  );
}
