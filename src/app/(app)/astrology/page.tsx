
// src/app/(app)/astrology/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2, Sparkles, Wand2, Star, ArrowLeft, Calendar, RefreshCw, Sun, Moon, Wind, Droplets, Mountain, Flame, BookOpenText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { getTodayTransits, type PlanetTransit, getZodiacSignAndDecanate, getAstralHellAndParadiseSigns } from '@/services/astrologyService';
import { generateDailyAstrologyReading } from '@/ai/flows/generate-daily-astrology-reading';
import { generateDecanateInterpretation, type DecanateInterpretationOutput } from '@/ai/flows/generate-decanate-interpretation';
import { generateAstralHellAndParadise, type AstralHellAndParadiseOutput } from '@/ai/flows/generate-astral-hell-and-paradise';
import { generateElementInterpretation, type ElementInterpretationOutput } from '@/ai/flows/generate-element-interpretation';
import Image from 'next/image';
import { AdSlot } from '@/components/AdSlot';
import Link from 'next/link';
import { 
    SunIcon, MoonIcon, MercuryIcon, VenusIcon, MarsIcon, JupiterIcon, SaturnIcon, UranusIcon, NeptuneIcon, PlutoIcon 
} from '@/components/MysticIcons';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { deductCredit } from '@/services/creditService';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


const READING_COST = 2;

