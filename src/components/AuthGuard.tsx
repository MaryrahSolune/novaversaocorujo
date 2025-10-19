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
    // Wait until the authentication status is determined
    if (loading) {
      return;
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
    const isAdminPage = pathname.startsWith('/admin');

    if (!currentUser && !isAuthPage) {
      // If user is not logged in and not on an auth page, redirect to login.
      router.replace('/login');
    } else if (currentUser) {
      if (isAuthPage) {
        // If user is logged in and on an auth page, redirect to the correct dashboard.
        const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
        router.replace(destination);
      } else if (isAdminPage && currentUser.role !== 'admin') {
        // If a non-admin user tries to access an admin page, redirect to user dashboard.
        router.replace('/dashboard');
      }
    }
  }, [currentUser, loading, router, pathname]);

  // Show a loading screen while authentication is in progress,
  // or if a redirect is imminent to prevent content flashing.
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  if (loading || (currentUser && isAuthPage) || (!currentUser && !isAuthPage && pathname !== '/')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  return <>{children}</>;
}
