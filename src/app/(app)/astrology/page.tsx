// src/app/(app)/astrology/page.tsx
'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2, Sparkles, Wand2, Star, ArrowLeft, Calendar, RefreshCw, Sun, Moon, Wind, Droplets, Mountain, Flame, BookOpenText, Gift, MessageSquare, Edit, Clock, MapPin, Bone } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { getTodayTransits, type PlanetTransit, getZodiacSignAndDecanate } from '@/services/astrologyService';
import { generateDailyAstrologyReading } from '@/ai/flows/generate-daily-astrology-reading';
import { generateDecanateInterpretation, type DecanateInterpretationOutput } from '@/ai/flows/generate-decanate-interpretation';
import { generateAstralHellAndParadise, type AstralHellAndParadiseOutput } from '@/ai/flows/generate-astral-hell-and-paradise';
import { generateElementInterpretation, type ElementInterpretationOutput } from '@/ai/flows/generate-element-interpretation';
import { generateAstralBlessing, type GenerateAstralBlessingOutput } from '@/ai/flows/generate-astral-blessing';
import { getChineseZodiac } from '@/services/chineseZodiacService';
import { generateChineseHoroscope } from '@/ai/flows/generate-chinese-horoscope';
import { generateChineseHoroscopeImage } from '@/ai/flows/generate-chinese-horoscope-image';
import type { GenerateChineseHoroscopeImageInput, GenerateChineseHoroscopeImageOutput, GenerateChineseHoroscopeInput, ChineseHoroscopeOutput } from '@/lib/horoscope-types';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
import { 
    SunIcon, MoonIcon, MercuryIcon, VenusIcon, MarsIcon, JupiterIcon, SaturnIcon, UranusIcon, NeptuneIcon, PlutoIcon, AriesIcon, TaurusIcon, GeminiIcon, CancerIcon, LeoIcon, VirgoIcon, LibraIcon, ScorpioIcon, SagittariusIcon, CapricornIcon, AquariusIcon, PiscesIcon
} from '@/components/MysticIcons';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { deductCredit } from '@/services/creditService';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


const READING_COST = 2;
const CHINESE_HOROSCOPE_COST = 2;

const getPlanetIcon = (planetName: string) => {
    const lowerCasePlanet = planetName.toLowerCase();
    const iconClass = "h-6 w-6";
    if (lowerCasePlanet.includes('sol')) return <SunIcon className={`${iconClass} text-yellow-400`} />;
    if (lowerCasePlanet.includes('lua')) return <MoonIcon className={`${iconClass} text-gray-300`} />;
    if (lowerCasePlanet.includes('mercúrio')) return <MercuryIcon className={`${iconClass} text-gray-400`} />;
    if (lowerCasePlanet.includes('vênus')) return <VenusIcon className={`${iconClass} text-pink-400`} />;
    if (lowerCasePlanet.includes('marte')) return <MarsIcon className={`${iconClass} text-red-500`} />;
    if (lowerCasePlanet.includes('júpiter')) return <JupiterIcon className={`${iconClass} text-orange-400`} />;
    if (lowerCasePlanet.includes('saturno')) return <SaturnIcon className={`${iconClass} text-amber-600`} />;
    if (lowerCasePlanet.includes('urano')) return <UranusIcon className={`${iconClass} text-cyan-400`} />;
    if (lowerCasePlanet.includes('netuno')) return <NeptuneIcon className={`${iconClass} text-blue-400`} />;
    if (lowerCasePlanet.includes('plutão')) return <PlutoIcon className={`${iconClass} text-purple-400`} />;
    return <Star className={`${iconClass} text-primary`} />;
};

const getZodiacIcon = (signName: string) => {
    const lowerCaseSign = signName.toLowerCase();
    const iconClass = "h-6 w-6 text-primary";
    if (lowerCaseSign.includes('áries')) return <AriesIcon className={iconClass} />;
    if (lowerCaseSign.includes('touro')) return <TaurusIcon className={iconClass} />;
    if (lowerCaseSign.includes('gêmeos')) return <GeminiIcon className={iconClass} />;
    if (lowerCaseSign.includes('câncer')) return <CancerIcon className={iconClass} />;
    if (lowerCaseSign.includes('leão')) return <LeoIcon className={iconClass} />;
    if (lowerCaseSign.includes('virgem')) return <VirgoIcon className={iconClass} />;
    if (lowerCaseSign.includes('libra')) return <LibraIcon className={iconClass} />;
    if (lowerCaseSign.includes('escorpião')) return <ScorpioIcon className={iconClass} />;
    if (lowerCaseSign.includes('sagitário')) return <SagittariusIcon className={iconClass} />;
    if (lowerCaseSign.includes('capricórnio')) return <CapricornIcon className={iconClass} />;
    if (lowerCaseSign.includes('aquário')) return <AquariusIcon className={iconClass} />;
    if (lowerCaseSign.includes('peixes')) return <PiscesIcon className={iconClass} />;
    return <Star className={iconClass} />;
};


