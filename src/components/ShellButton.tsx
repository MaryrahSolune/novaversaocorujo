// src/components/ShellButton.tsx
'use client';

import { cn } from "@/lib/utils";
import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Star, Loader2 } from "lucide-react";

interface ShellButtonProps {
  isLoading?: boolean;
  onClick?: () => void;
}

export function ShellButton({ isLoading = false, onClick }: ShellButtonProps) {
  const { t } = useLanguage();

  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={cn(
        "group relative inline-flex items-center justify-center w-48 h-12 rounded-xl overflow-hidden",
        "bg-gradient-to-r from-primary/80 via-secondary to-accent/70", // Gradiente mais suave
        "shadow-md transition-all duration-300 ease-in-out",
        "hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20",
        isLoading && "pointer-events-none opacity-80"
      )}
      aria-label={t('purchaseNowButton')}
    >
      <div className="relative z-10 flex items-center justify-between w-full h-full">
        <span 
          className={cn(
            "pl-5 pr-12 text-primary-foreground font-bold text-base tracking-wide uppercase transition-opacity duration-300",
            isLoading && "opacity-0"
          )}
          style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.4)' }}
        >
          {t('purchaseNowButton')}
        </span>
        
        <div className="absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-background/20 flex items-center justify-center shadow-inner-strong">
            {isLoading ? (
              <Loader2 className="h-6 w-6 text-yellow-300 animate-spin" />
            ) : (
              <Star className="h-6 w-6 text-yellow-300" style={{filter: 'drop-shadow(0 0 5px rgba(253, 224, 71, 0.7))'}}/>
            )}
        </div>
      </div>
    </button>
  );
}
