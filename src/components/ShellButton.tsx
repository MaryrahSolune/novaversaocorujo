// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Star } from "lucide-react";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link 
      href="/credits" 
      className={cn(
        "group relative inline-flex items-center justify-center w-48 h-12 rounded-full overflow-hidden",
        "bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400",
        "shadow-lg transition-all duration-300 ease-in-out",
        "group-hover:-translate-y-0.5",
        "group-hover:shadow-[0_0_15px_4px_hsl(var(--accent)/0.3)]"
      )}
      aria-label={t('purchaseMoreCreditsButton')}
    >
      {/* The shine/spotlight effect element */}
      <span className="absolute inset-0 w-full h-full block transform -skew-x-45 bg-white/20 animate-button-shine group-hover:animate-none" />

      {/* Content wrapper with relative positioning and z-index to stay on top */}
      <div className="relative z-10 flex items-center justify-between w-full h-full">
        <span 
          className="pl-5 pr-12 text-yellow-300 font-bold text-lg tracking-wide uppercase"
          style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.7)' }}
        >
          OBTER ESTRELAS
        </span>
        
        <div className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-gradient-to-br from-purple-700 to-purple-900 flex items-center justify-center shadow-inner-strong">
            <Star className="h-6 w-6 text-yellow-300" style={{filter: 'drop-shadow(0 0 5px rgba(253, 224, 71, 0.9))'}}/>
        </div>
      </div>
    </Link>
  );
}