// Componente para o quadro de trânsitos diários
const TodayTransitsCard = ({ transits, isLoading }: { transits: PlanetTransit[], isLoading: boolean }) => {
  return (
    <div className="animated-aurora-background rounded-xl">
      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8 h-full">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
            Trânsitos de Hoje
          </CardTitle>
          <CardDescription>As posições planetárias atuais.</CardDescription>
          <Separator className="mt-4 bg-accent" />
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
            </div>
          ) : (
            <ul className="space-y-3">
              {transits.map((transit, index) => (
                <li key={index} className="flex justify-between items-center text-foreground/90 font-medium">
                  <span className="flex items-center gap-2">
                    {getPlanetIcon(transit.planet)}
                    {transit.planet}
                  </span>
                  <span className="font-semibold text-right">{transit.position}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const EnigmaCard = ({ text, answer }: { text: string; answer?: string }) => {
  return (
    <div className="pt-4">
        <div className="flex items-center justify-center gap-2 text-sm font-semibold text-accent">
            <Gift className="h-4 w-4" />
            <span>Presente do Oráculo</span>
        </div>
        <p className="mt-1 font-serif text-base italic text-center text-muted-foreground">
            {text}
        </p>
        {answer && (
            <div className="mt-4 flex justify-center">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="sm">
                                <MessageSquare className="mr-2 h-4 w-4" /> Ver Resposta
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent align="center" className="w-auto max-w-sm">
                            <p>{answer}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        )}
    </div>
  );
};

const getElementIcon = (elementName: string | null) => {
    if (!elementName) return <Bone className="h-5 w-5 text-primary"/>;
    const lowerCaseElement = elementName.toLowerCase();
    if (lowerCaseElement.includes('fogo')) return <Flame className="h-5 w-5 text-red-500" />;
    if (lowerCaseElement.includes('terra')) return <Mountain className="h-5 w-5 text-green-600" />;
    if (lowerCaseElement.includes('ar')) return <Wind className="h-5 w-5 text-sky-400" />;
    if (lowerCaseElement.includes('água')) return <Droplets className="h-5 w-5 text-blue-500" />;
    return <Bone className="h-5 w-5 text-primary"/>;
};

const getOppositeElement = (elementName: string | null) => {
    if (!elementName) return null;
    const lowerCaseElement = elementName.toLowerCase();
    if (lowerCaseElement.includes('fogo')) return 'água';
    if (lowerCaseElement.includes('terra')) return 'ar';
    if (lowerCaseElement.includes('ar')) return 'terra';
    if (lowerCaseElement.includes('água')) return 'fogo';
    return null;
}

const ElementCard = ({ elementData, isLoading }: { elementData: ElementInterpretationOutput | null, isLoading: boolean }) => {
    
    const oppositeElement = getOppositeElement(elementData?.element || null);

    return (
      <div className="animated-aurora-background rounded-xl">
        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                    {getElementIcon(elementData?.element || null)}
                    <span className="ml-2">Seu Elemento: {isLoading ? <Skeleton className="h-6 w-24 inline-block" /> : elementData?.element}</span>
                </CardTitle>
                <Separator className="mt-4 bg-accent" />
            </CardHeader>
            <CardContent className="p-0 space-y-4">
                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full mt-4" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-4 w-full mt-4" />
                    </div>
                ) : elementData && (
                    <>
                        <div className="flex items-start gap-3">
                            <span className="mt-1">{getElementIcon(elementData.element)}</span>
                            <p className="font-serif text-base text-justify flex-1">
                                {elementData.interpretation}
                            </p>
                        </div>
                        <blockquote className="pl-4 font-serif text-base italic text-justify border-l-4 border-accent">
                           {elementData.advice}
                        </blockquote>
                       <EnigmaCard text={elementData.surprise.text} answer={elementData.surprise.answer} />
                    </>
                )}
            </CardContent>
        </Card>
      </div>
    )
}

export default function AstrologyPage() {
  const { currentUser, userCredits, creditsLoading, refreshCredits } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [birthDate, setBirthDate] = useState<string>('');
  const [dailyTransits, setDailyTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  
  const [decanateResult, setDecanateResult] = useState<DecanateInterpretationOutput | null>(null);
  const [astralCyclesResult, setAstralCyclesResult] = useState<AstralHellAndParadiseOutput | null>(null);
  const [dailyMessage, setDailyMessage] = useState<string | null>(null);
  const [elementResult, setElementResult] = useState<ElementInterpretationOutput | null>(null);
  const [astralImage, setAstralImage] = useState<GenerateAstralBlessingOutput | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  
  const [chineseHoroscopeResult, setChineseHoroscopeResult] = useState<ChineseHoroscopeOutput | null>(null);
  const [isLoadingChineseHoroscope, setIsLoadingChineseHoroscope] = useState(false);
  const [chineseHoroscopeImage, setChineseHoroscopeImage] = useState<string | null>(null);


  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingElement, setIsLoadingElement] = useState(false);
  const [error, setError] = useState<string | null>(null);
  

  const creditsBalance = userCredits?.balance ?? 0;
  const hasSufficientCredits = creditsBalance >= READING_COST;
  
  useEffect(() => {
    const fetchTransits = async () => {
      try {
        setIsLoadingTransits(true);
        const transits = await getTodayTransits();
        setDailyTransits(transits);
      } catch (error) {
        console.error("Error fetching daily transits:", error);
      } finally {
        setIsLoadingTransits(false);
      }
    };
    fetchTransits();
  }, []);
  
  const handleGenerateReading = useCallback(async () => {
    if (!birthDate) {
      toast({
        title: "Data Necessária",
        description: "Por favor, insira sua data de nascimento.",
        variant: "destructive"
      });
      return;
    }
    if (!currentUser) {
        toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
        return;
    }
     if (creditsLoading) return;
    if (!hasSufficientCredits) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }

    setIsLoading(true);
    setIsLoadingElement(true);
    setIsLoadingImage(true);
    setError(null);
    setDecanateResult(null);
    setAstralCyclesResult(null);
    setDailyMessage(null);
    setElementResult(null);
    setAstralImage(null);
    setChineseHoroscopeResult(null);
    setChineseHoroscopeImage(null);

    try {
        const zodiacInfo = await getZodiacSignAndDecanate(birthDate);
        if (!zodiacInfo) {
            throw new Error("Não foi possível determinar o signo para a data fornecida.");
        }

        const deductionResult = await deductCredit(currentUser.uid, READING_COST);
        if (!deductionResult.success) {
          throw new Error(deductionResult.message || t('creditDeductionFailedError'));
        }
        await refreshCredits();

        // Dispara todas as gerações em paralelo
        const [decanateRes, dailyMsgRes, astralCyclesRes, elementRes, blessingRes] = await Promise.all([
             generateDecanateInterpretation({ birthDate }),
             generateDailyAstrologyReading({ sunSign: zodiacInfo.sign, transits: dailyTransits }),
             generateAstralHellAndParadise({ sunSign: zodiacInfo.sign }),
             generateElementInterpretation({ sign: zodiacInfo.sign, element: zodiacInfo.element, decanateRuler: zodiacInfo.ruler }),
             generateAstralBlessing({ sunSign: zodiacInfo.sign, ascendantSign: zodiacInfo.ruler }), // Usando o regente como ascendente simbólico
        ]);

        setDecanateResult(decanateRes);
        setDailyMessage(dailyMsgRes.dailyMessage);
        setAstralCyclesResult(astralCyclesRes);
        setElementResult(elementRes);
        setAstralImage(blessingRes);
        setIsLoadingElement(false);
        setIsLoadingImage(false);


        toast({ title: "Análise Gerada!", description: "A sabedoria dos astros foi revelada." });

    } catch (err: any) {
      console.error("Error generating astrological interpretations:", err);
      const errorMessage = err.message || "Não foi possível gerar sua análise astrológica.";
      setError(errorMessage);
      toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
    } finally {
      setIsLoading(false);
      setIsLoadingElement(false);
      setIsLoadingImage(false);
    }
  }, [birthDate, currentUser, creditsLoading, hasSufficientCredits, dailyTransits, toast, refreshCredits, t]);

  const handleGenerateChineseHoroscope = useCallback(async () => {
    if (!birthDate || !currentUser) return;
    
    if (creditsBalance < CHINESE_HOROSCOPE_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: CHINESE_HOROSCOPE_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }

    setIsLoadingChineseHoroscope(true);
    setChineseHoroscopeResult(null);
    setChineseHoroscopeImage(null);

    try {
        const deductionResult = await deductCredit(currentUser.uid, CHINESE_HOROSCOPE_COST);
        if (!deductionResult.success) {
          throw new Error(deductionResult.message || t('creditDeductionFailedError'));
        }
        await refreshCredits();

        const birthYear = new Date(birthDate).getFullYear();
        const zodiacInfo = await getChineseZodiac(birthYear);

        const result = await generateChineseHoroscope({ birthYear, zodiacInfo });
        setChineseHoroscopeResult(result);
        
        // Generate image after getting the prompt by calling the server action
        if (result.imagePrompt) {
            const imageResult = await generateChineseHoroscopeImage({ imagePrompt: result.imagePrompt });
            if (imageResult.imageUri) {
                setChineseHoroscopeImage(imageResult.imageUri);
            }
        }

        toast({ title: "Horóscopo Chinês Revelado!", description: "A sabedoria ancestral do oriente foi desvendada." });

    } catch (err: any) {
        console.error("Error generating Chinese horoscope:", err);
        const errorMessage = err.message || "Não foi possível gerar seu horóscopo chinês.";
        toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
    } finally {
        setIsLoadingChineseHoroscope(false);
    }
  }, [birthDate, currentUser, creditsBalance, refreshCredits, toast, t]);

  const handleReset = () => {
    setBirthDate('');
    setDecanateResult(null);
    setAstralCyclesResult(null);
    setDailyMessage(null);
    setElementResult(null);
    setAstralImage(null);
    setChineseHoroscopeResult(null);
    setChineseHoroscopeImage(null);
    setError(null);
    setIsLoading(false);
  };
  
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>

      <header className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-10 w-10" />
          Oráculo dos Decanatos
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Descubra as nuances do seu signo solar e seus ciclos anuais de poder.
        </p>
      </header>

      {error && (
         <div className="max-w-2xl mx-auto animated-aurora-background rounded-lg">
          <Card className="relative z-10 bg-destructive/80 dark:bg-destructive/70 backdrop-blur-md shadow-lg border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive-foreground font-serif">{t('errorOccurredCardTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-destructive-foreground">{error}</p>
                 <Button onClick={handleReset} variant="secondary" className="w-full mt-4">
                    <RefreshCw className="mr-2 h-5 w-5" /> Tentar Novamente
                </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {!decanateResult && !isLoading && (
        <div className="max-w-xl mx-auto space-y-8">
            <div className="animated-aurora-background rounded-xl">
                <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                    <CardHeader className="p-0 mb-4 text-center">
                        <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center justify-center gap-3">
                            <Calendar className="h-7 w-7 text-primary" /> Revelar meu Caminho
                        </CardTitle>
                        <CardDescription>Insira sua data de nascimento para a análise.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        <div>
                            <Label htmlFor="birth-date">Sua Data de Nascimento</Label>
                            <Input
                                id="birth-date"
                                type="date"
                                value={birthDate}
                                onChange={(e) => setBirthDate(e.target.value)}
                                className="w-full mt-2"
                                disabled={isLoading}
                             />
                        </div>
                         <div className="text-center text-sm font-semibold text-muted-foreground">
                          {creditsLoading ? (
                              <Skeleton className="h-5 w-40 mx-auto" />
                          ) : (
                             `Custo da leitura: ${READING_COST} créditos | Saldo atual: ${creditsBalance} ${t('creditsUnit')}`
                          )}
                        </div>
                        <Button onClick={handleGenerateReading} disabled={isLoading || creditsLoading || !birthDate || !hasSufficientCredits} className="w-full">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Gerar Análise do Decanato
                        </Button>
                    </CardContent>
                </Card>
            </div>
            <Accordion type="single" collapsible className="w-full animated-aurora-background rounded-xl">
              <AccordionItem value="item-1" className="border-b-0">
                <AccordionTrigger className="p-4 sm:p-6 hover:no-underline">
                  <div className="flex items-center text-lg font-serif">
                    <BookOpenText className="mr-2 h-5 w-5 text-primary" />
                    Entenda a Análise: O Segredo dos Decanatos e Ciclos Astrais
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 sm:p-6 pt-0 space-y-6 text-foreground/90 leading-relaxed text-justify">
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Star className="mr-2 h-5 w-5" />O que é um Decanato?</h3>
                    <p>Cada um dos 12 signos do zodíaco ocupa um arco de 30 graus no céu. Os decanatos são subdivisões de 10 graus dentro de cada signo, criando três "fatias" de personalidade. Cada decanato é regido por um planeta diferente, adicionando uma camada única de energia e características ao seu signo solar. Esta análise revela a influência específica do seu decanato.</p>
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-4"><Flame className="mr-2 h-5 w-5"/>O que é o Inferno Astral?</h3>
                    <p>É o período de 30 dias que antecede o seu aniversário, correspondendo ao signo anterior ao seu. É uma fase de encerramento de ciclo, ideal para reflexão, balanço e finalizações, mas que pode trazer desafios e sensibilidade à tona.</p>
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-4"><Sun className="mr-2 h-5 w-5"/>O que é o Paraíso Astral?</h3>
                    <p>É o seu período de maior sorte, que ocorre quando o Sol transita pelo quinto signo a partir do seu (contando o seu como o primeiro). É uma fase de grande energia, criatividade, sorte no amor e prazer, ideal para iniciar projetos e socializar.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <div className="flex justify-center mt-8">
                <Image 
                    src="/img/delicate.gif"
                    alt="Delicate Místico"
                    width={480}
                    height={480}
                    unoptimized
                    className="rounded-lg"
                    data-ai-hint="delicate mystical animation"
                />
            </div>
        </div>
      )}

      {isLoading && (
         <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[400px] w-full">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="font-semibold text-muted-foreground text-center">
                Alinhando as estrelas para você...
            </p>
        </div>
      )}
      
      {decanateResult && !isLoading && (
        <>
           <div className="text-center mb-8">
              <div className="flex justify-center items-center gap-4">
                <h2 className="text-3xl font-serif text-foreground">
                  Análise Astral
                </h2>
                <Button variant="outline" size="icon" onClick={() => handleReset()}>
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 mt-2 text-muted-foreground font-semibold">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />{' '}
                  {birthDate
                    ? new Date(birthDate + 'T00:00:00').toLocaleDateString('pt-BR')
                    : 'N/A'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-1 space-y-8">
                    {dailyMessage && (
                         <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                                    <Wand2 className="h-6 w-6 mr-2 text-primary" /> Mensagem do Dia
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2">
                                    Para o seu signo: {decanateResult.sign} {getZodiacIcon(decanateResult.sign)}
                                </CardDescription>
                                 <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0">
                                    <p className="text-foreground/90 italic text-justify">
                                    {dailyMessage}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                    <Image
                        src="/img/CORE ASTROL.gif"
                        alt="Coração Cósmico"
                        data-ai-hint="cosmic heart animation"
                        width={500}
                        height={500}
                        unoptimized
                    />
                    <TodayTransitsCard transits={dailyTransits} isLoading={isLoadingTransits} />
                </div>

                <div className="lg:col-span-2 space-y-8">
                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-3xl font-serif text-primary">Análise do seu Decanato</CardTitle>
                                <CardDescription className="text-lg font-semibold flex items-center justify-center gap-2">
                                   {getZodiacIcon(decanateResult.sign)} {decanateResult.sign} - {decanateResult.decanate}º Decanato (Regente: {decanateResult.ruler} {getPlanetIcon(decanateResult.ruler)})
                                </CardDescription>
                                <Separator className="mt-4 bg-accent" />
                            </CardHeader>
                            <CardContent className="p-0 prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                                <p>{decanateResult.interpretation}</p>
                            </CardContent>
                        </Card>
                    </div>

                     {astralCyclesResult && (
                       <>
                        <div className="animated-aurora-background rounded-xl">
                           <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-3xl font-serif text-destructive flex items-center justify-center gap-2">
                                    Seu Inferno Astral ({astralCyclesResult.astralHell.sign} {getZodiacIcon(astralCyclesResult.astralHell.sign)})
                                </CardTitle>
                                <CardDescription className="text-lg font-semibold">Sua fase mais desafiadora do ano.</CardDescription>
                                <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0 prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralHell.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-3xl font-serif text-green-400 flex items-center justify-center gap-2">
                                    Seu Paraíso Astral ({astralCyclesResult.astralParadise.sign} {getZodiacIcon(astralCyclesResult.astralParadise.sign)})
                                </CardTitle>
                                <CardDescription className="text-lg font-semibold">Sua fase de maior sorte e prazer.</CardDescription>
                                <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0 prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralParadise.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                       </>
                     )}
                     
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
                        <div className="md:col-span-3 space-y-6">
                           <ElementCard elementData={elementResult} isLoading={isLoadingElement} />
                           {isLoadingChineseHoroscope ? (
                            <Card className="animated-aurora-background">
                                <CardContent className="p-6 relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm h-48 flex items-center justify-center">
                                     <Loader2 className="mr-2 h-8 w-8 animate-spin" />
                                     <span>Revelando seu Horóscopo Chinês...</span>
                                </CardContent>
                            </Card>
                           ) : !chineseHoroscopeResult ? (
                                <div className="animated-aurora-background rounded-xl">
                                    <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm">
                                        <CardContent className="p-6">
                                            <Button 
                                                onClick={handleGenerateChineseHoroscope} 
                                                variant="secondary" 
                                                className="w-full text-lg py-6"
                                                disabled={creditsBalance < CHINESE_HOROSCOPE_COST}
                                            >
                                                <Bone className="mr-2 h-5 w-5" /> Revelar Horóscopo Chinês (-{CHINESE_HOROSCOPE_COST} créditos)
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </div>
                            ) : (
                                <div className="animated-aurora-background rounded-xl">
                                    <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                        <CardHeader className="p-0 mb-4">
                                            <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                                                <Bone className="h-7 w-7 text-primary"/> Seu Horóscopo Chinês
                                            </CardTitle>
                                            <CardDescription>Sua personalidade e destino segundo a sabedoria oriental.</CardDescription>
                                            <Separator className="mt-4 bg-accent" />
                                        </CardHeader>
                                        <CardContent className="p-0 space-y-4">
                                            {chineseHoroscopeImage && (
                                                <div className="my-4 rounded-lg overflow-hidden shadow-md">
                                                    <Image src={chineseHoroscopeImage} alt={`Imagem de ${chineseHoroscopeResult.animal} de ${chineseHoroscopeResult.element}`} width={512} height={512} className="w-full h-auto" />
                                                </div>
                                            )}
                                            <div className="space-y-1">
                                                <p className="font-bold flex items-center gap-2">Animal: <span className="font-normal">{chineseHoroscopeResult.animal}</span></p>
                                                <p className="font-bold flex items-center gap-2">Elemento: {getElementIcon(chineseHoroscopeResult.element)} <span className="font-normal">{chineseHoroscopeResult.element}</span></p>
                                            </div>
                                            <div className="space-y-4 prose-base dark:prose-invert max-w-none text-foreground/90 text-justify">
                                                <div><h4 className="font-bold text-primary font-serif">Personalidade:</h4><p>{chineseHoroscopeResult.personality}</p></div>
                                                <div><h4 className="font-bold text-primary font-serif">Compatibilidade Amorosa:</h4><p>{chineseHoroscopeResult.loveCompatibility}</p></div>
                                                <div><h4 className="font-bold text-primary font-serif">Carreira:</h4><p>{chineseHoroscopeResult.career}</p></div>
                                                <blockquote className="border-l-4 border-accent pl-4 italic">
                                                    <p><strong>Previsão:</strong> {chineseHoroscopeResult.prediction}</p>
                                                </blockquote>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            {isLoadingImage ? (
                                <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[300px] w-full">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                                    <p className="font-semibold text-muted-foreground">Canalizando sua bênção astral...</p>
                                </div>
                                ) : astralImage?.imageUri ? (
                                <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg">
                                    <Image
                                    src={astralImage.imageUri}
                                    alt={`Bênção astral para ${decanateResult.sign}`}
                                    data-ai-hint="astral blessing zodiac energy"
                                    width={1024}
                                    height={1024}
                                    className="w-full h-auto object-contain relative z-10 bg-black/10"
                                    />
                                </div>
                            ) : null}
                        </div>
                    </div>
                    
                </div>
            </div>
            
            <div className="mt-8 space-y-4">
                <CardFooter className="pt-6">
                    <Button onClick={handleReset} variant="outline" className="w-full">
                        <RefreshCw className="mr-2 h-4 w-4" /> Fazer Outra Análise
                    </Button>
                </CardFooter>
                <AdSlot id="ad-astrology-bottom" />
            </div>
        </>
      )}
    </div>
  );
}