// Componente para o quadro de trânsitos diários
const TodayTransitsCard = ({ transits, isLoading }: { transits: PlanetTransit[], isLoading: boolean }) => {
  const getPlanetIcon = (planetName: string) => {
    const lowerCasePlanet = planetName.toLowerCase();
    const iconClass = "h-5 w-5";
    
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

  return (
    <div className="animated-aurora-background rounded-xl">
      <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8 h-full">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-2xl font-bold font-serif flex items-center gap-3 text-primary">
            Trânsitos de Hoje
          </CardTitle>
          <CardDescription>As posições planetárias atuais.</CardDescription>
          <Separator className="mt-3 bg-accent" />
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


const ElementCard = ({ elementData, isLoading }: { elementData: ElementInterpretationOutput | null, isLoading: boolean }) => {
    const getElementIcon = (elementName: string | null) => {
        if (!elementName) return <Star className="h-6 w-6 text-primary"/>;
        const lowerCaseElement = elementName.toLowerCase();
        if (lowerCaseElement.includes('fogo')) return <Flame className="h-6 w-6 text-red-500" />;
        if (lowerCaseElement.includes('terra')) return <Mountain className="h-6 w-6 text-green-600" />;
        if (lowerCaseElement.includes('ar')) return <Wind className="h-6 w-6 text-sky-400" />;
        if (lowerCaseElement.includes('água')) return <Droplets className="h-6 w-6 text-blue-500" />;
        return <Star className="h-6 w-6 text-primary"/>;
    };

    return (
      <div className="animated-aurora-background rounded-xl">
        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
            <CardHeader className="p-0 mb-4">
                <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                    {getElementIcon(elementData?.element || null)}
                    <span className="ml-2">Seu Elemento: {isLoading ? <Skeleton className="h-6 w-24 inline-block" /> : elementData?.element}</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-4">
                {isLoading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-full mt-4" />
                         <Skeleton className="h-4 w-2/3" />
                    </div>
                ) : (
                    <>
                        <p className="text-foreground/90 italic text-justify">
                            {elementData?.interpretation}
                        </p>
                        <blockquote className="border-l-4 border-accent pl-4 text-sm font-semibold text-accent-foreground/80">
                           {elementData?.advice}
                        </blockquote>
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
    setError(null);
    setDecanateResult(null);
    setAstralCyclesResult(null);
    setDailyMessage(null);
    setElementResult(null);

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
        const [decanateRes, dailyMsgRes, astralCyclesRes, elementRes] = await Promise.all([
             generateDecanateInterpretation({ birthDate }),
             generateDailyAstrologyReading({ sunSign: zodiacInfo.sign, transits: dailyTransits }),
             generateAstralHellAndParadise({ sunSign: zodiacInfo.sign }),
             generateElementInterpretation({ sign: zodiacInfo.sign, element: zodiacInfo.element })
        ]);

        setDecanateResult(decanateRes);
        setDailyMessage(dailyMsgRes.dailyMessage);
        setAstralCyclesResult(astralCyclesRes);
        setElementResult(elementRes);
        setIsLoadingElement(false);


        toast({ title: "Análise Gerada!", description: "A sabedoria dos astros foi revelada." });

    } catch (err: any) {
      console.error("Error generating astrological interpretations:", err);
      const errorMessage = err.message || "Não foi possível gerar sua análise astrológica.";
      setError(errorMessage);
      toast({ title: t('errorGenericTitle'), description: errorMessage, variant: 'destructive' });
    } finally {
      setIsLoading(false);
      setIsLoadingElement(false);
    }
  }, [birthDate, currentUser, creditsLoading, hasSufficientCredits, dailyTransits, toast, refreshCredits, t]);

  const handleReset = () => {
    setBirthDate('');
    setDecanateResult(null);
    setAstralCyclesResult(null);
    setDailyMessage(null);
    setElementResult(null);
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
                    <RefreshCw className="mr-2 h-4 w-4" /> Tentar Novamente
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
                        <div className='flex items-center text-lg font-serif'>
                        <BookOpenText className="h-6 w-6 mr-3 text-primary" />
                        Entenda a Análise: O Segredo dos Decanatos e Ciclos Astrais
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-4 sm:p-6 pt-0 space-y-6 text-foreground/90 leading-relaxed text-justify">
                          <h3 className="text-xl font-bold font-serif text-accent flex items-center"><Star className="mr-2 h-5 w-5"/>Como funciona a divisão dos decanatos:</h3>
                          <p>1º decanato: do 0º ao 10º grau (ou primeiros 10 dias do signo) 2º decanato: do 11º ao 20º grau (ou dias intermediários) 3º decanato: do 21º ao 30º grau (ou últimos 10 dias) Cada um desses decanatos tem um planeta regente, que adiciona características específicas à personalidade da pessoa.</p>
                          <p>Afinal, cada planeta acentua determinadas características da nossa personalidade. Entenda aqui os significados de cada planeta no Mapa Astral.</p>
                          <p>Por isso, duas pessoas taurinas podem ser diferentes entre si.</p>
                          <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-2"><Sparkles className="mr-2 h-5 w-5"/>O que define o planeta regente de cada decanato?</h3>
                          <p>A lógica vem de um sistema tradicional chamado triplicidade, que agrupa os signos conforme os quatro elementos: Fogo, Terra, Ar e Água.</p>
                          <p>Textos antigos da Índia trazem esse sistema, que o astrólogo britânico Alan Leo, um dos responsáveis por popularizar o horóscopo moderno, introduziu na Astrologia Ocidental no século XX.</p>
                          <p>A aplicação funciona assim:</p>
                          <ul className="list-disc list-inside pl-2 space-y-1">
                            <li>Cada signo tem um planeta regente principal</li>
                            <li>O 1º decanato sempre é regido por esse planeta — ou seja, carrega a essência pura do signo</li>
                            <li>O 2º e o 3º decanatos são regidos pelos planetas dos outros dois signos do mesmo elemento</li>
                          </ul>
                          <p className="font-bold">Exemplo prático:</p>
                          <p>Por exemplo, os decanato do signo de Touro, que é um signo de Terra, ficam assim:</p>
                           <ul className="list-disc list-inside pl-2 space-y-1">
                            <li><strong>Touro (1º decanato):</strong> regido por Vênus (planeta regente de Touro)</li>
                            <li><strong>Touro (2º decanato):</strong> regido por Mercúrio (regente de Virgem, também signo de Terra)</li>
                            <li><strong>Touro (3º decanato):</strong> regido por Saturno (regente de Capricórnio, outro signo de Terra)</li>
                          </ul>
                          <p>Por isso, quem nasce no início de Touro tende a expressar com mais força a essência do signo: estabilidade, prazer, sensualidade, presença.</p>
                          <p>Já quem nasce no 2º ou 3º decanato pode apresentar traços virginianos (mente analítica) ou capricornianos (disciplina e foco).</p>
                           <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-4"><Flame className="mr-2 h-5 w-5"/>O que é o Inferno Astral?</h3>
                           <p>É o período de 30 dias que antecede o seu aniversário, correspondendo ao signo anterior ao seu. É uma fase de encerramento de ciclo, ideal para reflexão, balanço e finalizações, mas que pode trazer desafios e sensibilidade à tona.</p>
                           <h3 className="text-xl font-bold font-serif text-accent flex items-center pt-4"><Sun className="mr-2 h-5 w-5"/>O que é o Paraíso Astral?</h3>
                           <p>É o seu período de maior sorte, que ocorre quando o Sol transita pelo quinto signo a partir do seu (contando o seu como o primeiro). É uma fase de grande energia, criatividade, sorte no amor e prazer, ideal para iniciar projetos e socializar.</p>
                      </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-1 space-y-8">
                    {dailyMessage && (
                         <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-4">
                                <CardTitle className="text-2xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary bg-[length:200%_auto] animate-text-gradient-flow flex items-center">
                                    <Wand2 className="h-6 w-6 mr-2 text-primary" /> Mensagem do Dia
                                </CardTitle>
                                <CardDescription>Para o seu signo: {decanateResult.sign}</CardDescription>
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
                    <ElementCard elementData={elementResult} isLoading={isLoadingElement} />
                </div>

                <div className="lg:col-span-2 space-y-8">
                    <div className="animated-aurora-background rounded-xl">
                        <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                            <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-3xl font-serif text-primary">Análise do seu Decanato</CardTitle>
                                <CardDescription className="text-lg font-semibold">{decanateResult.sign} - {decanateResult.decanate}º Decanato (Regente: {decanateResult.ruler})</CardDescription>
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
                                <CardTitle className="text-3xl font-serif text-destructive">Seu Inferno Astral ({astralCyclesResult.astralHell.sign})</CardTitle>
                                <CardDescription className="text-lg font-semibold">Sua fase mais desafiadora do ano.</CardDescription>
                                </CardHeader>
                                <CardContent className="p-0 prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralHell.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                        <div className="animated-aurora-background rounded-xl">
                            <Card className="shadow-lg relative z-10 bg-card/90 dark:bg-card/80 backdrop-blur-sm p-6 md:p-8">
                                <CardHeader className="p-0 mb-6 text-center">
                                <CardTitle className="text-3xl font-serif text-green-400">Seu Paraíso Astral ({astralCyclesResult.astralParadise.sign})</CardTitle>
                                <CardDescription className="text-lg font-semibold">Sua fase de maior sorte e prazer.</CardDescription>
                                </CardHeader>
                                <CardContent className="p-0 prose-base lg:prose-lg dark:prose-invert max-w-none whitespace-pre-wrap text-foreground/90 leading-relaxed text-justify">
                                    <p>{astralCyclesResult.astralParadise.interpretation}</p>
                                </CardContent>
                            </Card>
                        </div>
                       </>
                     )}

                </div>
            </div>
             <CardFooter className="pt-6">
                <Button onClick={handleReset} variant="outline" className="w-full">
                    <RefreshCw className="mr-2 h-4 w-4" /> Fazer Outra Análise
                </Button>
            </CardFooter>
            <div className="mt-8 space-y-4">
                <AdSlot id="ad-astrology-bottom" />
            </div>
        </>
      )}
      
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
  );
}
