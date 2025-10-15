// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Star } from "lucide-react";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link href="/credits" className="group relative" aria-label={t('purchaseMoreCreditsButton')}>
      <div
        className={cn(
          "relative flex items-center justify-between w-48 h-12 rounded-full",
          "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400",
          "shadow-lg transition-all duration-300 ease-in-out",
          "group-hover:shadow-xl group-hover:shadow-primary/30 group-hover:-translate-y-0.5",
          "animate-subtle-glow" // Apply the new glowing animation
        )}
      >
        {/* Main button text area */}
        <span 
          className="pl-5 pr-12 text-yellow-300 font-bold text-sm tracking-wide uppercase"
          style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.5)' }} // Text shadow for better readability
        >
          OBTER ESTRELAS
        </span>
        
        {/* 3D Circle for Icon */}
        <div className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center shadow-inner-strong">
            <Star className="h-6 w-6 text-yellow-300" style={{filter: 'drop-shadow(0 0 5px rgba(253, 224, 71, 0.9))'}}/>
        </div>
        
         {/* Subtle shine animation */}
        <div className="absolute top-0 left-0 h-full w-full overflow-hidden rounded-full">
          <div className="absolute top-0 left-0 h-full w-32 -skew-x-12 animate-button-shine bg-white/20 blur-md"></div>
        </div>
      </div>
    </Link>
  );
}
