'use client';

import AuthGuard from '@/components/AuthGuard';
import AppHeader from '@/components/AppHeader';
import type { ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function AppLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { userProfile, loading: authLoading, currentUser } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!authLoading && currentUser) {
      if (userProfile?.role === 'admin' && !pathname.startsWith('/admin')) {
        router.push('/admin');
      } else if (userProfile?.role === 'user' && pathname.startsWith('/admin')) {
        router.push('/dashboard');
      }
    }
    if (!authLoading && !currentUser && !pathname.startsWith('/login') && !pathname.startsWith('/signup')) {
        // If not loading, no user, and not on auth pages, redirect to login
        // This complements AuthGuard for scenarios where AuthGuard might not cover initial page load complexities.
        // router.push('/login'); // AuthGuard should handle this primarily. This is a fallback.
    }

  }, [userProfile, authLoading, currentUser, router, pathname]);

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
             <div className="flex gap-4 items-center justify-center">
                <Link href="/about" className="text-xs hover:underline underline-offset-4">Sobre Nós</Link>
                <Link href="/terms" className="text-xs hover:underline underline-offset-4">Termos de Serviço</Link>
                <Link href="/privacy" className="text-xs hover:underline underline-offset-4">Política de Privacidade</Link>
                <Link href="/contact" className="text-xs hover:underline underline-offset-4">Contato</Link>
            </div>
          </div>
        </footer>
      </div>
    </AuthGuard>
  );
}
