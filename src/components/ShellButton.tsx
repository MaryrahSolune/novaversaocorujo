// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export function ShellButton() {
  const { t } = useLanguage();

  return (
    <Link href="/credits" className="group relative w-[140px] h-[70px] flex items-center justify-center" aria-label={t('purchaseMoreCreditsButton')}>
      {/* Shell Shape */}
      <div className="absolute w-full h-full [clip-path:polygon(50%_0,61%_35%,98%_35%,68%_57%,79%_91%,50%_70%,21%_91%,32%_57%,2%_35%,39%_35%)] bg-gradient-to-br from-primary via-accent to-secondary transition-transform duration-300 group-hover:scale-110 group-active:scale-105" />
      
      {/* Pearl / Text */}
      <div className="absolute w-16 h-16 rounded-full bg-background flex items-center justify-center transition-transform duration-300 group-hover:scale-90">
         <span className="text-[10px] font-bold text-center text-primary leading-tight animate-pearl-glow">
            OBTER ESTRELAS
         </span>
      </div>
    </Link>
  );
}
