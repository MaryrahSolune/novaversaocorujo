// src/app/(app)/dashboard/page.tsx
'use client';

import * as React from 'react';
import { useEffect, useState, type ComponentType } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { BookOpen, Brain, LogOut, VenetianMask, Grid3x3, BookCopy, Sparkles, Shell, Star as StarIcon, Flower, Gift, Construction, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage, type TranslationKey } from '@/contexts/LanguageContext';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { OghamIcon, YinYang } from '@/components/MysticIcons';
import { AdSlot } from '@/components/AdSlot';
import { FallingGifts } from '@/components/FallingGifts';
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
  { href: '/new-reading', icon: <VenetianMask className="h-10 w-10 text-red-400 mb-4" />, titleKey: 'newReadingCardTitle', 
    descriptionParts: [
        { text: "Carregue a ", isHighlighted: false },
        { text: "foto de sua Tiragem de Tarô", isHighlighted: true, color: "text-red-400" },
        { text: " para obter a interpretação mística da ", isHighlighted: false },
        { text: "Mestra Coruja.", isHighlighted: true, color: "text-red-400" },
      ],
    shadowColor: 'shadow-red-400/30' 
  },
  { href: '/mesa-real', icon: <Grid3x3 className="h-10 w-10 text-blue-400 mb-4" />, titleKey: 'mesaRealTitle', 
    descriptionParts: [
        { text: "Todas as áreas da sua vida reveladas no ", isHighlighted: false },
        { text: "Baralho Cigano de 36 cartas", isHighlighted: true, color: "text-blue-400" },
        { text: ".", isHighlighted: false }
      ],
    shadowColor: 'shadow-blue-400/30' 
  },
  { href: '/dream-interpretation', icon: <Brain className="h-10 w-10 text-pink-400 mb-4" />, titleKey: 'dreamInterpretation', 
    descriptionParts: [
        { text: "Descreva seus ", isHighlighted: false },
        { text: "Sonhos", isHighlighted: true, color: "text-pink-400" },
        { text: " detalhados para obter interpretação profética.", isHighlighted: false },
      ],
    shadowColor: 'shadow-pink-400/30' 
  },
  { href: '/i-ching', icon: <YinYang className="h-10 w-10 text-green-400 mb-4" />, titleKey: 'iChingOracle', 
    descriptionParts: [
        { text: "Consulte o antigo ", isHighlighted: false },
        { text: "Oráculo Chinês", isHighlighted: true, color: "text-green-400" },
        { text: " para obter sabedoria.", isHighlighted: false },
      ],
    shadowColor: 'shadow-green-400/30' 
  },
  { href: '/ogham', icon: <OghamIcon className="h-10 w-10 text-amber-700 mb-4" />, titleKey: 'oghamOracle', 
    descriptionParts: [
        { text: "Vibre na frequência das ", isHighlighted: false },
        { text: "Árvores Sagradas", isHighlighted: true, color: "text-amber-700" },
        { text: " e inicie sua Descoberta Espiritual.", isHighlighted: false },
      ],
    shadowColor: 'shadow-amber-700/30' 
  },
  {
    icon: <Flower className="h-10 w-10 text-orange-400 mb-4" />,
    href: '/yidams',
    titleKey: "yidamsPathTitle",
    descriptionParts: [
      { text: "Escolha uma carta e aprenda sobre ", isHighlighted: false },
      { text: "A Divindade de sua jornada.", isHighlighted: true, color: "text-orange-400" },
    ],
    shadowColor: 'shadow-orange-400/30'
  },
  { href: '/buzios', icon: <Shell className="h-10 w-10 text-cyan-400 mb-4" />, titleKey: 'buziosOracle',
    descriptionParts: [
        { text: "Consulte os ", isHighlighted: false },
        { text: "Búzios Sagrados", isHighlighted: true, color: "text-cyan-400" },
        { text: " e receba a orientação dos ", isHighlighted: false },
        { text: "Orixás", isHighlighted: true, color: "text-cyan-400" },
        { text: ".", isHighlighted: false },
      ],
    shadowColor: 'shadow-cyan-400/30' 
  },
  { 
    href: '/astrology', 
    icon: <Sparkles className="h-10 w-10 text-purple-400 mb-4" />, 
    titleKey: 'astrology', 
    descriptionParts: [
        { text: "Veja sua configuração ", isHighlighted: false },
        { text: "Astrológica", isHighlighted: true, color: "text-purple-400" },
        { text: " e receba diariamente mensagens dos ", isHighlighted: false },
        { text: "Cosmos.", isHighlighted: true, color: "text-purple-400" },
      ],
    shadowColor: 'shadow-purple-400/30'
  },
];


export default function DashboardPage() {
  const { currentUser, logout, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const [isClient, setIsClient] = useState(false);
  const [loadingHref, setLoadingHref] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const displayName = isClient && currentUser ? (currentUser.displayName || currentUser.email?.split('@')[0] || t('defaultSeekerName')) : '';

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };
  
  const handleLinkClick = (href: string) => {
    setLoadingHref(href);
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-2">
          {authLoading ? (
            <Skeleton className="h-10 w-3/4" />
          ) : (
            <span>{t('welcomeMessage', { name: displayName })}</span>
          )}
        </h1>
        <p className="text-lg text-muted-foreground font-semibold">
          {t('dashboardSubtitle')}
        </p>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {oracleLinks.map((link) => {
           const isLoading = loadingHref === link.href;
           return (
            <div key={link.href} className="group [perspective:1000px]">
             <Link href={link.href} className="block w-full h-full" onClick={() => handleLinkClick(link.href)}>
                <div className={cn("relative w-full h-full rounded-xl shadow-lg transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(10deg)_scale(1.05)]", link.shadowColor)}>
                <div className="absolute -inset-1 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-lg opacity-0 group-hover:opacity-60 transition-opacity duration-500 animate-pulse_slow"></div>
                <Card className="relative z-10 shadow-lg bg-card/80 dark:bg-card/75 backdrop-blur-md h-full flex flex-col transition-all duration-300 ease-in-out group-hover:bg-card/90 group-hover:shadow-2xl group-hover:shadow-primary/20 text-center">
                    <CardHeader className="flex flex-col items-center justify-center space-y-2 pb-2 pt-6">
                      <CardTitle className="text-2xl font-serif text-accent drop-shadow-[0_0_8px_hsl(var(--accent)/0.5)]">{t(link.titleKey as TranslationKey)}</CardTitle>
                       {React.cloneElement(link.icon as React.ReactElement, { className: cn(link.icon.props.className, "transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110") })}
                    </CardHeader>
                    <CardContent className="flex-grow flex items-center justify-center">
                        <p className="font-signature text-2xl text-foreground/80 leading-tight">
                            {(link.descriptionParts).map((part, partIndex) => 
                                part.isHighlighted ? (
                                <span key={partIndex} className={cn("font-bold", part.color)}>
                                    {part.text}
                                </span>
                                ) : (
                                <span key={partIndex}>{part.text}</span>
                                )
                            )}
                        </p>
                    </CardContent>
                    {isLoading && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 rounded-lg">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    )}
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
