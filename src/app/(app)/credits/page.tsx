// src/app/(app)/credits/page.tsx
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, Zap, Gift, Loader2, Star, Info, TestTube, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { claimFreeCredit } from '@/services/creditService';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ShellButton } from '@/components/ShellButton'; // Importa o ShellButton


const creditPackagesData = (t: Function) => [
  { id: 5, name: 'Pacote de Teste', credits: 1, priceBRL: 1.00, description: 'Um pacote para testar o fluxo de pagamento.', popular: false, icon: <TestTube className="h-5 w-5 text-lime-500" />, priceId: 'price_1S1W3qA8O2eise2HZogkfT7d' },
  { id: 1, name: t('seekersPack'), credits: 10, priceBRL: 8, description: t('seekersPackDescription'), popular: false, icon: <Zap className="h-5 w-5 text-yellow-500" />, priceId: 'price_1SHr0LARwKU2IUPRiEmM1b89' },
  { id: 2, name: t('oraclesBundle'), credits: 50, priceBRL: 25, description: t('oraclesBundleDescription'), popular: true, icon: <Zap className="h-5 w-5 text-orange-500" />, priceId: 'price_1SHr1LARwKU2IUPRGM9U2pGC' },
  { id: 3, name: t('mysticsTrove'), credits: 120, priceBRL: 50, description: t('mysticsTroveDescription'), popular: false, icon: <Zap className="h-5 w-5 text-purple-500" />, priceId: 'price_1SHr2vARwKU2IUPR8BK8G4wY' },
];

const freeCreditPackage = (t: Function) => ({
    id: 4, name: t('freeTrialPack'), credits: 1, priceBRL: 0, description: t('freeTrialPackDescription'), popular: false, icon: <Gift className="h-5 w-5 text-green-500" /> 
});

