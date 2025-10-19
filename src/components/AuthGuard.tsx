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
    // Não tome nenhuma decisão enquanto a autenticação estiver carregando.
    if (loading) {
      return;
    }

    const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');

    // Se o usuário não estiver logado e tentar acessar uma página protegida,
    // redirecione para o login.
    if (!currentUser && !isAuthPage) {
      router.replace('/login');
      return;
    }
    
    // Se o usuário estiver logado e tentar acessar uma página de autenticação,
    // redirecione para o dashboard apropriado. Esta é a correção principal.
    if (currentUser && isAuthPage) {
      const destination = currentUser.role === 'admin' ? '/admin' : '/dashboard';
      router.replace(destination);
      return;
    }
    
  }, [currentUser, loading, router, pathname]);
  
  // Mostra um loader enquanto o estado de autenticação está sendo verificado.
  // Isso evita o "flash" de conteúdo protegido para usuários não autenticados.
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }

  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
  // Se estivermos em um estado de transição (logado mas na pág de login, ou deslogado e fora dela),
  // mostramos o loader para aguardar o redirecionamento do useEffect.
  if ((currentUser && isAuthPage) || (!currentUser && !isAuthPage)) {
     return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{t('loadingMysticalSpace')}</p>
      </div>
    );
  }
  
  // Se o estado for consistente (logado em pág protegida, ou deslogado em pág pública), renderiza o conteúdo.
  return <>{children}</>;
}
