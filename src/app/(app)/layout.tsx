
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
    // Redirect admin users to the admin panel.
    // This check runs when auth state is resolved and a user profile is available.
    if (!authLoading && userProfile) {
      if (userProfile.role === 'admin' && !pathname.startsWith('/admin')) {
        router.replace('/admin');
      }
    }
  }, [userProfile, authLoading, router, pathname]);

  // Render children only if the user is not an admin, or if the redirection hasn't happened yet.
  // This prevents briefly showing user content to an admin before redirection.
  if (userProfile?.role === 'admin') {
    return null; 
  }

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
