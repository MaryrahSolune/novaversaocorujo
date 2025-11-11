// src/app/(app)/astrology/page.tsx
'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2, Sparkles, Wand2, Star, ArrowLeft, Calendar as CalendarIcon, RefreshCw, Sun, Moon, Wind, Droplets, Mountain, Flame, BookOpenText, Gift, MessageSquare, Edit, Clock, MapPin } from 'lucide-react';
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
import type { GenerateChineseHoroscopeImageInput, ChineseHoroscopeOutput } from '@/lib/horoscope-types';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { 
    SunIcon, MoonIcon, MercuryIcon, VenusIcon, MarsIcon, JupiterIcon, SaturnIcon, UranusIcon, NeptuneIcon, PlutoIcon, AriesIcon, TaurusIcon, GeminiIcon, CancerIcon, LeoIcon, VirgoIcon, LibraIcon, ScorpioIcon, SagittariusIcon, CapricornIcon, AquariusIcon, PiscesIcon, YinYang
} from '@/components/MysticIcons';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FallingPetals } from '@/components/FallingPetals';
import { FallingGifts } from '@/components/FallingGifts';


const DECANATE_READING_COST = 4;
const CHINESE_HOROSCOPE_COST = 4;

const zodiacDates: Record<string, string> = {
  'Áries': '21/03 a 20/04',
  'Touro': '21/04 a 20/05',
  'Gêmeos': '21/05 a 20/06',
  'Câncer': '21/06 a 21/07',
  'Leão': '22/07 a 22/08',
  'Virgem': '23/08 a 22/09',
  'Libra': '23/09 a 22/10',
  'Escorpião': '23/10 a 21/11',
  'Sagitário': '22/11 a 21/12',
  'Capricórnio': '22/12 a 20/01',
  'Aquário': '21/01 a 18/02',
  'Peixes': '19/02 a 20/03',
};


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
        <CardHeader className="p-0 mb-4 text-center">
          <CardTitle className="text-2xl font-bold font-serif flex items-center justify-center gap-3 text-primary">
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

const OracleGiftCard = ({ gift }: { gift: ElementInterpretationOutput['oracleGift'] }) => {
    return (
      <div className="relative pt-8 p-4 rounded-lg bg-gradient-to-tr from-primary/10 to-transparent">
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-accent">
            <Gift className="h-4 w-4" />
            <span>Presente do Oráculo</span>
          </div>
          <blockquote className="mt-1 font-serif text-base italic text-center text-muted-foreground border-none">
            "{gift.quote}"
            <footer className="mt-2 text-xs not-italic font-semibold text-accent/80">— {gift.author}</footer>
          </blockquote>
        </div>
      </div>
    );
};


const getElementIcon = (elementName: string | null) => {
    if (!elementName) return <YinYang className="h-5 w-5 text-primary"/>;
    const lowerCaseElement = elementName.toLowerCase();
    if (lowerCaseElement.includes('fogo')) return <Flame className="h-5 w-5 text-red-500" />;
    if (lowerCaseElement.includes('terra')) return <Mountain className="h-5 w-5 text-green-600" />;
    if (lowerCaseElement.includes('ar')) return <Wind className="h-5 w-5 text-sky-400" />;
    if (lowerCaseElement.includes('água')) return <Droplets className="h-5 w-5 text-blue-500" />;
    return <YinYang className="h-5 w-5 text-primary"/>;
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
                        <div className="space-y-3">
                            <p className="font-serif text-base text-justify">
                                {elementData.interpretation}
                            </p>
                            <blockquote className="pl-3 font-serif text-base italic text-justify border-l-2 border-accent">
                                {elementData.advice}
                            </blockquote>
                        </div>
                       <OracleGiftCard gift={elementData.oracleGift} />
                    </>
                )}
            </CardContent>
        </Card>
      </div>
    )
}

