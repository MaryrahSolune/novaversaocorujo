// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link href="/credits" className="group relative w-24 h-24 flex items-center justify-center" aria-label={t('purchaseMoreCreditsButton')}>
      
      {/* Base/Light behind the shell */}
      <div className={cn(
        "absolute w-20 h-20 rounded-full bg-gradient-to-br from-pink-400/20 via-primary/20 to-secondary/20",
        "blur-md transition-all duration-500 ease-in-out group-hover:blur-lg"
      )} />

      {/* Shell body with gradient */}
      <div className={cn(
        "absolute w-[88px] h-[88px] bg-gradient-to-br from-primary/70 via-pink-400/60 to-secondary/70",
        "transition-all duration-300 ease-in-out group-hover:scale-110",
        "animate-subtle-shine", // New animation
        "[clip-path:polygon(50%_0%,_100%_38%,_82%_100%,_18%_100%,_0%_38%)]"
      )} />

      {/* Pearl in the middle */}
      <div className={cn(
        "absolute w-16 h-16 rounded-full bg-background/90 flex items-center justify-center text-center",
        "transition-transform duration-300 ease-in-out group-hover:scale-95 group-active:scale-90",
        "shadow-inner shadow-black/30 border border-primary/20"
      )}>
         <span className="text-[10px] font-bold text-primary leading-tight animate-pearl-glow uppercase">
            OBTER ESTRELAS
         </span>
      </div>
      
       {/* Shell lines */}
      {[...Array(7)].map((_, i) => (
        <div 
          key={i}
          className="absolute bottom-[10px] h-1/2 w-px bg-primary/20 origin-top transition-all duration-300 group-hover:bg-primary/40"
          style={{ transform: `rotate(${-45 + i * 15}deg)` }}
        />
      ))}
    </Link>
  );
}
