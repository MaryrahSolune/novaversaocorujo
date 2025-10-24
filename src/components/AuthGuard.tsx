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
    // Não faça nada enquanto o estado de autenticação está carregando.
    if (loading) {
      return;
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    // Se o usuário ESTIVER LOGADO e estiver tentando acessar uma página de autenticação (login/signup)
    if (currentUser && isAuthPage) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
    }

    // Se o usuário NÃO ESTIVER LOGADO e estiver tentando acessar qualquer página que NÃO SEJA de autenticação
    if (!currentUser && !isAuthPage) {
      router.replace('/login');
    }

  }, [currentUser, loading, router, pathname]);
  
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

  // Se o estado estiver carregando OU se a lógica de redirecionamento ainda não ocorreu
  // (ex: usuário logado na página de login), mostre o loader para evitar exibir a página errada.
  if (loading || (currentUser && isAuthPage) || (!currentUser && !isAuthPage)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  // Se o estado estiver consistente (usuário logado em página protegida, ou usuário deslogado em página de auth),
  // renderiza o conteúdo da página solicitada.
  return <>{children}</>;
}
