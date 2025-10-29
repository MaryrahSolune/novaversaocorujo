// src/app/(app)/payment-success/page.tsx
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, ArrowLeft, PartyPopper, Loader2, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { FallingGifts } from '@/components/FallingGifts';
import Image from 'next/image';

function PaymentSuccessContent() {
  const { currentUser, refreshUserProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!currentUser) {
        // Se o usuário não estiver logado quando a página carregar, não podemos verificar a sessão.
        // Isso pode acontecer se a sessão do usuário expirar.
        setStatus('error');
        setErrorMessage("Sessão de usuário não encontrada. Por favor, faça login para verificar seu pagamento.");
        return;
    }

    if (!sessionId) {
      // Se não houver session_id, é um acesso direto à URL.
      setStatus('error');
      setErrorMessage("Sessão de pagamento não encontrada. Se você completou um pagamento, o sistema pode levar alguns instantes para confirmar.");
      return;
    }

    let attempts = 0;
    const maxAttempts = 10;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const response = await fetch('/api/verify_session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, userId: currentUser.uid }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          clearInterval(interval);
          setStatus('success');
          toast({
            title: "Pagamento Confirmado!",
            description: "Suas estrelas foram adicionadas com sucesso à sua conta.",
          });
          await refreshUserProfile();
          // Redireciona para o dashboard após o sucesso
          router.replace('/dashboard');
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setStatus('error');
          setErrorMessage(data.error || "Não foi possível confirmar seu pagamento após várias tentativas. Por favor, verifique seu saldo de estrelas mais tarde ou entre em contato com o suporte.");
          toast({
            title: "Atraso na Confirmação",
            description: "Ainda estamos confirmando seu pagamento. Suas estrelas podem levar alguns instantes para aparecer.",
            variant: "default",
          });
        }
      } catch (error) {
        console.error("Verification error:", error);
        if (attempts >= maxAttempts) {
          clearInterval(interval);
          setStatus('error');
          setErrorMessage("Ocorreu um erro de comunicação ao tentar verificar seu pagamento. Por favor, contate o suporte se os créditos não aparecerem.");
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [searchParams, refreshUserProfile, toast, router, currentUser]);

  if (status === 'processing') {
    return (
      <Card className="text-center p-8 animated-aurora-background">
        <div className="relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md">
          <CardHeader>
            <Loader2 className="h-12 w-12 text-primary mx-auto animate-spin" />
            <CardTitle className="text-3xl font-serif mt-4">Processando seu Pagamento</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Estamos confirmando a sua compra com o universo... Suas novas estrelas estão a caminho! Por favor, aguarde um momento.
            </p>
          </CardContent>
        </div>
      </Card>
    );
  }
  
  if (status === 'error') {
     return (
       <Card className="text-center p-8 animated-aurora-background">
         <div className="relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md">
            <CardHeader>
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
              <CardTitle className="text-3xl font-serif mt-4 text-destructive">Ocorreu um Problema</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                {errorMessage || "Não foi possível confirmar seu pagamento. Por favor, verifique seu saldo de estrelas e, se necessário, entre em contato com o suporte."}
              </p>
               <Button asChild size="lg" className="w-full sm:w-auto mt-6">
                  <Link href="/dashboard">
                      <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel
                  </Link>
              </Button>
            </CardContent>
         </div>
       </Card>
     )
  }

  // Este estado de 'sucesso' será visto brevemente antes do redirecionamento,
  // ou se o redirecionamento falhar por algum motivo.
  return (
    <div className="relative w-full">
      <FallingGifts colorClass="text-accent/80" shadowColor="#f59e0b" />
      <div className="animated-aurora-background rounded-xl">
        <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl text-center">
          <CardHeader>
            <div className="w-24 h-24 mx-auto p-4 flex items-center justify-center bg-green-500/20 rounded-full border-2 border-green-500">
              <PartyPopper className="h-12 w-12 text-green-400" />
            </div>
            <CardTitle className="text-4xl font-serif mt-4">Pagamento Realizado!</CardTitle>
            <CardDescription className="text-lg">
              Sua jornada mística acaba de receber um novo impulso.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Agradecemos pela sua confiança! Suas novas estrelas já estão brilhando em sua conta. Redirecionando...
            </p>
            <Image
              src="/img/gato com livro.gif"
              alt="Gato místico lendo um livro"
              data-ai-hint="mystical cat reading book"
              width={200}
              height={200}
              unoptimized
              className="mx-auto rounded-lg"
            />
          </CardContent>
          <CardContent>
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-5 w-5" /> Voltar ao Painel Principal
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


export default function PaymentSuccessPage() {
  return (
    <div className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[80vh]">
        <Suspense fallback={
            <Card className="text-center p-8">
                <CardHeader>
                    <Loader2 className="h-12 w-12 text-primary mx-auto animate-spin" />
                    <CardTitle className="text-3xl font-serif mt-4">Carregando...</CardTitle>
                </CardHeader>
            </Card>
        }>
            <PaymentSuccessContent />
        </Suspense>
    </div>
  );
}