export default function CreditsPage() {
  const { t, locale } = useLanguage();
  const { toast } = useToast();
  const { currentUser, userCredits, refreshUserProfile } = useAuth();
  const [claimingFreeCredit, setClaimingFreeCredit] = useState(false);
  const [purchasingPackageId, setPurchasingPackageId] = useState<number | null>(null);

  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [isCheckoutDialogOpen, setIsCheckoutDialogOpen] = useState(false);
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const packages = creditPackagesData(t);
  const freePackage = freeCreditPackage(t);


  const handlePurchase = async (pkg: { id: number, priceId?: string }) => {
    if (!currentUser) {
      toast({ title: "Erro de Autenticação", description: "Você precisa estar logado para comprar estrelas.", variant: "destructive" });
      return;
    }

    if (!pkg.priceId) {
      toast({ title: "Erro de Configuração", description: "O ID do preço para este pacote não está configurado.", variant: "destructive" });
      return;
    }

    setPurchasingPackageId(pkg.id);

    try {
      // 1. Chame sua API para criar uma sessão de checkout
      const response = await fetch('/api/checkout_sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId: pkg.priceId, userId: currentUser.uid, userEmail: currentUser.email }),
      });

      const session = await response.json();

      if (!response.ok) {
        throw new Error(session.error || 'Não foi possível iniciar a sessão de pagamento.');
      }
      
      // Abre o diálogo com o link de checkout
      if (session.url) {
        window.location.href = session.url;
      } else {
        throw new Error("A URL de checkout não foi retornada pela API.");
      }

    } catch (error: any) {
      console.error("Erro no processo de compra:", error);
      toast({
        title: "Erro na Compra",
        description: error.message || "Ocorreu um erro ao tentar processar seu pagamento. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setPurchasingPackageId(null);
    }
  };


  const handleFreeCreditClaim = async (creditsAmount: number) => {
    if (!currentUser) {
      toast({ title: "Erro de Autenticação", description: "Você precisa estar logado.", variant: "destructive" });
      return;
    }

    if (userCredits?.freeCreditClaimed) {
      toast({
        title: t('mysticInsights'),
        description: t('freeCreditAlreadyClaimedToast'),
        variant: 'default'
      });
      return;
    }

    setClaimingFreeCredit(true);
    try {
        const result = await claimFreeCredit(currentUser.uid);
        if (result.success) {
            toast({
            title: t('mysticInsights'),
            description: t('freeCreditClaimedToast', { count: String(creditsAmount) })
            });
            await refreshUserProfile();
        } else {
            toast({
            title: t('errorGenericTitle'),
            description: result.message || t('freeCreditClaimFailedToast'),
            variant: 'destructive'
            });
        }
    } catch(error) {
        toast({ title: t('errorGenericTitle'), description: t('freeCreditClaimFailedToast'), variant: "destructive"});
    } finally {
        setClaimingFreeCredit(false);
    }
  };


  const getDisplayPrice = (priceBRL: number) => {
    if (priceBRL === 0) {
      return 'GRÁTIS';
    }
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
    }).format(priceBRL);
  };

  const isProcessing = purchasingPackageId !== null || claimingFreeCredit;

  return (
    <div className="bg-black">
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="text-center mb-12">
          <Star className="h-16 w-16 text-primary mx-auto mb-4" />
          <h1 className="text-4xl font-bold font-serif mb-2 text-white">{t('purchaseCreditsTitle')}</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('purchaseCreditsDescription')}
          </p>
           <Alert className="max-w-2xl mx-auto mt-6 text-left border-sky-400/50 bg-sky-900/20 text-sky-200">
                <Info className="h-4 w-4 !text-sky-400" />
                <AlertTitle className="font-bold">Modo de Teste Ativado</AlertTitle>
                <AlertDescription>
                   Esta é uma página de demonstração. Você pode usar os cartões de teste da Stripe para simular uma compra sem custo.
                </AlertDescription>
            </Alert>
        </div>

        <Dialog open={isCheckoutDialogOpen} onOpenChange={setIsCheckoutDialogOpen}>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>Sessão de Pagamento Criada</DialogTitle>
                <DialogDescription>
                    Sua sessão de pagamento seguro foi criada. Clique no botão abaixo para ser redirecionado para a página da Stripe e concluir sua compra.
                </DialogDescription>
                </DialogHeader>
                <div className="flex justify-center py-4">
                    <Button asChild size="lg">
                        <a href={checkoutUrl || ''} target="_blank" rel="noopener noreferrer">
                            Continuar para Pagamento <ExternalLink className="ml-2 h-4 w-4" />
                        </a>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>


        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
           {/* Free Credit Package */}
          <div className="relative">
            <div className="animated-aurora-background rounded-lg">
              <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300 flex flex-col z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-3 p-3 bg-accent/10 rounded-full w-fit">
                    {freePackage.icon}
                  </div>
                  <CardTitle className="text-2xl font-serif">{freePackage.name}</CardTitle>
                  <CardDescription>{freePackage.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="text-center mb-4">
                    <span className="text-5xl font-bold text-primary">{freePackage.credits}</span>
                    <span className="text-muted-foreground"> {t('creditsUnit')}</span>
                  </div>
                  <p className="text-center text-3xl font-semibold text-green-600 dark:text-green-500">
                    {getDisplayPrice(freePackage.priceBRL)}
                  </p>
                </CardContent>
                <CardFooter className="mt-auto">
                  <Button
                    onClick={() => handleFreeCreditClaim(freePackage.credits)}
                    className="w-full text-lg py-3"
                    variant={'default'}
                    disabled={isProcessing || !isClient || !!userCredits?.freeCreditClaimed}
                  >
                    {claimingFreeCredit && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                    {isClient && userCredits?.freeCreditClaimed ? t('freeCreditAlreadyClaimedButton') : t('getItNowButton')}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>

          {/* Paid Packages */}
          {packages.map((pkg) => (
            <div key={pkg.id} className="relative">
              <div className={`animated-aurora-background rounded-lg ${pkg.popular ? 'p-0.5' : ''}`}>
                <Card className={`shadow-xl hover:shadow-2xl transition-shadow duration-300 flex flex-col z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md h-full ${pkg.popular ? 'border-transparent ring-2 ring-primary/70' : ''}`}>
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-3 p-3 bg-accent/10 rounded-full w-fit">
                      {pkg.icon}
                    </div>
                    <CardTitle className="text-2xl font-serif">{pkg.name}</CardTitle>
                    <CardDescription>{pkg.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <div className="text-center mb-4">
                      <span className="text-5xl font-bold text-primary">{pkg.credits}</span>
                      <span className="text-muted-foreground"> {t('creditsUnit')}</span>
                    </div>
                    <p className="text-center text-3xl font-semibold">
                      {getDisplayPrice(pkg.priceBRL)}
                    </p>
                  </CardContent>
                  <CardFooter className="mt-auto">
                    {isClient ? (
                       <Button onClick={() => handlePurchase(pkg)} disabled={purchasingPackageId === pkg.id} className="w-full text-lg py-3">
                        {purchasingPackageId === pkg.id ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Star className="mr-2 h-5 w-5"/>}
                        {t('purchaseNowButton')}
                      </Button>
                    ) : (
                      <Button className="w-full" disabled>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Carregando...
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              </div>
              {pkg.popular && (
                <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground text-sm font-bold px-4 py-2 rounded-full shadow-lg z-20 transform rotate-12">
                  {t('popularBadge')}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <ShieldCheck className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold font-serif mb-2 text-white">{t('securePaymentsTitle')}</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Suas transações são protegidas com os mais altos padrões de segurança via Stripe.
          </p>
          <div className="flex justify-center space-x-4 mt-4">
            <Image src="/img/download (4).png" alt="Stripe (Cartões)" width={100} height={40} className="opacity-90" data-ai-hint="stripe cards logo" />
          </div>
          <Image src="/img/download.jpeg" alt="Payment Security Logos" width={300} height={100} className="mx-auto mt-4" data-ai-hint="payment security logos" />
        </div>
        <div className="mt-16 text-center">
          <img src="/img/gato copy.gif" alt="Mystic Cat" className="mx-auto" />
        </div>
      </div>
    </div>
  );
}