export default function AstrologyPage() {
  const { currentUser, refreshUserProfile, loading: authLoading } = useAuth();
  const userProfile = currentUser;
  const { t } = useLanguage();
  const { toast } = useToast();

  const [day, setDay] = useState<string>('');
  const [month, setMonth] = useState<string>('');
  const [year, setYear] = useState<string>('');
  const [birthDate, setBirthDate] = useState<string>('');

  const [dailyTransits, setDailyTransits] = useState<PlanetTransit[]>([]);
  const [isLoadingTransits, setIsLoadingTransits] = useState(true);
  
  const [decanateResult, setDecanateResult] = useState<DecanateInterpretationOutput | null>(null);
  const [astralCyclesResult, setAstralCyclesResult] = useState<AstralHellAndParadiseOutput | null>(null);
  const [dailyMessage, setDailyMessage] = useState<string | null>(null);
  const [elementResult, setElementResult] = useState<ElementInterpretationOutput | null>(null);
  const [astralImage, setAstralImage] = useState<GenerateAstralBlessingOutput | null>(null);
  
  const [chineseHoroscopeResult, setChineseHoroscopeResult] = useState<ChineseHoroscopeOutput | null>(null);
  const [isLoadingChineseHoroscope, setIsLoadingChineseHoroscope] = useState(false);
  const [chineseHoroscopeImage, setChineseHoroscopeImage] = useState<string | null>(null);


  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingElement, setIsLoadingElement] = useState(false);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [analysisType, setAnalysisType] = useState<'decanate' | 'chinese' | null>(null);
  
  const creditsBalance = userProfile?.credits?.balance ?? 0;

  const years = Array.from({ length: new Date().getFullYear() - 1925 + 1 }, (_, i) => 1925 + i).reverse();
  const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1).padStart(2, '0'), label: format(new Date(2000, i, 1), 'MMMM', { locale: ptBR }) }));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

  useEffect(() => {
    if (year && month && day) {
      setBirthDate(`${year}-${month}-${day}`);
    } else {
      setBirthDate('');
    }
  }, [day, month, year]);
  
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
  
  const handleGenerateDecanateReading = useCallback(async () => {
    const dateString = birthDate;
    if (!dateString) {
      toast({
        title: "Data Necessária",
        description: "Por favor, insira sua data de nascimento completa.",
        variant: "destructive"
      });
      return;
    }
    if (!userProfile) {
        toast({ title: t('authErrorTitle'), description: t('mustBeLoggedInToRead'), variant: 'destructive' });
        return;
    }
    if (authLoading) return;

    if (creditsBalance < DECANATE_READING_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: DECANATE_READING_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }

    setAnalysisType('decanate');
    setIsLoading(true);
    setIsLoadingElement(true);
    setIsLoadingImage(true);
    setError(null);
    setDecanateResult(null);
    setAstralCyclesResult(null);
    setDailyMessage(null);
    setElementResult(null);
    setAstralImage(null);

    try {
        const zodiacInfo = await getZodiacSignAndDecanate(dateString);
        if (!zodiacInfo) {
            throw new Error("Não foi possível determinar o signo para a data fornecida.");
        }

        // Dispara todas as gerações em paralelo
        // O fluxo `generateDecanateInterpretation` agora cuidará da cobrança
        const [decanateRes, dailyMsgRes, astralCyclesRes, elementRes, blessingRes] = await Promise.all([
             generateDecanateInterpretation({ userId: userProfile.uid, birthDate: dateString }),
             generateDailyAstrologyReading({ sunSign: zodiacInfo.sign, transits: dailyTransits }),
             generateAstralHellAndParadise({ sunSign: zodiacInfo.sign }),
             generateElementInterpretation({ sign: zodiacInfo.sign, element: zodiacInfo.element, decanateRuler: zodiacInfo.ruler }),
             generateAstralBlessing({ sunSign: zodiacInfo.sign, ascendantSign: zodiacInfo.ruler }),
        ]);

        await refreshUserProfile();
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
      setAnalysisType(null); // Reset analysis type on failure
    } finally {
      setIsLoading(false);
      setIsLoadingElement(false);
      setIsLoadingImage(false);
    }
  }, [birthDate, userProfile, authLoading, dailyTransits, toast, refreshUserProfile, t, creditsBalance]);

  const handleGenerateChineseHoroscope = useCallback(async () => {
    const dateString = birthDate;
    if (!dateString || !userProfile) {
        toast({
        title: "Data Necessária",
        description: "Por favor, insira sua data de nascimento completa.",
        variant: "destructive"
      });
      return;
    }
    
    if (authLoading) return;

    if (creditsBalance < CHINESE_HOROSCOPE_COST) {
        toast({
            title: t('insufficientCreditsTitle'),
            description: t('insufficientCreditsDescription', { cost: CHINESE_HOROSCOPE_COST }),
            variant: "destructive",
            action: <Button asChild><Link href="/credits">{t('purchaseMoreCreditsButton')}</Link></Button>,
        });
        return;
    }
    
    setAnalysisType('chinese');
    setIsLoadingChineseHoroscope(true);
    setChineseHoroscopeResult(null);
    setChineseHoroscopeImage(null);
    setError(null);

    try {
        const zodiacInfo = await getChineseZodiac(dateString);

        const result = await generateChineseHoroscope({ 
            userId: userProfile.uid,
            birthYear: new Date(dateString + 'T00:00:00').getFullYear(), 
            zodiacInfo 
        });
        
        await refreshUserProfile();
        setChineseHoroscopeResult(result);
        
        // Generate image after getting the prompt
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
        setError(errorMessage);
        toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
        setAnalysisType(null);
    } finally {
        setIsLoadingChineseHoroscope(false);
    }
  }, [birthDate, userProfile, authLoading, refreshUserProfile, toast, t, creditsBalance]);

  const handleReset = () => {
    setDay('');
    setMonth('');
    setYear('');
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
    setIsLoadingChineseHoroscope(false);
    setAnalysisType(null);
  };
  
  const showInitialForm = !analysisType && !isLoading && !isLoadingChineseHoroscope;
  const showDecanateResults = analysisType === 'decanate' && !isLoading;
  const showChineseResults = analysisType === 'chinese' && !isLoadingChineseHoroscope;
  
  return (
    <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-8">
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link href="/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" /> <span>{t('backToDashboardButton')}</span>
        </Link>
      </Button>

      <header className="text-center">
        <h1 className="text-5xl md:text-6xl font-bold font-serif text-primary flex items-center justify-center gap-3">
          <Sparkles className="h-12 w-12" />
          Oráculos Astrais
        </h1>
        <p className="mt-4 text-xl text-muted-foreground">
          Descubra as nuances do seu signo solar, seus ciclos anuais e sua sabedoria oriental.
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

      {showInitialForm && (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="animated-aurora-background rounded-xl">
                <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm shadow-xl">
                    <CardHeader className="p-6 text-center">
                        <CardTitle className="text-3xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center justify-center gap-3">
                            <CalendarIcon className="h-7 w-7 text-primary" /> Revelar meu Caminho
                        </CardTitle>
                        <CardDescription className="text-lg">Insira sua data de nascimento para a análise.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-6 space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="birth-date" className="text-lg font-semibold">Sua Data de Nascimento</Label>
                          <div className="grid grid-cols-3 gap-2">
                            <Select value={day} onValueChange={setDay} disabled={isLoading}>
                              <SelectTrigger id="day-select"><SelectValue placeholder="Dia" /></SelectTrigger>
                              <SelectContent>
                                {days.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <Select value={month} onValueChange={setMonth} disabled={isLoading}>
                              <SelectTrigger id="month-select"><SelectValue placeholder="Mês" /></SelectTrigger>
                              <SelectContent>
                                {months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <Select value={year} onValueChange={setYear} disabled={isLoading}>
                              <SelectTrigger id="year-select"><SelectValue placeholder="Ano" /></SelectTrigger>
                              <SelectContent>
                                {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                         <div className="text-center text-lg font-semibold text-muted-foreground pt-2">
                          {authLoading ? (
                              <Skeleton className="h-5 w-40 mx-auto" />
                          ) : (
                             `Saldo atual: ${creditsBalance} Estrelas`
                          )}
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 p-6 pt-6">
                        <div className="flex flex-col sm:flex-row gap-4 w-full">
                            <Button onClick={handleGenerateDecanateReading} disabled={isLoading || authLoading || !birthDate} size="lg" className="flex-1 text-base py-6">
                               <div className="flex flex-col items-center">
                                    <div className="flex items-center">
                                        <Star className="mr-2 h-5 w-5"/> 
                                        <span>Gerar Análise Astrológica</span>
                                    </div>
                                    <span className="text-xs opacity-80">(-{DECANATE_READING_COST} estrelas)</span>
                               </div>
                            </Button>
                             <Button onClick={handleGenerateChineseHoroscope} disabled={isLoadingChineseHoroscope || authLoading || !birthDate} variant="secondary" size="lg" className="flex-1 text-base py-6">
                                <div className="flex flex-col items-center">
                                    <div className="flex items-center">
                                        <YinYang className="mr-2 h-5 w-5"/> 
                                        <span>Revelar Horóscopo Chinês</span>
                                    </div>
                                     <span className="text-xs opacity-80">(-{CHINESE_HOROSCOPE_COST} estrelas)</span>
                                </div>
                            </Button>
                        </div>
                    </CardFooter>
                </Card>
            </div>
            <Accordion type="single" collapsible className="w-full animated-aurora-background rounded-xl">
              <AccordionItem value="item-1" className="border-b-0">
                <AccordionTrigger className="p-4 sm:p-6 hover:no-underline">
                  <div className="flex items-center text-xl font-serif">
                    <BookOpenText className="mr-2 h-5 w-5 text-primary" />
                    Entenda as Análises
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 sm:p-6 pt-0 space-y-6 text-foreground/90 leading-relaxed text-justify text-lg">
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Star className="mr-2 h-5 w-5" />Análise de Decanatos</h3>
                    <p>Cada signo do zodíaco é dividido em três partes de 10 graus, chamadas decanatos. Cada decanato tem um planeta regente diferente, que adiciona uma camada única de energia e características ao seu signo solar. Esta análise revela a influência específica do seu decanato, seus ciclos de Inferno e Paraíso Astral, seu elemento e uma bênção visual única.</p>
                    <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-4"><YinYang className="mr-2 h-5 w-5"/>Horóscopo Chinês</h3>
                    <p>Baseado no seu ano de nascimento, o Horóscopo Chinês revela seu animal e elemento correspondentes na astrologia oriental. Esta consulta explora sua personalidade, compatibilidade amorosa, carreira e uma previsão para o ano corrente sob a ótica desta sabedoria milenar.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <div className="flex justify-center mt-8">
                <Image
                    src="/img/mar cosmos.gif"
                    alt="Mar Cósmico"
                    width={800}
                    height={800}
                    unoptimized
                    className="rounded-lg"
                    data-ai-hint="cosmic sea animation"
                />
            </div>
        </div>
      )}

      {(isLoading || isLoadingChineseHoroscope) && (
         <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-card/50 h-full min-h-[400px] w-full">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="font-semibold text-muted-foreground text-center text-lg">
                Alinhando as estrelas para você...
            </p>
        </div>
      )}
      
      {showDecanateResults && decanateResult && (
        <div className="space-y-8">
           <div className="text-center mb-8 max-w-5xl mx-auto">
              <div className="flex justify-center items-center gap-4">
                <h2 className="text-5xl font-serif text-foreground">
                  Análise Astral
                </h2>
                <Button variant="outline" size="icon" onClick={handleReset}>
                  <RefreshCw className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 mt-3 text-muted-foreground font-semibold text-lg">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />{' '}
                  {birthDate
                    ? new Date(birthDate + 'T00:00:00').toLocaleDateString('pt-BR')
                    : 'N/A'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-start max-w-5xl mx-auto">
                <div className="md:col-span-2 space-y-8">
                    {dailyMessage && (
                         <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6">
                                <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                                    <Wand2 className="h-7 w-7 mr-2 text-primary" /> Mensagem do Dia
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2 text-base">
                                    Para o seu signo: {decanateResult.sign} {getZodiacIcon(decanateResult.sign)}
                                </CardDescription>
                                 <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0">
                                    <p className="text-foreground/90 italic text-justify text-lg">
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
                    <Image
                        src="/img/esfera colorida.gif"
                        alt="Esfera Cósmica"
                        data-ai-hint="cosmic sphere animation"
                        width={500}
                        height={500}
                        unoptimized
                    />
                    <ElementCard elementData={elementResult} isLoading={isLoadingElement} />
                </div>

                <div className="md:col-span-3 space-y-8">
                     {isLoadingImage ? (
                        <Skeleton className="h-[40rem] w-full rounded-lg" />
                     ) : astralImage?.imageUri && (
                         <div className="animated-aurora-background rounded-xl overflow-hidden shadow-lg">
                            <Image
                            src={astralImage.imageUri}
                            alt={`Bênção astral para ${elementResult?.element || decanateResult.sign}`}
                            width={1024}
                            height={1024}
                            className="w-full h-auto object-cover"
                            />
                        </div>
                     )}

                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-4xl font-serif text-primary">Análise do seu Decanato</CardTitle>
                                <CardDescription className="text-xl font-semibold flex items-center justify-center gap-2">
                                   {getZodiacIcon(decanateResult.sign)} {decanateResult.sign} - {decanateResult.decanate}º Decanato (Regente: {decanateResult.ruler} {getPlanetIcon(decanateResult.ruler)})
                                </CardDescription>
                                <Separator className="mt-4 bg-accent" />
                            </CardHeader>
                            <CardContent className="p-0 prose-lg lg:prose-xl dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify space-y-4">
                                <p>{decanateResult.interpretation}</p>
                            </CardContent>
                        </Card>
                    </div>

                     {astralCyclesResult && (
                       <>
                        <div className="animated-aurora-background rounded-xl">
                           <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-4xl font-serif text-destructive">
                                    Seu Inferno Astral <span className="inline-flex items-center gap-2 whitespace-nowrap">({astralCyclesResult.astralHell.sign} {zodiacDates[astralCyclesResult.astralHell.sign] || ''} {getZodiacIcon(astralCyclesResult.astralHell.sign)})</span>
                                </CardTitle>
                                <CardDescription className="text-xl font-semibold">Sua fase mais desafiadora do ano.</CardDescription>
                                <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0 prose-lg lg:prose-xl dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralHell.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-4xl font-serif text-green-400">
                                   Seu Paraíso Astral <span className="inline-flex items-center gap-2 whitespace-nowrap">({astralCyclesResult.astralParadise.sign} {zodiacDates[astralCyclesResult.astralParadise.sign] || ''} {getZodiacIcon(astralCyclesResult.astralParadise.sign)})</span>
                                </CardTitle>
                                <CardDescription className="text-xl font-semibold">Sua fase de maior sorte e prazer.</CardDescription>
                                <Separator className="mt-4 bg-accent" />
                                </CardHeader>
                                <CardContent className="p-0 prose-lg lg:prose-xl dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralParadise.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                       </>
                     )}
                </div>
            </div>
            
            <div className="mt-8 space-y-4">
                <CardFooter className="pt-6">
                    <Button onClick={handleReset} variant="outline" className="w-full text-lg py-7">
                        <RefreshCw className="mr-2 h-4 w-4" /> Fazer Outra Análise
                    </Button>
                </CardFooter>
                <AdSlot id="ad-astrology-bottom" />
            </div>
        </div>
      )}

      {showChineseResults && chineseHoroscopeResult && (
          <>
           <div className="text-center mb-8 max-w-5xl mx-auto">
              <div className="flex justify-center items-center gap-4">
                <h2 className="text-5xl font-serif text-foreground">
                  Horóscopo Chinês
                </h2>
                <Button variant="outline" size="icon" onClick={handleReset}>
                  <RefreshCw className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 mt-3 text-muted-foreground font-semibold text-lg">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />{' '}
                  {birthDate
                    ? new Date(birthDate + 'T00:00:00').toLocaleDateString('pt-BR')
                    : 'N/A'}
                </div>
              </div>
            </div>
            <div className="animated-aurora-background rounded-xl max-w-5xl mx-auto">
                <Card className="relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-4xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center gap-3">
                            <YinYang className="h-8 w-8 text-primary"/> Sua Sabedoria Oriental
                        </CardTitle>
                        <CardDescription className="text-xl">Sua personalidade e destino segundo a astrologia chinesa.</CardDescription>
                        <Separator className="mt-4 bg-accent" />
                    </CardHeader>
                    <CardContent className="p-0 space-y-6">
                        {chineseHoroscopeImage && (
                            <div className="my-4 rounded-lg overflow-hidden shadow-md">
                                <Image src={chineseHoroscopeImage} alt={`Imagem de ${chineseHoroscopeResult.animal} de ${chineseHoroscopeResult.element}`} width={512} height={512} className="w-full h-auto" />
                            </div>
                        )}
                        <div className="space-y-2 text-xl">
                            <p className="font-bold flex items-center gap-2">Animal: <span className="font-normal">{chineseHoroscopeResult.animal}</span></p>
                            <p className="font-bold flex items-center gap-2">Elemento: {getElementIcon(chineseHoroscopeResult.element)} <span className="font-normal">{chineseHoroscopeResult.element}</span></p>
                        </div>
                        <div className="space-y-4 prose-lg lg:prose-xl dark:prose-invert max-w-none text-foreground/90 text-justify">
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
            <div className="mt-8 space-y-4 max-w-5xl mx-auto">
                <CardFooter className="pt-6">
                    <Button onClick={handleReset} variant="outline" size="lg" className="w-full text-lg py-7">
                        <RefreshCw className="mr-2 h-5 w-5" /> Fazer Outra Análise
                    </Button>
                </CardFooter>
                 <div className="relative flex justify-center mt-8">
                    <div className="relative pointer-events-none overflow-hidden">
                        <Image
                            src="/img/cobra.gif"
                            alt="Animação mística de cobra"
                            data-ai-hint="mystical snake animation"
                            width={672}
                            height={672}
                            unoptimized
                            className="rounded-lg"
                        />
                        <FallingPetals />
                    </div>
                </div>
                <AdSlot id="ad-chinese-horoscope-bottom" />
            </div>
        </>
      )}

    </div>
  );
}
