
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage(); // Get the t function

  useEffect(() => {
    // Only redirect if loading is complete and there is no user.
    if (!loading && !currentUser) {
      router.push('/login');
    }
  }, [currentUser, loading, router]);

  if (loading) {
    // While loading, show a skeleton screen to prevent rendering child components
    // that might also have auth logic. This is a safe loading state.
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Skeleton className="h-12 w-12 rounded-full mb-4" />
        <Skeleton className="h-4 w-[250px] mb-2" />
        <Skeleton className="h-4 w-[200px]" />
      </div>
    );
  }

  if (!currentUser) {
    // This state is briefly hit before the useEffect redirects.
    // Returning null prevents any rendering of the children components.
    return null; 
  }

  // If loading is finished and there is a user, render the children.
  return <>{children}</>;
}
