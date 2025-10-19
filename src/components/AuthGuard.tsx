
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
      return; // Aguarda o fim do carregamento do estado de autenticação
    }

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!currentUser && !isAuthPage) {
      // Se não há usuário e não estamos numa página de autenticação, redireciona para o login
      router.push('/login');
    } else if (currentUser && isAuthPage) {
      // Se há um usuário e ele está tentando acessar login/signup, redireciona para o dashboard
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.push(destination);
    }
  }, [currentUser, loading, router, pathname]);

  // Enquanto carrega, mostra o loading em qualquer página.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Se não estiver carregando, e a rota está correta para o estado de autenticação, mostra o conteúdo.
  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if ((!currentUser && isAuthPage) || (currentUser && !isAuthPage)) {
    return <>{children}</>;
  }

  // Em outros casos (ex: usuário logado em página de auth), mostra a tela de loading enquanto redireciona.
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
    </div>
  );
}
