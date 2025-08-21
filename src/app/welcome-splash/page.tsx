
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useLanguage } from '@/contexts/LanguageContext'; 
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ShieldCheck, User } from 'lucide-react';

export default function WelcomeSplashPage() {
  const router = useRouter();
  const { t } = useLanguage(); 
  const { userProfile, loading: authLoading } = useAuth();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    // This effect runs when the user's profile is loaded or the loading state changes.
    if (!authLoading && userProfile) {
      const isAdmin = userProfile.role === 'admin';
      
      // Set the status message to be displayed to the user.
      if (isAdmin) {
        setStatusMessage('Acesso de Administrador Concedido. Redirecionando...');
      } else {
        setStatusMessage('Acesso de Consulente Verificado. Redirecionando...');
      }

      // Redirect after a short delay to allow the user to see the message.
      const timer = setTimeout(() => {
        if (isAdmin) {
          router.replace('/admin');
        } else {
          router.replace('/dashboard');
        }
      }, 1500); // 1.5 second delay for the message

      return () => clearTimeout(timer);
    }

    // Handle case where user is not logged in after loading
    if (!authLoading && !userProfile) {
        router.replace('/login');
    }

  }, [userProfile, authLoading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 relative overflow-hidden animated-aurora-background">
      <div className="z-10 text-center">
        <Image
          src="/img/espiral.gif" 
          alt={t('mysticInsights') + " - Loading"} 
          data-ai-hint="mystical spiral loading animation" 
          width={400} 
          height={400} 
          unoptimized={true} 
          priority 
        />
        <div className="mt-6 h-16 flex items-center justify-center">
          {statusMessage ? (
              <Card className='bg-background/70 backdrop-blur-sm animate-fade-in'>
                  <CardContent className='p-4'>
                      <p className="text-lg text-primary font-semibold flex items-center gap-2">
                         {userProfile?.role === 'admin' ? <ShieldCheck className='h-5 w-5' /> : <User className='h-5 w-5' />}
                         {statusMessage}
                      </p>
                  </CardContent>
              </Card>
          ) : (
             <p className="text-lg text-primary animate-pulse flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                {t('loadingMysticalSpace')}
             </p>
          )}
        </div>
      </div>
    </div>
  );
}
