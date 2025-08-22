
'use client';

import type { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppHeader from '@/components/AppHeader'; 

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { currentUser, loading: authLoading } = useAuth();
  const userProfile = currentUser;
  const { t } = useLanguage();
  const router = useRouter();

  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!userProfile) {
        // Not logged in, send to login page.
        router.replace('/login');
        return;
      }
      
      if (userProfile.role === 'admin') {
        setIsAuthorized(true);
      } else {
        // Logged in, but not an admin. Send to user dashboard.
        router.replace('/dashboard');
      }
    }
  }, [userProfile, authLoading, router]);

  // Show a loading screen while auth is loading or authorization is being confirmed.
  if (authLoading || !isAuthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Only render the admin layout when authorization is confirmed.
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader /> 
      <main className="flex-1">
        {children}
      </main>
      <footer className="py-6 md:px-8 md:py-0 bg-background border-t">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-20 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
            {t('footerText', { year: new Date().getFullYear() })} - {t('adminPanel')}
          </p>
        </div>
      </footer>
    </div>
  );
}

