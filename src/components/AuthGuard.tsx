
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
    // Se não estiver carregando, e não houver usuário, redirecione para o login
    if (!loading && !currentUser) {
      router.push('/login');
    }

    // Se o usuário estiver logado e tentar acessar as páginas de login/signup, redirecione para o dashboard
    if (!loading && currentUser && (pathname === '/login' || pathname === '/signup')) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.push(destination);
    }

  }, [currentUser, loading, router, pathname]);

  if (loading || (!currentUser && pathname !== '/login' && pathname !== '/signup')) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Se o usuário está logado e tentando acessar uma página de autenticação, não renderize nada
  if (currentUser && (pathname === '/login' || pathname === '/signup')) {
    return null;
  }

  // Se há um usuário e não é uma página de autenticação, mostre o conteúdo protegido.
  return <>{children}</>;
}
