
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
    // Wait until the authentication status is fully resolved.
    if (loading) {
      return;
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    // If not authenticated and not on an auth page, redirect to login.
    if (!currentUser && !isAuthPage) {
      router.replace('/login');
    }
    
    // If authenticated and on an auth page, redirect to the appropriate dashboard.
    if (currentUser && isAuthPage) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    }
    
  }, [currentUser, loading, router, pathname]);
  
  // While loading, show a spinner. This prevents content flashing and premature redirects.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Prevents flashing the login page for an authenticated user before redirecting.
  // Or flashing the app page for an unauthenticated user.
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  if ((currentUser && isAuthPage) || (!currentUser && !isAuthPage)) {
     return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }
  
  // If all checks pass, render the requested page.
  return <>{children}</>;
}
