// src/app/(app)/layout.tsx
'use client';

import AuthGuard from '@/components/AuthGuard';
import AppHeader from '@/components/AppHeader';
import type { ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [loadingHref, setLoadingHref] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Reseta o estado de carregamento sempre que a rota mudar.
    setLoadingHref(null);
  }, [pathname]);

  const footerLinks = [
    { href: "/about", label: "Sobre Nós" },
    { href: "/terms", label: "Termos de Serviço" },
    { href: "/privacy", label: "Política de Privacidade" },
    { href: "/contact", label: "Contato" },
  ];

  const FooterLink = ({ href, label }: { href: string; label: string }) => {
    const isLoading = loadingHref === href;
    return (
      <Link
        href={href}
        onClick={() => setLoadingHref(href)}
        className={cn(
          "text-xs hover:underline underline-offset-4 flex items-center gap-2",
          isLoading ? "text-primary animate-pulse" : ""
        )}
      >
        {label}
        {isLoading && <Loader2 className="h-3 w-3 animate-spin" />}
      </Link>
    );
  };

  return (
    <AuthGuard>
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <main className="flex-1">
          {children}
        </main>
        <footer className="py-6 md:px-8 md:py-0 bg-background border-t">
          <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
            <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
              {t('footerText', { year: new Date().getFullYear() })}
            </p>
             <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-center justify-center">
                {footerLinks.map(link => (
                  <FooterLink key={link.href} href={link.href} label={link.label} />
                ))}
            </div>
          </div>
        </footer>
      </div>
    </AuthGuard>
  );
}
