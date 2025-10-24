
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

export default function AuthGuard({ children }: AuthGuardProps) {
  const { currentUser, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLanguage();

  useEffect(() => {
    if (loading) {
      return; // Não faça nada enquanto carrega
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    // Se o usuário está logado e tenta acessar uma página de autenticação
    if (currentUser && isAuthPage) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    }

    // Se o usuário não está logado e tenta acessar uma página protegida
    if (!currentUser && !isAuthPage) {
      router.replace('/login');
    }
  }, [currentUser, loading, router, pathname]);

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  
  // Mostra a tela de carregamento se a autenticação estiver em andamento,
  // ou se um redirecionamento estiver prestes a acontecer para evitar piscar de tela.
  if (loading || (currentUser && isAuthPage) || (!currentUser && !isAuthPage)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Se o estado é consistente (logado em página de app, deslogado em página de auth), mostra o conteúdo.
  return <>{children}</>;
}
