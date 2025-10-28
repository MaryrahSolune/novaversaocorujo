// src/app/(auth)/layout.tsx
"use client";

import type { ReactNode } from 'react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { LanguageSwitcher } from '@/components/AppHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import AuthGuard from '@/components/AuthGuard';

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col items-center justify-center bg-black p-4 relative overflow-hidden">
        
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <LanguageSwitcher />
        </div>

        <div className="flex flex-col items-center text-center z-10 mb-8">
          <a href="/">
            <Image 
              src="/img/simples.png" 
              alt="Coruja Mística Logo" 
              width={120} 
              height={120} 
              className="sm:w-[180px] sm:h-[180px]" 
              data-ai-hint="mystical owl logo"
            />
          </a>
          <h1 className="text-4xl sm:text-5xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow">
            {isClient ? t('mysticInsights') : "Coruja Mística"}
          </h1>
          <p className="text-muted-foreground mt-2 text-md sm:text-lg">
            {isClient ? t('authLayoutSubtitle') : "Desvende os segredos do seu caminho com interpretações de Tarô e Sonhos por IA."}
          </p>
        </div>

        <div className="w-full max-w-md z-10">
          {children}
        </div>
      </div>
    </AuthGuard>
  );
}
