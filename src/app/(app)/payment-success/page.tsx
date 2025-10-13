// src/app/(app)/payment-success/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, ArrowLeft, PartyPopper } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { FallingGifts } from '@/components/FallingGifts';
import Image from 'next/image';

export default function PaymentSuccessPage() {
  const { refreshCredits } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // A presença do session_id confirma que o usuário veio da Stripe.
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      // Atualiza os créditos do usuário em segundo plano.
      // O webhook já deve ter feito isso, mas uma atualização aqui garante que a UI
      // do header (se visível) também reflita o novo saldo.
      refreshCredits();

      // Exibe uma notificação de sucesso.
      toast({
        title: "Pagamento Concluído com Sucesso!",
        description: "Suas estrelas foram adicionadas à sua conta. Obrigado!",
      });

      // Limpa a URL para evitar que a notificação apareça novamente ao recarregar.
      router.replace('/payment-success', { scroll: false });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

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
