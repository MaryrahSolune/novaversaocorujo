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
      return; // Ação de redirecionamento tomada, encerra o efeito.
    }

    // Se o usuário NÃO ESTIVER LOGADO e estiver tentando acessar qualquer página que NÃO SEJA de autenticação
    if (!currentUser && !isAuthPage) {
      router.replace('/login');
      return; // Ação de redirecionamento tomada, encerra o efeito.
    }

  }, [currentUser, loading, router, pathname]);

  // Se o estado de autenticação ainda estiver carregando, mostre um loader global.
  // Isso previne o "flash" de conteúdo inadequado.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

  // Se a lógica de redirecionamento do useEffect ainda não terminou
  // (por exemplo, um usuário logado está na página de login), continue mostrando o loader
  // para evitar exibir a página de login desnecessariamente.
  if (currentUser && isAuthPage) {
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
