// src/app/page.tsx
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { Sparkles, LogIn, UserPlus, Brain, Users, Star, Gift, Flower, Library, VenetianMask, BookHeart, Grid3x3, Wand2, BookCopy, Shell } from 'lucide-react';
import { LanguageSwitcher } from '@/components/AppHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { OghamIcon, YinYang } from '@/components/MysticIcons';
import { AdSlot } from '@/components/AdSlot';
import { getLatestTestimonials, type Testimonial } from '@/services/testimonialService';
import { IconAvatar } from '@/components/IconAvatar';

// Custom Separator Component
const CustomSeparator = () => (
  <div className="my-12 h-px w-full bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
);

export default function HomePage() {
  const { t } = useLanguage();
  const [isClient, setIsClient] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);
  
  useEffect(() => {
    setIsClient(true);
    const fetchTestimonials = async () => {
      try {
        setLoadingTestimonials(true);
        const fetchedTestimonials = await getLatestTestimonials(2);
        setTestimonials(fetchedTestimonials);
      } catch (error) {
        console.error("Failed to fetch testimonials", error);
      } finally {
        setLoadingTestimonials(false);
      }
    };
    fetchTestimonials();
  }, []);

  const prizes = [
    {
      titleKey: 'prizeCreditsTitle',
      descriptionKey: 'prizeCreditsDescription',
      imgSrc: '/img/coruja mel.png',
      imgHint: 'mystical credits coin',
      reverse: false,
    },
    {
      titleKey: 'Leitura e Interpretação de seu Tarô',
      descriptionKey: 'prizeDigitalTarotDescription',
      imgSrc: '/img/tar2.png',
      imgHint: 'tarot card reading',
      reverse: true,
    },
    {
      titleKey: 'Mesa Real On Line de Baralho Cigano de 36 cartas Mágicas.',
      descriptionKey: 'Ganhe acesso ao Baralho Cigano disposto em Mesa Real, desvendando todos os aspectos da sua vida, do amor ao trabalho, do espiritual ao material. Uma visão completa do seu destino.',
      imgSrc: '/img/tar1.png',
      imgHint: 'physical tarot deck',
      reverse: false,
    },
  ];

  const oracles = [
    {
      icon: <Wand2 className="h-10 w-10 text-yellow-400 mb-4 transition-transform duration-300 group-hover:rotate-12" />,
      titleKey: "missionIntuitionTitle",
      descriptionParts: [
        { text: "Carregue a ", isHighlighted: false },
        { text: "foto de sua Tiragem de Tarô", isHighlighted: true, color: "text-yellow-400" },
        { text: " para obter a interpretação mística da ", isHighlighted: false },
        { text: "Mestra Coruja.", isHighlighted: true, color: "text-yellow-400" },
      ],
      shadowColor: 'shadow-yellow-400/30'
    },
    {
      icon: <Brain className="h-10 w-10 text-pink-400 mb-4 transition-transform duration-300 group-hover:rotate-12" />,
      titleKey: "missionPrecisionTitle",
       descriptionParts: [
        { text: "Descreva seus ", isHighlighted: false },
        { text: "Sonhos", isHighlighted: true, color: "text-pink-400" },
        { text: " detalhados para obter interpretação profética.", isHighlighted: false },
      ],
      shadowColor: 'shadow-pink-400/30'
    },
    {
      icon: <Library className="h-10 w-10 text-blue-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "ciganoReadingType",
      descriptionParts: [
        { text: "Carregue a ", isHighlighted: false },
        { text: "foto da tiragem de seu Baralho Cigano", isHighlighted: true, color: "text-blue-400" },
        { text: " e receba a mensagem com a sua Energia Personalizada.", isHighlighted: false },
      ],
      shadowColor: 'shadow-blue-400/30'
    },
    {
      icon: <Grid3x3 className="h-10 w-10 text-red-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "mesaRealTitle",
      descriptionParts: [
        { text: "Todas as áreas da sua vida reveladas no ", isHighlighted: false },
        { text: "Baralho Cigano de 36 cartas", isHighlighted: true, color: "text-red-400" },
        { text: ".", isHighlighted: false }
      ],
      shadowColor: 'shadow-red-400/30'
    },
    {
      icon: <YinYang className="h-10 w-10 text-green-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "iChingOracle",
      descriptionParts: [
        { text: "Consulte o antigo ", isHighlighted: false },
        { text: "Oráculo Chinês", isHighlighted: true, color: "text-green-400" },
        { text: " para obter sabedoria.", isHighlighted: false },
      ],
      shadowColor: 'shadow-green-400/30'
    },
    {
      icon: <OghamIcon className="h-10 w-10 text-amber-700 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "oghamOracleTitle",
       descriptionParts: [
        { text: "Vibre na frequência das ", isHighlighted: false },
        { text: "Árvores Sagradas", isHighlighted: true, color: "text-amber-700" },
        { text: " e inicie sua Descoberta Espiritual.", isHighlighted: false },
      ],
      shadowColor: 'shadow-amber-700/30'
    },
     {
      icon: <Shell className="h-10 w-10 text-cyan-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "buziosOracle",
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
      icon: <Flower className="h-10 w-10 text-orange-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "yidamsPathTitle",
      descriptionParts: [
        { text: "Escolha uma carta a aprenda sobre ", isHighlighted: false },
        { text: "A Divindade de sua jornada.", isHighlighted: true, color: "text-orange-400" },
      ],
      shadowColor: 'shadow-orange-400/30'
    },
    {
      icon: <Sparkles className="h-10 w-10 text-purple-400 mb-4 transition-transform duration-300 group-hover:-translate-y-1" />,
      titleKey: "astrology",
      descriptionParts: [
        { text: "Veja sua configuração ", isHighlighted: false },
        { text: "Astrológica", isHighlighted: true, color: "text-purple-400" },
        { text: " e receba diariamente mensagens dos ", isHighlighted: false },
        { text: "Cosmos.", isHighlighted: true, color: "text-purple-400" },
      ],
      shadowColor: 'shadow-purple-400/30'
    }
  ];

 if (!isClient) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="py-6 sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto flex justify-between items-center px-4">
            <div className="flex items-center space-x-2">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-6 w-32" />
            </div>
            <div className="flex items-center space-x-1 sm:space-x-2">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        </header>
        <main className="flex-grow container mx-auto p-4">
          <section className="py-20 sm:py-28 text-center">
            <Skeleton className="h-20 w-20 rounded-full mx-auto mb-6" />
            <Skeleton className="h-12 w-3/4 mx-auto mb-6" />
            <Skeleton className="h-8 w-1/2 mx-auto mb-10" />
            <Skeleton className="h-12 w-48 mx-auto" />
          </section>
          <CustomSeparator />
          <section className="py-16 sm:py-24">
            <Skeleton className="h-10 w-1/2 mx-auto mb-4" />
            <Skeleton className="h-6 w-3/4 mx-auto mb-12" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1,2,3].map(i => <Skeleton key={i} className="h-64 rounded-xl" />)}
            </div>
          </section>
        </main>
        <footer className="py-8 text-center border-t border-border/20 bg-background/80">
          <Skeleton className="h-5 w-1/3 mx-auto" />
        </footer>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex justify-between items-center px-4 h-24 sm:h-36">
          <Link href="/" className="flex items-center space-x-2 sm:space-x-4">
            <Image src="/img/simples.png" alt="Coruja Mística Logo" width={100} height={100} className="w-16 h-16 sm:h-24 sm:w-24 md:w-[120px] md:h-[120px]" />
            <span className="hidden sm:inline-block text-2xl md:text-3xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow">
              {t('mysticInsights')}
            </span>
          </Link>
          <nav className="flex justify-end items-center space-x-1 sm:space-x-2">
            <LanguageSwitcher />
            <Button variant="ghost" asChild>
              <Link href="/login">
                <LogIn className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('login')}</span>
              </Link>
            </Button>
            <div className="login-button-aura-wrapper">
              <Button asChild className="login-btn-custom relative z-[1]">
                <Link href="/signup">
                  <UserPlus className="mr-0 sm:mr-2 h-4 w-4" /> <span className="hidden sm:inline">{t('signUp')}</span>
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      </header>

      <main className="flex-grow">
        <section className="py-20 sm:py-28 text-center bg-cover bg-center relative overflow-hidden hero-background-section">
           <div className="absolute inset-0 -z-10 animated-aurora-background opacity-90"></div>
          <div className="container mx-auto px-4 relative z-10">
            <div className="inline-block bg-black/40 p-4 sm:p-6 rounded-xl backdrop-blur-sm mb-10">
                <h1 className="text-5xl md:text-7xl font-bold font-serif mb-6 text-primary animate-fade-in" style={{animationDelay: '0.2s'}}>
                  {t('landingTitle')}
                </h1>
            </div>

            <div className="flex items-center justify-center animate-fade-in" style={{animationDelay: '0.6s'}}>
              <Button size="lg" asChild className="text-lg px-8 py-6">
                <Link href="/signup">
                  {t('landingButton')} <UserPlus className="ml-2 h-5 w-5" />
                </Link>
              </Button>
               <Image 
                  src="/img/patinha.gif"
                  alt="Patinha de gato acenando"
                  width={60}
                  height={60}
                  unoptimized
                  className="relative -ml-8 z-10" 
                  data-ai-hint="waving cat paw"
              />
            </div>
          </div>
        </section>

        {/* Nossos Oráculos Section */}
        <section className="py-16 sm:py-24 bg-transparent relative overflow-hidden">
          <div className="container mx-auto px-4 relative z-10 text-center">
            <Sparkles className="h-16 w-16 text-primary mx-auto mb-6 animate-subtle-pulse" />
            <h2 className="text-3xl sm:text-4xl font-bold font-serif mb-4">{t('ourOraclesTitle')}</h2>
            <p className="text-lg font-bold text-muted-foreground mb-12 max-w-2xl mx-auto">{t('ourOraclesSubtitle')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {oracles.map((oracle, index) => (
                <div key={index} className="group [perspective:1000px]">
                  <div className={cn('relative w-full h-full rounded-xl shadow-lg transition-all duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(10deg)] shiva-hero-bg bg-cover bg-center', oracle.shadowColor)}>
                    <div className="absolute inset-0 bg-black/60 rounded-xl"></div>
                    <div className="relative p-6 h-full flex flex-col items-center text-center">
                      {React.cloneElement(oracle.icon, { className: cn(oracle.icon.props.className) })}
                      <h3 className="font-serif text-2xl font-bold mb-3 drop-shadow-md">{t(oracle.titleKey as any)}</h3>
                      <p className="font-signature text-2xl text-foreground/80 drop-shadow-md">
                        {oracle.descriptionParts?.map((part, partIndex) => 
                          part.isHighlighted ? (
                            <span key={partIndex} className={cn("font-bold animate-neon-glow", part.color || "text-accent")}>
                              {part.text}
                            </span>
                          ) : (
                            <span key={partIndex}>{part.text}</span>
                          )
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CustomSeparator />

        {/* Testimonials Section */}
        <section className="py-16 sm:py-24 bg-transparent">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in relative" style={{animationDelay: '0.1s'}}>
              <Users className="h-12 w-12 text-accent mx-auto mb-3" />
              <p className="text-lg text-muted-foreground mt-1 font-semibold">
                {t('satisfiedClientsLabel')}
              </p>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-center mb-4 animate-fade-in" style={{animationDelay: '0.2s'}}>{t('testimonialsTitle')}</h2>
            <p className="text-lg text-muted-foreground text-center mb-12 max-w-2xl mx-auto font-semibold animate-fade-in" style={{animationDelay: '0.3s'}}>{t('testimonialsSubtitle')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {loadingTestimonials ? (
                [1,2].map(i => (
                  <div key={i} className="animated-aurora-background rounded-xl">
                    <Card className="shadow-lg relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md p-6 min-h-[200px] flex flex-col justify-center">
                      <CardContent className="text-center">
                        <Skeleton className="w-20 h-20 rounded-full mx-auto mb-4" />
                        <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
                        <Skeleton className="h-4 w-1/2 mx-auto" />
                      </CardContent>
                    </Card>
                  </div>
                ))
              ) : (
                testimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="animated-aurora-background rounded-xl overflow-hidden animate-slide-in-up transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl hover:shadow-accent/30"
                  >
                    <Card className="shadow-lg relative z-10 bg-card/80 dark:bg-card/75 backdrop-blur-md p-6 min-h-[200px] flex flex-col justify-center group">
                      <CardContent className="text-center">
                         <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-primary shadow-lg transition-transform duration-300 group-hover:scale-110">
                          {testimonial.userAvatar ? (
                             <IconAvatar iconName={testimonial.userAvatar.iconName} gradientName={testimonial.userAvatar.gradient} className="h-full w-full" />
                          ) : (
                             <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                                {testimonial.userName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <Star className="h-6 w-6 text-yellow-400 mx-auto mb-3" />
                        <p className="text-lg italic text-foreground/90 mb-4 font-semibold">"{testimonial.comment}"</p>
                        <p className="font-bold text-primary">{testimonial.userName}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <CustomSeparator />
        
        {/* Daily Treasures Section */}
        <section className="py-16 sm:py-24 bg-transparent">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Gift className="h-12 w-12 text-primary mx-auto mb-6 animate-subtle-pulse" />
              <h2 className="text-3xl sm:text-4xl font-bold font-serif mb-4">{t('dailyTreasuresTitle')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-semibold">{t('dailyTreasuresSubtitle')}</p>
            </div>
            <div className="space-y-16">
              {prizes.map((prize, index) => (
                <div key={index} className={`flex flex-col md:flex-row items-center gap-8 ${prize.reverse ? 'md:flex-row-reverse' : ''}`}>
                  <div className="md:w-1/3 flex justify-center">
                    <Image
                      src={prize.imgSrc}
                      alt={t('prizeImageAlt', { prizeName: t(prize.titleKey as any) })}
                      width={500}
                      height={750}
                      className={cn(
                        "rounded-lg shadow-xl object-cover transition-transform duration-300 hover:scale-105"
                      )}
                      data-ai-hint={prize.imgHint}
                      unoptimized={prize.imgSrc.endsWith('.gif')}
                    />
                  </div>
                  <div className="md:w-2/3 text-center md:text-left">
                    <h3 className="text-2xl font-bold font-serif mb-3 text-primary">{t(prize.titleKey as any)}</h3>
                    <p className="text-lg text-foreground/80 font-semibold">{t(prize.descriptionKey as any)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ad Section & GIF */}
        <section className="py-16 text-center">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto space-y-8">
              <img
                src="/img/shiva copy.gif"
                alt="Mystic Smoke Woman GIF"
                className="mx-auto"
                data-ai-hint="mystical shiva animation"
              />
              <AdSlot id="ad-homepage-bottom" />
            </div>
          </div>
        </section>

        <CustomSeparator /> 

        {/* Final CTA Section */}
        <section className="py-20 sm:py-28 text-center bg-black relative overflow-hidden cta-gif-background">
           <div className="absolute inset-0 bg-black/50 z-0"></div>
          <div className="container mx-auto px-4 relative z-10">
            <Sparkles className="h-16 w-16 text-accent mx-auto mb-6 animate-subtle-pulse" style={{animationDelay: '0.2s'}}/>
            <h2 className="text-4xl md:text-5xl font-bold font-serif mb-6 animate-fade-in" style={{animationDelay: '0.4s'}}>
              {t('finalCTATitle')}
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-semibold animate-fade-in" style={{animationDelay: '0.6s'}}>
              {t('finalCTASubtitle')}
            </p>
            <div className="flex items-center justify-center animate-fade-in" style={{ animationDelay: '0.8s' }}>
                <Button size="lg" asChild className="text-lg px-10 py-7">
                  <Link href="/signup">
                    {t('finalCTAButton')} <UserPlus className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Image 
                    src="/img/patinha.gif"
                    alt="Patinha de gato acenando"
                    width={60}
                    height={60}
                    unoptimized
                    className="relative -ml-8 z-10" 
                    data-ai-hint="waving cat paw"
                />
            </div>
          </div>
        </section>
      </main>
      <footer className="py-8 text-center border-t border-border/20 bg-background/80 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 animated-aurora-background opacity-40"></div>
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:flex-row relative z-10">
            <p className="text-muted-foreground font-semibold text-center md:text-left">
              {t('footerText', { year: new Date().getFullYear() })}
            </p>
             <div className="flex gap-4 items-center justify-center">
                <Link href="/about" className="text-xs hover:underline underline-offset-4">Sobre Nós</Link>
                <Link href="/terms" className="text-xs hover:underline underline-offset-4">Termos de Serviço</Link>
                <Link href="/contact" className="text-xs hover:underline underline-offset-4">Contato</Link>
            </div>
          </div>
      </footer>
    </div>
  );
}
