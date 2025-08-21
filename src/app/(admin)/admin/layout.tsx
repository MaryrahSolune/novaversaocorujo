
'use client';

import type { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import AppHeader from '@/components/AppHeader'; 

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { userProfile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  // This state will be true only after we have confirmed the user is an admin.
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    // This effect will run whenever the auth state changes.
    if (!authLoading) {
      // If auth is resolved but there's no user profile, they are not logged in or data is missing.
      if (!userProfile) {
        router.push('/login');
        return;
      }
      
      // If we have a user profile, check the role.
      if (userProfile.role === 'admin') {
        setIsAuthorized(true);
      } else {
        // If they are a regular user, send them to their own dashboard.
        router.push('/dashboard');
      }
    }
    // Key dependencies: rerunning when auth state is resolved or when the profile is loaded.
  }, [userProfile, authLoading, router]);

  // The loading screen will show under two conditions:
  // 1. authLoading is true (Firebase is still checking who the user is).
  // 2. Auth is loaded, but we haven't yet confirmed they are an authorized admin.
  if (authLoading || !isAuthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Only when loading is false AND authorization is confirmed, render the admin layout.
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
