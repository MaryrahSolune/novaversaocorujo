// src/app/(app)/dashboard/page.tsx
'use client';

import * as React from 'react';
import { useEffect, useState, type ComponentType } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, BrainCircuit, LogOut, VenetianMask, Grid3x3, BookCopy, Sparkles, Shell, Star as StarIcon, Flower, Gift, Construction } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage, type TranslationKey } from '@/contexts/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { OghamIcon, YinYang } from '@/components/MysticIcons';
import { AdSlot } from '@/components/AdSlot';
import { FallingGifts } from '@/components/FallingGifts';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


const oracleLinks = [
  { href: '/new-reading', icon: <VenetianMask />, titleKey: 'newReadingCardTitle', descriptionKey: 'newReadingCardDescription' },
  { href: '/mesa-real', icon: <Grid3x3 />, titleKey: 'mesaRealTitle', descriptionKey: 'mesaRealDescription' },
  { href: '/dream-interpretation', icon: <BrainCircuit />, titleKey: 'dreamInterpretation', descriptionKey: 'dreamInterpretationCardDescription' },
  { href: '/i-ching', icon: <YinYang />, titleKey: 'iChingOracle', descriptionKey: 'iChingMenuDescription' },
  { href: '/ogham', icon: <OghamIcon />, titleKey: 'oghamOracle', descriptionKey: 'oghamOracleDescription' },
  {
    icon: <Flower />,
    href: '/yidams',
    titleKey: "yidamsPathTitle",
    descriptionParts: [
      { text: "Escolha uma Carta ", isHighlighted: false },
      { text: "para descobrir a ", isHighlighted: false },
      { text: "Divindade ", isHighlighted: false },
      { text: "de sua jornada.", isHighlighted: false },
    ],
  },
  { href: '/buzios', icon: <Shell />, titleKey: 'buziosOracle', descriptionKey: 'buziosMenuDescription' },
  { 
    href: '/astrology', 
    icon: <Sparkles />, 
    titleKey: 'astrology', 
    specialDescription: true
  },
]


export default function DashboardPage() {
  const { userProfile, logout, refreshCredits } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const sessionId = searchParams.get('session_id');
    if (sessionId) {
      toast({
        title: "Pagamento Bem-Sucedido!",
        description: "Suas estrelas foram adicionadas. Obrigado por sua compra!",
      });
      // Aconselhável chamar refreshCredits para atualizar o saldo imediatamente
      refreshCredits();
      // Limpa a URL para que o toast não apareça novamente ao recarregar
      router.replace('/dashboard', { scroll: false });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router, toast, refreshCredits]);
  
  const displayName = isClient && userProfile ? (userProfile.displayName || userProfile.email?.split('@')[0] || t('defaultSeekerName')) : '';

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-2">
          {displayName ? (
            <span>{t('welcomeMessage', { name: displayName })}</span>
          ) : (
            <Skeleton className="h-10 w-3/4" />
          )}
        </h1>
        <p className="text-lg text-muted-foreground font-semibold">
          {t('dashboardSubtitle')}
        </p>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {oracleLinks.map((link) => {
           return (
            <div key={link.href} className="group [perspective:1000px]">
             <Link href={link.href} className="block w-full h-full">
                <div className="relative w-full h-full rounded-xl shadow-lg transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(10deg)]">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-pulse_slow"></div>
                <Card className="relative z-10 shadow-lg bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col transition-all duration-300 ease-in-out group-hover:bg-card/90 group-hover:shadow-2xl group-hover:shadow-primary/20 text-center">
                    <CardHeader className="flex flex-col items-center justify-center space-y-2 pb-2">
                      <CardTitle className="text-xl font-serif text-primary">{t(link.titleKey as TranslationKey)}</CardTitle>
                       {React.cloneElement(link.icon as React.ReactElement, { className: "h-8 w-8 text-accent mb-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" })}
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <div className="text-lg font-semibold text-foreground/90 mb-4">
                           {link.specialDescription ? (
                                <>
                                    <p>{t('astrologyMenuDescription1')}</p>
                                    <p>{t('astrologyMenuDescription2')}</p>
                                    <p>{t('astrologyMenuDescription3')}</p>
                                </>
                           ) : link.descriptionKey ? (
                                <p>{t(link.descriptionKey as TranslationKey)}</p>
                           ) : (
                                <>
                                {link.descriptionParts?.map((part, partIndex) => 
                                    part.isHighlighted ? (
                                    <span key={partIndex} className={cn("font-signature text-2xl", part.color || "text-accent")}>
                                        {part.text}
                                    </span>
                                    ) : (
                                    <span key={partIndex}>{part.text}</span>
                                    )
                                )}
                                </>
                            )}
                        </div>
                    </CardContent>
                </Card>
                </div>
              </Link>
            </div>
           )
        })}
       </div>

        <div className="my-12 text-center relative">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <div className="group block cursor-pointer">
                <h2 className="text-2xl font-bold font-serif mb-4 transition-colors duration-300 group-hover:text-primary">{t('dailyTreasuresTitle')}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto mb-6 font-semibold transition-colors duration-300 group-hover:text-foreground">
                  {t('dailyTreasuresSubtitle')}
                </p>
                <div className="relative flex justify-center items-center my-8 h-48">
                  <FallingGifts />
                  <Gift className="h-32 w-32 text-yellow-400 animate-subtle-pulse drop-shadow-[0_0_10px_hsl(var(--accent))] transition-transform duration-300 group-hover:scale-110"/>
                </div>
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <Construction className="h-6 w-6 text-accent" />
                  Função em Desenvolvimento
                </AlertDialogTitle>
                <AlertDialogDescription>
                  O Calendário de Recompensas está sendo aprimorado para uma experiência ainda mais mágica. Agradecemos sua paciência e, em breve, você poderá resgatar seus prêmios e tesouros diários aqui!
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Entendido</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <div className="animated-aurora-background rounded-xl inline-block mt-8">
            <Image 
              src="/img/cartas.gif" 
              alt={t('discoverYourPathTitle')}
              data-ai-hint="shiva animation meditation" 
              width={800} 
              height={400} 
              className="rounded-lg shadow-xl mx-auto relative z-10"
              unoptimized={true}
            />
          </div>
        </div>
      
      <div className="my-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AdSlot id="ad-dashboard-bottom-1" className="h-full min-h-[220px]" />
            <AdSlot id="ad-dashboard-bottom-2" className="h-full min-h-[220px]" />
        </div>
      </div>

      <div className="mt-16 mb-8 text-center">
        <Button variant="outline" onClick={handleLogout} size="lg">
          <LogOut className="mr-2 h-5 w-5" />
          <span>{t('logout')}</span>
        </Button>
      </div>
    </div>
  );
}
