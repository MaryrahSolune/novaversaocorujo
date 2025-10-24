// src/app/(app)/payment-success/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, ArrowLeft, PartyPopper, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { FallingGifts } from '@/components/FallingGifts';
import Image from 'next/image';

export default function PaymentSuccessPage() {
  const { currentUser, refreshUserProfile } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isProcessing, setIsProcessing] = useState(true);
  const initialCreditsRef = useRef<number | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      // Se não houver session_id, pode ser um acesso direto à URL, então mostramos a tela de sucesso padrão, mas sem processamento.
      setIsProcessing(false);
      return;
    }

    if (currentUser && initialCreditsRef.current === null) {
      initialCreditsRef.current = currentUser.credits?.balance ?? 0;
    }

    // Tenta verificar a atualização do saldo por até 30 segundos.
    const interval = setInterval(async () => {
      if (currentUser) {
        await refreshUserProfile();
        // Após o refresh, o hook `useAuth` terá o `currentUser` atualizado.
        // A comparação será feita no próximo ciclo do `useEffect` que depende de `currentUser`.
      }
    }, 2500); // Verifica a cada 2.5 segundos

    const timeout = setTimeout(() => {
      clearInterval(interval);
      if (isProcessing) {
        toast({
          title: "Atraso na Confirmação",
          description: "Ainda estamos confirmando seu pagamento. Suas estrelas podem levar alguns instantes para aparecer.",
          variant: "default",
        });
        setIsProcessing(false); // Para de processar após o timeout
      }
    }, 30000); // Timeout de 30 segundos

    // Limpeza ao desmontar o componente
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  // A dependência de `isProcessing` garante que o timeout seja limpo corretamente quando o processamento termina.
  }, [searchParams, refreshUserProfile, toast, currentUser, isProcessing]);
  
  useEffect(() => {
    // Este efeito reage à mudança no `currentUser` (após `refreshUserProfile`)
    if (initialCreditsRef.current !== null && currentUser && (currentUser.credits?.balance ?? 0) > initialCreditsRef.current) {
        if(isProcessing) {
            setIsProcessing(false); // Para o processamento
            toast({
                title: "Pagamento Confirmado!",
                description: "Suas estrelas foram adicionadas com sucesso à sua conta.",
            });
            // Limpa a URL para evitar reprocessamento ao recarregar a página
            router.replace('/payment-success', { scroll: false });
        }
    }
  }, [currentUser, isProcessing, router, toast]);


  if (isProcessing) {
     return (
       <div className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[80vh]">
          <Card className="text-center p-8">
            <CardHeader>
              <Loader2 className="h-12 w-12 text-primary mx-auto animate-spin" />
              <CardTitle className="text-3xl font-serif mt-4">Processando seu Pagamento</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Estamos confirmando a sua compra com o universo... Suas novas estrelas estão a caminho! Por favor, aguarde um momento.
              </p>
            </CardContent>
          </Card>
       </div>
     )
  }

  return (
    <div className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[80vh]">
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
                        Agradecemos pela sua confiança! Suas novas estrelas já estão brilhando em sua conta, prontas para desvendar os próximos segredos que o universo reserva para você.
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
    </div>
  );
}
