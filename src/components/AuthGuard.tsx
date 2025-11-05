
// src/components/AuthGuard.tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface AuthGuardProps {
  children: React.ReactNode;
}

const PUBLIC_PAGES = ['/credits', '/about', '/terms', '/privacy', '/contact'];

export default function AuthGuard({ children }: AuthGuardProps) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();

  useEffect(() => {
    if (loading) {
      return; // Do nothing while loading
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
    const isPublicPage = PUBLIC_PAGES.includes(pathname);

    // If there is a user, and they are on an auth page, redirect them.
    if (currentUser && isAuthPage) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
      return;
    }

    // If there is NO user, and they are on a protected page (not auth and not public), redirect them.
    if (!currentUser && !isAuthPage && !isPublicPage) {
      router.replace('/login');
      return;
    }
  }, [currentUser, loading, router, pathname]);

  // Determine if a redirect is imminent to show the loader
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  const isPublicPage = PUBLIC_PAGES.includes(pathname);
  const showLoader = loading || (currentUser && isAuthPage) || (!currentUser && !isAuthPage && !isPublicPage);

  if (showLoader) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // If the state is consistent (e.g., user is logged in and on an app page, or on a public page), render children.
  return <>{children}</>;
}
