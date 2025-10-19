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
    if (loading) {
      return; // Still authenticating, wait.
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    if (!currentUser && !isAuthPage) {
      // Not logged in and not on an auth page, redirect to login.
      router.replace('/login');
    } else if (currentUser && isAuthPage) {
      // Logged in and on an auth page, redirect to the correct dashboard.
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    }
  }, [currentUser, loading, router, pathname]);

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

  // While loading, or during the redirect flicker, show a full-page loader.
  if (loading || (currentUser && isAuthPage) || (!currentUser && !isAuthPage && pathname !== '/')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // If everything is correct, render the children.
  return <>{children}</>;
}
