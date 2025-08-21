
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
  const { userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // This effect is the definitive guard for admin redirection.
    // It will run whenever the authentication state or the user profile data changes.
    
    // We wait until the authentication process is fully resolved (`authLoading` is false).
    if (!authLoading) {
      // Once auth is resolved, we check if we have a user profile.
      if (userProfile) {
        // If the profile is loaded and the role is 'admin',
        // and the user is NOT already in an admin-related page,
        // we redirect them to the admin dashboard.
        if (userProfile.role === 'admin' && !pathname.startsWith('/admin')) {
          router.replace('/admin');
        }
      }
    }
  }, [userProfile, authLoading, router, pathname]);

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
