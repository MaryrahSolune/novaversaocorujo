'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();

  useEffect(() => {
    // Wait until the initial authentication check is complete.
    if (loading) {
      return;
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    if (!currentUser && !isAuthPage) {
      // If not logged in and trying to access a protected page, redirect to login.
      router.replace('/login');
    } else if (currentUser && isAuthPage) {
      // If logged in and on an auth page, redirect to the appropriate dashboard.
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    }
    
  }, [currentUser, loading, router, pathname]);

  // While the initial authentication is loading, show a spinner.
  // This prevents flashing content and race conditions.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // If a redirect is about to happen, we can also show the loading screen.
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  if (currentUser && isAuthPage) {
     return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // If not logged in and not on an auth page, AuthGuard is redirecting. Show loader.
  if (!currentUser && !isAuthPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Otherwise, render the requested page.
  return <>{children}</>;
}
