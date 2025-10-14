// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link href="/credits" className="group relative w-24 h-24 flex items-center justify-center" aria-label={t('purchaseMoreCreditsButton')}>
      {/* Shell body with gradient */}
      <div className={cn(
        "absolute w-[80px] h-[80px] rounded-t-full bg-gradient-to-br from-primary/70 via-pink-400/60 to-secondary/70 transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:shadow-mystic-glow",
        "[clip-path:polygon(0%_20%,_50%_0,_100%_20%,_100%_100%,_0_100%)]"
      )} />

       {/* Pearl in the middle */}
      <div className={cn(
        "absolute w-16 h-16 rounded-full bg-background/90 flex items-center justify-center text-center transition-transform duration-300 ease-in-out group-hover:scale-95 group-active:scale-90",
        "shadow-inner shadow-black/30 border border-primary/20"
      )}>
         <span className="text-[10px] font-bold text-primary leading-tight animate-pearl-glow uppercase">
            OBTER ESTRELAS
         </span>
      </div>
      
       {/* Shell lines */}
      {[...Array(5)].map((_, i) => (
        <div 
          key={i}
          className="absolute bottom-0 h-1/2 w-[2px] bg-primary/20 origin-bottom transition-all duration-300 group-hover:bg-primary/40"
          style={{ transform: `rotate(${-40 + i * 20}deg)` }}
        />
      ))}
    </Link>
  );
}
